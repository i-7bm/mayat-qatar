import os, sys, json, datetime as dt
import numpy as np
from scipy.optimize import differential_evolution, minimize
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from harmonic import vfu, jd_from_unix, SPEED, RATIO, wrap180, full_constants
from qmd_events import CERTAIN, CHECK, STATIONS, SWAPPED, all_groups

QA = dt.timezone(dt.timedelta(hours=3))
STEP = 120.0
OFFS = np.arange(-300 * 60, 300 * 60 + STEP, STEP)  # +-5 h window, seconds


def to_unix(date, hhmm):
    y, m, d = map(int, date.split("-"))
    H, M = map(int, hhmm.split(":"))
    return dt.datetime(y, m, d, H, M, tzinfo=QA).timestamp()


def events_for(station, groups, overrides=None):
    ev = []
    for gid, (date, table) in groups.items():
        if overrides is not None:
            date = overrides.get(gid, date)
            if date is None:
                continue
        for k, hhmm in table.get(station, []):
            if gid in SWAPPED:
                k = "L" if k == "H" else "H"
            ev.append((to_unix(date, hhmm), k, gid))
    return ev


class Problem:
    def __init__(self, events, shallow=False, norm="M2"):
        self.ev = events
        self.shallow = shallow
        self.norm = norm
        obs = np.array([e[0] for e in events])
        self.isH = np.array([e[1] == "H" for e in events])
        T = obs[:, None] + OFFS[None, :]
        jd = jd_from_unix(T.ravel())
        a = vfu(jd)
        self.cons = ["M2", "S2", "N2", "K2", "K1", "O1", "P1", "Q1"] + (["M4", "MS4"] if shallow else [])
        self.S, self.C = {}, {}
        for c in self.cons:
            ph, f = a[c]
            w = SPEED[c]
            self.S[c] = (f * w * np.sin(np.radians(ph))).reshape(T.shape)
            self.C[c] = (f * w * np.cos(np.radians(ph))).reshape(T.shape)

    def unpack(self, x):
        x = np.asarray(x, dtype=float)
        a = np.abs(x)
        if self.norm == "M2":
            aM2, aK1 = 1.0, a[1]
        else:
            aM2, aK1 = a[1], 1.0
        p = {"M2": (aM2, x[3] % 360), "S2": (a[0], x[4] % 360), "K1": (aK1, x[5] % 360), "O1": (a[2], x[6] % 360)}
        if self.shallow:
            p["M4"] = (a[7], x[8] % 360); p["MS4"] = (a[9], x[10] % 360)
        return full_constants(p)

    def residuals(self, x):
        k = self.unpack(x)
        hp = np.zeros_like(self.S["M2"])
        for c in self.cons:
            A, g = k[c]
            gr = np.radians(g)
            hp -= A * (self.S[c] * np.cos(gr) - self.C[c] * np.sin(gr))
        s0, s1 = hp[:, :-1], hp[:, 1:]
        down = (s0 > 0) & (s1 <= 0)
        up = (s0 < 0) & (s1 >= 0)
        with np.errstate(divide="ignore", invalid="ignore"):
            frac = s0 / (s0 - s1)
        tc = OFFS[None, :-1] + frac * STEP
        match = np.where(self.isH[:, None], down, up)
        off = np.where(match, tc, np.nan)
        absoff = np.abs(off)
        allnan = np.all(np.isnan(off), axis=1)
        absoff[allnan] = 1e9
        idx = np.nanargmin(np.where(np.isnan(absoff), 1e9, absoff), axis=1)
        r = off[np.arange(len(idx)), idx] / 60.0
        r[allnan] = 300.0
        return r

    def cost(self, x, cap=90.0):
        r = self.residuals(x)
        return float(np.mean(np.minimum(r * r, cap * cap)))

    def bounds(self):
        b = [(0, 1.2), (0, 4.0), (0, 3.0), (0, 360), (0, 360), (0, 360), (0, 360)]
        if self.norm == "K1":
            b[1] = (0, 4.0)
        if self.shallow:
            b += [(0, 0.35), (0, 360), (0, 0.35), (0, 360)]
        return b


def fit(events, shallow=False, seed=1):
    best = None
    for norm in ("M2", "K1"):
        P = Problem(events, shallow, norm)
        res = differential_evolution(P.cost, P.bounds(), seed=seed, popsize=25, maxiter=600,
                                     tol=1e-8, polish=False, mutation=(0.5, 1.0), recombination=0.9)
        x = res.x
        # refine with tighter cap
        for cap in (60.0, 40.0, 30.0):
            r2 = minimize(lambda z: P.cost(z, cap), x, method="Nelder-Mead",
                          options={"maxiter": 6000, "xatol": 1e-4, "fatol": 1e-6})
            x = r2.x
        r = P.residuals(x)
        score = float(np.median(np.abs(r)))
        if best is None or score < best[0]:
            best = (score, norm, x, P)
    return best


def report(name, P, x):
    r = P.residuals(x)
    k = P.unpack(x)
    a = np.abs(r)
    print(f"{name:9s} n={len(r):3d} median={np.median(a):5.1f} mean={np.mean(a):5.1f} "
          f"p90={np.percentile(a, 90):5.1f} max={a.max():6.1f}  <=15min: {np.mean(a <= 15)*100:4.0f}%  <=30: {np.mean(a<=30)*100:4.0f}%")
    return r, k


if __name__ == "__main__":
    shallow = "--shallow" in sys.argv
    out = {}
    groups = all_groups()
    holdout = "--holdout" in sys.argv
    train = {k: v for k, v in groups.items() if not (holdout and v[0] >= "2026-01-01")}
    test = {k: v for k, v in groups.items() if holdout and v[0] >= "2026-01-01"}
    for st in STATIONS:
        ev = events_for(st, train)
        if len(ev) < 8:
            print(st, "too few events", len(ev)); continue
        score, norm, x, P = fit(ev, shallow)
        r, k = report(st, P, x)
        bad = [(dt.datetime.fromtimestamp(ev[i][0], QA).strftime("%Y-%m-%d %H:%M"), ev[i][1], ev[i][2], round(r[i], 1))
               for i in np.argsort(-np.abs(r))[:6] if abs(r[i]) > 20]
        if bad:
            print("   worst:", bad)
        if holdout:
            tev = events_for(st, test)
            if tev:
                TP = Problem(tev, shallow, norm)
                tr = np.abs(TP.residuals(x))
                print(f"   HOLDOUT 2026: n={len(tr)} median={np.median(tr):.1f} mean={np.mean(tr):.1f} <=20min {np.mean(tr<=20)*100:.0f}%")
        out[st] = {"norm": norm, "x": list(map(float, x)), "shallow": shallow,
                   "const": {c: [float(A), float(g % 360)] for c, (A, g) in k.items()}}
    json.dump(out, open(os.path.join(HERE, f"fit_{'sh' if shallow else 'base'}{'_ho' if holdout else ''}.json"), "w"), indent=1)
