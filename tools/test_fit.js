// Check fitTide (used for Halul): fit 99 days of hourly levels made from a known port, with noise and a
// slow surge added, then compare the next 60 days of high/low times with the port itself.
//   node tools/test_fit.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const c = require(path.join(ROOT, 'src', 'core.js'));
const ST = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'stations.json'), 'utf8'));
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
let bad = false;
for (const id of ['raslaffan', 'doha', 'dukhan']) {
  const st = ST.find(s => s.id === id), hm = st.hm;
  const end = Date.UTC(2026, 11, 13), start = end - 99 * c.DAY;
  const times = [], vals = [];
  for (let t = start; t < end; t += c.HOUR) {
    const surge = 0.08 * Math.sin((t - start) / (5.3 * c.DAY) * 2 * Math.PI);
    times.push(t); vals.push(hm[0] * c.tideAt(st, t) + hm[1] - 0.9 + surge + (rnd() - 0.5) * 0.08);
  }
  const r = c.fitTide(times, vals);
  const fit = { k: r.k };
  const a = c.tideExtremes(st, end, end + 60 * c.DAY, 6), b = c.tideExtremes(fit, end, end + 60 * c.DAY, 6);
  const diffs = a.map(e => {
    const m = b.filter(x => x.type === e.type).reduce((p, x) => Math.abs(x.t - e.t) < Math.abs(p.t - e.t) ? x : p, { t: Infinity });
    return Math.abs(m.t - e.t) / 60000;
  }).sort((x, y) => x - y);
  const med = diffs[Math.floor(diffs.length / 2)], p90 = diffs[Math.floor(diffs.length * 0.9)];
  console.log(id.padEnd(9), `r2 ${r.r2.toFixed(3)} rms ${(r.rms * 100).toFixed(1)} cm n ${r.n} | next 60 days: median ${med.toFixed(1)} min, p90 ${p90.toFixed(1)} min`);
  if (r.r2 < 0.6 || med > 10 || p90 > 20) bad = true;
}
if (bad) { console.error('FAIL: the harmonic fit does not reproduce a known port'); process.exit(1); }
