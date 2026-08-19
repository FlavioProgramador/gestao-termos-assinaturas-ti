from django.contrib import admin
from .models import TermHistory

@admin.register(TermHistory)
class TermHistoryAdmin(admin.ModelAdmin):
    list_display = ('term', 'action', 'performed_by', 'created_at')
    list_filter = ('action', 'created_at')
    search_fields = ('term__number', 'description', 'performed_by__username', 'performed_by__first_name')
    readonly_fields = ('term', 'action', 'description', 'performed_by', 'metadata', 'created_at')
