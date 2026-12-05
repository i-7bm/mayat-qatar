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
  return { decl, eqt };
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

/* ---- Moon phase (low-precision Meeus) ---- */
function moonInfo(ms) {
  const T = (jdOf(ms) - 2451545.0) / 36525;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T;
  const i = 180 - D - 6.289 * Math.sin(Mp * D2R) + 2.100 * Math.sin(M * D2R)
    - 1.274 * Math.sin((2 * D - Mp) * D2R) - 0.658 * Math.sin(2 * D * D2R)
    - 0.214 * Math.sin(2 * Mp * D2R) - 0.110 * Math.sin(D * D2R);
  const illum = (1 + Math.cos(i * D2R)) / 2;
  const elong = ((D % 360) + 360) % 360;   // 0 new, 180 full
  return { illum, waxing: elong < 180, elong };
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
if (typeof module !== 'undefined') module.exports = { vfu, tideAt, tideExtremes, tideRange, fitTide, qParts, qMidnight, qDayStart, prayerTimes, qatarPrayer, inDohaZone, sunEvents, QCH, DOHA_REF, moonInfo, hijriOf, hamlFasad, bearingTo, distanceKm, parseCoords, fmtCoord, KAABA, DAY, HOUR };
