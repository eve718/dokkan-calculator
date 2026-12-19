const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

// Label parsers — labels are display text only (the runtime reads the explicit
// defIgnore/defLower fields), but their wording must stay consistent with the
// explicit values, so validation parses them too.
function extractDefIgnoreFromLabel(label) {
    const match = (label || '').match(/ignores?\s+(\d+)%/i);
    return match ? parseInt(match[1], 10) : 0;
}
function extractDefLowerFromLabel(label) {
    const match = (label || '').match(/lowers?\s+(\d+)%\s*(?:stacked\s+)?def/i);
    return match ? parseInt(match[1], 10) : 0;
}

const context = { console };
vm.createContext(context);
vm.runInContext(read('js/data.js') + '\nthis.gameData = gameData;', context, { filename: 'js/data.js' });
vm.runInContext(read('js/formulas.js') + '\nthis.formulaFunctions = formulaFunctions;', context, { filename: 'js/formulas.js' });

const enemies = [];
const enemyIds = new Set();
const duplicateIds = [];
const phasesByEnemy = new Map();
const eventImageFailures = [];

for (const event of context.gameData.events || []) {
    if (event.image && !fs.existsSync(path.join(root, event.image))) {
        eventImageFailures.push(`event ${event.id}: missing image ${event.image}`);
    }
    for (const stage of event.stages || []) {
        const battles = stage.battles && stage.battles.length
            ? stage.battles
            : [{ phases: stage.phases || [] }];
        for (const battle of battles) {
            for (const phase of battle.phases || []) {
                for (const enemy of phase.enemies || []) {
                    const id = String(enemy.id);
                    if (enemyIds.has(id)) duplicateIds.push(id);
                    enemyIds.add(id);
                    enemies.push(enemy);
                    phasesByEnemy.set(id, phase);
                }
            }
        }
    }
}

// UI contracts: the enemy page and the damage mode derive type/class, DEF
// modifiers and damage keys from these strings/ids.
const TYPE_ICON_PATTERN = /^(sup|ex)_(str|teq|int|phy|agl)\.(webp|png|jpe?g|svg)$/;
const OUTPUT_ID_PATTERN = /_atk\d*$/;

