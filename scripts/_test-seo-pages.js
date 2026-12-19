// Static SEO generator checks (scripts/build-seo-pages.js):
//  - builds every clean route into a temporary output directory;
//  - sitemap uses clean canonical URLs and lastmod from js/data.js git history;
//  - generated HTML has unique metadata, root-relative assets, JSON-LD and static content;
//  - event/stage/battle pages include links and calculated ATK/DEF values.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const {
    buildSeoPages,
    loadSources,
    eventUrl,
    stageUrl,
    battleUrl,
    battlePublicUrl,
    formatNumber,
} = require('./build-seo-pages.js');

const root = path.join(__dirname, '..');
const SITE_URL = 'https://dokkan-battle-atk-calculator.netlify.app';
const REQUIRED_SCRIPTS = [
    '/js/config.js', '/js/utilities.js', '/dist/data-obfuscated.js', '/dist/formulas-obfuscated.js',
    '/js/damage-formulas.js', '/js/character-panel.js', '/js/benchmarks.js', '/js/navigation.js',
    '/js/calculator.js', '/js/enemies-page.js', '/js/damage-calculator-page.js', '/js/app.js',
];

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

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dokkan-seo-test-'));
const sources = loadSources(root);
const result = buildSeoPages({ outputRoot: tempRoot });
const pagesByRoute = new Map(result.pages.map(page => [page.routePath, page]));

function readPage(routePath) {
    const page = pagesByRoute.get(routePath);
    assert(!!page, `missing generated page ${routePath}`);
    return fs.readFileSync(page.file, 'utf8');
}

function walkFiles(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...walkFiles(full));
        else out.push(full);
    }
    return out;
}

function getBattles(stage) {
    if (Array.isArray(stage.battles) && stage.battles.length > 0) return stage.battles;
    if (Array.isArray(stage.phases) && stage.phases.length > 0) {
        return [{ id: stage.id || `${stage.id || 'legacy'}-battle`, name: stage.name || 'Battle', phases: stage.phases }];
    }
    return [];
}

check('seo: generator writes all clean route pages and expected counts', () => {
    let stageCount = 0;
    let multiBattleCount = 0;
    for (const event of sources.gameData.events) {
        for (const stage of event.stages || []) {
            stageCount++;
            const battles = getBattles(stage);
            if (battles.length !== 1) multiBattleCount += battles.length;
        }
    }
    const expectedTotal = 1 + sources.gameData.events.length + stageCount + multiBattleCount + 2;
    const htmlFiles = walkFiles(tempRoot).filter(file => file.endsWith('index.html'));
    assert(result.counts.eventsList === 1, `events list count: ${result.counts.eventsList}`);
    assert(result.counts.events === sources.gameData.events.length,
        `events count: ${result.counts.events} vs ${sources.gameData.events.length}`);
    assert(result.counts.stages === stageCount, `stages count: ${result.counts.stages} vs ${stageCount}`);
    assert(result.counts.battles === multiBattleCount, `battles count: ${result.counts.battles} vs ${multiBattleCount}`);
    assert(result.counts.damageCalculator === 2, `DC page count: ${result.counts.damageCalculator}`);
    assert(result.counts.benchmarks === 1, `benchmarks count: ${result.counts.benchmarks}`);
    assert(result.counts.total === expectedTotal, `total count: ${result.counts.total} vs ${expectedTotal}`);
    assert(result.pages.length === expectedTotal, `pages length: ${result.pages.length} vs ${expectedTotal}`);
    // /report/ and /report/thanks/ are generated too but are intentionally
    // noindex and outside the sitemap.
    const reportDir = path.join(tempRoot, 'report') + path.sep;
    const routeHtmlFiles = htmlFiles.filter(file => !file.startsWith(reportDir));
    assert(routeHtmlFiles.length === expectedTotal, `route index.html files on disk: ${routeHtmlFiles.length} vs ${expectedTotal}`);
    assert(fs.existsSync(path.join(tempRoot, 'report', 'index.html')), '/report/index.html must be generated');
    assert(fs.existsSync(path.join(tempRoot, 'report', 'thanks', 'index.html')), '/report/thanks/index.html must be generated');
    assert(result.sitemapEntries === expectedTotal + 1,
        `sitemap entries: ${result.sitemapEntries} vs ${expectedTotal + 1}`);
    for (const page of result.pages) {
        assert(fs.existsSync(page.file), `generated file missing: ${page.file}`);
        assert(path.resolve(page.file).startsWith(path.resolve(tempRoot)), `generated file escaped temp root: ${page.file}`);
    }
    console.log(`      (${expectedTotal} generated pages: 1 events list, ${sources.gameData.events.length} events, ${stageCount} stages, ${multiBattleCount} multi-battle pages, 2 DC; ${result.sitemapEntries} sitemap URLs)`);
});

