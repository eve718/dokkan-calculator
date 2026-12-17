/**
 * Boss Benchmarks Module
 *
 * Ranks final bosses of every visible stage and renders the editable
 * benchmark cards of the standalone Damage Calculator ("Recent Events" and
 * "Highest Damage Bosses"). Split out of navigation.js; functions here call
 * helpers from config/data/formulas/damage-formulas/calculator and the DOM
 * builders in navigation.js at call time (classic scripts share globals).
 */
// ── Boss benchmarks ─────────────────────────────────────────────────────────
// Mirrors scripts/find-max-bosses.js:
//   • final boss = enemy with the highest weighted metric m across all phases
//     of the last battle of a stage (phase order does not matter),
//   • metric m = a + C·a·(b − a)/b, where a = highest attack with default
//     passives and b = highest attack with worst-case passives,
//   • "Recent Events": per type/class, the newest enemy of the last battle
//     (any phase) whose m beats the last-N-events average of stage samples
//     (N grows by 5), else the key's best m,
//   • "Highest Damage Bosses": the 5 highest-m enemy candidates above the
//     last-5-events average of stage samples.
const BENCHMARK_TYPES = ['STR', 'PHY', 'INT', 'TEQ', 'AGL'];
const BENCHMARK_CLASSES = ['Super', 'Extreme'];
const BENCHMARK_WINDOW_STEP = 5;
const BENCHMARK_WEIGHT = 1;      // the script's C constant

function getBenchmarkKeys() {
    return BENCHMARK_TYPES.flatMap(type => BENCHMARK_CLASSES.map(cls => `${type}_${cls}`));
}

/**
 * Every enemy of every phase of the stage's last battle, with its type/class
 * and benchmark metric. Cached per stage object so both the stage-boss sample
 * and the type×class candidate pool reuse the same expensive passive search.
 */
function getStageLastBattleEnemies(stage) {
    if (!stage) return [];
    if (benchmarkStageEnemyCache.has(stage)) return benchmarkStageEnemyCache.get(stage);

    const battles = stage.battles && stage.battles.length
        ? stage.battles
        : [{ id: 'legacy-battle', name: 'Battle', phases: stage.phases || [] }];
    const battle = Array.isArray(battles) ? battles[battles.length - 1] : null;
    const rows = [];

    if (battle && Array.isArray(battle.phases)) {
        battle.phases.forEach(phase => {
            ((phase && phase.enemies) || []).forEach(enemy => {
                if (!enemy || !enemy.id) return;
                const info = getEnemyInfoFromIcon(enemy.typeIcon);
                const key = info.type && info.class ? `${info.type}_${info.class}` : null;
                const standardInputs = getBenchmarkStandardInputs(phase, enemy);
                const fullInputs = getBenchmarkFullInputs(phase, enemy);
                const metric = getBenchmarkMetric(enemy, standardInputs, fullInputs);
                rows.push({ battle, phase, enemy, info, key, standardInputs, fullInputs, metric });
            });
        });
    }

    benchmarkStageEnemyCache.set(stage, rows);
    return rows;
}

/**
 * Stage sample ("final boss"): the enemy with the highest weighted metric m
 * across all phases of the last battle. Used for the event averages and the
 * "Highest Damage Bosses" ranking.
 */
function getStageFinalBoss(stage) {
    const rows = getStageLastBattleEnemies(stage);
    if (!rows.length) return null;
    return rows.reduce((best, row) => (row.metric.m > best.metric.m ? row : best), rows[0]);
}

/**
 * Enemy candidate pool for "Recent Events" and "Highest Damage Bosses": every
 * enemy of the last battle of every visible stage, newest event first. Within
 * a stage the enemies are ordered by descending m so the highest-m enemy of a
 * given type/class is always preferred. The stage sample (`getStageFinalBoss`)
 * is used only for the last-N-events average thresholds.
 */
