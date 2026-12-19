/**
 * Calculator Module - ATK Calculation and Input Management
 * 
 * Handles real-time validation, ATK calculations, and result display.
 * All magic numbers and DOM selectors are centralized in AppConfig.
 */

/**
 * Format a number with comma separators for display
 * @param {number} num - The number to format
 * @returns {string} Formatted number string (e.g., "1,234,567")
 */
function formatNumber(num) {
    if (typeof num !== 'number' || isNaN(num)) return '0';
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Debounce function to limit function execution frequency
 * Prevents rapid successive calls, commonly used for input validation
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait before executing
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    if (typeof func !== 'function') {
        console.error('debounce expects a function as first argument');
        return () => {};
    }

    let timeout;
    return function executedFunction(...args) {
        const later = () => func(...args);
        const hasLiveTimers = typeof AppConfig !== 'undefined'
            && typeof AppConfig.setLiveTimeout === 'function'
            && typeof AppConfig.clearLiveTimeout === 'function';
        if (hasLiveTimers) AppConfig.clearLiveTimeout(timeout);
        else clearTimeout(timeout);
        timeout = hasLiveTimers ? AppConfig.setLiveTimeout(later, wait) : setTimeout(later, wait);
    };
}

/**
 * Get ATK calculation results for an enemy based on inputs
 * Safely retrieves formula function and executes with error handling
 * @param {string} formulaId - Enemy formula ID (string key in formulaFunctions)
 * @param {Object} inputs - Input values object
 * @returns {Object} Calculation results object, or empty object on failure
 */
function calculateEnemyATK(formulaId, inputs) {
    if (!formulaId) return {};

    const formula = formulaFunctions[formulaId];
    if (!formula || typeof formula !== 'function') {
        console.error(`[calculateEnemyATK] Formula not found for ID ${formulaId}`);
        return {};
    }

    try {
        return formula(inputs) || {};
    } catch (error) {
        console.error(`[calculateEnemyATK] Error executing formula ${formulaId}:`, error);
        return {};
    }
}

/**
 * Display calculation results for an enemy
 * Updates or creates result elements based on formula output
 * Populates both old results display and new results card
 * @param {Object} enemy - Enemy data object (must have id, outputs)
 * @param {HTMLElement} enemyFormElement - Optional: the enemy form container to search within (for detached DOM)
 */
function calculateATK(enemy, enemyFormElement) {
    if (!enemy || !enemy.id) return;

    // Collect inputs: the enemy's own fields plus phase-wide (global) inputs
    const inputs = collectEnemyInputValues(enemy, enemyFormElement);

    const results    = calculateEnemyATK(enemy.formula, inputs);
    const currentMode = AppConfig.getMode();

    // Locate the results card (created by createEnemyForm before this is called)
    const resultsCard = enemyFormElement
        ? (enemyFormElement.querySelector(`#results-card-${enemy.id}`) || document.getElementById(`results-card-${enemy.id}`))
        : document.getElementById(`results-card-${enemy.id}`);
    const resultsValuesContainer = resultsCard
        ? resultsCard.querySelector(`#results-values-${enemy.id}`)
        : null;

    if (resultsCard && resultsValuesContainer && enemy.outputs) {
        resultsValuesContainer.innerHTML = '';
        let hasResults = false;

        for (const output of enemy.outputs) {
            if (results[output.id] == null) continue;
            hasResults = true;

            const item = document.createElement('div');
            item.className = 'result-value';

            const dynamicLabel = (results._labels && results._labels[output.id]) ? results._labels[output.id] : null;

            const lbl = document.createElement('div');
            lbl.className = 'result-value-label';
            lbl.textContent = dynamicLabel || output.label || 'Result';

            const amt = document.createElement('div');
            amt.className = 'result-value-amount';
            amt.textContent = formatNumber(results[output.id]);

            item.appendChild(lbl);
            item.appendChild(amt);
            resultsValuesContainer.appendChild(item);
        }

        resultsCard.style.display = (hasResults && currentMode === 'atk') ? 'block' : 'none';
    }

    // Always keep damage values fresh so switching to damage mode shows current results
    calculateDamage(enemy, enemyFormElement);
}

/**
 * Per-field error element: <p class="field-error" role="status"> placed next
 * to the input and linked with aria-describedby. Validation errors are always
 * communicated by text + aria-invalid, never by color alone.
 */
function getFieldErrorElement(inputEl) {
    if (!inputEl || !inputEl.parentElement) return null;
    const errorId = `${inputEl.id || 'field'}-error`;
    let errorEl = null;
    try {
        if (typeof inputEl.parentElement.querySelector === 'function') {
            errorEl = inputEl.parentElement.querySelector(`#${errorId}`);
        }
    } catch (error) { errorEl = null; }
    if (!errorEl) {
        errorEl = document.createElement('p');
        errorEl.className = 'field-error';
        errorEl.id = errorId;
        errorEl.setAttribute('role', 'status');
        errorEl.style.display = 'none';
        inputEl.parentElement.appendChild(errorEl);
    }
    if (typeof inputEl.setAttribute === 'function') {
        inputEl.setAttribute('aria-describedby', errorId);
    }
    return errorEl;
}

