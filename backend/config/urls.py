from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/templates/', include('apps.templates.urls')),
    path('api/terms/', include('apps.terms.urls')),
    path('api/signatures/', include('apps.signatures.urls')),
    path('api/documents/', include('apps.documents.urls')),
    path('api/audit/', include('apps.audit.urls')),
    path('api/corporate/', include('apps.integrations.corporate_database.urls')),
    path('api/sharepoint/', include('apps.integrations.sharepoint.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
