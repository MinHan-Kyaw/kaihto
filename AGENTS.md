# AGENTS.md

Project instructions for developers and AI coding agents. Read this first; the linked docs have the detail.

## Overview

A client-side React application for learning Thai consonants and vocabulary, aimed at Burmese-speaking learners.
There is **no backend, no database, no authentication and no persistence**. The build is a static site.

- [docs/architecture.md](docs/architecture.md) — structure, data flow, practice engine
- [docs/development.md](docs/development.md) — conventions, testing, CI/CD, deployment
- [docs/content-management.md](docs/content-management.md) — how learning content is added and reviewed

## Tech stack

React 19, TypeScript (strict), Vite, Tailwind CSS 4, React Router (declarative mode), Vitest, React Testing Library,
ESLint 9 flat config, Prettier, Stylelint. Node.js 24 (`.nvmrc`).

## Commands

```bash
npm ci                 # install (never plain `npm install` in CI)
npm run dev            # dev server on http://localhost:5173
npm run lint           # ESLint + Stylelint
npm run lint:fix       # auto-fix
npm run typecheck      # tsc -b
npm test               # vitest run
npm run build          # production build into dist/
```

Run a single test file: `npx vitest run src/helpers/practice.test.ts`

## Project structure

```text
src/
├── components/   Reusable, presentational UI. One folder per component: index.tsx, index.test.tsx
├── screens/      Page-level composition (Home, Consonants, Vowels, Tones, Meanings, PracticeCategories, Practice, VowelPractice). Screens own state and wire services.
├── data/         Learning content JSON + typed loader (index.ts) + data validation test
├── helpers/      Pure functions (randomizeArray, practice engine, vocabulary, tones, vowels, syllables, language, thaiInk, assetUrl)
├── i18n/         UI text: en.yml, mm.yml (Burmese), t() and the language context
├── constants/    Shared constants (practice question/option counts)
├── services/     Side-effect wrappers (audio playback, feedback sounds, speech recognition, Thai speech synthesis, picture preloading, light/dark theme)
├── types/        Shared TypeScript types for learning data
└── tests/        Test setup, shared fixtures and the test for the project lint rules
public/
├── images/words/ Vocabulary pictures (.svg, Fluent Emoji flat style); images/meanings/ for the Meanings page
└── audio/words/  Thai audio (.m4a); audio/meanings/ for the Meanings page
```

## Coding conventions

- Two-space indentation, max line length 130, single quotes, semicolons, trailing commas (es5). Prettier enforces this.
- Function components only. `PascalCase` component folders with `index.tsx`; `camelCase` for non-component files.
- Components default-export; `SCREAMING_SNAKE_CASE` for constants.
- Import order is enforced (`react*` first, then external, internal, relative; alphabetised; blank line between groups).
- Omit `={true}` on boolean props; self-close empty elements; never use array indexes as React keys — use data IDs.
- Prefer an existing component before adding a new one. Don't add abstractions (context, state libraries, reducers
  folders) until a real requirement exists.
- Style with Tailwind utility classes in the markup; there are no per-component CSS files. Design tokens live in the
  `@theme` block of `src/index.css` and become utilities: colours `bg-brand`, `text-ink-muted`, `border-line`…,
  fonts `font-thai`/`font-burmese`, shadows `shadow-edge*`, breakpoint `xs` (30rem), width `max-w-content`, header height `h-header`/`top-header` (for bars that stick below it).
- Dark mode redefines the same colour tokens under `:root[data-theme='dark']` in `src/index.css`, so components need no
  `dark:` classes; give any new colour token a dark value there too. Text on brand, selected and error fills uses
  `text-on-fill` (white in light mode, near-black in dark), never `text-white`.
- Use only those semantic tokens. Tailwind's default palette is switched off (`--color-*: initial`), so raw classes like
  `bg-green-600` generate nothing. Add a token to `@theme` instead of hardcoding a colour.
- Keep class lists readable: Prettier sorts them (`prettier-plugin-tailwindcss`). For conditional classes use the
  `classNames` helper and map states to class strings (see `AnswerOption`), and expose state for tests with `data-*`
  attributes rather than asserting on utility classes. Only `sr-only` and `font-burmese` may be asserted with
  `toHaveClass`: they say who gets the text and in which script.
