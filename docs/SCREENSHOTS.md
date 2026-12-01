# Screenshots

Preview images of SalesFlow CRM in light and dark themes and on different devices.
Regenerate them after customizing: run `npm run build && npm run preview`, then capture the routes below
(e.g. with Playwright) into `docs/screenshots/`.

| Screen | Theme | Viewport | File |
| --- | --- | --- | --- |
| Sales Overview dashboard | Light | 1440×900 | ![](screenshots/dashboard-light.png) |
| Sales Overview dashboard | Dark | 1440×900 | ![](screenshots/dashboard-dark.png) |
| Sales Analytics | Light | 1440×900 | ![](screenshots/analytics-light.png) |
| Pipeline (Kanban) | Light | 1440×900 | ![](screenshots/pipeline-kanban.png) |
| Lead list (data table) | Dark | 1440×900 | ![](screenshots/leads-table-dark.png) |
| Lead details | Light | 1440×900 | ![](screenshots/lead-details.png) |
| Calendar – week | Light | 1440×900 | ![](screenshots/calendar-week.png) |
| Performance report | Dark | 1440×900 | ![](screenshots/report-performance-dark.png) |
| Roles & permissions | Light | 1440×900 | ![](screenshots/roles-permissions.png) |
| Login | Light | 1440×900 | ![](screenshots/auth-login.png) |
| Dashboard on mobile | Light | 390×844 | ![](screenshots/mobile-dashboard.png) |
| Pipeline on tablet | Dark | 820×1180 | ![](screenshots/tablet-pipeline-dark.png) |

## Theme modes

- **Light** – default surfaces, slate backgrounds, indigo primary.
- **Dark** – deep navy surfaces with adjusted contrast for every token in `src/styles/theme.css`.
- **System** – follows the operating system's `prefers-color-scheme` and updates live.

Switch themes from the header (sun / moon icon), the profile menu, the command palette (⌘K) or **Settings → Appearance**.
