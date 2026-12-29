// How sharply the view is drawn. A phone shows up to three points where the page counts one: drawing fewer looks soft, and far fewer looks like stairs.
// This watches how evenly the pictures come. It goes sharper while there is room and a little softer only when the phone really cannot keep up.
// Single stumbles (something is loading) never count, and what a phone turned out to manage is remembered for the next time.
const { min, max, round } = Math, N = 24, LATE = 30, AGAIN = 7;   // so many pictures are looked at together; one that comes more than so many ms after the last is late; after so many days it tries again

export class Pace {
  /** `points`: how many points of the screen lie on one of the page. `known`: what this phone managed before ({ v: sharpness, no: too much for it, on: day }). */
  constructor(points = 1, known, day = 0) {
    const top = min(3, points), L = this.steps = points < 1.75 ? [2, 1.5, 1].map(k => k * points) : [top, ...[2.5, 2, 1.6].filter(v => v < top - .2)]; this.day = day; this.from = 0; // a computer screen shows one point: there, more are drawn and mixed
    if (known && known.no && day - (known.on || 0) < AGAIN) { const i = L.findIndex(v => v < known.no - .01); this.from = i < 0 ? L.length - 1 : i; }
    const i = L.findIndex(v => v <= (known && known.v || 2.5) + .01); this.i = max(this.from, i < 0 ? L.length - 1 : i); this.gaps = []; this.skip = 0; this.good = this.bad = 0;
  }
  get v() { return this.steps[this.i]; }
  to(i) { this.i = i; this.gaps.length = 0; this.skip = 5; this.good = this.bad = 0; return true; }
  /** The time since the last picture, in ms, while something moves. Answers true when the view should be drawn with another sharpness from now on. */
  add(gap) {
    if (gap > 250 || this.off || this.steps.length < 2) return false; if (this.skip > 0) { this.skip--; return false; }
    const g = this.gaps; g.push(gap); if (g.length < N) return false; const late = g.filter(x => x > LATE).length / N, L = g.sort((a, b) => a - b).slice(0, N * .8 | 0), mean = L.reduce((a, b) => a + b, 0) / L.length; this.gaps = [];
    if (late < .5) {                                                       // it keeps up
      this.bad = 0; if (this.fell) { this.from = this.i; this.fell = 0; this.tell(); }
      if (this.trial && late > .3) { this.trial = 0; this.from = this.i + 1; this.to(this.from); this.tell(); return true; }
      if (late > .12) { this.good = 0; return false; } this.trial = 0; if (++this.good === 2) this.tell(); if (this.good < 4 || this.i <= this.from) return false; this.to(this.i - 1); this.trial = 1; return true;
    }
    this.good = 0; if (++this.bad < 2 && !this.trial) return false;        // more than half of the pictures are late, and not just for a moment
    if (this.trial) { this.trial = 0; this.from = this.i + 1; this.to(this.from); this.tell(); return true; }
    if (!this.fell) this.fell = { i: this.i, mean, n: 0 }; else if (mean > this.fell.mean * .87 && (this.fell.n > 1 || this.i === this.steps.length - 1)) { const i = this.fell.i; this.fell = 0; this.off = 1; return this.i === i ? false : this.to(i); } // fewer points do not help: a battery saver holds the screen back, so it stays sharp
    if (this.i === this.steps.length - 1) { this.bad = 0; return false; } this.fell.n++; return this.to(this.i + 1);
  }
  tell() { const no = this.from > 0 ? this.steps[this.from - 1] : 0, s = `${this.v}|${no}`; if (s === this.told) return; this.told = s; this.onTell && this.onTell({ v: round(this.v * 100) / 100, no: round(no * 100) / 100, on: this.day }); }
}
