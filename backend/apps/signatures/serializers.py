from rest_framework import serializers
from .models import TermSignature

class TermSignatureSerializer(serializers.ModelSerializer):
    signer_role_display = serializers.CharField(source='get_signer_role_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = TermSignature
        fields = [
            'id', 'term', 'user', 'signer_role', 'signer_role_display',
            'signer_name', 'signer_email', 'signer_cpf', 'status',
            'status_display', 'signed_at', 'ip_address',
            'declaration_text', 'signature_image', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'status', 'signed_at', 'ip_address', 'created_at', 'updated_at']

class SignTermRequestSerializer(serializers.Serializer):
    signer_role = serializers.ChoiceField(choices=['EMPLOYEE', 'MANAGER', 'IT'], required=True)
    declaration_accepted = serializers.BooleanField(required=True)
    signature_image = serializers.CharField(required=False, allow_blank=True, allow_null=True)
