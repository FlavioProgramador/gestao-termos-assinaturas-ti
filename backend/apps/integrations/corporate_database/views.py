from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from .services import EmployeeService

class EmployeeSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        query = request.query_params.get('q', '')
        employees = EmployeeService.search_employees(query)
        return Response(employees)

class EmployeeDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, external_id):
        employee = EmployeeService.get_by_external_id(external_id)
        if employee:
            return Response(employee)
        return Response({'detail': 'Colaborador não encontrado na base corporativa'}, status=status.HTTP_404_NOT_FOUND)
