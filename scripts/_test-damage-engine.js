// Verifies the shared damage engine and the domain rules:
//  (a) effective DEF = baseDEF / (1 + stacked%) * (1 + stacked% - defLower%)
//  (b) crits multiply the PRE-crit ATK by 1.5 inside the engine
//  (c) the event damage formula and the standalone Damage Calculator return the
//      same numbers for every type/class/character combination and scenario
//  (d) event formulas return pre-crit ATK for crit outputs (x1.5 is NOT baked in)
// Loads the REAL app modules in vm sandboxes — no dependencies.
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
function approx(actual, expected, message) {
    assert(Math.abs(actual - expected) < 1e-6, `${message || 'values differ'}: got ${actual}, expected ${expected}`);
}

const engine = { console }; vm.createContext(engine);
vm.runInContext(read('js/damage-formulas.js'), engine, { filename: 'js/damage-formulas.js' });
vm.runInContext(read('js/calculator.js'), engine, { filename: 'js/calculator.js' });
const { getEffectiveDefense, computeAttackDamage, createDefaultDamageFormula, calculateStandaloneDamage, getOutputDefModifiers } =
    vm.runInContext('({ getEffectiveDefense, computeAttackDamage, createDefaultDamageFormula, calculateStandaloneDamage, getOutputDefModifiers })', engine);

check('shared effective DEF uses baseDEF / (1+s) * (1+s-d)', () => {
    approx(getEffectiveDefense(1000, 0, 0), 1000, 'no mods');
    approx(getEffectiveDefense(1000, 0, 40), 600, 'lower 40%');
    approx(getEffectiveDefense(1000, 100, 0), 1000, 'stacked only cancels out');
    approx(getEffectiveDefense(1000, 100, 40), 800, 'stacked 100% + lower 40%');
    approx(getEffectiveDefense(1000, 50, 25), 1000 / 1.5 * 1.25, 'stacked 50% + lower 25%');
    return '1000, s=100, d=40 -> 800';
});

check('crit multiplies pre-crit ATK by 1.5 inside the engine', () => {
    const atk = 5000000;
    const plain = computeAttackDamage({ atk, relation: 'neutral', sameClass: true, effectiveDEF: 1000 });
    const crit = computeAttackDamage({ atk, relation: 'neutral', sameClass: true, isCrit: true, defIgnorePct: 70, effectiveDEF: 1000 });
    approx(plain, 4999000, 'non-crit');
    approx(crit, 7499700, 'crit (ATK x1.5 - DEF x0.3)');
    return '5,000,000 -> 4,999,000 | crit 7,499,700';
});

