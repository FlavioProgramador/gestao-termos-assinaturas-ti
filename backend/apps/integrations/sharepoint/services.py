import os
import uuid
import logging
from urllib.parse import urlparse
import requests
from django.utils import timezone
from django.conf import settings
from .models import SharePointSync, SharePointSyncStatus
from apps.audit.services import AuditService
from apps.audit.models import AuditAction

logger = logging.getLogger(__name__)

class SharePointService:
    @staticmethod
    def get_access_token() -> str:
        """
        Acquires an app-only OAuth2 bearer token from Microsoft Entra ID (Azure AD) via MSAL.
        """
        import msal
        authority = f"https://login.microsoftonline.com/{settings.SHAREPOINT_TENANT_ID}"
        app = msal.ConfidentialClientApplication(
            client_id=settings.SHAREPOINT_CLIENT_ID,
            client_credential=settings.SHAREPOINT_CLIENT_SECRET,
            authority=authority
        )
        result = app.acquire_token_for_client(scopes=["https://graph.microsoft.com/.default"])
        if "access_token" in result:
            return result["access_token"]
        error_msg = result.get("error_description", result.get("error", "Erro ao obter token do Entra ID/Azure AD."))
        raise ValueError(f"Falha de autenticação no Microsoft Graph API: {error_msg}")

    @staticmethod
    def get_site_id(access_token: str, site_url: str) -> str:
        """
        Resolves SharePoint Site ID from site URL (e.g. https://dressto.sharepoint.com/sites/TI).
        """
        parsed = urlparse(site_url)
        hostname = parsed.netloc
        path_parts = [p for p in parsed.path.split('/') if p]
        if len(path_parts) >= 2 and path_parts[0] in ('sites', 'teams'):
            site_path = f"/{path_parts[0]}/{path_parts[1]}"
        else:
            site_path = parsed.path.rstrip('/')
        url = f"https://graph.microsoft.com/v1.0/sites/{hostname}:{site_path}"
        headers = {"Authorization": f"Bearer {access_token}"}
        resp = requests.get(url, headers=headers, timeout=15)
        if resp.status_code == 200:
            return resp.json().get('id')
        raise ValueError(f"Não foi possível localizar o Site SharePoint ({hostname}:{site_path}): HTTP {resp.status_code} - {resp.text}")

    @staticmethod
    def upload_to_graph_api(term, filename: str, target_folder: str) -> dict:
        """
        Uploads PDF bytes directly to the specified categorized folder in SharePoint via Microsoft Graph API.
        Includes pre-check if file already exists (e.g. uploaded previously but timed out on response)
        and post-timeout verification to prevent false failure status.
        """
        token = SharePointService.get_access_token()
        site_id = SharePointService.get_site_id(token, settings.SHAREPOINT_SITE_URL)

        # Clean folder path (e.g. "INVENTÁRIOS/Termos/Termos Assinados/Notebooks")
        import urllib.parse
        folder_clean = target_folder.strip('/')
        safe_path = urllib.parse.quote(f"/{folder_clean}/{filename}")
        
        # 1. Check if the file already exists in SharePoint (e.g. successfully uploaded in a prior timed out attempt)
        check_url = f"https://graph.microsoft.com/v1.0/sites/{site_id}/drive/root:{safe_path}"
        headers_get = {"Authorization": f"Bearer {token}"}
        try:
            check_resp = requests.get(check_url, headers=headers_get, timeout=20)
            if check_resp.status_code == 200:
                data = check_resp.json()
                logger.info(f"Arquivo já encontrado no SharePoint: {safe_path}")
                return {
                    "file_id": data.get("id"),
                    "file_url": data.get("webUrl"),
                    "file_path": f"/{folder_clean}/{filename}"
                }
        except Exception as e:
            logger.warning(f"Não foi possível verificar arquivo existente no SharePoint: {e}")

        # Read file bytes from term.document_file
        if not term.document_file:
            raise ValueError("O arquivo PDF do termo ainda não foi gerado.")

        term.document_file.seek(0)
        file_bytes = term.document_file.read()

        upload_url = f"https://graph.microsoft.com/v1.0/sites/{site_id}/drive/root:{safe_path}:/content"

        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/pdf"
        }

        try:
            resp = requests.put(upload_url, headers=headers, data=file_bytes, timeout=60)
            if resp.status_code in (200, 201):
                data = resp.json()
                return {
                    "file_id": data.get("id"),
                    "file_url": data.get("webUrl"),
                    "file_path": f"/{folder_clean}/{filename}"
                }
            
            # Microsoft Graph often returns HTTP 504 / 502 / 503 even though SharePoint Online finished saving the file
            if resp.status_code in (504, 503, 502, 500):
                import time
                time.sleep(2)
                try:
                    check_resp = requests.get(check_url, headers=headers_get, timeout=20)
                    if check_resp.status_code == 200:
                        data = check_resp.json()
                        logger.info(f"Arquivo recuperado após resposta HTTP {resp.status_code}: {safe_path}")
                        return {
                            "file_id": data.get("id"),
                            "file_url": data.get("webUrl"),
                            "file_path": f"/{folder_clean}/{filename}"
                        }
                except Exception:
                    pass

            raise ValueError(f"Erro ao salvar arquivo no SharePoint ({folder_clean}/{filename}): HTTP {resp.status_code} - {resp.text}")
        except (requests.exceptions.Timeout, requests.exceptions.ReadTimeout):
            logger.warning(f"Timeout ao enviar {filename} para o SharePoint. Verificando se foi gravado...")
            import time
            time.sleep(2)
            try:
                check_resp = requests.get(check_url, headers=headers_get, timeout=20)
                if check_resp.status_code == 200:
                    data = check_resp.json()
                    logger.info(f"Arquivo recuperado após timeout de requisição: {safe_path}")
                    return {
                        "file_id": data.get("id"),
                        "file_url": data.get("webUrl"),
                        "file_path": f"/{folder_clean}/{filename}"
                    }
            except Exception:
                pass
            raise ValueError(f"Tempo limite esgotado ao aguardar confirmação do SharePoint. Tente novamente.")

    @staticmethod
    def resolve_destination_folder(term) -> str:
        """
        Determines the destination folder in SharePoint based on template category and equipment:
        Base: INVENTÁRIOS/Termos/Termos Assinados (or configured base)
        Subfolders:
         - /Notebooks
         - /Celulares
         - /Empréstimos/Notebooks
         - /Empréstimos/Celulares
         - /Devoluções
        """
        base_folder = getattr(settings, 'SHAREPOINT_FOLDER_PATH', 'INVENTÁRIOS/Termos/Termos Assinados').strip('/')

        # Detect category from template
        subfolder = "Notebooks"
        if hasattr(term, 'template') and term.template:
            subfolder = getattr(term.template, 'sharepoint_folder', None) or getattr(term.template, 'category', None)
            if not subfolder:
                name_upper = term.template.name.upper()
                if "CELULAR" in name_upper or "SMARTPHONE" in name_upper:
                    subfolder = "Celulares"
                elif "EMPRÉSTIMO" in name_upper or "EMPRESTIMO" in name_upper:
                    subfolder = "Empréstimos"
                elif "NOTEBOOK" in name_upper or "DESKTOP" in name_upper:
                    subfolder = "Notebooks"
                elif "DEVOLUÇÃO" in name_upper or "DEVOLUCAO" in name_upper:
                    subfolder = "Devoluções"
                else:
                    subfolder = "Outros"

        # Handle categorized subfolders inside Empréstimos
        if subfolder in ("Empréstimos", "Emprestimos"):
            name_upper = (term.template.name if (hasattr(term, 'template') and term.template) else "").upper()
            content_upper = (term.rendered_content_snapshot or "").upper()
            fields_text = ""
            if hasattr(term, 'pk') and term.pk and hasattr(term, 'data_fields'):
                fields_text = " ".join([f"{f.field_name} {f.field_value}".upper() for f in term.data_fields.all()])
            combined = f"{name_upper} {content_upper} {fields_text}"

            if any(k in combined for k in ["CELULAR", "SMARTPHONE", "IPHONE", "SAMSUNG", "GALAXY", "CHIP"]):
                subfolder = "Empréstimos/Celulares"
            else:
                subfolder = "Empréstimos/Notebooks"

        return f"{base_folder}/{subfolder}".strip('/')

    @staticmethod
    def format_sharepoint_filename(term) -> str:
        """
        Formats filename according to company pattern:
        'Termo de Responsabilidade - Definitivo Notebook - Sarah França.pdf'
        'Termo de Responsabilidade - Definitivo Celular - Leilane Assis.pdf'
        'Termo de Responsabilidade - Empréstimo - Mateus Berriel.pdf'
        """
        clean_name = " ".join(term.employee_name.strip().split())
        template_name = term.template.name if (hasattr(term, 'template') and term.template) else "Termo de Responsabilidade"
        clean_template = template_name.replace(" – ", " - ").replace(" / ", " - ").strip()
        filename = f"{clean_template} - {clean_name}.pdf"
        # Sanitize any invalid file characters
        for char in ['/', '\\', ':', '*', '?', '"', '<', '>', '|']:
            filename = filename.replace(char, '')
        return filename

    @staticmethod
    def sync_term_document(term, simulate_failure: bool = False) -> SharePointSync:
        """
        Executes upload to categorized SharePoint folder (Notebooks, Celulares, Empréstimos)
        via Microsoft Graph API or simulated tracking.
        """
        sync_record, created = SharePointSync.objects.get_or_create(term=term)
        sync_record.attempt_count += 1
        sync_record.last_attempt_at = timezone.now()

        # Build clean filename matching company pattern
        filename = SharePointService.format_sharepoint_filename(term)

        # Resolve categorized folder path (e.g. INVENTÁRIOS/Termos/Termos Assinados/Notebooks)
        full_folder_path = SharePointService.resolve_destination_folder(term)
        target_path = f"/{full_folder_path}/{filename}"

        if simulate_failure:
            sync_record.status = SharePointSyncStatus.FAILED
            sync_record.error_message = "Simulação de falha: serviço indisponível ou token expirado."
            sync_record.save()
            AuditService.record_event(
                term=term,
                action=AuditAction.SHAREPOINT_SYNC_FAILED,
                description=f"Falha ao sincronizar com SharePoint: {sync_record.error_message}",
                metadata={"attempt": sync_record.attempt_count, "path": target_path}
            )
            return sync_record

        # Check if real SharePoint integration is enabled
        if getattr(settings, 'SHAREPOINT_ENABLED', False):
            try:
                res = SharePointService.upload_to_graph_api(term, filename, full_folder_path)
                sync_record.file_id = res["file_id"]
                sync_record.file_path = res["file_path"]
                sync_record.file_url = res["file_url"]
                sync_record.status = SharePointSyncStatus.SUCCESS
                sync_record.error_message = None
                sync_record.save()

                AuditService.record_event(
                    term=term,
                    action=AuditAction.SHAREPOINT_SYNC_SUCCESS,
                    description=f"Termo salvo com sucesso na pasta do SharePoint ({sync_record.file_path})",
                    metadata={"file_id": res["file_id"], "url": res["file_url"], "attempt": sync_record.attempt_count}
                )
                return sync_record
            except Exception as e:
                logger.exception("SharePoint Upload Error")
                sync_record.status = SharePointSyncStatus.FAILED
                sync_record.error_message = str(e)
                sync_record.save()

                AuditService.record_event(
                    term=term,
                    action=AuditAction.SHAREPOINT_SYNC_FAILED,
                    description=f"Falha ao enviar arquivo para o SharePoint ({target_path}): {str(e)}",
                    metadata={"attempt": sync_record.attempt_count, "error": str(e)}
                )
                return sync_record

        # Simulated fallback (with exact categorized folder path)
        file_id = f"sp_doc_{uuid.uuid4().hex[:12]}"
        sync_record.file_id = file_id
        sync_record.file_path = target_path
        site_base = getattr(settings, 'SHAREPOINT_SITE_URL', 'https://dressto.sharepoint.com/sites/TI').rstrip('/')
        sync_record.file_url = f"{site_base}/{full_folder_path}/{filename}"
        sync_record.status = SharePointSyncStatus.SUCCESS
        sync_record.error_message = None
        sync_record.save()

        AuditService.record_event(
            term=term,
            action=AuditAction.SHAREPOINT_SYNC_SUCCESS,
            description=f"Cópia do termo enviada com sucesso para a pasta do SharePoint ({target_path})",
            metadata={"file_id": file_id, "url": sync_record.file_url, "attempt": sync_record.attempt_count}
        )
        return sync_record

    @staticmethod
    def retry_sync(term_id: int) -> SharePointSync:
        from apps.terms.models import Term
        term = Term.objects.get(id=term_id)
        return SharePointService.sync_term_document(term, simulate_failure=False)
