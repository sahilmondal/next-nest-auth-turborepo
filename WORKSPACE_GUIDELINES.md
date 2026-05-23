---
title: Workspace Guidelines
version: 1.0.0
lastUpdated: 2026-05-24
---

# Workspace Guidelines

Guidelines for creating, managing, and maintaining workspaces in this turborepo monorepo.

## When to Create a New Workspace

Create a new workspace when:

✅ **DO CREATE**

- Code will be shared by 2+ applications
- Domain is distinct and independently testable
- You want independent versioning
- Code has different dependency requirements
- Team ownership is separate
- Package needs to be published separately

❌ **DON'T CREATE**

- Code is only used by one application
- Just organizing files within a single domain
- Testing code without external usage
- Temporary or experimental code
- Minor utilities (add to existing workspace instead)

## Workspace Categories

### 1. Applications (`/apps/*`)

**Purpose**: Deployed services (Next.js, NestJS, etc.)

**Structure**:

```
apps/
├── api/
│   └── nestjs-prisma-api/      # Backend API
└── web/
    └── nextjs-app/             # Frontend app
```

**Rules**:

- One app per subdirectory
- Can have multiple internal routes/modules
- Should not be imported by other apps
- Contain app-specific configuration

**Examples**: `api`, `web`, `admin-portal`, `mobile-app`

### 2. Packages (`/packages/*`)

**Purpose**: Reusable libraries and tools

**Structure**:

```
packages/
├── auth-client/                # API client
├── eslint-config/              # Shared ESLint rules
├── typescript-config/          # Shared TS config
├── types/                      # Shared TypeScript types
└── logger/                     # Logging utility
```

**Rules**:

- Framework-agnostic when possible
- Should not depend on app-specific code
- Can be published to NPM
- Reusable across multiple apps

**Examples**: `auth-client`, `logger`, `utils`, `design-tokens`

### 3. UI (`/ui/*`)

**Purpose**: React/Next.js UI-specific code

**Structure**:

```
ui/
├── components/                 # Reusable components
├── hooks/                      # Custom React hooks
├── utils/                      # UI utilities
└── theme/                      # Theme configuration
```

**Rules**:

- React/Next.js specific code only
- Can depend on packages/\*
- Not used directly by backend
- Accessible components preferred

**Current Workspaces**:

- `ui-core` - Foundation UI components
- `ui-components` - Reusable React components
- `ui-utils` - UI helpers and validators

### 4. Libraries (`/libs/*`)

**Purpose**: Domain-specific business logic

**Structure**:

```
libs/
├── auth/                       # Authentication logic
├── validation/                 # Shared validators
├── constants/                  # Shared constants
└── api-types/                  # API type definitions
```

**Rules**:

- Focused on single domain
- Can be used by both frontend and backend
- Contain business logic and validation
- Can have subdirectories for organization

**Examples**: `auth`, `payment`, `notifications`, `permissions`

### 5. Tools (`/tools/*`)

**Purpose**: Development and build tools

**Structure**:

```
tools/
├── cli/                        # Custom CLI tools
├── scripts/                    # Automation scripts
└── generators/                 # Code generators
```

**Rules**:

- Development-only, not shipped
- CLI tools and scripts
- Code generators for scaffolding
- Build automation

## Naming Conventions

### Workspace Names

- **Format**: `kebab-case` for directories
- **Namespace**: `@workspace/workspace-name` in package.json
- **Examples**:
  - `auth-client` → `@workspace/auth-client`
  - `ui-components` → `@workspace/ui-components`
  - `eslint-config` → `@workspace/eslint-config`

### Files & Folders

- **Components**: `PascalCase` (e.g., `Button.tsx`)
- **Hooks**: `camelCase` with `use` prefix (e.g., `useMobile.ts`)
- **Utils**: `kebab-case` (e.g., `cn.ts`, `format-date.ts`)
- **Types**: `PascalCase` (e.g., `User.ts`, `Form.types.ts`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `HTTP_CODES.ts`)

### Exports

- Always use **named exports**
- Use `index.ts` for barrel exports
- Example:

  ```tsx
  // ✅ Preferred
  export { Button } from './Button';
  export { Input } from './Input';

  // ❌ Avoid
  export { default as Button } from './Button';
  ```

## Dependency Rules

### Dependency Hierarchy (Top to Bottom)

```
apps/*                    (Applications)
  ├── packages/*          (Utilities)
  └── ui/*                (UI Components)
  └── libs/*              (Business Logic)

No workspace should:
- Have circular dependencies
- Depend on apps/*
- Depend on other apps/*
```

### Version Management

- Pin major versions in root `package.json`
- Use `workspace:*` for monorepo dependencies
- Use `^` for external packages (allows patches)
- Example:
  ```json
  {
    "dependencies": {
      "react": "^19.2.4",
      "@workspace/ui-utils": "workspace:*"
    }
  }
  ```

## Creating a New Workspace

### Manual Setup

1. **Create directory structure**:

   ```bash
   mkdir -p packages/my-workspace/src
   ```

2. **Create package.json**:

   ```json
   {
     "name": "@workspace/my-workspace",
     "version": "0.0.0",
     "private": true,
     "type": "module",
     "scripts": {
       "lint": "eslint",
       "format": "prettier --write \"**/*.ts\"",
       "typecheck": "tsc --noEmit"
     },
     "dependencies": {},
     "devDependencies": {
       "@workspace/eslint-config": "workspace:*",
       "@workspace/typescript-config": "workspace:*"
     }
   }
   ```

