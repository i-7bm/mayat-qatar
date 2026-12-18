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

// Current strength: inside 0..1 and stronger on haml days than on fasad days at Doha (2026)
{
  const doha = ST.find(s => s.id === 'doha'), sum = { haml: [0, 0], fasad: [0, 0] };
  for (let d = Date.UTC(2026, 0, 1) - 3 * 3600e3; d < Date.UTC(2027, 0, 1) - 3 * 3600e3; d += 86400e3) {
    const q = c.qParts(d + 12 * 3600e3), k = c.hamlFasad(c.hijriOf(q.y, q.m, q.d, 0).d).kind, v = c.currentStrength(doha, d);
    if (!(v > 0 && v <= 1)) { console.error('FAIL: current strength out of range', v); process.exit(1); }
    sum[k][0] += v; sum[k][1]++;
  }
  const h = sum.haml[0] / sum.haml[1], f = sum.fasad[0] / sum.fasad[1];
  console.log(`\ncurrent strength at Doha, 2026 average: haml ${(h * 100).toFixed(0)}%, fasad ${(f * 100).toFixed(0)}%`);
  if (h <= f + 0.1) { console.error('FAIL: haml days should carry clearly stronger currents than fasad days'); process.exit(1); }
}

// Moon: main phases against published times (Qatar time), and rise/set against a published table for Umm Salal Muhammad
{
  const q = (y, m, d, hh, mi) => Date.UTC(y, m - 1, d, hh - 3, mi);
  // USNO 2026 phases, UTC+3: full 1 May 20:23, last quarter 10 May 00:10, new 16 May 23:01, new 15 Jun 05:54, full 30 Jun 02:57, new 9 Dec 03:52
  const phases = [[q(2026, 5, 1, 20, 23), 2], [q(2026, 5, 10, 0, 10), 3], [q(2026, 5, 16, 23, 1), 0], [q(2026, 6, 15, 5, 54), 0], [q(2026, 6, 30, 2, 57), 2], [q(2026, 12, 9, 3, 52), 0]];
  let worst = 0;
  for (const [t, i] of phases) { const p = c.nextPhase(t - 2 * 86400e3); worst = Math.max(worst, p.i === i ? Math.abs(p.t - t) / 60000 : 1e9); }
  const rs = [[3, 'rise', 0, 51], [3, 'set', 12, 56], [4, 'rise', 1, 49], [4, 'set', 13, 30], [5, 'rise', 2, 46], [5, 'set', 14, 4]];
  let worstRS = 0;
  for (const [d, k, hh, mi] of rs) { const e = c.moonEvents(q(2026, 12, d, 0, 0), 25.4167, 51.4044); worstRS = Math.max(worstRS, Math.abs(e[k] - q(2026, 12, d, hh, mi)) / 60000); }
  console.log(`moon: main phases within ${worst.toFixed(0)} min, rise/set within ${worstRS.toFixed(0)} min`);
  if (worst > 10 || worstRS > 6) { console.error('FAIL: moon phases or rise/set drifted'); process.exit(1); }
}

// Knot step pictures: every step either has no picture or draws one, and each knot's steps draw quickly
{
  const figs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'knot_figs.json'), 'utf8'));
  const knots = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'knots.json'), 'utf8'));
  let n = 0, slow = ['', 0];
  for (const k of knots) {
    const f = figs[k.id];
    if (!f) continue;
    if (f.S.length !== k.steps.en.length) { console.error('FAIL: knot pictures vs steps', k.id); process.exit(1); }
    const t0 = Date.now();
    f.S.forEach((s, i) => {
      const o = c.kfSvg(f, i, '');
      if (s && !(o.startsWith('<svg') && o.includes('<path') && !o.includes('NaN'))) { console.error('FAIL: knot picture', k.id, i + 1); process.exit(1); }
      if (s) n++;
    });
    if (Date.now() - t0 > slow[1]) slow = [k.id, Date.now() - t0];
  }
  console.log(`knots: ${n} step pictures drawn, slowest knot ${slow[0]} ${slow[1]} ms`);
}

