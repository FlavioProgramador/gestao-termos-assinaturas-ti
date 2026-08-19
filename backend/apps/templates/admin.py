from django.contrib import admin
from .models import Template

@admin.register(Template)
class TemplateAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'version', 'is_active', 'created_at', 'updated_at')
    list_filter = ('is_active', 'version')
    search_fields = ('name', 'slug', 'content')
    prepopulated_fields = {'slug': ('name',)}
