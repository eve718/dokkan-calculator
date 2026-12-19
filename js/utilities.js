/**
 * Utilities Module - Shared Functionality
 * 
 * Handles clipboard operations and onboarding features.
 */

/**
 * Clipboard Operations
 * Copy results and other content to clipboard
 */
/** Crisp inline SVG info icon (avoids blurred glyph rendering in Edge). */
const INFO_ICON_SVG = '<svg class="info-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">'
    + '<circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" stroke-width="1.4"/>'
    + '<circle cx="8" cy="4.9" r="1.05" fill="currentColor"/>'
    + '<rect x="7.2" y="6.6" width="1.6" height="4.7" rx="0.8" fill="currentColor"/>'
    + '</svg>';

/**
 * Apply an inline style string through CSSOM property setters.
 * CSP-safe: style-src 'self' allows CSSOM mutations (setProperty) and blocks
 * style="" attribute parsing, so inline styles go through this helper instead
 * of assigning the cssText property directly.
 */
function applyStyleText(element, cssText) {
    if (!element || !element.style || typeof cssText !== 'string') return;
    cssText.split(';').forEach(declaration => {
        // Split on the FIRST colon: values may contain colons (e.g. url(http://...)).
        const idx = declaration.indexOf(':');
        if (idx === -1) return;
        const prop = declaration.slice(0, idx).trim();
        let value = declaration.slice(idx + 1).trim();
        if (!prop || !value) return;
        // Forward !important through the third setProperty argument, otherwise
        // the browser would silently drop that declaration.
        let priority = '';
        if (/!\s*important\s*$/i.test(value)) {
            value = value.replace(/!\s*important\s*$/i, '').trim();
            priority = 'important';
        }
        try {
            if (typeof element.style.setProperty === 'function') {
                if (priority) element.style.setProperty(prop, value, priority);
                else element.style.setProperty(prop, value);
            } else {
                element.style[prop] = value;
            }
        } catch (error) { /* ignore invalid declaration */ }
    });
}

const ClipboardOps = {
    /**
     * Copy text to clipboard with visual feedback
     * @param {string} text - Text to copy
     * @param {HTMLElement} button - Button element to show feedback on
     */
    async copy(text, button) {
        try {
            await navigator.clipboard.writeText(text);
            
            // Visual feedback
            const originalText = button.textContent;
            button.textContent = 'Copied';
            button.classList.add('copied');
            
            setTimeout(() => {
                button.textContent = originalText;
                button.classList.remove('copied');
            }, 2000);
        } catch (err) {
            console.error('Failed to copy to clipboard:', err);
            button.textContent = 'Copy failed';
            setTimeout(() => {
                button.textContent = 'Copy results';
            }, 2000);
        }
    }
};

/**
 * Format a number/string with comma thousands separators (e.g. 1234567 → "1,234,567").
 * @param {number|string} value
 * @returns {string}
 */
function formatThousands(value) {
    if (value === null || value === undefined) return '';
    const raw = String(value).trim();
    if (!raw) return '';
    const negative = raw.startsWith('-');
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (negative ? '-' : '') + formatted;
}

/**
 * Parse a numeric input that may contain comma thousands separators.
 * @param {number|string} value
 * @returns {number} Parsed number (NaN when empty/invalid)
 */
function parseNumericInput(value) {
    if (value === null || value === undefined) return NaN;
    const cleaned = String(value).replace(/,/g, '').trim();
    if (!cleaned) return NaN;
    return parseFloat(cleaned);
}

/**
 * Live-format a text input with comma thousands separators while typing.
 * Call this before attaching calculation/persistence listeners.
 * @param {HTMLElement} input
 */
function bindThousandsFormatting(input) {
    if (!input || typeof input.addEventListener !== 'function') return;
    const apply = () => {
        const raw = input.value;
        const caret = typeof input.selectionStart === 'number' ? input.selectionStart : raw.length;
        const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;
        const formatted = formatThousands(raw);
        if (formatted === raw) return;
        input.value = formatted;
        if (typeof input.setSelectionRange === 'function') {
            let pos = 0;
            let seen = 0;
            while (pos < formatted.length && seen < digitsBeforeCaret) {
                if (/\d/.test(formatted[pos])) seen++;
                pos++;
            }
            try { input.setSelectionRange(pos, pos); } catch (error) { /* ignore */ }
        }
    };
    input.addEventListener('input', apply);
    apply();
}

