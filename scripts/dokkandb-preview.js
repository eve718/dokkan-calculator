#!/usr/bin/env node
/**
 * DokkanDB API preview / normalizer (early prototype)
 *
 * Reads the raw API dumps collected in mock_data/ (events-all, event-stats,
 * cards-by-ids, super-attacks, enemy-skills-by-ids, enemy-ai-conditions-by-ai-types
 * plus any suffixed enemy-ai-conditions-by-ai-types-<id>.json) and translates the
 * first quest into the
 * app's data.js conventions (event -> stage -> battle -> phase -> enemy ids,
 * names, images, skills, super-attack multipliers), reporting what is still
 * missing before this can generate data.js/formulas.js entries automatically.
 *
 * Usage:  npm run dokkandb-preview   (or: node scripts/dokkandb-preview.js)
 * Output: console report + scripts/output/dokkandb-preview.json
 *
 * mock_data/ is local and gitignored; the script only reads files that exist.
 *
 * IMPORTANT — data collection policy: DokkanDB's Acceptable Use forbids
 * scraping, harvesting or bulk-downloading data with automated tools. This
 * script NEVER performs network requests: it only normalizes JSON dumps that
 * were collected manually into mock_data/ (one manual copy per endpoint).
 * Do not add fetch/crawler code here without DokkanDB's explicit permission.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const mockDir = path.join(root, 'mock_data');
const outDir = path.join(root, 'scripts', 'output');

function readJson(fileName, fallback) {
    const file = path.join(mockDir, fileName);
    if (!fs.existsSync(file)) return fallback;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Merge all AI dumps: base file + per-query `enemy-ai-conditions-by-ai-types-<id>.json` (flat rows). */
function loadAiRows() {
    if (!fs.existsSync(mockDir)) return [];
    const files = fs.readdirSync(mockDir)
        .filter(name => /^enemy-ai-conditions-by-ai-types.*\.json$/.test(name))
        .sort();
    const rows = [];
    const seen = new Set();
    for (const name of files) {
        const data = readJson(name, []);
        const list = Array.isArray(data) ? data : [data];
        for (const item of list) {
            const flat = Array.isArray(item) ? item : [item];
            for (const row of flat) {
                if (!row || row.ai_type === undefined) continue;
                const key = row.id !== undefined ? String(row.id) : JSON.stringify(row);
                if (seen.has(key)) continue;
                seen.add(key);
                rows.push(row);
            }
        }
    }
    return rows;
}

function indexBy(list, keyFn) {
    const map = new Map();
    for (const item of list || []) map.set(String(keyFn(item)), item);
    return map;
}

function cleanName(name) {
    return String(name || '').replace(/\s*\n\s*/g, ' ').trim();
}

// Skill efficacy codes observed in enemy-skills-by-ids.json (dokkandb.com).
// Only ATK-related skills matter for the app's enemy-damage formulas; the rest
// are combat utility/immunities that can be listed but ignored numerically.
const SKILL_EFFECT_HINTS = {
    23: { relevance: 'atk', hint: 'ATK boost: +eff_value1 % (description may say "when HP is X% or less" or "1st turn")' },
    25: { relevance: 'atk', hint: 'ATK boost per attack received / turn passed: +eff_value1 % each, cap eff_value2 %' },
    26: { relevance: 'labels', hint: 'Critical Hit: crit attacks from a turn on -> dynamic _labels + _mods.defIgnore (pre-crit ATK); eff_value1 = 100, eff_value2 = 80 -> defIgnore 20' },
    22: { relevance: 'utility', hint: 'Deactivate effect (e.g. turns off another skill)' },
    24: { relevance: 'enemyOnly', hint: 'Damage reduction rate boost (temporary, damage dealt TO the enemy)' },
    15: { relevance: 'enemyOnly', hint: 'Type-specific damage reduction (damage dealt TO the enemy)' },
    28: { relevance: 'utility', hint: 'Fixed damage skill (HP % damage; not ATK)' },
    30: { relevance: 'utility', hint: 'Ki Sphere damage (not ATK)' },
    7: { relevance: 'enemyOnly', hint: 'Damage Reduction eff_value1 % (damage dealt TO the enemy, not its ATK)' },
    13: { relevance: 'utility', hint: 'Disables ATK & DEF reduction' },
    10: { relevance: 'utility', hint: 'Stun immunity' },
    14: { relevance: 'utility', hint: 'Disables Super Attack sealing' },
    9: { relevance: 'utility', hint: 'Guaranteed hit (disables evasion)' },
    4: { relevance: 'utility', hint: 'Change Ki Spheres (utility)' },
};

// Card enums observed in the 1769 cards-by-ids dump:
//   element: 10..14 = Super AGL/TEQ/INT/STR/PHY, 20..24 = Extreme AGL/TEQ/INT/STR/PHY
//   rarity: 1 = r, 3 = ssr, 4 = ur, 5 = lr (2 not seen; likely n)
//   API resource_id is +1 vs the app's card_<n>_thumb.webp id (all 19 cards checked).
const TYPE_ORDER = ['agl', 'teq', 'int', 'str', 'phy'];
const RARITY_NAMES = { 1: 'r', 2: 'n', 3: 'ssr', 4: 'ur', 5: 'lr' };

function mapElementEnum(element) {
    const n = Number(element);
    if (!Number.isFinite(n)) return null;
    const className = (n >= 20 && n <= 24) ? 'ex' : ((n >= 10 && n <= 14) ? 'sup' : null);
    if (!className) return null;
    const type = TYPE_ORDER[n % 10];
    return {
        className,
        type,
        typeIcon: `images/types/${className}_${type}.webp`,
        background: `images/bgs/${type}.webp`,
    };
}

function mapRarityEnum(rarity) {
    const name = RARITY_NAMES[Number(rarity)];
    return name ? { name, rarityIcon: `images/rarity/${name}.webp` } : null;
}

function localEnemyImage(resourceId) {
    if (resourceId === undefined || resourceId === null) return null;
    return `images/enemies/card_${Number(resourceId) - 1}_thumb.webp`;
}

// enemy-ai-conditions action types (dokkandb.com semantics):
//   0 = None, 1 = Normal ATK, 2 = Super ATK, 3 = AOE, 4 = Heal, 5 = Countdown
// atk_rate_1 = damage rate of the 1st hit, atk_rate_2 = rate of hit 2+.
// attack_order = slot in which the action is performed (0..3; -2 = random).
const ACTION_TYPE_NAMES = {
    0: 'None',
    1: 'Normal ATK',
    2: 'Super ATK',
    3: 'AOE',
    4: 'Heal',
    5: 'Countdown',
};

