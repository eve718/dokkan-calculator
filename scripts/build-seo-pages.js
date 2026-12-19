#!/usr/bin/env node
/**
 * Static SEO page generator.
 *
 * Builds all clean public routes as directory index.html files plus sitemap.xml:
 *   /events/                              1
 *   /events/<eventId>/                    17
 *   /events/<eventId>/<stageId>/          60
 *   /events/<eventId>/<stageId>/<battleId>/ 49 (multi-battle stages only)
 *   /damage-calculator/                   1
 *   /damage-calculator/benchmarks/        1
 *   (+ existing root / home page; sitemap includes it too)
 *
 * Data and formulas are evaluated in a minimal Node vm context (`window: {}`,
 * `console`) so the static ATK values and DEF modifiers match the client
 * calculator. Every generated page uses root-relative assets (/css/, /js/,
 * /dist/) and contains pre-rendered SEO content inside #content; js/app.js
 * hydrates/replaces #content with the interactive view on load.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SITE_URL = 'https://dokkan-battle-atk-calculator.netlify.app';
const SITE_NAME = 'Dokkan Battle Enemy Calculator';
const OG_IMAGE = `${SITE_URL}/images/og-image.jpg`;
const EVENTS_URL = '/events/';
const DAMAGE_CALCULATOR_URL = '/damage-calculator/';
const BENCHMARKS_URL = '/damage-calculator/benchmarks/';
const MAX_DESCRIPTION_LENGTH = 158;
const BASE_KEYWORDS = 'dokkan battle calculator, dokkan boss calculator, dokkan enemy damage, dokkan atk calculator, dokkan damage taken, boss attack damage, dokkan events, dbz dokkan';

// Set by buildSeoPages() from gameData.dataUpdated; rendered in every footer
// (trust signal: when the data was last updated + link to the report form).
let SITE_DATA_UPDATED = '';

function footerMetaHtml() {
    if (!SITE_DATA_UPDATED) return '';
    return `\n            <p class="footer-meta">Data updated <time datetime="${escapeHtml(SITE_DATA_UPDATED)}">${escapeHtml(SITE_DATA_UPDATED)}</time> · <a href="/report/">Report wrong data</a></p>`;
}

function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
    }[ch]));
}

function escapeJsonForHtml(value) {
    return JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
}

function formatNumber(value) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
    return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function clampDescription(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= MAX_DESCRIPTION_LENGTH) return clean;
    // Cut at a word boundary and close the sentence cleanly (no "..." mid-phrase).
    return clean.slice(0, MAX_DESCRIPTION_LENGTH - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.]+$/, '') + '.';
}

/** First candidate that fits the meta description budget as a clean sentence. */
function pickDescription(candidates) {
    const list = (Array.isArray(candidates) ? candidates : [candidates]).filter(Boolean);
    for (const candidate of list) {
        const clean = String(candidate).replace(/\s+/g, ' ').trim();
        if (clean && clean.length <= MAX_DESCRIPTION_LENGTH) return clean;
    }
    return clampDescription(list[0] || '');
}

function reportUrl(pagePath, bossName) {
    return `/report/?page=${encodeURIComponent(pagePath)}&boss=${encodeURIComponent(bossName || '')}`;
}

function encodeSegment(value) {
    return encodeURIComponent(String(value));
}

function eventUrl(eventId) {
    return `/events/${encodeSegment(eventId)}/`;
}

function stageUrl(eventId, stageId) {
    return `/events/${encodeSegment(eventId)}/${encodeSegment(stageId)}/`;
}

function battleUrl(eventId, stageId, battleId) {
    return `/events/${encodeSegment(eventId)}/${encodeSegment(stageId)}/${encodeSegment(battleId)}/`;
}

function battlePublicUrl(event, stage, battle, phaseId = null) {
    const base = stage.singleBattle
        ? stageUrl(event.id, stage.id)
        : battleUrl(event.id, stage.id, battle.id);
    return phaseId ? `${base}?phase=${encodeURIComponent(phaseId)}` : base;
}

function getStageBattles(stage) {
    if (Array.isArray(stage.battles) && stage.battles.length > 0) return stage.battles;
    if (Array.isArray(stage.phases) && stage.phases.length > 0) {
        return [{
            id: stage.id || `${stage.id || 'legacy'}-battle`,
            name: stage.name || 'Battle',
            phases: stage.phases,
        }];
    }
    return [];
}

function getTypeInfo(typeIcon) {
    const filename = String(typeIcon || '').split('/').pop().toLowerCase();
    const match = filename.match(/_(str|teq|int|phy|agl)/);
    return {
        type: match ? match[1].toUpperCase() : null,
        enemyClass: filename.startsWith('ex_') ? 'Extreme' : 'Super',
    };
}

function getOutputDefModifiers(output, dynamicMods) {
    const pick = (dynamicValue, explicitValue) => {
        if (typeof dynamicValue === 'number' && dynamicValue > 0) return dynamicValue;
        if (typeof explicitValue === 'number' && explicitValue > 0) return explicitValue;
        return 0;
    };
    return {
        defIgnore: pick(dynamicMods && dynamicMods.defIgnore, output && output.defIgnore),
        defLower: pick(dynamicMods && dynamicMods.defLower, output && output.defLower),
    };
}

function getDefaultInputs(phase, enemy) {
    const inputs = {};
    for (const input of [...((phase && phase.globalInputs) || []), ...((enemy && enemy.inputs) || [])]) {
        if (!input || !input.id || Object.prototype.hasOwnProperty.call(inputs, input.id)) continue;
        if (input.default !== undefined && input.default !== null) inputs[input.id] = input.default;
        else inputs[input.id] = input.type === 'checkbox' ? false : 0;
    }
    return inputs;
}

function loadSources(repoRoot) {
    const read = file => fs.readFileSync(path.join(repoRoot, file), 'utf8');
    const context = { window: {}, console };
    vm.createContext(context);
    vm.runInContext(read('js/data.js') + '\nthis.gameData = gameData;', context, { filename: 'js/data.js' });
    vm.runInContext(read('js/formulas.js') + '\nthis.formulaFunctions = formulaFunctions;', context, { filename: 'js/formulas.js' });
    if (!context.gameData || !Array.isArray(context.gameData.events)) {
        throw new Error('js/data.js did not expose gameData.events in the vm context');
    }
    if (!context.formulaFunctions || typeof context.formulaFunctions !== 'object') {
        throw new Error('js/formulas.js did not expose formulaFunctions in the vm context');
    }
    return { gameData: context.gameData, formulaFunctions: context.formulaFunctions };
}

function calculateEnemy(enemy, phase, formulaFunctions) {
    const formulaKey = String(enemy.formula);
    const formula = formulaFunctions[formulaKey];
    if (typeof formula !== 'function') {
        throw new Error(`Missing formula ${formulaKey} for enemy ${enemy.id}`);
    }
    const results = formula(getDefaultInputs(phase, enemy)) || {};
    const dynamicLabels = results._labels || {};
    const dynamicMods = results._mods || null;
    const computedOutputs = (enemy.outputs || []).map(output => {
        const mods = getOutputDefModifiers(output, dynamicMods ? dynamicMods[output.id] : null);
        const rawValue = results[output.id];
        const hasValue = typeof rawValue === 'number' && Number.isFinite(rawValue);
        return {
            id: output.id,
            label: dynamicLabels[output.id] || output.label || output.id,
            value: hasValue ? rawValue : null,
            display: hasValue ? formatNumber(rawValue) : '—',
            defIgnore: mods.defIgnore,
            defLower: mods.defLower,
        };
    });
    const maxAtk = computedOutputs.reduce((max, output) => (
        output.value !== null && output.value > max ? output.value : max
    ), 0);
    return {
        ...enemy,
        ...getTypeInfo(enemy.typeIcon),
        computedOutputs,
        maxAtk,
    };
}

