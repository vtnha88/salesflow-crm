# SalesFlow CRM – Premium React Admin Template

SalesFlow is a front-end **Sales CRM admin dashboard template** built with React 19, TypeScript, Vite and Tailwind CSS v4.
It ships **77 routed pages**, a reusable component library, a themed chart kit, realistic mock data and a clean
service layer you can point at your own API.

> **This is a UI template.** There is no backend, no real authentication and no database. All data is mock data held in
> the browser (localStorage) so every screen is interactive out of the box. You connect your own backend.

---

## Highlights

- **4 dashboards** with distinct layouts – Sales Overview, Sales Analytics, Revenue, CRM Activity
- **Full CRM modules** – Leads, Contacts, Companies, Customers, Deals, Pipeline (drag & drop Kanban), Tasks (board + list),
  Activities, Calendar (month / week / day), Products, Reports, Team, Users, Roles & Permissions, Settings
- **Authentication screens** – Login, Register, Forgot / Reset password, Email verification (OTP), Lock screen
- **Utility pages** – 404, 500, Maintenance, Coming soon, Empty states gallery, live **UI Components** showcase
- **Advanced data table** – search, faceted filters, sorting, row selection, bulk actions, column visibility, pagination, CSV export
- **Forms** – React Hook Form + Zod validation, combobox, multi-select, date & range pickers, currency, phone, tags,
  rich-text editor, drag & drop file upload with progress
- **Charts** – line, area, bar, stacked bar, donut, pie, funnel, radial, progress ring, comparison (Recharts, theme aware)
- **Light / dark / system** themes, 5 accent presets and a compact density mode – all driven by CSS variables
- **Responsive** – collapsible desktop sidebar, mobile drawer navigation, adaptive grids, scrollable tables
- **Global search** (⌘K / Ctrl+K) across pages and records, notifications, organization switcher, profile menu
- Route-level **code splitting** and vendor chunking for fast loads

## Technology stack

| Area | Library |
| --- | --- |
| Framework | React 19, React Router 7, TypeScript 5.9 |
| Build | Vite 8 |
| Styling | Tailwind CSS 4, CSS variables, `tw-animate-css` |
| UI primitives | shadcn/ui-style components on Radix UI, `cmdk`, `sonner`, `react-day-picker` |
| Icons | Lucide React |
| Tables | TanStack Table 8 |
| Charts | Recharts 3 |
| Forms | React Hook Form 7, Zod 4 |
| State | Zustand 5 (with `persist`) |
| Dates | date-fns 4 |
| Drag & drop | dnd-kit |
| Font | Inter Variable (`@fontsource-variable/inter`, self-hosted) |

## Quick start

Requirements: **Node.js 20.19+ or 22.12+** and npm (or pnpm / yarn).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript compiler only |

See [`docs/INSTALLATION.md`](docs/INSTALLATION.md) for deployment notes (SPA rewrites, sub-folder hosting).

## Folder structure

```
src/
├── app/            # Root <App> with providers (theme, tooltips, toasts, confirm dialog)
├── assets/         # Static assets imported by code
├── components/
│   ├── ui/         # Design-system primitives (button, input, dialog, select, tabs…)
│   ├── layout/     # Sidebar, header, command palette, notifications, org switcher
│   ├── navigation/ # PageHeader, Breadcrumbs, ViewSwitcher
│   ├── forms/      # FormField, date pickers, combobox, currency/phone, rich text, upload
│   ├── tables/     # DataTable + pagination, filters, column helpers
│   ├── charts/     # Chart kit + ChartCard
│   └── crm/        # CRM building blocks (avatars, badges, deal/task cards, timeline, kanban…)
├── constants/      # App config, navigation, status labels & colors
├── hooks/          # Data hooks (useCollection, useRecord…), theme, misc
├── layouts/        # App, auth, blank and settings layouts
├── mocks/          # Seed data – one file per entity + dashboard series
├── pages/          # One folder per module; each route is its own component
├── routes/         # Router definition (lazy-loaded pages)
├── services/       # Mock services → replace with real API calls
├── stores/         # Zustand stores (data, theme, layout)
├── styles/         # globals.css, theme.css (tokens), typography.css
├── types/          # Domain TypeScript interfaces
└── utils/          # cn(), formatters, CSV helpers
docs/               # Installation, customization, components, routes, screenshots
```