const failures = [...eventImageFailures];
for (const enemy of enemies) {
    const formula = context.formulaFunctions[enemy.formula];
    if (typeof formula !== 'function') {
        failures.push(`${enemy.id}: missing formula ${enemy.formula}`);
        continue;
    }

    const phase = phasesByEnemy.get(String(enemy.id));
    const inputs = {};
    for (const input of [...(phase && phase.globalInputs) || [], ...(enemy.inputs || [])]) {
        if (input && input.id) inputs[input.id] = input.default ?? 0;
    }

    let results;
    try {
        results = formula(inputs) || {};
    } catch (error) {
        failures.push(`${enemy.id}: ${error.message}`);
        continue;
    }

    const declaredOutputs = new Set((enemy.outputs || []).map(output => output.id));
    for (const outputId of Object.keys(results)) {
        if (outputId !== '_labels' && outputId !== '_mods' && !declaredOutputs.has(outputId)) {
            failures.push(`${enemy.id}: undeclared output ${outputId}`);
        }
    }

    // Dynamic DEF modifiers returned by the formula (`_mods[outputId]`).
    const dynamicMods = results._mods;
    if (dynamicMods !== undefined) {
        if (dynamicMods === null || typeof dynamicMods !== 'object' || Array.isArray(dynamicMods)) {
            failures.push(`${enemy.id}: _mods must be an object keyed by output id`);
        } else {
            for (const [outputId, mods] of Object.entries(dynamicMods)) {
                if (!declaredOutputs.has(outputId)) {
                    failures.push(`${enemy.id}: _mods references undeclared output ${outputId}`);
                    continue;
                }
                if (mods == null) continue;
                for (const key of ['defIgnore', 'defLower']) {
                    if (mods[key] === undefined) continue;
                    const value = Number(mods[key]);
                    if (!(value >= 0 && value <= 100)) {
                        failures.push(`${enemy.id}: _mods.${outputId}.${key} must be 0–100 (got ${mods[key]})`);
                    }
                }
            }
        }
    }

    // type/class are parsed from the typeIcon file name (getEnemyInfoFromIcon)
    if (!enemy.typeIcon) {
        failures.push(`${enemy.id}: missing typeIcon`);
    } else if (!TYPE_ICON_PATTERN.test(String(enemy.typeIcon).split('/').pop())) {
        failures.push(`${enemy.id}: typeIcon "${enemy.typeIcon}" does not match (sup|ex)_<type>.<ext> — type/class cannot be derived`);
    }

    for (const asset of [enemy.image, enemy.typeIcon, enemy.rarityIcon, enemy.background]) {
        if (asset && !fs.existsSync(path.join(root, asset))) {
            failures.push(`${enemy.id}: missing asset file ${asset}`);
        }
    }

    for (const output of enemy.outputs || []) {
        // damage keys are derived from output ids (*_atk → *_damage)
        if (!OUTPUT_ID_PATTERN.test(String(output.id))) {
            failures.push(`${enemy.id}: output id "${output.id}" must end with _atk (optionally + digits) — damage mode keys derive from it`);
        }

        // DEF modifiers are explicit data (runtime never parses labels):
        //   - defIgnore / defLower must be 1–100 and agree with the label text;
        //   - labels mentioning ignore/lower must parse to a % AND have an explicit field.
        const label = String(output.label || '');
        const parsedIgnore = extractDefIgnoreFromLabel(label);
        const parsedLower = extractDefLowerFromLabel(label);
        const explicitIgnore = Number(output.defIgnore) || 0;
        const explicitLower = Number(output.defLower) || 0;
        for (const [field, parsed] of [['defIgnore', parsedIgnore], ['defLower', parsedLower]]) {
            if (output[field] === undefined) continue;
            const value = Number(output[field]);
            if (!(value > 0 && value <= 100)) {
                failures.push(`${enemy.id}: output "${output.id}" ${field} must be 1–100 (got ${output[field]})`);
            } else if (parsed > 0 && parsed !== value) {
                failures.push(`${enemy.id}: output "${output.id}" ${field}=${value} disagrees with label "${label}" (parsed ${parsed})`);
            }
        }
        if (/ignor|lower/i.test(label)) {
            if (parsedIgnore <= 0 && parsedLower <= 0) {
                failures.push(`${enemy.id}: output "${output.id}" label mentions ignore/lower but no % is parsed: "${label}"`);
            }
            if (explicitIgnore <= 0 && explicitLower <= 0) {
                failures.push(`${enemy.id}: output "${output.id}" mentions ignore/lower in its label but has no explicit defIgnore/defLower`);
            }
        }
    }

    // inputs.defeated_<id> flags are only injected for enemies of the same phase
    const source = String(formula);
    for (const match of source.matchAll(/defeated_([A-Za-z0-9_-]+)/g)) {
        const refId = String(match[1]);
        if (refId === String(enemy.id)) {
            failures.push(`${enemy.id}: formula references its own defeated flag (defeated_${refId})`);
        } else if (!(phase && phase.enemies || []).some(other => String(other && other.id) === refId)) {
            failures.push(`${enemy.id}: formula references defeated_${refId}, which is not an enemy of phase ${phase && phase.id || '?'}`);
        }
    }
}

if (duplicateIds.length) failures.push(`duplicate enemy IDs: ${duplicateIds.join(', ')}`);

// dataUpdated / per-event updated: optional ISO dates (YYYY-MM-DD) used for the
// sitemap lastmod and the UI trust line.
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
if (context.gameData && context.gameData.dataUpdated !== undefined
    && !isoDatePattern.test(String(context.gameData.dataUpdated))) {
    failures.push(`dataUpdated must be an ISO date (YYYY-MM-DD), got "${context.gameData.dataUpdated}"`);
}
for (const event of (context.gameData && context.gameData.events) || []) {
    if (event && event.updated !== undefined && !isoDatePattern.test(String(event.updated))) {
        failures.push(`event ${event.id}: updated must be an ISO date (YYYY-MM-DD), got "${event.updated}"`);
    }
}

const usedFormulas = new Set(enemies.map(enemy => String(enemy.formula)));
const unusedFormulas = Object.keys(context.formulaFunctions).filter(key => !usedFormulas.has(String(key)));
if (unusedFormulas.length) failures.push(`unused formula keys in js/formulas.js: ${unusedFormulas.join(', ')}`);

if (failures.length) {
    console.error(failures.map(failure => `FAIL: ${failure}`).join('\n'));
    process.exit(1);
}

console.log(`PASS: validated ${enemies.length} enemies and their formula/output/data contracts`);