function buildModel(gameData, formulaFunctions) {
    const events = (gameData.events || []).map(event => {
        const stages = (event.stages || []).map(stage => {
            const battles = getStageBattles(stage).map(battle => {
                const phases = (battle.phases || []).map(phase => {
                    const enemies = (phase.enemies || []).map(enemy => calculateEnemy(enemy, phase, formulaFunctions));
                    return { ...phase, enemies, enemyCount: enemies.length };
                });
                const enemyCount = phases.reduce((total, phase) => total + phase.enemyCount, 0);
                const maxAtk = phases.reduce((max, phase) => phase.enemies.reduce((innerMax, enemy) => (
                    enemy.maxAtk > innerMax ? enemy.maxAtk : innerMax
                ), max), 0);
                return { ...battle, phases, enemyCount, maxAtk };
            });
            const phaseCount = battles.reduce((total, battle) => total + battle.phases.length, 0);
            const enemyCount = battles.reduce((total, battle) => total + battle.enemyCount, 0);
            return {
                ...stage,
                battles,
                singleBattle: battles.length === 1,
                phaseCount,
                enemyCount,
            };
        });
        const stageCount = stages.length;
        const enemyCount = stages.reduce((total, stage) => total + stage.enemyCount, 0);
        return { ...event, stages, stageCount, enemyCount };
    });

    const flatEnemies = [];
    for (const event of events) {
        for (const stage of event.stages) {
            for (const battle of stage.battles) {
                for (const phase of battle.phases) {
                    for (const enemy of phase.enemies) {
                        flatEnemies.push({ event, stage, battle, phase, enemy });
                    }
                }
            }
        }
    }
    return { events, enemies: flatEnemies };
}

function getDataLastmod(repoRoot) {
    try {
        const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', 'js/data.js'], {
            cwd: repoRoot,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
    } catch (error) { /* fall back to file date when git is unavailable */ }
    try {
        return fs.statSync(path.join(repoRoot, 'js/data.js')).mtime.toISOString().slice(0, 10);
    } catch (error) {
        return new Date().toISOString().slice(0, 10);
    }
}

function absoluteCanonicalUrl(routePath) {
    let value = String(routePath || '/');
    if (!value.startsWith('/')) value = '/' + value;
    if (!value.endsWith('/')) value += '/';
    return `${SITE_URL}${value}`;
}

function renderBreadcrumbHtml(items) {
    return items.map((item, index) => {
        if (index === items.length - 1) return `<span aria-current="page">${escapeHtml(item.name)}</span>`;
        return `<a href="${escapeHtml(item.url)}">${escapeHtml(item.name)}</a>`;
    }).join(' &gt; ');
}

function buildBreadcrumbSchema(items) {
    return {
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: absoluteCanonicalUrl(item.url),
        })),
    };
}

function makeWebPageSchema({ title, description, canonicalPath, breadcrumbItems, type = 'WebPage' }) {
    const url = absoluteCanonicalUrl(canonicalPath);
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': type,
                '@id': url,
                url,
                name: title,
                description,
                inLanguage: 'en',
                isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
            },
            buildBreadcrumbSchema(breadcrumbItems),
        ],
    };
}

function makeCollectionSchema({ title, description, canonicalPath, breadcrumbItems, items = [] }) {
    const url = absoluteCanonicalUrl(canonicalPath);
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                '@id': url,
                url,
                name: title,
                description,
                inLanguage: 'en',
                isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
                mainEntity: {
                    '@type': 'ItemList',
                    itemListElement: items.map((item, index) => ({
                        '@type': 'ListItem',
                        position: index + 1,
                        name: item.name,
                        url: absoluteCanonicalUrl(item.url),
                    })),
                },
            },
            buildBreadcrumbSchema(breadcrumbItems),
        ],
    };
}

function makeWebApplicationSchema({ title, description, canonicalPath, breadcrumbItems, featureList = [] }) {
    const url = absoluteCanonicalUrl(canonicalPath);
    const app = {
        '@type': 'WebApplication',
        '@id': url,
        url,
        name: title,
        description,
        applicationCategory: 'GameApplication',
        operatingSystem: 'Web',
        browserRequirements: 'Requires JavaScript',
        inLanguage: 'en',
        isAccessibleForFree: true,
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
        publisher: {
            '@type': 'Organization',
            '@id': `${SITE_URL}/#publisher`,
            name: SITE_NAME,
            url: `${SITE_URL}/`,
        },
    };
    if (Array.isArray(featureList) && featureList.length > 0) {
        app.featureList = featureList;
    }
    return {
        '@context': 'https://schema.org',
        '@graph': [
            app,
            buildBreadcrumbSchema(breadcrumbItems),
        ],
    };
}

function renderDocument({
    title,
    description,
    canonicalPath,
    keywords = '',
    bodyPage = 'events',
    breadcrumbHtml = '<a href="/">Home</a>',
    jsonLd = null,
    contentHtml = '',
}) {
    const canonicalUrl = `${SITE_URL}${canonicalPath}`;
    const metaDescription = clampDescription(description);
    const metaKeywords = [keywords, BASE_KEYWORDS].filter(Boolean).join(', ');
    const jsonLdBlock = jsonLd
        ? `\n    <!-- JSON-LD Structured Data -->\n    <script type="application/ld+json">\n${escapeJsonForHtml(jsonLd)}\n    </script>`
        : '';
    return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(metaDescription)}">
    <meta name="keywords" content="${escapeHtml(metaKeywords)}">
    <meta name="author" content="Eve">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
    <meta name="theme-color" content="#1a202c">

    <!-- Canonical URL -->
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">

    <!-- Open Graph -->
    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(metaDescription)}">
    <meta property="og:image" content="${escapeHtml(OG_IMAGE)}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Dokkan Battle Enemy Calculator interface">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="en_US">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(metaDescription)}">
    <meta name="twitter:image" content="${escapeHtml(OG_IMAGE)}">
    <meta name="twitter:image:alt" content="${escapeHtml(SITE_NAME)} – boss ATK &amp; damage calculator">${jsonLdBlock}

    <!-- Favicons -->
    <link rel="icon" type="image/png" href="/images/icons/favicon-32x32.png" sizes="32x32">
    <link rel="icon" type="image/png" href="/images/icons/favicon-16x16.png" sizes="16x16">
    <link rel="apple-touch-icon" href="/images/icons/apple-touch-icon.png">
    <link rel="icon" type="image/png" href="/images/icons/android-chrome-192x192.png" sizes="192x192">
    <link rel="icon" type="image/png" href="/images/icons/android-chrome-512x512.png" sizes="512x512">
    <link rel="icon" type="image/x-icon" href="/images/icons/favicon.ico">
    <link rel="manifest" href="/site.webmanifest">

    <!-- Typography: Inter self-hosted (no third-party requests) -->
    <link rel="preload" href="/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/fonts.css">

    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/theme.css">
    <link rel="stylesheet" href="/css/responsive.css">
</head>