/** Show or clear the accessible inline error for a numeric input. */
function renderFieldError(inputEl, message) {
    if (!inputEl) return;
    const errorEl = getFieldErrorElement(inputEl);
    if (typeof inputEl.setAttribute === 'function') {
        if (message) {
            inputEl.setAttribute('aria-invalid', 'true');
        } else if (typeof inputEl.removeAttribute === 'function') {
            inputEl.removeAttribute('aria-invalid');
        } else {
            inputEl.setAttribute('aria-invalid', 'false');
        }
    }
    inputEl.style.borderColor = message
        ? AppConfig.inputValidation.errorBorderColor
        : AppConfig.inputValidation.normalBorderColor;
    if (errorEl) {
        errorEl.textContent = message || '';
        errorEl.style.display = message ? '' : 'none';
    }
}

function describeValidRange(min, max) {
    const hi = Number.isFinite(max) ? max : '∞';
    return `Enter a number between ${min} and ${hi}.`;
}

/**
 * Clamp a numeric input into [min, max] and clear its error. Empty or
 * non-numeric values fall back to the placeholder/default.
 */
function clampInputToRange(inputEl, min, max, defaultValue, onAfter) {
    if (!inputEl) return;
    const raw = String(inputEl.value == null ? '' : inputEl.value).trim();
    if (raw === '') {
        renderFieldError(inputEl, '');
        if (typeof onAfter === 'function') onAfter();
        return;
    }
    const value = parseNumericInput(raw);
    if (isNaN(value)) {
        inputEl.value = '';
        renderFieldError(inputEl, '');
        if (typeof onAfter === 'function') onAfter();
        return;
    }
    if (value < min) {
        inputEl.value = (min === defaultValue) ? '' : String(min);
    } else if (value > max) {
        inputEl.value = (max === defaultValue) ? '' : String(max);
    }
    renderFieldError(inputEl, '');
    if (typeof onAfter === 'function') onAfter();
}

/**
 * Validate and correct a single input value (clamp + recalc).
 * Kept as a public helper; new code uses bindRangeValidation().
 */
function validateAndCorrectInput(inputElement, min, max, defaultValue, onRecalc) {
    if (!inputElement || typeof onRecalc !== 'function') {
        console.error('validateAndCorrectInput: missing required parameters');
        return;
    }
    clampInputToRange(inputElement, min, max, defaultValue, onRecalc);
}

/**
 * Unified range validation for every numeric field (enemy, phase-wide,
 * character panel, Damage Calculator):
 *  - valid value -> clears the error and calls onValid()
 *  - invalid / out of range -> accessible inline error (visible text +
 *    aria-invalid), no recalculation, then the value is clamped after the
 *    correction delay or on blur/change.
 */
function bindRangeValidation(inputEl, options) {
    if (!inputEl) return;
    const opts = options || {};
    const min = opts.min === undefined ? 0 : opts.min;
    const max = opts.max === undefined ? Infinity : opts.max;
    const defaultValue = opts.defaultValue === undefined ? 0 : opts.defaultValue;
    const onValid = typeof opts.onValid === 'function' ? opts.onValid : () => {};
    let correctionTimer = null;

    const cancelTimer = () => {
        if (correctionTimer !== null) {
            AppConfig.clearLiveTimeout(correctionTimer);
            correctionTimer = null;
        }
    };

    inputEl.addEventListener('input', function () {
        cancelTimer();
        const raw = String(this.value == null ? '' : this.value).trim();
        if (raw === '') {
            renderFieldError(this, '');
            onValid();
            return;
        }
        const value = parseNumericInput(raw);
        if (isNaN(value)) {
            renderFieldError(this, 'Enter a valid number.');
        } else if (value < min || value > max) {
            renderFieldError(this, describeValidRange(min, max));
        } else {
            renderFieldError(this, '');
            onValid();
            return;
        }
        correctionTimer = AppConfig.setLiveTimeout(() => {
            correctionTimer = null;
            clampInputToRange(this, min, max, defaultValue, onValid);
        }, AppConfig.inputCorrectionDelay);
    });

    const finish = function () {
        cancelTimer();
        clampInputToRange(this, min, max, defaultValue, onValid);
    };
    inputEl.addEventListener('blur', finish);
    inputEl.addEventListener('change', finish);
}

/**
 * Calculate damage taken by the player's character for a single enemy.
 * Reads character inputs from the shared panel, runs the enemy's ATK formula
 * with current enemy-form inputs, then applies all defence modifiers.
 * @param {Object} enemy - Enemy data object
 * @param {HTMLElement} enemyFormElement - Optional form scope for detached renders
 */
function calculateDamage(enemy, enemyFormElement) {
    if (!enemy || !enemy.id) return;

    // --- Character inputs (shared panel, plain IDs) ---
    const charInputs = {
        char_defense:         parseCharInputValue('char_defense',         0),
        char_stacked_def:     parseCharInputValue('char_stacked_def',     0),
        char_damage_reduction:parseCharInputValue('char_damage_reduction',0),
        char_type:            parseCharInputValue('char_type',            'STR'),
        char_class:           parseCharInputValue('char_class',           'Super'),
        char_type_def_boost:  parseCharInputValue('char_type_def_boost',  0),
        char_passive_guard:   parseCharInputValue('char_passive_guard',   false),
    };

    // --- Enemy ATK values: re-run formula with current enemy + phase-wide inputs ---
    const enemyInputs = collectEnemyInputValues(enemy, enemyFormElement);
    const enemyAtkResults = calculateEnemyATK(enemy.formula, enemyInputs);

    // --- Enemy properties: type/class from typeIcon, DEF modifiers from the output
    //     (dynamic _mods → explicit data fields → label fallback) ---
    const enemyInfo = getEnemyInfoFromIcon(enemy.typeIcon);
    const enemyProps = {
        enemy_type:  enemyInfo.type,
        enemy_class: enemyInfo.class,
    };
    if (enemy.outputs && Array.isArray(enemy.outputs)) {
        const attackMods = (enemyAtkResults && enemyAtkResults._mods) || null;
        for (const output of enemy.outputs) {
            if (!output || !output.id) continue;
            const mods = getOutputDefModifiers(output, attackMods ? attackMods[output.id] : null);
            if (mods.defIgnore > 0) {
                enemyProps[output.id + '_def_ignore'] = mods.defIgnore; // raw %
            }
            if (mods.defLower > 0) {
                enemyProps[output.id + '_def_lower'] = mods.defLower; // raw %
            }
        }
    }

    // --- Run damage formula ---
    const damageFormula = getDamageTakenFormula(enemy.formula);
    let damageResults = {};
    if (damageFormula) {
        try {
            damageResults = damageFormula({
                characterInputs:  charInputs,
                enemyAttackResults: enemyAtkResults,
                enemyProperties:  enemyProps,
            }) || {};
        } catch (err) {
            console.error(`[calculateDamage] Error for enemy ${enemy.id}:`, err);
        }
    }

    displayDamageResults(enemy, damageResults, enemyAtkResults);
    updatePhaseDamageExtras(enemy, damageResults);
}

