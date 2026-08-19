from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import TermHistory
from .serializers import TermHistorySerializer

class TermHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TermHistory.objects.all()
    serializer_class = TermHistorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = super().get_queryset()
        term_id = self.request.query_params.get('term_id')
        if term_id:
            qs = qs.filter(term_id=term_id)
        action_param = self.request.query_params.get('action')
        if action_param:
            qs = qs.filter(action=action_param)
        return qs