<body data-page="${escapeHtml(bodyPage)}">
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <header role="banner" class="site-header">
        <div class="header-inner">
            <a class="brand" href="/" aria-label="Dokkan Battle Enemy Calculator — Home">
                <span class="brand-mark" aria-hidden="true">DB</span>
                <span class="brand-name">Dokkan Battle Enemy Calculator</span>
            </a>
        </div>
    </header>

    <main id="main-content" role="main">
        <div class="container">
            <nav id="breadcrumb" class="breadcrumb" aria-label="Page navigation">
                ${breadcrumbHtml}
            </nav>

            <div id="content">
${contentHtml}
            </div>
        </div>
    </main>

    <footer role="contentinfo" class="site-footer">
        <div class="container footer-inner">
            <p class="footer-copyright">Dragon Ball Z Dokkan Battle is a trademark of Bandai Namco
                Entertainment Inc. This site is not officially affiliated.<br>&copy;
                Dokkan Battle Enemy Calculator.
                All rights reserved.</p>${footerMetaHtml()}
        </div>
    </footer>

    <script src="/js/config.js"></script>
    <script src="/js/utilities.js"></script>
    <script src="/dist/data-obfuscated.js"></script>
    <script src="/dist/formulas-obfuscated.js"></script>
    <script src="/js/damage-formulas.js"></script>
    <script src="/js/character-panel.js"></script>
    <script src="/js/benchmarks.js"></script>
    <script src="/js/navigation.js"></script>
    <script src="/js/calculator.js"></script>
    <script src="/js/enemies-page.js"></script>
    <script src="/js/damage-calculator-page.js"></script>
    <script src="/js/app.js"></script>
</body>

</html>
`;
}

function renderDefEffect(output) {
    const notes = [];
    if (output.defIgnore > 0) notes.push(`Ignores ${output.defIgnore}% DEF`);
    if (output.defLower > 0) notes.push(`Lowers ${output.defLower}% DEF`);
    return notes.length ? notes.join(' · ') : '—';
}

function renderEnemyCard(enemy) {
    const rows = (enemy.computedOutputs || []).map(output => (
        `<tr><td>${escapeHtml(output.label)}</td><td>${escapeHtml(output.display)}</td><td>${escapeHtml(renderDefEffect(output))}</td></tr>`
    )).join('');
    const meta = [enemy.type, enemy.enemyClass].filter(Boolean).join(' · ');
    return `<article class="card seo-enemy-card">
    <div class="card-content">
        <h4 class="card-title">${escapeHtml(enemy.name)}</h4>
        <p class="card-meta">${escapeHtml(meta || 'Enemy')} · Max ATK ${escapeHtml(formatNumber(enemy.maxAtk))}</p>
        <div class="table-scroll">
        <table class="seo-atk-table">
            <thead><tr><th>Attack</th><th>ATK</th><th>DEF effect</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="3">No ATK values available.</td></tr>'}</tbody>
        </table>
        </div>
    </div>
</article>`;
}

function renderPhaseDetails(phase) {
    const enemyCards = (phase.enemies || []).map(renderEnemyCard).join('\n');
    return `<section class="seo-static-section">
    <h3>${escapeHtml(phase.name || 'Phase')}</h3>
    <div class="card-grid seo-enemy-grid">
${enemyCards || '<p>No enemies listed for this phase.</p>'}
    </div>
</section>`;
}

function renderBattleDetails(battle) {
    const phasesHtml = (battle.phases || []).map(renderPhaseDetails).join('\n');
    return `<section class="seo-static-section seo-battle-details">
    <h2>${escapeHtml(battle.name || 'Battle')}</h2>
    ${phasesHtml || '<p>No phases listed for this battle.</p>'}
</section>`;
}

function renderEventCard(event, index = 0) {
    const imagePath = event.image ? `/${String(event.image).replace(/^\/+/, '')}` : '';
    // First card is the LCP candidate on /events/: load it eagerly with high priority.
    const eager = index === 0;
    const image = imagePath
        ? `<img class="event-image" src="${escapeHtml(imagePath)}" alt="${escapeHtml(event.name)}" width="480" height="344" loading="${eager ? 'eager' : 'lazy'}"${eager ? ' fetchpriority="high"' : ''} decoding="async">`
        : '';
    return `<a class="card event-card" href="${escapeHtml(eventUrl(event.id))}">
    ${image}
    <div class="card-content">
        <h3 class="card-title">${escapeHtml(event.name)}</h3>
        <p class="card-meta">${event.stageCount} stage${event.stageCount === 1 ? '' : 's'} · ${event.enemyCount} enem${event.enemyCount === 1 ? 'y' : 'ies'}</p>
    </div>
</a>`;
}

function renderStageCard(event, stage) {
    const battleCount = stage.battles.length;
    const preview = stage.battles
        .flatMap(battle => (battle.phases || []).flatMap(phase => (phase.enemies || []).map(enemy => enemy.name)))
        .filter(Boolean);
    const uniqueNames = [...new Set(preview)].slice(0, 4);
    const previewText = uniqueNames.join(', ') + (new Set(preview).size > uniqueNames.length ? '…' : '');
    return `<a class="card stage-card" href="${escapeHtml(stageUrl(event.id, stage.id))}">
    <div class="card-content">
        <h3 class="card-title">${escapeHtml(stage.name)}</h3>
        <p class="card-meta">${battleCount} battle${battleCount === 1 ? '' : 's'} · ${stage.phaseCount} phase${stage.phaseCount === 1 ? '' : 's'}${previewText ? ` · ${escapeHtml(previewText)}` : ''}</p>
    </div>
</a>`;
}

function renderBattleCard(event, stage, battle) {
    const enemyNames = [...new Set((battle.phases || []).flatMap(phase =>
        (phase.enemies || []).map(enemy => enemy.name).filter(Boolean)))];
    const preview = enemyNames.slice(0, 4).join(', ') + (enemyNames.length > 4 ? '…' : '');
    return `<a class="card battle-card" href="${escapeHtml(battleUrl(event.id, stage.id, battle.id))}">
    <div class="card-content">
        <h3 class="card-title">${escapeHtml(battle.name || 'Battle')}</h3>
        <p class="card-meta">${battle.phases.length} phase${battle.phases.length === 1 ? '' : 's'}${preview ? ` · ${escapeHtml(preview)}` : ''}</p>
    </div>
</a>`;
}

function renderStaticNote() {
    return '<p class="seo-note">ATK values are calculated at the default scenario inputs. Use the interactive calculator on this page to adjust turn counters, buffs, debuffs, defeated allies and DEF modifiers.</p>';
}

function makePage({
    routePath,
    bodyPage,
    title,
    description,
    keywords = '',
    breadcrumbItems,
    jsonLd,
    contentHtml,
}) {
    const breadcrumbHtml = renderBreadcrumbHtml(breadcrumbItems);
    const html = renderDocument({
        title,
        description,
        canonicalPath: routePath,
        keywords,
        bodyPage,
        breadcrumbHtml,
        jsonLd,
        contentHtml,
    });
    return { routePath, bodyPage, title, description: clampDescription(description), html };
}

function buildEventsListPage(model) {
    const routePath = EVENTS_URL;
    const title = 'Dokkan Battle Events – Boss ATK & Damage Calculator';
    const description = 'Browse all Dokkan Battle events, stages and battles to look up boss ATK values, DEF effects and the damage your character takes.';
    const breadcrumbItems = [
        { name: 'Home', url: '/' },
        { name: 'Events', url: EVENTS_URL },
    ];
    const orderedEvents = [...model.events].reverse();
    const jsonLd = makeCollectionSchema({
        title,
        description,
        canonicalPath: routePath,
        breadcrumbItems,
        items: orderedEvents.map(event => ({ name: event.name, url: eventUrl(event.id) })),
    });
    const contentHtml = `<div class="page-content seo-static">
    <header class="page-header">
        <h1 class="page-title">Dokkan Battle Events</h1>
        <p class="page-subtitle">Choose an event to see its stages, battles and bosses.</p>
    </header>
    <p class="seo-intro">Browse every supported Dokkan Battle event and open a stage to check boss ATK values, DEF-ignoring or DEF-lowering attacks, and the damage your character can take. Pair the event lookup with the <a href="${DAMAGE_CALCULATOR_URL}">Damage Calculator</a> for custom enemy ATK values and Boss Benchmarks.</p>
    <div class="card-grid">
