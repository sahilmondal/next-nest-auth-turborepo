---
title: Full Authentication Flow Integration Guide
version: 1.0.0
lastUpdated: 2026-05-18
toolsSupported: [copilot, claude-code, gemini, antigravity, opencode, codex]
tags: [auth, integration, flow, api-contract, examples]
---

# Full Authentication Flow Integration Guide

End-to-end guide showing how registration, login, token refresh, OAuth, and password recovery work across the entire stack. Includes request/response examples and error scenarios.

## Technology Stack

**Frontend**: Next.js 16 + React 19 + `@workspace/auth-client`  
**Backend**: NestJS + Prisma + PostgreSQL  
**Auth**: JWT (15m TTL) + Refresh Token (7d TTL) + OAuth (Google/GitHub)  
**Protocol**: HTTP/REST with HttpOnly secure cookies

## 1. Registration Flow

### Step 1: User submits email, password, name via SignupForm

**Frontend Component** (`apps/nextjs-app/features/auth/signup-form.tsx`):

```typescript
const { signup } = useAuthStore();
await signup('john@example.com', 'SecurePass123', 'John Doe');
```

### Step 2: Frontend calls auth-client

**auth-client** (`packages/auth-client/src/api.ts`):

```typescript
POST /auth/register
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123",
  "name": "John Doe"
}
```

### Step 3: Backend validates and creates user

**Backend** (`apps/nestjs-prisma-api/src/modules/auth/auth.controller.ts`):

```typescript
@Post('register')
async register(@Body() dto: RegisterDto) {
  const user = await this.authService.register(dto);
  return {
    accessToken: jwt,
    user: { id, email, name },
  };
}
```

**Backend Logic** (`auth.service.ts`):

1. Validate email format (DTOValidation)
2. Check if email already exists
3. Hash password with Argon2id
4. Create User record in database
5. Generate JWT access token (15m TTL)
6. Generate refresh token, hash it, store in DB with 7d expiration
7. Return JWT + user data

### Step 4: Backend Response

```json
HTTP/1.1 200 OK
Set-Cookie: refresh_token=<tokenId>.<secret>; HttpOnly; Secure; SameSite=Strict
Content-Type: application/json

{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

### Step 5: Frontend stores token and redirects

**Store** (`packages/auth-client/src/store.ts`):

- Stores `accessToken` in memory (Zustand state)
- Refresh token automatically set in cookie (browser handles HttpOnly)
- Sets `status = AUTHENTICATED`
- Stores `user` object in state

**Navigation** (`apps/nextjs-app/features/auth/signup-form.tsx`):

```typescript
useRouter().push('/dashboard');
```

### Error Scenarios

**Email already exists** (409 Conflict):

```json
HTTP/1.1 409 Conflict
{
  "statusCode": 409,
  "message": "Email already in use"
}
```

→ Frontend catches `AuthApiError`, displays error message

**Invalid email format** (400 Bad Request):

```json
HTTP/1.1 400 Bad Request
{
  "statusCode": 400,
  "message": "Email must be valid email format"
}
```

---

## 2. Login Flow

### Step 1: User submits email and password

**Frontend** (`apps/nextjs-app/features/auth/login-form.tsx`):

```typescript
const { login } = useAuthStore();
await login('john@example.com', 'SecurePass123');
```

### Step 2: Frontend calls auth-client

```typescript
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

### Step 3: Backend validates credentials

**Backend** (`auth.service.ts`):

1. Find user by email
2. Hash submitted password with same salt as stored hash
3. Compare hashes (timing-safe comparison)
4. If match: generate JWT + refresh token
5. If mismatch: return 401

### Step 4: Backend Response (Success)

```json
HTTP/1.1 200 OK
Set-Cookie: refresh_token=<tokenId>.<secret>; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800
Content-Type: application/json

{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

**JWT Payload** (decoded):

```json
{
  "sub": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com",
  "iat": 1716000000,
  "exp": 1716900000
}
```

_(15 minutes = 900 seconds later)_

### Step 5: Frontend stores token and redirects

Same as registration flow.

### Error Scenarios

**Invalid credentials** (401 Unauthorized):

```json
HTTP/1.1 401 Unauthorized
{
  "statusCode": 401,
  "message": "Invalid email or password"
}
```

**Account doesn't exist** (401):
Same response (security: don't reveal if email exists)

---

## 3. Authenticated Request (GET /auth/me)

### Step 1: Protected page mounts

**Frontend** (`apps/nextjs-app/app/dashboard/page.tsx`):

```typescript
<RequireAuth><DashboardView /></RequireAuth>
```

**RequireAuth** (`features/auth/require-auth.tsx`):

```typescript
useEffect(() => {
  hydrate(); // Attempts to validate existing JWT
}, []);
```

### Step 2: Frontend calls /auth/me with JWT

```typescript
GET /auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**auth-client**:

