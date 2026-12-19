/**
 * Damage Calculator Page Module
 *
 * Standalone page (Home → Tools): "Custom ATK" mode (manual enemy inputs +
 * damage table for all 10 enemy type/class combos) and "Boss Benchmarks" mode
 * (ranking + editable cards from js/benchmarks.js).
 *
 * Split out of navigation.js. Uses globals provided by the other classic
 * scripts at call time: AppConfig, character-panel.js (renderCharacterInputs,
 * readCharacterInputs, bindCharacterInput, CHARACTER_FIELDS), benchmarks.js
 * (getRecentBossEntries, getHighestDamageBosses, renderRecentBossCard,
 * damageCalculatorSession), calculator.js (calculateStandaloneDamage,
 * renderStandaloneDamageResults, formatDmgRange) and navigation.js (buildPageUrl,
 * replaceCurrentUrl, bindCharacterJumpArrow).
 */
// ── Damage Calculator manual state codec & persistence ───────────────────────
const DC_STATE_VERSION = '1';
const DC_STATE_DEFAULTS = Object.freeze({
    enemy_atk: 0,
    def_lower: 0,
    def_ignore: 0,
    crit: false,
    char_type: 'STR',
    char_class: 'Super',
    char_defense: 0,
    char_damage_reduction: 0,
    char_type_boost: 0,
    char_stacked_def: 0,
    char_passive_guard: false,
});
const DC_STATE_PARAM_KEYS = [
    'enemy_atk', 'def_lower', 'def_ignore', 'crit', 'char_type', 'char_class',
    'char_defense', 'char_damage_reduction', 'char_type_boost', 'char_stacked_def',
    'char_passive_guard',
];
const DC_STATE_QUERY_KEYS = ['v', ...DC_STATE_PARAM_KEYS];
const DC_STATE_NUMERIC_LIMITS = {
    enemy_atk: { min: 0, max: Infinity },
    def_lower: { min: 0, max: 100 },
    def_ignore: { min: 0, max: 100 },
    char_defense: { min: 0, max: Infinity },
    char_damage_reduction: { min: 0, max: 100 },
    char_type_boost: { min: 0, max: 50 },
    char_stacked_def: { min: 0, max: Infinity },
};
const DC_STATE_ENUMS = {
    char_type: ['STR', 'TEQ', 'INT', 'PHY', 'AGL'],
    char_class: ['Super', 'Extreme'],
};
const DC_STATE_CHAR_KEYS = {
    char_type: 'char_type',
    char_class: 'char_class',
    char_defense: 'char_defense',
    char_damage_reduction: 'char_damage_reduction',
    char_type_boost: 'char_type_def_boost',
    char_stacked_def: 'char_stacked_def',
    char_passive_guard: 'char_passive_guard',
};
const DC_URL_UPDATE_DELAY = 300;

function createDefaultDcState() {
    return { ...DC_STATE_DEFAULTS };
}

function parseDcStateNumber(value, fallback = 0) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
    const raw = String(value === null || value === undefined ? '' : value).replace(/,/g, '').trim();
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function sanitizeDcNumber(key, value) {
    const limits = DC_STATE_NUMERIC_LIMITS[key] || { min: 0, max: Infinity };
    const fallback = DC_STATE_DEFAULTS[key];
    const parsed = parseDcStateNumber(value, fallback);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(limits.max, Math.max(limits.min, parsed));
}

function sanitizeDcBoolean(value) {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    const raw = String(value === null || value === undefined ? '' : value).trim().toLowerCase();
    return raw === '1' || raw === 'true' || raw === 'on' || raw === 'yes';
}

function sanitizeDcEnum(key, value) {
    const allowed = DC_STATE_ENUMS[key] || [];
    if (allowed.includes(value)) return value;
    const raw = String(value === null || value === undefined ? '' : value).trim().toLowerCase();
    const match = allowed.find(option => option.toLowerCase() === raw);
    return match || DC_STATE_DEFAULTS[key];
}

function sanitizeDcState(input = {}) {
    const source = (input && typeof input === 'object') ? input : {};
    return {
        enemy_atk: sanitizeDcNumber('enemy_atk', source.enemy_atk),
        def_lower: sanitizeDcNumber('def_lower', source.def_lower),
        def_ignore: sanitizeDcNumber('def_ignore', source.def_ignore),
        crit: sanitizeDcBoolean(source.crit),
        char_type: sanitizeDcEnum('char_type', source.char_type),
        char_class: sanitizeDcEnum('char_class', source.char_class),
        char_defense: sanitizeDcNumber('char_defense', source.char_defense),
        char_damage_reduction: sanitizeDcNumber('char_damage_reduction', source.char_damage_reduction),
        char_type_boost: sanitizeDcNumber('char_type_boost', source.char_type_boost),
        char_stacked_def: sanitizeDcNumber('char_stacked_def', source.char_stacked_def),
        char_passive_guard: sanitizeDcBoolean(source.char_passive_guard),
    };
}

