#!/usr/bin/env node
/**
 * Data coverage report (read-only, no network).
 *
 * Prints what is missing before a new game event can be released:
 *   - events/stages/battles/phases without enemies
 *   - asset files referenced by the data that do not exist on disk
 *   - TODO markers left in js/data.js and js/formulas.js
 *   - events without `updated` (per-event sitemap lastmod date)
 *
 * Usage:
 *   npm run coverage            # report, exit 0
 *   npm run coverage -- --strict  # exit 1 when any gap is found
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

const context = { console };
vm.createContext(context);
vm.runInContext(read('js/data.js') + '\nthis.gameData = gameData;', context, { filename: 'js/data.js' });
vm.runInContext(read('js/formulas.js') + '\nthis.formulaFunctions = formulaFunctions;', context, { filename: 'js/formulas.js' });
const gameData = context.gameData;
const events = (gameData && gameData.events) || [];

const report = {
    events: 0, stages: 0, battles: 0, phases: 0, enemies: 0,
    emptyEvents: [], emptyStages: [], emptyBattles: [], emptyPhases: [],
    missingAssets: [], eventsWithoutUpdated: [],
};

function checkAsset(owner, assetPath) {
    if (!assetPath) return;
    const normalized = String(assetPath).replace(/^\/+/, '');
    if (!fs.existsSync(path.join(ROOT, normalized))) {
        report.missingAssets.push(`${owner}: ${assetPath}`);
    }
}

for (const event of events) {
    report.events++;
    if (event.updated === undefined) report.eventsWithoutUpdated.push(event.id);
    checkAsset(`event ${event.id}`, event.image);
    const stages = event.stages || [];
    if (!stages.length) report.emptyEvents.push(event.id);
    for (const stage of stages) {
        report.stages++;
        const battles = Array.isArray(stage.battles) && stage.battles.length
            ? stage.battles
            : [{ id: stage.id, name: stage.name, phases: stage.phases || [] }];
        if (!battles.length) report.emptyStages.push(stage.id);
        for (const battle of battles) {
            report.battles++;
            const phases = battle.phases || [];
            if (!phases.length) report.emptyBattles.push(battle.id || stage.id);
            for (const phase of phases) {
                report.phases++;
                const enemies = phase.enemies || [];
                if (!enemies.length) report.emptyPhases.push(phase.id);
                for (const enemy of enemies) {
                    report.enemies++;
                    checkAsset(`enemy ${enemy.id}`, enemy.image);
                    checkAsset(`enemy ${enemy.id}`, enemy.typeIcon);
                    checkAsset(`enemy ${enemy.id}`, enemy.rarityIcon);
                    checkAsset(`enemy ${enemy.id}`, enemy.background);
                }
            }
        }
    }
}

function countTodos(file) {
    const source = read(file);
    const lines = source.split(/\r?\n/);
    const hits = [];
    lines.forEach((line, index) => {
        if (/\/\/\s*TODO|TODO:/.test(line)) hits.push(`${file}:${index + 1}`);
    });
    return hits;
}

const todos = [...countTodos('js/data.js'), ...countTodos('js/formulas.js')];

console.log('[coverage] data snapshot');
console.log(`  events ${report.events} | stages ${report.stages} | battles ${report.battles} | phases ${report.phases} | enemies ${report.enemies}`);
console.log(`  dataUpdated: ${gameData && gameData.dataUpdated ? gameData.dataUpdated : '(missing)'}`);
console.log(`  events without updated: ${report.eventsWithoutUpdated.length ? report.eventsWithoutUpdated.join(', ') : 'none'}`);
console.log(`  TODO markers: ${todos.length}${todos.length ? ' (' + todos.slice(0, 8).join(', ') + (todos.length > 8 ? ', ...' : '') + ')' : ''}`);

const gapGroups = [
    ['events without stages', report.emptyEvents],
    ['stages without battles', report.emptyStages],
    ['battles without phases', report.emptyBattles],
    ['phases without enemies', report.emptyPhases],
    ['missing asset files', report.missingAssets],
];

let totalGaps = todos.length;
for (const [label, items] of gapGroups) {
    totalGaps += items.length;
    console.log(`  ${label}: ${items.length}${items.length ? ' -> ' + items.slice(0, 5).join(', ') + (items.length > 5 ? ', ...' : '') : ''}`);
}

console.log(`[coverage] ${totalGaps} gap(s) found`);

if (process.argv.includes('--strict') && totalGaps > 0) {
    process.exit(1);
}
