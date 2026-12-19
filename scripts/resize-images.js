#!/usr/bin/env node
/**
 * Image pipeline: event card variants + enemy thumbs.
 *
 * EVENT CARDS
 *   Master: images/events/<id>.webp (480x344)
 *   Variants: <id>-240.webp, <id>-360.webp  (sharp/webp q78, withoutEnlargement)
 *   The legacy <id>-640.webp files were upscales of the 480px master and are
 *   no longer referenced by the srcset (240/360/480). --check flags them.
 *
 * ENEMY THUMBS
 *   images/enemies/card_*_thumb.webp should be real WebP (250x250). Older
 *   files were PNG bytes with a .webp extension (served as image/webp with
 *   nosniff): the script re-encodes them to WebP q80 and reports the savings.
 *
 * Usage:
 *   npm run resize-images              # rewrite variants + enemy thumbs (needs sharp + Node >= 18.17)
 *   npm run resize-images -- --dry-run # print the plan without touching files (no sharp needed)
 *   npm run resize-images -- --check   # verify variants/format only (no sharp needed, exits 1 on issues)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const EVENTS_DIR = path.join(ROOT, 'images', 'events');
const ENEMIES_DIR = path.join(ROOT, 'images', 'enemies');
const EVENT_VARIANT_WIDTHS = [240, 360];
const ENEMY_MAX_WIDTH = 250;
const QUALITY = { variant: 78, enemy: 80 };

function kb(bytes) {
    return Math.round(bytes / 1024) + ' KB';
}

/** Read format + dimensions from PNG/WebP bytes without any decoder. */
function imageInfo(buffer) {
    if (buffer.length >= 24 && buffer.readUInt32BE(0) === 0x89504e47) {
        return { format: 'png', width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    if (buffer.length >= 16 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
        const chunk = buffer.toString('ascii', 12, 16);
        if (chunk === 'VP8X' && buffer.length >= 30) {
            return {
                format: 'webp',
                width: 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16)),
                height: 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16)),
            };
        }
        if (chunk === 'VP8 ' && buffer.length >= 30) {
            return { format: 'webp', width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
        }
        if (chunk === 'VP8L' && buffer.length >= 25) {
            const bits = buffer.readUInt32LE(21);
            return { format: 'webp', width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
        }
        return { format: 'webp', width: 0, height: 0 };
    }
    return { format: 'unknown', width: 0, height: 0 };
}

function listEventMasters() {
    return fs.readdirSync(EVENTS_DIR).filter(name => /^\d+\.webp$/.test(name)).sort();
}

function listEnemyThumbs() {
    return fs.readdirSync(ENEMIES_DIR).filter(name => /^card_.*_thumb\.webp$/.test(name)).sort();
}

function runCheck() {
    const problems = [];
    const masters = listEventMasters();
    for (const master of masters) {
        const base = master.replace(/\.webp$/, '');
        const srcInfo = imageInfo(fs.readFileSync(path.join(EVENTS_DIR, master)));
        for (const width of EVENT_VARIANT_WIDTHS) {
            if (!fs.existsSync(path.join(EVENTS_DIR, `${base}-${width}.webp`))) {
                problems.push(`missing variant: ${base}-${width}.webp`);
            }
        }
        const legacy = path.join(EVENTS_DIR, `${base}-640.webp`);
        if (fs.existsSync(legacy)) {
            const info = imageInfo(fs.readFileSync(legacy));
            if (srcInfo.width && info.width > srcInfo.width) {
                problems.push(`upscaled legacy variant (unused, delete): ${base}-640.webp (${info.width}px from a ${srcInfo.width}px master)`);
            }
        }
    }
    const enemies = listEnemyThumbs();
    const notWebp = enemies.filter(name => imageInfo(fs.readFileSync(path.join(ENEMIES_DIR, name))).format !== 'webp');
    if (notWebp.length) {
        problems.push(`${notWebp.length} enemy thumbs are not real WebP (PNG bytes with a .webp name): run "npm run resize-images" with Node 20 + sharp`);
    }
    console.log(`[resize-images] check: ${masters.length} event masters, ${enemies.length} enemy thumbs, ${problems.length} problem(s)`);
    problems.forEach(problem => console.log(' - ' + problem));
    return problems.length === 0;
}

