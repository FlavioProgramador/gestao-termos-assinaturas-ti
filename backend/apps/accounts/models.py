from django.contrib.auth.models import AbstractUser
from django.db import models

class UserRole(models.TextChoices):
    TI_ADMIN = 'TI_ADMIN', 'TI / Administrador'
    EMPLOYEE = 'EMPLOYEE', 'Colaborador'
    MANAGER = 'MANAGER', 'Gestor'

class User(AbstractUser):
    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.EMPLOYEE,
        help_text="Perfil de acesso no SGTA"
    )
    cpf = models.CharField(max_length=14, blank=True, null=True, help_text="CPF formatado: 000.000.000-00")
    registration_id = models.CharField(max_length=50, blank=True, null=True, help_text="Matrícula / ID Corporativo")
    position = models.CharField(max_length=100, blank=True, null=True, help_text="Cargo do colaborador")
    department = models.CharField(max_length=100, blank=True, null=True, help_text="Departamento")
    manager = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='subordinates',
        help_text="Gestor imediato"
    )

    class Meta:
        verbose_name = 'Usuário'
        verbose_name_plural = 'Usuários'
        ordering = ['first_name', 'last_name', 'username']

    @property
    def full_name(self):
        full = f"{self.first_name} {self.last_name}".strip()
        return full if full else self.username

    def __str__(self):
        return f"{self.full_name} ({self.get_role_display()})"
