# SlipStream-web

Static documentation and download website for **[Slipstream](https://github.com/suryanshp1/SlipStream-app)**, built with **Astro 5** (`output: 'static'`) and deployed directly to Cloudflare Pages (`https://slipstream-web.pages.dev`) via Wrangler.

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

## Deploy to Cloudflare Pages

1. Authenticate Wrangler once:

```bash
npx wrangler login
```

2. Create the Cloudflare Pages project once (if it does not exist yet):

```bash
npx wrangler pages project create slipstream-web --production-branch=main
```

3. Build and deploy directly with npm:

```bash
npm run deploy
```

- `npm run deploy` runs `npm run build && npx wrangler pages deploy dist --project-name slipstream-web` (update `slipstream-web` in `package.json` and `wrangler.toml` if you use a different default project name).
- To deploy to another Cloudflare Pages project name without editing files:

```bash
npm run deploy:project -- <your-project-name>
```

- If using a custom domain instead of `https://slipstream-web.pages.dev`, set `SITE_URL`:

```bash
SITE_URL=https://your-domain.example npm run deploy
```

## Release Integration

- At build time, `src/lib/github.ts` queries `https://api.github.com/repos/suryanshp1/SlipStream-app/releases/latest` to embed the latest version, `.dmg` download URL, file size, SHA-256 checksum, and release notes into static HTML.
- After publishing a new `SlipStream-app` release, run `npm run deploy` in this repo so the newly built static HTML embeds the latest version, `.dmg` URL, and SHA-256 checksum.
