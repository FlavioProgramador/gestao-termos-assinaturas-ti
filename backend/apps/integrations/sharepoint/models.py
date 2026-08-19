from django.db import models

class SharePointSyncStatus(models.TextChoices):
    PENDING = 'PENDING', 'Pendente'
    SUCCESS = 'SUCCESS', 'Sincronizado'
    FAILED = 'FAILED', 'Falha no Envio'

class SharePointSync(models.Model):
    term = models.OneToOneField('terms.Term', on_delete=models.CASCADE, related_name='sharepoint_sync')
    file_id = models.CharField(max_length=255, blank=True, null=True, help_text="ID do arquivo no SharePoint Drive")
    file_url = models.URLField(max_length=500, blank=True, null=True, help_text="Link direto para o documento no SharePoint")
    file_path = models.CharField(max_length=500, blank=True, null=True, help_text="Caminho relativo na biblioteca SharePoint")
    status = models.CharField(max_length=20, choices=SharePointSyncStatus.choices, default=SharePointSyncStatus.PENDING)
    error_message = models.TextField(blank=True, null=True)
    attempt_count = models.PositiveIntegerField(default=0)
    last_attempt_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Sincronização SharePoint'
        verbose_name_plural = 'Sincronizações SharePoint'

    def __str__(self):
        return f"{self.term.number} - {self.get_status_display()} ({self.attempt_count} tentativas)"
