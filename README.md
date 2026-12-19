# Dokkan Battle Enemy Calculator

A free calculator for Dragon Ball Z Dokkan Battle players. Look up any boss's ATK values for your fight scenario, then switch to **My Damage** to see exactly how much damage your character takes — or open the standalone **Damage Calculator** with **Boss Benchmarks**.

**Live:** https://dokkan-battle-atk-calculator.netlify.app/

## Features

- **Enemy ATK lookup** — Events → Stages → Battles → Phases → Enemies. Set the scenario (turn, buffs, debuffs, defeated allies, …) and every attack value (normal, super, AOE, crit, raised, …) updates instantly.
- **My Damage mode** — inside each phase, enter your character (type, class, DEF, Damage Reduction %, Type DEF Boost Lv, Stacked DEF %, Passive Guard) and see the damage each enemy attack deals to you: type/class advantage, DEF-ignoring crits, DEF-lowering supers, passive guard and 0–3% ATK variance.
- **Phase-wide inputs** — inputs shared by all enemies of a phase (e.g. turn counter) are rendered once in a shared panel and merged into every enemy's calculation.
- **Defeated enemies** — mark an enemy as defeated (✕) to remove it from the phase; the other enemies recalculate (passives that depend on fallen allies) and the defeated enemy can be resurrected (↺) from the tray.
- **Damage Calculator page** (Home → Damage Calculator):
  - **Custom ATK** — enter any enemy ATK, DEF lowering, crit / DEF ignore and your stats to see damage received for all 10 enemy type/class combinations.
  - **Boss Benchmarks** — **Recent Events** (newest/hardest final boss per type & class) and **Highest Damage Bosses** (top 5). Cards are editable (boss inputs + defeated toggles) and follow your character values live.
- **Search** across events, stages, battles and enemies (word-prefix matching), preserved while browsing.
- **Copy results** in ATK mode — share conditions and results with other players.
- **Battle HUD UI (Direction A)** — brand-only sticky header, home landing with the dismissible onboarding card and two big links (Browse events / Damage Calculator), event cards with image + stage/enemy counts, compact page headers, segmented Enemy ATK / My Damage control, phase stepper and short contextual hints. Enemy ATK and character DEF inputs show comma thousands separators; Boss Benchmarks reuse the exact Browse events phase-input style on desktop and mobile, with multiple cards per row on desktop.
- **Scroll memory & keyboard focus** — each visited page remembers its scroll offset (per URL, in `sessionStorage`); browser Back/Forward, breadcrumb links and in-page back buttons restore it instantly and focus the page so arrow keys/PageUp/PageDown/Space work without clicking first.
- **Saved character + team presets** — the 7 "Your Character" values persist across visits in `localStorage` (`charInput_<id>`); up to 3 team presets can be saved/loaded (`dokkan_char_presets_v1`) from the "Team presets" disclosure on both the boss pages and the Damage Calculator.
- **Shareable character state** — non-default character values are encoded in shared URLs (`c_ty`, `c_cl`, `c_def`, `c_dr`, `c_tdb`, `c_sd`, `c_pg`, defaults omitted); boss links keep `?phase=` and `?mode=damage`, and the address bar follows character edits. Opening a shared link applies the values to the current view without overwriting the visitor's saved character (`c_*` are whitelisted/clamped).
- **Progressive disclosure** — Type / Class / DEF stay visible; the four advanced modifiers (Damage Reduction, Type DEF Boost, Stacked DEF, Passive Guard) live in an "Advanced modifiers" disclosure that opens automatically when a persisted value, preset or shared link uses them.
- **Sticky result bar + "Can I Survive?"** — on mobile, *My Damage* shows a fixed bottom bar with each enemy's strongest hit (`env(safe-area-inset-bottom)`-aware); an optional Team HP field (`dokkan_team_hp` in localStorage) yields a SAFE / DANGER / KO verdict against the strongest single hit of the phase.
- Mobile & desktop friendly: lazy images with explicit dimensions, non-blocking CSS/fonts, no runtime dependencies.

## How to Use

1. Open the site and select an event.
2. Navigate to your stage / battle and pick the phase you are fighting.
3. In **Enemy ATK** mode set the conditions.
4. Switch to **My Damage** and fill in your character once (remembered for the browser session) to see how much each attack hits you for.
5. Use **Home → Damage Calculator** for quick manual scenarios or to browse the Boss Benchmarks.

## Project Structure

