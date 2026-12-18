/* ===== core: tide engine, sun/prayer, moon, Hijri, haml/fasad, geo ===== */
const D2R = Math.PI / 180;
const HOUR = 3600000, DAY = 86400000, QA_OFF = 3 * HOUR;

const SPEED = { M2: 28.9841042, S2: 30, N2: 28.4397295, K2: 30.0821373, K1: 15.0410686,
  O1: 13.9430356, P1: 14.9589314, Q1: 13.3986609, M4: 57.9682084, MS4: 58.9841042 };

function jdOf(ms) { return ms / DAY + 2440587.5; }

// Equilibrium argument + nodal phase (deg) and nodal factor for each constituent
function vfu(jd) {
  const T = (jd - 2451545.0) / 36525;
  const s = 218.3164477 + 481267.88123421 * T;
  const h = 280.46646 + 36000.76983 * T;
  const p = 83.3532465 + 4069.0137287 * T;
  const N = (125.04452 - 1934.136261 * T) * D2R;
  const frac = ((jd + 0.5) % 1 + 1) % 1;
  const Th = 360 * frac + 180;
  const cN = Math.cos(N), c2 = Math.cos(2 * N), c3 = Math.cos(3 * N);
  const sN = Math.sin(N), s2 = Math.sin(2 * N), s3 = Math.sin(3 * N);
  const fM2 = 1.0004 - 0.0373 * cN + 0.0002 * c2, uM2 = -2.14 * sN;
  const fK1 = 1.0060 + 0.1150 * cN - 0.0088 * c2 + 0.0006 * c3;
  const uK1 = -8.86 * sN + 0.68 * s2 - 0.07 * s3;
  const fO1 = 1.0089 + 0.1871 * cN - 0.0147 * c2 + 0.0014 * c3;
  const uO1 = 10.80 * sN - 1.34 * s2 + 0.19 * s3;
  const fK2 = 1.0241 + 0.2863 * cN + 0.0083 * c2 - 0.0015 * c3;
  const uK2 = -17.74 * sN + 0.68 * s2 - 0.04 * s3;
  const M2 = 2 * Th + 2 * h - 2 * s, S2 = 2 * Th;
  return {
    M2: [M2 + uM2, fM2], S2: [S2, 1], N2: [2 * Th + 2 * h - 3 * s + p + uM2, fM2],
    K2: [2 * Th + 2 * h + uK2, fK2], K1: [Th + h + 90 + uK1, fK1],
    O1: [Th + h - 2 * s - 90 + uO1, fO1], P1: [Th - h - 90, 1],
    Q1: [Th + h - 3 * s + p - 90 + uO1, fO1], M4: [2 * M2 + 2 * uM2, fM2 * fM2],
    MS4: [M2 + S2 + uM2, fM2]
  };
}

function tideAt(st, ms) {
  const a = vfu(jdOf(ms));
  let y = 0;
  for (const c in st.k) {
    const A = st.k[c][0], g = st.k[c][1], v = a[c];
    y += v[1] * A * Math.cos((v[0] - g) * D2R);
  }
  return y;
}

// Least-squares harmonic fit of hourly sea levels (metres) at times in ms, for ports with no tide-table
// constants (Halul). Fits M2 S2 N2 K1 O1 Q1 M4 MS4; K2 and P1 ride on S2 and K1 (fixed ratio, same phase),
// since ~100 days cannot separate them. Returns { k: {c: [A m, g deg]}, z0, r2, rms, n } or null.
const FIT_C = ['M2', 'S2', 'N2', 'K1', 'O1', 'Q1', 'M4', 'MS4'], FIT_TIE = { S2: ['K2', 0.2723], K1: ['P1', 0.3310] };
function fitTide(times, vals) {
  const n = FIT_C.length * 2 + 1, M = Array.from({ length: n }, () => new Float64Array(n + 1)), row = new Float64Array(n);
  const rows = [];
  for (let i = 0; i < times.length; i++) {
    const v = vals[i];
    if (v == null || !isFinite(v)) continue;
    const a = vfu(jdOf(times[i]));
    row[0] = 1;
    FIT_C.forEach((c, j) => {
      let cs = a[c][1] * Math.cos(a[c][0] * D2R), sn = a[c][1] * Math.sin(a[c][0] * D2R);
      const tie = FIT_TIE[c];
      if (tie) { const b = a[tie[0]]; cs += tie[1] * b[1] * Math.cos(b[0] * D2R); sn += tie[1] * b[1] * Math.sin(b[0] * D2R); }
      row[1 + 2 * j] = cs; row[2 + 2 * j] = sn;
    });
    for (let p = 0; p < n; p++) { M[p][n] += row[p] * v; for (let q = 0; q < n; q++) M[p][q] += row[p] * row[q]; }
    rows.push([Float64Array.from(row), v]);
  }
  if (rows.length < n * 4) return null;
  for (let c = 0; c < n; c++) {             // Gauss-Jordan with partial pivoting
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-9) return null;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      if (f) for (let q = c; q <= n; q++) M[r][q] -= f * M[c][q];
    }
  }
  const x = M.map((r, i) => r[n] / r[i]);
  const mean = rows.reduce((s, r) => s + r[1], 0) / rows.length;
  let ss = 0, st = 0;
  for (const [r, v] of rows) { let y = 0; for (let p = 0; p < n; p++) y += r[p] * x[p]; ss += (v - y) ** 2; st += (v - mean) ** 2; }
  const k = {};
  FIT_C.forEach((c, j) => {
    const A = Math.hypot(x[1 + 2 * j], x[2 + 2 * j]), g = ((Math.atan2(x[2 + 2 * j], x[1 + 2 * j]) / D2R) + 360) % 360;
    k[c] = [A, g];
    if (FIT_TIE[c]) k[FIT_TIE[c][0]] = [A * FIT_TIE[c][1], g];
  });
  return { k, z0: x[0], r2: st > 0 ? 1 - ss / st : 0, rms: Math.sqrt(ss / rows.length), n: rows.length };
}