/**
 * Parse a character-panel input value by its plain element ID.
 * Character input IDs are unprefixed (e.g. "char_defense", "char_type").
 * @param {string} inputId - The element ID
 * @param {*} defaultValue - Returned when element is absent or empty
 * @returns {*} Parsed value
 */
function parseCharInputValue(inputId, defaultValue) {
    const el = document.getElementById(inputId)
        || (AppConfig.currentCharInputsSection
            ? AppConfig.currentCharInputsSection.querySelector(`#${inputId}`)
            : null);
    if (!el) return defaultValue;
    if (el.type === 'checkbox') return el.checked;
    if (el.tagName === 'SELECT') return el.value;
    const val = parseNumericInput(el.value);
    return isNaN(val) ? defaultValue : val;
}

/**
 * Get the damage formula function for an enemy
 * Damage formulas are keyed by enemy formula ID in damageTakenFunctions
 * @param {string} formulaId - The enemy's formula ID
 * @returns {Function|null} Damage calculation function or null
 */
function getDamageTakenFormula(formulaId) {
    if (!formulaId) {
        return null;
    }
    
    // Try to get formula directly, or use default formula handler
    if (typeof getDamageTakenFormulaById === 'function') {
        return getDamageTakenFormulaById(formulaId);
    }
    
    // Fallback to direct lookup
    if (typeof damageTakenFunctions === 'undefined') {
        return null;
    }
    return damageTakenFunctions[formulaId] || null;
}

/**
 * Display damage results for one enemy inside the shared "Damage Received" panel.
 * Uses the enemy's own output definitions for human-readable labels.
 * @param {Object} enemy - Enemy data object
 * @param {Object} damageResults - { normal_damage: n, super_damage: n, … }
 * @param {Object} enemyAtkResults - The ATK calculation results to get dynamic labels
 */
function displayDamageResults(enemy, damageResults, enemyAtkResults) {
    const container = document.getElementById('damage-results-section')
        || AppConfig.currentDamageResultsSection;
    if (!container) return;

    // Only reveal the section when in damage mode
    if (container.style.display === 'none' && AppConfig.getMode() === 'damage') {
        container.style.display = 'block';
    }

    // Find or create the per-enemy block inside the shared panel.
    // Use querySelector-within-container as fallback for detached DOM.
    let enemyResultDiv = document.getElementById(`phase-damage-result-${enemy.id}`)
        || container.querySelector(`#phase-damage-result-${enemy.id}`);
    if (!enemyResultDiv) {
        enemyResultDiv = document.createElement('div');
        enemyResultDiv.id = `phase-damage-result-${enemy.id}`;
        // Live region scoped to this enemy's dynamic block (name + values),
        // not to the whole damage section (which holds static labels too).
        enemyResultDiv.setAttribute('role', 'status');
        enemyResultDiv.setAttribute('aria-live', 'polite');
        enemyResultDiv.style.marginBottom = '15px';
        enemyResultDiv.style.padding = '15px';
        enemyResultDiv.style.backgroundColor = 'rgba(255, 71, 87, 0.08)';
        enemyResultDiv.style.border = '1.5px solid rgba(255, 71, 87, 0.4)';
        enemyResultDiv.style.borderRadius = '8px';
        container.appendChild(enemyResultDiv);
    }

    const nameEl = document.createElement('h5');
    nameEl.textContent = enemy.name;
    nameEl.style.margin = '0 0 10px 0';
    nameEl.style.color = '#ff6b6b';
    nameEl.style.fontSize = '0.95rem';

    const valuesGrid = document.createElement('div');
    valuesGrid.style.display = 'grid';
    valuesGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(160px, 1fr))';
    valuesGrid.style.gap = '10px';

    if (!damageResults || Object.keys(damageResults).length === 0) {
        const msg = document.createElement('div');
        msg.style.color = 'var(--color-text-muted)';
        msg.style.fontSize = '0.85rem';
        msg.textContent = 'No damage calculated — check the enemy ATK and character stats.';
        valuesGrid.appendChild(msg);
    } else {
        for (const [damageKey, value] of Object.entries(damageResults)) {
            const atkOutputId = damageKey.replace(/_damage(\d*)$/, '_atk$1');
            const matchingOutput = enemy.outputs?.find(o => o.id === atkOutputId);
            const baseLabel = matchingOutput ? matchingOutput.label : damageKey.replace(/_/g, ' ');
            const labelText = (enemyAtkResults && enemyAtkResults._labels && enemyAtkResults._labels[atkOutputId]) 
                ? enemyAtkResults._labels[atkOutputId] 
                : baseLabel;

            const card = document.createElement('div');
            card.style.backgroundColor = 'rgba(26, 32, 44, 0.7)';
            card.style.border = '1px solid rgba(255, 107, 107, 0.3)';
            card.style.borderRadius = '6px';
            card.style.padding = '8px';
            card.style.textAlign = 'center';

            const labelEl = document.createElement('div');
            labelEl.style.fontSize = '0.75rem';
            labelEl.style.color = 'var(--color-text-muted)';
            labelEl.style.marginBottom = '4px';
            labelEl.textContent = labelText;

            // value is { min, max } — each is a number or 'DD'
            const { min, max } = (value && typeof value === 'object') ? value : { min: value, max: value };
            const isDDmin = min === 'DD';
            const isDDmax = max === 'DD';

            const amountEl = document.createElement('div');
            amountEl.style.fontSize = '1.1rem';
            amountEl.style.fontWeight = '700';
            amountEl.style.color = '#ff6b6b';
            amountEl.style.fontFamily = "'Courier New', monospace";

            if (isDDmin && isDDmax) {
                amountEl.textContent = 'Double Digits';
            } else if (isDDmin) {
                amountEl.textContent = `DD \u2013 ${formatNumber(max)} DMG`;
            } else if (isDDmax || min === max) {
                amountEl.textContent = `${formatNumber(min)} DMG`;
            } else {
                amountEl.textContent = `${formatNumber(min)} \u2013 ${formatNumber(max)} DMG`;
            }

            card.appendChild(labelEl);
            card.appendChild(amountEl);
            valuesGrid.appendChild(card);
        }
    }

    enemyResultDiv.innerHTML = '';
    enemyResultDiv.appendChild(nameEl);
    enemyResultDiv.appendChild(valuesGrid);
}

