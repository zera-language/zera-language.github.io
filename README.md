# Zera Programming Language — Official Website (`zera-website`)

Official developer portal, documentation manual, Standard Library explorer, WebAssembly playground, and future Zera Package Manager UI for the **Zera Programming Language**.

## Architecture Overview

- **Frontend Stack:** React 18, TypeScript (strict), Vite 6, modular CSS custom properties, React Router v6, and CodeMirror 6.
- **Design System:** Charcoal dark default (`#0b0d10`) with optional light mode (`data-theme="light"`), C3-inspired technical hierarchy, and English (LTR) + Arabic (RTL) internationalization.
- **Source-Driven Docs Pipeline (`scripts/`):**
  - `scripts/source-extractor.mjs` locates the Zera core repository (`$ZERA_REPO_DIR`, sibling `../zera`, sibling `../zera-lang`, or `./zera-core`) and extracts keywords, tokens, precedence, C API functions, builtins, exceptions, native methods, and all 11 stdlib modules.
  - `scripts/generate-docs.mjs` emits `src/generated/zera-api.generated.json`, `public/sitemap.xml`, and `public/robots.txt` (respecting `$SITE_URL` and `$ZERA_REPO_URL`).
  - `scripts/docs-check.mjs` verifies 100% parity between Zera C/Zera sources and `src/data/api/*.json`.
  - `scripts/verify-examples.mjs` compiles and runs API examples, showcase snippets, and runnable documentation blocks against the real Zera WebAssembly (`zera_web.js`) and native runtime.
  - Pre-synced snapshots (`src/generated/zera-api.generated.json` and `public/wasm/`) allow standalone frontend builds even when the core `zera` repository is not present locally.
- **WebAssembly Worker (`public/wasm/zera-worker.js`):** Runs `zera_web.js` + `zera_web.wasm` off the main UI thread in a dedicated ES module Web Worker with timeout cancellation support.
- **Package Manager UI (`/packages`):** Structural preview marked `Coming Soon — Zera Package Manager is under development.` with typed registry schemas ready for future API integration.

## Development Commands

```bash
npm install                   # Install dependencies
npm run sync:wasm             # Sync zera_web.{js,wasm} from ../zera/wasm/build/ if present
npm run docs:generate         # Extract API metadata from Zera sources & build sitemap/robots
npm run docs:check            # Fail if source APIs diverge from documented JSON specs
npm run docs:verify-examples  # Compile & execute all runnable docs/API examples
npm run typecheck             # Run strict TypeScript check (tsc -b --noEmit)
npm run dev                   # Start Vite dev server
npm run build                 # Build production static bundle into dist/ (with 404.html SPA fallback)
npm run preview               # Preview built dist/ locally
```

## GitHub Organization & GitHub Pages Deployment

This standalone repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) for the official `zera-language` GitHub organization:

- **Language source:** a local checkout supplied to the documentation generator (not published by this website)
- **Website Repo (`github.io`):** `https://github.com/zera-language/zera-language.github.io` (`https://zera-language.github.io`)
- **Packages:** `https://github.com/zera-language/packages`
- **Editors:** `https://github.com/zera-language/editors`

1. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
2. Optionally configure the CI source checkout variable used by your private documentation pipeline. The public website does not expose the implementation repository or source paths.
3. Push to `main` — GitHub Actions builds WebAssembly, verifies docs and examples, detects the exact GitHub Pages base path automatically via `actions/configure-pages`, and deploys `dist/`.