// Highs and lows between t0 and t1 (ms). Returns [{t, h, type:'H'|'L'}]
function tideExtremes(st, t0, t1, stepMin) {
  const step = (stepMin || 6) * 60000;
  const out = [];
  let a = tideAt(st, t0 - step), b = tideAt(st, t0);
  for (let t = t0; t <= t1; t += step) {
    const c = tideAt(st, t + step);
    const up = b - a, dn = c - b;
    if ((up > 0 && dn <= 0) || (up < 0 && dn >= 0)) {
      const den = a - 2 * b + c;
      const off = den !== 0 ? 0.5 * (a - c) / den : 0;
      out.push({ t: t + off * step, h: b - 0.25 * (a - c) * off, type: up > 0 ? 'H' : 'L' });
    }
    a = b; b = c;
  }
  return out;
}

// Yearly range of the curve, for a fixed chart scale per station
function tideRange(st) {
  if (st._range) return st._range;
  const t0 = Date.UTC(2026, 0, 1);
  let lo = Infinity, hi = -Infinity;
  for (let t = t0; t < t0 + 370 * DAY; t += 1800000) {
    const y = tideAt(st, t);
    if (y < lo) lo = y; if (y > hi) hi = y;
  }
  return (st._range = { lo, hi });
}

/* ---- Qatar civil time helpers (UTC+3, no daylight saving) ---- */
function qParts(ms) {
  const d = new Date(ms + QA_OFF);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(),
    mi: d.getUTCMinutes(), wd: d.getUTCDay() };
}
function qMidnight(ms) { const p = qParts(ms); return Date.UTC(p.y, p.m - 1, p.d) - QA_OFF; }
function qDayStart(y, m, d) { return Date.UTC(y, m - 1, d) - QA_OFF; }

/* ---- Sun & prayer times ----
   Matches the Qatar Calendar House (QCH) tables that Qatar's prayer apps use: Fajr at 18 deg, Asr at one shadow length,
   Isha = Maghrib + 90 min, plus QCH's small precautions. The offsets below were fitted to QCH's 2026 Doha tables
   (Jun-Dec 2026 and Ramadan 1447): exact to the minute on 97-99 % of days, otherwise 1 min out. */
const QCH = { fajr: -1.13, sunrise: -0.08, dhuhr: 0.967, asr: 0.94, maghrib: 5.977, ramadan: 0.66 }; // minutes
const DOHA_REF = [25.2867, 51.5333];
// NOAA solar position: declination (rad) and equation of time (min)
function sunPos(jd) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = ((280.46646 + T * (36000.76983 + 0.0003032 * T)) % 360 + 360) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = Math.sin(M * D2R) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M * D2R) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * D2R) * 0.000289;
  const om = 125.04 - 1934.136 * T;
  const lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * D2R);
  const eps = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * D2R);
  const decl = Math.asin(Math.sin(eps * D2R) * Math.sin(lam * D2R));
  const y = Math.tan(eps * D2R / 2) ** 2;
  const eqt = 4 / D2R * (y * Math.sin(2 * L0 * D2R) - 2 * e * Math.sin(M * D2R) + 4 * e * y * Math.sin(M * D2R) * Math.cos(2 * L0 * D2R)
    - 0.5 * y * y * Math.sin(4 * L0 * D2R) - 1.25 * e * e * Math.sin(2 * M * D2R));
  return { decl, eqt, lam: ((lam % 360) + 360) % 360 };
}
// Unrounded solar events for the Qatar civil day starting at dayStart (ms), in hours after local midnight
function sunEvents(dayStart, lat, lon) {
  const latR = lat * D2R;
  const noonAt = h => { const s = sunPos(jdOf(dayStart + h * HOUR)); return { s, noon: 12 + QA_OFF / HOUR - lon / 15 - s.eqt / 60 }; };
  let tr = 12;
  for (let i = 0; i < 3; i++) tr = noonAt(tr).noon;
  const solve = (alt, sign) => {
    let t = tr + sign * 6;
    for (let i = 0; i < 5; i++) {
      const { s, noon } = noonAt(t);
      const a = typeof alt === 'function' ? alt(s) : alt;
      const cosH = (Math.sin(a * D2R) - Math.sin(latR) * Math.sin(s.decl)) / (Math.cos(latR) * Math.cos(s.decl));
      t = noon + sign * Math.acos(Math.max(-1, Math.min(1, cosH))) / D2R / 15;
    }
    return t;
  };
  const asrAlt = s => Math.atan(1 / (1 + Math.tan(Math.abs(latR - s.decl)))) / D2R;
  return { fajr: solve(-18, -1), rise: solve(-0.833, -1), transit: tr, asr: solve(asrAlt, 1), set: solve(-0.833, 1), set0: solve(0, 1) };
}
// Prayer times (ms) at one point. opt.ramadan adds QCH's extra Ramadan minute to Maghrib.
// rise/set are the plain astronomical sunrise and sunset, for drawing night on the charts.
function prayerTimes(dayStart, lat, lon, opt) {
  const e = sunEvents(dayStart, lat, lon);
  const at = (h, c) => dayStart + Math.round(h * 60 + c) * 60000;
  const maghrib = at(e.set0, QCH.maghrib + (opt && opt.ramadan ? QCH.ramadan : 0));
  return { fajr: at(e.fajr, QCH.fajr), sunrise: at(e.rise, QCH.sunrise), dhuhr: at(e.transit, QCH.dhuhr), asr: at(e.asr, QCH.asr),
    maghrib, isha: maghrib + 90 * 60000, rise: dayStart + e.rise * HOUR, set: dayStart + e.set * HOUR };
}
// QCH: the east coast from Al Wakrah to Al Khor (and the sea off it) keeps Doha's times; anywhere else is computed for the point.
function inDohaZone(lat, lon) { return lat >= 25.10 && lat <= 25.75 && lon >= 51.30 && lon <= 51.80; }
function qatarPrayer(dayStart, lat, lon, opt) {
  const z = inDohaZone(lat, lon);
  const p = prayerTimes(dayStart, z ? DOHA_REF[0] : lat, z ? DOHA_REF[1] : lon, opt);
  p.zone = z ? 'doha' : 'local';
  return p;
}

