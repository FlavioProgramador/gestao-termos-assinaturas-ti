from django.db import models
from django.conf import settings

class TermStatus(models.TextChoices):
    DRAFT = 'DRAFT', 'Rascunho'
    PENDING_SIGNATURES = 'PENDING_SIGNATURES', 'Aguardando Assinaturas'
    PENDING_IT_SIGNATURE = 'PENDING_IT_SIGNATURE', 'Aguardando Assinatura TI'
    COMPLETED = 'COMPLETED', 'Concluído'
    CANCELLED = 'CANCELLED', 'Cancelado'

class DataSource(models.TextChoices):
    CORPORATE_DATABASE = 'CORPORATE_DATABASE', 'Base Corporativa'
    MANUAL = 'MANUAL', 'Entrada Manual'
    MANUAL_OVERRIDE = 'MANUAL_OVERRIDE', 'Sobrescrita Manual'
    SYSTEM = 'SYSTEM', 'Sistema'

class EquipmentStatus(models.TextChoices):
    AVAILABLE = 'AVAILABLE', 'Disponível'
    IN_USE = 'IN_USE', 'Em Uso'
    MAINTENANCE = 'MAINTENANCE', 'Em Manutenção'
    DECOMMISSIONED = 'DECOMMISSIONED', 'Descontinuado'

class Equipment(models.Model):
    name = models.CharField(max_length=255, help_text="Nome/Modelo do Equipamento (ex: Notebook Dell Latitude 3420)")
    serial_number = models.CharField(max_length=100, unique=True, db_index=True, help_text="Número de Série / Service Tag")
    asset_tag = models.CharField(max_length=100, blank=True, null=True, help_text="Número de Patrimônio")
    status = models.CharField(max_length=30, choices=EquipmentStatus.choices, default=EquipmentStatus.AVAILABLE)
    purchase_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Equipamento'
        verbose_name_plural = 'Equipamentos'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} (SN: {self.serial_number})"

class Term(models.Model):
    number = models.CharField(max_length=50, unique=True, db_index=True, help_text="Número sequencial (ex: TERMO_000001)")
    template = models.ForeignKey('templates.Template', on_delete=models.PROTECT, related_name='terms')
    template_version = models.CharField(max_length=20)
    template_content_snapshot = models.TextField(help_text="Snapshot imutável do modelo no momento da criação/envio")
    rendered_content_snapshot = models.TextField(blank=True, default="", help_text="Texto final renderizado com variáveis preenchidas")
    status = models.CharField(max_length=30, choices=TermStatus.choices, default=TermStatus.DRAFT, db_index=True)
    
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='created_terms')
    
    # Employee info cached for quick listing and search
    employee_external_id = models.CharField(max_length=50, blank=True, null=True)
    employee_name = models.CharField(max_length=255, db_index=True)
    employee_email = models.EmailField(blank=True, null=True, db_index=True)
    employee_cpf = models.CharField(max_length=20, blank=True, null=True, db_index=True)
    employee_position = models.CharField(max_length=150, blank=True, null=True)
    
    # Manager info
    manager_name = models.CharField(max_length=255, blank=True, null=True)
    manager_email = models.EmailField(blank=True, null=True)
    
    # Document storage & audit hash
    document_file = models.FileField(upload_to='terms/%Y/%m/', null=True, blank=True)
    document_hash = models.CharField(max_length=64, blank=True, null=True, help_text="Hash SHA-256 do PDF final")
    
    # Linked equipments
    equipments = models.ManyToManyField(Equipment, related_name='terms', blank=True, help_text="Equipamentos vinculados a este termo")
    
    # Workflow timestamps
    completed_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    cancelled_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='cancelled_terms')
    cancellation_reason = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Termo'
        verbose_name_plural = 'Termos'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.number} - {self.employee_name} ({self.get_status_display()})"

    @classmethod
    def generate_next_number(cls) -> str:
        last = cls.objects.order_by('-id').first()
        next_id = (last.id + 1) if last else 1
        return f"TERMO_{next_id:06d}"

class TermData(models.Model):
    term = models.ForeignKey(Term, on_delete=models.CASCADE, related_name='data_fields')
    field_name = models.CharField(max_length=100, help_text="Nome da variável (ex: NOME, CPF, MODELO, NUMERO_SERIE)")
    field_value = models.TextField(blank=True, default="")
    source = models.CharField(max_length=30, choices=DataSource.choices, default=DataSource.MANUAL)
    original_value = models.TextField(blank=True, default="", help_text="Valor original antes da edição manual se aplicável")
    edited_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    edited_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Dado do Termo'
        verbose_name_plural = 'Dados dos Termos'
        unique_together = ('term', 'field_name')

    def __str__(self):
        return f"{self.term.number}: {self.field_name}={self.field_value}"