3. **Create tsconfig.json**:

   ```json
   {
     "extends": "@workspace/typescript-config/base.json",
     "compilerOptions": {
       "baseUrl": ".",
       "paths": {
         "@/*": ["./src/*"]
       }
     }
   }
   ```

4. **Create eslint.config.js**:

   ```javascript
   import baseConfig from '@workspace/eslint-config/base.js';
   export default [...baseConfig];
   ```

5. **Create README.md** with:
   - Workspace purpose
   - Structure overview
   - Usage examples
   - Dependencies

6. **Create SKILLS.md** with:
   - Detailed documentation
   - Best practices
   - Development guidelines
   - Related workspaces

### Using Turbo Generator

```bash
turbo gen workspace
# Follow prompts to create workspace
```

## Documentation Requirements

Each workspace should include:

### README.md

```markdown
# Workspace Name

Brief description

## Features

- Feature 1
- Feature 2

## Installation

\`\`\`bash
bun install
\`\`\`

## Usage

\`\`\`tsx
import { something } from '@workspace/name';
\`\`\`

## Related Workspaces

- @workspace/dependency
```

### SKILLS.md

```markdown
# Workspace Name - AI Skills

Detailed documentation for AI agents including:

- Purpose and overview
- Structure and organization
- Key dependencies
- Development guidelines
- Best practices
- Usage examples
```

### package.json Exports

```json
{
  "exports": {
    ".": "./src/index.ts",
    "./helpers": "./src/helpers/index.ts",
    "./types": "./src/types.ts"
  }
}
```

## File Organization

### Minimal Workspace

```
my-workspace/
├── src/
│   └── index.ts
├── package.json
├── tsconfig.json
├── eslint.config.js
├── README.md
└── SKILLS.md
```

### Standard Workspace

```
my-workspace/
├── src/
│   ├── components/
│   │   ├── Component.tsx
│   │   └── index.ts
│   ├── hooks/
│   │   ├── useHook.ts
│   │   └── index.ts
│   ├── types.ts
│   └── index.ts
├── package.json
├── tsconfig.json
├── eslint.config.js
├── postcss.config.mjs
├── README.md
├── SKILLS.md
└── .gitkeep
```

### Large Workspace

```
my-workspace/
├── src/
│   ├── components/
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.types.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── hooks/
│   │   ├── useForm/
│   │   ├── useFetch/
│   │   └── index.ts
│   ├── lib/
│   │   ├── utils.ts
│   │   └── constants.ts
│   ├── types/
│   │   └── index.ts
│   └── index.ts
├── __tests__/
│   ├── components.test.tsx
│   └── hooks.test.ts
├── package.json
├── tsconfig.json
├── eslint.config.js
├── README.md
└── SKILLS.md
```

## Dependency Audit

### Finding Issues

```bash
# Find unused dependencies
bun audit

# Check workspace dependencies
turbo query 'dependencies(...)'

# Visualize dependency graph
turbo graph
```

### Preventing Problems

✅ **Best Practices**:

- Keep dependencies minimal
- Use `peerDependencies` when appropriate
- Version core libraries consistently
- Regular dependency audits
- Avoid circular dependencies

❌ **Anti-Patterns**:

- Multiple version of same library
- Unnecessary dependencies
- Circular workspace dependencies
- Version conflicts

## Workspace Communication

### Export Patterns

```tsx
// ✅ Good: Granular exports
export { Button } from './Button';
export { Input } from './Input';
export { Form } from './Form';

// ❌ Bad: Export everything
export * from './components';
export * from './hooks';
```

### API Stability

- Mark unstable APIs with `@internal` JSDoc
- Use semantic versioning for public APIs
- Document breaking changes in CHANGELOG
- Provide migration guides for major versions

## Testing

Each workspace should have:

```json
{
  "scripts": {
    "test": "vitest",
    "test:coverage": "vitest --coverage"
  }
}
```

Structure:

```
workspace/
├── src/
├── __tests__/
│   └── feature.test.ts
└── package.json
```

## Performance

### Bundle Size

- Monitor exports with `size-limit`
- Ensure tree-shaking works
- Remove unused code
- Optimize dependencies

### Type Checking

- Fast with TypeScript 5.x
- Check times with `turbo run typecheck`
- Parallelize across workspaces

## Maintenance

### Regular Tasks

- [ ] Audit dependencies monthly
- [ ] Update shared configs quarterly
- [ ] Review documentation annually
- [ ] Check for unused exports
- [ ] Monitor bundle sizes
- [ ] Performance profiling

### Deprecation Process

1. Mark API as deprecated (JSDoc)
2. Add to CHANGELOG
3. Announce in migration guide
4. Keep for 1-2 major versions
5. Remove in major release

## Checklist: New Workspace

- [ ] Created directory structure
- [ ] Created package.json with proper name
- [ ] Created tsconfig.json
- [ ] Created eslint.config.js
- [ ] Created README.md
- [ ] Created SKILLS.md
- [ ] Created src/index.ts
- [ ] Updated root package.json if needed
- [ ] Added to CODEOWNERS
- [ ] Set up testing
- [ ] Documented purpose
- [ ] Listed related workspaces
- [ ] Ran `bun install` and `turbo build`

## Questions?

Refer to:

- **Architecture**: `MONOREPO_SCALABILITY_GUIDE.md`
- **Individual workspaces**: `SKILLS.md` in each workspace
- **Tech stack**: Root `README.md`
