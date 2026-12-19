/**
 * Character Panel Module — shared "Your Character" inputs
 *
 * Single source of truth for the 7 character inputs used by BOTH:
 *   - the "My Damage" mode inside an event phase (createPhaseDamageCalculator)
 *   - the standalone Damage Calculator page (showDamageCalculatorPage)
 *
 * Inputs keep plain ids (`char_defense`, `char_type`, …) so calculator.js
 * (parseCharInputValue / setupCharacterInputListeners) finds them directly.
 * Values persist across visits in localStorage as `charInput_<id>`
 * (`__true__`/`__false__` for checkboxes); legacy sessionStorage values are
 * migrated on read. Up to 3 team presets live in `dokkan_char_presets_v1`.
 * The same values can be shared through the URL (`c_ty`, `c_cl`, `c_def`,
 * `c_dr`, `c_tdb`, `c_sd`, `c_pg`) omitting defaults.
 */

const CHARACTER_STACKED_DEF_TOOLTIP = 'Usually leave this at 0: it only matters when the enemy\'s Super Attack lowers DEF. If it does, enter the total DEF% stacked during the fight from effects such as "Raises DEF by X%" and "Raises allies\' DEF by X%" (the latter can come from allies too).';

const CHARACTER_FIELDS = [
    { id: 'char_type',             label: 'Type',                 type: 'select',   options: ['STR', 'TEQ', 'INT', 'PHY', 'AGL'], default: 'STR' },
    { id: 'char_class',            label: 'Class',                type: 'select',   options: ['Super', 'Extreme'],                  default: 'Super' },
    { id: 'char_defense',          label: 'DEF',                  type: 'number',   min: 0, max: Infinity, default: 0,     step: 1 },
    { id: 'char_damage_reduction', label: 'Damage Reduction (%)', type: 'number',   min: 0, max: 100,      default: 0,     step: 1 },
    { id: 'char_type_def_boost',   label: 'Type DEF Boost Lv',    type: 'number',   min: 0, max: 50,       default: 0,     step: 1 },
    { id: 'char_stacked_def',      label: 'Stacked DEF (%)',      type: 'number',   min: 0, max: Infinity, default: 0,     step: 1, tooltip: CHARACTER_STACKED_DEF_TOOLTIP },
    { id: 'char_passive_guard',    label: 'Passive Guard',        type: 'checkbox', default: false },
];

const CHARACTER_INPUT_IDS = CHARACTER_FIELDS.map(field => field.id);

const CHARACTER_PRESETS_KEY = 'dokkan_char_presets_v1';
const CHARACTER_PRESET_SLOTS = 3;
// Always-visible fields; the other four live behind "Advanced modifiers".
const CHARACTER_BASE_FIELD_IDS = ['char_type', 'char_class', 'char_defense'];
// While a shared link is applied we must not overwrite the visitor's own
// saved values (localStorage) with someone else's stats.
let suppressCharacterPersist = false;
const CHARACTER_SHARE_PARAMS = [
    { fieldId: 'char_type', param: 'c_ty' },
    { fieldId: 'char_class', param: 'c_cl' },
    { fieldId: 'char_defense', param: 'c_def' },
    { fieldId: 'char_damage_reduction', param: 'c_dr' },
    { fieldId: 'char_type_def_boost', param: 'c_tdb' },
    { fieldId: 'char_stacked_def', param: 'c_sd' },
    { fieldId: 'char_passive_guard', param: 'c_pg' },
];

/** Safe storage accessors: localStorage preferred, sessionStorage fallback. */
function getCharacterStorage(kind) {
    try {
        if (kind === 'local' && typeof localStorage !== 'undefined' && localStorage) return localStorage;
        if (kind === 'session' && typeof sessionStorage !== 'undefined' && sessionStorage) return sessionStorage;
    } catch (error) { /* storage unavailable */ }
    return null;
}

