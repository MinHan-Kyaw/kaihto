# Development

## Setup

```bash
nvm use            # Node.js 24 from .nvmrc
npm ci
npm run dev
```

`.npmrc` pins exact versions (`save-exact`) and refuses package versions younger than 7 days (`min-release-age=7`).
When adding a dependency, `npm install <pkg>` picks the newest version that satisfies the hold; commit the lockfile.

## Workflow

- `develop` is the default branch where work is integrated; `main` is the released (deployed) branch.
- Nobody pushes directly to `develop` or `main`. Both only change through a pull request (enforced by a GitHub ruleset; no approval required).

1. Branch from `develop` (`feature/…`, `chore/…`, `content/…`).
2. Make the change with tests.
3. Run `npm run lint && npm run typecheck && npm test && npm run build`.
4. Open a pull request into `develop` using the template. Merge once CI is green.
5. To release, open a pull request from `develop` into `main` and merge it with **Create a merge commit**; merging it
   deploys the site through Cloudflare Pages. Squash or rebase merges would give `main` different commits from
   `develop` and cause conflicts in later releases.
6. Don't open a pull request from `main` back into `develop` after a release. Each release adds a merge commit to
   `main` with no file changes, so GitHub shows `develop` as "behind" `main`; that count is cosmetic and the next
   release still merges cleanly. Merge `main` back into `develop` only when a change reached `main` without going
   through `develop` (for example an urgent fix), so `develop` gets it too.

## Conventions

Project conventions, enforced by `eslint.config.js`, `.prettierrc.json` and `.stylelintrc.json`:

- 2-space indentation, 130-character lines, single quotes, semicolons, `es5` trailing commas.
- `PascalCase/index.tsx` for components and screens, `camelCase.ts` for helpers, services and constants.
- Function components; hooks at the top level with complete dependency arrays.
- Styling is Tailwind utility classes; Prettier sorts them via `prettier-plugin-tailwindcss`. Stylelint checks
  `src/index.css` and allows Tailwind's at-rules (`@theme`, `@utility`, …).

## Testing

- Vitest + jsdom + React Testing Library; `@testing-library/jest-dom` matchers are loaded in `src/tests/setup.ts`.
- `clearMocks` and `unstubGlobals` are enabled, so mocks reset between tests.
- Components expose visual state as `data-*` attributes (`data-variant`, `data-status`); assert on those, not on
  utility classes (`sr-only` and `font-burmese` are the only exceptions).
- Shared fixtures live in `src/tests/fixtures.tsx`.
- Coverage: `npm run test:coverage` (V8).

## Type checking

`tsconfig.json` references three projects:

| Project              | Scope                                | Types                                |
| -------------------- | ------------------------------------ | ------------------------------------ |
| `tsconfig.app.json`  | app source (tests excluded)          | `vite/client`                        |
| `tsconfig.test.json` | all of `src`                         | + `node`, `vitest/globals`, jest-dom |
| `tsconfig.node.json` | `vite.config.ts`, `eslint.config.js` | `node`                               |

Keeping Node types out of the app project prevents browser code from using `process`, `fs`, etc.

## CI

`.github/workflows/ci.yml` — on pull requests (skipped for drafts) and pushes to `develop` and `main`:

```text
npm ci --ignore-scripts → lint → type check → unit tests → production build
```

## Deployment

The app is a static bundle (`dist/`). `vite.config.ts` reads `BASE_PATH` (default `/`) for sub-path hosting.

**Cloudflare Pages (configured):** connected to the GitHub repository in the Cloudflare dashboard
(_Workers & Pages → Pages → Connect to Git_). Cloudflare builds on every push; nothing in this repo triggers it.

| Setting                | Value                                                 |
| ---------------------- | ----------------------------------------------------- |
| Project name           | `kaihto` (gives the `kaihto.pages.dev` address)       |
| Production branch      | `main` (the live site)                                |
| Preview deployments    | every other branch and pull request (own preview URL) |
| Framework preset       | Vite / React (Vite)                                   |
| Build command          | `npm run build`                                       |
| Build output directory | `dist`                                                |
| Environment variable   | `NODE_VERSION` = `24`                                 |

Because `dist/` has no `404.html`, Cloudflare Pages serves `index.html` for unknown paths, so deep links such as
`/practice` load the app. The free `*.pages.dev` address works immediately; a custom domain can be added under the
project's _Custom domains_ tab.

**Caching:** `public/_headers` sets Cloudflare's `Cache-Control` headers. Build files in `/assets/` have content hashes
in their names, so browsers keep them for a year. Pictures and audio keep their names when replaced, so browsers keep
them for a week and then refresh them in the background; a replaced file can take up to a week to reach returning
visitors unless it gets a new file name. Without the file, Cloudflare serves everything with `max-age=0`, which makes
browsers re-check every picture on every visit.

**Security headers:** `public/_headers` also sets a content security policy that allows only the site's own files, so inline
`<script>`s and files from other sites are blocked; put scripts in `src/` or `public/` instead.

**Link previews:** `index.html` has Open Graph and Twitter card tags so shared links show a title, description and
`public/og-image.png` (1200×630). Social apps require absolute URLs, so `og:url`, `og:image` and `twitter:image` point
to `https://kaihto.pages.dev`. Update them when a custom domain is added.

**Other providers** — no code changes required:

| Provider        | Build command   | Output | SPA fallback                                                   |
| --------------- | --------------- | ------ | -------------------------------------------------------------- |
| Netlify         | `npm run build` | `dist` | `/* /index.html 200` in `public/_redirects`                    |
| Vercel          | `npm run build` | `dist` | rewrite `/(.*)` → `/index.html` in `vercel.json`               |
| S3 + CloudFront | `npm run build` | `dist` | CloudFront custom error response 403/404 → `/index.html` (200) |

Set `BASE_PATH=/sub/path/` only when the site is not served from the domain root.

## Workflow security rules

- Pin every action to a full commit SHA with a `# vX.Y.Z` comment; Dependabot keeps them updated.
- Declare `permissions:` at workflow level and escalate per job only when a job needs more.
- Never interpolate `${{ … }}` inside a `run:` block; pass values through `env:`.
- Never use `secrets: inherit`.
