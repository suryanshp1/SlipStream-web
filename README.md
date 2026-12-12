# SlipStream-web

Static documentation and download website for **[Slipstream](https://github.com/suryanshp1/SlipStream-app)**, built with **Astro 5** (`output: 'static'`) and deployed directly to Cloudflare Pages (`https://slipstream-web.pages.dev`) via Wrangler.

## Local Development

```bash
npm ci
npm run dev
```

Build and preview the static site in `dist/`:

```bash
npm run build
npm run preview
```

## Deploy to Cloudflare Pages

Deployment is run directly from the CLI using the project-local `wrangler` dependency (no GitHub Actions workflow).

1. **Authenticate Wrangler** *(one-time)*:

```bash
npx wrangler login
```

2. **Create the Cloudflare Pages project** *(one-time, if it does not exist yet)*:

```bash
npx wrangler pages project create slipstream-web --production-branch=main
```

3. **Build and deploy**:

```bash
# Deploy to the default project (slipstream-web)
npm run deploy

# Deploy to a specific Cloudflare Pages project name
npm run deploy:project -- <your-project-name>
```

### Configuration & Overrides

| Item | Purpose | Default |
| :--- | :--- | :--- |
| `package.json` (`deploy`) | Runs `npm run build && npx wrangler pages deploy dist --project-name slipstream-web` | `slipstream-web` |
| `package.json` (`deploy:project`) | Runs `npm run build && npx wrangler pages deploy dist --project-name` | Passed after `--` |
| `wrangler.toml` | Cloudflare Pages config (`name`, `compatibility_date`, `pages_build_output_dir`) | `./dist` |
| `public/_headers` | Security headers on `/*` and immutable caching on `/_astro/*` | Copied to `dist/_headers` |
| `src/pages/404.astro` | Emits `dist/404.html` so unknown routes return HTTP `404` instead of SPA fallback | `/404.html` |
| `SITE_URL` *(env)* | Canonical/OG base URL used in `astro.config.mjs` | `https://slipstream-web.pages.dev` |
| `GITHUB_TOKEN` *(env)* | Optional PAT for `src/lib/github.ts` if `SlipStream-app` is private or rate-limited | Unauthenticated (public repo) |

Examples:

```bash
# Deploy with a custom domain canonical URL
SITE_URL=https://slipstream.example.com npm run deploy

# Deploy to a custom project name and force production branch
SITE_URL=https://my-project.pages.dev npm run deploy:project -- my-project --branch=main
```

## Release Integration

- At build time, `src/lib/github.ts` queries `https://api.github.com/repos/suryanshp1/SlipStream-app/releases/latest` to embed the latest version, `.dmg` download URL, file size, SHA-256 checksum, and release notes into static HTML.
- After publishing a new `SlipStream-app` release, run `npm run deploy` in this repo so the newly built static HTML embeds the latest release metadata.