/** Read a character input value (localStorage, then legacy sessionStorage). */
function getStoredCharacterValue(inputId, fallback) {
    const key = 'charInput_' + inputId;
    let stored = null;
    const local = getCharacterStorage('local');
    const session = getCharacterStorage('session');
    try { stored = local ? local.getItem(key) : null; } catch (error) { stored = null; }
    if (stored === null || stored === undefined) {
        try { stored = session ? session.getItem(key) : null; } catch (error) { stored = null; }
        if (stored !== null && stored !== undefined && local) {
            try { local.setItem(key, stored); } catch (error) { /* ignore */ }
        }
    }
    if (stored === null || stored === undefined) return fallback;
    if (stored === '__true__') return true;
    if (stored === '__false__') return false;
    return stored;
}

/** Persist a character input element's value (localStorage, session fallback). */
function storeCharacterValue(inputElement) {
    if (!inputElement || !inputElement.id) return;
    if (suppressCharacterPersist) return;
    const value = inputElement.type === 'checkbox'
        ? (inputElement.checked ? '__true__' : '__false__')
        : inputElement.value;
    const local = getCharacterStorage('local');
    const session = getCharacterStorage('session');
    try {
        if (local) local.setItem('charInput_' + inputElement.id, value);
        else if (session) session.setItem('charInput_' + inputElement.id, value);
    } catch (error) { /* ignore */ }
}

/** Styled custom tooltip (ⓘ icon + box): desktop hover, mobile tap toggle. */
function createCharacterTooltip(text) {
    const tipWrap = document.createElement('span');
    tipWrap.style.position = 'relative';
    tipWrap.style.display = 'inline-flex';
    tipWrap.style.alignItems = 'center';
    tipWrap.style.marginLeft = '4px';

    const helpIcon = document.createElement('span');
    helpIcon.innerHTML = INFO_ICON_SVG;
    helpIcon.style.cursor = 'help';
    helpIcon.style.color = 'var(--color-accent)';
    helpIcon.style.display = 'inline-flex';
    helpIcon.style.alignItems = 'center';
    helpIcon.style.justifyContent = 'center';
    helpIcon.style.width = '14px';
    helpIcon.style.height = '14px';
    helpIcon.style.lineHeight = '1';
    helpIcon.style.userSelect = 'none';

    const tipBox = document.createElement('span');
    tipBox.textContent = text;
    applyStyleText(tipBox, [
        'position:absolute', 'bottom:calc(100% + 6px)', 'left:50%', 'transform:translateX(-50%)',
        'width:min(260px, 80vw)', 'background:#1a202c', 'color:#e2e8f0', 'font-size:0.78rem',
        'line-height:1.5', 'padding:8px 10px', 'border-radius:6px',
        'border:1px solid rgba(99,179,237,0.25)', 'box-shadow:0 4px 12px rgba(0,0,0,0.5)',
        'pointer-events:none', 'opacity:0', 'z-index:100', 'white-space:normal',
        'text-align:left', 'font-weight:400', 'letter-spacing:normal',
    ].join(';'));

    helpIcon.addEventListener('mouseenter', () => { tipBox.style.opacity = '1'; });
    helpIcon.addEventListener('mouseleave', () => { tipBox.style.opacity = '0'; });
    helpIcon.addEventListener('touchstart', (event) => {
        event.preventDefault();
        tipBox.style.opacity = tipBox.style.opacity === '1' ? '0' : '1';
    }, { passive: false });
    document.addEventListener('touchstart', (event) => {
        if (!tipWrap.contains(event.target)) tipBox.style.opacity = '0';
    }, { passive: true });

    tipWrap.appendChild(helpIcon);
    tipWrap.appendChild(tipBox);
    return tipWrap;
}

/**
 * Render the 7 character inputs into `grid` (a `.char-inputs-grid` element).
 * Stored session values are restored; inputs keep their plain ids.
 * @param {HTMLElement} grid
 * @returns {Object<string, HTMLElement>} input elements keyed by field id
 */
