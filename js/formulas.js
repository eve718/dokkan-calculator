/**
 * Formula Functions Module
 *
 * Contains calculation functions for each enemy's ATK values.
 * Each function is keyed by a numeric enemy ID (as string key in object).
 * Functions accept an inputs object and return {normal_atk, super_atk, ...} results.
 *
 * Crit attacks (`crit_*` outputs, or outputs whose `_labels` switch to
 * "Crit ... (ignores N% DEF)") return the PRE-crit ATK: the 1.5x crit multiplier is
 * applied by the damage engine (js/damage-formulas.js computeAttackDamage), for both
 * "My Damage" and the standalone Damage Calculator. Do NOT bake * 1.5 into formulas.
 *
 * These functions are called by calculator.js based on enemy.formula value from data.js.
 * The formula must exist in this object or an error will be logged.
 */

// Formula functions for each enemy type
const formulaFunctions = {
    //Supreme Magnificent Battle [Next-Generation Saiyans Edition] Level 1: Vs. Goten (Kid)
    1726001511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1350000;
        const saMulti = 2.2;

        const sotPassive = 1 + turnCount * 0.5;
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1726001521: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1410000;
        const saMulti = 2.8;
        const stackSuper = 0.5;

        const sotPassive = 1 + turnCount * 0.9;
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 + stackSuper - atkDebuffSuper > 0 ? 1 + stackSuper - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Supreme Magnificent Battle [Next-Generation Saiyans Edition] Level 2: Vs. Trunks (Kid)
    1726002511: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 5500000;
        const saMulti = 2.2;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1726002521: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 6000000;
        const saMulti = 2.8;

        const sotPassive = 1 - 0.2 * turnCount;
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //Supreme Magnificent Battle [Next-Generation Saiyans Edition] Level 3: Vs. Gohan (Teen)
    1726003511: function (inputs) {
        const turnAtksReceived = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 1;
        const baseAtk = 4000000;
        const saMulti = 2.8;
        const stackSuper = 0.5;

        const sotPassive = 1 - turnAtksReceived * 0.05;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1726003521: function (inputs) {
        const totAtksReceived = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 1;
        const baseAtk = 600000;
        const saMulti = 2.8;
        const stackSuper = 0.5;

        const sotPassive = 1 + totAtksReceived;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Supreme Magnificent Battle [Next-Generation Saiyans Edition] Level 4: Vs. Gohan & Goten & Trunks Part 1
    1726004511: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 2120000;
        const saMulti = 3.5;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //Supreme Magnificent Battle [Next-Generation Saiyans Edition] Level 5: Vs. Gohan & Goten & Trunks Part 2
    1726005511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 300000;
        const saMulti = 3;

        const sotPassive = turnCount < 4 ? 1 : 1 + (turnCount - 3) * 2;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * saMulti;

        return {
            normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    1726005512: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 1100000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = turnCount < 2 ? 1 : turnCount;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);
        const aoeAtk2 = normalAtk2 * 0.5;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    //Special Battle 2025 Level 1: Stage 1
    1722001511: function (inputs) {
        const totAtksReceived = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 1;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const zamasuDefeated = inputs.defeated_1722001512 === true;
        const baseAtk = 1250000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + (zamasuDefeated ? 0 : 0.5);
        const onAtkPassive = 1 + 0.3 * totAtksReceived;
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * onAtkPassive * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const aoeAtk = normalAtk * 0.5;
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * onAtkPassive * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = baseAtk * sotPassive * (1 - atkDebuffPassive) * onAtkPassive * (1 + stackSuper - atkDebuffSuper > 0 ? 1 + stackSuper - atkDebuffSuper : 0);
        const aoeAtk2 = normalAtk2 * 0.5;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    1722001512: function (inputs) {
        const baseAtk = 1600000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //Special Battle 2025 Level 2: Stage 2
    1722002511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const vegetaDefeated = inputs.defeated_1722002512 === true;
        const baseAtk = 800000;
        const saMulti = 3.5;
        const stackSuper = 0.3;

        const sotPassive = 1 + (vegetaDefeated ? 0 : 0.5) + (turnCount < 3 ? 0 : 1.6);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1722002512: function (inputs) {
        const baseAtk = 1600000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //Special Battle 2025 Level 3: Stage 3
    1722003511: function (inputs) {
        const territorySkill = inputs.territory_skill || false;
        const baseAtk = 800000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = territorySkill ? 2 : 1;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const aoeAtk = normalAtk * 0.5;
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);
        const aoeAtk2 = normalAtk2 * 0.5;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    //Special Battle 2025 Level 4: Stage 4
    1722004511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 900000;
        const saMulti = 3;
        const stackSuper = 1;

        const sotPassive = 1 + turnCount * 0.4;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Pure Saiyans Edition] Level 1: Vs. Raditz
    1729001511: function (inputs) {
        const teamGokuCharacter = inputs.team_goku_character || false;
        const baseAtk = 880000;
        const saMulti = 2.8;

        const sotPassive = teamGokuCharacter ? 1.5 : 1;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Pure Saiyans Edition] Level 2: Vs. Nappa & Vegeta
    1729002511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 820000;
        const saMulti = 2.8;
        const stackSuper = 0.3;

        const sotPassive = turnCount < 5 ? 1 : 3;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1729002521: function (inputs) {
        const turnAtksReceived = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 1;
        const baseAtk = 850000;
        const saMulti = 3;

        const sotPassive = 1 + 0.3 * turnAtksReceived;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * saMulti;

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
        };
    },

    1729002531: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1200000;
        const saMulti = 3.5;

        const sotPassive = 1 + 0.5 * turnCount;
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);;
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Pure Saiyans Edition] Level 3: Vs. Majin Vegeta
    1729003511: function (inputs) {
        const hpCondition = inputs.hp_condition || false;
        const baseAtk = 1630000;
        const saMulti = 2.8;
        const stackSuper = 0.3;

        const sotPassive = hpCondition ? 2 : 1;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Pure Saiyans Edition] Level 4: Vs. Cabba
    1729004511: function (inputs) {
        const baseAtk = 825000;
        const saMulti = 2.2;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1729004521: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 1150000;
        const saMulti = 2.8;

        const sotPassive = (turnCount < 2 ? 1 : 1.5) + (turnCount < 4 ? 0 : 1);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * saMulti;

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
        };
    },

    1729004531: function (inputs) {
        const totAtksReceived = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;
        const baseAtk = 650000;
        const saMulti1 = 2.8;
        const saMulti2 = 3;

        const sotPassive = 1 + totAtksReceived * 0.15;
        const normalAtk = baseAtk * sotPassive;
        const superAtk1 = baseAtk * sotPassive * saMulti1;
        const superAtk2 = baseAtk * sotPassive * saMulti2;

        return {
            normal_atk: normalAtk,
            crit_super_atk: superAtk1,
            crit_super_atk2: superAtk2,
        };
    },

    //Ultimate Red Zone [Pure Saiyans Edition] Level 5: Vs. Caulifla & Kale
    1729005511: function (inputs) {
        const baseAtk = 1220000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1729005521: function (inputs) {
        const baseAtk = 800000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            crit_normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    1729005531: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 1600000;
        const saMulti = 3;

        const sotPassive = 1 + turnCount * 0.3 + (turnCount < 3 ? 0 : 0.5);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1729005532: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 1000000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + turnCount * 0.3 + (turnCount < 3 ? 0 : 1);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);

        return {
            crit_normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Pure Saiyans Edition] Level 6: Vs. Broly
    1729006511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 620000;
        const saMulti = 2.8;

        const sotPassive = 1 + turnCount * 0.5;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1729006521: function (inputs) {
        const baseAtk = 850000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1729006531: function (inputs) {
        const territorySkill = inputs.territory_skill || false;
        const baseAtk = 1250000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = territorySkill ? 1.5 : 1;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const aoeAtk = normalAtk * 0.5;
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper);
        const aoeAtk2 = normalAtk2 * 0.5;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    1729006541: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const totAtksReceived = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 1;
        const baseAtk = 1200000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + 0.3 * turnCount;
        const onAtkPassive = 1 + 0.05 * totAtksReceived;
        const normalAtk = baseAtk * sotPassive * onAtkPassive;
        const superAtk = baseAtk * sotPassive * onAtkPassive * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [DAIMA Edition] Level 1: Stage 1
    1733001511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 580000;
        const saMulti1 = 2.8;
        const saMulti2 = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + (turnCount < 2 ? 0 : 2);
        const normalAtk = baseAtk * sotPassive;
        const superAtk1 = baseAtk * sotPassive * (saMulti1 + stackSuper);
        const superAtk2 = baseAtk * sotPassive * (saMulti2 + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            crit_super_atk: superAtk1,
            crit_super_atk2: superAtk2,
        };
    },

    //Ultimate Red Zone [DAIMA Edition] Level 2: Stage 2
    1733002511: function (inputs) {
        const territorySkill = inputs.territory_skill || false;
        const hpCondition = inputs.hp_condition || false;
        const baseAtk = 780000;
        const saMulti = 2.8;
        const stackSuper = 0.3;

        const sotPassive = (territorySkill ? 2.5 : 1) + (hpCondition ? 0.5 : 0);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [DAIMA Edition] Level 3: Stage 3
    1733003511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 900000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 + (turnCount < 5 ? turnCount * 0.5 : 2.5);
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const aoeAtk = normalAtk;
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 + stackSuper - atkDebuffSuper > 0 ? 1 + stackSuper - atkDebuffSuper : 0);
        const aoeAtk2 = normalAtk2;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Artificial Life Forms Edition] Level 1: Vs. Meta-Rilldo
    1736001511: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1000000;
        const saMulti = 2.8;
        const stackSuper = 0;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1736001521: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1100000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = baseAtk * (1 - atkDebuffPassive) * (1 + stackSuper - atkDebuffSuper > 0 ? 1 + stackSuper - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1736001531: function (inputs) {
        const territorySkill = inputs.territory_skill || false;
        const baseAtk = 2000000;
        const saMulti = 3.5;
        const stackSuper = 0.5;

        const sotPassive = 1 + (territorySkill ? 0.5 : 0);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Artificial Life Forms Edition] Level 2: Vs. Baby
    1736002511: function (inputs) {
        const teamPureSaiyansCategory = inputs.team_pure_saiyans_category || false;
        const teamHybridSaiyansCategory = inputs.team_hybrid_saiyans_category || false;
        const teamArtificialLifeFormsCategory = inputs.team_artificial_life_forms_category || false;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 750000;
        const saMulti = 2.8;
        const stackSuper = 0;

        const sotPassive = 1 + (teamPureSaiyansCategory ? 0.05 : 0) + (teamHybridSaiyansCategory ? 0.05 : 0) + (teamArtificialLifeFormsCategory ? -0.03 : 0);
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1736002521: function (inputs) {
        const teamPureSaiyansCategory = inputs.team_pure_saiyans_category || false;
        const teamHybridSaiyansCategory = inputs.team_hybrid_saiyans_category || false;
        const teamArtificialLifeFormsCategory = inputs.team_artificial_life_forms_category || false;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 850000;
        const saMulti = 2.8;
        const stackSuper = 0.5;

        const sotPassive = 1 + (teamPureSaiyansCategory ? 0.1 : 0) + (teamHybridSaiyansCategory ? 0.1 : 0) + (teamArtificialLifeFormsCategory ? -0.05 : 0);
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1736002531: function (inputs) {
        const teamPureSaiyansCategory = inputs.team_pure_saiyans_category || false;
        const teamHybridSaiyansCategory = inputs.team_hybrid_saiyans_category || false;
        const teamArtificialLifeFormsCategory = inputs.team_artificial_life_forms_category || false;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1050000;
        const saMulti = 2.8;
        const stackSuper = 0.5;

        const sotPassive = 1 + (teamPureSaiyansCategory ? 0.15 : 0) + (teamHybridSaiyansCategory ? 0.15 : 0) + (teamArtificialLifeFormsCategory ? -0.1 : 0);
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1736002541: function (inputs) {
        const teamPureSaiyansCategory = inputs.team_pure_saiyans_category || false;
        const teamHybridSaiyansCategory = inputs.team_hybrid_saiyans_category || false;
        const teamArtificialLifeFormsCategory = inputs.team_artificial_life_forms_category || false;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1350000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + (teamPureSaiyansCategory ? 0.2 : 0) + (teamHybridSaiyansCategory ? 0.2 : 0) + (teamArtificialLifeFormsCategory ? -0.1 : 0);
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const aoeAtk = normalAtk * 0.5;
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const aoeAtk2 = normalAtk2 * 0.5;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    1736002551: function (inputs) {
        const teamPureSaiyansCategory = inputs.team_pure_saiyans_category || false;
        const teamHybridSaiyansCategory = inputs.team_hybrid_saiyans_category || false;
        const teamArtificialLifeFormsCategory = inputs.team_artificial_life_forms_category || false;
        const baseAtk = 1800000;
        const saMulti = 3;
        const stackSuper = 1;

        const sotPassive = 1 + (teamPureSaiyansCategory ? 0.25 : 0) + (teamHybridSaiyansCategory ? 0.25 : 0) + (teamArtificialLifeFormsCategory ? -0.1 : 0);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Artificial Life Forms Edition] Level 3: Vs. Metal Cooler
    1736003511: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1750000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1736003521: function (inputs) {
        const baseAtk = 2050000;
        const saMulti = 3;
        const stackSuper = 1;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Artificial Life Forms Edition] Level 4: Vs. Bio-Broly
    1736004511: function (inputs) {
        const totAtksReceived = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 1;
        const baseAtk = 2250000;
        const saMulti = 3.5;
        const stackSuper = 0;

        const sotPassive = 1 + (totAtksReceived > 10 ? 2 : totAtksReceived * 0.2);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Artificial Life Forms Edition] Level 5: Vs. Gamma 1 & Gamma 2
    1736005511: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1400000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + (turnCount < 2 ? 0 : 2);
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    1736005521: function (inputs) {
        const baseAtk = 1500000;
        const saMulti = 3;
        const stackSuper = 0;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    1736005531: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 1800000;
        const saMulti = 3.5;
        const stackSuper = 0.5;

        const sotPassive = 1 + (turnCount < 3 ? 0 : 3);
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //Ultimate Red Zone [Artificial Life Forms Edition] Level 6: Vs. Cell Max
    1736006511: function (inputs) {
        const baseAtk = 750000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const normalAtk = baseAtk;
        const aoeAtk = normalAtk * 0.5;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const superAtk2 = baseAtk * saMulti;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const aoeAtk2 = normalAtk2 * 0.5;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            crit_super_atk: superAtk,
            aoe_crit_super_atk: superAtk2,
        };
    },

    //The Greatest Tours Level 1: Stage 1 Vs. Luud (Pan)
    17490015111: function (inputs) {
        const baseAtk = 700000;
        const saMulti = 2.8;
        const stackSuper = 0.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 1: Stage 1 Vs. Meta-Rilldo
    17490015211: function (inputs) {
        const baseAtk = 700000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 1: Stage 1 Vs. Super Baby 2 (Giant Ape)
    17490015311: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 700000;
        const saMulti = 2.8;
        const stackSuper = 0.3;

        const sotPassive = 1 + turnCount * 0.3;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    17490015321: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 800000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 + turnCount * 0.4;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    17490015331: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 960000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + turnCount * 0.5;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    17490015341: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 3.5;
        const stackSuper = 0.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 1: Stage 1 Vs. Super #17
    17490015411: function (inputs) {
        const baseAtk = 1850000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    17490015421: function (inputs) {
        const totAtksReceived = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 1;
        const totKiBlastSuperReceived = (inputs.tot_ki_blast_super_received !== undefined && inputs.tot_ki_blast_super_received !== null) ? inputs.tot_ki_blast_super_received : 1;
        const baseAtk = 800000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + totAtksReceived * 0.1 + totKiBlastSuperReceived * 0.3;
        const normalAtk = baseAtk * sotPassive;
        const aoeAtk = normalAtk * 0.5;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const aoeAtk2 = normalAtk2 * 0.5;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 1: Stage 1 Vs. Omega Shenron
    17490015511: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    17490015521: function (inputs) {
        const baseAtk = 900000;
        const saMulti = 3.5;
        const stackSuper = 0.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);
        const superAtk2 = baseAtk * saMulti;
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
            aoe_super_atk: superAtk2,
        };
    },

    17490015531: function (inputs) {
        const territorySkill = inputs.territory_skill || false;
        const baseAtk = 1000000;
        const saMulti = 3.5;
        const stackSuper = 0.5;

        const sotPassive = territorySkill ? 2 : 1;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;
        const superAtk2 = baseAtk * saMulti * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
            aoe_super_atk: superAtk2,
        };
    },

    //The Greatest Tours Level 2: Stage 2 Vs. Kahseral (Pride Troopers)
    17490025111: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const baseAtk = 1400000;
        const saMulti = 2.8;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 2: Stage 2 Vs. Super Saiyan 2 Kefla
    17490025211: function (inputs) {
        const baseAtk = 1200000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    17490025221: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const totAtksReceived = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 1;
        const baseAtk = 1200000;
        const saMulti = 3;
        const stackSuper = 1;

        const sotPassive = 1 + totAtksReceived * 0.06;
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 + stackSuper - atkDebuffSuper > 0 ? 1 + stackSuper - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 2: Stage 2 Vs. Super Ribrianne
    17490025311: function (inputs) {
        const kakunsaOrRozie = inputs.defeated_17490025312 === true || inputs.defeated_17490025313 === true;
        const kakunsaAndRozie = inputs.defeated_17490025312 === true && inputs.defeated_17490025313 === true;
        const baseAtk = 1330000;
        const saMulti = 3;

        const sotPassive = 1 + (kakunsaAndRozie ? 2 : 0) + (kakunsaOrRozie ? 1 : 0);
        const normalAtk = baseAtk * sotPassive;
        const aoeAtk = normalAtk * 0.5;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            aoe_atk: aoeAtk,
            super_atk: superAtk,
        };
    },

    17490025312: function (inputs) {
        const baseAtk = 1200000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    17490025313: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 1000000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + turnCount * 0.5;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 2: Stage 2 Vs. Catopesra
    17490025411: function (inputs) {
        const baseAtk = 1000000;
        const saMulti = 3.5;
        const stackSuper = 1;

        const sotPassive = 4;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 2: Stage 2 Vs. Anilaza
    17490025511: function (inputs) {
        const baseAtk = 2200000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const aoeAtk = normalAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            aoe_atk: aoeAtk,
            lowering_super_atk: superAtk,
        };
    },

    //The Greatest Tours Level 2: Stage 2 Vs. Jiren (Full Power)
    17490025611: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 2000000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const sotPassive = 1 + turnCount * 0.22;
        const normalAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const aoeAtk = normalAtk;
        const superAtk = baseAtk * sotPassive * (1 - atkDebuffPassive) * (saMulti + stackSuper - atkDebuffSuper > 0 ? saMulti + stackSuper - atkDebuffSuper : 0);
        const normalAtk2 = baseAtk * sotPassive * (1 + stackSuper - atkDebuffPassive) * (1 + stackSuper - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const aoeAtk2 = normalAtk2;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    17490025621: function (inputs) {
        const turnCount = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 1200000;
        const saMulti = 3.5;

        const sotPassive = 1 + turnCount * 0.11;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * sotPassive * saMulti;

        return {
            crit_normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 1: Vs. Formidable Foes of the Universe – Ledgic
    1745001511: function (inputs) {
        const baseAtk = 1450000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 1: Vs. Formidable Foes of the Universe – Luud (Pan)
    1745001521: function (inputs) {
        const baseAtk = 4300000;
        const saMulti = 2.8;

        const superAtk = baseAtk * saMulti;

        return {
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 1: Vs. Formidable Foes of the Universe – Meta-Rilldo
    1745001531: function (inputs) {
        const baseAtk = 2550000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 1: Vs. Formidable Foes of the Universe – Super Baby 2 (Giant Ape)
    1745001541: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const pure_saiyans = inputs.team_pure_saiyans_category || false;
        const hybrid_saiyans = inputs.team_hybrid_saiyans_category || false;

        const baseAtk = 1400000;
        const saMulti = 3;
        const stackSuper = 0;

        const sotPassive = 1 + (pure_saiyans ? 1 : 0) + (hybrid_saiyans ? 1 : 0) + turn_count * 0.5;
        const normalAtk = baseAtk * sotPassive;
        const aoeAtk = normalAtk * 0.95;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            aoe_atk: aoeAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 2: Vs. Super #17 – Android #17 & Hell Fighter #17
    1745002511: function (inputs) {
        const baseAtk = 250000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            crit_normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 2: Vs. Super #17 – Super #17
    1745002521: function (inputs) {
        const num_ki_blasts_received = (inputs.tot_ki_blast_super_received !== undefined && inputs.tot_ki_blast_super_received !== null) ? inputs.tot_ki_blast_super_received : 0;

        const baseAtk = 2500000;
        const saMulti = 2.8;

        const sotPassive = 1 + num_ki_blasts_received * 0.6;
        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 3: Vs. Omega Shenron – Legion of Shadow Dragons
    1745003511: function (inputs) {
        const baseAtk = 1400000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 3: Vs. Omega Shenron – Syn Shenron
    1745003521: function (inputs) {
        const baseAtk = 2600000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [GT Edition] – Level 3: Vs. Omega Shenron – Omega Shenron
    1745003531: function (inputs) {
        const baseAtk = 3500000;
        const saMulti1 = 2.8;
        const saMulti2 = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti1;
        const superAtk2 = baseAtk * saMulti2;

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
            super_atk2: superAtk2,
            aoe_super_atk2: superAtk2,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] –  – Krillin & Android #18
    1746001511: function (inputs) {
        const baseAtk = 1600000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] –  – Master Roshi & Tien
    1746001521: function (inputs) {
        const baseAtk = 2400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] –  – Ultimate Gohan & Piccolo
    1746001531: function (inputs) {
        const baseAtk = 6650000;
        const saMulti = 3;
        const stackSuper = 0.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * (saMulti + stackSuper);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] – Level 2: Vs. Goku & Vegeta – Super Saiyan God SS Goku (Kaioken) & Super Saiyan God SS Evolved Vegeta
    1746002511: function (inputs) {
        const atks_performed = (inputs.tot_atks_performed !== undefined && inputs.tot_atks_performed !== null) ? inputs.tot_atks_performed : 0;
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 800000;
        const saMulti = 2.5;

        const sotPassive = 1 + atks_performed * 0.1;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] – Level 2: Vs. Goku & Vegeta – Super Saiyan God SS Evolved Vegeta
    1746002521: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (num_atks_received * 0.03 > 1 ? 1 : num_atks_received * 0.03);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] – Level 2: Vs. Goku & Vegeta – Goku (Ultra Instinct)
    1746002531: function (inputs) {
        const baseAtk = 2500000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] – Level 3: Vs. Goku & Frieza – Golden Frieza (Angel) & Ultimate Gohan
    1746003511: function (inputs) {
        const baseAtk = 2400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] – Level 3: Vs. Goku & Frieza – Golden Frieza (Angel) & Android #17
    1746003521: function (inputs) {
        const baseAtk = 3000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Universe Survival Saga] – Level 3: Vs. Goku & Frieza – Goku & Frieza (Final Form) (Angel)
    1746003531: function (inputs) {
        const hp_condition1 = inputs.hp_condition1 || false;
        const hp_condition2 = inputs.hp_condition2 || false;

        const baseAtk = 3200000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition1 ? 0.5 : 0) + (hp_condition2 ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 1: International Version – Goku
    1741001511: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 1: International Version – Super Saiyan God Goku
    1741001521: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 1200000;
        const saMulti = 2.5;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 1: International Version – Super Saiyan God SS Goku
    1741001531: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 1100000;
        const saMulti = 3;

        const sotPassive = 1 + (num_atks_received * 0.07 > 0.59 ? 0.59 : num_atks_received * 0.07);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 1: International Version – Goku (Ultra Instinct -Sign-)
    1741001541: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 2150000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 - num_atks_received * 0.07;

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 1: International Version – Goku (Ultra Instinct)
    1741001551: function (inputs) {
        const sa_performed = (inputs.tot_sa_performed !== undefined && inputs.tot_sa_performed !== null) ? inputs.tot_sa_performed : 0;

        const baseAtk = 1400000;
        const saMulti1 = 3;
        const saMulti2 = 3.5;
        const stackSuper = 0.3;

        const sotPassive = 1 + sa_performed * 0.35;

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const superAtk = baseAtk * (saMulti1 + stackSuper) * sotPassive;
        const superAtk2 = baseAtk * (saMulti2 + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 2: Japanese Version – Goku
    1741002511: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 2: Japanese Version – Super Saiyan God Goku
    1741002521: function (inputs) {
        const atkDebuffPassive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atkDebuffSuper = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 800000;
        const saMulti = 2.5;

        const normalAtk = baseAtk * (1 - atkDebuffPassive) * (1 - atkDebuffSuper > 0 ? 1 - atkDebuffSuper : 0);
        const superAtk = baseAtk * (1 - atkDebuffPassive) * (saMulti - atkDebuffSuper > 0 ? saMulti - atkDebuffSuper : 0);

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 2: Japanese Version – Super Saiyan God SS Goku
    1741002531: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 650000;
        const saMulti = 3;

        const sotPassive = turn_count >= 2 ? 1.59 : 1;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 2: Japanese Version – Goku (Ultra Instinct -Sign-)
    1741002541: function (inputs) {
        const num_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 1250000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 - num_atks_received * 0.07;

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper) * sotPassive;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 2: Japanese Version – Goku (Ultra Instinct)
    1741002551: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1350000;
        const saMulti = 3;

        const sotPassive = 1 + (turn_count * 0.15 > 0.25 ? 0.25 : turn_count * 0.15);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 2: Japanese Version – Goku (Ultra Instinct)
    1741002561: function (inputs) {
        const atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 900000;
        const saMulti = 3;
        const stackSuper = 0.77;

        const sotPassive = 1 + atks_received * 0.07;

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    // Dokkan Ultimate Players' Choice Battle – Level 2: Japanese Version – Goku & Frieza (Final Form) (Angel)
    1741002571: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 1800000;
        const saMulti1 = 3;
        const saMulti2 = 3.5;
        const stackSuper = 0.3;

        const sotPassive = 1 + num_atks_received * 0.07;

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const superAtk = baseAtk * (saMulti1 + stackSuper) * sotPassive;
        const superAtk2 = baseAtk * (saMulti2 + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    /* !!!!!!!!! HERE !!!!!!!!!!!! */

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 1: Vs. Hybrid Saiyans – Gohan (Teen)
    1752001511: function (inputs) {
        const goten_or_trunks = inputs.defeated_1752001512 === true || inputs.defeated_1752001513 === true;
        const goten_and_trunks = inputs.defeated_1752001512 === true && inputs.defeated_1752001513 === true;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (goten_or_trunks ? 0.5 : 0) + (goten_and_trunks ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 1: Vs. Hybrid Saiyans – Goten (Kid)
    1752001512: function (inputs) {
        const gohan_or_trunks = inputs.defeated_1752001511 === true || inputs.defeated_1752001513 === true;
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 2000000;
        const saMulti = 2.2;

        const sotPassive = 1 + (gohan_or_trunks ? -0.3 : 0);

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 1: Vs. Hybrid Saiyans – Trunks (Kid)
    1752001513: function (inputs) {
        const gohan_or_goten = inputs.defeated_1752001511 === true || inputs.defeated_1752001512 === true;

        const baseAtk = 1800000;
        const saMulti = 2.2;

        const sotPassive = 1 + (gohan_or_goten ? -0.3 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 1: Vs. Hybrid Saiyans – Super Saiyan Gohan (Teen)
    1752001521: function (inputs) {
        const baseAtk = 4800000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 1: Vs. Hybrid Saiyans – Super Saiyan Goten (Kid)
    1752001522: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 3200000;
        const saMulti = 2.2;

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0);
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 1: Vs. Hybrid Saiyans – Super Saiyan Trunks (Kid)
    1752001523: function (inputs) {
        const baseAtk = 3400000;
        const saMulti = 2.2;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            lowering_super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 2: Vs. Vegeta – Vegeta
    1752002511: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 2600000;
        const saMulti = 2.5;

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0);
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 2: Vs. Vegeta – Super Saiyan 2 Vegeta
    1752002521: function (inputs) {
        const baseAtk = 3400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 2: Vs. Vegeta – Majin Vegeta
    1752002531: function (inputs) {
        const baseAtk = 4000000;
        const saMulti = 3.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 3: Vs. Goku – Goku (Angel)
    1752003511: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 2600000;
        const saMulti = 2.5;

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0);
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 3: Vs. Goku – Super Saiyan 2 Goku (Angel)
    1752003521: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 2500000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.25 + num_atks_received * 0.05;

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans] – Level 3: Vs. Goku – Super Saiyan 3 Goku (Angel)
    1752003531: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 4000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 2 ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk;
        const superAtk = baseAtk * saMulti * sotPassive;
        const superAtk2 = superAtk;

        return {
            normal_atk: normalAtk,
            crit_normal_atk: normalAtk2,
            super_atk: superAtk,
            crit_super_atk: superAtk2,
        };
    },

    // Ultimate Red Zone: RE [DB Xenoverse Edition] – Level 1: Vs. Demigra – Demigra
    1755001511: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 2.8;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [DB Xenoverse Edition] – Level 1: Vs. Demigra – Demigra (Final Form)
    1755001521: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2400000;
        const saMulti = 3;

        const sotPassive = 1 + (turn_count >= 3 ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [DB Xenoverse Edition] – Level 2: Vs. Mira (Final Form) – Mira (Final Form)
    1755002511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1800000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 + (turn_count >= 5 ? 1 : turn_count * 0.2);

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [DB Xenoverse Edition] – Level 3: Vs. Vegeta (Ultra Supervillain) – Super Saiyan God Vegeta (Ultra Supervillain)
    1755003511: function (inputs) {
        const goku = inputs.team_goku_character || false;
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 2000000;
        const saMulti = 3.5;

        const sotPassive = 1 + (goku ? 0.4 : 0);

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [DB Xenoverse Edition] – Level 3: Vs. Vegeta (Ultra Supervillain) – Super Saiyan God Vegeta
    1755003521: function (inputs) {
        const goku = inputs.team_goku_character || false;

        const baseAtk = 2700000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 + (goku ? 0.4 : 0);

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const aoeAtk = normalAtk * 0.6;
        const aoeAtk2 = normalAtk2 * 0.6;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            aoe_atk: aoeAtk,
            raised_aoe_atk: aoeAtk2,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [DB Xenoverse Edition] – Level 4: Vs. Jiren (Ultra Supervillain) – Jiren (Full Power) (Ultra Supervillain)
    1755004511: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1200000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk;
        const normalAtk3 = normalAtk * (1 + stackSuper);
        const normalAtk4 = normalAtk3;
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;
        const superAtk2 = superAtk;

        return {
            normal_atk: normalAtk,
            crit_normal_atk: normalAtk2,
            raised_normal_atk: normalAtk3,
            crit_raised_normal_atk: normalAtk4,
            super_atk: superAtk,
            crit_super_atk: superAtk2,
        };
    },

    // Supreme Magnificent Battle: RE [Battle of Gods] – Level 1: Vs. Vegeta – Super Saiyan Vegeta
    1761001511: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 2800000;
        const saMulti = 3;

        const sotPassive = 1 + (num_atks_received >= 10 ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Battle of Gods] – Level 1: Vs. Vegeta – Super Saiyan 2 Vegeta
    1761001521: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 2100000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 + (num_atks_received * 0.05 > 2 ? 2 : num_atks_received * 0.05);

        const normalAtk = baseAtk * sotPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Battle of Gods] – Level 2: Vs. Goku – Super Saiyan God Goku
    1761002511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 1600000;
        const saMulti = 3;

        const sotPassive = 1 + turn_count * 0.5;

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [Battle of Gods] – Level 2: Vs. Goku – Super Saiyan Goku
    1761002521: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const baseAtk = 2000000;
        const saMulti = 3.5;

        const normalAtk = baseAtk;
        const normalAtk2 = normalAtk;
        const superAtk = baseAtk * saMulti;
        const superAtk2 = superAtk;

        return {
            normal_atk: (turn_count >= 4) ? normalAtk : null,
            crit_normal_atk: (turn_count < 4) ? normalAtk2 : null,
            super_atk: (turn_count >= 4) ? superAtk : null,
            crit_super_atk: (turn_count < 4) ? superAtk2 : null,
        };
    },

    // Supreme Magnificent Battle: RE [The Tree of Might] – Level 1: Vs. Gohan (Kid) – Gohan (Kid)
    1762001511: function (inputs) {
        const baseAtk = 250000;

        const normalAtk = baseAtk;

        return {
            crit_normal_atk: normalAtk,
        };
    },

    // Supreme Magnificent Battle: RE [The Tree of Might] – Level 2: Vs. Goku – Goku
    1762002511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 2400000;
        const saMulti = 3;

        const sotPassive = 1 + (turn_count >= 3 ? 2 : 0);
        const sotOnAtkPassive = 1 - (turn_atks_received * 0.03 > 0.3 ? 0.3 : turn_atks_received * 0.03);

        const normalAtk = baseAtk * sotPassive * sotOnAtkPassive;
        const superAtk = baseAtk * saMulti * sotPassive * sotOnAtkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [The Tree of Might] – Level 2: Vs. Goku – Goku
    1762002521: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 1800000;
        const saMulti1 = 3;
        const saMulti2 = 3;

        const sotPassive = 1 + turn_count * 0.5;

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti1 - atk_debuff_super > 0 ? saMulti1 - atk_debuff_super : 0) * sotPassive;
        const superAtk2 = baseAtk * (1 - atk_debuff_passive) * (saMulti2 - atk_debuff_super > 0 ? saMulti2 - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            aoe_super_atk: superAtk2,
        };
    },

    // Ultimate Red Zone: RE [Super Hero Edition] – Level 1: Vs. Gamma 2 – Gamma 2
    1765001511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2700000;
        const saMulti = 3;

        const sotPassive = 1 + (turn_count >= 3 ? 1.6 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [Super Hero Edition] – Level 2: Vs. Gamma 1 – Gamma 1
    1765002511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 1050000;
        const saMulti = 3;
        const stackSuper = 0.3;

        const sotPassive = 1 + turn_count * 0.2;
        const onAtkPassive = 1 + num_atks_received * 0.03;

        const normalAtk = baseAtk * sotPassive * onAtkPassive;
        const normalAtk2 = normalAtk * (1 + stackSuper);
        const superAtk = baseAtk * (saMulti + stackSuper) * sotPassive * onAtkPassive;

        return {
            normal_atk: normalAtk,
            raised_normal_atk: normalAtk2,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [Super Hero Edition] – Level 3: Vs. Cell Max – Cell Max
    1765003511: function (inputs) {
        const baseAtk = 1700000;
        const saMulti = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Ultimate Red Zone: RE [Super Hero Edition] – Level 3: Vs. Cell Max – Cell Max
    1765003521: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const territory_skill = inputs.territory_skill || false;

        const baseAtk = 4700000;
        const saMulti = 3.5;

        const sotPassive = 1 + (territory_skill ? 0.3 : 0);

        const normalAtk = baseAtk * sotPassive * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0);
        const superAtk = baseAtk * sotPassive * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0);

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [DAIMA Edition] – Level 1: Vs. Vegeta – Super Saiyan 3 Vegeta (Mini) (DAIMA)
    1766001511: function (inputs) {
        const baseAtk = 3500000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [DAIMA Edition] – Level 1: Vs. Vegeta – Super Saiyan 3 Vegeta (DAIMA)
    1766001521: function (inputs) {
        const atks_performed = (inputs.tot_atks_performed !== undefined && inputs.tot_atks_performed !== null) ? inputs.tot_atks_performed : 0;

        const baseAtk = 1950000;
        const saMulti = 3;

        const sotPassive = 1 + (atks_performed * 0.05 > 3 ? 3 : atks_performed * 0.05);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [DAIMA Edition] – Level 2: Vs. Goku – Super Saiyan 4 Goku (Mini) (DAIMA)
    1766002511: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 750000;
        const saMulti = 3;

        const sotPassive = 1 + (num_atks_received * 0.2 > 2 ? 2 : num_atks_received * 0.2);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            crit_normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    // Supreme Magnificent Battle: RE [DAIMA Edition] – Level 2: Vs. Goku – Super Saiyan 4 Goku (DAIMA)
    1766002521: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2300000;
        const saMulti1 = 3;
        const saMulti2 = 3.5;

        const sotPassive = 1 + (turn_count >= 2 ? 1 : 0) + (turn_count >= 4 ? 1 : 0) + (turn_count >= 6 ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti1 * sotPassive;
        const superAtk2 = baseAtk * saMulti2 * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    // Special Battle 2026 – Level 1: Stage 1 – Frieza (Final Form)
    1768001511: function (inputs) {
        const sa_performed = (inputs.tot_sa_performed !== undefined && inputs.tot_sa_performed !== null) ? inputs.tot_sa_performed : 0;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + sa_performed * 0.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Special Battle 2026 – Level 1: Stage 1 – Frieza (Final Form)
    1768001521: function (inputs) {
        const sa_performed = (inputs.tot_sa_performed !== undefined && inputs.tot_sa_performed !== null) ? inputs.tot_sa_performed : 0;

        const baseAtk = 2300000;
        const saMulti1 = 2.5;
        const saMulti2 = 3;

        const sotPassive = 1 + sa_performed * 0.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti1 * sotPassive;
        const superAtk2 = baseAtk * saMulti2 * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    // Special Battle 2026 – Level 2: Stage 2 – Super Saiyan Goku
    1768002511: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + num_atks_received * 0.05;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Special Battle 2026 – Level 2: Stage 2 – Super Saiyan Goku
    1768002521: function (inputs) {
        const hp_condition1 = inputs.hp_condition1 || false;
        const hp_condition2 = inputs.hp_condition2 || false;

        const baseAtk = 3000000;
        const saMulti1 = 2.5;
        const saMulti2 = 3;

        const sotPassive = 1 + (hp_condition1 ? 0.5 : 0) + (hp_condition2 ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti1 * sotPassive;
        const superAtk2 = baseAtk * saMulti2 * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    // Special Battle 2026 – Level 3: Stage 3 – Perfect Cell
    1768003511: function (inputs) {
        const baseAtk = 4700000;
        const saMulti1 = 2.5;
        const saMulti2 = 3;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti1;
        const superAtk2 = baseAtk * saMulti2;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    // Special Battle 2026 – Level 4: Stage 4 – Super Saiyan Gohan (Youth)
    1768004511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2700000;
        const saMulti1 = 2.5;
        const saMulti2 = 3;

        const sotPassive = 1 + turn_count * 0.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti1 * sotPassive;
        const superAtk2 = baseAtk * saMulti2 * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    // Special Battle 2026 – Level 5: Stage 5 – Buu (Kid)
    1768005511: function (inputs) {
        const baseAtk = 4000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Special Battle 2026 – Level 5: Stage 5 – Buu (Kid)
    1768005521: function (inputs) {
        const baseAtk = 2000000;
        const saMulti1 = 2.5;
        const saMulti2 = 3;

        const sotPassive = 3;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti1 * sotPassive;
        const superAtk2 = baseAtk * saMulti2 * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            super_atk2: superAtk2,
        };
    },

    // Special Battle 2026 – Level 6: Stage 6 – Super Saiyan 3 Goku
    1768006511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2800000;
        const saMulti1 = 2.5;
        const saMulti2 = 3;

        const sotPassive = 1 + (turn_count >= 3 ? 1 : 0) + (turn_count >= 6 ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * (turn_count >= 3 ? saMulti2 : saMulti1) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Raditz – Raditz
    17690015111: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1000000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Piccolo – Piccolo
    17690015211: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1000000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Saibaiman – Saibaiman
    17690015311: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Saibaiman – Saibaiman
    17690015312: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Saibaiman – Saibaiman
    17690015313: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Saibaiman – Saibaiman
    17690015314: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Saibaiman – Saibaiman
    17690015315: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Nappa – Nappa
    17690015411: function (inputs) {
        const baseAtk = 2600000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Nappa – Nappa
    17690015421: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const earth_bred_fighters = inputs.team_earth_bred_fighters_category || false;

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 3 ? 0 : 0.5) + (earth_bred_fighters ? 0.1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            aoe_super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Krillin – Krillin
    17690015511: function (inputs) {
        const baseAtk = 1400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Krillin – Yamcha
    17690015512: function (inputs) {
        const baseAtk = 1400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            crit_normal_atk: normalAtk,
            crit_super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Krillin – Tien
    17690015513: function (inputs) {
        const chiaotzuDefeated = inputs.defeated_17690015514 === true;
        const baseAtk = 1400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (chiaotzuDefeated ? 0 : 0.5);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Krillin – Chiaotzu
    17690015514: function (inputs) {
        const baseAtk = 1200000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Krillin – Gohan (Kid)
    17690015515: function (inputs) {
        const baseAtk = 1400000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta (Giant Ape) – Vegeta
    17690015611: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1600000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.3;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta (Giant Ape) – Vegeta (Giant Ape)
    17690015621: function (inputs) {
        const baseAtk = 3200000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const aoeAtk = normalAtk * 0.5;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            aoe_atk: aoeAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Goku (Kaioken) – Goku
    17690015711: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1300000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.3;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Goku (Kaioken) – Goku (Kaioken)
    17690015721: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 0.4 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            _labels: {
                normal_atk: turn_count >= 4
                    ? 'Crit Normal ATK (ignores 20% DEF)'
                    : 'Normal ATK',
                super_atk: turn_count >= 4
                    ? 'Crit Super ATK (ignores 20% DEF)'
                    : 'Super ATK',
            },
            _mods: {
                normal_atk: turn_count >= 4 ? { defIgnore: 20 } : null,
                super_atk: turn_count >= 4 ? { defIgnore: 20 } : null,
            },
        };
    },

    // Collection of Epic Battles – Vs. Gohan (Kid) (Giant Ape) – Gohan (Kid) (Giant Ape)
    17690015811: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const physical_super_atk = inputs.physical_sa_received || false;

        const baseAtk = 6500000;
        const saMulti = 2.5;

        const sotPassive = 1 + (physical_super_atk ? -0.4 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
            _labels: {
                normal_atk: turn_count >= 5
                    ? `Crit Normal ATK (ignores 20% DEF)`
                    : `Normal ATK`,
                super_atk: turn_count >= 5
                    ? `Crit Super ATK (ignores 20% DEF)`
                    : `Super ATK`,
            },
            _mods: {
                normal_atk: turn_count >= 5 ? { defIgnore: 20 } : null,
                super_atk: turn_count >= 5 ? { defIgnore: 20 } : null,
            },
        };
    },

    // Collection of Epic Battles – Vs. Cui – Cui
    17690025111: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1100000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 2 ? 0 : 1);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Krillin & Gohan (Kid) – Krillin & Gohan (Kid)
    17690025211: function (inputs) {
        const baseAtk = 1300000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Dodoria – Dodoria
    17690025311: function (inputs) {
        const num_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const onatkPassive = 1 + (num_atks_received * 0.15 > 9.99 ? 9.99 : num_atks_received * 0.15);

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Zarbon – Zarbon
    17690025411: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const critNormalAtk = normalAtk;
        const superAtk = baseAtk * saMulti;
        const critSuperAtk = superAtk;

        return {
            normal_atk: normalAtk,
            crit_normal_atk: critNormalAtk,
            super_atk: superAtk,
            crit_super_atk: critSuperAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Zarbon – Super Zarbon
    17690025421: function (inputs) {
        const vegeta_family = inputs.team_vegeta_family_category || false;

        const baseAtk = 1700000;
        const saMulti = 2.5;

        const sotPassive = 1 + (vegeta_family ? 0.6 : 0);

        const normalAtk = baseAtk * sotPassive;
        const critNormalAtk = normalAtk;
        const aoeAtk = normalAtk * 0.5;
        const critAoeAtk = aoeAtk;
        const superAtk = baseAtk * saMulti * sotPassive;
        const critSuperAtk = superAtk;

        return {
            normal_atk: normalAtk,
            crit_normal_atk: critNormalAtk,
            aoe_atk: aoeAtk,
            crit_aoe_atk: critAoeAtk,
            super_atk: superAtk,
            crit_super_atk: critSuperAtk,
        };
    },

    // Collection of Epic Battles – Vs. Nail – Nail
    17690025511: function (inputs) {
        const super_atk_performed = (inputs.turn_sa_performed !== undefined && inputs.turn_sa_performed !== null) ? inputs.turn_sa_performed : 0;

        const baseAtk = 1300000;
        const saMulti = 2.5;

        const onatkPassive = 1 + super_atk_performed * 0.42;

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Captain Ginyu – Captain Ginyu
    17690025611: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Captain Ginyu – Jeice
    17690025612: function (inputs) {
        const ginyu_defeated = inputs.defeated_17690025611 || false;
        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (ginyu_defeated ? 0 : 0.2);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Captain Ginyu – Burter
    17690025613: function (inputs) {
        const ginyu_defeated = inputs.defeated_17690025611 || false;
        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (ginyu_defeated ? 0 : 0.2);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Captain Ginyu – Recoome
    17690025614: function (inputs) {
        const num_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;
        const ginyu_defeated = inputs.defeated_17690025611 || false;
        const baseAtk = 1200000;
        const saMulti = 2.5;

        const sotPassive = 1 + (ginyu_defeated ? 0 : 0.2);
        const onatkPassive = 1 + (num_atks_received * 0.2 > 9.99 ? 9.99 : num_atks_received * 0.2);

        const normalAtk = baseAtk * sotPassive * onatkPassive;
        const superAtk = baseAtk * saMulti * sotPassive * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Captain Ginyu – Guldo
    17690025615: function (inputs) {
        const ginyu_defeated = inputs.defeated_17690025611 || false;
        const baseAtk = 1600000;
        const saMulti = 2.5;

        const sotPassive = 1 + (ginyu_defeated ? 0 : 0.2);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Piccolo – Piccolo
    17690025711: function (inputs) {
        const baseAtk = 2200000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Frieza (Full Power) – Frieza (1st Form)
    17690025811: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1200000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.4;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Frieza (Full Power) – Frieza (2nd Form)
    17690025821: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 2 ? 0 : 0.7);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Frieza (Full Power) – Frieza (3rd Form)
    17690025831: function (inputs) {
        const baseAtk = 3000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Frieza (Full Power) – Frieza (Final Form)
    17690025841: function (inputs) {
        const baseAtk = 3600000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Frieza (Full Power) – Frieza (Full Power)
    17690025851: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 2500000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Goku – Goku
    17690025911: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1000000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.4;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Goku – Goku (Kaioken)
    17690025921: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 2 ? 0 : 0.5);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Goku – Goku
    17690025931: function (inputs) {
        const baseAtk = 20000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Goku – Super Saiyan Goku
    17690025941: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Goku – Super Saiyan Goku
    17690025951: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 2200000;
        const saMulti = 2.5;

        const sotpassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotpassive;
        const superAtk = baseAtk * saMulti * sotpassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Vegeta
    176900251011: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1; // phase-wide input
        const dende = inputs.defeated_176900251014 || false;
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 1.5 + (dende ? 0 : 1.5);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Gohan (Kid)
    176900251012: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1; // phase-wide input
        const dende = inputs.defeated_176900251014 || false;
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.7 + (dende ? 0 : 1.5);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Krillin
    176900251013: function (inputs) {
        const dende = inputs.defeated_176900251014 || false;
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (dende ? 0 : 1.5);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Dende
    176900251014: function (inputs) {
        const baseAtk = 1;

        const sotPassive = 2.5;

        const normalAtk = baseAtk * sotPassive;

        return {
            normal_atk: normalAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Vegeta
    176900251021: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const dende = inputs.defeated_176900251024 || false;
        const baseAtk = 11000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (dende ? 0 : 1.5);

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Gohan (Kid)
    176900251022: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const dende = inputs.defeated_176900251024 || false;
        const baseAtk = 6200000;
        const saMulti = 2.5;

        const sotPassive = 1 + (dende ? 0 : 1.5);

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Krillin
    176900251023: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;
        const dende = inputs.defeated_176900251024 || false;
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (dende ? 0 : 1.5);

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;
        const superAtk = baseAtk * (1 - atk_debuff_passive) * (saMulti - atk_debuff_super > 0 ? saMulti - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Vegeta – Dende
    176900251024: function (inputs) {
        const atk_debuff_passive = (inputs.atk_debuff_passive !== undefined && inputs.atk_debuff_passive !== null) ? inputs.atk_debuff_passive / 100 : 0;
        const atk_debuff_super = (inputs.atk_debuff_super !== undefined && inputs.atk_debuff_super !== null) ? inputs.atk_debuff_super / 100 : 0;

        const baseAtk = 1;

        const sotPassive = 2.5;

        const normalAtk = baseAtk * (1 - atk_debuff_passive) * (1 - atk_debuff_super > 0 ? 1 - atk_debuff_super : 0) * sotPassive;

        return {
            normal_atk: normalAtk,
        };
    },

    // Collection of Epic Battles – Vs. Mecha Frieza & King Cold – Mecha Frieza & King Cold
    17690035111: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1750000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Goku – Goku
    17690035211: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1750000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.2;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Dr. Gero & Android #19 – Dr. Gero & Android #19
    17690035311: function (inputs) {
        const baseAtk = 3500000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Androids #17 & #18 – Androids #17 & #18
    17690035411: function (inputs) {
        const tot_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1700000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 0.5 : 0);
        const onatkPassive = 1 + tot_atks_received * 0.1;

        const normalAtk = baseAtk * sotPassive * onatkPassive;
        const superAtk = baseAtk * saMulti * sotPassive * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Vegeta – Super Vegeta
    17690035511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1; // phase-wide input

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count < 3 ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Vegeta – Super Trunks
    17690035512: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1; // phase-wide input

        const baseAtk = 1700000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count < 3 ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Vegeta – Piccolo
    17690035513: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Vegeta – Tien
    17690035514: function (inputs) {
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 5000000;
        const saMulti = 2.5;

        const onatkPassive = 1 - turn_atks_received * 0.1;

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Cell Jr. – Cell Jr.
    17690035611: function (inputs) {
        const team_goku_family_category = inputs.team_goku_family_category || false;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (team_goku_family_category ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Cell Jr. – Cell Jr.
    17690035612: function (inputs) {
        const team_earthlings_category = inputs.team_earthlings_category || false;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (team_earthlings_category ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Cell Jr. – Cell Jr.
    17690035613: function (inputs) {
        const team_namekians_category = inputs.team_namekians_category || false;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (team_namekians_category ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Cell Jr. – Cell Jr.
    17690035614: function (inputs) {
        const team_vegeta_family_category = inputs.team_vegeta_family_category || false;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (team_vegeta_family_category ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Cell Jr. – Cell Jr.
    17690035615: function (inputs) {
        const team_hybrid_saiyans_category = inputs.team_hybrid_saiyans_category || false;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (team_hybrid_saiyans_category ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Goku – Hercule
    17690035711: function (inputs) {
        const baseAtk = 4000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Goku – Super Saiyan Goku
    17690035721: function (inputs) {
        const baseAtk = 4800000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Perfect Cell – Cell (Perfect Form)
    17690035811: function (inputs) {
        const hp_condition1 = inputs.hp_condition1 || false;
        const hp_condition2 = inputs.hp_condition2 || false;
        const hp_condition3 = inputs.hp_condition3 || false;

        const baseAtk = 2400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition1 ? 0.5 : 0) + (hp_condition2 ? 0.5 : 0) + (hp_condition3 ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Perfect Cell – Cell (Perfect Form)
    17690035821: function (inputs) {
        const baseAtk = 4800000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Perfect Cell – Perfect Cell
    17690035831: function (inputs) {
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 3400000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan 2 Gohan (Youth) – Super Saiyan Gohan (Youth)
    17690035911: function (inputs) {
        const hp_condition1 = inputs.hp_condition1 || false;
        const hp_condition2 = inputs.hp_condition2 || false;
        const hp_condition3 = inputs.hp_condition3 || false;

        const baseAtk = 2200000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition1 ? 0.5 : 0) + (hp_condition2 ? 0.5 : 0) + (hp_condition3 ? 0.5 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan 2 Gohan (Youth) – Android #16
    17690035921: function (inputs) {
        const baseAtk = 5000000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan 2 Gohan (Youth) – Super Saiyan 2 Gohan (Youth)
    17690035931: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 3300000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 3 ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Trunks (Future) – Trunks (Teen) (Future)
    176900351011: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 3200000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.5;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan Trunks (Future) – Super Saiyan Trunks (Future)
    176900351021: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const hp_condition = inputs.hp_condition || false;
        const territory_skill = inputs.territory_skill || false;

        const baseAtk = 1700000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.5 + (hp_condition ? 1 : 0) + (territory_skill ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Dabura – Dabura
    17690045111: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const team_hybrid_saiyans_category = inputs.team_hybrid_saiyans_category || false;

        const baseAtk = 1600000;
        const saMulti = 2.5;

        const sotPassive = 1 + turn_count * 0.3 + (team_hybrid_saiyans_category ? 0.66 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Dabura – Pui Pui
    17690045112: function (inputs) {
        const team_vegeta_family_category = inputs.team_vegeta_family_category || false;

        const baseAtk = 1500000;
        const saMulti = 2.5;

        const sotPassive = 1 + (team_vegeta_family_category ? 0.21 : 0);

        const normalAtk = baseAtk * sotPassive;
        const buffedNormalAtk = baseAtk * (sotPassive + 2.1);
        const superAtk = baseAtk * saMulti * sotPassive;
        const buffedSuperAtk = baseAtk * saMulti * (sotPassive + 2.1);

        return {
            normal_atk: normalAtk,
            buffed_normal_atk: buffedNormalAtk,
            super_atk: superAtk,
            buffed_super_atk: buffedSuperAtk,
        };
    },

    // Collection of Epic Battles – Vs. Dabura – Yakon
    17690045113: function (inputs) {
        const team_goku_family_category = inputs.team_goku_family_category || false;

        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (team_goku_family_category ? 0.85 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Supreme Kai & Kibito – Supreme Kai & Kibito
    17690045211: function (inputs) {
        const baseAtk = 2000000;
        const saMulti = 2.5;

        const sotPassive = 1.3;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Supreme Kai & Kibito – Great Saiyaman (SS2)
    17690045212: function (inputs) {
        const supremeKai = inputs.defeated_17690045211 === true;
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (supremeKai ? 0.3 : 0) + turn_count * 0.3;

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Babidi – Babidi
    17690045311: function (inputs) {
        const baseAtk = 2600000;
        const saMulti = 2.5;

        const normalAtk = baseAtk;
        const superAtk = baseAtk * saMulti;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Babidi – Majin Buu (Good)
    17690045312: function (inputs) {
        const tot_atks_received = (inputs.tot_atks_received !== undefined && inputs.tot_atks_received !== null) ? inputs.tot_atks_received : 0;

        const baseAtk = 2800000;
        const saMulti = 2.5;

        const onatkPassive = 1 + tot_atks_received * 0.05;

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Majin Vegeta – Majin Vegeta
    17690045411: function (inputs) {
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 3800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hp_condition ? 1.8 : 0);
        const onatkPassive = 1 - turn_atks_received * 0.02;

        const normalAtk = baseAtk * sotPassive * onatkPassive;
        const superAtk = baseAtk * saMulti * sotPassive * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Saiyan 3 Goku (Angel) – Super Saiyan 3 Goku (Angel)
    17690045511: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 3100000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count < 4 ? 0.3 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Majin Buu (Ultimate Gohan) – Majin Buu (Pure Evil)
    17690045611: function (inputs) {
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 4200000;
        const saMulti = 2.5;

        const onatkPassive = 1 - (turn_atks_received >= 5 ? 0.3 : 0);

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Majin Buu (Ultimate Gohan) – Buu (Super)
    17690045621: function (inputs) {
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 4400000;
        const saMulti = 2.5;

        const onatkPassive = 1 - (turn_atks_received >= 8 ? 0.3 : 0);

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Majin Buu (Ultimate Gohan) – Majin Buu (Gotenks)
    17690045631: function (inputs) {
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 4800000;
        const saMulti = 2.5;

        const onatkPassive = 1 - (turn_atks_received >= 10 ? 0.3 : 0);

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Majin Buu (Ultimate Gohan) – Majin Buu (Ultimate Gohan)
    17690045641: function (inputs) {
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 5200000;
        const saMulti = 2.5;

        const onatkPassive = 1 - (turn_atks_received >= 12 ? 0.3 : 0);

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Ultimate Gohan – Super Saiyan Gotenks
    17690045711: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2300000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 2 ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Ultimate Gohan – Super Saiyan 3 Gotenks & Piccolo
    17690045721: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2300000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 2 ? 1.3 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Ultimate Gohan – Ultimate Gohan
    17690045731: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2300000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count >= 2 ? 1.58 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Buu (Kid) – Buu (Kid)
    17690045811: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (turn_count * 0.3 >= 1.5 ? 1.5 : turn_count * 0.3);

        const normalAtk = baseAtk * sotPassive;
        const aoeAtk = normalAtk * 0.5;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            aoe_atk: aoeAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Hercule – Hercule
    17690045911: function (inputs) {
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 1800000;

        const sotPassive = 1 + (turn_count >= 2 ? 0.2 : 0) + (turn_count >= 4 ? 0.3 : 0);

        const normalAtk = baseAtk * sotPassive;

        return {
            normal_atk: normalAtk,
        };
    },

    // Collection of Epic Battles – Vs. Hercule – Majin Buu (Good)
    17690045912: function (inputs) {
        const hercule = inputs.defeated_17690045911 === true;
        const vegeta = inputs.defeated_17690045913 === true;
        const goku = inputs.defeated_17690045914 === true;
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 2800000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hercule ? (turn_count >= 2 ? 0.2 : 0) + (turn_count >= 4 ? 0.3 : 0) : 0) + ((hercule ? 1 : 0) + (vegeta ? 1 : 0) + (goku ? 1 : 0) <= 1 ? 1 : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Hercule – Super Saiyan 2 Vegeta
    17690045913: function (inputs) {
        const hercule = inputs.defeated_17690045911 === true;
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;
        const hp_condition = inputs.hp_condition || false;

        const baseAtk = 1000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hercule ? (turn_count >= 2 ? 0.2 : 0) + (turn_count >= 4 ? 0.3 : 0) : 0) + (hp_condition ? 7.81 : 0);
        const onatkPassive = 1 - turn_atks_received * 0.12;

        const normalAtk = baseAtk * sotPassive * onatkPassive;
        const superAtk = baseAtk * saMulti * sotPassive * onatkPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Hercule – Goku
    17690045914: function (inputs) {
        const hercule = inputs.defeated_17690045911 === true;
        const turn_count = (inputs.turn_count !== undefined && inputs.turn_count !== null) ? inputs.turn_count : 1;

        const baseAtk = 39000000;
        const saMulti = 2.5;

        const sotPassive = 1 + (hercule ? (turn_count >= 2 ? 0.2 : 0) + (turn_count >= 4 ? 0.3 : 0) : 0);

        const normalAtk = baseAtk * sotPassive;
        const superAtk = baseAtk * saMulti * sotPassive;

        return {
            normal_atk: normalAtk,
            super_atk: superAtk,
        };
    },

    // Collection of Epic Battles – Vs. Super Vegito – Super Vegito
    176900451011: function (inputs) {
        const turn_atks_received = (inputs.turn_atks_received !== undefined && inputs.turn_atks_received !== null) ? inputs.turn_atks_received : 0;

        const baseAtk = 3800000;
        const saMulti = 2.5;

        const onatkPassive = 1 + turn_atks_received * 0.1;

        const normalAtk = baseAtk * onatkPassive;
        const superAtk = baseAtk * saMulti * onatkPassive;
        const critNormalAtk = normalAtk;
        const critSuperAtk = superAtk;

        return {
            normal_atk: normalAtk,
            crit_normal_atk: critNormalAtk,
            super_atk: superAtk,
            crit_super_atk: critSuperAtk,
        };
    },
};

// Function to calculate ATK based on enemy ID and inputs
function calculateEnemyATK(enemyId, inputs) {
    if (formulaFunctions[enemyId]) {
        return formulaFunctions[enemyId](inputs);
    }
    return {}; // Return empty object if formula not found
}