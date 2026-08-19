from django.contrib import admin
from .models import Term, TermData

class TermDataInline(admin.TabularInline):
    model = TermData
    extra = 0
    fields = ('field_name', 'field_value', 'source', 'original_value')

@admin.register(Term)
class TermAdmin(admin.ModelAdmin):
    list_display = ('number', 'template', 'employee_name', 'status', 'created_at', 'completed_at')
    list_filter = ('status', 'template', 'created_at')
    search_fields = ('number', 'employee_name', 'employee_cpf', 'employee_email')
    inlines = [TermDataInline]

@admin.register(TermData)
class TermDataAdmin(admin.ModelAdmin):
    list_display = ('term', 'field_name', 'field_value', 'source', 'edited_at')
    list_filter = ('source', 'field_name')
    search_fields = ('term__number', 'field_name', 'field_value')