// ── My Damage extras: sticky summary bar + "Can I Survive?" badge ──────────
const phaseDamageUpperBounds = {};   // enemyId -> highest single-hit damage (upper bound)
const TEAM_HP_STORAGE_KEY = 'dokkan_team_hp';

/** Upper bound of one damage result entry ({ min, max } or number; 'DD' = 0-99). */
function damageUpperBound(value) {
    const num = item => {
        if (item === 'DD') return 99;
        const n = Number(item);
        return isNaN(n) ? 0 : n;
    };
    if (value && typeof value === 'object') return Math.max(num(value.max), num(value.min));
    return num(value);
}

function getPhaseEnemyIds(enemy) {
    const phase = typeof findPhaseByEnemyId === 'function' ? findPhaseByEnemyId(enemy.id) : null;
    if (phase && Array.isArray(phase.enemies) && phase.enemies.length) return phase.enemies.map(item => item.id);
    return [enemy.id];
}

function readTeamHpValue() {
    const input = document.getElementById('team_hp');
    if (!input) return 0;
    const value = parseNumericInput(input.value);
    return isNaN(value) || value < 0 ? 0 : value;
}

/** Sticky bottom bar (mobile) with each enemy's strongest hit for the phase. */
function updateStickyDamageBar(enemyIds) {
    if (typeof document === 'undefined' || !document.body) return;
    let bar = document.getElementById('sticky-damage-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'sticky-damage-bar';
        bar.className = 'sticky-damage-bar';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);
    }
    const chips = [];
    if (AppConfig.getMode() === 'damage') {
        enemyIds.forEach(id => {
            const enemy = findEnemyById(id);
            const upper = phaseDamageUpperBounds[id] || 0;
            if (enemy && upper > 0) chips.push(`${enemy.name}: ${formatNumber(upper)} DMG`);
        });
    }
    bar.textContent = chips.join(' · ');
    if (bar.classList) {
        if (chips.length) bar.classList.add('visible');
        else bar.classList.remove('visible');
    }
    // Reserve space at the bottom of the page while the fixed bar is shown so
    // it never covers the last result row or the footer links.
    if (document.body && document.body.classList) {
        if (chips.length) document.body.classList.add('has-sticky-bar');
        else document.body.classList.remove('has-sticky-bar');
    }
}

/** SAFE / DANGER / KO verdict vs the strongest single hit of the phase. */
function updateSurviveBadge(enemyIds) {
    const badge = document.getElementById('survive-badge');
    if (!badge) return;
    const hp = readTeamHpValue();
    let maxHit = 0;
    enemyIds.forEach(id => { maxHit = Math.max(maxHit, phaseDamageUpperBounds[id] || 0); });
    if (hp <= 0) {
        badge.className = 'survive-badge idle';
        badge.textContent = 'Enter Team HP to see if you survive the strongest hit.';
        return;
    }
    const pct = Math.round((maxHit / hp) * 100);
    let verdict = 'SAFE';
    let cls = 'safe';
    if (maxHit >= hp) { verdict = 'KO'; cls = 'ko'; }
    else if (maxHit >= hp * 0.5) { verdict = 'DANGER'; cls = 'danger'; }
    badge.className = 'survive-badge ' + cls;
    badge.textContent = verdict + ' — strongest hit ' + formatNumber(maxHit) + ' vs ' + formatNumber(hp) + ' HP (' + pct + '%)';
}

