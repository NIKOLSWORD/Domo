// Paste into the console of a connected Domo page, then open every tab. Answers collect in window.__fx by action name.
window.__fx = window.__fx || {};
(() => { const real = window.fetch; window.fetch = async (u, o) => { const r = await real(u, o);
  try { const a = JSON.parse(o && o.body || '{}').action; if (a && /script\.google\.com/.test(String(u))) r.clone().json().then(j => { if (j && j.ok) window.__fx[a] = j; }); } catch (e) {}
  return r; }; })();
