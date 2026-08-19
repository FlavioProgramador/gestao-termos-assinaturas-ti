from .models import TermHistory, AuditAction

class AuditService:
    @staticmethod
    def record_event(term, action: str, description: str, performed_by=None, metadata: dict = None):
        """
        Records an immutable audit event for a given term.
        """
        return TermHistory.objects.create(
            term=term,
            action=action,
            description=description,
            performed_by=performed_by,
            metadata=metadata or {}
        )
