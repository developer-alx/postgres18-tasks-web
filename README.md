# PostgreSQL 18 Tasks Web — Omnichannel Dashboard (Next.js 16 + React 19)

Interface web moderna desenvolvida em **Next.js 16 (App Router)**, **React 19**, **TypeScript** e **Tailwind CSS v4**, projetada como cliente visual do ecossistema de gestão de tarefas omnichannel integrado ao **PostgreSQL 18** e **WhatsApp (n8n + Evolution API)**.

> **Arquitetura Full Stack:** Este frontend consome diretamente a API RESTful [`postgres18-tasks-api`](https://github.com/developer-alx/postgres18-tasks-api), permitindo visualizar e gerenciar em tempo real tanto tarefas criadas pelo navegador quanto comandos enviados via WhatsApp.

---

## Arquitetura Integrada

```mermaid
flowchart LR
    WEB[Next.js Web App :3001] <-->|REST + Bearer JWT| API[Node.js REST API :3000]
    WA[WhatsApp Client] -->|Comandos Naturais| EVO[Evolution API v2.3.7]
    EVO -->|Webhook| N8N[n8n Workflow]
    N8N <-->|REST + Bearer JWT| API
    API <-->|SQL Queries| PG[(PostgreSQL 18 :5433)]
```

---

## Funcionalidades

* **Autenticação JWT:** Tela de login (`/login`) integrada ao endpoint `/api/auth/login` com armazenamento seguro de sessão.
* **Gestão Completa de Tarefas:** Criação, listagem, alternância de status (pendente/concluída) e exclusão sincronizadas com o PostgreSQL 18.
* **Interoperabilidade Omnichannel:** Tarefas criadas ou concluídas via WhatsApp (`Tarefa:`, `Concluir #ID`, `Excluir #ID`) refletem diretamente na interface web.
* **Containerização Pronta:** Inclui `Dockerfile` e `docker-compose.yml` para deploy isolado na porta `3001`.

---

## Stack Tecnológica

* **Framework:** Next.js 16 (App Router) & React 19
* **Linguagem:** TypeScript 5
* **Estilização:** Tailwind CSS v4
* **Infraestrutura:** Docker & Docker Compose

---

## Estrutura do Projeto

```text
postgres18-tasks-web/
├── src/
│   ├── app/
│   │   ├── login/       # Fluxo de autenticação JWT
│   │   ├── globals.css  # Configuração Tailwind v4
│   │   ├── layout.tsx   # Layout raiz da aplicação
│   │   └── page.tsx     # Dashboard principal de tarefas
│   └── lib/             # Cliente HTTP e utilitários de integração com a API
├── .env.example         # Template de variáveis de ambiente
├── .gitignore           # Proteção contra vazamento de segredos e builds
├── Dockerfile           # Build multi-stage Next.js
└── docker-compose.yml   # Orquestração na porta 3001
```

---

## Como Executar Localmente

1. **Suba primeiro o backend (`postgres18-tasks-api`):**
   * Siga as instruções em [developer-alx/postgres18-tasks-api](https://github.com/developer-alx/postgres18-tasks-api) para iniciar a API na porta `3000`.

2. **Clone este repositório e configure o ambiente:**
   ```bash
   git clone https://github.com/developer-alx/postgres18-tasks-web.git
   cd postgres18-tasks-web
   cp .env.example .env.local
   ```

3. **Execute via Docker Compose ou Node.js:**
   ```bash
   # Opção A: Via Docker
   docker compose up -d --build

   # Opção B: Localmente em desenvolvimento
   npm install
   npm run dev -- -p 3001
   ```

4. **Acesse no navegador:**
   * Abra `http://localhost:3001` e faça login com as credenciais configuradas na API.

---

Desenvolvido por **Alexsandro da Silva** — [GitHub](https://github.com/developer-alx)