function getAllBenchmarkEnemyCandidates() {
    if (benchmarkEnemyCandidateCache) return benchmarkEnemyCandidateCache;
    const events = gameData.events || [];
    const candidates = [];

    for (let eventIndex = events.length - 1; eventIndex >= 0; eventIndex--) {
        const event = events[eventIndex];
        const stages = (event.stages || []).filter(stage => stage.visible !== false);
        for (let i = stages.length - 1; i >= 0; i--) {
            const stage = stages[i];
            getStageLastBattleEnemies(stage)
                .filter(row => row.key)
                .slice()
                .sort((first, second) => second.metric.m - first.metric.m)
                .forEach(row => {
                    candidates.push({
                        event,
                        stage,
                        battle: row.battle,
                        phase: row.phase,
                        enemy: row.enemy,
                        type: row.info.type,
                        class: row.info.class,
                        key: row.key,
                        eventIndex,
                        standardInputs: row.standardInputs,
                        fullInputs: row.fullInputs,
                        a: row.metric.a,
                        b: row.metric.b,
                        m: row.metric.m,
                    });
                });
        }
    }

    benchmarkEnemyCandidateCache = candidates;
    return candidates;
}

/** Highest ATK value an enemy formula reaches with the given passive inputs. */
function getBenchmarkMaxAttack(enemy, inputs) {
    const results = calculateEnemyATK(enemy.formula, inputs);
    return Object.entries(results || {}).reduce((max, [id, value]) =>
        id === '_labels' || typeof value !== 'number' ? max : Math.max(max, value), 0);
}

function getBenchmarkStandardInputs(phase, enemy) {
    const inputs = {};
    getBossInputDefinitions({ phase, enemy }).forEach(input => {
        if (input && input.id) inputs[input.id] = input.default ?? 0;
    });
    return inputs;
}

function getBenchmarkFullInputs(phase, enemy) {
    try {
        return findFullPassiveInputs({ phase, enemy });
    } catch (err) {
        return getBenchmarkStandardInputs(phase, enemy);
    }
}

/** a / b / m of one final boss (same weighting as the script). */
function getBenchmarkMetric(enemy, standardInputs, fullInputs) {
    const a = getBenchmarkMaxAttack(enemy, standardInputs);
    const b = getBenchmarkMaxAttack(enemy, fullInputs);
    return { a, b, m: b > 0 ? a + BENCHMARK_WEIGHT * a * (b - a) / b : a };
}

let benchmarkBossCache = null;
const benchmarkStageEnemyCache = new Map();
let benchmarkEnemyCandidateCache = null;

/**
 * Every final boss of every visible stage, newest event first, with the inputs
 * and metric it takes to rank it. Cached: the worst-case passive search runs
 * once per boss and the data never changes while the app is running.
 * @returns {Array<Object>} full boss entries (event/stage/battle/phase/enemy) + a/b/m
 */
function getAllBenchmarkBosses() {
    if (benchmarkBossCache) return benchmarkBossCache;
    const events = gameData.events || [];
    const bosses = [];

    for (let eventIndex = events.length - 1; eventIndex >= 0; eventIndex--) {
        const event = events[eventIndex];
        const stages = (event.stages || []).filter(stage => stage.visible !== false);
        for (let i = stages.length - 1; i >= 0; i--) {
            const stage = stages[i];
            const finalBoss = getStageFinalBoss(stage);
            if (!finalBoss || !finalBoss.enemy) continue;
            const info = getEnemyInfoFromIcon(finalBoss.enemy.typeIcon);
            const { standardInputs, fullInputs, metric } = finalBoss;
            bosses.push({
                event,
                stage,
                battle: finalBoss.battle,
                phase: finalBoss.phase,
                enemy: finalBoss.enemy,
                type: info.type,
                class: info.class,
                key: info.type && info.class ? `${info.type}_${info.class}` : null,
                eventIndex,
                standardInputs,
                fullInputs,
                a: metric.a,
                b: metric.b,
                m: metric.m,
            });
        }
    }

    benchmarkBossCache = bosses;
    return bosses;
}

/** Average metric over the last `size` events (same cutoff as the script). */
function getBenchmarkAverage(bosses, eventCount, size) {
    const cutoff = eventCount - size;
    let sum = 0;
    let count = 0;
    for (const boss of bosses) {
        if (boss.eventIndex < cutoff || boss.m <= 0) continue;
        sum += boss.m;
        count++;
    }
    return count ? sum / count : 0;
}

/**
 * "Recent Events" picks: per type/class, the newest final boss whose metric
 * beats the average of the last N events (N grows by 5 until every type/class
 * is covered), falling back to the strongest boss of that type/class.
 * @returns {Array<Object>} boss entries in type/class order
 */
