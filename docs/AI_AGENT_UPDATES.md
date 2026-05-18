---
title: AI Agent Update Protocol - How to Update SKILLS Files
version: 1.0.0
lastUpdated: 2026-05-18
---

# AI Agent Update Protocol

Guidelines for AI agents (GitHub Copilot, Claude Code, Gemini CLI, Antigravity, OpenCode, Codex) to update SKILLS files and track changes.

## Quick Summary

When you make changes to the codebase, **also update the relevant SKILLS.md file** to reflect what was changed. This keeps future AI agents from having to re-learn the codebase.

## What Should Trigger a SKILLS Update?

### ✅ YES - Update SKILLS

- **Architecture changes**: New module, removed service, changed folder structure
- **New features**: New API endpoint, new auth strategy, new OAuth provider
- **Database changes**: Schema modifications, new migrations, model updates
- **Dependency updates**: Major version bumps, new packages, removed packages
- **Configuration changes**: New environment variables, new compiler options
- **Pattern changes**: New component pattern, new request/response contract
- **Workflow changes**: New build step, new deployment process
- **API contract changes**: New request/response DTOs, endpoint parameter changes

### ❌ NO - Don't Update SKILLS

- **Bug fixes**: Just mention in "Recently Added" if significant
- **Performance improvements**: Small optimizations, refactoring
- **Code cleanup**: Removing unused code, reorganizing files within same module
- **Styling tweaks**: CSS/Tailwind adjustments (unless introducing new pattern)
- **Simple one-off changes**: Small fixes that don't impact patterns

**Rule of Thumb**: If someone reading SKILLS.md would need to know about this change to work effectively, update it. Otherwise, just track in "Recently Added".

## Update Checklist

When making changes that warrant a SKILLS update:

### 1. **Identify the SKILLS File**

- Backend changes → `apps/nestjs-prisma-api/SKILLS.md`
- Frontend changes → `apps/nextjs-app/SKILLS.md`
- API client changes → `packages/auth-client/SKILLS.md`
- UI component changes → `packages/ui/SKILLS.md`
- Config changes → `packages/eslint-config/SKILLS.md` or `packages/typescript-config/SKILLS.md`
- Monorepo changes → `SKILLS.md` (root)
- Full auth flow changes → `INTEGRATION-GUIDE.md`

### 2. **Find the Relevant Section**

Each SKILLS file has these sections (in order):

- Overview/Architecture
- Module/Component Organization
- API/Endpoints
- Database/State Schema
- Configuration & Environment
- Common Workflows
- Gotchas & Anti-patterns
- Dependencies & Versions
- File Structure
- Recently Added (always update this)

### 3. **Update the Appropriate Section**

**Example: Adding a new API endpoint**

_File_: `apps/nestjs-prisma-api/SKILLS.md`  
_Section_: "API Endpoints Reference"  
_Action_: Add row to endpoint table

```markdown
| POST | `/auth/verify-email` | JWT | Verify email with token |
```

**Example: Adding new environment variable**

_File_: `apps/nestjs-prisma-api/SKILLS.md`  
_Section_: "Configuration & Environment"  
_Action_: Add new row to environment variables table

```markdown
| `VERIFICATION_TOKEN_TTL` | number | default: 1 | Email verification token expiration (days) |
```

**Example: Adding new component**

_File_: `packages/ui/SKILLS.md`  
_Section_: "Components" → Add new subsection  
_Action_: Document component props, usage, patterns

### 4. **Update "Recently Added" Section**

Every SKILLS file has this section at the bottom:

```markdown
## Recently Added by AI Agents

(Updated by agents when making changes)

- **2026-05-18**: Initial comprehensive skills documentation created
```

**Add an entry** in reverse chronological order:

```markdown
## Recently Added by AI Agents

- **2026-05-19**: Added email verification endpoint (`POST /auth/verify-email`), new VERIFICATION_TOKEN_TTL env var, updated auth flow to include email verification step
- **2026-05-18**: Initial comprehensive skills documentation created
```

**Format**: `- **YYYY-MM-DD**: Brief description of changes (what was added/modified, key impacts)`

### 5. **Update lastUpdated Timestamp**

At the top of every SKILLS.md file:

```yaml
---
title: ...
version: 1.0.0
lastUpdated: 2026-05-18  ← UPDATE THIS
---
```

Change to today's date: `lastUpdated: 2026-05-19`

### 6. **Update .agent-changes.json** (Optional but Recommended)

Track what changed in a machine-readable format. Create or update `.agent-changes.json` in each app root:

**File**: `apps/nestjs-prisma-api/.agent-changes.json`

```json
{
  "app": "nestjs-prisma-api",
  "lastUpdatedDate": "2026-05-19",
  "changes": [
    {
      "date": "2026-05-19",
      "agent": "claude-code",
      "type": "feature",
      "description": "Added email verification endpoint",
      "files": [
        "src/modules/auth/auth.controller.ts",
        "prisma/models/auth.prisma"
      ],
      "skillsUpdated": true
    },
    {
      "date": "2026-05-18",
      "agent": "github-copilot",
      "type": "chore",
      "description": "Initial SKILLS documentation",
      "files": ["SKILLS.md"],
      "skillsUpdated": true
    }
  ]
}
```

**Schema**:

