# Foundations: mathematics for theoretical physics

An interactive textbook for building the mathematical foundations needed for
theoretical physics. Lessons combine historical motivation, clear explanations,
worked proofs, visual experiments, physics connections, and practice.

Edition 0.3 contains the complete **Mathematical language and proof** module
(**Lessons 1–12**). The searchable catalogue contains 238 units, with 226 planned.
Planned units list their scope and prerequisites but do not yet contain lessons.

## Features

- Searchable contents with prerequisite links and reading-order navigation.
- Historical illustrations with source credits and provenance.
- Interactive mathematical models and step-by-step visual explanations.
- Quizzes with feedback, hints, and preserved first attempts.
- A notebook and reflection area for each lesson.
- Browser-saved study progress and JSON export.
- Light and dark themes, larger text, responsive layouts, and print styles.
- Keyboard controls and reduced-motion support for visual explanations.

## Technology

The interface uses **React, TypeScript, and Vite**. Lesson content, mathematical
models, and visual engines are JavaScript modules under `src/book/`. React
components manage navigation, quizzes, notes, preferences, and study state.

The application runs in the browser and builds to static files. It requires no
backend, database, API keys, or environment variables.

## Local setup

Use **Node.js 24**, as specified in `.nvmrc`, or Node.js 22.12+.

```sh
npm ci
npm start
```