```
├── index.html                   # Home landing (Browse events / Damage Calculator; metadata, JSON-LD, script load order)
├── sitemap.xml                  # Sitemap of clean canonical routes (tracked; updated by the generator)
├── netlify.toml                 # Build command, publish root and 301 redirects for legacy .html URLs
├── events/, damage-calculator/  # Generated clean-route pages (gitignored; rebuilt by npm run netlify-build)
├── _redirects                   # Generated single-battle alias redirects (gitignored; rebuilt on build)
├── js/
│   ├── config.js                # AppConfig: timings, selectors, ID patterns, live refs
│   ├── utilities.js             # ClipboardOps (copy feedback)
│   ├── data.js                  # Source game data (events → stages → battles → phases → enemies)
│   ├── formulas.js              # Source ATK formulas (formulaFunctions keyed by formula id)
│   ├── damage-formulas.js       # Shared damage engine (computeAttackDamage, getEffectiveDefense)
│   ├── character-panel.js       # Shared "Your Character" inputs (schema + renderer, both pages)
│   ├── benchmarks.js            # Boss Benchmarks: ranking, editable cards, defeated detection
│   ├── navigation.js            # Page URLs/query helpers, breadcrumb, events/stages/battles renderers
│   ├── calculator.js            # ATK/damage calculation, validation, defeated state, standalone DC
│   ├── enemies-page.js          # Enemies/phase page: phase tabs, inputs, enemy forms, My Damage panel
│   ├── damage-calculator-page.js# Standalone Damage Calculator page (Custom ATK + Boss Benchmarks UI)
│   └── app.js                   # Per-page bootstrap (reads body[data-page] + query string)
├── dist/
│   ├── data-obfuscated.js       # Obfuscated production data (loaded by all HTML pages)
│   └── formulas-obfuscated.js   # Obfuscated production formulas (loaded by all HTML pages)
├── css/
│   ├── style.css                # Base layout, components, Damage Calculator styles
│   ├── theme.css                # Battle HUD theme (Direction A): tokens, shell, cards, onboarding, responsive overrides
│   └── responsive.css           # Breakpoints 1200/992/768/576/480/400, reduced-motion, print
├── images/                      # events/, enemies/, types/, rarity/, bgs/, icons/, og-image.jpg
├── scripts/
│   ├── new-entry.js             # CLI wizard v7: create/edit events → data.js + formulas.js snippets
│   ├── dokkandb-preview.js      # Reads local dokkandb.com API dumps (mock_data/) → normalized preview/report
│   ├── validate-data.js         # Data/formula/asset/label contracts (npm test)
│   ├── verify-dist.js           # dist bundle must match the sources (npm test)
│   ├── _test-damage-engine.js   # Shared engine equivalence + DEF/crit rules + pre-crit formulas
│   ├── _test-pages.js           # MPA contracts: pages, script chain, no SPA router, Netlify/sitemap
│   ├── _test-persist.js         # DOM-shim test: inputs survive defeat/resurrect, snapshots, live timers
│   ├── _test-damage-page.js     # DOM-shim test: Damage Calculator, benchmarks, MPA URLs + bootstrap render
│   ├── _test-dist.js            # DOM-shim test: obfuscated bundle behaviour
│   ├── find-max-bosses.js       # CLI benchmark report (mirrors navigation.js ranking)
│   └── generate-og-image.js     # Re-encodes images/og-image.jpg to 1200×630
├── docs/                        # DEVELOPER_GUIDE.md + archive/ (historical refactor notes)
├── mock_data/                   # Local raw JSON dumps (gitignored, not used at runtime)
├── .githooks/pre-commit         # Optional local hook: validate-data + verify-dist + _test-dist
└── .github/workflows/ci.yml     # CI: npm test on push/PR
```
## Development

### Prerequisites
- Node.js 20 (same major as CI and the Netlify build environment)
- npm (only for obfuscation / OG image; the test suite uses Node built-ins only)

### Setup

```bash
git clone https://github.com/eve718/dokkan-calculator.git
cd dokkan-calculator
npm install
git config core.hooksPath .githooks   # optional: run the fast pre-commit checks
```

### Local run

No bundler: serve the folder (e.g. `python -m http.server 8000`) after running `npm run build-seo-pages` to generate the clean-route pages. Public URLs are clean, trailing-slash routes: `/`, `/events/`, `/events/<eventId>/`, `/events/<eventId>/<stageId>/` (single-battle stages show enemies directly), `/events/<eventId>/<stageId>/<battleId>/` (multi-battle stages), `/damage-calculator/`, `/damage-calculator/benchmarks/`. Legacy `.html` URLs are handled by 301 redirects in `netlify.toml`; the old root `.html` content pages have been removed. Every page loads the same script chain in this order (do not change it):

