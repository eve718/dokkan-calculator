/**
 * Game Data Module
 * 
 * Defines the complete data structure for the Dokkan Battle Enemy Calculator.
 * Organized hierarchically: events â†’ stages â†’ battles â†’ phases â†’ enemies
 * 
 * Each enemy object includes:
 * - id (unique identifier, used in DOM element names)
 * - name (display name)
 * - image (character art path)
 * - typeIcon, rarityIcon (overlay icons)
 * - background (card frame image)
 * - inputs (array of input field definitions)
 * - outputs (array of output field definitions)
 * - formula (string ID linking to formulaFunctions in formulas.js)
 */

// Data structure for events, stages, and enemies
const gameData = {
    // Last day the data was actually updated (YYYY-MM-DD). Drives the sitemap
    // lastmod (unless an event sets its own `updated`) and the UI trust line.
    // Bump it when event data changes — not on every commit.
    dataUpdated: '2026-12-17',
    events: [
        {
            id: "1722",
            name: "Special Battle 2025",
            image: "images/events/1722.webp",
            visible: true,
            stages: [
                {
                    id: "17220015",
                    name: "Level 1: Stage 1",
                    battles: [
                        {
                            id: "17220015",
                            name: "Level 1: Stage 1",
                            phases: [
                                {
                                    id: "172200151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1722001511",
                                            name: "Goku Black (Super Saiyan Rosé) + Zamasu",
                                            image: "images/enemies/card_1031430_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 10, default: 0 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1722001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                        {
                                            id: "1722001512",
                                            name: "Zamasu + Goku Black (Super Saiyan Rosé)",
                                            image: "images/enemies/card_4031440_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1722001512",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17220025",
                    name: "Level 2: Stage 2",
                    battles: [
                        {
                            id: "17220025",
                            name: "Level 2: Stage 2",
                            phases: [
                                {
                                    id: "172200251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1722002511",
                                            name: "Super Saiyan God SS Goku + Super Saiyan God SS Vegeta",
                                            image: "images/enemies/card_1031390_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 },
                                            ],
                                            formula: "1722002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                        {
                                            id: "1722002512",
                                            name: "Super Saiyan God SS Vegeta + Super Saiyan God SS Goku",
                                            image: "images/enemies/card_4031400_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1722002512",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17220035",
                    name: "Level 3: Stage 3",
                    battles: [
                        {
                            id: "17220035",
                            name: "Level 3: Stage 3",
                            phases: [
                                {
                                    id: "172200351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1722003511",
                                            name: "Omega Shenron",
                                            image: "images/enemies/card_1031500_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "territory_skill", label: "Territory boost", type: "checkbox", default: true },
                                            ],
                                            formula: "1722003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17220045",
                    name: "Level 4: Stage 4",
                    battles: [
                        {
                            id: "17220045",
                            name: "Level 4: Stage 4",
                            phases: [
                                {
                                    id: "172200451",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1722004511",
                                            name: "Super Saiyan 4 Gogeta",
                                            image: "images/enemies/card_1031470_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                            ],
                                            formula: "1722004511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
            ]
        },
        {
            id: "1726",
            name: "Supreme Magnificent Battle [Next-Generation Saiyans Edition]",
            image: "images/events/1726.webp",
            visible: true,
            stages: [
                {
                    id: "17260015",
                    name: "Level 1: Vs. Goten (Kid)",
                    battles: [
                        {
                            id: "17260015",
                            name: "Level 1: Vs. Goten (Kid)",
                            phases: [
                                {
                                    id: "172600151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1726001511",
                                            name: "Goten (Kid) + Trunks (Kid)",
                                            image: "images/enemies/card_4030620_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1726001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172600152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1726001521",
                                            name: "Super Saiyan Goten (Kid)",
                                            image: "images/enemies/card_1005090_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1726001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        }
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17260025",
                    name: "Level 2: Vs. Trunks (Kid)",
                    battles: [
                        {
                            id: "17260025",
                            name: "Level 2: Vs. Trunks (Kid)",
                            phases: [
                                {
                                    id: "172600251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1726002511",
                                            name: "Trunks (Kid) + Goten (Kid)",
                                            image: "images/enemies/card_1030610_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1726002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172600252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1726002521",
                                            name: "Super Saiyan Trunks (Kid)",
                                            image: "images/enemies/card_1005100_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1726002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        }
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17260035",
                    name: "Level 3: Vs. Gohan (Teen)",
                    battles: [
                        {
                            id: "17260035",
                            name: "Level 3: Vs. Gohan (Teen)",
                            phases: [
                                {
                                    id: "172600351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1726003511",
                                            name: "Gohan (Teen)",
                                            image: "images/enemies/card_1003250_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 7, default: 0 },
                                            ],
                                            formula: "1726003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172600352",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1726003521",
                                            name: "Super Saiyan Gohan (Teen)",
                                            image: "images/enemies/card_1008540_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 10, default: 0 },
                                            ],
                                            formula: "1726003521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        }
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17260045",
                    name: "Level 4: Vs. Gohan & Goten & Trunks Part 1",
                    battles: [
                        {
                            id: "17260045",
                            name: "Level 4: Vs. Gohan & Goten & Trunks Part 1",
                            phases: [
                                {
                                    id: "172600451",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1726004511",
                                            name: "Gohan (Teen) & Goten (Kid) & Trunks (Kid)",
                                            image: "images/enemies/card_1023890_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1726004511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "17260055",
                    name: "Level 5: Vs. Gohan & Goten & Trunks Part 2",
                    battles: [
                        {
                            id: "17260055",
                            name: "Level 5: Vs. Gohan & Goten & Trunks Part 2",
                            phases: [
                                {
                                    id: "172600551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1726005511",
                                            name: "Super Saiyan Gohan (Teen) + Super Saiyan Trunks (Kid) & Super Saiyan Goten (Kid)",
                                            image: "images/enemies/card_1031590_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 6, default: 1 },
                                            ],
                                            formula: "1726005511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 70% DEF)", defIgnore: 70 },
                                            ]
                                        },
                                        {
                                            id: "1726005512",
                                            name: "Super Saiyan Trunks (Kid) & Super Saiyan Goten (Kid) + Super Saiyan Gohan (Teen)",
                                            image: "images/enemies/card_4031600_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                            ],
                                            formula: "1726005512",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                }
                            ]
                        }
                    ]
                },
            ]
        },
        {
            id: "1729",
            name: "Ultimate Red Zone [Pure Saiyans Edition]",
            image: "images/events/1729.webp",
            visible: true,
            stages: [
                {
                    id: "17290015",
                    name: "Level 1: Vs. Raditz",
                    battles: [
                        {
                            id: "17290015",
                            name: "Level 1: Vs. Raditz",
                            phases: [
                                {
                                    id: "172900151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1729001511",
                                            name: "Raditz",
                                            image: "images/enemies/card_1024060_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "team_goku_character", label: "Is a character whose name includes \"Goku\" in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "1729001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "17290025",
                    name: "Level 2: Vs. Nappa & Vegeta",
                    battles: [
                        {
                            id: "17290025",
                            name: "Level 2: Vs. Nappa & Vegeta",
                            phases: [
                                {
                                    id: "172900251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1729002511",
                                            name: "Nappa",
                                            image: "images/enemies/card_1019390_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                            ],
                                            formula: "1729002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1729002521",
                                            name: "Vegeta (Giant Ape)",
                                            image: "images/enemies/card_1023520_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 5, default: 0 },
                                            ],
                                            formula: "1729002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 40% stacked DEF for 1 turn)", defLower: 40 },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900253",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1729002531",
                                            name: "Vegeta (Giant Ape)",
                                            image: "images/enemies/card_4023520_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1729002531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17290035",
                    name: "Level 3: Vs. Majin Vegeta",
                    battles: [
                        {
                            id: "17290035",
                            name: "Level 3: Vs. Majin Vegeta",
                            phases: [
                                {
                                    id: "172900351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1729003511",
                                            name: "Majin Vegeta",
                                            image: "images/enemies/card_1010150_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "1729003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "17290045",
                    name: "Level 4: Vs. Cabba",
                    battles: [
                        {
                            id: "17290045",
                            name: "Level 4: Vs. Cabba",
                            phases: [
                                {
                                    id: "172900451",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1729004511",
                                            name: "Cabba",
                                            image: "images/enemies/card_1007060_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1729004511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900452",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1729004521",
                                            name: "Super Saiyan Cabba",
                                            image: "images/enemies/card_1007070_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                            ],
                                            formula: "1729004521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 40% stacked DEF for 1 turn)", defLower: 40 },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900453",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1729004531",
                                            name: "Super Saiyan 2 Cabba",
                                            image: "images/enemies/card_1013530_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 10, default: 0 },
                                            ],
                                            formula: "1729004531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_super_atk", label: "First Crit Super ATK (ignores 70% DEF)", defIgnore: 70 },
                                                { id: "crit_super_atk2", label: "Second Crit Super ATK (ignores 70% DEF)", defIgnore: 70 },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17290055",
                    name: "Level 5: Vs. Caulifla & Kale",
                    battles: [
                        {
                            id: "17290055",
                            name: "Level 5: Vs. Caulifla & Kale",
                            phases: [
                                {
                                    id: "172900551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1729005511",
                                            name: "Caulifla & Kale",
                                            image: "images/enemies/card_1016820_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "1729005511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900552",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1729005521",
                                            name: "Super Saiyan Caulifla & Super Saiyan Kale",
                                            image: "images/enemies/card_1016830_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "1729005521",
                                            outputs: [
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 50% DEF)", defIgnore: 50 },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 50% DEF)", defIgnore: 50 },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900553",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1729005531",
                                            name: "Super Saiyan 2 Caulifla + Super Saiyan 2 Kale",
                                            image: "images/enemies/card_1031220_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                            ],
                                            formula: "1729005531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                        {
                                            id: "1729005532",
                                            name: "Super Saiyan 2 Kale + Super Saiyan 2 Caulifla",
                                            image: "images/enemies/card_4031230_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                            ],
                                            formula: "1729005532",
                                            outputs: [
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 50% DEF)", defIgnore: 50 },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 50% DEF)", defIgnore: 50 },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17290065",
                    name: "Level 6: Vs. Broly",
                    battles: [
                        {
                            id: "17290065",
                            name: "Level 6: Vs. Broly",
                            phases: [
                                {
                                    id: "172900651",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1729006511",
                                            name: "Broly",
                                            image: "images/enemies/card_1016060_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 },
                                            ],
                                            formula: "1729006511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900652",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1729006521",
                                            name: "Broly (Wrathful)",
                                            image: "images/enemies/card_1014510_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "1729006521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900653",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1729006531",
                                            name: "Super Saiyan Broly",
                                            image: "images/enemies/card_1028020_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "territory_skill", label: "Territory boost", type: "checkbox", default: true },
                                            ],
                                            formula: "1729006531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "172900654",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "1729006541",
                                            name: "Super Saiyan Broly (Full Power)",
                                            image: "images/enemies/card_4028030_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 20, default: 0 },
                                            ],
                                            formula: "1729006541",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
            ]
        },
        {
            id: "1733",
            name: "Ultimate Red Zone [DAIMA Edition]",
            image: "images/events/1733.webp",
            visible: true,
            stages: [
                {
                    id: "17330015",
                    name: "Level 1: Stage 1",
                    battles: [
                        {
                            id: "17330015",
                            name: "Level 1: Stage 1",
                            phases: [
                                {
                                    id: "173300151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1733001511",
                                            name: "Tamagami Number Three",
                                            image: "images/enemies/card_1030880_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 },
                                            ],
                                            formula: "1733001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "crit_super_atk", label: "First Crit Super ATK (ignores 30% DEF)", defIgnore: 30 },
                                                { id: "crit_super_atk2", label: "Second Crit Super ATK (ignores 30% DEF)", defIgnore: 30 },
                                            ]
                                        },
                                    ],
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "17330025",
                    name: "Level 2: Stage 2",
                    battles: [
                        {
                            id: "17330025",
                            name: "Level 2: Stage 2",
                            phases: [
                                {
                                    id: "173300251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1733002511",
                                            name: "Tamagami Number Two",
                                            image: "images/enemies/card_1031160_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "territory_skill", label: "Territory boost", type: "checkbox", default: true },
                                                { id: "hp_condition", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "1733002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "17330035",
                    name: "Level 3: Stage 3",
                    battles: [
                        {
                            id: "17330035",
                            name: "Level 3: Stage 3",
                            phases: [
                                {
                                    id: "173300351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1733003511",
                                            name: "Tamagami Number One",
                                            image: "images/enemies/card_1031250_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1733003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                }
                            ]
                        }
                    ]
                },
            ]
        },
        {
            id: "1736",
            name: "Ultimate Red Zone [Artificial Life Forms Edition]",
            image: "images/events/1736.webp",
            visible: true,
            stages: [
                {
                    id: "17360015",
                    name: "Level 1: Vs. Meta-Rilldo",
                    battles: [
                        {
                            id: "17360015",
                            name: "Level 1: Vs. Meta-Rilldo",
                            phases: [
                                {
                                    id: "173600151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1736001511",
                                            name: "General Rilldo",
                                            image: "images/enemies/card_1005920_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1736001521",
                                            name: "Hyper Meta-Rilldo",
                                            image: "images/enemies/card_1005930_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600153",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1736001531",
                                            name: "Meta-Rilldo",
                                            image: "images/enemies/card_1005940_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "territory_skill", label: "Territory boost", type: "checkbox", default: true },
                                            ],
                                            formula: "1736001531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17360025",
                    name: "Level 2: Vs. Baby",
                    battles: [
                        {
                            id: "17360025",
                            name: "Level 2: Vs. Baby",
                            phases: [
                                {
                                    id: "173600251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1736002511",
                                            name: "Baby (Youth Form)",
                                            image: "images/enemies/card_1007770_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "team_pure_saiyans_category", label: "Is a character in the \"Pure Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_artificial_life_forms_category", label: "Is a character in the \"Artificial Life Forms\" Category in the team?", type: "checkbox", default: false },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1736002521",
                                            name: "Baby Vegeta",
                                            image: "images/enemies/card_1016380_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "team_pure_saiyans_category", label: "Is a character in the \"Pure Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_artificial_life_forms_category", label: "Is a character in the \"Artificial Life Forms\" Category in the team?", type: "checkbox", default: false },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600253",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1736002531",
                                            name: "Super Baby 1",
                                            image: "images/enemies/card_1016390_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "team_pure_saiyans_category", label: "Is a character in the \"Pure Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_artificial_life_forms_category", label: "Is a character in the \"Artificial Life Forms\" Category in the team?", type: "checkbox", default: false },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736002531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600254",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "1736002541",
                                            name: "Super Baby 2 (Giant Ape)",
                                            image: "images/enemies/card_1016400_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "team_pure_saiyans_category", label: "Is a character in the \"Pure Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_artificial_life_forms_category", label: "Is a character in the \"Artificial Life Forms\" Category in the team?", type: "checkbox", default: false },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736002541",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600255",
                                    name: "Phase 5",
                                    enemies: [
                                        {
                                            id: "1736002551",
                                            name: "Super Baby 2 (Giant Ape)",
                                            image: "images/enemies/card_4016400_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "team_pure_saiyans_category", label: "Is a character in the \"Pure Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_artificial_life_forms_category", label: "Is a character in the \"Artificial Life Forms\" Category in the team?", type: "checkbox", default: false },
                                            ],
                                            formula: "1736002551",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17360035",
                    name: "Level 3: Vs. Metal Cooler",
                    battles: [
                        {
                            id: "17360035",
                            name: "Level 3: Vs. Metal Cooler",
                            phases: [
                                {
                                    id: "173600351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1736003511",
                                            name: "Metal Cooler Army",
                                            image: "images/enemies/card_1014470_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600352",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1736003521",
                                            name: "Metal Cooler Core",
                                            image: "images/enemies/card_4015370_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "1736003521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17360045",
                    name: "Level 4: Vs. Bio-Broly",
                    battles: [
                        {
                            id: "17360045",
                            name: "Level 4: Vs. Bio-Broly",
                            phases: [
                                {
                                    id: "173600451",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1736004511",
                                            name: "Bio-Broly",
                                            image: "images/enemies/card_1029270_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 10, default: 0 },
                                            ],
                                            formula: "1736004511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17360055",
                    name: "Level 5: Vs. Gamma 1 & Gamma 2",
                    battles: [
                        {
                            id: "17360055",
                            name: "Level 5: Vs. Gamma 1 & Gamma 2",
                            phases: [
                                {
                                    id: "173600551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1736005511",
                                            name: "Gamma 2",
                                            image: "images/enemies/card_1025530_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "1736005511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600552",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1736005521",
                                            name: "Gamma 1",
                                            image: "images/enemies/card_1025510_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "1736005521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK (lowers 30% stacked DEF for 1 turn)", defLower: 30 },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "173600553",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1736005531",
                                            name: "Gamma 1 & Gamma 2/Gamma 1",
                                            image: "images/enemies/card_1028370_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 },
                                            ],
                                            formula: "1736005531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
                {
                    id: "17360065",
                    name: "Level 6: Vs. Cell Max",
                    battles: [
                        {
                            id: "17360065",
                            name: "Level 6: Vs. Cell Max",
                            phases: [
                                {
                                    id: "173600651",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1736006511",
                                            name: "Cell Max",
                                            image: "images/enemies/card_1028960_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "1736006511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 70% DEF)", defIgnore: 70 },
                                                { id: "aoe_crit_super_atk", label: "Crit Super ATK 2+ (ignores 70% DEF)", defIgnore: 70 },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        }
                    ]
                },
            ]
        },
        {
            id: "1749",
            name: "The Greatest Tours",
            image: "images/events/1749.webp",
            visible: true,
            stages: [
                {
                    id: "17490015",
                    name: "Level 1: Stage 1",
                    battles: [
                        {
                            id: "174900151",
                            name: "Vs. Luud (Pan)",
                            phases: [
                                {
                                    id: "1749001511",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490015111",
                                            name: "Luud (Pan)",
                                            image: "images/enemies/card_1005860_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "17490015111",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900152",
                            name: "Vs. Meta-Rilldo",
                            phases: [
                                {
                                    id: "1749001521",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490015211",
                                            name: "Meta-Rilldo",
                                            image: "images/enemies/card_1005940_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17490015211",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900153",
                            name: "Vs. Super Baby 2 (Giant Ape)",
                            phases: [
                                {
                                    id: "1749001531",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490015311",
                                            name: "Baby (Youth Form)",
                                            image: "images/enemies/card_1006000_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 },
                                            ],
                                            formula: "17490015311",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749001532",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17490015321",
                                            name: "Super Baby 1",
                                            image: "images/enemies/card_1031960_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 },
                                            ],
                                            formula: "17490015321",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749001533",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17490015331",
                                            name: "Super Baby 2 (Giant Ape)",
                                            image: "images/enemies/card_4031970_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 },
                                            ],
                                            formula: "17490015331",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749001534",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "17490015341",
                                            name: "Super Baby 2 (Giant Ape)",
                                            image: "images/enemies/card_4031980_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17490015341",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900154",
                            name: "Vs. Super #17",
                            phases: [
                                {
                                    id: "1749001541",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490015411",
                                            name: "Android #17 & Hell Fighter #17",
                                            image: "images/enemies/card_1026200_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17490015411",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749001542",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17490015421",
                                            name: "Super #17",
                                            image: "images/enemies/card_4026210_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 30, default: 0 },
                                                { id: "tot_ki_blast_super_received", label: "Total Ki Blast Supers received", type: "number", min: 0, max: 5, default: 0 },
                                            ],
                                            formula: "17490015421",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900155",
                            name: "Vs. Omega Shenron",
                            phases: [
                                {
                                    id: "1749001551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490015511",
                                            name: "Syn Shenron",
                                            image: "images/enemies/card_1011490_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17490015511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749001552",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17490015521",
                                            name: "Omega Shenron",
                                            image: "images/enemies/card_1031500_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "17490015521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "aoe_super_atk", label: "Super ATK 2+" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749001553",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17490015531",
                                            name: "Omega Shenron",
                                            image: "images/enemies/card_1031500_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "territory_skill", label: "Territory boost", type: "checkbox", default: true },
                                            ],
                                            formula: "17490015531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "aoe_super_atk", label: "Super ATK 2+" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                    ]
                },
                {
                    id: "17490025",
                    name: "Level 2: Stage 2",
                    battles: [
                        {
                            id: "174900251",
                            name: "Vs. Kahseral (Pride Troopers)",
                            phases: [
                                {
                                    id: "1749002511",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490025111",
                                            name: "Kahseral (Pride Troopers)",
                                            image: "images/enemies/card_1020170_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "17490025111",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 50% stacked DEF for 1 turn)", defLower: 50 },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900252",
                            name: "Vs. Super Saiyan 2 Kefla",
                            phases: [
                                {
                                    id: "1749002521",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490025211",
                                            name: "Super Saiyan 2 Caulifla & Super Saiyan 2 Kale",
                                            image: "images/enemies/card_1016840_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17490025211",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749002522",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17490025221",
                                            name: "Super Saiyan 2 Kefla",
                                            image: "images/enemies/card_4022840_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 99, default: 0 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "17490025221",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900253",
                            name: "Vs. Super Ribrianne",
                            phases: [
                                {
                                    id: "1749002531",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490025311",
                                            name: "Super Ribrianne",
                                            image: "images/enemies/card_1013470_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17490025311",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                        {
                                            id: "17490025312",
                                            name: "Kakunsa",
                                            image: "images/enemies/card_1012310_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17490025312",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                        {
                                            id: "17490025313",
                                            name: "Rozie",
                                            image: "images/enemies/card_1012320_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 },
                                            ],
                                            formula: "17490025313",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900254",
                            name: "Vs. Catopesra",
                            phases: [
                                {
                                    id: "1749002541",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490025411",
                                            name: "Catopesra",
                                            image: "images/enemies/card_1028760_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17490025411",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900255",
                            name: "Vs. Anilaza",
                            phases: [
                                {
                                    id: "1749002551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490025511",
                                            name: "Anilaza",
                                            image: "images/enemies/card_1029550_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "17490025511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 30% stacked DEF for 1 turn)", defLower: 30 },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                        {
                            id: "174900256",
                            name: "Vs. Jiren (Full Power)",
                            phases: [
                                {
                                    id: "1749002561",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17490025611",
                                            name: "Jiren",
                                            image: "images/enemies/card_1029090_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                            ],
                                            formula: "17490025611",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ]
                                        },
                                    ],
                                },
                                {
                                    id: "1749002562",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17490025621",
                                            name: "Jiren (Full Power)",
                                            image: "images/enemies/card_4029110_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                            ],
                                            formula: "17490025621",
                                            outputs: [
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 100% DEF)", defIgnore: 100 },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 100% DEF)", defIgnore: 100 },
                                            ]
                                        },
                                    ],
                                },
                            ]
                        },
                    ]
                },
            ]
        },
        {
            id: "1745",
            name: "Ultimate Red Zone: RE [GT Edition]",
            image: "images/events/1745.webp",
            visible: true,
            stages: [
                {
                    id: "17450015",
                    name: "Level 1: Vs. Formidable Foes of the Universe",
                    battles: [
                        {
                            id: "17450015",
                            name: "Level 1: Vs. Formidable Foes of the Universe",
                            phases: [
                                {
                                    id: "174500151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1745001511",
                                            name: "Ledgic",
                                            image: "images/enemies/card_1032960_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "1745001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174500152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1745001521",
                                            name: "Luud (Pan)",
                                            image: "images/enemies/card_1005860_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "1745001521",
                                            outputs: [
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174500153",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1745001531",
                                            name: "Meta-Rilldo",
                                            image: "images/enemies/card_1022000_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1745001531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174500154",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "1745001541",
                                            name: "Super Baby 2 (Giant Ape)",
                                            image: "images/enemies/card_4016400_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 6, default: 1 },
                                                { id: "team_pure_saiyans_category", label: "Is a character in the \"Pure Saiyans\" Category in the team?", type: "checkbox", default: false },
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "1745001541",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17450025",
                    name: "Level 2: Vs. Super #17",
                    battles: [
                        {
                            id: "17450025",
                            name: "Level 2: Vs. Super #17",
                            phases: [
                                {
                                    id: "174500251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1745002511",
                                            name: "Android #17 & Hell Fighter #17",
                                            image: "images/enemies/card_1026200_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1745002511",
                                            outputs: [
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 100% DEF)", defIgnore: 100 },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 100% DEF)", defIgnore: 100 }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174500252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1745002521",
                                            name: "Super #17",
                                            image: "images/enemies/card_4026210_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "tot_ki_blast_super_received", label: "Total Ki Blast Supers received", type: "number", min: 0, max: 3, default: 0 }
                                            ],
                                            formula: "1745002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17450035",
                    name: "Level 3: Vs. Omega Shenron",
                    battles: [
                        {
                            id: "17450035",
                            name: "Level 3: Vs. Omega Shenron",
                            phases: [
                                {
                                    id: "174500351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1745003511",
                                            name: "Legion of Shadow Dragons",
                                            image: "images/enemies/card_1021880_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1745003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174500352",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1745003521",
                                            name: "Syn Shenron",
                                            image: "images/enemies/card_1023590_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "1745003521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174500353",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1745003531",
                                            name: "Omega Shenron",
                                            image: "images/enemies/card_1031500_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1745003531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "First Super ATK (lowers 50% stacked DEF for 1 turn)", defLower: 50 },
                                                { id: "super_atk2", label: "Second Super ATK" },
                                                { id: "aoe_super_atk2", label: "Second Super ATK 2+" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1746",
            name: "Supreme Magnificent Battle: RE [Universe Survival Saga]",
            image: "images/events/1746.webp",
            visible: true,
            stages: [
                {
                    id: "17460015",
                    name: "Level 1: Vs. Fighters of Universe 7 ",
                    battles: [
                        {
                            id: "17460015",
                            name: "Level 1: Vs. Fighters of Universe 7 ",
                            phases: [
                                {
                                    id: "174600151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1746001511",
                                            name: "Krillin & Android #18",
                                            image: "images/enemies/card_1021640_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1746001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174600152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1746001521",
                                            name: "Master Roshi & Tien",
                                            image: "images/enemies/card_1021540_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1746001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174600153",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1746001531",
                                            name: "Ultimate Gohan & Piccolo",
                                            image: "images/enemies/card_1021350_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "1746001531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17460025",
                    name: "Level 2: Vs. Goku & Vegeta",
                    battles: [
                        {
                            id: "17460025",
                            name: "Level 2: Vs. Goku & Vegeta",
                            phases: [
                                {
                                    id: "174600251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1746002511",
                                            name: "Super Saiyan God SS Goku (Kaioken) & Super Saiyan God SS Evolved Vegeta",
                                            image: "images/enemies/card_1019990_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "tot_atks_performed", label: "Attacks performed", type: "number", min: 0, max: 20, default: 0 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1746002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174600252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1746002521",
                                            name: "Super Saiyan God SS Evolved Vegeta",
                                            image: "images/enemies/card_4020340_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 34, default: 0 }
                                            ],
                                            formula: "1746002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174600253",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1746002531",
                                            name: "Goku (Ultra Instinct)",
                                            image: "images/enemies/card_1020310_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1746002531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 30% DEF)", defIgnore: 30 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17460035",
                    name: "Level 3: Vs. Goku & Frieza",
                    battles: [
                        {
                            id: "17460035",
                            name: "Level 3: Vs. Goku & Frieza",
                            phases: [
                                {
                                    id: "174600351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1746003511",
                                            name: "Golden Frieza (Angel) & Ultimate Gohan",
                                            image: "images/enemies/card_1021370_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "1746003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174600352",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1746003521",
                                            name: "Golden Frieza (Angel) & Android #17",
                                            image: "images/enemies/card_1021430_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "1746003521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174600353",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1746003531",
                                            name: "Goku & Frieza (Final Form) (Angel)",
                                            image: "images/enemies/card_1014970_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "hp_condition1", label: "Is enemy's HP at 77% or less?", type: "checkbox", default: false },
                                                { id: "hp_condition2", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "1746003531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1741",
            name: "Dokkan Ultimate Players' Choice Battle",
            image: "images/events/1741.webp",
            visible: true,
            stages: [
                {
                    id: "17410015",
                    name: "Level 1: International Version",
                    battles: [
                        {
                            id: "17410015",
                            name: "Level 1: International Version",
                            phases: [
                                {
                                    id: "174100151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1741001511",
                                            name: "Goku",
                                            image: "images/enemies/card_1012170_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1741001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1741001521",
                                            name: "Super Saiyan God Goku",
                                            image: "images/enemies/card_1019800_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1741001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 50% stacked DEF for 1 turn)", defLower: 50 }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100153",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1741001531",
                                            name: "Super Saiyan God SS Goku",
                                            image: "images/enemies/card_1019810_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 9, default: 0 }
                                            ],
                                            formula: "1741001531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100154",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "1741001541",
                                            name: "Goku (Ultra Instinct -Sign-)",
                                            image: "images/enemies/card_1019820_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 5, default: 0 }
                                            ],
                                            formula: "1741001541",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100155",
                                    name: "Phase 5",
                                    enemies: [
                                        {
                                            id: "1741001551",
                                            name: "Goku (Ultra Instinct)",
                                            image: "images/enemies/card_1020310_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "tot_sa_performed", label: "Total Super ATKs performed", type: "number", min: 0, max: 99, default: 0 }
                                            ],
                                            formula: "1741001551",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17410025",
                    name: "Level 2: Japanese Version",
                    battles: [
                        {
                            id: "17410025",
                            name: "Level 2: Japanese Version",
                            phases: [
                                {
                                    id: "174100251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1741002511",
                                            name: "Goku",
                                            image: "images/enemies/card_1012170_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1741002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1741002521",
                                            name: "Super Saiyan God Goku",
                                            image: "images/enemies/card_1019800_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1741002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 50% stacked DEF for 1 turn)", defLower: 50 }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100253",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1741002531",
                                            name: "Super Saiyan God SS Goku",
                                            image: "images/enemies/card_1019810_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "1741002531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100254",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "1741002541",
                                            name: "Goku (Ultra Instinct -Sign-)",
                                            image: "images/enemies/card_1019820_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 5, default: 0 }
                                            ],
                                            formula: "1741002541",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100255",
                                    name: "Phase 5",
                                    enemies: [
                                        {
                                            id: "1741002551",
                                            name: "Goku (Ultra Instinct)",
                                            image: "images/enemies/card_1020310_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "1741002551",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100256",
                                    name: "Phase 6",
                                    enemies: [
                                        {
                                            id: "1741002561",
                                            name: "Goku (Ultra Instinct)",
                                            image: "images/enemies/card_4029060_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 11, default: 0 }
                                            ],
                                            formula: "1741002561",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "174100257",
                                    name: "Phase 7",
                                    enemies: [
                                        {
                                            id: "1741002571",
                                            name: "Goku & Frieza (Final Form) (Angel)",
                                            image: "images/enemies/card_1014970_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 99, default: 0 }
                                            ],
                                            formula: "1741002571",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        /* !!!!!!!!! HERE !!!!!!!!!!!! */
        {
            id: "1752",
            name: "Supreme Magnificent Battle: RE [vs. Five Great Super Saiyans]",
            image: "images/events/1752.webp",
            visible: true,
            stages: [
                {
                    id: "17520015",
                    name: "Level 1: Vs. Hybrid Saiyans",
                    battles: [
                        {
                            id: "17520015",
                            name: "Level 1: Vs. Hybrid Saiyans",
                            phases: [
                                {
                                    id: "175200151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1752001511",
                                            name: "Gohan (Teen)",
                                            image: "images/enemies/card_1003250_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "1752001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "1752001512",
                                            name: "Goten (Kid)",
                                            image: "images/enemies/card_1002000_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/sr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1752001512",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "1752001513",
                                            name: "Trunks (Kid)",
                                            image: "images/enemies/card_1001760_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1752001513",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 20% stacked DEF for 1 turn)", defLower: 20 }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "175200152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1752001521",
                                            name: "Super Saiyan Gohan (Teen)",
                                            image: "images/enemies/card_1003260_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1752001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "1752001522",
                                            name: "Super Saiyan Goten (Kid)",
                                            image: "images/enemies/card_1005090_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1752001522",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "1752001523",
                                            name: "Super Saiyan Trunks (Kid)",
                                            image: "images/enemies/card_1005100_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1752001523",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "lowering_super_atk", label: "Super ATK (lowers 20% stacked DEF for 1 turn)", defLower: 20 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17520025",
                    name: "Level 2: Vs. Vegeta",
                    battles: [
                        {
                            id: "17520025",
                            name: "Level 2: Vs. Vegeta",
                            phases: [
                                {
                                    id: "175200251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1752002511",
                                            name: "Vegeta",
                                            image: "images/enemies/card_1010580_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1752002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "175200252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1752002521",
                                            name: "Super Saiyan 2 Vegeta",
                                            image: "images/enemies/card_1017420_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1752002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "175200253",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1752002531",
                                            name: "Majin Vegeta",
                                            image: "images/enemies/card_1023980_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1752002531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17520035",
                    name: "Level 3: Vs. Goku",
                    battles: [
                        {
                            id: "17520035",
                            name: "Level 3: Vs. Goku",
                            phases: [
                                {
                                    id: "175200351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1752003511",
                                            name: "Goku (Angel)",
                                            image: "images/enemies/card_1010910_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1752003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "175200352",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1752003521",
                                            name: "Super Saiyan 2 Goku (Angel)",
                                            image: "images/enemies/card_1017410_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 10, default: 0 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1752003521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "175200353",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "1752003531",
                                            name: "Super Saiyan 3 Goku (Angel)",
                                            image: "images/enemies/card_1028790_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "1752003531",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 30% DEF)", defIgnore: 30 },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 30% DEF)", defIgnore: 30 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1755",
            name: "Ultimate Red Zone: RE [DB Xenoverse Edition]",
            image: "images/events/1755.webp",
            visible: true,
            stages: [
                {
                    id: "17550015",
                    name: "Level 1: Vs. Demigra",
                    battles: [
                        {
                            id: "17550015",
                            name: "Level 1: Vs. Demigra",
                            phases: [
                                {
                                    id: "175500151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1755001511",
                                            name: "Demigra",
                                            image: "images/enemies/card_1020920_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1755001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "175500152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1755001521",
                                            name: "Demigra (Final Form)",
                                            image: "images/enemies/card_4020920_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 }
                                            ],
                                            formula: "1755001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17550025",
                    name: "Level 2: Vs. Mira (Final Form)",
                    battles: [
                        {
                            id: "17550025",
                            name: "Level 2: Vs. Mira (Final Form)",
                            phases: [
                                {
                                    id: "175500251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1755002511",
                                            name: "Mira (Final Form)",
                                            image: "images/enemies/card_4020950_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 }
                                            ],
                                            formula: "1755002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17550035",
                    name: "Level 3: Vs. Vegeta (Ultra Supervillain)",
                    battles: [
                        {
                            id: "17550035",
                            name: "Level 3: Vs. Vegeta (Ultra Supervillain)",
                            phases: [
                                {
                                    id: "175500351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1755003511",
                                            name: "Super Saiyan God Vegeta (Ultra Supervillain)",
                                            image: "images/enemies/card_1033590_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "team_goku_character", label: "Is a character whose name includes \"Goku\" in the team?", type: "checkbox", default: false },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1755003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "175500352",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1755003521",
                                            name: "Super Saiyan God Vegeta",
                                            image: "images/enemies/card_4033600_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "team_goku_character", label: "Is a character whose name includes \"Goku\" in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "1755003521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "raised_aoe_atk", label: "AOE ATK 2+ after supering" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17550045",
                    name: "Level 4: Vs. Jiren (Ultra Supervillain)",
                    battles: [
                        {
                            id: "17550045",
                            name: "Level 4: Vs. Jiren (Ultra Supervillain)",
                            phases: [
                                {
                                    id: "175500451",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1755004511",
                                            name: "Jiren (Full Power) (Ultra Supervillain)",
                                            image: "images/enemies/card_1033660_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 70% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "1755004511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 30% DEF)", defIgnore: 30 },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "crit_raised_normal_atk", label: "Crit Normal ATK after supering (ignores 30% DEF)", defIgnore: 30 },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 30% DEF)", defIgnore: 30 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1761",
            name: "Supreme Magnificent Battle: RE [Battle of Gods]",
            image: "images/events/1761.webp",
            visible: true,
            stages: [
                {
                    id: "17610015",
                    name: "Level 1: Vs. Vegeta",
                    battles: [
                        {
                            id: "17610015",
                            name: "Level 1: Vs. Vegeta",
                            phases: [
                                {
                                    id: "176100151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1761001511",
                                            name: "Super Saiyan Vegeta",
                                            image: "images/enemies/card_1026280_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 10, default: 0 }
                                            ],
                                            formula: "1761001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176100152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1761001521",
                                            name: "Super Saiyan 2 Vegeta",
                                            image: "images/enemies/card_4026290_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 40, default: 0 }
                                            ],
                                            formula: "1761001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17610025",
                    name: "Level 2: Vs. Goku",
                    battles: [
                        {
                            id: "17610025",
                            name: "Level 2: Vs. Goku",
                            phases: [
                                {
                                    id: "176100251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1761002511",
                                            name: "Super Saiyan God Goku",
                                            image: "images/enemies/card_1026250_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1761002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176100252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1761002521",
                                            name: "Super Saiyan Goku",
                                            image: "images/enemies/card_4026260_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                            ],
                                            formula: "1761002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 50% DEF)", defIgnore: 50 },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 50% DEF)", defIgnore: 50 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1762",
            name: "Supreme Magnificent Battle: RE [The Tree of Might]",
            image: "images/events/1762.webp",
            visible: true,
            stages: [
                {
                    id: "17620015",
                    name: "Level 1: Vs. Gohan (Kid)",
                    battles: [
                        {
                            id: "17620015",
                            name: "Level 1: Vs. Gohan (Kid)",
                            phases: [
                                {
                                    id: "176200151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1762001511",
                                            name: "Gohan (Kid)",
                                            image: "images/enemies/card_1010140_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1762001511",
                                            outputs: [
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 100% DEF)", defIgnore: 100 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17620025",
                    name: "Level 2: Vs. Goku",
                    battles: [
                        {
                            id: "17620025",
                            name: "Level 2: Vs. Goku",
                            phases: [
                                {
                                    id: "176200251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1762002511",
                                            name: "Goku",
                                            image: "images/enemies/card_1026800_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 },
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 10, default: 0 }
                                            ],
                                            formula: "1762002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176200252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1762002521",
                                            name: "Goku",
                                            image: "images/enemies/card_1026820_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 },
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "1762002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "aoe_super_atk", label: "Super ATK 2+" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1765",
            name: "Ultimate Red Zone: RE [Super Hero Edition]",
            image: "images/events/1765.webp",
            visible: true,
            stages: [
                {
                    id: "17650015",
                    name: "Level 1: Vs. Gamma 2",
                    battles: [
                        {
                            id: "17650015",
                            name: "Level 1: Vs. Gamma 2",
                            phases: [
                                {
                                    id: "176500151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1765001511",
                                            name: "Gamma 2",
                                            image: "images/enemies/card_1025530_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 }
                                            ],
                                            formula: "1765001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17650025",
                    name: "Level 2: Vs. Gamma 1",
                    battles: [
                        {
                            id: "17650025",
                            name: "Level 2: Vs. Gamma 1",
                            phases: [
                                {
                                    id: "176500251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1765002511",
                                            name: "Gamma 1",
                                            image: "images/enemies/card_1025510_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 99, default: 0 }
                                            ],
                                            formula: "1765002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "raised_normal_atk", label: "Normal ATK after supering" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17650035",
                    name: "Level 3: Vs. Cell Max",
                    battles: [
                        {
                            id: "17650035",
                            name: "Level 3: Vs. Cell Max",
                            phases: [
                                {
                                    id: "176500351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1765003511",
                                            name: "Cell Max",
                                            image: "images/enemies/card_1034370_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1765003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176500352",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1765003521",
                                            name: "Cell Max",
                                            image: "images/enemies/card_1034380_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "territory_skill", label: "Territory boost", type: "checkbox", default: true }
                                            ],
                                            formula: "1765003521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1766",
            name: "Supreme Magnificent Battle: RE [DAIMA Edition]",
            image: "images/events/1766.webp",
            visible: true,
            stages: [
                {
                    id: "17660015",
                    name: "Level 1: Vs. Vegeta",
                    battles: [
                        {
                            id: "17660015",
                            name: "Level 1: Vs. Vegeta",
                            phases: [
                                {
                                    id: "176600151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1766001511",
                                            name: "Super Saiyan 3 Vegeta (Mini) (DAIMA)",
                                            image: "images/enemies/card_1031060_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1766001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176600152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1766001521",
                                            name: "Super Saiyan 3 Vegeta (DAIMA)",
                                            image: "images/enemies/card_1032580_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "tot_atks_performed", label: "Total ATKs performed", type: "number", min: 0, max: 60, default: 0 }
                                            ],
                                            formula: "1766001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17660025",
                    name: "Level 2: Vs. Goku",
                    battles: [
                        {
                            id: "17660025",
                            name: "Level 2: Vs. Goku",
                            phases: [
                                {
                                    id: "176600251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1766002511",
                                            name: "Super Saiyan 4 Goku (Mini) (DAIMA)",
                                            image: "images/enemies/card_1032260_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 10, default: 0 }
                                            ],
                                            formula: "1766002511",
                                            outputs: [
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 20% DEF)", defIgnore: 20 },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 20% DEF)", defIgnore: 20 }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176600252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1766002521",
                                            name: "Super Saiyan 4 Goku (DAIMA)",
                                            image: "images/enemies/card_1032550_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 6, default: 1 }
                                            ],
                                            formula: "1766002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1768",
            name: "Special Battle 2026",
            image: "images/events/1768.webp",
            visible: true,
            stages: [
                {
                    id: "17680015",
                    name: "Level 1: Stage 1",
                    battles: [
                        {
                            id: "17680015",
                            name: "Level 1: Stage 1",
                            phases: [
                                {
                                    id: "176800151",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1768001511",
                                            name: "Frieza (Final Form)",
                                            image: "images/enemies/card_1033970_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "tot_sa_performed", label: "Total Super ATKs performed", type: "number", min: 0, max: 99, default: 0 }
                                            ],
                                            formula: "1768001511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176800152",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1768001521",
                                            name: "Frieza (Final Form)",
                                            image: "images/enemies/card_4033980_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "tot_sa_performed", label: "Total Super ATKs performed", type: "number", min: 0, max: 99, default: 0 }
                                            ],
                                            formula: "1768001521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17680025",
                    name: "Level 2: Stage 2",
                    battles: [
                        {
                            id: "17680025",
                            name: "Level 2: Stage 2",
                            phases: [
                                {
                                    id: "176800251",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1768002511",
                                            name: "Super Saiyan Goku",
                                            image: "images/enemies/card_1034030_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 99, default: 0 }
                                            ],
                                            formula: "1768002511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176800252",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1768002521",
                                            name: "Super Saiyan Goku",
                                            image: "images/enemies/card_4034040_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "hp_condition1", label: "Is enemy's HP at 75% or less?", type: "checkbox", default: false },
                                                { id: "hp_condition2", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "1768002521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17680035",
                    name: "Level 3: Stage 3",
                    battles: [
                        {
                            id: "17680035",
                            name: "Level 3: Stage 3",
                            phases: [
                                {
                                    id: "176800351",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1768003511",
                                            name: "Perfect Cell",
                                            image: "images/enemies/card_1034120_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "1768003511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17680045",
                    name: "Level 4: Stage 4",
                    battles: [
                        {
                            id: "17680045",
                            name: "Level 4: Stage 4",
                            phases: [
                                {
                                    id: "176800451",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1768004511",
                                            name: "Super Saiyan Gohan (Youth)",
                                            image: "images/enemies/card_1034070_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "1768004511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17680055",
                    name: "Level 5: Stage 5",
                    battles: [
                        {
                            id: "17680055",
                            name: "Level 5: Stage 5",
                            phases: [
                                {
                                    id: "176800551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1768005511",
                                            name: "Buu (Kid)",
                                            image: "images/enemies/card_1034150_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1768005511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "176800552",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "1768005521",
                                            name: "Buu (Kid)",
                                            image: "images/enemies/card_1034150_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "1768005521",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "First Super ATK" },
                                                { id: "super_atk2", label: "Second Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17680065",
                    name: "Level 6: Stage 6",
                    battles: [
                        {
                            id: "17680065",
                            name: "Level 6: Stage 6",
                            phases: [
                                {
                                    id: "176800651",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "1768006511",
                                            name: "Super Saiyan 3 Goku",
                                            image: "images/enemies/card_1034200_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 6, default: 1 }
                                            ],
                                            formula: "1768006511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
        {
            id: "1769",
            name: "Collection of Epic Battles",
            image: "images/events/1769.webp",
            visible: true,
            stages: [
                {
                    id: "17690015",
                    name: "Level 1: Saiyan Saga",
                    battles: [
                        {
                            id: "176900151",
                            name: "Vs. Raditz",
                            phases: [
                                {
                                    id: "1769001511",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015111",
                                            name: "Raditz",
                                            image: "images/enemies/card_1024050_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "17690015111",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900152",
                            name: "Vs. Piccolo",
                            phases: [
                                {
                                    id: "1769001521",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015211",
                                            name: "Piccolo",
                                            image: "images/enemies/card_1033750_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "17690015211",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900153",
                            name: "Vs. Saibaiman",
                            phases: [
                                {
                                    id: "1769001531",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015311",
                                            name: "Saibaiman",
                                            image: "images/enemies/card_1000780_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 70% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015311",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690015312",
                                            name: "Saibaiman",
                                            image: "images/enemies/card_1000780_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 70% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015312",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690015313",
                                            name: "Saibaiman",
                                            image: "images/enemies/card_1000780_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 70% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015313",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690015314",
                                            name: "Saibaiman",
                                            image: "images/enemies/card_1000780_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 70% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015314",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690015315",
                                            name: "Saibaiman",
                                            image: "images/enemies/card_1000780_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 70% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015315",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900154",
                            name: "Vs. Nappa",
                            phases: [
                                {
                                    id: "1769001541",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015411",
                                            name: "Nappa",
                                            image: "images/enemies/card_1024070_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17690015411",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769001542",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690015421",
                                            name: "Nappa",
                                            image: "images/enemies/card_1019390_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 },
                                                { id: "team_earth_bred_fighters_category", label: "Is a character in the \"Earth-Bred Fighters\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015421",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "aoe_super_atk", label: "AOE Super ATK 2+" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900155",
                            name: "Vs. Krillin",
                            phases: [
                                {
                                    id: "1769001551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015511",
                                            name: "Krillin",
                                            image: "images/enemies/card_1030050_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17690015511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690015512",
                                            name: "Yamcha",
                                            image: "images/enemies/card_1030070_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17690015512",
                                            outputs: [
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 20% DEF)", defIgnore: 20 },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 20% DEF)", defIgnore: 20 }
                                            ],
                                        },
                                        {
                                            id: "17690015513",
                                            name: "Tien",
                                            image: "images/enemies/card_1030090_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "17690015513",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690015514",
                                            name: "Chiaotzu",
                                            image: "images/enemies/card_1030110_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "17690015514",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690015515",
                                            name: "Gohan (Kid)",
                                            image: "images/enemies/card_1000870_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690015515",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900156",
                            name: "Vs. Vegeta (Giant Ape)",
                            phases: [
                                {
                                    id: "1769001561",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015611",
                                            name: "Vegeta",
                                            image: "images/enemies/card_4019410_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "17690015611",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769001562",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690015621",
                                            name: "Vegeta (Giant Ape)",
                                            image: "images/enemies/card_1023520_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "17690015621",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900157",
                            name: "Vs. Goku (Kaioken)",
                            phases: [
                                {
                                    id: "1769001571",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015711",
                                            name: "Goku",
                                            image: "images/enemies/card_1022780_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "17690015711",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769001572",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690015721",
                                            name: "Goku (Kaioken)",
                                            image: "images/enemies/card_1023620_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 },
                                                { id: "hp_condition", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015721",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900158",
                            name: "Vs. Gohan (Kid) (Giant Ape)",
                            phases: [
                                {
                                    id: "1769001581",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690015811",
                                            name: "Gohan (Kid) (Giant Ape)",
                                            image: "images/enemies/card_4002840_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 },
                                                { id: "physical_sa_received", label: "Physical Super ATK received", type: "checkbox", default: false }
                                            ],
                                            formula: "17690015811",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17690025",
                    name: "Level 2: Planet Namek Saga",
                    battles: [
                        {
                            id: "176900251",
                            name: "Vs. Cui",
                            phases: [
                                {
                                    id: "1769002511",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025111",
                                            name: "Cui",
                                            image: "images/enemies/card_1029590_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "17690025111",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900252",
                            name: "Vs. Krillin & Gohan (Kid)",
                            phases: [
                                {
                                    id: "1769002521",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025211",
                                            name: "Krillin & Gohan (Kid)",
                                            image: "images/enemies/card_1022930_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690025211",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900253",
                            name: "Vs. Dodoria",
                            phases: [
                                {
                                    id: "1769002531",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025311",
                                            name: "Dodoria",
                                            image: "images/enemies/card_1001050_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 67, default: 0 }
                                            ],
                                            formula: "17690025311",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900254",
                            name: "Vs. Super Zarbon",
                            phases: [
                                {
                                    id: "1769002541",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025411",
                                            name: "Zarbon",
                                            image: "images/enemies/card_1000940_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690025411",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 20% DEF)", defIgnore: 20 },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 20% DEF)", defIgnore: 20 }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002542",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690025421",
                                            name: "Super Zarbon",
                                            image: "images/enemies/card_1001530_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "team_vegeta_family_category", label: "Is a character in the \"Vegeta's Family\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690025421",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 20% DEF)", defIgnore: 20 },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "crit_aoe_atk", label: "Crit AOE ATK 2+ (ignores 20% DEF)", defIgnore: 20 },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 20% DEF)", defIgnore: 20 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900255",
                            name: "Vs. Nail",
                            phases: [
                                {
                                    id: "1769002551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025511",
                                            name: "Nail",
                                            image: "images/enemies/card_1017460_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_sa_performed", label: "Super ATKs performed within the turn", type: "number", min: 0, max: 2, default: 0 }
                                            ],
                                            formula: "17690025511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900256",
                            name: "Vs. Captain Ginyu",
                            phases: [
                                {
                                    id: "1769002561",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025611",
                                            name: "Captain Ginyu",
                                            image: "images/enemies/card_1013080_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17690025611",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690025612",
                                            name: "Jeice",
                                            image: "images/enemies/card_1013020_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17690025612",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690025613",
                                            name: "Burter",
                                            image: "images/enemies/card_1013040_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690025613",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690025614",
                                            name: "Recoome",
                                            image: "images/enemies/card_1013000_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 50, default: 0 }
                                            ],
                                            formula: "17690025614",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690025615",
                                            name: "Guldo",
                                            image: "images/enemies/card_1013060_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "17690025615",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900257",
                            name: "Vs. Piccolo",
                            phases: [
                                {
                                    id: "1769002571",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025711",
                                            name: "Piccolo",
                                            image: "images/enemies/card_4014690_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17690025711",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900258",
                            name: "Vs. Frieza (Full Power)",
                            phases: [
                                {
                                    id: "1769002581",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025811",
                                            name: "Frieza (1st Form)",
                                            image: "images/enemies/card_1009370_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 25, default: 1 }
                                            ],
                                            formula: "17690025811",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002582",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690025821",
                                            name: "Frieza (2nd Form)",
                                            image: "images/enemies/card_1017150_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "17690025821",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002583",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17690025831",
                                            name: "Frieza (3rd Form)",
                                            image: "images/enemies/card_1022470_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17690025831",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002584",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "17690025841",
                                            name: "Frieza (Final Form)",
                                            image: "images/enemies/card_1001580_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "17690025841",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002585",
                                    name: "Phase 5",
                                    enemies: [
                                        {
                                            id: "17690025851",
                                            name: "Frieza (Full Power)",
                                            image: "images/enemies/card_1015570_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690025851",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900259",
                            name: "Vs. Super Saiyan Goku",
                            phases: [
                                {
                                    id: "1769002591",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690025911",
                                            name: "Goku",
                                            image: "images/enemies/card_1032750_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 25, default: 1 }
                                            ],
                                            formula: "17690025911",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002592",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690025921",
                                            name: "Goku (Kaioken)",
                                            image: "images/enemies/card_1014370_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "17690025921",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002593",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17690025931",
                                            name: "Goku",
                                            image: "images/enemies/card_1017170_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17690025931",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002594",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "17690025941",
                                            name: "Super Saiyan Goku",
                                            image: "images/enemies/card_4032780_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690025941",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769002595",
                                    name: "Phase 5",
                                    enemies: [
                                        {
                                            id: "17690025951",
                                            name: "Super Saiyan Goku",
                                            image: "images/enemies/card_1022630_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690025951",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "1769002510",
                            name: "Vs. Vegeta",
                            phases: [
                                {
                                    id: "17690025101",
                                    name: "Phase 1",
                                    globalInputs: [
                                        { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                    ],
                                    enemies: [
                                        {
                                            id: "176900251011",
                                            name: "Vegeta",
                                            image: "images/enemies/card_1023030_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "176900251011",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "176900251012",
                                            name: "Gohan (Kid)",
                                            image: "images/enemies/card_1029690_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "176900251012",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "176900251013",
                                            name: "Krillin",
                                            image: "images/enemies/card_1032830_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "176900251013",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "176900251014",
                                            name: "Dende",
                                            image: "images/enemies/card_1033520_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "176900251014",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" }
                                            ],
                                        },
                                    ],
                                },
                                {
                                    id: "17690025102",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "176900251021",
                                            name: "Vegeta",
                                            image: "images/enemies/card_1023030_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "176900251021",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "176900251022",
                                            name: "Gohan (Kid)",
                                            image: "images/enemies/card_1029690_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "176900251022",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "176900251023",
                                            name: "Krillin",
                                            image: "images/enemies/card_1032830_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "176900251023",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "176900251024",
                                            name: "Dende",
                                            image: "images/enemies/card_1033520_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "atk_debuff_passive", label: "ATK debuff from passives (%)", type: "number", min: 0, max: 100, default: 0 },
                                                { id: "atk_debuff_super", label: "ATK debuff from supers (%)", type: "number", min: 0, max: 100, default: 0 }
                                            ],
                                            formula: "176900251024",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17690035",
                    name: "Level 3: Androids/Cell Saga",
                    battles: [
                        {
                            id: "176900351",
                            name: "Vs. Mecha Frieza & King Cold",
                            phases: [
                                {
                                    id: "1769003511",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035111",
                                            name: "Mecha Frieza & King Cold",
                                            image: "images/enemies/card_1017320_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "17690035111",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900352",
                            name: "Vs. Goku",
                            phases: [
                                {
                                    id: "1769003521",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035211",
                                            name: "Goku",
                                            image: "images/enemies/card_1017710_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "17690035211",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900353",
                            name: "Vs. Dr. Gero & Android #19",
                            phases: [
                                {
                                    id: "1769003531",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035311",
                                            name: "Dr. Gero & Android #19",
                                            image: "images/enemies/card_1023370_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17690035311",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900354",
                            name: "Vs. Androids #17 & #18",
                            phases: [
                                {
                                    id: "1769003541",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035411",
                                            name: "Androids #17 & #18",
                                            image: "images/enemies/card_1008770_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 17, default: 0 },
                                                { id: "hp_condition", label: "Is enemy's HP at 30% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035411",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900355",
                            name: "Vs. Super Vegeta",
                            phases: [
                                {
                                    id: "1769003551",
                                    name: "Phase 1",
                                    globalInputs: [
                                        { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 }
                                    ],
                                    enemies: [
                                        {
                                            id: "17690035511",
                                            name: "Super Vegeta",
                                            image: "images/enemies/card_1022640_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17690035511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690035512",
                                            name: "Super Trunks",
                                            image: "images/enemies/card_1003290_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "17690035512",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690035513",
                                            name: "Piccolo",
                                            image: "images/enemies/card_4017500_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690035513",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690035514",
                                            name: "Tien",
                                            image: "images/enemies/card_1015140_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 5, default: 0 }
                                            ],
                                            formula: "17690035514",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900356",
                            name: "Vs. Cell Jr.",
                            phases: [
                                {
                                    id: "1769003561",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035611",
                                            name: "Cell Jr.",
                                            image: "images/enemies/card_1000660_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "team_goku_family_category", label: "Is a character in the \"Goku's Gamily\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035611",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690035612",
                                            name: "Cell Jr.",
                                            image: "images/enemies/card_1000660_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "team_earthlings_category", label: "Is a character in the \"Earthlings\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035612",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690035613",
                                            name: "Cell Jr.",
                                            image: "images/enemies/card_1000660_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "team_namekians_category", label: "Is a character in the \"Namekians\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035613",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690035614",
                                            name: "Cell Jr.",
                                            image: "images/enemies/card_1000660_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "team_vegeta_family_category", label: "Is a character in the \"Vegeta's Family\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035614",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690035615",
                                            name: "Cell Jr.",
                                            image: "images/enemies/card_1000660_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/r.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035615",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900357",
                            name: "Vs. Super Saiyan Goku",
                            phases: [
                                {
                                    id: "1769003571",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035711",
                                            name: "Hercule",
                                            image: "images/enemies/card_1017860_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17690035711",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769003572",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690035721",
                                            name: "Super Saiyan Goku",
                                            image: "images/enemies/card_1024280_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [],
                                            formula: "17690035721",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900358",
                            name: "Vs. Perfect Cell",
                            phases: [
                                {
                                    id: "1769003581",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035811",
                                            name: "Cell (Perfect Form)",
                                            image: "images/enemies/card_1017900_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "hp_condition1", label: "Is enemy's HP at 80% or less?", type: "checkbox", default: false },
                                                { id: "hp_condition2", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false },
                                                { id: "hp_condition3", label: "Is enemy's HP at 20% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035811",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769003582",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690035821",
                                            name: "Cell (Perfect Form)",
                                            image: "images/enemies/card_4024410_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690035821",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769003583",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17690035831",
                                            name: "Perfect Cell",
                                            image: "images/enemies/card_4017910_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "hp_condition", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035831",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900359",
                            name: "Vs. Super Saiyan 2 Gohan (Youth)",
                            phases: [
                                {
                                    id: "1769003591",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690035911",
                                            name: "Super Saiyan Gohan (Youth)",
                                            image: "images/enemies/card_1017630_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "hp_condition1", label: "Is enemy's HP at 80% or less?", type: "checkbox", default: false },
                                                { id: "hp_condition2", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false },
                                                { id: "hp_condition3", label: "Is enemy's HP at 20% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690035911",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769003592",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690035921",
                                            name: "Android #16",
                                            image: "images/enemies/card_1017590_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17690035921",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769003593",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17690035931",
                                            name: "Super Saiyan 2 Gohan (Youth)",
                                            image: "images/enemies/card_4017640_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 3, default: 1 }
                                            ],
                                            formula: "17690035931",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "1769003510",
                            name: "Vs. Super Saiyan Trunks (Future)",
                            phases: [
                                {
                                    id: "17690035101",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "176900351011",
                                            name: "Trunks (Teen) (Future)",
                                            image: "images/enemies/card_1014030_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "176900351011",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "17690035102",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "176900351021",
                                            name: "Super Saiyan Trunks (Future)",
                                            image: "images/enemies/card_1014050_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 },
                                                { id: "hp_condition", label: "Is enemy's HP at 50% or less?", type: "checkbox", default: false },
                                                { id: "territory_skill", label: "Territory boost", type: "checkbox", default: true }
                                            ],
                                            formula: "176900351021",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                },
                {
                    id: "17690045",
                    name: "Level 4: Majin Buu Saga",
                    battles: [
                        {
                            id: "176900451",
                            name: "Vs. Dabura",
                            phases: [
                                {
                                    id: "1769004511",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045111",
                                            name: "Dabura",
                                            image: "images/enemies/card_1033010_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 },
                                                { id: "team_hybrid_saiyans_category", label: "Is a character in the \"Hybrid Saiyans\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690045111",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690045112",
                                            name: "Pui Pui",
                                            image: "images/enemies/card_1033030_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "team_vegeta_family_category", label: "Is a character in the \"Vegeta's Family\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690045112",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "buffed_normal_atk", label: "Buffed Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "buffed_super_atk", label: "Buffed Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690045113",
                                            name: "Yakon",
                                            image: "images/enemies/card_1032980_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "team_goku_family_category", label: "Is a character in the \"Goku's Family\" Category in the team?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690045113",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900452",
                            name: "Vs. Supreme Kai & Kibito",
                            phases: [
                                {
                                    id: "1769004521",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045211",
                                            name: "Supreme Kai & Kibito",
                                            image: "images/enemies/card_1020130_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [],
                                            formula: "17690045211",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690045212",
                                            name: "Great Saiyaman (SS2)",
                                            image: "images/enemies/card_1014270_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 99, default: 1 }
                                            ],
                                            formula: "17690045212",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900453",
                            name: "Vs. Babidi",
                            phases: [
                                {
                                    id: "1769004531",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045311",
                                            name: "Babidi",
                                            image: "images/enemies/card_1004490_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "17690045311",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690045312",
                                            name: "Majin Buu (Good)",
                                            image: "images/enemies/card_1028800_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "tot_atks_received", label: "Total ATKs received", type: "number", min: 0, max: 20, default: 0 }
                                            ],
                                            formula: "17690045312",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900454",
                            name: "Vs. Majin Vegeta",
                            phases: [
                                {
                                    id: "1769004541",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045411",
                                            name: "Majin Vegeta",
                                            image: "images/enemies/card_1009660_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 15, default: 0 },
                                                { id: "hp_condition", label: "Is enemy's HP at 30% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690045411",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900455",
                            name: "Vs. Super Saiyan 3 Goku (Angel)",
                            phases: [
                                {
                                    id: "1769004551",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045511",
                                            name: "Super Saiyan 3 Goku (Angel)",
                                            image: "images/enemies/card_1028780_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 }
                                            ],
                                            formula: "17690045511",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900456",
                            name: "Vs. Majin Buu (Ultimate Gohan)",
                            phases: [
                                {
                                    id: "1769004561",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045611",
                                            name: "Majin Buu (Pure Evil)",
                                            image: "images/enemies/card_1001950_thumb.webp",
                                            typeIcon: 'images/types/ex_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 5, default: 0 }
                                            ],
                                            formula: "17690045611",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769004562",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690045621",
                                            name: "Buu (Super)",
                                            image: "images/enemies/card_1006720_thumb.webp",
                                            typeIcon: 'images/types/ex_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 8, default: 0 }
                                            ],
                                            formula: "17690045621",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769004563",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17690045631",
                                            name: "Majin Buu (Gotenks)",
                                            image: "images/enemies/card_1020350_thumb.webp",
                                            typeIcon: 'images/types/ex_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 10, default: 0 }
                                            ],
                                            formula: "17690045631",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769004564",
                                    name: "Phase 4",
                                    enemies: [
                                        {
                                            id: "17690045641",
                                            name: "Majin Buu (Ultimate Gohan)",
                                            image: "images/enemies/card_1029970_thumb.webp",
                                            typeIcon: 'images/types/ex_int.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 12, default: 0 }
                                            ],
                                            formula: "17690045641",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900457",
                            name: "Vs. Ultimate Gohan",
                            phases: [
                                {
                                    id: "1769004571",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045711",
                                            name: "Super Saiyan Gotenks",
                                            image: "images/enemies/card_1011070_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "17690045711",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769004572",
                                    name: "Phase 2",
                                    enemies: [
                                        {
                                            id: "17690045721",
                                            name: "Super Saiyan 3 Gotenks & Piccolo",
                                            image: "images/enemies/card_1025810_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "17690045721",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                },
                                {
                                    id: "1769004573",
                                    name: "Phase 3",
                                    enemies: [
                                        {
                                            id: "17690045731",
                                            name: "Ultimate Gohan",
                                            image: "images/enemies/card_1028890_thumb.webp",
                                            typeIcon: 'images/types/sup_int.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/int.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 2, default: 1 }
                                            ],
                                            formula: "17690045731",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900458",
                            name: "Vs. Buu (Kid)",
                            phases: [
                                {
                                    id: "1769004581",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "17690045811",
                                            name: "Buu (Kid)",
                                            image: "images/enemies/card_1023490_thumb.webp",
                                            typeIcon: 'images/types/ex_teq.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 5, default: 1 }
                                            ],
                                            formula: "17690045811",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "aoe_atk", label: "AOE ATK 2+" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "176900459",
                            name: "Vs. Hercule",
                            phases: [
                                {
                                    id: "1769004591",
                                    name: "Phase 1",
                                    globalInputs: [
                                        { id: "turn_count", label: "Current turn", type: "number", min: 1, max: 4, default: 1 }
                                    ],
                                    enemies: [
                                        {
                                            id: "17690045911",
                                            name: "Hercule",
                                            image: "images/enemies/card_1000580_thumb.webp",
                                            typeIcon: 'images/types/sup_phy.webp',
                                            rarityIcon: 'images/rarity/sr.webp',
                                            background: 'images/bgs/phy.webp',
                                            inputs: [],
                                            formula: "17690045911",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690045912",
                                            name: "Majin Buu (Good)",
                                            image: "images/enemies/card_4020780_thumb.webp",
                                            typeIcon: 'images/types/sup_agl.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/agl.webp',
                                            inputs: [],
                                            formula: "17690045912",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690045913",
                                            name: "Super Saiyan 2 Vegeta",
                                            image: "images/enemies/card_1009890_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/ssr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 5, default: 0 },
                                                { id: "hp_condition", label: "Is enemy's HP at 59% or less?", type: "checkbox", default: false }
                                            ],
                                            formula: "17690045913",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        },
                                        {
                                            id: "17690045914",
                                            name: "Goku",
                                            image: "images/enemies/card_1002450_thumb.webp",
                                            typeIcon: 'images/types/sup_str.webp',
                                            rarityIcon: 'images/rarity/ur.webp',
                                            background: 'images/bgs/str.webp',
                                            inputs: [],
                                            formula: "17690045914",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "super_atk", label: "Super ATK" }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        },
                        {
                            id: "1769004510",
                            name: "Vs. Super Vegito",
                            phases: [
                                {
                                    id: "17690045101",
                                    name: "Phase 1",
                                    enemies: [
                                        {
                                            id: "176900451011",
                                            name: "Super Vegito",
                                            image: "images/enemies/card_4030450_thumb.webp",
                                            typeIcon: 'images/types/sup_teq.webp',
                                            rarityIcon: 'images/rarity/lr.webp',
                                            background: 'images/bgs/teq.webp',
                                            inputs: [
                                                { id: "turn_atks_received", label: "ATKs received within the turn", type: "number", min: 0, max: 99, default: 0 }
                                            ],
                                            formula: "176900451011",
                                            outputs: [
                                                { id: "normal_atk", label: "Normal ATK" },
                                                { id: "crit_normal_atk", label: "Crit Normal ATK (ignores 20% DEF)", defIgnore: 20 },
                                                { id: "super_atk", label: "Super ATK" },
                                                { id: "crit_super_atk", label: "Crit Super ATK (ignores 20% DEF)", defIgnore: 20 }
                                            ],
                                        }
                                    ],
                                }
                            ],
                        }
                    ]
                }
            ]
        },
    ],

};
