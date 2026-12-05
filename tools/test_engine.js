// Compare the engine's high/low times with QMD's published times, then print today's tides.
//   node tools/test_engine.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const c = require(path.join(ROOT, 'src', 'core.js'));
const ST = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'stations.json'), 'utf8'));
const ev = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'qmd_events.json'), 'utf8')); // [station, H|L, ms, group]

const per = {};
for (const [sid, k, t] of ev) {
  const st = ST.find(s => s.id === sid);
  const ex = c.tideExtremes(st, t - 6 * 3600e3, t + 6 * 3600e3, 6).filter(e => e.type === k);
  let best = null;
  for (const e of ex) { const d = (e.t - t) / 60000; if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
  (per[sid] = per[sid] || []).push(best === null ? 999 : Math.abs(best));
}
let bad = false;
for (const [s, a] of Object.entries(per)) {
  a.sort((x, y) => x - y);
  const med = a[Math.floor(a.length / 2)], w15 = a.filter(x => x <= 15).length / a.length, w30 = a.filter(x => x <= 30).length / a.length;
  console.log(s.padEnd(9), 'n=' + a.length, 'median=' + med.toFixed(1) + ' min', '<=15:' + (w15 * 100).toFixed(0) + '%', '<=30:' + (w30 * 100).toFixed(0) + '%');
  if (med > 20) bad = true;
}
const d0 = c.qMidnight(Date.now());
const hm = ms => { const q = c.qParts(ms); return String(q.hh).padStart(2, '0') + ':' + String(q.mi).padStart(2, '0'); };
console.log('\ntoday (Qatar time)');
for (const s of ST) console.log(s.id.padEnd(9), s.k ? c.tideExtremes(s, d0, d0 + 86400e3, 6).map(e => e.type + hm(e.t)).join(' ') : '(worked out on the phone)');
if (bad) { console.error('\nFAIL: a port has a median error above 20 min'); process.exit(1); }
