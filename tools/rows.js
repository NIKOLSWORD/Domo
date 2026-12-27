// Runs in the page. Boxes and buttons that stand side by side must share a line: the same top, the same bottom or the same middle, however long the words above them are.
// ROWS(root) returns every row that does not, CUTS(root) every value or word above a box that does not fit into its place.
window.ROWS = root => {
  const R = e => e.getBoundingClientRect(), box = 'input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]):not(.sel),select:not(.sel),textarea,button', shown = e => { const r = R(e); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }, out = [];
  const name = k => ((k.e.querySelector('span')?.textContent || k.c.textContent || k.c.placeholder || k.c.id || k.c.className) + '').trim().slice(0, 24) + ' at ' + Math.round(R(k.c).top);
  for (const g of root.querySelectorAll('*')) {
    const d = getComputedStyle(g).display; if (!/grid|flex/.test(d) || !shown(g)) continue;
    const kids = [...g.children].filter(e => shown(e) && getComputedStyle(e).position !== 'absolute').map(e => ({ e, c: e.matches(box) ? e : [...e.querySelectorAll(box)].filter(shown)[0] })).filter(k => k.c), rows = [];
    for (const k of kids) { const a = R(k.e), row = rows.find(r => r.some(o => { const b = R(o.e); return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 8 && (a.left >= b.right - 2 || b.left >= a.right - 2); })); if (row) row.push(k); else rows.push([k]); }
    for (const row of rows) { if (row.length < 2 || row.every(k => k.c.tagName === 'BUTTON' && !k.e.matches('label') && k.e !== k.c)) continue; const spread = f => { const v = row.map(k => f(R(k.c))); return Math.max(...v) - Math.min(...v); }; if (spread(r => r.top) > 1.5 && spread(r => r.bottom) > 1.5 && spread(r => (r.top + r.bottom) / 2) > 1.5) out.push(row.map(name).join(' | ')); }
  }
  return [...new Set(out)];
};
window.CUTS = root => {
  const out = [], pen = document.createElement('canvas').getContext('2d');
  for (const i of root.querySelectorAll('.fld input,.fld select')) { const r = i.getBoundingClientRect(); if (r.width < 3 || /date|time|checkbox|radio/.test(i.type)) continue; const c = getComputedStyle(i), all = i.tagName === 'SELECT' ? [...i.options].map(o => o.textContent) : [i.value || i.placeholder || '']; pen.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const room = r.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); for (const v of all) if (pen.measureText(v).width > room + 1) { out.push(`"${v}" needs ${Math.round(pen.measureText(v).width)}, has ${Math.round(room)}`); break; } }
  return out;
};
