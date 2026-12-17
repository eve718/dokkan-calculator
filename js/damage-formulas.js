/**
 * Damage Taken Calculation Formulas
 *
 * Each formula receives:
 *   characterInputs  – { char_defense, char_stacked_def, char_damage_reduction,
 *                         char_type, char_class, char_type_def_boost, char_passive_guard }
 *   enemyAttackResults – { normal_atk, super_atk, … }  (from formulas.js — PRE-crit ATK)
 *   enemyProperties  – { enemy_type, enemy_class,
 *                         [atkKey]_def_ignore, [atkKey]_def_lower }
 *
 * Returns damage keys derived from ATK keys:  normal_atk → normal_damage, etc.
 *
 * Type cycle (each type is strong against the next):
 *   STR → PHY → INT → TEQ → AGL → STR
 *
 * Relationship logic (from enemy's perspective):
 *   enemy type BEATS char type  → type advantage
 *   char type BEATS enemy type  → type disadvantage
 *   otherwise                   → neutral
 *
 * Class: 'Super' or 'Extreme'. Opposite class = different; same class = same.
 *
 * ─── Type multipliers (normal / crit attacks) ────────────────────────────────
 *
 * NORMAL ATTACKS:
 *   - advantage,  opposite class : 1.50
 *   - advantage,  same class     : 1.25
 *   - neutral,    opposite class : 1.15
 *   - neutral,    same class     : 1.00
 *   - disadvantage, opposite cls : 1.00
 *   - disadvantage, same class   : 0.90
 *
 * CRIT ATTACKS (def-ignoring):
 *   The enemy ATK in the event data is ALWAYS the pre-crit value; the crit
 *   multiplier (×1.5) is applied here (CRIT_ATK_MULTIPLIER), not in
 *   js/formulas.js. An attack is a crit when it ignores DEF (defIgnorePct > 0),
 *   i.e. outputs labelled "… (ignores N% DEF)" or formulas returning such _labels.
 *   - advantage or neutral        : 1.00
 *   - disadvantage, opposite cls  : 1.00 − typeDefBoostLv × 0.01
 *   - disadvantage, same class    : 0.90 − typeDefBoostLv × 0.01
 *   damage = enemyATK × 1.5 × typeMulti × (1 − dmgReductionPct/100)
 *            − effectiveDEF × (1 − defIgnorePct/100)
 *
 * PASSIVE GUARD:
 *   Replaces the type multiplier with 0.80 for all attacks.
 *   Final result is halved (×0.5).
 *   If enemy is type disadvantage: effective multiplier = 0.80 − typeDefBoostLv × 0.01
 *   Crits against a guard character still get enemyATK × 1.5 and
 *   DEF × (1 − defIgnorePct/100), and are still halved at the end.
 *
 * ─── DEF mechanics ───────────────────────────────────────────────────────────
 *
 * The DEF value entered by the player ALREADY includes their stacked DEF buff,
 * so effective DEF is:
 *   effectiveDEF = baseDEF / (1 + stackedDefPct/100) × (1 + stackedDefPct/100 − defLowerPct/100)
 * (stackedDefPct only matters when the enemy has a DEF-lowering attack).
 * Shared helper: getEffectiveDefense(baseDEF, stackedDefPct, defLowerPct).
 *
 * ─── Final damage formulas ───────────────────────────────────────────────────
 *
 * Normal attack (no crit / no guard):
 *   damage = enemyATK × typeMulti × (1 − dmgReductionPct/100) − effectiveDEF
 *
 * Type-disadvantage normal attack (no crit / no guard):
 *   damage = (enemyATK × (typeMulti − typeDefBoostLv × 0.01) × (1 − dmgReductionPct/100) − effectiveDEF) × 0.5
 *
 * Crit attack:
 *   damage = enemyATK × 1.5 × typeMulti × (1 − dmgReductionPct/100) − effectiveDEF × (1 − defIgnorePct/100)
 *   (typeMulti absorbs disadvantage penalty; no ×0.5)
 *
 * Passive-guard (any attack):
 *   damage = (enemyATK × (crit ? 1.5 : 1) × guardMulti × (1 − dmgReductionPct/100) − effectiveDEF*) × 0.5
 *   where guardMulti = 0.80, or 0.80 − typeDefBoostLv × 0.01 if type disadvantage, and
 *   effectiveDEF* = effectiveDEF × (1 − defIgnorePct/100) for crits.
 *
 * Values ≤ 0 map to 'DD' ("Double Digits"), also when ATK itself is 0.
 */