function updatePhaseDamageExtras(enemy, damageResults) {
    let maxHit = 0;
    Object.keys(damageResults || {}).forEach(key => {
        if (key.charAt(0) === '_') return;
        maxHit = Math.max(maxHit, damageUpperBound(damageResults[key]));
    });
    phaseDamageUpperBounds[enemy.id] = maxHit;
    const ids = getPhaseEnemyIds(enemy);
    updateStickyDamageBar(ids);
    updateSurviveBadge(ids);
}

/** Recompute the sticky bar + badge for the enemy forms currently in the DOM. */
function refreshPhaseDamageExtrasFromDom() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    const ids = [];
    const forms = document.querySelectorAll('[id^="enemy-form-"]');
    Array.prototype.forEach.call(forms || [], form => ids.push(String(form.id).replace('enemy-form-', '')));
    const targetIds = ids.length ? ids : Object.keys(phaseDamageUpperBounds);
    updateStickyDamageBar(targetIds);
    updateSurviveBadge(targetIds);
}

/** "Can I Survive?" panel: optional Team HP input + verdict badge. */
function createSurvivePanel() {
    const panel = document.createElement('div');
    panel.className = 'survive-panel';
    panel.id = 'survive-panel';

    const heading = document.createElement('p');
    heading.className = 'section-label';
    heading.textContent = 'Can I Survive? (optional)';
    panel.appendChild(heading);

    const row = document.createElement('div');
    row.className = 'survive-row';
    const label = document.createElement('label');
    label.htmlFor = 'team_hp';
    label.textContent = 'Team HP';
    row.appendChild(label);

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'team_hp';
    input.inputMode = 'numeric';
    input.placeholder = 'e.g. 9,000,000';
    input.setAttribute('autocomplete', 'off');
    try {
        if (typeof localStorage !== 'undefined' && localStorage) {
            const stored = localStorage.getItem(TEAM_HP_STORAGE_KEY);
            if (stored) input.value = stored;
        }
    } catch (error) { /* ignore */ }
    if (typeof bindThousandsFormatting === 'function') bindThousandsFormatting(input);
    row.appendChild(input);
    panel.appendChild(row);

    const badge = document.createElement('p');
    badge.id = 'survive-badge';
    badge.className = 'survive-badge idle';
    badge.setAttribute('role', 'status');
    badge.textContent = 'Enter Team HP to see if you survive the strongest hit.';
    panel.appendChild(badge);

    const persistAndRefresh = () => {
        try {
            if (typeof localStorage !== 'undefined' && localStorage) {
                localStorage.setItem(TEAM_HP_STORAGE_KEY, String(input.value || ''));
            }
        } catch (error) { /* ignore */ }
        refreshPhaseDamageExtrasFromDom();
    };
    input.addEventListener('input', persistAndRefresh);
    input.addEventListener('change', persistAndRefresh);
    return panel;
}

/**
 * Extract type and class from a typeIcon image path.
 * Example: "images/types/ex_int.jpg" → { type: 'INT', class: 'Extreme' }
 * @param {string} typeIconPath
 * @returns {{ type: string|null, class: string }}
 */
function getEnemyInfoFromIcon(typeIconPath) {
    if (!typeIconPath) return { type: null, class: 'Super' };
    const filename = typeIconPath.split('/').pop().toLowerCase();
    const typeMatch = filename.match(/_(str|teq|int|phy|agl)/);
    return {
        type:  typeMatch ? typeMatch[1].toUpperCase() : null,
        class: filename.startsWith('ex_') ? 'Extreme' : 'Super',
    };
}

/**
 * DEF modifiers (DEF-ignore / DEF-lowering) for one attack output.
 *
 * Resolution order:
 *  1. dynamic value returned by the formula as `_mods[outputId]`
 *     (e.g. a crit that only starts on turn 4);
 *  2. explicit output field in js/data.js (`defIgnore`, `defLower`).
 *
 * Label text is NOT parsed here: it is player-facing copy, kept in sync with
 * the explicit fields by scripts/validate-data.js.
 *
 * @param {Object} output - output definition ({ id, label, defIgnore?, defLower? })
 * @param {{defIgnore?: number, defLower?: number}|null} [dynamicMods]
 * @returns {{defIgnore: number, defLower: number}}
 */
function getOutputDefModifiers(output, dynamicMods) {
    const pick = (dynamicValue, explicitValue) => {
        if (typeof dynamicValue === 'number' && dynamicValue > 0) return dynamicValue;
        if (typeof explicitValue === 'number' && explicitValue > 0) return explicitValue;
        return 0;
    };
    return {
        defIgnore: pick(dynamicMods && dynamicMods.defIgnore, output && output.defIgnore),
        defLower:  pick(dynamicMods && dynamicMods.defLower,  output && output.defLower),
    };
}

/**
 * Setup real-time input validation with visual feedback
 * Attaches event listeners for validation and calculation updates
 * @param {HTMLElement} inputField - Input element to attach listeners to
 * @param {number} min - Minimum allowed value
 * @param {number} max - Maximum allowed value
 * @param {number} defaultValue - Default value if input is empty
 * @param {Function} onRecalc - Recalculation callback (enemy or phase-wide)
 */
function setupInputValidation(inputField, min, max, defaultValue, onRecalc) {
    if (!inputField) {
        console.error('setupInputValidation: inputField is required');
        return;
    }

    if (typeof onRecalc !== 'function') {
        console.error('setupInputValidation: onRecalc callback is required');
        return;
    }

    bindRangeValidation(inputField, { min, max, defaultValue, onValid: onRecalc });
}

