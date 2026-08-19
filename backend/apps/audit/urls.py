from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TermHistoryViewSet

router = DefaultRouter()
router.register(r'history', TermHistoryViewSet, basename='term-history')

urlpatterns = [
    path('', include(router.urls)),
]
