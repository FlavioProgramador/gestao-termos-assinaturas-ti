from django.urls import path
from .views import EmployeeSearchView, EmployeeDetailView

urlpatterns = [
    path('employees/', EmployeeSearchView.as_view(), name='employee-search'),
    path('employees/<str:external_id>/', EmployeeDetailView.as_view(), name='employee-detail'),
]