Open [the local textbook](http://127.0.0.1:4173/#lesson/1).
Stop the server with Control-C.

On macOS, `Open Textbook.command` launches the development server after
dependencies have been installed. `python3 serve.py` provides the same launcher.
Python is optional when using the npm commands directly.

The development server uses `127.0.0.1:4173`. Keep the same hostname and port to
access existing browser-saved study records. If the port is occupied, stop the
other server before starting another instance.

## Development and verification

Edit application source under `src/` and static assets under `public/`.
`dist/` is generated output and should not be edited by hand. Vite fingerprints
JavaScript and CSS bundles during production builds.

| Command | Purpose |
| --- | --- |
| `npm start` / `npm run dev` | Start the local development server |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Check lesson content, mathematical models, and saved-state invariants |
| `npm run build` | Check types and generate the production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run test:browser` | Run Playwright checks against an existing production build |
| `npm run check` | Run type checks, model tests, a fresh build, and browser tests |

Playwright tests require installed Google Chrome. They use fresh browser
contexts and a separate preview server on port 4180, leaving normal browser
profiles and study records untouched.

Additional Chrome DevTools Protocol checks cover interactions, animation,
proof explorers, themes, and cache behavior. With the application running on
port 4173 and a separate Chrome profile using debugging port 9228, run:

```sh
node tests/browser.mjs
node tests/visuals-browser.mjs
node tests/proof-browser.mjs
node tests/theme-browser.mjs
node tests/cache-browser.mjs
```

Use an isolated test profile: these scripts clear synthetic study records in
that profile. Build the application before running the cache checks. The main
browser script uses a temporary Vite server to test an additional lesson without
modifying the published content.

## Deploying to Vercel

The checked-in `vercel.json` configures a static Vite deployment. Import the
repository into Vercel with these settings:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Node.js version | 24.x |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variables | None |

Lesson URLs use hash navigation, such as `/#lesson/3`, so no server routes or
SPA rewrites are needed. The Python launcher is not used in production.

A hosted URL has separate browser storage from the local application. Notes and
progress do not transfer automatically. Use **Export study record** to keep a
backup before changing origins. There is currently no import interface or cloud
sync.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/App.tsx` | Application shell, navigation, search, theme, and export |
| `src/components/` | Lesson, quiz, catalogue, and visual integration components |
| `src/study.tsx` | Browser persistence and study-state updates |
| `src/types.ts` | Lesson, curriculum, and study-state types |
| `src/book/curriculum.js` | Stable lesson IDs, titles, modules, and reading order |
| `src/book/lessons.js` | Lessons 1–2 and the combined lesson/source exports |
| `src/book/proof-lessons.js` | Lessons 3–12 |
| `src/book/prerequisites.js` | Required and recommended preparation |
| `src/book/book-model.js` | Derived catalogue counts and neighboring lessons |
| `src/book/logic.js` | Truth evaluation, review eligibility, and saved-state compatibility |
| `src/book/visuals.js`, `src/book/proof-visuals.js` | Interactive visual engines |
| `src/book/visual-model.js`, `src/book/proof-model.js` | Mathematical models used by the visuals |
| `src/styles.css` | Reading, responsive, theme, animation, and print styles |
| `public/assets/history/` | Historical images and attribution manifest |
| `tests/` | Content, mathematical-model, persistence, and browser checks |
| `LESSON_INDEX.txt` | Human-readable curriculum index |
| `MAINTENANCE.md` | Content maintenance and verification guidance |
| `vite.config.ts`, `tsconfig.json`, `playwright.config.ts` | Build, type-checking, and browser-test configuration |
| `vercel.json` | Static deployment configuration |

## Lesson design

Lessons begin with a documented historical problem or motivating question, then
connect that context to modern definitions, worked reasoning, and practice.
Terminology and notation are explained before use. Concrete examples, explicit
assumptions, small proof steps, recaps, and suggested breaks support independent
study. Advanced extensions are labelled separately from the core material.

The first module covers statements and propositional logic, quantifiers,
negation, necessary and sufficient conditions, direct and contrapositive proof,
contradiction, induction, existence and uniqueness, counterexamples, and proof
writing. Lessons include historical context, physics examples, written exercises,
hints, detailed solutions, four understanding checks, and a reflection prompt.

Visual explorers connect pictures to precise definitions and reasoning. Examples
include Euclidean construction, truth assignments, quantifier order, induction
chains, solution counts, cancellation, and set membership. Visual examples
illustrate ideas; they do not replace general proofs.

Animations start on request and provide manual stepping. Timed explanations
support pause, replay, and speed controls. Reduced-motion preferences disable
timed playback while retaining manual operation. Playback stops when leaving a
lesson or hiding the document. Print styles provide static explanations.

## Study records and preferences

Notebook text, reflections, first and latest checked answers, assistance, and
self-reported review state are saved in localStorage. Theme preferences are
stored separately. Earlier browser records remain readable through local storage-key compatibility.

A lesson can be marked reviewed after all four checks are correct and a
reflection contains at least 40 characters. This records study activity; it does
not assess the mathematical quality of the reflection or certify mastery.
Opening hints or written solutions records assistance. First attempts remain
available after retries, and older records with missing first attempts are
labelled as unrecorded.

Clearing browser data removes local records. JSON export provides a backup and
a record that can be shared with a tutor. If saving is unavailable, notes and
quizzes remain usable for the current visit, with a visible storage warning.

The reading theme follows the system preference until a selection is made.
The preference persists across lessons and reloads when storage is available.
Print output remains light regardless of the screen theme.

## Sources and attribution

Lesson explanations, examples, and exercises are original exposition. Supporting
references are linked within each lesson, with the relevant sections identified.
Core references include:

- Richard Hammack, [*Book of Proof*](https://richardhammack.github.io/BookOfProof/).
- Oscar Levin, [*Discrete Mathematics: An Open Introduction*](https://discrete.openmathbooks.org/dmoi4/sec_logic-statements.html).
- Eric W. Weisstein, [*Goldbach Conjecture*, Wolfram MathWorld](https://mathworld.wolfram.com/GoldbachConjecture.html).

Historical images load from local assets. Credits, licences, provenance, and
modifications are recorded in `public/assets/history/ATTRIBUTION.json` and the
lesson captions. Later depictions are identified as such. Reference works and
images retain their respective licences; free access does not grant unrestricted
reuse.

## Extending the textbook

The next planned topics are sets and set operations (Lesson 13), followed by
Cartesian products, power sets, and indexed families (Lesson 14).

Before adding or revising content, consult `MAINTENANCE.md` for the content
maintenance workflow and outstanding verification work. Preserve stable
lesson and question IDs, saved-state compatibility, and established reading
order. Keep planned units unavailable until their content has been authored
and checked.

New lessons should include prerequisite explanations, source references, worked
examples, exercises, solutions, and purposeful visual models. Run the relevant
content and browser checks, inspect responsive and print layouts, and update the
curriculum index and maintenance records as needed. Lesson counts, navigation,
and progress totals are derived from the available lesson data.
