# Routes

All routes are defined in `src/routes/index.tsx` and lazy-loaded. IDs below refer to demo records (e.g. `ld-1`).

## Dashboards
| Path | Page |
| --- | --- |
| `/dashboards/sales` | Sales Overview (default `/`) |
| `/dashboards/analytics` | Sales Analytics |
| `/dashboards/revenue` | Revenue Dashboard |
| `/dashboards/activity` | CRM Activity Dashboard |

## Leads
| Path | Page |
| --- | --- |
| `/leads` | Lead List |
| `/leads/grid` | Lead Grid |
| `/leads/new` | Create Lead |
| `/leads/import` | Import Leads (CSV, column mapping, preview) |
| `/leads/:id` | Lead Details |
| `/leads/:id/edit` | Edit Lead |

## Contacts
`/contacts` · `/contacts/grid` · `/contacts/new` · `/contacts/:id` · `/contacts/:id/edit`

## Companies
`/companies` · `/companies/grid` · `/companies/new` · `/companies/:id` · `/companies/:id/edit`

## Customers
`/customers` · `/customers/new` · `/customers/:id` · `/customers/:id/edit`

## Deals & Pipeline
| Path | Page |
| --- | --- |
| `/deals` | Deal List |
| `/deals/new` | Create Deal |
| `/deals/:id` | Deal Details |
| `/deals/:id/edit` | Edit Deal |
| `/pipeline` | Kanban Pipeline (drag & drop) |
| `/pipeline/analytics` | Pipeline Analytics |
| `/pipeline/settings` | Pipeline Settings (reorder / edit stages) |

## Tasks & Activities
| Path | Page |
| --- | --- |
| `/tasks` | Task List (grouped by due date) |
| `/tasks/board` | Task Board (drag & drop) |
| `/tasks/new` | Create Task (`?status=in_progress` pre-selects a column) |
| `/tasks/:id` | Task Details |
| `/activities` | Activity Timeline |
| `/activities/list` | Activity List |
| `/activities/:id` | Activity Details |

## Calendar
| Path | Page |
| --- | --- |
| `/calendar` | Monthly Calendar |
| `/calendar/week` | Weekly Calendar |
| `/calendar/day` | Daily Calendar |
| `/calendar/meetings/:id` | Meeting Details |

All calendar views accept `?date=yyyy-MM-dd`.

## Products
`/products` · `/products/new` · `/products/:id` · `/products/:id/edit`

## Reports
`/reports/sales` · `/reports/revenue` · `/reports/leads` · `/reports/conversion` · `/reports/performance`

## Team & Administration
| Path | Page |
| --- | --- |
| `/team` | Team Members |
| `/team/:id` | Member Details |
| `/users` | User List |
| `/users/:id` | User Details |
| `/roles` | Roles & Permissions |

## Settings
`/settings/profile` · `/settings/account` · `/settings/general` · `/settings/notifications` · `/settings/security` · `/settings/appearance`

## Authentication (auth layout)
`/auth/login` · `/auth/register` · `/auth/forgot-password` · `/auth/reset-password` · `/auth/verify-email` · `/auth/lock`

## Utility
| Path | Page |
| --- | --- |
| `/utility/404` | Not Found |
| `/utility/500` | Server Error |
| `/utility/maintenance` | Maintenance |
| `/utility/coming-soon` | Coming Soon |
| `/utility/empty-states` | Empty States gallery |
| `/components` | UI Components showcase |
| `*` | Any unknown path renders the 404 page |
