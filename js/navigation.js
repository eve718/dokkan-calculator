/**
 * Navigation Module - Multi-Page App Helpers & Shared Page UI
 *
 * Public URLs are clean, root-relative routes (see `buildPageUrl`):
 *   /events/, /events/<eventId>/, /events/<eventId>/<stageId>/[<battleId>/],
 *   /damage-calculator/, /damage-calculator/benchmarks/
 * This module builds the URLs, keeps the current page context in
 * NavigationState, renders the breadcrumb, and renders the events/stages/battles
 * lists. js/app.js resolves the pathname (with legacy `.html` fallback) and calls
 * the matching renderer.
 */

/**
 * Application state manager
 * Tracks the context of the page currently loaded (from the query string).
 */
const NavigationState = {
    currentPage: 'events',
    currentEventId: null,
    currentStageId: null,
    currentBattleId: null,
    currentPhaseId: null,
    currentDcMode: null,    // 'manual' | 'benchmarks' on the Damage Calculator route
    currentSearch: '',      // last search-bar query — persisted via sessionStorage

    update(updates) {
        Object.assign(this, updates);
    },

    reset() {
        this.currentPage = 'events';
        this.currentEventId = null;
        this.currentStageId = null;
        this.currentBattleId = null;
        this.currentPhaseId = null;
        this.currentDcMode = null;
    }
};

const SEARCH_STORAGE_KEY = 'dokkan_search';

/** Read the persisted search query (shared by the events/stages/battles pages). */
function readStoredSearch() {
    try { return sessionStorage.getItem(SEARCH_STORAGE_KEY) || ''; } catch (error) { return ''; }
}

/** Persist (or clear) the search query for the current browser session. */
function storeSearch(value) {
    try {
        if (value) sessionStorage.setItem(SEARCH_STORAGE_KEY, value);
        else sessionStorage.removeItem(SEARCH_STORAGE_KEY);
    } catch (error) { /* ignore storage errors */ }
}

/** Build a query string from a plain object (skips null/undefined/empty values). */
function buildQueryString(params) {
    const parts = [];
    for (const [key, value] of Object.entries(params || {})) {
        if (value === null || value === undefined || value === '') continue;
        parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    }
    return parts.length ? `?${parts.join('&')}` : '';
}

/** Parse a location.search string into a plain object. */
function parseQueryString(search) {
    const result = {};
    const query = String(search || '').replace(/^\?/, '');
    if (!query) return result;
    for (const pair of query.split('&')) {
        if (!pair) continue;
        const eqIndex = pair.indexOf('=');
        const rawKey = eqIndex >= 0 ? pair.slice(0, eqIndex) : pair;
        const rawValue = eqIndex >= 0 ? pair.slice(eqIndex + 1) : '';
        try {
            result[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue.replace(/\+/g, ' '));
        } catch (error) {
            result[rawKey] = rawValue;
        }
    }
    return result;
}

/** Encode a route path segment safely. */
function encodeRouteSegment(value) {
    return encodeURIComponent(String(value));
}

/** Find a stage from the loaded data (used to choose single vs multi-battle URLs). */
function findStageForRoute(eventId, stageId) {
    if (typeof gameData === 'undefined' || !gameData || !Array.isArray(gameData.events)) return null;
    if (eventId === null || eventId === undefined || stageId === null || stageId === undefined) return null;
    const event = gameData.events.find(e => String(e.id) === String(eventId));
    if (!event) return null;
    return (event.stages || []).find(s => String(s.id) === String(stageId)) || null;
}

/** True when a stage has exactly one battle (its stage URL doubles as battle URL). */
function isSingleBattleStageForRoute(eventId, stageId) {
    const stage = findStageForRoute(eventId, stageId);
    if (!stage) return false;
    return getStageBattles(stage).length === 1;
}

/**
 * Build a clean, root-relative URL for a page.
 *
 * URL shapes:
 *   /events/
 *   /events/<eventId>/
 *   /events/<eventId>/<stageId>/                (single-battle stage or multi-battle list)
 *   /events/<eventId>/<stageId>/<battleId>/     (multi-battle enemy page)
 *   /damage-calculator/
 *   /damage-calculator/benchmarks/
 *
 * Query string only carries UI state (`phase`, `mode=damage`); canonical paths
 * never include `.html` and always end with a trailing slash.
 *
 * @param {string} page - home | events | stages | battles | enemies | damage-calculator
 * @param {string|null} eventId
 * @param {string|null} stageId
 * @param {string|null} battleId
 * @param {string|null} phaseId
 * @param {Object|null} options - `{ mode }` for DC, or `{ mode: 'damage' }` for enemies
 * @returns {string} root-relative clean URL
 */
