# CONTINUE.md - Project Guide

Welcome to the **Dokkan Battle Enemy Calculator** project! This guide is loaded by Continue to give context for development tasks.

## 1. Project Overview
The app is a static, runtime-dependency-free multi-page site (vanilla ES6 JS, HTML, CSS) for Dragon Ball Z Dokkan Battle players:

- **Enemy ATK mode** — navigate Events → Stages → Battles → Phases → Enemies and look up every boss ATK value for a scenario.
- **My Damage mode** — per-phase character panel (type, class, DEF, damage reduction, type DEF boost, stacked DEF, passive guard) computing the damage taken from each enemy attack.
- **Phase-wide inputs** (`phase.globalInputs`) shared by all enemies of a phase.
- **Defeated enemies** (`defeated_<id>` flags; per-phase session state).
- **Damage Calculator page** (Home → Tools): Custom ATK table + **Boss Benchmarks** (Recent Events / Highest Damage Bosses).

Key technologies: Vanilla JavaScript (ES6+), HTML5, CSS3, `javascript-obfuscator` for the production `dist/` bundle, Node built-ins for tests/tooling.

## 2. Getting Started
Prerequisites: Node.js 18+ (CI uses 20), npm (only for obfuscation / OG image).

```bash
git clone https://github.com/eve718/dokkan-calculator.git
cd dokkan-calculator
npm install
git config core.hooksPath .githooks   # optional fast pre-commit gate
```

Run locally by opening `index.html` or serving the folder (e.g. `python -m http.server 8000`).

### Commands
- `npm test` — validate-data → verify-dist → _test-damage-engine → _test-pages → _test-persist → _test-damage-page → _test-dist
- `npm run check` — fast gate (validate-data + verify-dist + _test-damage-engine + _test-pages + _test-dist), used by the pre-commit hook
- `npm run verify-dist` — `dist/*` must match `js/data.js` + `js/formulas.js`
- `npm run new-entry` — CLI wizard to create/edit events (writes snippets to `scripts/output/`)
- `npm run dokkandb-preview` — normalize the local, manually collected dokkandb.com API dumps (`mock_data/`; no network requests) → console report + `scripts/output/dokkandb-preview.json` + stage draft `scripts/output/dokkandb-<event>-stage<n>-draft.js` (never add scraping/bulk fetch: DokkanDB terms forbid it)
- `npm run obfuscate` — regenerates `dist/data-obfuscated.js` and `dist/formulas-obfuscated.js`
- `npm run generate-og-image` — rebuilds `images/og-image.jpg`

## 3. Project Structure
```text
├── index.html              # Home landing (Browse events / Damage Calculator) + fixed script load order
├── events.html             # Event selection page (search + image cards with stage/enemy counts)
├── stages.html             # Event stages page           (?event=ID)
├── battles.html            # Stage battles page          (?event=ID&stage=ID)
├── enemies.html            # Enemy phases/ATK page       (?event=ID&stage=ID&battle=ID[&phase=ID])
├── damage-calculator.html  # Standalone DC page          (?mode=manual|benchmarks)
├── js/
│   ├── config.js           # AppConfig (timings, selectors, ID patterns, live refs)
│   ├── utilities.js        # ClipboardOps (copy feedback)
│   ├── data.js             # SOURCE game data (tracked)
│   ├── formulas.js         # SOURCE ATK formulas (tracked)
│   ├── damage-formulas.js  # Shared damage engine (computeAttackDamage, getEffectiveDefense)
│   ├── character-panel.js  # Shared "Your Character" inputs (schema + renderer)
│   ├── benchmarks.js       # Boss Benchmarks (ranking, cards, defeated detection)
│   ├── navigation.js       # URL/query helpers, breadcrumb, events/stages/battles renderers
│   ├── calculator.js       # Calculations, validation, defeated state, DC math
│   ├── enemies-page.js     # Enemies/phase page (tabs, inputs, forms, My Damage panel)
│   ├── damage-calculator-page.js # Standalone Damage Calculator page UI
│   └── app.js              # Per-page bootstrap (body[data-page] + query string)
├── dist/                   # Obfuscated data/formulas served by all HTML pages
├── css/                    # style.css + responsive.css
├── images/                 # events/ enemies/ types/ rarity/ bgs/ icons/
├── scripts/                # tooling + tests (new-entry, validate-data, verify-dist, tests)
├── docs/                   # DEVELOPER_GUIDE.md + archive/ (historical notes)
└── mock_data/              # raw JSON dumps (unused at runtime)
```