/**
 * Attach change/input listeners to all character-panel inputs.
 * Uses a flag on the container so listeners aren't duplicated when phases switch.
 * Saves each value to sessionStorage so it persists across phase navigation.
 */
function setupCharacterInputListeners() {
    const panel = document.getElementById('char-inputs-section')
        || AppConfig.currentCharInputsSection;
    if (!panel || panel.dataset.listenersAttached) return;
    panel.dataset.listenersAttached = '1';

    const charInputIds = (typeof CHARACTER_INPUT_IDS !== 'undefined')
        ? CHARACTER_INPUT_IDS
        : ['char_defense', 'char_stacked_def', 'char_damage_reduction',
           'char_type', 'char_class', 'char_type_def_boost', 'char_passive_guard'];

    charInputIds.forEach(inputId => {
        const el = panel.querySelector(`#${inputId}`) || document.getElementById(inputId);
        if (!el) return;

        const saveToSession = () => {
            if (typeof storeCharacterValue === 'function') { storeCharacterValue(el); return; }
            try {
                sessionStorage.setItem('charInput_' + inputId,
                    el.type === 'checkbox' ? (el.checked ? '__true__' : '__false__') : el.value);
            } catch (error) { /* ignore */ }
        };

        const recalcAll = debounce(() => {
            document.querySelectorAll('[id^="enemy-form-"]').forEach(form => {
                const enemy = findEnemyById(form.id.replace('enemy-form-', ''));
                if (enemy) calculateDamage(enemy, form);
            });
        }, 150);

        const fieldDef = (typeof CHARACTER_FIELDS !== 'undefined')
            ? CHARACTER_FIELDS.find(field => field.id === inputId)
            : null;

        // Numeric character fields share the unified range validation + clamp
        // with every other numeric input (visible error text + aria-invalid).
        if (fieldDef && fieldDef.type === 'number' && typeof bindRangeValidation === 'function') {
            bindRangeValidation(el, {
                min: fieldDef.min === undefined ? 0 : fieldDef.min,
                max: fieldDef.max === undefined ? Infinity : fieldDef.max,
                defaultValue: fieldDef.default === undefined ? 0 : fieldDef.default,
                onValid: () => {
                    saveToSession();
                    recalcAll();
                },
            });
            return;
        }

        const eventType = (el.type === 'checkbox' || el.tagName === 'SELECT') ? 'change' : 'input';
        el.addEventListener(eventType, () => {
            saveToSession();
            recalcAll();
        });
    });
}

/**
 * Find an enemy object by ID in gameData
 * @param {string} enemyId - The enemy ID to search for
 * @returns {Object|null} Enemy object or null if not found
 */
function findEnemyById(enemyId) {
    if (!gameData || !gameData.events) return null;
    
    for (const event of gameData.events) {
        if (!event.stages) continue;
        for (const stage of event.stages) {
            const battles = stage.battles && stage.battles.length
                ? stage.battles
                : [{ phases: stage.phases || [] }];
            for (const battle of battles) {
                if (!battle.phases) continue;
                for (const phase of battle.phases) {
                    if (!phase.enemies) continue;
                    for (const enemy of phase.enemies) {
                        if (enemy.id === enemyId) return enemy;
                    }
                }
            }
        }
    }
    return null;
}

/**
 * Find the phase object that contains a given enemy.
 * Used to resolve phase-wide (global) inputs for an enemy.
 * @param {string} enemyId - The enemy ID to search for
 * @returns {Object|null} Phase object or null
 */
function findPhaseByEnemyId(enemyId) {
    if (!gameData || !gameData.events) return null;

    for (const event of gameData.events) {
        if (!event.stages) continue;
        for (const stage of event.stages) {
            // Legacy shape: stages may carry phases directly (no battles array)
            const battles = (stage.battles && stage.battles.length)
                ? stage.battles
                : [{ phases: stage.phases || [] }];
            for (const battle of battles) {
                for (const phase of battle.phases || []) {
                    if ((phase.enemies || []).some(e => e && String(e.id) === String(enemyId))) {
                        return phase;
                    }
                }
            }
        }
    }
    return null;
}

/**
 * Recalculate every non-defeated enemy of the phase.
 * Called when a phase-wide input changes (it affects all enemies at once).
 * Defeated enemies are skipped — their cards are removed from the page.
 * @param {Object} phase - Phase data object
 */
function recalculatePhaseEnemies(phase) {
    if (!phase || !Array.isArray(phase.enemies)) return;
    phase.enemies.forEach(enemy => {
        if (enemy && enemy.id && !isEnemyDefeated(phase.id, enemy.id)) calculateATK(enemy);
    });
}

/**
 * Top-most ancestor of an element. Needed because pages are rendered into a
 * detached container first (page render) — document.getElementById
 * cannot see detached nodes, but the detached root can be queried directly.
 * @param {HTMLElement} el - Any element in the (possibly detached) tree
 * @returns {HTMLElement|null} Root element or null
 */
function getDomRoot(el) {
    let root = el;
    while (root && root.parentElement) root = root.parentElement;
    return root;
}

/**
 * Read one input definition's value from the DOM.
 * @param {Object} def - Input definition (id, type, default)
 * @param {string} ownerId - Enemy or phase id (DOM id prefix)
 * @param {HTMLElement|null} scopeEl - Tree to query first (works when detached)
 * @returns {*} Parsed value or the definition's default
 */
