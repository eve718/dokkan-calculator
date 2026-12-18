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
/**
 * Standalone Damage Calculator page.
 * Lets the user enter any enemy ATK + character stats and see
 * damage received for all 10 enemy type/class combinations.
 * @param {HTMLElement} container
 */
function showDamageCalculatorPage(container, initialMode = 'manual') {
    // --- Back button ---
    const backBtn = document.createElement('a');
    backBtn.className = 'back-button';
    backBtn.href = buildPageUrl('home');
    backBtn.textContent = '← Back to Home';
    container.appendChild(backBtn);

    const header = document.createElement('div');
    header.className = 'page-header';
    const title = document.createElement('h2');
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
    const modeTitle = document.createElement('span');
    modeTitle.className = 'dc-mode-title';
    modeTitle.textContent = 'Calculator mode';
    modeBar.appendChild(modeTitle);
    const modeButtons = {};
    let activeMode = 'manual';
    let refreshModeResults = () => {};
    ['manual', 'benchmarks'].forEach(mode => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'dc-mode-choice';
        button.textContent = mode === 'manual' ? 'Custom ATK' : 'Boss Benchmarks';
        modeButtons[mode] = button;
        modeBar.appendChild(button);
    });
    container.appendChild(modeBar);

    // --- Session storage helpers ---
    const getStoredEnemy = (key, fallback) => {
        const v = sessionStorage.getItem('dcEnemy_' + key);
        if (v === null) return fallback;
        if (v === '__true__') return true;
        if (v === '__false__') return false;
        const n = Number(v);
        return isNaN(n) ? fallback : n;
    };
    const setStoredEnemy = (key, val) => {
        sessionStorage.setItem('dcEnemy_' + key, typeof val === 'boolean' ? (val ? '__true__' : '__false__') : String(val));
    };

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
            inp.value = storedVal;
        }
        if (useThousands) bindThousandsFormatting(inp);
        inp.style.cssText = 'width:100%;padding:10px;background:var(--color-bg);border:1px solid var(--color-border);border-radius:6px;color:var(--color-text);font-family:inherit;font-size:0.9rem;-moz-appearance:textfield';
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
        return { g, inp };
    }

    const storedAtk       = getStoredEnemy('enemy_atk',       null);
    const storedDefLower  = getStoredEnemy('enemy_def_lower',  null);
    const storedDefIgnore = getStoredEnemy('enemy_def_ignore', null);
    const storedCrit      = getStoredEnemy('enemy_crit',       false);

    const { g: atkGroup,       inp: atkInput }       = makeNumGroup('dc_enemy_atk',      'ATK',              storedAtk,       0, Infinity, 0);
    const { g: defLowerGroup,  inp: defLowerInput }  = makeNumGroup('dc_enemy_def_lower', 'DEF Lowering (%)', storedDefLower,  0, 100,      0);
    const { g: defIgnoreGroup, inp: defIgnoreInput } = makeNumGroup('dc_enemy_def_ignore','DEF Ignored on Crit (%)', storedDefIgnore, 0, 100, 0);
    const { g: critGroup,      inp: critInput }      = makeToggleGroup('dc_enemy_crit',   'Crits',            storedCrit);

    // Crit toggle and DEF-ignore side-by-side in one grid row
    const critRow = document.createElement('div');
    critRow.style.cssText = 'grid-column:1/-1;display:flex;gap:10px;align-items:flex-end';
    critRow.appendChild(critGroup);
    critRow.appendChild(defIgnoreGroup);

    [atkGroup, defLowerGroup, critRow].forEach(g => enemyGrid.appendChild(g));
    [[atkInput, 'enemy_atk'], [defLowerInput, 'enemy_def_lower'], [defIgnoreInput, 'enemy_def_ignore']].forEach(([el, key]) => {
        el.addEventListener('input', () => { setStoredEnemy(key, el.value); runCalculation(); });
    });
    critInput.addEventListener('change', () => {
        setStoredEnemy('enemy_crit', critInput.checked);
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
        bindCharacterInput(charInputEls[field.id], () => runCalculation());
    });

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
    // Remembered across page re-renders: on return the user gets back the exact
    // sub-section they left ("Recent Events" or "Highest Damage Bosses").
    let benchmarkSection = damageCalculatorSession.benchmarkSection || BENCHMARK_SECTIONS[0].id;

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
        const cards = bosses.map((entry, index) => {
            const section = document.createElement('section');
            section.className = 'dc-recent-boss';
            applyEnemyTypeContainer(section, entry.enemy || entry);
            container.appendChild(section);
            const card = renderRecentBossCard(section, entry, entry.standardInputs, entry.fullInputs,
                characterValues(), { rank: active.id === 'top' ? index + 1 : 0, editable: true });
            return { entry, section, card };
        });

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
                if (benchmarkSection === id) return;
                benchmarkSection = id;
                damageCalculatorSession.benchmarkSection = id;
                if (typeof saveDamageCalculatorSession === 'function') saveDamageCalculatorSession();
                drawSection();
            }));

        drawSection();
    };

    const activateMode = mode => {
        activeMode = mode;
        damageCalculatorSession.mode = mode;
        if (typeof saveDamageCalculatorSession === 'function') saveDamageCalculatorSession();
        replaceCurrentUrl(buildPageUrl('damage-calculator', null, null, null, null, { mode }));
        if (typeof NavigationState !== 'undefined' && NavigationState) {
            NavigationState.currentDcMode = mode;
        }
        if (typeof updateBreadcrumb === 'function') updateBreadcrumb();
        Object.entries(modeButtons).forEach(([key, button]) => button.classList.toggle('active', key === mode));
        const manual = mode === 'manual';
        enemyPanel.style.display = manual ? '' : 'none';
        resultsSection.style.display = manual ? '' : 'none';
        bossWorkspace.style.display = manual ? 'none' : 'block';
        if (!manual) renderBenchmarksMode();
        if (manual) runCalculation();
        updateJumpVisibility();
    };
    Object.entries(modeButtons).forEach(([mode, button]) => button.addEventListener('click', () => activateMode(mode)));
    activateMode(initialMode);

    // Defer first calculation until after the page root is attached to the DOM;
    // re-evaluate the jump arrow once the panel has real layout too.
    requestAnimationFrame(() => {
        updateJumpVisibility();
        requestAnimationFrame(() => runCalculation());
    });
}