## Theme customization

All colors live in **`src/styles/theme.css`** as CSS variables for `:root` (light) and `.dark`:

```css
:root {
  --primary: oklch(0.52 0.2 275);     /* brand color */
  --primary-soft: oklch(0.95 0.03 278);
  --radius: 0.625rem;
}
```

Change the values and every button, badge, chart and focus ring updates. Typography scale classes
(`text-page-title`, `text-section-title`, `text-caption`…) are in `src/styles/typography.css`; swap the font family in
`--font-family-sans`. Full guide: [`docs/CUSTOMIZATION.md`](docs/CUSTOMIZATION.md).

### Light / dark configuration

- The theme mode (`light` | `dark` | `system`), accent and density are stored by `useThemeStore` (`src/stores/ui-store.ts`).
- `useApplyTheme()` toggles the `.dark` class on `<html>` and listens to `prefers-color-scheme` in system mode.
- A tiny inline script in `index.html` applies the saved theme before first paint (no flash).
- Set the default by changing `mode: "system"` in `ui-store.ts`.

## Adding a new page

1. Create a component in `src/pages/<module>/my-page.tsx` and export it:
   ```tsx
   import { PageHeader } from "@/components/navigation/page-header";
   export function MyPage() {
     return <PageHeader title="My page" breadcrumbs={[{ label: "My page" }]} />;
   }
   ```
2. Register it in `src/routes/index.tsx`:
   ```tsx
   const MyPage = page(() => import("@/pages/module/my-page"), "MyPage");
   // …inside the AppLayout children:
   { path: "my-page", element: <MyPage /> },
   ```
3. Add a sidebar link in `src/constants/navigation.ts` – it also appears in global search automatically.

## Mock data customization

- Seed data lives in `src/mocks/*.ts` (leads, contacts, companies, customers, deals, tasks, activities, meetings,
  products, users, roles, notifications) and `src/mocks/dashboard.ts` for chart series.
- Data is generated with a **seeded random generator** so it is identical on every load, while dates are relative to
  today so the demo always looks current.
- Changes made in the UI are persisted to `localStorage` (`salesflow-data`). Reset them from
  **Settings → Account → Reset demo data**, or bump `version` in `src/stores/data-store.ts`.

## API integration guide

Pages never import mock data directly. They read through hooks and write through services:

```
Page ──read──▶ hooks/use-data.ts (useCollection, useRecord) ──▶ stores/data-store.ts
     ──write─▶ services/index.ts (leadService.create/update/remove) ──▶ stores/data-store.ts
```

To connect a real backend:

1. **Replace service bodies** in `src/services/crud.ts` (or per entity in `src/services/index.ts`) with HTTP calls:
   ```ts
   export const leadService = {
     list: () => http.get<Lead[]>("/api/leads"),
     create: (data: CreateInput<Lead>) => http.post<Lead>("/api/leads", data),
     update: (id: string, patch: Partial<Lead>) => http.patch(`/api/leads/${id}`, patch),
     remove: (ids: string | string[]) => http.delete("/api/leads", { ids }),
   };
   ```
2. **Swap the read hooks** in `src/hooks/use-data.ts` for your data-fetching library (e.g. TanStack Query
   `useQuery({ queryKey: ["leads"], queryFn: leadService.list })`). Signatures stay the same, so pages don't change.
3. **Analytics**: replace the functions in `src/services/analytics.ts` with calls to your reporting endpoints.
4. **Auth**: `src/services/auth.ts` is a mock – wire it to your provider and add a route guard around `AppLayout`.
5. The TypeScript interfaces in `src/types/index.ts` describe the expected API payloads.

## Browser support

Latest Chrome, Edge, Firefox and Safari (the theme uses `oklch()` colors and CSS container queries).

## Documentation

- [Installation](docs/INSTALLATION.md)
- [Customization](docs/CUSTOMIZATION.md)
- [Components](docs/COMPONENTS.md)
- [Routes](docs/ROUTES.md)
- [Screenshots](docs/SCREENSHOTS.md)
- [Changelog](CHANGELOG.md)
- [License](LICENSE.md)

## Credits

Open-source libraries listed above are used under their own licenses (MIT / ISC / OFL for the Inter font).
Names, companies and figures in the demo data are fictional.