function getRecentBossEntries() {
    // Thresholds use the per-stage sample (one boss per stage); type/class
    // picks search every enemy of the last battle of each stage.
    const bosses = getAllBenchmarkBosses();
    const candidates = getAllBenchmarkEnemyCandidates();
    const eventCount = (gameData.events || []).length;
    const keys = getBenchmarkKeys();
    const picked = new Map();
    const maxWindow = Math.max(BENCHMARK_WINDOW_STEP,
        Math.ceil(eventCount / BENCHMARK_WINDOW_STEP) * BENCHMARK_WINDOW_STEP);

    for (let size = BENCHMARK_WINDOW_STEP; size <= maxWindow; size += BENCHMARK_WINDOW_STEP) {
        const threshold = getBenchmarkAverage(bosses, eventCount, size);
        for (const key of keys) {
            if (picked.has(key)) continue;
            const boss = candidates.find(item => item.key === key && item.m > threshold);
            if (boss) picked.set(key, boss);
        }
        if (keys.every(key => picked.has(key))) break;
    }

    // Fallback: the strongest enemy of that type/class across every event.
    for (const key of keys) {
        if (picked.has(key)) continue;
        let best = null;
        for (const boss of candidates) {
            if (boss.key !== key) continue;
            if (!best || boss.m > best.m) best = boss;
        }
        if (best) picked.set(key, best);
    }

    return keys.map(key => picked.get(key)).filter(Boolean);
}

/**
 * "Highest Damage Bosses": the hardest-hitting enemies across the last battles
 * of all stages (all enemy candidates, not just the stage sample) — ranked by
 * metric m and filtered to those above the last-5-events average.
 * @param {number} [limit] - How many bosses to return (default 5)
 * @returns {Array<Object>} boss entries, strongest first
 */
function getHighestDamageBosses(limit = 5) {
    const bosses = getAllBenchmarkBosses();
    const candidates = getAllBenchmarkEnemyCandidates();
    const eventCount = (gameData.events || []).length;
    const threshold = getBenchmarkAverage(bosses, eventCount, BENCHMARK_WINDOW_STEP);
    return candidates
        .filter(boss => boss.m > threshold)
        .sort((first, second) => second.m - first.m)
        .slice(0, limit);
}

/**
 * Remembered state of the standalone Damage Calculator page, so that leaving it
 * (e.g. opening a benchmark boss' phase through its image) and coming back
 * restores exactly what the user left behind:
 *   • mode            → last active top-level mode ("manual" | "benchmarks")
 *   • benchmarkSection→ last active sub-section ("recent" | "top")
 *   • benchmarkInputs → edited boss inputs of the benchmark cards, keyed by DOM id
 *   • benchmarkDefeated → benchmark "defeated" toggles, keyed by enemy id
 * Lives for the whole session (module scope), never reset by a re-render.
 */
const damageCalculatorSession = {
    mode: 'manual',
    benchmarkSection: null,
    benchmarkInputs: {},
    benchmarkDefeated: {},
};

const DAMAGE_CALC_SESSION_KEY = 'dokkan_dc_session';

/** Persist the calculator session so it survives navigation across HTML pages. */
function saveDamageCalculatorSession() {
    try {
        if (typeof sessionStorage === 'undefined') return;
        sessionStorage.setItem(DAMAGE_CALC_SESSION_KEY, JSON.stringify(damageCalculatorSession));
    } catch (error) { /* ignore storage errors */ }
}

