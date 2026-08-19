import re
from typing import List, Dict, Optional

# Mock corporate read-only database of company employees
CORPORATE_EMPLOYEES_DIRECTORY = [
    {
        "external_id": "EMP-00101",
        "registration_id": "104928",
        "name": "Sarah da Silva França",
        "cpf": "123.456.789-00",
        "position": "Analista de Operações Pleno",
        "department": "Operações & Logística",
        "email": "sarah.franca@empresa.com.br",
        "manager_name": "Carlos Eduardo Lima",
        "manager_email": "carlos.lima@empresa.com.br",
        "manager_position": "Gerente de Operações",
        "admission_date": "2023-04-10",
        "status": "ATIVO"
    },
    {
        "external_id": "EMP-00102",
        "registration_id": "105831",
        "name": "Lucas Gabriel Mendonça",
        "cpf": "234.567.890-11",
        "position": "Desenvolvedor Backend Sênior",
        "department": "Tecnologia & Inovação",
        "email": "lucas.mendonca@empresa.com.br",
        "manager_name": "Mariana Souza Santos",
        "manager_email": "mariana.santos@empresa.com.br",
        "manager_position": "Diretora de TI",
        "admission_date": "2022-01-15",
        "status": "ATIVO"
    },
    {
        "external_id": "EMP-00103",
        "registration_id": "106294",
        "name": "Beatriz Helena Costa",
        "cpf": "345.678.901-22",
        "position": "Especialista em Marketing Digital",
        "department": "Marketing",
        "email": "beatriz.costa@empresa.com.br",
        "manager_name": "Roberto Albuquerque",
        "manager_email": "roberto.albuquerque@empresa.com.br",
        "manager_position": "Gerente de Marketing",
        "admission_date": "2024-02-01",
        "status": "ATIVO"
    },
    {
        "external_id": "EMP-00104",
        "registration_id": "107119",
        "name": "Rodrigo Ramos Carvalho",
        "cpf": "456.789.012-33",
        "position": "Analista Financeiro Júnior",
        "department": "Financeiro & Controladoria",
        "email": "rodrigo.carvalho@empresa.com.br",
        "manager_name": "Fernanda Ribeiro Alves",
        "manager_email": "fernanda.alves@empresa.com.br",
        "manager_position": "Coordenadora Financeira",
        "admission_date": "2025-06-12",
        "status": "ATIVO"
    },
    {
        "external_id": "EMP-00105",
        "registration_id": "108305",
        "name": "Juliana Paes Vasconcelos",
        "cpf": "567.890.123-44",
        "position": "Designer de Produto (UI/UX)",
        "department": "Tecnologia & Produto",
        "email": "juliana.vasconcelos@empresa.com.br",
        "manager_name": "Mariana Souza Santos",
        "manager_email": "mariana.santos@empresa.com.br",
        "manager_position": "Diretora de TI",
        "admission_date": "2023-11-20",
        "status": "ATIVO"
    },
    {
        "external_id": "EMP-00106",
        "registration_id": "109442",
        "name": "Thiago Monteiro Barbosa",
        "cpf": "678.901.234-55",
        "position": "Consultor Jurídico Corporativo",
        "department": "Jurídico & Compliance",
        "email": "thiago.barbosa@empresa.com.br",
        "manager_name": "Dr. Fernando Gusmão",
        "manager_email": "fernando.gusmao@empresa.com.br",
        "manager_position": "Diretor Jurídico",
        "admission_date": "2021-08-01",
        "status": "ATIVO"
    }
]

def clean_digits(value: str) -> str:
    return re.sub(r'\D', '', value or '')

class EmployeeService:
    @staticmethod
    def search_employees(query: str) -> List[Dict]:
        """
        Performs read-only search on corporate directory by:
        - Name
        - Registration ID (Matrícula)
        - CPF
        - Email
        """
        if not query or not query.strip():
            return CORPORATE_EMPLOYEES_DIRECTORY

        q = query.strip().lower()
        q_digits = clean_digits(query)

        results = []
        for emp in CORPORATE_EMPLOYEES_DIRECTORY:
            emp_name = emp['name'].lower()
            emp_email = emp['email'].lower()
            emp_reg = emp['registration_id'].lower()
            emp_cpf_digits = clean_digits(emp['cpf'])

            if (q in emp_name or 
                q in emp_email or 
                q in emp_reg or 
                (q_digits and q_digits in emp_cpf_digits)):
                results.append(emp)

        return results

    @staticmethod
    def get_by_external_id(external_id: str) -> Optional[Dict]:
        for emp in CORPORATE_EMPLOYEES_DIRECTORY:
            if emp['external_id'] == external_id:
                return emp
        return None

    @staticmethod
    def get_by_cpf(cpf: str) -> Optional[Dict]:
        target = clean_digits(cpf)
        for emp in CORPORATE_EMPLOYEES_DIRECTORY:
            if clean_digits(emp['cpf']) == target:
                return emp
        return None