check('seo: sitemap.xml uses clean canonical URLs with per-route lastmod', () => {
    const sitemap = fs.readFileSync(result.sitemapPath, 'utf8');
    assert(!sitemap.includes('.html'), 'sitemap.xml must not contain .html URLs');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert(locs.length === result.pages.length + 1, `sitemap URL count: ${locs.length}`);
    assert(locs[0] === `${SITE_URL}/`, `sitemap must start with home, got ${locs[0]}`);
    assert(locs.includes(`${SITE_URL}/events/`), 'sitemap missing /events/');
    assert(locs.includes(`${SITE_URL}/damage-calculator/`), 'sitemap missing /damage-calculator/');
    assert(locs.includes(`${SITE_URL}/damage-calculator/benchmarks/`), 'sitemap missing /damage-calculator/benchmarks/');
    for (const page of result.pages) {
        assert(locs.includes(`${SITE_URL}${page.routePath}`), `sitemap missing ${page.routePath}`);
        assert(page.routePath.endsWith('/'), `canonical route must end with slash: ${page.routePath}`);
        assert(!page.routePath.includes('.html'), `canonical route contains .html: ${page.routePath}`);
    }
    // lastmod contract: per-event `updated` → global `dataUpdated` → git fallback.
    const dataUpdated = /^\d{4}-\d{2}-\d{2}$/.test(String(sources.gameData.dataUpdated || ''))
        ? String(sources.gameData.dataUpdated) : '';
    let gitDate = '';
    try {
        gitDate = execFileSync('git', ['log', '-1', '--format=%cs', '--', 'js/data.js'], {
            cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
    } catch (error) { /* fallback checked via generator value */ }
    const globalLastmod = dataUpdated || gitDate || result.lastmod;
    assert(result.lastmod === globalLastmod, `global lastmod ${result.lastmod} must be ${globalLastmod}`);
    const entries = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)];
    assert(entries.length === locs.length, `sitemap entries with lastmod: ${entries.length} vs locs ${locs.length}`);
    for (const [, loc, lastmod] of entries) {
        assert(/^\d{4}-\d{2}-\d{2}$/.test(lastmod), `${loc}: lastmod must be YYYY-MM-DD, got ${lastmod}`);
        const segments = loc.slice(SITE_URL.length).split('/').filter(Boolean);
        let expected = globalLastmod;
        if (segments[0] === 'events' && segments.length >= 2) {
            const event = sources.gameData.events.find(e => String(e.id) === segments[1]);
            if (event && /^\d{4}-\d{2}-\d{2}$/.test(String(event.updated || ''))) expected = String(event.updated);
        }
        assert(lastmod === expected, `${loc}: lastmod ${lastmod} must be ${expected}`);
    }
});