```typescript
const response = await meRequest(baseUrl, accessToken);
```

### Step 3: Backend validates JWT and returns user

**Backend Guard** (`@UseGuards(AuthGuard('jwt'))`):

1. Extract Bearer token from Authorization header
2. Verify signature using `JWT_ACCESS_SECRET`
3. Check expiration (`exp` claim)
4. Extract user ID from `sub` claim
5. Attach to `req.user`

**Backend Endpoint**:

```typescript
@Get('me')
@UseGuards(AuthGuard('jwt'))
me(@CurrentUser() user: { userId: string; email: string }) {
  return user;
}
```

### Step 4: Backend Response

```json
HTTP/1.1 200 OK
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com"
}
```

### Error Scenarios

**JWT expired** (401):

```json
HTTP/1.1 401 Unauthorized
{
  "message": "Unauthorized"
}
```

→ Frontend should call `POST /auth/refresh` (see next section)

**JWT invalid/tampered** (401):
Same response

**Missing Authorization header** (401):
Same response

---

## 4. Token Refresh Flow (Automatic)

### Step 1: Frontend detects JWT expired (401 from any endpoint)

When `GET /auth/me` returns 401:

**Frontend** (`packages/auth-client/src/store.ts`):

```typescript
// In a request interceptor or catch block:
if (error.status === 401) {
  const newJWT = await refreshRequest(baseUrl);
  // Retry original request with new JWT
}
```

### Step 2: Frontend calls /auth/refresh with refresh token cookie

```typescript
POST /auth/refresh
Cookie: refresh_token=<tokenId>.<secret>
Content-Type: application/json

(empty body)
```

**Key Detail**: `credentials: 'include'` ensures cookie sent automatically.

### Step 3: Backend validates refresh token

**Backend** (`auth.service.ts`):

1. Extract refresh_token from cookie
2. Parse token to get `tokenId` and `secret`
3. Hash the secret
4. Find token in database by tokenId + hash match
5. Verify token not expired (`expiresAt > now`)
6. Verify token not revoked (`revokedAt IS NULL`)
7. Generate new JWT + new refresh token (rotation)
8. Mark old token: `revokedAt = NOW()`, `replacedByTokenId = newTokenId`

### Step 4: Backend Response

```json
HTTP/1.1 200 OK
Set-Cookie: refresh_token=<newTokenId>.<newSecret>; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800
Content-Type: application/json

{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (NEW)"
}
```

### Step 5: Frontend stores new JWT and retries

**Store** (`auth-client`):

- Updates `accessToken` in memory
- Browser automatically updates refresh_token cookie

**Frontend**: Retries original request with new JWT.

### Error Scenarios

**Refresh token expired** (401):

```json
HTTP/1.1 401 Unauthorized
{
  "message": "Refresh token expired"
}
```

→ Frontend redirects to `/login`

**Refresh token revoked** (401):

```json
HTTP/1.1 401 Unauthorized
{
  "message": "Refresh token revoked"
}
```

→ Security incident detected (possible token compromise or logout from another device)

**No cookie sent** (401):

```json
HTTP/1.1 401 Unauthorized
{
  "message": "Refresh token not found"
}
```

→ Likely browser issue (cookies disabled)

---

## 5. OAuth Flow (Google)

### Step 1: User clicks "Sign in with Google"

**Frontend** (`apps/nextjs-app/features/auth/oauth-buttons.tsx`):

```typescript
window.location.href = oauthStartUrl(apiBaseUrl, 'google');
// Redirects to: http://localhost:3009/auth/google
```

### Step 2: Backend redirects to Google

**Backend** (`auth.controller.ts`):

```typescript
@Get('google')
@UseGuards(GoogleEnabledGuard)
@UseGuards(AuthGuard('google'))
google() {}
```

**Passport Magic**: Google strategy redirects user to Google login:

```
https://accounts.google.com/o/oauth2/v2/auth?
  client_id=...
  redirect_uri=http://localhost:3009/auth/google/callback
  scope=email profile
  state=...
```

### Step 3: User logs in with Google

User sees Google login screen, enters credentials, Google redirects back to callback.

### Step 4: Backend handles OAuth callback

```typescript
@Get('google/callback')
@UseGuards(AuthGuard('google'))
async googleCallback(
  @Req() req: any,
  @Res() res: Response,
) {
  await this.completeOAuth(req.user, req, res);
}
```