function renderCharacterInputs(grid) {
    const elements = {};
    if (!grid) return elements;

    // Progressive disclosure: Type / Class / DEF stay visible; the four
    // advanced modifiers live in a <details> that spans the whole grid.
    let advancedDetails = null;
    let advancedGrid = null;
    const hostFor = field => {
        if (CHARACTER_BASE_FIELD_IDS.indexOf(field.id) !== -1) return grid;
        if (!advancedDetails) {
            advancedDetails = document.createElement('details');
            advancedDetails.className = 'char-advanced';
            advancedDetails.id = 'char-advanced-details';
            const summary = document.createElement('summary');
            summary.textContent = 'Advanced modifiers';
            advancedDetails.appendChild(summary);
            advancedGrid = document.createElement('div');
            advancedGrid.className = 'char-advanced-grid';
            advancedDetails.appendChild(advancedGrid);
            grid.appendChild(advancedDetails);
        }
        return advancedGrid;
    };

    CHARACTER_FIELDS.forEach(field => {
        const storedVal = getStoredCharacterValue(field.id, field.default);

        const inputGroup = document.createElement('div');
        inputGroup.style.display = 'flex';
        inputGroup.style.flexDirection = 'column';
        inputGroup.style.gap = '6px';

        const label = document.createElement('label');
        label.htmlFor = field.id;
        label.textContent = field.label;
        label.style.fontSize = '0.8rem';
        label.style.color = 'var(--color-text-muted)';
        label.style.fontWeight = '500';
        label.style.letterSpacing = '0.2px';

        if (field.tooltip) label.appendChild(createCharacterTooltip(field.tooltip));

        let inputEl;

        if (field.type === 'select') {
            inputEl = document.createElement('select');
            inputEl.id = field.id;
            applyStyleText(inputEl, [
                'width:100%', 'padding:10px 32px 10px 12px', 'background:var(--color-bg)',
                'border:1.5px solid var(--color-border)', 'border-radius:6px', 'color:var(--color-text)',
                'font-family:inherit', 'font-size:max(16px,0.9rem)', 'cursor:pointer',
                '-webkit-appearance:none', 'appearance:none',
                'background-repeat:no-repeat', 'background-position:right 10px center',
                'min-height:40px', 'touch-action:manipulation',
            ].join(';'));
            field.options.forEach(opt => {
                const optionEl = document.createElement('option');
                optionEl.value = opt;
                optionEl.textContent = opt;
                inputEl.appendChild(optionEl);
            });
            inputEl.value = String(storedVal);
            inputGroup.appendChild(label);
            inputGroup.appendChild(inputEl);
        } else if (field.type === 'checkbox') {
            const isChecked = storedVal === true || storedVal === 'true' || storedVal === '__true__';
            inputGroup.style.flexDirection = 'row';
            inputGroup.style.alignItems = 'center';
            inputGroup.style.gap = '10px';
            inputGroup.style.padding = '8px 12px';
            inputGroup.style.backgroundColor = isChecked ? 'rgba(99,179,237,0.12)' : 'rgba(99,179,237,0.05)';
            inputGroup.style.border = '1px solid ' + (isChecked ? 'rgba(99,179,237,0.45)' : 'rgba(99,179,237,0.2)');
            inputGroup.style.borderRadius = '8px';
            inputGroup.style.cursor = 'pointer';

            inputEl = document.createElement('input');
            inputEl.type = 'checkbox';
            inputEl.id = field.id;
            inputEl.checked = isChecked;
            inputEl.setAttribute('aria-label', field.label);
            applyStyleText(inputEl, 'position:absolute;opacity:0;pointer-events:none;width:0;height:0;margin:0');

            const track = document.createElement('div');
            track.className = 'char-toggle-track';
            applyStyleText(track, 'flex-shrink:0;width:40px;height:22px;border-radius:11px;border:1.5px solid rgba(99,179,237,0.5);background:' + (isChecked ? 'rgba(99,179,237,0.6)' : 'rgba(45,55,72,0.8)') + ';position:relative;transition:background-color 0.2s ease;cursor:pointer');
            const thumb = document.createElement('div');
            applyStyleText(thumb, 'position:absolute;top:2px;left:' + (isChecked ? '18px' : '2px') + ';width:16px;height:16px;border-radius:50%;background:' + (isChecked ? '#63b3ed' : '#a0aec0') + ';transition:left 0.2s ease,background-color 0.2s ease');
            track.appendChild(thumb);

            label.textContent = field.label;
            label.style.margin = '0';
            label.style.cursor = 'pointer';
            label.style.userSelect = 'none';
            label.style.fontSize = '0.9rem';
            label.style.color = isChecked ? 'var(--color-accent)' : 'var(--color-text-muted)';
            label.style.fontWeight = isChecked ? '600' : '500';
            label.style.transition = 'color 0.2s ease,font-weight 0.2s ease';

            const updateToggle = (checked) => {
                inputEl.checked = checked;
                track.style.backgroundColor = checked ? 'rgba(99,179,237,0.6)' : 'rgba(45,55,72,0.8)';
                thumb.style.left = checked ? '18px' : '2px';
                thumb.style.backgroundColor = checked ? '#63b3ed' : '#a0aec0';
                label.style.color = checked ? 'var(--color-accent)' : 'var(--color-text-muted)';
                label.style.fontWeight = checked ? '600' : '500';
                inputGroup.style.backgroundColor = checked ? 'rgba(99,179,237,0.12)' : 'rgba(99,179,237,0.05)';
                inputGroup.style.borderColor = checked ? 'rgba(99,179,237,0.45)' : 'rgba(99,179,237,0.2)';
            };
            // Sync visuals from the real checkbox state, including keyboard/assistive
            // activation and label clicks (which toggle the input natively).
            inputEl.addEventListener('change', () => updateToggle(inputEl.checked));
            inputEl.addEventListener('click', (event) => event.stopPropagation());
            inputGroup.addEventListener('click', (event) => {
                const target = event && event.target;
                if (target === inputEl) return;
                // A click on the label is handled natively by htmlFor; do not
                // toggle again or the checkbox flips twice and calculations run twice.
                if (target && (target.tagName === 'LABEL'
                    || (typeof target.closest === 'function' && target.closest('label')))) {
                    return;
                }
                inputEl.click();
            });

            inputGroup.appendChild(inputEl);
            inputGroup.appendChild(track);
            inputGroup.appendChild(label);
            hostFor(field).appendChild(inputGroup);
            elements[field.id] = inputEl;
            return;
        } else {
            const useThousands = field.id === 'char_defense';
            inputEl = document.createElement('input');
            inputEl.type = useThousands ? 'text' : (field.type || 'number');
            if (useThousands) inputEl.inputMode = 'numeric';
            inputEl.id = field.id;
            inputEl.placeholder = String(field.default ?? 0);
            inputEl.min = field.min ?? 0;
            if (field.max != null && isFinite(field.max)) inputEl.max = field.max;
            inputEl.step = field.step || 1;
            if (storedVal !== null && storedVal !== undefined && String(storedVal) !== String(field.default)) {
                inputEl.value = storedVal;
            }
            if (useThousands) bindThousandsFormatting(inputEl);
            inputEl.style.padding = '10px';
            inputEl.style.backgroundColor = 'var(--color-bg)';
            inputEl.style.border = '1px solid var(--color-border)';
            inputEl.style.borderRadius = '6px';
            inputEl.style.color = 'var(--color-text)';
            inputEl.style.fontFamily = 'inherit';
            inputEl.style.fontSize = 'max(16px, 0.9rem)';
            inputEl.style.MozAppearance = 'textfield';
            inputGroup.appendChild(label);
            inputGroup.appendChild(inputEl);
        }

        hostFor(field).appendChild(inputGroup);
        elements[field.id] = inputEl;
    });

    // Open the advanced section when any advanced modifier is non-default
    // (persisted values, presets and later shared links).
    if (advancedDetails) {
        const hasAdvancedValue = CHARACTER_FIELDS.some(field =>
            CHARACTER_BASE_FIELD_IDS.indexOf(field.id) === -1
            && !isCharacterFieldDefault(field, getStoredCharacterValue(field.id, field.default)));
        if (hasAdvancedValue) advancedDetails.open = true;
    }

    return elements;
}