check('event engine and standalone DC match across all type/class combos', () => {
    const TYPES = ['STR', 'PHY', 'INT', 'TEQ', 'AGL'];
    const CLASSES = ['Super', 'Extreme'];
    const ATK = 5000000;
    const scenarios = [
        { name: 'plain', baseDEF: 1000 },
        { name: 'reduction+boost', baseDEF: 2500, dmgReductionPct: 30, typeDefBoostLv: 3 },
        { name: 'stacked+lower', baseDEF: 1000, stackedDefPct: 100, defLowerPct: 40 },
        { name: 'crit 70%', baseDEF: 1000, isCrit: true, defIgnorePct: 70 },
        { name: 'crit+stacked+lower', baseDEF: 1000, stackedDefPct: 100, defLowerPct: 40, isCrit: true, defIgnorePct: 50 },
        { name: 'guard', baseDEF: 1000, passiveGuard: true },
        { name: 'guard+crit', baseDEF: 1000, passiveGuard: true, isCrit: true, defIgnorePct: 20 },
        { name: 'guard+crit+boost+reduce+stack', baseDEF: 2500, stackedDefPct: 60, defLowerPct: 30, dmgReductionPct: 20, typeDefBoostLv: 5, passiveGuard: true, isCrit: true, defIgnorePct: 100 },
        { name: 'full crit 100%', baseDEF: 4000, stackedDefPct: 20, defLowerPct: 10, dmgReductionPct: 15, typeDefBoostLv: 7, isCrit: true, defIgnorePct: 100 },
    ];
    const phaseFormula = createDefaultDamageFormula();
    let compared = 0;
    for (const scenario of scenarios) {
        for (const charType of TYPES) {
            for (const charClass of CLASSES) {
                const characterInputs = {
                    char_defense: scenario.baseDEF,
                    char_stacked_def: scenario.stackedDefPct || 0,
                    char_damage_reduction: scenario.dmgReductionPct || 0,
                    char_type: charType,
                    char_class: charClass,
                    char_type_def_boost: scenario.typeDefBoostLv || 0,
                    char_passive_guard: !!scenario.passiveGuard,
                };
                const dc = calculateStandaloneDamage({
                    enemy_atk: ATK,
                    enemy_def_lower: scenario.defLowerPct || 0,
                    enemy_crit: !!scenario.isCrit,
                    enemy_def_ignore: scenario.defIgnorePct || 0,
                }, characterInputs);
                for (const enemyType of TYPES) {
                    for (const enemyClass of CLASSES) {
                        const phaseResult = phaseFormula({
                            characterInputs,
                            enemyAttackResults: { normal_atk: ATK },
                            enemyProperties: {
                                enemy_type: enemyType,
                                enemy_class: enemyClass,
                                normal_atk_def_ignore: scenario.isCrit ? scenario.defIgnorePct : 0,
                                normal_atk_def_lower: scenario.defLowerPct || 0,
                            },
                        }).normal_damage;
                        const dcResult = dc[`${enemyType}_${enemyClass}`].atk;
                        compared++;
                        assert(phaseResult.min === dcResult.min && phaseResult.max === dcResult.max,
                            `${scenario.name} ${enemyType}/${enemyClass} vs ${charType}/${charClass}: ` +
                            `phase ${JSON.stringify(phaseResult)} != dc ${JSON.stringify(dcResult)}`);
                    }
                }
            }
        }
    }
    return `${compared} comparisons identical (${scenarios.length} scenarios)`;
});

const game = { console, window: {} }; game.window = game; vm.createContext(game);
vm.runInContext(read('js/data.js'), game, { filename: 'js/data.js' });
vm.runInContext(read('js/formulas.js'), game, { filename: 'js/formulas.js' });
const runFormula = (id, inputs) => vm.runInContext(`formulaFunctions[${JSON.stringify(id)}](${JSON.stringify(inputs || {})})`, game);

check('event formulas return pre-crit ATK for crit outputs', () => {
    const caulifla = runFormula('1729005521', {});
    assert(caulifla.crit_normal_atk === 800000, `1729005521 crit_normal_atk: got ${caulifla.crit_normal_atk}, expected 800000`);
    assert(caulifla.crit_super_atk === 2400000, `1729005521 crit_super_atk: got ${caulifla.crit_super_atk}, expected 2400000`);

    const gohan = runFormula('1726005511', { turn_count: 1 });
    assert(gohan.crit_super_atk === 900000, `1726005511 crit_super_atk: got ${gohan.crit_super_atk}, expected 900000`);

    const jiren = runFormula('1752003531', {});
    assert(jiren.crit_normal_atk === jiren.normal_atk && jiren.crit_super_atk === jiren.super_atk,
        `1752003531 crit outputs should equal the plain ATK: ${JSON.stringify(jiren)}`);

    const uiGoku = runFormula('1746002531', {});
    assert(uiGoku.normal_atk === 2500000, `1746002531 normal_atk: got ${uiGoku.normal_atk}, expected 2500000`);
    assert(uiGoku.crit_super_atk === 6250000, `1746002531 crit_super_atk: got ${uiGoku.crit_super_atk}, expected 6250000`);

    const kaioken = runFormula('17690015721', { turn_count: 4, hp_condition: false });
    assert(kaioken.super_atk === 5000000, `17690015721 turn4 super_atk: got ${kaioken.super_atk}, expected 5000000`);
    assert(/Crit/.test(kaioken._labels.super_atk) && /ignores 20% DEF/.test(kaioken._labels.super_atk),
        `17690015721 turn4 label should stay crit: ${kaioken._labels.super_atk}`);
    const kaiokenEarly = runFormula('17690015721', { turn_count: 3, hp_condition: false });
    assert(kaiokenEarly._labels.super_atk === 'Super ATK', `17690015721 turn3 label: ${kaiokenEarly._labels.super_atk}`);
    return 'all crit outputs are pre-crit, dynamic crit labels kept';
});