// attack_order: 0..3 = fixed slot; -2 = random (1785 dumps); -1 = seen in the
// 1769 dumps (semantics still to confirm, kept explicit as `unspecified (-1)`).
function attackOrderText(order) {
    if (order === -2) return 'random';
    if (order === -1) return 'unspecified (-1)';
    return `slot ${order}`;
}

// weight = probability weight for choosing the action, normalized against the
// other rows of the same ai_type + HP band (probability = weight / sum(weights)).
// The app shows per-hit ATK values, so it does not use this; kept for completeness.

function describeSkill(skill) {
    if (!skill) return null;
    let effect = SKILL_EFFECT_HINTS[skill.efficacy_type] || { relevance: 'unknown', hint: 'not mapped yet' };
    if (skill.efficacy_type === 23 && /DEF/i.test(skill.name || '')) {
        effect = { relevance: 'enemyOnly', hint: 'Lowers the enemy own DEF (affects damage dealt TO the enemy, not its ATK)' };
    }
    return {
        id: skill.id,
        name: skill.name,
        description: cleanName(skill.description),
        execTimingType: skill.exec_timing_type,
        turn: skill.turn,
        isOnce: skill.is_once,
        efficacyType: skill.efficacy_type,
        effValue1: skill.eff_value1,
        effValue2: skill.eff_value2,
        effect,
    };
}