function readInputValue(def, ownerId, scopeEl) {
    const domId = AppConfig.idPatterns.input(ownerId, def.id);
    const el = (scopeEl && scopeEl.querySelector(`[id="${domId}"]`))
        || document.getElementById(domId);
    if (!el) return def.default ?? AppConfig.defaults.emptyInputValue;
    if (def.type === 'checkbox') return el.checked;
    const raw = String(el.value ?? '').trim();
    if (raw === '') return def.default ?? AppConfig.defaults.emptyInputValue;
    const parsed = parseNumericInput(raw);
    return isNaN(parsed) ? (def.default ?? AppConfig.defaults.emptyInputValue) : parsed;
}

/**
 * Collect input values for an enemy: its own inputs plus the phase-wide
 * (global) inputs of the phase it belongs to. Global values live in elements
 * namespaced by the phase id ("${phase.id}_${input.id}") and are merged into
 * the same flat object that is handed to the ATK formula.
 * @param {Object} enemy - Enemy data object
 * @param {HTMLElement|null} enemyFormElement - Enemy form element (optional;
 *        enables lookup inside a detached DOM tree)
 * @returns {Object} Merged input values keyed by input id
 */
function collectEnemyInputValues(enemy, enemyFormElement) {
    const values = {};
    if (!enemy) return values;

    const scopeEl = enemyFormElement ? getDomRoot(enemyFormElement) : null;
    const phase = findPhaseByEnemyId(enemy.id);

    (phase && Array.isArray(phase.globalInputs) ? phase.globalInputs : [])
        .forEach(def => { if (def && def.id) values[def.id] = readInputValue(def, phase.id, scopeEl); });

    // Defeat flags: every enemy defeated in this phase is queryable from any
    // remaining enemy's formula as  inputs.defeated_<enemyId> === true
    // (e.g. ally-death passives). Keys are injected, not user-visible fields.
    (phase ? getDefeatedEnemyIds(phase.id) : [])
        .forEach(id => { values['defeated_' + id] = true; });

    (enemy.inputs && Array.isArray(enemy.inputs) ? enemy.inputs : [])
        .forEach(def => { if (def && def.id) values[def.id] = readInputValue(def, enemy.id, scopeEl); });

    return values;
}

/**
 * Input definitions for an enemy (phase-wide first, then its own), used for
 * human-readable labels (e.g. clipboard output). Deduplicated by id; an
 * enemy's own definition wins over the phase-wide one.
 * @param {Object} enemy - Enemy data object
 * @returns {Array} Input definitions
 */
function collectEnemyInputDefs(enemy) {
    const phase = enemy ? findPhaseByEnemyId(enemy.id) : null;
    const defs = [];
    const seen = new Set();

    (phase && Array.isArray(phase.globalInputs) ? phase.globalInputs : []).forEach(def => {
        if (def && def.id && !seen.has(def.id)) { seen.add(def.id); defs.push(def); }
    });
    ((enemy && enemy.inputs) || []).forEach(def => {
        if (def && def.id && !seen.has(def.id)) { seen.add(def.id); defs.push(def); }
    });
    return defs;
}

// ─── Defeated enemies (per-phase session state) ───────────────────────────────

const DEFEATED_KEY_PREFIX = 'dokkan_defeated_';

function getDefeatedKey(phaseId) {
    return DEFEATED_KEY_PREFIX + phaseId;
}

/**
 * Ids of the enemies marked as defeated in a phase.
 * Persisted in sessionStorage so the state survives phase navigation and
 * reloads within the same browser session (a new session = a new fight).
 * @param {string} phaseId
 * @returns {string[]}
 */
function getDefeatedEnemyIds(phaseId) {
    try {
        const raw = sessionStorage.getItem(getDefeatedKey(phaseId));
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.map(String) : [];
    } catch {
        return [];
    }
}

/** True when an enemy is currently marked as defeated in its phase. */
function isEnemyDefeated(phaseId, enemyId) {
    return getDefeatedEnemyIds(phaseId).includes(String(enemyId));
}

/**
 * Marks an enemy as defeated: it disappears from the phase page and every
 * remaining enemy's formula receives  inputs.defeated_<enemyId> = true.
 */
function defeatEnemy(phaseId, enemyId) {
    const ids = getDefeatedEnemyIds(phaseId);
    if (!ids.includes(String(enemyId))) {
        ids.push(String(enemyId));
        try { sessionStorage.setItem(getDefeatedKey(phaseId), JSON.stringify(ids)); } catch { /* ignore */ }
    }
}

/** Undoes a defeat (resurrect): the enemy card is rendered again. */
function resurrectEnemy(phaseId, enemyId) {
    const ids = getDefeatedEnemyIds(phaseId).filter(id => id !== String(enemyId));
    try { sessionStorage.setItem(getDefeatedKey(phaseId), JSON.stringify(ids)); } catch { /* ignore */ }
}

// ─── Standalone Damage Calculator ─────────────────────────────────────────────

/**
 * Format a {min, max} damage range as a human-readable string.
 * @param {{min: number|'DD', max: number|'DD'}} range
 * @returns {string}
 */
function formatDmgRange(range) {
    if (!range) return '—';
    const { min, max } = range;
    if (min === 'DD' && max === 'DD') return 'Double Digits';
    if (min === 'DD') return `DD – ${formatNumber(max)}`;
    if (min === max)  return formatNumber(min);
    return `${formatNumber(min)} – ${formatNumber(max)}`;
}