check('DEF modifiers: dynamic _mods > explicit output fields (labels never parsed at runtime)', () => {
    const labelOnly = getOutputDefModifiers({ id: 'x_atk', label: 'Crit X ATK (ignores 70% DEF)' }, null);
    assert(labelOnly.defIgnore === 0 && labelOnly.defLower === 0, `label must not drive the maths: ${JSON.stringify(labelOnly)}`);
    const explicit = getOutputDefModifiers({ id: 'x_atk', label: 'Crit X ATK (ignores 70% DEF)', defIgnore: 65 }, null);
    assert(explicit.defIgnore === 65, `explicit field should be used: ${JSON.stringify(explicit)}`);
    const dynamic = getOutputDefModifiers({ id: 'x_atk', label: 'Normal ATK' }, { defIgnore: 20 });
    assert(dynamic.defIgnore === 20, `dynamic should win: ${JSON.stringify(dynamic)}`);
    const none = getOutputDefModifiers({ id: 'x_atk', label: 'Normal ATK' }, { defIgnore: 0 });
    assert(none.defIgnore === 0, JSON.stringify(none));
    const lower = getOutputDefModifiers({ id: 'x_atk', label: 'Super ATK (lowers 40% stacked DEF for 1 turn)', defLower: 40 }, null);
    assert(lower.defLower === 40 && lower.defIgnore === 0, JSON.stringify(lower));
    return 'dynamic 20 > explicit 65; label only stays display text';
});

check('data outputs carry explicit defIgnore/defLower; dynamic crit uses _mods', () => {
    const gd = vm.runInContext('gameData', game);
    let ignorable = 0, lowering = 0;
    const missing = [];
    for (const event of gd.events) {
        for (const stage of event.stages || []) {
            const battles = (stage.battles && stage.battles.length) ? stage.battles : [{ phases: stage.phases || [] }];
            for (const battle of battles) {
                for (const phase of battle.phases || []) {
                    for (const enemy of phase.enemies || []) {
                        for (const output of enemy.outputs || []) {
                            const label = String(output.label || '');
                            if (/ignores?\s+\d+%/i.test(label)) {
                                ignorable++;
                                if (!output.defIgnore) missing.push(`${enemy.formula}:${output.id}`);
                            }
                            if (/lowers?\s+\d+%\s*(?:stacked\s+)?def/i.test(label)) {
                                lowering++;
                                if (!output.defLower) missing.push(`${enemy.formula}:${output.id}`);
                            }
                        }
                    }
                }
            }
        }
    }
    assert(ignorable === 35, `expected 35 DEF-ignore outputs, got ${ignorable}`);
    assert(lowering === 10, `expected 10 DEF-lowering outputs, got ${lowering}`);
    assert(missing.length === 0, `missing explicit fields: ${missing.slice(0, 5).join(', ')}`);

    const late = runFormula('17690015721', { turn_count: 4, hp_condition: false });
    assert(late._mods && late._mods.super_atk && late._mods.super_atk.defIgnore === 20, `turn 4 _mods: ${JSON.stringify(late._mods)}`);
    const early = runFormula('17690015721', { turn_count: 3, hp_condition: false });
    assert(early._mods && early._mods.super_atk === null, `turn 3 _mods: ${JSON.stringify(early._mods)}`);
    return '35 defIgnore + 10 defLower explicit; dynamic crit carried by _mods';
});

if (failures) {
    console.log(`\n${failures} check(s) failed`);
    process.exit(1);
}
console.log('\nAll damage-engine checks passed');


