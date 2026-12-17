# Dokkan Calculator — Developer Guide

Multi-page, runtime-dependency-free web app: vanilla ES6 JavaScript + HTML + CSS, no bundler. Data-driven UI for Dokkan Battle enemy ATK values and damage-taken calculations. Each page is a static HTML file with its context in the query string (no SPA router).

## Project structure

```
dokkan-calculator/
├── index.html                  # Home landing (Browse events / Damage Calculator; metadata, JSON-LD)
├── events.html                 # Event selection page (search + image cards with stage/enemy counts; no titles)
├── stages.html                 # Event stages page          (?event=ID)
├── battles.html                # Stage battles page         (?event=ID&stage=ID)
├── enemies.html                # Enemy phases/ATK page      (?event=ID&stage=ID&battle=ID[&phase=ID])
├── damage-calculator.html      # Standalone DC page         (?mode=manual|benchmarks)
├── js/
│   ├── config.js               # AppConfig: timings, selectors, ID patterns, live refs
│   ├── utilities.js            # ClipboardOps (copy feedback)
│   ├── data.js                 # SOURCE game data (tracked; edit this)
│   ├── formulas.js             # SOURCE formula functions (tracked; edit this)
│   ├── damage-formulas.js      # Shared damage engine (computeAttackDamage, getEffectiveDefense)
│   ├── character-panel.js      # Shared "Your Character" inputs (CHARACTER_FIELDS + renderer)
│   ├── benchmarks.js           # Boss Benchmarks: ranking, cards, defeated detection
│   ├── navigation.js           # Page URLs/query helpers, breadcrumb, events/stages/battles renderers
│   ├── calculator.js           # Calculations, validation, defeated state, DC math
│   ├── enemies-page.js         # Enemies/phase page: tabs, inputs, enemy forms, My Damage panel
│   ├── damage-calculator-page.js# Standalone Damage Calculator page (Custom ATK + Benchmarks UI)
│   └── app.js                  # Per-page bootstrap (body[data-page] + query string → renderer)
├── dist/                       # Obfuscated data/formulas (tracked; served by all HTML pages)
├── css/                        # style.css + responsive.css
├── images/                     # events/, enemies/, types/, rarity/, bgs/, icons/
├── scripts/                    # Tooling + tests (Node built-ins only for tests)
├── docs/                       # This guide + archive/ (historical notes)
├── mock_data/                  # Local raw JSON dumps (gitignored, unused at runtime)
├── .githooks/pre-commit        # Optional fast pre-commit gate
└── .github/workflows/ci.yml    # CI: npm test
```

## Script load order (all HTML pages) — do not change

1. `js/config.js` — `AppConfig` must exist first
2. `js/utilities.js` — `ClipboardOps`
3. `dist/data-obfuscated.js` — `gameData` (built from `js/data.js`)
4. `dist/formulas-obfuscated.js` — `formulaFunctions` (built from `js/formulas.js`)
5. `js/damage-formulas.js` — shared damage engine (`computeAttackDamage`, `getEffectiveDefense`, `getDamageTakenFormulaById`)
6. `js/character-panel.js` — shared character inputs (`CHARACTER_FIELDS`, `renderCharacterInputs`, `readCharacterInputs`)
7. `js/benchmarks.js` — Boss Benchmarks ranking + benchmark cards
8. `js/navigation.js` — URL/query helpers, breadcrumb, events/stages/battles page rendering
9. `js/calculator.js` — calculation, validation, defeated state, standalone DC entry points
10. `js/enemies-page.js` — enemies/phase page (tabs, inputs, enemy forms, phase damage panel)
11. `js/damage-calculator-page.js` — standalone Damage Calculator page (`showDamageCalculatorPage`)
12. `js/app.js` — per-page bootstrap (`bootstrapPage` on `DOMContentLoaded`, `setupCharacterInputListeners`)

All scripts share the global scope (classic scripts, no ES modules). `data`/`formulas` must be loaded before `navigation.js`/`calculator.js`; `config.js` before everything. `character-panel.js`, `benchmarks.js`, `enemies-page.js` and `damage-calculator-page.js` only call helpers at runtime, so their position in the list is by convention — keep this order (and mirror it in the test loaders).

## Architecture & data flow

```
gameData (events → stages → battles|legacy phases → phases → enemies)
   └─ enemy: { id, name, image, typeIcon, rarityIcon, background, inputs[], formula, outputs[] }
   └─ phase: { id, name, globalInputs?[], enemies[] }

formulaFunctions[enemy.formula](inputs) → { normal_atk, super_atk, …, _labels?, _mods? }

User edits input (DOM id `${ownerId}_${inputId}`)
  → recalc callback (calculateATK(enemy) or recalculatePhaseEnemies(phase))
  → collectEnemyInputValues(enemy, scopeEl)   # globalInputs → defeated flags → enemy inputs
  → calculateEnemyATK(formula, inputs)       # wrapper with error handling
  → results card `#results-values-${enemy.id}` (labels from `_labels` when present)
  → calculateDamage(enemy, scopeEl)
      → character panel values (parseCharInputValue / readCharacterInputs, ids like `char_defense`)
      → enemyProperties: enemy_type/class from typeIcon; `*_def_ignore` / `*_def_lower` from
        getOutputDefModifiers(output, enemyAtkResults._mods?.[output.id])
      → getDamageTakenFormula(formula) → damageResults
      → displayDamageResults(...) → `#damage-results-section`