/* ---- Moon: position, phase, rise and set ---- */
// Lunar position from the main terms of Meeus, Astronomical Algorithms ch. 47 (about 0.003 deg): RA/Dec, ecliptic longitude, parallax
const ML = [  // D M M' F, longitude (1e-6 deg), distance (m)
  [0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],
  [0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],
  [0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],
  [0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],
  [2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],
  [4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403],[0,1,-2,0,-2689,-7003],[2,0,-1,2,-2602,0],[2,-1,-2,0,2390,10056],
  [1,0,1,0,-2348,6322],[2,-2,0,0,2236,-9884],[0,1,2,0,-2120,5751],[0,2,0,0,-2069,0],[2,-2,-1,0,2048,-4950],
  [2,0,1,-2,-1773,4130],[2,0,0,2,-1595,0],[4,-1,-1,0,1215,-3958],[0,0,2,2,-1110,0],[3,0,-1,0,-892,3258],
  [2,1,1,0,-810,2616],[4,-1,-2,0,759,-1897],[0,2,-1,0,-713,-2117],[2,2,-1,0,-700,2354],[2,1,-2,0,691,0],
  [2,-1,0,-2,596,0],[4,0,1,0,549,-1423],[0,0,4,0,537,-1117],[4,-1,0,0,520,-1571],[1,0,-2,0,-487,-1739]];
const MB = [  // D M M' F, latitude (1e-6 deg)
  [0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],
  [0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],
  [2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794],[0,0,0,3,-1749],
  [0,1,-1,1,-1565],[1,0,0,1,-1491],[0,1,1,1,-1475],[0,1,1,-1,-1410],[0,1,0,-1,-1344],[1,0,0,-1,-1335],[0,0,3,1,1107],
  [4,0,0,-1,1021],[4,0,-1,1,833]];