${orderedEvents.map((event, index) => renderEventCard(event, index)).join('\n')}
    </div>
    <section class="seo-about">
        <h2>Dokkan Battle event and stage lookup</h2>
        <p>Each event page lists its stages and links to every battle and phase. Stage and battle pages show the calculated ATK values at the default scenario inputs, together with any DEF-ignoring or DEF-lowering effects. The interactive calculator on each page lets you change turn counters, buffs, debuffs, defeated allies and DEF modifiers for your exact fight.</p>
        <p><a href="${DAMAGE_CALCULATOR_URL}">Open the Damage Calculator →</a> · <a href="${BENCHMARKS_URL}">View Boss Benchmarks →</a></p>
    </section>
</div>`;
    return makePage({
        routePath,
        bodyPage: 'events',
        title,
        description,
        keywords: 'dokkan battle events, dokkan stage list, dokkan boss atk',
        breadcrumbItems,
        jsonLd,
        contentHtml,
    });
}

function buildEventPage(event) {
    const routePath = eventUrl(event.id);
    const title = `${event.name} Boss ATK & Damage – Dokkan Battle Enemy Calculator`;
    const description = `Boss ATK values, phases and damage taken for ${event.name}: ${event.stageCount} stages, ${event.enemyCount} enemies, DEF effects and damage calculator.`;
    const breadcrumbItems = [
        { name: 'Home', url: '/' },
        { name: 'Events', url: EVENTS_URL },
        { name: event.name, url: routePath },
    ];
    const jsonLd = makeCollectionSchema({
        title,
        description,
        canonicalPath: routePath,
        breadcrumbItems,
        items: event.stages.map(stage => ({ name: stage.name, url: stageUrl(event.id, stage.id) })),
    });
    const contentHtml = `<div class="page-content seo-static">
    <a class="back-button" href="${EVENTS_URL}">← Back to Events</a>
    <header class="page-header">
        <h1 class="page-title">${escapeHtml(event.name)}</h1>
        <p class="page-subtitle">${event.stageCount} stage${event.stageCount === 1 ? '' : 's'} · ${event.enemyCount} enem${event.enemyCount === 1 ? 'y' : 'ies'}</p>
    </header>
    <p class="seo-intro">Browse every stage in ${escapeHtml(event.name)}. Open a stage to see its battles, phases, boss ATK values and DEF effects at the default scenario inputs; the interactive calculator then lets you set your own fight conditions and switch to My Damage.</p>
    <div class="card-grid">
${event.stages.map(stage => renderStageCard(event, stage)).join('\n')}
    </div>
    ${renderStaticNote()}
    <section class="seo-about">
        <h2>${escapeHtml(event.name)} boss ATK overview</h2>
        <p>This event contains ${event.enemyCount} enemies across ${event.stageCount} stages. Select a stage above to inspect its battles, phase conditions and calculated ATK values. You can also open the <a href="${DAMAGE_CALCULATOR_URL}">Dokkan Battle Damage Calculator</a> to test any enemy ATK value against every type and class combination.</p>
    </section>
</div>`;
    return makePage({
        routePath,
        bodyPage: 'stages',
        title,
        description,
        keywords: `${event.name}, dokkan battle boss atk, dokkan battle stages`,
        breadcrumbItems,
        jsonLd,
        contentHtml,
    });
}

function buildStagePage(event, stage) {
    const routePath = stageUrl(event.id, stage.id);
    const battleCount = stage.battles.length;
    const title = `${event.name} – ${stage.name} Boss ATK & Damage`;
    const description = pickDescription([
        `${stage.name} in ${event.name}: ${battleCount} battle${battleCount === 1 ? '' : 's'}, ${stage.phaseCount} phase${stage.phaseCount === 1 ? '' : 's'}, boss ATK values and DEF effects.`,
        `${stage.name}: boss ATK values, DEF effects and damage taken — ${battleCount} battle${battleCount === 1 ? '' : 's'}, ${stage.phaseCount} phase${stage.phaseCount === 1 ? '' : 's'}.`,
    ]);
    const breadcrumbItems = [
        { name: 'Home', url: '/' },
        { name: 'Events', url: EVENTS_URL },
        { name: event.name, url: eventUrl(event.id) },
        { name: stage.name, url: routePath },
    ];
    const jsonLd = stage.singleBattle
        ? makeWebPageSchema({
            title,
            description,
            canonicalPath: routePath,
            breadcrumbItems,
        })
        : makeCollectionSchema({
            title,
            description,
            canonicalPath: routePath,
            breadcrumbItems,
            items: stage.battles.map(battle => ({
                name: battle.name || 'Battle',
                url: battleUrl(event.id, stage.id, battle.id),
            })),
        });
    const battleCards = stage.singleBattle
        ? ''
        : `<div class="card-grid">
${stage.battles.map(battle => renderBattleCard(event, stage, battle)).join('\n')}
    </div>`;
    const battleDetails = stage.battles.map(renderBattleDetails).join('\n');
    const contentHtml = `<div class="page-content seo-static">
    <a class="back-button" href="${escapeHtml(eventUrl(event.id))}">← Back to ${escapeHtml(event.name)}</a>
    <header class="page-header">
        <h1 class="page-title">${escapeHtml(stage.name)}</h1>
        <p class="page-subtitle">${escapeHtml(event.name)} · ${battleCount} battle${battleCount === 1 ? '' : 's'} · ${stage.phaseCount} phase${stage.phaseCount === 1 ? '' : 's'}</p>
    </header>
    <p class="seo-intro">${stage.singleBattle
        ? `This stage has a single battle. Below are its phases, enemies, calculated ATK values and DEF effects for ${escapeHtml(event.name)}.`
        : `Choose one of the ${battleCount} battles in ${escapeHtml(stage.name)}, or review every phase and enemy ATK value below before opening the interactive calculator.`}</p>
    ${battleCards}
    ${battleDetails}
    ${renderStaticNote()}
    <p class="report-data"><a href="${escapeHtml(reportUrl(routePath, stage.name))}">Report wrong data</a></p>
    <p class="seo-cta"><a href="${DAMAGE_CALCULATOR_URL}">Open the Dokkan Battle Damage Calculator →</a></p>
    <section class="seo-about">
        <h2>About ${escapeHtml(stage.name)}</h2>
        <p>${escapeHtml(stage.name)} is part of ${escapeHtml(event.name)} and contains ${stage.enemyCount} enem${stage.enemyCount === 1 ? 'y' : 'ies'} across ${stage.phaseCount} phase${stage.phaseCount === 1 ? '' : 's'}. Open the interactive view to change scenario inputs or switch to My Damage to calculate how much damage your character takes.</p>
        <p><a href="${escapeHtml(eventUrl(event.id))}">All ${escapeHtml(event.name)} stages →</a> · <a href="${EVENTS_URL}">All events →</a></p>
    </section>