check('seo: generated pages have unique metadata, root-relative assets, JSON-LD and static content', () => {
    const titles = new Map();
    const descriptions = new Map();
    for (const page of result.pages) {
        const html = fs.readFileSync(page.file, 'utf8');
        const route = page.routePath;

        const titleMatch = html.match(/<title>([^<]+)<\/title>/);
        assert(titleMatch, `${route}: missing title`);
        const title = titleMatch[1];
        assert(!titles.has(title), `${route}: duplicate title "${title}" (also ${titles.get(title)})`);
        titles.set(title, route);

        const descMatch = html.match(/<meta name="description" content="([^"]*)"/);
        assert(descMatch, `${route}: missing description`);
        const description = descMatch[1];
        const decodedDescription = description
            .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"').replace(/&#039;/g, "'");
        assert(decodedDescription.length > 30 && decodedDescription.length <= 158,
            `${route}: description length ${decodedDescription.length} out of range`);
        assert(!descriptions.has(description), `${route}: duplicate description "${description}" (also ${descriptions.get(description)})`);
        descriptions.set(description, route);

        assert(html.includes(`<link rel="canonical" href="${SITE_URL}${route}">`),
            `${route}: canonical must be ${SITE_URL}${route}`);
        assert(html.includes(`<meta property="og:url" content="${SITE_URL}${route}">`),
            `${route}: og:url must be ${SITE_URL}${route}`);
        assert(html.includes('href="/css/style.css"') && html.includes('href="/css/theme.css"'),
            `${route}: missing root-relative CSS`);
        assert(!/(?:href|src)="(?:css|js|dist|images)\//.test(html),
            `${route}: assets must be root-relative (/css/, /js/, /dist/, /images/)`);
        const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(match => match[1]);
        let lastIndex = -1;
        for (const required of REQUIRED_SCRIPTS) {
            const index = scripts.indexOf(required);
            assert(index >= 0, `${route}: missing script ${required}`);
            assert(index > lastIndex, `${route}: script ${required} is out of order`);
            lastIndex = index;
        }
        assert(scripts[scripts.length - 1] === '/js/app.js', `${route}: /js/app.js must be the last script`);
        assert(!/\.html/.test(html), `${route}: generated page must not contain .html URLs`);
        assert(html.includes('id="content"') && html.includes('<div class="page-content seo-static">'),
            `${route}: static SEO content missing from #content`);

        for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) {
            const ref = match[1];
            if (ref === '/') continue;
            const candidate = ref.endsWith('/')
                ? path.join(tempRoot, ref, 'index.html')
                : (fs.existsSync(path.join(tempRoot, ref)) ? path.join(tempRoot, ref) : path.join(root, ref));
            assert(fs.existsSync(candidate), `${route}: broken local reference ${ref}`);
        }

        const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
        assert(ldMatch, `${route}: missing JSON-LD`);
        const parsed = JSON.parse(ldMatch[1]);
        assert(parsed['@context'] === 'https://schema.org' && Array.isArray(parsed['@graph']),
            `${route}: JSON-LD must be a schema.org @graph`);
    }
    console.log(`      (${result.pages.length} pages: unique title/description/canonical, root-relative assets, JSON-LD, static #content)`);
});