/**
 * Compute damage taken for all 10 enemy type/class combinations.
 * Single ATK value (no normal vs super split).
 * Uses the shared damage engine from damage-formulas.js (computeAttackDamage /
 * getEffectiveDefense): crits multiply the pre-crit ATK by 1.5 and the effective
 * DEF is baseDEF / (1 + stacked%) × (1 + stacked% − defLower%).
 * DEF lowering applies to every attack here (no normal/super split).
 *
 * @param {{ enemy_atk, enemy_def_lower, enemy_crit, enemy_def_ignore }} enemyInputs
 * @param {{ char_type, char_class, char_defense, char_stacked_def,
 *           char_damage_reduction, char_type_def_boost, char_passive_guard }} charInputs
 * @returns {Object} keyed by "TYPE_Class" e.g. "STR_Super"
 *   Each value: { relation, atk: {min,max} }
 */
function calculateStandaloneDamage(enemyInputs, charInputs) {
    const baseAtk      = enemyInputs.enemy_atk        || 0;
    const defLowerPct  = enemyInputs.enemy_def_lower  || 0;
    const isCrit       = !!enemyInputs.enemy_crit;
    const defIgnorePct = isCrit ? (enemyInputs.enemy_def_ignore || 0) : 0;

    const baseDEF         = charInputs.char_defense          || 0;
    const stackedDefPct   = charInputs.char_stacked_def      || 0;
    const dmgReductionPct = charInputs.char_damage_reduction || 0;
    const typeDefBoostLv  = charInputs.char_type_def_boost   || 0;
    const passiveGuard    = !!charInputs.char_passive_guard;
    const charType        = (charInputs.char_type  || 'STR').toUpperCase();
    const charClass       = charInputs.char_class || 'Super';

    const effectiveDEF = getEffectiveDefense(baseDEF, stackedDefPct, defLowerPct);

    const TYPES   = ['STR', 'PHY', 'INT', 'TEQ', 'AGL'];
    const CLASSES = ['Super', 'Extreme'];

    const computeRawDmg = (atkVal, relation, sameClass) => computeAttackDamage({
        atk: atkVal, relation, sameClass, isCrit, defIgnorePct,
        effectiveDEF, dmgReductionPct, typeDefBoostLv, passiveGuard,
    });

    const makeRange = (relation, sameClass) => normalizeDamageRange(
        computeRawDmg(baseAtk, relation, sameClass),
        computeRawDmg(baseAtk * 1.03, relation, sameClass)
    );

    const results = {};
    for (const enemyType of TYPES) {
        for (const enemyClass of CLASSES) {
            const relation  = getTypeRelation(enemyType, charType);
            const sameClass = isSameClass(enemyClass, charClass);
            const key       = enemyType + '_' + enemyClass;
            results[key] = { relation, atk: makeRange(relation, sameClass) };
        }
    }
    return results;
}

/**
 * Render the standalone damage results table.
 * Rows = enemy types (STR/PHY/INT/TEQ/AGL)
 * Columns = enemy classes (Super / Extreme)
 * @param {HTMLElement} container
 * @param {Object}  results  - Output of calculateStandaloneDamage
 * @param {boolean} isCrit
 */
function renderStandaloneDamageResults(container, results, isCrit) {
    container.innerHTML = '';

    const sectionLabel = document.createElement('p');
    sectionLabel.className = 'dc-section-label';
    sectionLabel.style.marginBottom = '14px';
    sectionLabel.textContent = 'Damage Received';
    container.appendChild(sectionLabel);

    if (isCrit) {
        const critNote = document.createElement('p');
        applyStyleText(critNote, 'font-size:0.75rem;color:var(--color-text-muted);margin-bottom:12px;line-height:1.5');
        critNote.textContent = '\u24D8 Crit active: enemy ATK \u00D71.5. DEF ignore already applied to values.';
        container.appendChild(critNote);
    }

    // ── Grid layout: header row + 5 type rows, 3 columns (type label | Super | Extreme) ──
    const TYPES   = ['STR', 'PHY', 'INT', 'TEQ', 'AGL'];
    const CLASSES = ['Super', 'Extreme'];

    // Live region scoped to the values table only (label / crit note stay out
    // so screen readers do not re-announce the whole section on every keystroke).
    const tableWrap = document.createElement('div');
    tableWrap.className = 'dc-results-table';
    tableWrap.setAttribute('role', 'status');
    tableWrap.setAttribute('aria-live', 'polite');
    container.appendChild(tableWrap);

    // Header
    const header = document.createElement('div');
    header.className = 'dc-table-row dc-table-header';
    ['Type', 'Super', 'Extreme'].forEach(text => {
        const th = document.createElement('div');
        th.className = 'dc-th';
        th.textContent = text;
        header.appendChild(th);
    });
    tableWrap.appendChild(header);

    for (const enemyType of TYPES) {
        // Use the Super relation to colour-code the row (same for both classes vs char type)
        const superKey = enemyType + '_Super';
        const superData = results[superKey];
        const relation = superData ? superData.relation : 'neutral';

        const row = document.createElement('div');
        row.className = `dc-table-row dc-row-${relation}`;

        // Type label cell
        const typeCell = document.createElement('div');
        typeCell.className = 'dc-td dc-td-type';
        const badge = document.createElement('span');
        badge.className = `dc-type-badge dc-type-${enemyType.toLowerCase()}`;
        badge.textContent = enemyType;
        typeCell.appendChild(badge);
        row.appendChild(typeCell);

        // One cell per class
        for (const enemyClass of CLASSES) {
            const key  = enemyType + '_' + enemyClass;
            const data = results[key];
            const cell = document.createElement('div');
            cell.className = 'dc-td dc-td-dmg';
            cell.textContent = data ? formatDmgRange(data.atk) : '—';
            row.appendChild(cell);
        }

        tableWrap.appendChild(row);
    }
}
