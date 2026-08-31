from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.db.models import Q, Count
from django.contrib.auth import get_user_model
from .models import Term, TermStatus, Equipment
from .serializers import (
    TermListSerializer, TermDetailSerializer, CreateTermRequestSerializer,
    UpdateDraftRequestSerializer, CancelTermRequestSerializer,
    EquipmentSerializer, EquipmentLineageSerializer
)
from .services import TermService
from apps.integrations.sharepoint.models import SharePointSyncStatus

from rest_framework.pagination import PageNumberPagination
from django.db.models import F, ExpressionWrapper, fields, Avg
from django.db.models.functions import TruncMonth

UserModel = get_user_model()

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

class TermViewSet(viewsets.ModelViewSet):
    queryset = Term.objects.all().select_related('template', 'sharepoint_sync').prefetch_related('signatures', 'data_fields')
    permission_classes = [AllowAny]
    pagination_class = StandardResultsSetPagination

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

        # Gráficos e Métricas Avançadas
        terms_by_month = Term.objects.annotate(
            month=TruncMonth('created_at')
        ).values('month').annotate(
            signed=Count('id', filter=Q(status=TermStatus.COMPLETED)),
            pending=Count('id', filter=Q(status__in=[TermStatus.PENDING_SIGNATURES, TermStatus.PENDING_IT_SIGNATURE]))
        ).order_by('month')

        formatted_terms_by_month = [
            {
                'month': entry['month'].strftime('%Y-%m'),
                'signed': entry['signed'],
                'pending': entry['pending']
            } for entry in terms_by_month if entry['month']
        ]

        pending_by_position = Term.objects.filter(
            status__in=[TermStatus.PENDING_SIGNATURES, TermStatus.PENDING_IT_SIGNATURE]
        ).values('employee_position').annotate(
            count=Count('id')
        ).order_by('-count')[:5]

        formatted_pending_by_position = [
            {
                'position': entry['employee_position'] or 'Não Definido',
                'count': entry['count']
            } for entry in pending_by_position
        ]

        avg_time = Term.objects.filter(
            status=TermStatus.COMPLETED,
            completed_at__isnull=False
        ).annotate(
            duration=ExpressionWrapper(
                F('completed_at') - F('created_at'),
                output_field=fields.DurationField()
            )
        ).aggregate(avg_duration=Avg('duration'))
        
        avg_duration = avg_time['avg_duration']
        if avg_duration:
            total_seconds = avg_duration.total_seconds()
            avg_days = int(total_seconds // 86400)
            avg_hours = int((total_seconds % 86400) // 3600)
            avg_signature_time_str = f"{avg_days} dias, {avg_hours}h"
        else:
            avg_signature_time_str = "N/A"

        terms_by_status = Term.objects.values('status').annotate(count=Count('id'))
        formatted_terms_by_status = [
            {'status': entry['status'], 'count': entry['count']}
            for entry in terms_by_status
        ]

        terms_by_template = Term.objects.values('template__name').annotate(count=Count('id'))
        formatted_terms_by_template = [
            {'template': entry['template__name'], 'count': entry['count']}
            for entry in terms_by_template
        ]

        total_by_position = Term.objects.values('employee_position').annotate(
            count=Count('id')
        ).order_by('-count')[:5]

        formatted_total_by_position = [
            {
                'position': entry['employee_position'] or 'Não Definido',
                'count': entry['count']
            } for entry in total_by_position
        ]

        cancelled_by_month = Term.objects.filter(status=TermStatus.CANCELLED).annotate(
            month=TruncMonth('created_at')
        ).values('month').annotate(
            count=Count('id')
        ).order_by('month')

        formatted_cancelled_by_month = [
            {
                'month': entry['month'].strftime('%Y-%m'),
                'count': entry['count']
            } for entry in cancelled_by_month if entry['month']
        ]

        avg_time_by_month_qs = Term.objects.filter(
            status=TermStatus.COMPLETED,
            completed_at__isnull=False
        ).annotate(
            month=TruncMonth('created_at'),
            duration=ExpressionWrapper(
                F('completed_at') - F('created_at'),
                output_field=fields.DurationField()
            )
        ).values('month').annotate(
            avg_duration=Avg('duration')
        ).order_by('month')

        formatted_avg_time_by_month = []
        for entry in avg_time_by_month_qs:
            if entry['month'] and entry['avg_duration']:
                total_hours = int(entry['avg_duration'].total_seconds() // 3600)
                formatted_avg_time_by_month.append({
                    'month': entry['month'].strftime('%Y-%m'),
                    'hours': total_hours
                })

        pending_by_manager = Term.objects.filter(
            status__in=[TermStatus.PENDING_SIGNATURES, TermStatus.PENDING_IT_SIGNATURE]
        ).values('manager_name').annotate(
            count=Count('id')
        ).order_by('-count')[:5]

        formatted_pending_by_manager = [
            {
                'manager': entry['manager_name'] or 'Sem Gestor',
                'count': entry['count']
            } for entry in pending_by_manager
        ]

        return Response({
            'total': total,
            'drafts': drafts,
            'pending_signatures': pending_signatures,
            'pending_it': pending_it,
            'completed': completed,
            'cancelled': cancelled,
            'sharepoint_failed': sharepoint_failed,
            'recent_terms': recent_serialized,
            'terms_by_month': formatted_terms_by_month,
            'pending_by_position': formatted_pending_by_position,
            'avg_signature_time': avg_signature_time_str,
            'terms_by_status': formatted_terms_by_status,
            'terms_by_template': formatted_terms_by_template,
            'total_by_position': formatted_total_by_position,
            'cancelled_by_month': formatted_cancelled_by_month,
            'avg_time_by_month': formatted_avg_time_by_month,
            'pending_by_manager': formatted_pending_by_manager,
        })

class EquipmentViewSet(viewsets.ModelViewSet):
    queryset = Equipment.objects.all()
    serializer_class = EquipmentSerializer
    permission_classes = [AllowAny]
    pagination_class = StandardResultsSetPagination

    @action(detail=True, methods=['get'])
    def lineage(self, request, pk=None):
        equipment = self.get_object()
        # Get all terms associated with this equipment, ordered by creation date
        terms = equipment.terms.all().order_by('-created_at')
        serializer = EquipmentLineageSerializer(terms, many=True)
        return Response({
            'equipment': EquipmentSerializer(equipment).data,
            'lineage': serializer.data
        })
