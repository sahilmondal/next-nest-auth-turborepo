---
title: Improved Folder Structure Guide
version: 1.0.0
date: 2026-05-24
---

# Improved Folder Structure Guide

## Current Structure Overview

Your monorepo has been enhanced with better workspace organization:

### Current Layout (Updated)

```
next-nest-auth-turborepo/
│
├── api/                                    # Backend
│   └── nestjs-prisma-api/                 # NestJS application
│       ├── src/
│       ├── prisma/
│       ├── package.json
│       └── ...
│
├── ui/                                     # Frontend & UI
│   ├── apps/
│   │   └── nextjs-app/                    # Next.js application
│   │       ├── app/
│   │       ├── components/
│   │       ├── package.json
│   │       └── ...
│   │
│   └── shared/                            # Shared UI code
│       ├── ui-core/                       # Foundation components (legacy)
│       │   ├── src/
│       │   ├── package.json
│       │   └── SKILLS.md
│       │
│       ├── ui-components/  ✨ NEW        # Reusable UI components
│       │   ├── src/
│       │   │   ├── components/
│       │   │   ├── hooks/
│       │   │   └── index.ts
│       │   ├── package.json
│       │   ├── tsconfig.json
│       │   ├── eslint.config.js
│       │   ├── postcss.config.mjs
│       │   ├── README.md
│       │   └── SKILLS.md
│       │
│       └── ui-utils/  ✨ NEW               # UI utilities & validators
│           ├── src/
│           │   ├── helpers/
│           │   ├── validators/
│           │   ├── constants/
│           │   └── index.ts
│           ├── package.json
│           ├── tsconfig.json
│           ├── eslint.config.js
│           ├── README.md
│           └── SKILLS.md
│
├── packages/                               # Shared utilities
│   ├── auth-client/                       # API client library
│   │   ├── src/
│   │   ├── package.json
│   │   └── SKILLS.md
│   │
│   ├── eslint-config/                     # ESLint rules
│   │   ├── base.js
│   │   ├── next.js
│   │   ├── react-internal.js
│   │   ├── package.json
│   │   └── SKILLS.md
│   │
│   └── typescript-config/                 # TypeScript configs
│       ├── base.json
│       ├── nest-api.json
│       ├── nextjs.json
│       ├── react-library.json
│       ├── package.json
│       └── SKILLS.md
│
├── docs/                                   # Documentation
│   ├── AI_AGENT_UPDATES.md
│   ├── AI_TOOL_SETUP.md
│   └── ...
│
├── INTEGRATION-GUIDE.md                   # Integration guide
├── LICENSE
├── README.md                              # Project overview
├── SKILLS.md                              # Root skills documentation
├── WORKSPACE_GUIDELINES.md  ✨ NEW        # Workspace creation guide
├── MONOREPO_SCALABILITY_GUIDE.md  ✨ NEW  # Scalability evaluation
├── turbo.json                             # Turborepo configuration
├── tsconfig.json                          # Root TypeScript config
├── package.json                           # Root workspace config
└── .gitignore
```

## Key Improvements

### ✅ New Workspaces Added

#### 1. **@workspace/ui-components**

- **Location**: `/ui/shared/ui-components`
- **Purpose**: Reusable React components with Tailwind CSS
- **Exports**:
  - `.` → `src/index.ts` (all components)
  - `./*` → `src/components/*` (individual components)
  - `./hooks` → `src/hooks/index.ts` (custom hooks)
  - `./globals.css` → `src/styles/globals.css` (styles)

- **Usage**:
  ```tsx
  import { Button, Input, Dialog } from '@workspace/ui-components';
  import { useForm } from '@workspace/ui-components/hooks';
  import '@workspace/ui-components/globals.css';
  ```

#### 2. **@workspace/ui-utils**

- **Location**: `/ui/shared/ui-utils`
- **Purpose**: Utility functions, validators, and constants
- **Exports**:
  - `.` → `src/index.ts` (all utilities)
  - `./helpers` → `src/helpers/index.ts` (utility functions)
  - `./validators` → `src/validators/index.ts` (Zod schemas)
  - `./constants` → `src/constants/index.ts` (application constants)

- **Usage**:
  ```tsx
  import { cn, formatDate } from '@workspace/ui-utils/helpers';
  import { userSchema } from '@workspace/ui-utils/validators';
  import { HTTP_CODES, ROUTES } from '@workspace/ui-utils/constants';
  ```

### 📚 New Documentation

#### 1. **WORKSPACE_GUIDELINES.md**

Comprehensive guide for:

- When to create new workspaces
- Workspace categories and purposes
- Naming conventions
- Dependency rules and hierarchy
- Creating new workspaces
- Documentation requirements
- File organization patterns
- Testing setup

#### 2. **MONOREPO_SCALABILITY_GUIDE.md**

In-depth analysis of:

- Current state strengths and weaknesses
- Scalability assessment (7.5/10)
- Recommended folder structure improvements
- Workspace dependency graph
- Scaling recommendations (4-tier roadmap)
- Configuration improvements
- Performance metrics to track
- Checklist for scalability
- Scaling scenarios for different team sizes
- Recommended tools and integrations

### 🔄 Dependency Flow

**Before** (mixed responsibilities):

```
nextjs-app
  └── @workspace/ui-core (components + utilities)
```

**After** (separated concerns):

```
nextjs-app
  ├── @workspace/ui-components (components)
  │   └── @workspace/ui-utils (utilities)
  └── @workspace/ui-utils (utilities)
```

## Workspace Responsibilities

### `/api/nestjs-prisma-api`

- **Type**: Application
- **Purpose**: Backend API server
- **Tech**: NestJS, Prisma, PostgreSQL
- **Port**: 3009