```
config.js → utilities.js → dist/data-obfuscated.js → dist/formulas-obfuscated.js
→ damage-formulas.js → character-panel.js → benchmarks.js → navigation.js → calculator.js
→ enemies-page.js → damage-calculator-page.js → app.js
```

### Scripts

| Command | What it does |
|---|---|
| `npm test` | Full suite: `validate-data` → `verify-dist` → `_test-damage-engine` → `_test-pages` → `_test-persist` → `_test-damage-page` → `_test-scroll` → `_test-seo-pages` → `_test-dist` |
| `npm run check` | Fast gate: `validate-data` + `verify-dist` + `_test-damage-engine` + `_test-pages` + `_test-dist` (used by the pre-commit hook) |
| `npm run verify-dist` | Checks `dist/*` matches `js/data.js` + `js/formulas.js` (data tree, formula keys, results) |
| `npm run build-seo-pages` | Generates the static SEO `index.html` pages under `events/` and `damage-calculator/` + `sitemap.xml` (129 pages + 130 sitemap URLs) + `_redirects` (54 single-battle alias redirects) |
| `npm run new-entry` | Interactive CLI wizard: create/edit events and generate formula stubs |
| `npm run dokkandb-preview` | Reads the local, manually collected dokkandb.com API dumps in `mock_data/` (no network requests), prints the event/stage/phase/enemy mapping + open gaps, and writes `scripts/output/dokkandb-preview.json` + a ready-to-review stage draft (`scripts/output/dokkandb-<event>-stage<n>-draft.js`). See the DokkanDB Acceptable Use policy in `docs/DEVELOPER_GUIDE.md` |
| `npm run coverage` | Read-only data coverage report: events/stages/battles/phases without enemies, missing asset files, `TODO` markers, events without `updated` (`-- --strict` exits 1 on gaps) |
| `npm run resize-images` | Image pipeline (needs Node 20 + `sharp`): re-encodes event `-240/-360` WebP variants from the 480px master and converts enemy thumbs to real WebP (250px, q80). `-- --check` / `-- --dry-run` work without sharp and verify variants/format |
| `npm run obfuscate` | Regenerates `dist/data-obfuscated.js` and `dist/formulas-obfuscated.js` (runs `generate-og-image` first) |
| `npm run generate-og-image` | Rebuilds the 1200×630 social preview image |
| `npm run netlify-build` | Runs `scripts/build-seo-pages.js` (generates clean-route static pages + `sitemap.xml` + `_redirects`) before Netlify publishes the repository root |

## How to Add or Edit an Event

1. Run `npm run new-entry` (create a new event, append stages to an existing one, or edit an existing event). It writes paste-ready snippets and formula stubs to `scripts/output/` and can resume saved drafts.
2. Paste the data snippet into `js/data.js` and the formula(s) into `js/formulas.js`; complete every `// TODO`.
3. Add any new enemy/event images (e.g. `images/enemies/card_XXXXXXX_thumb.webp`).
4. Run `npm test` — it validates formulas, outputs, labels, type icons, assets and defeated flags.
5. Regenerate the production bundle: `npm run obfuscate`.
6. Commit both the sources (`js/data.js`, `js/formulas.js`) and `dist/*-obfuscated.js`.

## Data & UI Contracts

`validate-data.js` enforces these because the UI derives behaviour from strings and ids:

