// The family's fridge, close up. Its pictures were made from the same model as the fridge that lands next to Domo. The notes hang on the upper
// door; a finger pulls the doors open, and behind them stands the food the family has at home. It works without 3D as well, then without Domo.
const AT = new URL('v1/', import.meta.url).href; // the folder with the pictures: tools/build-world.mjs puts the right one here
const W = 964, H = 1991, THICK = 64, $$ = s => new Set(s.split(' ')), clip = (v, a, b) => Math.max(a, Math.min(b, v)), DAY = 864e5;
const FRESH = $$('tomato cucumber carrot potato onion garlic pepper eggplant cabbage greens beet corn mushroom pumpkin broccoli chili peas apple banana orange mandarin lemon grapes strawberry pear peach watermelon melon pomegranate persimmon kiwi avocado berries cherry plum pineapple radish cauliflower ginger mango coconut lime');
const UPPER = $$('milk juice kefir yogurt sourcream curd cheese sulguni butter eggs water soda wine beer jam honey pickles ketchup mayo oil sauce mustard olives peanut babyfood');
/** The same paper for the same note, on the small fridge and on the big one. */
export const PAPER = ['#FFE79A', '#FFD0B4', '#CFE6F5', '#FBC6CE', '#FFF4DC'], hue = n => [...String(n.text)].reduce((a, c) => a + c.charCodeAt(0), 0) % 5; const MAGNET = ['#D8483C', '#E8872B', '#2F7F8C', '#F0B429', '#C2457A'];
const BIG = $$('milk juice water soda wine beer oil watermelon melon pineapple pumpkin cabbage pot cake box pizza chicken bag frozen khachapuri paper detergent chips popcorn cereal cauliflower diapers logs'), SMALL = $$('butter garlic lemon chili onion strawberry berries cherry kiwi plum mandarin curd eggs tomato candy nuts salt yeast ginger lime raisins olives tuna spice');
/** What Domo can really hold: these foods are sculpted. The others he gets as they are drawn. */
export const SCULPTED = { icecream: 'ice', chili: 'chili', lemon: 'lemon', watermelon: 'melon', pizza: 'pizza', banana: 'banana', carrot: 'carrot', bread: 'bread', shoti: 'bread', tomato: 'tomato', cheese: 'cheese', sulguni: 'cheese', milk: 'milk', strawberry: 'berry', berries: 'berry', popcorn: 'corn', apple: 'apple', beet: 'beet', cookies: 'cookie' };
const GLASS = 'polygon(0 0,27.6% 0,29.8% 4.5%,33.6% 20.5%,38% 25.5%,61.3% 25.5%,65.9% 20.5%,69.2% 4.5%,71.7% 0,100% 0,100% 100%,0 100%)';
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const LOOK = `
.door{position:fixed;top:0;right:0;bottom:0;left:0;z-index:35;overflow:hidden;overflow:clip;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.dshade{position:absolute;top:0;right:0;bottom:0;left:0;background:rgb(22 18 30/.56);opacity:0;transition:opacity .4s}.door.on .dshade{opacity:1}.door.off .dshade{opacity:0}
.dview{position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none}.dview::-webkit-scrollbar{display:none}
.dwrap{min-height:100%;box-sizing:border-box;overflow:hidden;display:grid;place-items:center;padding:calc(8px + var(--sat)) 0 calc(8px + var(--sab))}
.fdoor{position:relative;width:calc(964*var(--u));height:calc(1991*var(--u));transform-origin:0 0;border-radius:calc(150*var(--u));background:linear-gradient(180deg,#C3D8BC,#9FB09B) 50% 40%/95% 84% no-repeat;transition:translate .5s cubic-bezier(.3,.8,.3,1)}
.fdoor::before{content:"";position:absolute;left:4%;right:4%;bottom:-1%;height:5%;border-radius:50%;background:rgb(0 0 0/.5);filter:blur(calc(18*var(--u)))}
.fdoor.wide{translate:var(--side,0) 0}
.fin{position:absolute;left:0;width:100%;overflow:hidden;visibility:hidden;filter:brightness(.42) saturate(.8);transition:filter .22s}.fin.lit{filter:none}.fin.seen{visibility:visible}.fin.up{top:0;height:calc(1232*var(--u))}.fin.low{top:calc(1232*var(--u));height:calc(759*var(--u))}
.fbase{position:absolute;left:0;width:100%;height:calc(1991*var(--u));background:url(${AT}cooler-open.webp) 0 0/100% 100% no-repeat}.fin.low .fbase{top:calc(-1232*var(--u))}
.fshelf{position:absolute;left:calc(116*var(--u));width:calc(733*var(--u));height:var(--h);padding:0 calc(22*var(--u)) 24px;box-sizing:content-box;margin-left:calc(-0*var(--u));display:flex;align-items:flex-end;overflow:auto hidden;scrollbar-width:none;overscroll-behavior:contain;-webkit-mask:linear-gradient(90deg,#0000,#000 calc(20*var(--u)),#000 calc(100% - 20*var(--u)),#0000);mask:linear-gradient(90deg,#0000,#000 calc(20*var(--u)),#000 calc(100% - 20*var(--u)),#0000)}.fshelf::-webkit-scrollbar{display:none}
.fshelf{width:calc(689*var(--u))}.fshelf.fit{justify-content:safe center;touch-action:pan-y}
.fd{position:relative;flex:none;width:calc(172*var(--u));min-width:56px;height:var(--h);margin:0 calc(2*var(--u))}
.fd i,.fpic{display:block;background:url(${AT}food2.webp) calc(100%*var(--c)/11) calc(100%*var(--r)/11)/1200% 1200% no-repeat}
.fd i{position:absolute;left:50%;bottom:calc(var(--s)*-.087);width:var(--s);height:var(--s);margin-left:calc(var(--s)/-2);transform-origin:50% 91%}
.fd::before{content:"";position:absolute;left:12%;right:12%;bottom:calc(-9*var(--u));height:calc(26*var(--u));border-radius:50%;background:radial-gradient(closest-side,rgb(96 58 18/.5),#0000)}.low .fd::before{background:radial-gradient(closest-side,rgb(20 44 66/.5),#0000)}
.fd span{position:absolute;z-index:3;left:50%;top:calc(100% + 3px);transform:translateX(-50%) rotate(var(--t));max-width:calc(100% + 2px);box-sizing:border-box;padding:0 5px;border-radius:3px;background:#FFF8E9;color:#46362C;font:600 12.5px/18px Onest,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 1px 2px rgb(70 40 10/.35)}.fd.long span{font-size:11px;letter-spacing:-.015em;padding:0 3px;max-width:calc(100% + 6px)}
.fd.old span{background:#FFB04A;color:#3B2108}.low .fd span{background:#F6FAFD;color:#2C3E4C}
.jolt .fd i{animation:jolt .55s calc(var(--i)*35ms) both}@keyframes jolt{30%{transform:rotate(-4deg) scale(.985,1.015)}62%{transform:rotate(2.5deg)}}
.fd.eaten i{animation:eaten .4s both}@keyframes eaten{35%{transform:scale(1.12)}to{transform:scale(0);opacity:0}}
.fglass{position:absolute;z-index:2;left:calc(140*var(--u));width:calc(689*var(--u));pointer-events:none;background:url(${AT}cooler-open.webp) no-repeat;background-size:calc(964*var(--u)) calc(1991*var(--u));clip-path:${GLASS};opacity:.5}
.fnone{position:absolute;left:calc(170*var(--u));right:calc(170*var(--u));top:calc(270*var(--u));text-align:center;color:#6A4A22;font:650 25px/1.12 Caveat,Onest,cursive}.fnone button{margin-top:14px}
.fleaf{position:absolute;z-index:3;left:0;width:100%;perspective:calc(2900*var(--u));pointer-events:none}.fleaf.up{top:0;height:calc(1240*var(--u));perspective-origin:50% 72%}.fleaf.low{top:calc(1224*var(--u));height:calc(754*var(--u));perspective-origin:50% -45%}
.fl,.ff,.fb{position:absolute;top:0;right:0;bottom:0;left:0}.fl{transform-origin:100% 50%}.ff,.fb{pointer-events:auto;touch-action:pan-y;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.ff::before,.fb::before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:var(--pic) 0 0/100% 100% no-repeat;pointer-events:none}
.fb{visibility:hidden;transform:translateZ(calc(-64*var(--u))) rotateY(180deg)}.ajar .fb{visibility:visible}
.ajar .fl{-webkit-transform-style:preserve-3d;transform-style:preserve-3d;transform:rotateY(var(--a));will-change:transform}.ajar .ff::before{filter:brightness(calc(1 - .34*var(--k)))}.ajar .fb::before{filter:brightness(calc(1.1 - .22*var(--k)))}
.frim{display:none}.ajar .frim{display:block}.frim i{position:absolute;height:calc(64*var(--u));transform-origin:0 0;background:linear-gradient(180deg,#9DB69D,#B9D0B6 18%,#AFC7AD 74%,#8DA58E 80%,#F1E7D6 86%,#DCCFBA)}
.away .ff{visibility:hidden}
.fgrip{position:absolute;left:calc(96*var(--u));width:calc(500*var(--u));height:calc(170*var(--u));border-radius:16px}.up .fgrip{top:calc(1030*var(--u))}.low .fgrip{top:calc(70*var(--u));width:calc(800*var(--u))}
.dnotes{position:absolute;left:calc(24*var(--u));right:calc(24*var(--u));top:calc(40*var(--u));bottom:calc(206*var(--u));padding:var(--clear,24px) 14px 14px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:max-content;gap:24px 14px;align-content:start;align-items:start;scrollbar-width:none}.dnotes::-webkit-scrollbar{display:none}
.dnotes.one{grid-template-columns:minmax(0,280px);justify-content:center;padding-top:56px}
.dnote{position:relative;min-height:100px;padding:20px 14px 12px;background:linear-gradient(172deg,color-mix(in srgb,var(--c) 88%,#fff),var(--c));color:#3A2533;border-radius:2px 2px 14px 2px;transform:rotate(var(--r));box-shadow:0 1px 1px rgb(40 60 46/.25),0 9px 14px rgb(40 66 50/.24)}
.dnote::before{content:"";position:absolute;left:50%;top:-9px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:radial-gradient(circle at 36% 30%,rgb(255 255 255/.75),rgb(255 255 255/0) 42%),var(--m);box-shadow:0 4px 5px rgb(40 50 40/.35)}
.dnote p{font:650 25px/1.1 Caveat,Onest,cursive;overflow-wrap:anywhere}.one .dnote p{font-size:32px}.dnote small{display:block;margin-top:8px;font-size:13px;line-height:1.3;color:#5C4452}
.dnote button{position:absolute;right:-6px;top:-10px;width:44px;height:44px;color:#5C4452;opacity:.75}.dnote button svg{width:17px;height:17px;stroke-width:2.2}
.dnote .drd{top:auto;bottom:-4px;right:-4px;opacity:.8}.dnote .drd svg{width:21px;height:21px;stroke-width:1.9}.dnote.read{animation:reads 1.5s ease-in-out infinite;z-index:2}@keyframes reads{0%,100%{transform:rotate(calc(var(--r) - .9deg)) scale(1.05)}50%{transform:rotate(calc(var(--r) + .9deg)) scale(1.07)}}
.dnote.slap{animation:slap .5s .55s cubic-bezier(.3,1.5,.5,1) both}@keyframes slap{from{opacity:0;transform:rotate(14deg) scale(1.7)}}
.dnote.fall{transition:transform .34s cubic-bezier(.5,0,.9,.5),opacity .3s .1s;transform:translateY(260px) rotate(24deg);opacity:0}
.dnote.bump{animation:bump .4s}@keyframes bump{30%{transform:rotate(calc(var(--r) - 3deg))}65%{transform:rotate(calc(var(--r) + 2deg))}}
.dnone{grid-column:1/-1;font:650 27px/1.15 Caveat,Onest,cursive;color:#33503D;text-align:center;padding:50px 20px}
.fbar{position:absolute;right:calc(44*var(--u));top:calc(284*var(--u));width:calc(420*var(--u));min-width:150px;display:grid;gap:8px}
.fbtn{min-height:48px;padding:6px 14px;border-radius:14px;background:#33503D;color:#fff;font:600 16px/1.2 Onest,sans-serif}.fbar .fbtn{font-size:15.5px;padding:6px 8px}.fbtn.plain{background:rgb(255 255 255/.62);color:#22392B}.fbtn.line{min-height:44px;background:none;color:#22392B;font-weight:550;font-size:15px}
.fclose{position:absolute;z-index:6;top:calc(16px + var(--sat));right:max(12px,calc(50% - 482*var(--u) + 14px));width:44px;height:44px;border-radius:50%;background:rgb(255 250 240/.94);color:#33403A;box-shadow:0 2px 8px rgb(20 30 24/.28);display:grid;place-items:center;opacity:0;transition:opacity .3s}.on .fclose{opacity:1}.off .fclose{opacity:0}
.fclose svg,.fcard .x svg{width:20px;height:20px}.door svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.fback{position:absolute;z-index:6;top:calc(16px + var(--sat));left:max(12px,calc(50% - 482*var(--u) + 14px));min-height:44px;padding:0 16px;border-radius:22px;background:rgb(255 250 240/.94);color:#33403A;font:600 15px Onest,sans-serif;box-shadow:0 2px 8px rgb(20 30 24/.28);opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s}.open .fback{opacity:1;visibility:visible;transition-delay:0s}.off .fback{opacity:0}
.fdomo{position:absolute;z-index:4;left:max(calc(-68*var(--u) - 24px),calc(50% - 550*var(--u) - 24px));bottom:0;width:calc(585*var(--u) + 52px);height:calc(561*var(--u) + 44px);transform:translateY(calc(var(--dip,1.1)*100% - var(--rise,0px)));transition:transform .5s cubic-bezier(.3,1.35,.5,1);pointer-events:none}.fdomo canvas{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;touch-action:none}.fdomo.up canvas{pointer-events:auto}.fdomo.hurry{transition-duration:.2s;transition-timing-function:ease-in}
.fsay{position:absolute;z-index:7;left:max(14px,calc(50% - 482*var(--u) + 12px));bottom:calc(var(--rise,0px) + (1 - var(--dip,0))*(424*var(--u) + 28px) + 27px);max-width:min(270px,62vw);padding:11px 15px;border-radius:18px 18px 18px 5px;background:#FFFBF2;color:#3A2A33;font:550 16px/1.35 Onest,sans-serif;box-shadow:0 6px 18px rgb(20 16 26/.3);opacity:0;transform:translateY(8px) scale(.94);transform-origin:12% 100%;transition:opacity .2s,transform .28s cubic-bezier(.3,1.5,.5,1);pointer-events:none}.fsay.on{opacity:1;transform:none}
.fcard{position:absolute;z-index:5;left:50%;bottom:0;width:min(480px,100%);box-sizing:border-box;padding:18px 18px calc(16px + var(--sab));border-radius:24px 24px 0 0;background:var(--cream,#FFF9F0);color:var(--ink,#2B2230);box-shadow:0 -10px 34px rgb(12 8 20/.32);transform:translate(-50%,108%);visibility:hidden;transition:transform .38s cubic-bezier(.3,.9,.3,1),visibility 0s .38s;display:grid;grid-template-columns:84px 1fr 44px;gap:4px 14px;align-items:center;-webkit-user-select:text;user-select:text}.fcard.on{transform:translate(-50%,0);visibility:visible;transition-delay:0s}
.fcard .fpic{width:84px;height:84px}.fcard h3{font-size:21px;line-height:1.2;font-weight:640;overflow-wrap:anywhere}.fcard p{font-size:15px;line-height:1.4;color:var(--mute,#6B5F6B);margin-top:3px}.fcard .x{width:44px;height:44px;align-self:start;color:var(--mute,#6B5F6B)}.fwhen{display:inline;padding:9px 0;font:600 15px/1.4 Onest,sans-serif;color:var(--orange-t,#A84606);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
.fact{grid-column:1/-1;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(min-content,1fr);gap:8px;margin-top:12px}.fact button{min-height:50px;padding:6px 8px;border-radius:14px;background:var(--cream-2,#F3E9DC);color:inherit;font:600 15px/1.2 Onest,sans-serif}.fact .main{background:var(--btn,#B14A07);color:var(--on-orange,#fff)}
.ffly{position:fixed;z-index:8;left:0;top:0;pointer-events:none}
.fcold{position:absolute;z-index:3;left:calc(120*var(--u));right:calc(120*var(--u));top:calc(1300*var(--u));height:calc(520*var(--u));pointer-events:none}@supports not (aspect-ratio:1){.fcold i{height:28%}}.fcold i{position:absolute;left:var(--x);top:var(--y);width:46%;aspect-ratio:1.5;border-radius:50%;background:radial-gradient(closest-side,rgb(240 248 255/.75),rgb(240 248 255/.28) 55%,#0000);animation:cold 2.6s var(--d) ease-out both}@keyframes cold{0%{opacity:0;transform:scale(.4)}22%{opacity:.95}100%{opacity:0;transform:translate(var(--mx),calc(330*var(--u))) scale(1.7)}}
@media(min-width:900px),(min-width:740px) and (max-height:520px){.fdomo{--h:min(460px,108vh);left:calc(50% - 482*var(--u) - .75*var(--h));width:calc(.904*var(--h));height:var(--h)}.fsay{--h:min(460px,108vh);left:max(12px,calc(50% - 482*var(--u) - .58*var(--h)));bottom:calc(.757*var(--h));max-width:min(270px,calc(50% - 482*var(--u) - 24px))}}
@media(prefers-reduced-motion:reduce){.door *{animation:none!important;transition:none!important}}`;
const rim = P => P.slice(1).map((q, i) => { const p = P[i], x = q[0] - p[0], y = q[1] - p[1]; return `<i style="left:calc(${p[0]}*var(--u));top:calc(${p[1]}*var(--u));width:calc(${(Math.hypot(x, y) + 2).toFixed(1)}*var(--u));transform:rotate(${(Math.atan2(y, x) * 180 / Math.PI).toFixed(1)}deg) rotateX(-90deg)"></i>`; }).join('');
const bow = (cx, cy, r, a, b) => Array.from({ length: 5 }, (_, i) => { const t = (a + (b - a) * i / 4) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)].map(v => +v.toFixed(1)); });
const RIM = { up: rim([...bow(146, 148, 143, 255, 180), ...bow(33, 1210, 30, 180, 110)]), low: rim([...bow(36, 38, 33, 250, 180), ...bow(150, 604, 147, 180, 105)]) };

