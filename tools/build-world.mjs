// Builds the 3D Domo for the app:  node tools/build-world.mjs
//   world/src/*.js  ->  world/<name>-<hash>.js
// The hash comes from the content, so a phone keeps a file for good and fetches only what changed.
// The names are written into index.html (const WORLD) and sw.js (WORLD_FILES).
// Pictures live in world/v1/. Change a picture? Put all of them in a new folder (v2) and change PIC below.
import { readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
const PIC = 'v1', src = 'world/src/', out = 'world/';
const SOLO = ['three', 'domo-make', 'domo-shape', 'domo-skin'];              // big, change rarely: one hash each
const GROUP = ['domo', 'domo-pace', 'domo-arms', 'domo-place', 'domo-light', 'domo-snow', 'domo-food', 'domo-snack', 'domo-wear', 'domo-work', 'domo-sky', 'domo-cat', 'domo-pal', 'domo-kitty', 'domo-forms', 'domo-soft', 'domo-beasts', 'domo-guests', 'domo-fridge', 'domo-sound', 'domo-play', 'domo-hobby', 'domo-finds', 'domo-grow', 'domo-tree', 'domo-letters', 'domo-talk', 'domo-out', 'domo-cart', 'domo-road', 'domo-yule', 'domo-gift', 'domo-eve', 'domo-card', 'domo-paper', 'domo-cook', 'kitchen', 'domo-hug', 'hug', 'domo-parcel', 'party', 'domo-hide', 'hide', 'domo-cake', 'cake', 'domo-fresh', 'larder', 'domo-jar', 'dress', 'card', 'gifts', 'cart', 'tongue', 'aloud', 'talk', 'finds', 'grow', 'guests', 'letters', 'tree', 'today', 'cooler', 'week', 'paper', 'scene']; // import each other in circles: one hash together
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 8), text = {}, name = {};
for (const n of [...SOLO, ...GROUP]) text[n] = readFileSync(src + n + '.js', 'utf8').replace(/\r\n/g, '\n');
// pictures are found next to the scripts, wherever the page itself is
const once = (n, a, b) => { if (text[n].split(a).length !== 2) throw Error(`${n}: expected exactly one ${a}`); text[n] = text[n].replace(a, () => b); };
once('domo-place', '`p-${kind}.webp`', '`${new URL(\'' + PIC + '/\', import.meta.url).href}p-${kind}.webp`');
once('domo-soft', '`coat-${name}.webp`', '`${new URL(\'' + PIC + '/\', import.meta.url).href}coat-${name}.webp`');
once('domo', "'food2.webp'", `new URL('${PIC}/food2.webp', import.meta.url).href`);
once('domo-cart', "'list2.webp'", `new URL('${PIC}/list2.webp', import.meta.url).href`);
once('domo-cook', "'list2.webp'", `new URL('${PIC}/list2.webp', import.meta.url).href`);
once('cooler', "const AT = './';", `const AT = new URL('${PIC}/', import.meta.url).href;`);
const link = s => s.replace(/(['"])\.\/([\w-]+)\.js\1/g, (m, q, n) => { if (!name[n]) throw Error('unknown file ' + n); return `${q}./${name[n]}${q}`; });
for (const n of SOLO) { if (/['"]\.\//.test(text[n].slice(0, 2000)) && /^\s*import /m.test(text[n].slice(0, 2000))) throw Error(n + ' imports something: it cannot stand alone'); name[n] = `${n}-${hash(text[n])}.js`; }
const together = hash(GROUP.map(n => text[n]).join('\0') + SOLO.map(n => name[n]).join());
for (const n of GROUP) name[n] = `${n}-${together}.js`;
for (const n of GROUP) { const m = text[n].match(/.{0,40}(?:\|\||&&|\?\?)=.{0,20}/); if (m) throw Error(`${n}: phones with a browser from 2020 cannot read "${m[0]}": write a || (a = b)`); }
for (const n in text) { const r = spawnSync(process.execPath, ['--input-type=module', '--check', '-'], { input: text[n], encoding: 'utf8' }); if (r.status) throw Error(`${n}.js does not run:\n${r.stderr.split('\n').slice(0, 5).join('\n')}`); }
// Every sound has a name of its own: with two of the same name only the later one would ever be heard.
{ const s = text['domo-sound'], i = s.indexOf('const MAP = ') + 12, M = new Function('return ' + s.slice(i, s.indexOf('}};', i) + 2))(), seen = {}; for (const p in M) for (const n in M[p]) { if (seen[n]) throw Error(`two sounds are called "${n}": in ${seen[n]} and in ${p}`); seen[n] = p; } }
const keep = new Set(Object.values(name));
// The files of the version that is live now stay on the site one more release: a page that is still open may ask for one of them later.
const live = ['origin/main', 'HEAD'].map(v => spawnSync('git', ['show', v + ':sw.js'], { encoding: 'utf8' })).map(r => r.status ? '' : r.stdout).join('\n');
for (const f of readdirSync(out)) if (/-[0-9a-f]{8}\.js$/.test(f) && !keep.has(f) && live.trim() && !live.includes(JSON.stringify(f))) unlinkSync(out + f);
for (const v of ['origin/main', 'HEAD']) for (const [, f] of live.matchAll(/"([\w-]+-[0-9a-f]{8}\.js)"/g)) if (!existsSync(out + f)) { const r = spawnSync('git', ['show', `${v}:world/${f}`], { maxBuffer: 1e8 }); if (!r.status) writeFileSync(out + f, r.stdout); } // one that got lost on the way comes back
for (const n in name) { const t = SOLO.includes(n) ? text[n] : link(text[n]); if (!existsSync(out + name[n]) || readFileSync(out + name[n], 'utf8') !== t) writeFileSync(out + name[n], t); }
const mark = (file, re, line) => { const t = readFileSync(file, 'utf8'); if (!re.test(t)) throw Error(`${file}: no place for the names of the world files`); writeFileSync(file, t.replace(re, () => line)); };
const short = Object.fromEntries(Object.entries(name).filter(([n]) => ['scene', 'three', 'domo', 'domo-pace', 'domo-arms', 'domo-shape', 'domo-skin', 'domo-make', 'domo-place', 'domo-light', 'domo-snow'].includes(n)).map(([n, f]) => [n, f]));
mark('index.html', /^const WORLD = .*$/m, `const WORLD = ${JSON.stringify(short)}; // written by tools/build-world.mjs`);
mark('sw.js', /^const WORLD_FILES = .*$/m, `const WORLD_FILES = ${JSON.stringify(Object.values(name))}; // written by tools/build-world.mjs`);
console.log('world:', together, Object.values(name).length, 'files');
