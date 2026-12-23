// Makes the Android copy of the page from index.html and refreshes android/manifest.json (sizes and checksums the app verifies).
// The Android-only differences live in android/index.html itself: they are carried over with a three-way merge, so nothing is typed twice.
// Usage, from the repo, after changing index.html:  node tools/build-android.mjs [version, e.g. 2026.12.23-adk]
// Commit index.html and android/ together: the next run takes that commit as its starting point.
import { execFileSync, spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = p => path.join(repo, p), git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 27 });
const last = git('log', '-1', '--format=%H', '--', 'android/index.html').trim(), dir = mkdtempSync(path.join(tmpdir(), 'domo-')), tmp = (name, text) => { const f = path.join(dir, name); writeFileSync(f, text); return f; };
const web = readFileSync(at('index.html'), 'utf8'), version = process.argv.slice(2).find(a => !a.startsWith('--')) || web.match(/const APP_VERSION = 'app ([^']+)'/)[1];
const base = git('show', last + ':index.html'); // the version line differs in every release, so it is left out of the merge and written below
const run = spawnSync('git', ['merge-file', '-p', '-L', 'web page', '-L', 'last build', '-L', 'android', tmp('new', web.replace(/const APP_VERSION = 'app [^']+'/, base.match(/const APP_VERSION = 'app [^']+'/)[0])), tmp('base', base), tmp('android', git('show', last + ':android/index.html'))], { encoding: 'utf8', maxBuffer: 1 << 27 });
if (process.argv.includes('--manifest')) { /* the merged page was saved by hand */ }
else if (run.status !== 0) { writeFileSync(at('android/index.merge.html'), run.stdout); console.error(`${run.status} place(s) need a decision: see <<<<<<< in android/index.merge.html, then save the result as android/index.html and run with --manifest.`); process.exit(1); }
else writeFileSync(at('android/index.html'), run.stdout.replace(/const APP_VERSION = 'android [^']+'/, `const APP_VERSION = 'android ${version}'`));

const manifest = JSON.parse(readFileSync(at('android/manifest.json'), 'utf8')), page = readFileSync(at('android/index.html'), 'utf8');
for (const [, font] of page.matchAll(/url\(([\w-]+\.woff2)\)/g)) manifest.files[font] ||= { url: font };
for (const file of Object.values(manifest.files)) { const bytes = readFileSync(at(file.url)); Object.assign(file, { sha256: createHash('sha256').update(bytes).digest('hex'), size: bytes.length }); }
manifest.version = version;
manifest.files = Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, f]) => [k, { sha256: f.sha256, size: f.size, url: f.url }]));
writeFileSync(at('android/manifest.json'), JSON.stringify(manifest, null, git('show', last + ':android/manifest.json').match(/^\{\n( +)/)?.[1].length || 0) + '\n');
console.log('Android copy ready:', version, Object.keys(manifest.files).length, 'files');
