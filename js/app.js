/**
 * Application bootstrap (multi-page app).
 *
 * Clean public routes (trailing slash canonical):
 *   /                               → home
 *   /events/                        → events            (event list)
 *   /events/<eventId>/              → stages            (event stages)
 *   /events/<eventId>/<stageId>/    → battles / enemies (single-battle stage opens enemies)
 *   /events/<eventId>/<stageId>/<battleId>/ → enemies   (multi-battle)
 *   /damage-calculator/             → damage-calculator (manual)
 *   /damage-calculator/benchmarks/  → damage-calculator (benchmarks)
 *
 * The query string only carries UI state (`phase`, `mode=damage`, …). Legacy
 * `.html` pages still resolve through `body[data-page]` + query string as a
 * transition fallback. Navigation between pages is a normal browser navigation
 * via navigation.js (`buildPageUrl` / `navigateTo`).
 */

const PAGE_NAMES = ['home', 'events', 'stages', 'battles', 'enemies', 'damage-calculator'];

// ── Scroll memory (per history entry / URL) ─────────────────────────────────
const SCROLL_STORAGE_PREFIX = 'dokkan_scroll_';
const SCROLL_HISTORY_STATE_KEY = 'dokkanScrollEntry';
const SCROLL_RESTORE_TARGET_KEY = 'dokkan_scroll_restore_target';
let scrollMemoryInitialized = false;
let restoringScrollPosition = false;
let scrollSaveScheduled = false;

/** True when this history entry was already marked on a previous load. */
function hasScrollHistoryEntry() {
    try {
        return !!(typeof history !== 'undefined' && history
            && history.state && typeof history.state === 'object'
            && history.state[SCROLL_HISTORY_STATE_KEY]);
    } catch (error) {
        return false;
    }
}

/** Mark the current history entry so Back/Forward/Reload can be recognized. */
function markScrollHistoryEntry() {
    try {
        if (typeof history === 'undefined' || !history || typeof history.replaceState !== 'function') return;
        const current = (history.state && typeof history.state === 'object') ? history.state : {};
        if (current[SCROLL_HISTORY_STATE_KEY]) return;
        const next = Object.assign({}, current, { [SCROLL_HISTORY_STATE_KEY]: true });
        const href = (typeof window !== 'undefined' && window.location && window.location.href)
            ? window.location.href
            : undefined;
        history.replaceState(next, '', href);
    } catch (error) { /* ignore */ }
}

/** Build the per-page scroll storage key from a normalized pathname + query. */
function buildScrollStorageKey(pathname, search) {
    const normalizedPath = String(pathname || '/').replace(/\/index\.html$/i, '/') || '/';
    return `${SCROLL_STORAGE_PREFIX}${normalizedPath}${search || ''}`;
}

/** Normalized pathname + query used as the per-page scroll storage key. */
function getScrollPageKey() {
    try {
        const loc = (typeof window !== 'undefined' && window.location) ? window.location : {};
        return buildScrollStorageKey(loc.pathname || '/', loc.search || '');
    } catch (error) {
        return `${SCROLL_STORAGE_PREFIX}unknown`;
    }
}

/**
 * Resolve a same-origin internal href to its scroll storage key (strips hashes).
 * Used by breadcrumb / back-button links to request restoring the destination
 * page's previous scroll offset.
 * @param {string} href
 * @returns {string|null}
 */
function getScrollPageKeyForHref(href) {
    try {
        if (!href || href.startsWith('#') || /^mailto:/i.test(href) || /^javascript:/i.test(href)
            || /^(?:[a-z]+:)?\/\//i.test(href)) {
            return null;
        }
        const baseHref = (typeof window !== 'undefined' && window.location && window.location.href)
            ? window.location.href
            : '';
        let pathname = '';
        let search = '';
        if (baseHref && typeof URL === 'function') {
            const base = new URL(baseHref);
            const resolved = new URL(href, base);
            if (resolved.origin !== base.origin) return null;
            pathname = resolved.pathname;
            search = resolved.search;
        } else {
            const withoutHash = href.split('#')[0];
            const queryIndex = withoutHash.indexOf('?');
            const rawPath = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
            search = queryIndex >= 0 ? withoutHash.slice(queryIndex) : '';
            const currentPath = (typeof window !== 'undefined' && window.location && window.location.pathname)
                ? window.location.pathname
                : '/';
            if (rawPath.startsWith('/')) {
                pathname = rawPath;
            } else if (!rawPath) {
                pathname = currentPath;
            } else {
                const dir = currentPath.slice(0, currentPath.lastIndexOf('/') + 1) || '/';
                pathname = dir + rawPath;
            }
        }
        return buildScrollStorageKey(pathname, search);
    } catch (error) {
        return null;
    }
}