// ─── Type helpers ─────────────────────────────────────────────────────────────

const TYPE_CYCLE = { STR: 'PHY', PHY: 'INT', INT: 'TEQ', TEQ: 'AGL', AGL: 'STR' };
const CRIT_ATK_MULTIPLIER = 1.5;

/**
 * Turn raw min/max damage into the displayed range. Any bound ≤ 0 becomes the
 * 'DD' marker, rendered in the UI as "Double Digits".
 * @param {number} rawMin
 * @param {number} rawMax
 * @returns {{min: number|string, max: number|string}}
 */
function normalizeDamageRange(rawMin, rawMax) {
    return {
        min: rawMin <= 0 ? 'DD' : Math.round(rawMin),
        max: rawMax <= 0 ? 'DD' : Math.round(rawMax),
    };
}

/**
 * Returns 'advantage' | 'neutral' | 'disadvantage' from the enemy's perspective.
 */
function getTypeRelation(enemyType, charType) {
    if (!enemyType || !charType) return 'neutral';
    if (TYPE_CYCLE[enemyType] === charType) return 'advantage';
    if (TYPE_CYCLE[charType] === enemyType) return 'disadvantage';
    return 'neutral';
}

/**
 * Whether enemy and character are in the same class ('Super'/'Extreme').
 */
function isSameClass(enemyClass, charClass) {
    return (enemyClass || 'Super').toLowerCase() === (charClass || 'Super').toLowerCase();
}

// ─── Shared damage math ───────────────────────────────────────────────────────

/**
 * Effective DEF: baseDEF / (1 + stacked%) × (1 + stacked% − defLower%).
 * The DEF value already includes the stacked buff, hence the division.
 * @param {number} baseDEF
 * @param {number} [stackedDefPct]
 * @param {number} [defLowerPct]
 * @returns {number}
 */
function getEffectiveDefense(baseDEF, stackedDefPct = 0, defLowerPct = 0) {
    const stacked = stackedDefPct / 100;
    return (baseDEF || 0) / (1 + stacked) * (1 + stacked - (defLowerPct || 0) / 100);
}

/**
 * Damage of a single attack (before the 0–3% min/max variance and DD marking).
 * Shared by the event damage engine (createDefaultDamageFormula) and the
 * standalone Damage Calculator (calculateStandaloneDamage in calculator.js).
 *
 * @param {Object} params
 * @param {number} params.atk - pre-crit enemy ATK
 * @param {string} params.relation - 'advantage' | 'neutral' | 'disadvantage' (enemy perspective)
 * @param {boolean} params.sameClass
 * @param {boolean} [params.isCrit]
 * @param {number} [params.defIgnorePct] - 0–100 (only used when isCrit)
 * @param {number} [params.effectiveDEF]
 * @param {number} [params.dmgReductionPct] - 0–100
 * @param {number} [params.typeDefBoostLv]
 * @param {boolean} [params.passiveGuard]
 * @returns {number} raw damage
 */