function moonPos(jd) {
  const T = (jd - 2451545.0) / 36525, r = x => (x % 360) * D2R;
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = r(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T), M = r(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
  const Mp = r(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T), F = r(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T);
  const E = 1 - 0.002516 * T - 0.0000074 * T * T, A1 = r(119.75 + 131.849 * T), A2 = r(53.09 + 479264.290 * T), A3 = r(313.45 + 481266.484 * T);
  let sl = 3958 * Math.sin(A1) + 1962 * Math.sin(r(Lp) - F) + 318 * Math.sin(A2), sr = 0;
  let sb = -2235 * Math.sin(r(Lp)) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) + 127 * Math.sin(r(Lp) - Mp) - 115 * Math.sin(r(Lp) + Mp);
  for (const [d, m, mp, f, l, dr] of ML) { const a = d * D + m * M + mp * Mp + f * F, e = m ? E ** Math.abs(m) : 1; sl += l * e * Math.sin(a); sr += dr * e * Math.cos(a); }
  for (const [d, m, mp, f, b] of MB) sb += b * (m ? E ** Math.abs(m) : 1) * Math.sin(d * D + m * M + mp * Mp + f * F);
  const om = r(125.04452 - 1934.136261 * T);
  const lam = Lp + sl / 1e6 - 0.00478 * Math.sin(om), bet = sb / 1e6, par = Math.asin(6378.14 / (385000.56 + sr / 1000)) / D2R;
  const eps = (23.439291 - 0.0130042 * T + 0.00256 * Math.cos(om)) * D2R, l = lam * D2R, b = bet * D2R;
  const x = Math.cos(b) * Math.cos(l), y = Math.cos(eps) * Math.cos(b) * Math.sin(l) - Math.sin(eps) * Math.sin(b);
  const z = Math.sin(eps) * Math.cos(b) * Math.sin(l) + Math.cos(eps) * Math.sin(b);
  return { ra: Math.atan2(y, x) / D2R, dec: Math.asin(z) / D2R, lam: ((lam % 360) + 360) % 360, bet, par };
}
// Phase from the true elongation (moon minus sun longitude): 0 new, 90 first quarter, 180 full, 270 last quarter
function moonInfo(ms) {
  const jd = jdOf(ms), m = moonPos(jd), d = m.lam - sunPos(jd).lam;
  const elong = ((d % 360) + 360) % 360, cosPsi = Math.cos(m.bet * D2R) * Math.cos(d * D2R);
  return { illum: (1 - cosPsi) / 2, waxing: elong < 180, elong };
}
// Eight names; the four main phases each cover +-20 deg of elongation (about three nights), as Gulf moon calendars show them
function moonPhaseIdx(e) {
  const k = Math.round(e / 90);
  if (Math.abs(e - k * 90) < 20) return (k % 4) * 2;
  return e < 90 ? 1 : e < 180 ? 3 : e < 270 ? 5 : 7;
}
// Next exact main phase after ms: { t, i } with i 0 new, 1 first quarter, 2 full, 3 last quarter
function nextPhase(ms) {
  const e0 = moonInfo(ms).elong, k = Math.floor(e0 / 90) + 1, need = k * 90 - e0;
  const gone = t => (((moonInfo(t).elong - e0) % 360) + 360) % 360;
  let a = ms, b = ms + 6 * HOUR;
  while (gone(b) < need) { a = b; b += 6 * HOUR; }
  for (let i = 0; i < 16; i++) { const c = (a + b) / 2; if (gone(c) < need) a = c; else b = c; }
  return { t: b, i: k % 4 };
}
// Moonrise, moonset and the moon's upper and lower transits in the Qatar day starting at d0 (ms, or null when it has none)
function moonEvents(d0, lat, lon) {
  const out = { rise: null, set: null, up: null, lo: null }, step = 10 * 60000;
  const sl = Math.sin(lat * D2R), cl = Math.cos(lat * D2R);
  const at = ms => {
    const jd = jdOf(ms), m = moonPos(jd), T = (jd - 2451545.0) / 36525;
    const H = ((280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T + lon - m.ra) % 360 + 540) % 360 - 180;
    const alt = Math.asin(sl * Math.sin(m.dec * D2R) + cl * Math.cos(m.dec * D2R) * Math.cos(H * D2R)) / D2R;
    return { a: alt - (0.7275 * m.par - 0.5667), H };   // geocentric altitude against the moon's standard altitude
  };
  let p = at(d0);
  for (let t = d0 + step; t <= d0 + DAY; t += step) {
    const q = at(t), t1 = t - step;
    if ((p.a < 0) !== (q.a < 0)) { const ti = t1 + p.a / (p.a - q.a) * step; if (p.a < 0) out.rise = out.rise || ti; else out.set = out.set || ti; }
    if (p.H < 0 && q.H >= 0 && q.H - p.H < 90) out.up = t1 + -p.H / (q.H - p.H) * step;
    if (p.H > 90 && q.H < -90) out.lo = t1 + (180 - p.H) / (q.H + 360 - p.H) * step;
    p = q;
  }
  return out;
}

/* ---- Current strength: how far the water rises and falls in a Qatar day (sum of the changes every 30 min),
   against the strongest day of 2026 at the same port. Tidal current follows the rate of change of the level. ---- */
function dayMove(st, d0) {
  let s = 0, p = tideAt(st, d0);
  for (let t = d0 + 1800000; t <= d0 + DAY; t += 1800000) { const v = tideAt(st, t); s += Math.abs(v - p); p = v; }
  return s;
}
function currentStrength(st, d0) {
  if (!st._mvMax) {
    let mx = 0;
    for (let d = Date.UTC(2026, 0, 1) - QA_OFF; d < Date.UTC(2027, 0, 1) - QA_OFF; d += DAY) mx = Math.max(mx, dayMove(st, d));
    st._mvMax = mx;
  }
  return Math.min(1, dayMove(st, d0) / st._mvMax);
}

/* ---- Fish activity, in the manner of the solunar forecasts in fishing apps (H asked for one like Fishing Points').
   Major periods: the moon overhead or underfoot, an hour either side. Minor periods: moonrise and moonset, half an hour
   either side. The day score weighs the moon's phase (new and full best), the day's current strength, and solunar
   periods that meet sunrise or sunset. The curve through the day adds first and last light and moving water.
   An estimate, as every solunar table is. ---- */
