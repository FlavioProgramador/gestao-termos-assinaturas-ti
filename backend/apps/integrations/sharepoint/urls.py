from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SharePointSyncViewSet

router = DefaultRouter()
router.register(r'sync', SharePointSyncViewSet, basename='sharepoint-sync')

urlpatterns = [
    path('', include(router.urls)),
]