/** app: what the page can do. ask: { d(), say(text), fx(name, options), small(), act(name, options), gone(), touch() } from the view with Domo. */
export function fridge(app, ask) {
  const { say, esc, store } = app, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, body = document.body, num = n => app.pics.indexOf(n), kind = x => app.pics[x.p] || '';
  
  let R = null, meal = 0, view, box, card, him, bubble, back, raf = 0, born = 0, down = false, mute = 0, times = 0, tick = 0, key = '', L = [], sel = null, sayT = 0, place = null; const leaf = {};
  const el = (cls, html = '', tag = 'div') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html }), q = s => R.querySelector(s), wide = () => innerWidth >= 900 || innerWidth >= 740 && innerHeight <= 520, OPEN = () => wide() ? 116 : 94, can = a => app.can(a);
  const notes = () => (app.S?.notes || []).filter(n => !app.hugs.is(n)).sort((a, b) => b.ts - a.ts);
  { const s = document.createElement('style'); s.textContent = LOOK; document.head.append(s); window.rowGaps?.(s.sheet); }
  /** The pictures come while nobody waits: first the doors, then what is behind them. */
  const warm = all => (all ? ['cooler-up', 'cooler-low', 'cooler-open', 'cooler-up-in', 'cooler-low-in', 'food'] : ['cooler-up', 'cooler-low']).map(n => { const i = new Image(); i.src = AT + n + '.webp'; return i.decode?.().catch(() => 0); });

  // ---------- the notes on the door ----------
  const paper = (n, i) => `<div class="dnote" data-id="${esc(n.id)}" style="--c:${PAPER[hue(n)]};--r:${((i * 37) % 7 - 3) * .7}deg;--m:${MAGNET[i % 5]}"><p>${esc(n.text)}</p><small>${esc(n.by || '')}${n.to ? ' → ' + esc(n.to) : ''}, ${esc(app.when(n.ts))}</small>${can('notes') ? `<button type="button" data-off="${esc(n.id)}" aria-label="${say('Take down: ', 'Снять: ')}${esc(n.text)}">${X}</button>` : ''}${ask.reads?.(n) ? `<button type="button" class="drd" data-read="${esc(n.id)}" aria-label="${say('Read aloud: ', 'Прочитать вслух: ')}${esc(n.text)}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.8v4.4h3.2L11.5 18V6L7.2 9.8zM15 9.3a4 4 0 0 1 0 5.4M17.6 6.8a7.5 7.5 0 0 1 0 10.4"/></svg></button>` : ''}</div>`;
  function pin(slap) {
    const N = notes(), b = R && q('.dnotes'); if (!b) return; b.innerHTML = N.map(paper).join('') || `<p class="dnone">${say('No notes yet. Leave the first one.', 'Записок пока нет. Оставьте первую.')}</p>`; b.classList.toggle('one', N.length === 1);
    if (slap && !calm) b.querySelector('.dnote')?.classList.add('slap'); pill(); fit(); veil();
  }
  /** Where the notes go on, they fade out at the edge of the door. */
  /** A long word makes the writing of its note a little smaller; nobody's word breaks at the edge of the paper. */
  function fit() { R.querySelectorAll('.dnote p').forEach(p => { p.style.fontSize = ''; p.style.width = p.clientWidth - 2 + 'px'; p.style.overflowWrap = 'normal'; let s = parseFloat(getComputedStyle(p).fontSize); const low = s * .66; while (p.scrollWidth > p.clientWidth && s > low) p.style.fontSize = (s -= 1) + 'px'; p.style.overflowWrap = p.style.width = ''; }); }
  function veil() {
    const b = R && q('.dnotes'); if (!b) return; const t = b.scrollTop > 3 ? 24 : 0, e = b.scrollHeight - b.clientHeight - b.scrollTop > 3 ? 36 : 0, m = t || e ? `linear-gradient(transparent,#000 ${t}px,#000 calc(100% - ${e}px),transparent)` : 'none';
    if (b.dataset.m !== m) { b.dataset.m = m; b.style.webkitMaskImage = b.style.maskImage = m; }
  }

  const pill = () => { const n = notes().length; q('.fback').textContent = leaf.up?.to > 0 || !(leaf.low?.to > 0) ? n ? say('Notes ', 'Записки ') + n : say('Shut the door', 'Закрыть дверцу') : say('Shut the freezer', 'Закрыть морозилку'); };

  // ---------- the food behind the door ----------
  const allowed = () => !app.food.off, days = x => Math.floor((Date.now() - x.ts) / DAY), good = x => app.food.good(x), old = x => x.w === 'fridge' && (g => !!g && g.left <= (g.guess ? 0 : 1))(good(x));
  const thing = (x, i) => { const k = kind(x), s = (BIG.has(k) ? 238 : SMALL.has(k) ? 168 : 206) * (x.row > 1 ? .86 : 1); return `<button type="button" class="fd${old(x) ? ' old' : ''}" data-food="${esc(x.id)}" style="--c:${x.p % 12};--r:${Math.floor(x.p / 12)};--s:calc(${s.toFixed(0)}*var(--u));--i:${i};--t:${(i * 53 % 5 - 2) * .6}deg" aria-label="${esc(x.n)}${x.q ? ', ' + esc(x.q) : ''}${old(x) ? ', ' + say('use it soon', 'пора съесть') : ''}"><i></i><span>${esc(x.n)}</span></button>`; };
  /** Which shelf: drinks, dairy and jars on top, dishes and meat below, fruit and vegetables in the drawer; the freezer has a shelf and a drawer. */
  function sort(list) {
    const S = [[], [], [], [], []]; for (const x of list) { const k = kind(x); if (x.w === 'freezer') S[3].push(x); else if (x.w !== 'pantry') S[FRESH.has(k) ? 2 : UPPER.has(k) ? 0 : 1].push(x); }
    const even = (a, b, most) => { while (S[a].length > most && S[b].length < S[a].length - 1) S[b].push(S[a].pop()); }; even(0, 1, 4); even(1, 0, 4); even(3, 4, 4); S.forEach((s, i) => s.forEach(x => { x.row = [0, 1, 2, 3, 4][i]; })); return S;
  }
  function stock(force) {
    if (!R) return; const list = allowed() ? app.food.list() : [], k = JSON.stringify(list.map(x => [x.id, x.n, x.w, x.q, x.u, x.s])) + app.ru; if (k === key && !force) return; key = k;
    L = list.map(x => { let p = app.pic(x.n, x.e); if (p < 0) p = num(x.w === 'freezer' ? 'frozen' : 'box'); return { ...x, p }; }); const S = sort(L), cold = S[0].length + S[1].length + S[2].length; let i = 0;
    ['a', 'b', 'c', 'd', 'e'].forEach((n, j) => { const r = q('.fshelf.' + n); r.innerHTML = S[j].map(x => thing(x, i++)).join(''); r.hidden = !S[j].length; r.classList.toggle('fit', r.scrollWidth <= r.clientWidth + 1); });
    const w = q('.fd')?.offsetWidth, c = w && (stock.c || (stock.c = document.createElement('canvas').getContext('2d'))); if (c) { c.font = '600 12.5px Onest,sans-serif'; for (const e of R.querySelectorAll('.fd')) e.classList.toggle('long', c.measureText(e.textContent).width + 9 > w); }
    q('.up .fnone').hidden = !!cold; q('.low .fnone').hidden = !!S[3].length; q('.up .fnone p').textContent = app.food.known() ? say('Empty. Or nobody has written it down yet.', 'Пусто. Или никто ещё не записал.') : say('One moment…', 'Минутку…'); bar();
    if (sel?.id) { const x = L.find(q => q.id === sel.id); if (!x) shutCard(); else if (x.u !== sel.u || x.s !== sel.s) show(x); }
  }
  /** The buttons on the lower door change with the upper one. */
  function bar() {
    const o = leaf.up.to > 0, dry = L.filter(x => x.w === 'pantry').length, b = q('.fbar'), was = b.contains(document.activeElement) && document.activeElement.dataset.do;
    b.innerHTML = o ? (can('meals') ? `<button type="button" class="fbtn" data-do="add">${say('Add food', 'Добавить еду')}</button>` : '') + `<button type="button" class="fbtn plain" data-do="ideas">${say('What to cook', 'Что приготовить')}</button>${dry ? `<button type="button" class="fbtn line" data-do="dry">${say('In the cupboard: ', 'В шкафу: ')}${dry}</button>` : ''}`
      : (can('notes') ? `<button type="button" class="fbtn" data-do="note">${say('Leave a note', 'Оставить записку')}</button>` : '') + (allowed() ? `<button type="button" class="fbtn plain" data-do="open">${say('Look inside', 'Что внутри')}</button>` : `<button type="button" class="fbtn plain" data-do="out">${say('Done', 'Готово')}</button>`);
    if (was) (b.querySelector(`[data-do="${was}"]`) || b.firstElementChild)?.focus({ preventScroll: true });
  }

  // ---------- the doors ----------
  const swing = (n, on, v = 0) => { const D = leaf[n]; if (on && !allowed()) return; if (on && D.a < 1) ask.fx('fopen', { v: .8, pan: -.1 }); D.to = on ? OPEN() : 0; D.v += v; if (calm) { D.a = D.to; D.v = 0; paint(D); } else run(); settle(n, on); };
  function settle(n, on) { // what changes as soon as it is clear where a door is going
    const o = leaf.up.to > 0 || leaf.low.to > 0; R.classList.toggle('open', o); box.classList.toggle('wide', o); q(`.fleaf.${n} .fgrip`).setAttribute('aria-expanded', !!on); bar(); pill(); if (!on) shutCard();
    if (on) { warm(true); stock(); if (!calm) { const f = q('.fin.' + n); f.classList.remove('jolt'); void f.offsetWidth; f.classList.add('jolt'); if (n === 'low') cold(); } if (n === 'up') { store.set('nest_fopen', String((+store.get('nest_fopen') || 0) + 1)); app.food.fresh(); } }
    if (view.scrollHeight > view.clientHeight + 8 && on) view.scrollTo({ top: n === 'low' ? view.scrollHeight : 0, behavior: calm ? 'auto' : 'smooth' });
    clearTimeout(tick); tick = setTimeout(() => remark(n, on), on ? 750 : 0); level(); const d = ask.d(); if (d?.solo) d.glow = leaf.up.to > 0 ? 1 : leaf.low.to > 0 ? 2 : 0;
  }
  function paint(D) {
    const a = D.a, on = Math.abs(a) > .12, s = D.el.style; D.el.classList.toggle('ajar', on); D.fin.classList.toggle('seen', on); D.fin.classList.toggle('lit', a > 7); D.el.classList.toggle('away', a > 91);
    if (on) { s.setProperty('--a', a.toFixed(2) + 'deg'); s.setProperty('--k', Math.sin(clip(a, 0, 180) * Math.PI / 180).toFixed(3)); }
  }
  function run() {
    if (raf) return; let last = performance.now(); const f = now => {
      raf = 0; if (!R) return; const dt = Math.min(.032, (now - last) / 1000) || .016; last = now; let on = 0;
      for (const n in leaf) { const D = leaf[n]; if (D.p?.live) { paint(D); on = 1; continue; } if (D.a === D.to && !D.v) continue; on = 1; const shut = D.to === 0;
        for (let i = 0; i < 2; i++) { D.v += ((D.to - D.a) * (shut ? 74 : 58) - D.v * (shut ? 13 : 10.5)) * dt / 2; D.a += D.v * dt / 2; }
        if (shut && D.a <= 0) { if (D.v < -60 && !D.hit) { D.hit = 1; ask.fx('fshut', { v: clip(-D.v / 320, .3, .9), pan: -.1 }); app.feel?.(10); if (n === 'up') q('.dnotes').querySelectorAll('.dnote').forEach(e => { e.classList.remove('slap', 'bump'); void e.offsetWidth; e.classList.add('bump'); }); } D.a = 0; D.v = D.v < -90 ? -D.v * .13 : 0; }
        if (Math.abs(D.to - D.a) < .08 && Math.abs(D.v) < 1) { D.a = D.to; D.v = 0; } if (D.a > 20) D.hit = 0; paint(D); }
      if (on) raf = requestAnimationFrame(f);
    }; raf = requestAnimationFrame(f);
  }
  /** A finger on a door: pulling to the side swings it, holding still opens it, a short tap is an ordinary tap. */
  function hands(D, n, face, shuts) {
    let hold = 0; const drop = () => { clearTimeout(hold); const p = D.p; D.p = null; return p; };
    face.addEventListener('pointerdown', e => { if (e.button || e.target.closest('[data-off],.fbtn')) return; drop(); D.p = { x: e.clientX, y: e.clientY, id: e.pointerId, a: D.a, v: 0, lx: e.clientX, lt: e.timeStamp }; if (!shuts && allowed()) hold = setTimeout(() => { const p = D.p; if (!p || p.live) return; D.p = null; mute = Date.now() + 700; app.feel?.(12); swing(n, true, 60); }, 430); });
    face.addEventListener('pointermove', e => {
      const p = D.p; if (!p || p.id !== e.pointerId) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, w = box.offsetWidth * .72;
      if (!p.live) { if (Math.abs(dy) > 11 && Math.abs(dy) > Math.abs(dx)) return void drop(); if (Math.abs(dx) < 9) return; if (shuts ? dx > 0 : dx < 0 && p.a < 4 || !allowed()) return void drop(); p.live = 1; p.x = e.clientX; clearTimeout(hold); try { face.setPointerCapture(p.id); } catch (_) {} if (D.a < 1) { ask.fx('fopen', { v: .7, pan: -.1 }); warm(true); stock(); } run(); return; }
      const dt = Math.max(1, e.timeStamp - p.lt); p.v = p.v * .5 + (e.clientX - p.lx) / dt * .5; p.lx = e.clientX; p.lt = e.timeStamp; D.v = 0; D.a = clip(p.a + OPEN() * dx / w, 0, OPEN() + 4); });
    const up = e => { const p = drop(); if (!p?.live) return; mute = Date.now() + 500; swing(n, e.type === 'pointercancel' ? p.a > 40 : p.v > .3 ? true : p.v < -.3 ? false : D.a > (p.a > 40 ? 62 : 32), p.v * 180); };
    face.addEventListener('pointerup', up); face.addEventListener('pointercancel', up); face.addEventListener('contextmenu', e => e.preventDefault());
  }
  function cold() { q('.fcold')?.remove(); const c = el('fcold'); for (let i = 0; i < 6; i++) c.append(Object.assign(el('', '', 'i'), { style: `--x:${[2, 34, 58, 14, 44, 24][i]}%;--y:${[4, 0, 8, 34, 38, 14][i]}%;--d:${.12 + i * .1}s;--mx:${[-8, 6, 12, -14, 9, 0][i]}%` })); box.append(c); setTimeout(() => c.remove(), 3600); }

  // ---------- Domo in front of the fridge ----------
  const level = () => { if (!him) return; const rise = sel && !wide() ? card.offsetHeight - 4 : 0, dip = !him.firstChild ? 1.1 : sel ? .02 : leaf.low.to > 0 && !wide() && Date.now() > meal ? innerHeight < 700 ? .6 : .5 : 0; R.style.setProperty('--rise', rise + 'px'); R.style.setProperty('--dip', dip); };
  function invite() {
    const d = ask.d(); if (!R || !d || him.firstChild) return; place = { up: d.canvas.parentNode, next: d.canvas.nextSibling }; him.append(d.canvas); him.classList.add('up'); d.alone(true); d.glow = leaf.up.to > 0 ? 1 : 0; d.visible = true; void him.offsetWidth; level(); setTimeout(() => { if (R && !d.act) peer(.5, .75); }, 420);
  }
  /** He goes back to his place; a picture of him slides down instead. */
  function dismiss() {
    const d = ask.d(); if (!place) return; const c = d.canvas; if (!calm) try { d.draw(); const g = document.createElement('canvas'); g.width = c.width; g.height = c.height; g.getContext('2d').drawImage(c, 0, 0); c.replaceWith(g); } catch (_) {}
    place.up.insertBefore(c, place.next?.parentNode === place.up ? place.next : null); place = null; him.classList.add('hurry'); him.style.setProperty('--dip', 1.1); d.alone(false); ask.back(); }
  const peer = (x, y) => { const d = ask.d(); if (d && !d.act) { d.look = { x, y }; clearTimeout(peer.t); peer.t = setTimeout(() => { if (R) d.look = null; }, 2600); } };
  const talk = (t, ms = 3600, mute) => { if (!R || t && R.querySelector('.dnote.read')) return; /* nobody talks while he reads a note */ clearTimeout(sayT); bubble.textContent = t; bubble.classList.toggle('on', !!t && !!him.firstChild); if (t && him.firstChild) ask.say(t, mute); if (t) sayT = setTimeout(() => bubble?.classList.remove('on'), ms); };
  const low = s => /^\p{Lu}\p{Lu}/u.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1), some = (...k) => k.every(n => n.split('|').some(m => L.some(x => kind(x) === m)));
  /** What he says when a door opens: about the food that is really there. */
  function remark(n, on) {
    if (!R || !on) return; peer(n === 'low' ? .35 : .55, n === 'low' ? .1 : .8); const F = L.filter(x => n === 'low' ? x.w === 'freezer' : x.w === 'fridge'), late = F.filter(old).sort((a, b) => good(a).left - good(b).left)[0]; let t;
    if (n === 'low') t = !F.length ? say('Brrr! Only ice in here.', 'Бр-р! Тут один лёд.') : F.some(x => /ice/.test(kind(x))) ? say('Ice cream! I saw nothing.', 'Мороженое! Я ничего не видел.') : F.some(x => kind(x) === 'khinkali') ? say('Khinkali in the freezer. The evening is saved!', 'Хинкали в морозилке. Вечер спасён!') : say('Brrr, close it soon!', 'Бр-р, закройте скорее!');
    else if (!F.length) t = app.food.known() ? say('Echo… echo… Shall we go shopping?', 'Эхо… эхо… Сходим в магазин?') : ''; else if (late) { const g = good(late); t = !g.guess && g.left >= 0 ? say(`${late.n}: good until ${g.left ? 'tomorrow' : 'today'}. Shall we start with that?`, `${late.n}: ${g.left ? 'до завтра' : 'сегодня последний день'}. Начнём с этого?`) : !g.guess ? say(`${late.n} is past its date. Will you have a look?`, `${late.n}: срок уже вышел. Проверите?`) : say(`${late.n}: here for ${days(late)} days. Shall we start with that?`, `${late.n}: уже ${days(late)} ${app.plural(days(late), 'день', 'дня', 'дней')}. Начнём с этого?`); }
    else { const C = [[['sulguni|cheese', 'eggs|flour'], 'Cheese and eggs… khachapuri!', 'Сыр и яйца… хачапури!'], [['eggs', 'tomato'], 'Eggs and tomatoes. An omelette?', 'Яйца и помидоры. Может, омлет?'], [['beet', 'potato|cabbage|carrot'], 'Beetroot! That is half a borscht.', 'Свёкла! Это уже половина борща.'], [['chicken', 'tomato|onion'], 'Chicken and tomatoes. Chakhokhbili?', 'Курица и помидоры. Чахохбили?'], [['milk|kefir', 'eggs|flour'], 'I smell pancakes.', 'Пахнет блинчиками.'], [['meat', 'potato'], 'Meat and potatoes. Ojakhuri tonight?', 'Мясо и картошка. Оджахури вечером?'], [['pasta', 'cheese|sulguni|butter'], 'Pasta with butter. Simple and good.', 'Макароны с маслом. Просто и вкусно.'], [['cake'], 'Is that cake? Just a tiny piece…', 'Это торт? Мне крошечку…']].filter(c => some(...c[0])), c = C[times++ % (C.length || 1)];
      t = c ? say(c[1], c[2]) : say(`${F.slice(0, 3).map((x, i) => i ? low(x.n) : x.n).join(', ')}. What shall we make?`, `${F.slice(0, 3).map((x, i) => i ? low(x.n) : x.n).join(', ')}. Что приготовим?`); }
    if (t) talk(t, 4200);
  }

  // ---------- one food: what it is and what to do with it ----------
  function show(x) {
    sel = x; const n = days(x), g = app.food.dates ? good(x) : null, since = n < 1 ? say('Since today', 'С сегодняшнего дня') : say(`For ${n} ${n === 1 ? 'day' : 'days'}`, `Уже ${n} ${app.plural(n, 'день', 'дня', 'дней')}`);
    card.innerHTML = `<i class="fpic" style="--c:${x.p % 12};--r:${Math.floor(x.p / 12)}"></i><div><h3>${esc(x.n)}</h3><p>${x.q ? esc(x.q) + '. ' : ''}${since} ${x.w === 'freezer' ? say('in the freezer', 'в морозилке') : say('in the fridge', 'в холодильнике')}.${g ? ' ' + esc(app.food.told(g)) : old(x) ? ' ' + say('Best used soon.', 'Лучше съесть скорее.') : ''}${app.food.dates && can('meals') ? ` <button type="button" class="fwhen" data-do="when">${g ? say('Change the date', 'Изменить дату') : say('Set a date', 'Указать дату')}</button>` : ''}</p></div><button type="button" class="x" data-do="close" aria-label="${say('Close', 'Закрыть')}">${X}</button>
      <div class="fact">${can('meals') ? `<button type="button" data-do="gone">${say('Used up', 'Закончилось')}</button>` : ''}${can('list') ? `<button type="button" data-do="buy">${say('Buy more', 'Купить ещё')}</button>` : ''}${him.firstChild ? `<button type="button" class="main" data-do="give">${say('Give to Domo', 'Угостить')}</button>` : ''}</div>`;
    card.setAttribute('aria-label', x.n); card.classList.add('on'); level(); talk(''); setTimeout(() => peer(.1, -.7), 260); card.querySelector('[data-do]:not(.x)')?.focus({ preventScroll: true });
  }
  function shutCard() { if (!sel) return; const id = sel.id; sel = null; card.classList.remove('on'); level(); if (card.contains(document.activeElement)) (q(`[data-food="${CSS_(id)}"]`) || q('.fclose')).focus({ preventScroll: true }); }
  const CSS_ = s => window.CSS?.escape ? window.CSS.escape(s) : s;
  function gone(x) {
    const e = q(`[data-food="${CSS_(x.id)}"]`); e?.classList.add('eaten'); app.sound('del'); setTimeout(() => { app.food.gone(x.id); stock(); }, calm ? 0 : 330);
    if (!can('list')) return shutCard(); sel = null; card.innerHTML = `<i class="fpic" style="--c:${x.p % 12};--r:${Math.floor(x.p / 12)};opacity:.4"></i><div><h3>${esc(x.n)}</h3><p>${say('Used up.', 'Больше нет.')}</p></div><button type="button" class="x" data-do="close" aria-label="${say('Close', 'Закрыть')}">${X}</button><div class="fact"><button type="button" class="main" data-do="buy">${say('Put it on the list', 'Записать в список')}</button></div>`; sel = { ...x, id: '' }; card.dataset.left = '1'; level(); card.querySelector('.main').focus({ preventScroll: true });
  }
  /** The picture flies to him, and he eats it. The food itself stays in the fridge: this is only play. Raw things, medicine or wine he hands back. */
  const RAW = $$('meat chicken fish shrimp eggs flour rice pasta grain potato bacon beans'), GROWN = $$('wine beer'), NEVER = $$('medicine battery bulb soap shampoo detergent toothpaste paper trash napkins sponge flowers petfood gift salt spice yeast diapers candles matches razor foil plaster cotton notebook socks screws lipstick shirt logs');
  function give(x) {
    const d = ask.d(); if (!d || !him.firstChild) return; const from = card.querySelector('.fpic').getBoundingClientRect(), k = kind(x), no = NEVER.has(k) ? say('That is not a snack!', 'Это не еда!') : GROWN.has(k) ? say('That one is for grown-ups.', 'Это для взрослых.') : RAW.has(k) && x.w !== 'pantry' ? say('Raw? Let us cook it first!', 'Сырое? Сначала приготовим!') : '';
    const name = SCULPTED[k] || 'pic:' + x.p; if (!no) d.taste(name); const till = ms => { meal = Date.now() + ms; clearTimeout(give.t); give.t = setTimeout(() => R && level(), ms + 200); }; till(7200); shutCard(); level(); app.sound('light');
    const s = d.spot(), w = him.offsetWidth, l = him.offsetLeft, t = R.clientHeight - him.offsetHeight, f = el('ffly', `<i class="fpic" style="width:${from.width}px;height:${from.height}px;--c:${x.p % 12};--r:${Math.floor(x.p / 12)}"></i>`), to = [l + s.x - from.width / 2, t + s.y + s.r * (no ? .2 : .95) - from.height / 2], A = `translate(${from.left}px,${from.top}px)`, B = `translate(${to[0]}px,${to[1]}px) rotate(6deg) scale(.7)`, M = `translate(${(from.left + to[0]) / 2 + 40}px,${Math.min(from.top, to[1]) - 70}px) rotate(-14deg)`; if (!w) return;
    body.append(f); const eat = async () => { f.remove(); if (!R) return; ask.act('eat', { food: name, solo: 1 }); await d.taste(name); const own = d.F[name]?.is.long; if (own) return R && till(own * 1000 + 1500); /* he has a lot to say about it himself */ setTimeout(() => talk(({ bread: say('Still warm!', 'Ещё тёплый!'), milk: say('Aah, cold milk.', 'Ах, холодное молочко.'), onion: say('I am not crying. The onion is.', 'Я не плачу. Это лук.'), garlic: say('No kisses today.', 'Сегодня без поцелуев.'), khinkali: say('And not one drop spilled!', 'И ни капли не пролил!') })[k] || say(`Mmm, ${low(x.n)}!`, `М-м, ${low(x.n)}!`), 2600), 4100); };
    const refuse = () => { if (!R) return f.remove(); ask.act('no'); talk(no, 2600); if (calm) return f.remove(); const a = f.animate([{ transform: B }, { transform: B, offset: .45 }, { transform: M, offset: .7 }, { transform: `translate(${from.left}px,${R.clientHeight + 40}px) rotate(20deg)` }], { duration: 1500, easing: 'ease-in-out' }); a.onfinish = () => f.remove(); setTimeout(() => f.remove(), 2200); };
    if (calm) return no ? refuse() : eat(); let once = 0; const there = () => { if (once++) return; no ? refuse() : eat(); }; f.animate([{ transform: A }, { transform: M, offset: .5 }, { transform: B }], { duration: 560, easing: 'cubic-bezier(.35,.1,.5,1)', fill: 'forwards' }).onfinish = there; setTimeout(there, 1000);
  }

  // ---------- coming close and stepping back ----------
  const measure = () => { const s = getComputedStyle(q('.dwrap')), h = innerHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom), w = innerWidth, u = Math.min((w - 12) / W, 470 / W, Math.max(h / H, 330 / W)); R.style.setProperty('--u', u.toFixed(4) + 'px'); box.style.setProperty('--side', -clip(36 - (w - W * u) / 2, 0, 34).toFixed(1) + 'px');
    R.style.setProperty('--clear', Math.max(24, 64 - Math.max(0, (h - H * u) / 2) - 40 * u).toFixed(1) + 'px'); fit(); veil(); }; /* the cross on a note never lies under the button that closes the door */
  const grow = (b, out) => { const a = ask.small(), t = b.getBoundingClientRect(), far = { transform: `translate(${a.x - t.left}px,${a.y - t.top}px) scale(${a.w / t.width},${a.h / t.height})` }, K = a.real ? [{ ...far, opacity: 0 }, { ...far, opacity: 1, offset: .08 }, { transform: 'none', opacity: 1 }] : [{ ...far, opacity: 0 }, { transform: 'none', opacity: 1 }]; return b.animate(out ? K.reverse().map(({ offset, ...k }) => offset ? { ...k, offset: .92 } : k) : K, { duration: out ? 330 : a.real ? 520 : 420, easing: out ? 'cubic-bezier(.4,0,.8,.5)' : 'cubic-bezier(.25,.9,.3,1)', fill: out ? 'forwards' : 'none' }); };
  function open(slap, inside) {
    if (R) { pin(slap); if (inside) swing('up', true); return; } back = document.activeElement; key = ''; L = []; sel = null;
    const leaves = n => `<div class="fleaf ${n}"><div class="fl"><div class="fb" style="--pic:url(${AT}cooler-${n}-in.webp)"></div><div class="frim">${RIM[n]}</div><div class="ff" style="--pic:url(${AT}cooler-${n}.webp)">${n === 'up' ? '<div class="dnotes"></div>' : '<div class="fbar"></div>'}<button type="button" class="fgrip" data-do="${n}" aria-expanded="false" aria-label="${n === 'up' ? say('Fridge door', 'Дверь холодильника') : say('Freezer door', 'Дверь морозилки')}"></button></div></div></div>`;
    const row = (n, y, h) => `<div class="fshelf ${n}" style="top:calc(${y - h}*var(--u));--h:calc(${h}*var(--u))"></div>`, glass = (y, h, t) => `<div class="fglass" style="top:calc(${y - t}*var(--u));height:calc(${h}*var(--u));background-position:calc(-140*var(--u)) calc(${-y}*var(--u))"></div>`, none = b => `<div class="fnone" hidden><p></p>${b}</div>`;
    R = el('door', `<div class="dshade"></div><div class="dview"><div class="dwrap"><div class="fdoor">
      <div class="fin up"><div class="fbase"></div>${row('a', 534, 340)}${row('b', 836, 260)}${row('c', 1078, 200)}${glass(880, 220, 0)}${none(can('meals') ? `<button type="button" class="fbtn" data-do="scan">${say('Take photos', 'Снять фото')}</button>` : '')}</div>
      <div class="fin low"><div class="fbase"></div>${row('d', 1532 - 1232, 210)}${row('e', 1766 - 1232, 180)}${glass(1587, 198, 1232)}${none('')}</div>${leaves('low')}${leaves('up')}</div></div></div>
      <div class="fdomo" aria-hidden="true"></div><div class="fsay" role="status"></div><div class="fcard" role="group"></div><button type="button" class="fback" data-do="notes"></button><button type="button" class="fclose" data-do="out" aria-label="${say('Close', 'Закрыть')}">${X}</button>`);
    R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', say('The fridge', 'Холодильник')); body.append(R); view = q('.dview'); box = q('.fdoor'); card = q('.fcard'); him = q('.fdomo'); bubble = q('.fsay');
    for (const n of ['up', 'low']) { const e = q('.fleaf.' + n), D = leaf[n] = { a: 0, v: 0, to: 0, p: null, hit: 1, el: e, fin: q('.fin.' + n) }; hands(D, n, e.querySelector('.ff')); hands(D, n, e.querySelector('.fb'), true); hands(D, n, D.fin, true); }
    down = false; born = Date.now(); R.addEventListener('pointerdown', e => { down = true; if (!e.target.closest('canvas')) { const s = ask.d(); if (s && him.firstChild) { const b = him.getBoundingClientRect(); peer(clip((e.clientX - b.left - b.width / 2) / 200, -1, 1), clip((b.top + b.height * .45 - e.clientY) / 260, -1, 1)); } } }); R.addEventListener('click', tap); R.addEventListener('scroll', () => { if (R) R.scrollTop = R.scrollLeft = 0; });
    // a finger that starts beside him and moves belongs to the door behind him
    let miss = null; R.addEventListener('pointerdown', e => { miss = e.target.matches('.fdomo canvas') && !on(e) ? e : null; }, true);
    R.addEventListener('pointermove', e => { const m = miss; if (!m || m.pointerId !== e.pointerId || Math.hypot(e.clientX - m.clientX, e.clientY - m.clientY) < 8) return; miss = null; const f = under(m)?.closest('.ff,.fb,.fin'); if (!f) return; f.dispatchEvent(new PointerEvent('pointerdown', { pointerId: m.pointerId, clientX: m.clientX, clientY: m.clientY })); try { f.setPointerCapture(m.pointerId); } catch (_) {} }, true);
    q('.dnotes').addEventListener('scroll', veil, { passive: true }); measure(); pin(slap); stock(true); setTimeout(veil, 700); requestAnimationFrame(() => R?.classList.add('on')); if (!calm) grow(box); q('.fclose').focus({ preventScroll: true }); app.markSeen(); warm(false); app.nav(); poll = setInterval(() => stock(), 900);
    setTimeout(invite, calm ? 0 : 560); if (inside) setTimeout(() => R && swing('up', true), calm ? 0 : 480); else if (allowed() && !calm && (+store.get('nest_fopen') || 0) < 2) setTimeout(() => { if (R && !leaf.up.to && !leaf.up.p && !leaf.up.a) { leaf.up.v = 95; run(); talk(say('Pull the door! What have we got?', 'Потяните дверцу! Что там у нас?'), 3400); } }, 2300);
  }
  let poll = 0; addEventListener('resize', () => { if (R) { measure(); level(); } });
  /** One step back: the card, then the doors, then the whole fridge. */
  function shut(all) {
    if (!R) return; ask.hush?.(); if (!all && sel) return shutCard(); if (!all && (leaf.up.to || leaf.low.to)) { for (const n of ['low', 'up']) if (leaf[n].to) swing(n, false); return; }
    const e = R, b = box, far = leaf.up.a > 3 || leaf.low.a > 3; clearInterval(poll); clearTimeout(sayT); clearTimeout(tick); clearTimeout(peer.t); dismiss(); const d = ask.d(); if (d) d.look = null; for (const n in leaf) if (leaf[n].a > 1) { leaf[n].to = 0; if (calm) { leaf[n].a = 0; paint(leaf[n]); } else run(); } sel = null; e.classList.remove('on', 'open'); e.classList.add('off'); card.classList.remove('on'); bubble.classList.remove('on'); box.classList.remove('wide');
    const done = () => e.remove(), leave = () => { R = null; him = null; ask.back(); if (calm) done(); else grow(b, true).onfinish = done; setTimeout(done, 700); if (back?.isConnected && back !== body) back.focus?.({ preventScroll: true }); app.nav(); }; if (far && !calm) { setTimeout(leave, 230); ask.fx('fshut', { v: .6, pan: -.1 }); } else leave();
  }
  /** His picture is a rectangle, he is not: did the finger touch him, and if not, what is behind it? */
  const on = e => { const k = him.getBoundingClientRect(); return ask.d()?.hit(e.clientX - k.left, e.clientY - k.top).on; }, under = e => document.elementsFromPoint(e.clientX, e.clientY).find(n => R.contains(n) && n.tagName !== 'CANVAS' && n !== him);
  function tap(e) {
    if (!down && e.detail && Date.now() - born < 1500) return; /* after a tap a phone sends a click of its own to the same place: it belongs to the fridge outside, not to the door that has just opened */ if (Date.now() < mute) return;
    let T = e.target; if (T.matches('.fdomo canvas')) { if (on(e)) return; T = under(e) || T; }
    const rd = !T.closest('[data-off]') && T.closest('.dnote')?.querySelector('[data-read]'); if (rd) { const n = notes().find(q => String(q.id) === rd.dataset.read), was = rd.parentNode.classList.contains('read'); app.sound('light'); ask.hush(); if (n && !was) ask.read(n); return; }
    const off = T.closest('[data-off]'), f = T.closest('[data-food]'), b = T.closest('[data-do]'), x = sel; if (off) { off.parentNode.classList.add('fall'); return void setTimeout(() => { app.takeDown(off.dataset.off); ask.touch(); pin(); }, calm ? 0 : 320); }
    if (f) { const it = L.find(i => i.id === f.dataset.food); if (it) { app.sound('light'); show(it); } return; }
    if (b) switch (b.dataset.do) {
      case 'note': return app.newNote(); case 'open': case 'up': return swing('up', !leaf.up.to); case 'low': return swing('low', !leaf.low.to); case 'notes': return void ['low', 'up'].forEach(n => leaf[n].to && swing(n, false)); case 'out': app.sound('close'); return shut(true); case 'close': app.sound('light'); return shutCard();
      case 'when': app.sound('light'); return app.food.date(x.id); case 'gone': return gone(x); case 'give': return give(x); case 'buy': app.sound('add'); app.food.buy(x.n); shutCard(); return talk(say(`On the list: ${low(x.n)}.`, `Записал: ${low(x.n)}.`), 2400);
      case 'add': app.sound('light'); return app.food.add(); case 'scan': app.sound('light'); return app.food.scan(); case 'ideas': case 'dry': app.sound('tab'); shut(true); return setTimeout(() => app.food.page(b.dataset.do === 'dry' ? 'home' : 'ideas'), 260); }
    if (T.closest('.fcard')) return; if (sel) return shutCard(); if (T.closest('.fb')) return void [...'xx'].forEach((_, i) => { const n = i ? 'up' : 'low'; if (leaf[n].to && leaf[n].el.contains(T)) swing(n, false); }); if (T.closest('.fin,canvas')) return;
    if (T.closest('.ff') && (leaf.up.to || leaf.low.to)) return; shut(!(leaf.up.to || leaf.low.to));
  }
  /** The note he is reading right now. */
  const mark = id => { if (id !== undefined) talk('', 0, true); R?.querySelectorAll('.dnote').forEach(e => e.classList.toggle('read', id !== undefined && e.dataset.id === String(id))); };
  return { mark, open, shut, notes: pin, stock, warm, talk, get el() { return R; }, get inside() { return !!R && (leaf.up.to > 0 || leaf.low.to > 0); } };
}
