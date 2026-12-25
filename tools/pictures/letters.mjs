// letters.mjs <address of the app> <folder> : photographs every clay letter Domo can learn, and the two pictures for the games with them.
// Then: python3 tools/pictures/letters.py <folder> puts them together to world/v1/abc-en.webp, abc-ru.webp and games2.webp.
import { writeFileSync, mkdirSync } from 'fs'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), [root, out] = process.argv.slice(2), { open } = await import(process.env.LIB); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const { page, errors } = await open(b, { lang: 'en', base: root, scale: 1, viewport: { width: 412, height: 900 }, when: '2026-07-10T12:00:00+04:00', ls: { nest_seen_notes: String(Date.now() + 9e12), nest_nseen: '9999999999999' } });
await page.waitForFunction(() => document.body.classList.contains('live') && SCN.d, null, { timeout: 45000 });
await page.evaluate(async () => {
  for (let i = 1; i < 9999; i++) clearInterval(i); const d = SCN.d; d.onFrame = () => 0; d.stop(); const A = await d.letters(); A.hide([]); const T = d.cam.constructor, S = 348, cam = new T(16, 1, .1, 60);
  /** things: [letter, x, y, size, turn], balloon: [x, y, size, colour]; `tall` units fill the picture. */
  window.photo = async (things, tall, balloon) => {
    const L = []; for (const [ch, x, y, s, turn] of things) { const l = A.get(ch); await l.ready; l.g.visible = true; l.g.position.set(x, 6 + y, 0); l.g.scale.setScalar(s); l.g.rotation.set(-.05, -.2, turn || 0); l.shade.visible = false; L.push(l); }
    let k = null; if (balloon) { k = A.balloon(balloon[3]); k.visible = true; k.position.set(balloon[0], 6 + balloon[1], 0); k.scale.setScalar(balloon[2]); }
    for (const o of d.scene.children) o.visible = L.some(l => l.g === o) || o === k || !!o.isLight; cam.position.set(0, 6, (tall || Math.max(1.46, L[0].w + .2)) / 2 / Math.tan(8 * Math.PI / 180)); /* a wide one stands a little further away */ cam.updateMatrixWorld(); d.rays.gather?.(); d.r.setPixelRatio(1); d.r.setSize(S, S, false); d.scene.updateMatrixWorld(true); d.r.render(d.scene, cam); const u = d.canvas.toDataURL('image/png'); for (const l of L) A.free(l); if (k) k.visible = false; return u; };
});
const put = async (name, ...a) => writeFileSync(`${out}/${name}.png`, Buffer.from((await page.evaluate(a => window.photo(...a), a)).split(',')[1], 'base64'));
for (const [k, s] of [['en', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], ['ru', 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ']]) for (const [i, ch] of [...s].entries()) await put(`${k}-${String(i).padStart(2, '0')}`, [[ch, 0, 0, 1, 0]], 0);
await put('game-abc', [['A', .02, -.52, .74, -.08]], 2.02, [.04, .42, 1.36, 1]); await put('game-word', [['M', -.44, .1, .92, .12], ['A', .4, -.12, .92, -.1]], 2.02);
if (errors.length) console.log(errors.slice(0, 4)); await b.close(); console.log('done');