let FA_EV = {}, FA_N = 0;
function faEvents(d, lat, lon) {
  const k = d + '|' + lat + '|' + lon;
  if (!FA_EV[k]) { if (++FA_N > 600) { FA_EV = {}; FA_N = 1; } FA_EV[k] = { m: moonEvents(d, lat, lon), s: prayerTimes(d, lat, lon) }; }
  return FA_EV[k];
}
const FA_LEVELS = [0.42, 0.58];   // score limits for low / average / high: about a third of the days of 2026 each at Doha
function fishActivity(st, d0, noCurve) {
  const MIN = 60000, maj = [], mnr = [], sun = [];
  let rise = null, set = null;
  for (const k of [-1, 0, 1]) {   // neighbours too: a transit just after midnight still lifts the last hour of the day
    const e = faEvents(d0 + k * DAY, st.lat, st.lon);
    for (const x of [e.m.up, e.m.lo]) if (x != null) maj.push(x);
    for (const x of [e.m.rise, e.m.set]) if (x != null) mnr.push(x);
    sun.push(e.s.rise, e.s.set);
    if (!k) { rise = e.s.rise; set = e.s.set; }
  }
  const moon = (1 + Math.cos(2 * moonInfo(d0 + 12 * HOUR).elong * D2R)) / 2;
  const tide = st.k ? currentStrength(st, d0) : null;
  let light = 0;
  const periods = [];
  for (const [list, kind, half, w] of [[maj, 'maj', HOUR, 1], [mnr, 'min', 30 * MIN, 0.7]]) for (const T of list) {
    if (T < d0 || T >= d0 + DAY) continue;
    let best = -1, gap = 90 * MIN;
    sun.forEach((s, i) => { if (Math.abs(T - s) < gap) { gap = Math.abs(T - s); best = i; } });
    if (best >= 0) light = Math.max(light, w * (1 - gap / (90 * MIN)));
    periods.push({ kind, c: T, a: T - half, b: T + half, sun: best < 0 ? null : best % 2 ? 'set' : 'rise' });
  }
  periods.sort((p, q) => p.a - q.a);
  const score = 0.40 * moon + 0.35 * (tide == null ? 0.7 : tide) + 0.25 * light;   // no tide table yet (Halul): a typical day's current
  const out = { score, level: score < FA_LEVELS[0] ? 0 : score < FA_LEVELS[1] ? 1 : 2, moon, tide, light, periods, rise, set };
  if (noCurve) return out;
  // activity every 10 minutes from midnight to midnight, 0..1
  const bump = (t, T, half) => { const x = Math.abs(t - T) / half; return x >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * x); };
  const N = 144, rate = [];
  let rmax = 0;
  if (st.k) for (let i = 0; i <= N; i++) {
    const t = d0 + i * 10 * MIN, r = Math.abs(tideAt(st, t + 5 * MIN) - tideAt(st, t - 5 * MIN));
    rate.push(r); if (r > rmax) rmax = r;
  }
  out.curve = [];
  for (let i = 0; i <= N; i++) {
    const t = d0 + i * 10 * MIN;
    let a = 0, b = 0, c = 0;
    for (const T of maj) a = Math.max(a, bump(t, T, 90 * MIN));
    for (const T of mnr) b = Math.max(b, 0.65 * bump(t, T, 60 * MIN));
    for (const T of sun) c = Math.max(c, 0.5 * bump(t, T, 75 * MIN));
    const f = rmax ? 0.45 * rate[i] / rmax * (0.4 + 0.6 * tide) : 0;
    out.curve.push((1 - (1 - a) * (1 - b) * (1 - c) * (1 - f)) * (0.55 + 0.45 * score));
  }
  return out;
}

/* ---- Days to go out (H asked, v1.17). For one Qatar day: which hours from two hours before sunrise to two hours after
   sunset are fit to be at sea, meaning no official marine warning and the forecast wind, gusts and waves under the
   user's limits, then a verdict. hourly: { t: [ms], wind: [kn], gust: [kn], dir: [deg], wave: [m] } (nulls allowed);
   alerts: [{ a: ms, b: ms }] marine warnings; lim: { wind: kn, wave: m }; gusts may reach 1.4 × the wind limit.
   v: 2 go (every hour fit and the worst under 80 % of the limits), 1 with care (fit but near the limits, or fit only
   part of the day: win is the longest fit stretch, at least 3 hours), 0 stay in, null with no forecast for most of the
   day; done when today's hours are already over. ---- */
const TRIP_NEAR = 0.8, TRIP_GUST = 1.4, TRIP_MIN_H = 3;
function tripDay(st, d0, hourly, alerts, lim, now) {
  const pt = prayerTimes(d0, st.lat, st.lon);
  const w0 = Math.ceil((pt.rise - 2 * HOUR) / HOUR) * HOUR, w1 = Math.floor((pt.set + 2 * HOUR) / HOUR) * HOUR;
  const a = now != null && now > w0 ? Math.ceil(now / HOUR) * HOUR : w0;
  const out = { v: null, win: null, warn: false, over: { wind: false, wave: false }, near: false, wind: null, gust: null, wave: null, dir: null, hrs: [], done: a > w1 };
  if (out.done) return out;
  const idx = new Map(hourly.t.map((t, i) => [t, i]));
  let all = 0, sx = 0, sy = 0;
  for (let t = a; t <= w1; t += HOUR) {
    all++;
    const i = idx.get(t);
    if (i == null || hourly.wind[i] == null) continue;
    const w = hourly.wind[i], g = hourly.gust ? hourly.gust[i] : null, v = hourly.wave ? hourly.wave[i] : null, dg = hourly.dir ? hourly.dir[i] : null;
    const warn = alerts.some(x => x.a <= t && t < x.b);
    const ow = w > lim.wind || (g != null && g > lim.wind * TRIP_GUST), ov = v != null && v > lim.wave;
    out.hrs.push({ t, w, g, v, d: dg, warn, ow, ov, fit: !warn && !ow && !ov });
    if (dg != null) { sx += w * Math.sin(dg * Math.PI / 180); sy += w * Math.cos(dg * Math.PI / 180); }
  }
  const H = out.hrs;
  if (H.length < all / 2) { out.hrs = []; return out; }
  const ws = H.map(h => h.w), gs = H.map(h => h.g).filter(x => x != null), vs = H.map(h => h.v).filter(x => x != null);
  out.wind = [Math.min(...ws), Math.max(...ws)];
  out.gust = gs.length ? Math.max(...gs) : null;
  out.wave = vs.length ? [Math.min(...vs), Math.max(...vs)] : null;
  out.dir = sx || sy ? (Math.atan2(sx, sy) * 180 / Math.PI + 360) % 360 : null;
  out.warn = H.some(h => h.warn); out.over.wind = H.some(h => h.ow); out.over.wave = H.some(h => h.ov);
  out.near = out.wind[1] > TRIP_NEAR * lim.wind || (out.gust != null && out.gust > TRIP_NEAR * TRIP_GUST * lim.wind) || (out.wave != null && out.wave[1] > TRIP_NEAR * lim.wave);
  // the longest run of fit hours; a run that meets a warning starts or ends at the warning's own time
  let best = null;
  for (let i = 0; i < H.length; i++) {
    if (!H[i].fit || (i && H[i - 1].fit && H[i - 1].t === H[i].t - HOUR)) continue;
    let j = i;
    while (j + 1 < H.length && H[j + 1].fit && H[j + 1].t === H[j].t + HOUR) j++;
    if (!best || j - i > best[1] - best[0]) best = [i, j];
  }
  if (best && best[1] - best[0] + 1 === H.length && !out.near) out.v = 2;
  else if (best && best[1] - best[0] + 1 === H.length) out.v = 1;
  else if (best && best[1] - best[0] + 1 >= TRIP_MIN_H) {
    out.v = 1;
    let s = H[best[0]].t, e = H[best[1]].t;
    const pre = H[best[0] - 1], post = H[best[1] + 1];
    if (pre && pre.warn && !pre.ow && !pre.ov) for (const x of alerts) if (x.b > pre.t && x.b <= s) s = Math.min(s, x.b);
    if (post && post.warn && !post.ow && !post.ov) for (const x of alerts) if (x.a >= e && x.a < post.t) e = Math.max(e, x.a);
    out.win = [s, e];
  } else out.v = 0;
  return out;
}

