# Components

A live, interactive catalog of everything below is available at **`/components`** in the running app.

## UI primitives – `src/components/ui`

| Component | File | Notes |
| --- | --- | --- |
| `Button` | `button.tsx` | Variants: default, secondary, outline, ghost, soft, destructive, link. Sizes: xs, sm, default, lg, icon, icon-sm, icon-xs. `loading` prop. |
| `Input`, `Textarea` | `input.tsx` | `leftIcon`, `rightSlot`, `aria-invalid` styling |
| `Badge` | `badge.tsx` | Variants: default, neutral, outline, success, warning, danger, info, solid. `dot` prop |
| `Card`, `CardHeader`, `CardContent`, `CardFooter` | `card.tsx` | `CardHeader` takes `title`, `description`, `action` |
| `Dialog` | `dialog.tsx` | Radix dialog with overlay and close button |
| `Sheet` (drawer) | `sheet.tsx` | `side="right" | "left" | "bottom"` |
| `AlertDialog` | `alert-dialog.tsx` | Low-level confirm primitive |
| `confirm()` + `ConfirmDialogHost` | `confirm-dialog.tsx` | `if (await confirm({ title, destructive: true })) …` |
| `DropdownMenu` (+ items, checkbox, radio, sub-menu) | `dropdown-menu.tsx` | |
| `Select` / `SelectRoot` … | `select.tsx` | `Select` takes an `options` array |
| `Command` | `command.tsx` | cmdk wrappers for search lists |
| `Calendar` | `calendar.tsx` | react-day-picker v9 styling |
| `Alert` | `feedback.tsx` | info, success, warning, danger |
| `EmptyState` | `empty-state.tsx` | Icon, title, description, action |
| `Popover`, `Tooltip`, `Tabs` (pill / line), `Checkbox`, `Switch`, `Avatar`, `Label`, `Separator`, `Progress`, `RadioGroup`, `Skeleton`, `Kbd`, `Collapsible` | `primitives.tsx` | |

Toasts use [`sonner`](https://sonner.emilkowal.ski): `import { toast } from "sonner"; toast.success("Saved")`.

## Navigation & layout

| Component | File |
| --- | --- |
| `Sidebar`, `SidebarNav` (nested groups, collapsible rail) | `components/layout/sidebar.tsx` |
| `Header` (mobile drawer, search, create menu, theme, notifications, user menu) | `components/layout/header.tsx` |
| `CommandPalette` (⌘K global search) | `components/layout/command-palette.tsx` |
| `NotificationsMenu` | `components/layout/notifications-menu.tsx` |
| `OrgSwitcher` | `components/layout/org-switcher.tsx` |
| `UserMenu`, `ThemeMenuItems` | `components/layout/user-menu.tsx` |
| `PageHeader`, `Breadcrumbs`, `DetailCrumbs`, `ViewSwitcher` | `components/navigation/page-header.tsx` |

## Data tables – `src/components/tables`

`DataTable<T>` (TanStack Table) supports:

```tsx
<DataTable
  data={leads}
  columns={columns}
  searchPlaceholder="Search leads…"
  exportFileName="leads"                     // CSV export button
  filters={[{ columnId: "status", title: "Status", options }]}  // faceted filters
  bulkActions={(rows, clear) => <Button …/>} // shown when rows are selected
  onRowClick={(row) => navigate(`/leads/${row.id}`)}
  initialSorting={[{ id: "createdAt", desc: true }]}
  initialVisibility={{ country: false }}
  hideToolbar   // basic table
  hidePagination
/>
```

Column helpers in `columns.tsx`: `selectColumn()`, `actionsColumn([...])`, `SortableHeader`, `facetFilter`.
Set `meta: { label, exportValue }` on columns to control the visibility menu and CSV output.

## Forms – `src/components/forms`

| Component | Purpose |
| --- | --- |
| `FormField` | Connects any control to React Hook Form, renders label / hint / error |
| `Field` | Presentational label + error wrapper (no RHF) |
| `FormSection` | Two-column titled section for long forms |
| `Combobox` | Searchable single select |
| `MultiSelect` | Searchable multi select with chips |
| `CurrencyInput` | Formatted numeric money input |
| `PhoneInput` | Country code picker + number |
| `TagInput` | Free-form tags |
| `DatePicker`, `DateRangePicker` (with presets) | Dates (ISO strings) |
| `RichTextEditor` | Lightweight contentEditable editor (HTML) |
| `FileUpload` | Drag & drop with progress |
| `Slider` | Range input |

Validation uses Zod schemas next to each form (e.g. `src/pages/leads/lead-form.tsx`).

## Charts – `src/components/charts`

`LineChart`, `AreaChart`, `BarChart` (vertical / horizontal), `StackedBarChart`, `DonutChart`, `PieChart`,
`FunnelChart`, `RadialChart`, `ProgressRing`, `ComparisonChart`, `BarList`, and the `ChartCard` wrapper (with CSV download).
All read colors from `--chart-*` variables so they adapt to light/dark mode.

```tsx
<AreaChart data={rows} xKey="month" series={[{ key: "revenue", label: "Revenue" }]} valueFormatter={(v) => `$${v}`} />
```

## CRM components – `src/components/crm`

| Component | Description |
| --- | --- |
| `EntityAvatar`, `CompanyLogo`, `AvatarGroup` | Initial-based avatars with stable colors |
| `StatusBadge`, `LeadStatusBadge`, `PriorityBadge`, `ScoreBar` | Status & scoring indicators |
| `PersonCell`, `CompanyCell`, `OwnerCell`, `TagList` | Table cells |
| `StatCard`, `TrendBadge` | KPI cards with sparkline |
| `ProfileHeader` | Customer / record profile header |
| `ContactInfoCard`, `DetailList` | Contact information & key-value lists |
| `ActivityTimeline` | Vertical activity feed |
| `NotesPanel` | Notes with pin & delete |
| `TaskCard`, `DealCard`, `SalesRepCard` | Cards used in boards and dashboards |
| `KanbanBoard` | Generic drag & drop board (pipeline, task board) |
| `LogActivityDialog`, `InviteMemberDialog` | Reusable dialogs |
| `RecordNotFound`, `useDeleteRecords`, `FormActions`, `GridPager` | CRUD helpers |