/** True when a field value equals its default (used to omit URL params / open details). */
function isCharacterFieldDefault(field, value) {
    if (!field) return true;
    if (field.type === 'checkbox') return !!value === !!field.default;
    if (field.type === 'number') {
        const num = parseFloat(String(value).replace(/,/g, ''));
        return isNaN(num) || num === parseFloat(String(field.default));
    }
    return String(value) === String(field.default);
}

/** Open any rendered "Advanced modifiers" disclosure when an advanced input is non-default. */
function openAdvancedCharacterFieldsIfNeeded() {
    if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
    try {
        // Walk up from an advanced input to its own disclosure (works even when
        // several panels exist in the document / test shim).
        const probe = document.getElementById('char_damage_reduction')
            || document.getElementById('char_stacked_def')
            || document.getElementById('char_type_def_boost')
            || document.getElementById('char_passive_guard');
        if (!probe) return;
        let node = probe.parentElement;
        let details = null;
        while (node) {
            const classes = String(node.className || '').split(/\s+/);
            if (classes.indexOf('char-advanced') !== -1) { details = node; break; }
            node = node.parentElement;
        }
        if (!details) return;
        const hasAdvancedValue = CHARACTER_FIELDS.some(field => {
            if (CHARACTER_BASE_FIELD_IDS.indexOf(field.id) !== -1) return false;
            const el = document.getElementById(field.id);
            if (!el) return false;
            const value = field.type === 'checkbox' ? !!el.checked : el.value;
            return !isCharacterFieldDefault(field, value);
        });
        if (hasAdvancedValue) details.open = true;
    } catch (error) { /* ignore */ }
}

