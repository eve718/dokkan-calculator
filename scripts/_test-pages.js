// Verifies the multi-page architecture:
//  - the root index.html declares home metadata/script chain; clean routes are
//    generated under events/ and damage-calculator/ and tested by _test-seo-pages;
//  - legacy root .html content pages are removed (301 redirects handle old URLs);
//  - no SPA router (showPage) remains in the HTML/JS sources;
//  - Netlify no longer rewrites every path to index.html and the sitemap lists
//    clean URLs.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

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
function assert(condition, message) { if (!condition) throw new Error(message || 'assertion failed'); }

const PAGES = [
    { file: 'index.html', page: 'home', canonical: 'https://dokkan-battle-atk-calculator.netlify.app/' },
];
const LEGACY_PAGES = ['events.html', 'stages.html', 'battles.html', 'enemies.html', 'damage-calculator.html'];

const REQUIRED_SCRIPTS = [
    'js/config.js', 'js/utilities.js', 'dist/data-obfuscated.js', 'dist/formulas-obfuscated.js',
    'js/damage-formulas.js', 'js/character-panel.js', 'js/benchmarks.js', 'js/navigation.js',
    'js/calculator.js', 'js/enemies-page.js', 'js/damage-calculator-page.js', 'js/app.js',
];
// The home page ships a light bundle: no game data, formulas or calculator engine.
const HOME_SCRIPTS = ['js/config.js', 'js/utilities.js', 'js/navigation.js', 'js/app.js'];

check('pages: root index.html declares the right data-page, containers and canonical', () => {
    for (const { file, page, canonical } of PAGES) {
        const html = read(file);
        assert(new RegExp(`<body[^>]*data-page="${page}"`).test(html),
            `${file}: missing <body data-page="${page}">`);
        assert(/<div id="content"/.test(html), `${file}: missing #content`);
        assert(/<nav id="breadcrumb"/.test(html), `${file}: missing #breadcrumb`);
        assert(/<a href="\/">Home<\/a>/.test(html), `${file}: breadcrumb home link must point to /`);
        assert(!/href="index\.html"/.test(html), `${file}: internal links must not expose index.html`);
        assert(html.includes('href="css/style.css"'), `${file}: missing css/style.css link`);
        assert(html.includes('href="css/theme.css"'), `${file}: missing css/theme.css link (Battle HUD theme)`);
        assert(!/class="site-nav"/.test(html), `${file}: top nav shortcuts must be removed (home landing is the hub)`);
        assert(!/class="footer-nav"/.test(html), `${file}: footer shortcuts must be removed`);
        assert(html.includes(`<link rel="canonical" href="${canonical}">`),
            `${file}: canonical must be ${canonical}`);
        assert(/<title>[^<]+<\/title>/.test(html), `${file}: missing title`);
        assert(/<meta name="description"[\s\S]*?content="[^"]+"/.test(html), `${file}: missing meta description`);
    }
});

check('pages: legacy root .html content pages are removed', () => {
    for (const file of LEGACY_PAGES) {
        assert(!fs.existsSync(path.join(root, file)),
            `${file} must be removed from the final site (redirects handle the legacy URL)`);
    }
    assert(fs.existsSync(path.join(root, 'google66b5beffba7aae73.html')),
        'Google Search Console verification file must remain');
});

check('pages: every page loads the shared script chain in order, app.js last', () => {
    for (const { file } of PAGES) {
        const html = read(file);
        // Collect <script src="..."> in document order
        const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
        const requiredScripts = file === 'index.html' ? HOME_SCRIPTS : REQUIRED_SCRIPTS;
        let lastIndex = -1;
        for (const required of requiredScripts) {
            const index = scripts.indexOf(required);
            assert(index >= 0, `${file}: missing script ${required}`);
            assert(index > lastIndex, `${file}: script ${required} is out of order`);
            lastIndex = index;
        }
        assert(scripts[scripts.length - 1] === 'js/app.js', `${file}: js/app.js must be the last script`);
        for (const script of scripts) {
            assert(fs.existsSync(path.join(root, script)), `${file}: referenced script ${script} does not exist`);
        }
    }
});