- Use `sr-only` for screen-reader-only text.
- **Never hard-code UI text.** Every label, prompt, heading and `aria-label` comes from `t('key')`
  (`const { lang, t } = useTranslation()` from `src/i18n`). Add the key to **both** `src/i18n/en.yml` and
  `src/i18n/mm.yml`; a test fails if they differ. Names of classes, tones, vowel groups and syllables are keyed by data
  id (`classes.middle.name`). Do not put learning content (meanings, pronunciations) in the yml files.

## Component conventions

- Components are presentational: they receive data and callbacks via props and never import `src/data` or services.
  They may read the language with `useTranslation()`.
- A component used in more than one place, or with logic of its own, gets its own folder and test. A small part used once
  may stay in the file of the component or screen that uses it.
- Screens compose components, read data from `src/data`, hold state, and call services.
- Every text node in Thai gets `lang="th"`. `<html lang>` is set to the page language (`my` or `en`), so UI text needs no
  `lang`. Learning content that switches language takes `lang` and the Myanmar font from `getContentText(lang)`
  (`src/helpers/language.ts`), and a pronunciation takes its `pronunciationLang`: romanized Thai is `th-Latn`, not `en`.
  Burmese content that is always Burmese gets `lang="my"` and `font-burmese`.
- Thai text uses `font-thai` (Sarabun, a looped font chosen because its letters, including ฃ and ฅ, match the macOS
  Thonburi style) at `font-normal`/`font-medium`. Heavier weights fill in the loops that learners rely on to tell letters
  apart (e.g. ด/ค). Its Latin subset is loaded too, so dashes and brackets inside Thai text match. Sarabun has no dotted
  circle (◌), so vowel labels like `◌ิ` fall back to IBM Plex Sans Thai Looped, the next font in `--font-thai`. Burmese
  uses `font-burmese`.

## Learning content rules

- Learning content lives in `src/data/*.json`. **Never hardcode learning content in components.**
- Languages: English is the default; Burmese pages live under `/my`. In English, words show `meaningEn` and
  `pronunciationEn` (a romanized letter name, `gor gai`) instead of the Burmese `meaning` and `pronunciation`, and vowels
  show only their English `sound`, marked `lang="th-Latn"` like every romanized Thai text. Every word needs
  both English fields (`src/data/consonants.test.ts` checks).
- Consonant IDs are the character (`"ก"`); word IDs are `"<consonant>-<word>"` (`"ก-ไก่"`). IDs are stable: they are
  React keys and practice-engine references. Don't rename them.
- Consonant cards show the letter (`ก`) and the word (`ไก่`) on separate rows; practice answers and feedback show the letter
  followed by its word in brackets (`ก (ไก่)`, `ญ (หญิง)`, via `getLetterWithWord`), matching the recited letter name. The Burmese pronunciation is stored exactly as the source gives it
  (`ကောကိုင်`); never edit it to match the Thai display.
- Images: `public/images/words/<romanized-slug>.svg`, vector, `viewBox="0 0 32 32"`, Microsoft Fluent Emoji _flat_ style
  (MIT). Custom drawings for Thai-specific words must match that style. No text in the picture (it would give away
  practice answers), no scripts or external references. Words without an image show a placeholder and are excluded
  from practice.
- Audio: `public/audio/words/<romanized-slug>.m4a` (AAC). Audio is the **Thai** recitation of the full letter name,
  `<consonant>อ <word>` ("กอ ไก่"), matching the Burmese pronunciation — even though the screen shows only `ไก่`.
- Meanings words (`src/data/meanings.json`) are grouped by source chapter, then by the source's pages
  (`{ "chapter": 5, "sections": [{ "title": "Gp 2 + Vowels + Tone Mark", "words": [...] }] }`); each chapter shows under its
  own heading and a titled section (chapter 7: `Verbs`) in a dropdown under its title. Keep each chapter's words in its own entry. They have the Thai word as id; words spelt alike add the
  English meaning (`กา-kettle`, `กา-crow`). Their audio says just the word, `public/audio/meanings/<slug>.m4a`. The Text
  tab shows the meaning with its pronunciation in brackets, `mountain (phuu-khao)` in English and `တောင်တန်း (ဖူးခေါင်)`
  in Burmese.