function runDry() {
    const masters = listEventMasters();
    console.log(`[resize-images] dry-run: ${masters.length} event masters, ${listEnemyThumbs().length} enemy thumbs`);
    for (const master of masters.slice(0, 3)) {
        const base = master.replace(/\.webp$/, '');
        const src = fs.statSync(path.join(EVENTS_DIR, master)).size;
        const parts = EVENT_VARIANT_WIDTHS.map(width => {
            const file = path.join(EVENTS_DIR, `${base}-${width}.webp`);
            return `${base}-${width}.webp (${fs.existsSync(file) ? kb(fs.statSync(file).size) + ' now' : 'missing'})`;
        });
        console.log(` - ${master} ${kb(src)} -> ${parts.join(', ')}`);
    }
    if (masters.length > 3) console.log(` - ... and ${masters.length - 3} more masters`);
    const pngEnemies = listEnemyThumbs().filter(name => imageInfo(fs.readFileSync(path.join(ENEMIES_DIR, name))).format !== 'webp');
    console.log(` - enemy thumbs to convert to real WebP (q${QUALITY.enemy}, max ${ENEMY_MAX_WIDTH}px): ${pngEnemies.length}`);
}

async function runResize() {
    let sharp = null;
    try {
        sharp = require('sharp');
    } catch (error) {
        const reason = String(error && error.message || error).split('\n')[0];
        console.error(`[resize-images] sharp is not available in this runtime: ${reason}`);
        console.error('[resize-images] sharp needs Node >= 18.17 / 20. Run this command with Node 20, or use --check / --dry-run here.');
        process.exit(1);
    }

    let eventBefore = 0;
    let eventAfter = 0;
    const masters = listEventMasters();
    for (const master of masters) {
        const base = master.replace(/\.webp$/, '');
        for (const width of EVENT_VARIANT_WIDTHS) {
            const out = path.join(EVENTS_DIR, `${base}-${width}.webp`);
            const before = fs.existsSync(out) ? fs.statSync(out).size : 0;
            const buffer = await sharp(path.join(EVENTS_DIR, master))
                .resize({ width, withoutEnlargement: true })
                .webp({ quality: QUALITY.variant, effort: 5 })
                .toBuffer();
            fs.writeFileSync(out, buffer);
            eventBefore += before;
            eventAfter += buffer.length;
        }
    }

    let enemyBefore = 0;
    let enemyAfter = 0;
    let converted = 0;
    const enemies = listEnemyThumbs();
    for (const name of enemies) {
        const file = path.join(ENEMIES_DIR, name);
        const before = fs.statSync(file).size;
        const info = imageInfo(fs.readFileSync(file));
        let pipeline = sharp(file);
        if (info.width > ENEMY_MAX_WIDTH) {
            pipeline = pipeline.resize({ width: ENEMY_MAX_WIDTH, withoutEnlargement: true });
        }
        const buffer = await pipeline.webp({ quality: QUALITY.enemy, effort: 5 }).toBuffer();
        if (info.format !== 'webp' || buffer.length < before) {
            fs.writeFileSync(file, buffer);
        }
        enemyBefore += before;
        enemyAfter += Math.min(before, buffer.length);
        if (info.format !== 'webp') converted++;
    }

    console.log(`[resize-images] event variants: ${kb(eventBefore)} -> ${kb(eventAfter)} (${masters.length} masters)`);
    console.log(`[resize-images] enemy thumbs: ${kb(enemyBefore)} -> ${kb(enemyAfter)} (${enemies.length} files, ${converted} converted from PNG)`);
}

if (require.main === module) {
    const args = process.argv.slice(2);
    if (args.includes('--check')) {
        process.exit(runCheck() ? 0 : 1);
    } else if (args.includes('--dry-run')) {
        runDry();
    } else {
        runResize().catch(error => {
            console.error('[resize-images] failed:', error && error.stack ? error.stack : error);
            process.exit(1);
        });
    }
}

module.exports = { imageInfo, listEventMasters, listEnemyThumbs };