/** Small notice shown when character stats came from a shared link. */
function showSharedCharacterNotice(container) {
    if (!container || typeof document === 'undefined') return null;
    if (typeof container.querySelector === 'function' && container.querySelector('#char-shared-notice')) return null;
    const note = document.createElement('p');
    note.id = 'char-shared-notice';
    note.className = 'calc-note';
    note.textContent = 'Character stats loaded from the shared link. Your saved defaults stay untouched until you edit a field.';
    container.appendChild(note);
    return note;
}

/**
 * Read the current character values (detached-safe when `elements` is passed).
 * @param {Object<string, HTMLElement>} [elements]
 * @returns {Object} values keyed by field id (numbers / strings / booleans)
 */
function readCharacterInputs(elements = null) {
    const out = {};
    CHARACTER_FIELDS.forEach(field => {
        const el = (elements && elements[field.id]) || document.getElementById(field.id);
        if (!el) {
            out[field.id] = field.default ?? (field.type === 'checkbox' ? false : 0);
            return;
        }
        if (field.type === 'checkbox') { out[field.id] = !!el.checked; return; }
        if (field.type === 'select') { out[field.id] = el.value || field.default; return; }
        const parsed = parseNumericInput(el.value);
        if (!isNaN(parsed)) { out[field.id] = parsed; return; }
        const fallback = parseNumericInput(el.placeholder);
        out[field.id] = isNaN(fallback) ? (field.default ?? 0) : fallback;
    });
    return out;
}

/**
 * Persist a character input on every change and call the optional callback.
 * @param {HTMLElement} element
 * @param {Function} [onChange]
 */
function bindCharacterInput(element, onChange) {
    if (!element) return;
    const isToggle = element.type === 'checkbox' || element.tagName === 'SELECT';
    const saveAndNotify = () => {
        storeCharacterValue(element);
        if (typeof onChange === 'function') onChange(element);
    };
    const fieldDef = (typeof CHARACTER_FIELDS !== 'undefined')
        ? CHARACTER_FIELDS.find(field => field.id === element.id)
        : null;
    // Numeric character fields share the unified range validation + clamp.
    if (!isToggle && fieldDef && fieldDef.type === 'number' && typeof bindRangeValidation === 'function') {
        bindRangeValidation(element, {
            min: fieldDef.min === undefined ? 0 : fieldDef.min,
            max: fieldDef.max === undefined ? Infinity : fieldDef.max,
            defaultValue: fieldDef.default === undefined ? 0 : fieldDef.default,
            onValid: saveAndNotify,
        });
        return;
    }
    element.addEventListener(isToggle ? 'change' : 'input', saveAndNotify);
}

