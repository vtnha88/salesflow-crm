# Installation

## Requirements

- Node.js **20.19+** or **22.12+** (required by Vite 8)
- npm 10+, pnpm 9+ or Yarn 4

## Install & run

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
# → http://localhost:5173

# 3. Production build (type-check + bundle)
npm run build

# 4. Preview the production build
npm run preview
# → http://localhost:4173
```

The build output in `dist/` is a static single-page application.

## Deployment

Because the app uses client-side routing (`createBrowserRouter`), configure your host to serve `index.html`
for unknown paths:

| Host | Configuration |
| --- | --- |
| Netlify | `public/_redirects` containing `/*  /index.html  200` |
| Vercel | `vercel.json`: `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }` |
| Nginx | `try_files $uri /index.html;` |
| Apache | `FallbackResource /index.html` in `.htaccess` |

### Hosting in a sub-folder

1. Set `base: "/my-folder/"` in `vite.config.ts`.
2. Pass `basename: "/my-folder"` as the second argument of `createBrowserRouter` in `src/routes/index.tsx`.

### Static hosting without rewrites

Switch `createBrowserRouter` to `createHashRouter` in `src/routes/index.tsx`. URLs become `/#/leads`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Unsupported engine` / Vite fails to start | Upgrade Node.js to a supported version. |
| Blank page after deploying | Add the SPA rewrite rule above, or check the `base` path. |
| Demo data looks stale or broken after edits | Settings → Account → **Reset demo data**, or clear `localStorage`. |
