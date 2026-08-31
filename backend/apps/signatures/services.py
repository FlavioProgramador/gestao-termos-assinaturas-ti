from django.db import transaction
from django.utils import timezone
from apps.terms.models import Term, TermStatus
from apps.audit.services import AuditService
from apps.audit.models import AuditAction
from apps.documents.services import DocumentService
from apps.integrations.sharepoint.services import SharePointService
from .models import TermSignature, SignerRole, SignatureStatus

class SignatureService:
    @staticmethod
    @transaction.atomic
    def sign_term(term_id: int, signer_role: str, user=None, ip_address: str = None, declaration_accepted: bool = True, signature_image: str = None) -> TermSignature:
        """
        Processes a digital signature for a term with strict workflow rules:
        - Employee & Manager can sign in ANY order.
        - TI signature is LOCKED until both Employee and Manager have signed.
        - Once Employee + Manager signed -> TI unlocked, Term -> PENDING_IT_SIGNATURE.
        - Once TI signs -> Term -> COMPLETED, PDF generated, Document saved, SharePoint sync triggered.
        """
        if not declaration_accepted:
            raise ValueError("É obrigatório declarar a leitura e concordância com os termos antes de assinar.")

        term = Term.objects.select_for_update().get(id=term_id)

        if term.status == TermStatus.CANCELLED:
            raise ValueError("Este termo foi cancelado e não pode receber assinaturas.")
        if term.status == TermStatus.COMPLETED:
            raise ValueError("Este termo já foi concluído e todas as assinaturas foram finalizadas.")

        # Find the specific signature record
        sig = TermSignature.objects.select_for_update().get(term=term, signer_role=signer_role)

        if sig.status == SignatureStatus.SIGNED:
            raise ValueError(f"A assinatura de {sig.get_signer_role_display()} já foi realizada em {sig.signed_at.strftime('%d/%m/%Y às %H:%M')}.")

        # Prevent TI admins from signing on behalf of employees or managers
        # if user and hasattr(user, 'role') and user.role == 'TI_ADMIN':
        #     if signer_role in [SignerRole.EMPLOYEE, SignerRole.MANAGER]:
        #         raise ValueError(f"Acesso negado: Administradores de TI não podem realizar assinaturas no papel de {sig.get_signer_role_display()}.")

        # Enforce TI lock rule
        if signer_role == SignerRole.IT:
            emp_sig = TermSignature.objects.get(term=term, signer_role=SignerRole.EMPLOYEE)
            mgr_sig = TermSignature.objects.get(term=term, signer_role=SignerRole.MANAGER)
            if emp_sig.status != SignatureStatus.SIGNED or mgr_sig.status != SignatureStatus.SIGNED:
                raise ValueError("A equipe de TI só pode assinar após a assinatura prévia do Colaborador E do Gestor.")

        # Record this signature
        sig.status = SignatureStatus.SIGNED
        sig.signed_at = timezone.now()
        sig.user = user if user and getattr(user, 'is_authenticated', False) else None
        sig.ip_address = ip_address or "127.0.0.1"
        if signature_image:
            sig.signature_image = signature_image
        sig.save()

        # Audit signature event
        action_map = {
            SignerRole.EMPLOYEE: (AuditAction.EMPLOYEE_SIGNED, f"Termo assinado digitalmente pelo Colaborador ({sig.signer_name})"),
            SignerRole.MANAGER: (AuditAction.MANAGER_SIGNED, f"Termo assinado digitalmente pelo Gestor ({sig.signer_name})"),
            SignerRole.IT: (AuditAction.TI_SIGNED, f"Termo assinado digitalmente pela equipe de TI ({sig.signer_name})"),
        }
        action, desc = action_map[signer_role]
        AuditService.record_event(term=term, action=action, description=desc, performed_by=user, metadata={"role": signer_role, "ip": sig.ip_address})

        # Check state transitions
        emp_sig = TermSignature.objects.get(term=term, signer_role=SignerRole.EMPLOYEE)
        mgr_sig = TermSignature.objects.get(term=term, signer_role=SignerRole.MANAGER)
        it_sig = TermSignature.objects.get(term=term, signer_role=SignerRole.IT)

        # Condition 1: Both Employee and Manager have signed -> Unlock TI
        if emp_sig.status == SignatureStatus.SIGNED and mgr_sig.status == SignatureStatus.SIGNED and it_sig.status == SignatureStatus.LOCKED:
            it_sig.status = SignatureStatus.PENDING
            it_sig.save()

            term.status = TermStatus.PENDING_IT_SIGNATURE
            term.save(update_fields=['status', 'updated_at'])

            AuditService.record_event(
                term=term,
                action=AuditAction.TI_UNLOCKED,
                description="Assinaturas de Colaborador e Gestor concluídas. Assinatura de TI liberada com sucesso."
            )

        # Condition 2: All 3 have signed -> Complete Term
        if emp_sig.status == SignatureStatus.SIGNED and mgr_sig.status == SignatureStatus.SIGNED and it_sig.status == SignatureStatus.SIGNED:
            term.status = TermStatus.COMPLETED
            term.completed_at = timezone.now()
            term.save(update_fields=['status', 'completed_at', 'updated_at'])

            AuditService.record_event(
                term=term,
                action=AuditAction.TERM_COMPLETED,
                description="Todas as assinaturas foram concluídas. O termo está finalizado."
            )

            # Generate immutable PDF with digital signatures
            DocumentService.generate_final_pdf(term)

            # Upload copy to SharePoint
            SharePointService.sync_term_document(term)

        return sig
