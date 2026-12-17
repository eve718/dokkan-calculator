const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const sandbox = {
    console,
    document: { getElementById: () => null, createElement: () => ({}) },
    window: {},
    sessionStorage: { getItem: () => null, setItem: () => {} },
    setTimeout: () => 0,
};
sandbox.window = sandbox;
vm.createContext(sandbox);

sandbox.documentStub = sandbox.document;
sandbox.makeEl = (tag) => ({ tagName: tag, appendChild: () => {}, style: {}, classList: { add: () => {} } });

for (const f of ['js/config.js', 'js/utilities.js', 'js/data.js', 'js/formulas.js', 'js/damage-formulas.js', 'js/character-panel.js', 'js/benchmarks.js', 'js/calculator.js', 'js/navigation.js', 'js/enemies-page.js', 'js/damage-calculator-page.js']) {
    try { vm.runInContext(read(f), sandbox, { filename: f }); } catch (e) {}
}

vm.runInContext(`
    const events = gameData.events || [];

    const getFinalBoss = (stage) => {
        const battles = stage.battles && stage.battles.length ? stage.battles : [{ phases: stage.phases || [] }];
        const battle = battles[battles.length - 1];
        if (!battle) return null;
        return { phases: battle.phases || [] };
    };

    const getMaxAttack = (enemy, inputs) => {
        let maxAtk = 0;
        try {
            const res = calculateEnemyATK(enemy.formula, inputs);
            for (const [k, v] of Object.entries(res))
                if (k !== '_labels' && typeof v === 'number' && v > maxAtk) maxAtk = v;
        } catch(e) {}
        return maxAtk;
    };

    const getStandardInputs = (phase, enemy) => {
        const defaults = {};
        let defs = [];
        try { defs = getBossInputDefinitions({ phase, enemy }); } catch(e) {}
        if (!defs.length) defs = [...(phase.globalInputs || []), ...(enemy.inputs || [])];
        for (const inp of defs) if (inp && inp.id) defaults[inp.id] = inp.default ?? 0;
        return defaults;
    };

    const getFullInputs = (phase, enemy) => {
        try { return findFullPassiveInputs({ phase, enemy }); }
        catch(e) { return getStandardInputs(phase, enemy); }
    };

    const fmt = n => Math.round(n).toLocaleString('en-US');
    const C = 1;
    const WINDOW_STEP = 5;

    const bossMetric = (phase, enemy) => {
        const a = getMaxAttack(enemy, getStandardInputs(phase, enemy));
        const b = getMaxAttack(enemy, getFullInputs(phase, enemy));
        const m = b > 0 ? a + C * a * (b - a) / b : a;
        return { a, b, m };
    };

    const allKeys = [];
    for (const t of ['STR','PHY','INT','TEQ','AGL'])
        for (const c of ['Super','Extreme'])
            allKeys.push(t + '_' + c);

    // Newest → oldest list of every final boss (highest-m enemy across the last battle's phases).
    const bosses = [];
    // Every enemy of the last battle of each stage (used for type×class picks and top damage).
    const candidates = [];
    for (let ei = events.length - 1; ei >= 0; ei--) {
        const event = events[ei];
        const stages = (event.stages || []).filter(s => s.visible !== false);
        for (let si = stages.length - 1; si >= 0; si--) {
            const stage = stages[si];
            const bd = getFinalBoss(stage);
            if (!bd || !bd.phases.length) continue;
            let enemy = null;
            let chosenMetric = null;
            const stageCandidates = [];
            for (const phase of bd.phases) {
                for (const candidate of phase.enemies || []) {
                    if (!candidate || !candidate.id) continue;
                    const metric = bossMetric(phase, candidate);
                    if (!enemy || metric.m > chosenMetric.m) {
                        enemy = candidate;
                        chosenMetric = metric;
                    }
                    const info = getEnemyInfoFromIcon(candidate.typeIcon);
                    const key = (info && info.type && info.class) ? info.type + '_' + info.class : null;
                    if (key) {
                        stageCandidates.push({
                            eventIndex: ei,
                            eventName:  event.name,
                            stageName:  stage.name,
                            enemyName:  candidate.name,
                            info, key,
                            a: metric.a, b: metric.b, m: metric.m
                        });
                    }
                }
            }
            if (!enemy) continue;
            const info = getEnemyInfoFromIcon(enemy.typeIcon);
            const key = (info && info.type && info.class) ? info.type + '_' + info.class : null;
            const { a, b, m } = chosenMetric;
            bosses.push({
                eventIndex: ei,
                eventName:  event.name,
                stageName:  stage.name,
                enemyName:  enemy.name,
                info, key, a, b, m
            });
            stageCandidates.sort((p, q) => q.m - p.m);
            for (const item of stageCandidates) candidates.push(item);
        }
    }

    // Average of per-boss metric over the last N events, cached.
    const avgCache = new Map();
    const avgFor = (N) => {
        if (avgCache.has(N)) return avgCache.get(N);
        const cutoff = events.length - N;
        let s = 0, c = 0;
        for (const x of bosses) {
            if (x.eventIndex < cutoff) continue;
            if (x.m > 0) { s += x.m; c++; }
        }
        const v = c > 0 ? s / c : 0;
        avgCache.set(N, v);
        return v;
    };

    // Per-key selection with growing window.
    const byKey = {};
    let N = WINDOW_STEP;
    while (true) {
        const unfound = allKeys.filter(k => !byKey[k]);
        if (unfound.length === 0) break;

        const avg = avgFor(N);
        for (const k of unfound) {
            for (const x of candidates) {
                if (x.key !== k) continue;
                if (x.m > avg) {
                    byKey[k] = {
                        name: x.enemyName, type: x.info.type, class: x.info.class,
                        event: x.eventName, stage: x.stageName,
                        a: x.a, b: x.b, m: x.m,
                        threshold: Math.round(avg), window: N, fallback: false
                    };
                    break;
                }
            }
        }

        if (allKeys.every(k => byKey[k])) break;
        if (N >= events.length) break;
        N += WINDOW_STEP;
    }

    // ── Fallback: any key still missing gets the boss of that type/class
    //    with the highest per-boss metric across ALL events. ─────────────
    for (const k of allKeys) {
        if (byKey[k]) continue;
        let best = null;
        for (const x of candidates) {
            if (x.key !== k) continue;
            if (!best || x.m > best.m) best = x;
        }
        if (best) {
            byKey[k] = {
                name: best.enemyName, type: best.info.type, class: best.info.class,
                event: best.eventName, stage: best.stageName,
                a: best.a, b: best.b, m: best.m,
                threshold: null, window: null, fallback: true
            };
        }
    }

    // ── Report ──────────────────────────────────────────────────────────
    console.log('── Per-combination picks ──');
    for (const k of allKeys) {
        const x = byKey[k];
        if (!x) { console.log(k + ': (no boss of this type/class found)'); continue; }
        const tag = x.fallback
            ? ' | FALLBACK: highest m across all events'
            : ' | avg=' + x.threshold + ' (last ' + x.window + ')';
        console.log(
            k + ': ' + x.name +
            ' | a=' + fmt(x.a) +
            ' | b=' + fmt(x.b) +
            ' | m=' + fmt(x.m) +
            tag +
            ' | ' + x.event + ' / ' + x.stage
        );
    }

    const missing = allKeys.filter(k => !byKey[k]);
    if (missing.length) console.log('\\nNo boss of these type/class exists at all: ' + missing.join(', '));

    // ── Top 5 (any type/class) against the last-5-events average ────────
    const baseAvg = avgFor(WINDOW_STEP);
    const topCandidates = candidates.filter(x => x.m > baseAvg);
    topCandidates.sort((p, q) => q.m - p.m);

    console.log('\\n── Top 5 bosses by per-boss weighted metric (any type/class, > last-5 avg) ──');
    topCandidates.slice(0, 5).forEach((x, i) => {
        const t = (x.info && x.info.type)  || '?';
        const c = (x.info && x.info.class) || '?';
        console.log(
            '#' + (i + 1) + ': ' + x.enemyName + ' [' + t + '/' + c + ']' +
            ' | a=' + fmt(x.a) +
            ' | b=' + fmt(x.b) +
            ' | m=' + fmt(x.m) +
            ' | ' + x.eventName + ' / ' + x.stageName
        );
    });
`, sandbox);