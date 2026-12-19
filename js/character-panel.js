/**
 * Character Panel Module — shared "Your Character" inputs
 *
 * Single source of truth for the 7 character inputs used by BOTH:
 *   - the "My Damage" mode inside an event phase (createPhaseDamageCalculator)
 *   - the standalone Damage Calculator page (showDamageCalculatorPage)
 *
 * Inputs keep plain ids (`char_defense`, `char_type`, …) so calculator.js
 * (parseCharInputValue / setupCharacterInputListeners) finds them directly.
 * Values persist for the browser session in sessionStorage as `charInput_<id>`
 * (`__true__`/`__false__` for checkboxes).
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

/** Read a character input value stored in sessionStorage. */
function getStoredCharacterValue(inputId, fallback) {
    let stored = null;
    try { stored = sessionStorage.getItem('charInput_' + inputId); } catch (error) { stored = null; }
    if (stored === null || stored === undefined) return fallback;
    if (stored === '__true__') return true;
    if (stored === '__false__') return false;
    return stored;
}

/** Persist a character input element's value in sessionStorage. */
function storeCharacterValue(inputElement) {
    if (!inputElement || !inputElement.id) return;
    const value = inputElement.type === 'checkbox'
        ? (inputElement.checked ? '__true__' : '__false__')
        : inputElement.value;
    try { sessionStorage.setItem('charInput_' + inputElement.id, value); } catch (error) { /* ignore */ }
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
    tipBox.style.cssText = [
        'position:absolute', 'bottom:calc(100% + 6px)', 'left:50%', 'transform:translateX(-50%)',
        'width:min(260px, 80vw)', 'background:#1a202c', 'color:#e2e8f0', 'font-size:0.78rem',
        'line-height:1.5', 'padding:8px 10px', 'border-radius:6px',
        'border:1px solid rgba(99,179,237,0.25)', 'box-shadow:0 4px 12px rgba(0,0,0,0.5)',
        'pointer-events:none', 'opacity:0', 'z-index:100', 'white-space:normal',
        'text-align:left', 'font-weight:400', 'letter-spacing:normal',
    ].join(';');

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
            inputEl.style.cssText = [
                'width:100%', 'padding:10px 32px 10px 12px', 'background:var(--color-bg)',
                'border:1.5px solid var(--color-border)', 'border-radius:6px', 'color:var(--color-text)',
                'font-family:inherit', 'font-size:max(16px,0.9rem)', 'cursor:pointer',
                '-webkit-appearance:none', 'appearance:none',
                'background-repeat:no-repeat', 'background-position:right 10px center',
                'min-height:40px', 'touch-action:manipulation',
            ].join(';');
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
            inputEl.style.cssText = 'position:absolute;opacity:0;pointer-events:none;width:0;height:0;margin:0';

            const track = document.createElement('div');
            track.className = 'char-toggle-track';
            track.style.cssText = 'flex-shrink:0;width:40px;height:22px;border-radius:11px;border:1.5px solid rgba(99,179,237,0.5);background:' + (isChecked ? 'rgba(99,179,237,0.6)' : 'rgba(45,55,72,0.8)') + ';position:relative;transition:background-color 0.2s ease;cursor:pointer';
            const thumb = document.createElement('div');
            thumb.style.cssText = 'position:absolute;top:2px;left:' + (isChecked ? '18px' : '2px') + ';width:16px;height:16px;border-radius:50%;background:' + (isChecked ? '#63b3ed' : '#a0aec0') + ';transition:left 0.2s ease,background-color 0.2s ease';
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
            grid.appendChild(inputGroup);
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

        grid.appendChild(inputGroup);
        elements[field.id] = inputEl;
    });

    return elements;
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