function buildPageUrl(page, eventId = null, stageId = null, battleId = null, phaseId = null, options = null) {
    switch (page) {
        case 'home':
            return '/';
        case 'events':
            return '/events/';
        case 'stages':
            if (eventId === null || eventId === undefined || eventId === '') return '/events/';
            return `/events/${encodeRouteSegment(eventId)}/`;
        case 'battles':
            if (eventId === null || eventId === undefined || eventId === ''
                || stageId === null || stageId === undefined || stageId === '') {
                return '/events/';
            }
            return `/events/${encodeRouteSegment(eventId)}/${encodeRouteSegment(stageId)}/`;
        case 'enemies': {
            if (eventId === null || eventId === undefined || eventId === ''
                || stageId === null || stageId === undefined || stageId === '') {
                return '/events/';
            }
            const singleBattle = isSingleBattleStageForRoute(eventId, stageId);
            const hasBattleSegment = !singleBattle
                && battleId !== null && battleId !== undefined && battleId !== '';
            const path = hasBattleSegment
                ? `/events/${encodeRouteSegment(eventId)}/${encodeRouteSegment(stageId)}/${encodeRouteSegment(battleId)}/`
                : `/events/${encodeRouteSegment(eventId)}/${encodeRouteSegment(stageId)}/`;
            return path + buildQueryString({
                phase: phaseId,
                mode: options && options.mode === 'damage' ? 'damage' : null,
            });
        }
        case 'damage-calculator':
            return (options && options.mode === 'benchmarks')
                ? '/damage-calculator/benchmarks/'
                : '/damage-calculator/';
        default:
            return '/';
    }
}

/** Navigate to another page. Exposed as a helper so tests can spy/stub it. */
function navigateTo(page, eventId = null, stageId = null, battleId = null, phaseId = null, options = null) {
    const url = buildPageUrl(page, eventId, stageId, battleId, phaseId, options);
    if (typeof window !== 'undefined' && window.location) {
        if (typeof window.location.assign === 'function') window.location.assign(url);
        else window.location.href = url;
    }
    return url;
}

/** Update the address bar without reloading (phase tabs, DC mode, …). */
function replaceCurrentUrl(url) {
    if (typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
        try {
            // Preserve scroll-memory markers (and any other state) on replace.
            const state = window.history.state;
            window.history.replaceState(state == null ? null : state, '', url);
        } catch (error) { /* ignore */ }
    }
}

const WELCOME_STORAGE_KEY = 'dokkan_welcome_v2';

/** First visit on the home page? (dismissible, remembered in localStorage). */
function shouldShowWelcome() {
    try {
        if (typeof localStorage === 'undefined') return true;
        return localStorage.getItem(WELCOME_STORAGE_KEY) !== 'true';
    } catch (error) { return true; }
}

/** Remember that the welcome card was dismissed. */
function dismissWelcome() {
    try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(WELCOME_STORAGE_KEY, 'true');
    } catch (error) { /* ignore storage errors */ }
}

/**
 * Inline "getting started" card (replaces the old blocking tutorial modal).
 * @param {Function} [onBrowse] - Called when the user clicks "Browse events"
 * @returns {HTMLElement|null}
 */
