# 🛡️ Enterprise Authenticator

> Provedor de Autenticação e Autorização Corporativo (Identity Provider) de alta performance, construído sobre uma arquitetura modular orientada a domínios.

---

## 📋 Sobre o Projeto

O **Enterprise Authenticator** é um sistema de autenticação e autorização projetado para atender aos padrões exigidos por aplicações de grande porte. O sistema funciona como um Identity Provider (IdP) centralizado, onde outras aplicações delegam o controle de identidade e acesso.

Diferente de um simples sistema de login, este projeto implementa conceitos reais utilizados por produtos como Auth0, Clerk e Okta, incluindo multi-tenancy, RBAC granular e refresh token rotation.

---

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js + TypeScript |
| Framework | Express 5 |
| ORM | Prisma 7 |
| Banco de dados | PostgreSQL |
| Cache | Redis |
| Containerização | Docker + Docker Compose |
| Criptografia | bcrypt + SHA-256 |
| Autenticação | JWT (jsonwebtoken) |
| Validação | Zod |

---

## ⚙️ Diferenciais Técnicos

### Arquitetura Multi-Tenant
Isolamento completo de dados por organização. Usuários, roles e permissões são escopados por `organization`, permitindo que múltiplas empresas compartilhem a mesma infraestrutura sem vazamento de dados entre tenants.

### Refresh Token Rotation (RTR)
A cada renovação de sessão, o refresh token anterior é imediatamente revogado e um novo par de tokens é emitido. Se um token roubado for reutilizado, o sistema detecta a tentativa e invalida a sessão.

- Access token: expira em 15 minutos
- Refresh token: expira em 7 dias, armazenado como hash SHA-256

### RBAC Granular
Controle de acesso baseado em perfis e permissões com validação por middlewares em cadeia:

```
Usuário → Roles → Permissões (action:resource)
```

Exemplo: `delete:organization`, `read:reports`, `manage:billing`

### Arquitetura em Camadas
```
Request → Middleware → Controller → Service → Repository → PostgreSQL
```

Cada módulo de domínio (`auth`, `users`, `tokens`, `roles`, `organizations`) é completamente isolado com sua própria camada de controller, service e repository.

---

## 🚀 Como Rodar

### Pré-requisitos
- Node.js 20+
- Docker e Docker Compose

### 1. Clonar o repositório

```bash
git clone https://github.com/PabloPP5/enterprise-authenticator.git
cd enterprise-authenticator
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env`:

```env
NODE_ENV=development
PORT=3333
DATABASE_URL="postgresql://admin:adminpassword@localhost:5438/auth_db?schema=public"
JWT_SECRET="sua_chave_secreta_aqui"
```

### 3. Subir a infraestrutura

```bash
docker-compose up -d
```

### 4. Instalar dependências e gerar o Prisma Client

```bash
npm install
npx prisma migrate dev
npx prisma generate
```

### 5. Popular o banco com dados iniciais (opcional)

```bash
npx tsx prisma/seed.ts
```

### 6. Iniciar o servidor

```bash
npm run dev
```

API disponível em `http://localhost:3333`

---

## 📡 Endpoints

### Autenticação

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| `POST` | `/auth/login` | Login com email e senha | ❌ |
| `POST` | `/auth/refresh` | Renovar tokens (RTR) | ❌ |
| `POST` | `/auth/logout` | Revogar refresh token | ❌ |

### Usuários

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| `POST` | `/users` | Criar novo usuário | ❌ |
| `GET` | `/me` | Dados do usuário autenticado | ✅ |

### Organizações

| Método | Rota | Descrição | Auth | Permissão |
|---|---|---|---|---|
| `POST` | `/organizations` | Criar organização | ✅ | — |
| `DELETE` | `/organizations/:id` | Deletar organização | ✅ | `delete:organization` |

### Health

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/health` | Status da API |

---

## 🔐 Fluxo de Autenticação

```
1. POST /auth/login
   → retorna { accessToken, refreshToken }

2. Requisições autenticadas
   → Header: Authorization: Bearer <accessToken>

3. Access token expirado (15min)
   → POST /auth/refresh com { refreshToken }
   → retorna novo par de tokens
   → refresh token anterior é revogado

4. POST /auth/logout
   → revoga o refresh token
```

---

## 🗂️ Estrutura do Projeto

```
src/
├── config/          # Configurações (database, jwt)
├── modules/
│   ├── auth/        # Login, refresh, logout
│   ├── users/       # CRUD de usuários
│   ├── tokens/      # Geração e revogação de tokens
│   ├── roles/       # Gerenciamento de roles
│   └── organizations/ # Multi-tenancy
├── middlewares/
│   ├── authenticate.ts  # Verifica JWT
│   ├── authorize.ts     # Verifica permissões (RBAC)
│   ├── rateLimiter.ts   # Rate limiting no login
│   └── errorHandler.ts  # Handler global de erros
└── shared/
    └── errors/      # AppError, HttpError
```

---

## 🗄️ Modelo de Dados

```
users ──────────── user_roles ──── roles ──── role_permissions ──── permissions
  │                                  │
  └── refresh_tokens          organizations
  └── audit_logs
```

---
