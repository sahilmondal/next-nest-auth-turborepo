---
title: Next-Nest Auth Turborepo - Root Skills
version: 1.0.0
lastUpdated: 2026-05-18
toolsSupported: [copilot, claude-code, gemini, antigravity, opencode, codex]
tags: [turborepo, monorepo, auth, fullstack]
---

# Next-Nest Auth Turborepo - Root Skills

A full-stack authentication monorepo using NestJS (backend), Next.js (frontend), and Prisma (database). Supports JWT, OAuth (Google/GitHub), and refresh token patterns.

## Monorepo Structure

```
next-nest-auth-turborepo/
├── apps/
│   ├── nestjs-prisma-api/      # NestJS backend (port 3009)
│   └── nextjs-app/             # Next.js frontend (port 3001)
├── packages/
│   ├── auth-client/            # API client library (shared)
│   ├── ui/                      # React component library
│   ├── eslint-config/          # Shared ESLint configs
│   └── typescript-config/      # Shared TypeScript configs
├── turbo.json                  # Turborepo tasks & cache config
└── package.json                # Root workspace config
```

## Technology Stack

### Backend

- **Framework**: NestJS 10.x
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Passport.js (JWT + OAuth strategies)
- **Mail**: Resend (production) or console (development)
- **Runtime**: Bun 1.2.6+ (or Node 20+)

### Frontend

- **Framework**: Next.js 16.2 with App Router
- **UI**: React 19, Tailwind CSS 4.1
- **Form State**: React Hook Form + Zod validation
- **HTTP Client**: Fetch API (custom auth-client wrapper)
- **Theme**: Light/dark mode via Context + localStorage

### Shared

- **Language**: TypeScript 5.9 (strict mode)
- **Package Manager**: Bun workspaces
- **Build Tool**: Turbo 2.8

## Workspace Setup

### Package Manager

- **Primary**: Bun 1.2.6+
- **Installation**: `bun install`
- **Commands**: `bun run dev`, `bun run build`, etc.

### Turborepo Tasks

```bash
bun run dev          # Start all apps in parallel (persistent)
bun run build        # Build all apps (depends on dependencies)
bun run lint         # Lint all packages
bun run typecheck    # Type check all packages
bun run format       # Format all packages with Prettier
```

**Task Configuration** ([turbo.json](./turbo.json)):

- `build`: Depends on `^build` (dependencies first), caches `.next/` and `dist/`
- `lint`/`format`/`typecheck`: Standard dependency chain
- `dev`: No caching (persistent), runs all apps

### Environment Files

**Backend** (`apps/nestjs-prisma-api/.env`):

```env
NODE_ENV=development
PORT=3009
DATABASE_URL=postgresql://user:password@localhost:5432/auth_db
JWT_ACCESS_SECRET=<min-32-chars-random>
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=7
FRONTEND_ORIGINS=http://localhost:3001
API_PUBLIC_URL=http://localhost:3009
OAUTH_SUCCESS_REDIRECT=http://localhost:3001/dashboard
PASSWORD_RESET_URL_BASE=http://localhost:3001/reset-password
MAIL_MODE=console
AUTH_GOOGLE_ENABLED=false
AUTH_GITHUB_ENABLED=false
```