/**
 * Convert a data asset path (e.g. `images/enemies/card.webp`) into a
 * root-relative URL. Nested clean routes (`/events/1722/`, `/events/1722/.../`,
 * `/damage-calculator/benchmarks/`) would otherwise resolve relative data paths
 * against the current directory and request `/events/images/...` (404).
 * @param {string} assetPath
 * @returns {string}
 */
function toRootRelativeAssetPath(assetPath) {
    if (assetPath === null || assetPath === undefined || assetPath === '') return '';
    const value = String(assetPath);
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return value;
    return value.startsWith('/') ? value : `/${value.replace(/^\.\//, '')}`;
}

/**
 * Turn a root-relative path into an absolute URL using the current origin.
 * Returns the input unchanged when already absolute (or when no origin exists,
 * e.g. in isolated unit-test sandboxes).
 * @param {string} urlPath
 * @returns {string}
 */
function buildAbsoluteUrl(urlPath) {
    if (urlPath === null || urlPath === undefined || urlPath === '') return '';
    const value = String(urlPath);
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return value;
    const origin = (typeof window !== 'undefined' && window.location && window.location.origin)
        ? String(window.location.origin)
        : '';
    if (!origin || origin === 'null') return value;
    return `${origin}${value.startsWith('/') ? '' : '/'}${value}`;
}

/** Temporarily show share/copy feedback on a button. */
function showShareFeedback(button, message) {
    if (!button) return;
    if (!button.__shareOriginalText) button.__shareOriginalText = button.textContent || 'Share result';
    if (button.__shareFeedbackTimer !== null && button.__shareFeedbackTimer !== undefined
        && typeof clearTimeout === 'function') {
        clearTimeout(button.__shareFeedbackTimer);
    }
    button.textContent = message;
    if (button.classList && typeof button.classList.add === 'function') {
        button.classList.add('share-feedback');
    }
    const timer = setTimeout(() => {
        button.textContent = button.__shareOriginalText;
        if (button.classList && typeof button.classList.remove === 'function') {
            button.classList.remove('share-feedback');
        }
        button.__shareFeedbackTimer = null;
    }, 2000);
    button.__shareFeedbackTimer = timer;
}

/**
 * Share a result via Web Share API when available, otherwise copy the absolute
 * URL to the clipboard and show temporary button feedback.
 * @param {{title?: string, text?: string, url?: string}} payload
 * @param {HTMLElement|null} button
 * @returns {Promise<boolean>}
 */
async function shareOrCopyResult(payload, button) {
    const data = payload || {};
    const title = data.title || 'Dokkan Battle Enemy Calculator';
    const text = data.text || '';
    const url = buildAbsoluteUrl(data.url || '');
    if (!url) return false;

    if (typeof navigator !== 'undefined' && navigator && typeof navigator.share === 'function') {
        try {
            await navigator.share({ title, text, url });
            showShareFeedback(button, 'Shared!');
            return true;
        } catch (error) {
            if (error && error.name === 'AbortError') return false;
            // Any other Web Share failure falls back to clipboard copy.
        }
    }

    if (typeof navigator !== 'undefined' && navigator && navigator.clipboard
        && typeof navigator.clipboard.writeText === 'function') {
        try {
            await navigator.clipboard.writeText(url);
            showShareFeedback(button, 'Copied!');
            return true;
        } catch (error) { /* fall through to failure feedback */ }
    }

    showShareFeedback(button, 'Copy failed');
    return false;
}

/**
 * Resolve an enemy's Dokkan type key (STR/TEQ/INT/PHY/AGL) from its data or icon.
 * @param {Object} enemy
 * @returns {string|null}
 */
function getEnemyTypeKey(enemy) {
    if (!enemy) return null;
    const explicit = enemy.type ? String(enemy.type).toUpperCase() : '';
    if (['STR', 'TEQ', 'INT', 'PHY', 'AGL'].includes(explicit)) return explicit;
    const icon = String(enemy.typeIcon || '').toLowerCase();
    const match = icon.match(/_(str|teq|int|phy|agl)(?:\.|$)/);
    return match ? match[1].toUpperCase() : null;
}

/**
 * Tag an enemy container (phase form / benchmark card) with `data-enemy-type`
 * so the theme can apply the matching type colour accent.
 * @param {HTMLElement} element
 * @param {Object} enemy
 */
function applyEnemyTypeContainer(element, enemy) {
    if (!element) return;
    const type = getEnemyTypeKey(enemy);
    if (!type) return;
    if (element.dataset) element.dataset.enemyType = type;
    if (typeof element.setAttribute === 'function') {
        element.setAttribute('data-enemy-type', type);
    }
}