function computeAttackDamage({
    atk,
    relation,
    sameClass,
    isCrit = false,
    defIgnorePct = 0,
    effectiveDEF = 0,
    dmgReductionPct = 0,
    typeDefBoostLv = 0,
    passiveGuard = false,
}) {
    const dmgMult = 1 - dmgReductionPct / 100;
    // Crits multiply the pre-crit ATK by 1.5 (applies to every branch, guard included).
    const attackPower = atk * (isCrit ? CRIT_ATK_MULTIPLIER : 1);
    const defAfterIgnore = effectiveDEF * (1 - defIgnorePct / 100);

    if (passiveGuard) {
        let guardMulti = 0.80;
        if (relation === 'disadvantage') guardMulti -= typeDefBoostLv * 0.01;
        const defForGuard = isCrit ? defAfterIgnore : effectiveDEF;
        return (attackPower * guardMulti * dmgMult - defForGuard) * 0.5;
    }

    if (isCrit) {
        let typeMulti = 1.00;
        if (relation === 'disadvantage') {
            typeMulti = sameClass ? 0.90 - typeDefBoostLv * 0.01 : 1.00 - typeDefBoostLv * 0.01;
        }
        return attackPower * typeMulti * dmgMult - defAfterIgnore;
    }

    if (relation === 'disadvantage') {
        const typeMulti = sameClass ? 0.90 : 1.00;
        return (attackPower * (typeMulti - typeDefBoostLv * 0.01) * dmgMult - effectiveDEF) * 0.5;
    }

    const typeMulti = relation === 'advantage'
        ? (sameClass ? 1.25 : 1.50)
        : (sameClass ? 1.00 : 1.15);
    return attackPower * typeMulti * dmgMult - effectiveDEF;
}

// ─── Core formula ─────────────────────────────────────────────────────────────

const createDefaultDamageFormula = () => function (data) {
    const { characterInputs, enemyAttackResults, enemyProperties } = data;

    const baseDEF = characterInputs.char_defense || 0;
    const stackedDefPct = characterInputs.char_stacked_def || 0;   // % (0–100)
    const dmgReductionPct = characterInputs.char_damage_reduction || 0;   // % (0–100)
    const typeDefBoostLv = characterInputs.char_type_def_boost || 0;   // level (integer)
    const passiveGuard = characterInputs.char_passive_guard || false;
    const charType = (characterInputs.char_type || 'STR').toUpperCase();
    const charClass = (characterInputs.char_class || 'Super');

    const enemyType = (enemyProperties.enemy_type || null);
    const enemyClass = (enemyProperties.enemy_class || 'Super');

    const relation = getTypeRelation(enemyType, charType);
    const sameClass = isSameClass(enemyClass, charClass);

    const result = {};

    for (const [atkKey, atkValue] of Object.entries(enemyAttackResults)) {
        if (typeof atkValue !== 'number') continue;

        const damageKey = atkKey.replace(/_atk\d*$/, (m) => m.replace('_atk', '_damage'));
        const defIgnorePct = enemyProperties[atkKey + '_def_ignore'] || 0;   // % (0–100)
        const defLowerPct = enemyProperties[atkKey + '_def_lower'] || 0;   // % (0–100)
        const isCrit = defIgnorePct > 0;

        const effectiveDEF = getEffectiveDefense(baseDEF, stackedDefPct, defLowerPct);

        // Apply ±variance: ATK ranges from base×1.0 to base×1.03
        const atkMin = atkValue;
        const atkMax = atkValue * 1.03;

        // Compute raw damage for a given atk value
        const computeDamage = (atk) => computeAttackDamage({
            atk, relation, sameClass, isCrit, defIgnorePct,
            effectiveDEF, dmgReductionPct, typeDefBoostLv, passiveGuard,
        });

        const rawMin = computeDamage(atkMin);
        const rawMax = computeDamage(atkMax);

        // Values ≤ 0 map to 'DD' ("Double Digits")
        result[damageKey] = normalizeDamageRange(rawMin, rawMax);
    }

    return result;
};

// Registry – add enemy-specific overrides here when needed.
const damageTakenFunctions = {};

/**
 * Returns the damage formula for the given formula ID,
 * falling back to the default formula if none is registered.
 * @param {string} formulaId
 * @returns {Function}
 */
const getDamageTakenFormulaById = (formulaId) =>
    damageTakenFunctions[formulaId] || createDefaultDamageFormula();