check('seo: _redirects aliases single-battle 4-segment URLs to their canonical stage URL', () => {
    assert(!!result.redirectsPath && fs.existsSync(result.redirectsPath), '_redirects must be generated');
    const lines = fs.readFileSync(result.redirectsPath, 'utf8')
        .split(/\r?\n/).map(line => line.trim())
        .filter(line => line && !line.startsWith('#'));
    const expected = [];
    const multiBattleRoutes = [];
    for (const event of sources.gameData.events) {
        for (const stage of event.stages || []) {
            const battles = getBattles(stage);
            for (const battle of battles) {
                const from = battleUrl(event.id, stage.id, battle.id);
                const to = `${stageUrl(event.id, stage.id)} 301!`;
                if (battles.length === 1) expected.push(`${from} ${to}`);
                else multiBattleRoutes.push(from);
            }
        }
    }
    // Legacy one-hop rules: /enemies.html?event&stage&battle[&phase] -> canonical.
    const legacy = [];
    for (const event of sources.gameData.events) {
        for (const stage of event.stages || []) {
            const battles = getBattles(stage);
            for (const battle of battles) {
                const head = `/enemies.html event=${encodeURIComponent(event.id)}`
                    + ` stage=${encodeURIComponent(stage.id)}`
                    + ` battle=${encodeURIComponent(battle.id)}`;
                const target = battles.length === 1
                    ? stageUrl(event.id, stage.id)
                    : battleUrl(event.id, stage.id, battle.id);
                legacy.push(`${head} ${target} 301!`);
                legacy.push(`${head} phase=:phase ${target}?phase=:phase 301!`);
            }
        }
    }
    legacy.push('/enemies.html /events/ 301!');
    const expectedAll = [...expected, ...legacy];
    assert(lines.length === expectedAll.length,
        `_redirects rule count ${lines.length} vs expected ${expectedAll.length}`);
    assert(result.redirectsCount === expectedAll.length,
        `redirectsCount ${result.redirectsCount} vs expected ${expectedAll.length}`);
    for (const rule of expectedAll) {
        assert(lines.includes(rule), `_redirects missing rule: ${rule}`);
    }
    for (const route of multiBattleRoutes) {
        assert(!lines.some(line => line.startsWith(route + ' ')),
            `_redirects must not override multi-battle static page ${route}`);
    }
    for (const line of lines) {
        const destination = line.replace(/^\/enemies\.html\b/, '');
        assert(!destination.includes('.html'), `_redirects destination must not reference .html: ${line}`);
        assert(line.endsWith(' 301!'), `_redirects rule must be forced 301: ${line}`);
    }
});

check('seo: event/stage/battle/DC pages expose links, ATK values, DEF effects and correct data-page', () => {
    const model = result.model;
    const firstEvent = model.events[0];

    const eventsHtml = readPage('/events/');
    assert(eventsHtml.includes('<body data-page="events">'), 'events page data-page must be events');
    assert(eventsHtml.includes(`href="${eventUrl(firstEvent.id)}"`), 'events page must link to event pages');

    const eventHtml = readPage(eventUrl(firstEvent.id));
    assert(eventHtml.includes('<body data-page="stages">'), 'event page data-page must be stages');
    assert(eventHtml.includes(`href="${stageUrl(firstEvent.id, firstEvent.stages[0].id)}"`),
        'event page must link to its stage pages');
    assert(eventHtml.includes(firstEvent.stages[0].name), 'event page must include stage names');

    const allStages = model.events.flatMap(event => event.stages.map(stage => ({ event, stage })));
    const singleEntry = allStages.find(entry => entry.stage.singleBattle);
    const multiEntry = allStages.find(entry => !entry.stage.singleBattle);
    assert(!!singleEntry && !!multiEntry, 'test data must include single-battle and multi-battle stages');

    const singleHtml = readPage(stageUrl(singleEntry.event.id, singleEntry.stage.id));
    assert(singleHtml.includes('<body data-page="enemies">'), 'single-battle stage page data-page must be enemies');
    assert(singleHtml.includes('<table class="seo-atk-table">') && singleHtml.includes('Max ATK'),
        'single-battle stage page must include static ATK tables');

    const multiHtml = readPage(stageUrl(multiEntry.event.id, multiEntry.stage.id));
    assert(multiHtml.includes('<body data-page="battles">'), 'multi-battle stage page data-page must be battles');
    const firstBattle = multiEntry.stage.battles[0];
    assert(multiHtml.includes(`href="${battleUrl(multiEntry.event.id, multiEntry.stage.id, firstBattle.id)}"`),
        'multi-battle stage page must link to its battle pages');

    const battleHtml = readPage(battleUrl(multiEntry.event.id, multiEntry.stage.id, firstBattle.id));
    assert(battleHtml.includes('<body data-page="enemies">'), 'battle page data-page must be enemies');
    assert(battleHtml.includes('<table class="seo-atk-table">'), 'battle page must include static ATK tables');

    const defEntry = model.enemies.find(({ enemy }) =>
        enemy.computedOutputs.some(output => output.defIgnore > 0 || output.defLower > 0));
    assert(!!defEntry, 'test data must include at least one DEF-modifying attack');
    const defOutput = defEntry.enemy.computedOutputs.find(output => output.defIgnore > 0 || output.defLower > 0);
    const defHtml = readPage(battlePublicUrl(defEntry.event, defEntry.stage, defEntry.battle));
    const defText = defOutput.defIgnore > 0
        ? `Ignores ${defOutput.defIgnore}% DEF`
        : `Lowers ${defOutput.defLower}% DEF`;
    assert(defHtml.includes(defText), `generated page must show "${defText}"`);
    assert(defHtml.includes(formatNumber(defEntry.enemy.maxAtk)),
        `generated page must show formatted max ATK ${formatNumber(defEntry.enemy.maxAtk)}`);

    const dcHtml = readPage('/damage-calculator/');
    assert(dcHtml.includes('<body data-page="damage-calculator">'), 'DC page data-page must be damage-calculator');
    assert(dcHtml.includes('Dokkan Battle Damage Calculator') && dcHtml.includes('/damage-calculator/benchmarks/'),
        'DC page must include static content and benchmark link');

    const benchHtml = readPage('/damage-calculator/benchmarks/');
    assert(benchHtml.includes('<body data-page="damage-calculator">'), 'benchmarks page data-page must be damage-calculator');
    assert(benchHtml.includes('Boss Benchmarks') && benchHtml.includes('<table class="seo-atk-table'),
        'benchmarks page must include the static benchmark table');
});