/** True for plain left clicks (no new-tab/download/modifier behaviour). */
function isPlainPrimaryClick(event) {
    if (!event) return true;
    if (typeof event.button === 'number' && event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    return true;
}

/** Breadcrumb links and in-page back buttons should restore the target scroll. */
function isScrollRestoreLink(anchor) {
    if (!anchor || typeof anchor.closest !== 'function') return false;
    try {
        return !!(anchor.closest('#breadcrumb, .breadcrumb, .back-button'));
    } catch (error) {
        return false;
    }
}

function shouldRequestScrollRestore(anchor, event) {
    if (!isPlainPrimaryClick(event)) return false;
    if (typeof anchor.getAttribute === 'function') {
        const target = anchor.getAttribute('target');
        if (target && String(target).toLowerCase() !== '_self') return false;
    }
    if (typeof anchor.hasAttribute === 'function' && anchor.hasAttribute('download')) return false;
    return isScrollRestoreLink(anchor);
}

/** Remember which page should restore its saved scroll offset on next load. */
function requestScrollRestoreForHref(href) {
    const targetKey = getScrollPageKeyForHref(href);
    if (!targetKey) return;
    try {
        if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem(SCROLL_RESTORE_TARGET_KEY, targetKey);
        }
    } catch (error) { /* storage may be unavailable */ }
}

/** Read and clear the pending internal-navigation restore target. */
function consumeScrollRestoreTarget() {
    try {
        if (typeof sessionStorage === 'undefined') return null;
        const targetKey = sessionStorage.getItem(SCROLL_RESTORE_TARGET_KEY);
        if (targetKey) sessionStorage.removeItem(SCROLL_RESTORE_TARGET_KEY);
        return targetKey || null;
    } catch (error) {
        return null;
    }
}

function getCurrentScrollY() {
    try {
        const winY = (typeof window !== 'undefined')
            ? Number(window.scrollY || window.pageYOffset || 0)
            : 0;
        if (winY > 0) return Math.max(0, Math.round(winY));
        const root = (typeof document !== 'undefined') ? document.documentElement : null;
        const body = (typeof document !== 'undefined') ? document.body : null;
        const rootY = root && typeof root.scrollTop === 'number' ? root.scrollTop : 0;
        const bodyY = body && typeof body.scrollTop === 'number' ? body.scrollTop : 0;
        return Math.max(0, Math.round(Math.max(rootY || 0, bodyY || 0)));
    } catch (error) {
        return 0;
    }
}

/** Persist the current page's scroll offset for a later browser Back/Forward. */
function saveScrollPosition() {
    if (restoringScrollPosition) return;
    try {
        if (typeof sessionStorage === 'undefined') return;
        sessionStorage.setItem(getScrollPageKey(), JSON.stringify({ y: getCurrentScrollY() }));
    } catch (error) { /* storage may be unavailable */ }
}

/** Saved scroll offset for the current URL, or null. */
function getSavedScrollPosition() {
    try {
        if (typeof sessionStorage === 'undefined') return null;
        const raw = sessionStorage.getItem(getScrollPageKey());
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        const y = (parsed && typeof parsed.y === 'number') ? parsed.y : Number(parsed);
        return Number.isFinite(y) && y >= 0 ? y : null;
    } catch (error) {
        return null;
    }
}

