---
title: Quick Start - New UI Workspaces
version: 1.0.0
date: 2026-05-24
---

# Quick Start Guide - New UI Workspaces

This guide helps you get started with the new `ui-components` and `ui-utils` workspaces.

## What's New? ✨

Two new workspaces have been created in `/ui/shared/`:

### 1. @workspace/ui-components

Reusable React/Next.js UI components built with Tailwind CSS

### 2. @workspace/ui-utils

Utility functions, validators, and constants for the application

## Installation

```bash
# Install dependencies (from project root)
bun install

# Verify workspaces are recognized
bun workspaces list
```

## Development Workflow

### Building Everything

```bash
# Build all workspaces
turbo build

# Build only affected workspaces
turbo build --filter=...

# Build with watching
turbo dev
```

### Linting & Formatting

```bash
# Lint all workspaces
turbo lint

# Format all workspaces
turbo format

# Type check all workspaces
turbo typecheck
```

## Using in Your App

### Import Components

```tsx
import { Button, Input, Dialog } from '@workspace/ui-components';

export function MyPage() {
  return (
    <Dialog>
      <Button>Click me</Button>
    </Dialog>
  );
}
```

### Import Utilities

```tsx
import { cn } from '@workspace/ui-utils/helpers';
import { userSchema } from '@workspace/ui-utils/validators';
import { ROUTES } from '@workspace/ui-utils/constants';

// Use in your code
const className = cn('px-4', condition && 'bold');
const validated = userSchema.parse(data);
navigate(ROUTES.LOGIN);
```

### Import Styles

```tsx
import '@workspace/ui-components/globals.css';
```

## Creating New Components

1. Create component file in `ui-components/src/components/`:

   ```tsx
   // src/components/Card.tsx
   import { forwardRef } from 'react';

   export const Card = forwardRef(({ children, ...props }, ref) => (
     <div ref={ref} className="rounded-lg border shadow" {...props}>
       {children}
     </div>
   ));
   ```

2. Export from index:

   ```tsx
   // src/components/index.ts
   export { Card } from './Card';
   ```

3. Use in your app:
   ```tsx
   import { Card } from '@workspace/ui-components';
   ```

## Creating New Utilities

### Helpers

1. Create file in `ui-utils/src/helpers/`:

   ```tsx
   // src/helpers/validate-email.ts
   export function validateEmail(email: string): boolean {
     return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
   }
   ```

2. Export from index:
   ```tsx
   // src/helpers/index.ts
   export { validateEmail } from './validate-email';
   ```

### Validators

1. Create Zod schema in `ui-utils/src/validators/`:

   ```tsx
   // src/validators/user.ts
   import { z } from 'zod';

   export const userSchema = z.object({
     email: z.string().email(),
     name: z.string().min(1),
   });
   ```

### Constants

1. Create constants in `ui-utils/src/constants/`:
   ```tsx
   // src/constants/routes.ts
   export const ROUTES = {
     HOME: '/',
     LOGIN: '/login',
   } as const;
   ```

## Project Structure

```
ui/shared/
├── ui-core/              # Foundation (legacy)
├── ui-components/        # NEW: React components
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── styles/
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── SKILLS.md         # Full documentation
│
└── ui-utils/             # NEW: Utilities & validators
    ├── src/
    │   ├── helpers/
    │   ├── validators/
    │   ├── constants/
    │   └── index.ts
    ├── package.json
    ├── tsconfig.json
    └── SKILLS.md         # Full documentation
```

## File Organization

### Components

```
src/components/
├── Button/
│   ├── Button.tsx        # Component
│   ├── Button.types.ts   # Types
│   └── index.ts          # Export
└── index.ts              # Barrel export
```

### Hooks

```
src/hooks/
├── useMobile.ts
├── useForm.ts
└── index.ts
```

### Helpers

```
src/helpers/
├── cn.ts                 # Class name utility
├── format-date.ts        # Date formatting
└── index.ts              # Barrel export
```

## Common Tasks

### Adding a New Component Library

1. Create folder in `ui-components/src/components/`
2. Create `.tsx` files for components
3. Create `.types.ts` file for TypeScript types
4. Export from `index.ts`
5. Document in SKILLS.md

### Adding a New Validator

1. Create `.ts` file in `ui-utils/src/validators/`
2. Write Zod schemas
3. Export from `validators/index.ts`
4. Use with `@hookform/resolvers/zod`

### Adding a New Utility Function

1. Create `.ts` file in `ui-utils/src/helpers/`
2. Export from `helpers/index.ts`
3. Import where needed

## Documentation

- **Full workspace documentation**: See `SKILLS.md` in each workspace
- **Monorepo scalability**: `MONOREPO_SCALABILITY_GUIDE.md`
- **Workspace guidelines**: `WORKSPACE_GUIDELINES.md`
- **Folder structure**: `IMPROVED_FOLDER_STRUCTURE.md`

## Troubleshooting

### Workspaces not recognized

```bash
# Clean and reinstall
rm -rf node_modules
bun install
```

### Import errors

Make sure you're using the correct paths:

```tsx
// ✅ Correct
import { Button } from '@workspace/ui-components';
import { cn } from '@workspace/ui-utils/helpers';

// ❌ Wrong
import { Button } from '@workspace/ui-components/Button';
import { cn } from '@workspace/ui-utils';
```

### TypeScript errors

Run type check:

```bash
turbo typecheck
```

## Next Steps

1. Start creating reusable components in `ui-components`
2. Move common utilities to `ui-utils`
3. Update imports in your Next.js app
4. Consider consolidating `ui-core` functionality
5. Follow patterns from `SKILLS.md` in each workspace

## Questions?

Refer to the detailed documentation:

- **UI Components**: `ui/shared/ui-components/SKILLS.md`
- **UI Utils**: `ui/shared/ui-utils/SKILLS.md`
- **Workspace Guidelines**: `WORKSPACE_GUIDELINES.md`

---

Happy coding! 🚀
