from rest_framework import serializers
from .models import SharePointSync

class SharePointSyncSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    term_number = serializers.CharField(source='term.number', read_only=True)

    class Meta:
        model = SharePointSync
        fields = [
            'id', 'term', 'term_number', 'file_id', 'file_url',
            'file_path', 'status', 'status_display', 'error_message',
            'attempt_count', 'last_attempt_at', 'created_at', 'updated_at'
        ]
