# SalesFlow CRM – Project Progress

Tracking file for the build of the SalesFlow CRM React admin template.

## Phase 1 – Foundation
- [x] Project initialization (Vite, React 19, TypeScript, Tailwind CSS v4)
- [x] Design system tokens (colors, typography, radius, shadows) + light/dark/system theme
- [x] Main layout: collapsible sidebar, top bar, search, org switcher, notifications, profile menu, breadcrumbs
- [x] Reusable UI components (shadcn/ui style on Radix)

## Phase 2 – Dashboards & core records
- [x] 4 dashboards
- [x] Leads (list, grid, details, create, edit, import)
- [x] Contacts, Companies, Customers

## Phase 3 – Sales workflow
- [x] Deals, Pipeline (kanban, analytics, settings), Tasks, Activities, Calendar

## Phase 4 – Catalog, reporting & admin
- [x] Products, Reports, Team, Users, Roles, Settings

## Phase 5 – Auth, utility, theming, responsive
- [x] Auth pages, utility pages, dark mode audit, responsive pass

## Phase 6 – QA & delivery
- [x] Interaction testing, consistency review, performance, docs, production build

## QA log
- `tsc --noEmit`: 0 errors. `vite build`: success, no chunk-size warnings (vendor chunks split).
- Route crawl (Playwright, 1440×900): every route renders with no console errors or warnings.
- Mobile crawl (390×844): no horizontal page overflow on any route; tables scroll inside their card.
- Interaction tests: form validation, create lead → details, search, CSV export, bulk delete with confirm,
  pagination, column visibility, Kanban drag & drop, theme switch + persistence, accent color, sidebar collapse,
  ⌘K search navigation, calendar navigation + event creation, CSV import preview + import, login flow.

## Known limitations (by design – UI template)
- No backend, real auth, RBAC enforcement or e-mail delivery; services are mocks persisted in localStorage.
- Rich text editor is a lightweight contentEditable implementation (swap for TipTap/Lexical if needed).
- No automated unit test suite is included.