## 4. Development Workflow
### Critical script order (all HTML pages)
`config.js → utilities.js → dist/data-obfuscated.js → dist/formulas-obfuscated.js → damage-formulas.js → character-panel.js → benchmarks.js → navigation.js → calculator.js → enemies-page.js → damage-calculator-page.js → app.js`

- `js/data.js` and `js/formulas.js` are the editable sources (tracked); the page loads the obfuscated `dist/` files.
- After editing data/formulas: `npm test`, then `npm run obfuscate`, then commit sources **and** `dist/`.

### Coding standards
- Use `AppConfig` for constants, selectors and id patterns.
- Never parse formula source (`String(formula)`) at runtime: default obfuscation rewrites string literals. Defeated-flag detection is behavioural (`getBenchmarkDefeatedEnemyIds`).
- Keep data contracts intact (see below) and run `npm test` before committing.
- Prefer existing CSS classes (incl. `.dc-*`) over inline styles.

### Data contracts (enforced by `scripts/validate-data.js`)
- Output ids must end with `_atk` (optionally digits) — damage keys replace `_atk` → `_damage`.
- DEF modifiers: explicit `defIgnore` / `defLower` (1–100) required whenever the label mentions ignore/lower (`ignores N% DEF`, `lowers N% [stacked] def`); dynamic modifiers come from formula `_mods`. Labels are display text only — never parsed at runtime (only `scripts/validate-data.js` parses them for consistency checks).
- Crit outputs/formulas return PRE-crit ATK — ×1.5 and effective DEF are applied by the shared engine (`computeAttackDamage` / `getEffectiveDefense` in `damage-formulas.js`).
- `typeIcon` file name: `(sup|ex)_(str|teq|int|phy|agl).<ext>` (type/class derived from it).
- `defeated_<id>` references must be another enemy of the same phase.
- Referenced image assets must exist on disk; no duplicate enemy ids; `_mods` keys must be declared outputs; no unused formula keys.

### Deployment
Netlify deploys the committed repository as-is (`netlify.toml`, `netlify-build` is a no-op). CI (`.github/workflows/ci.yml`) runs `npm test` on push/PR.