- Vowel ids are the written form with `-` for the consonant (`-ะ`, `เ-ือ`); tone rules live in `src/helpers/tones.ts`.
  Vowel audio, `public/audio/vowels/<sound>.m4a`, says the vowel on `อ` (`-ะ` → "อะ"). Tone marks (`toneMarks.json`, the
  source's chapter 4) are shown on กา; their audio, `public/audio/tone-marks/gaa-<tone id>.m4a`, says that syllable.
  Final sounds (`finalSounds.json`, the source's chapter 6) list the eight finals, the letters that sound like them and
  the tone rules (no example words, as the owner asked). Final examples (`finalExamples.json`, the owner's own table)
  show each vowel on ก with the live finals (`กะ + น = กัน kan`), keyed by vowel id.
- Full procedure: [docs/content-management.md](docs/content-management.md).

## Burmese pronunciation

Burmese pronunciation is learning content, so it is consistent and reviewed.

- **The book's pronunciations are kept exactly as given** (`ကောကိုင်`). Only mechanical Unicode fixes are allowed
  (logical character order, removing invisible characters, letter ဝ vs digit ၀); record them in the content review log.
- **Where the book has none, write it** in the book's own style, as described in
  [docs/content-management.md](docs/content-management.md#burmese-pronunciation): each syllable's initial consonant as
  the book's letter names spell it and its vowel as the book's vowel chart spells it. List what you wrote in the content
  review log for the owner to check.
- Romanized pronunciations (`pronunciationEn`) follow the scheme in
  [docs/content-management.md](docs/content-management.md#romanization) and are shown only in English.
- Thai audio is separate from Burmese pronunciation. Never derive one from the other.

## Testing conventions

- Tests are colocated: `Component/index.test.tsx`, `helpers/foo.test.ts`.
- Put conditions in a `describe('given …')` block, not in the `it` text.
- Query by role and accessible name (Testing Library) rather than test IDs or class names.
- Mock `src/services/audio`, `src/services/sound`, `src/services/speech` and `src/services/voice` in component/screen tests; each service has its own unit test.
- Tests render in English unless wrapped in `inBurmese()` (`src/tests/fixtures.tsx`). Give each component that shows
  learning content a Burmese test too.
- New reusable components need tests. Practice logic must stay covered for: correct and incorrect answers, question and
  answer randomization, option uniqueness, progression, completion and score, and for each answer mode (select, class, type,
  speak) including the Advanced toggle and the "Can't speak now" fallback.
- `src/data/consonants.test.ts` validates the content (IDs, required fields, Burmese script, Unicode order, files exist).
  Keep it passing; update its known-gap lists only when the owner confirms the gap.

## Accessibility

Semantic HTML, visible focus (global `:focus-visible` outline in `src/index.css`), keyboard-operable controls, `alt` text on every image (the Burmese
meaning — it must not reveal the Thai answer), never colour alone for correct/incorrect, labelled audio buttons,
touch targets ≥ 44px, focus moved to the new prompt on question change.

## CI/CD

- `ci.yml`: install (`npm ci --ignore-scripts`) → lint → type check → tests → build, on PRs and pushes to `develop`/`main`.
- Branches: work lands on `develop` via PR; releases go `develop` → `main` via PR. Never push directly to either (a
  GitHub ruleset blocks it; no approval is required).
- Commit messages: a short summary line and a body explaining why. Never add a `Co-Authored-By:` trailer (or any other
  attribution trailer) to a commit.
- Deployment: Cloudflare Pages (Git integration, configured in the Cloudflare dashboard) deploys `main` to production and
  builds previews for other branches and PRs. There is no deploy workflow in this repo.
- Pin every `uses:` to a full commit SHA with a `# vX.Y.Z` comment. Never `@v1`/`@main`, never `secrets: inherit`, never
  interpolate `${{ … }}` directly inside `run:` (pass it through `env:`). Declare `permissions:`.
- Supply chain: commit `package-lock.json`; `.npmrc` sets `save-exact` and a 7-day `min-release-age`; Dependabot entries
  need a `cooldown`.

## Non-goals (do not add without an explicit requirement)

Authentication, backend APIs, databases, user profiles, progress sync, leaderboards, cloud storage, persistent learning
history, and `localStorage` for anything but the light/dark choice (`src/services/theme.ts`). Refreshing the page resets
practice by design.
