from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import SharePointSync
from .serializers import SharePointSyncSerializer
from .services import SharePointService

class SharePointSyncViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SharePointSync.objects.all()
    serializer_class = SharePointSyncSerializer
    permission_classes = [AllowAny]

    @action(detail=True, methods=['post'])
    def retry(self, request, pk=None):
        sync_record = self.get_object()
        updated = SharePointService.retry_sync(sync_record.term_id)
        return Response(SharePointSyncSerializer(updated).data)
