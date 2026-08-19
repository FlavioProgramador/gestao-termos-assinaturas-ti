from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TermSignatureViewSet

router = DefaultRouter()
router.register(r'', TermSignatureViewSet, basename='signature')

urlpatterns = [
    path('', include(router.urls)),
]
