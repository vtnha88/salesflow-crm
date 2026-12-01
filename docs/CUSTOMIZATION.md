# Customization

## Branding

| What | Where |
| --- | --- |
| Product name, tagline, locale, currency, support email | `src/constants/app.ts` |
| Logo mark | `src/components/layout/brand.tsx` and `public/favicon.svg` |
| Browser title | `index.html` and `useDocumentTitle()` in `src/hooks/use-misc.ts` |
| Sidebar items | `src/constants/navigation.ts` |
| Organization switcher entries | `src/components/layout/org-switcher.tsx` |

## Colors

Colors are CSS variables defined in `src/styles/theme.css` and mapped to Tailwind utilities in
`src/styles/globals.css` (`@theme inline`). Use them as `bg-primary`, `text-muted-foreground`, `border-border`, etc.

| Token | Purpose |
| --- | --- |
| `--background`, `--surface`, `--card`, `--popover` | Page and surface backgrounds |
| `--foreground`, `--muted-foreground` | Text |
| `--primary`, `--primary-soft`, `--primary-foreground`, `--ring` | Brand color, tinted backgrounds, focus |
| `--success`, `--warning`, `--danger`, `--info` (+ `-soft`) | Semantic states and badges |
| `--border`, `--input` | Borders |
| `--chart-1` … `--chart-6`, `--chart-grid` | Chart palette |
| `--sidebar-*` | Sidebar-specific colors |
| `--shadow-xs`, `--shadow-card`, `--shadow-pop` | Elevation |
| `--radius` | Base corner radius |

Each token has a light value under `:root` and a dark value under `.dark`. Colors use `oklch()` so lightness stays
consistent when you change hue – to rebrand, usually only the hue (third number) of `--primary`, `--primary-soft`,
`--ring` and `--chart-1` needs changing.

### Accent presets

`[data-accent="blue" | "emerald" | "rose" | "amber"]` blocks at the bottom of `theme.css` override the primary color.
Users pick them in **Settings → Appearance**. Add your own preset by adding a block and an entry in
`ACCENTS` (`src/pages/settings/appearance-settings.tsx`) and the `AccentColor` type (`src/stores/ui-store.ts`).

## Typography

- Font: `--font-family-sans` in `theme.css`. Inter Variable is self-hosted via `@fontsource-variable/inter`
  (imported in `src/main.tsx`). To use another font, install its fontsource package, import it in `main.tsx`
  and update the variable.
- Scale: semantic utilities in `src/styles/typography.css`:

| Class | Use |
| --- | --- |
| `text-display` | Hero numbers and marketing headings |
| `text-page-title` | Page `<h1>` |
| `text-section-title` | Card and section headings |
| `text-body` | Body copy |
| `text-label` | Form labels |
| `text-caption` | Secondary / helper text |
| `text-overline` | Small uppercase eyebrow labels |
| `text-metric` | KPI values (tabular numbers) |

## Layout

- Sidebar width: `w-[260px]` / collapsed `w-[68px]` in `src/components/layout/sidebar.tsx`.
- Content max width: `max-w-[1440px]` in `src/layouts/app-layout.tsx`.
- Header height: `h-14` in `src/components/layout/header.tsx`.

## Theme defaults

In `src/stores/ui-store.ts` change the initial `mode` (`"light" | "dark" | "system"`), `accent` and `density`.

## Status labels & badge colors

All enum labels and badge variants (lead status, deal status, priority, task status, meeting type…) are in
`src/constants/status.ts`. Rename a status or recolor its badge there and it updates everywhere.

## Pipeline stages

Default stages are in `src/mocks/deals.ts` (`stagesSeed`). Users can also edit them at **Pipeline → Settings**.

## Removing modules

1. Delete the page folder in `src/pages/<module>`.
2. Remove its routes in `src/routes/index.tsx`.
3. Remove its entry in `src/constants/navigation.ts`.
4. Optionally remove the mock file and service.