```

Key helper notes:
- `collectEnemyInputValues(enemy, enemyFormElement)` merges phase `globalInputs`, injected `defeated_<id>` flags and the enemy's own inputs. Reads DOM values through `readInputValue(def, ownerId, scopeEl)`; empty/invalid values fall back to `def.default`. `getDomRoot()` lets lookups work while the page is still a detached tree during the 300 ms transition.
- `collectEnemyInputDefs(enemy)` returns phase-wide + enemy input definitions (dedup, enemy wins) for clipboard output.
- `recalculatePhaseEnemies(phase)` re-runs `calculateATK` for every non-defeated enemy (used by phase-wide inputs).
- `getOutputDefModifiers(output, dynamicMods)` resolves DEF modifiers: dynamic `_mods[outputId]` → explicit `output.defIgnore` / `output.defLower`. Labels are never parsed at runtime (only `scripts/validate-data.js` parses them to check wording consistency).

## Damage-taken engine (`js/damage-formulas.js`)

Shared math used by BOTH damage paths:
- `CRIT_ATK_MULTIPLIER = 1.5`
- `getEffectiveDefense(baseDEF, stackedDefPct, defLowerPct)` → `baseDEF / (1 + stacked%/100) × (1 + stacked%/100 − defLower%/100)`. The DEF value entered by the player already includes the stacked DEF buff (hence the division); with no DEF lowering the stacked terms cancel out (`effDEF = baseDEF`).
- `computeAttackDamage({ atk, relation, sameClass, isCrit, defIgnorePct, effectiveDEF, dmgReductionPct, typeDefBoostLv, passiveGuard })` → raw damage for one attack.
- `createDefaultDamageFormula()` → event engine (`{ normal_damage: {min,max}, … }`, adds variance, rounding and `'DD'` ("Double Digits") for values ≤ 0).
- `calculateStandaloneDamage()` (`calculator.js`) → 10-combination table; calls the same two helpers.

**Event formulas return PRE-crit ATK**: `crit_*` outputs (and crit-labelled attacks) contain no ×1.5; the crit multiplier is applied inside `computeAttackDamage` whenever `isCrit` (`defIgnorePct > 0`) is true. Do not bake ×1.5 into `js/formulas.js`.

Type cycle: `STR → PHY → INT → TEQ → AGL → STR`. Relation is always from the enemy's perspective (`getTypeRelation(enemyType, charType)`): enemy type beats char type = `advantage`; char type beats enemy = `disadvantage`; else `neutral`. Class comparison via `isSameClass` (`Super` / `Extreme`, default `Super`).

| Situation | Type multiplier | Final |
|---|---|---|
| Normal, advantage | 1.50 opposite class / 1.25 same class | `atk × multi × (1 − dmgRed%) − effDEF` |
| Normal, neutral | 1.15 opposite class / 1.00 same class | same |
| Normal, disadvantage | 1.00 opposite class / 0.90 same class, minus `typeDefBoostLv × 0.01` | `(atk × multi × (1 − dmgRed%) − effDEF) × 0.5` |
| Crit (`defIgnore > 0`) | 1.00, or `1.00/0.90 − typeDefBoostLv × 0.01` when disadvantage | `atk × 1.5 × multi × (1 − dmgRed%) − effDEF × (1 − defIgnore/100)`, **no ×0.5** |
| Passive guard (any attack) | 0.80 (minus `typeDefBoostLv × 0.01` when disadvantage) | `(atk × (crit ? 1.5 : 1) × guardMulti × (1 − dmgRed%) − effDEF*) × 0.5` (also for crits) |

- Variance: damage is computed at `atk` and `atk × 1.03` → `{ min, max }`; values ≤ 0 become `'DD'` ("Double Digits"), shared by event and standalone paths via `normalizeDamageRange`; non-positive ATK values still produce their damage entries instead of being dropped.
- Output keys are derived from ATK keys: `*_atk` → `*_damage` (`_atk2` → `_damage2`, …).
- Enemy type/class come from the `typeIcon` file name (`getEnemyInfoFromIcon`).
- DEF modifiers come from `getOutputDefModifiers(output, dynamicMods)`: dynamic `_mods[outputId]` from the formula → explicit `output.defIgnore` / `output.defLower` in `js/data.js`. Labels are display text only (never parsed at runtime); `validate-data.js` keeps them in sync and requires an explicit field whenever a label mentions ignore/lower.

## “My Damage” vs standalone Damage Calculator

Both use the same damage engine (`computeAttackDamage` + `getEffectiveDefense`), so identical inputs give identical damage numbers:

| | “My Damage” (inside a phase) | Damage Calculator page (Home → Tools) |
|---|---|---|
| Entry | `createPhaseDamageCalculator` (`navigation.js`) → `calculateDamage` (`calculator.js`) | `showDamageCalculatorPage` (`navigation.js`) → `calculateStandaloneDamage` (`calculator.js`) |
| Inputs | Enemy scenario + shared character panel | Manual enemy ATK / DEF lower / crit / DEF ignore + character panel |
| ATK source | `calculateEnemyATK(enemy.formula, inputs)` (pre-crit) | The ATK you type (pre-crit) |
| Crit | `defIgnore > 0` on the attack (explicit field / `_mods`) | “Crits” toggle → ×1.5 ATK + DEF ignore % |
| DEF lowering | Only for outputs with `defLower` (explicit field / `_mods`) | Applies to every attack in the table |
| Results | Per-enemy blocks in `#damage-results-section` | 10-cell table (5 types × Super/Extreme) |

`_test-damage-engine.js` asserts the two paths agree across 900 type/class/scenario combinations.

## Multi-page navigation & state (`js/app.js`, `js/navigation.js`)

| File | `body[data-page]` | Query params | Renderer |
|---|---|---|---|
| `index.html` | `home` | — | `showHomePage` (dismissible `.welcome-card` onboarding + `.home-choice` cards → `events.html` / `damage-calculator.html`; no hero/intro text) |
| `events.html` | `events` | — | `showEventsPage` (search + image event cards with `.card-meta` stage/enemy counts, no titles) |
| `stages.html` | `stages` | `?event=<eventId>` | `showStagesPage` |
| `battles.html` | `battles` | `?event=<eventId>&stage=<stageId>` | `showBattlesPage` |
| `enemies.html` | `enemies` | `?event=&stage=&battle=[&phase=]` | `showEnemiesPage` |
| `damage-calculator.html` | `damage-calculator` | `?mode=manual\|benchmarks` | `showDamageCalculatorPage` |

