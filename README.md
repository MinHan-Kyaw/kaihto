# Kai Hto

![Kai Hto: a white elephant logo and an elephant picture labelled ช้าง](public/og-image.png)

A responsive, client-side web app for Burmese-speaking learners studying Thai consonants and their vocabulary.

**Live site:** https://kaihto.pages.dev

- **Consonants:** browse the 44 Thai consonants by class (Middle, High, Low); the class tabs stay pinned while you
  scroll. Each card shows the letter, a picture, the Thai word, its Burmese meaning and pronunciation, and plays the Thai
  letter name (e.g. "กอ ไก่").
- **Tones:** the five tones, each with a pitch curve and audio, and the tone short and long vowels take in each consonant
  group. The Tone marks tab shows the four tone marks on กา, said in all five tones, and the book's tone rules per group.
  The Final sounds tab shows the eight final sounds (five live, three dead), the letters that sound like them, and the
  book's tone rules for syllables with a final. The Final examples tab shows each vowel on ก with a live final
  (`กะ + น = กัน`), and where the vowel changes form or drops out.
- **Meanings:** the 60 words of the source book's chapter 3, the 60 of chapter 5 (20 per consonant group, each in a
  dropdown under the book's heading, e.g. "Gp 2 + Vowels + Tone Mark") and the 45 verbs of chapter 7, each with a picture, the Thai word, its meaning and its
  Thai audio; the Text tab shows the Thai word, its meaning with its pronunciation and each syllable's tone as a small pitch curve, any of which
  can be hidden for self-testing.
- **Practice:** a picture quiz. Pick the matching answer, shown as letter and word (`ก (ไก่)`) with its Burmese
  pronunciation, hear it, then press Next: a chime and ✓ for a correct answer, a low tone and ✗ for a wrong one.
  - **Number of questions:** 10 by default; set 5–30 in the ⋮ menu with − / + or by typing a number.
  - **Advanced:** mixes in, at random, questions where you:
    - **Group:** choose the letter's group (1 Middle, 2 High, 3 Low) for the picture and word shown;
    - **Type:** type the Thai letter, hinted by its Burmese pronunciation (needs a Thai keyboard);
    - **Audio:** say the word aloud from the picture alone, using the browser's speech recognition (Chrome, Edge, Safari).
  - The Audio / Type / Group checkboxes in the ⋮ menu turn each kind on or off. Where speech recognition is unavailable,
    or after "Can't speak now", Audio is off.
  - Changing Advanced or any setting starts a new practice.
- **Light and dark mode:** follows the device setting; the sun/moon button in the header switches it, and the choice is
  remembered.

There is no backend, database or user account. All learning content is static JSON bundled with the app, and practice
progress and settings live only in memory: reloading the page starts over with the defaults. The only thing the browser
keeps is the light/dark choice.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router · Vitest · React Testing Library · ESLint · Prettier · Stylelint

## Getting started

Requirements: Node.js 24 (see `.nvmrc`) and npm 11.

```bash
npm ci
npm run dev
```

Open http://localhost:5173.

## Scripts

| Command                 | What it does                                            |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server                               |
| `npm run build`         | Type check and build the production bundle into `dist/` |
| `npm run preview`       | Serve the production build locally                      |
| `npm run lint`          | ESLint (TS/React/a11y/imports/Prettier) and Stylelint   |
| `npm run lint:fix`      | Auto-fix lint and formatting issues                     |
| `npm run typecheck`     | TypeScript project references check                     |
| `npm test`              | Run the test suite once                                 |
| `npm run test:watch`    | Run tests in watch mode                                 |
| `npm run test:coverage` | Run tests with a V8 coverage report                     |

## CI/CD

- **CI** (`.github/workflows/ci.yml`) runs on every pull request and on pushes to `develop` and `main`:
  install → lint → type check → unit tests → production build. A pull request is not ready until all steps pass.
- **Deploy**: Cloudflare Pages builds and publishes `main` as the live site, and gives every other branch and pull
  request its own preview URL. The hosting provider is not baked into the app; see
  [docs/development.md](docs/development.md#deployment).

## Branches and releases

| Branch    | Purpose                                                               |
| --------- | --------------------------------------------------------------------- |
| `develop` | Default branch; all work is merged here through pull requests         |
| `main`    | Released code; every merge deploys the live site via Cloudflare Pages |

1. Branch from `develop`, make the change, and open a pull request into `develop`. Merge once CI is green.
2. To release, open a pull request from `develop` into `main` and merge it with **Create a merge commit** (not squash or
   rebase, which make the branches diverge). Cloudflare deploys within a minute or two.
3. No pull request back from `main` into `develop` is needed. GitHub shows `develop` as "behind" `main` by the release
   merge commits, but they contain no file changes. Merge `main` back only when a fix was merged straight into `main`.

Direct pushes, force-pushes and deleting `develop` or `main` are blocked; both change only through pull requests.
Details: [docs/development.md](docs/development.md#workflow).

## Documentation

- [AGENTS.md](AGENTS.md) — project rules for developers and AI coding agents
- [docs/architecture.md](docs/architecture.md) — structure, data flow and practice engine
- [docs/development.md](docs/development.md) — workflow, conventions, testing and deployment
- [docs/content-management.md](docs/content-management.md) — adding and reviewing learning content

## Content credits

Consonant vocabulary, Burmese pronunciations and meanings come from _Thi Thi's Thai Training — Basic + Level 1_.
Vocabulary pictures use [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT) and custom drawings
in the same style. The Thai audio is placeholder text-to-speech (macOS voice "Kanya") until native-speaker recordings are
added. See [docs/content-management.md](docs/content-management.md#sources-and-licensing) for provenance.