- `app` — app name (nestjs-prisma-api, nextjs-app, etc.)
- `lastUpdatedDate` — ISO date of last change
- `changes` — array of changes (newest first)
  - `date` — ISO date
  - `agent` — which AI agent made the change
  - `type` — "feature", "bugfix", "chore", "refactor"
  - `description` — what changed
  - `files` — which files were modified
  - `skillsUpdated` — whether SKILLS file was updated

**Benefit**: Future agents can quickly see what was recently changed and by whom.

## Examples

### Example 1: Adding OAuth Provider (Discord)

**Files to modify**:

- `apps/nestjs-prisma-api/src/modules/auth/strategies/discord.strategy.ts` (NEW)
- `apps/nestjs-prisma-api/src/modules/auth/auth.module.ts` (MODIFIED)
- `apps/nestjs-prisma-api/src/modules/auth/auth.controller.ts` (MODIFIED)
- `apps/nestjs-prisma-api/src/config/env.validation.ts` (MODIFIED)
- `apps/nextjs-app/features/auth/oauth-buttons.tsx` (MODIFIED)
- `SKILLS.md` (MODIFIED - root)
- `apps/nestjs-prisma-api/SKILLS.md` (MODIFIED)

**SKILLS updates**:

1. **SKILLS.md** (root) — Add Discord to "Authentication Flow" section:

   ```markdown
   - **OAuth Implementation**: Google, GitHub, **Discord** (NEW)
   - When using Discord OAuth...
   ```

2. **apps/nestjs-prisma-api/SKILLS.md** — Update:
   - "OAuth Implementation" table: Add Discord row
   - "Environment Variables": Add DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, AUTH_DISCORD_ENABLED
   - "Common Workflows": Update "Adding an OAuth Provider" section with Discord-specific notes
   - "Recently Added": Add entry

3. **apps/nextjs-app/SKILLS.md** — Update:
   - "OAuthButtons Component": Mention Discord button now available
   - "Recently Added": Add entry

4. **Create `.agent-changes.json`**:
   ```json
   {
     "app": "nestjs-prisma-api",
     "lastUpdatedDate": "2026-05-19",
     "changes": [
       {
         "date": "2026-05-19",
         "agent": "claude-code",
         "type": "feature",
         "description": "Added Discord OAuth provider with feature guard, environment validation, and frontend button integration",
         "files": [
           "src/modules/auth/strategies/discord.strategy.ts",
           "src/modules/auth/auth.module.ts",
           "..."
         ],
         "skillsUpdated": true
       }
     ]
   }
   ```

### Example 2: Modifying Database Schema

**Files to modify**:

- `apps/nestjs-prisma-api/prisma/models/user.prisma` (MODIFIED)
- `apps/nestjs-prisma-api/prisma/migrations/[timestamp]_add_phone_field/migration.sql` (NEW)

**SKILLS updates**:

1. **apps/nestjs-prisma-api/SKILLS.md**:
   - "Database Schema" → Update User model documentation
   - Show new `phoneNumber` field
   - Update example migration in "Common Workflows"
   - "Recently Added": Add entry

### Example 3: Adding Form Component

**Files to modify**:

- `packages/ui/src/components/textarea.tsx` (NEW)
- `packages/ui/src/index.ts` (MODIFIED)

**SKILLS updates**:

1. **packages/ui/SKILLS.md**:
   - "Components" section → Add new "Textarea" subsection
   - Document props, usage, styling
   - "Recently Added": Add entry

2. **apps/nextjs-app/SKILLS.md**:
   - "Form Architecture" → Mention textarea available
   - Example usage if relevant

## Tips

### Keep It Concise

- Don't repeat code from files (agents can read code)
- Focus on **why**, not **how**
- Link to files where detailed implementation lives

### Use Tables

Tables are easier to scan than prose:

```markdown
| Field       | Type              | Purpose              |
| ----------- | ----------------- | -------------------- |
| phoneNumber | string (optional) | User's phone for 2FA |
```

### Link Related Files

Reference other SKILLS files:

```markdown
See [packages/ui/SKILLS.md](../../packages/ui/SKILLS.md) for component details.
```

### Be Specific about Impacts

Don't just say "Added new endpoint", explain impacts:

```markdown
- Added `POST /auth/verify-email` endpoint
- Requires new `EMAIL_VERIFICATION_ENABLED` env var
- Users now can't log in until email verified (see workflow)
- Updated frontend forgot-password flow
```

### Version Lightly

Use date-based versioning (lastUpdated) rather than semantic versioning. Version number only if major structural change to SKILLS file itself.

## Checklist for Agents

Before committing:

- [ ] Updated relevant SKILLS.md file
- [ ] Updated `lastUpdated` timestamp to today
- [ ] Added entry to "Recently Added" section
- [ ] Verified links to other files are correct
- [ ] Verified code examples still make sense (no stale references)
- [ ] Updated `.agent-changes.json` if maintaining one
- [ ] Checked for typos, formatting (tables, code blocks, etc.)

## When in Doubt

**Ask**: "Would a new AI agent need to know this?"

If **yes** → Update SKILLS  
If **no** → Just update "Recently Added" or skip

## See Also

- [SKILLS.md](../SKILLS.md) — Main overview
- [INTEGRATION-GUIDE.md](../INTEGRATION-GUIDE.md) — Auth flow details
- Individual app SKILLS files for their sections

---

**Version**: 1.0.0  
**Last Updated**: 2026-05-18
