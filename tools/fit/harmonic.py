"""Small harmonic tide engine (Schureman/Pugh conventions) used for fitting.
The JS engine in the app mirrors these formulas exactly."""
import numpy as np
import datetime as dt

D2R = np.pi / 180.0

SPEED = {  # degrees per hour
    "M2": 28.9841042, "S2": 30.0, "N2": 28.4397295, "K2": 30.0821373,
    "K1": 15.0410686, "O1": 13.9430356, "P1": 14.9589314, "Q1": 13.3986609,
    "M4": 57.9682084, "MS4": 58.9841042,
}
CONS = list(SPEED.keys())

# Equilibrium amplitude ratios used to infer minor constituents
RATIO = {"N2": 0.1915, "K2": 0.2723, "P1": 0.3310, "Q1": 0.1935}

EPOCH = dt.datetime(2000, 1, 1, 12, 0, tzinfo=dt.timezone.utc)  # J2000.0


def jd_from_unix(ts):
    return np.asarray(ts, dtype=float) / 86400.0 + 2440587.5


def astro(jd):
    T = (jd - 2451545.0) / 36525.0
    s = 218.3164477 + 481267.88123421 * T
    h = 280.46646 + 36000.76983 * T
    p = 83.3532465 + 4069.0137287 * T
    N = 125.04452 - 1934.136261 * T
    frac = np.mod(jd + 0.5, 1.0)
    Th = 360.0 * frac + 180.0
    return Th, s, h, p, N


def vfu(jd):
    """Return dict cons -> (V+u in degrees, f) for array of Julian dates."""
    Th, s, h, p, N = astro(jd)
    Nr = N * D2R
    cN, c2N, c3N = np.cos(Nr), np.cos(2 * Nr), np.cos(3 * Nr)
    sN, s2N, s3N = np.sin(Nr), np.sin(2 * Nr), np.sin(3 * Nr)
    fM2 = 1.0004 - 0.0373 * cN + 0.0002 * c2N
    uM2 = -2.14 * sN
    fK1 = 1.0060 + 0.1150 * cN - 0.0088 * c2N + 0.0006 * c3N
    uK1 = -8.86 * sN + 0.68 * s2N - 0.07 * s3N
    fO1 = 1.0089 + 0.1871 * cN - 0.0147 * c2N + 0.0014 * c3N
    uO1 = 10.80 * sN - 1.34 * s2N + 0.19 * s3N
    fK2 = 1.0241 + 0.2863 * cN + 0.0083 * c2N - 0.0015 * c3N
    uK2 = -17.74 * sN + 0.68 * s2N - 0.04 * s3N
    one = np.ones_like(jd)
    M2 = 2 * Th + 2 * h - 2 * s
    S2 = 2 * Th
    N2 = 2 * Th + 2 * h - 3 * s + p
    K2 = 2 * Th + 2 * h
    K1 = Th + h + 90
    O1 = Th + h - 2 * s - 90
    P1 = Th - h - 90
    Q1 = Th + h - 3 * s + p - 90
    return {
        "M2": (M2 + uM2, fM2),
        "S2": (S2, one),
        "N2": (N2 + uM2, fM2),
        "K2": (K2 + uK2, fK2),
        "K1": (K1 + uK1, fK1),
        "O1": (O1 + uO1, fO1),
        "P1": (P1, one),
        "Q1": (Q1 + uO1, fO1),
        "M4": (2 * M2 + 2 * uM2, fM2 ** 2),
        "MS4": (M2 + S2 + uM2, fM2),
    }


def wrap180(x):
    return (np.asarray(x) + 180.0) % 360.0 - 180.0


def full_constants(p):
    """p: dict with A_/g_ for M2,S2,K1,O1 (+ optional M4, MS4).
    Returns dict cons -> (amp, phase) including inferred N2, K2, P1, Q1."""
    out = {}
    for c in ("M2", "S2", "K1", "O1", "M4", "MS4"):
        if c in p:
            out[c] = p[c]
    aM2, gM2 = p["M2"]; aS2, gS2 = p["S2"]
    aK1, gK1 = p["K1"]; aO1, gO1 = p["O1"]
    ksemi = wrap180(gS2 - gM2) / (SPEED["S2"] - SPEED["M2"])
    kdiu = wrap180(gK1 - gO1) / (SPEED["K1"] - SPEED["O1"])
    out["N2"] = (RATIO["N2"] * aM2, (gM2 + ksemi * (SPEED["N2"] - SPEED["M2"])) % 360)
    out["K2"] = (RATIO["K2"] * aS2, (gM2 + ksemi * (SPEED["K2"] - SPEED["M2"])) % 360)
    out["P1"] = (RATIO["P1"] * aK1, (gO1 + kdiu * (SPEED["P1"] - SPEED["O1"])) % 360)
    out["Q1"] = (RATIO["Q1"] * aO1, (gO1 + kdiu * (SPEED["Q1"] - SPEED["O1"])) % 360)
    return out


def height(const, unix_ts):
    jd = jd_from_unix(unix_ts)
    a = vfu(jd)
    h = np.zeros_like(jd)
    for c, (A, g) in const.items():
        ph, f = a[c]
        h = h + f * A * np.cos((ph - g) * D2R)
    return h


def extremes(const, t0, t1, step=60.0):
    """Find highs/lows between unix t0..t1. Returns list of (unix, height, 'H'/'L')."""
    ts = np.arange(t0, t1 + step, step)
    h = height(const, ts)
    d = np.diff(h)
    out = []
    for i in range(1, len(d)):
        if d[i - 1] > 0 and d[i] <= 0:
            k = 'H'
        elif d[i - 1] < 0 and d[i] >= 0:
            k = 'L'
        else:
            continue
        # parabolic refine around ts[i]
        y0, y1, y2 = h[i - 1], h[i], h[i + 1]
        den = (y0 - 2 * y1 + y2)
        off = 0.5 * (y0 - y2) / den if den != 0 else 0.0
        t = ts[i] + off * step
        out.append((t, y1 - 0.25 * (y0 - y2) * off, k))
    return out