check('seo schema: JSON-LD parses on home + generated pages with expected types and canonical breadcrumbs', () => {
    function extractJsonLd(html) {
        const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
            .map(match => match[1]);
        const parsed = blocks.map(block => JSON.parse(block));
        const nodes = [];
        for (const document of parsed) {
            if (Array.isArray(document['@graph'])) nodes.push(...document['@graph']);
            else nodes.push(document);
        }
        return { blocks, parsed, nodes };
    }

    function forbiddenSchemaProps(value) {
        const hits = [];
        const walk = node => {
            if (!node || typeof node !== 'object') return;
            if (Object.prototype.hasOwnProperty.call(node, 'aggregateRating')) hits.push('aggregateRating');
            if (node.offers && typeof node.offers === 'object' && Object.prototype.hasOwnProperty.call(node.offers, 'price')) {
                hits.push('offers.price');
            }
            if (node['@type'] === 'Offer' && Object.prototype.hasOwnProperty.call(node, 'price')) hits.push('offers.price');
            Object.values(node).forEach(walk);
        };
        walk(value);
        return hits;
    }

    const homeHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const home = extractJsonLd(homeHtml);
    assert(home.blocks.length > 0, 'index.html must contain JSON-LD');
    const homeApp = home.nodes.find(node => node['@type'] === 'WebApplication');
    assert(!!homeApp, 'home WebApplication node missing');
    assert(typeof homeApp['@id'] === 'string' && homeApp['@id'].startsWith(`${SITE_URL}/`),
        `home WebApplication @id missing/invalid: ${homeApp['@id']}`);
    assert(homeApp.url === `${SITE_URL}/`, `home WebApplication url: ${homeApp.url}`);
    assert(homeApp.inLanguage === 'en', 'home WebApplication inLanguage must be en');
    assert(homeApp.isAccessibleForFree === true, 'home WebApplication isAccessibleForFree must be true');
    assert(Array.isArray(homeApp.featureList) && homeApp.featureList.length >= 3,
        'home WebApplication featureList missing');
    assert(!!homeApp.publisher && (homeApp.publisher.name || homeApp.publisher['@id']),
        'home WebApplication publisher missing');
    const homeSite = home.nodes.find(node => node['@type'] === 'WebSite');
    assert(!!homeSite && typeof homeSite['@id'] === 'string' && homeSite.url === `${SITE_URL}/`,
        'home WebSite node with canonical @id/url missing');
    assert(!home.nodes.some(node => node['@type'] === 'SearchAction')
        && !JSON.stringify(home.parsed).includes('"SearchAction"'),
        'SearchAction must not be emitted without a functional search URL');
    assert(forbiddenSchemaProps(home.nodes).length === 0,
        `home schema contains forbidden props: ${forbiddenSchemaProps(home.nodes).join(', ')}`);

    const collectionExpectations = new Map();
    collectionExpectations.set('/events/', { count: result.model.events.length });
    for (const event of result.model.events) {
        collectionExpectations.set(eventUrl(event.id), { count: event.stages.length });
        for (const stage of event.stages) {
            if (!stage.singleBattle) {
                collectionExpectations.set(stageUrl(event.id, stage.id), { count: stage.battles.length });
            }
        }
    }

    for (const page of result.pages) {
        const html = fs.readFileSync(page.file, 'utf8');
        const parsed = extractJsonLd(html);
        const route = page.routePath;
        assert(parsed.blocks.length > 0, `${route}: missing JSON-LD block`);
        const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)">/);
        const canonical = canonicalMatch && canonicalMatch[1];
        assert(canonical === `${SITE_URL}${route}`, `${route}: canonical mismatch ${canonical}`);

        const breadcrumb = parsed.nodes.find(node => node['@type'] === 'BreadcrumbList');
        assert(!!breadcrumb, `${route}: missing BreadcrumbList`);
        const crumbs = breadcrumb.itemListElement || [];
        assert(crumbs.length >= 2, `${route}: BreadcrumbList must have at least 2 items`);
        crumbs.forEach((crumb, index) => {
            assert(crumb['@type'] === 'ListItem', `${route}: breadcrumb item must be ListItem`);
            assert(crumb.position === index + 1, `${route}: breadcrumb positions must be sequential`);
            assert(typeof crumb.name === 'string' && crumb.name.trim().length > 0,
                `${route}: breadcrumb item missing name`);
            assert(typeof crumb.item === 'string' && crumb.item.startsWith(`${SITE_URL}/`)
                && crumb.item.endsWith('/') && !crumb.item.includes('.html'),
                `${route}: breadcrumb URL must be absolute canonical with trailing slash: ${crumb.item}`);
        });
        assert(crumbs[crumbs.length - 1].item === canonical,
            `${route}: last breadcrumb item ${crumbs[crumbs.length - 1].item} must match canonical ${canonical}`);

        const expectedCollection = collectionExpectations.get(route);
        if (expectedCollection) {
            const collection = parsed.nodes.find(node => node['@type'] === 'CollectionPage');
            assert(!!collection, `${route}: missing CollectionPage`);
            assert(collection.mainEntity && collection.mainEntity['@type'] === 'ItemList',
                `${route}: CollectionPage must contain an ItemList`);
            const list = collection.mainEntity.itemListElement || [];
            assert(list.length === expectedCollection.count,
                `${route}: ItemList length ${list.length} vs expected ${expectedCollection.count}`);
            list.forEach((item, index) => {
                assert(item['@type'] === 'ListItem', `${route}: ItemList entry must be ListItem`);
                assert(item.position === index + 1, `${route}: ItemList positions must be sequential`);
                assert(typeof item.name === 'string' && item.name.trim().length > 0,
                    `${route}: ItemList entry missing name`);
                assert(typeof item.url === 'string' && item.url.startsWith(`${SITE_URL}/`)
                    && item.url.endsWith('/') && !item.url.includes('.html'),
                    `${route}: ItemList URL must be absolute canonical with trailing slash: ${item.url}`);
            });
        }

        if (route === '/damage-calculator/' || route === '/damage-calculator/benchmarks/') {
            const app = parsed.nodes.find(node => node['@type'] === 'WebApplication');
            assert(!!app, `${route}: missing WebApplication`);
            assert(typeof app.description === 'string' && app.description.trim().length > 0,
                `${route}: WebApplication description missing`);
            assert(Array.isArray(app.featureList) && app.featureList.length >= 3,
                `${route}: WebApplication featureList must be specific and non-empty`);
            assert(app.isAccessibleForFree === true, `${route}: WebApplication isAccessibleForFree must be true`);
            assert(!app.offers || !Object.prototype.hasOwnProperty.call(app.offers, 'price'),
                `${route}: WebApplication must not contain offers.price`);
        } else {
            assert(!parsed.nodes.some(node => node['@type'] === 'WebApplication'),
                `${route}: non-DC generated page must not have WebApplication`);
        }

        const forbidden = forbiddenSchemaProps(parsed.nodes);
        assert(forbidden.length === 0, `${route}: forbidden schema properties: ${forbidden.join(', ')}`);
    }
    console.log(`      (JSON-LD valid on index.html + ${result.pages.length} generated pages; breadcrumb/canonical consistent)`);
});

