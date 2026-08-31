import os
from django.http import FileResponse, Http404, HttpResponse
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from apps.terms.models import Term
from .services import DocumentService

class TermDocumentDownloadView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, term_id):
        try:
            term = Term.objects.get(id=term_id)
        except Term.DoesNotExist:
            raise Http404("Termo não encontrado")

        if not term.document_file:
            # If completed but PDF missing, generate on the fly
            if term.status == 'COMPLETED':
                DocumentService.generate_final_pdf(term)
            else:
                return Response(
                    {'detail': 'O documento PDF só está disponível após a conclusão de todas as assinaturas.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if not os.path.exists(term.document_file.path):
            DocumentService.generate_final_pdf(term)

        clean_emp = "_".join(term.employee_name.upper().split())
        filename = f"{term.number}_{clean_emp}.pdf"

        response = FileResponse(open(term.document_file.path, 'rb'), content_type='application/pdf')
        response['Content-Disposition'] = f'inline; filename="{filename}"'
        return response

class TermDocumentHashVerifyView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, term_id):
        try:
            term = Term.objects.get(id=term_id)
        except (Term.DoesNotExist, ValueError):
            return Response({'detail': 'Termo não encontrado'}, status=status.HTTP_404_NOT_FOUND)

        signatures = [
            {
                'role': s.get_signer_role_display(),
                'name': s.signer_name,
                'email': s.signer_email,
                'status': s.status,
                'signed_at': s.signed_at.isoformat() if s.signed_at else None,
            }
            for s in term.signatures.all().order_by('id')
        ]

        return Response({
            'id': term.id,
            'term_number': term.number,
            'template_name': term.template.name if term.template else 'Termo de Responsabilidade',
            'employee_name': term.employee_name,
            'employee_position': term.employee_position,
            'status': term.status,
            'status_display': term.get_status_display(),
            'document_hash': term.document_hash,
            'is_valid': bool(term.document_hash and term.status == 'COMPLETED'),
            'completed_at': term.completed_at,
            'created_at': term.created_at,
            'signatures': signatures,
        })
