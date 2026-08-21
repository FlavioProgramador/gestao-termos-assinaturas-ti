from rest_framework import serializers
from .models import Template

class TemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Template
        fields = [
            'id', 'name', 'slug', 'category', 'sharepoint_folder', 'description', 'content',
            'version', 'is_active', 'created_at', 'updated_at'
        ]

class TemplateRenderPreviewSerializer(serializers.Serializer):
    template_id = serializers.IntegerField(required=True)
    variables = serializers.DictField(child=serializers.CharField(allow_blank=True), required=False, default=dict)