check('pages: no SPA router remnants (showPage) in HTML or JS sources', () => {
    for (const { file } of PAGES) {
        const html = read(file);
        assert(!/onclick="showPage/.test(html), `${file}: inline showPage handler must be removed`);
    }
    for (const file of fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js'))) {
        const source = read(path.join('js', file));
        assert(!/\bshowPage\s*\(/.test(source), `js/${file}: showPage must be removed (multi-page navigation)`);
        assert(!/performPageTransition|pendingPageTransitionTimer/.test(source),
            `js/${file}: SPA page-transition code must be removed`);
    }
});

check('pages: no card tooltip or SPA transition leftovers (Stacked DEF % tooltip kept)', () => {
    for (const { file } of PAGES) {
        const html = read(file);
        assert(!/animation-container/.test(html), `${file}: animation-container wrapper (SPA) must be removed`);
        assert(!/card-tooltip|char-tooltip/.test(html), `${file}: card tooltip markup must be removed`);
    }
    const css = read('css/style.css') + read('css/theme.css') + read('css/responsive.css');
    assert(!/card-tooltip|\.page-content\.active|\.fade-in|\.fade-out|\.animation-container|tutorial-overlay/.test(css),
        'CSS must not contain card tooltip / old tutorial overlay / SPA transition leftovers');
    for (const file of fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js'))) {
        const source = read(path.join('js', file));
        assert(!/card-tooltip|setupCardTooltip|makeInteractiveCard/i.test(source),
            `js/${file}: card tooltip / JS-card click leftovers must be removed`);
        assert(!/pageTransitionDuration|cssClasses\.(fadeOut|fadeIn|pageActive)|animation-container/.test(source),
            `js/${file}: SPA transition leftovers must be removed`);
        assert(!/OnboardingSystem|tutorial-overlay|dokkan_calculator_tutorial_seen/.test(source),
            `js/${file}: old blocking tutorial overlay must be removed`);
    }
    const panel = read('js/character-panel.js');
    assert(/createCharacterTooltip/.test(panel) && /CHARACTER_STACKED_DEF_TOOLTIP/.test(panel),
        'character-panel.js must keep the Stacked DEF % info tooltip');
});

check('pages: css/theme.css and css/style.css are brace-balanced', () => {
    for (const file of ['css/style.css', 'css/theme.css', 'css/responsive.css']) {
        const css = read(file);
        let open = 0, close = 0;
        for (const ch of css) {
            if (ch === '{') open++;
            else if (ch === '}') close++;
        }
        assert(open === close, `${file}: unbalanced braces (open ${open}, close ${close})`);
        assert(css.includes('{'), `${file}: appears empty`);
    }
});

check('pages: defeated tray sits above enemy containers and sizes to its content', () => {
    const style = read('css/style.css');
    const ruleMatch = style.match(/\.defeated-tray\s*\{[^}]*\}/);
    assert(ruleMatch, '.defeated-tray rule missing from css/style.css');
    assert(/grid-column:\s*1\s*\/\s*-1/.test(ruleMatch[0]),
        '.defeated-tray must span grid-column 1 / -1 (above enemy cards, not beside them)');
    assert(/justify-self:\s*start/.test(ruleMatch[0]),
        '.defeated-tray must stay left-aligned instead of stretching across the row');
    assert(/width:\s*fit-content/.test(ruleMatch[0]),
        '.defeated-tray must size dynamically to its chips horizontally');
    assert(/max-width:\s*100%/.test(ruleMatch[0]),
        '.defeated-tray must still wrap on narrow screens');
});

check('pages: netlify.toml has no SPA catch-all redirect, builds SEO pages and redirects legacy pages', () => {
    const toml = read('netlify.toml');
    assert(!/to\s*=\s*"\/index\.html"/.test(toml),
        'netlify.toml must not rewrite every path to /index.html (SPA redirect removed)');
    assert(/command\s*=\s*"npm run netlify-build"/.test(toml),
        'netlify.toml must run npm run netlify-build');
    assert(/from\s*=\s*"\/events\.html"[\s\S]*?to\s*=\s*"\/events\/"[\s\S]*?status\s*=\s*301/.test(toml),
        'netlify.toml must 301 /events.html to /events/');
    assert(/from\s*=\s*"\/damage-calculator\.html"[\s\S]*?to\s*=\s*"\/damage-calculator\/"[\s\S]*?status\s*=\s*301/.test(toml),
        'netlify.toml must 301 /damage-calculator.html to /damage-calculator/');
    assert(/from\s*=\s*"\/stages\.html"[\s\S]*?to\s*=\s*"\/events\/:event\/"[\s\S]*?query\s*=\s*\{\s*event\s*=\s*":event"\s*\}/.test(toml),
        'netlify.toml must map /stages.html?event= to /events/:event/');
    assert(!/from\s*=\s*"\/events\/:eventId"[\s\S]*?to\s*=\s*"\/events\/:eventId\/"/.test(toml),
        'netlify.toml must not add trailing-slash redirect rules (normalized by Netlify Pretty URLs)');
    const sitemap = read('sitemap.xml');
    const site = 'https://dokkan-battle-atk-calculator.netlify.app';
    assert(sitemap.includes(`<loc>${site}/</loc>`), 'sitemap.xml must list the home page');
    assert(sitemap.includes(`<loc>${site}/events/</loc>`), 'sitemap.xml must list /events/');
    assert(sitemap.includes(`<loc>${site}/damage-calculator/</loc>`), 'sitemap.xml must list /damage-calculator/');
    assert(sitemap.includes(`<loc>${site}/damage-calculator/benchmarks/</loc>`), 'sitemap.xml must list /damage-calculator/benchmarks/');
    assert(!sitemap.includes('.html'), 'sitemap.xml must not list legacy .html URLs');
});

console.log(failures === 0 ? '\nALL PAGES TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);