function getDcQueryParams(source) {
    if (typeof source === 'string') {
        if (typeof parseQueryString === 'function') return parseQueryString(source);
        const out = {};
        String(source).replace(/^\?/, '').split('&').forEach(pair => {
            if (!pair) return;
            const index = pair.indexOf('=');
            const key = decodeURIComponent(index >= 0 ? pair.slice(0, index) : pair);
            const value = decodeURIComponent((index >= 0 ? pair.slice(index + 1) : '').replace(/\+/g, ' '));
            out[key] = value;
        });
        return out;
    }
    if (source && typeof source === 'object') {
        if (typeof source.get === 'function' && typeof source.forEach === 'function') {
            const out = {};
            source.forEach((value, key) => { out[key] = value; });
            return out;
        }
        return source;
    }
    return {};
}

function hasStateParams(source) {
    const params = getDcQueryParams(source);
    return DC_STATE_QUERY_KEYS.some(key => Object.prototype.hasOwnProperty.call(params, key));
}

function decodeState(source) {
    return sanitizeDcState(getDcQueryParams(source));
}

function isDefaultDcState(state) {
    const clean = sanitizeDcState(state);
    return DC_STATE_PARAM_KEYS.every(key => clean[key] === DC_STATE_DEFAULTS[key]);
}

/**
 * Encode only valid non-default manual calculator fields as a readable query
 * string (leading `?`) with state version `v=1`. Returns `''` for defaults.
 */
