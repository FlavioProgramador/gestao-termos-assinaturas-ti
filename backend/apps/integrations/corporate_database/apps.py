from django.apps import AppConfig

class CorporateDatabaseConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.integrations.corporate_database'
    verbose_name = 'Integração - Base Corporativa de Funcionários'
