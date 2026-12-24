// Copies the shared rules (live/changes.js, between the two marks) into index.html, so the app and the live server always follow the same ones.
// Usage: node tools/build-live.mjs [--check]
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
const at = name => fileURLToPath(new URL('../' + name, import.meta.url)), MARKS = /\/\* quick:start \*\/[\s\S]*?\/\* quick:end \*\//;
const rules = readFileSync(at('live/changes.js'), 'utf8').match(MARKS)[0], page = readFileSync(at('index.html'), 'utf8'), old = page.match(MARKS);
if (!old) throw Error('index.html has no place for the rules');
const same = old[0] === rules;
if (process.argv[2] === '--check') { console.log(same ? 'the app and the server have the same rules' : 'index.html has other rules than live/changes.js: run node tools/build-live.mjs'); process.exit(same ? 0 : 1); }
if (!same) writeFileSync(at('index.html'), page.replace(MARKS, () => rules));
console.log(same ? 'nothing to do' : 'rules copied');
