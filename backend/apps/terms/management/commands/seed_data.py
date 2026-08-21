from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from apps.accounts.models import UserRole
from apps.templates.models import Template
from apps.terms.models import Term, TermStatus
from apps.terms.services import TermService
from apps.signatures.services import SignatureService
from apps.signatures.models import SignerRole

User = get_user_model()

EQUIPMENT_RESPONSIBILITY_TEXT = """TERMO DE RESPONSABILIDADE E ENTREGA DE EQUIPAMENTOS

1. OBJETO E DISPONIBILIZAÇÃO
Pelo presente instrumento, a Empresa disponibiliza ao(à) Empregado(a) {{NOME}}, inscrito(a) no CPF sob o nº {{CPF}}, no cargo de {{CARGO}}, os equipamentos de tecnologia discriminados abaixo para uso exclusivo no desempenho de suas funções laborais:

• Notebook modelo {{MODELO}}, com número de série {{NUMERO_SERIE}}, {{RAM}} de memória RAM e {{ARMAZENAMENTO}} de armazenamento.
• Etiqueta de Patrimônio / Ativo Corporativo: {{ETIQUETA}}.

2. OBRIGAÇÕES DO EMPREGADO
O(A) Empregado(a) declara receber os equipamentos descritos acima em perfeito estado de conservação e pleno funcionamento, assumindo o compromisso formal de:
I - Zelar pela guarda, integridade, conservação e manutenção dos equipamentos, utilizando-os com o devido cuidado e exclusivamente para fins profissionais;
II - Não permitir o uso, empréstimo, cessão ou manuseio dos equipamentos por terceiros sob qualquer pretexto;
III - Comunicar imediatamente à área de Tecnologia da Informação (TI) qualquer anomalia, defeito, dano, extravio, furto ou roubo, arcando com os custos devidos em caso de dolo ou culpa comprovada;
IV - Devolver integralmente os equipamentos à Empresa nas mesmas condições em que os recebeu (ressalvado o desgaste natural pelo uso regular) no ato do término do contrato de trabalho, afastamento prolongado ou quando formalmente solicitado.

3. CONDIÇÕES GERAIS E CONFORMIDADE
O(A) Empregado(a) autoriza expressamente a realização de auditorias, inspeções e manutenções preventivas nos equipamentos pela equipe de TI, comprometendo-se a respeitar as políticas de segurança da informação e a não instalar softwares não homologados.

Data de Emissão: {{DATA}}
E, por estarem de acordo com as cláusulas deste instrumento, firmam as partes suas assinaturas eletrônicas."""

LOAN_TERM_TEXT = """TERMO DE EMPRÉSTIMO TEMPORÁRIO DE EQUIPAMENTO DE TI

1. DO EMPRÉSTIMO TEMPORÁRIO
A Empresa entrega temporariamente ao(à) colaborador(a) {{NOME}}, portador(a) do CPF {{CPF}}, ocupante do cargo {{CARGO}}, o seguinte equipamento:
- Equipamento: {{MODELO}}
- Número de Série: {{NUMERO_SERIE}}
- Memória / Armazenamento: {{RAM}} / {{ARMAZENAMENTO}}
- Identificação Patrimonial: {{ETIQUETA}}

2. DO PRAZO E CONDIÇÕES
O presente empréstimo possui caráter temporário, devendo o equipamento ser restituído integralmente e em perfeito estado assim que cessada a necessidade de uso transitório ou mediante solicitação da área de TI.

Data de Emissão: {{DATA}}
Firmam o presente termo."""

RETURN_TERM_TEXT = """TERMO DE DEVOLUÇÃO E RECEBIMENTO DE EQUIPAMENTOS

1. DO RECEBIMENTO E DEVOLUÇÃO
A área de Tecnologia da Informação (TI) atesta o recebimento e a devolução dos equipamentos corporativos anteriormente confiados a {{NOME}}, CPF {{CPF}}, no cargo de {{CARGO}}:
- Modelo: {{MODELO}}
- Número de Série: {{NUMERO_SERIE}}
- Etiqueta de Patrimônio: {{ETIQUETA}}

2. DO ESTADO DE CONSERVAÇÃO
A equipe técnica realizou a verificação física e lógica do equipamento, dando plena quitação quanto à devolução do ativo patrimonial.

Data da Devolução: {{DATA}}
Firmam as partes a devolução."""