/** True when the current document was opened through browser Back/Forward. */
function isBackForwardNavigation() {
    if (hasScrollHistoryEntry()) return true;
    try {
        if (typeof performance !== 'undefined') {
            if (typeof performance.getEntriesByType === 'function') {
                const entries = performance.getEntriesByType('navigation');
                if (entries && entries.length) return entries[0].type === 'back_forward';
            }
            if (performance.navigation && typeof performance.navigation.type === 'number') {
                return performance.navigation.type === 2;
            }
        }
    } catch (error) { /* ignore */ }
    return false;
}

/**
 * Move keyboard focus to the document body (without scrolling) so arrow keys
 * and the usual browser shortcuts scroll immediately, even after Back/Forward.
 */
function focusPageForKeyboardScroll() {
    try {
        const active = (typeof document.activeElement !== 'undefined') ? document.activeElement : null;
        if (active && active !== document.body && active.tagName
            && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) {
            return;
        }
        const body = document.body;
        if (!body) return;
        if (typeof body.setAttribute === 'function') body.setAttribute('tabindex', '-1');
        if (typeof body.focus === 'function') {
            try { body.focus({ preventScroll: true }); }
            catch (error) { body.focus(); }
        }
    } catch (error) { /* ignore */ }
}

/** Instant scroll (no smooth animation) for restoring a saved offset. */
function applyInstantScroll(target) {
    const root = document.documentElement;
    const body = document.body;
    const previousRootBehavior = root && root.style ? root.style.scrollBehavior : '';
    const previousBodyBehavior = body && body.style ? body.style.scrollBehavior : '';
    if (root && root.style) root.style.scrollBehavior = 'auto';
    if (body && body.style) body.style.scrollBehavior = 'auto';
    try {
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
            try { window.scrollTo({ top: target, left: 0, behavior: 'instant' }); }
            catch (error) {
                try { window.scrollTo({ top: target, left: 0, behavior: 'auto' }); }
                catch (fallbackError) { window.scrollTo(0, target); }
            }
        }
        // If the browser scrolls body/documentElement instead of window (or
        // ignored scrollTo), set the actual scrolling element directly.
        if (Math.abs(getCurrentScrollY() - target) > 2) {
            if (root && typeof root.scrollTop === 'number') root.scrollTop = target;
            if (body && typeof body.scrollTop === 'number') body.scrollTop = target;
        }
    } finally {
        if (root && root.style) root.style.scrollBehavior = previousRootBehavior;
        if (body && body.style) body.style.scrollBehavior = previousBodyBehavior;
    }
}

/**
 * Restore the saved offset when coming back through browser history. Retries
 * briefly while dynamic content/layout settles, then focuses the page body so
 * keyboard scrolling works right away.
 * @param {boolean} [force] - Restore even if navigation type is not back_forward
 * @returns {boolean} Whether a saved position was restored
 */
function restoreScrollPositionIfNeeded(force = false) {
    const pendingTarget = consumeScrollRestoreTarget();
    const fromInternalBackLink = pendingTarget !== null && pendingTarget === getScrollPageKey();
    if (!force && !isBackForwardNavigation() && !fromInternalBackLink) return false;
    const target = getSavedScrollPosition();
    if (target === null) return false;

    restoringScrollPosition = true;
    let attempts = 0;
    const maxAttempts = 60;

    const finish = () => {
        restoringScrollPosition = false;
        focusPageForKeyboardScroll();
        // Focusing shouldn't move the page, but re-apply if a browser ignored
        // preventScroll so the restored position always wins.
        if (Math.abs(getCurrentScrollY() - target) > 2 && target > 0) {
            restoringScrollPosition = true;
            applyInstantScroll(target);
            restoringScrollPosition = false;
        }
    };

    const tryRestore = () => {
        applyInstantScroll(target);
        if (Math.abs(getCurrentScrollY() - target) <= 2 || target <= 0) {
            finish();
            return;
        }
        attempts++;
        if (attempts >= maxAttempts) {
            finish();
            return;
        }
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(tryRestore);
        else if (typeof setTimeout === 'function') setTimeout(tryRestore, 50);
        else finish();
    };

    tryRestore();

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('load', () => {
            restoringScrollPosition = true;
            applyInstantScroll(target);
            restoringScrollPosition = false;
            focusPageForKeyboardScroll();
            if (Math.abs(getCurrentScrollY() - target) > 2 && target > 0) {
                restoringScrollPosition = true;
                applyInstantScroll(target);
                restoringScrollPosition = false;
            }
        }, { once: true });
    }
    return true;
}