// Fish activity: about a third of the days in each level at Doha, majors on the moon's transits, stronger on haml days
{
  const st = ST.find(s => s.id === "doha"), lv = [0, 0, 0];
  let haml = 0, nh = 0, fasad = 0, nf = 0, bad = 0;
  for (let d = Date.UTC(2026, 0, 1) - 3 * c.HOUR; d < Date.UTC(2027, 0, 1) - 3 * c.HOUR; d += c.DAY) {
    const f = c.fishActivity(st, d, true), me = c.moonEvents(d, st.lat, st.lon);
    lv[f.level]++;
    for (const x of [me.up, me.lo]) if (x != null && !f.periods.some(p => p.kind === 'maj' && Math.abs(p.c - x) < 60000 && p.b - p.a === 2 * c.HOUR)) bad++;
    const hd = c.hamlFasad(c.hijriOf(...(p => [p.y, p.m, p.d])(c.qParts(d + 12 * c.HOUR)), 0).d).kind;
    if (hd === 'haml') { haml += f.score; nh++; } else { fasad += f.score; nf++; }
  }
  const share = lv.map(n => n / 365);
  if (share.some(x => x < 0.25 || x > 0.42)) { console.error('FAIL: fish activity levels at Doha', lv); process.exit(1); }
  if (bad) { console.error('FAIL: major periods off the moon transits on', bad, 'occasions'); process.exit(1); }
  if (haml / nh < fasad / nf + 0.1) { console.error('FAIL: haml days should score clearly higher than fasad days', (haml / nh).toFixed(2), (fasad / nf).toFixed(2)); process.exit(1); }
  console.log(`fish activity at Doha 2026: low/average/high days ${lv.join('/')}, mean score haml ${(haml / nh * 100).toFixed(0)} % vs fasad ${(fasad / nf * 100).toFixed(0)} %`);
}

// Days to go out: the verdict rules on made-up forecasts for Doha, 20 Dec 2026 (sunrise about 6:15, sunset 4:47)
{
  const st = ST.find(s => s.id === 'doha'), d0 = c.qDayStart(2026, 12, 20), lim = { wind: 15, wave: 0.9 };
  const day = (wind, wave, gust) => {
    const h = { t: [], wind: [], gust: [], dir: [], wave: [] };
    for (let t = d0 - 6 * c.HOUR; t < d0 + 30 * c.HOUR; t += c.HOUR) {
      const hh = c.qParts(t).hh;
      h.t.push(t); h.wind.push(wind(hh)); h.gust.push(gust ? gust(hh) : wind(hh) * 1.2); h.dir.push(320); h.wave.push(wave(hh));
    }
    return h;
  };
  const fail = (m, r) => { console.error('FAIL: days to go out:', m, JSON.stringify({ v: r.v, win: r.win, near: r.near, over: r.over, done: r.done })); process.exit(1); };
  const at = (hh, mm) => d0 + (hh * 60 + (mm || 0)) * 60000;
  let r = c.tripDay(st, d0, day(() => 8, () => 0.4), [], lim);
  if (r.v !== 2 || r.win) fail('a calm day should be good to go', r);
  r = c.tripDay(st, d0, day(() => 8, () => 0.4), [{ a: d0 - c.DAY, b: at(15, 18) }], lim);
  if (r.v !== 1 || !r.win || r.win[0] !== at(15, 18) || r.warn !== true) fail('a warning until 3:18 pm should leave the evening, from 3:18 pm', r);
  r = c.tripDay(st, d0, day(() => 8, () => 1.5), [], lim);
  if (r.v !== 0 || !r.over.wave) fail('waves over the limit all day should mean stay in', r);
  r = c.tripDay(st, d0, day(() => 13, () => 0.4), [], lim);
  if (r.v !== 1 || r.win || !r.near) fail('wind near the limit all day should mean with care', r);
  r = c.tripDay(st, d0, day(hh => (hh >= 11 ? 22 : 8), () => 0.4), [], lim);
  if (r.v !== 1 || !r.win || c.qParts(r.win[1]).hh !== 10 || !r.over.wind) fail('wind over the limit from 11 am should leave the morning', r);
  r = c.tripDay(st, d0, day(() => 8, () => 0.4, () => 25), [], lim);
  if (r.v !== 0 || !r.over.wind) fail('gusts over 1.4 × the wind limit all day should mean stay in', r);
  r = c.tripDay(st, d0, { t: [], wind: [], gust: [], dir: [], wave: [] }, [], lim);
  if (r.v !== null) fail('no forecast should give no verdict', r);
  r = c.tripDay(st, d0, day(() => 8, () => 0.4), [], lim, at(21, 0));
  if (!r.done) fail('after the evening the day should be over', r);
  console.log('days to go out: verdict rules hold');
}