function loadExistingData() {
    const file = path.join(root, 'js', 'data.js');
    if (!fs.existsSync(file)) return { events: new Set(), stages: new Set(), battles: new Set(), phases: new Set(), enemies: new Set() };
    const sandbox = { window: {}, console };
    vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(file, 'utf8') + '\nthis.gameData = gameData;', sandbox, { filename: 'js/data.js' });
    const ids = { events: new Set(), stages: new Set(), battles: new Set(), phases: new Set(), enemies: new Set() };
    for (const event of sandbox.gameData.events || []) {
        ids.events.add(String(event.id));
        for (const stage of event.stages || []) {
            ids.stages.add(String(stage.id));
            const battles = (stage.battles && stage.battles.length) ? stage.battles : [{ phases: stage.phases || [] }];
            for (const battle of battles) {
                if (battle.id) ids.battles.add(String(battle.id));
                for (const phase of battle.phases || []) {
                    ids.phases.add(String(phase.id));
                    for (const enemy of phase.enemies || []) ids.enemies.add(String(enemy.id));
                }
            }
        }
    }
    return ids;
}
function buildPreview() {
    const eventsAll = readJson('events-all.json', []);
    const cards = readJson('cards-by-ids.json', []);
    const superAttacks = readJson('super-attacks.json', []);
    const skillsList = readJson('enemy-skills-by-ids.json', []);
    const aiRows = loadAiRows();
    const questEntries = readJson('event-stats.json', []);
    const eventDetails = readJson('event-details.json', []);

    const eventsById = indexBy(eventsAll, e => e.id);
    const cardsById = indexBy(cards, c => c.id);
    const skillsById = indexBy(skillsList, s => s.id);
    const existing = loadExistingData();

    const superAttacksByCard = new Map();
    for (const sa of superAttacks) {
        const key = String(sa.card_id);
        if (!superAttacksByCard.has(key)) superAttacksByCard.set(key, []);
        superAttacksByCard.get(key).push(sa);
    }

    const aiByType = new Map();
    for (const row of aiRows) {
        const key = String(row.ai_type);
        if (!aiByType.has(key)) aiByType.set(key, []);
        aiByType.get(key).push(row);
    }

    const previews = [];

    for (const entry of questEntries) {
        const questId = Number(entry.quest_id);
        const stageId = String(entry.id);
        const eventId = Math.floor(questId / 1000);
        const stageNumber = questId % 1000;
        // stage_id = eventId + '0' + stageNumber (2 digits) + difficulty digit
        // e.g. 17850014 (stage 1, diff 4) / 17850045 (stage 4, diff 5)
        const expectedStageId = `${eventId}0${String(stageNumber).padStart(2, '0')}${entry.difficulty}`;
        const questName = cleanName(entry.quest_name);
        const apiEvent = eventsById.get(String(eventId));

        const eventPreview = {
            id: String(eventId),
            name: apiEvent ? cleanName(apiEvent.name) : cleanName(entry.name),
            apiName: apiEvent ? apiEvent.name : entry.name,
            category: apiEvent ? apiEvent.category : entry.category,
            active: apiEvent ? apiEvent.active : entry.active,
            startAt: apiEvent ? apiEvent.start_at : null,
            endAt: apiEvent ? apiEvent.end_at : null,
            images: apiEvent ? {
                eventImagePath: apiEvent.event_image_path,
                bannerImagePath: apiEvent.banner_image_path,
                listbuttonImagePath: apiEvent.listbutton_image_path,
            } : {},
            localImageGuess: `images/events/${eventId}.webp`,
            existsInData: existing.events.has(String(eventId)),
        };

        const questPreview = {
            questId,
            stageNumber,
            apiId: stageId,
            suggestedStageId: stageId,
            expectedStageId,
            stageIdMatchesConvention: expectedStageId === stageId,
            difficulty: entry.difficulty,
            questName,
            suggestedStageName: `Level ${stageNumber}: ${questName}`,
            existsInData: existing.stages.has(stageId),
        };

        let enemyInfo = null;
        try { enemyInfo = entry.enemy_info ? JSON.parse(entry.enemy_info) : null; } catch (error) { enemyInfo = null; }
        const rawBattles = (enemyInfo && Array.isArray(enemyInfo.battles)) ? enemyInfo.battles : [];
        const multiBattle = rawBattles.length > 1;
        // Real enemy parameters (attack / defence / hp / ai_type / multi_atk_num / …)
        // live in payload.sugoroku.events[type 301].content.enemies (per round).
        const enemyParamsByRoundId = extractEnemyParams(entry.payload);

        const battles = rawBattles.map((battle, battleIndex) => {
            const battleId = multiBattle ? `${stageId}${battleIndex + 1}` : stageId;
            const rounds = Array.isArray(battle.rounds) ? battle.rounds : [];
            const phases = rounds.map((round, phaseIndex) => {
                const phaseId = `${battleId}${phaseIndex + 1}`;
                const roundParams = enemyParamsByRoundId.get(String(round.round_id)) || [];
                const enemies = (round.enemies || []).map((rawEnemy, enemyIndex) => {
                    const enemyId = `${phaseId}${enemyIndex + 1}`;
                    const card = cardsById.get(String(rawEnemy.card_id)) || null;
                    const skillIds = rawEnemy.enemy_skill_ids || [];
                    const skills = skillIds.map(id => describeSkill(skillsById.get(String(id))) || { id, missing: true });
                    const saList = (superAttacksByCard.get(String(rawEnemy.card_id)) || []).map(sa => ({
                        name: sa.name,
                        description: sa.description,
                        type: sa.type,
                        styles: sa.styles,
                        increaseRate: sa.increase_rate,
                        suggestedSaMulti: (typeof sa.increase_rate === 'number' ? 1 + sa.increase_rate / 100 : null),
                    }));
                    const params = roundParams.find(item => String(item.cardId) === String(rawEnemy.card_id))
                        || roundParams[enemyIndex]
                        || null;
                    const aiRowsForType = (params && params.aiType !== null && params.aiType !== undefined)
                        ? (aiByType.get(String(params.aiType)) || [])
                        : [];
                    return {
                        suggestedEnemyId: enemyId,
                        existsInData: existing.enemies.has(enemyId),
                        cardId: rawEnemy.card_id,
                        card: card ? {
                            id: card.id,
                            name: card.name,
                            subname: card.subname,
                            rarity: card.rarity,
                            element: card.element,
                            resourceId: card.resource_id,
                            localImageGuess: localEnemyImage(card.resource_id),
                        } : null,
                        enemySkillIds: skillIds,
                        skills,
                        superAttacks: saList,
                        stats: params ? {
                            attack: params.attack,
                            defence: params.defence,
                            hp: params.hp,
                            aiType: params.aiType,
                            firstTurn: params.firstTurn,
                            multiAtkNum: params.multiAtkNum,
                            extraHpGaugesCount: params.extraHpGaugesCount,
                            isNecessaryToDefeat: params.isNecessaryToDefeat,
                        } : null,
                        aiProfile: summarizeAiRows(aiRowsForType),
                        aiSummary: summarizeAiProfile(aiRowsForType),
                        aiChain: summarizeAiChain(aiByType, params ? params.aiType : null),
                    };
                });
                return {
                    suggestedPhaseId: phaseId,
                    name: `Phase ${phaseIndex + 1}`,
                    apiRoundId: round.round_id,
                    roundNo: round.round_no,
                    comment: round.comment,
                    enemies,
                };
            });
            return {
                suggestedBattleId: battleId,
                suggestedBattleName: multiBattle ? `Battle ${battleIndex + 1}` : questPreview.suggestedStageName,
                battleIndex: battleIndex + 1,
                phases,
            };
        });

        previews.push({
            event: eventPreview,
            quest: questPreview,
            enemyInfoDisplayType: enemyInfo ? enemyInfo.display_type : null,
            battles,
        });
    }

    const aiTypes = [...aiByType.entries()].map(([aiType, rows]) => ({
        aiType,
        rows: summarizeAiRows(rows),
    }));

    // Event outlines from event-details.json (all quests/stages of each event).
    const eventOutlines = (Array.isArray(eventDetails) ? eventDetails : []).map(detail => {
        const eventId = String(detail.id);
        const apiEvent = eventsById.get(eventId);
        const quests = (detail.quests || []).map(quest => {
            const questId = Number(quest.quest_id);
            const stageNumber = questId % 1000;
            const stage = (quest.stages || [])[0] || {};
            const difficulty = stage.difficulty;
            const stageId = String(stage.stage_id);
            const expectedStageId = `${eventId}0${String(stageNumber).padStart(2, '0')}${difficulty}`;
            const questName = cleanName(quest.quest_name);
            return {
                questId,
                stageNumber,
                stageId,
                difficulty,
                expectedStageId,
                stageIdMatchesConvention: expectedStageId === stageId,
                questName,
                suggestedStageName: `Level ${stageNumber}: ${questName}`,
                hasEnemyInfo: previews.some(p => String(p.quest.questId) === String(questId)),
                existsInData: existing.stages.has(stageId),
            };
        }).sort((a, b) => a.stageNumber - b.stageNumber);
        return {
            id: eventId,
            name: cleanName(detail.name || (apiEvent && apiEvent.name)),
            active: detail.active,
            startAt: detail.start_at,
            endAt: detail.end_at,
            images: {
                eventImagePath: detail.event_image_path,
                bannerImagePath: detail.banner_image_path,
                listbuttonImagePath: detail.listbutton_image_path,
            },
            localImageGuess: `images/events/${eventId}.webp`,
            existsInData: existing.events.has(eventId),
            quests,
        };
    });

    // Stage drafts (data.js snippet + formula stubs) for every quest that has
    // enemy_info in event-stats.json.
    const drafts = [];
    for (const preview of previews) {
        const outline = eventOutlines.find(item => item.id === preview.event.id);
        if (!outline) continue;
        const quest = outline.quests.find(item => String(item.questId) === String(preview.quest.questId));
        if (!quest) continue;
        drafts.push(buildStageDraft(preview, outline, quest, aiTypes));
    }

    const gaps = [
        'Enums mapped from the 1769 cards dump: element 10..14 = Super AGL/TEQ/INT/STR/PHY, 20..24 = Extreme AGL/TEQ/INT/STR/PHY; rarity 1 = r, 3 = ssr, 4 = ur, 5 = lr (2 not seen). Enemy image = card_<resource_id - 1>_thumb.webp (API resource_id is +1 vs the app file ids).',
        'Event image (images/events/<id>.webp) and enemy images must be obtained manually; the script now derives the correct card_<resource_id-1> path, verify the local files exist.',
        'AI decoded: action_type (0 None, 1 Normal ATK, 2 Super ATK, 3 AOE, 4 Heal, 5 Countdown), atk_rate_1 = 1° colpo, atk_rate_2 = colpo 2+, attack_order 0..3 = slot, -2 = random (1785), -1 = unspecified (1769, TBD). weight = action selection probability weight normalized against the other rows of the same ai_type + HP band (probability = weight / sum; weightPct in report/JSON; informational only for this site). AI dumps come as base + suffixed enemy-ai-conditions-by-ai-types-<id>.json (flat rows, deduped by id); next_ai_type is a turn-state chain (1769: 109710→…→109733→109710), not an HP band. Counts stay informational; HP-band input remains deferred: labels/modifiers can change via _labels/_mods from skills (e.g. skill 532170 Critical Hit from turn 4 for Goku (Kaioken) 17690015721) while hp_condition only boosts ATK (skill 532180 +40% at HP<=50%).',
        'Combat-utility skills (damage reduction, immunities, guaranteed hit) and super-attack names/styles are not needed for the enemy-damage numbers; skill 26 (Critical Hit) drives dynamic _labels/_mods (TODO in drafts).',
        'event-details.json carries all quests/stages of an event; event-stats.json currently covers 1769 stage 1 (Saiyan Saga, 11 rounds) and 1785 stage 4: other stages need their event-stats.',
        'event-stats.payload still contains in-game account/session data (user, token, missions): never commit it; generation only reads payload.sugoroku.events[type 301].content.enemies + battle_info and enemy_info.',
    ];

    return { generatedAt: new Date().toISOString(), previews, eventOutlines, drafts, aiTypes, gaps };
}

