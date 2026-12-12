# SlipStream-web

Static documentation and download website for **[Slipstream](https://github.com/suryanshp1/SlipStream-app)**, built with **Astro 5** (`output: 'static'`) and deployed to GitHub Pages (`https://suryanshp1.github.io/SlipStream-web`).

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

## Release Integration

- At build time, `src/lib/github.ts` queries `https://api.github.com/repos/suryanshp1/SlipStream-app/releases/latest` to embed the latest version, `.dmg` download URL, file size, SHA-256 checksum, and release notes into static HTML.
- When `SlipStream-app` publishes a new `v*` tag, `.github/workflows/release-macos.yml` sends a `repository_dispatch` (`event_type: release_published`) via `WEB_DISPATCH_TOKEN` to trigger `.github/workflows/deploy.yml` and redeploy GitHub Pages automatically.
- If `SlipStream-app` is private at build time, add a read-only PAT secret named `APP_RELEASE_TOKEN` to `SlipStream-web` (otherwise `GITHUB_TOKEN` works automatically for public repos).