function createWelcomeCard(onBrowse) {
    if (!shouldShowWelcome()) return null;
    const card = document.createElement('section');
    card.className = 'welcome-card';
    card.setAttribute('aria-label', 'Getting started');

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'welcome-close';
    closeButton.setAttribute('aria-label', 'Dismiss getting started');
    closeButton.textContent = '×';
    card.appendChild(closeButton);

    const title = document.createElement('h2');
    title.textContent = 'New here? Three quick steps';
    card.appendChild(title);

    const list = document.createElement('ol');
    list.className = 'welcome-steps';
    [
        'Browse events and pick the stage, battle and enemy you’re facing.',
        'Set the scenario — enemy ATK values update as you type.',
        'Switch to My Damage for the damage you take, or use the Damage Calculator for Boss Benchmarks.',
    ].forEach(text => {
        const item = document.createElement('li');
        item.textContent = text;
        list.appendChild(item);
    });
    card.appendChild(list);

    const actions = document.createElement('div');
    actions.className = 'welcome-actions';

    const closeCard = () => {
        dismissWelcome();
        if (typeof card.remove === 'function') card.remove();
        else card.style.display = 'none';
    };

    const browseBtn = document.createElement('button');
    browseBtn.type = 'button';
    browseBtn.className = 'btn btn-primary';
    browseBtn.textContent = 'Browse events';
    browseBtn.addEventListener('click', () => {
        closeCard();
        if (onBrowse) onBrowse();
    });
    actions.appendChild(browseBtn);

    const dcLink = document.createElement('a');
    dcLink.className = 'btn btn-secondary';
    dcLink.href = buildPageUrl('damage-calculator');
    dcLink.textContent = 'Open Damage Calculator';
    actions.appendChild(dcLink);

    const dontShow = document.createElement('button');
    dontShow.type = 'button';
    dontShow.className = 'btn btn-ghost';
    dontShow.textContent = "Don't show again";
    dontShow.addEventListener('click', closeCard);
    actions.appendChild(dontShow);

    closeButton.addEventListener('click', closeCard);
    card.appendChild(actions);
    return card;
}

