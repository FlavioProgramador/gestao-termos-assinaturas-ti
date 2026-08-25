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

EQUIPMENT_RESPONSIBILITY_TEXT = """TERMO DE RESPONSABILIDADE
– Entrega de Equipamentos –

Eu, {{NOME}}, inscrito(a) no CPF sob o nº {{CPF}}, no cargo de {{CARGO}}, declaro ter recebido:

• Equipamento modelo {{MODELO}}, com número de série {{NUMERO_SERIE}}, {{RAM}} de memória RAM e {{ARMAZENAMENTO}} de armazenamento.
• Etiqueta de Patrimônio / Ativo Corporativo: {{ETIQUETA}}.

Para uso exclusivamente corporativo da empresa DRESS TO CLOTHING – BOUTIQUE LTDA. (Dress To) inscrita no CNPJ/MF sob o nº 14.012.554/0001-13, situada na Rodovia Amaral Peixoto nº 146, Baldeador – Niterói/RJ, CEP: 24.140-005.

Declaro ainda ter ciência e concordar com as seguintes condições:

1. O aparelho cedido pela Dress To deve ser utilizado ÚNICA e EXCLUSIVAMENTE a serviço da empresa.
2. O colaborador, ao assinar esse termo, se responsabiliza pela conservação e segurança do aparelho.
3. O usuário tem somente a PERMISSÃO de utilização do aparelho, tendo em vista ser colaborador e/ou prestador de serviços profissionais da empresa Dress To, e NÃO possui qualquer tipo de DIREITO sobre o aparelho, sendo totalmente PROÍBIDO alugar, vender e emprestar, seja para outro colaborador/prestador de serviços ou para terceiros.
4. Ao fim de sua relação de trabalho ou de prestação de serviços com a Dress To, o usuário se compromete a devolver o equipamento em estado igual ao que lhe foi entregue no ato da assinatura deste termo, conforme foto no Anexo I deste instrumento, no mesmo dia em que for comunicado ou que comunique a sua desvinculação da empresa.
5. É PROIBIDO o uso do aparelho para envio de mensagens de texto, uso de internet e ligações que não sejam relacionadas a empresa ou a serviços a serem prestados para a empresa, assim como a instalação e/ou desinstalação de aplicativos, que deverão ser solicitados, previamente, ao Departamento de TI.

6. Se, sob os cuidados do colaborador, o equipamento for danificado ou inutilizado por mau uso, negligência, descuido ou extravio, será debitado no CENTRO DE CUSTO do colaborador responsável pelo aparelho o valor de um equipamento semelhante ou da mesma marca, e apurada culpa exclusiva do colaborador ou prestador de serviços ao utilizar o aparelho de forma indevida ou em local inapropriado, este deverá ressarcir à Dress To em até 50% do valor do equipamento.

7. Em casos de furto ou roubo, o colaborador deverá realizar o Boletim de Ocorrência em até 05 (cinco) dias e comunicar ao Departamento de TI.

Niterói, {{DATA}}.

E, por estarem de acordo com as cláusulas deste instrumento, firmam as partes suas assinaturas eletrônicas.

ANEXO I
Descrição do Estado dos Aparelhos: Usados. Em excelente estado de conservação."""

NOTEBOOK_EQUIPMENT_RESPONSIBILITY_TEXT = """TERMO DE RESPONSABILIDADE E ENTREGA DE EQUIPAMENTOS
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

LOAN_TERM_TEXT = """TERMO DE RESPONSABILIDADE
– Entrega de Equipamentos –

Eu, {{NOME}}, inscrito(a) no CPF sob o nº {{CPF}}, no cargo de {{CARGO}}, declaro ter recebido:

O equipamento citado na tabela presente na segunda página, para uso exclusivamente corporativo da empresa DRESS TO CLOTHING – BOUTIQUE LTDA. (Dress To) inscrita no CNPJ/MF sob o nº 14.012.554/0001-13, situada na Rodovia Amaral Peixoto nº 146, Baldeador – Niterói/RJ, CEP: 24.140-005.

Declaro ainda ter ciência e concordar com as seguintes condições:

