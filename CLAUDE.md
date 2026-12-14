# CLAUDE.md

Frontend of **Tennis Sheet**, a web app for managing court reservations at a tennis club.

## Stack

- Next.js 16 (App Router), React 19, TypeScript (strict, `noUnusedLocals`/`noUnusedParameters`)
- Tailwind CSS v4: configured in CSS (`src/styles.css`), there is no `tailwind.config`
- shadcn/ui, style `base-vega`, built on **Base UI (`@base-ui/react`), not Radix**. Radix was removed on purpose, so don't reintroduce `@radix-ui/*`.
- TanStack Query + axios, react-hook-form + zod 4, date-fns, next-intl, sonner (toasts), lucide-react (icons)

## Commands

```bash
npm run dev            # dev server on http://localhost:3000
npm run build          # production build
npm run test           # vitest run (all tests)
npx vitest run src/components/navigation/NavigationBar.test.tsx   # single file
npm run lint           # eslint
npx tsc --noEmit       # type check (there is no script for it)
```

- Requires `.env` with `API_BASE_URL=http://localhost:8080` (Spring base URL, **without** `/api`). See `.env.example`.
- `README.md` says `npm run start` for development. That serves a production build, so use `npm run dev`.

## Layout

- `app/` sits at the **repo root** (not `src/app`). Everything else lives under `src/`, and the alias `@/*` → `src/*`.
  - `app/[locale]/`: pages (`page.tsx` home, `sheet/page.tsx` booking sheet) and the root layout (providers, navbar).
  - `app/api/[...path]/route.ts`: catch-all proxy to the Spring API.
- `proxy.ts` (root) is Next 16's replacement for `middleware.ts`. It runs the next-intl middleware, and its matcher skips `/api`, `_next` and static files.
- `i18n/`: routing, request config, navigation helpers and `messages/{es,en}/{Namespace}.json`.
- `src/components/`
  - `ui/`: shadcn-generated components. Add new ones with `npx shadcn@latest add <name>` and avoid hand-editing them.
  - `design-system/`: project wrappers (`Text` for typography, `TSAlert`, `TSCombobox`). Prefer these over raw markup.
  - `booking/`: booking sheet (court grid, time slots, reservation form/modal, pickers).
  - `navigation/`, `providers/` (`AppProviders`: QueryClient + Toaster).
- `src/services/`: axios calls plus request/response types. `src/services/server/` holds server-side equivalents.
- `src/hooks/`: TanStack Query hooks (`usePersons`, `useCreateReservation`, `useUpdateReservation`).
- `src/schemas/`: zod schemas for forms. `src/consts/booking.ts`: grid constants (08:00–22:00, 30-minute slots).

## Data Fetching

- **Client components**: use the axios instance `src/lib/api.ts` (`baseURL: '/api'`). That hits `app/api/[...path]/route.ts`, which forwards method, headers, body and query unchanged to `${API_BASE_URL}/api/...`. The proxy returns upstream statuses as they are, and 502 only when the upstream fetch itself fails. Perform requests inside functions defined in /services including request params and response types.
- **Server components**: call `src/services/server/*`, which use `apiFetch` from `src/lib/server/api.ts` (`server-only`) with the full `/api/...` path. Example: `app/[locale]/sheet/page.tsx` loads courts on the server and passes them to the client `BookingSheet`.
- Services convert `start` to `Date` when reading and send `toISOString()` when writing.
- `playerIds` and `coachId` are Person ids. Reservation `type` is `'MATCH' | 'LESSON'`.
- Query keys in use: `['courts']`, `['persons', profile, name]`, `['reservations', courtId, 'yyyy-MM-dd']`. Mutation hooks invalidate `['reservations', courtId]` and show a sonner toast whose text comes from the `Notifications` namespace.
- The API interprets `?date=YYYY-MM-DD` as a **UTC** day, while the front formats the date in local time. Keep that in mind when you touch date logic.

## Components

- Write new components using **default exports** (`export default function MyComponent({}:Props) {}`). Put each component in a dedicated folder together with its test file. Use barrell exports.
- Components are server components by default. Add `'use client'` only where you need hooks, state or browser APIs.
- Use the `cn()` helper from `@/lib/utils` for conditional classes.

## i18n (next-intl)

- Locales are `es` (default) and `en`. `localePrefix: 'always'` and locale detection is off, so every page URL is `/{locale}/...`.
- **Never hardcode user-facing text.** Add every string to **both** `i18n/messages/es/` and `i18n/messages/en/`.
- To add a namespace: create the JSON file in both locales, add it to `i18nNamespaces` in `i18n/types.ts`, and import it in `i18n/messages/index.ts` (tests use the English messages from that file).
- Server code uses `getTranslations('Ns')`, client code uses `useTranslations('Ns')`.
- Zod validation messages are translation **keys** in the `Booking` namespace and are translated where errors render.
- For locale-aware navigation, use `Link`, `useRouter` and `usePathname` from `i18n/navigation.ts`.

## Testing

- Vitest + jsdom + Testing Library (`globals: true`, jest-dom matchers loaded in `src/test/setup.ts`).
- Put tests next to the code they cover as `*.test.ts(x)`.
- Wrap components that use translations in `<NextIntlClientProvider locale="en" messages={messages}>`, with `messages` imported from `i18n/messages`.
- `server-only` is aliased to a stub in `vitest.config.ts`. Route handler tests stub `fetch` and `API_BASE_URL` with `vi.stubGlobal` and `vi.stubEnv`.

## Leftovers

These are not used, so don't extend or import them: `src/styles_original.css`, `public/logo_viejo.png` and `.cta.json`.
