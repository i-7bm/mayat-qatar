// Compare the app's prayer times with the Qatar Calendar House (QCH) Doha tables.
//   node tools/test_prayer.js
// Fails if any prayer is exact on fewer than 95 % of days, or is ever more than 1 minute out.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const c = require(path.join(ROOT, 'src', 'core.js'));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'qch_doha_2026.json'), 'utf8'));
const KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const hm = ms => { const q = c.qParts(ms); return String(q.hh).padStart(2, '0') + ':' + String(q.mi).padStart(2, '0'); };
const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

const stat = Object.fromEntries(KEYS.map(k => [k, { exact: 0, worst: 0 }]));
for (const [date, ...official] of data.rows) {
  const [y, m, d] = date.split('-').map(Number);
  const ramadan = c.hijriOf(y, m, d, 0).m === 9;
  // a point in central Doha: QCH gives the whole east coast Doha's times
  const p = c.qatarPrayer(c.qDayStart(y, m, d), 25.2854, 51.5310, { ramadan });
  KEYS.forEach((k, i) => {
    const diff = mins(hm(p[k])) - mins(official[i]);
    if (diff === 0) stat[k].exact++;
    if (Math.abs(diff) > Math.abs(stat[k].worst)) stat[k].worst = diff;
    if (Math.abs(diff) > 1) console.log('  off by', diff, 'min:', date, k, 'app', hm(p[k]), 'QCH', official[i]);
  });
}
let bad = false;
const n = data.rows.length;
for (const k of KEYS) {
  const pct = stat[k].exact / n * 100;
  console.log(k.padEnd(8), `exact ${stat[k].exact}/${n} (${pct.toFixed(1)}%)`, 'worst', stat[k].worst, 'min');
  if (pct < 95 || Math.abs(stat[k].worst) > 1) bad = true;
}
// Area check: away from the east coast the times are computed for the point itself
const d0 = c.qDayStart(2026, 11, 27), D = c.qatarPrayer(d0, 25.2854, 51.531);
for (const [name, lat, lon] of [['Al Khor', 25.684, 51.506], ['Al Wakrah', 25.172, 51.603], ['Dukhan', 25.425, 50.783], ['Abu Samra', 24.746, 50.843], ['Al Ruwais', 26.14, 51.215]]) {
  const p = c.qatarPrayer(d0, lat, lon);
  console.log(name.padEnd(10), p.zone.padEnd(5), ['fajr', 'maghrib'].map(k => k + ' ' + ((p[k] - D[k]) / 60000 >= 0 ? '+' : '') + (p[k] - D[k]) / 60000).join(' '));
}
if (bad) { console.error('\nFAIL: prayer times drifted from the QCH tables'); process.exit(1); }