/* ---- Hijri date (Umm al-Qura via Intl, tabular fallback) ---- */
let HIJRI_FMT = null;
function hijriFmt() {
  if (HIJRI_FMT !== null) return HIJRI_FMT;
  HIJRI_FMT = false;
  for (const cal of ['islamic-umalqura', 'islamic-civil', 'islamic']) {
    try {
      const f = new Intl.DateTimeFormat('en-US-u-ca-' + cal + '-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
      if (f.resolvedOptions().calendar === cal) { HIJRI_FMT = f; break; }
    } catch (e) { /* try next */ }
  }
  return HIJRI_FMT;
}
function hijriTabular(y, m, d) {
  const jd = Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) + Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12)
    - Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) + d - 32075;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const hm = Math.floor((24 * l) / 709);
  return { y: 30 * n + j - 30, m: hm, d: l - Math.floor((709 * hm) / 24) };
}
// y,m,d: Qatar civil date; adj: -1/0/+1 days for local moon sighting
function hijriOf(y, m, d, adj) {
  const base = Date.UTC(y, m - 1, d, 12) + (adj || 0) * DAY;
  const f = hijriFmt();
  if (f) {
    const parts = f.formatToParts(new Date(base));
    const get = k => +(parts.find(p => p.type === k) || {}).value;
    const r = { y: get('year'), m: get('month'), d: get('day') };
    if (r.y && r.m && r.d) return r;
  }
  const g = new Date(base);
  return hijriTabular(g.getUTCFullYear(), g.getUTCMonth() + 1, g.getUTCDate());
}

/* ---- Haml / Fasad by Hijri day (Gulf fishermen's reckoning) ----
   Haml (strong current): days 12-19 and 27-4.  Fasad (weak current): 5-11 and 20-26. */
function hamlFasad(hd) {
  const P = [
    { kind: 'haml', from: 27, len: 8 }, { kind: 'fasad', from: 5, len: 7 },
    { kind: 'haml', from: 12, len: 8 }, { kind: 'fasad', from: 20, len: 7 }
  ];
  for (const p of P) {
    let i = hd - p.from;
    if (p.from === 27 && hd < 27) i = hd + 30 - 27;   // 1-4 continue the haml that began on 27
    if (i >= 0 && i < p.len) return { kind: p.kind, day: i + 1, len: p.len };
  }
  return { kind: 'haml', day: 1, len: 8 };
}

/* ---- Knot pictures ----
   A strand is a smooth curve through [x, y, depth] points (Catmull-Rom). Where two strands cross on screen, the one
   with the larger depth is drawn over the other, with a thin gap in the background colour. Each strand is cut into
   pieces halfway between its crossings, so every piece holds one crossing and the pieces can be drawn in depth order.
   A figure: { h: height (width is 320), R: { id: { c: colour key, w: width, p: points, cl: closed, f: [start free, end free] } },
   sh: [static shapes], S: [per step: { v: { id: last point shown (-1 = all, may be fractional) }, a: [arrows as [x, y] lists] }] } */
const KF_COL = { a: ['#f4b942', '#8a5a08'], b: ['#72c6f2', '#1d5b80'], r: ['#e9d6a8', '#7a663b'], r2: ['#e2775a', '#79301f'],
  w: ['#d3dce4', '#5b6875'], m: ['#aeb9c5', '#44515f'], p: ['#9c7b55', '#4c3721'] };
