/**
 * Enemies Page Module
 *
 * The enemies/phase page: phase tabs, phase-wide inputs panel, enemy forms
 * (inputs + results + clipboard), defeated-enemies tray, per-phase input
 * snapshots and the phase-level "Enemy ATK / My Damage" calculator panel.
 *
 * Split out of navigation.js. Uses globals provided by the other classic
 * scripts at call time: AppConfig, calculator.js helpers (calculateATK,
 * calculateDamage, recalculatePhaseEnemies, collectEnemyInputValues, ...),
 * character-panel.js (renderCharacterInputs, CHARACTER_FIELDS),
 * utilities.js (ClipboardOps) and navigation.js (getStageBattles,
 * buildPageUrl, replaceCurrentUrl, NavigationState).
 */
/**
 * Renders the enemies page with optional phase selection dropdown
 * Displays enemy ATK calculation forms; dropdown only shown for multi-phase battles
 * @param {HTMLElement} container - DOM element to render enemies into
 * @param {string} eventId - ID of selected event
 * @param {string} stageId - ID of selected stage
 * @param {string} battleId - ID of selected battle
 */
function showEnemiesPage(container, eventId, stageId, battleId, phaseId = null, navigationOptions = null) {
    const event = gameData.events.find(e => e.id === eventId);
    const stage = event?.stages.find(s => s.id === stageId);
    if (!stage) return;

    const battles = getStageBattles(stage);
    const battle = battles.find(b => b.id === battleId) || battles[0]; // fallback
    if (!battle) return;

    const singleBattle = battles.length === 1;   // ← flag for single battle
    const initialMode = navigationOptions && navigationOptions.mode === 'damage' ? 'damage' : 'atk';
    const modeUrlOptions = () => (AppConfig.getMode() === 'damage' ? { mode: 'damage' } : null);
    let activePhaseId = phaseId;

    // Clear the container first
    container.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'page-header';
    const title = document.createElement('h1');
    title.className = 'page-title';
    // Same hierarchy as the static SEO page: the boss/stage is the H1,
    // the event name is supporting context in the subtitle.
    title.textContent = singleBattle ? stage.name : (battle.name || stage.name);
    const subtitle = document.createElement('p');
    subtitle.className = 'page-subtitle';
    const phaseTotal = (battle.phases || []).length;
    subtitle.textContent = singleBattle
        ? `${event.name} · 1 battle · ${phaseTotal} phase${phaseTotal === 1 ? '' : 's'}`
        : `${event.name} · ${stage.name} · ${phaseTotal} phase${phaseTotal === 1 ? '' : 's'}`;
    header.appendChild(title);
    header.appendChild(subtitle);
    container.appendChild(header);

    // Data trust block: default-scenario note + "Report wrong data" link
    // (the /report/ page carries the single static Netlify Form).
    const calcNote = document.createElement('p');
    calcNote.className = 'calc-note';
    calcNote.textContent = 'ATK values are calculated at the default scenario inputs — change the inputs to update every attack.';
    container.appendChild(calcNote);

    const reportLine = document.createElement('p');
    reportLine.className = 'report-data';
    const reportLink = document.createElement('a');
    const pagePath = (typeof location !== 'undefined' && location && location.pathname) ? location.pathname : '/';
    reportLink.href = `/report/?page=${encodeURIComponent(pagePath)}&boss=${encodeURIComponent(title.textContent || '')}`;
    reportLink.textContent = 'Report wrong data';
    reportLine.appendChild(reportLink);
    container.appendChild(reportLine);

    const backButton = document.createElement('a');
    backButton.className = 'back-button';
    backButton.href = singleBattle
        ? buildPageUrl('stages', eventId)
        : buildPageUrl('battles', eventId, stageId);
    backButton.textContent = singleBattle ? '← Back to Stages' : '← Back to Battles';
    container.appendChild(backButton);

    // Create phase-level damage calculator (mode toggle + character inputs)
    // damageResultsSection is appended after enemyFormsContainer so the flow is:
    //   set character → fill enemy inputs → see damage results at bottom
    const withCharState = url => (typeof withCharacterQuery === 'function' ? withCharacterQuery(url) : url);
    const { damageResultsSection, charInputsSection } = createPhaseDamageCalculator(container, (mode) => {
        if (!activePhaseId && phaseId) activePhaseId = phaseId;
        replaceCurrentUrl(withCharState(buildPageUrl('enemies', eventId, stageId, battle.id, activePhaseId,
            mode === 'damage' ? { mode: 'damage' } : null)));
    }, initialMode, {
        getShareUrl: () => withCharState(buildPageUrl(
            'enemies', eventId, stageId, battle.id,
            activePhaseId || phaseId || (battle.phases[0] && battle.phases[0].id),
            { mode: 'damage' }
        )),
    });

    // Shareable character state: apply c_* params from the URL on load and keep
    // the address bar in sync while the character fields are edited.
    if (typeof applyCharacterQueryFromSearch === 'function' && applyCharacterQueryFromSearch()) {
        if (charInputsSection && typeof showSharedCharacterNotice === 'function') {
            showSharedCharacterNotice(charInputsSection);
        }
    }
    if (charInputsSection && typeof withCharacterQuery === 'function') {
        const syncCharUrl = (typeof debounce === 'function' ? debounce : (fn => fn))(() => {
            replaceCurrentUrl(withCharState(buildPageUrl('enemies', eventId, stageId, battle.id, activePhaseId,
                AppConfig.getMode() === 'damage' ? { mode: 'damage' } : null)));
        }, 400);
        charInputsSection.addEventListener('input', syncCharUrl);
        charInputsSection.addEventListener('change', syncCharUrl);
    }

    // Create phase selection tabs (single row layout)
    const enemyFormsContainer = document.createElement('div');
    enemyFormsContainer.id = 'enemy-forms-container';
    enemyFormsContainer.setAttribute('role', 'tabpanel');
    if (battle.phases.length > 1) {
        enemyFormsContainer.setAttribute('aria-labelledby', `phase-tab-${(phaseId || (battle.phases[0] && battle.phases[0].id))}`);
    }

    // Create phase header container with tabs and buttons
    const phaseTabsContainer = document.createElement('div');
    phaseTabsContainer.className = 'phase-tabs-container';

    if (battle.phases.length > 1) {
        // Multi-phase: show all phase tabs in single centered row
        const phasesRow = document.createElement('div');
        phasesRow.className = 'phases-row';
        phasesRow.setAttribute('role', 'tablist');
        phasesRow.setAttribute('aria-label', 'Battle phases');
        
        battle.phases.forEach((phase, index) => {
            const tab = document.createElement('button');
            tab.className = `phase-tab ${index === 0 ? 'active' : ''}`;
            tab.setAttribute('role', 'tab');
            tab.id = `phase-tab-${phase.id}`;
            tab.setAttribute('aria-controls', 'enemy-forms-container');
            const phaseNumber = index + 1;
            tab.textContent = `Phase ${phaseNumber}`;
            tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
            tab.tabIndex = index === 0 ? 0 : -1;   // roving tabindex: only the active tab is in the tab order
            tab.dataset.phaseId = phase.id;

            // WAI-ARIA tabs pattern: ArrowLeft/ArrowRight cycle, Home/End jump.
            tab.addEventListener('keydown', (event) => {
                const key = event && event.key;
                if (!key || ['ArrowRight', 'ArrowLeft', 'Home', 'End'].indexOf(key) === -1) return;
                if (typeof event.preventDefault === 'function') event.preventDefault();
                const tabs = Array.from(phasesRow.children || []);
                const currentIndex = tabs.indexOf(tab);
                let nextIndex = currentIndex;
                if (key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
                else if (key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                else if (key === 'Home') nextIndex = 0;
                else if (key === 'End') nextIndex = tabs.length - 1;
                const nextTab = tabs[nextIndex];
                if (nextTab && nextTab !== tab) {
                    if (typeof nextTab.focus === 'function') nextTab.focus();
                    if (typeof nextTab.click === 'function') nextTab.click();
                }
            });
            
            tab.addEventListener('click', () => {
                // Capture current phase inputs before switching
                const currentActiveTab = document.querySelector('.phase-tab.active');
                if (currentActiveTab && currentActiveTab.dataset.phaseId) {
                    const currentPhaseId = currentActiveTab.dataset.phaseId;
                    const formsContainer = document.getElementById('enemy-forms-container');
                    if (formsContainer) {
                        const currentPhaseSnapshot = capturePhaseInputValues(null);
                        rememberPhaseInputSnapshot(currentPhaseId, currentPhaseSnapshot);
                    }
                }

                // Update active tab (visual + roving tabindex)
                document.querySelectorAll('.phase-tab').forEach(t => {
                    t.classList.remove('active');
                    t.setAttribute('aria-selected', 'false');
                    t.tabIndex = -1;
                });
                tab.classList.add('active');
                tab.setAttribute('aria-selected', 'true');
                tab.tabIndex = 0;
                const tabPanel = document.getElementById('enemy-forms-container');
                if (tabPanel) tabPanel.setAttribute('aria-labelledby', `phase-tab-${phase.id}`);

                // Keep the phase in the URL so reloads/shared links reopen it
                activePhaseId = phase.id;
                NavigationState.update({ currentPhaseId: phase.id });
                replaceCurrentUrl(typeof withCharacterQuery === 'function'
                    ? withCharacterQuery(buildPageUrl('enemies', eventId, stageId, battle.id, phase.id, modeUrlOptions()))
                    : buildPageUrl('enemies', eventId, stageId, battle.id, phase.id, modeUrlOptions()));
                
                // Update content with smooth animation
                const formsContainer = document.getElementById('enemy-forms-container');
                
                if (formsContainer) {
                    // Simple fade-out, update, fade-in sequence
                    formsContainer.style.opacity = '0';
                    formsContainer.style.transition = 'opacity 0.25s ease-out';
                    
                    // Update content after fade starts (page timer: cancelled on navigation)
                    AppConfig.setLiveTimeout(() => {
                        displayEnemiesForPhase(formsContainer, phase, battle.phases.length);

                        // Restore previously saved inputs for this phase
                        const savedSnapshot = readPhaseInputSnapshot(phase.id);
                        if (Object.keys(savedSnapshot).length > 0) {
                            restorePhaseInputValues(phase, savedSnapshot);
                        }

                        // Fade back in
                        formsContainer.style.opacity = '1';
                        formsContainer.style.transition = 'opacity 0.35s ease-in';
                    }, 130);

                    // Clean up inline styles after animation completes
                    AppConfig.setLiveTimeout(() => {
                        formsContainer.style.transition = '';
                        formsContainer.style.opacity = '';
                    }, 500);
                }
            });
            
            phasesRow.appendChild(tab);
        });
        

        phaseTabsContainer.appendChild(phasesRow);
    }

    if (battle.phases.length > 1) {
        container.appendChild(phaseTabsContainer);
        // Deep-linked My Damage view starts with phase tabs hidden (they are
        // only relevant to Enemy ATK mode).
        if (initialMode === 'damage') phaseTabsContainer.style.display = 'none';
    }
    container.appendChild(enemyFormsContainer);
    container.appendChild(damageResultsSection);

    // Display enemies for the first phase by default
    if (battle.phases.length > 0) {
        const initialPhase = battle.phases.find(phase => phase.id === phaseId) || battle.phases[0];
        activePhaseId = initialPhase.id;
        NavigationState.update({ currentPhaseId: initialPhase.id });
        displayEnemiesForPhase(enemyFormsContainer, initialPhase, battle.phases.length);
        replaceCurrentUrl(typeof withCharacterQuery === 'function'
            ? withCharacterQuery(buildPageUrl('enemies', eventId, stageId, battle.id, initialPhase.id, modeUrlOptions()))
            : buildPageUrl('enemies', eventId, stageId, battle.id, initialPhase.id, modeUrlOptions()));
        if (phaseId && initialPhase.id !== battle.phases[0].id) {
            phaseTabsContainer.querySelectorAll('.phase-tab').forEach(tab => {
                const active = tab.dataset.phaseId === initialPhase.id;
                tab.classList.toggle('active', active);
                tab.setAttribute('aria-selected', active ? 'true' : 'false');
                tab.tabIndex = active ? 0 : -1;
            });
        }
    }

    // Keep the info banner / phase tabs / phase-wide panel aligned with the
    // visible enemy cards (1 enemy → narrow, 2 enemies → two cards wide, …).
    syncPhaseContentWidth(enemyFormsContainer);
    if (typeof MutationObserver === 'function') {
        const observer = new MutationObserver(() => syncPhaseContentWidth(enemyFormsContainer));
        observer.observe(enemyFormsContainer, { childList: true });
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', () => syncPhaseContentWidth(enemyFormsContainer));
    }
}

/**
 * Align the info banner, phase tabs, and phase-wide inputs panel with the
 * actual width of the rendered enemy cards. Stores `--phase-content-width` on
 * the page root so CSS can size those siblings consistently; removed when the
 * enemy forms are hidden (My Damage mode) or layout info is unavailable.
 * @param {HTMLElement} container - `#enemy-forms-container` or a page root
 */
function syncPhaseContentWidth(container) {
    if (!container) return;
    const formsContainer = container.id === 'enemy-forms-container'
        ? container
        : (typeof container.querySelector === 'function'
            ? container.querySelector('#enemy-forms-container')
            : null);
    if (!formsContainer) return;
    const host = formsContainer.parentElement || formsContainer;
    if (!host || !host.style || typeof host.style.setProperty !== 'function') return;

    if (formsContainer.style.display === 'none') {
        host.style.removeProperty('--phase-content-width');
        return;
    }

    const cards = Array.from(formsContainer.children || []).filter(el => {
        const cls = el && typeof el.className === 'string' ? el.className.split(/\s+/) : [];
        return cls.includes('enemy-form') && !cls.includes('phase-inputs-panel');
    });

    let left = Infinity;
    let right = -Infinity;
    cards.forEach(card => {
        if (typeof card.getBoundingClientRect !== 'function') return;
        const rect = card.getBoundingClientRect();
        if (!rect || !rect.width) return;
        left = Math.min(left, rect.left);
        right = Math.max(right, rect.right);
    });

    if (!isFinite(left) || !isFinite(right) || right <= left) {
        host.style.removeProperty('--phase-content-width');
        return;
    }
    host.style.setProperty('--phase-content-width', `${Math.round(right - left)}px`);
}

/**
 * Renders enemy ATK calculation forms for a specific phase
 * Creates input fields and output containers based on enemy definitions
 * Only shows phase title if there are multiple phases in the battle
 * @param {HTMLElement} container - DOM element to render enemies into
 * @param {Object} phase - Phase object containing array of enemies
 * @param {number} totalPhases - Total number of phases (determines if title is shown)
 */
function displayEnemiesForPhase(container, phase, totalPhases = 1) {
    if (!container) {
        console.error('displayEnemiesForPhase: container is required');
        return;
    }

    if (!phase || !Array.isArray(phase.enemies)) {
        console.warn('displayEnemiesForPhase: phase or phase.enemies is missing/invalid');
        return;
    }

    // Clear previous content
    container.innerHTML = '';

    // Fresh phase render: drop the cached strongest-hit bounds of this phase.
    if (Array.isArray(phase.enemies) && typeof phaseDamageUpperBounds !== 'undefined') {
        phase.enemies.forEach(enemy => {
            if (enemy && enemy.id && typeof deleteEnemyDamageBound === 'function') deleteEnemyDamageBound(enemy.id);
            else if (enemy && enemy.id) delete phaseDamageUpperBounds[enemy.id];
        });
    }

    // Clear the shared damage results panel so stale enemy blocks don't linger
    const sharedDamageResults = document.getElementById('damage-results-section')
        || AppConfig.currentDamageResultsSection;
    if (sharedDamageResults) {
        const titleEl = sharedDamageResults.querySelector('p');
        sharedDamageResults.innerHTML = '';
        if (titleEl) sharedDamageResults.appendChild(titleEl);
        // Re-hide until new results are written
        sharedDamageResults.style.display = 'none';
    }

    // Defeated-enemies tray: resurrect UI for enemies removed via their ✕ button
    if (getDefeatedEnemyIds(phase.id).length > 0) {
        container.appendChild(createDefeatedTray(phase));
    }

    // Phase-wide inputs panel (shared by every enemy of this phase)
    if (Array.isArray(phase.globalInputs) && phase.globalInputs.length > 0) {
        container.appendChild(createPhaseInputsPanel(phase));
    }

    // Render each enemy in the phase (defeated ones are removed from the page)
    phase.enemies.forEach(enemy => {
        if (!enemy.id) {
            console.warn('displayEnemiesForPhase: skipping enemy without id');
            return;
        }

        if (isEnemyDefeated(phase.id, enemy.id)) return;

        createEnemyForm(container, enemy, phase);
    });

    // Attach character input listeners (safe even when panel is detached)
    setupCharacterInputListeners();

    // In damage mode the enemy forms are hidden — keep that state after phase switch
    const formsContainer = container;
    if (AppConfig.getMode() === 'damage') {
        formsContainer.style.display = 'none';
        const phaseTabsEl = document.querySelector('.phase-tabs-container');
        if (phaseTabsEl) phaseTabsEl.style.display = 'none';
    } else {
        formsContainer.style.display = '';
    }
    syncPhaseContentWidth(container);
}

/**
 * Create the phase-wide inputs panel: inputs shared by every enemy of a phase.
 * Rendered once above the enemy forms. Element ids are namespaced by the phase
 * id ("${phase.id}_${input.id}") so they never collide with enemy inputs; the
 * calculator merges their values into every enemy's inputs automatically.
 * Changing any of them recalculates the whole phase.
 * @param {Object} phase - Phase data object with a globalInputs array
 * @returns {HTMLElement} The panel element
 */
function createPhaseInputsPanel(phase) {
    const panel = document.createElement('div');
    panel.className = 'enemy-form phase-inputs-panel';
    panel.id = `phase-inputs-${phase.id}`;

    const heading = document.createElement('h4');
    heading.className = 'phase-inputs-title';
    heading.textContent = '⚙️ Phase-wide inputs';
    panel.appendChild(heading);

    const note = document.createElement('p');
    note.className = 'phase-inputs-note';
    note.textContent = 'Shared by every enemy in this phase — set once.';
    panel.appendChild(note);

    const formGroup = document.createElement('div');
    formGroup.className = 'phase-inputs-group';
    (phase.globalInputs || []).forEach(input => {
        const inputElement = createInputField(phase.id, input, () => recalculatePhaseEnemies(phase));
        if (inputElement) {
            formGroup.appendChild(inputElement);
        }
    });
    panel.appendChild(formGroup);

    return panel;
}

// Per-phase snapshots of the last known input values — they let a resurrected
// enemy (or a phase tab switch) restore the values the user had typed.
// Persisted in sessionStorage so they also survive a reload in the same session.
const PHASE_SNAPSHOT_KEY_PREFIX = 'dokkan_phase_inputs_';

/**
 * Read the stored snapshot of a phase.
 * @param {string} phaseId
 * @returns {Object} id → { type, value } (empty object when none)
 */
function readPhaseInputSnapshot(phaseId) {
    try {
        const raw = sessionStorage.getItem(PHASE_SNAPSHOT_KEY_PREFIX + phaseId);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
        return {};
    }
}

function rememberPhaseInputSnapshot(phaseId, snapshot) {
    if (!snapshot) return;
    const merged = { ...readPhaseInputSnapshot(phaseId), ...snapshot };
    try {
        sessionStorage.setItem(PHASE_SNAPSHOT_KEY_PREFIX + phaseId, JSON.stringify(merged));
    } catch (error) { /* ignore storage errors */ }
}

function mergedPhaseSnapshot(phaseId, fresh) {
    return { ...readPhaseInputSnapshot(phaseId), ...(fresh || {}) };
}

/**
 * Snapshot the current values of every rendered input of the phase (enemy
 * inputs + phase-wide inputs), keyed by DOM element id — used so that
 * defeat/resurrect re-renders keep the user's typed values instead of
 * resetting them to defaults.
 * @param {Object} phase - Phase data object
 * @returns {Object} id → { type, value } (value is a string, or a boolean for checkboxes)
 */
function capturePhaseInputValues(phase) {
    const snapshot = {};
    const container = document.getElementById('enemy-forms-container');
    if (!container) return snapshot;
    container.querySelectorAll('input').forEach(el => {
        if (!el.id) return;
        snapshot[el.id] = { type: el.type, value: el.type === 'checkbox' ? el.checked : el.value };
    });
    return snapshot;
}

/**
 * Re-apply a snapshot taken by capturePhaseInputValues after a
 * defeat/resurrect re-render, then recalculate the phase — every enemy's
 * current input values (including the defeated/resurrected one's) are
 * preserved. Checkboxes get a change event so their toggle visuals re-sync.
 * @param {Object} phase - Phase data object
 * @param {Object} snapshot - id → { type, value }
 */
function restorePhaseInputValues(phase, snapshot, scope = null) {
    if (!snapshot) return;
    Object.keys(snapshot).forEach(id => {
        const el = (scope && scope.querySelector(`[id="${id}"]`)) || document.getElementById(id);
        if (!el) return;
        const saved = snapshot[id];
        if (el.type === 'checkbox') {
            const changed = el.checked !== (saved.value === true);
            el.checked = saved.value === true;
            if (changed) el.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
            el.value = saved.value;
        }
    });
    recalculatePhaseEnemies(phase);
}

/**
 * Create the defeated-enemies tray: one chip per defeated enemy of the phase,
 * each with a ↺ resurrect button (in case of mistakes). Rendered above the
 * phase-wide inputs panel whenever at least one enemy is defeated.
 * @param {Object} phase - Phase data object
 * @returns {HTMLElement} The tray element
 */
function createDefeatedTray(phase) {
    const tray = document.createElement('div');
    tray.className = 'defeated-tray';

    const title = document.createElement('span');
    title.className = 'defeated-tray-title';
    title.textContent = '☠️ Defeated (resurrect):';
    tray.appendChild(title);

    getDefeatedEnemyIds(phase.id).forEach(id => {
        const enemy = (phase.enemies || []).find(e => String(e.id) === String(id));
        const chip = document.createElement('span');
        chip.className = 'defeated-chip';

        const name = document.createElement('span');
        name.textContent = enemy ? enemy.name : `Enemy ${id}`;
        chip.appendChild(name);

        const resurrectBtn = document.createElement('button');
        resurrectBtn.type = 'button';
        resurrectBtn.className = 'defeated-resurrect-btn';
        resurrectBtn.title = `Resurrect "${enemy ? enemy.name : id}"`;
        resurrectBtn.setAttribute('aria-label', resurrectBtn.title);
        resurrectBtn.addEventListener('click', () => {
            const fresh = capturePhaseInputValues(phase);
            resurrectEnemy(phase.id, id);
            const formsContainer = document.getElementById('enemy-forms-container');
            if (formsContainer) {
                displayEnemiesForPhase(formsContainer, phase);
                restorePhaseInputValues(phase, mergedPhaseSnapshot(phase.id, fresh));
            }
        });
        chip.appendChild(resurrectBtn);

        tray.appendChild(chip);
    });

    return tray;
}

/**
 * Create a single enemy form with inputs and results display
 * Extracted to reduce function complexity and improve maintainability
 * @param {HTMLElement} container - Parent container to append form to
 * @param {Object} enemy - Enemy data object
 * @param {Object} phase - Phase data object the enemy belongs to (used by the
 *        defeat button's per-phase state and re-render)
 */
function createEnemyForm(container, enemy, phase) {
    const enemyForm = document.createElement('div');
    enemyForm.className = 'enemy-form';
    enemyForm.id = AppConfig.idPatterns.enemy(enemy.id);
    applyEnemyTypeContainer(enemyForm, enemy);

    // Add enemy name heading (with the defeat ✕ button on the right).
    const nameHeading = document.createElement('div');
    nameHeading.className = 'enemy-form-head';

    const hasMultipleEnemies = Array.isArray(phase?.enemies) && phase.enemies.length > 1;
    if (hasMultipleEnemies) {
        const headingSpacer = document.createElement('span');
        headingSpacer.className = 'enemy-form-spacer';
        nameHeading.appendChild(headingSpacer);
    }

    const h4 = document.createElement('h4');
    h4.className = 'enemy-form-title';
    h4.textContent = enemy.name || 'Unknown Enemy';
    nameHeading.appendChild(h4);

    // ✕ = mark this enemy as defeated: its card is removed from the page and
    // every other formula can query it via inputs.defeated_<enemyId>.
    // Reversible from the defeated-enemies tray.
    if (hasMultipleEnemies) {
        const defeatBtn = document.createElement('button');
        defeatBtn.type = 'button';
        defeatBtn.className = 'enemy-defeat-btn';
        defeatBtn.title = `Mark "${enemy.name}" as defeated (resurrectable)`;
        defeatBtn.setAttribute('aria-label', defeatBtn.title);
        defeatBtn.addEventListener('click', () => {
            const fresh = capturePhaseInputValues(phase);
            rememberPhaseInputSnapshot(phase.id, fresh);
            defeatEnemy(phase.id, enemy.id);
            const formsContainer = document.getElementById('enemy-forms-container');
            if (formsContainer) {
                displayEnemiesForPhase(formsContainer, phase);
                restorePhaseInputValues(phase, mergedPhaseSnapshot(phase.id, fresh));
            }
        });
        nameHeading.appendChild(defeatBtn);
    }

    enemyForm.appendChild(nameHeading);

    // Create image container with card artwork and overlays
    const imgContainer = createEnemyImageContainer(enemy);
    enemyForm.appendChild(imgContainer);

    // Create input fields section (phase-wide inputs live in the shared panel)
    const formGroup = document.createElement('div');
    formGroup.className = 'enemy-form-inputs';
    if (enemy.inputs && Array.isArray(enemy.inputs)) {
        enemy.inputs.forEach(input => {
            const inputElement = createInputField(enemy.id, input, () => calculateATK(enemy));
            if (inputElement) {
                formGroup.appendChild(inputElement);
            }
        });
    }

    if (formGroup.children.length > 0) {
        enemyForm.appendChild(formGroup);
    }

    // Create prominent results card
    const resultsCard = document.createElement('div');
    resultsCard.className = 'results-card';
    resultsCard.id = `results-card-${enemy.id}`;
    resultsCard.style.display = 'none'; // Hidden until results are calculated

    const resultsValues = document.createElement('div');
    resultsValues.className = 'results-values';
    resultsValues.id = `results-values-${enemy.id}`;
    resultsValues.setAttribute('role', 'status');
    resultsValues.setAttribute('aria-live', 'polite');
    resultsValues.setAttribute('aria-atomic', 'true');
    resultsCard.appendChild(resultsValues);

    // Create results action buttons
    const resultsActions = document.createElement('div');
    resultsActions.className = 'results-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-secondary btn-copy-results';
    copyBtn.textContent = 'Copy results';
    copyBtn.addEventListener('click', async () => {
        // Gather input values the same way calculateATK does
        // (own inputs + phase-wide inputs, defaults applied)
        const inputs = collectEnemyInputValues(enemy, enemyForm);
        const inputDefs = collectEnemyInputDefs(enemy);
        const resultsText = formatResultsForClipboard(enemy, resultsValues, inputs, inputDefs);
        await ClipboardOps.copy(resultsText, copyBtn);
    });
    resultsActions.appendChild(copyBtn);

    resultsCard.appendChild(resultsActions);
    enemyForm.appendChild(resultsCard);

    container.appendChild(enemyForm);
    calculateATK(enemy, enemyForm);
}

/**
 * Create phase-level damage calculator interface
 * Allows toggling between ATK and Damage Received modes
 * Character inputs apply to all enemies in the phase
 * @param {HTMLElement} container - Container to append to
 * @param {Object} phase - Phase data object
 * @param {Function} onModeChange - Callback when mode changes
 */
function createPhaseDamageCalculator(container, onModeChange, initialMode = 'atk', options = {}) {
    // Main container — flat section, no card chrome
    const damageCalcContainer = document.createElement('div');
    damageCalcContainer.className = 'phase-damage-calculator';
    damageCalcContainer.id = 'damage-calc-container';
    damageCalcContainer.style.marginBottom = '20px';

    // Mode switcher (segmented control)
    const modeContainer = document.createElement('div');
    modeContainer.className = 'mode-toggle';
    modeContainer.setAttribute('role', 'group');
    modeContainer.setAttribute('aria-label', 'Calculator mode');

    const atkBtn = document.createElement('button');
    atkBtn.type = 'button';
    atkBtn.className = 'mode-btn mode-atk';
    atkBtn.textContent = 'Enemy ATK';
    modeContainer.appendChild(atkBtn);

    const dmgBtn = document.createElement('button');
    dmgBtn.type = 'button';
    dmgBtn.className = 'mode-btn mode-damage';
    dmgBtn.textContent = 'My Damage';
    modeContainer.appendChild(dmgBtn);

    damageCalcContainer.appendChild(modeContainer);

    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'btn btn-secondary phase-share-btn';
    shareBtn.textContent = 'Share result';
    shareBtn.title = 'Share this My Damage result';
    shareBtn.setAttribute('aria-label', 'Share My Damage result');
    shareBtn.addEventListener('click', () => {
        const urlPath = options && typeof options.getShareUrl === 'function'
            ? options.getShareUrl()
            : ((typeof window !== 'undefined' && window.location)
                ? `${window.location.pathname || '/'}${window.location.search || ''}`
                : '/');
        return shareOrCopyResult({
            title: 'Dokkan Battle My Damage result',
            text: 'Dokkan Battle My Damage result',
            url: buildAbsoluteUrl(urlPath),
        }, shareBtn);
    });
    shareBtn.style.display = initialMode === 'damage' ? '' : 'none';
    damageCalcContainer.appendChild(shareBtn);

    // Mode explanation hints
    const atkInfoBanner = document.createElement('p');
    atkInfoBanner.className = 'mode-info-banner mode-info-atk';
    atkInfoBanner.textContent = 'Set the scenario — every attack updates as you type.';
    damageCalcContainer.appendChild(atkInfoBanner);

    const dmgInfoBanner = document.createElement('p');
    dmgInfoBanner.className = 'mode-info-banner mode-info-dmg';
    dmgInfoBanner.textContent = 'Enter your character once; values stay saved while you browse.';
    dmgInfoBanner.style.display = 'none';
    damageCalcContainer.appendChild(dmgInfoBanner);

    // Character inputs section (only visible in damage mode)
    const charInputsSection = document.createElement('div');
    charInputsSection.className = 'character-inputs-section';
    charInputsSection.id = 'char-inputs-section';
    charInputsSection.style.display = 'none';

    const charTitle = document.createElement('p');
    charTitle.className = 'section-label';
    charTitle.textContent = 'Your Character';
    charInputsSection.appendChild(charTitle);

    const charInputsGrid = document.createElement('div');
    charInputsGrid.className = 'char-inputs-grid';
    charInputsGrid.style.display = 'grid';
    charInputsGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(160px, 1fr))';
    charInputsGrid.style.gap = '12px';

    // Shared character panel (same fields, ids and persistence as the Damage Calculator)
    renderCharacterInputs(charInputsGrid);
    charInputsSection.appendChild(charInputsGrid);
    if (typeof appendCharacterPresets === 'function') {
        appendCharacterPresets(charInputsSection);
    }

    // DEF note — always visible in damage mode
    const defNote = document.createElement('p');
    defNote.className = 'helper-note';
    defNote.innerHTML = '<span class="def-note-icon">' + INFO_ICON_SVG + '</span> The defense shown in battle is not always accurate. Calculate yours at <a href="https://dokkanstats.com/en/defcalculator/" target="_blank" rel="noopener noreferrer">dokkanstats.com</a>.';
    charInputsSection.appendChild(defNote);
    if (typeof createSurvivePanel === 'function') {
        charInputsSection.appendChild(createSurvivePanel());
    }

    damageCalcContainer.appendChild(charInputsSection);

    // Damage results section — start hidden, revealed by displayDamageResults once results exist
    const damageResultsSection = document.createElement('div');
    damageResultsSection.className = 'phase-damage-results';
    damageResultsSection.id = 'damage-results-section';
    damageResultsSection.style.display = 'none';

    const damageTitle = document.createElement('p');
    damageTitle.className = 'section-label';
    damageTitle.textContent = 'Damage you\'ll take';
    damageResultsSection.appendChild(damageTitle);

    container.appendChild(damageCalcContainer);
    // damageResultsSection is returned and appended by the caller, after enemy forms

    // Store direct refs so calculator functions can reach these elements
    // even before the page is attached to the document.
    AppConfig.currentDamageResultsSection = damageResultsSection;
    AppConfig.currentCharInputsSection = charInputsSection;

    // Helper to apply ATK mode visual state
    const applyAtkStyle = () => {
        atkBtn.classList.add('active');
        atkBtn.setAttribute('aria-pressed', 'true');
        dmgBtn.classList.remove('active');
        dmgBtn.setAttribute('aria-pressed', 'false');
    };

    // Helper to apply Damage mode visual state
    const applyDmgStyle = () => {
        dmgBtn.classList.add('active');
        dmgBtn.setAttribute('aria-pressed', 'true');
        atkBtn.classList.remove('active');
        atkBtn.setAttribute('aria-pressed', 'false');
    };

    // Mode switching logic - initial mode comes from the URL (default ATK)
    const startInDamage = initialMode === 'damage';
    AppConfig.setMode(startInDamage ? 'damage' : 'atk');
    charInputsSection.style.display = startInDamage ? 'block' : 'none';
    damageResultsSection.style.display = startInDamage ? 'block' : 'none';
    atkInfoBanner.style.display = startInDamage ? 'none' : '';
    dmgInfoBanner.style.display = startInDamage ? '' : 'none';
    if (startInDamage) applyDmgStyle();
    else applyAtkStyle();

    atkBtn.addEventListener('click', () => {
        if (AppConfig.getMode() === 'atk') return;
        AppConfig.setMode('atk');
        charInputsSection.style.display = 'none';
        damageResultsSection.style.display = 'none';
        atkInfoBanner.style.display = '';
        dmgInfoBanner.style.display = 'none';
        shareBtn.style.display = 'none';
        applyAtkStyle();

        const formsContainer = document.getElementById('enemy-forms-container') || document.querySelector('#enemy-forms-container');
        if (formsContainer) {
            formsContainer.style.display = ''; // restore CSS flex layout
            formsContainer.querySelectorAll('.results-card').forEach(card => card.style.display = 'block');
            formsContainer.querySelectorAll('[id^="enemy-form-"]').forEach(enemyForm => {
                const enemy = findEnemyById(enemyForm.id.replace('enemy-form-', ''));
                if (enemy) calculateATK(enemy, enemyForm);
            });
            syncPhaseContentWidth(formsContainer);
        }

        // Show phase tabs in ATK mode
        const phaseTabsEl = document.querySelector('.phase-tabs-container');
        if (phaseTabsEl) phaseTabsEl.style.display = '';

        if (onModeChange) onModeChange('atk');
    });

    dmgBtn.addEventListener('click', () => {
        if (AppConfig.getMode() === 'damage') return;
        AppConfig.setMode('damage');
        charInputsSection.style.display = 'block';
        damageResultsSection.style.display = 'block';
        atkInfoBanner.style.display = 'none';
        dmgInfoBanner.style.display = '';
        shareBtn.style.display = '';
        applyDmgStyle();

        const formsContainer = document.getElementById('enemy-forms-container');
        if (formsContainer) {
            formsContainer.style.display = 'none'; // hide enemy forms — not needed in damage mode
            formsContainer.querySelectorAll('[id^="enemy-form-"]').forEach(enemyForm => {
                const enemy = findEnemyById(enemyForm.id.replace('enemy-form-', ''));
                if (enemy) calculateDamage(enemy);
            });
            syncPhaseContentWidth(formsContainer);
        }

        // Hide phase tabs in damage mode — not relevant
        const phaseTabsEl = document.querySelector('.phase-tabs-container');
        if (phaseTabsEl) phaseTabsEl.style.display = 'none';

        if (onModeChange) onModeChange('damage');
    });

    return { damageCalcContainer, charInputsSection, damageResultsSection };
}

/**
 * Format results for clipboard copying with input conditions
 * @param {Object} enemy - Enemy data
 * @param {HTMLElement} resultsValuesContainer - Container with result values
 * @param {Object} inputs - Input values used for calculation
 * @param {Array} [inputDefsOverride] - Input definitions to render as
 *        conditions (phase-wide + enemy); defaults to enemy.inputs
 * @returns {string} Formatted results text
 */
function formatResultsForClipboard(enemy, resultsValuesContainer, inputs, inputDefsOverride) {
    const lines = [];
    lines.push('Dokkan Battle Enemy Calculator');
    lines.push('');
    lines.push(`Enemy: ${enemy.name || 'Unknown enemy'}`);

    // Scenario / input conditions (phase-wide + enemy inputs)
    const inputDefs = (Array.isArray(inputDefsOverride) && inputDefsOverride.length > 0)
        ? inputDefsOverride
        : enemy.inputs;
    const conditionLines = [];
    if (inputDefs && Array.isArray(inputDefs)) {
        for (const input of inputDefs) {
            const value = inputs[input.id];
            if (value === null || value === undefined) continue;
            const display = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value;
            conditionLines.push(`- ${input.label}: ${display}`);
        }
    }
    if (conditionLines.length > 0) {
        lines.push('');
        lines.push('Scenario');
        lines.push(...conditionLines);
    }

    // Attack results
    lines.push('');
    lines.push('Attack results');
    const resultItems = resultsValuesContainer.querySelectorAll('.result-value');
    resultItems.forEach(item => {
        const label = item.querySelector('.result-value-label')?.textContent || '';
        const amount = item.querySelector('.result-value-amount')?.textContent || '0';
        if (label) lines.push(`- ${label}: ${amount}`);
    });

    lines.push('');
    // Link back to the exact page the results were copied from.
    const pageUrl = (typeof window !== 'undefined' && window.location && window.location.href)
        ? window.location.href
        : 'https://dokkan-battle-atk-calculator.netlify.app/';
    lines.push(pageUrl);
    return lines.join('\n');
}

/**
 * Create the image container with card art and icon overlays
 * @param {Object} enemy - Enemy data object
 * @returns {HTMLElement} Image container element
 */
function createEnemyImageContainer(enemy) {
    const imgContainer = document.createElement('div');
    imgContainer.className = 'enemy-image-container';

    // Add background frame image if provided
    if (enemy.background) {
        const bgImg = document.createElement('img');
        bgImg.src = toRootRelativeAssetPath(enemy.background);
        bgImg.alt = 'card frame';
        bgImg.className = 'enemy-bg';
        bgImg.loading = 'lazy';
        bgImg.decoding = 'async';
        imgContainer.appendChild(bgImg);
    }

    // Add main character image (LCP candidate on boss pages: load eagerly)
    const mainImg = document.createElement('img');
    mainImg.src = toRootRelativeAssetPath(enemy.image || '');
    mainImg.alt = enemy.name || 'character';
    mainImg.className = 'enemy-image';
    mainImg.loading = 'eager';
    mainImg.setAttribute('fetchpriority', 'high');
    mainImg.decoding = 'async';
    imgContainer.appendChild(mainImg);

    // Add type icon overlay
    if (enemy.typeIcon) {
        const typeImg = document.createElement('img');
        typeImg.src = toRootRelativeAssetPath(enemy.typeIcon);
        typeImg.alt = 'type';
        typeImg.className = 'enemy-type';
        typeImg.loading = 'lazy';
        typeImg.decoding = 'async';
        imgContainer.appendChild(typeImg);
    }

    // Add rarity icon overlay
    if (enemy.rarityIcon) {
        const rarityImg = document.createElement('img');
        rarityImg.src = toRootRelativeAssetPath(enemy.rarityIcon);
        rarityImg.alt = 'rarity';
        rarityImg.className = 'enemy-rarity';
        rarityImg.loading = 'lazy';
        rarityImg.decoding = 'async';
        imgContainer.appendChild(rarityImg);
    }

    return imgContainer;
}

/**
 * Create a single input field (number, text, or checkbox)
 * Owner-agnostic: used both for enemy inputs (ownerId = enemy id) and for
 * phase-wide inputs (ownerId = phase id).
 * @param {string} ownerId - Enemy or phase id (DOM id prefix)
 * @param {Object} input - Input definition
 * @param {Function} onRecalc - Recalculation callback fired on value change
 * @param {*} [restoreValue] - Value to pre-fill instead of the definition default
 * @returns {HTMLElement|null} Form group element or null if invalid
 */
function createInputField(ownerId, input, onRecalc, restoreValue = undefined) {
    if (!input.id || !input.label || typeof onRecalc !== 'function') {
        console.warn(`Invalid input definition for owner ${ownerId}`);
        return null;
    }

    const formGroup = document.createElement('div');
    formGroup.className = 'form-group';

    if (input.type === 'checkbox') {
        // Toggle-style checkbox for boolean inputs (enemy or phase-wide)
        const toggleRow = document.createElement('div');
        toggleRow.style.display = 'flex';
        toggleRow.style.alignItems = 'center';
        toggleRow.style.gap = '10px';
        toggleRow.style.padding = '8px 10px';
        toggleRow.style.backgroundColor = 'rgba(99, 179, 237, 0.05)';
        toggleRow.style.border = '1px solid rgba(99, 179, 237, 0.15)';
        toggleRow.style.borderRadius = '8px';
        toggleRow.style.cursor = 'pointer';
        toggleRow.style.width = '100%';

        const isChecked = restoreValue === undefined ? (input.default || false) : (restoreValue === true);

        const hiddenCheck = document.createElement('input');
        hiddenCheck.type = 'checkbox';
        hiddenCheck.id = AppConfig.idPatterns.input(ownerId, input.id);
        hiddenCheck.checked = isChecked;
        hiddenCheck.setAttribute('aria-label', input.label);
        hiddenCheck.style.position = 'absolute';
        hiddenCheck.style.opacity = '0';
        hiddenCheck.style.width = '1px';
        hiddenCheck.style.height = '1px';
        hiddenCheck.style.margin = '-1px';
        hiddenCheck.style.clip = 'rect(0 0 0 0)';

        const track = document.createElement('div');
        track.className = 'char-toggle-track';
        track.style.flexShrink = '0';
        track.style.width = '36px';
        track.style.height = '20px';
        track.style.borderRadius = '10px';
        track.style.border = '1.5px solid rgba(99, 179, 237, 0.5)';
        track.style.backgroundColor = isChecked ? 'rgba(99, 179, 237, 0.6)' : 'rgba(45, 55, 72, 0.8)';
        track.style.position = 'relative';
        track.style.transition = 'background-color 0.2s';

        const thumb = document.createElement('div');
        thumb.style.position = 'absolute';
        thumb.style.top = '2px';
        thumb.style.left = isChecked ? '16px' : '2px';
        thumb.style.width = '14px';
        thumb.style.height = '14px';
        thumb.style.borderRadius = '50%';
        thumb.style.backgroundColor = isChecked ? '#63b3ed' : '#a0aec0';
        thumb.style.transition = 'left 0.2s, background-color 0.2s';
        track.appendChild(thumb);

        const toggleLabel = document.createElement('span');
        toggleLabel.textContent = input.label;
        toggleLabel.style.fontSize = '0.85rem';
        toggleLabel.style.color = isChecked ? 'var(--color-text)' : 'var(--color-text-muted)';
        toggleLabel.style.userSelect = 'none';
        toggleLabel.style.lineHeight = '1.3';
        toggleLabel.style.transition = 'color 0.2s';

        const updateToggle = (checked) => {
            hiddenCheck.checked = checked;
            track.style.backgroundColor = checked ? 'rgba(99, 179, 237, 0.6)' : 'rgba(45, 55, 72, 0.8)';
            thumb.style.left = checked ? '16px' : '2px';
            thumb.style.backgroundColor = checked ? '#63b3ed' : '#a0aec0';
            toggleLabel.style.color = checked ? 'var(--color-text)' : 'var(--color-text-muted)';
            toggleRow.style.backgroundColor = checked ? 'rgba(99, 179, 237, 0.1)' : 'rgba(99, 179, 237, 0.05)';
            toggleRow.style.borderColor = checked ? 'rgba(99, 179, 237, 0.35)' : 'rgba(99, 179, 237, 0.15)';
        };
        hiddenCheck.syncToggleVisual = () => updateToggle(hiddenCheck.checked);

        toggleRow.addEventListener('click', () => {
            updateToggle(!hiddenCheck.checked);
            hiddenCheck.dispatchEvent(new Event('change', { bubbles: true }));
        });
        hiddenCheck.addEventListener('click', (event) => event.stopPropagation());

        hiddenCheck.addEventListener('change', () => {
            updateToggle(hiddenCheck.checked);
            onRecalc();
        });

        toggleRow.appendChild(hiddenCheck);
        toggleRow.appendChild(track);
        toggleRow.appendChild(toggleLabel);
        formGroup.appendChild(toggleRow);
    } else {
        // Text/number input with label
        const label = document.createElement('label');
        label.htmlFor = AppConfig.idPatterns.input(ownerId, input.id);
        label.textContent = input.label;

        const inputElement = document.createElement('input');
        const inputLabel = String(input.label || '').trim();
        const useThousands = input.type === 'number'
            && (input.id === 'atk' || input.id === 'enemy_atk' || /^(enemy\s+)?atk$/i.test(inputLabel));
        inputElement.type = useThousands ? 'text' : (input.type || 'text');
        if (useThousands) inputElement.inputMode = 'numeric';
        inputElement.id = AppConfig.idPatterns.input(ownerId, input.id);

        // Use placeholder instead of pre-filling the value
        if (input.type === 'number') {
            const min = input.min !== undefined ? input.min : '';
            const max = input.max !== undefined ? input.max : '';
            inputElement.placeholder = (min !== '' && max !== '') ? `${min} – ${max}` : (input.default ?? '');
            if (input.min !== undefined) inputElement.min = input.min;
            if (input.max !== undefined) inputElement.max = input.max;
        } else {
            inputElement.placeholder = input.default ?? '';
        }

        // Pre-fill a remembered value (e.g. an edited boss input of a benchmark
        // card) instead of leaving the field empty with its placeholder.
        if (restoreValue !== undefined && restoreValue !== null && restoreValue !== '') {
            inputElement.value = restoreValue;
        }
        if (useThousands) bindThousandsFormatting(inputElement);

        // Setup validation for number inputs
        if (input.type === 'number' && input.min !== undefined && input.max !== undefined) {
            setupInputValidation(
                inputElement,
                input.min,
                input.max,
                input.default || 0,
                onRecalc
            );
        } else if (input.type === 'number') {
            // Simple change listener for number inputs without constraints
            inputElement.addEventListener('change', function () {
                onRecalc();
            });
        }

        formGroup.appendChild(label);
        formGroup.appendChild(inputElement);
    }

    return formGroup;
}