check('seo: pages preload only the latin Inter file with crossorigin (no Google Fonts, no document.write)', () => {
    const files = [path.join(root, 'index.html'), ...result.pages.map(page => page.file)];
    for (const file of files) {
        const html = fs.readFileSync(file, 'utf8');
        assert(!/fonts\.(googleapis|gstatic)\.com/.test(html), `${file}: must not reference Google Fonts`);
        assert(!/<script>document\.write/.test(html), `${file}: document.write must be removed`);
        assert(!/\son[a-z]+\s*=\s*"/i.test(html), `${file}: inline event handlers must be removed (CSP)`);
        const preloads = [...html.matchAll(/<link[^>]+rel="preload"[^>]+as="font"[^>]*>/g)].map(match => match[0]);
        assert(preloads.length >= 1, `${file}: missing font preload`);
        for (const tag of preloads) {
            assert(/\bcrossorigin\b/.test(tag), `${file}: font preload must use crossorigin: ${tag}`);
            assert(/inter-latin-var\.woff2/.test(tag), `${file}: only inter-latin-var.woff2 may be preloaded: ${tag}`);
        }
        assert(!/inter-latin-ext-var\.woff2/.test(html), `${file}: latin-ext font must not be preloaded (unicode-range only)`);
    }
});

check('seo: 404.html is branded, noindex, absolute-path only and outside the sitemap', () => {
    assert(!!result.notFoundPath && fs.existsSync(result.notFoundPath), '404.html must be generated');
    const html = fs.readFileSync(result.notFoundPath, 'utf8');
    assert(/<meta name="robots" content="noindex, follow">/.test(html), '404.html must be noindex');
    assert(html.includes('href="/css/style.css"') && html.includes('href="/css/theme.css"'),
        '404.html must link root-relative CSS');
    assert(html.includes('href="/events/"') && html.includes('href="/damage-calculator/"'),
        '404.html must link back into the site');
    assert(!/(?:href|src)="(?!\/|#|https?:)[^"]*"/.test(html), '404.html must use absolute paths only');
    assert(!/<script\b/.test(html), '404.html must not load app scripts');
    const sitemap = fs.readFileSync(result.sitemapPath, 'utf8');
    assert(!sitemap.includes('/404'), '404.html must not be listed in the sitemap');
});

check('seo: /report/ page hosts the single static Netlify Form (noindex, outside sitemap)', () => {
    assert(!!result.reportPath && fs.existsSync(result.reportPath), '/report/index.html must be generated');
    const html = fs.readFileSync(result.reportPath, 'utf8');
    assert(/<meta name="robots" content="noindex, follow">/.test(html), '/report/ must be noindex');
    assert(/<form[^>]*name="report-data"[^>]*method="POST"[^>]*action="\/report\/thanks\/"[^>]*data-netlify="true"/.test(html),
        '/report/ must contain the Netlify form in static HTML, posting to /report/thanks/');
    assert(!!result.reportThanksPath && fs.existsSync(result.reportThanksPath),
        '/report/thanks/ confirmation page must be generated');
    const thanksHtml = fs.readFileSync(result.reportThanksPath, 'utf8');
    assert(/<meta name="robots" content="noindex, follow">/.test(thanksHtml), '/report/thanks/ must be noindex');
    assert(thanksHtml.includes('href="/"') && thanksHtml.includes('href="/report/"'),
        '/report/thanks/ must link back home and to the form');
    assert(!/<form\b/.test(thanksHtml), '/report/thanks/ must not contain a form');
    assert(!/(?:href|src)="(?!\/|#|https?:)[^"]*"/.test(thanksHtml), '/report/thanks/ must use absolute paths only');
    assert(/<input type="hidden" name="form-name" value="report-data">/.test(html),
        '/report/ must include the form-name hidden input');
    assert(/netlify-honeypot="bot-field"/.test(html) && /name="bot-field"/.test(html),
        '/report/ must include the honeypot field');
    assert(/name="page"/.test(html) && /name="boss"/.test(html) && /name="wrong"/.test(html),
        '/report/ must expose page/boss/wrong fields');
    assert(html.includes('href="https://github.com/eve718/dokkan-calculator/issues/new?template=report-data.yml"'),
        '/report/ must keep the GitHub issue fallback link');
    assert(html.includes('<script src="/js/report-page.js"></script>'), '/report/ must load js/report-page.js');
    assert(fs.existsSync(path.join(root, 'js', 'report-page.js')), 'js/report-page.js must exist');
    assert(!/(?:href|src)="(?!\/|#|https?:)[^"]*"/.test(html), '/report/ must use absolute paths only');
    const sitemap = fs.readFileSync(result.sitemapPath, 'utf8');
    assert(!sitemap.includes('/report/'), '/report/ must not be listed in the sitemap');
});

check('seo: data trust line and /report/ links are present in generated pages', () => {
    const updated = String(sources.gameData.dataUpdated || '');
    assert(/^\d{4}-\d{2}-\d{2}$/.test(updated), 'gameData.dataUpdated must be set (YYYY-MM-DD)');
    for (const page of result.pages) {
        const html = fs.readFileSync(page.file, 'utf8');
        assert(html.includes(`<p class="footer-meta">Data updated <time datetime="${updated}">${updated}</time>`),
            `${page.routePath}: missing footer trust line`);
        assert(html.includes('<a href="/report/">Report wrong data</a>'),
            `${page.routePath}: footer must link to /report/`);
        if (page.bodyPage === 'enemies' || page.bodyPage === 'battles') {
            assert(html.includes('/report/?page='), `${page.routePath}: missing Report wrong data link`);
        }
    }
    const notFound = fs.readFileSync(result.notFoundPath, 'utf8');
    assert(notFound.includes('class="footer-meta"'), '404.html should include the footer trust line');
    const report = fs.readFileSync(result.reportPath, 'utf8');
    assert(report.includes('class="footer-meta"'), '/report/ should include the footer trust line');
    // Home carries the same trust line statically (no gameData needed on Home).
    const homeHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert(homeHtml.includes(`<p class="footer-meta">Data updated <time datetime="${updated}">${updated}</time>`),
        'index.html must contain the static footer trust line matching gameData.dataUpdated');
    assert(homeHtml.includes('<a href="/report/">Report wrong data</a>'),
        'index.html footer must link to /report/');
});

try {
    fs.rmSync(tempRoot, { recursive: true, force: true });
} catch (error) { /* best-effort cleanup */ }

console.log(failures === 0 ? '\nALL SEO PAGE TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);



