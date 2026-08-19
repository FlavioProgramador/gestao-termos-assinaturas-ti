from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.db.models import Q, Count
from django.contrib.auth import get_user_model
from .models import Term, TermStatus
from .serializers import (
    TermListSerializer, TermDetailSerializer, CreateTermRequestSerializer,
    UpdateDraftRequestSerializer, CancelTermRequestSerializer
)
from .services import TermService
from apps.integrations.sharepoint.models import SharePointSyncStatus

UserModel = get_user_model()

class TermViewSet(viewsets.ModelViewSet):
    queryset = Term.objects.all().select_related('template', 'sharepoint_sync').prefetch_related('signatures', 'data_fields')
    permission_classes = [AllowAny]

    def get_serializer_class(self):
        if self.action in ['retrieve']:
            return TermDetailSerializer
        return TermListSerializer

    def get_queryset(self):
        qs = super().get_queryset()

        # Role-based scoping if requested or specified in headers
        user_role = self.request.headers.get('X-User-Role')
        user_id = self.request.headers.get('X-User-Id')
        
        # Filters
        search = self.request.query_params.get('search')
        if search:
            search_clean = search.strip()
            qs = qs.filter(
                Q(number__icontains=search_clean) |
                Q(employee_name__icontains=search_clean) |
                Q(employee_cpf__icontains=search_clean) |
                Q(employee_email__icontains=search_clean) |
                Q(manager_name__icontains=search_clean)
            )

        status_param = self.request.query_params.get('status')
        if status_param and status_param != 'ALL':
            qs = qs.filter(status=status_param)

        template_param = self.request.query_params.get('template_id')
        if template_param:
            qs = qs.filter(template_id=template_param)

        manager_param = self.request.query_params.get('manager')
        if manager_param:
            qs = qs.filter(manager_name__icontains=manager_param)

        date_from = self.request.query_params.get('date_from')
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)

        date_to = self.request.query_params.get('date_to')
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)

        return qs

    def create(self, request, *args, **kwargs):
        serializer = CreateTermRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Get creator user
        user_id = request.headers.get('X-User-Id')
        creator = None
        if user_id:
            try:
                creator = UserModel.objects.get(id=user_id)
            except (UserModel.DoesNotExist, ValueError):
                pass
        if not creator and request.user.is_authenticated:
            creator = request.user
        if not creator:
            creator = UserModel.objects.filter(role='TI_ADMIN').first() or UserModel.objects.first()

        try:
            term = TermService.create_term(
                template_id=serializer.validated_data['template_id'],
                employee_data=serializer.validated_data['employee'],
                equipment_data=serializer.validated_data['equipment'],
                created_by=creator,
                send_now=serializer.validated_data.get('send_now', False)
            )
            return Response(TermDetailSerializer(term).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'detail': f'Erro ao criar termo: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['put', 'patch'])
    def update_draft(self, request, pk=None):
        serializer = UpdateDraftRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user_id = request.headers.get('X-User-Id')
        user = UserModel.objects.filter(id=user_id).first() if user_id else (request.user if request.user.is_authenticated else UserModel.objects.first())

        try:
            term = TermService.update_draft(
                term_id=int(pk),
                employee_data=serializer.validated_data.get('employee', {}),
                equipment_data=serializer.validated_data.get('equipment', {}),
                user=user
            )
            return Response(TermDetailSerializer(term).data)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def send_signatures(self, request, pk=None):
        user_id = request.headers.get('X-User-Id')
        user = UserModel.objects.filter(id=user_id).first() if user_id else (request.user if request.user.is_authenticated else UserModel.objects.first())

        try:
            term = TermService.send_for_signatures(term_id=int(pk), user=user)
            return Response(TermDetailSerializer(term).data)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        serializer = CancelTermRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user_id = request.headers.get('X-User-Id')
        user = UserModel.objects.filter(id=user_id).first() if user_id else (request.user if request.user.is_authenticated else UserModel.objects.first())

        try:
            term = TermService.cancel_term(
                term_id=int(pk),
                user=user,
                reason=serializer.validated_data['reason']
            )
            return Response(TermDetailSerializer(term).data)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        total = Term.objects.count()
        drafts = Term.objects.filter(status=TermStatus.DRAFT).count()
        pending_signatures = Term.objects.filter(status=TermStatus.PENDING_SIGNATURES).count()
        pending_it = Term.objects.filter(status=TermStatus.PENDING_IT_SIGNATURE).count()
        completed = Term.objects.filter(status=TermStatus.COMPLETED).count()
        cancelled = Term.objects.filter(status=TermStatus.CANCELLED).count()
        sharepoint_failed = Term.objects.filter(sharepoint_sync__status=SharePointSyncStatus.FAILED).count()

        recent_terms = Term.objects.all().order_by('-created_at')[:8]
        recent_serialized = TermListSerializer(recent_terms, many=True).data

        return Response({
            'total': total,
            'drafts': drafts,
            'pending_signatures': pending_signatures,
            'pending_it': pending_it,
            'completed': completed,
            'cancelled': cancelled,
            'sharepoint_failed': sharepoint_failed,
            'recent_terms': recent_serialized
        })