- **Output ids** must end with `_atk` (optionally digits, e.g. `super_atk2`): damage-mode keys are derived by replacing `_atk` with `_damage`.
- **DEF modifiers**: every attack with a DEF modifier carries explicit fields `defIgnore` / `defLower` (1–100) on its output; they drive the crit branch (DEF reduced by N%) and DEF lowering in the damage engine. Labels keep the same info for players (`… (ignores 70% DEF)`, `lowers 40% stacked DEF`): `validate-data.js` requires an explicit field whenever a label mentions ignore/lower and checks that explicit values and label text agree. Labels are player-facing text only and are never parsed at runtime (only the validation script parses them, to keep the wording consistent).
- **Dynamic modifiers**: a formula may return `_mods: { outputId: { defIgnore, defLower } }` (or `null` per output) for scenario-dependent modifiers, e.g. Goku (Kaioken) crits with 20% DEF ignore from turn 4 onward. Resolution order: dynamic `_mods` → explicit output fields (no label parsing).
- **Dynamic labels**: a formula may return `_labels: { outputId: 'label' }` to rename outputs per scenario.
- **Crit values**: event formulas return PRE-crit ATK (`crit_*` outputs and crit-labelled attacks contain no ×1.5). The ×1.5 crit multiplier and the effective DEF `baseDEF / (1 + stacked%) × (1 + stacked% − defLower%)` are applied by the shared engine (`js/damage-formulas.js` — `computeAttackDamage` / `getEffectiveDefense`), identically for "My Damage" and the Damage Calculator.
- **typeIcon**: file name must be `(sup|ex)_(str|teq|int|phy|agl).<ext>` — enemy type and class are derived from it.
- **Assets**: every enemy/event image referenced by the data must exist on disk.
- **Defeated flags**: a formula may read `inputs.defeated_<enemyId> === true`; the id must be another enemy of the same phase. The UI injects these flags for enemies marked defeated in that phase (sessionStorage `dokkan_defeated_<phaseId>`). Benchmark cards detect them behaviourally (`getBenchmarkDefeatedEnemyIds`), never by parsing formula source.
- **Phase-wide inputs**: `phase.globalInputs` (same shape as `enemy.inputs`) are rendered once per phase (element ids `${phase.id}_${input.id}`) and merged into every enemy's inputs.
- **DOM id patterns**: `${enemy.id}_${input.id}` inputs, `results-card-${enemy.id}` / `results-values-${enemy.id}` results, `enemy-form-${enemy.id}` enemy card.

## Obfuscation & Deployment

- All HTML pages load `dist/data-obfuscated.js` and `dist/formulas-obfuscated.js`; `js/data.js` and `js/formulas.js` are the editable, versioned sources.
- `npm run obfuscate` rewrites both `dist/` files with `javascript-obfuscator` (default options). Default options rewrite some string literals into an encoded string array, so runtime code must never parse formula source (`String(formula)`): defeated-flag detection is behavioural and `_test-dist.js` guards it on the real obfuscated bundle.
- Always run `npm test` (it includes `verify-dist` and `_test-seo-pages`) after editing data/formulas and commit the regenerated `dist/` files. Netlify runs `npm run netlify-build` (`node scripts/build-seo-pages.js`) before publishing the repository root (`netlify.toml`); the generator writes the clean-route pages and `sitemap.xml` from `js/data.js` + `js/formulas.js` (with `lastmod` from the latest commit touching `js/data.js`).
- Generated `events/` and `damage-calculator/` directories and `_redirects` are gitignored (rebuilt by `npm run build-seo-pages` / `netlify-build`); `sitemap.xml` stays tracked and is updated by the generator when data changes.
- **CI**: `.github/workflows/ci.yml` runs `npm test` on every push / pull request.
- **Local hook**: `git config core.hooksPath .githooks` enables the fast pre-commit gate (`validate-data` + `verify-dist` + `_test-dist`).

## Rollback & Backups

- **Deploy rollback:** Netlify keeps every deploy; open the site's Deploys list and use *Publish deploy* on the last known-good one. Deploys are immutable, so this is instant and needs no git change.
- **Code rollback:** `git revert <commit>` (or `git revert -m 1 <merge>` for a PR merge) and push to `main`; CI runs `npm test` and Netlify rebuilds.
- **Local-only inputs (never committed):** `mock_data/` (DokkanDB dumps — may contain account/session data) and `scripts/output/` (wizard drafts, preview JSON, drafts). Back them up separately outside the repo.
- **Generated at build time (gitignored):** `events/`, `damage-calculator/`, `_redirects`, `404.html`. Rebuild locally with `npm run build-seo-pages`; Netlify runs `npm run netlify-build`.
- **Tracked build output:** `dist/data-obfuscated.js` and `dist/formulas-obfuscated.js` are committed — after editing `js/data.js` or `js/formulas.js` run `npm run obfuscate` and commit sources + `dist/`.
- **Data dates:** `gameData.dataUpdated` (and optional per-event `updated`) drive the sitemap `lastmod`; bump them when event data actually changes, not on every commit.

## Documentation

- [ROADMAP.md](ROADMAP.md) — clean URLs, SEO/SSG plan, Damage Calculator URLs, sharing and `.html` retirement policy.
- [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md) — architecture, conventions, formulas, benchmarks, testing, debugging.
- [docs/archive/](docs/archive/) — historical refactoring notes (kept for reference only; they describe an older codebase).

## License

This site is not affiliated with Bandai Namco Entertainment. Dragon Ball Z Dokkan Battle is their trademark.

## Support

Found a bug or want to suggest a feature? [Open an issue](https://github.com/eve718/dokkan-calculator/issues).