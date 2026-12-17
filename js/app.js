/**
 * Application bootstrap (multi-page app).
 *
 * Every HTML page loads the same script chain and declares which page it is
 * via `<body data-page="...">`:
 *   index.html             → home              (landing: Browse events / Damage Calculator)
 *   events.html            → events            (event list)
 *   stages.html            → stages            (?event=ID)
 *   battles.html           → battles           (?event=ID&stage=ID)
 *   enemies.html           → enemies           (?event=ID&stage=ID&battle=ID[&phase=ID])
 *   damage-calculator.html → damage-calculator (?mode=manual|benchmarks)
 *
 * The query string identifies the selected event/stage/battle/phase, so every
 * page is linkable and survives a reload. Navigation between pages is a normal
 * browser navigation via navigation.js (`buildPageUrl` / `navigateTo`).
 */

const PAGE_NAMES = ['home', 'events', 'stages', 'battles', 'enemies', 'damage-calculator'];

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
function renderCurrentPage(page, params = {}) {
    const safePage = PAGE_NAMES.includes(page) ? page : 'events';
    const context = resolvePageContext(safePage, params);

    NavigationState.update({
        currentPage: safePage,
        currentEventId: context.eventId,
        currentStageId: context.stageId,
        currentBattleId: context.battle ? context.battle.id : context.battleId,
        currentPhaseId: context.phaseId,
        currentSearch: readStoredSearch(),
    });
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
            else showEnemiesPage(pageContent, context.event.id, context.stage.id, context.battle.id, context.phaseId);
            break;
        case 'damage-calculator': {
            const requestedMode = params.mode;
            const initialMode = (requestedMode === 'benchmarks' || requestedMode === 'manual')
                ? requestedMode
                : (typeof damageCalculatorSession !== 'undefined' && damageCalculatorSession.mode ? damageCalculatorSession.mode : 'manual');
            showDamageCalculatorPage(pageContent, initialMode);
            break;
        }
    }

    contentDiv.innerHTML = '';
    contentDiv.appendChild(pageContent);

    if (safePage === 'enemies') {
        AppConfig.setMode('atk');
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

/** Entry point: read body[data-page] + location.search and render the page. */
function bootstrapPage() {
    const search = (typeof window !== 'undefined' && window.location && window.location.search)
        ? window.location.search
        : '';
    const params = parseQueryString(search);
    renderCurrentPage(getCurrentPageName(), params);

    // Setup character input listeners (safe when the page has no character panel)
    setTimeout(() => {
        if (typeof setupCharacterInputListeners === 'function') setupCharacterInputListeners();
    }, 100);
}

document.addEventListener('DOMContentLoaded', bootstrapPage);