class Command(BaseCommand):
    help = 'Seeds initial users, templates and sample terms'

    def handle(self, *args, **options):
        self.stdout.write("Iniciando seed de dados do SGTA...")

        # 1. Users
        admin_user, _ = User.objects.get_or_create(
            username='admin.ti',
            defaults={
                'email': 'admin.ti@empresa.com.br',
                'first_name': 'Carlos',
                'last_name': 'Administrador TI',
                'role': UserRole.TI_ADMIN,
                'cpf': '000.111.222-33',
                'position': 'Coordenador de Infraestrutura de TI',
                'department': 'Tecnologia da Informação',
                'is_staff': True,
                'is_superuser': True
            }
        )
        admin_user.set_password('admin123')
        admin_user.save()

        manager_user, _ = User.objects.get_or_create(
            username='carlos.lima',
            defaults={
                'email': 'carlos.lima@empresa.com.br',
                'first_name': 'Carlos Eduardo',
                'last_name': 'Lima',
                'role': UserRole.MANAGER,
                'cpf': '999.888.777-66',
                'position': 'Gerente de Operações',
                'department': 'Operações & Logística'
            }
        )
        manager_user.set_password('gestor123')
        manager_user.save()

        employee_user, _ = User.objects.get_or_create(
            username='sarah.franca',
            defaults={
                'email': 'sarah.franca@empresa.com.br',
                'first_name': 'Sarah da Silva',
                'last_name': 'França',
                'role': UserRole.EMPLOYEE,
                'cpf': '123.456.789-00',
                'position': 'Analista de Operações Pleno',
                'department': 'Operações & Logística',
                'manager': manager_user
            }
        )
        employee_user.set_password('colab123')
        employee_user.save()

        dev_user, _ = User.objects.get_or_create(
            username='lucas.mendonca',
            defaults={
                'email': 'lucas.mendonca@empresa.com.br',
                'first_name': 'Lucas Gabriel',
                'last_name': 'Mendonça',
                'role': UserRole.EMPLOYEE,
                'cpf': '234.567.890-11',
                'position': 'Desenvolvedor Backend Sênior',
                'department': 'Tecnologia & Inovação',
                'manager': manager_user
            }
        )
        dev_user.set_password('colab123')
        dev_user.save()

        self.stdout.write(self.style.SUCCESS("[OK] Usuarios criados com sucesso."))

        # 2. Templates
        t1, _ = Template.objects.get_or_create(
            slug='termo-responsabilidade-definitivo-notebook',
            defaults={
                'name': 'Termo de Responsabilidade – Definitivo Notebook',
                'category': 'Notebooks',
                'sharepoint_folder': 'Notebooks',
                'description': 'Termo padrão para entrega de notebooks e acessórios para colaboradores.',
                'content': EQUIPMENT_RESPONSIBILITY_TEXT,
                'version': '1.0',
                'is_active': True
            }
        )

        t2, _ = Template.objects.get_or_create(
            slug='termo-responsabilidade-definitivo-celular',
            defaults={
                'name': 'Termo de Responsabilidade – Definitivo Celular',
                'category': 'Celulares',
                'sharepoint_folder': 'Celulares',
                'description': 'Termo para entrega de smartphones e chips corporativos.',
                'content': EQUIPMENT_RESPONSIBILITY_TEXT,
                'version': '1.0',
                'is_active': True
            }
        )

        t3, _ = Template.objects.get_or_create(
            slug='termo-responsabilidade-emprestimo',
            defaults={
                'name': 'Termo de Responsabilidade – Empréstimo',
                'category': 'Empréstimos',
                'sharepoint_folder': 'Empréstimos',
                'description': 'Utilizado para cessão temporária de ativos (viagens, eventos, equipamentos reserva).',
                'content': LOAN_TERM_TEXT,
                'version': '1.0',
                'is_active': True
            }
        )

        t4, _ = Template.objects.get_or_create(
            slug='termo-devolucao-equipamentos',
            defaults={
                'name': 'Termo de Devolução de Equipamentos',
                'category': 'Outros',
                'sharepoint_folder': 'Devoluções',
                'description': 'Comprovante oficial de devolução de ativos de TI no encerramento de vínculo ou substituição.',
                'content': RETURN_TERM_TEXT,
                'version': '1.0',
                'is_active': True
            }
        )
        self.stdout.write(self.style.SUCCESS("[OK] Templates cadastrados com sucesso."))

        # 3. No fake terms created - system starts clean and ready for real term creation
        self.stdout.write(self.style.SUCCESS("[OK] Base pronta sem dados ficticios."))
