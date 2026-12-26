// The shopping basket, the side of the page: what is ticked off flies out of its row in an arc and lands in the basket that Domo holds.
// Nothing waits for it: the tick is on its way to the server long before the picture has landed.
const { min, max, abs, floor, sin } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, FLIGHT = 640;

export function shopper(app, ask) {
  let loading = null;
  /** The list is open: the basket is fetched while nothing else happens. */
  const ready = () => loading || (loading = ask.d().basket().then(async c => { c.onIn = heard; await c.fill(app.basket().slice(0, 7)); return c; }).catch(() => { loading = null; }));
  /** It has landed: he feels the weight, or his mouth waters, and the cat smells the fish. */
  function heard(name) {
    const d = ask.d(), r = d.cart.landed(name); if (!r) return; ask.fx('pat1|pat2', { v: .42, rate: r.heavy ? .72 : 1.12 + Math.random() * .16 }); ask.fx('wool1|wool2', { v: .3, rate: .9 }); ask.feel(r.heavy ? 14 : 6);
    if (r.full) { setTimeout(() => { if (d.act?.name !== 'shop') return; d.confetti(); ask.say('yay|tada', { v: .95 }); ask.fx('popper', { v: .4 }); }, 380); ask.done(); } else if (r.heavy) ask.say('oof|hup|whoa', { v: .8, over: false }); else if (r.tasty) ask.say('mm1|mm2|ooh', { v: .8, over: false });
    if (r.cat && d.sky?.sits) setTimeout(() => d.kitty?.tap?.(), 420);
  }
  function fly(n, name, from, wait) {
    const d = ask.d(), a = d.act, e = document.createElement('i'); e.className = 'pc fly'; e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--c', n % 12); e.style.setProperty('--r', floor(n / 12)); e.style.transform = `translate(${from.left}px,${from.top}px)`; document.body.append(e);
    const t0 = performance.now() + wait, x0 = from.left, y0 = from.top; let gone = 0;
    requestAnimationFrame(function go(now) {
      if (gone) { if (gone++ > 2) e.remove(); else requestAnimationFrame(go); return; }
      if (d.act !== a) { e.style.transition = 'opacity .2s'; e.style.opacity = 0; return setTimeout(() => e.remove(), 220); } // something else is more important to him now
      const u = clamp((now - t0) / FLIGHT), c = ask.cv.getBoundingClientRect(), s = d.cart.spot(), k = s.size / 38 / 1, x2 = c.left + s.x - 19, y2 = c.top + s.y - 19, D = max(1, y0 - y2), A = 13, x1 = mix(x0, x2, .5), y1 = y2 - A - Math.sqrt(A * A + A * D), v = 1 - u; // thrown so that it passes under his face: only a little higher than the rim
      const x = v * v * x0 + 2 * v * u * x1 + u * u * x2, y = v * v * y0 + 2 * v * u * y1 + u * u * y2; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(-26 * sin(u * 3.14)).toFixed(1)}deg) scale(${(mix(1, k, u) * (1 + .22 * sin(min(1, u * 2.2) * 3.14))).toFixed(3)})`;
      const f = d.spot(); a.fly = { till: d.t + .12, x: clamp((x + 19 - c.left - f.x) / (f.r * 1.7), -1, 1), y: clamp((f.y - (y + 19 - c.top)) / (f.r * 1.5), -1, 1) };
      if (u >= 1) { gone = 1; a.fly = null; d.cart.drop(n, name).catch(() => 0); }
      requestAnimationFrame(go);
    });
  }
  return {
    ready() { if (ask.d() && !ask.calm) ready(); },
    /** n: the picture, el: where it was in its row, full: that was the last thing on the list. False when he cannot: then he only nods, as before. */
    shop(n, name, el, full) {
      const d = ask.d(); if (!d || ask.calm || document.hidden || !ask.free()) return false; if (!d.cart?.onIn) { ready(); return false; }
      const c = ask.cv.getBoundingClientRect(); if (c.top + c.height * .55 < 40 || !c.width) return false; // the page is scrolled down, he is out of sight
      const r = el?.getBoundingClientRect(), from = r?.width && r.top < innerHeight && r.bottom > 0 ? { left: r.left, top: r.top } : { left: c.left + c.width * .3, top: min(innerHeight - 60, c.bottom) }, on = d.act?.name === 'shop' && d.t - d.act.t0 < d.act.d - .4;
      if (!on) { const L = app.basket(), i = L.indexOf(n); if (i >= 0) L.splice(i, 1); d.do('shop', { full }); if (d.act?.name !== 'shop') return false; d.act.want = 0; d.cart.fill(L.slice(0, 7)).catch(() => 0); }
      if (el && from.left === r.left) el.style.visibility = 'hidden'; // it has left its row
      const a = d.act; a.want++; if (full) a.opt.full = true; a.d = max(a.d, d.t - a.t0 + 3.6); fly(n, name, from, on ? 0 : 240); return true;
    },
    /** Back on the list, or the basket was emptied. */
    unshop(n) { const c = ask.d()?.cart; if (!c) return; if (n === undefined) c.fill([]).catch(() => 0); else c.take(n); }
  };
}