/** Attach scroll listeners once per page load. */
function initScrollMemory() {
    if (scrollMemoryInitialized) return;
    scrollMemoryInitialized = true;

    try {
        if (typeof history !== 'undefined' && history && 'scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
    } catch (error) { /* ignore */ }

    const scheduleScrollSave = () => {
        if (restoringScrollPosition || scrollSaveScheduled) return;
        scrollSaveScheduled = true;
        const flush = () => {
            scrollSaveScheduled = false;
            saveScrollPosition();
        };
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(flush);
        else flush();
    };

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('scroll', scheduleScrollSave, { passive: true });
        window.addEventListener('pagehide', saveScrollPosition);
        window.addEventListener('beforeunload', saveScrollPosition);
    }

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        // Capture scroll events from body/documentElement scroll containers too.
        document.addEventListener('scroll', scheduleScrollSave, { capture: true, passive: true });
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') saveScrollPosition();
        });
        // Capture the scroll offset as soon as an internal link is clicked.
        document.addEventListener('click', (event) => {
            const target = event && event.target;
            const anchor = target && typeof target.closest === 'function'
                ? target.closest('a[href]')
                : null;
            if (!anchor || typeof anchor.getAttribute !== 'function') return;
            const href = anchor.getAttribute('href') || '';
            if (!href || href.startsWith('#') || /^(?:[a-z]+:)?\/\//i.test(href) || /^mailto:/i.test(href)) return;
            saveScrollPosition();
            if (shouldRequestScrollRestore(anchor, event)) {
                requestScrollRestoreForHref(href);
            }
        }, true);
    }
}

/** Read the page name declared on <body data-page="...">. */
function getCurrentPageName() {
    const body = document.body;
    if (body && body.dataset && body.dataset.page) return body.dataset.page;
    if (body && typeof body.getAttribute === 'function') {
        const attr = body.getAttribute('data-page');
        if (attr) return attr;
    }
    return 'home';
}

/** Decode a single pathname segment without throwing on malformed URLs. */
function decodeRouteSegment(segment) {
    try { return decodeURIComponent(segment); } catch (error) { return segment; }
}

/**
 * Parse a clean public pathname into a page descriptor.
 * Returns null for legacy `.html` pages / unknown paths so the caller can fall
 * back to `body[data-page]` + query string.
 *
 * @param {string} pathname
 * @returns {{page: string, params: Object, clean: boolean, stageRoute?: boolean}|null}
 */
function parseCleanRoute(pathname) {
    if (typeof pathname !== 'string' || !pathname) return null;
    let path = pathname.split('?')[0].split('#')[0];
    path = path.replace(/\/index\.html$/i, '/');
    if (path === '/' || path === '') return { page: 'home', params: {}, clean: true };
    if (!path.startsWith('/')) return null;

    const segments = path.split('/').filter(Boolean).map(decodeRouteSegment);
    if (!segments.length) return { page: 'home', params: {}, clean: true };

    if (segments[0] === 'events') {
        if (segments.length === 1) return { page: 'events', params: {}, clean: true };
        if (segments.length === 2) {
            return { page: 'stages', params: { event: segments[1] }, clean: true };
        }
        if (segments.length === 3) {
            return {
                page: 'battles',
                params: { event: segments[1], stage: segments[2] },
                clean: true,
                stageRoute: true,
            };
        }
        if (segments.length === 4) {
            return {
                page: 'enemies',
                params: { event: segments[1], stage: segments[2], battle: segments[3] },
                clean: true,
            };
        }
        return null;
    }

    if (segments[0] === 'damage-calculator') {
        if (segments.length === 1) {
            return { page: 'damage-calculator', params: { mode: 'manual' }, clean: true };
        }
        if (segments.length === 2 && segments[1] === 'benchmarks') {
            return { page: 'damage-calculator', params: { mode: 'benchmarks' }, clean: true };
        }
        return null;
    }

    return null;
}

