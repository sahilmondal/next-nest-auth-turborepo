# NestJS + Prisma + Resend API (`nestjs-prisma-api`)

This is a modern, high-performance backend API built for the Turborepo monorepo. It features a complete authentication system with JWT, OAuth (Google & GitHub), and password reset capabilities.

## 🚀 Tech Stack

- **Framework:** [NestJS](https://nestjs.com/) (v11)
- **Runtime & Package Manager:** [Bun](https://bun.sh/)
- **Database ORM:** [Prisma](https://www.prisma.io/) (with multi-file schema support)
- **Database:** PostgreSQL
- **Authentication:** Passport.js (JWT, Google OAuth20, GitHub OAuth2)
- **Email Delivery:** [Resend](https://resend.com/)
- **Validation:** `class-validator` & Joi

## 📂 Project Structure

```text
src/
├── common/          # Global decorators, filters, interceptors
├── config/          # Environment variables validation (Joi)
├── generated/       # Auto-generated Prisma client
├── lib/             # Shared utilities (Prisma connection initialization)
├── modules/
│   ├── auth/        # Auth controllers, services, DTOs, strategies, guards
│   ├── mailer/      # Email services (Resend & Console fallback)
│   └── users/       # User management
├── app.module.ts    # Root application module
└── main.ts          # Application entry point
```

## 🛠️ Setup & Installation

1. **Install dependencies:**
   (Run from the root of the monorepo or within this app)
   ```bash
   bun install
   ```

2. **Environment Variables:**
   Copy the example environment file and configure your local settings:
   ```bash
   cp .env.example .env
   ```
   > **Note:** Ensure your `DATABASE_URL` points to a valid local PostgreSQL instance.

3. **Database Setup:**
   Generate the Prisma client and run the migrations to create the tables:
   ```bash
   bun run db:generate
   bun run db:migrate
   ```

## 🏃‍♂️ Running Locally

Start the development server with watch mode:

```bash
bun run dev
```

The API will be available at `http://localhost:3009` (or the `PORT` specified in your `.env`).

### Available Scripts

- `bun run dev` — Start the NestJS dev server in watch mode.
- `bun run start` — Run the server directly without watch mode.
- `bun run build` — Type-check the app (`tsc --noEmit`).
- `bun run db:generate` — Generate the Prisma client from the multi-file schema.
- `bun run db:push` — Push schema state directly to the database (prototyping).
- `bun run db:migrate` — Run Prisma migrations against the development database.
- `bun run db:seed` — Seed the database with initial data.

## 🔑 Authentication Features

- **JWT Authentication:** Secure stateless sessions using access and HTTP-only refresh cookies.
- **OAuth Integration:** Ready-to-use Google and GitHub login flows (enable them in `.env`).
- **Password Reset:** Generates secure reset tokens and sends emails via the Resend SDK.
  - *Dev mode:* By default, `MAIL_MODE=console` is used, which prints the reset link to the terminal.
  - *Prod mode:* Set `MAIL_MODE=resend` and provide a `RESEND_API_KEY` to send real emails.

## 🌐 Deployment

Since this app runs on Bun, you can deploy it to any environment that supports Docker or native Bun runtimes (like Railway, Render, or Fly.io).

**Pre-flight checklist:**
1. Set `NODE_ENV=production`.
2. Configure a secure, randomly generated `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (min 32 chars).
3. Set `FRONTEND_ORIGINS` to your production frontend URLs (comma-separated).
4. Set `MAIL_MODE=resend` and configure your `RESEND_API_KEY` and `RESEND_FROM` domain.
5. Apply database migrations during your CI/CD pipeline using `bun x prisma migrate deploy --config prisma.config.ts`.