function printReport(result) {
    if (!result.previews.length && !result.eventOutlines.length) {
        console.log('Nessun dato in mock_data/: copia li i dump dokkandb e riprova.');
        return;
    }

    if (result.eventOutlines.length) {
        console.log('\n=== EVENT DETAILS (tutti i quest/stage dell evento) ===');
        for (const outline of result.eventOutlines) {
            console.log(`\nEVENT ${outline.id} — ${outline.name} | active ${outline.active} | in data.js: ${outline.existsInData ? 'SI' : 'no'}`);
            console.log(`  immagine evento: ${outline.localImageGuess}  <- API: ${outline.images.eventImagePath || 'n/d'}`);
            for (const q of outline.quests) {
                console.log(`  stage ${q.stageId} | #${q.stageNumber} | "${q.suggestedStageName}" | difficulty ${q.difficulty} | id conv: ${q.stageIdMatchesConvention ? 'OK' : 'ATTESO ' + q.expectedStageId} | enemy_info: ${q.hasEnemyInfo ? 'SI' : 'no'} | in data.js: ${q.existsInData ? 'SI' : 'no'}`);
            }
        }
    }

    for (const preview of result.previews) {
        const { event, quest, battles } = preview;
        console.log(`\n=== EVENT ${event.id} — ${event.name} ===`);
        console.log(`  in data.js: ${event.existsInData ? 'SI (gia presente)' : 'no'} | category ${event.category} | active ${event.active}`);
        console.log(`  immagine evento: ${event.localImageGuess}  <- API: ${event.images.eventImagePath || 'n/d'}`);
        console.log(`  quest ${quest.questId} (stage #${quest.stageNumber}) -> stage id ${quest.suggestedStageId}` + (quest.stageIdMatchesConvention ? '' : '  [FUORI CONVENZIONE]'));
        console.log(`  stage name suggerito: "${quest.suggestedStageName}" | difficulty ${quest.difficulty} | in data.js: ${quest.existsInData ? 'SI' : 'no'}`);
        for (const battle of battles) {
            console.log(`  battle ${battle.suggestedBattleId} — "${battle.suggestedBattleName}"`);
            for (const phase of battle.phases) {
                console.log(`    ${phase.suggestedPhaseId} (${phase.name}, api round ${phase.apiRoundId})`);
                for (const enemy of phase.enemies) {
                    const card = enemy.card || {};
                    console.log(`      ${enemy.suggestedEnemyId} | card ${enemy.cardId} | ${card.name || '??'} | rarity ${card.rarity} element ${card.element} | ${card.localImageGuess || '??'}`);
                    if (enemy.stats) {
                        console.log(`        stats: attack ${enemy.stats.attack} | defence ${enemy.stats.defence} | hp ${enemy.stats.hp} | ai_type ${enemy.stats.aiType} | multi_atk_num ${enemy.stats.multiAtkNum} | first_turn ${enemy.stats.firstTurn}`);
                        if (enemy.aiSummary && enemy.aiSummary.length) {
                            console.log(`        AI ${enemy.stats.aiType}: ${enemy.aiSummary.map(group => `${group.hpRange}: ${group.actions.map(a => `${a.name} x${a.count} (${a.firstHitRate}/${a.subsequentHitRate}, ${a.orderText}${a.nextAiType ? `, next ${a.nextAiType}` : ''})`).join(', ')} [${group.attackCount} attacks / ${group.slots} slots]`).join(' | ')}`);
                        }
                        if (enemy.aiChain && enemy.aiChain.length > 1) {
                            console.log(`        AI chain ${enemy.aiChain.length} states${enemy.aiChain.loop ? ' (loop)' : ''}: ${enemy.aiChain.summary}`);
                        }
                    }
                    for (const sa of enemy.superAttacks) {
                        console.log(`        SA: "${sa.name}" (${sa.type}) increase_rate ${sa.increaseRate} -> saMulti ${sa.suggestedSaMulti}`);
                    }
                    for (const skill of enemy.skills) {
                        if (skill.missing) { console.log(`        skill ${skill.id}: NON presente in enemy-skills-by-ids.json`); continue; }
                        console.log(`        skill ${skill.id} [${skill.effect.relevance}] ${skill.name}: ${skill.description}`);
                    }
                }
            }
        }
    }

    console.log('\n=== AI TYPES (non ancora collegati ai nemici) ===');
    for (const ai of result.aiTypes) {
        console.log(`  ai_type ${ai.aiType}: ${ai.rows.length} condizioni`);
        for (const row of ai.rows) {
            console.log(`    ${row.actionTypeName} | hp ${row.hpRange} | atk ${row.atkRate1}/${row.atkRate2} (1° colpo/2+ colpi) | max/turn ${row.maxNumPerTurn} | order ${row.attackOrderText} | weight ${row.weight}${row.weightPct !== null ? ` (${row.weightPct}%)` : ''}`);
        }
    }

    console.log('\n=== GAP / DA CHIARIRE ===');
    result.gaps.forEach((gap, index) => console.log(`  ${index + 1}. ${gap}`));
}

