from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.contrib.auth import get_user_model
from .models import TermSignature, SignerRole
from .serializers import TermSignatureSerializer, SignTermRequestSerializer
from .services import SignatureService

UserModel = get_user_model()

def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip

class TermSignatureViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TermSignature.objects.all()
    serializer_class = TermSignatureSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = super().get_queryset()
        term_id = self.request.query_params.get('term_id')
        if term_id:
            qs = qs.filter(term_id=term_id)
        return qs

    @action(detail=False, methods=['post'], url_path='sign/(?P<term_id>[^/.]+)')
    def sign_term(self, request, term_id=None):
        serializer = SignTermRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Retrieve user from header or session
        user_id = request.headers.get('X-User-Id')
        user = None
        if user_id:
            try:
                user = UserModel.objects.get(id=user_id)
            except (UserModel.DoesNotExist, ValueError):
                pass
        if not user and request.user.is_authenticated:
            user = request.user

        ip = get_client_ip(request)
        role = serializer.validated_data['signer_role']
        accepted = serializer.validated_data['declaration_accepted']
        sig_img = serializer.validated_data.get('signature_image')

        try:
            signature = SignatureService.sign_term(
                term_id=int(term_id),
                signer_role=role,
                user=user,
                ip_address=ip,
                declaration_accepted=accepted,
                signature_image=sig_img
            )
            return Response(TermSignatureSerializer(signature).data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'detail': f'Erro ao processar assinatura: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
