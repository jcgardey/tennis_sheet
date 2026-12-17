# Components

## Creating a component

Every new component includes all of these:

1. Its own folder: `MyComponent/MyComponent.tsx`.
2. A barrel file, `index.ts`: `export { MyComponent } from './MyComponent';`
3. A test, `MyComponent.test.tsx`, following the Testing section of `CLAUDE.md`.
4. If it shows text, its strings in both `i18n/messages/es/` and `i18n/messages/en/`.

Don't restructure existing flat components unless asked.

## Writing and editing components

- Use named exports: `export function MyComponent({}: Props) {}`. Only files where Next.js requires a default export (`page.tsx`, `layout.tsx`...) use one.
- Components are server components by default. Add `'use client'` only where you need hooks, state or browser APIs.
- Use the `cn()` helper from `@/lib/utils` for conditional classes.