function main() {
    const result = buildPreview();
    printReport(result);
    if (result.previews.length || result.eventOutlines.length) {
        fs.mkdirSync(outDir, { recursive: true });
        const outFile = path.join(outDir, 'dokkandb-preview.json');
        const jsonSafe = { ...result, drafts: result.drafts.map(draft => ({ fileName: draft.fileName, stageId: draft.stageId, eventId: draft.eventId, stageNumber: draft.stageNumber })) };
        fs.writeFileSync(outFile, JSON.stringify(jsonSafe, null, 2), 'utf8');
        console.log(`\nJSON di preview scritto in ${path.relative(root, outFile)}`);
        for (const draft of result.drafts) {
            const draftFile = path.join(outDir, draft.fileName);
            fs.writeFileSync(draftFile, draft.content, 'utf8');
            console.log(`Draft stage scritto in ${path.relative(root, draftFile)}`);
        }
    }
}

main();
/**
 * Suggest data.js input definitions from an enemy's ATK-relevant skills.
 * @param {Object} enemy - normalized enemy preview (with `skills`)
 * @returns {{ inputs: Array<Object>, notes: Array<string> }}
 */
function suggestInputsForEnemy(enemy) {
    const inputs = [];
    const notes = [];
    const seen = new Set();
    const addInput = def => { if (!seen.has(def.id)) { seen.add(def.id); inputs.push(def); } };

    for (const skill of enemy.skills || []) {
        if (skill.missing) continue;
        const effect = skill.effect || {};
        if (effect.relevance === 'labels') {
            if (skill.efficacyType === 26) {
                const desc = skill.description || '';
                const fromTurnMatch = /(?:from|on) the (\d+)(?:st|nd|rd|th) turn/i.exec(desc);
                const fromTurn = fromTurnMatch ? Number(fromTurnMatch[1]) : (Number(skill.turn) > 0 ? Number(skill.turn) : 1);
                const defIgnore = Number.isFinite(Number(skill.effValue2)) ? Math.max(0, 100 - Number(skill.effValue2)) : 20;
                addInput({ id: 'turn_count', label: 'Current turn', type: 'number', min: 1, max: Math.max(fromTurn, 4), default: 1 });
                notes.push(`skill ${skill.id}: Critical Hit from turn ${fromTurn} (eff1 ${skill.effValue1}, eff2 ${skill.effValue2} -> defIgnore ${defIgnore}%) -> turn_count + dynamic _labels/_mods (pre-crit ATK; confirm defIgnore)`);
            } else {
                notes.push(`skill ${skill.id} (labels): ${skill.name} — label/modifier TBD`);
            }
            continue;
        }
        if (effect.relevance !== 'atk') {
            notes.push(`skill ${skill.id} (${effect.relevance || 'unknown'}): ${skill.name} — not needed for ATK formulas`);
            continue;
        }
        if (skill.efficacyType === 23) {
            const pct = Number(skill.effValue1) || 0;
            const hpMatch = /ATK \+(\d+)% when HP is (\d+)% or less/i.exec(skill.description || '');
            if (hpMatch) {
                const threshold = Number(hpMatch[2]);
                addInput({ id: 'hp_condition', label: `Is enemy's HP at ${threshold}% or less?`, type: 'checkbox', default: false });
                notes.push(`skill ${skill.id}: ATK +${pct}% when HP <= ${threshold}% -> hp_condition`);
            } else if (skill.execTimingType === 1 && skill.turn === 1) {
                addInput({ id: 'turn_count', label: 'Current turn', type: 'number', min: 1, max: 2, default: 1 });
                notes.push(`skill ${skill.id}: ATK +${pct}% on the 1st turn only -> turn_count (bonus when 1)`);
            } else {
                notes.push(`skill ${skill.id}: ATK +${pct}% (timing ${skill.execTimingType}, turn ${skill.turn}) — input needed, TODO`);
            }
        } else if (skill.efficacyType === 25) {
            const perHit = Number(skill.effValue1) || 0;
            const capPct = Number(skill.effValue2) || 0;
            const maxHits = perHit > 0 && capPct > 0 ? Math.ceil(capPct / perHit) : Math.max(capPct, perHit, 10);
            addInput({ id: 'tot_atks_received', label: 'Total ATKs received', type: 'number', min: 0, max: maxHits, default: 0 });
            notes.push(`skill ${skill.id}: ATK +${perHit}% per attack received (cap ${capPct}%) -> tot_atks_received (max ${maxHits})`);
        } else {
            notes.push(`skill ${skill.id}: efficacy ${skill.efficacyType} not mapped to an input yet`);
        }
    }
    return { inputs, notes };
}

/** Build the `sotPassive` expression for the ATK-related skills of an enemy. */
function buildAtkPassiveExpression(enemy) {
    const terms = [];
    for (const skill of enemy.skills || []) {
        if (skill.missing) continue;
        const effect = skill.effect || {};
        if (effect.relevance !== 'atk') continue;
        if (skill.efficacyType === 23) {
            const pct = Number(skill.effValue1) || 0;
            const hpMatch = /ATK \+(\d+)% when HP is (\d+)% or less/i.exec(skill.description || '');
            if (hpMatch) {
                terms.push(`(hp_condition ? ${pct / 100} : 0)`);
            } else if (skill.execTimingType === 1 && skill.turn === 1) {
                terms.push(`(turn_count >= 2 ? 0 : ${pct / 100})`);
            }
        } else if (skill.efficacyType === 25) {
            const perHit = Number(skill.effValue1) || 0;
            const capPct = Number(skill.effValue2) || 0;
            terms.push(`Math.min(tot_atks_received * ${perHit / 100}, ${capPct / 100})`);
        }
    }
    return terms.length ? `1 + ${terms.join(' + ')}` : '1';
}
/**
 * Build a draft `data.js` stage snippet + `formulas.js` stubs for a quest with
 * enemy_info, using the app's id/name conventions. Placeholders (TODO) mark
 * what the current dumps cannot fill yet (base ATK, element/rarity enums, images).
 */