</div>`;
    return makePage({
        routePath,
        bodyPage: stage.singleBattle ? 'enemies' : 'battles',
        title,
        description,
        keywords: `${stage.name}, ${event.name}, dokkan battle boss atk, dokkan battle phase`,
        breadcrumbItems,
        jsonLd,
        contentHtml,
    });
}

function buildBattlePage(event, stage, battle) {
    const routePath = battleUrl(event.id, stage.id, battle.id);
    const title = `${event.name} – ${stage.name} – ${battle.name} Boss ATK & Damage`;
    const description = pickDescription([
        `${battle.name} in ${stage.name} (${event.name}): ${battle.phases.length} phase${battle.phases.length === 1 ? '' : 's'}, ${battle.enemyCount} enemies with ATK values and DEF effects.`,
        `${battle.name} (${event.name}): boss ATK values, DEF effects — ${battle.phases.length} phase${battle.phases.length === 1 ? '' : 's'}, ${battle.enemyCount} enemies.`,
        `${battle.name}: boss ATK values, DEF effects and damage taken in ${event.name}.`,
    ]);
    const breadcrumbItems = [
        { name: 'Home', url: '/' },
        { name: 'Events', url: EVENTS_URL },
        { name: event.name, url: eventUrl(event.id) },
        { name: stage.name, url: stageUrl(event.id, stage.id) },
        { name: battle.name || 'Battle', url: routePath },
    ];
    const jsonLd = makeWebPageSchema({
        title,
        description,
        canonicalPath: routePath,
        breadcrumbItems,
    });
    const contentHtml = `<div class="page-content seo-static">
    <a class="back-button" href="${escapeHtml(stageUrl(event.id, stage.id))}">← Back to ${escapeHtml(stage.name)}</a>
    <header class="page-header">
        <h1 class="page-title">${escapeHtml(battle.name || 'Battle')}</h1>
        <p class="page-subtitle">${escapeHtml(event.name)} · ${escapeHtml(stage.name)} · ${battle.phases.length} phase${battle.phases.length === 1 ? '' : 's'}</p>
    </header>
    <p class="seo-intro">Review every phase, enemy, calculated ATK value and DEF effect for ${escapeHtml(battle.name || 'this battle')} in ${escapeHtml(stage.name)} (${escapeHtml(event.name)}). Open the interactive calculator to change scenario conditions or switch to My Damage.</p>
    ${renderBattleDetails(battle)}
    ${renderStaticNote()}
    <p class="report-data"><a href="${escapeHtml(reportUrl(routePath, battle.name || 'Battle'))}">Report wrong data</a></p>
    <p class="seo-cta"><a href="${DAMAGE_CALCULATOR_URL}">Open the Dokkan Battle Damage Calculator →</a></p>
    <section class="seo-about">
        <h2>About ${escapeHtml(battle.name || 'this battle')}</h2>
        <p>This battle has ${battle.enemyCount} enem${battle.enemyCount === 1 ? 'y' : 'ies'} across ${battle.phases.length} phase${battle.phases.length === 1 ? '' : 's'}. Phase conditions, buffs and debuffs can change the final values; use the interactive inputs above the results to match your fight.</p>
        <p><a href="${escapeHtml(stageUrl(event.id, stage.id))}">Back to ${escapeHtml(stage.name)} →</a> · <a href="${escapeHtml(eventUrl(event.id))}">${escapeHtml(event.name)} →</a></p>
    </section>
</div>`;
    return makePage({
        routePath,
        bodyPage: 'enemies',
        title,
        description,
        keywords: `${battle.name || 'battle'}, ${stage.name}, ${event.name}, dokkan battle atk`,
        breadcrumbItems,
        jsonLd,
        contentHtml,
    });
}

function buildDamageCalculatorPage() {
    const routePath = DAMAGE_CALCULATOR_URL;
    const title = 'Dokkan Battle Damage Calculator – Enemy ATK & Damage Taken';
    const description = 'Free Dokkan Battle damage calculator: enter enemy ATK and your character stats to see damage taken for every type and class combination.';
    const breadcrumbItems = [
        { name: 'Home', url: '/' },
        { name: 'Damage Calculator', url: routePath },
    ];
    const jsonLd = makeWebApplicationSchema({
        title,
        description,
        canonicalPath: routePath,
        breadcrumbItems,
        featureList: [
            'Custom enemy ATK damage table',
            'Damage received for all 10 enemy type and class combinations',
            'Critical hit and DEF-ignore calculations',
            'Character DEF, Damage Reduction, Type DEF Boost, Stacked DEF and Passive Guard inputs',
        ],
    });
    const contentHtml = `<div class="page-content seo-static">
    <a class="back-button" href="/">← Back to Home</a>
    <header class="page-header">
        <h1 class="page-title">Dokkan Battle Damage Calculator</h1>
        <p class="page-subtitle">Enter an enemy ATK and your character to see damage for every type &amp; class combination.</p>
    </header>
    <p class="seo-intro">Use the Custom ATK calculator to test any enemy ATK value against your character's type, class, DEF, Damage Reduction, Type DEF Boost and Passive Guard. The results table covers all ten enemy type and class combinations, including critical attacks that ignore DEF and attacks that lower DEF.</p>
    <div class="card-grid">
        <a class="card" href="${BENCHMARKS_URL}">
            <div class="card-content">
                <h2 class="card-title">Boss Benchmarks</h2>
                <p class="card-meta">Compare recent events and the highest-damage bosses, with editable benchmark inputs.</p>
            </div>
        </a>
        <a class="card" href="${EVENTS_URL}">
            <div class="card-content">
                <h2 class="card-title">Browse Events</h2>
                <p class="card-meta">Look up exact boss ATK values by event, stage, battle and phase.</p>
            </div>
        </a>
    </div>
    <section class="seo-about">
        <h2>How the Dokkan Battle damage calculator works</h2>
        <p>The calculator applies the shared damage engine: enemy ATK is combined with type advantage, class relationship, critical multipliers and your character's defensive stats. Effective DEF accounts for stacked DEF and any DEF-lowering attack, while critical hits can ignore a percentage of DEF. The interactive calculator on this page updates every result for all type and class combinations as you type.</p>
        <p><a href="${BENCHMARKS_URL}">Open Boss Benchmarks →</a> · <a href="${EVENTS_URL}">Browse Dokkan Battle events →</a></p>
    </section>