// Helper function: search supports partial word matching
// "goku d" matches "Goku & Dragon" because "goku" is in name AND word starts with "d"
// "goku d" does NOT match "Super Saiyan God Goku" because no word starts with "d"
function searchMatches(name, searchTerms) {
    const nameLower = name.toLowerCase();
    if (!searchTerms) return true;
    const terms = searchTerms.split(/\s+/).filter(t => t);
    // Check if all terms appear as word starts (word boundaries)
    // \bterm matches 'term' at the start of a word
    return terms.every(term => {
        // Escape special regex characters
        const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedTerm}`);
        return regex.test(nameLower);
    });
}

/**
 * Retrieves battles from a stage, with fallback to legacy phases structure
 * Ensures backward compatibility with older data format
 * @param {Object} stage - Stage object from gameData (can have battles or phases)
 * @returns {Array} Array of battle objects
 */
function getStageBattles(stage) {
    if (!stage) {
        console.warn('getStageBattles called with null/undefined stage');
        return [];
    }

    // Modern format: stages have battles array
    if (stage.battles && Array.isArray(stage.battles) && stage.battles.length > 0) {
        return stage.battles;
    }

    // Legacy format: stages have phases array directly
    if (stage.phases && Array.isArray(stage.phases) && stage.phases.length > 0) {
        return [{ id: 'legacy-battle', name: 'Battle', phases: stage.phases }];
    }

    return [];
}

/**
 * Check if current selected stage has only one battle
 * Used to skip battle selection page when unnecessary
 * @returns {boolean} True if stage has exactly one battle
 */
function isSingleBattleStage() {
    const { currentEventId, currentStageId } = NavigationState;

    if (!currentEventId || !currentStageId) {
        return false;
    }

    const event = gameData.events?.find(e => e.id === currentEventId);
    const stage = event?.stages?.find(s => s.id === currentStageId);

    if (!stage) {
        return false;
    }

    return getStageBattles(stage).length === 1;
}



/**
 * Update breadcrumb navigation based on the current page context.
 * Links point to the real HTML pages (multi-page app):
 * Home > Event > Stage > Battle
 */
function updateBreadcrumb() {
    const breadcrumbDiv = AppConfig.getBreadcrumbContainer();
    if (!breadcrumbDiv) {
        console.warn('Breadcrumb container not found');
        return;
    }

    const { currentPage, currentEventId, currentStageId, currentBattleId } = NavigationState;

    if (currentPage === 'home') {
        breadcrumbDiv.innerHTML = '<span aria-current="page">Home</span>';
        return;
    }

    if (currentPage === 'events') {
        breadcrumbDiv.innerHTML = '<a href="/">Home</a> &gt; <span aria-current="page">Events</span>';
        return;
    }

    let html = '<a href="/">Home</a>';

    if (currentPage === 'damage-calculator') {
        if (NavigationState.currentDcMode === 'benchmarks') {
            html += ` &gt; <a href="${buildPageUrl('damage-calculator')}">Damage Calculator</a> &gt; Boss Benchmarks`;
        } else {
            html += ' &gt; Damage Calculator';
        }
        breadcrumbDiv.innerHTML = html;
        return;
    }

    // Event pages always sit under the Events list: Home > Events > Event > ...
    if (currentPage === 'stages' || currentPage === 'battles' || currentPage === 'enemies') {
        html += ` &gt; <a href="${buildPageUrl('events')}">Events</a>`;
    }

    // Add event link if not on home page (current page crumb is plain text)
    if (currentPage !== 'events' && currentEventId) {
        const event = gameData.events?.find(e => e.id === currentEventId);
        if (event) {
            if (currentPage === 'stages') {
                html += ` &gt; <span aria-current="page">${escapeHtml(event.name)}</span>`;
            } else {
                html += ` &gt; <a href="${buildPageUrl('stages', currentEventId)}">${escapeHtml(event.name)}</a>`;
            }
        }
    }

    // Add stage link if viewing battles or enemies (plain text on battles page)
    if ((currentPage === 'battles' || currentPage === 'enemies') && currentEventId && currentStageId) {
        const event = gameData.events?.find(e => e.id === currentEventId);
        const stage = event?.stages?.find(s => s.id === currentStageId);

        if (stage) {
            const battles = getStageBattles(stage);
            if (currentPage === 'battles') {
                html += ` &gt; <span aria-current="page">${escapeHtml(stage.name)}</span>`;
            } else if (battles.length > 1) {
                html += ` &gt; <a href="${buildPageUrl('battles', currentEventId, currentStageId)}">${escapeHtml(stage.name)}</a>`;
            } else {
                html += ` &gt; ${escapeHtml(stage.name)}`;
            }
        }
    }

    // Add battle name if viewing enemies (no link, just text)
    if (currentPage === 'enemies' && currentBattleId && !isSingleBattleStage()) {
        const event = gameData.events?.find(e => e.id === currentEventId);
        const stage = event?.stages?.find(s => s.id === currentStageId);
        const battle = stage ? getStageBattles(stage).find(b => b.id === currentBattleId) : null;

        if (battle) {
            html += ` &gt; ${escapeHtml(battle.name)}`;
        }
    }

    breadcrumbDiv.innerHTML = html;
}

/**
 * Safely escape HTML special characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    if (typeof text !== 'string') return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Home landing page: dismissible onboarding card and two big choices
 * (Browse events → /events/, Damage Calculator → /damage-calculator/).
 */
function showHomePage(container) {
    // Page heading (same markup/text as the static home content in index.html,
    // so the hydrated DOM matches the no-JS HTML: single H1 = page title).
    const header = document.createElement('header');
    header.className = 'page-header';
    const title = document.createElement('h1');
    title.className = 'page-title';
    title.textContent = 'Dokkan Battle Enemy Calculator';
    const subtitle = document.createElement('p');
    subtitle.className = 'page-subtitle';
    subtitle.textContent = "Look up any boss's ATK values and see exactly how much damage your character takes.";
    header.appendChild(title);
    header.appendChild(subtitle);
    container.appendChild(header);

    const welcomeCard = createWelcomeCard(() => navigateTo('events'));

    const choices = document.createElement('section');
    choices.className = 'home-choices';
    choices.setAttribute('aria-label', 'Choose a tool');

    const makeChoice = (href, kicker, titleText, descText, linkText) => {
        const choice = document.createElement('a');
        choice.className = 'home-choice';
        choice.href = href;
        const kickerEl = document.createElement('span');
        kickerEl.className = 'home-choice-kicker';
        kickerEl.textContent = kicker;
        const titleEl = document.createElement('h2');
        titleEl.textContent = titleText;
        const descEl = document.createElement('p');
        descEl.textContent = descText;
        const linkEl = document.createElement('span');
        linkEl.className = 'home-choice-link';
        linkEl.textContent = linkText;
        choice.appendChild(kickerEl);
        choice.appendChild(titleEl);
        choice.appendChild(descEl);
        choice.appendChild(linkEl);
        return choice;
    };

    choices.appendChild(makeChoice(
        buildPageUrl('events'), 'Enemy lookup', 'Browse events',
        'Choose an event, stage and battle to look up every boss ATK value for your fight scenario.',
        'Open events →'
    ));
    choices.appendChild(makeChoice(
        buildPageUrl('damage-calculator'), 'Damage tools', 'Damage Calculator',
        'Test any enemy ATK, check every type & class combination or compare the hardest bosses with Boss Benchmarks.',
        'Open Damage Calculator →'
    ));
    container.appendChild(choices);

    // Onboarding card goes BELOW the two choices: the static home already paints
    // the choices, so inserting the card above them would push content down
    // (CLS) on the first visit — which is exactly what Lighthouse measures.
    if (welcomeCard) container.appendChild(welcomeCard);

    ensureFooterMeta();
}

/**
 * Trust line in the footer (data updated + report link). Generated pages carry
 * it statically; the home page adds it here when missing. No-op when the data
 * date or the footer container is unavailable (e.g. test DOM shim).
 */
function ensureFooterMeta() {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;
    if (typeof gameData === 'undefined' || !gameData || !gameData.dataUpdated) return;
    const footerInner = document.querySelector('.footer-inner');
    if (!footerInner || (footerInner.querySelector && footerInner.querySelector('.footer-meta'))) return;
    const meta = document.createElement('p');
    meta.className = 'footer-meta';
    meta.appendChild(document.createTextNode('Data updated '));
    const time = document.createElement('time');
    time.setAttribute('datetime', String(gameData.dataUpdated));
    time.textContent = String(gameData.dataUpdated);
    meta.appendChild(time);
    meta.appendChild(document.createTextNode(' · '));
    const link = document.createElement('a');
    link.href = '/report/';
    link.textContent = 'Report wrong data';
    meta.appendChild(link);
    footerInner.appendChild(meta);
}

/**
 * Renders the event selection page (/events/): page header, search and
 * image-only event cards (titles intentionally removed).
 * @param {HTMLElement} container - DOM element to render events into
 */
function showEventsPage(container) {

    // ── Page header + search ─────────────────────────────────────────────────
    const header = document.createElement('div');
    header.className = 'page-header';
    const title = document.createElement('h1');
    title.className = 'page-title';
    title.textContent = 'Dokkan Battle Events';
    const subtitle = document.createElement('p');
    subtitle.className = 'page-subtitle';
    subtitle.textContent = 'Choose an event to see its stages, battles and bosses.';
    header.appendChild(title);
    header.appendChild(subtitle);
    container.appendChild(header);

    const toolbar = document.createElement('div');
    toolbar.className = 'section-toolbar';
    const searchWrapper = createSearchBar('Search events, stages, battles, bosses…');
    searchWrapper.id = 'events-search';
    toolbar.appendChild(searchWrapper);
    container.appendChild(toolbar);

    const grid = document.createElement('div');
    grid.className = 'card-grid';
    grid.id = 'events-grid';

    const events = gameData.events.filter(e => e.visible !== false).reverse();

    const renderEvents = (filteredEvents) => {
        grid.innerHTML = '';
        
        if (filteredEvents.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.textContent = 'No matches. Try a shorter name or clear the search.';
            grid.appendChild(noResults);
            return;
        }
        
        filteredEvents.forEach((event, index) => {
            const card = document.createElement('a');
            card.className = 'card event-card';
            card.href = buildPageUrl('stages', event.id);
            
            if (event.image) {
                const img = document.createElement('img');
                const imagePath = toRootRelativeAssetPath(event.image);
                const base = imagePath.replace(/\.webp$/i, '');
                img.src = imagePath;
                img.srcset = `${base}-240.webp 240w, ${base}-360.webp 360w, ${imagePath} 480w`;
                img.sizes = '(max-width: 768px) 30vw, (max-width: 992px) 28vw, 230px';
                img.onerror = () => {
                    if (img.hasAttribute('srcset')) {
                        img.removeAttribute('srcset');
                        img.src = imagePath;
                    }
                };
                img.alt = event.name || 'Event';
                img.className = 'event-image';
                img.loading = index === 0 ? 'eager' : 'lazy';
                if (index === 0) img.setAttribute('fetchpriority', 'high');
                img.decoding = 'async';
                img.width = 480;
                img.height = 344;
                card.appendChild(img);
            }

            // Same markup as the static event cards: title + stage/enemy count.
            const stageList = Array.isArray(event.stages) ? event.stages : [];
            let enemyCount = 0;
            stageList.forEach(stage => {
                getStageBattles(stage).forEach(battle => {
                    (battle.phases || []).forEach(phase => {
                        enemyCount += (phase.enemies || []).length;
                    });
                });
            });
            const contentEl = document.createElement('div');
            contentEl.className = 'card-content';
            const titleEl = document.createElement('h3');
            titleEl.className = 'card-title';
            titleEl.textContent = event.name || 'Event';
            const metaEl = document.createElement('p');
            metaEl.className = 'card-meta';
            metaEl.textContent = `${stageList.length} stage${stageList.length === 1 ? '' : 's'} · ${enemyCount} enem${enemyCount === 1 ? 'y' : 'ies'}`;
            contentEl.appendChild(titleEl);
            contentEl.appendChild(metaEl);
            card.appendChild(contentEl);

            grid.appendChild(card);
        });
    };

    // Search across events, stages, battles, and enemies
    const applyEventFilter = (rawQuery) => {
        const query = (rawQuery || '').toLowerCase().trim();
        const filtered = events.filter(event => {
            if (searchMatches(event.name, query)) return true;

            for (const stage of event.stages || []) {
                if (searchMatches(stage.name, query)) return true;

                const battles = getStageBattles(stage);
                for (const battle of battles) {
                    if (searchMatches(battle.name, query)) return true;

                    for (const phase of battle.phases || []) {
                        for (const enemy of phase.enemies || []) {
                            if (searchMatches(enemy.name, query)) return true;
                        }
                    }
                }
            }
            return false;
        });
        renderEvents(filtered);
    };

    // Re-apply the persisted query (if any) so a restored search bar always
    // matches the rendered results
    applyEventFilter(NavigationState.currentSearch);
    container.appendChild(grid);

    const searchInput = searchWrapper.querySelector('.search-input');
    searchInput.addEventListener('input', debounce((e) => applyEventFilter(e.target.value), 300));

}

/**
 * Creates a reusable search bar component
 * @param {string} placeholder - Placeholder text for the search input
 * @returns {HTMLElement} Wrapper div containing the search bar
 */
function createSearchBar(placeholder, onSearch = null, persistState = true) {
    const wrapper = document.createElement('div');
    wrapper.className = 'search-bar-wrapper';
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'search-input';
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
    input.setAttribute('enterkeyhint', 'search');
    // Persist the query across page navigation: pre-fill the last search and
    // keep NavigationState updated on every keystroke, so re-rendered pages
    // (which rebuild the search bar) restore both the text and its filter.
    input.value = persistState ? (NavigationState.currentSearch || '') : '';

    // "×" button — one click clears the query (and its persisted state) and
    // re-applies the page filter via the input event.
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'search-clear-btn';
    clearBtn.title = 'Clear search';
    clearBtn.setAttribute('aria-label', 'Clear search');
    clearBtn.addEventListener('click', () => {
        input.value = '';
        if (persistState) { NavigationState.currentSearch = ''; storeSearch(''); }
        updateClearVisibility();
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
    });

    function updateClearVisibility() {
        clearBtn.style.display = input.value ? 'flex' : 'none';
    }

    input.addEventListener('input', () => {
        if (persistState) { NavigationState.currentSearch = input.value; storeSearch(input.value); }
        if (onSearch) onSearch(input.value);
        updateClearVisibility();
    });

    wrapper.appendChild(input);
    wrapper.appendChild(clearBtn);
    updateClearVisibility();
    return wrapper;
}

// ── ↑ "Back to Your Character" arrow ────────────────────────────────────────
// Pages register their arrow here instead of each adding its own scroll
// listener: a single passive (capturing, so it also sees scrollable children)
// listener keeps every live arrow in sync. A registration is only dropped once
// its button has been detached for a while — the enemies page swaps phase
// content inside the same page, so a brief detachment must not be mistaken for
// "the page is gone" (which would leave the arrow dead forever).
const characterJumpArrows = new Set();
const CHARACTER_JUMP_GRACE_MS = 5000;
let characterJumpScrollBound = false;

function updateCharacterJumpArrows() {
    const now = Date.now();
    for (const arrow of [...characterJumpArrows]) {
        if (arrow.button.isConnected === false) {
            if (!arrow.missingSince) arrow.missingSince = now;
            else if (now - arrow.missingSince > CHARACTER_JUMP_GRACE_MS) characterJumpArrows.delete(arrow);
            continue;
        }
        arrow.missingSince = 0;
        arrow.button.style.display = arrow.evaluateVisibility() ? 'flex' : 'none';
    }
}

function bindCharacterJumpArrow(button, evaluateVisibility) {
    characterJumpArrows.add({ button, evaluateVisibility, missingSince: 0 });
    if (!characterJumpScrollBound) {
        characterJumpScrollBound = true;
        window.addEventListener('scroll', updateCharacterJumpArrows, { passive: true, capture: true });
        // Layout changes (resize, mode switch) move the character panel without
        // firing a scroll event, so re-evaluate on resize as well.
        window.addEventListener('resize', updateCharacterJumpArrows, { passive: true });
    }
    updateCharacterJumpArrows();
}

/**
 * Renders the stage selection page for a chosen event
 * Displays all stages within the event as clickable cards
 * @param {HTMLElement} container - DOM element to render stages into
 * @param {string} eventId - ID of the selected event
 */
function showStagesPage(container, eventId) {
    const event = gameData.events.find(e => e.id === eventId);
    if (!event) {
        console.error('Event not found:', eventId);
        return;
    }

    const backButton = document.createElement('a');
    backButton.className = 'back-button';
    backButton.href = buildPageUrl('events');
    backButton.textContent = '← Back to Events';
    container.appendChild(backButton);

    const header = document.createElement('div');
    header.className = 'page-header';
    const title = document.createElement('h1');
    title.className = 'page-title';
    title.textContent = event.name;
    const subtitle = document.createElement('p');
    subtitle.className = 'page-subtitle';
    const stageTotal = (event.stages || []).length;
    subtitle.textContent = `${stageTotal} stage${stageTotal === 1 ? '' : 's'} available`;
    header.appendChild(title);
    header.appendChild(subtitle);
    container.appendChild(header);

    const toolbar = document.createElement('div');
    toolbar.className = 'section-toolbar';
    const searchWrapper = createSearchBar('Search stages, battles, bosses…');
    toolbar.appendChild(searchWrapper);
    container.appendChild(toolbar);

    const grid = document.createElement('div');
    grid.className = 'card-grid';
    grid.id = 'stages-grid';

    const renderStages = (stages) => {
        grid.innerHTML = '';
        
        if (stages.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.textContent = 'No matches. Try a shorter name or clear the search.';
            grid.appendChild(noResults);
            return;
        }
        
        stages.forEach(stage => {
            const card = document.createElement('a');
            card.className = 'card stage-card';
            const stageBattles = getStageBattles(stage);
            card.href = stageBattles.length === 1
                ? buildPageUrl('enemies', eventId, stage.id, stageBattles[0].id)
                : buildPageUrl('battles', eventId, stage.id);
            const cardContent = document.createElement('div');
            cardContent.className = 'card-content';
            
            const nameEl = document.createElement('h3');
            nameEl.className = 'card-title';
            nameEl.textContent = stage.name;
            
            const phaseCount = stageBattles.reduce((total, battle) => total + ((battle.phases || []).length), 0);
            const metaEl = document.createElement('p');
            metaEl.className = 'card-meta';
            metaEl.textContent = `${stageBattles.length} battle${stageBattles.length === 1 ? '' : 's'} · ${phaseCount} phase${phaseCount === 1 ? '' : 's'}`;

            cardContent.appendChild(nameEl);
            cardContent.appendChild(metaEl);
            card.appendChild(cardContent);

            grid.appendChild(card);
        });
    };

    // Search stages by name, battles by name, or enemies by name
    const applyStageFilter = (rawQuery) => {
        const query = (rawQuery || '').toLowerCase().trim();
        const filtered = event.stages.filter(stage => {
            if (searchMatches(stage.name, query)) return true;

            const battles = getStageBattles(stage);
            for (const battle of battles) {
                if (searchMatches(battle.name, query)) return true;

                for (const phase of battle.phases || []) {
                    for (const enemy of phase.enemies || []) {
                        if (searchMatches(enemy.name, query)) return true;
                    }
                }
            }
            return false;
        });
        renderStages(filtered);
    };

    // Re-apply the persisted query (if any) so a restored search bar always
    // matches the rendered results
    applyStageFilter(NavigationState.currentSearch);
    container.appendChild(grid);

    const searchInput = searchWrapper.querySelector('.search-input');
    searchInput.addEventListener('input', debounce((e) => applyStageFilter(e.target.value), 300));
}

/**
 * Renders the battle selection page for a given stage
 * Displayed only when a stage has multiple battles
 * @param {HTMLElement} container - DOM element to render battles into
 * @param {string} eventId - ID of selected event
 * @param {string} stageId - ID of selected stage
 */
function showBattlesPage(container, eventId, stageId) {
    const event = gameData.events.find(e => e.id === eventId);
    const stage = event?.stages.find(s => s.id === stageId);
    if (!stage) return;

    const backButton = document.createElement('a');
    backButton.className = 'back-button';
    backButton.href = buildPageUrl('stages', eventId);
    backButton.textContent = '← Back to Stages';
    container.appendChild(backButton);

    const battles = getStageBattles(stage);

    const header = document.createElement('div');
    header.className = 'page-header';
    const title = document.createElement('h1');
    title.className = 'page-title';
    title.textContent = stage.name;
    const subtitle = document.createElement('p');
    subtitle.className = 'page-subtitle';
    subtitle.textContent = `${battles.length} battle${battles.length === 1 ? '' : 's'} in this stage`;
    header.appendChild(title);
    header.appendChild(subtitle);
    container.appendChild(header);

    const toolbar = document.createElement('div');
    toolbar.className = 'section-toolbar';
    const searchWrapper = createSearchBar('Search battles or bosses…');
    toolbar.appendChild(searchWrapper);
    container.appendChild(toolbar);

    const grid = document.createElement('div');
    grid.className = 'card-grid';
    grid.id = 'battles-grid';

    const renderBattles = (battlesList) => {
        grid.innerHTML = '';
        
        if (battlesList.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.textContent = 'No matches. Try a shorter name or clear the search.';
            grid.appendChild(noResults);
            return;
        }
        
        battlesList.forEach(battle => {
            const card = document.createElement('a');
            card.className = 'card battle-card';
            card.href = buildPageUrl('enemies', eventId, stageId, battle.id);
            const cardContent = document.createElement('div');
            cardContent.className = 'card-content';
            
            const nameEl = document.createElement('h3');
            nameEl.className = 'card-title';
            nameEl.textContent = battle.name;

            const phases = battle.phases || [];
            const enemyNames = [...new Set(phases.reduce((all, phase) =>
                all.concat((phase.enemies || []).map(enemy => enemy.name).filter(Boolean)), []))];
            const preview = enemyNames.slice(0, 3).join(', ') + (enemyNames.length > 3 ? '…' : '');
            const metaEl = document.createElement('p');
            metaEl.className = 'card-meta';
            metaEl.textContent = `${phases.length} phase${phases.length === 1 ? '' : 's'}${preview ? ` · ${preview}` : ''}`;
            
            cardContent.appendChild(nameEl);
            cardContent.appendChild(metaEl);
            card.appendChild(cardContent);
            
            grid.appendChild(card);
        });
    };

    // Search battles by name or enemies by name
    const applyBattleFilter = (rawQuery) => {
        const query = (rawQuery || '').toLowerCase().trim();
        const filtered = battles.filter(battle => {
            if (searchMatches(battle.name, query)) return true;

            for (const phase of battle.phases || []) {
                for (const enemy of phase.enemies || []) {
                    if (searchMatches(enemy.name, query)) return true;
                }
            }
            return false;
        });
        renderBattles(filtered);
    };

    // Re-apply the persisted query (if any) so a restored search bar always
    // matches the rendered results
    applyBattleFilter(NavigationState.currentSearch);
    container.appendChild(grid);

    const searchInput = searchWrapper.querySelector('.search-input');
    searchInput.addEventListener('input', debounce((e) => applyBattleFilter(e.target.value), 300));
}