function buildStageDraft(preview, outline, quest, aiTypes) {
    const dataLines = [];
    const formulaLines = [];
    const stageAiTypes = new Set();
    for (const battle of preview.battles) {
        for (const phase of battle.phases) {
            for (const enemy of phase.enemies) {
                if (enemy.stats && enemy.stats.aiType !== undefined && enemy.stats.aiType !== null) {
                    stageAiTypes.add(String(enemy.stats.aiType));
                }
            }
        }
    }
    const usedAiTypes = aiTypes.filter(ai => stageAiTypes.has(String(ai.aiType)));

    dataLines.push(`        // Event ${outline.id} — ${outline.name} — Stage ${quest.stageNumber}: ${quest.questName}`);
    dataLines.push('        {');
    dataLines.push(`            id: "${quest.stageId}",`);
    dataLines.push(`            name: ${JSON.stringify(quest.suggestedStageName)},`);
    dataLines.push('            battles: [');

    for (const battle of preview.battles) {
        dataLines.push('                {');
        dataLines.push(`                    id: "${battle.suggestedBattleId}",`);
        dataLines.push(`                    name: ${JSON.stringify(battle.suggestedBattleName)},`);
        dataLines.push('                    phases: [');

        for (const phase of battle.phases) {
            dataLines.push('                        {');
            dataLines.push(`                            id: "${phase.suggestedPhaseId}",`);
            dataLines.push(`                            name: ${JSON.stringify(phase.name)},`);
            dataLines.push('                            enemies: [');

            for (const enemy of phase.enemies) {
                const card = enemy.card || {};
                const { inputs, notes } = suggestInputsForEnemy(enemy);
                dataLines.push('                                {');
                dataLines.push(`                                    id: "${enemy.suggestedEnemyId}",`);
                dataLines.push(`                                    name: ${JSON.stringify(card.name || `Card ${enemy.cardId}`)},`);
                dataLines.push(`                                    image: "${localEnemyImage(card.resourceId) || ('TODO_image_card_' + card.resourceId)}",`);
                dataLines.push(`                                    typeIcon: "${(mapElementEnum(card.element) || {}).typeIcon || ('TODO_element_' + card.element)}",`);
                dataLines.push(`                                    rarityIcon: "${(mapRarityEnum(card.rarity) || {}).rarityIcon || ('TODO_rarity_' + card.rarity)}",`);
                dataLines.push(`                                    background: "${(mapElementEnum(card.element) || {}).background || ('TODO_bg_' + card.element)}",`);
                const aiSummaryText = (enemy.aiSummary || []).map(group =>
                    `${group.hpRange}: ${group.actions.map(a => `${a.name} x${a.count} (${a.firstHitRate}/${a.subsequentHitRate}, ${a.orderText}${a.nextAiType ? `, next ${a.nextAiType}` : ''})`).join(', ')} [${group.attackCount} attacks / ${group.slots} slots]`
                ).join(' | ');
                const outputs = deriveOutputsFromAi(enemy);
                const chainText = enemy.aiChain && enemy.aiChain.length > 1
                    ? `${enemy.aiChain.length} states${enemy.aiChain.loop ? ' (loop)' : ''}: ${enemy.aiChain.summary}`
                    : null;
                if (enemy.stats) {
                    dataLines.push(`                                    // event-stats: attack ${enemy.stats.attack} | defence ${enemy.stats.defence} | hp ${enemy.stats.hp} | ai_type ${enemy.stats.aiType} | first_turn ${enemy.stats.firstTurn} | multi_atk_num ${enemy.stats.multiAtkNum} | hp_gauges ${enemy.stats.extraHpGaugesCount}`);
                    if (aiSummaryText) dataLines.push(`                                    // AI ${enemy.stats.aiType}: ${aiSummaryText}`);
                    if (chainText) dataLines.push(`                                    // AI chain (next_ai_type): ${chainText}`);
                }
                notes.forEach(note => dataLines.push(`                                    // ${note}`));
                if (inputs.length) {
                    dataLines.push('                                    inputs: [');
                    inputs.forEach(def => dataLines.push(`                                        { id: "${def.id}", label: ${JSON.stringify(def.label)}, type: "${def.type}", ${def.type === 'number' ? `min: ${def.min}, max: ${def.max}, ` : ''}default: ${def.default} },`));
                    dataLines.push('                                    ],');
                } else {
                    dataLines.push('                                    inputs: [],');
                }
                dataLines.push(`                                    formula: "${enemy.suggestedEnemyId}",`);
                dataLines.push('                                    outputs: [');
                outputs.forEach(output => dataLines.push(`                                        { id: "${output.id}", label: ${JSON.stringify(output.label)} },`));
                dataLines.push('                                    ],');
                dataLines.push('                                },');
            }

            dataLines.push('                            ],');
            dataLines.push('                        },');
        }

        dataLines.push('                    ],');
        dataLines.push('                },');
    }

    dataLines.push('            ],');
    dataLines.push('        },');

    for (const battle of preview.battles) {
        for (const phase of battle.phases) {
            for (const enemy of phase.enemies) {
                const card = enemy.card || {};
                const { inputs, notes } = suggestInputsForEnemy(enemy);
                const firstSa = enemy.superAttacks[0] || null;
                const saMulti = firstSa ? firstSa.suggestedSaMulti : null;
                const outputs = deriveOutputsFromAi(enemy);
                const outputIds = new Set(outputs.map(output => output.id));
                const aiSummaryText = (enemy.aiSummary || []).map(group =>
                    `${group.hpRange}: ${group.actions.map(a => `${a.name} x${a.count} (${a.firstHitRate}/${a.subsequentHitRate}, ${a.orderText}${a.nextAiType ? `, next ${a.nextAiType}` : ''})`).join(', ')} [${group.attackCount} attacks / ${group.slots} slots]`
                ).join(' | ');

                formulaLines.push(`    // ${outline.name} – ${quest.suggestedStageName} – ${phase.name} – ${card.name || `Card ${enemy.cardId}`}`);
                formulaLines.push(`    ${enemy.suggestedEnemyId}: function (inputs) {`);
                for (const def of inputs) {
                    if (def.id === 'turn_count') {
                        formulaLines.push('        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;');
                    } else {
                        formulaLines.push(`        const ${def.id} = (inputs.${def.id} !== undefined && inputs.${def.id} !== null) ? inputs.${def.id} : ${def.default};`);
                    }
                }
                if (inputs.length) formulaLines.push('');
                if (enemy.stats && typeof enemy.stats.attack === 'number') {
                    formulaLines.push(`        const baseAtk = ${enemy.stats.attack}; // event-stats attack (defence ${enemy.stats.defence}, hp ${enemy.stats.hp}, ai_type ${enemy.stats.aiType}, multi_atk_num ${enemy.stats.multiAtkNum})`);
                } else {
                    formulaLines.push('        const baseAtk = 0; // TODO: attack value missing from event-stats payload');
                }
                formulaLines.push(`        const saMulti = ${saMulti !== null ? saMulti : '0 /* TODO */'}; // super-attacks.json increase_rate ${firstSa ? firstSa.increaseRate : 'n/d'}`);
                formulaLines.push(`        const sotPassive = ${buildAtkPassiveExpression(enemy)};`);
                if (aiSummaryText) formulaLines.push(`        // AI: ${aiSummaryText}`);
                if (enemy.aiChain && enemy.aiChain.length > 1) {
                    formulaLines.push(`        // AI chain (next_ai_type): ${enemy.aiChain.length} states${enemy.aiChain.loop ? ' (loop)' : ''}: ${enemy.aiChain.summary}`);
                }
                notes.filter(note => note.includes('Critical Hit')).forEach(note => formulaLines.push(`        // TODO label/mods: ${note}`));
                formulaLines.push('');
                const normalRate = aiFirstHitRate(enemy, 1);
                const superRate = aiFirstHitRate(enemy, 2);
                const aoeRow = aiActionRow(enemy, 3);
                formulaLines.push(`        const normalAtk = baseAtk * sotPassive${normalRate !== 100 ? ` * ${normalRate / 100}` : ''};${normalRate !== 100 ? ' // Normal ATK first-hit rate' : ''}`);
                if (outputIds.has('super_atk')) {
                    formulaLines.push(`        const superAtk = baseAtk * saMulti * sotPassive${superRate !== 100 ? ` * ${superRate / 100}` : ''};${superRate !== 100 ? ' // Super ATK first-hit rate' : ''}`);
                }
                if (outputIds.has('aoe_atk')) {
                    const aoeRate2 = aoeRow && typeof aoeRow.atkRate2 === 'number' ? aoeRow.atkRate2 : 50;
                    const aoeRate1 = aoeRow && typeof aoeRow.atkRate1 === 'number' ? aoeRow.atkRate1 : 100;
                    formulaLines.push(`        const aoeAtk = normalAtk * ${aoeRate2 / 100}; // AOE hits 2+: rate ${aoeRate2}% (first hit ${aoeRate1}%)`);
                }
                formulaLines.push('');
                formulaLines.push('        return {');
                if (outputIds.has('normal_atk')) formulaLines.push('            normal_atk: normalAtk,');
                if (outputIds.has('super_atk')) formulaLines.push('            super_atk: superAtk,');
                if (outputIds.has('aoe_atk')) formulaLines.push('            aoe_atk: aoeAtk,');
                formulaLines.push('        };');
                formulaLines.push('    },');
                formulaLines.push('');
            }
        }
    }

    const content = [
        '// Draft generato da scripts/dokkandb-preview.js — NON incollare senza aver risolto i TODO',
        `// Event ${outline.id} — ${outline.name}`,
        `// Stage ${quest.stageNumber}: ${quest.suggestedStageName} (id ${quest.stageId}, difficulty ${quest.difficulty})`,
        '// AI semantics: action_type 0 None / 1 Normal ATK / 2 Super ATK / 3 AOE / 4 Heal / 5 Countdown; atk_rate_1 = 1° colpo, atk_rate_2 = colpo 2+; attack_order = slot (0..3), -2 = random, -1 = unspecified (TBD); weight = probabilità relativa (normalizzata per ai_type/fascia HP, non usata dal sito); next_ai_type = catena turno-per-turno.',
        '// Mancano: enum element/rarity -> icone, immagini locali.',
        `// AI types usati in questo stage: ${usedAiTypes.map(ai => `${ai.aiType} (${ai.rows.length} righe${[...new Set(ai.rows.map(r => r.nextAiType).filter(Boolean))].length ? `, next → ${[...new Set(ai.rows.map(r => r.nextAiType).filter(Boolean))].join('/')}` : ''})`).join(', ') || 'nessuno'}`,
        '',
        '// ===== js/data.js (snippet: stage da incollare in stages: [ ... ] dell evento) =====',
        ...dataLines,
        '',
        '// ===== js/formulas.js (stubs da incollare in formulaFunctions) =====',
        ...formulaLines,
        '',
    ].join('\n');

    return {
        fileName: `dokkandb-${outline.id}-stage${quest.stageNumber}-draft.js`,
        stageId: quest.stageId,
        eventId: outline.id,
        stageNumber: quest.stageNumber,
        content,
    };
}
/**
 * Extract real enemy parameters from event-stats payload.sugoroku.events.
 * Battle events have type 301; content.enemies is an array (one entry per
 * round, each a list of enemies) aligned with content.battle_info[].round_id.
 * @param {Object} payload - event-stats entry payload
 * @returns {Map<string, Array<Object>>} roundId -> enemy parameter list
 */
