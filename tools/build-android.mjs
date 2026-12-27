// Makes the Android copy of the page from index.html and refreshes android/manifest.json (sizes and checksums the app verifies).
// The Android-only differences live in android/index.html itself: they are carried over with a three-way merge, so nothing is typed twice.
// Usage, from the repo, after changing index.html:  node tools/build-android.mjs [version, e.g. 2026.12.23-adk]
// Commit index.html and android/ together: the next run takes that commit as its starting point. If they were not in step there, it says so:
// run it again with --from=<the last commit in which both belonged together>, usually the last release.
import { execFileSync, spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = p => path.join(repo, p), git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 27 });
const from = process.argv.find(a => a.startsWith('--from='))?.slice(7), last = from ? git('rev-parse', from).trim() : git('log', '-1', '--format=%H', '--', 'android/index.html').trim(), dir = mkdtempSync(path.join(tmpdir(), 'domo-')), tmp = (name, text) => { const f = path.join(dir, name); writeFileSync(f, text); return f; };
const web = readFileSync(at('index.html'), 'utf8'), version = process.argv.slice(2).find(a => !a.startsWith('--')) || web.match(/const APP_VERSION = 'app ([^']+)'/)[1];
const lost = web.match(/([a-z-]+):[^;{}]*;\1:[^;{}]*color-mix\([^;{}]*var\([^;{}]*/); if (lost) { console.error('Phones before 2023 ignore this whole pair, not only its second half. Put the mixed colour into @supports(color:color-mix(in srgb,red,blue)){…}:\n  ' + lost[0]); process.exit(1); }
const base = git('show', last + ':index.html'); // the version line differs in every release, so it is left out of the merge and written below
const run = spawnSync('git', ['merge-file', '-p', '-L', 'web page', '-L', 'last build', '-L', 'android', tmp('new', web.replace(/const APP_VERSION = 'app [^']+'/, base.match(/const APP_VERSION = 'app [^']+'/)[0])), tmp('base', base), tmp('android', git('show', last + ':android/index.html'))], { encoding: 'utf8', maxBuffer: 1 << 27 });
if (process.argv.includes('--manifest')) { /* the merged page was saved by hand */ }
else if (run.status !== 0) { writeFileSync(at('android/index.merge.html'), run.stdout); console.error(`${run.status} place(s) need a decision: see <<<<<<< in android/index.merge.html, then save the result as android/index.html and run with --manifest.`); process.exit(1); }
else writeFileSync(at('android/index.html'), run.stdout.replace(/const APP_VERSION = 'android [^']+'/, `const APP_VERSION = 'android ${version}'`));

const manifest = JSON.parse(readFileSync(at('android/manifest.json'), 'utf8')), page = readFileSync(at('android/index.html'), 'utf8');
{ // the Android page must be the web page plus its own few lines: the same 3D files, and no line of the web page missing beyond those that were missing before
  const lines = t => t.split('\n').map(l => l.trim()).filter(l => l.length > 24), missing = (a, b) => { const B = new Set(lines(b)); return lines(a).filter(l => !B.has(l)); }, world = t => t.match(/^const WORLD = .*$/m)[0];
  const before = new Set(missing(base, git('show', last + ':android/index.html'))), now = missing(web, page).filter(l => !before.has(l) && !/const APP_VERSION/.test(l)), changed = missing(base, web).length;
  if (world(web) !== world(page) || now.length > changed + 12) { console.error(`The Android copy is not in step with index.html: ${now.length} new lines are missing, for example\n${now.slice(0, 3).map(l => '  ' + l.slice(0, 140)).join('\n')}\nRun it again with --from=<the last commit in which both belonged together>.`); process.exit(1); }
  // Measured against the pair that is live, too: a starting point that was half finished would hide what the merge leaves out.
  let live = null; try { live = [git('show', 'origin/main:index.html'), git('show', 'origin/main:android/index.html')]; } catch { /* a copy without the site's history */ }
  if (live) { const known = new Set(missing(...live)), lost = missing(web, page).filter(l => !known.has(l) && !/const APP_VERSION/.test(l)); if (lost.length && !process.argv.includes('--mine')) { console.error(`${lost.length} new line(s) of index.html are missing in the Android copy:\n${lost.slice(0, 12).map(l => '  ' + l.slice(0, 150)).join('\n')}\nRun it again with --from=<the last release>. If they are left out on purpose: --mine.`); process.exit(1); } }
}
if (!/http-equiv="Content-Security-Policy" content="[^"]*connect-src [^;"]*wss:/.test(page)) { console.error('The security rules at the top of android/index.html do not allow the live connection (connect-src … wss:): add it and run with --manifest.'); process.exit(1); }
for (const [, font] of page.matchAll(/url\(([\w-]+\.woff2)\)/g)) manifest.files[font] ||= { url: font };
// The 3D Domo: the scripts this page names, every picture of his world and every sound. What no page uses any more leaves the list (the file itself may stay on the site for pages still open).
const world = Object.values(JSON.parse(page.match(/^const WORLD = (\{.*?\});/m)[1])), own = new Set([...world.map(f => 'world/' + f), ...['v1', 's1', 's3', 's4', 's5', 's7', 's8', 's9', 's10', 's11', 's12', 's13', 's14', 's15'].flatMap(d => readdirSync(at('world/' + d)).map(f => `world/${d}/${f}`))].filter(f => !/^world\/v1\/(news20)\.webp$/.test(f))); // the site keeps pictures of the version before for pages that are still open; the app has its pages and pictures together
// A script knows its neighbours by their full names, so the ones loaded later are found inside the scripts themselves.
for (const f of own) if (f.endsWith('.js')) for (const [, n] of readFileSync(at(f), 'utf8').matchAll(/['"]\.\/([\w-]+-[0-9a-f]{8}\.js)['"]/g)) own.add('world/' + n);
for (const f of own) manifest.files[f] ||= { url: f };
for (const f of ['domo-face.webp']) manifest.files[f] ||= { url: f };
for (const f of Object.keys(manifest.files)) if (f.startsWith('world/') ? !own.has(f) : /\.(woff2|mp4|webm|jpg|webp)$/.test(f) && !page.includes(f) && !['wake'].some(d => f.startsWith(d))) { console.log('no longer used:', f); delete manifest.files[f]; }
for (const file of Object.values(manifest.files)) { const bytes = readFileSync(at(file.url)); Object.assign(file, { sha256: createHash('sha256').update(bytes).digest('hex'), size: bytes.length }); }
manifest.version = version;
manifest.files = Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, f]) => [k, { sha256: f.sha256, size: f.size, url: f.url }]));
writeFileSync(at('android/manifest.json'), JSON.stringify(manifest, null, git('show', last + ':android/manifest.json').match(/^\{\n( +)/)?.[1].length || 0) + '\n');
console.log('Android copy ready:', version, Object.keys(manifest.files).length, 'files');
