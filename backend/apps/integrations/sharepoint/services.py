import uuid
from django.utils import timezone
from .models import SharePointSync, SharePointSyncStatus
from apps.audit.services import AuditService
from apps.audit.models import AuditAction

class SharePointService:
    @staticmethod
    def sync_term_document(term, simulate_failure: bool = False) -> SharePointSync:
        """
        Simulates / executes SharePoint Graph API document upload.
        Creates or updates SharePointSync tracking record.
        """
        sync_record, created = SharePointSync.objects.get_or_create(term=term)
        sync_record.attempt_count += 1
        sync_record.last_attempt_at = timezone.now()

        # Filename convention: TERMO_{NUMBER}_{EMPLOYEE_NAME}.pdf
        clean_name = "_".join(term.employee_name.upper().split())
        filename = f"{term.number}_{clean_name}.pdf"
        target_path = f"/Shared Documents/Termos Assinados/2026/{filename}"

        if simulate_failure:
            sync_record.status = SharePointSyncStatus.FAILED
            sync_record.error_message = "HTTP 503: SharePoint service unavailable or authentication token expired"
            sync_record.save()
            AuditService.record_event(
                term=term,
                action=AuditAction.SHAREPOINT_SYNC_FAILED,
                description=f"Falha ao enviar cópia para SharePoint: {sync_record.error_message}",
                metadata={"attempt": sync_record.attempt_count, "path": target_path}
            )
            return sync_record

        # Successful sync simulation
        file_id = f"sp_doc_{uuid.uuid4().hex[:12]}"
        sync_record.file_id = file_id
        sync_record.file_path = target_path
        sync_record.file_url = f"https://dressto.sharepoint.com/sites/TI/DocTermos/{filename}"
        sync_record.status = SharePointSyncStatus.SUCCESS
        sync_record.error_message = None
        sync_record.save()

        AuditService.record_event(
            term=term,
            action=AuditAction.SHAREPOINT_SYNC_SUCCESS,
            description=f"Cópia do termo enviada com sucesso para o SharePoint ({target_path})",
            metadata={"file_id": file_id, "url": sync_record.file_url, "attempt": sync_record.attempt_count}
        )
        return sync_record

    @staticmethod
    def retry_sync(term_id: int) -> SharePointSync:
        from apps.terms.models import Term
        term = Term.objects.get(id=term_id)
        return SharePointService.sync_term_document(term, simulate_failure=False)