/**
 * Team presets (3 slots) stored in localStorage under dokkan_char_presets_v1.
 */
function readCharacterPresets() {
    const local = getCharacterStorage('local');
    if (!local) return [];
    try {
        const parsed = JSON.parse(local.getItem(CHARACTER_PRESETS_KEY) || '[]');
        return Array.isArray(parsed) ? parsed.slice(0, CHARACTER_PRESET_SLOTS) : [];
    } catch (error) { return []; }
}

function writeCharacterPresets(presets) {
    const local = getCharacterStorage('local');
    if (!local) return;
    try {
        local.setItem(CHARACTER_PRESETS_KEY, JSON.stringify((presets || []).slice(0, CHARACTER_PRESET_SLOTS)));
    } catch (error) { /* ignore */ }
}

function saveCharacterPreset(slotIndex) {
    const presets = readCharacterPresets();
    while (presets.length <= slotIndex) presets.push(null);
    const current = readCharacterInputs();
    const values = {};
    CHARACTER_FIELDS.forEach(field => { values[field.id] = current[field.id]; });
    presets[slotIndex] = { savedAt: new Date().toISOString().slice(0, 10), values };
    writeCharacterPresets(presets);
    return presets;
}

/**
 * Apply a values map to the character inputs (numeric values clamped to the
 * field range), persist them and dispatch input/change so listeners recalc.
 */
function applyCharacterValues(values, onApplied, options) {
    if (!values || typeof values !== 'object') return false;
    const opts = options || {};
    const persist = opts.persist !== false;
    let applied = false;
    const previousSuppress = suppressCharacterPersist;
    if (!persist) suppressCharacterPersist = true;
    try {
        CHARACTER_FIELDS.forEach(field => {
            const el = document.getElementById(field.id);
            if (!el || values[field.id] === undefined || values[field.id] === null) return;
            const raw = values[field.id];
            if (field.type === 'checkbox') {
                el.checked = raw === true || raw === 'true' || raw === '__true__' || raw === 1 || raw === '1';
            } else if (field.type === 'select') {
                // Whitelist: ignore crafted/unknown option values.
                const option = String(raw);
                if (!Array.isArray(field.options) || field.options.indexOf(option) === -1) return;
                el.value = option;
            } else if (field.type === 'number') {
                const num = parseFloat(String(raw).replace(/,/g, ''));
                if (isNaN(num)) return; // ignore non-numeric values
                const lo = field.min === undefined ? 0 : field.min;
                const hi = (field.max === undefined || field.max === null) ? Infinity : field.max;
                el.value = String(Math.min(Math.max(num, lo), hi));
            } else {
                el.value = String(raw);
            }
            applied = true;
            if (persist && typeof storeCharacterValue === 'function') storeCharacterValue(el);
            if (typeof Event === 'function') {
                const eventName = (el.type === 'checkbox' || el.tagName === 'SELECT') ? 'change' : 'input';
                try { el.dispatchEvent(new Event(eventName, { bubbles: true })); } catch (error) { /* ignore */ }
            }
        });
    } finally {
        suppressCharacterPersist = previousSuppress;
    }
    if (applied) {
        if (typeof openAdvancedCharacterFieldsIfNeeded === 'function') openAdvancedCharacterFieldsIfNeeded();
        if (typeof onApplied === 'function') onApplied();
    }
    return applied;
}

