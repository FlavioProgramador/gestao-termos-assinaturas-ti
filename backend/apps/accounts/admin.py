from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'role', 'position', 'department', 'is_staff')
    list_filter = ('role', 'is_staff', 'is_active', 'department')
    fieldsets = UserAdmin.fieldsets + (
        ('Perfil Corporativo SGTA', {
            'fields': ('role', 'cpf', 'registration_id', 'position', 'department', 'manager')
        }),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Perfil Corporativo SGTA', {
            'fields': ('role', 'cpf', 'registration_id', 'position', 'department', 'manager')
        }),
    )
