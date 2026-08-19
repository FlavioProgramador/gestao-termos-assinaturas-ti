from django.db import transaction
from django.utils import timezone
from apps.templates.models import Template
from apps.audit.services import AuditService
from apps.audit.models import AuditAction
from apps.signatures.models import TermSignature, SignerRole, SignatureStatus
from .models import Term, TermData, TermStatus, DataSource

class TermService:
    @staticmethod
    @transaction.atomic
    def create_term(template_id: int, employee_data: dict, equipment_data: dict, created_by, send_now: bool = False) -> Term:
        """
        Creates a new Term with snapshot data, initial signatures and audit trail.
        """
        template = Template.objects.get(id=template_id)
        number = Term.generate_next_number()

        # Build context dictionary
        context = {
            'NOME': employee_data.get('name', ''),
            'CPF': employee_data.get('cpf', ''),
            'CARGO': employee_data.get('position', ''),
            'DEPARTAMENTO': employee_data.get('department', ''),
            'EMAIL': employee_data.get('email', ''),
            'GESTOR': employee_data.get('manager_name', ''),
            'MODELO': equipment_data.get('model', ''),
            'NUMERO_SERIE': equipment_data.get('serial_number', ''),
            'RAM': equipment_data.get('ram', ''),
            'ARMAZENAMENTO': equipment_data.get('storage', ''),
            'ETIQUETA': equipment_data.get('asset_tag', ''),
            'DATA': timezone.now().strftime('%d/%m/%Y'),
        }

        # Render snapshot text
        rendered = template.render_content(context)
        initial_status = TermStatus.PENDING_SIGNATURES if send_now else TermStatus.DRAFT

        term = Term.objects.create(
            number=number,
            template=template,
            template_version=template.version,
            template_content_snapshot=template.content,
            rendered_content_snapshot=rendered,
            status=initial_status,
            created_by=created_by,
            employee_external_id=employee_data.get('external_id', ''),
            employee_name=employee_data.get('name', ''),
            employee_email=employee_data.get('email', ''),
            employee_cpf=employee_data.get('cpf', ''),
            employee_position=employee_data.get('position', ''),
            manager_name=employee_data.get('manager_name', ''),
            manager_email=employee_data.get('manager_email', ''),
        )

        # Store populated fields in TermData
        # Corporate fields
        for field, key in [
            ('NOME', 'name'), ('CPF', 'cpf'), ('CARGO', 'position'),
            ('DEPARTAMENTO', 'department'), ('EMAIL', 'email'), ('GESTOR', 'manager_name')
        ]:
            val = employee_data.get(key, '')
            orig = employee_data.get(f"orig_{key}", val)
            is_override = bool(orig and val != orig)
            TermData.objects.create(
                term=term,
                field_name=field,
                field_value=val,
                source=DataSource.MANUAL_OVERRIDE if is_override else DataSource.CORPORATE_DATABASE,
                original_value=orig if is_override else "",
                edited_by=created_by if is_override else None,
                edited_at=timezone.now() if is_override else None
            )

        # Equipment manual fields
        for field, key in [
            ('MODELO', 'model'), ('NUMERO_SERIE', 'serial_number'),
            ('RAM', 'ram'), ('ARMAZENAMENTO', 'storage'), ('ETIQUETA', 'asset_tag')
        ]:
            val = equipment_data.get(key, '')
            TermData.objects.create(
                term=term,
                field_name=field,
                field_value=val,
                source=DataSource.MANUAL,
                edited_by=created_by,
                edited_at=timezone.now()
            )

        # System field
        TermData.objects.create(
            term=term,
            field_name='DATA',
            field_value=context['DATA'],
            source=DataSource.SYSTEM
        )

        # Create Signature placeholders
        # In DRAFT: signatures are pending or locked
        # In PENDING_SIGNATURES: Employee = PENDING, Manager = PENDING, IT = LOCKED
        sig_initial = SignatureStatus.PENDING if send_now else SignatureStatus.PENDING

        TermSignature.objects.create(
            term=term,
            signer_role=SignerRole.EMPLOYEE,
            signer_name=term.employee_name,
            signer_email=term.employee_email or "",
            signer_cpf=term.employee_cpf or "",
            status=sig_initial
        )

        TermSignature.objects.create(
            term=term,
            signer_role=SignerRole.MANAGER,
            signer_name=term.manager_name or "Gestor Responsável",
            signer_email=term.manager_email or "",
            status=sig_initial
        )

        TermSignature.objects.create(
            term=term,
            signer_role=SignerRole.IT,
            signer_name="Equipe de Tecnologia (TI)",
            signer_email="ti@empresa.com.br",
            status=SignatureStatus.LOCKED # TI is ALWAYS locked initially
        )

        # Audit events
        AuditService.record_event(
            term=term,
            action=AuditAction.TERM_CREATED,
            description=f"Termo {term.number} criado pelo usuário {created_by.full_name}",
            performed_by=created_by,
            metadata={"template": template.name, "version": template.version}
        )

        if employee_data.get('external_id'):
            AuditService.record_event(
                term=term,
                action=AuditAction.EMPLOYEE_DATA_LOADED,
                description=f"Dados do colaborador {term.employee_name} carregados da base corporativa",
                performed_by=created_by
            )

        if send_now:
            AuditService.record_event(
                term=term,
                action=AuditAction.TERM_SENT_FOR_SIGNATURES,
                description=f"Termo enviado para assinaturas do Colaborador e Gestor",
                performed_by=created_by
            )
        else:
            AuditService.record_event(
                term=term,
                action=AuditAction.DRAFT_SAVED,
                description=f"Rascunho do termo salvo com sucesso",
                performed_by=created_by
            )

        return term

    @staticmethod
    @transaction.atomic
    def update_draft(term_id: int, employee_data: dict, equipment_data: dict, user) -> Term:
        term = Term.objects.select_for_update().get(id=term_id)
        if term.status != TermStatus.DRAFT:
            raise ValueError("Apenas termos em status RASCUNHO podem ser alterados.")

        # Update basic employee fields
        if 'name' in employee_data:
            term.employee_name = employee_data['name']
        if 'email' in employee_data:
            term.employee_email = employee_data['email']
        if 'cpf' in employee_data:
            term.employee_cpf = employee_data['cpf']
        if 'position' in employee_data:
            term.employee_position = employee_data['position']
        if 'manager_name' in employee_data:
            term.manager_name = employee_data['manager_name']
        if 'manager_email' in employee_data:
            term.manager_email = employee_data['manager_email']

        # Re-render context
        context = {
            'NOME': term.employee_name,
            'CPF': term.employee_cpf,
            'CARGO': term.employee_position,
            'EMAIL': term.employee_email,
            'GESTOR': term.manager_name,
            'MODELO': equipment_data.get('model', ''),
            'NUMERO_SERIE': equipment_data.get('serial_number', ''),
            'RAM': equipment_data.get('ram', ''),
            'ARMAZENAMENTO': equipment_data.get('storage', ''),
            'ETIQUETA': equipment_data.get('asset_tag', ''),
            'DATA': timezone.now().strftime('%d/%m/%Y'),
        }
        term.rendered_content_snapshot = term.template.render_content(context)
        term.save()

        # Update or create TermData fields
        for field, val in context.items():
            data_obj, _ = TermData.objects.get_or_create(term=term, field_name=field)
            if data_obj.field_value != val:
                data_obj.field_value = val
                data_obj.source = DataSource.MANUAL_OVERRIDE
                data_obj.edited_by = user
                data_obj.edited_at = timezone.now()
                data_obj.save()

        # Update signatures names/emails
        emp_sig = term.signatures.filter(signer_role=SignerRole.EMPLOYEE).first()
        if emp_sig:
            emp_sig.signer_name = term.employee_name
            emp_sig.signer_email = term.employee_email or ""
            emp_sig.signer_cpf = term.employee_cpf or ""
            emp_sig.save()

        mgr_sig = term.signatures.filter(signer_role=SignerRole.MANAGER).first()
        if mgr_sig:
            mgr_sig.signer_name = term.manager_name or "Gestor Responsável"
            mgr_sig.signer_email = term.manager_email or ""
            mgr_sig.save()

        AuditService.record_event(
            term=term,
            action=AuditAction.DATA_MANUALLY_CHANGED,
            description=f"Dados do termo atualizados pelo usuário {user.full_name}",
            performed_by=user
        )
        return term

    @staticmethod
    @transaction.atomic
    def send_for_signatures(term_id: int, user) -> Term:
        term = Term.objects.select_for_update().get(id=term_id)
        if term.status != TermStatus.DRAFT:
            raise ValueError("O termo já foi enviado ou não está mais em rascunho.")

        term.status = TermStatus.PENDING_SIGNATURES
        term.save(update_fields=['status', 'updated_at'])

        # Set Employee and Manager to PENDING, TI to LOCKED
        term.signatures.filter(signer_role=SignerRole.EMPLOYEE).update(status=SignatureStatus.PENDING)
        term.signatures.filter(signer_role=SignerRole.MANAGER).update(status=SignatureStatus.PENDING)
        term.signatures.filter(signer_role=SignerRole.IT).update(status=SignatureStatus.LOCKED)

        AuditService.record_event(
            term=term,
            action=AuditAction.TERM_SENT_FOR_SIGNATURES,
            description=f"Termo enviado para assinaturas de {term.employee_name} e {term.manager_name or 'Gestor'}",
            performed_by=user
        )
        return term

    @staticmethod
    @transaction.atomic
    def cancel_term(term_id: int, user, reason: str) -> Term:
        term = Term.objects.select_for_update().get(id=term_id)
        if term.status in [TermStatus.COMPLETED, TermStatus.CANCELLED]:
            raise ValueError(f"Não é possível cancelar um termo em status {term.get_status_display()}.")

        term.status = TermStatus.CANCELLED
        term.cancelled_at = timezone.now()
        term.cancelled_by = user
        term.cancellation_reason = reason
        term.save(update_fields=['status', 'cancelled_at', 'cancelled_by', 'cancellation_reason', 'updated_at'])

        AuditService.record_event(
            term=term,
            action=AuditAction.TERM_CANCELLED,
            description=f"Termo cancelado por {user.full_name}. Motivo: {reason}",
            performed_by=user,
            metadata={"reason": reason}
        )
        return term