/**
 * Resolve the current route from the browser URL. Clean pathnames take
 * precedence; legacy `.html` pages keep working through body[data-page] + query.
 * Single-battle stage routes resolve directly to the enemies view; an explicit
 * single-battle segment is canonicalized back to the stage URL.
 */
function resolveCurrentRoute() {
    const loc = (typeof window !== 'undefined' && window.location) ? window.location : {};
    const pathname = loc.pathname;
    const search = loc.search || '';
    const queryParams = parseQueryString(search);
    const clean = parseCleanRoute(pathname);

    if (!clean) {
        return {
            page: getCurrentPageName(),
            params: queryParams,
            clean: false,
            stageRoute: false,
            canonicalUrl: null,
        };
    }

    const params = {};
    Object.keys(queryParams).forEach(key => {
        // Path identity is authoritative on clean routes.
        if (key === 'event' || key === 'stage' || key === 'battle') return;
        params[key] = queryParams[key];
    });
    Object.assign(params, clean.params);

    const route = {
        page: clean.page,
        params,
        clean: true,
        stageRoute: !!clean.stageRoute,
        canonicalUrl: null,
    };

    if (route.stageRoute) {
        const stage = findStageForRoute(params.event, params.stage);
        const battles = stage ? getStageBattles(stage) : [];
        if (battles.length === 1) {
            // Single-battle stages show their phase/enemy view at the stage URL.
            route.page = 'enemies';
            route.params.battle = battles[0].id;
        }
    }

    if (clean.params.battle) {
        const stage = findStageForRoute(clean.params.event, clean.params.stage);
        const battles = stage ? getStageBattles(stage) : [];
        if (battles.length === 1 && String(battles[0].id) === String(clean.params.battle)) {
            // /events/e/s/<single-battle-id>/ canonicalizes to /events/e/s/
            route.canonicalUrl = buildPageUrl('enemies', clean.params.event, clean.params.stage, null, params.phase);
        }
    }

    return route;
}

/** Resolve the event/stage/battle for the current page and report missing data. */
function resolvePageContext(page, params) {
    const eventId = params.event || null;
    const stageId = params.stage || null;
    const battleId = params.battle || null;
    const phaseId = params.phase || null;
    const event = eventId ? (gameData.events || []).find(e => String(e.id) === String(eventId)) : null;
    const stage = event && stageId ? (event.stages || []).find(s => String(s.id) === String(stageId)) : null;
    const battles = stage ? getStageBattles(stage) : [];
    const battle = stage ? (battles.find(b => String(b.id) === String(battleId)) || (battles.length === 1 ? battles[0] : null)) : null;
    return { eventId, stageId, battleId, phaseId, event, stage, stageBattles: battles, battle };
}

/** Friendly fallback when an URL points to missing/incomplete data. */
function renderPageProblem(container, message) {
    const box = document.createElement('div');
    box.className = 'page-error';
    const text = document.createElement('p');
    text.textContent = message;
    const link = document.createElement('a');
    link.className = 'back-button';
    link.href = buildPageUrl('home');
    link.textContent = '← Back to home';
    box.appendChild(text);
    box.appendChild(link);
    container.appendChild(box);
}

/**
 * Render the current page inside #content.
 * @param {string} page - Page name (see PAGE_NAMES)
 * @param {Object} params - Parsed query string ({ event, stage, battle, phase, mode })
 */
