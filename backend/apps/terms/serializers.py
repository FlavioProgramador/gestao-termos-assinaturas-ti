from rest_framework import serializers
from .models import Term, TermData, TermStatus, Equipment
from apps.signatures.serializers import TermSignatureSerializer
from apps.audit.serializers import TermHistorySerializer
from apps.integrations.sharepoint.serializers import SharePointSyncSerializer

class EquipmentSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Equipment
        fields = '__all__'

class TermDataSerializer(serializers.ModelSerializer):
    source_display = serializers.CharField(source='get_source_display', read_only=True)

    class Meta:
        model = TermData
        fields = [
            'id', 'field_name', 'field_value', 'source', 'source_display',
            'original_value', 'edited_by', 'edited_at', 'created_at'
        ]

class TermListSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    template_name = serializers.CharField(source='template.name', read_only=True)
    signatures = TermSignatureSerializer(many=True, read_only=True)
    sharepoint_status = serializers.CharField(source='sharepoint_sync.status', read_only=True, default=None)

    class Meta:
        model = Term
        fields = [
            'id', 'number', 'template', 'template_name', 'template_version',
            'status', 'status_display', 'employee_name', 'employee_email',
            'employee_cpf', 'employee_position', 'manager_name', 'manager_email',
            'document_hash', 'document_file', 'signatures', 'sharepoint_status',
            'completed_at', 'cancelled_at', 'created_at', 'updated_at'
        ]

class TermDetailSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    template_name = serializers.CharField(source='template.name', read_only=True)
    data_fields = TermDataSerializer(many=True, read_only=True)
    signatures = TermSignatureSerializer(many=True, read_only=True)
    history = TermHistorySerializer(many=True, read_only=True)
    sharepoint_sync = SharePointSyncSerializer(read_only=True)
    equipments = EquipmentSerializer(many=True, read_only=True)

    class Meta:
        model = Term
        fields = [
            'id', 'number', 'template', 'template_name', 'template_version',
            'template_content_snapshot', 'rendered_content_snapshot',
            'status', 'status_display', 'created_by', 'employee_external_id',
            'employee_name', 'employee_email', 'employee_cpf',
            'employee_position', 'manager_name', 'manager_email',
            'document_file', 'document_hash', 'completed_at',
            'cancelled_at', 'cancelled_by', 'cancellation_reason',
            'data_fields', 'signatures', 'history', 'sharepoint_sync',
            'equipments', 'created_at', 'updated_at'
        ]

class EquipmentLineageSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Term
        fields = [
            'id', 'number', 'status', 'status_display', 'employee_name', 'employee_position',
            'created_at', 'completed_at', 'cancelled_at'
        ]

class CreateTermRequestSerializer(serializers.Serializer):
    template_id = serializers.IntegerField(required=True)
    send_now = serializers.BooleanField(default=False)
    employee = serializers.DictField(required=True)
    equipment = serializers.DictField(required=True)

class UpdateDraftRequestSerializer(serializers.Serializer):
    employee = serializers.DictField(required=False, default=dict)
    equipment = serializers.DictField(required=False, default=dict)

class CancelTermRequestSerializer(serializers.Serializer):
    reason = serializers.CharField(required=True, min_length=3)
