from django.test import TestCase
from django.utils import timezone
from apps.accounts.models import User, UserRole
from apps.templates.models import Template
from apps.terms.models import Term, TermStatus, DataSource
from apps.terms.services import TermService
from apps.signatures.models import SignerRole, SignatureStatus
from apps.signatures.services import SignatureService

class SGTAWorkflowTests(TestCase):
    def setUp(self):
        self.ti_user = User.objects.create_user(
            username='admin.ti',
            email='ti@empresa.com.br',
            role=UserRole.TI_ADMIN,
            first_name='Admin',
            last_name='TI'
        )
        self.manager_user = User.objects.create_user(
            username='gestor.carlos',
            email='carlos@empresa.com.br',
            role=UserRole.MANAGER,
            first_name='Carlos',
            last_name='Lima'
        )
        self.employee_user = User.objects.create_user(
            username='sarah.colab',
            email='sarah@empresa.com.br',
            role=UserRole.EMPLOYEE,
            first_name='Sarah',
            last_name='França'
        )
        self.template = Template.objects.create(
            name='Termo de Responsabilidade',
            slug='termo-resp',
            content='Eu, {{NOME}}, CPF {{CPF}}, recebi o notebook {{MODELO}} S/N {{NUMERO_SERIE}}.',
            version='1.0',
            is_active=True
        )

    def test_term_creation_draft_and_override(self):
        term = TermService.create_term(
            template_id=self.template.id,
            employee_data={
                'external_id': 'EMP-001',
                'name': 'Sarah França',
                'cpf': '111.222.333-44',
                'email': 'sarah@empresa.com.br',
                'position': 'Analista',
                'manager_name': 'Carlos Lima',
                'manager_email': 'carlos@empresa.com.br'
            },
            equipment_data={
                'model': 'Dell XPS 13',
                'serial_number': 'SN123456',
                'ram': '16GB',
                'storage': '512GB',
                'asset_tag': 'PAT-999'
            },
            created_by=self.ti_user,
            send_now=False
        )
        self.assertEqual(term.status, TermStatus.DRAFT)
        self.assertTrue(term.number.startswith('TERMO_'))
        self.assertIn('Sarah França', term.rendered_content_snapshot)
        self.assertIn('Dell XPS 13', term.rendered_content_snapshot)

        # Update draft
        updated_term = TermService.update_draft(
            term_id=term.id,
            employee_data={'name': 'Sarah da Silva França', 'position': 'Analista Sênior'},
            equipment_data={'model': 'Dell XPS 15', 'serial_number': 'SN999999'},
            user=self.ti_user
        )
        self.assertEqual(updated_term.employee_name, 'Sarah da Silva França')
        self.assertIn('Dell XPS 15', updated_term.rendered_content_snapshot)

    def test_signature_workflow_manager_first_then_employee_then_ti(self):
        """
        Manager signs FIRST, Employee signs SECOND, TI signs LAST.
        """
        term = TermService.create_term(
            template_id=self.template.id,
            employee_data={
                'name': 'Sarah França',
                'cpf': '111.222.333-44',
                'email': 'sarah@empresa.com.br',
                'manager_name': 'Carlos Lima',
                'manager_email': 'carlos@empresa.com.br'
            },
            equipment_data={'model': 'MacBook Pro', 'serial_number': 'MBP001'},
            created_by=self.ti_user,
            send_now=True
        )
        self.assertEqual(term.status, TermStatus.PENDING_SIGNATURES)

        # TI tries to sign prematurely -> MUST FAIL
        with self.assertRaises(ValueError):
            SignatureService.sign_term(term.id, SignerRole.IT, self.ti_user)

        # Manager signs first
        mgr_sig = SignatureService.sign_term(term.id, SignerRole.MANAGER, self.manager_user)
        self.assertEqual(mgr_sig.status, SignatureStatus.SIGNED)
        term.refresh_from_db()
        self.assertEqual(term.status, TermStatus.PENDING_SIGNATURES) # Still waiting employee

        # TI tries to sign while Employee is still pending -> MUST FAIL
        with self.assertRaises(ValueError):
            SignatureService.sign_term(term.id, SignerRole.IT, self.ti_user)

        # Employee signs second -> UNLOCKS TI
        emp_sig = SignatureService.sign_term(term.id, SignerRole.EMPLOYEE, self.employee_user)
        self.assertEqual(emp_sig.status, SignatureStatus.SIGNED)
        term.refresh_from_db()
        self.assertEqual(term.status, TermStatus.PENDING_IT_SIGNATURE)

        it_sig = term.signatures.get(signer_role=SignerRole.IT)
        self.assertEqual(it_sig.status, SignatureStatus.PENDING)

        # TI signs last -> COMPLETED + PDF + HASH
        final_sig = SignatureService.sign_term(term.id, SignerRole.IT, self.ti_user)
        self.assertEqual(final_sig.status, SignatureStatus.SIGNED)
        term.refresh_from_db()
        self.assertEqual(term.status, TermStatus.COMPLETED)
        self.assertIsNotNone(term.document_file)
        self.assertIsNotNone(term.document_hash)
        self.assertEqual(len(term.document_hash), 64)

    def test_cancellation_rules(self):
        term = TermService.create_term(
            template_id=self.template.id,
            employee_data={'name': 'Sarah França'},
            equipment_data={'model': 'Dell'},
            created_by=self.ti_user,
            send_now=True
        )
        cancelled = TermService.cancel_term(term.id, self.ti_user, reason="Cancelamento de admissão")
        self.assertEqual(cancelled.status, TermStatus.CANCELLED)

        # Cannot sign cancelled term
        with self.assertRaises(ValueError):
            SignatureService.sign_term(term.id, SignerRole.EMPLOYEE, self.employee_user)