**Backend Logic** (`completeOAuth` in `auth.service.ts`):

1. Extract user profile from `req.user` (Passport provides this)

   ```
   {
     id: "1234567890",
     email: "user@gmail.com",
     displayName: "John Doe",
     photos: [{ value: "https://..." }]
   }
   ```

2. Check if `AuthProvider` exists for this provider + providerUserId

   ```sql
   SELECT * FROM auth_providers
   WHERE provider='google' AND provider_user_id='1234567890'
   ```

3. If exists (user previously signed in with Google):
   - Load linked user
   - Generate JWT + refresh token
   - Set cookie
   - Redirect to `OAUTH_SUCCESS_REDIRECT?accessToken={jwt}`

4. If not exists:
   a. Check if user with email already exists
   b. If yes:
   - Link OAuth provider to existing account
   - Generate JWT + refresh token
   - Set cookie
   - Redirect with JWT
     c. If no:
   - Create new User record
   - Create AuthProvider link
   - Generate JWT + refresh token
   - Set cookie
   - Redirect with JWT

### Step 5: Frontend handles OAuth callback

Browser is at: `http://localhost:3001/dashboard?accessToken=eyJh...`

**ResetPasswordForm** (via `oauthStartUrl` redirect):

1. Extract `accessToken` from query params
2. Stores in Zustand store
3. Sets `status = AUTHENTICATED`

**Result**: User is logged in, dashboard shown.

### OAuth Request/Response Summary

**User profile from Google**:

```json
{
  "id": "1234567890",
  "email": "user@gmail.com",
  "displayName": "John Doe",
  "photos": [
    {
      "value": "https://lh3.googleusercontent.com/a/..."
    }
  ]
}
```

**Database AuthProvider record created**:

```json
{
  "id": "uuid",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "provider": "google",
  "providerUserId": "1234567890",
  "createdAt": "2026-05-18T12:00:00Z"
}
```

---

## 6. Password Recovery Flow

### Step 1: User submits email to forgot-password form

**Frontend** (`apps/nextjs-app/features/auth/forgot-password-form.tsx`):

```typescript
const { forgotPassword } = useAuthStore();
await forgotPassword('john@example.com');
```

### Step 2: Frontend calls auth-client

```typescript
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```

### Step 3: Backend finds user and sends email

**Backend** (`auth.controller.ts`):

```typescript
@Post('forgot-password')
async forgotPassword(@Body() dto: ForgotPasswordDto) {
  await this.authService.forgotPassword(dto.email);
  return { message: 'Check your email' };
}
```

**Backend Logic** (`auth.service.ts`):

