// Verifies that the obfuscated production bundle (dist/) is in sync with the
// editable sources (js/data.js, js/formulas.js): same data tree, same formula
// keys and same results for every enemy.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadBundle(dataFile, formulasFile) {
    const sandbox = { console, window: {} };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    for (const file of [dataFile, formulasFile]) {
        vm.runInContext(read(file), sandbox, { filename: file });
    }
    return vm.runInContext('({ data: gameData, formulas: formulaFunctions })', sandbox);
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Structural equality that ignores object key order. */
function deepEqual(first, second) {
    if (Object.is(first, second)) return true;
    if (Array.isArray(first) || Array.isArray(second)) {
        if (!Array.isArray(first) || !Array.isArray(second) || first.length !== second.length) return false;
        return first.every((item, index) => deepEqual(item, second[index]));
    }
    if (isPlainObject(first) && isPlainObject(second)) {
        const firstKeys = Object.keys(first).sort();
        const secondKeys = Object.keys(second).sort();
        if (firstKeys.length !== secondKeys.length) return false;
        if (!firstKeys.every((key, index) => key === secondKeys[index])) return false;
        return firstKeys.every(key => deepEqual(first[key], second[key]));
    }
    return false;
}

function listEnemies(data) {
    const list = [];
    for (const event of data.events || []) {
        for (const stage of event.stages || []) {
            const battles = stage.battles && stage.battles.length
                ? stage.battles
                : [{ phases: stage.phases || [] }];
            for (const battle of battles) {
                for (const phase of battle.phases || []) {
                    for (const enemy of phase.enemies || []) list.push({ phase, enemy });
                }
            }
        }
    }
    return list;
}

const source = loadBundle('js/data.js', 'js/formulas.js');
const dist = loadBundle('dist/data-obfuscated.js', 'dist/formulas-obfuscated.js');
const failures = [];

// 1. Data tree
const sourceEvents = source.data.events || [];
const distEvents = dist.data.events || [];
if (sourceEvents.length !== distEvents.length) {
    failures.push(`events count differs: src=${sourceEvents.length} dist=${distEvents.length}`);
} else {
    sourceEvents.forEach((event, index) => {
        if (!deepEqual(event, distEvents[index])) {
            failures.push(`event ${event.id} ("${event.name}") differs between js/data.js and dist/data-obfuscated.js`);
        }
    });
}

// 2. Formula keys
const sourceKeys = Object.keys(source.formulas).sort();
const distKeys = Object.keys(dist.formulas).sort();
const missingKeys = sourceKeys.filter(key => !distKeys.includes(key));
const extraKeys = distKeys.filter(key => !sourceKeys.includes(key));
if (missingKeys.length) failures.push(`formula keys missing from dist: ${missingKeys.join(', ')}`);
if (extraKeys.length) failures.push(`formula keys only in dist: ${extraKeys.join(', ')}`);

// 3. Results with default inputs for every enemy
const sourceEnemies = listEnemies(source.data);
const distEnemies = listEnemies(dist.data);
let compared = 0;
sourceEnemies.forEach((entry, index) => {
    const distEntry = distEnemies[index];
    const inputs = {};
    for (const input of [...(entry.phase.globalInputs || []), ...(entry.enemy.inputs || [])]) {
        if (input && input.id) inputs[input.id] = input.default ?? 0;
    }

    const run = (formulas) => {
        try {
            const fn = formulas[entry.enemy.formula];
            return typeof fn === 'function' ? fn(inputs) || {} : { error: 'formula missing' };
        } catch (error) {
            return { error: String(error && error.message) };
        }
    };

    compared++;
    const sourceResult = run(source.formulas);
    const distResult = run(dist.formulas);
    if (!deepEqual(sourceResult, distResult)) {
        failures.push(`enemy ${entry.enemy.id}: results differ between js/formulas.js and dist/formulas-obfuscated.js`);
    }
    if (distEntry && !deepEqual(entry.enemy, distEntry.enemy)) {
        failures.push(`enemy ${entry.enemy.id}: data differs between js/data.js and dist/data-obfuscated.js`);
    }
});

if (failures.length) {
    const shown = failures.slice(0, 25);
    console.error(shown.map(failure => `FAIL: ${failure}`).join('\n'));
    if (failures.length > shown.length) console.error(`... and ${failures.length - shown.length} more`);
    console.error('Run "npm run obfuscate" to regenerate dist/ from the current sources.');
    process.exit(1);
}

console.log(`PASS: dist bundle matches sources (${sourceEvents.length} events, ${compared} enemies, ${sourceKeys.length} formulas)`);