function encodeState(state) {
    const clean = sanitizeDcState(state);
    if (isDefaultDcState(clean)) return '';
    const params = { v: DC_STATE_VERSION };
    if (clean.enemy_atk !== DC_STATE_DEFAULTS.enemy_atk) params.enemy_atk = String(clean.enemy_atk);
    if (clean.def_lower !== DC_STATE_DEFAULTS.def_lower) params.def_lower = String(clean.def_lower);
    if (clean.def_ignore !== DC_STATE_DEFAULTS.def_ignore) params.def_ignore = String(clean.def_ignore);
    if (clean.crit !== DC_STATE_DEFAULTS.crit) params.crit = '1';
    if (clean.char_type !== DC_STATE_DEFAULTS.char_type) params.char_type = clean.char_type;
    if (clean.char_class !== DC_STATE_DEFAULTS.char_class) params.char_class = clean.char_class;
    if (clean.char_defense !== DC_STATE_DEFAULTS.char_defense) params.char_defense = String(clean.char_defense);
    if (clean.char_damage_reduction !== DC_STATE_DEFAULTS.char_damage_reduction) params.char_damage_reduction = String(clean.char_damage_reduction);
    if (clean.char_type_boost !== DC_STATE_DEFAULTS.char_type_boost) params.char_type_boost = String(clean.char_type_boost);
    if (clean.char_stacked_def !== DC_STATE_DEFAULTS.char_stacked_def) params.char_stacked_def = String(clean.char_stacked_def);
    if (clean.char_passive_guard !== DC_STATE_DEFAULTS.char_passive_guard) params.char_passive_guard = '1';
    return typeof buildQueryString === 'function'
        ? buildQueryString(params)
        : '?' + Object.entries(params).map(([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`).join('&');
}

function readDcSessionRaw(key) {
    try {
        return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
    } catch (error) { return null; }
}

function writeDcSessionRaw(key, value) {
    try {
        if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, String(value));
    } catch (error) { /* ignore storage errors */ }
}

function formatDcStoredBoolean(value) {
    return value ? '__true__' : '__false__';
}

function parseDcStoredBoolean(raw, fallback = false) {
    if (raw === null || raw === undefined) return fallback;
    const value = String(raw).trim().toLowerCase();
    if (value === '__true__' || value === 'true' || value === '1') return true;
    if (value === '__false__' || value === 'false' || value === '0') return false;
    return fallback;
}

function persistDcManualState(state) {
    const clean = sanitizeDcState(state);
    writeDcSessionRaw('dcEnemy_enemy_atk', clean.enemy_atk);
    writeDcSessionRaw('dcEnemy_enemy_def_lower', clean.def_lower);
    writeDcSessionRaw('dcEnemy_enemy_def_ignore', clean.def_ignore);
    writeDcSessionRaw('dcEnemy_enemy_crit', formatDcStoredBoolean(clean.crit));
    writeDcSessionRaw('charInput_char_type', clean.char_type);
    writeDcSessionRaw('charInput_char_class', clean.char_class);
    writeDcSessionRaw('charInput_char_defense', clean.char_defense);
    writeDcSessionRaw('charInput_char_damage_reduction', clean.char_damage_reduction);
    writeDcSessionRaw('charInput_char_type_def_boost', clean.char_type_boost);
    writeDcSessionRaw('charInput_char_stacked_def', clean.char_stacked_def);
    writeDcSessionRaw('charInput_char_passive_guard', formatDcStoredBoolean(clean.char_passive_guard));
    return clean;
}

function readDcManualStateFromSession() {
    return sanitizeDcState({
        enemy_atk: parseDcStateNumber(readDcSessionRaw('dcEnemy_enemy_atk'), DC_STATE_DEFAULTS.enemy_atk),
        def_lower: parseDcStateNumber(readDcSessionRaw('dcEnemy_enemy_def_lower'), DC_STATE_DEFAULTS.def_lower),
        def_ignore: parseDcStateNumber(readDcSessionRaw('dcEnemy_enemy_def_ignore'), DC_STATE_DEFAULTS.def_ignore),
        crit: parseDcStoredBoolean(readDcSessionRaw('dcEnemy_enemy_crit'), DC_STATE_DEFAULTS.crit),
        char_type: readDcSessionRaw('charInput_char_type') || DC_STATE_DEFAULTS.char_type,
        char_class: readDcSessionRaw('charInput_char_class') || DC_STATE_DEFAULTS.char_class,
        char_defense: parseDcStateNumber(readDcSessionRaw('charInput_char_defense'), DC_STATE_DEFAULTS.char_defense),
        char_damage_reduction: parseDcStateNumber(readDcSessionRaw('charInput_char_damage_reduction'), DC_STATE_DEFAULTS.char_damage_reduction),
        char_type_boost: parseDcStateNumber(readDcSessionRaw('charInput_char_type_def_boost'), DC_STATE_DEFAULTS.char_type_boost),
        char_stacked_def: parseDcStateNumber(readDcSessionRaw('charInput_char_stacked_def'), DC_STATE_DEFAULTS.char_stacked_def),
        char_passive_guard: parseDcStoredBoolean(readDcSessionRaw('charInput_char_passive_guard'), DC_STATE_DEFAULTS.char_passive_guard),
    });
}

function getDcLocationSearch() {
    try {
        return (typeof window !== 'undefined' && window.location && window.location.search)
            ? window.location.search
            : '';
    } catch (error) { return ''; }
}

function normalizeBenchmarkSection(value, fallback = null) {
    const candidate = String(value === null || value === undefined ? '' : value).trim().toLowerCase();
    if (candidate === 'recent' || candidate === 'top') return candidate;
    return fallback;
}

function decodeBenchmarkParams(source) {
    const params = getDcQueryParams(source);
    return {
        section: normalizeBenchmarkSection(params.section, null),
        boss: params.boss !== undefined && params.boss !== null && String(params.boss).trim() !== ''
            ? String(params.boss).trim()
            : null,
    };
}

function buildDcManualStateUrl(state) {
    const base = typeof buildPageUrl === 'function' ? buildPageUrl('damage-calculator') : '/damage-calculator/';
    return `${base}${encodeState(state)}`;
}

function buildDcBenchmarksUrl(section, boss = null, includeSection = false) {
    const params = {};
    const normalizedSection = normalizeBenchmarkSection(section, null);
    if (normalizedSection && (includeSection || normalizedSection === 'top')) {
        params.section = normalizedSection;
    }
    if (boss !== null && boss !== undefined && String(boss).trim() !== '') {
        params.boss = String(boss).trim();
    }
    const base = typeof buildPageUrl === 'function'
        ? buildPageUrl('damage-calculator', null, null, null, null, { mode: 'benchmarks' })
        : '/damage-calculator/benchmarks/';
    const query = typeof buildQueryString === 'function'
        ? buildQueryString(params)
        : (Object.keys(params).length
            ? '?' + Object.entries(params).map(([key, value]) =>
                `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`).join('&')
            : '');
    return `${base}${query}`;
}

/**
 * Standalone Damage Calculator page.
 * Lets the user enter any enemy ATK + character stats and see
 * damage received for all 10 enemy type/class combinations.
 * @param {HTMLElement} container
 */
function showDamageCalculatorPage(container, initialMode = 'manual') {
    const initialUrlParams = getDcQueryParams(getDcLocationSearch());
    const manualStateFromQuery = initialMode === 'manual' && hasStateParams(initialUrlParams);
    const manualInitialState = manualStateFromQuery
        ? decodeState(initialUrlParams)
        : readDcManualStateFromSession();
    if (manualStateFromQuery) {
        persistDcManualState(manualInitialState);
        if (typeof replaceCurrentUrl === 'function') {
            replaceCurrentUrl(buildDcManualStateUrl(manualInitialState));
        }
    }

    const benchmarkParams = decodeBenchmarkParams(initialUrlParams);
    let benchmarkSection = benchmarkParams.section
        || normalizeBenchmarkSection(damageCalculatorSession.benchmarkSection, 'recent');
    let benchmarkBossId = benchmarkParams.boss;
    if (benchmarkParams.section) {
        damageCalculatorSession.benchmarkSection = benchmarkSection;
        if (typeof saveDamageCalculatorSession === 'function') saveDamageCalculatorSession();
    } else if (benchmarkBossId && typeof getRecentBossEntries === 'function'
        && typeof getHighestDamageBosses === 'function') {
        const inRecent = getRecentBossEntries().some(entry => String(entry.phase.id) === String(benchmarkBossId));
        if (!inRecent && getHighestDamageBosses().some(entry => String(entry.phase.id) === String(benchmarkBossId))) {
            benchmarkSection = 'top';
            damageCalculatorSession.benchmarkSection = benchmarkSection;
            if (typeof saveDamageCalculatorSession === 'function') saveDamageCalculatorSession();
        }
    }

    // --- Back button ---
    const backBtn = document.createElement('a');
    backBtn.className = 'back-button';
    backBtn.href = buildPageUrl('home');
    backBtn.textContent = '← Back to Home';
    container.appendChild(backBtn);

    const header = document.createElement('div');
    header.className = 'page-header';
    const title = document.createElement('h1');
    title.className = 'page-title';
    title.textContent = 'Damage Calculator';
    header.appendChild(title);
    const desc = document.createElement('p');
    desc.className = 'page-subtitle';
    desc.textContent = "Enter an enemy's ATK and your character to see damage for every type & class combination.";
    header.appendChild(desc);
    container.appendChild(header);

    const modeBar = document.createElement('div');
    modeBar.className = 'dc-mode-bar';
    modeBar.setAttribute('role', 'group');
    modeBar.setAttribute('aria-label', 'Calculator mode');
    const modeTitle = document.createElement('span');
    modeTitle.className = 'dc-mode-title';
    modeTitle.textContent = 'Calculator mode';
    modeBar.appendChild(modeTitle);
    const modeButtons = {};
    let activeMode = 'manual';
    let refreshModeResults = () => {};
    let resettingManualState = false;
    let manualUrlTimer = null;
    let manualUrlGeneration = 0;
    ['manual', 'benchmarks'].forEach(mode => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'dc-mode-choice';
        button.textContent = mode === 'manual' ? 'Custom ATK' : 'Boss Benchmarks';
        button.setAttribute('aria-pressed', 'false');
        modeButtons[mode] = button;
        modeBar.appendChild(button);
    });
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-secondary dc-reset-btn';
    resetBtn.textContent = 'Reset';
    resetBtn.title = 'Reset calculator inputs to defaults';
    resetBtn.setAttribute('aria-label', 'Reset calculator inputs');
    resetBtn.addEventListener('click', () => resetManualState());
    modeBar.appendChild(resetBtn);
    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'btn btn-secondary dc-share-btn';
    shareBtn.textContent = 'Share result';
    shareBtn.title = 'Share this calculator result';
    shareBtn.setAttribute('aria-label', 'Share calculator result');
    shareBtn.addEventListener('click', () => { shareCurrentDcResult(); });
    modeBar.appendChild(shareBtn);
    container.appendChild(modeBar);

    // --- Two-panel wrapper ---
    const panels = document.createElement('div');
    panels.className = 'dc-panels';
    container.appendChild(panels);
    let bossWorkspace;

    // ── Enemy panel ────────────────────────────────────────────────────────────
    const enemyPanel = document.createElement('div');
    enemyPanel.className = 'dc-card';
    panels.appendChild(enemyPanel);

    const enemyCardTitle = document.createElement('p');
    enemyCardTitle.className = 'dc-card-title';
    enemyCardTitle.textContent = 'Enemy';
    enemyPanel.appendChild(enemyCardTitle);

    const enemyGrid = document.createElement('div');
    enemyGrid.className = 'dc-enemy-grid';
    enemyPanel.appendChild(enemyGrid);

    // Helper: numeric input group with placeholder (invisible, used as default)
    function makeNumGroup(id, labelText, storedVal, min, max, placeholder) {
        const g = document.createElement('div');
        g.className = 'dc-input-group';
        const lbl = document.createElement('label');
        lbl.htmlFor = id;
        lbl.className = 'dc-input-label';
        lbl.textContent = labelText;
        g.appendChild(lbl);
        const inp = document.createElement('input');
        const useThousands = id === 'dc_enemy_atk';
        inp.type = useThousands ? 'text' : 'number';
        if (useThousands) inp.inputMode = 'numeric';
        inp.id = id;
        inp.min = min ?? 0;
        if (max != null && isFinite(max)) inp.max = max;
        inp.step = 1;
        inp.placeholder = String(placeholder ?? 0);
        // Only set .value if the user has previously saved something
        if (storedVal !== null && storedVal !== undefined && storedVal !== 0) {
            inp.value = String(storedVal);
        }
        if (useThousands) bindThousandsFormatting(inp);
        inp.style.cssText = 'width:100%;padding:10px;background:var(--color-bg);border:1px solid var(--color-border);border-radius:6px;color:var(--color-text);font-family:inherit;font-size:max(16px,0.9rem);-moz-appearance:textfield';
        g.appendChild(inp);
        return { g, inp };
    }

    // Helper: compact toggle pill for enemy inputs
    function makeToggleGroup(id, labelText, storedVal) {
        const isChecked = storedVal === true;
        const g = document.createElement('div');
        g.className = 'dc-input-group dc-check-group';
        g.style.cssText = 'flex-direction:row;align-items:center;gap:8px;padding:6px 10px;background:' + (isChecked ? 'rgba(99,179,237,0.12)' : 'rgba(99,179,237,0.05)') + ';border:1px solid ' + (isChecked ? 'rgba(99,179,237,0.45)' : 'rgba(99,179,237,0.2)') + ';border-radius:8px;cursor:pointer';

        // Hidden real checkbox
        const inp = document.createElement('input');
        inp.type = 'checkbox';
        inp.id = id;
        inp.checked = isChecked;
        inp.style.cssText = 'position:absolute;opacity:0;pointer-events:none;width:0;height:0';

        // Compact toggle track (32×18)
        const track = document.createElement('div');
        track.className = 'char-toggle-track';
        track.style.cssText = 'flex-shrink:0;width:32px;height:18px;border-radius:9px;border:1.5px solid rgba(99,179,237,0.5);background:' + (isChecked ? 'rgba(99,179,237,0.6)' : 'rgba(45,55,72,0.8)') + ';position:relative;transition:background 0.2s;cursor:pointer';
        const thumb = document.createElement('div');
        thumb.style.cssText = 'position:absolute;top:1px;left:' + (isChecked ? '13px' : '1px') + ';width:14px;height:14px;border-radius:50%;background:' + (isChecked ? '#63b3ed' : '#a0aec0') + ';transition:left 0.2s,background 0.2s';
        track.appendChild(thumb);

        const lbl = document.createElement('label');
        lbl.htmlFor = id;
        lbl.textContent = labelText;
        lbl.style.cssText = 'margin:0;cursor:pointer;user-select:none;font-size:0.82rem;font-weight:' + (isChecked ? '600' : '500') + ';color:' + (isChecked ? 'var(--color-accent)' : 'var(--color-text-muted)') + ';transition:color 0.2s,font-weight 0.2s';

        const update = (checked) => {
            inp.checked = checked;
            track.style.background = checked ? 'rgba(99,179,237,0.6)' : 'rgba(45,55,72,0.8)';
            thumb.style.left = checked ? '13px' : '1px';
            thumb.style.background = checked ? '#63b3ed' : '#a0aec0';
            lbl.style.color = checked ? 'var(--color-accent)' : 'var(--color-text-muted)';
            lbl.style.fontWeight = checked ? '600' : '500';
            g.style.background = checked ? 'rgba(99,179,237,0.12)' : 'rgba(99,179,237,0.05)';
            g.style.borderColor = checked ? 'rgba(99,179,237,0.45)' : 'rgba(99,179,237,0.2)';
        };
        inp.addEventListener('change', () => update(inp.checked));
        inp.addEventListener('click', (event) => event.stopPropagation());
        g.addEventListener('click', (event) => {
            const target = event && event.target;
            if (target === inp) return;
            if (target && (target.tagName === 'LABEL'
                || (typeof target.closest === 'function' && target.closest('label')))) {
                return;
            }
            inp.click();
        });

        g.appendChild(inp);
        g.appendChild(track);
        g.appendChild(lbl);
        return { g, inp, update };
    }

    const storedAtk       = manualInitialState.enemy_atk;
    const storedDefLower  = manualInitialState.def_lower;
    const storedDefIgnore = manualInitialState.def_ignore;
    const storedCrit      = manualInitialState.crit;

    const { g: atkGroup,       inp: atkInput }       = makeNumGroup('dc_enemy_atk',      'ATK',              storedAtk,       0, Infinity, 0);
    const { g: defLowerGroup,  inp: defLowerInput }  = makeNumGroup('dc_enemy_def_lower', 'DEF Lowering (%)', storedDefLower,  0, 100,      0);
    const { g: defIgnoreGroup, inp: defIgnoreInput } = makeNumGroup('dc_enemy_def_ignore','DEF Ignored on Crit (%)', storedDefIgnore, 0, 100, 0);
    const { g: critGroup,      inp: critInput, update: updateCritToggle } = makeToggleGroup('dc_enemy_crit', 'Crits', storedCrit);

    // Crit toggle and DEF-ignore side-by-side in one grid row
    const critRow = document.createElement('div');
    critRow.style.cssText = 'grid-column:1/-1;display:flex;gap:10px;align-items:flex-end';
    critRow.appendChild(critGroup);
    critRow.appendChild(defIgnoreGroup);

    [atkGroup, defLowerGroup, critRow].forEach(g => enemyGrid.appendChild(g));
    // Unified range validation + clamp (same helper as enemy/character fields)
    const dcNumericRanges = {
        dc_enemy_atk: { min: 0, max: Infinity },
        dc_enemy_def_lower: { min: 0, max: 100 },
        dc_enemy_def_ignore: { min: 0, max: 100 },
    };
    [atkInput, defLowerInput, defIgnoreInput].forEach(el => {
        const range = dcNumericRanges[el.id] || { min: 0, max: Infinity };
        if (typeof bindRangeValidation === 'function') {
            bindRangeValidation(el, {
                min: range.min,
                max: range.max,
                defaultValue: 0,
                onValid: () => {
                    syncManualStateAndUrl();
                    runCalculation();
                },
            });
        } else {
            el.addEventListener('input', () => {
                syncManualStateAndUrl();
                runCalculation();
            });
        }
    });
    critInput.addEventListener('change', () => {
        syncManualStateAndUrl();
        runCalculation();
    });

    // ── Character panel ────────────────────────────────────────────────────────
    const charPanel = document.createElement('div');
    charPanel.className = 'dc-card character-inputs-section';
    charPanel.id = 'dc-character-panel';
    panels.appendChild(charPanel);

    const charCardTitle = document.createElement('p');
    charCardTitle.className = 'dc-card-title';
    charCardTitle.textContent = 'Your Character';
    charPanel.appendChild(charCardTitle);

    const charBanner = document.createElement('p');
    charBanner.className = 'mode-info-banner mode-info-dmg';
    charBanner.textContent = 'Shared with My Damage mode — change it here or there.';
    charPanel.appendChild(charBanner);

    const charGrid = document.createElement('div');
    charGrid.className = 'char-inputs-grid';
    charGrid.style.display = 'grid';
    charGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(160px, 1fr))';
    charGrid.style.gap = '12px';
    charPanel.appendChild(charGrid);

    // Shared character panel (same inputs, ids and persistence as "My Damage")
    const charInputEls = renderCharacterInputs(charGrid);
    CHARACTER_FIELDS.forEach(field => {
        bindCharacterInput(charInputEls[field.id], () => {
            // While applyManualStateToInputs() seeds the inputs (it dispatches
            // change on checkbox toggles) the results section does not exist yet.
            if (resettingManualState) return;
            syncManualStateAndUrl();
            runCalculation();
        });
    });
    resettingManualState = true;
    applyManualStateToInputs(manualInitialState);
    resettingManualState = false;

    // Team presets (same localStorage slots as the boss pages) and c_* params
    // carried over by a shared link.
    if (typeof appendCharacterPresets === 'function') {
        appendCharacterPresets(charPanel, { onApplied: () => runCalculation() });
    }
    if (typeof applyCharacterQueryFromSearch === 'function'
        && applyCharacterQueryFromSearch(() => runCalculation())
        && typeof showSharedCharacterNotice === 'function') {
        showSharedCharacterNotice(charPanel);
    }

    // DEF note — same as My Damage mode
    const defNote = document.createElement('p');
    defNote.style.cssText = 'margin:12px 0 0 0;font-size:0.75rem;color:var(--color-text-muted);line-height:1.5';
    defNote.innerHTML = '<span style="color:var(--color-accent);display:inline-flex;vertical-align:middle;margin-right:4px">' + INFO_ICON_SVG + '</span> The defense shown in battle is not always accurate. Calculate yours at <a href="https://dokkanstats.com/en/defcalculator/" target="_blank" rel="noopener noreferrer" style="color:var(--color-accent);text-decoration:underline">dokkanstats.com</a>.';
    charPanel.appendChild(defNote);

    // ── Results section ────────────────────────────────────────────────────────
    const resultsSection = document.createElement('div');
    resultsSection.className = 'dc-results-section';
    container.appendChild(resultsSection);

    // ── Live calculation ───────────────────────────────────────────────────────
    function readCharInputs() {
        return readCharacterInputs(charInputEls);
    }

    function runCalculation() {
        if (activeMode !== 'manual') {
            refreshModeResults();
            return;
        }
        const ei = {
            enemy_atk:        parseNumericInput(atkInput.value)       || parseNumericInput(atkInput.placeholder)       || 0,
            enemy_def_lower:  parseNumericInput(defLowerInput.value)  || parseNumericInput(defLowerInput.placeholder)  || 0,
            enemy_crit:       critInput.checked,
            enemy_def_ignore: parseNumericInput(defIgnoreInput.value) || parseNumericInput(defIgnoreInput.placeholder) || 0,
        };
        const results = calculateStandaloneDamage(ei, readCharInputs());
        renderStandaloneDamageResults(resultsSection, results, critInput.checked);
    }

    function readManualStateFromInputs() {
        const charValues = readCharInputs();
        const readEnemyNumber = input => {
            const value = parseNumericInput(input.value);
            if (!isNaN(value)) return value;
            const placeholder = parseNumericInput(input.placeholder);
            return isNaN(placeholder) ? 0 : placeholder;
        };
        return sanitizeDcState({
            enemy_atk: readEnemyNumber(atkInput),
            def_lower: readEnemyNumber(defLowerInput),
            def_ignore: readEnemyNumber(defIgnoreInput),
            crit: !!critInput.checked,
            char_type: charValues.char_type,
            char_class: charValues.char_class,
            char_defense: charValues.char_defense,
            char_damage_reduction: charValues.char_damage_reduction,
            char_type_boost: charValues.char_type_def_boost,
            char_stacked_def: charValues.char_stacked_def,
            char_passive_guard: charValues.char_passive_guard,
        });
    }

    function applyManualStateToInputs(state) {
        const clean = sanitizeDcState(state);
        atkInput.value = clean.enemy_atk
            ? (typeof formatThousands === 'function' ? formatThousands(clean.enemy_atk) : String(clean.enemy_atk))
            : '';
        defLowerInput.value = clean.def_lower ? String(clean.def_lower) : '';
        defIgnoreInput.value = clean.def_ignore ? String(clean.def_ignore) : '';
        if (typeof updateCritToggle === 'function') updateCritToggle(clean.crit);
        else critInput.checked = clean.crit;

        CHARACTER_FIELDS.forEach(field => {
            const element = charInputEls[field.id];
            if (!element) return;
            const stateKey = field.id === 'char_type_def_boost' ? 'char_type_boost' : field.id;
            const value = clean[stateKey];
            if (field.type === 'checkbox') {
                const checked = !!value;
                if (element.checked !== checked) {
                    element.checked = checked;
                    if (typeof element.dispatchEvent === 'function') {
                        const event = typeof Event === 'function'
                            ? new Event('change', { bubbles: true })
                            : { type: 'change', bubbles: true };
                        element.dispatchEvent(event);
                    }
                }
            } else if (field.type === 'select') {
                element.value = String(value);
            } else {
                const isDefaultNumber = value === 0 || value === '0' || value === null || value === undefined;
                if (isDefaultNumber) {
                    element.value = '';
                } else if (field.id === 'char_defense' && typeof formatThousands === 'function') {
                    element.value = formatThousands(value);
                } else {
                    element.value = String(value);
                }
            }
        });
    }

    function clearManualUrlTimer() {
        manualUrlGeneration++;
        if (manualUrlTimer === null) return;
        if (typeof AppConfig !== 'undefined' && typeof AppConfig.clearLiveTimeout === 'function') {
            AppConfig.clearLiveTimeout(manualUrlTimer);
        } else {
            clearTimeout(manualUrlTimer);
        }
        manualUrlTimer = null;
    }

    function scheduleManualUrlUpdate(state) {
        clearManualUrlTimer();
        const generation = manualUrlGeneration;
        const run = () => {
            if (generation !== manualUrlGeneration) return;
            manualUrlTimer = null;
            if (activeMode === 'manual' && typeof replaceCurrentUrl === 'function') {
                replaceCurrentUrl(buildDcManualStateUrl(state));
            }
        };
        if (typeof AppConfig !== 'undefined' && typeof AppConfig.setLiveTimeout === 'function') {
            manualUrlTimer = AppConfig.setLiveTimeout(run, DC_URL_UPDATE_DELAY);
        } else {
            manualUrlTimer = setTimeout(run, DC_URL_UPDATE_DELAY);
        }
    }

    function syncManualStateAndUrl() {
        if (resettingManualState) return;
        const state = readManualStateFromInputs();
        persistDcManualState(state);
        if (activeMode === 'manual') scheduleManualUrlUpdate(state);
    }

    function resetManualState() {
        resettingManualState = true;
        clearManualUrlTimer();
        const defaults = createDefaultDcState();
        persistDcManualState(defaults);
        applyManualStateToInputs(defaults);
        resettingManualState = false;
        if (typeof replaceCurrentUrl === 'function') {
            replaceCurrentUrl(buildPageUrl('damage-calculator'));
        }
        runCalculation();
    }

    function shareCurrentDcResult() {
        let sharePath;
        let payload;
        if (activeMode === 'manual') {
            const state = readManualStateFromInputs();
            persistDcManualState(state);
            clearManualUrlTimer();
            sharePath = buildDcManualStateUrl(state);
            if (typeof replaceCurrentUrl === 'function') replaceCurrentUrl(sharePath);
            payload = {
                title: 'Dokkan Battle Damage Calculator',
                text: 'Dokkan Battle Damage Calculator result',
                url: buildAbsoluteUrl(sharePath),
            };
        } else {
            sharePath = buildDcBenchmarksUrl(benchmarkSection, benchmarkBossId, false);
            payload = {
                title: 'Dokkan Battle Boss Benchmarks',
                text: 'Dokkan Battle Boss Benchmarks result',
                url: buildAbsoluteUrl(sharePath),
            };
        }
        return shareOrCopyResult(payload, shareBtn);
    }

    bossWorkspace = document.createElement('div');
    bossWorkspace.className = 'dc-boss-workspace';
    bossWorkspace.style.display = 'none';
    container.appendChild(bossWorkspace);

    const characterJumpButton = document.createElement('button');
    characterJumpButton.type = 'button';
    characterJumpButton.className = 'dc-character-jump';
    characterJumpButton.textContent = '↑';
    characterJumpButton.title = 'Back to Your Character';
    characterJumpButton.setAttribute('aria-label', 'Back to Your Character');
    characterJumpButton.addEventListener('click', () => {
        // Let the browser resolve the actual scrolling element; the panel carries
        // `scroll-margin-top` so it lands just below the sticky app bar.
        if (typeof charPanel.scrollIntoView === 'function') {
            charPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (typeof window.scrollTo === 'function') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    characterJumpButton.style.display = 'none';
    container.appendChild(characterJumpButton);

    // The ↑ arrow appears right after the END of the "Your Character" container:
    // while any part of that panel is still on screen there is nothing to jump
    // back to, so the arrow stays hidden — in EVERY mode, the manual "Damage
    // Received" mode included.
    const JUMP_FALLBACK_SCROLL = 240;   // only used when layout info is unavailable
    const jumpArrowShouldShow = () => {
        if (typeof charPanel.getBoundingClientRect === 'function') {
            const rect = charPanel.getBoundingClientRect();
            // Detached/unlaid-out panels report an all-zero rect; that must not
            // be mistaken for "panel scrolled above the viewport".
            if (rect && (rect.width > 0 || rect.height > 0)) return rect.bottom <= 0;
            if (typeof charPanel.isConnected === 'boolean' && !charPanel.isConnected) return false;
        }
        return (window.scrollY || window.pageYOffset || 0) > JUMP_FALLBACK_SCROLL;
    };
    const updateJumpVisibility = () => {
        characterJumpButton.style.display = jumpArrowShouldShow() ? 'flex' : 'none';
    };
    bindCharacterJumpArrow(characterJumpButton, jumpArrowShouldShow);

    const characterValues = () => readCharInputs();

    // ── Boss Benchmarks: two sub-sections over the same ranked boss list ──────
    const BENCHMARK_SECTIONS = [
        {
            id: 'recent',
            label: 'Recent Events',
            note: 'Newest final boss per type & class. Edit a boss input to test your scenario — damage follows your character.',
        },
        {
            id: 'top',
            label: 'Highest Damage Bosses',
            note: 'The five highest-ranked final bosses. Edit a boss input to test your scenario — damage follows your character.',
        },
    ];
    // benchmarkSection / benchmarkBossId were initialized above from the URL
    // (?section=recent|top&boss=<phaseId>) or from the remembered session.
    const activeBenchmarkSection = () =>
        BENCHMARK_SECTIONS.find(section => section.id === benchmarkSection) || BENCHMARK_SECTIONS[0];

    /**
     * Draw the cards of the active sub-section. The input presets and metrics
     * come from the cached benchmark list, so switching sub-sections or editing
     * character values only recomputes the damage numbers (refreshModeResults).
     */
    const renderBenchmarkCards = container => {
        const active = activeBenchmarkSection();
        const bosses = active.id === 'top' ? getHighestDamageBosses() : getRecentBossEntries();
        let targetSection = null;
        const cards = bosses.map((entry, index) => {
            const section = document.createElement('section');
            section.className = 'dc-recent-boss';
            if (section.dataset) section.dataset.phaseId = String(entry.phase.id);
            applyEnemyTypeContainer(section, entry.enemy || entry);
            if (benchmarkBossId && String(entry.phase.id) === String(benchmarkBossId)) {
                section.classList.add('dc-boss-target');
                targetSection = section;
            }
            container.appendChild(section);
            const card = renderRecentBossCard(section, entry, entry.standardInputs, entry.fullInputs,
                characterValues(), { rank: active.id === 'top' ? index + 1 : 0, editable: true });
            return { entry, section, card };
        });

        if (targetSection && typeof targetSection.scrollIntoView === 'function') {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        // Called by runCalculation() whenever a character input changes
        refreshModeResults = () => {
            cards.forEach(({ entry, section, card }) => {
                card.refresh(characterValues());
            });
        };
    };

    const renderBenchmarksMode = () => {
        bossWorkspace.innerHTML = '';
        const heading = document.createElement('h3');
        heading.textContent = 'Boss Benchmarks';
        bossWorkspace.appendChild(heading);

        const tabs = document.createElement('div');
        tabs.className = 'dc-subtabs';
        const tabButtons = {};
        BENCHMARK_SECTIONS.forEach(section => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'dc-subtab';
            button.textContent = section.label;
            tabButtons[section.id] = button;
            tabs.appendChild(button);
        });
        bossWorkspace.appendChild(tabs);

        const note = document.createElement('p');
        note.className = 'dc-boss-note';
        bossWorkspace.appendChild(note);

        const grid = document.createElement('div');
        grid.className = 'dc-recent-grid';
        bossWorkspace.appendChild(grid);

        const drawSection = () => {
            const active = activeBenchmarkSection();
            Object.entries(tabButtons).forEach(([id, button]) =>
                button.classList.toggle('active', id === active.id));
            note.textContent = active.note;
            grid.innerHTML = '';
            renderBenchmarkCards(grid);
        };

        Object.entries(tabButtons).forEach(([id, button]) =>
            button.addEventListener('click', () => {
                if (benchmarkSection === id && !benchmarkBossId) return;
                benchmarkSection = id;
                benchmarkBossId = null;
                damageCalculatorSession.benchmarkSection = id;
                if (typeof saveDamageCalculatorSession === 'function') saveDamageCalculatorSession();
                if (typeof replaceCurrentUrl === 'function') {
                    replaceCurrentUrl(buildDcBenchmarksUrl(id, null, true));
                }
                drawSection();
            }));

        drawSection();
    };

    const activateMode = (mode, options = {}) => {
        clearManualUrlTimer();
        activeMode = mode;
        damageCalculatorSession.mode = mode;
        if (typeof saveDamageCalculatorSession === 'function') saveDamageCalculatorSession();
        if (options.updateUrl !== false && typeof replaceCurrentUrl === 'function') {
            if (mode === 'manual') {
                replaceCurrentUrl(buildDcManualStateUrl(readManualStateFromInputs()));
            } else {
                replaceCurrentUrl(buildDcBenchmarksUrl(benchmarkSection, benchmarkBossId, false));
            }
        }
        if (typeof NavigationState !== 'undefined' && NavigationState) {
            NavigationState.currentDcMode = mode;
        }
        if (typeof updateBreadcrumb === 'function') updateBreadcrumb();
        Object.entries(modeButtons).forEach(([key, button]) => {
            button.classList.toggle('active', key === mode);
            button.setAttribute('aria-pressed', key === mode ? 'true' : 'false');
        });
        const manual = mode === 'manual';
        enemyPanel.style.display = manual ? '' : 'none';
        resultsSection.style.display = manual ? '' : 'none';
        bossWorkspace.style.display = manual ? 'none' : 'block';
        resetBtn.style.display = manual ? '' : 'none';
        if (!manual) renderBenchmarksMode();
        if (manual) runCalculation();
        updateJumpVisibility();
    };
    Object.entries(modeButtons).forEach(([mode, button]) => button.addEventListener('click', () => activateMode(mode)));
    activateMode(initialMode, { updateUrl: false });

    // Defer first calculation until after the page root is attached to the DOM;
    // re-evaluate the jump arrow once the panel has real layout too.
    requestAnimationFrame(() => {
        updateJumpVisibility();
        requestAnimationFrame(() => runCalculation());
    });
}