function extractEnemyParams(payload) {
    const byRoundId = new Map();
    const events = payload && payload.sugoroku && payload.sugoroku.events;
    if (!events || typeof events !== 'object') return byRoundId;

    for (const key of Object.keys(events)) {
        const event = events[key];
        if (!event || event.type !== 301 || !event.content) continue;
        const content = event.content;
        const rounds = Array.isArray(content.enemies) ? content.enemies : [];
        const battleInfo = Array.isArray(content.battle_info) ? content.battle_info : [];
        rounds.forEach((enemyList, index) => {
            const roundId = battleInfo[index] && battleInfo[index].round_id;
            if (roundId === undefined || roundId === null) return;
            const params = (Array.isArray(enemyList) ? enemyList : []).map(enemy => ({
                cardId: enemy.card_id,
                attack: enemy.attack,
                defence: enemy.defence,
                hp: enemy.hp,
                aiType: enemy.ai_type,
                firstTurn: enemy.first_turn,
                multiAtkNum: enemy.multi_atk_num,
                extraHpGaugesCount: enemy.extra_hp_gauges_count,
                enemySkillIds: enemy.enemy_skill_ids || [],
                isNecessaryToDefeat: enemy.is_necessary_to_defeat,
                finishSpecialInformHp: enemy.finish_special_inform_hp,
            }));
            byRoundId.set(String(roundId), params);
        });
    }
    return byRoundId;
}