</div>`;
    return makePage({
        routePath,
        bodyPage: 'damage-calculator',
        title,
        description,
        keywords: 'dokkan battle damage calculator, dokkan damage taken, dokkan enemy atk calculator',
        breadcrumbItems,
        jsonLd,
        contentHtml,
    });
}

function buildBenchmarksPage(model) {
    const routePath = BENCHMARKS_URL;
    const title = 'Dokkan Battle Boss Benchmarks – Highest ATK Bosses';
    const description = 'Compare Dokkan Battle boss benchmarks: highest calculated ATK bosses, phases and links to every event, stage and battle.';
    const breadcrumbItems = [
        { name: 'Home', url: '/' },
        { name: 'Damage Calculator', url: DAMAGE_CALCULATOR_URL },
        { name: 'Boss Benchmarks', url: routePath },
    ];
    const topEntries = [...model.enemies]
        .sort((a, b) => b.enemy.maxAtk - a.enemy.maxAtk)
        .slice(0, 20);
    const jsonLd = makeWebApplicationSchema({
        title,
        description,
        canonicalPath: routePath,
        breadcrumbItems,
        featureList: [
            'Boss Benchmarks for Recent Events',
            'Highest Damage Bosses ranking',
            'Editable boss inputs and defeated-enemy toggles',
            'Damage comparison across enemy type and class combinations',
        ],
    });
    const rows = topEntries.map(({ event, stage, battle, phase, enemy }) => (
        `<tr>
            <td>${escapeHtml(enemy.name)}</td>
            <td>${escapeHtml(event.name)} / ${escapeHtml(stage.name)}</td>
            <td>${escapeHtml(battle.name || 'Battle')} / ${escapeHtml(phase.name || 'Phase')}</td>
            <td>${escapeHtml(formatNumber(enemy.maxAtk))}</td>
            <td><a href="${escapeHtml(battlePublicUrl(event, stage, battle))}">Open →</a></td>
        </tr>`
    )).join('\n');
    const contentHtml = `<div class="page-content seo-static">
    <a class="back-button" href="${DAMAGE_CALCULATOR_URL}">← Back to Damage Calculator</a>
    <header class="page-header">
        <h1 class="page-title">Dokkan Battle Boss Benchmarks</h1>
        <p class="page-subtitle">Recent events and the highest-damage bosses in one place.</p>
    </header>
    <p class="seo-intro">Compare the highest calculated boss ATK values across supported Dokkan Battle events, then open a boss to inspect every phase and enemy or switch to the interactive Boss Benchmarks in the Damage Calculator.</p>
    <div class="seo-static-section">
        <h2>Highest ATK bosses (default scenario)</h2>
        <table class="seo-atk-table seo-benchmark-table">
            <thead><tr><th>Boss</th><th>Event / Stage</th><th>Battle / Phase</th><th>Max ATK</th><th>Page</th></tr></thead>
            <tbody>
${rows || '<tr><td colspan="5">No boss data available.</td></tr>'}
            </tbody>
        </table>
    </div>
    ${renderStaticNote()}
    <section class="seo-about">
        <h2>Dokkan Battle boss benchmarks</h2>
        <p>Boss Benchmarks in the interactive Damage Calculator show both Recent Events and the five highest-damage bosses. Their cards are editable, so you can test boss inputs and defeated-enemy conditions while the results follow your character's stats. Use this static overview for a quick comparison and follow any row to its event, stage or battle page for full ATK and DEF details.</p>
        <p><a href="${DAMAGE_CALCULATOR_URL}">Open the Damage Calculator →</a> · <a href="${EVENTS_URL}">Browse events →</a></p>
    </section>
</div>`;
    return makePage({
        routePath,
        bodyPage: 'damage-calculator',
        title,
        description,
        keywords: 'dokkan battle boss benchmarks, highest damage bosses, dokkan boss atk',
        breadcrumbItems,
        jsonLd,
        contentHtml,
    });
}

function getSitemapMeta(routePath) {
    if (routePath === '/') return { changefreq: 'monthly', priority: '1.0' };
    if (routePath === EVENTS_URL) return { changefreq: 'weekly', priority: '0.9' };
    if (routePath === DAMAGE_CALCULATOR_URL) return { changefreq: 'monthly', priority: '0.8' };
    if (routePath === BENCHMARKS_URL) return { changefreq: 'weekly', priority: '0.7' };
    const depth = routePath.split('/').filter(Boolean).length;
    if (depth === 2) return { changefreq: 'monthly', priority: '0.8' };
    if (depth === 3) return { changefreq: 'monthly', priority: '0.8' };
    return { changefreq: 'monthly', priority: '0.7' };
}

function normalizeIsoDate(value) {
    const text = String(value == null ? '' : value).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : '';
}

/**
 * Resolve the sitemap `lastmod` for a route:
 *   per-event `event.updated` → global `gameData.dataUpdated` → git fallback.
 * The git fallback only covers data files without an explicit date and must
 * never make unrelated commits bump every URL: prefer `dataUpdated` / `updated`.
 */
function resolveRouteLastmod(routePath, gameData, gitFallback) {
    const segments = String(routePath || '').split('/').filter(Boolean);
    if (segments[0] === 'events' && segments.length >= 2) {
        const event = ((gameData && gameData.events) || [])
            .find(e => String(e && e.id) === String(segments[1]));
        const perEvent = normalizeIsoDate(event && event.updated);
        if (perEvent) return perEvent;
    }
    return normalizeIsoDate(gameData && gameData.dataUpdated) || gitFallback;
}

function buildSitemapXml(routePaths, lastmod) {
    const resolveLastmod = typeof lastmod === 'function' ? lastmod : () => lastmod;
    const entries = routePaths.map(routePath => {
        const meta = getSitemapMeta(routePath);
        return `    <url>
        <loc>${escapeHtml(`${SITE_URL}${routePath}`)}</loc>
        <lastmod>${escapeHtml(resolveLastmod(routePath))}</lastmod>
        <changefreq>${meta.changefreq}</changefreq>
        <priority>${meta.priority}</priority>
    </url>`;
    }).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function routeToFilePath(outputRoot, routePath) {
    const segments = String(routePath || '/').split('/').filter(Boolean);
    if (!segments.length) return path.join(outputRoot, 'index.html');
    return path.join(outputRoot, ...segments, 'index.html');
}

/**
 * Generate Netlify `_redirects` rules for the explicit 4-segment URL of
 * single-battle stages (e.g. legacy /enemies.html?event&stage&battle links).
 * Those stages have no 4-segment page: their canonical URL is the 3-segment
 * stage URL, which renders the battle/enemy view directly.
 * Multi-battle 4-segment routes are real static pages and are not listed here.
 */
function buildRedirectsText(model) {
    const lines = [
        '# Generated by scripts/build-seo-pages.js - do not edit by hand.',
        '# Explicit battle URL of a single-battle stage -> canonical stage URL.',
    ];
    for (const event of model.events) {
        for (const stage of event.stages) {
            if (!stage.singleBattle) continue;
            for (const battle of stage.battles) {
                const from = battleUrl(event.id, stage.id, battle.id);
                const to = stageUrl(event.id, stage.id);
                if (from === to) continue;
                lines.push(`${from} ${to} 301!`);
            }
        }
    }

    // Legacy single-page URLs: /enemies.html?event=<E>&stage=<S>&battle=<B>[&phase=<P>]
    // go straight to the canonical route in ONE hop. Netlify _redirects query
    // rules are space-separated key=value pairs and match the exact parameter
    // set (a rule with 3 params only matches URLs with those 3 params).
    lines.push('# Legacy /enemies.html?event&stage&battle[&phase] links -> canonical route (one hop).');
    for (const event of model.events) {
        for (const stage of event.stages || []) {
            for (const battle of stage.battles || []) {
                const target = stage.singleBattle
                    ? stageUrl(event.id, stage.id)
                    : battleUrl(event.id, stage.id, battle.id);
                const head = `/enemies.html event=${encodeURIComponent(event.id)}`
                    + ` stage=${encodeURIComponent(stage.id)}`
                    + ` battle=${encodeURIComponent(battle.id)}`;
                lines.push(`${head} ${target} 301!`);
                lines.push(`${head} phase=:phase ${target}?phase=:phase 301!`);
            }
        }
    }
    lines.push('# Fallback for any other legacy /enemies.html URL.');
    lines.push('/enemies.html /events/ 301!');

    return lines.join('\n') + '\n';
}

/**
 * Branded 404 page: Netlify serves it with a real 404 status for unknown
 * routes. No app scripts (it must stay a simple recovery screen with links
 * back into the site) and it is excluded from the sitemap.
 */
function buildNotFoundPage() {
    return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page not found – Dokkan Battle Enemy Calculator</title>
    <meta name="robots" content="noindex, follow">
    <meta name="theme-color" content="#1a202c">

    <!-- Favicons -->
    <link rel="icon" type="image/png" href="/images/icons/favicon-32x32.png" sizes="32x32">
    <link rel="icon" type="image/png" href="/images/icons/favicon-16x16.png" sizes="16x16">
    <link rel="apple-touch-icon" href="/images/icons/apple-touch-icon.png">
    <link rel="icon" type="image/x-icon" href="/images/icons/favicon.ico">
    <link rel="manifest" href="/site.webmanifest">

    <!-- Typography: Inter self-hosted (no third-party requests) -->
    <link rel="stylesheet" href="/css/fonts.css">
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/theme.css">
    <link rel="stylesheet" href="/css/responsive.css">
</head>

<body data-page="not-found">
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <header role="banner" class="site-header">
        <div class="header-inner">
            <a class="brand" href="/" aria-label="Dokkan Battle Enemy Calculator — Home">
                <span class="brand-mark" aria-hidden="true">DB</span>
                <span class="brand-name">Dokkan Battle Enemy Calculator</span>
            </a>
        </div>
    </header>

    <main id="main-content" role="main">
        <div class="container">
            <nav id="breadcrumb" class="breadcrumb" aria-label="Page navigation">
                <a href="/">Home</a> &gt; <span aria-current="page">Page not found</span>
            </nav>

            <div class="page-error">
                <h1 class="page-title">Page not found</h1>
                <p>That URL doesn't match any event, stage, battle or tool on the site. Check the link, or jump straight back to the calculator.</p>
                <a class="back-button" href="/">← Back to home</a>
            </div>

            <div class="card-grid">
                <a class="card" href="/events/">
                    <div class="card-content">
                        <h2 class="card-title">Browse Events</h2>
                        <p class="card-meta">Look up exact boss ATK values by event, stage, battle and phase.</p>
                    </div>
                </a>
                <a class="card" href="/damage-calculator/">
                    <div class="card-content">
                        <h2 class="card-title">Damage Calculator</h2>
                        <p class="card-meta">Test any enemy ATK or compare the hardest bosses with Boss Benchmarks.</p>
                    </div>
                </a>
            </div>
        </div>
    </main>

    <footer role="contentinfo" class="site-footer">
        <div class="container footer-inner">
            <p class="footer-copyright">Dragon Ball Z Dokkan Battle is a trademark of Bandai Namco
                Entertainment Inc. This site is not officially affiliated.<br>&copy;
                Dokkan Battle Enemy Calculator.
                All rights reserved.</p>${footerMetaHtml()}
        </div>
    </footer>
</body>

</html>
`;
}