function kfCurve(P, upto, closed) {
  const n = P.length, out = [];
  const g = i => closed ? P[((i % n) + n) % n] : i < 0 ? P[0].map((v, k) => 2 * v - P[1][k]) : i >= n ? P[n - 1].map((v, k) => 2 * v - P[n - 2][k]) : P[i];
  const end = closed ? n : upto < 0 ? n - 1 : Math.min(upto, n - 1);
  const cr = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t;
    return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)); };
  for (let i = 0; i < end; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), last = Math.min(1, end - i);
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * last / 3));
    for (let s = 0; s < k; s++) out.push(cr(p0, p1, p2, p3, s / k * last));
    if (i + 1 >= end) out.push(cr(p0, p1, p2, p3, last));
  }
  return out.length ? out : [P[0].slice()];
}
function kfHit(p, q, r, s) {
  const dx = q[0] - p[0], dy = q[1] - p[1], ex = s[0] - r[0], ey = s[1] - r[1], d = dx * ey - dy * ex;
  if (Math.abs(d) < 1e-9) return null;
  const t = ((r[0] - p[0]) * ey - (r[1] - p[1]) * ex) / d, u = ((r[0] - p[0]) * dy - (r[1] - p[1]) * dx) / d;
  return t >= 0 && t < 1 && u >= 0 && u < 1 ? [t, u] : null;
}
function kfSvg(fig, si, label) {
  const st = fig.S[si];
  if (!st) return '';
  const f1 = v => Math.round(v * 10) / 10, ropes = [];
  for (const id in st.v) {
    const R = fig.R[id], cut = st.v[id];
    const pts = kfCurve(R.p, R.cl ? -1 : cut, R.cl);
    if (R.cl) pts.push(pts[0].slice());
    const n = R.p.length, f = R.f || [0, 0];
    ropes.push({ R, pts, cr: [], f0: !!f[0], f1: !R.cl && (!!f[1] || (cut >= 0 && cut < n - 1)) });
  }
  // crossings, with the depth of each strand there
  for (let a = 0; a < ropes.length; a++) for (let b = a; b < ropes.length; b++) {
    const A = ropes[a].pts, B = ropes[b].pts;
    for (let i = 0; i < A.length - 1; i++) {
      const p = A[i], q = A[i + 1], x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), y0 = Math.min(p[1], q[1]), y1 = Math.max(p[1], q[1]);
      for (let j = a === b ? i + 3 : 0; j < B.length - 1; j++) {
        const r = B[j], s = B[j + 1];
        if (Math.max(r[0], s[0]) < x0 || Math.min(r[0], s[0]) > x1 || Math.max(r[1], s[1]) < y0 || Math.min(r[1], s[1]) > y1) continue;
        if (a === b && ropes[a].R.cl && i === 0 && j >= A.length - 3) continue;
        const h = kfHit(p, q, r, s);
        if (!h) continue;
        ropes[a].cr.push([i + h[0], p[2] + (q[2] - p[2]) * h[0]]);
        ropes[b].cr.push([j + h[1], r[2] + (s[2] - r[2]) * h[1]]);
      }
    }
  }
  // pieces: cut halfway between crossings; each piece is drawn at the depth of its crossing
  const pieces = [];
  for (const r of ropes) {
    const c = r.cr.sort((x, y) => x[0] - y[0]), n = r.pts.length - 1;
    if (!c.length) { pieces.push({ r, a: 0, b: n, z: r.pts.reduce((s, p) => s + p[2], 0) / r.pts.length }); continue; }
    let a = 0;
    c.forEach((x, i) => { const b = i + 1 < c.length ? (x[0] + c[i + 1][0]) / 2 : n; pieces.push({ r, a, b, z: x[1] }); a = b; });
  }
  pieces.sort((x, y) => x.z - y.z);
  const at = (P, t) => { const i = Math.min(P.length - 2, Math.floor(t)), u = t - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u]; };
  // each piece is drawn four times: a gap in the background colour, the dark edge, the rope colour and a soft highlight.
  // Plain paths (not <use>) keep phones fast; the outline is written as short relative steps to keep the markup small.
  const simp = pts => { const out = [pts[0]];      // drop points that lie on the line through their neighbours
    for (let i = 1; i < pts.length - 1; i++) { const a = out[out.length - 1], b = pts[i], c = pts[i + 1], dx = c[0] - a[0], dy = c[1] - a[1];
      if (Math.abs((b[0] - a[0]) * dy - (b[1] - a[1]) * dx) > 0.12 * (Math.hypot(dx, dy) || 1)) out.push(b); }
    out.push(pts[pts.length - 1]); return out; };
  const rel = pts => { let x = Math.round(pts[0][0] * 10), y = Math.round(pts[0][1] * 10), d = `M${x / 10} ${y / 10}l`;
    for (let i = 1; i < pts.length; i++) { const nx = Math.round(pts[i][0] * 10), ny = Math.round(pts[i][1] * 10);
      d += (i > 1 ? ' ' : '') + (nx - x) / 10 + ' ' + (ny - y) / 10; x = nx; y = ny; }
    return d.replace(/(^|[ l-])0\./g, '$1.').replace(/ -/g, '-'); };
  let o = '';
  for (const sh of fig.sh || []) o += sh[0] === 'rect' ? `<rect class="kf-sh" x="${sh[1]}" y="${sh[2]}" width="${sh[3]}" height="${sh[4]}" rx="${sh[5] || 0}"/>` : `<path class="kf-sh" d="${sh[1]}"/>`;
  for (const pc of pieces) {
    const P = pc.r.pts, w = pc.r.R.w, col = KF_COL[pc.r.R.c] || KF_COL.a;
    if (P.length < 2) continue;
    const pts = [at(P, pc.a)];
    for (let i = Math.floor(pc.a) + 1; i < pc.b; i++) pts.push(P[i]);
    pts.push(at(P, pc.b));
    const d = rel(simp(pts));
    const caps = [];
    if (pc.a === 0 && pc.r.f0) caps.push(P[0]);
    if (pc.b === P.length - 1 && pc.r.f1) caps.push(P[P.length - 1]);
    const dot = (rr, cls, fill) => caps.map(c => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(rr)}"${cls ? ` class="${cls}"` : ` fill="${fill}"`}/>`).join('');
    o += `<path class="kf-gap" d="${d}" stroke-width="${f1(w + 5)}"/>${dot(w / 2 + 2.5, 'kf-dot')}`
      + `<path d="${d}" stroke="${col[1]}" stroke-width="${f1(w + 1.6)}"/>${dot(w / 2 + 0.8, '', col[1])}`
      + `<path d="${d}" stroke="${col[0]}" stroke-width="${w}"/>${dot(w / 2, '', col[0])}`
      + (w >= 4 ? `<path d="${d}" stroke="#fff" stroke-opacity=".3" stroke-width="${f1(w * 0.32)}"/>` : '');
  }
  for (const A of st.a || []) {
    const P = kfCurve(A.map(p => [p[0], p[1], 0]), -1, false), e = P[P.length - 1], b = P[Math.max(0, P.length - 4)];
    const ang = Math.atan2(e[1] - b[1], e[0] - b[0]), hd = k => [e[0] - 9 * Math.cos(ang + k), e[1] - 9 * Math.sin(ang + k)];
    o += `<path class="kf-arr" d="M${P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}"/>`
      + `<path class="kf-head" d="M${f1(e[0])} ${f1(e[1])}L${hd(0.45).map(f1).join(' ')}L${hd(-0.45).map(f1).join(' ')}Z"/>`;
  }
  return `<svg class="kf" viewBox="0 0 320 ${fig.h || 150}" role="img"${label ? ` aria-label="${String(label).replace(/"/g, '&quot;')}"` : ' aria-hidden="true"'}><g fill="none" stroke-linejoin="round">${o}</g></svg>`;
}

