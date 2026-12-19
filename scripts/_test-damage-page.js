// DOM-shim harness for the Damage Calculator page:
//  (a) "Custom ATK" mode renders its type/class table and recalculates live,
//  (b) "Boss Benchmarks" offers two sub-sections ("Recent Events" and "Highest
//      Damage Bosses") whose picks are cross-checked against the user's own
//      scripts/find-max-bosses.js report, and both follow the character values,
//  (c) the ↑ arrow honours the "end of the Your Character container" threshold in
//      EVERY mode (manual included) and survives the page-transition window,
//  (d) recent/benchmark cards use the compact layout, keep labels and passive
//      conditions in full, and never truncate them.
// Loads the REAL app modules against a minimal DOM stub — no dependencies.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const registry = new Map();          // id -> element
const sessionStorageMap = new Map();
const localStorageMap = new Map();
const winListeners = {};             // window-level listeners (scroll)
function EventCtor(type, options) {
    this.type = type;
    this.bubbles = !!(options && options.bubbles);
    this.defaultPrevented = false;
    this._propagationStopped = false;
    this.preventDefault = () => { this.defaultPrevented = true; };
    this.stopPropagation = () => { this._propagationStopped = true; };
}

function queryIn(rootEl, sel) {
    sel = String(sel || '');
    let m = sel.match(/^\[id="([^"]+)"\]$/) || sel.match(/^#([A-Za-z0-9_-]+)$/);
    if (m) {
        const wanted = m[1] || m[2];
        const walkId = (node) => {
            for (const c of node.children || []) {
                if (c.id === wanted) return c;
                const f = walkId(c);
                if (f) return f;
            }
            return null;
        };
        return walkId(rootEl);
    }
    m = sel.match(/^\.([A-Za-z0-9_-]+)$/);
    if (m) {
        const wanted = m[1];
        const walkCls = (node) => {
            for (const c of node.children || []) {
                if (String(c.className || '').split(/\s+/).includes(wanted)) return c;
                const f = walkCls(c);
                if (f) return f;
            }
            return null;
        };
        return walkCls(rootEl);
    }
    return null;
}

function makeEl(tag) {
    const listeners = {};
    const classes = new Set();
    const el = {
        tagName: String(tag || 'div').toUpperCase(),
        children: [],
        style: {},
        dataset: {},
        get className() { return [...classes].join(' '); },
        set className(value) {
            classes.clear();
            String(value || '').split(/\s+/).filter(Boolean).forEach(name => classes.add(name));
        },
        classList: {
            add: (...names) => names.forEach(name => classes.add(name)),
            remove: (...names) => names.forEach(name => classes.delete(name)),
            toggle: (name, force) => {
                const on = force === undefined ? !classes.has(name) : !!force;
                if (on) classes.add(name); else classes.delete(name);
                return on;
            },
            contains: name => classes.has(name),
        },
        textContent: '', value: '', href: '', title: '',
        checked: false, type: '', placeholder: '', min: '', max: '', step: '',
        disabled: false, src: '', alt: '', loading: '', decoding: '', htmlFor: '',
        isConnected: true,
        appendChild(child) {
            if (!child) return child;
            this.children.push(child);
            child.parentElement = this;
            if (child.id) registry.set(child.id, child);
            return child;
        },
        querySelector(sel) { return queryIn(this, sel); },
        querySelectorAll(sel) {
            sel = String(sel || '');
            if (/^[a-zA-Z]+$/.test(sel)) {
                const out = [];
                const walkTag = (node) => (node.children || []).forEach(c => {
                    if (c.tagName === sel.toUpperCase()) out.push(c);
                    walkTag(c);
                });
                walkTag(this);
                return out;
            }
            const r = queryIn(this, sel);
            return r ? [r] : [];
        },
        addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
        dispatchEvent(evt) {
            if (evt && evt.target == null) evt.target = this;
            (listeners[evt && evt.type] || []).forEach(fn => fn.call(this, evt));
            if (evt && evt.bubbles && !evt._propagationStopped && this.parentElement) {
                this.parentElement.dispatchEvent(evt);
            }
            return true;
        },
        click() {
            if (this.type === 'checkbox') this.checked = !this.checked;
            this.dispatchEvent(new EventCtor('click'));
            if (this.type === 'checkbox') {
                this.dispatchEvent(new EventCtor('input'));
                this.dispatchEvent(new EventCtor('change'));
            }
        },
        setAttribute() {}, getAttribute: () => null, closest: () => null,
        remove() {}, focus() {}, scrollIntoView() {},
    };
    let _id = '';
    Object.defineProperty(el, 'id', {
        get: () => _id,
        set(v) { _id = v; if (v) registry.set(v, el); },
        configurable: true,
    });
    let _html = '';
    Object.defineProperty(el, 'innerHTML', {
        get: () => _html,
        set(v) { _html = v; if (v === '') el.children.length = 0; },
        configurable: true,
    });
    return el;
}

const documentStub = {
    createElement: (tag) => makeEl(tag),
    getElementById: (id) => registry.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    body: makeEl('body'),
};

const sandbox = {
    console, Event: EventCtor,
    document: documentStub,
    sessionStorage: {
        getItem: k => (sessionStorageMap.has(k) ? sessionStorageMap.get(k) : null),
        setItem: (k, v) => sessionStorageMap.set(k, String(v)),
        removeItem: k => sessionStorageMap.delete(k),
    },
    localStorage: {
        getItem: k => (localStorageMap.has(k) ? localStorageMap.get(k) : null),
        setItem: (k, v) => localStorageMap.set(k, String(v)),
        removeItem: k => localStorageMap.delete(k),
    },
    navigator: { clipboard: { writeText: async () => {} } },
    setTimeout: () => 0,
    clearTimeout() {},
    requestAnimationFrame: () => 0,
    scrollY: 0,
    pageYOffset: 0,
    addEventListener: (type, fn) => { (winListeners[type] = winListeners[type] || []).push(fn); },
    removeEventListener: (type, fn) => {
        const arr = winListeners[type] || [];
        const i = arr.indexOf(fn);
        if (i >= 0) arr.splice(i, 1);
    },
};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of ['js/config.js', 'js/utilities.js', 'js/data.js', 'js/formulas.js',
                 'js/damage-formulas.js', 'js/character-panel.js', 'js/benchmarks.js', 'js/navigation.js', 'js/calculator.js',
                 'js/enemies-page.js', 'js/damage-calculator-page.js', 'js/app.js']) {
    vm.runInContext(read(f), sandbox, { filename: f });
}

// ── reference data: run the user's ranking script once and parse its report ───
const { execFileSync } = require('child_process');
const referenceOutput = execFileSync(process.execPath, [path.join(root, 'scripts/find-max-bosses.js')],
    { encoding: 'utf8' });
const toNumber = text => Number(String(text).replace(/,/g, ''));