1. O aparelho cedido pela Dress To deve ser utilizado ÚNICA e EXCLUSIVAMENTE a serviço da empresa.
2. O colaborador, ao assinar esse termo, se responsabiliza pela conservação e segurança do aparelho.
3. O usuário tem somente a PERMISSÃO de utilização do aparelho, tendo em vista ser colaborador e/ou prestador de serviços profissionais da empresa Dress To, e NÃO possui qualquer tipo de DIREITO sobre o aparelho, sendo totalmente PROÍBIDO alugar, vender e emprestar, seja para outro colaborador/prestador de serviços ou para terceiros.
4. Ao fim de sua relação de trabalho ou de prestação de serviços com a Dress To, o usuário se compromete a devolver o equipamento em estado igual ao que lhe foi entregue no ato da assinatura deste termo, conforme foto no Anexo I deste instrumento, no mesmo dia em que for comunicado ou que comunique a sua desvinculação da empresa.
5. É PROIBIDO o uso do aparelho para envio de mensagens de texto, uso de internet e ligações que não sejam relacionadas a empresa ou a serviços a serem prestados para a empresa, assim como a instalação e/ou desinstalação de aplicativos, que deverão ser solicitados, previamente, ao Departamento de TI.

6. Se, sob os cuidados do colaborador, o equipamento for danificado ou inutilizado por mau uso, negligência, descuido ou extravio, será debitado no CENTRO DE CUSTO do colaborador responsável pelo aparelho o valor de um equipamento semelhante ou da mesma marca, e apurada culpa exclusiva do colaborador ou prestador de serviços ao utilizar o aparelho de forma indevida ou em local inapropriado, este deverá ressarcir à Dress To em até 50% do valor do equipamento.

7. Em casos de furto ou roubo, o colaborador deverá realizar o Boletim de Ocorrência em até 05 (cinco) dias e comunicar ao Departamento de TI.

Data de Emissão: {{DATA}}

E, por estarem de acordo com as cláusulas deste instrumento, firmam as partes suas assinaturas eletrônicas.

Documento válido por dois meses.

ANEXO I
Descrição do Estado dos Aparelhos: Usados. Em excelente estado de conservação."""

RETURN_TERM_TEXT = """TERMO DE DEVOLUÇÃO E RECEBIMENTO DE EQUIPAMENTOS

1. DO RECEBIMENTO E DEVOLUÇÃO
A área de Tecnologia da Informação (TI) atesta o recebimento e a devolução dos equipamentos corporativos anteriormente confiados a {{NOME}}, CPF {{CPF}}, no cargo de {{CARGO}}:
- Modelo: {{MODELO}}
- Número de Série: {{NUMERO_SERIE}}
- Etiqueta de Patrimônio: {{ETIQUETA}}

2. DO ESTADO DE CONSERVAÇÃO
A equipe técnica realizou a verificação física e lógica do equipamento, dando plena quitação quanto à devolução do ativo patrimonial.

Data da Devolução: {{DATA}}

E, por estarem de acordo com as cláusulas deste instrumento, firmam as partes suas assinaturas eletrônicas."""

class Command(BaseCommand):
    help = 'Seeds initial users, templates and sample terms'

    def handle(self, *args, **options):
        self.stdout.write("Iniciando seed de dados do SGTA...")

        # 1. Users
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'ti.termos@dressto.com.br',
                'first_name': 'TI',
                'last_name': '',
                'role': UserRole.TI_ADMIN,
                'is_staff': True,
                'is_superuser': True
            }
        )
        if created:
            import os
            initial_pwd = os.getenv('ADMIN_INITIAL_PASSWORD', 'changeme')
            admin_user.set_password(initial_pwd)
            admin_user.save()

        self.stdout.write(self.style.SUCCESS("[OK] Usuario administrador criado com sucesso."))

        # 2. Templates
        t1, _ = Template.objects.get_or_create(
            slug='termo-responsabilidade-definitivo-notebook',
            defaults={
                'name': 'Termo de Responsabilidade – Definitivo Notebook',
                'category': 'Notebooks',
                'sharepoint_folder': 'Notebooks',
                'description': 'Termo padrão para entrega de notebooks e acessórios para colaboradores.',
                'content': NOTEBOOK_EQUIPMENT_RESPONSIBILITY_TEXT,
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