/** Normalize enemy-ai-conditions rows for reports / drafts. */
function summarizeAiRows(rows) {
    const list = rows || [];
    const weightSums = new Map();
    for (const row of list) {
        const key = `${row.ai_type}|${row.hp_rate_begin}|${row.hp_rate_end}`;
        weightSums.set(key, (weightSums.get(key) || 0) + (Number(row.weight) || 0));
    }
    return list.map(row => {
        const key = `${row.ai_type}|${row.hp_rate_begin}|${row.hp_rate_end}`;
        const weightSum = weightSums.get(key) || 0;
        const weight = Number(row.weight) || 0;
        return {
            actionType: row.action_type,
            actionTypeName: ACTION_TYPE_NAMES[row.action_type] || `type ${row.action_type}`,
            hpRange: `${row.hp_rate_begin}-${row.hp_rate_end}%`,
            weight: row.weight,
            weightPct: weightSum > 0 ? Math.round((weight / weightSum) * 1000) / 10 : null,
            atkRate1: row.atk_rate_1,
            atkRate2: row.atk_rate_2,
            maxNumPerTurn: row.max_num_per_turn,
            minInterval: row.min_interval,
            maxNumber: row.max_number,
            attackOrder: row.attack_order,
            attackOrderText: attackOrderText(row.attack_order),
            nextAiType: row.next_ai_type !== undefined ? row.next_ai_type : null,
            recoverHpRate: row.recover_hp_rate,
        };
    });
}

/** Short action code used by AI chain summaries (N=Normal, S=Super, AOE, None, ...). */
function actionCode(actionType) {
    return ({ 0: 'None', 1: 'N', 2: 'S', 3: 'AOE', 4: 'Heal', 5: 'CD' })[actionType] || `T${actionType}`;
}

/**
 * Follow `next_ai_type` starting from `startAiType` (1769 dumps): each ai_type
 * is one turn state in a looped sequence, not an HP band. Returns the walked
 * steps plus a compressed run summary like `5N ×5 → 1S → 2None ×2 → 4S ×4`.
 */
function summarizeAiChain(aiByType, startAiType, maxStates = 40) {
    if (startAiType === null || startAiType === undefined) return null;
    const steps = [];
    const seen = new Set();
    const actionTypes = new Set();
    let current = startAiType;
    let loop = false;
    while (current !== null && current !== undefined && steps.length < maxStates) {
        const key = String(current);
        if (seen.has(key)) { loop = true; break; }
        seen.add(key);
        const rows = (aiByType.get(key) || []).slice().sort((a, b) => (a.id || 0) - (b.id || 0));
        if (!rows.length) break;
        const counts = new Map();
        for (const row of rows) {
            actionTypes.add(row.action_type);
            counts.set(row.action_type, (counts.get(row.action_type) || 0) + Number(row.max_num_per_turn || 0));
        }
        const pattern = [...counts.entries()].map(([type, count]) => `${count}${actionCode(type)}`).join('+');
        steps.push({ aiType: current, pattern });
        const nexts = [...new Set(rows.map(row => row.next_ai_type).filter(value => value !== null && value !== undefined))];
        current = nexts.length ? nexts[0] : null;
    }
    const runs = [];
    for (const step of steps) {
        const last = runs[runs.length - 1];
        if (last && last.pattern === step.pattern) last.count += 1;
        else runs.push({ pattern: step.pattern, count: 1 });
    }
    return {
        length: steps.length,
        loop,
        steps,
        actionTypes: [...actionTypes].sort((a, b) => a - b),
        summary: runs.map(run => `${run.pattern}${run.count > 1 ? ` ×${run.count}` : ''}`).join(' → '),
    };
}

/**
 * Group AI rows by HP band with decoded semantics:
 *   actions: [{ actionType, name, count, firstHitRate, subsequentHitRate, order }]
 *   attackCount: actions of type Normal ATK / Super ATK / AOE (count)
 *   slots: total counted slots (includes None / Heal / Countdown)
 */
function summarizeAiProfile(rows) {
    const groups = new Map();
    for (const row of rows || []) {
        const hpRange = `${row.hp_rate_begin}-${row.hp_rate_end}%`;
        if (!groups.has(hpRange)) groups.set(hpRange, { hpRange, actions: [] });
        groups.get(hpRange).actions.push({
            actionType: row.action_type,
            name: ACTION_TYPE_NAMES[row.action_type] || `type ${row.action_type}`,
            count: row.max_num_per_turn,
            firstHitRate: row.atk_rate_1,
            subsequentHitRate: row.atk_rate_2,
            order: row.attack_order,
            orderText: attackOrderText(row.attack_order),
            nextAiType: row.next_ai_type !== undefined ? row.next_ai_type : null,
            weight: row.weight,
        });
    }
    return [...groups.values()].map(group => {
        const weightSum = group.actions.reduce((total, action) => total + (Number(action.weight) || 0), 0);
        for (const action of group.actions) {
            const weight = Number(action.weight) || 0;
            action.weightPct = weightSum > 0 ? Math.round((weight / weightSum) * 1000) / 10 : null;
        }
        return {
            ...group,
            attackCount: group.actions.filter(a => a.actionType >= 1 && a.actionType <= 3)
                .reduce((total, action) => total + action.count, 0),
            slots: group.actions.reduce((total, action) => total + action.count, 0),
        };
    });
}

/** Default data.js outputs derived from the enemy AI action types. */
function deriveOutputsFromAi(enemy) {
    const rows = enemy.aiProfile || [];
    const chainTypes = (enemy.aiChain && enemy.aiChain.actionTypes) || [];
    const hasAction = type => rows.some(row => row.actionType === type) || chainTypes.includes(type);
    if (!rows.length) {
        return [
            { id: 'normal_atk', label: 'Normal ATK' },
            { id: 'super_atk', label: 'Super ATK' },
        ];
    }
    const outputs = [];
    if (hasAction(1) || hasAction(2) || hasAction(3)) outputs.push({ id: 'normal_atk', label: 'Normal ATK' });
    if (hasAction(2)) outputs.push({ id: 'super_atk', label: 'Super ATK' });
    if (hasAction(3)) outputs.push({ id: 'aoe_atk', label: 'AOE ATK 2+' });
    if (!outputs.length) outputs.push({ id: 'normal_atk', label: 'Normal ATK' });
    return outputs;
}

/** Rate (percent) of an AI action type's first hit, default 100. */
function aiFirstHitRate(enemy, actionType) {
    const row = (enemy.aiProfile || []).find(item => item.actionType === actionType);
    return row && typeof row.atkRate1 === 'number' ? row.atkRate1 : 100;
}

/** AI row for a given action type (first match), or null. */
function aiActionRow(enemy, actionType) {
    return (enemy.aiProfile || []).find(item => item.actionType === actionType) || null;
}