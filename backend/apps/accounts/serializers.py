from rest_framework import serializers
from .models import User, UserRole

class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    manager_name = serializers.CharField(source='manager.full_name', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'full_name', 'role', 'role_display', 'cpf',
            'registration_id', 'position', 'department',
            'manager', 'manager_name', 'is_active', 'is_staff'
        ]
        read_only_fields = ['id', 'is_staff']

class SwitchUserSerializer(serializers.Serializer):
    user_id = serializers.IntegerField(required=True)