**Frontend** (`apps/nextjs-app/.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:3009
NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false
NEXT_PUBLIC_AUTH_GITHUB_ENABLED=false
```

## Authentication Flow (End-to-End)

### Registration Flow

1. User submits email/password on `/signup`
2. Frontend calls `POST /auth/register` (auth-client)
3. Backend hashes password (Argon2id), creates User record
4. Backend sends verification email (optional in this version)
5. Frontend stores JWT in memory, refresh token in HttpOnly cookie
6. Redirects to `/dashboard`

### Login Flow

1. User submits email/password on `/login`
2. Frontend calls `POST /auth/login`
3. Backend validates credentials, generates JWT + RefreshToken
4. Backend sets `refresh_token` as HttpOnly secure cookie
5. Frontend receives JWT in response body, stores in store
6. Redirects to `/dashboard`

### Token Refresh Flow

1. JWT expires (15m default)
2. Frontend intercepts 401, calls `POST /auth/refresh` (with cookie)
3. Backend validates refresh token hash against DB
4. Returns new JWT (old refresh token marked for rotation)
5. Frontend updates store with new JWT
6. Retries original request

### OAuth Flow (Google/GitHub)

1. User clicks "Sign in with Google/GitHub"
2. Frontend redirects to `GET /auth/google` (or `/auth/github`)
3. Backend redirects to OAuth provider (Google/GitHub login)
4. Provider redirects back to `/auth/google/callback?code=...`
5. Backend exchanges code for access token, fetches user profile
6. Backend finds or creates User, AuthProvider link
7. Backend generates JWT + RefreshToken, sets cookie
8. Redirects to `OAUTH_SUCCESS_REDIRECT` with JWT as query param
9. Frontend receives JWT, stores in store
10. User authenticated and redirected to dashboard

### Logout Flow

1. User clicks "Log out" on dashboard
2. Frontend clears JWT from store, calls `POST /auth/logout`
3. Backend marks RefreshToken as revoked
4. Backend clears `refresh_token` cookie
5. Frontend redirects to `/login`

## Database Schema Overview

See [apps/nestjs-prisma-api/SKILLS.md](./apps/nestjs-prisma-api/SKILLS.md#database-schema) for full Prisma schema details.

**Core Tables**:

- **users**: UUID, email, password_hash, created_at
- **refresh_tokens**: Linked to user, hash stored, supports rotation
- **password_reset_tokens**: 1-time use, time-limited
- **auth_providers**: OAuth links (Google/GitHub), unique per provider

**Key Pattern**: All tokens are stored as **hash** in DB, **secret** only in cookie/memory. Timing-safe comparison prevents timing attacks.

## Monorepo Dependencies

### Root Shared Dependencies

- `turbo`: 2.8.17 (monorepo orchestration)
- `typescript`: 5.9.3 (strict mode)
- `prettier`: 3.8.1 (code formatting)
- `prettier-plugin-tailwindcss`: 0.7.2 (Tailwind class sorting)

### Apps & Packages

**nestjs-prisma-api**: 40+ dependencies (auth, database, mail, validation)
**nextjs-app**: 10+ dependencies (Next.js, React, forms, UI)
**auth-client**: 2 dependencies (minimal, no server)
**ui**: 8+ dependencies (Tailwind, shadcn/ui components)
**eslint-config**: ESLint plugins (typescript, react, next)
**typescript-config**: TypeScript preset configurations

See individual app SKILLS files for dependency details.

## Common Development Workflows

### Adding a New API Endpoint

1. Create DTO in auth/controllers or modules/{feature}
2. Add controller method with @Post/@Get/@Patch/@Delete
3. Implement service logic
4. Add to auth-client API methods
5. Create frontend component/hook using auth-client
6. Update [INTEGRATION-GUIDE.md](./INTEGRATION-GUIDE.md) if cross-app impact

### Adding an OAuth Provider

1. Install passport strategy: `bun add passport-{provider}`
2. Create [auth.strategy.ts](./apps/nestjs-prisma-api/src/modules/auth/strategies/)
3. Add environment variables to validation schema
4. Add feature guard in auth.module.ts
5. Create OAuth callback handler
6. Add button in frontend oauth-buttons.tsx
7. Test via full OAuth flow

### Modifying Database Schema

1. Update Prisma model file in `prisma/models/*.prisma`
2. Run `bun run prisma migrate dev --name {feature_name}`
3. Verify migration in `prisma/migrations/`
4. Regenerate Prisma client: `bun run prisma generate`
5. Type-safe changes automatically available in code

### Running Tests Across Monorepo

- Backend: `cd apps/nestjs-prisma-api && bun test` (when test suite added)
- Frontend: `cd apps/nextjs-app && bun test` (when test suite added)
- Shared: `cd packages/auth-client && bun test`

## Deployment Architecture

**Backend**:

- Deployed as containerized NestJS app
- PostgreSQL connection via `DATABASE_URL`
- Environment variables: Set via platform (Vercel, Render, etc.)
- Health check: `GET /health` returns `{ status: 'up' }`

**Frontend**:

- Deployed as static Next.js app (Vercel recommended)
- Environment variables: `NEXT_PUBLIC_*` baked into build
- API URL: Points to deployed backend
- No server-side auth required (stateless JWT + HttpOnly cookie)

## Gotchas & Anti-patterns

❌ **Don't**:

- Modify generated Prisma client files directly (`src/generated/prisma/`)
- Hardcode API URLs in components (use env vars)
- Store JWT in localStorage (XSS vulnerability) — use memory + refresh cookie pattern
- Forget to set `credentials: "include"` when calling refresh endpoint (cookie won't be sent)
- Run migrations in production without backup

✅ **Do**:

- Keep JWT short-lived (15m) with refresh token rotation
- Use HTTPS in production (secure cookies require it)
- Validate environment variables at startup (Joi schema enforced)
- Handle 401 (expired JWT) gracefully with refresh attempt
- Test OAuth flow end-to-end in staging before production

## File Organization Conventions

### Backend (NestJS)

```
src/
├── modules/{feature}/
│   ├── {feature}.controller.ts    # Routes
│   ├── {feature}.service.ts       # Business logic
│   ├── {feature}.module.ts        # DI config
│   ├── dto/                       # Request/response types
│   └── strategies/                # Passport strategies (auth only)
├── config/                        # Validation, env setup
├── common/                        # Decorators, guards, pipes
└── lib/                          # Utilities, DB client setup
```

### Frontend (Next.js)

```
app/
├── {route}/page.tsx              # Page components
├── layout.tsx                    # Root layout
└── globals.css                   # Global styles (Tailwind)
features/
├── auth/                         # Auth-related components
└── dashboard/                    # Feature-specific components
components/
├── theme-provider.tsx            # Context providers
```

### Packages

```
src/
├── components/                   # Reusable UI components
├── hooks/                        # Custom hooks
├── lib/                          # Utilities
└── index.ts                      # Main export
```

## When to Update This Skills File

Agents should update this file after:

- ✅ Adding/removing a workspace package
- ✅ Changing monorepo structure
- ✅ Updating major dependencies (Turbo, TypeScript, Node version)
- ✅ Adding/removing a turborepo task
- ✅ Changing authentication flow (e.g., new OAuth provider, new token strategy)
- ✅ Database schema changes (update schema overview)
- ❌ NOT for: Adding a single endpoint, fixing a bug, styling changes

Update specific app SKILLS.md files for those changes instead. Link to them from here if needed.

---

## See Also

- [apps/nestjs-prisma-api/SKILLS.md](./apps/nestjs-prisma-api/SKILLS.md) — Backend architecture, modules, auth strategies, API endpoints
- [apps/nextjs-app/SKILLS.md](./apps/nextjs-app/SKILLS.md) — Frontend architecture, page routing, components, forms
- [packages/auth-client/SKILLS.md](./packages/auth-client/SKILLS.md) — API client contract, request methods, error handling
- [INTEGRATION-GUIDE.md](./INTEGRATION-GUIDE.md) — Full auth flow with request/response examples
- [docs/AI_AGENT_UPDATES.md](./docs/AI_AGENT_UPDATES.md) — How to update SKILLS files when making changes

## Recently Added by AI Agents

(Updated by agents when making changes - track what was modified)

- **2026-05-18**: Initial skills documentation created