## 5. Key Concepts
- **Data-driven UI**: pages are generated from `gameData`; formulas keyed by `enemy.formula` in `formulaFunctions`.
- **Phase-wide inputs**: `phase.globalInputs`, rendered once per phase (ids `${phase.id}_${input.id}`), merged into every enemy's inputs; changing one recalculates the phase.
- **Defeated enemies**: `sessionStorage` key `dokkan_defeated_<phaseId>`; `defeatEnemy`/`resurrectEnemy`; flags injected as `inputs.defeated_<enemyId>`.
- **Dynamic labels**: formulas may return `_labels` to rename outputs per scenario (used by crit switches).
- **Damage engine** (`damage-formulas.js`): shared `computeAttackDamage` + `getEffectiveDefense`; type cycle STR→PHY→INT→TEQ→AGL→STR, type/class multipliers, crit (ATK × 1.5, `defIgnore > 0`), passive guard, DEF lowering, 0–3% variance, `'DD'` ("Double Digits") for ≤ 0 (`normalizeDamageRange`; non-positive ATK outputs still render). Effective DEF = `baseDEF/(1+stacked%) × (1+stacked% − defLower%)`; event formulas return pre-crit ATK.
- **DEF modifiers**: explicit `defIgnore` / `defLower` on outputs, dynamic `_mods` from formulas (`getOutputDefModifiers`, `calculator.js`); labels are never parsed at runtime.
- **Standalone DC** (`calculator.js`): `calculateStandaloneDamage` uses the same shared engine for all 10 type/class combos; manual enemy inputs (ATK pre-crit, crit toggle → ×1.5, DEF lower applies to every attack).
- **Enemies page** (`enemies-page.js`): phase tabs, phase-wide inputs, enemy forms, defeated tray, snapshots, My Damage panel (`createPhaseDamageCalculator`) and shared DOM builders `createEnemyImageContainer` / `createInputField` (also used by benchmark cards).
- **DC page** (`damage-calculator-page.js`): `showDamageCalculatorPage` — Custom ATK panel + Boss Benchmarks workspace; `?mode=manual|benchmarks` selects the initial mode and `damageCalculatorSession` persists in `sessionStorage` (`dokkan_dc_session`).
- **Scroll memory**: `js/app.js` stores per-URL scroll offsets in `sessionStorage` (`dokkan_scroll_<pathname><search>`), restores them on `back_forward` navigation, bfcache `pageshow` (persisted), and breadcrumb/`.back-button` clicks (pending target in `dokkan_scroll_restore_target`, consumed on load) with instant scroll, then focuses `body` so keyboard shortcuts scroll immediately; `scripts/_test-scroll.js` covers it.
- **Page timers & snapshots**: page debounces / validation / phase-fade timeouts are registered via `AppConfig.setLiveTimeout()` and cleared by the page bootstrap (`clearLiveTimers`); phase input snapshots persist in `sessionStorage` (`dokkan_phase_inputs_<phaseId>`).
- **Character panel** (`character-panel.js`): `CHARACTER_FIELDS`, `renderCharacterInputs`, `readCharacterInputs`, `bindCharacterInput`, `storeCharacterValue`; used by both "My Damage" and the DC page.
- **Boss Benchmarks** (`benchmarks.js`): stage sample = highest-`m` enemy across all phases of the last battle, used only for last-N-events average thresholds; enemy candidate pool = every enemy of the last battle used for both Recent Events and Top 5; metric `m = a + a(b−a)/b`; Recent Events per type/class with growing N=5,10,… window; Top 5 above last-5 average; cached; defeated flags detected behaviourally; mirrored by `scripts/find-max-bosses.js` and cross-checked by tests.
- **Multi-page navigation**: static pages (`index.html` home landing, `events.html`, `stages.html?event=`, `battles.html?event=&stage=`, `enemies.html?event=&stage=&battle=[&phase=]`, `damage-calculator.html?mode=`) rendered by `js/app.js` (`bootstrapPage` → `renderCurrentPage`) from `body[data-page]` + query string; `buildPageUrl`/`navigateTo`/`parseQueryString`/`replaceCurrentUrl` live in `js/navigation.js`; cards, back buttons, breadcrumbs and benchmark boss links are real `<a href="*.html?...">` anchors; home = hub with `.welcome-card` onboarding + two `.home-choice` links (events.html / damage-calculator.html), no hero/intro text, no top nav/footer shortcuts; no `showPage`/SPA fade transition and no card tooltip, while the Stacked DEF % info tooltip in `character-panel.js` is kept (`_test-pages.js` checks).
- **UI theme (Direction A — Battle HUD)**: `css/theme.css` loaded after `css/style.css` (before `responsive.css`) with dark tokens (`#0b1220` bg, amber `--color-primary #f5a623`, cyan accent `#4cc9f0`), sticky brand-only `.site-header`, `.welcome-card` onboarding + two `.home-choice` links on home (no hero/intro text), `.page-header`, event cards with `.card-meta` stage/enemy counts, `.mode-toggle`, `.phase-tabs-container` stepper, benchmark inputs mirroring the Browse events phase-input style, `syncPhaseContentWidth` setting `--phase-content-width` so info banner/phase tabs/phase-wide panel match the visible enemy cards, `.page-error`, centered footer; anchors/touch targets/focus-visible/reduced-motion included. Desktop benchmarks show 2-3 cards per row; mobile: 2-column stages/battles, 3-column events, single-column benchmarks, content-sized breadcrumb.

## 6. Common Tasks
### Add or edit an event
1. `npm run new-entry` (create/append/edit) → paste snippets into `js/data.js` / `js/formulas.js`, complete `// TODO`s.
2. Crit outputs: set `defIgnore` on the output (formula returns pre-crit ATK) or return `_mods` when conditional; DEF-lowering outputs: set `defLower`.
3. Add images under `images/enemies/` (and events) if needed.
4. `npm test` → `npm run obfuscate` → commit sources + `dist/`.

### Update styles
`css/style.css` for components/theme, `css/responsive.css` for breakpoints (1200/992/768/576/480/400).

## 7. Troubleshooting
- **Calculations not updating?** Check `enemy.id`/input `id` against `AppConfig.idPatterns` and the formula key.
- **Blank page?** Verify script order in the HTML page, `body[data-page]` + query string, and console errors.
- **"Formula not found"?** `enemy.formula` must match a key in `formulaFunctions`; re-run `npm run obfuscate`.
- **`verify-dist` fails?** Run `npm run obfuscate` and commit `dist/`.
- **Dist-bundle test fails?** `_test-dist.js` loads the real obfuscated bundle: check `getBenchmarkDefeatedEnemyIds` behaviour and `dist` freshness.
- **Damage numbers off?** Check `defIgnore`/`defLower`/`_mods` (not just the label) and run `_test-damage-engine.js` (DEF formula, crit ×1.5, phase ↔ DC equivalence).

## 8. References
- [Developer Guide](../../docs/DEVELOPER_GUIDE.md)
- [README](../../README.md)
- [Archived refactoring notes](../../docs/archive/README.md) (historical, may describe an older codebase)

---
*This guide is automatically loaded by Continue to provide context for your development tasks.*