/**
 * Static /report/ page (noindex): the single Netlify Form for "Report wrong
 * data". Netlify's form detection needs the <form data-netlify="true"> in the
 * static HTML, so it lives only here instead of in all 129 boss pages.
 * Links like /report/?page=<path>&boss=<name> prefill the fields through
 * js/report-page.js; a prefilled GitHub issue remains as a fallback.
 */
function buildReportPage() {
    return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Report wrong data – Dokkan Battle Enemy Calculator</title>
    <meta name="robots" content="noindex, follow">
    <meta name="theme-color" content="#1a202c">

    <!-- Favicons -->
    <link rel="icon" type="image/png" href="/images/icons/favicon-32x32.png" sizes="32x32">
    <link rel="icon" type="image/png" href="/images/icons/favicon-16x16.png" sizes="16x16">
    <link rel="apple-touch-icon" href="/images/icons/apple-touch-icon.png">
    <link rel="icon" type="image/x-icon" href="/images/icons/favicon.ico">
    <link rel="manifest" href="/site.webmanifest">

    <!-- Typography: Inter self-hosted (no third-party requests) -->
    <link rel="stylesheet" href="/css/fonts.css">
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/theme.css">
    <link rel="stylesheet" href="/css/responsive.css">
</head>

<body data-page="report">
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <header role="banner" class="site-header">
        <div class="header-inner">
            <a class="brand" href="/" aria-label="Dokkan Battle Enemy Calculator — Home">
                <span class="brand-mark" aria-hidden="true">DB</span>
                <span class="brand-name">Dokkan Battle Enemy Calculator</span>
            </a>
        </div>
    </header>

    <main id="main-content" role="main">
        <div class="container">
            <nav id="breadcrumb" class="breadcrumb" aria-label="Page navigation">
                <a href="/">Home</a> &gt; <span aria-current="page">Report wrong data</span>
            </nav>

            <div class="page-content seo-static">
                <a class="back-button" href="/">← Back to Home</a>
                <header class="page-header">
                    <h1 class="page-title">Report wrong data</h1>
                    <p class="page-subtitle">Spotted a wrong ATK value, DEF effect or enemy? Tell us below — no account needed.</p>
                </header>

                <form name="report-data" method="POST" action="/report/thanks/" data-netlify="true" netlify-honeypot="bot-field" class="report-form">
                    <input type="hidden" name="form-name" value="report-data">
                    <p class="report-honeypot" aria-hidden="true">
                        <label>Leave this field empty: <input name="bot-field" tabindex="-1" autocomplete="off"></label>
                    </p>
                    <div class="form-group">
                        <label for="report-page">Page URL</label>
                        <input type="text" id="report-page" name="page" placeholder="/events/1769/17690045/176900451/" autocomplete="off">
                    </div>
                    <div class="form-group">
                        <label for="report-boss">Event / Stage / Battle / Enemy</label>
                        <input type="text" id="report-boss" name="boss" placeholder="Vs. Dabura" autocomplete="off">
                    </div>
                    <div class="form-group">
                        <label for="report-wrong">What is wrong?</label>
                        <textarea id="report-wrong" name="wrong" rows="4" required placeholder="Super ATK shows 5,200,000 but in game it is ..."></textarea>
                    </div>
                    <div class="form-group">
                        <label for="report-evidence">Evidence (optional)</label>
                        <textarea id="report-evidence" name="evidence" rows="3" placeholder="Screenshot, in-game observation or source"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Send report</button>
                    <p class="report-note">Reports go to the site maintainer (Netlify Forms). Prefer GitHub? <a id="report-github" href="https://github.com/eve718/dokkan-calculator/issues/new?template=report-data.yml" rel="noopener">Open a prefilled issue →</a></p>
                </form>
            </div>
        </div>
    </main>

    <footer role="contentinfo" class="site-footer">
        <div class="container footer-inner">
            <p class="footer-copyright">Dragon Ball Z Dokkan Battle is a trademark of Bandai Namco
                Entertainment Inc. This site is not officially affiliated.<br>&copy;
                Dokkan Battle Enemy Calculator.
                All rights reserved.</p>${footerMetaHtml()}
        </div>
    </footer>

    <script src="/js/report-page.js"></script>
</body>

</html>
`;
}

/**
 * Confirmation page served by Netlify after the /report/ form POST
 * (form action="/report/thanks/"). Static, noindex, outside the sitemap.
 */
function buildReportThanksPage() {
    return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Thanks for the report – Dokkan Battle Enemy Calculator</title>
    <meta name="robots" content="noindex, follow">
    <meta name="theme-color" content="#1a202c">

    <!-- Favicons -->
    <link rel="icon" type="image/png" href="/images/icons/favicon-32x32.png" sizes="32x32">
    <link rel="icon" type="image/png" href="/images/icons/favicon-16x16.png" sizes="16x16">
    <link rel="apple-touch-icon" href="/images/icons/apple-touch-icon.png">
    <link rel="icon" type="image/x-icon" href="/images/icons/favicon.ico">
    <link rel="manifest" href="/site.webmanifest">

    <!-- Typography: Inter self-hosted (no third-party requests) -->
    <link rel="stylesheet" href="/css/fonts.css">
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/theme.css">
    <link rel="stylesheet" href="/css/responsive.css">
</head>

<body data-page="report-thanks">
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <header role="banner" class="site-header">
        <div class="header-inner">
            <a class="brand" href="/" aria-label="Dokkan Battle Enemy Calculator — Home">
                <span class="brand-mark" aria-hidden="true">DB</span>
                <span class="brand-name">Dokkan Battle Enemy Calculator</span>
            </a>
        </div>
    </header>

    <main id="main-content" role="main">
        <div class="container">
            <nav id="breadcrumb" class="breadcrumb" aria-label="Page navigation">
                <a href="/">Home</a> &gt; <a href="/report/">Report wrong data</a> &gt; <span aria-current="page">Thanks</span>
            </nav>

            <div class="page-content seo-static">
                <header class="page-header">
                    <h1 class="page-title">Thanks — report received</h1>
                    <p class="page-subtitle">We read every data report and fix the values as soon as they are confirmed.</p>
                </header>
                <div class="page-error">
                    <p>The report was sent. You can close this tab or go back to the calculator.</p>
                    <a class="back-button" href="/">← Back to home</a>
                </div>
                <div class="card-grid">
                    <a class="card" href="/events/">
                        <div class="card-content">
                            <h2 class="card-title">Browse Events</h2>
                            <p class="card-meta">Look up exact boss ATK values by event, stage, battle and phase.</p>
                        </div>
                    </a>
                    <a class="card" href="/report/">
                        <div class="card-content">
                            <h2 class="card-title">Send another report</h2>
                            <p class="card-meta">Open the report form again for a different boss or value.</p>
                        </div>
                    </a>
                </div>
            </div>
        </div>
    </main>

    <footer role="contentinfo" class="site-footer">
        <div class="container footer-inner">
            <p class="footer-copyright">Dragon Ball Z Dokkan Battle is a trademark of Bandai Namco
                Entertainment Inc. This site is not officially affiliated.<br>&copy;
                Dokkan Battle Enemy Calculator.
                All rights reserved.</p>${footerMetaHtml()}
        </div>
    </footer>
</body>

</html>
`;
}

