from rest_framework import serializers
from .models import TermHistory

class TermHistorySerializer(serializers.ModelSerializer):
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    performed_by_name = serializers.CharField(source='performed_by.full_name', read_only=True)
    term_number = serializers.CharField(source='term.number', read_only=True)

    class Meta:
        model = TermHistory
        fields = [
            'id', 'term', 'term_number', 'action', 'action_display',
            'description', 'performed_by', 'performed_by_name',
            'metadata', 'created_at'
        ]