/** Non-default character values as share params (defaults omitted). */
function getCharacterShareParams() {
    const values = readCharacterInputs();
    const params = {};
    CHARACTER_SHARE_PARAMS.forEach(({ fieldId, param }) => {
        const field = CHARACTER_FIELDS.find(item => item.id === fieldId);
        if (!field) return;
        const value = values[fieldId];
        if (field.type === 'checkbox') {
            if (!!value !== !!field.default) params[param] = value ? '1' : '0';
            return;
        }
        if (value === undefined || value === null || value === '') return;
        const normalized = field.type === 'number'
            ? parseFloat(String(value).replace(/,/g, ''))
            : String(value);
        const fallback = field.type === 'number'
            ? parseFloat(String(field.default))
            : String(field.default);
        if (field.type === 'number' && (isNaN(normalized) || normalized === fallback)) return;
        if (field.type !== 'number' && normalized === fallback) return;
        params[param] = String(normalized);
    });
    return params;
}

function buildCharacterQuery() {
    const params = getCharacterShareParams();
    return Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&');
}

/** Append the non-default character params to a URL (unchanged when empty). */
function withCharacterQuery(url) {
    const query = buildCharacterQuery();
    if (!query) return url;
    return String(url) + (String(url).indexOf('?') === -1 ? '?' : '&') + query;
}

/** Read c_* params from the current URL and apply them to the inputs. */
function applyCharacterQueryFromSearch(onApplied) {
    if (typeof URLSearchParams !== 'function') return false;
    let search = '';
    try {
        if (typeof window !== 'undefined' && window.location && window.location.search) search = window.location.search;
    } catch (error) { search = ''; }
    if (!search) return false;
    const params = new URLSearchParams(search);
    const values = {};
    let found = false;
    CHARACTER_SHARE_PARAMS.forEach(({ fieldId, param }) => {
        if (!params.has(param)) return;
        found = true;
        values[fieldId] = params.get(param);
    });
    if (!found) return false;
    // Shared-link values apply to this view only: never overwrite the visitor's
    // own saved character values.
    return applyCharacterValues(values, onApplied, { persist: false });
}

/**
 * Render the "Team presets" disclosure (3 slots, Load / Save) for the
 * character panel. Used on the boss pages and on the Damage Calculator.
 */
function appendCharacterPresets(container, options) {
    if (!container || typeof document === 'undefined') return null;
    const opts = options || {};
    const details = document.createElement('details');
    details.className = 'char-presets';
    const summary = document.createElement('summary');
    summary.textContent = 'Team presets';
    details.appendChild(summary);
    const rows = document.createElement('div');
    rows.className = 'char-presets-rows';
    details.appendChild(rows);

    const render = () => {
        rows.innerHTML = '';
        const presets = readCharacterPresets();
        for (let slot = 0; slot < CHARACTER_PRESET_SLOTS; slot++) {
            const preset = presets[slot];
            const row = document.createElement('div');
            row.className = 'char-preset-row';
            const label = document.createElement('span');
            label.className = 'char-preset-label';
            label.textContent = preset && preset.values
                ? `Slot ${slot + 1} - ${preset.values.char_type || 'STR'} ${preset.values.char_class || 'Super'} (DEF ${preset.values.char_defense || 0})`
                : `Slot ${slot + 1} - empty`;
            row.appendChild(label);

            const loadBtn = document.createElement('button');
            loadBtn.type = 'button';
            loadBtn.className = 'btn btn-secondary char-preset-btn';
            loadBtn.textContent = 'Load';
            if (!preset || !preset.values) loadBtn.disabled = true;
            loadBtn.addEventListener('click', () => {
                const current = readCharacterPresets()[slot];
                if (current && current.values) applyCharacterValues(current.values, opts.onApplied);
            });
            row.appendChild(loadBtn);

            const saveBtn = document.createElement('button');
            saveBtn.type = 'button';
            saveBtn.className = 'btn btn-secondary char-preset-btn';
            saveBtn.textContent = preset ? 'Overwrite' : 'Save';
            saveBtn.addEventListener('click', () => {
                saveCharacterPreset(slot);
                render();
            });
            row.appendChild(saveBtn);

            rows.appendChild(row);
        }
    };

    render();
    container.appendChild(details);
    return details;
}