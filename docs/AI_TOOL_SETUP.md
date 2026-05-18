---
title: AI Tool Setup - Using SKILLS Files Across Platforms
version: 1.0.0
lastUpdated: 2026-05-18
---

# AI Tool Setup - Using SKILLS Files Across Platforms

Instructions for loading and using SKILLS documentation in different AI coding tools and platforms.

## Supported Tools

1. [GitHub Copilot](#github-copilot) (VS Code, JetBrains, Vim)
2. [Claude Code](#claude-code) (Claude.ai)
3. [Gemini CLI](#gemini-cli) (Command-line)
4. [Antigravity](#antigravity)
5. [OpenCode](#opencode)
6. [Codex](#codex) (Deprecated, but reference included)

---

## GitHub Copilot

### In VS Code

**Step 1: Create or update workspace instructions**

Create `.github/copilot-instructions.md` in repository root:

````markdown
# Copilot Instructions for Next-Nest Auth Turborepo

This is a full-stack authentication monorepo using Next.js, NestJS, and Prisma.

## Important Skills & Guides

Before making changes, read the relevant skills file:

- **Monorepo Overview**: See [SKILLS.md](SKILLS.md) for structure, build commands, auth flow overview
- **Backend API**: See [apps/nestjs-prisma-api/SKILLS.md](apps/nestjs-prisma-api/SKILLS.md) for modules, auth strategies, endpoints
- **Frontend**: See [apps/nextjs-app/SKILLS.md](apps/nextjs-app/SKILLS.md) for pages, components, forms
- **Auth Client**: See [packages/auth-client/SKILLS.md](packages/auth-client/SKILLS.md) for API contract
- **Full Auth Flow**: See [INTEGRATION-GUIDE.md](INTEGRATION-GUIDE.md) for end-to-end flow
- **Agent Updates**: See [docs/AI_AGENT_UPDATES.md](docs/AI_AGENT_UPDATES.md) to update SKILLS after changes

## Architecture

- **Backend**: NestJS at `apps/nestjs-prisma-api/` (port 3009)
- **Frontend**: Next.js at `apps/nextjs-app/` (port 3001)
- **Shared**: `packages/auth-client/`, `packages/ui/`, config packages
- **Package Manager**: Bun
- **Database**: PostgreSQL with Prisma ORM

## When Making Changes

1. **Read relevant SKILLS.md** before implementing
2. **Update SKILLS.md** after completing changes
3. **See docs/AI_AGENT_UPDATES.md** for update protocol
4. **Ensure backward compatibility** or document breaking changes

## Development Commands

```bash
bun install              # Install dependencies
bun run dev              # Start all apps
bun run build            # Build all
bun run lint             # Lint all
bun run typecheck        # Type check all
```
````

```

**Step 2: VS Code recognizes `.github/copilot-instructions.md` automatically**

No additional configuration needed! Copilot will read instructions at workspace initialization.

**Verify**: In chat, mention SKILLS or ask "What skills does this project have?" → Copilot should reference instructions.

### In JetBrains IDEs

**Alternative for JetBrains (IntelliJ, WebStorm, GoLand, etc.)**:

1. Copilot plugin reads from `.github/copilot-instructions.md` (same file as VS Code)
2. Or manually reference SKILLS in prompts:
```

Read apps/nestjs-prisma-api/SKILLS.md and explain the auth flow

```

### In Vim/Neovim

Use Copilot.vim plugin:

1. Include SKILLS context in your prompt:
```

:Copilot <FILE_PATH_TO_SKILLS.md> -- implement new endpoint

```
2. Or manually paste SKILLS content into prompt

---

## Claude Code

### Via Claude.ai (Browser)

**Step 1: Use @artifacts or share context**

When starting a task:

```

I'm working on a Next-Nest Auth Turborepo. Before implementing, here's the architecture:

[Paste content from relevant SKILLS.md file]

Now, I need to [describe task]

```

**Step 2: Reference SKILLS in follow-up messages**

```

Refer back to the SKILLS.md content I provided earlier. Update it to document the new endpoint I just added.

```

### Via Claude Code Extension (VS Code)

**Step 1: Open VS Code with Claude Code extension installed**

**Step 2: In chat, reference SKILLS files**

```

@SKILLS.md explain the monorepo structure

```

or

```

@apps/nestjs-prisma-api/SKILLS.md show me the API endpoints

```

**Step 3: Use tags to organize context**

```

Read @SKILLS.md and @apps/nestjs-prisma-api/SKILLS.md
then explain the auth flow in @INTEGRATION-GUIDE.md

```

### Best Practice for Claude Code

When asking for code:

```

Context: This is a Next-Nest Auth Turborepo (see attached SKILLS files)

Implement: New password strength validation in auth module

After: Update apps/nestjs-prisma-api/SKILLS.md to document the new validation rules in the "Common Workflows" section

````

---

## Gemini CLI

### Setup

**Step 1: Install Gemini CLI** (if not already installed)

```bash
npm install -g @google/generative-ai-cli
# or
bun add -g @google/generative-ai-cli
````

**Step 2: Create `.gemini-config.json` in project root** (or use CLI args)

```json
{
  "projectName": "next-nest-auth-turborepo",
  "model": "gemini-2.0-flash",
  "contextFiles": [
    "SKILLS.md",
    "INTEGRATION-GUIDE.md",
    "apps/nestjs-prisma-api/SKILLS.md",
    "apps/nextjs-app/SKILLS.md",
    "packages/auth-client/SKILLS.md"
  ],
  "systemPrompt": "You are an expert AI assistant for a full-stack authentication monorepo. When making changes, always refer to the SKILLS.md files provided and update them after implementation."
}
```

**Step 3: Use Gemini CLI with SKILLS context**

```bash
gemini generate --context SKILLS.md "Implement email verification endpoint"
```

or

```bash
gemini generate --context-dir . "Explain the auth flow"
# Automatically includes all files in .gemini-config.json
```

### Using SKILLS in Gemini Prompt

```bash
gemini generate \
  --context SKILLS.md \
  --context apps/nestjs-prisma-api/SKILLS.md \
  "Add new OAuth provider following the pattern in SKILLS.md"
```

**Output**: Gemini references SKILLS files in response, provides implementation suggestions.

---

## Antigravity

### Setup

**Step 1: Authorize Antigravity** (first time)

```bash
antigravity auth login
# Follow browser prompt to authorize
```

**Step 2: Create `.antigravity.yaml` in project root**

```yaml
project:
  name: next-nest-auth-turborepo
  description: Full-stack authentication app with Next.js, NestJS, Prisma
  skills:
    - SKILLS.md
    - INTEGRATION-GUIDE.md
    - apps/nestjs-prisma-api/SKILLS.md
    - apps/nextjs-app/SKILLS.md
    - packages/auth-client/SKILLS.md

codegeneration:
  model: latest
  context-depth: extended
  auto-update-skills: true # Auto-update SKILLS files after generation

commands:
  test: bun run test
  lint: bun run lint
  build: bun run build
```

**Step 3: Use Antigravity with project context**

```bash
antigravity generate "Add password reset endpoint"
# Antigravity reads .antigravity.yaml, includes SKILLS context
```

---

## OpenCode

### Setup

**Step 1: Install OpenCode** (if available)

```bash
bun add -g opencode
# or npm install -g opencode
```

**Step 2: Create `.opencode.config.json`**

```json
{
  "project": {
    "name": "next-nest-auth-turborepo",
    "type": "fullstack",
    "skills": [
      "SKILLS.md",
      "INTEGRATION-GUIDE.md",
      "apps/nestjs-prisma-api/SKILLS.md",
      "apps/nextjs-app/SKILLS.md",
      "packages/auth-client/SKILLS.md"
    ]
  },
  "codeGeneration": {
    "updateSkillsAfterChange": true,
    "linkToIntegrationGuide": "INTEGRATION-GUIDE.md"
  }
}
```

**Step 3: Use OpenCode**

```bash
opencode code --task "Implement email verification flow"
# Reads .opencode.config.json, references SKILLS files
```

---

## Codex (OpenAI - Deprecated but Reference)

### Legacy Setup (if still using older tools)

**Step 1: Set OpenAI API key**

```bash
export OPENAI_API_KEY="sk-..."
```

**Step 2: Create `.codex-context.md`** (manual context file)

```markdown
# Codex Context for Next-Nest Auth Turborepo

## Key Files & Skills

- Main Skills: SKILLS.md
- Backend Skills: apps/nestjs-prisma-api/SKILLS.md
- Frontend Skills: apps/nextjs-app/SKILLS.md
- Auth Flow: INTEGRATION-GUIDE.md

## Quick Start

Read the above files before implementing. Update them after.
```

**Step 3: Use in prompts**

```bash
# Via API or CLI, include SKILLS context:
cat SKILLS.md apps/nestjs-prisma-api/SKILLS.md | \
  curl https://api.openai.com/v1/completions \
    -H "Authorization: Bearer $OPENAI_API_KEY" \
    -d '{"prompt": "Implement new endpoint following SKILLS...", ...}'
```

---

## Universal Usage Pattern

Regardless of tool, follow this pattern:

### Before Implementation

1. **Read relevant SKILLS.md**:

   ```
   Understand: Architecture, patterns, API contracts, dependencies
   ```

2. **Ask AI to explain SKILLS**:

   ```
   "Summarize the auth flow from INTEGRATION-GUIDE.md"
   ```

3. **Provide context in prompt**:
   ```
   "Based on the patterns in apps/nestjs-prisma-api/SKILLS.md,
    implement a new endpoint following this structure..."
   ```

### During Implementation

- Reference specific sections: "See 'Common Workflows' in SKILLS.md"
- Ask for pattern verification: "Is this approach consistent with SKILLS.md?"
- Request examples: "Show an example from SKILLS.md of how to..."

### After Implementation

1. **Ask AI to update SKILLS**:

   ```
   "Update apps/nestjs-prisma-api/SKILLS.md to document the new endpoint
    I just implemented. Follow docs/AI_AGENT_UPDATES.md protocol."
   ```

2. **Verify updates**:
   - Check "Recently Added" section
   - Verify `lastUpdated` timestamp
   - Ensure cross-references are correct

---

## Environment Setup

### Backend Environment

Each tool needs access to `.env` variables (for context):

**Option 1: Create `.env.example`**

```env
# Not secrets, just structure
NODE_ENV=development
PORT=3009
DATABASE_URL=postgresql://user:password@localhost:5432/auth_db
JWT_ACCESS_SECRET=<32-char-random-string>
FRONTEND_ORIGINS=http://localhost:3001
```

**Option 2: Reference in SKILLS.md**

(Already done - SKILLS.md includes env var table)

---

## Troubleshooting

### Issue: AI Tool Not Reading SKILLS Files

**Solution**:

1. Check file paths are relative to project root
2. Verify file permissions (readable)
3. Explicitly pass file path in prompt:
   ```
   Read the file at: ./SKILLS.md
   ```

### Issue: AI Making Changes Without Updating SKILLS

**Solution**:

1. Add reminder in `.copilot-instructions.md` or config
2. Follow up with: "Now update SKILLS.md as per docs/AI_AGENT_UPDATES.md"

### Issue: Stale SKILLS Information

**Solution**:

1. Review SKILLS files quarterly
2. AI agents should update on every change
3. `.agent-changes.json` tracks what was modified

---

## Best Practices

✅ **Do**:

- Keep SKILLS.md in repo root (easy to find)
- Reference SKILLS in project README
- Update SKILLS after every feature
- Use cross-references between SKILLS files
- Store `.agent-changes.json` per app (tracks modifications)

❌ **Don't**:

- Store SKILLS outside repo (sync issues)
- Let SKILLS get out of sync (defeats purpose)
- Hardcode secrets in SKILLS (examples only)
- Update SKILLS for every tiny change (see AI_AGENT_UPDATES.md)

---

## See Also

- [SKILLS.md](../SKILLS.md) — Main monorepo overview
- [docs/AI_AGENT_UPDATES.md](./AI_AGENT_UPDATES.md) — When & how to update SKILLS
- [INTEGRATION-GUIDE.md](../INTEGRATION-GUIDE.md) — Full auth flow details

---

**Version**: 1.0.0  
**Last Updated**: 2026-05-18
