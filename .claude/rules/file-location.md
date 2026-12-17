# File location

- Code used by a single page goes next to that page's `page.tsx`, in a folder prefixed with `_` (e.g. in `app/[locale]/sheet/`):
  - `_components/`: components
  - `_schemas/`: zod schemas for forms
  - `_consts/`: constants
- Only code shared between different features goes in `src/` (`src/components`, `src/schemas`, `src/consts`).
- Basic UI components (button, input, combobox, etc.) go in `src/components/design-system`, even if only one page uses them. `src/components/ui` is only for shadcn-generated components.
- Schemas that validate API responses go in `src/services/schemas`, not in `_schemas`.
- TanStack Query hooks go in `src/hooks`, even if only one page uses them: they belong to an API resource, not to a page.