- `js/app.js` (`bootstrapPage` on `DOMContentLoaded`): reads `body[data-page]` + `parseQueryString(window.location.search)`, resolves ids via `resolvePageContext`, updates `NavigationState`, clears live timers/refs, calls `updateBreadcrumb()`, and renders the matching view into `#content` with `.page-content.active`. Missing/invalid ids render a `.page-error` fallback with a back link (`renderPageProblem`). `renderCurrentPage(page, params)` is callable from tests.
- `js/navigation.js` helpers: `buildQueryString`, `parseQueryString`, `buildPageUrl(page, eventId, stageId, battleId, phaseId, options)` (relative `*.html?...` URLs), `navigateTo(...)` (`location.assign` / `location.href`, returns the URL; programmatic helper — UI navigation uses native anchors) and `replaceCurrentUrl(url)` (`history.replaceState`, used for phase tabs and DC mode).
- `NavigationState`: `currentPage`, `currentEventId`, `currentStageId`, `currentBattleId`, `currentPhaseId`, `currentSearch` (populated from the query string by the bootstrap).
- Breadcrumb: Home > Events > Event > Stage > Battle with real `<a href>` links (`/`, `events.html`, `stages.html?...`, `battles.html?...`); the current page crumb is always plain text (`<span aria-current="page">`, never clickable) and links are skipped for single-battle stages. `getStageBattles(stage)` normalises legacy `stage.phases` into `[{ id: 'legacy-battle', phases }]`. On mobile the breadcrumb stays inline-block/auto-width like desktop (content-sized, `max-width: 100%`).
- Search: `NavigationState.currentSearch` is persisted in `sessionStorage` (`dokkan_search`, `readStoredSearch`/`storeSearch`) so it survives page changes in the tab; `createSearchBar()` pre-fills the last query and the ✕ button clears it; each page re-applies its filter on render (`applyEventFilter`, `applyStageFilter`, `applyBattleFilter`). `searchMatches` does word-prefix matching (`\bterm`).
- Onboarding: the old blocking tutorial overlay (`OnboardingSystem`) was removed. The home landing (`index.html`) renders the inline dismissible `.welcome-card` (`createWelcomeCard` in `js/navigation.js`, 3 steps + Browse events → `events.html` / Open Damage Calculator / Don't show again) remembered in `localStorage` (`dokkan_welcome_v2`, `shouldShowWelcome`/`dismissWelcome`), followed by the two `.home-choice` links; no hero or intro paragraph is rendered on the home page. Mode hints (`mode-info-banner`) and empty/error copy are short and contextual. No top nav or footer shortcuts: the home landing is the hub; subpages use back links + breadcrumb + brand link home.
- UI theme (**Direction A — Battle HUD**): tokens and overrides in `css/theme.css` (loaded after `style.css`, before `responsive.css`): `--color-bg #0b1220`, gradient `html` background, amber `--color-primary #f5a623`, cyan accent `#4cc9f0`, sticky `.site-header` (brand only, no nav links), `.page-header`, `.welcome-card`, `.home-choices`/`.home-choice`, `.btn-*`, `.mode-toggle`/`.mode-btn`, compact centered phase tabs (single-phase battles render no `.phase-tabs-container`), enemy forms grid + styled inputs/outputs + `.btn-copy-results` (no emoji), `.dc-*` overrides, centered footer, `.page-error`, focus-visible rings and reduced-motion support. Enemy containers are tagged with `data-enemy-type` via `applyEnemyTypeContainer` (`js/utilities.js`, reads `enemy.type` or `enemy.typeIcon`): phase `.enemy-form` cards and Boss Benchmark `.dc-recent-boss` sections get the type-coloured border, top strip and tint (STR red, TEQ green, INT purple, PHY gold, AGL cyan). On the enemies page, `syncPhaseContentWidth` measures the visible enemy cards and sets `--phase-content-width` on the page root so the info banner, phase tabs container and phase-wide inputs panel match the width of the cards below (narrow with one enemy, wider with several; removed in My Damage mode). Boss Benchmark cards use the base desktop grid (2-3 per row via `auto-fill minmax(330/350px, 1fr)`), single column on small screens, and their inputs mirror the Browse events phase-input styling (stacked transparent form groups, same labels/fields) on desktop and mobile. Mobile: 3-column event grid, 2-column stages/battles grid, content-sized breadcrumb, tighter paddings. `css/style.css` stays the base stylesheet; `_test-pages.js` checks every page links both and that CSS braces are balanced. All card/back-button navigation remains native `<a href>`.
- Phase tabs (multi-phase battles): switching snapshots all inputs (`capturePhaseInputValues` → `rememberPhaseInputSnapshot`) and restores them on render (`readPhaseInputSnapshot` → `restorePhaseInputValues` → recalc). Snapshots are persisted per phase in `sessionStorage` (`dokkan_phase_inputs_<phaseId>`), so they also survive a reload in the same session.
- Defeated enemies: per-phase state in `sessionStorage` (`dokkan_defeated_<phaseId>`), API `getDefeatedEnemyIds`, `isEnemyDefeated`, `defeatEnemy`, `resurrectEnemy` (`calculator.js`). Defeated cards are skipped on render and their `defeated_<id>` flag is injected into every remaining enemy's inputs. The tray (`createDefeatedTray`) offers ↺ resurrect.
- Mode: `AppConfig.currentMode` (`'atk'` | `'damage'`) is set by `createPhaseDamageCalculator` and read by `calculateATK` / `displayDamageResults`.
- Character panel: `js/character-panel.js` — `CHARACTER_FIELDS` (7 inputs) + `renderCharacterInputs(grid)` + `readCharacterInputs(elements)` + `bindCharacterInput(el, onChange)` + `storeCharacterValue(el)`. Both the phase page and the Damage Calculator page call the same renderer; ids stay plain (`char_type`, `char_class`, `char_defense`, `char_damage_reduction`, `char_type_def_boost`, `char_stacked_def`, `char_passive_guard`) and values persist in `sessionStorage` as `charInput_<id>` (`__true__`/`__false__` for checkboxes). DC page enemy inputs use `dcEnemy_<key>`.
- Page bootstrap clears pending page timers (`AppConfig.clearLiveTimers()`), clears `AppConfig.currentDamageResultsSection` / `currentCharInputsSection` and resets `currentMode` to `'atk'` when not on the enemies page (the enemies page repopulates them during its render). Page-level debounces, validation timeouts and phase-fade timeouts are registered through `AppConfig.setLiveTimeout()` and cancelled on page unload/bootstrap.
- Scroll memory (`js/app.js`): every visited URL stores `{ y }` in `sessionStorage` under `dokkan_scroll_<pathname><search>` (`index.html` normalized to `/`) on scroll (rAF-throttled), `pagehide`, `beforeunload`, hidden `visibilitychange` and internal link clicks. Each history entry is marked via `history.state.dokkanScrollEntry` (`markScrollHistoryEntry`), so Back/Forward/Reload are recognized independently of `performance.navigation`, with `performance` `back_forward` and bfcache `pageshow` (`persisted`) as fallbacks. `history.scrollRestoration = 'manual'`; `restoreScrollPositionIfNeeded()` applies the saved offset instantly (disables CSS smooth scroll on `html`/`body`, retries briefly while layout settles, re-applies after focus/load) and `replaceCurrentUrl` preserves `history.state`. Finally it focuses `body` (`tabindex="-1"`, `preventScroll`) so keyboard scrolling works immediately without clicking. Normal forward navigation does not restore, except breadcrumb and in-page `.back-button` links: their plain-left-click stores the resolved destination key in `sessionStorage` (`dokkan_scroll_restore_target`), which the destination consumes on load to restore its saved offset (modified/new-tab clicks and other links do not request it). Tested by `scripts/_test-scroll.js`.
- Navigation between pages uses native `<a href>` anchors built with `buildPageUrl`: event cards, stage/battle cards, the Damage Calculator tool card, back buttons, breadcrumbs and benchmark boss links are all real links (middle-click/new-tab works, no JS click handlers); `navigateTo` remains as a programmatic helper. There is no SPA router/fade transition (`showPage`, `performPageTransition` removed; `_test-pages.js` enforces their absence) and the card tooltip was removed (the Stacked DEF % info tooltip in `character-panel.js` is kept: the value is only needed when the enemy lowers DEF). Phase tabs call `replaceCurrentUrl('enemies.html?...&phase=<phaseId>')`, so reloads/shared links reopen the same phase.
- The enemies/phase page lives in `js/enemies-page.js`: `showEnemiesPage`, `displayEnemiesForPhase`, phase inputs panel/tray, snapshots, `createEnemyForm`, `createPhaseDamageCalculator`, clipboard formatting and the shared DOM builders `createEnemyImageContainer` / `createInputField` (also used by benchmark cards).
- The standalone Damage Calculator page lives in `js/damage-calculator-page.js` (`showDamageCalculatorPage`): manual enemy card + results table + Boss Benchmarks workspace; it consumes the shared character panel, benchmark cards, engine and jump-arrow helpers at call time. `?mode=manual|benchmarks` selects the initial mode; `damageCalculatorSession` (mode/sub-section/edits/defeated toggles) is persisted in `sessionStorage` (`dokkan_dc_session`, `saveDamageCalculatorSession`/`loadDamageCalculatorSession`) so it survives navigating to an event phase and back.

## Boss Benchmarks (`js/benchmarks.js`)

Split out of `navigation.js`; calls calculator helpers and navigation DOM builders (`createEnemyImageContainer`, `createInputField`, `buildPageUrl`) at call time (classic scripts share globals).

- **Stage sample (“final boss”)** = enemy with the highest weighted metric `m` across **all phases of the last battle** (`getStageFinalBoss`). It is used **only** to compute the last-N-events average thresholds (`getBenchmarkAverage`).
- **Enemy candidate pool** (`getAllBenchmarkEnemyCandidates`) = **every enemy of every phase of the last battle** of every visible stage, newest event first, ordered by descending `m` within a stage. Used for **both** Recent Events picks and Highest Damage Bosses.
- **Metric** per enemy:
  - `a` = highest numeric output with the default inputs;
  - `b` = highest numeric output with “full passives” (`findFullPassiveInputs`: exhaustive search over `[default, min, max]` candidates up to 4096 combinations, otherwise coordinate ascent — `getPassiveCandidates`);
  - `m = a + C·a·(b − a)/b`, `C = BENCHMARK_WEIGHT = 1`.
- **Recent Events** (`getRecentBossEntries`): for each `TYPE_Class` key, the newest candidate enemy with `m` above the last-N-events stage-sample average (`N` = 5, 10, 15, … until all 10 keys are covered); fallback = strongest candidate of that key.
- **Highest Damage Bosses** (`getHighestDamageBosses`): top 5 candidates by `m` above the last-5-events stage-sample average.
- Cache: `benchmarkBossCache` (computed once per page load). `scripts/find-max-bosses.js` mirrors the algorithm for CLI reporting; `_test-damage-page.js` cross-checks both lists against its output.
- Cards: `renderRecentBossCard` → `renderEditableBenchmarkCard` (editable boss inputs + “Defeated enemies” toggles + “Damage received” following the character panel). Edits/toggles are remembered in `damageCalculatorSession` (module scope, per session) and restored by `restoreBenchmarkInputs()`.
- **Defeated-able enemies** (`getBenchmarkDefeatedEnemyIds(entry)`) are detected **behaviourally**: the formula is evaluated over every combination of `inputs.defeated_<id>` flags (2 presets: defaults and “active” = checkboxes on / numeric max / debuffs 0; exhaustive up to 8 flags, fallback one-at-a-time). Never parse `String(formula)`: the obfuscated bundle rewrites most `defeated_*` literals into string-array lookups, so a source scan silently fails in production (`_test-dist.js` guards this).
## Data & code contracts (validated by `scripts/validate-data.js`)

| Contract | Why |
|---|---|
| Formula exists for every `enemy.formula` and runs with default inputs without throwing | Prevents broken enemy cards |
| Every returned output key is declared in `enemy.outputs` (except `_labels` / `_mods`) | UI renders only declared outputs |
| Output ids end with `_atk` (optionally digits) | Damage keys derived via `_atk` → `_damage` |
| Explicit `defIgnore` / `defLower` (1–100) required whenever a label mentions ignore/lower; values must agree with the label text (labels still parse to a %) | DEF modifiers: explicit data only, labels are display text |
| `_mods` keys reference declared outputs; values 0–100 | Dynamic DEF modifiers returned by formulas |
| `typeIcon` file name is `(sup|ex)_(str|teq|int|phy|agl).<ext>` | `getEnemyInfoFromIcon` derives type/class from it |
| Referenced assets (`image`, `typeIcon`, `rarityIcon`, `background`, event `image`) exist on disk | Avoid broken images in production |
| `defeated_<id>` guarded by an `inputs.defeated_X` read refers to another enemy of the same phase | Only those flags are injected |
| No duplicate enemy ids; no unused formula keys | Data hygiene |
| `dist/*` matches sources (`scripts/verify-dist.js`) | `index.html` serves the obfuscated bundle |

## Formulas (`js/formulas.js`)

`formulaFunctions` is an object keyed by formula id (same value as `enemy.formula`). Each function receives a flat `inputs` object (phase-wide inputs + `defeated_*` flags + enemy inputs) and returns numbers for the declared output ids; it may also return `_labels` (per-scenario labels) and `_mods` (per-scenario DEF modifiers: `{ outputId: { defIgnore?, defLower? } | null }`).

```js
1722001511: function (inputs) {
    const totAtksReceived = inputs.tot_atks_received ?? 1;
    const zamasuDefeated = inputs.defeated_1722001512 === true;
    const baseAtk = 1250000;
    const sotPassive = 1 + (zamasuDefeated ? 0 : 0.5);
    const normalAtk = baseAtk * sotPassive * (1 + 0.3 * totAtksReceived);
    return { normal_atk: normalAtk, /* … */ };
}
```

- Adding a formula/enemy: prefer the wizard (`npm run new-entry`) which also generates a runnable stub with `// TODO`s; otherwise add manually and update `enemy.outputs` to match the returned keys.
- Conventions in existing formulas: `baseAtk`, `saMulti`, `sotPassive` (start-of-turn passive), `onAtkPassive`, `stackSuper`, `aoeAtk = normalAtk × 0.5`, debuff clamps like `(1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0)`.
- Dynamic crit example (`17690015721`): from turn 4 it returns `_labels` “Crit … (ignores 20% DEF)” and `_mods: { normal_atk: { defIgnore: 20 }, super_atk: { defIgnore: 20 } }`; the ATK stays pre-crit and the engine applies ×1.5 + 20% DEF ignore. `17690015811` does the same from turn 5.
- Crit outputs (`crit_*`, e.g. `1729005521`) return the pre-crit ATK; the ×1.5 multiplier is applied by `computeAttackDamage`.

## Input validation (`js/calculator.js`)

```js
setupInputValidation(inputField, min, max, defaultValue, onRecalc)
```

- Valid numeric input → clears error colour, calls `onRecalc()` immediately.
- Invalid/out-of-range → red border (`AppConfig.inputValidation.errorBorderColor`) and auto-correction after `AppConfig.inputCorrectionDelay` (800 ms) via `validateAndCorrectInput`.
- Empty → clears error and recalculates (formula defaults apply). Blur clamps/normalises.
- `onRecalc` is mandatory (phase-wide inputs pass `() => recalculatePhaseEnemies(phase)`; enemy inputs pass `() => calculateATK(enemy)`).
- `setupCharacterInputListeners()` attaches `input`/`change` listeners to `#char-inputs-section` once (`dataset.listenersAttached`), stores values in `sessionStorage`, and debounces recalculation of all visible enemy forms by 150 ms.
- Debounced callbacks (`debounce()`) and validation/phase-fade timeouts are registered through `AppConfig.setLiveTimeout()` / `clearLiveTimeout()`; the page bootstrap calls `clearLiveTimers()` so stale callbacks never fire after a page render.

Number inputs render their placeholder as `min – max` (or the default) and leave the field empty until the user types; `readInputValue` falls back to `def.default`.

## `AppConfig` (`js/config.js`)

```js
AppConfig.inputDebounceDelay           // 500 ms — search/validation debounce
AppConfig.inputCorrectionDelay         // 800 ms — invalid input auto-correct
AppConfig.liveTimers                   // Set of pending page timer ids
AppConfig.setLiveTimeout / clearLiveTimeout / clearLiveTimers // page-scoped timers (cleared by page bootstrap)
AppConfig.selectors / cssClasses / idPatterns / defaults
AppConfig.currentMode                  // 'atk' | 'damage'  (setMode / getMode)
AppConfig.currentDamageResultsSection  // live ref while a phase page is detached
AppConfig.currentCharInputsSection     // live ref while a phase page is detached
AppConfig.idPatterns.input(enemyId, inputId)   // `${enemyId}_${inputId}`
AppConfig.idPatterns.output(enemyId, outputId) // `${enemyId}_${outputId}`
AppConfig.idPatterns.enemy(enemyId)            // `enemy-form-${enemyId}`
AppConfig.getInputElement / getContentContainer / getBreadcrumbContainer / validate
```

## Tooling (`scripts/`)

| Script | Purpose |
|---|---|
| `new-entry.js` (`npm run new-entry`) | Wizard v7: new event, append stages, edit existing events (event/stage/battle/phase/enemy), data-driven input/output catalogs, drafts in `scripts/output/drafts/`, snippet + formula stub output in `scripts/output/` |
| `dokkandb-preview.js` (`npm run dokkandb-preview`) | Early automation prototype: reads the local dokkandb.com API dumps in `mock_data/`, maps them to data.js id/name/image conventions, lists the missing inputs, and writes `scripts/output/dokkandb-preview.json` + a stage draft (`scripts/output/dokkandb-<event>-stage<n>-draft.js`) |
| `validate-data.js` | Contracts above; loads `data.js`, `formulas.js`, `calculator.js` in a `vm` sandbox |
| `verify-dist.js` (`npm run verify-dist`) | Deep-compares `js/` sources with `dist/` bundle (data tree, formula keys, results with default inputs) |
| `_test-damage-engine.js` | Shared engine: DEF formula, crit ×1.5, phase ↔ standalone DC equivalence (900 combos), pre-crit formulas, `getOutputDefModifiers` (dynamic > explicit, labels never parsed), explicit fields/`_mods` in data |
| `_test-pages.js` | Multi-page contracts: 5 HTML pages (`data-page`, `#content`, `#breadcrumb`, canonical, script chain order, `app.js` last), no `showPage`/`performPageTransition` remnants, Netlify has no SPA catch-all, sitemap lists all pages |
| `_test-persist.js` | DOM-shim test: typed values survive defeat/resurrect, `defeated_*` flags, recalc skips defeated enemies, snapshot persistence in `sessionStorage`, live-timer API + `clearLiveTimers()` |
| `_test-damage-page.js` | DOM-shim test: Custom ATK table, Recent/Top benchmark cards (cross-checked with `find-max-bosses.js`), jump arrow, labels/passives not truncated, responsive hooks, benchmark `enemies.html?...` link, DC session persistence, MPA URL/query helpers + bootstrap render (`body[data-page]` + query string, invalid URL fallback) |
| `_test-dist.js` | Loads the real obfuscated bundle: defeated detection (21 formulas), benchmark lists equal dev↔dist, Vegeta→Dende toggle present |
| `find-max-bosses.js` | CLI benchmark report (same a/b/m ranking as `js/benchmarks.js`) |
| `generate-og-image.js` | Rebuilds `images/og-image.jpg` (1200×630, Jimp) |

## DokkanDB API automation (WIP)

Goal: speed up event/enemy data entry using dokkandb.com API responses. Raw dumps live in the local, gitignored `mock_data/` folder; `scripts/dokkandb-preview.js` (`npm run dokkandb-preview`) normalizes them and reports what is still missing.

**Data collection policy (DokkanDB Acceptable Use):** DokkanDB's terms forbid scraping, harvesting or bulk-downloading data with automated tools, and reverse-engineering hidden/private APIs. Therefore:
- the dumps in `mock_data/` are collected **manually** (one manual copy per endpoint, see list below); `scripts/dokkandb-preview.js` only reads local files and contains **no network code** (`fs`/`path`/`vm` only);
- do not run crawlers/bulk requests against `api.dokkandb.com`; if you want an automated pipeline, ask DokkanDB for explicit permission (or use your own/manual snapshots);
- do not commit `mock_data/` (`event-stats.payload` also contains account/session data such as user, token, missions).

Manual endpoints used for the sample dumps (for reference only — not called by any script):
`/api/events-all`, `/api/event-details?code=<eventId>`, `/api/event-stats?code=<eventId>&code2=<stageId>`, `/api/enemy-skills-by-ids?ids=<ids>`, `/api/cards-by-ids?ids=<cardIds>`, `/api/super-attacks?code=<cardIds>`, `/api/enemy-ai-conditions-by-ai-types?ai_types=<aiTypes>` on `https://api.dokkandb.com`.

What each dump provides:
- `events-all.json` — 719 areas/events: `id`, `type`, `category` (20 = Red Zone/Special Battle...), `name` (may contain `\n` → clean it), `active` (`normal`/`portal`/null), `start_at`/`end_at`, banner/event image paths, `event_priority`.
- `event-details.json` — full outline of an event: `id`, `name`, image paths, `active`, `start_at`/`end_at`, `quests[]` (`quest_id`, `quest_name`, `stages[{ stage_id, difficulty, drops, … }]`) and `mission_categories`. The quests come in reverse order (4 → 1): sort by `quest_id % 1000`. Stage id convention confirmed: `<eventId>0<stageNumber 2 digits><difficulty>` (`17850014` = stage 1 diff 4, `17850045` = stage 4 diff 5).
- `event-stats.json` — one quest: `quest_id` (event + 3-digit stage number, e.g. `1785004` = event `1785`, stage `4`), `id` (`17850045` = the app's stage id convention), `name` (event name), `quest_name` (“Vs. Cooler” → stage name `Level 4: Vs. Cooler`), `difficulty`, `enemy_info` (JSON string) and `payload`. **Real enemy parameters are inside `payload.sugoroku.events`**: the battle step has `type: 301` and `content.enemies` (one array per round) with `card_id`, `attack`, `defence`, `hp`, `ai_type`, `first_turn`, `multi_atk_num`, `enemy_skill_ids`, `extra_hp_gauges_count`, `is_necessary_to_defeat`, …; `content.battle_info[i].round_id` matches `enemy_info.battles[].rounds[].round_id`. The rest of `payload` is in-game account/session data (user, token, missions): never commit it and do not use it for generation.
- `enemy_info` → `battles[]` → `rounds[]` → `enemies[]` with `card_id` + `enemy_skill_ids` (+ `enemy_round_skill_set_id`, `comment`). Rounds map to phases; a single battle takes the stage id as battle id (multi-battle stages append the battle number).
- `cards-by-ids.json` — array of cards: `id`, `name`, `subname`, `rarity` (numeric), `element` (numeric), `resource_id`. **Enum mappings confirmed on the 1769 dump:** `element` 10/11/12/13/14 = Super AGL/TEQ/INT/STR/PHY, 20/21/22/23/24 = Extreme AGL/TEQ/INT/STR/PHY (`typeIcon` `images/types/<sup|ex>_<type>.webp`, `background` `images/bgs/<type>.webp`); `rarity` 1 = r, 3 = ssr, 4 = ur, 5 = lr (2 not seen, likely n). **Image naming:** the app file is `images/enemies/card_<resource_id - 1>_thumb.webp` (API `resource_id` is +1 vs app ids; checked on all 19 cards, e.g. Goku (Kaioken) resource `1023621` → `card_1023620_thumb.webp`).
- `super-attacks.json` — per `card_id`: `name`, `description`, `type`, `styles`, `increase_rate` (`150` → SA multiplier `1 + 150/100 = 2.5`, matching the app's `saMulti` values).
- `enemy-skills-by-ids.json` — passive effects: `efficacy_type` codes (`23` ATK boost — description distinguishes "1st turn" vs "HP X% or less", `25` ATK boost per attack received / turn passed with cap, `26` Critical Hit → dynamic `_labels`/`_mods.defIgnore` (eff_value1 100, eff_value2 80 → defIgnore 20), `22` deactivate effect, `7/15/24` damage reduction (dealt TO the enemy), `28/30` fixed/ki-sphere damage, `13/10/14/9/4` utility/immunities), `exec_timing_type`, `turn`, `is_once`, `eff_value1..3`.
- `enemy-ai-conditions-by-ai-types*.json` — **flat array** rows saved either as the base `enemy-ai-conditions-by-ai-types.json` or per-query `enemy-ai-conditions-by-ai-types-<id>.json` (e.g. `-109710`); the script merges all files and dedupes by row `id`. Fields: `ai_type`, `action_type` (0 None, 1 Normal ATK, 2 Super ATK, 3 AOE, 4 Heal, 5 Countdown), `atk_rate_1` = damage rate of the **1st hit** (%), `atk_rate_2` = rate of **hit 2+** (%), `attack_order` (0..3 = slot, `-2` = random in 1785, `-1` = unspecified in 1769 — TBD), `hp_rate_begin/end`, `max_num_per_turn`, `min_interval`, `max_number`, `weight`, `next_ai_type`, `recover_hp_rate`. `weight` = selection weight for choosing the action, normalized against the other rows of the same `ai_type` + HP band (probability = `weight / sum(weights)`; e.g. 80/20 → 80%/20%, equal weights → split evenly); the app shows per-hit ATK, so it is informational only (`weightPct` in the preview JSON/report). `multi_atk_num` (event-stats) equals the sum of `max_num_per_turn` slots per HP band (None/Heal/Countdown included). **`next_ai_type` is a turn-state chain, not an HP band** (1769 Goku (Kaioken) `109710→…→109733→109710`: `5N ×5 → 1S → 5N ×5 → 1S → 5N ×5 → 1S → 2None ×2 → 4S ×4`).

Open gaps before automatic generation (also printed by the preview script):
1. **Images**: event image (`images/events/<id>.webp`) and enemy images (`card_<resource_id-1>_thumb.webp`) must be obtained manually and checked locally; the script already maps `typeIcon`/`rarityIcon`/background from the enum mappings above and derives the enemy image path.
2. **Attack counts / HP band** (deferred decision): counts stay informational. HP bands exist in the AI dumps (e.g. `114780`), but for Goku (Kaioken) the 1769 dump shows the label change is a **turn-based crit** (skill `532170` "critical hit on the 4th turn" → `turn_count >= 4` + `_labels`/`_mods.defIgnore 20`), while `hp_condition` is the ATK passive skill `532180` (+40% when HP ≤50%). An HP-band input would need its own input (not `hp_condition`), a fixed output set per phase, and a real case where labels/outputs change with HP.
3. **`attack_order -1`** semantics in the 1769 AI rows still need confirmation (`weight` is the normalized action-selection probability per `ai_type`/HP band — informational only); `next_ai_type` chains are shown as turn-state summaries in the report/draft.
4. Only skills 23/25 feed the ATK formulas; skill 26 feeds dynamic labels/mods (TODO in drafts); damage reduction, immunities, SA names are informational.
5. `event-details.json` has all quests/stages; `event-stats.json` currently has 1769 stage 1 (Saiyan Saga, 11 rounds) and 1785 stage 4 (Cooler): stages 2-4 of 1769 and stages 1-3 of 1785 need their own event-stats.
6. `event-stats.payload` also contains in-game account/session data (user, token, missions): never commit it; generation only reads `payload.sugoroku.events[type 301].content.enemies` + `battle_info` (and `enemy_info`).

Sample output (`event-details.json` + `event-stats.json` for event 1785 “Ultimate Red Zone: RE [Wicked Bloodline Edition]”): 4 stages `17850014` (diff 4, “Vs. Chilled”), `17850025` (“Vs. King Cold”), `17850035` (“Vs. Frieza”), `17850045` (diff 5, “Level 4: Vs. Cooler”). Only stage 4 has enemy data:
- phase `178500451` = Cooler (`9118191`, rarity 4, element 23) — **attack 2,400,000**, defence 2,000,000, hp 350,000,000, `ai_type 114770`, `multi_atk_num 3`, skill `538190` ATK +100% first turn → input `turn_count` 1..2, SA ×2.5;
- phase `178500452` = Cooler (Final Form) (`9524831`, rarity 5, element 23) — **attack 4,500,000**, defence 2,000,000, hp 1,500,000,000, `ai_type 114780`, `multi_atk_num 8`, skill `538200` ATK +5% per attack received up to 150% → input `tot_atks_received` 0..30, SA ×2.5.
AI profiles (decoded): `114770` = 0-100%: Normal ATK ×1 (100/100, random), Super ATK ×1 (100/100, random), **AOE ×1 (100/50, slot 3)** → 3 attacks / 3 slots (draft outputs: `normal_atk`, `super_atk`, `aoe_atk`, with `aoeAtk = normalAtk × 0.5` from `atk_rate_2 = 50`); `114780` = 71-100%: Normal ×5, Super ×1, None ×2 (6 attacks / 8 slots); 41-70.9%: Normal ×5, Super ×2, None ×1 (7/8); 0-40.9%: Normal ×5, Super ×3 (8/8) — all rates 100/100, random slots (draft outputs: `normal_atk`, `super_atk`).

Second sample (`event-details.json` + `event-stats.json` for event 1769 “Collection of Epic Battles”, stage 1 `17690015` “Level 1: Saiyan Saga”, difficulty 5): 8 battles / 11 rounds with full enemy stats (Raditz 1,000,000 ATK / 4 attacks, …, Goku (Kaioken) `9323621`: attack 2,000,000, defence 1,000,000, hp 500,000,000, `ai_type 109710`, `multi_atk_num 6`). Goku (Kaioken): skills `532170` Critical Hit from 4th turn (labels/mods via `_labels`/`_mods`, defIgnore 20), `532180` ATK +40% when HP ≤50% (`hp_condition`), `532160` DR boost for 2 turns, `532171` deactivate crit; its AI chain is turn-based (`24 states (loop): 5N ×5 → 1S → 5N ×5 → 1S → 5N ×5 → 1S → 2None ×2 → 4S ×4`). The 19 cards also confirm the enum maps (`element` 10-14/20-24, `rarity` 1/3/4/5) and the `card_<resource_id-1>_thumb.webp` naming (e.g. `1023621` → `card_1023620_thumb.webp`).

`npm run dokkandb-preview` writes:
- `scripts/output/dokkandb-preview.json` — normalized preview (previews, `eventOutlines`, AI types with chain steps, gaps);
- `scripts/output/dokkandb-<event>-stage<n>-draft.js` — ready-to-review draft with a `data.js` stage snippet (ids, names, mapped `image`/`typeIcon`/`rarityIcon`/`background`, suggested inputs including `hp_condition`/`turn_count`, outputs derived from the AI action types, comments with attack/defence/hp/ai_type/multi_atk_num, decoded AI profile and `next_ai_type` chain) and `formulas.js` stubs built from the skills (ATK passives, HP-conditioned ATK, crit `TODO label/mods`), the real `baseAtk` (event-stats `attack`), the super-attack rate and the AI rates (`atk_rate_1`, plus `aoe_atk` from `atk_rate_2`), plus TODO markers for what is still missing (local images, crit `_labels`/`_mods` formulas).

## Testing & quality gates

- `npm test` = `validate-data` → `verify-dist` → `_test-damage-engine` → `_test-pages` → `_test-persist` → `_test-damage-page` → `_test-dist` (~3 s). Tests use only Node built-ins and a hand-written DOM shim; they load the real app modules via `vm` sandboxes (dev and obfuscated).
- `npm run check` = `validate-data` + `verify-dist` + `_test-damage-engine` + `_test-pages` + `_test-dist` (~0.7 s) — used by the pre-commit hook.
- **Pre-commit hook**: `.githooks/pre-commit`; enable once per clone: `git config core.hooksPath .githooks` (the file is committed with LF endings via `.gitattributes`). The hook fails if data contracts break, `dist/` is stale (run `npm run obfuscate`) or the obfuscated bundle regressed.
- **CI**: `.github/workflows/ci.yml` runs `npm test` on pushes to `main` and on pull requests.
- Manual checklist: no console errors; Events → Stages → Battles → Phases → Enemies navigation; ATK results update while typing; my-damage mode shows character panel and per-enemy damage; phase tabs keep inputs; defeated/resurrect keeps values; DC table and Boss Benchmarks render and react to character changes; copy results.

## Build & deploy

- Sources are tracked (`js/data.js`, `js/formulas.js`); `index.html` loads `dist/data-obfuscated.js` and `dist/formulas-obfuscated.js`.
- `npm run obfuscate` → `javascript-obfuscator` (default options) rewrites both `dist/` files; `preobfuscate` runs `generate-og-image` first.
- Because default obfuscation moves some string literals into an encoded string array, runtime code must not depend on `String(function)`/source text. `verify-dist.js` guarantees the bundle is current; `_test-dist.js` exercises the bundle's behaviour.
- Netlify: `netlify.toml` — publish `.`, command `npm run netlify-build` (no-op); **no SPA redirect** (the site is multi-page: `index.html`, `stages.html`, `battles.html`, `enemies.html`, `damage-calculator.html` are real static files). Pushing to `main` deploys exactly what is committed (sources + `dist/` + images + HTML pages).
- `docs/archive/` contains historical refactoring notes; they are not current documentation.

## Debugging tips

| Symptom | Where to look |
|---|---|
| Blank page / nothing renders | Console errors first; script order in the HTML page; `body[data-page]` correct; `AppConfig` defined? |
| “Formula not found for ID …” | `enemy.formula` vs key in `js/formulas.js`; did you run `npm run obfuscate`? |
| Results card empty | `calculateEnemyATK` console errors; ids `results-card-${id}` / `results-values-${id}`; output keys vs `enemy.outputs` |
| Dist out of date | `npm run verify-dist` prints the offending event/enemy and reminds to run `npm run obfuscate` |
| Damage mode ignores DEF/type | Check `typeIcon` name pattern and the output's `defIgnore` / `defLower` (or `_mods`); the label text is only the fallback |
| Benchmark defeated toggle missing | `getBenchmarkDefeatedEnemyIds` is behavioural — check preset inputs of the formula; run `_test-dist.js` |
| UI tests fail after markup change | `_test-damage-page.js` / `_test-persist.js` DOM-shim queries (`queryIn`, class names, ids) |

## Known issues / roadmap

Resolved: shared damage engine (`computeAttackDamage` / `getEffectiveDefense`, crit ×1.5 in the engine, DEF `def/(1+s)×(1+s−d)`), explicit `defIgnore` / `defLower` + `_mods` (labels are never parsed at runtime), `1746002531` normal ATK `×1.5` removed, shared character panel (`js/character-panel.js`), Boss Benchmarks in `js/benchmarks.js`, enemies page in `js/enemies-page.js`, standalone DC page in `js/damage-calculator-page.js`, **converted from SPA to a multi-page site** (`index.html`, `stages.html`, `battles.html`, `enemies.html`, `damage-calculator.html`; query-string context, `js/app.js` bootstrap, native anchors for cards/back buttons/breadcrumbs/benchmark links, no `showPage`/fade transition, card tooltip removed while the Stacked DEF % info tooltip stays; DC session persisted in `sessionStorage` `dokkan_dc_session`), page timers cancelled on page bootstrap (`AppConfig.setLiveTimeout` / `clearLiveTimers`), phase input snapshots persisted in `sessionStorage` (`dokkan_phase_inputs_<phaseId>`), label parsers moved to `scripts/validate-data.js`, UTF-8 BOM removed from `js/data.js`.

Remaining:
1. **DokkanDB API automation (WIP)**: `scripts/dokkandb-preview.js` normalizes the local `mock_data/` dumps (event/stage/phase/enemy ids, names, card images, skills, SA multiplier, real attack/defence/hp/ai_type/multi_atk_num from `event-stats.payload.sugoroku.events`, decoded AI profiles + `next_ai_type` chains, enum mappings and `resource_id-1` image naming) and writes a stage draft. Next steps: obtain images manually, decide the crit `_labels`/`_mods` generation for drafts, confirm `attack_order -1`/`weight` semantics, and extend the drafts to remaining stages / new events — using **manual dumps** (or DokkanDB's explicit permission), never automated scraping.
2. `mock_data/` stays gitignored local material (raw API dumps, never commit `event-stats.payload`).