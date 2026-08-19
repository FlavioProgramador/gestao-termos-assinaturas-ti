from django.contrib import admin
from .models import TermSignature

@admin.register(TermSignature)
class TermSignatureAdmin(admin.ModelAdmin):
    list_display = ('term', 'signer_role', 'signer_name', 'status', 'signed_at', 'ip_address')
    list_filter = ('signer_role', 'status', 'signed_at')
    search_fields = ('term__number', 'signer_name', 'signer_email', 'signer_cpf')
    readonly_fields = ('signed_at', 'ip_address', 'created_at', 'updated_at')