/* ---- Geo ---- */
const KAABA = [21.422487, 39.826206];
function bearingTo(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * D2R, p2 = lat2 * D2R, dl = (lon2 - lon1) * D2R;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) / D2R + 360) % 360;
}
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371.0088, p1 = lat1 * D2R, p2 = lat2 * D2R;
  const a = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((lon2 - lon1) * D2R / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
function toDigits(s) {
  return String(s).replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, ch => String(ch.charCodeAt(0) - 0x06F0));
}
// Parse "25.2917, 51.5345", "25 17.502 N 51 32.07 E", "25°17'30.1\"N 51°32'4\"E", Arabic digits too
function parseCoords(text) {
  let s = toDigits(text).replace(/[٫]/g, '.').replace(/[،؛;]/g, ',').replace(/ش/g, 'N').replace(/ج/g, 'S').replace(/ق/g, 'E').replace(/غ/g, 'W').trim();
  if (!s) return null;
  s = s.replace(/[°º˚]/g, ' ').replace(/[′'’]/g, ' ').replace(/[″"”]/g, ' ').replace(/\s+/g, ' ');
  const hem = s.toUpperCase().match(/[NSEW]/g) || [];
  const nums = (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  if (nums.length < 2) return null;
  let parts;
  if (nums.length === 2) parts = [[nums[0]], [nums[1]]];
  else if (nums.length === 4) parts = [nums.slice(0, 2), nums.slice(2)];
  else if (nums.length === 6) parts = [nums.slice(0, 3), nums.slice(3)];
  else return null;
  const toDec = a => {
    const sg = a[0] < 0 ? -1 : 1;
    const v = Math.abs(a[0]) + (a[1] || 0) / 60 + (a[2] || 0) / 3600;
    return sg * v;
  };
  let lat = toDec(parts[0]), lon = toDec(parts[1]);
  if (hem.length >= 2) {
    if (hem[0] === 'E' || hem[0] === 'W') { const t = lat; lat = lon; lon = t; }
    if (hem.includes('S')) lat = -Math.abs(lat);
    if (hem.includes('W')) lon = -Math.abs(lon);
  }
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return null;
  if (parts[0].slice(1).some(v => v >= 60) || parts[1].slice(1).some(v => v >= 60)) return null;
  return { lat, lon };
}
function fmtCoord(v, isLat, mode) {
  const h = isLat ? (v >= 0 ? 'N' : 'S') : (v >= 0 ? 'E' : 'W');
  const a = Math.abs(v);
  if (mode === 'dd') return v.toFixed(5);
  const deg = Math.floor(a);
  const minF = (a - deg) * 60;
  if (mode === 'ddm') {
    let m = minF.toFixed(3), dg = deg;
    if (m === '60.000') { m = '0.000'; dg += 1; }
    return `${dg}° ${m.padStart(6, '0')}′ ${h}`;
  }
  let mi = Math.floor(minF), sec = ((minF - mi) * 60).toFixed(1), dg = deg;
  if (sec === '60.0') { sec = '0.0'; mi += 1; }
  if (mi === 60) { mi = 0; dg += 1; }
  return `${dg}° ${String(mi).padStart(2, '0')}′ ${sec.padStart(4, '0')}″ ${h}`;
}
if (typeof module !== 'undefined') module.exports = { vfu, tideAt, tideExtremes, tideRange, fitTide, qParts, qMidnight, qDayStart, prayerTimes, qatarPrayer, inDohaZone, sunEvents, QCH, DOHA_REF, moonInfo, moonPos, moonPhaseIdx, nextPhase, moonEvents, dayMove, currentStrength, fishActivity, FA_LEVELS, tripDay, TRIP_NEAR, TRIP_GUST, hijriOf, hamlFasad, bearingTo, distanceKm, parseCoords, fmtCoord, KAABA, kfSvg, kfCurve, DAY, HOUR };
