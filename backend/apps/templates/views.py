from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import Template
from .serializers import TemplateSerializer, TemplateRenderPreviewSerializer

class TemplateViewSet(viewsets.ModelViewSet):
    queryset = Template.objects.all()
    serializer_class = TemplateSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = super().get_queryset()
        active_only = self.request.query_params.get('active_only')
        if active_only == 'true':
            qs = qs.filter(is_active=True)
        return qs

    @action(detail=False, methods=['post'])
    def preview(self, request):
        serializer = TemplateRenderPreviewSerializer(data=request.data)
        if serializer.is_valid():
            try:
                template = Template.objects.get(id=serializer.validated_data['template_id'])
                rendered = template.render_content(serializer.validated_data.get('variables', {}))
                return Response({
                    'template_id': template.id,
                    'template_name': template.name,
                    'version': template.version,
                    'rendered_content': rendered
                })
            except Template.DoesNotExist:
                return Response({'detail': 'Template not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