const referenceTop = referenceOutput.split(/\r?\n/)
    .filter(line => /^#\d+: /.test(line))
    .map(line => {
        const parts = line.match(
            /^#(\d+): (.+?) \[([^/\]]+)\/([^\]]+)\] \| a=([\d,]+) \| b=([\d,]+) \| m=([\d,]+) \| (.+)$/);
        return {
            rank: Number(parts[1]), name: parts[2], type: parts[3], class: parts[4],
            standard: toNumber(parts[5]), full: toNumber(parts[6]), metric: toNumber(parts[7]),
            where: parts[8],
        };
    });

const referenceRecent = referenceOutput.split(/\r?\n/)
    .filter(line => /^[A-Z]{3}_(Super|Extreme): /.test(line))
    .map(line => {
        const parts = line.match(
            /^([A-Z]{3}_[A-Za-z]+): (.+?) \| a=([\d,]+) \| b=([\d,]+) \| m=([\d,]+) \|/);
        return {
            key: parts[1], name: parts[2],
            standard: toNumber(parts[3]), full: toNumber(parts[4]), metric: toNumber(parts[5]),
        };
    });

// ── DOM helpers ──────────────────────────────────────────────────────────────
const textOf = (el) => {
    let out = String(el.textContent || '');
    for (const child of el.children || []) out += ' ' + textOf(child);
    return out.replace(/\s+/g, ' ').trim();
};
const byClassIn = (rootEl, cls, all) => {
    const out = [];
    const walk = (node) => (node.children || []).forEach(c => {
        if (String(c.className || '').split(/\s+/).includes(cls)) out.push(c);
        walk(c);
    });
    walk(rootEl);
    return all ? out : out[0] || null;
};
const findByClass = (rootEl, cls) => byClassIn(rootEl, cls, false);
const findAllByClass = (rootEl, cls) => byClassIn(rootEl, cls, true);
const childrenByClass = (el, cls) => (el.children || []).filter(
    c => String(c.className || '').split(/\s+/).includes(cls));
const cardName = (card) => {
    const info = findByClass(card, 'dc-recent-info');
    const heading = info ? (info.children || []).find(child => child.tagName === 'H3') : null;
    return heading ? heading.textContent : '';
};
const fireWindowScroll = () => {
    (winListeners.scroll || []).slice().forEach(fn => fn({ type: 'scroll' }));
};

let failures = 0;
const pendingChecks = [];
function check(name, fn) {
    try {
        const result = fn();
        if (result && typeof result.then === 'function') {
            pendingChecks.push(result.then(() => {
                console.log(`PASS  ${name}`);
            }).catch(err => {
                failures++;
                console.log(`FAIL  ${name}\n      ${err.message}`);
                if (process.env.DEBUG_STACK) console.log(err.stack);
            }));
            return;
        }
        console.log(`PASS  ${name}`);
    } catch (err) {
        failures++;
        console.log(`FAIL  ${name}\n      ${err.message}`);
        if (process.env.DEBUG_STACK) console.log(err.stack);
    }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }

let shareCheckQueue = Promise.resolve();
function queueShareCheck(name, fn) {
    shareCheckQueue = shareCheckQueue.then(async () => {
        try {
            await fn();
            console.log(`PASS  ${name}`);
        } catch (err) {
            failures++;
            console.log(`FAIL  ${name}\n      ${err.message}`);
        }
    });
    pendingChecks.push(shareCheckQueue);
}

let pageRoot = null;
let jumpButton = null;
let recentCards = [];
let charPanelEl = null;
// Page-load position of the "Your Character" panel (the stub moves it with scroll)
const charPanelRect = { top: 200, bottom: 400 };
const modeChoice = i => childrenByClass(findByClass(pageRoot, 'dc-mode-bar'), 'dc-mode-choice')[i];


// ── tests ────────────────────────────────────────────────────────────────────
check('setup: render the Damage Calculator page', () => {
    pageRoot = vm.runInContext(`
        (() => {
            const root = document.createElement('div');
            root.id = 'page-root';
            document.body.appendChild(root);
            showDamageCalculatorPage(root);
            return root;
        })()
    `, sandbox);
    assert(!!pageRoot, 'page root missing');
    jumpButton = findByClass(pageRoot, 'dc-character-jump');
    assert(!!jumpButton, 'jump arrow not rendered');
    const modeLabels = [0, 1].map(index => (modeChoice(index) || {}).textContent);
    assert(modeLabels[0] === 'Custom ATK' && modeLabels[1] === 'Boss Benchmarks',
        `unexpected mode buttons: ${JSON.stringify(modeLabels)}`);
    assert(modeChoice(2) === undefined, 'the "Choose a Boss" mode must be gone');

    // Emulate browser layout for the character panel: its rect travels up with
    // the page scroll, so bottom <= 0 means "the panel has been scrolled past".
    charPanelEl = findByClass(pageRoot, 'char-inputs-grid').parentElement;
    assert(!!charPanelEl, 'character panel missing');
    assert(String(charPanelEl.className || '').split(/\s+/).includes('character-inputs-section'),
        `Damage Calculator character panel must share the My Damage mobile styles (got "${charPanelEl.className}")`);
    charPanelEl.getBoundingClientRect = () => ({
        top: charPanelRect.top - sandbox.scrollY,
        bottom: charPanelRect.bottom - sandbox.scrollY,
        left: 0,
        right: 600,
        width: 600,
        height: charPanelRect.bottom - charPanelRect.top,
    });
});

check('arrow: hidden at the top of the page', () => {
    assert(jumpButton.style.display === 'none',
        `expected hidden at scrollY=0, got "${jumpButton.style.display}"`);
});

check('arrow: appears once the Your Character container is scrolled past', () => {
    sandbox.scrollY = charPanelRect.bottom + 1;             // 1px past the panel's end
    fireWindowScroll();
    assert(jumpButton.style.display === 'flex',
        `expected visible just after the panel ends, got "${jumpButton.style.display}"`);

    modeChoice(0).dispatchEvent(new EventCtor('click'));   // Damage Received (manual)
    assert(jumpButton.style.display === 'flex',
        'arrow must also show in the Damage Received mode');

    modeChoice(1).dispatchEvent(new EventCtor('click'));   // Recent Events
    assert(jumpButton.style.display === 'flex', 'arrow must stay visible in Recent Events');

    sandbox.scrollY = 0;
    fireWindowScroll();
    assert(jumpButton.style.display === 'none',
        `expected hidden once back at the top, got "${jumpButton.style.display}"`);
});

check('arrow: threshold is the END of the Your Character container', () => {
    sandbox.scrollY = 0;

    charPanelRect.top = 100;
    charPanelRect.bottom = 500;                             // panel still on screen
    fireWindowScroll();
    assert(jumpButton.style.display === 'none',
        'arrow must stay hidden while part of the character panel is visible');

    charPanelRect.bottom = 1;                               // bottom edge almost gone
    fireWindowScroll();
    assert(jumpButton.style.display === 'none',
        'arrow must stay hidden until the panel bottom leaves the viewport');

    charPanelRect.top = -200;
    charPanelRect.bottom = 0;                               // exactly at the panel's end
    fireWindowScroll();
    assert(jumpButton.style.display === 'flex',
        'arrow must appear right after the end of the Your Character container');

    charPanelRect.top = -300;
    charPanelRect.bottom = -100;
    fireWindowScroll();
    assert(jumpButton.style.display === 'flex', 'arrow must stay visible further down');

    // Same rule through a real scroll: 1px past the panel end
    charPanelRect.top = 200;
    charPanelRect.bottom = 400;
    sandbox.scrollY = 401;
    fireWindowScroll();
    assert(jumpButton.style.display === 'flex',
        'arrow must appear 1px past the panel end when scrolling');

    // …and hide again when the panel comes back into view
    charPanelRect.top = 200;
    charPanelRect.bottom = 400;
    sandbox.scrollY = 0;
    fireWindowScroll();
    assert(jumpButton.style.display === 'none', 'arrow must hide while the panel is visible');
});

check('arrow: an all-zero (not yet laid out) rect does not show the arrow', () => {
    const original = charPanelEl.getBoundingClientRect;
    charPanelEl.getBoundingClientRect = () => ({
        top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0,
    });
    sandbox.scrollY = 0;
    modeChoice(0).dispatchEvent(new EventCtor('click'));   // re-evaluates jump visibility
    assert(jumpButton.style.display === 'none',
        `zero-size rect must keep the arrow hidden, got "${jumpButton.style.display}"`);
    charPanelEl.getBoundingClientRect = original;
});

check('arrow: survives the detached render/attach window (content attached later)', () => {
    // js/app.js builds the page root first and attaches it to #content afterwards;
    // while it is detached the arrow must neither be updated nor discarded —
    // otherwise the arrow stays dead for the whole life of the page (the original
    // bug, still relevant when a renderer runs on a not-yet-attached tree).
    const pendingRoot = vm.runInContext(`
        (() => {
            const root = document.createElement('div');
            root.id = 'pending-page-root';
            showDamageCalculatorPage(root);
            return root;
        })()
    `, sandbox);
    const pendingArrow = findByClass(pendingRoot, 'dc-character-jump');
    assert(!!pendingArrow, 'second page arrow missing');
    // the stub defaults to "connected" — this page is built but NOT attached yet
    pendingArrow.isConnected = false;
    assert(pendingArrow.style.display === 'none',
        `arrow of a not-yet-attached page should stay hidden, got "${pendingArrow.style.display}"`);

    sandbox.scrollY = 400;
    fireWindowScroll();                                  // scroll during the transition
    assert(pendingArrow.style.display === 'none', 'detached arrow must not be updated');

    pendingArrow.isConnected = true;                     // …the transition attaches it
    documentStub.body.appendChild(pendingRoot);
    fireWindowScroll();
    assert(pendingArrow.style.display === 'flex',
        `arrow must work once attached (got "${pendingArrow.style.display}")`);

    assert((winListeners.scroll || []).length === 1,
        `expected a single global scroll listener, got ${(winListeners.scroll || []).length}`);

    // The first page is being replaced: its arrow is left untouched …
    jumpButton.isConnected = false;
    sandbox.scrollY = 0;
    fireWindowScroll();
    assert(pendingArrow.style.display === 'none', 'attached arrow should hide back at the top');
    assert(jumpButton.style.display === 'flex', 'stale arrow should keep its previous state');

    // … and it comes back to life if the page is restored (no permanent detach).
    jumpButton.isConnected = true;
    sandbox.scrollY = 0;
    fireWindowScroll();
    assert(jumpButton.style.display === 'none', 'first page arrow should sync again');
});


check('Custom ATK mode: type/class table renders and recalculates live', () => {
    modeChoice(0).dispatchEvent(new EventCtor('click'));
    const typeRows = () => findAllByClass(findByClass(pageRoot, 'dc-results-section'), 'dc-table-row')
        .filter(row => !row.className.includes('dc-table-header'));

    const rows = typeRows();
    assert(rows.length === 5, `expected 5 type rows, got ${rows.length}`);
    const firstRowCells = () => findAllByClass(typeRows()[0], 'dc-td-dmg').map(cell => textOf(cell));
    const before = firstRowCells();
    assert(before.length === 2, `expected Super + Extreme cells, got ${before.length}`);

    const atk = pageRoot.querySelector('#dc_enemy_atk');
    assert(!!atk, 'enemy ATK input missing');
    atk.value = '5000000';
    atk.dispatchEvent(new EventCtor('input'));
    assert(atk.value === '5,000,000', `enemy ATK input must use comma thousands, got ${atk.value}`);
    const after = firstRowCells();
    assert(after.join(' | ') !== before.join(' | '),
        `the Custom ATK table did not react to the enemy ATK (${before.join(' | ')})`);
    console.log(`      (${rows.length} rows · STR row: ${after.join(' | ')})`);
});

check('recent mode: compact cards for every type/class', () => {
    modeChoice(1).dispatchEvent(new EventCtor('click'));
    const grid = findByClass(pageRoot, 'dc-recent-grid');
    assert(!!grid, 'recent grid missing');
    recentCards = grid.children.filter(c => String(c.className || '').includes('dc-recent-boss'));
    assert(recentCards.length > 0, 'no recent cards rendered');
    recentCards.forEach((card, i) => {
        assert(/^(STR|TEQ|INT|PHY|AGL)$/.test(String((card.dataset || {}).enemyType || '')),
            `card ${i} lacks its enemy type colour attribute (got ${(card.dataset || {}).enemyType})`);
        assert(!!findByClass(card, 'dc-recent-head'), `card ${i} lacks the compact header`);
        assert(!!findByClass(card, 'dc-recent-info'), `card ${i} lacks the info column`);
        const inputPanel = findByClass(card, 'dc-benchmark-inputs');
        if (inputPanel) {
            const bossTitle = (inputPanel.children || [])
                .find(child => child.tagName === 'STRONG' && textOf(child) === 'Boss inputs');
            if (bossTitle) {
                assert((inputPanel.querySelectorAll('input') || []).length > 0,
                    `card ${i} shows "Boss inputs" without any inputs`);
            }
        }
        const damageColumn = findByClass(card, 'dc-recent-damage-column');
        assert(!!damageColumn, `card ${i} lacks damage output`);
        assert(textOf(damageColumn).startsWith('Damage received'),
            `card ${i}: damage output heading missing`);
        assert(/DMG/.test(textOf(damageColumn)), `card ${i}: damage output has no values`);
    });
    console.log(`      (${recentCards.length} compact cards rendered)`);
});

check('recent mode: card headings show only the enemy name', () => {
    const names = JSON.parse(vm.runInContext(
        `JSON.stringify(getRecentBossEntries().map(entry => entry.enemy.name))`, sandbox));
    assert(names.length === recentCards.length,
        `expected ${names.length} cards, got ${recentCards.length}`);
    recentCards.forEach((card, i) => {
        const heading = (findByClass(card, 'dc-recent-info').children || [])
            .find(child => child.tagName === 'H3');
        assert(!!heading, `card ${i} has no heading`);
        assert(heading.textContent === names[i],
            `card ${i} heading must be just the name "${names[i]}", got "${heading.textContent}"`);
        assert(!heading.textContent.includes(' · '),
            `card ${i} still shows the type/class prefix: ${heading.textContent}`);
    });
    console.log(`      (headings: ${names.slice(0, 3).join(', ')} …)`);
});

check('recent mode: damage recomputes when a character input changes', () => {
    assert(recentCards.length > 0, 'no recent cards to test');
    const standardColumn = findByClass(recentCards[0], 'dc-recent-damage-column');
    const before = textOf(standardColumn);
    assert(/DMG/.test(before), `unexpected damage text: ${before}`);

    const defense = pageRoot.querySelector('#char_defense');
    assert(!!defense, 'char_defense input not rendered');
    const currentDef = parseFloat(String(defense.value).replace(/,/g, '')) || 0;
    defense.value = String(currentDef + 100000);
    defense.dispatchEvent(new EventCtor('input'));
    assert(defense.value.includes(','), `char DEF input must use comma thousands, got ${defense.value}`);

    const after = textOf(standardColumn);
    assert(after !== before,
        `recent damage did not react to char_defense (before: ${before} | after: ${after})`);
    console.log(`      (standard DMG before: ${before}\n       standard DMG after : ${after})`);

    recentCards.forEach((card, i) => {
        const col = findByClass(card, 'dc-recent-damage-column');
        assert(/DMG/.test(textOf(col)), `card ${i} has no damage after the update`);
    });
});

check('recent mode: checkbox character input also refreshes the damage', () => {
    const standardColumn = findByClass(recentCards[0], 'dc-recent-damage-column');
    const before = textOf(standardColumn);
    const guard = pageRoot.querySelector('#char_passive_guard');
    assert(!!guard, 'char_passive_guard input not rendered');
    guard.checked = true;
    guard.dispatchEvent(new EventCtor('change'));
    const after = textOf(standardColumn);
    assert(after !== before, `passive guard did not change damage (before: ${before} | after: ${after})`);
});

check('character checkbox: clicking the label does not double-toggle Passive Guard', () => {
    const guard = pageRoot.querySelector('#char_passive_guard');
    const group = guard.parentElement;
    const label = (group.children || []).find(child => child.tagName === 'LABEL');
    assert(!!label, 'Passive Guard label missing');
    let changes = 0;
    guard.addEventListener('change', () => { changes++; });
    const before = guard.checked;

    // Label clicks bubble to the group, but must be left to native activation.
    label.dispatchEvent(new EventCtor('click', { bubbles: true }));
    assert(guard.checked === before, 'JS must not toggle the checkbox on a label click');
    assert(changes === 0, `label click dispatched a synthetic change (${changes})`);

    // Simulate the browser's native label activation.
    guard.click();
    assert(guard.checked === !before, 'native label activation must toggle the checkbox');
    assert(changes === 1, `label click must fire exactly one change, got ${changes}`);

    // Clicking the toggle body must also toggle exactly once.
    changes = 0;
    group.click();
    assert(guard.checked === before, 'group click must toggle the checkbox back');
    assert(changes === 1, `toggle click must fire exactly one change, got ${changes}`);
});

check('recent mode: labels and passive conditions are never truncated', () => {
    const css = read('css/style.css');
    const ruleOf = (selector) => {
        const start = css.indexOf(selector);
        if (start < 0) return '';
        return css.slice(start, css.indexOf('}', start) + 1);
    };
    const labelRule = ruleOf('.dc-recent-boss .dc-boss-damage-item span');
    const chipRule = ruleOf('.dc-recent-passive-chip');
    assert(labelRule && !/text-overflow|nowrap/.test(labelRule),
        `damage labels must not be cut off: ${labelRule.trim()}`);
    assert(chipRule && !/text-overflow|nowrap|ch\)/.test(chipRule),
        `passive chips must not be cut off: ${chipRule.trim()}`);

    // the rendered labels come from the data, in full (no ellipsis in JS either)
    const labels = recentCards.flatMap(card => findAllByClass(card, 'dc-boss-damage-item')
        .map(item => (item.children.find(child => child.tagName === 'SPAN') || {}).textContent || ''));
    assert(labels.length > 0, 'no damage labels rendered');
    labels.forEach(label => assert(label.length > 1, `damaged label: "${label}"`));
    const longest = labels.reduce((best, label) => (label.length > best.length ? label : best), '');
    assert(!labels.some(label => /…$/.test(label)), `a label was cut with an ellipsis: ${labels.join(' · ')}`);
    console.log(`      (labels: ${[...new Set(labels)].join(' · ')} | longest: "${longest}")`);
});

check('recent mode: benchmark inputs are editable', () => {
    let editableCards = 0;
    recentCards.forEach((card, i) => {
        const panel = findByClass(card, 'dc-benchmark-inputs');
        if (!panel) return;
        const inputs = panel.querySelectorAll('input') || [];
        assert(inputs.length > 0, `card ${i}: empty benchmark input panel`);
        editableCards++;
    });
    assert(editableCards > 0, 'no recent card exposes editable boss inputs');
    console.log(`      (${editableCards} cards expose editable boss inputs)`);
});

check('benchmarks: two sub-sections, "Recent Events" shown first', () => {
    modeChoice(1).dispatchEvent(new EventCtor('click'));           // Boss Benchmarks
    const tabs = findByClass(pageRoot, 'dc-subtabs');
    assert(!!tabs, 'sub-section tabs missing');
    const subtabs = childrenByClass(tabs, 'dc-subtab');
    assert(subtabs.length === 2, `expected 2 sub-sections, got ${subtabs.length}`);
    assert(subtabs[0].textContent === 'Recent Events', `first sub-tab: ${subtabs[0].textContent}`);
    assert(subtabs[1].textContent === 'Highest Damage Bosses', `second sub-tab: ${subtabs[1].textContent}`);
    assert(subtabs[0].classList.contains('active'), 'Recent Events must be active by default');
    assert(!subtabs[1].classList.contains('active'), 'the top list must not be active by default');
    const grid = findByClass(pageRoot, 'dc-recent-grid');
    assert(grid.children.length === 10, `expected 10 recent cards, got ${grid.children.length}`);
});

check('benchmarks: "Highest Damage Bosses" lists 5 ranked, live cards', () => {
    const subtabs = childrenByClass(findByClass(pageRoot, 'dc-subtabs'), 'dc-subtab');
    subtabs[1].dispatchEvent(new EventCtor('click'));
    assert(subtabs[1].classList.contains('active') && !subtabs[0].classList.contains('active'),
        'the active sub-tab did not switch');

    const cards = findByClass(pageRoot, 'dc-recent-grid').children;
    assert(cards.length > 0 && cards.length <= 5,
        `expected 1-5 bosses above the last-5 average, got ${cards.length}`);
    const ranks = cards.map(card => {
        const badge = findByClass(card, 'dc-recent-rank');
        assert(!!badge, 'rank badge missing');
        return textOf(badge);
    });
    const expectedRanks = cards.map((_, i) => `#${i + 1}`).join(',');
    assert(ranks.join(',') === expectedRanks, `unexpected rank badges: ${ranks.join(',')}`);

    const metrics = JSON.parse(vm.runInContext(
        `JSON.stringify(getHighestDamageBosses().map(boss => boss.m))`, sandbox));
    for (let i = 1; i < metrics.length; i++) {
        assert(metrics[i - 1] >= metrics[i],
            `top list is not sorted by metric: ${metrics[i - 1]} < ${metrics[i]}`);
    }

    const firstColumn = findByClass(cards[0], 'dc-recent-damage-column');
    const before = textOf(firstColumn);
    const defense = pageRoot.querySelector('#char_defense');
    defense.value = String((parseFloat(defense.value) || 0) + 25000);
    defense.dispatchEvent(new EventCtor('input'));
    assert(textOf(firstColumn) !== before,
        'the top list must also follow the character values');
    console.log(`      (top: ${ranks.map((rank, i) => rank + ' ' + cardName(cards[i])).join(' | ')})`);
});

check('validation: out-of-range numeric fields show accessible text and clamp on blur', () => {
    const dr = pageRoot.querySelector('#char_damage_reduction');
    assert(!!dr, 'char_damage_reduction input missing');
    const original = dr.value;
    dr.value = '150';
    dr.dispatchEvent(new EventCtor('input'));
    const errorEl = dr.parentElement.querySelector('#char_damage_reduction-error');
    assert(!!errorEl, 'field error element must be created next to the input');
    assert(/between 0 and 100/.test(String(errorEl.textContent || '')),
        `error text must describe the valid range, got "${errorEl && errorEl.textContent}"`);
    dr.dispatchEvent(new EventCtor('blur'));
    assert(String(dr.value) === '100', `out-of-range value must be clamped to 100 on blur, got "${dr.value}"`);
    assert(String(errorEl.textContent || '') === '', 'error text must clear after clamping');
    // Restore the field so later checks keep their baseline character stats.
    dr.value = original;
    dr.dispatchEvent(new EventCtor('input'));
    console.log('      (range error text + clamp on blur)');
});

check('validation: DEF with thousands separators parses cleanly and errors stay inside the field wrapper', () => {
    const defense = pageRoot.querySelector('#char_defense');
    assert(!!defense, 'char_defense input missing');
    const original = defense.value;
    defense.value = '1,500,000';
    defense.dispatchEvent(new EventCtor('input'));
    const errorEl = defense.parentElement.querySelector('#char_defense-error');
    assert(!!errorEl, 'DEF field error element must exist');
    assert(String(errorEl.textContent || '') === '',
        `DEF "1,500,000" must not raise an error, got "${errorEl.textContent}"`);
    assert(String(defense.value) === '1,500,000',
        `DEF value must stay comma formatted, got "${defense.value}"`);
    assert(errorEl.parentElement === defense.parentElement,
        'field error must live inside the field wrapper (below the input)');
    assert(!String(errorEl.parentElement.className || '').includes('char-inputs-grid'),
        'field error must not be a direct grid cell');
    // Restore the baseline DEF value for later checks.
    defense.value = original;
    defense.dispatchEvent(new EventCtor('input'));
    console.log('      (DEF "1,500,000" parses with commas; error stays in the field wrapper)');
});

check('character state: share params omit defaults; presets save/load via localStorage', () => {
    localStorageMap.clear();
    const defense = pageRoot.querySelector('#char_defense');
    const typeSel = pageRoot.querySelector('#char_type');
    const drInput = pageRoot.querySelector('#char_damage_reduction');
    assert(!!defense && !!typeSel && !!drInput, 'character inputs missing');
    const originalDef = defense.value;
    const originalType = typeSel.value;
    const originalDr = drInput.value;
    // Point the document registry at this page's inputs (global helpers such as
    // getCharacterShareParams use document.getElementById).
    defense.id = defense.id;
    typeSel.id = typeSel.id;
    drInput.id = drInput.id;

    defense.value = '1500000';
    defense.dispatchEvent(new EventCtor('input'));
    typeSel.value = 'TEQ';
    typeSel.dispatchEvent(new EventCtor('change'));

    const params = JSON.parse(vm.runInContext('JSON.stringify(getCharacterShareParams())', sandbox));
    assert(params.c_def === '1500000', `DEF must be shared as c_def, got ${JSON.stringify(params)}`);
    assert(params.c_ty === 'TEQ', `type must be shared as c_ty, got ${JSON.stringify(params)}`);
    assert(!('c_cl' in params), 'default class must be omitted from the shared URL');
    const shared = vm.runInContext("withCharacterQuery('/events/1769/17690015/')", sandbox);
    assert(shared.includes('?c_ty=TEQ') && shared.includes('c_def=1500000'),
        `share URL must carry c_ty/c_def, got ${shared}`);

    vm.runInContext('saveCharacterPreset(0)', sandbox);
    const saved = JSON.parse(localStorageMap.get('dokkan_char_presets_v1') || 'null');
    assert(Array.isArray(saved) && saved[0] && saved[0].values
        && Number(saved[0].values.char_defense) === 1500000 && saved[0].values.char_type === 'TEQ',
        `preset slot 1 must be stored in localStorage, got ${JSON.stringify(saved)}`);

    // Change the inputs, then load the preset back.
    drInput.value = '33';
    drInput.dispatchEvent(new EventCtor('input'));
    defense.value = '5';
    defense.dispatchEvent(new EventCtor('input'));
    const applied = vm.runInContext('applyCharacterValues(readCharacterPresets()[0].values)', sandbox);
    assert(applied === true, 'preset apply must report success');
    assert(String(defense.value).replace(/,/g, '') === '1500000',
        `preset load must restore DEF, got ${defense.value}`);
    assert(typeSel.value === 'TEQ', `preset load must restore type, got ${typeSel.value}`);
    assert(String(drInput.value) === '0', `preset load must restore DR to the saved 0, got ${drInput.value}`);

    // Restore the baseline for the following checks.
    defense.value = originalDef;
    defense.dispatchEvent(new EventCtor('input'));
    typeSel.value = originalType;
    typeSel.dispatchEvent(new EventCtor('change'));
    drInput.value = originalDr;
    drInput.dispatchEvent(new EventCtor('input'));
    localStorageMap.clear();
    console.log('      (c_def/c_ty share params omit defaults; preset slot save/load works)');
});

check('character state: shared links sanitize c_* and never overwrite localStorage', () => {
    localStorageMap.clear();
    const defense = pageRoot.querySelector('#char_defense');
    const typeSel = pageRoot.querySelector('#char_type');
    const drInput = pageRoot.querySelector('#char_damage_reduction');
    const advanced = findByClass(pageRoot, 'char-advanced');
    assert(!!defense && !!typeSel && !!drInput, 'character inputs missing');
    assert(!!advanced, 'Advanced modifiers disclosure missing');
    const originalDef = defense.value;
    const originalType = typeSel.value;
    const originalDr = drInput.value;
    defense.id = defense.id;
    typeSel.id = typeSel.id;
    drInput.id = drInput.id;

    try {
        localStorageMap.set('charInput_char_defense', '777');
        const applied = vm.runInContext(
            "applyCharacterValues({ char_type: 'FOO', char_damage_reduction: '9999', char_defense: '1,500,000' }, null, { persist: false })",
            sandbox);
        assert(applied === true, 'valid shared values must apply');
        assert(typeSel.value !== 'FOO', `unknown select option must be ignored, got ${typeSel.value}`);
        assert(String(drInput.value) === '100', `shared DR must be clamped to 100, got ${drInput.value}`);
        assert(String(defense.value).replace(/,/g, '') === '1500000', `shared DEF must apply, got ${defense.value}`);
        assert(localStorageMap.get('charInput_char_defense') === '777',
            'shared link must not overwrite saved localStorage values');
        assert(advanced.open === true, 'advanced modifiers must open when a non-default advanced value applies');
    } finally {
        // Always restore the baseline for later checks.
        localStorageMap.clear();
        defense.value = originalDef;
        defense.dispatchEvent(new EventCtor('input'));
        typeSel.value = originalType;
        typeSel.dispatchEvent(new EventCtor('change'));
        drInput.value = originalDr;
        drInput.dispatchEvent(new EventCtor('input'));
    }
    console.log('      (c_* whitelist/clamp; localStorage untouched by shared links; advanced auto-opens)');
});

check('survive badge: empty/zero/invalid Team HP falls back to the hint; SAFE/DANGER/KO otherwise', () => {
    const enemyId = vm.runInContext(`(() => {
        for (const e of gameData.events) for (const s of e.stages) {
            const bs = (s.battles && s.battles.length) ? s.battles : [{ phases: s.phases || [] }];
            for (const b of bs) for (const p of b.phases || []) for (const en of p.enemies || []) return String(en.id);
        }
        return '';
    })()`, sandbox);
    assert(!!enemyId, 'no enemy id found in gameData');

    const badge = makeEl('p');
    badge.id = 'survive-badge';
    documentStub.body.appendChild(badge);
    const hpInput = makeEl('input');
    hpInput.id = 'team_hp';
    documentStub.body.appendChild(hpInput);

    try {
        vm.runInContext(`phaseDamageUpperBounds['${enemyId}'] = 2000000;`, sandbox);
        const refresh = () => vm.runInContext(`updateSurviveBadge(['${enemyId}'])`, sandbox);

        hpInput.value = '';
        refresh();
        assert(badge.className === 'survive-badge idle' && /Enter Team HP/.test(badge.textContent),
            `empty HP must show the hint, got "${badge.className}" / "${badge.textContent}"`);
        hpInput.value = '0';
        refresh();
        assert(badge.className === 'survive-badge idle', `Team HP 0 must not produce a verdict, got "${badge.className}"`);
        hpInput.value = 'abc';
        refresh();
        assert(badge.className === 'survive-badge idle', `invalid HP must not produce a verdict, got "${badge.className}"`);
        hpInput.value = '1000000';
        refresh();
        assert(badge.className === 'survive-badge ko' && /^KO/.test(badge.textContent),
            `HP below the hit must be KO, got "${badge.textContent}"`);
        hpInput.value = '3000000';
        refresh();
        assert(badge.className === 'survive-badge danger' && /^DANGER/.test(badge.textContent),
            `hit >= 50% HP must be DANGER, got "${badge.textContent}"`);
        hpInput.value = '6000000';
        refresh();
        assert(badge.className === 'survive-badge safe' && /^SAFE/.test(badge.textContent),
            `hit < 50% HP must be SAFE, got "${badge.textContent}"`);

        // A shared link must not touch the saved Team HP either.
        localStorageMap.set('dokkan_team_hp', '5000000');
        vm.runInContext("applyCharacterValues({ char_defense: '1234' }, null, { persist: false })", sandbox);
        assert(localStorageMap.get('dokkan_team_hp') === '5000000',
            'shared character link must not overwrite dokkan_team_hp');
    } finally {
        hpInput.value = '';
        localStorageMap.delete('dokkan_team_hp');
        vm.runInContext(`delete phaseDamageUpperBounds['${enemyId}'];`, sandbox);
        // Drop the two stub nodes from the shared body.
        documentStub.body.children.length = Math.max(0, documentStub.body.children.length - 2);
    }
    console.log('      (HP 0/invalid -> hint; KO/DANGER/SAFE thresholds; shared link leaves dokkan_team_hp)');
});

check('utilities: applyStyleText splits on the first colon and forwards !important', () => {
    sandbox.__styleCalls = [];
    vm.runInContext(`applyStyleText({
        style: { setProperty: function (prop, value, priority) { __styleCalls.push([prop, value, priority || '']); } }
    }, 'color:red; background:url(http://example.test/a:b); font-weight:700 !important;');`, sandbox);
    const calls = sandbox.__styleCalls || [];
    assert(calls.length === 3, `expected 3 declarations, got ${JSON.stringify(calls)}`);
    assert(calls[0][0] === 'color' && calls[0][1] === 'red' && calls[0][2] === '',
        `plain declaration mismatch: ${JSON.stringify(calls[0])}`);
    assert(calls[1][0] === 'background' && calls[1][1] === 'url(http://example.test/a:b)',
        `value with inner colons must survive the split: ${JSON.stringify(calls[1])}`);
    assert(calls[2][0] === 'font-weight' && calls[2][1] === '700' && calls[2][2] === 'important',
        `!important must be forwarded as the third argument: ${JSON.stringify(calls[2])}`);

    // Fallback path (no setProperty, as in the DOM shim): plain property assign.
    const fallback = { style: {} };
    sandbox.__fallbackEl = fallback;
    vm.runInContext('applyStyleText(__fallbackEl, "color:blue; margin-top:4px !important");', sandbox);
    assert(fallback.style.color === 'blue' && fallback.style['margin-top'] === '4px',
        `fallback must strip the !important marker and assign plain properties: ${JSON.stringify(fallback.style)}`);
    delete sandbox.__styleCalls;
    delete sandbox.__fallbackEl;
    console.log('      (first-colon split, URL colons kept, !important -> setProperty priority)');
});

check('benchmarks: switching back to "Recent Events" restores the 10 cards', () => {
    const subtabs = childrenByClass(findByClass(pageRoot, 'dc-subtabs'), 'dc-subtab');
    subtabs[0].dispatchEvent(new EventCtor('click'));
    const cards = findByClass(pageRoot, 'dc-recent-grid').children;
    assert(cards.length === 10, `expected 10 cards again, got ${cards.length}`);
    assert(!findByClass(cards[0], 'dc-recent-rank'), 'recent cards must not carry a rank badge');
});

check('benchmarks: top list matches scripts/find-max-bosses.js', () => {
    const app = JSON.parse(vm.runInContext(`
        JSON.stringify(getHighestDamageBosses().map((boss, index) => ({
            rank: index + 1,
            name: boss.enemy.name,
            type: boss.type,
            class: boss.class,
            standard: Math.round(boss.a),
            full: Math.round(boss.b),
            metric: Math.round(boss.m),
            where: boss.event.name + ' / ' + boss.stage.name,
        })))`, sandbox));

    assert(referenceTop.length > 0 && referenceTop.length <= 5,
        `reference script printed ${referenceTop.length} top bosses (expected 1-5)`);
    assert(app.length === referenceTop.length, `expected ${referenceTop.length} bosses, got ${app.length}`);
    app.forEach((boss, i) => {
        const ref = referenceTop[i];
        assert(boss.rank === ref.rank, `#${i + 1}: rank ${boss.rank} ≠ ${ref.rank}`);
        assert(boss.name === ref.name, `#${i + 1}: expected "${ref.name}", got "${boss.name}"`);
        assert(boss.type === ref.type && boss.class === ref.class,
            `#${i + 1}: expected ${ref.type}/${ref.class}, got ${boss.type}/${boss.class}`);
        assert(boss.standard === ref.standard && boss.full === ref.full,
            `#${i + 1}: a/b ${boss.standard}/${boss.full} ≠ ${ref.standard}/${ref.full}`);
        assert(boss.metric === ref.metric, `#${i + 1}: metric ${boss.metric} ≠ ${ref.metric}`);
        assert(boss.where === ref.where, `#${i + 1}: "${boss.where}" ≠ "${ref.where}"`);
    });
    console.log(`      (top5: ${app.map(boss => boss.name).join(', ')})`);
});

check('benchmarks: "Recent Events" picks match scripts/find-max-bosses.js', () => {
    const app = JSON.parse(vm.runInContext(`
        JSON.stringify(getRecentBossEntries().map(boss => ({
            key: boss.key,
            name: boss.enemy.name,
            standard: Math.round(boss.a),
            full: Math.round(boss.b),
            metric: Math.round(boss.m),
        })))`, sandbox));

    assert(referenceRecent.length === app.length,
        `reference lists ${referenceRecent.length} picks, app ${app.length}`);
    app.forEach((boss, i) => {
        const ref = referenceRecent[i];
        assert(boss.key === ref.key, `pick ${i}: expected key ${ref.key}, got ${boss.key}`);
        assert(boss.name === ref.name, `${ref.key}: expected "${ref.name}", got "${boss.name}"`);
        assert(boss.metric === ref.metric, `${ref.key}: metric ${boss.metric} ≠ ${ref.metric}`);
        assert(boss.standard === ref.standard && boss.full === ref.full,
            `${ref.key}: a/b ${boss.standard}/${boss.full} ≠ ${ref.standard}/${ref.full}`);
    });
    console.log(`      (recent: ${app.map(boss => boss.name).join(', ')})`);
});

check('benchmarks: final boss is the highest-metric enemy across last-battle phases', () => {
    const rows = JSON.parse(vm.runInContext(`
        (() => {
            const out = [];
            for (const event of gameData.events || []) {
                for (const stage of event.stages || []) {
                    if (stage.visible === false) continue;
                    const battles = stage.battles && stage.battles.length ? stage.battles : [{ phases: stage.phases || [] }];
                    const battle = battles[battles.length - 1];
                    const phases = (battle && battle.phases) || [];
                    let expectedId = null;
                    let expectedM = -Infinity;
                    let candidates = 0;
                    for (const phase of phases) {
                        for (const enemy of (phase.enemies || []).filter(item => item && item.id)) {
                            candidates++;
                            const standard = getBenchmarkStandardInputs(phase, enemy);
                            const full = getBenchmarkFullInputs(phase, enemy);
                            const m = getBenchmarkMetric(enemy, standard, full).m;
                            if (m > expectedM) { expectedM = m; expectedId = enemy.id; }
                        }
                    }
                    const chosen = getStageFinalBoss(stage);
                    out.push({ stage: stage.name, candidates, expectedId, chosenId: chosen && chosen.enemy && chosen.enemy.id });
                }
            }
            return JSON.stringify(out);
        })()
    `, sandbox));
    assert(rows.length > 0, 'expected benchmark stages in the data');
    assert(rows.some(row => row.candidates > 1), 'expected stages with multiple enemy candidates');
    rows.forEach(row => {
        assert(row.chosenId === row.expectedId,
            `stage ${row.stage}: expected ${row.expectedId} (highest m), got ${row.chosenId}`);
    });
    console.log(`      (${rows.length} stages · ${rows.filter(row => row.candidates > 1).length} with multiple candidates picked by highest m)`);
});

check('benchmarks: Recent and Top lists use every enemy of the last battle (stage sample only for averages)', () => {
    const result = JSON.parse(vm.runInContext(`
        (() => {
            const recent = getRecentBossEntries();
            const phySuper = recent.find(boss => boss.key === 'PHY_Super');
            const top = getHighestDamageBosses();
            const topHasNonStageBoss = top.some(boss => {
                const stageBoss = getStageFinalBoss(boss.stage);
                return stageBoss && stageBoss.enemy.id !== boss.enemy.id;
            });
            return JSON.stringify({
                phySuper: phySuper ? phySuper.enemy.name : null,
                candidateCount: getAllBenchmarkEnemyCandidates().length,
                stageSampleCount: getAllBenchmarkBosses().length,
                topCount: top.length,
                topHasNonStageBoss,
            });
        })()
    `, sandbox));
    assert(result.candidateCount > result.stageSampleCount,
        `enemy candidate pool (${result.candidateCount}) must include more than stage samples (${result.stageSampleCount})`);
    assert(!!result.phySuper && /Trunks/i.test(result.phySuper),
        `PHY_Super should pick Super Saiyan Trunks (Future), got ${result.phySuper}`);
    assert(result.topCount > 0, 'top list must not be empty');
    assert(result.topHasNonStageBoss,
        'Highest Damage Bosses must also consider non-stage-sample enemies of the last battle');
    console.log(`      (candidates: ${result.candidateCount} vs stage samples: ${result.stageSampleCount} · PHY_Super: ${result.phySuper})`);
});

check('responsive: tool-card spacing, event artwork and benchmark containers', () => {
    const styleCss = read('css/style.css').replace(/\s+/g, ' ');
    const responsiveCss = read('css/responsive.css').replace(/\s+/g, ' ');

    // (1) the Damage Calculator tool card is held away from the "Events" title
    assert(/\.tools-section \{ [^}]*margin-bottom: 3\dpx/.test(styleCss),
        'the tools section needs bottom spacing before the Events title');

    // (2) event artwork stays compact: more events per row on tablets/phones
    assert(/#events-grid \{ grid-template-columns: repeat\(auto-fill, minmax\(240px, 1fr\)\)/.test(responsiveCss),
        'tablet-landscape event grid must keep compact tiles');
    assert(/#events-grid \{ grid-template-columns: repeat\(auto-fill, minmax\(180px, 1fr\)\)/.test(responsiveCss),
        'portrait-tablet event grid must show more events per row');
    assert(/#events-grid \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/.test(responsiveCss),
        'phones must show a compact 3-column event grid');
    assert(/\.event-card \{ width: 100%; max-width: 100%/.test(responsiveCss),
        'event artwork must fill the column on small screens');
    assert(/\.dc-recent-grid \{ grid-template-columns: 1fr;/.test(responsiveCss),
        'benchmark cards must stay in a single column');
    const themeCss = read('css/theme.css').replace(/\s+/g, ' ');
    assert(/\.dc-recent-grid \{ display: grid; grid-template-columns: repeat\(auto-fill, minmax\(330px, 1fr\)\);/.test(styleCss)
        && /@media \(min-width: 769px\) \{ \.dc-recent-boss \.enemy-image-container \{ width: 76px; height: 76px; flex: 0 0 76px; \} \.dc-recent-grid \{ grid-template-columns: repeat\(auto-fill, minmax\(350px, 1fr\)\); \}/.test(styleCss),
        'benchmark grid must show 2-3 cards per row on desktop');
    assert(!/\.dc-recent-grid \{ grid-template-columns: 1fr; \}/.test(themeCss),
        'theme must not force the benchmark grid to a single column on desktop');
    assert(/\.dc-benchmark-inputs \{ display: flex; flex-direction: column; gap: 8px; \}/.test(themeCss),
        'benchmark inputs must stack like the Browse events phase inputs');
    assert(/\.dc-benchmark-inputs \.form-group \{ margin: 0; padding: 0; border: 0; background: transparent; display: flex; flex-direction: column; gap: 4px; text-align: left; \}/.test(themeCss),
        'benchmark form groups must match the Browse events input groups');
    assert(/\.dc-benchmark-inputs \.form-group input\[type="number"\], \.dc-benchmark-inputs \.form-group input\[type="text"\] \{ min-width: 0; width: 100%; max-width: 100%; min-height: 34px; padding: 6px 9px; border-radius: 8px;/.test(themeCss),
        'benchmark inputs must share the phase-enemy input style on desktop and mobile');
    assert(/\[data-enemy-type="STR"\] \{ --enemy-type-color:/.test(themeCss)
        && /\.enemy-form\[data-enemy-type\], \.dc-recent-boss\[data-enemy-type\] \{ border-color: var\(--enemy-type-border/.test(themeCss),
        'enemy containers must carry the type-colour accent in phases and benchmarks');
    assert(/\.card-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/.test(responsiveCss),
        'phones must show stages and battles in two columns');
    assert(/\.breadcrumb \{ display: inline-block; width: auto; max-width: 100%;/.test(responsiveCss),
        'mobile breadcrumb must size to its content like desktop');

    // (3) benchmark enemy containers grow on anything bigger than a phone
    assert(/@media \(min-width: 769px\) \{ \.dc-recent-boss \.enemy-image-container \{ width: 76px/.test(styleCss),
        'benchmark containers must be larger than a phone on desktop');
    assert(/\.dc-recent-boss \.enemy-image-container \{ margin: 0; width: 52px/.test(styleCss),
        'phones must keep the compact 52px benchmark container');
});

check('benchmarks: state survives a phase round trip (sub-section + edits)', () => {
    // 1) somewhere the user can navigate back FROM: an event phase
    const phaseInfo = JSON.parse(vm.runInContext(`
        (() => {
            const container = document.createElement('div');
            container.id = 'enemy-forms-container';
            document.body.appendChild(container);
            const entry = getRecentBossEntries()[0];
            window.__benchEntry = entry;
            displayEnemiesForPhase(container, entry.phase, 1);
            return JSON.stringify({
                phaseId: entry.phase.id,
                enemyId: entry.enemy.id,
                inputId: entry.enemy.inputs && entry.enemy.inputs[0] ? entry.enemy.inputs[0].id : null,
            });
        })()
    `, sandbox));

    // 2) in Boss Benchmarks, pick "Highest Damage Bosses" and edit a boss input
    modeChoice(1).dispatchEvent(new EventCtor('click'));
    const subtabs = childrenByClass(findByClass(pageRoot, 'dc-subtabs'), 'dc-subtab');
    subtabs[1].dispatchEvent(new EventCtor('click'));
    const cards = findByClass(pageRoot, 'dc-recent-grid').children;
    let candidate = null;
    let bossInput = null;
    for (const current of cards) {
        const panel = findByClass(current, 'dc-benchmark-inputs');
        if (!panel) continue;
        const inputs = (panel.querySelectorAll('input') || []).filter(el => el.type !== 'checkbox');
        if (inputs.length) { candidate = current; bossInput = inputs[0]; break; }
    }
    assert(!!candidate && !!bossInput, 'no benchmark card exposes an editable boss input');
    bossInput.value = '12345';
    bossInput.dispatchEvent(new EventCtor('input'));
    const editedId = bossInput.id;
    const cardIndex = cards.indexOf(candidate);

    // 3) link to the event phase through the card's image link (now a real anchor)
    const imageLink = findByClass(candidate, 'dc-boss-image-link');
    assert(!!imageLink, 'benchmark cards must link to their phase');
    const phaseHref = String(imageLink.href || '');
    assert(/^\/events\/[^/]+\/[^/]+\/(?:[^/]+\/)?\?phase=[^&]+/.test(phaseHref)
        && !/\.html/.test(phaseHref),
        `benchmark link must point to clean phase URL with phase query, got ${phaseHref}`);

    // 4) edit a character value while on the phase screen (triggers a recalculation)
    const defense = pageRoot.querySelector('#char_defense');
    if (defense) {
        defense.value = '42000';
        defense.dispatchEvent(new EventCtor('input'));
    }

    // 5) go back to the calculator — same sub-section, same boss input
    //    (the MPA page is rendered again with damageCalculatorSession.mode)
    const returnedRoot = vm.runInContext(`
        (() => {
            const root = document.createElement('div');
            root.id = 'page-root-return';
            document.body.appendChild(root);
            showDamageCalculatorPage(root, damageCalculatorSession.mode);
            return root;
        })()
    `, sandbox);
    const returnSubtabs = childrenByClass(findByClass(returnedRoot, 'dc-subtabs'), 'dc-subtab');
    assert(returnSubtabs[1].classList.contains('active'),
        'Boss Benchmarks must reopen on the sub-section the user left');
    const returnedCards = findByClass(returnedRoot, 'dc-recent-grid').children;
    assert(returnedCards.length === cards.length,
        `expected ${cards.length} cards again, got ${returnedCards.length}`);
    const restored = findByClass(returnedCards[cardIndex], 'dc-benchmark-inputs')
        .querySelector(`[id="${editedId}"]`);
    assert(!!restored && restored.value === '12345',
        `boss input must keep its edited value, got "${restored && restored.value}"`);

    const session = JSON.parse(vm.runInContext(
        `JSON.stringify({ mode: damageCalculatorSession.mode,
                         section: damageCalculatorSession.benchmarkSection,
                         saved: damageCalculatorSession.benchmarkInputs["${editedId}"] })`, sandbox));
    assert(session.mode === 'benchmarks', `session mode: ${session.mode}`);
    assert(session.section === 'top', `session sub-section: ${session.section}`);
    assert(session.saved && String(session.saved.value) === '12345',
        `remembered input: ${JSON.stringify(session.saved)}`);
    // The session is persisted in sessionStorage so it survives page reloads
    const persisted = JSON.parse(sessionStorageMap.get('dokkan_dc_session') || 'null');
    assert(persisted && persisted.mode === 'benchmarks' && persisted.benchmarkSection === 'top'
        && persisted.benchmarkInputs && String(persisted.benchmarkInputs[editedId].value) === '12345',
        `damage calculator session must be saved in sessionStorage, got ${JSON.stringify(persisted)}`);
    // Loading from storage restores the same state (fresh page load)
    const rehydrated = JSON.parse(vm.runInContext(`
        (() => {
            damageCalculatorSession.mode = 'manual';
            damageCalculatorSession.benchmarkSection = null;
            damageCalculatorSession.benchmarkInputs = {};
            loadDamageCalculatorSession();
            return JSON.stringify({
                mode: damageCalculatorSession.mode,
                section: damageCalculatorSession.benchmarkSection,
                saved: damageCalculatorSession.benchmarkInputs["${editedId}"],
            });
        })()
    `, sandbox));
    assert(rehydrated.mode === 'benchmarks' && rehydrated.section === 'top'
        && rehydrated.saved && String(rehydrated.saved.value) === '12345',
        `loadDamageCalculatorSession must restore the saved state, got ${JSON.stringify(rehydrated)}`);
    console.log(`      (round trip kept sub-section "top" and ${editedId} = ${restored.value})`);
});

check('benchmarks: card-scoped inputs update live and zero damage rolls Double Digits (1-255)', () => {
    const root = vm.runInContext(`
        (() => {
            const r = document.createElement('div');
            r.id = 'page-root-input-check';
            document.body.appendChild(r);
            showDamageCalculatorPage(r, 'benchmarks');
            return r;
        })()
    `, sandbox);
    const subtabs = childrenByClass(findByClass(root, 'dc-subtabs'), 'dc-subtab');
    subtabs[1].dispatchEvent(new EventCtor('click')); // Highest Damage Bosses
    const cards = findAllByClass(root, 'dc-recent-boss');

    const ids = root.querySelectorAll('input').map(el => el.id).filter(Boolean);
    assert(ids.length > 0 && new Set(ids).size === ids.length,
        'benchmark card inputs must not share duplicate DOM ids');

    const headingOf = card => {
        const info = findByClass(card, 'dc-recent-info');
        const heading = info && (info.children || []).find(child => child.tagName === 'H3');
        return heading ? heading.textContent : '';
    };
    const inputByDataId = (card, logicalId) =>
        card.querySelectorAll('input').find(el => el.dataset && el.dataset.inputId === logicalId);

    // Gohan (Kid) TEQ, Phase 1: the phase-wide "current turn" input must update its card live.
    const gohanCard = cards.find(card => /Gohan \(Kid\)/.test(headingOf(card)) && inputByDataId(card, 'turn_count'));
    assert(!!gohanCard, 'Gohan (Kid) TEQ card with phase-wide turn_count input not found');
    const turnInput = inputByDataId(gohanCard, 'turn_count');
    const gohanColumn = findByClass(gohanCard, 'dc-recent-damage-column');
    const gohanBefore = textOf(gohanColumn);
    turnInput.value = '4';
    turnInput.dispatchEvent(new EventCtor('input'));
    assert(textOf(gohanColumn) !== gohanBefore,
        `phase-wide current turn did not refresh Gohan (Kid) output (${gohanBefore})`);

    // Vegeta INT at 100% passive ATK debuff: outputs must remain and roll Double Digits 1..255.
    const vegetaCard = cards.find(card => /^Vegeta$/.test(headingOf(card)) && inputByDataId(card, 'atk_debuff_passive'));
    assert(!!vegetaCard, 'Vegeta card with ATK debuff input not found');
    const debuffInput = inputByDataId(vegetaCard, 'atk_debuff_passive');
    const vegetaColumn = findByClass(vegetaCard, 'dc-recent-damage-column');
    debuffInput.value = '100';
    debuffInput.dispatchEvent(new EventCtor('input'));
    const vegetaText = textOf(vegetaColumn);
    const ddCount = (vegetaText.match(/Double Digits/g) || []).length;
    assert(ddCount > 0, `Vegeta damage outputs disappeared at 100% ATK debuff: ${vegetaText}`);
    assert(!/\b0 DMG\b/.test(vegetaText), `Vegeta outputs must show Double Digits, got: ${vegetaText}`);
    console.log(`      (unique card input ids; turn input live; ${ddCount} Double Digits outputs)`);
});

check('navigation: multi-page URLs, query parsing and bootstrap render', () => {
    // DOM containers expected by js/app.js + navigation.js
    const content = makeEl('div'); content.id = 'content';
    const breadcrumb = makeEl('nav'); breadcrumb.id = 'breadcrumb';
    const footer = makeEl('footer');
    const originalQuerySelector = documentStub.querySelector;
    const originalLocation = sandbox.location;
    const originalHistory = sandbox.history;
    const assigned = [];
    const replaced = [];

    documentStub.querySelector = (sel) => {
        if (sel === '#content') return content;
        if (sel === '#breadcrumb') return breadcrumb;
        if (sel === 'footer') return footer;
        return null;
    };
    sandbox.location = { search: '', href: '', assign: url => assigned.push(url) };
    sandbox.history = { replaceState: (state, title, url) => replaced.push(url) };

    try {
        const ids = JSON.parse(vm.runInContext(`JSON.stringify((() => {
            const singleEvent = gameData.events.find(e => (e.stages || []).some(s => getStageBattles(s).length === 1));
            const multiEvent = gameData.events.find(e => (e.stages || []).some(s => getStageBattles(s).length > 1));
            const singleStage = singleEvent.stages.find(s => getStageBattles(s).length === 1);
            const multiStage = multiEvent.stages.find(s => getStageBattles(s).length > 1);
            return {
                singleEventId: String(singleEvent.id),
                singleStageId: String(singleStage.id),
                singleBattleId: String(getStageBattles(singleStage)[0].id),
                multiEventId: String(multiEvent.id),
                multiStageId: String(multiStage.id),
                multiBattleId: String(getStageBattles(multiStage)[0].id),
            };
        })())`, sandbox));
        const eventId = ids.singleEventId;
        const urls = JSON.parse(vm.runInContext(`JSON.stringify({
            home: buildPageUrl('home'),
            events: buildPageUrl('events'),
            stages: buildPageUrl('stages', '${ids.singleEventId}'),
            battles: buildPageUrl('battles', '${ids.multiEventId}', '${ids.multiStageId}'),
            enemiesSingle: buildPageUrl('enemies', '${ids.singleEventId}', '${ids.singleStageId}', '${ids.singleBattleId}', 'P1'),
            enemiesMulti: buildPageUrl('enemies', '${ids.multiEventId}', '${ids.multiStageId}', '${ids.multiBattleId}', 'P1'),
            enemiesDamage: buildPageUrl('enemies', '${ids.singleEventId}', '${ids.singleStageId}', '${ids.singleBattleId}', 'P1', { mode: 'damage' }),
            dcManual: buildPageUrl('damage-calculator'),
            dc: buildPageUrl('damage-calculator', null, null, null, null, { mode: 'benchmarks' }),
            parsed: parseQueryString('?event=${ids.singleEventId}&stage=S%201&phase=P1&mode=manual'),
        })`, sandbox));

        assert(urls.home === '/', `home URL: ${urls.home}`);
        assert(urls.events === '/events/', `events URL: ${urls.events}`);
        assert(urls.stages === `/events/${ids.singleEventId}/`, `stages URL: ${urls.stages}`);
        assert(urls.battles === `/events/${ids.multiEventId}/${ids.multiStageId}/`, `battles URL: ${urls.battles}`);
        assert(urls.enemiesSingle === `/events/${ids.singleEventId}/${ids.singleStageId}/?phase=P1`,
            `single-battle enemies URL: ${urls.enemiesSingle}`);
        assert(urls.enemiesMulti === `/events/${ids.multiEventId}/${ids.multiStageId}/${ids.multiBattleId}/?phase=P1`,
            `multi-battle enemies URL: ${urls.enemiesMulti}`);
        assert(urls.enemiesDamage === `/events/${ids.singleEventId}/${ids.singleStageId}/?phase=P1&mode=damage`,
            `My Damage URL: ${urls.enemiesDamage}`);
        assert(urls.dcManual === '/damage-calculator/', `manual DC URL: ${urls.dcManual}`);
        assert(urls.dc === '/damage-calculator/benchmarks/', `DC URL: ${urls.dc}`);
        assert(urls.parsed.event === ids.singleEventId && urls.parsed.stage === 'S 1' && urls.parsed.phase === 'P1' && urls.parsed.mode === 'manual',
            `query parsing: ${JSON.stringify(urls.parsed)}`);
        Object.values(urls).forEach(value => {
            if (typeof value === 'string') assert(!/\.html/.test(value), `URL must not contain .html: ${value}`);
        });

        const navigated = vm.runInContext(`navigateTo('stages', '${ids.singleEventId}')`, sandbox);
        assert(navigated === `/events/${ids.singleEventId}/`, `navigateTo return: ${navigated}`);
        assert(assigned[0] === navigated, `navigateTo must call location.assign, got ${JSON.stringify(assigned)}`);

        // Bootstrap: home landing page (two choices)
        vm.runInContext(`document.body.dataset.page = 'home';`, sandbox);
        sandbox.location.search = '';
        vm.runInContext('bootstrapPage()', sandbox);
        let page = content.children[0];
        assert(!!findByClass(page, 'welcome-card'), 'first-visit onboarding card should render on the home page');
        assert(!findByClass(page, 'home-hero'), 'home hero box must be removed');
        assert(!findByClass(page, 'home-intro'), 'home landing paragraph text must be removed');
        const choices = findAllByClass(page, 'home-choice');
        assert(choices.length === 2
            && choices[0].tagName === 'A' && choices[0].href === '/events/'
            && choices[1].tagName === 'A' && choices[1].href === '/damage-calculator/',
            `home choices must link to /events/ and /damage-calculator/, got ${choices.map(c => c.href).join(', ')}`);

        // Bootstrap: events page (image-only cards, no title overlay)
        vm.runInContext(`document.body.dataset.page = 'events';`, sandbox);
        sandbox.location.search = '';
        vm.runInContext('bootstrapPage()', sandbox);
        assert(content.children.length === 1, `events page should render one page container, got ${content.children.length}`);
        page = content.children[0];
        const eventsGrid = (page.children || []).find(child => child.id === 'events-grid');
        assert(!!eventsGrid, 'events grid must be rendered');
        const firstEventCard = eventsGrid.children[0];
        assert(firstEventCard && firstEventCard.tagName === 'A' && /^\/events\/[^/]+\/$/.test(String(firstEventCard.href)),
            `event cards must be real anchors to clean event URLs, got ${firstEventCard && firstEventCard.tagName} ${firstEventCard && firstEventCard.href}`);
        assert(!/\.html/.test(String(firstEventCard.href)), 'event cards must not use .html URLs');
        const firstEventImage = (firstEventCard.children || []).find(child => child.tagName === 'IMG');
        assert(!!firstEventImage && String(firstEventImage.src).startsWith('/images/events/'),
            `event card image must be root-relative, got ${firstEventImage && firstEventImage.src}`);
        assert(String(firstEventImage.srcset || '').split(',').every(part => part.trim().startsWith('/images/events/')),
            `event card srcset must be root-relative, got ${firstEventImage && firstEventImage.srcset}`);
        assert(!(firstEventCard.children || []).some(child => String(child.className || '').includes('card-tooltip')),
            'event card tooltip must be removed');
        const eventMeta = findByClass(firstEventCard, 'card-meta');
        assert(!findByClass(firstEventCard, 'card-title-overlay'),
            'event card title overlay must be removed');
        assert(!!eventMeta && /\bstages?\b/.test(textOf(eventMeta)) && /\benem(y|ies)\b/.test(textOf(eventMeta)),
            `event card must keep the stage/enemy count description, got ${eventMeta && textOf(eventMeta)}`);
        assert(String(breadcrumb.innerHTML).includes('href="/"'), `home breadcrumb link: ${breadcrumb.innerHTML}`);

        // Bootstrap: stages page from legacy body[data-page] + query string
        vm.runInContext(`document.body.dataset.page = 'stages';`, sandbox);
        sandbox.location.search = `?event=${eventId}`;
        vm.runInContext('bootstrapPage()', sandbox);
        page = content.children[0];
        const stagesGrid = (page.children || []).find(child => child.id === 'stages-grid');
        assert(!!stagesGrid, 'stages grid must be rendered');
        const backLink = findByClass(page, 'back-button');
        assert(!!backLink && backLink.tagName === 'A' && backLink.href === '/events/',
            `stages back button must be an anchor to /events/, got ${backLink && backLink.tagName} ${backLink && backLink.href}`);
        const firstStageCard = stagesGrid.children[0];
        assert(firstStageCard && firstStageCard.tagName === 'A'
            && /^\/events\/[^/]+\/[^/]+\/$/.test(String(firstStageCard.href)),
            `stage cards must be real anchors to clean stage URLs, got ${firstStageCard && firstStageCard.tagName} ${firstStageCard && firstStageCard.href}`);
        assert(String(breadcrumb.innerHTML).includes('href="/events/"'), `events breadcrumb link: ${breadcrumb.innerHTML}`);
        assert(!String(breadcrumb.innerHTML).includes(`href="/events/${eventId}/"`),
            `current event breadcrumb must not be clickable: ${breadcrumb.innerHTML}`);
        assert(/<span aria-current="page">[^<]+<\/span>/.test(String(breadcrumb.innerHTML)),
            `current page crumb must be plain text: ${breadcrumb.innerHTML}`);
        assert(vm.runInContext('NavigationState.currentPage', sandbox) === 'stages', 'NavigationState.currentPage must be stages');
        assert(vm.runInContext('NavigationState.currentEventId', sandbox) === eventId, 'NavigationState.currentEventId must come from the query string');

        // Clean route parser
        const parsedRoutes = JSON.parse(vm.runInContext(`JSON.stringify({
            home: parseCleanRoute('/'),
            index: parseCleanRoute('/index.html'),
            events: parseCleanRoute('/events/'),
            event: parseCleanRoute('/events/${ids.singleEventId}/'),
            stage: parseCleanRoute('/events/${ids.singleEventId}/${ids.singleStageId}/'),
            battle: parseCleanRoute('/events/${ids.multiEventId}/${ids.multiStageId}/${ids.multiBattleId}/'),
            dcManual: parseCleanRoute('/damage-calculator/'),
            dcBench: parseCleanRoute('/damage-calculator/benchmarks/'),
            legacy: parseCleanRoute('/events.html'),
            unknown: parseCleanRoute('/nope/'),
        })`, sandbox));
        assert(parsedRoutes.home.page === 'home' && parsedRoutes.index.page === 'home', 'root and /index.html must parse as home');
        assert(parsedRoutes.events.page === 'events', 'events clean route');
        assert(parsedRoutes.event.page === 'stages' && parsedRoutes.event.params.event === ids.singleEventId, 'event clean route');
        assert(parsedRoutes.stage.page === 'battles' && parsedRoutes.stage.stageRoute === true
            && parsedRoutes.stage.params.event === ids.singleEventId && parsedRoutes.stage.params.stage === ids.singleStageId,
            'stage clean route');
        assert(parsedRoutes.battle.page === 'enemies' && parsedRoutes.battle.params.battle === ids.multiBattleId,
            'battle clean route');
        assert(parsedRoutes.dcManual.page === 'damage-calculator' && parsedRoutes.dcManual.params.mode === 'manual', 'manual DC clean route');
        assert(parsedRoutes.dcBench.page === 'damage-calculator' && parsedRoutes.dcBench.params.mode === 'benchmarks', 'benchmark DC clean route');
        assert(parsedRoutes.legacy === null && parsedRoutes.unknown === null, 'legacy/unknown paths must not parse as clean routes');

        // Clean route resolution: single-battle stage route resolves to the enemies view
        sandbox.location = { pathname: `/events/${ids.singleEventId}/${ids.singleStageId}/`, search: '', href: '', assign: url => assigned.push(url) };
        const singleStageRoute = JSON.parse(vm.runInContext('JSON.stringify(resolveCurrentRoute())', sandbox));
        assert(singleStageRoute.page === 'enemies' && singleStageRoute.params.event === ids.singleEventId
            && singleStageRoute.params.stage === ids.singleStageId
            && String(singleStageRoute.params.battle) === ids.singleBattleId,
            `single-battle stage route must resolve to enemies, got ${JSON.stringify(singleStageRoute)}`);

        // mode=damage on a clean stage URL is preserved for the My Damage view
        sandbox.location = {
            pathname: `/events/${ids.singleEventId}/${ids.singleStageId}/`,
            search: '?phase=P1&mode=damage', href: '', assign: url => assigned.push(url),
        };
        const damageRoute = JSON.parse(vm.runInContext('JSON.stringify(resolveCurrentRoute())', sandbox));
        assert(damageRoute.page === 'enemies' && damageRoute.params.mode === 'damage',
            `mode=damage must be preserved on clean routes, got ${JSON.stringify(damageRoute)}`);

        // Explicit battle segment on a single-battle stage canonicalizes to the stage URL
        sandbox.location = {
            pathname: `/events/${ids.singleEventId}/${ids.singleStageId}/${ids.singleBattleId}/`,
            search: '?phase=P1', href: '', assign: url => assigned.push(url),
        };
        const explicitSingleRoute = JSON.parse(vm.runInContext('JSON.stringify(resolveCurrentRoute())', sandbox));
        assert(explicitSingleRoute.page === 'enemies'
            && explicitSingleRoute.canonicalUrl === `/events/${ids.singleEventId}/${ids.singleStageId}/?phase=P1`,
            `single-battle explicit battle URL must canonicalize to stage URL, got ${JSON.stringify(explicitSingleRoute)}`);

        // Multi-battle stage route stays on the battles view; explicit battle route opens enemies
        sandbox.location = { pathname: `/events/${ids.multiEventId}/${ids.multiStageId}/`, search: '', href: '', assign: url => assigned.push(url) };
        const multiStageRoute = JSON.parse(vm.runInContext('JSON.stringify(resolveCurrentRoute())', sandbox));
        assert(multiStageRoute.page === 'battles' && multiStageRoute.stageRoute === true,
            `multi-battle stage route must stay battles, got ${JSON.stringify(multiStageRoute)}`);
        sandbox.location = {
            pathname: `/events/${ids.multiEventId}/${ids.multiStageId}/${ids.multiBattleId}/`,
            search: '?phase=P1', href: '', assign: url => assigned.push(url),
        };
        const multiBattleRoute = JSON.parse(vm.runInContext('JSON.stringify(resolveCurrentRoute())', sandbox));
        assert(multiBattleRoute.page === 'enemies' && multiBattleRoute.params.battle === ids.multiBattleId
            && multiBattleRoute.canonicalUrl === null,
            `multi-battle battle route must stay enemies, got ${JSON.stringify(multiBattleRoute)}`);

        // Legacy .html URLs still fall back to body[data-page] + query string
        vm.runInContext(`document.body.dataset.page = 'damage-calculator';`, sandbox);
        sandbox.location = { pathname: '/damage-calculator.html', search: '?mode=benchmarks', href: '', assign: url => assigned.push(url) };
        const legacyRoute = JSON.parse(vm.runInContext('JSON.stringify(resolveCurrentRoute())', sandbox));
        assert(legacyRoute.clean === false && legacyRoute.page === 'damage-calculator' && legacyRoute.params.mode === 'benchmarks',
            `legacy .html fallback must keep working, got ${JSON.stringify(legacyRoute)}`);

        // Clean /events/ path takes precedence over body[data-page] and renders the events page
        vm.runInContext(`document.body.dataset.page = 'home';`, sandbox);
        sandbox.location = { pathname: '/events/', search: '', href: '', assign: url => assigned.push(url) };
        vm.runInContext('bootstrapPage()', sandbox);
        page = content.children[0];
        assert(!!(page.children || []).find(child => child.id === 'events-grid'),
            'clean /events/ must override body[data-page] and render the events grid');

        // Missing data → friendly fallback with a link back home
        vm.runInContext(`document.body.dataset.page = 'enemies';`, sandbox);
        sandbox.location = { pathname: '/enemies.html', search: '?event=does-not-exist&stage=nope&battle=nope', href: '', assign: url => assigned.push(url) };
        vm.runInContext('bootstrapPage()', sandbox);
        page = content.children[0];
        assert(!!findByClass(page, 'page-error'), 'invalid URL must render a page-error fallback');
        assert(vm.runInContext('AppConfig.liveTimers.size', sandbox) === 0,
            'page bootstrap must clear pending live timers');
    } finally {
        documentStub.querySelector = originalQuerySelector;
        sandbox.location = originalLocation;
        sandbox.history = originalHistory;
        vm.runInContext(`document.body.dataset.page = 'home';`, sandbox);
    }
});

check('assets: nested clean routes build root-relative event and enemy image URLs', () => {
    const helper = JSON.parse(vm.runInContext(`JSON.stringify({
        event: toRootRelativeAssetPath('images/events/1722.webp'),
        enemy: toRootRelativeAssetPath('images/enemies/card_1031430_thumb.webp'),
        alreadyRoot: toRootRelativeAssetPath('/images/types/ex_int.webp'),
        external: toRootRelativeAssetPath('https://cdn.example.com/a.webp'),
        empty: toRootRelativeAssetPath(''),
    })`, sandbox));
    assert(helper.event === '/images/events/1722.webp', `event asset path: ${helper.event}`);
    assert(helper.enemy === '/images/enemies/card_1031430_thumb.webp', `enemy asset path: ${helper.enemy}`);
    assert(helper.alreadyRoot === '/images/types/ex_int.webp', `root-relative unchanged: ${helper.alreadyRoot}`);
    assert(helper.external === 'https://cdn.example.com/a.webp', `external URL unchanged: ${helper.external}`);
    assert(helper.empty === '', `empty path unchanged: "${helper.empty}"`);

    const enemySrcs = JSON.parse(vm.runInContext(`
        (() => {
            const event = gameData.events[0];
            const stage = event.stages[0];
            const enemy = getStageBattles(stage)[0].phases[0].enemies[0];
            const container = createEnemyImageContainer(enemy);
            return JSON.stringify(container.children.map(child => child.src));
        })()
    `, sandbox));
    assert(enemySrcs.length >= 3 && enemySrcs.every(src => String(src).startsWith('/images/')),
        `enemy image container must use root-relative /images/ URLs, got ${JSON.stringify(enemySrcs)}`);
});

check('damage mode: initial My Damage mode renders character inputs and exposes damage results', () => {
    const root = makeEl('div');
    root.id = 'initial-damage-mode-test';
    documentStub.body.appendChild(root);
    const state = JSON.parse(vm.runInContext(`
        (() => {
            const container = document.getElementById('initial-damage-mode-test');
            const sections = createPhaseDamageCalculator(container, null, 'damage');
            return JSON.stringify({
                mode: AppConfig.getMode(),
                charDisplay: sections.charInputsSection.style.display,
                damageDisplay: sections.damageResultsSection.style.display,
                damageActive: container.querySelector('.mode-damage').classList.contains('active'),
                atkActive: container.querySelector('.mode-atk').classList.contains('active'),
            });
        })()
    `, sandbox));
    assert(state.mode === 'damage' && state.charDisplay === 'block' && state.damageDisplay === 'block'
        && state.damageActive === true && state.atkActive === false,
        `initial My Damage mode not applied: ${JSON.stringify(state)}`);
    vm.runInContext(`AppConfig.setMode('atk');`, sandbox);
});

let dcStateRootSeq = 0;

function resetDcStateEnvironment(search = '', pathname = '/damage-calculator/') {
    sessionStorageMap.clear();
    localStorageMap.clear();
    vm.runInContext(`
        damageCalculatorSession.mode = 'manual';
        damageCalculatorSession.benchmarkSection = null;
        damageCalculatorSession.benchmarkInputs = {};
        damageCalculatorSession.benchmarkDefeated = {};
        AppConfig.clearLiveTimers();
    `, sandbox);
    const replaced = [];
    const initialHistoryState = { dokkanScrollEntry: true, marker: 'dc-state' };
    sandbox.location = { pathname, search, origin: 'https://dokkan.test' };
    sandbox.history = {
        state: initialHistoryState,
        replaceState(state, title, url) {
            this.state = state;
            replaced.push({ state, title, url });
        },
    };
    return { replaced, initialHistoryState };
}

function renderDcStatePage(initialMode = 'manual') {
    const id = `dc-state-root-${++dcStateRootSeq}`;
    const root = makeEl('div');
    root.id = id;
    documentStub.body.appendChild(root);
    vm.runInContext(`showDamageCalculatorPage(document.getElementById('${id}'), ${JSON.stringify(initialMode)});`, sandbox);
    return root;
}

check('dc state: codec encodes only non-default valid fields and sanitizes/clamps input', () => {
    const data = JSON.parse(vm.runInContext(`JSON.stringify({
        defaults: encodeState({}),
        encoded: encodeState({
            enemy_atk: 1500000,
            def_lower: 30,
            def_ignore: 0,
            crit: true,
            char_type: 'phy',
            char_class: 'extreme',
            char_defense: 45000,
            char_damage_reduction: 20,
            char_type_boost: 10,
            char_stacked_def: 15,
            char_passive_guard: true,
        }),
        decoded: decodeState('?v=1&enemy_atk=1500000&def_lower=150&def_ignore=-20&crit=1&char_type=phy&char_class=extreme&char_defense=45000&char_damage_reduction=999&char_type_boost=99&char_stacked_def=-5&char_passive_guard=1'),
        invalid: decodeState('?char_type=WAT&char_class=wat&enemy_atk=abc&crit=0&char_passive_guard=maybe'),
        versionOnly: encodeState(decodeState('?v=1')),
        hasState: hasStateParams('?enemy_atk=5'),
        hasVersion: hasStateParams('?v=1'),
        noState: hasStateParams('?section=top'),
    })`, sandbox));
    assert(data.defaults === '', `defaults must encode to empty query, got "${data.defaults}"`);
    assert(data.encoded === '?v=1&enemy_atk=1500000&def_lower=30&crit=1&char_type=PHY&char_class=Extreme&char_defense=45000&char_damage_reduction=20&char_type_boost=10&char_stacked_def=15&char_passive_guard=1',
        `encoded query mismatch: ${data.encoded}`);
    assert(data.decoded.def_lower === 100 && data.decoded.def_ignore === 0
        && data.decoded.char_damage_reduction === 100 && data.decoded.char_type_boost === 50
        && data.decoded.char_stacked_def === 0,
        `decoded clamps mismatch: ${JSON.stringify(data.decoded)}`);
    assert(data.decoded.char_type === 'PHY' && data.decoded.char_class === 'Extreme'
        && data.decoded.crit === true && data.decoded.char_passive_guard === true,
        `decoded enums/booleans mismatch: ${JSON.stringify(data.decoded)}`);
    assert(data.invalid.char_type === 'STR' && data.invalid.char_class === 'Super'
        && data.invalid.enemy_atk === 0 && data.invalid.crit === false
        && data.invalid.char_passive_guard === false,
        `invalid values must fall back to defaults: ${JSON.stringify(data.invalid)}`);
    assert(data.versionOnly === '', 'v=1 alone must normalize to defaults/empty query');
    assert(data.hasState === true && data.hasVersion === true && data.noState === false,
        `hasStateParams mismatch: ${JSON.stringify(data)}`);
});

check('dc state: shared query overrides old session, saves snapshot and normalizes URL preserving history.state', () => {
    const { replaced, initialHistoryState } = resetDcStateEnvironment(
        '?v=1&enemy_atk=1500000&def_lower=25&crit=1&char_type=TEQ&char_class=Extreme&char_defense=45000&char_passive_guard=1'
    );
    localStorageMap.clear();
    sessionStorageMap.set('dcEnemy_enemy_atk', '999');
    sessionStorageMap.set('dcEnemy_enemy_crit', '__false__');
    sessionStorageMap.set('charInput_char_type', 'AGL');
    sessionStorageMap.set('charInput_char_class', 'Super');
    sessionStorageMap.set('charInput_char_defense', '11111');
    sessionStorageMap.set('charInput_char_damage_reduction', '77');
    sessionStorageMap.set('charInput_char_stacked_def', '88');

    const root = renderDcStatePage();
    assert(replaced.length === 1, `expected one URL normalization, got ${JSON.stringify(replaced)}`);
    assert(replaced[0].url === '/damage-calculator/?v=1&enemy_atk=1500000&def_lower=25&crit=1&char_type=TEQ&char_class=Extreme&char_defense=45000&char_passive_guard=1',
        `normalized URL mismatch: ${replaced[0].url}`);
    assert(replaced[0].state && replaced[0].state.marker === initialHistoryState.marker
        && replaced[0].state.dokkanScrollEntry === true,
        `history.state must be preserved: ${JSON.stringify(replaced[0].state)}`);

    assert(sessionStorageMap.get('dcEnemy_enemy_atk') === '1500000', 'query state must be saved in sessionStorage');
    assert(sessionStorageMap.get('dcEnemy_enemy_def_lower') === '25', 'def_lower must be saved');
    assert(sessionStorageMap.get('dcEnemy_enemy_crit') === '__true__', 'crit must be saved');
    assert(sessionStorageMap.get('charInput_char_type') === 'TEQ', 'char_type must be saved');
    assert(sessionStorageMap.get('charInput_char_class') === 'Extreme', 'char_class must be saved');
    assert(sessionStorageMap.get('charInput_char_defense') === '45000', 'char_defense must be saved');
    assert(sessionStorageMap.get('charInput_char_damage_reduction') === '0',
        `omitted query fields must reset to defaults, got ${sessionStorageMap.get('charInput_char_damage_reduction')}`);
    assert(sessionStorageMap.get('charInput_char_stacked_def') === '0',
        `omitted query fields must not inherit old session, got ${sessionStorageMap.get('charInput_char_stacked_def')}`);
    assert(sessionStorageMap.get('charInput_char_passive_guard') === '__true__', 'passive guard must be saved');

    assert(root.querySelector('#dc_enemy_atk').value === '1,500,000', 'ATK input must reflect query state');
    assert(root.querySelector('#dc_enemy_crit').checked === true, 'crit input must reflect query state');
    assert(root.querySelector('#dc_enemy_def_lower').value === '25', 'DEF lowering input must reflect query state');
    assert(root.querySelector('#char_type').value === 'TEQ', 'character type must reflect query state');
    assert(root.querySelector('#char_class').value === 'Extreme', 'character class must reflect query state');
    assert(root.querySelector('#char_defense').value === '45,000', 'character DEF must reflect query state');
    assert(root.querySelector('#char_damage_reduction').value === '', 'default character DR must be empty/default');
    assert(root.querySelector('#char_passive_guard').checked === true, 'passive guard must reflect query state');
});

check('dc state: no state params restores sessionStorage without altering the URL', () => {
    const { replaced } = resetDcStateEnvironment('');
    sessionStorageMap.set('dcEnemy_enemy_atk', '777000');
    sessionStorageMap.set('dcEnemy_enemy_def_lower', '40');
    sessionStorageMap.set('dcEnemy_enemy_def_ignore', '15');
    sessionStorageMap.set('dcEnemy_enemy_crit', '__true__');
    sessionStorageMap.set('charInput_char_type', 'INT');
    sessionStorageMap.set('charInput_char_class', 'Extreme');
    sessionStorageMap.set('charInput_char_defense', '32000');
    sessionStorageMap.set('charInput_char_damage_reduction', '10');
    sessionStorageMap.set('charInput_char_type_def_boost', '5');
    sessionStorageMap.set('charInput_char_stacked_def', '20');
    sessionStorageMap.set('charInput_char_passive_guard', '__true__');

    const root = renderDcStatePage();
    assert(replaced.length === 0, `restoring without query must not alter URL, got ${JSON.stringify(replaced)}`);
    assert(root.querySelector('#dc_enemy_atk').value === '777,000', 'session ATK not restored');
    assert(root.querySelector('#dc_enemy_def_lower').value === '40', 'session def_lower not restored');
    assert(root.querySelector('#dc_enemy_def_ignore').value === '15', 'session def_ignore not restored');
    assert(root.querySelector('#dc_enemy_crit').checked === true, 'session crit not restored');
    assert(root.querySelector('#char_type').value === 'INT', 'session char_type not restored');
    assert(root.querySelector('#char_class').value === 'Extreme', 'session char_class not restored');
    assert(root.querySelector('#char_defense').value === '32,000', 'session char_defense not restored');
    assert(root.querySelector('#char_damage_reduction').value === '10', 'session char_dr not restored');
    assert(root.querySelector('#char_type_def_boost').value === '5', 'session type boost not restored');
    assert(root.querySelector('#char_stacked_def').value === '20', 'session stacked DEF not restored');
    assert(root.querySelector('#char_passive_guard').checked === true, 'session passive guard not restored');
});

check('dc state: live edits persist immediately and debounce URL replaceState', () => {
    const { replaced } = resetDcStateEnvironment('');
    const root = renderDcStatePage();
    const originalSetTimeout = sandbox.setTimeout;
    const originalClearTimeout = sandbox.clearTimeout;
    const timers = [];
    sandbox.setTimeout = (fn, delay) => {
        timers.push({ fn, delay });
        return timers.length;
    };
    sandbox.clearTimeout = () => {};
    try {
        const atkInput = root.querySelector('#dc_enemy_atk');
        atkInput.value = '2500000';
        atkInput.dispatchEvent(new EventCtor('input'));
        assert(atkInput.value === '2,500,000', `thousands formatting changed: ${atkInput.value}`);
        assert(sessionStorageMap.get('dcEnemy_enemy_atk') === '2500000',
            `live edit must persist immediately, got ${sessionStorageMap.get('dcEnemy_enemy_atk')}`);
        assert(replaced.length === 0, 'URL update must be debounced');
        assert(timers.length >= 1, 'debounced URL timer was not scheduled');
        const delay = timers[timers.length - 1].delay;
        assert(delay >= 250 && delay <= 300, `debounce delay must be 250-300ms, got ${delay}`);
        timers[timers.length - 1].fn();
        assert(replaced.length === 1, `expected one URL update after debounce, got ${replaced.length}`);
        assert(replaced[0].url === '/damage-calculator/?v=1&enemy_atk=2500000',
            `debounced URL mismatch: ${replaced[0].url}`);

        const charType = root.querySelector('#char_type');
        charType.value = 'PHY';
        charType.dispatchEvent(new EventCtor('change'));
        assert(sessionStorageMap.get('charInput_char_type') === 'PHY', 'character edit must persist immediately');
        assert(replaced.length === 1, 'second edit must wait for debounce');
        const pending = timers[timers.length - 1];
        pending.fn();
        assert(replaced.length === 2, `expected second URL update, got ${replaced.length}`);
        assert(replaced[1].url === '/damage-calculator/?v=1&enemy_atk=2500000&char_type=PHY',
            `second debounced URL mismatch: ${replaced[1].url}`);
    } finally {
        sandbox.setTimeout = originalSetTimeout;
        sandbox.clearTimeout = originalClearTimeout;
        vm.runInContext('AppConfig.clearLiveTimers();', sandbox);
    }
});

check('dc state: Reset restores defaults, updates sessionStorage and clears query to base path', () => {
    const { replaced, initialHistoryState } = resetDcStateEnvironment(
        '?v=1&enemy_atk=1500000&def_lower=25&crit=1&char_type=TEQ&char_class=Extreme&char_defense=45000&char_damage_reduction=30&char_type_boost=10&char_stacked_def=15&char_passive_guard=1'
    );
    const root = renderDcStatePage();
    const resetBtn = findByClass(root, 'dc-reset-btn');
    assert(!!resetBtn && resetBtn.textContent === 'Reset', 'Reset button missing');
    assert(replaced.length === 1, 'initial query normalization expected before reset');
    resetBtn.dispatchEvent(new EventCtor('click'));

    const last = replaced[replaced.length - 1];
    assert(last.url === '/damage-calculator/', `Reset must clear query to base path, got ${last.url}`);
    assert(last.state && last.state.marker === initialHistoryState.marker && last.state.dokkanScrollEntry === true,
        `Reset must preserve history.state, got ${JSON.stringify(last.state)}`);

    assert(sessionStorageMap.get('dcEnemy_enemy_atk') === '0', 'Reset ATK storage');
    assert(sessionStorageMap.get('dcEnemy_enemy_def_lower') === '0', 'Reset def_lower storage');
    assert(sessionStorageMap.get('dcEnemy_enemy_def_ignore') === '0', 'Reset def_ignore storage');
    assert(sessionStorageMap.get('dcEnemy_enemy_crit') === '__false__', 'Reset crit storage');
    assert(sessionStorageMap.get('charInput_char_type') === 'STR', 'Reset char_type storage');
    assert(sessionStorageMap.get('charInput_char_class') === 'Super', 'Reset char_class storage');
    assert(sessionStorageMap.get('charInput_char_defense') === '0', 'Reset char_defense storage');
    assert(sessionStorageMap.get('charInput_char_damage_reduction') === '0', 'Reset char_dr storage');
    assert(sessionStorageMap.get('charInput_char_type_def_boost') === '0', 'Reset type boost storage');
    assert(sessionStorageMap.get('charInput_char_stacked_def') === '0', 'Reset stacked DEF storage');
    assert(sessionStorageMap.get('charInput_char_passive_guard') === '__false__', 'Reset passive guard storage');

    assert(root.querySelector('#dc_enemy_atk').value === '', 'Reset ATK input');
    assert(root.querySelector('#dc_enemy_def_lower').value === '', 'Reset def_lower input');
    assert(root.querySelector('#dc_enemy_crit').checked === false, 'Reset crit input');
    assert(root.querySelector('#char_type').value === 'STR', 'Reset char_type input');
    assert(root.querySelector('#char_class').value === 'Super', 'Reset char_class input');
    assert(root.querySelector('#char_defense').value === '', 'Reset char_defense input');
    assert(root.querySelector('#char_damage_reduction').value === '', 'Reset char_damage_reduction input');
    assert(root.querySelector('#char_type_def_boost').value === '', 'Reset char_type_def_boost input');
    assert(root.querySelector('#char_stacked_def').value === '', 'Reset char_stacked_def input');
    assert(root.querySelector('#char_passive_guard').checked === false, 'Reset passive guard input');
});

check('dc state: benchmarks support section/boss query params and replaceState on tab changes', () => {
    const topPhaseId = vm.runInContext('String(getHighestDamageBosses()[0].phase.id)', sandbox);
    const { replaced, initialHistoryState } = resetDcStateEnvironment(
        `?section=top&boss=${topPhaseId}`,
        '/damage-calculator/benchmarks/'
    );
    const root = renderDcStatePage('benchmarks');
    assert(replaced.length === 0, 'initial benchmark URL should not be rewritten');
    assert(vm.runInContext('damageCalculatorSession.benchmarkSection', sandbox) === 'top',
        'section query must be applied to benchmark session');

    const tabs = childrenByClass(findByClass(root, 'dc-subtabs'), 'dc-subtab');
    assert(tabs.length === 2 && tabs[1].classList.contains('active'),
        'section=top must activate the Highest Damage Bosses tab');
    const cards = findByClass(root, 'dc-recent-grid').children;
    const target = cards.find(card => card.classList.contains('dc-boss-target'));
    assert(!!target && String(target.dataset.phaseId) === topPhaseId,
        `boss query must mark the matching card, got ${target && target.dataset.phaseId}`);
    assert(!findByClass(root, 'dc-reset-btn')
        || findByClass(root, 'dc-reset-btn').style.display === 'none',
        'Reset button should be hidden in benchmarks mode');

    tabs[0].dispatchEvent(new EventCtor('click'));
    assert(replaced.length === 1, `tab change must replaceState once, got ${replaced.length}`);
    assert(replaced[0].url === '/damage-calculator/benchmarks/?section=recent',
        `recent tab URL mismatch: ${replaced[0].url}`);
    assert(replaced[0].state && replaced[0].state.marker === initialHistoryState.marker,
        'tab change must preserve history.state');
    assert(tabs[0].classList.contains('active'), 'recent tab must become active');
    const recentCards = findByClass(root, 'dc-recent-grid').children;
    assert(recentCards.length > 0 && recentCards.every(card => !card.classList.contains('dc-boss-target')),
        'changing tab must clear the boss target');

    tabs[1].dispatchEvent(new EventCtor('click'));
    assert(replaced.length === 2, `second tab change must replaceState again, got ${replaced.length}`);
    assert(replaced[1].url === '/damage-calculator/benchmarks/?section=top',
        `top tab URL mismatch: ${replaced[1].url}`);

    const modeButtons = childrenByClass(findByClass(root, 'dc-mode-bar'), 'dc-mode-choice');
    modeButtons[0].dispatchEvent(new EventCtor('click'));
    assert(replaced[replaced.length - 1].url === '/damage-calculator/',
        `switching back to manual must use a clean URL, got ${replaced[replaced.length - 1].url}`);
});

queueShareCheck('share: Damage Calculator shares immediate latest state via Web Share API', async () => {
    const { replaced } = resetDcStateEnvironment('');
    const root = renderDcStatePage();
    const originalNavigator = sandbox.navigator;
    const shared = [];
    sandbox.navigator = {
        share: async payload => { shared.push(payload); },
        clipboard: { writeText: async () => { throw new Error('clipboard must not be used when share succeeds'); } },
    };
    try {
        const atkInput = root.querySelector('#dc_enemy_atk');
        atkInput.value = '2500000';
        atkInput.dispatchEvent(new EventCtor('input'));
        const shareBtn = findByClass(root, 'dc-share-btn');
        assert(!!shareBtn && shareBtn.textContent === 'Share result', 'Share result button missing');
        shareBtn.dispatchEvent(new EventCtor('click'));
        await new Promise(resolve => setImmediate(resolve));

        assert(shared.length === 1, `navigator.share must be called once, got ${shared.length}`);
        assert(shared[0].url === 'https://dokkan.test/damage-calculator/?v=1&enemy_atk=2500000',
            `shared URL mismatch: ${shared[0].url}`);
        assert(Boolean(shared[0].title) && Boolean(shared[0].text), 'share payload must include title and text');
        assert(shareBtn.textContent === 'Shared!', `share feedback mismatch: ${shareBtn.textContent}`);
        assert(replaced[replaced.length - 1].url === '/damage-calculator/?v=1&enemy_atk=2500000',
            'Share must sync the current URL immediately without waiting for the debounce');
    } finally {
        sandbox.navigator = originalNavigator;
    }
});

queueShareCheck('share: Damage Calculator falls back to clipboard with Copied! feedback', async () => {
    const { replaced } = resetDcStateEnvironment('');
    const root = renderDcStatePage();
    const originalNavigator = sandbox.navigator;
    const copied = [];
    sandbox.navigator = {
        share: async () => {
            const error = new Error('share unavailable');
            error.name = 'NotAllowedError';
            throw error;
        },
        clipboard: { writeText: async url => { copied.push(url); } },
    };
    try {
        const atkInput = root.querySelector('#dc_enemy_atk');
        atkInput.value = '1250000';
        atkInput.dispatchEvent(new EventCtor('input'));
        const shareBtn = findByClass(root, 'dc-share-btn');
        shareBtn.dispatchEvent(new EventCtor('click'));
        await new Promise(resolve => setImmediate(resolve));
        await new Promise(resolve => setImmediate(resolve));

        assert(copied.length === 1 && copied[0] === 'https://dokkan.test/damage-calculator/?v=1&enemy_atk=1250000',
            `clipboard URL mismatch: ${JSON.stringify(copied)}`);
        assert(shareBtn.textContent === 'Copied!', `clipboard feedback mismatch: ${shareBtn.textContent}`);
        assert(replaced[replaced.length - 1].url === '/damage-calculator/?v=1&enemy_atk=1250000',
            'fallback share must still sync the latest state URL immediately');
    } finally {
        sandbox.navigator = originalNavigator;
    }
});

queueShareCheck('share: enemies My Damage shares clean phase URL with phase and mode=damage', async () => {
    resetDcStateEnvironment('');
    const ids = JSON.parse(vm.runInContext(`JSON.stringify((() => {
        const event = gameData.events[0];
        const stage = event.stages[0];
        const battles = Array.isArray(stage.battles) && stage.battles.length
            ? stage.battles
            : [{ id: stage.id, phases: stage.phases || [] }];
        const battle = battles[0];
        const phase = battle.phases[0];
        return {
            eventId: String(event.id),
            stageId: String(stage.id),
            battleId: String(battle.id),
            phaseId: String(phase.id),
        };
    })())`, sandbox));
    const rootId = `enemy-share-root-${++dcStateRootSeq}`;
    const root = makeEl('div');
    root.id = rootId;
    documentStub.body.appendChild(root);
    const originalNavigator = sandbox.navigator;
    const shared = [];
    sandbox.navigator = {
        share: async payload => { shared.push(payload); },
        clipboard: { writeText: async () => {} },
    };
    try {
        vm.runInContext(
            `showEnemiesPage(document.getElementById('${rootId}'), '${ids.eventId}', '${ids.stageId}', '${ids.battleId}', '${ids.phaseId}', { mode: 'damage' })`,
            sandbox
        );
        const shareBtn = findByClass(root, 'phase-share-btn');
        assert(!!shareBtn && shareBtn.style.display !== 'none', 'My Damage Share result button missing or hidden');
        const atkBtn = findByClass(root, 'mode-atk');
        const dmgBtn = findByClass(root, 'mode-damage');
        assert(!!atkBtn && !!dmgBtn, 'phase mode buttons missing');
        atkBtn.dispatchEvent(new EventCtor('click'));
        assert(shareBtn.style.display === 'none', 'Share result must hide in Enemy ATK mode');
        dmgBtn.dispatchEvent(new EventCtor('click'));
        assert(shareBtn.style.display !== 'none', 'Share result must show in My Damage mode');

        shareBtn.dispatchEvent(new EventCtor('click'));
        await new Promise(resolve => setImmediate(resolve));
        const expectedPath = vm.runInContext(
            `buildPageUrl('enemies', '${ids.eventId}', '${ids.stageId}', '${ids.battleId}', '${ids.phaseId}', { mode: 'damage' })`,
            sandbox
        );
        assert(shared.length === 1, `navigator.share must be called once, got ${shared.length}`);
        assert(shared[0].url === `https://dokkan.test${expectedPath}`,
            `enemy share URL mismatch: ${shared[0].url} (expected ${expectedPath})`);
        assert(!shared[0].url.includes('.html'), 'enemy share URL must not contain .html');
        assert(shared[0].url.includes(`?phase=${ids.phaseId}&mode=damage`),
            `enemy share URL must include phase and mode=damage: ${shared[0].url}`);
        assert(shareBtn.textContent === 'Shared!', `enemy share feedback mismatch: ${shareBtn.textContent}`);
    } finally {
        sandbox.navigator = originalNavigator;
    }
});

Promise.all(pendingChecks).then(() => {
    console.log(failures === 0 ? '\nALL DAMAGE PAGE TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
    process.exit(failures === 0 ? 0 : 1);
});

