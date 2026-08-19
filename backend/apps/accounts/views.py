from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import login, logout, get_user_model
from .models import User, UserRole
from .serializers import UserSerializer, SwitchUserSerializer

UserModel = get_user_model()

class UserViewSet(viewsets.ModelViewSet):
    queryset = UserModel.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = super().get_queryset()
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(first_name__icontains=search) | qs.filter(last_name__icontains=search) | qs.filter(email__icontains=search)
        return qs

    @action(detail=False, methods=['get'])
    def me(self, request):
        # Support X-User-Id or session or fallback to first TI_ADMIN
        user_id = request.headers.get('X-User-Id')
        user = None
        if user_id:
            try:
                user = UserModel.objects.get(id=user_id)
            except (UserModel.DoesNotExist, ValueError):
                pass
        
        if not user and request.user.is_authenticated:
            user = request.user
        
        if not user:
            user = UserModel.objects.filter(role=UserRole.TI_ADMIN).first() or UserModel.objects.first()

        if user:
            return Response(UserSerializer(user).data)
        return Response({'detail': 'No active user found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def switch_user(self, request):
        serializer = SwitchUserSerializer(data=request.data)
        if serializer.is_valid():
            try:
                user = UserModel.objects.get(id=serializer.validated_data['user_id'])
                return Response(UserSerializer(user).data)
            except UserModel.DoesNotExist:
                return Response({'detail': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
