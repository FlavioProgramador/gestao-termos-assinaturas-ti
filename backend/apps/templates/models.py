from django.db import models

class TemplateCategory(models.TextChoices):
    NOTEBOOKS = 'Notebooks', 'Notebooks'
    CELULARES = 'Celulares', 'Celulares'
    EMPRESTIMOS = 'Empréstimos', 'Empréstimos'
    OUTROS = 'Outros', 'Outros / Diversos'

class Template(models.Model):
    name = models.CharField(max_length=255, help_text="Nome do Modelo (ex: Termo de Responsabilidade – Definitivo Notebook)")
    slug = models.SlugField(max_length=255, unique=True, help_text="Identificador único em slug")
    category = models.CharField(
        max_length=50,
        choices=TemplateCategory.choices,
        default=TemplateCategory.NOTEBOOKS,
        help_text="Categoria para organização automática de pastas no SharePoint"
    )
    sharepoint_folder = models.CharField(
        max_length=100,
        default="Notebooks",
        help_text="Subpasta no SharePoint (ex: Notebooks, Celulares, Empréstimos)"
    )
    description = models.TextField(blank=True, help_text="Descrição do objetivo deste modelo")
    content = models.TextField(help_text="Texto padrão do termo contendo variáveis dinâmicas {{VARIAVEL}}")
    version = models.CharField(max_length=20, default="1.0", help_text="Versão do modelo (ex: 1.0, 1.1, 2.0)")
    is_active = models.BooleanField(default=True, help_text="Indica se o modelo está ativo para emissão")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Modelo de Termo'
        verbose_name_plural = 'Modelos de Termos'
        ordering = ['name', '-version']

    def __str__(self):
        return f"{self.name} (v{self.version})"

    def render_content(self, context: dict) -> str:
        """
        Renders template content replacing {{KEY}} with context values.
        """
        rendered = self.content
        for key, value in context.items():
            clean_key = key.upper().strip()
            placeholder = f"{{{{{clean_key}}}}}"
            rendered = rendered.replace(placeholder, str(value or ''))
        return rendered