### `/ui/apps/nextjs-app`

- **Type**: Application
- **Purpose**: Frontend web application
- **Tech**: Next.js, React, Tailwind CSS
- **Port**: 3001
- **Dependencies**: ui-components, ui-utils, auth-client

### `/ui/shared/ui-core`

- **Type**: Library (legacy, consider consolidating)
- **Purpose**: Foundation UI components
- **Tech**: React, Tailwind CSS
- **Note**: Some functionality moved to ui-components

### `/ui/shared/ui-components` ✨

- **Type**: Library
- **Purpose**: Reusable React/Next.js UI components
- **Tech**: React, Tailwind CSS, React Hook Form, Zod
- **Exports**: Components, hooks, styles

### `/ui/shared/ui-utils` ✨

- **Type**: Library
- **Purpose**: Shared utilities, validators, constants
- **Tech**: Zod, TypeScript
- **Exports**: Helpers, validators, constants

### `/packages/auth-client`

- **Type**: Library
- **Purpose**: API client for authentication
- **Tech**: TypeScript, Zod
- **Exports**: API methods, types

### `/packages/eslint-config`

- **Type**: Library
- **Purpose**: Shared ESLint configurations
- **Tech**: ESLint 9.x
- **Exports**: base.js, next.js, react-internal.js

### `/packages/typescript-config`

- **Type**: Library
- **Purpose**: Shared TypeScript configurations
- **Tech**: TypeScript 5.9
- **Exports**: base.json, nest-api.json, nextjs.json, react-library.json

## Migration Paths

### For Existing Code

If you have utilities scattered in `ui-core`, you can:

1. **Keep ui-core as-is** (legacy) and gradually migrate
2. **Move components** to `ui-components`
3. **Move utilities** to `ui-utils`
4. **Update imports** in consuming apps

Example migration:

```tsx
// Before
import { Button } from '@workspace/ui-core';
import { cn } from '@workspace/ui-core';

// After
import { Button } from '@workspace/ui-components';
import { cn } from '@workspace/ui-utils/helpers';
```

### Optional Future Refactoring

Reorganize to this structure (requires more work):

```
apps/
├── api/
│   └── nestjs-prisma-api/
└── web/
    └── nextjs-app/

packages/
├── auth-client/
├── eslint-config/
├── typescript-config/
└── types/                    # NEW: shared types

ui/
├── components/
│   └── src/...
├── hooks/
│   └── src/...
└── utils/
    └── src/...
```

## Package.json Updates

### Root Workspace Config

```json
{
  "name": "next-monorepo",
  "workspaces": ["apps/*", "packages/*", "ui/**", "libs/*"],
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "format": "turbo format",
    "typecheck": "turbo typecheck"
  }
}
```

### Workspace Dependencies Example

```json
{
  "name": "nextjs-app",
  "dependencies": {
    "@workspace/auth-client": "workspace:*",
    "@workspace/ui-components": "workspace:*",
    "@workspace/ui-utils": "workspace:*"
  }
}
```

## Using New Workspaces

### In Next.js App

```tsx
// Import components
import { Button, Input, Dialog } from '@workspace/ui-components';

// Import utilities
import { cn } from '@workspace/ui-utils/helpers';
import { userSchema } from '@workspace/ui-utils/validators';
import { ROUTES } from '@workspace/ui-utils/constants';

// Import hooks
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(userSchema),
  });

  return (
    <Dialog>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Input {...register('email')} placeholder="Email" />
        <Button type="submit">Login</Button>
      </form>
    </Dialog>
  );
}
```

### Creating New Components

**File**: `/ui/shared/ui-components/src/components/Badge.tsx`

```tsx
import { ComponentProps, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@workspace/ui-utils/helpers';

const badgeVariants = cva('inline-flex items-center rounded-full px-2 py-1 text-xs', {
  variants: {
    variant: {
      default: 'bg-gray-100 text-gray-900',
      primary: 'bg-blue-100 text-blue-900',
      danger: 'bg-red-100 text-red-900',
    },
  },
});

export interface BadgeProps
  extends ComponentProps<'span'>,
    VariantProps<typeof badgeVariants> {}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    />
  ),
);
```

## File Organization Tips

### Components Organization

```
ui-components/src/components/
├── button/
│   ├── Button.tsx
│   ├── Button.types.ts
│   └── index.ts
├── form/
│   ├── Form.tsx
│   ├── FormField.tsx
│   └── index.ts
└── index.ts  # Re-exports all
```

### Utilities Organization

```
ui-utils/src/
├── helpers/
│   ├── cn.ts
│   ├── format-date.ts
│   ├── debounce.ts
│   └── index.ts
├── validators/
│   ├── auth.ts
│   ├── user.ts
│   └── index.ts
├── constants/
│   ├── routes.ts
│   ├── http-codes.ts
│   └── index.ts
└── index.ts
```

## Next Steps

1. ✅ Run `bun install` to register new workspaces
2. ✅ Run `turbo build` to ensure everything compiles
3. Start migrating components to `ui-components`
4. Start moving utilities to `ui-utils`
5. Update imports in consuming apps
6. Consider the optional refactoring for better structure

## Resources

- **Workspace Guidelines**: `WORKSPACE_GUIDELINES.md`
- **Scalability Guide**: `MONOREPO_SCALABILITY_GUIDE.md`
- **UI Components SKILLS**: `ui/shared/ui-components/SKILLS.md`
- **UI Utils SKILLS**: `ui/shared/ui-utils/SKILLS.md`
- **Root SKILLS**: `SKILLS.md`

---

**Status**: ✨ Folder structure improvements complete and ready to use!