1. Find user by email (case-insensitive)
2. If not found:
   - Return success anyway (security: don't leak email existence)
3. If found:
   a. Generate secure random token (32 bytes)
   b. Hash token with SHA256
   c. Create PasswordResetToken record:
   ```sql
   INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at)
   VALUES (uuid, user_id, hash, now() + interval '1 hour')
   ```
   d. Send email with reset link:
   ```
   Click here to reset your password:
   http://localhost:3001/reset-password?token=<URL_ENCODED_TOKEN>
   ```

### Step 4: Backend Response

```json
HTTP/1.1 200 OK
{
  "message": "Check your email for password reset link"
}
```

**Same response** whether email found or not (security).

### Step 5: User clicks email link

Email link: `http://localhost:3001/reset-password?token=<encoded_token>`

Browser navigates to reset password page.

### Step 6: User submits new password

**Frontend** (`apps/nextjs-app/features/auth/reset-password-form.tsx`):

```typescript
const token = decodeURIComponent(searchParams.get('token') || '');
const { resetPassword } = useAuthStore();
await resetPassword(token, 'NewPassword123');
```

### Step 7: Frontend calls auth-client

```typescript
POST /auth/reset-password
Content-Type: application/json

{
  "token": "<original_token>",
  "password": "NewPassword123"
}
```

### Step 8: Backend validates and updates password

**Backend** (`auth.service.ts`):

1. Hash submitted token with SHA256
2. Find PasswordResetToken by hash
   ```sql
   SELECT * FROM password_reset_tokens WHERE token_hash = ? AND user_id = ?
   ```
3. Validate:
   - Token exists
   - Token not expired (`expires_at > now`)
   - Token not already used (`used_at IS NULL`)
4. Hash new password with Argon2id
5. Update user:
   ```sql
   UPDATE users SET password_hash = ? WHERE id = ?
   ```
6. Mark token used:
   ```sql
   UPDATE password_reset_tokens SET used_at = now() WHERE id = ?
   ```

### Step 9: Backend Response

```json
HTTP/1.1 200 OK
{
  "message": "Password reset successfully"
}
```

### Error Scenarios

**Token expired** (400):

```json
HTTP/1.1 400 Bad Request
{
  "message": "Reset token expired"
}
```

**Token already used** (422):

```json
HTTP/1.1 422 Unprocessable Entity
{
  "message": "Reset token already used"
}
```

**Invalid token** (400):

```json
HTTP/1.1 400 Bad Request
{
  "message": "Invalid reset token"
}
```

### Step 10: Frontend redirects to login

```typescript
useRouter().push('/login');
```

---

## 7. Logout Flow

### Step 1: User clicks "Log out" button

**Frontend** (`apps/nextjs-app/features/dashboard/dashboard-view.tsx`):

```typescript
const { logout } = useAuthStore();
await logout();
```

### Step 2: Frontend calls auth-client

```typescript
POST /auth/logout
Authorization: Bearer eyJhbGc...
```

### Step 3: Backend revokes refresh token

**Backend** (`auth.service.ts`):

1. Extract JWT from Authorization header
2. Get user ID from JWT payload
3. Mark all user's refresh tokens as revoked:
   ```sql
   UPDATE refresh_tokens
   SET revoked_at = now()
   WHERE user_id = ? AND revoked_at IS NULL
   ```
4. Return success

### Step 4: Backend Response

```json
HTTP/1.1 200 OK
Set-Cookie: refresh_token=; HttpOnly; Max-Age=0
{
  "message": "Logged out successfully"
}
```

**Note**: Cookie cleared by setting `Max-Age=0`

### Step 5: Frontend clears state and redirects

**Store**:

- Clears `accessToken` from memory
- Clears `user` object
- Sets `status = UNAUTHENTICATED`

**Navigation**:

```typescript
useRouter().push('/login');
```

### Result

User logged out. Refresh tokens invalidated. Next page load won't auto-authenticate.

---

## 8. Error Handling Summary

| Scenario            | Status | Message                     | Frontend Action                     |
| ------------------- | ------ | --------------------------- | ----------------------------------- |
| Invalid credentials | 401    | "Invalid email or password" | Show form error                     |
| Email exists        | 409    | "Email already in use"      | Show form error                     |
| Token expired       | 401    | "Unauthorized"              | Call refresh endpoint               |
| Refresh expired     | 401    | "Refresh token expired"     | Redirect to /login                  |
| Invalid JWT         | 401    | "Unauthorized"              | Redirect to /login                  |
| Server error        | 500    | "Internal server error"     | Show generic error, contact support |

---

## 9. Environment Setup

### Backend (.env)

```env
NODE_ENV=development
PORT=3009
DATABASE_URL=postgresql://user:pass@localhost:5432/auth_db
JWT_ACCESS_SECRET=your-min-32-char-secret-key-here
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=7
FRONTEND_ORIGINS=http://localhost:3001
API_PUBLIC_URL=http://localhost:3009
OAUTH_SUCCESS_REDIRECT=http://localhost:3001/dashboard
PASSWORD_RESET_URL_BASE=http://localhost:3001/reset-password
MAIL_MODE=console
AUTH_GOOGLE_ENABLED=false
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
AUTH_GITHUB_ENABLED=false
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3009
NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false
NEXT_PUBLIC_AUTH_GITHUB_ENABLED=false
```

---

## 10. Security Checklist

✅ **Implemented**:

- JWT short-lived (15m)
- Refresh token rotation (prevents replay attacks)
- HttpOnly, Secure, SameSite cookies
- Password hashing (Argon2id)
- Token hashing (SHA256) before DB storage
- Timing-safe comparison (prevents timing attacks)
- Forgot-password doesn't leak email existence
- 1-time use password reset tokens
- CORS validation
- Input validation (Zod DTOs)

⚠️ **Verify in Production**:

- HTTPS enforced (secure cookies require it)
- Strong `JWT_ACCESS_SECRET` (min 32 chars, random)
- OAuth credentials kept secret
- Email service (Resend) configured
- Database backups enabled
- Rate limiting on auth endpoints (prevent brute force)

---

## See Also

- [apps/nestjs-prisma-api/SKILLS.md](./apps/nestjs-prisma-api/SKILLS.md) — Backend implementation details
- [apps/nextjs-app/SKILLS.md](./apps/nextjs-app/SKILLS.md) — Frontend components
- [packages/auth-client/SKILLS.md](./packages/auth-client/SKILLS.md) — API client methods
- [SKILLS.md](./SKILLS.md) — Root monorepo overview

---

**Last Updated**: 2026-05-18
