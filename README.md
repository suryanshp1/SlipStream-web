# SlipStream-web

Static documentation and download website for **[Slipstream](https://github.com/suryanshp1/SlipStream-app)**, built with **Astro 5** (`output: 'static'`) and deployed to Cloudflare Pages (`https://slipstream-web.pages.dev`).

## Local Development

```bash
npm ci
npm run dev
```

Build the static site into `dist/`:

```bash
npm run build
npm run preview
```

## Cloudflare Pages Deployment

`.github/workflows/deploy.yml` builds `dist/` and deploys it to Cloudflare Pages via `cloudflare/wrangler-action@v3` on `push` to `main`, `repository_dispatch` (`release_published`), and manual `workflow_dispatch`.

### Required GitHub Repository Secrets & Variables

- **Secrets**:
  - `CLOUDFLARE_API_TOKEN` — Cloudflare API token with **Account → Cloudflare Pages → Edit** permission.
  - `CLOUDFLARE_ACCOUNT_ID` — Your Cloudflare Account ID.
  - `APP_RELEASE_TOKEN` *(optional)* — Read-only PAT if `SlipStream-app` is private at build time (otherwise `GITHUB_TOKEN` works automatically for public repos).
- **Variables *(optional)***:
  - `CLOUDFLARE_PROJECT_NAME` — Defaults to `slipstream-web`.
  - `SITE_URL` — Canonical site URL used by Astro (defaults to `https://slipstream-web.pages.dev`; set this if using a custom domain).

### Manual / Direct Wrangler Deploy

```bash
npm run build
npx wrangler pages deploy dist --project-name=slipstream-web
```

If using Cloudflare Pages' native Git integration instead of GitHub Actions, set **Build command** to `npm run build` and **Build output directory** to `dist` (note that native Git integration does not trigger on `repository_dispatch` events from `SlipStream-app`).

## Release Integration

- At build time, `src/lib/github.ts` queries `https://api.github.com/repos/suryanshp1/SlipStream-app/releases/latest` to embed the latest version, `.dmg` download URL, file size, SHA-256 checksum, and release notes into static HTML.
- When `SlipStream-app` publishes a new `v*` tag, `.github/workflows/release-macos.yml` sends a `repository_dispatch` (`event_type: release_published`) via `WEB_DISPATCH_TOKEN` to trigger `.github/workflows/deploy.yml` and redeploy Cloudflare Pages automatically.