function renderCurrentPage(page, params = {}, routeMeta = {}) {
    let safePage = PAGE_NAMES.includes(page) ? page : 'events';
    let context = resolvePageContext(safePage, params);
    if (routeMeta && routeMeta.stageRoute && safePage === 'battles'
        && context.stage && context.stageBattles.length === 1) {
        safePage = 'enemies';
        context = resolvePageContext(safePage, params);
    }

    const requestedDcMode = (params.mode === 'benchmarks' || params.mode === 'manual') ? params.mode : null;
    const dcInitialMode = safePage === 'damage-calculator'
        ? (requestedDcMode || (typeof damageCalculatorSession !== 'undefined' && damageCalculatorSession.mode
            ? damageCalculatorSession.mode : 'manual'))
        : null;
    NavigationState.update({
        currentPage: safePage,
        currentEventId: context.eventId,
        currentStageId: context.stageId,
        currentBattleId: context.battle ? context.battle.id : context.battleId,
        currentPhaseId: context.phaseId,
        currentDcMode: dcInitialMode,
        currentSearch: readStoredSearch(),
    });
    const enemiesInitialMode = (safePage === 'enemies' && params.mode === 'damage') ? 'damage' : 'atk';
    AppConfig.clearLiveTimers();
    AppConfig.currentDamageResultsSection = null;
    AppConfig.currentCharInputsSection = null;
    if (safePage !== 'enemies') AppConfig.setMode('atk');

    updateBreadcrumb();

    const contentDiv = AppConfig.getContentContainer();
    if (!contentDiv) {
        console.error('Content container not found in DOM');
        return null;
    }

    const pageContent = document.createElement('div');
    pageContent.className = AppConfig.cssClasses.pageContent;

    switch (safePage) {
        case 'home':
            showHomePage(pageContent);
            break;
        case 'events':
            showEventsPage(pageContent);
            break;
        case 'stages':
            if (!context.event) renderPageProblem(pageContent, "We couldn't find that event. Pick one from the home page.");
            else showStagesPage(pageContent, context.event.id);
            break;
        case 'battles':
            if (!context.event || !context.stage) renderPageProblem(pageContent, "We couldn't find that stage. Pick an event and stage again.");
            else showBattlesPage(pageContent, context.event.id, context.stage.id);
            break;
        case 'enemies':
            if (!context.event || !context.stage || !context.battle) renderPageProblem(pageContent, "We couldn't find that battle. Pick an event, stage and battle again.");
            else showEnemiesPage(pageContent, context.event.id, context.stage.id, context.battle.id, context.phaseId,
                { mode: enemiesInitialMode });
            break;
        case 'damage-calculator': {
            showDamageCalculatorPage(pageContent, dcInitialMode || 'manual');
            break;
        }
    }

    contentDiv.innerHTML = '';
    contentDiv.appendChild(pageContent);

    if (safePage === 'enemies') {
        AppConfig.setMode(enemiesInitialMode);
        // showEnemiesPage() renders into a detached pageContent, so the card
        // widths are only measurable now that it is in the document. Re-sync
        // after insertion, next paint, and full load (non-blocking CSS/fonts).
        if (typeof syncPhaseContentWidth === 'function') {
            const syncAfterLayout = () => {
                const mounted = !document.body
                    || typeof document.body.contains !== 'function'
                    || document.body.contains(pageContent);
                if (mounted) syncPhaseContentWidth(pageContent);
            };
            syncAfterLayout();
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => {
                    syncAfterLayout();
                    requestAnimationFrame(syncAfterLayout);
                });
            }
            if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
                window.addEventListener('load', syncAfterLayout, { once: true });
            }
        }
    }
    return pageContent;
}

/** Entry point: resolve the clean pathname (or legacy body[data-page] + query) and render the page. */
function bootstrapPage() {
    const route = resolveCurrentRoute();
    if (route.canonicalUrl && typeof replaceCurrentUrl === 'function') {
        const loc = (typeof window !== 'undefined' && window.location) ? window.location : {};
        const currentUrl = `${loc.pathname || ''}${loc.search || ''}`;
        if (route.canonicalUrl !== currentUrl) replaceCurrentUrl(route.canonicalUrl);
    }
    renderCurrentPage(route.page, route.params, route);

    initScrollMemory();
    const restored = restoreScrollPositionIfNeeded();
    markScrollHistoryEntry();
    if (!restored) focusPageForKeyboardScroll();

    // Setup character input listeners (safe when the page has no character panel)
    setTimeout(() => {
        if (typeof setupCharacterInputListeners === 'function') setupCharacterInputListeners();
    }, 100);
}

document.addEventListener('DOMContentLoaded', bootstrapPage);

// Bfcache restores don't re-run DOMContentLoaded: re-apply memory + focus.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pageshow', (event) => {
        if (event && event.persisted) {
            initScrollMemory();
            restoreScrollPositionIfNeeded(true);
            focusPageForKeyboardScroll();
        }
    });
}