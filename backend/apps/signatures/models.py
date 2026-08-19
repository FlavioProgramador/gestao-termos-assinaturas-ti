from django.db import models
from django.conf import settings

class SignerRole(models.TextChoices):
    EMPLOYEE = 'EMPLOYEE', 'Colaborador'
    MANAGER = 'MANAGER', 'Gestor'
    IT = 'IT', 'TI'

class SignatureStatus(models.TextChoices):
    LOCKED = 'LOCKED', 'Bloqueada'
    PENDING = 'PENDING', 'Pendente'
    SIGNED = 'SIGNED', 'Assinado'

class TermSignature(models.Model):
    term = models.ForeignKey('terms.Term', on_delete=models.CASCADE, related_name='signatures')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='term_signatures')
    signer_role = models.CharField(max_length=20, choices=SignerRole.choices)
    signer_name = models.CharField(max_length=255)
    signer_email = models.EmailField()
    signer_cpf = models.CharField(max_length=20, blank=True, null=True)
    status = models.CharField(max_length=20, choices=SignatureStatus.choices, default=SignatureStatus.PENDING)
    signed_at = models.DateTimeField(null=True, blank=True)
    ip_address = models.CharField(max_length=50, blank=True, null=True)
    declaration_text = models.TextField(
        default="Declaro que li e concordo integralmente com os termos e condições descritos neste documento.",
        help_text="Declaração de anuência confirmada pelo signatário"
    )
    signature_image = models.TextField(
        blank=True,
        null=True,
        help_text="Imagem base64 da assinatura manuscrita desenhada"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Assinatura do Termo'
        verbose_name_plural = 'Assinaturas dos Termos'
        unique_together = ('term', 'signer_role')
        ordering = ['id']

    def __str__(self):
        return f"{self.get_signer_role_display()}: {self.signer_name} [{self.get_status_display()}]"
