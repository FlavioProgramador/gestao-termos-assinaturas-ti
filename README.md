# SGTA - Sistema de Gestão de Termos e Assinaturas

O SGTA é uma plataforma corporativa desenvolvida para gerenciar, gerar e assinar digitalmente termos de responsabilidade e devolução de equipamentos de TI de forma segura, com integração com bancos de dados corporativos e envio automático para o SharePoint.

## Tecnologias Utilizadas

### Backend
- **Framework:** Django & Django Rest Framework
- **Banco de Dados:** SQLite (desenvolvimento) / PostgreSQL (produção)
- **Autenticação:** Baseada em sessão (protegida para administradores de TI)
- **Integrações:** Microsoft Graph API (SharePoint)
- **Testes:** Unittest do Django

### Frontend
- **Framework:** Next.js (React)
- **Estilização:** CSS puro e Design System Customizado
- **Roteamento:** App Router

## Principais Funcionalidades

- **Criação de Termos Automática:** Preenchimento dinâmico dos dados do colaborador baseando-se em um banco de dados corporativo mockado e dos equipamentos do usuário.
- **Modelos (Templates):** Controle de versão dos textos base dos termos (Notebook, Celular, Empréstimo, Devolução).
- **Assinatura Eletrônica:**
  - Fluxo seguro isolado de assinatura sem necessidade de login para os colaboradores e gestores.
  - Carimbo do tempo, rastreabilidade de IP, hash SHA-256 e status detalhado da assinatura.
- **Segurança de Acesso:** Painel administrativo isolado por login (E-mail e Senha) disponível somente para analistas de TI autorizados.
- **Integração SharePoint (M365):**
  - Geração automática de arquivo PDF consolidado com o termo e as assinaturas.
  - Upload automático (com sistema de retry inteligente) para o Microsoft SharePoint/OneDrive da companhia.

## Estrutura do Projeto

O repositório é monorepo e dividido em duas aplicações principais:
- `/backend`: API construída em Django.
- `/frontend`: Interface administrativa construída em Next.js.

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz da pasta `backend/` para configurar os segredos (estas chaves estão ignoradas no `.gitignore`):
```env
# Configurações do Django
SECRET_KEY=sua_chave_secreta_aqui
DEBUG=True

# Configurações de Integração SharePoint (Microsoft Entra ID)
SHAREPOINT_TENANT_ID=seu_tenant
SHAREPOINT_CLIENT_ID=seu_client
SHAREPOINT_CLIENT_SECRET=seu_secret
SHAREPOINT_DRIVE_ID=seu_drive
```

## Como Executar Localmente

### Backend
1. Entre na pasta `backend`: `cd backend`
2. Ative um ambiente virtual: `python -m venv venv` e `venv\Scripts\activate` (Windows) ou `source venv/bin/activate` (Linux/Mac)
3. Instale as dependências: `pip install -r requirements.txt`
4. Execute as migrações: `python manage.py migrate`
5. Popule os dados base (seed): `python manage.py seed_data`
6. Inicie o servidor: `python manage.py runserver`

### Frontend
1. Entre na pasta `frontend`: `cd frontend`
2. Instale as dependências: `npm install`
3. Execute o servidor de desenvolvimento: `npm run dev`

## Licença
Este software é de uso interno e exclusivo da Dress To.