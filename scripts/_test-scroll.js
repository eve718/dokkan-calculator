// Scroll memory + keyboard-focus checks for js/app.js
// Verifies: per-URL storage, restore only on Back/Forward, forced restore
// (bfcache), index.html normalization, body focus without scroll, no focus
// stealing from inputs.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const store = new Map();
const winListeners = {};
const docListeners = {};
let scrollY = 0;
let navType = 'navigate';
let focused = false;
let focusOptions = null;
let tabindex = null;
const scrollCalls = [];

const body = {
    tagName: 'BODY',
    style: {},
    setAttribute(name, value) { if (name === 'tabindex') tabindex = value; },
    focus(options) { focused = true; focusOptions = options || null; },
};
const documentStub = {
    body,
    documentElement: { style: {} },
    activeElement: null,
    visibilityState: 'visible',
    addEventListener(type, fn) { (docListeners[type] = docListeners[type] || []).push(fn); },
    getElementById: () => null,
    createElement: () => ({ style: {}, addEventListener() {}, setAttribute() {} }),
    querySelector: () => null,
    querySelectorAll: () => [],
};

const sandbox = {
    console,
    document: documentStub,
    sessionStorage: {
        getItem: key => (store.has(key) ? store.get(key) : null),
        setItem: (key, value) => store.set(key, String(value)),
        removeItem: key => store.delete(key),
    },
    location: { pathname: '/events.html', search: '' },
    history: {
        scrollRestoration: 'auto',
        state: null,
        replaceState(state, title, url) { this.state = state; this.lastUrl = url; },
    },
    performance: {
        getEntriesByType: type => (type === 'navigation' ? [{ type: navType }] : []),
    },
    scrollY: 0,
    pageYOffset: 0,
    scrollTo(arg1, arg2) {
        const y = (arg1 && typeof arg1 === 'object') ? Number(arg1.top) || 0 : Number(arg2) || 0;
        scrollY = y;
        sandbox.scrollY = y;
        sandbox.pageYOffset = y;
        scrollCalls.push(arg1);
    },
    addEventListener(type, fn) { (winListeners[type] = winListeners[type] || []).push(fn); },
    removeEventListener() {},
    requestAnimationFrame(fn) { fn(); return 1; },
    setTimeout() { return 0; },
    clearTimeout() {},
    navigator: {},
    localStorage: { getItem: () => null, setItem: () => {} },
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(read('js/app.js'), sandbox);

const fireWindow = (type, event = {}) => {
    (winListeners[type] || []).forEach(fn => fn.call(sandbox, event));
};
const call = expression => vm.runInContext(expression, sandbox);
const assert = (condition, message) => {
    if (!condition) throw new Error(message);
};

let failures = 0;
function check(name, fn) {
    try {
        fn();
        console.log(`PASS  ${name}`);
    } catch (error) {
        failures++;
        console.log(`FAIL  ${name}\n      ${error.message}`);
    }
}

check('scroll memory: initializes manual scroll restoration and listeners', () => {
    call('initScrollMemory()');
    assert(sandbox.history.scrollRestoration === 'manual',
        `expected manual, got ${sandbox.history.scrollRestoration}`);
    assert((winListeners.scroll || []).length > 0, 'scroll listener missing');
    assert((winListeners.pagehide || []).length > 0, 'pagehide listener missing');
    assert((winListeners.beforeunload || []).length > 0, 'beforeunload listener missing');
    assert((docListeners.visibilitychange || []).length > 0, 'visibilitychange listener missing');
});

check('scroll memory: saves per-URL scroll offsets (and normalizes index.html)', () => {
    sandbox.location.pathname = '/events.html';
    sandbox.location.search = '';
    sandbox.scrollY = 640; sandbox.pageYOffset = 640;
    fireWindow('scroll');
    assert(store.get('dokkan_scroll_/events.html') === '{"y":640}',
        `events scroll not saved: ${store.get('dokkan_scroll_/events.html')}`);

    sandbox.location.pathname = '/enemies.html';
    sandbox.location.search = '?event=1&stage=2&battle=3';
    sandbox.scrollY = 123; sandbox.pageYOffset = 123;
    call('saveScrollPosition()');
    assert(store.get('dokkan_scroll_/enemies.html?event=1&stage=2&battle=3') === '{"y":123}',
        'enemies scroll key must include query string');

    sandbox.location.pathname = '/index.html';
    sandbox.location.search = '';
    sandbox.scrollY = 50; sandbox.pageYOffset = 50;
    call('saveScrollPosition()');
    assert(store.get('dokkan_scroll_/') === '{"y":50}', 'index.html must normalize to /');
});

check('scroll memory: restores saved offset on Back and focuses body for keyboard scrolling', () => {
    sandbox.location.pathname = '/events.html';
    sandbox.location.search = '';
    navType = 'back_forward';
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    focused = false; focusOptions = null; tabindex = null;
    scrollCalls.length = 0;

    const restored = call('restoreScrollPositionIfNeeded()');
    assert(restored === true, 'expected restore=true on back_forward');
    assert(sandbox.scrollY === 640, `expected scrollY 640, got ${sandbox.scrollY}`);
    assert(scrollCalls.length > 0 && scrollCalls[scrollCalls.length - 1].top === 640,
        `scrollTo target missing: ${JSON.stringify(scrollCalls)}`);
    assert(focused && focusOptions && focusOptions.preventScroll === true,
        'body must be focused with preventScroll after restore');
    assert(tabindex === '-1', `body tabindex expected -1, got ${tabindex}`);
    assert(documentStub.documentElement.style.scrollBehavior === undefined
        || documentStub.documentElement.style.scrollBehavior === '',
        'temporary scroll-behavior override must be cleared');
});

check('scroll memory: normal (non-back) navigation does not restore, forced restore works for bfcache', () => {
    sandbox.location.pathname = '/enemies.html';
    sandbox.location.search = '?event=1&stage=2&battle=3';
    navType = 'navigate';
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    assert(call('restoreScrollPositionIfNeeded()') === false, 'normal navigation must not restore');
    assert(sandbox.scrollY === 0, `normal navigation changed scrollY to ${sandbox.scrollY}`);

    assert(call('restoreScrollPositionIfNeeded(true)') === true, 'forced restore must run');
    assert(sandbox.scrollY === 123, `forced restore expected 123, got ${sandbox.scrollY}`);
});

check('scroll memory: history.state marker identifies Back/Forward independently of navigation timing', () => {
    sandbox.history.state = null;
    sandbox.location.pathname = '/events.html';
    sandbox.location.search = '';
    assert(call('hasScrollHistoryEntry()') === false, 'fresh history entry must be unmarked');
    call('markScrollHistoryEntry()');
    assert(call('hasScrollHistoryEntry()') === true, 'marker must be stored in history.state');
    navType = 'navigate';
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    assert(call('isBackForwardNavigation()') === true, 'history marker must count as back/forward');
    assert(call('restoreScrollPositionIfNeeded()') === true, 'marker must allow restoring');
    assert(sandbox.scrollY === 640, `marker restore expected 640, got ${sandbox.scrollY}`);
});

check('scroll memory: internal link clicks capture the current scroll before navigation', () => {
    sandbox.location.pathname = '/events.html';
    sandbox.location.search = '';
    sandbox.scrollY = 777; sandbox.pageYOffset = 777;
    const anchor = {
        closest: selector => (selector === 'a[href]' ? anchor : null),
        getAttribute: name => (name === 'href' ? 'stages.html?event=1' : null),
    };
    (docListeners.click || []).forEach(fn => fn({ target: anchor }));
    assert(store.get('dokkan_scroll_/events.html') === '{"y":777}',
        `click did not save scroll: ${store.get('dokkan_scroll_/events.html')}`);
    assert(!store.has('dokkan_scroll_restore_target'),
        'normal event-card click must not request scroll restore');
});

check('scroll memory: breadcrumb clicks restore the destination page scroll', () => {
    store.set('dokkan_scroll_/events.html', '{"y":540}');
    sandbox.location.pathname = '/stages.html';
    sandbox.location.search = '?event=1722';
    sandbox.scrollY = 880; sandbox.pageYOffset = 880;
    navType = 'navigate';
    sandbox.history.state = null;

    const breadcrumbAnchor = {
        closest(selector) {
            if (selector === 'a[href]') return breadcrumbAnchor;
            if (selector.includes('#breadcrumb') || selector.includes('.breadcrumb')
                || selector.includes('.back-button')) return {};
            return null;
        },
        getAttribute: name => (name === 'href' ? 'events.html' : null),
    };
    (docListeners.click || []).forEach(fn => fn({ target: breadcrumbAnchor, button: 0 }));

    assert(store.get('dokkan_scroll_/stages.html?event=1722') === '{"y":880}',
        'breadcrumb click must still save the current page scroll');
    assert(store.get('dokkan_scroll_restore_target') === 'dokkan_scroll_/events.html',
        `breadcrumb destination not recorded: ${store.get('dokkan_scroll_restore_target')}`);

    // Loading the breadcrumb destination is a normal navigation, not back_forward.
    sandbox.location.pathname = '/events.html';
    sandbox.location.search = '';
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    const restored = call('restoreScrollPositionIfNeeded()');
    assert(restored === true, 'breadcrumb navigation must restore the saved scroll');
    assert(sandbox.scrollY === 540, `expected restored scroll 540, got ${sandbox.scrollY}`);
    assert(!store.has('dokkan_scroll_restore_target'), 'restore target must be consumed');
});

check('scroll memory: back-button clicks restore the destination and stale targets are discarded', () => {
    store.set('dokkan_scroll_/', '{"y":300}');
    sandbox.location.pathname = '/damage-calculator.html';
    sandbox.location.search = '?mode=manual';
    sandbox.scrollY = 210; sandbox.pageYOffset = 210;
    navType = 'navigate';
    sandbox.history.state = null;

    const backAnchor = {
        closest(selector) {
            if (selector === 'a[href]') return backAnchor;
            if (selector.includes('.back-button')) return backAnchor;
            return null;
        },
        getAttribute: name => (name === 'href' ? '/' : null),
    };
    (docListeners.click || []).forEach(fn => fn({ target: backAnchor, button: 0 }));
    assert(store.get('dokkan_scroll_restore_target') === 'dokkan_scroll_/',
        `back-button target not recorded: ${store.get('dokkan_scroll_restore_target')}`);

    // A pending target for another URL must not restore and must be cleared.
    sandbox.location.pathname = '/enemies.html';
    sandbox.location.search = '?event=1';
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    assert(call('restoreScrollPositionIfNeeded()') === false,
        'a pending target for another URL must not restore');
    assert(!store.has('dokkan_scroll_restore_target'), 'stale restore target must be consumed');

    // Clicking the back button again and loading Home restores its offset.
    sandbox.location.pathname = '/damage-calculator.html';
    sandbox.location.search = '?mode=manual';
    sandbox.scrollY = 210; sandbox.pageYOffset = 210;
    (docListeners.click || []).forEach(fn => fn({ target: backAnchor, button: 0 }));
    sandbox.location.pathname = '/';
    sandbox.location.search = '';
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    assert(call('restoreScrollPositionIfNeeded()') === true,
        'back-button navigation must restore the saved scroll');
    assert(sandbox.scrollY === 300, `expected restored scroll 300, got ${sandbox.scrollY}`);
});

check('scroll memory: modified breadcrumb clicks do not request restore', () => {
    store.delete('dokkan_scroll_restore_target');
    sandbox.location.pathname = '/stages.html';
    sandbox.location.search = '?event=1722';
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    const breadcrumbAnchor = {
        closest(selector) {
            if (selector === 'a[href]') return breadcrumbAnchor;
            if (selector.includes('#breadcrumb')) return {};
            return null;
        },
        getAttribute: name => (name === 'href' ? 'events.html' : null),
    };
    (docListeners.click || []).forEach(fn => fn({ target: breadcrumbAnchor, button: 0, ctrlKey: true }));
    assert(!store.has('dokkan_scroll_restore_target'),
        'ctrl-click must not request a scroll restore in a new tab');
});

check('scroll memory: supports body/documentElement scroll containers when window.scrollY stays 0', () => {
    const originalScrollTo = sandbox.scrollTo;
    sandbox.scrollTo = () => {};
    sandbox.scrollY = 0; sandbox.pageYOffset = 0;
    documentStub.documentElement.scrollTop = 0;
    body.scrollTop = 321;
    assert(call('getCurrentScrollY()') === 321, `body scrollTop not detected: ${call('getCurrentScrollY()')}`);
    body.scrollTop = 0;
    documentStub.documentElement.scrollTop = 0;
    call('applyInstantScroll(456)');
    assert(body.scrollTop === 456,
        `applyInstantScroll must set body.scrollTop when scrollTo is ignored: ${body.scrollTop}`);
    body.scrollTop = 0;
    sandbox.scrollTo = originalScrollTo;
});

check('focus helper: never steals focus from a form field', () => {
    focused = false;
    documentStub.activeElement = { tagName: 'INPUT' };
    call('focusPageForKeyboardScroll()');
    assert(focused === false, 'focusPageForKeyboardScroll must skip focused inputs');
    documentStub.activeElement = null;
});

console.log(failures === 0 ? '\nALL SCROLL MEMORY TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
