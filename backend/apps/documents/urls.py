from django.urls import path
from .views import TermDocumentDownloadView, TermDocumentHashVerifyView

urlpatterns = [
    path('terms/<int:term_id>/pdf/', TermDocumentDownloadView.as_view(), name='term-pdf-download'),
    path('terms/<int:term_id>/verify/', TermDocumentHashVerifyView.as_view(), name='term-pdf-verify'),
]