/** Restore the calculator session saved during this browser session. */
function loadDamageCalculatorSession() {
    try {
        if (typeof sessionStorage === 'undefined') return;
        const raw = sessionStorage.getItem(DAMAGE_CALC_SESSION_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (!saved || typeof saved !== 'object') return;
        if (saved.mode === 'manual' || saved.mode === 'benchmarks') damageCalculatorSession.mode = saved.mode;
        if (saved.benchmarkSection) damageCalculatorSession.benchmarkSection = saved.benchmarkSection;
        if (saved.benchmarkInputs && typeof saved.benchmarkInputs === 'object') damageCalculatorSession.benchmarkInputs = saved.benchmarkInputs;
        if (saved.benchmarkDefeated && typeof saved.benchmarkDefeated === 'object') damageCalculatorSession.benchmarkDefeated = saved.benchmarkDefeated;
    } catch (error) { /* ignore invalid session data */ }
}

loadDamageCalculatorSession();

/** Store one edited benchmark input value (called on every input/change). */
function rememberBenchmarkInput(element) {
    if (!element || !element.id) return;
    damageCalculatorSession.benchmarkInputs[element.id] = {
        type: element.type,
        value: element.type === 'checkbox' ? element.checked : element.value,
    };
    saveDamageCalculatorSession();
}

/**
 * Re-apply the remembered values of every input inside a benchmark card.
 * @param {HTMLElement} scope - The card (or any container) to restore
 */
function restoreBenchmarkInputs(scope) {
    if (!scope) return;
    scope.querySelectorAll('input').forEach(element => {
        if (!element.id) return;
        let saved = damageCalculatorSession.benchmarkInputs[element.id];
        if (!saved && scope.__benchmarkEntry && scope.__benchmarkEntry.phase.globalInputs && element.type === 'checkbox') {
            const inputId = (element.dataset && element.dataset.inputId)
                || String(element.id).split('_').slice(1).join('_');
            const globalInput = scope.__benchmarkEntry.phase.globalInputs.find(candidate => candidate.id === inputId);
            if (globalInput && globalInput.type === 'checkbox') {
                saved = { type: 'checkbox', value: globalInput.default === true };
            }
        }
        if (!saved) return;
        if (element.type === 'checkbox') element.checked = saved.value === true;
        else element.value = saved.value;
    });
}

function getPassiveCandidates(input) {
    if (input.type === 'checkbox') return [false, true];
    if (input.type === 'select' && Array.isArray(input.options)) return [...input.options];
    const values = new Set([input.default ?? 0]);
    if (input.min !== undefined) values.add(input.min);
    if (input.max !== undefined && isFinite(input.max)) values.add(input.max);
    return [...values];
}

function getAttackScore(results) {
    return Object.entries(results || {}).reduce((total, [id, value]) => {
        return id === '_labels' || typeof value !== 'number' ? total : total + Math.max(0, value);
    }, 0);
}

function findFullPassiveInputs(entry) {
    const definitions = getBossInputDefinitions(entry);
    const inputs = {};
    definitions.forEach(input => { inputs[input.id] = input.default ?? (input.type === 'checkbox' ? false : 0); });

    const candidates = definitions.map(input => ({ input, values: getPassiveCandidates(input) }));
    const combinations = candidates.reduce((total, item) => total * item.values.length, 1);
    let bestScore = -1;
    let bestInputs = { ...inputs };
    const evaluate = trial => {
        const score = getAttackScore(calculateEnemyATK(entry.enemy.formula, trial));
        if (score > bestScore) {
            bestScore = score;
            bestInputs = { ...trial };
        }
    };

    if (combinations <= 4096) {
        const visit = (index, trial) => {
            if (index === candidates.length) {
                evaluate(trial);
                return;
            }
            const { input, values } = candidates[index];
            values.forEach(value => visit(index + 1, { ...trial, [input.id]: value }));
        };
        visit(0, inputs);
        return bestInputs;
    }

    // Coordinate search keeps larger presets deterministic without a
    // combinatorial explosion for phases with many independent inputs.
    bestScore = getAttackScore(calculateEnemyATK(entry.enemy.formula, inputs));
    let improved = true;
    while (improved) {
        improved = false;
        for (const input of definitions) {
            let bestValue = inputs[input.id];
            for (const candidate of getPassiveCandidates(input)) {
                const trial = { ...inputs, [input.id]: candidate };
                const score = getAttackScore(calculateEnemyATK(entry.enemy.formula, trial));
                if (score > bestScore) {
                    bestScore = score;
                    bestValue = candidate;
                    improved = true;
                }
            }
            inputs[input.id] = bestValue;
        }
    }
    return inputs;
}

function getBossInputDefinitions(entry) {
    const definitions = [];
    const seen = new Set();
    for (const input of [...(entry.phase?.globalInputs || []), ...(entry.enemy.inputs || [])]) {
        if (input?.id && !seen.has(input.id)) {
            seen.add(input.id);
            definitions.push(input);
        }
    }
    return definitions;
}

function readBossInputs(entry, scope, overrides = {}) {
    return { ...collectEnemyInputValues(entry.enemy, scope), ...overrides };
}

function calculateBossDamage(entry, scope, characterInputs, overrides = {}) {
    const enemyAttackResults = calculateEnemyATK(entry.enemy.formula, readBossInputs(entry, scope, overrides));
    const enemyInfo = getEnemyInfoFromIcon(entry.enemy.typeIcon);
    const enemyProperties = { enemy_type: enemyInfo.type, enemy_class: enemyInfo.class };
    for (const output of entry.enemy.outputs || []) {
        if (!output || !output.id) continue;
        const mods = getOutputDefModifiers(output, enemyAttackResults._mods?.[output.id] || null);
        if (mods.defIgnore > 0) enemyProperties[output.id + '_def_ignore'] = mods.defIgnore;
        if (mods.defLower > 0) enemyProperties[output.id + '_def_lower'] = mods.defLower;
    }
    const formula = getDamageTakenFormula(entry.enemy.formula);
    const damageResults = formula ? formula({ characterInputs, enemyAttackResults, enemyProperties }) : {};
    return { enemyAttackResults, damageResults };
}

function createBossMeta(entry) {
    const meta = document.createElement('p');
    meta.className = 'dc-boss-meta';
    const path = [entry.event.name, entry.stage.name];
    if ((entry.stage.battles || []).length > 1) path.push(entry.battle.name);
    path.push(entry.phase.name);
    meta.textContent = path.join(' / ');
    return meta;
}

function createBossPhaseLink(entry) {
    const link = document.createElement('a');
    // One-way link to the enemies page: the event phase opens with its OWN
    // state and never adopts (or feeds back) the benchmark-card edits. The
    // Benchmark session is remembered in sessionStorage (dokkan_dc_session).
    link.href = buildPageUrl('enemies', entry.event.id, entry.stage.id, entry.battle.id, entry.phase.id);
    link.className = 'dc-boss-image-link';
    link.title = `Open ${entry.phase.name}`;
    link.setAttribute('aria-label', `Open ${entry.enemy.name} in ${entry.phase.name}`);
    return link;
}

/**
 * Damage values of one enemy attack set: a labelled row per output (used by the
 * benchmark cards).
 */
function createBossDamageValues(entry, damageResults, enemyAttackResults) {
    const values = document.createElement('div');
    values.className = 'dc-boss-damage-values';
    for (const [damageKey, value] of Object.entries(damageResults || {})) {
        const atkId = damageKey.replace(/_damage(\d*)$/, '_atk$1');
        const output = (entry.enemy.outputs || []).find(item => item.id === atkId);
        const item = document.createElement('div');
        item.className = 'dc-boss-damage-item';
        const label = document.createElement('span');
        label.textContent = enemyAttackResults?._labels?.[atkId] || output?.label || damageKey.replace(/_/g, ' ');
        const amount = document.createElement('strong');
        amount.textContent = `${formatDmgRange(value)} DMG`;
        item.appendChild(label);
        item.appendChild(amount);
        values.appendChild(item);
    }
    return values;
}

/** Damage column for a recent-boss card: header + swappable values slot. */
function createRecentDamageColumn(labelText, valuesContainer) {
    const column = document.createElement('div');
    column.className = 'dc-recent-damage-column';
    const heading = document.createElement('strong');
    heading.textContent = labelText;
    column.appendChild(heading);
    column.appendChild(valuesContainer);
    return column;
}

/** Refill a damage-values slot in place (used for live character-input updates). */
function fillBossDamageValues(slot, entry, result) {
    slot.innerHTML = '';
    slot.appendChild(createBossDamageValues(entry, result.damageResults, result.enemyAttackResults));
}

/**
 * Compact benchmark card: image + name + location, then the Standard vs Full
 * damage columns, then (only when they differ) the passive inputs that the Full
 * column maxes out.
 * @param {HTMLElement} container - Where to append the card
 * @param {Object} entry - Boss entry (event/stage/battle/phase/enemy)
 * @param {Object} standardInputs - Passive preset for the "Standard" column
 * @param {Object} fullInputs - Worst-case passive preset for the "Full" column
 * @param {Object} characterInputs - Current character stats
 * @param {Object} [options] - { rank } renders a "#n" badge (top list)
 * @returns {{ update: function(Object, Object): void }} live damage refresher
 */
function renderRecentBossCard(container, entry, standardInputs, fullInputs, characterInputs, options = {}) {
    if (options.editable) {
        return renderEditableBenchmarkCard(container, entry, characterInputs, options);
    }

    const standard = calculateBossDamage(entry, container, characterInputs, standardInputs);
    const full = calculateBossDamage(entry, container, characterInputs, fullInputs);

    const card = document.createElement('article');
    card.className = 'dc-boss-result dc-recent-result';

    const head = document.createElement('div');
    head.className = 'dc-recent-head';

    const imageLink = createBossPhaseLink(entry);
    imageLink.appendChild(createEnemyImageContainer(entry.enemy));
    head.appendChild(imageLink);

    const info = document.createElement('div');
    info.className = 'dc-recent-info';
    if (options.rank) {
        const rank = document.createElement('span');
        rank.className = 'dc-recent-rank';
        rank.textContent = `#${options.rank}`;
        info.appendChild(rank);
    }
    const heading = document.createElement('h3');
    heading.textContent = entry.enemy.name;
    info.appendChild(heading);
    info.appendChild(createBossMeta(entry));
    head.appendChild(info);
    card.appendChild(head);

    const standardValues = createBossDamageValues(entry, standard.damageResults, standard.enemyAttackResults);
    const fullValues = createBossDamageValues(entry, full.damageResults, full.enemyAttackResults);
    const columns = document.createElement('div');
    columns.className = 'dc-recent-damage-columns';
    columns.appendChild(createRecentDamageColumn('Standard', standardValues));
    columns.appendChild(createRecentDamageColumn('Full', fullValues));
    card.appendChild(columns);

    const summary = createRecentPassiveSummary(entry, standardInputs, fullInputs);
    if (summary) card.appendChild(summary);

    container.appendChild(card);

    return {
        update(nextStandard, nextFull) {
            fillBossDamageValues(standardValues, entry, nextStandard);
            fillBossDamageValues(fullValues, entry, nextFull);
        }
    };
}

/**
 * One-line summary of the passive inputs the "Full" column maxes out — only
 * the inputs whose Full value differs from the Standard default are listed, so
 * the card stays short. Returns null when nothing differs.
 */
function createRecentPassiveSummary(entry, standardInputs, fullInputs) {
    const diffs = getBossInputDefinitions(entry).filter(input => {
        const standardValue = standardInputs[input.id];
        const fullValue = fullInputs[input.id];
        return String(standardValue) !== String(fullValue);
    });
    if (!diffs.length) return null;

    const summary = document.createElement('div');
    summary.className = 'dc-recent-passive-summary';
    const label = document.createElement('span');
    label.className = 'dc-recent-passive-label';
    label.textContent = 'Full uses:';
    summary.appendChild(label);

    for (const input of diffs) {
        const chip = document.createElement('span');
        chip.className = 'dc-recent-passive-chip';
        const value = fullInputs[input.id];
        chip.textContent = input.type === 'checkbox'
            ? `${input.label} ${value ? '✓' : '✗'}`
            : `${input.label} ${value}`;
        summary.appendChild(chip);
    }
    return summary;
}

/**
 * Enemies of the phase whose "defeated" flag changes this enemy's formula.
 *
 * Detection is behavioural — the formula is evaluated over every combination
 * of the `inputs.defeated_<id>` flags — instead of parsing the function
 * source. Production ships obfuscated formulas (dist/formulas-obfuscated.js)
 * where most `defeated_*` literals are rewritten into string-array lookups, so
 * a source scan silently misses flags there. Every combination is checked
 * (not one flag at a time) because some passives only react to a group of
 * defeated allies (e.g. "when 2+ of them are defeated").
 *
 * @param {Object} entry - Boss entry ({ phase, enemy })
 * @returns {Array<{id: string, name: string}>} Defeated-able enemies of the phase
 */
function getBenchmarkDefeatedEnemyIds(entry) {
    const formula = formulaFunctions[entry.enemy.formula];
    if (typeof formula !== 'function') return [];

    const candidates = (entry.phase.enemies || [])
        .filter(enemy => enemy && enemy !== entry.enemy && enemy.id);
    if (!candidates.length) return [];

    // Formula score: sum of every numeric output (labels excluded).
    const scoreOf = inputs => {
        try {
            const results = formula(inputs) || {};
            return Object.entries(results).reduce((total, [id, value]) =>
                id === '_labels' || typeof value !== 'number' ? total : total + Math.max(0, value), 0);
        } catch (error) {
            return NaN;
        }
    };

    const presets = getDefeatedDetectionPresets(getBossInputDefinitions(entry));
    const count = candidates.length;
    const matters = new Set();
    const MAX_COMBINATION_FLAGS = 8; // caps exhaustive search at 2^8 evaluations per preset

    if (count <= MAX_COMBINATION_FLAGS) {
        for (const preset of presets) {
            const scores = new Array(1 << count);
            for (let mask = 0; mask < scores.length; mask++) {
                const inputs = { ...preset };
                for (let i = 0; i < count; i++) {
                    if (mask & (1 << i)) inputs['defeated_' + candidates[i].id] = true;
                }
                scores[mask] = scoreOf(inputs);
            }
            for (let i = 0; i < count; i++) {
                if (matters.has(i)) continue;
                for (let mask = 0; mask < scores.length; mask++) {
                    if (mask & (1 << i)) continue;
                    const without = scores[mask];
                    const withFlag = scores[mask | (1 << i)];
                    if (!Number.isNaN(without) && !Number.isNaN(withFlag) && without !== withFlag) {
                        matters.add(i);
                        break;
                    }
                }
            }
        }
    } else {
        // Too many simultaneous enemies: check the flags one at a time.
        for (const preset of presets) {
            const baseline = scoreOf(preset);
            candidates.forEach((enemy, index) => {
                if (matters.has(index)) return;
                const withFlag = scoreOf({ ...preset, ['defeated_' + enemy.id]: true });
                if (!Number.isNaN(withFlag) && withFlag !== baseline) matters.add(index);
            });
        }
    }

    return candidates
        .filter((enemy, index) => matters.has(index))
        .map(enemy => ({ id: String(enemy.id), name: enemy.name }));
}

/**
 * Input presets tried by getBenchmarkDefeatedEnemyIds(): one with the formula
 * defaults and one "maxed out" (checkboxes on, numeric inputs at their maximum,
 * debuffs kept at 0 so the attack never collapses to zero and hides a change).
 * @param {Array<Object>} definitions - Input definitions of phase + enemy
 * @returns {Array<Object>} Input value presets
 */
function getDefeatedDetectionPresets(definitions) {
    const defaults = {};
    definitions.forEach(input => {
        defaults[input.id] = input.default ?? (input.type === 'checkbox' ? false : 0);
    });

    const active = {};
    definitions.forEach(input => {
        if (input.type === 'checkbox') {
            active[input.id] = true;
        } else if (input.type === 'number' && !/_debuff/.test(input.id) && input.max !== undefined && isFinite(input.max)) {
            active[input.id] = input.max;
        } else {
            active[input.id] = defaults[input.id];
        }
    });

    return [defaults, active];
}

function renderEditableBenchmarkCard(container, entry, characterInputs, options = {}) {
    const card = document.createElement('article');
    card.className = 'dc-boss-result dc-recent-result';
    // Lets restoreBenchmarkInputs() resolve a checkbox's data default
    // (they are not remembered until the user actually toggles them).
    card.__benchmarkEntry = entry;
    const defeatedOverrides = {};

    const head = document.createElement('div');
    head.className = 'dc-recent-head';
    const imageLink = createBossPhaseLink(entry);
    imageLink.appendChild(createEnemyImageContainer(entry.enemy));
    head.appendChild(imageLink);

    const info = document.createElement('div');
    info.className = 'dc-recent-info';
    if (options.rank) {
        const rank = document.createElement('span');
        rank.className = 'dc-recent-rank';
        rank.textContent = `#${options.rank}`;
        info.appendChild(rank);
    }
    const heading = document.createElement('h3');
    heading.textContent = entry.enemy.name;
    info.appendChild(heading);
    info.appendChild(createBossMeta(entry));
    head.appendChild(info);
    card.appendChild(head);

    const inputPanel = document.createElement('div');
    inputPanel.className = 'dc-benchmark-inputs';
    const inputGroups = [];
    const cardInputDefs = [];
    let hasPanelContent = false;

    // Each benchmark card owns its own inputs: phase-wide inputs get a card-
    // specific id (phase + enemy) so two enemies of the same phase never share
    // a DOM id, and refresh() reads values directly from this card.
    const readCardInputOverrides = () => {
        const overrides = { ...defeatedOverrides };
        cardInputDefs.forEach(({ input, domId }) => {
            const element = card.querySelector(`[id="${domId}"]`);
            if (!element) return;
            if (input.type === 'checkbox') {
                overrides[input.id] = !!element.checked;
                return;
            }
            const raw = String(element.value ?? '').trim();
            if (raw === '') {
                overrides[input.id] = input.default ?? 0;
                return;
            }
            const parsed = parseNumericInput(raw);
            if (!isNaN(parsed)) overrides[input.id] = parsed;
        });
        return overrides;
    };

    const refresh = () => {
        const result = calculateBossDamage(entry, card, characterInputs, readCardInputOverrides());
        fillBossDamageValues(damageValues, entry, result);
    };

    for (const input of getBossInputDefinitions(entry)) {
        const isGlobal = (entry.phase.globalInputs || []).some(item => item.id === input.id);
        const ownerId = isGlobal ? `${entry.phase.id}__${entry.enemy.id}` : entry.enemy.id;
        const domId = AppConfig.idPatterns.input(ownerId, input.id);
        const saved = damageCalculatorSession.benchmarkInputs[domId];
        const group = createInputField(
            ownerId,
            input,
            refresh,
            saved ? saved.value : undefined
        );
        if (!group) continue;
        const element = group.querySelector(`[id="${domId}"]`);
        if (element) {
            if (element.dataset) element.dataset.inputId = input.id;
            // Persist on every interaction: number fields with bounds only call
            // their recalc callback on blur, but the value must be remembered
            // (and live-refreshed) as soon as it changes.
            const remember = () => rememberBenchmarkInput(element);
            ['input', 'change', 'blur'].forEach(type => element.addEventListener(type, remember));
            if (input.type === 'number') element.addEventListener('input', refresh);
        }
        cardInputDefs.push({ input, domId });
        inputGroups.push(group);
    }

    // Only show the "Boss inputs" heading when this boss actually has inputs.
    if (inputGroups.length > 0) {
        const inputTitle = document.createElement('strong');
        inputTitle.textContent = 'Boss inputs';
        inputPanel.appendChild(inputTitle);
        inputGroups.forEach(group => inputPanel.appendChild(group));
        hasPanelContent = true;
    }

    const defeatedEnemies = getBenchmarkDefeatedEnemyIds(entry);
    if (defeatedEnemies.length) {
        const defeatedTitle = document.createElement('strong');
        defeatedTitle.textContent = 'Defeated enemies';
        defeatedTitle.className = 'dc-benchmark-defeated-title';
        inputPanel.appendChild(defeatedTitle);
        hasPanelContent = true;
        defeatedEnemies.forEach(defeated => {
            const row = document.createElement('div');
            row.className = 'dc-benchmark-defeated-row';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.setAttribute('aria-label', `Mark ${defeated.name || `Enemy ${defeated.id}`} defeated`);
            const track = document.createElement('span');
            track.className = 'dc-benchmark-defeated-track';
            const thumb = document.createElement('span');
            thumb.className = 'dc-benchmark-defeated-thumb';
            track.appendChild(thumb);
            const text = document.createElement('span');
            text.textContent = defeated.name || `Enemy ${defeated.id}`;
            const updateToggle = checked => {
                checkbox.checked = checked;
                row.classList.toggle('is-checked', checked);
            };
            row.addEventListener('click', event => {
                if (event.target === checkbox) return;
                updateToggle(!checkbox.checked);
                checkbox.dispatchEvent(new Event('change', { bubbles: true }));
            });
            checkbox.addEventListener('click', event => event.stopPropagation());
            checkbox.addEventListener('change', () => {
                updateToggle(checkbox.checked);
                const key = 'defeated_' + defeated.id;
                if (checkbox.checked) {
                    defeatedOverrides[key] = true;
                    damageCalculatorSession.benchmarkDefeated[defeated.id] = true;
                } else {
                    delete defeatedOverrides[key];
                    delete damageCalculatorSession.benchmarkDefeated[defeated.id];
                }
                saveDamageCalculatorSession();
                refresh();
            });
            // Restore the toggle to its remembered position
            if (damageCalculatorSession.benchmarkDefeated[defeated.id]) {
                updateToggle(true);
                defeatedOverrides['defeated_' + defeated.id] = true;
            }
            row.appendChild(checkbox);
            row.appendChild(track);
            row.appendChild(text);
            inputPanel.appendChild(row);
        });
    }
    if (hasPanelContent) card.appendChild(inputPanel);

    // Re-apply every remembered edit of this card (boss inputs + defeated
    // toggles) before the damage is computed, so the card comes back exactly as
    // the user left it when they visited an event phase and returned.
    restoreBenchmarkInputs(card);

    const damageResult = calculateBossDamage(entry, card, characterInputs, readCardInputOverrides());
    const damageValues = createBossDamageValues(entry, damageResult.damageResults, damageResult.enemyAttackResults);
    const damageSlot = createRecentDamageColumn(
        'Damage received',
        damageValues
    );
    card.appendChild(damageSlot);
    container.appendChild(card);

    card.refresh = nextCharacterInputs => {
        characterInputs = nextCharacterInputs;
        refresh();
    };
    return card;
}
