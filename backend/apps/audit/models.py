from django.db import models
from django.conf import settings

class AuditAction(models.TextChoices):
    TERM_CREATED = 'TERM_CREATED', 'Termo criado'
    EMPLOYEE_DATA_LOADED = 'EMPLOYEE_DATA_LOADED', 'Dados do colaborador carregados'
    DATA_MANUALLY_CHANGED = 'DATA_MANUALLY_CHANGED', 'Dados alterados manualmente'
    DRAFT_SAVED = 'DRAFT_SAVED', 'Rascunho salvo'
    TERM_SENT_FOR_SIGNATURES = 'TERM_SENT_FOR_SIGNATURES', 'Termo enviado para assinaturas'
    EMPLOYEE_SIGNED = 'EMPLOYEE_SIGNED', 'Colaborador assinou'
    MANAGER_SIGNED = 'MANAGER_SIGNED', 'Gestor assinou'
    TI_UNLOCKED = 'TI_UNLOCKED', 'Assinatura de TI liberada'
    TI_SIGNED = 'TI_SIGNED', 'TI assinou'
    TERM_COMPLETED = 'TERM_COMPLETED', 'Termo concluído com sucesso'
    PDF_GENERATED = 'PDF_GENERATED', 'PDF final gerado'
    DOCUMENT_SAVED = 'DOCUMENT_SAVED', 'Documento armazenado no sistema'
    SHAREPOINT_SYNC_SUCCESS = 'SHAREPOINT_SYNC_SUCCESS', 'Sincronização SharePoint realizada com sucesso'
    SHAREPOINT_SYNC_FAILED = 'SHAREPOINT_SYNC_FAILED', 'Falha na sincronização SharePoint'
    TERM_CANCELLED = 'TERM_CANCELLED', 'Termo cancelado'

class TermHistory(models.Model):
    term = models.ForeignKey(
        'terms.Term',
        on_delete=models.CASCADE,
        related_name='history',
        help_text="Termo vinculado ao evento de auditoria"
    )
    action = models.CharField(max_length=50, choices=AuditAction.choices)
    description = models.TextField(help_text="Descrição legível da ação realizada")
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_actions',
        help_text="Usuário que executou a ação"
    )
    metadata = models.JSONField(default=dict, blank=True, help_text="Informações adicionais do evento")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Histórico do Termo'
        verbose_name_plural = 'Histórico dos Termos'
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.get_action_display()}] Termo #{self.term_id} em {self.created_at.strftime('%d/%m/%Y %H:%M')}"