function buildSeoPages(options = {}) {
    const repoRoot = options.root || ROOT;
    const outputRoot = options.outputRoot || repoRoot;
    const { gameData, formulaFunctions } = loadSources(repoRoot);
    SITE_DATA_UPDATED = normalizeIsoDate(gameData.dataUpdated) || '';
    const model = buildModel(gameData, formulaFunctions);
    const pages = [];
    const counts = {
        eventsList: 1,
        events: 0,
        stages: 0,
        battles: 0,
        damageCalculator: 0,
        benchmarks: 0,
        total: 0,
    };

    pages.push(buildEventsListPage(model));
    for (const event of model.events) {
        pages.push(buildEventPage(event));
        counts.events++;
        for (const stage of event.stages) {
            pages.push(buildStagePage(event, stage));
            counts.stages++;
            if (!stage.singleBattle) {
                for (const battle of stage.battles) {
                    pages.push(buildBattlePage(event, stage, battle));
                    counts.battles++;
                }
            }
        }
    }
    pages.push(buildDamageCalculatorPage());
    counts.damageCalculator++;
    pages.push(buildBenchmarksPage(model));
    counts.damageCalculator++;
    counts.benchmarks++;
    counts.total = pages.length;

    const writtenPages = [];
    for (const page of pages) {
        const target = routeToFilePath(outputRoot, page.routePath);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, page.html, 'utf8');
        writtenPages.push({
            routePath: page.routePath,
            file: target,
            title: page.title,
            description: page.description,
            bodyPage: page.bodyPage,
        });
    }

    const gitLastmod = getDataLastmod(repoRoot);
    const routeLastmod = routePath => resolveRouteLastmod(routePath, gameData, gitLastmod);
    const lastmod = routeLastmod('/');
    const sitemapRoutes = ['/', ...pages.map(page => page.routePath)];
    const sitemapPath = path.join(outputRoot, 'sitemap.xml');
    if (options.writeSitemap !== false) {
        fs.writeFileSync(sitemapPath, buildSitemapXml(sitemapRoutes, routeLastmod), 'utf8');
    }

    const redirectsText = buildRedirectsText(model);
    const redirectsCount = redirectsText.split('\n').filter(line => line && !line.startsWith('#')).length;
    const redirectsPath = path.join(outputRoot, '_redirects');
    if (options.writeRedirects !== false) {
        fs.writeFileSync(redirectsPath, redirectsText, 'utf8');
    }

    const notFoundPath = path.join(outputRoot, '404.html');
    if (options.writeNotFound !== false) {
        fs.writeFileSync(notFoundPath, buildNotFoundPage(), 'utf8');
    }

    const reportPath = path.join(outputRoot, 'report', 'index.html');
    if (options.writeReport !== false) {
        fs.mkdirSync(path.dirname(reportPath), { recursive: true });
        fs.writeFileSync(reportPath, buildReportPage(), 'utf8');
    }
    const reportThanksPath = path.join(outputRoot, 'report', 'thanks', 'index.html');
    if (options.writeReport !== false) {
        fs.mkdirSync(path.dirname(reportThanksPath), { recursive: true });
        fs.writeFileSync(reportThanksPath, buildReportThanksPage(), 'utf8');
    }

    return {
        pages: writtenPages,
        counts,
        lastmod,
        sitemapPath: options.writeSitemap === false ? null : sitemapPath,
        sitemapEntries: sitemapRoutes.length,
        redirectsPath: options.writeRedirects === false ? null : redirectsPath,
        redirectsCount,
        notFoundPath: options.writeNotFound === false ? null : notFoundPath,
        reportPath: options.writeReport === false ? null : reportPath,
        reportThanksPath: options.writeReport === false ? null : reportThanksPath,
        model,
    };
}

if (require.main === module) {
    try {
        const result = buildSeoPages();
        console.log(`Generated ${result.counts.total} SEO pages (` +
            `${result.counts.eventsList} events list, ${result.counts.events} events, ` +
            `${result.counts.stages} stages, ${result.counts.battles} battles, ` +
            `${result.counts.damageCalculator} damage-calculator [including ${result.counts.benchmarks} benchmarks]) ` +
            `+ sitemap.xml (${result.sitemapEntries} URLs, lastmod ${result.lastmod}) ` +
            `+ _redirects (${result.redirectsCount} single-battle aliases) + 404.html + /report/`);
    } catch (error) {
        console.error(`Build failed: ${error && error.stack ? error.stack : error}`);
        process.exit(1);
    }
}

module.exports = {
    buildSeoPages,
    buildNotFoundPage,
    buildReportPage,
    buildReportThanksPage,
    buildModel,
    loadSources,
    getDataLastmod,
    resolveRouteLastmod,
    eventUrl,
    stageUrl,
    battleUrl,
    battlePublicUrl,
    formatNumber,
};









