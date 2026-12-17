// Verifies the obfuscated production bundle (dist/) behaves like the sources:
//  (a) getBenchmarkDefeatedEnemyIds() detects the same defeated-able enemies in
//      both builds — the old source scan broke on the obfuscated formulas,
//  (b) the Boss Benchmarks lists (Recent Events / Highest Damage Bosses) are
//      identical between js/ and dist/,
//  (c) the benchmark card that uses defeated enemies exposes its toggle in the
//      production build too (Vegeta -> Dende).
// Loads the REAL app modules against a minimal DOM stub — no dependencies.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

let failures = 0;
function check(name, fn) {
    try {
        const detail = fn();
        console.log(`PASS  ${name}`);
        if (detail) console.log(`      (${detail})`);
    } catch (error) {
        failures++;
        console.log(`FAIL  ${name}\n      ${error.message}`);
    }
}
function assert(condition, message) { if (!condition) throw new Error(message || 'assertion failed'); }

function makeSandbox() {
    const noop = () => {};
    const sandbox = {
        console,
        window: {},
        document: {
            addEventListener: noop,
            getElementById: () => null,
            querySelector: () => null,
            querySelectorAll: () => [],
            createElement: () => ({ style: {}, appendChild: noop, classList: { add: noop, remove: noop, toggle: noop } }),
        },
        sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
        localStorage: { getItem: () => null, setItem: noop },
        navigator: { clipboard: { writeText: async () => {} } },
        setTimeout: () => 0,
        clearTimeout: noop,
        requestAnimationFrame: () => 0,
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    return sandbox;
}

function loadApp(dataFile, formulasFile) {
    const sandbox = makeSandbox();
    const files = ['js/config.js', 'js/utilities.js', dataFile, formulasFile,
        'js/damage-formulas.js', 'js/character-panel.js', 'js/benchmarks.js', 'js/calculator.js', 'js/navigation.js', 'js/enemies-page.js', 'js/damage-calculator-page.js'];
    for (const file of files) {
        vm.runInContext(read(file), sandbox, { filename: file });
    }
    return sandbox;
}

// Formula id -> ids of the phase enemies whose "defeated" flag changes it.
// Ground truth from the editable formulas (js/formulas.js).
const EXPECTED_DEFEATED = {
    '1722001511': ['1722001512'],
    '1722002511': ['1722002512'],
    '17490025311': ['17490025312', '17490025313'],
    '1752001511': ['1752001512', '1752001513'],
    '1752001512': ['1752001511', '1752001513'],
    '1752001513': ['1752001511', '1752001512'],
    '17690015513': ['17690015514'],
    '17690025612': ['17690025611'],
    '17690025613': ['17690025611'],
    '17690025614': ['17690025611'],
    '17690025615': ['17690025611'],
    '176900251011': ['176900251014'],
    '176900251012': ['176900251014'],
    '176900251013': ['176900251014'],
    '176900251021': ['176900251024'],
    '176900251022': ['176900251024'],
    '176900251023': ['176900251024'],
    '17690045212': ['17690045211'],
    '17690045912': ['17690045911', '17690045913', '17690045914'],
    '17690045913': ['17690045911'],
    '17690045914': ['17690045911'],
};

function detectDefeated(sandbox) {
    sandbox.__expectedFormulas = Object.keys(EXPECTED_DEFEATED);
    return vm.runInContext(`(() => {
        const found = {};
        for (const event of gameData.events || []) {
            for (const stage of event.stages || []) {
                const battles = (stage.battles && stage.battles.length) ? stage.battles : [{ phases: stage.phases || [] }];
                for (const battle of battles) {
                    for (const phase of battle.phases || []) {
                        for (const enemy of phase.enemies || []) {
                            if (!__expectedFormulas.includes(enemy.formula)) continue;
                            found[enemy.formula] = getBenchmarkDefeatedEnemyIds({ phase, enemy }).map(item => item.id);
                        }
                    }
                }
            }
        }
        return found;
    })()`, sandbox);
}

function benchmarkLists(sandbox) {
    return vm.runInContext(`({
        top: getHighestDamageBosses().map(entry => entry.enemy.id),
        recent: getRecentBossEntries().map(entry => entry.enemy.id),
        recentToggles: getRecentBossEntries().map(entry => ({
            enemy: entry.enemy.id,
            defeated: getBenchmarkDefeatedEnemyIds(entry).map(item => item.id),
        })),
    })`, sandbox);
}

function compareDetected(found, label) {
    const problems = [];
    for (const [formulaId, expectedIds] of Object.entries(EXPECTED_DEFEATED)) {
        if (!found[formulaId]) {
            problems.push(`${formulaId}: not detected`);
        } else if (JSON.stringify(found[formulaId]) !== JSON.stringify(expectedIds)) {
            problems.push(`${formulaId}: got ${JSON.stringify(found[formulaId])}, expected ${JSON.stringify(expectedIds)}`);
        }
    }
    const unexpected = Object.keys(found).filter(id => !EXPECTED_DEFEATED[id]);
    if (unexpected.length) problems.push(`unexpected detections: ${unexpected.join(', ')}`);
    assert(problems.length === 0, `${label}: ${problems.slice(0, 5).join(' | ')}${problems.length > 5 ? ` (+${problems.length - 5})` : ''}`);
    return `${Object.keys(EXPECTED_DEFEATED).length} formulas match`;
}

const dev = loadApp('js/data.js', 'js/formulas.js');
const dist = loadApp('dist/data-obfuscated.js', 'dist/formulas-obfuscated.js');

const devDetected = detectDefeated(dev);
const distDetected = detectDefeated(dist);

check('dev: defeated-able enemies match the expected map', () => compareDetected(devDetected, 'dev'));
check('dist (obfuscated): defeated-able enemies match the expected map', () => compareDetected(distDetected, 'dist'));

check('dist: benchmark lists match the dev build', () => {
    const devLists = benchmarkLists(dev);
    const distLists = benchmarkLists(dist);
    assert(JSON.stringify(devLists.top) === JSON.stringify(distLists.top), 'Highest Damage Bosses differ');
    assert(JSON.stringify(devLists.recent) === JSON.stringify(distLists.recent), 'Recent Events differ');
    return `${distLists.recent.length} recent + ${distLists.top.length} top entries`;
});

check('dist: benchmark card exposes its defeated toggle (Vegeta -> Dende)', () => {
    const distLists = benchmarkLists(dist);
    const card = distLists.recentToggles.find(item => item.enemy === '176900251021');
    assert(card, 'Vegeta card not found in Recent Events');
    assert(card.defeated.includes('176900251024'), `toggle missing, got ${JSON.stringify(card.defeated)}`);
    return `Vegeta toggles: ${card.defeated.join(', ')}`;
});

if (failures) {
    console.log(`\n${failures} check(s) failed`);
    process.exit(1);
}
console.log('\nAll dist checks passed');
