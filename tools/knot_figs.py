"""Step pictures for the knots guide: writes data/knot_figs.json.

    python3 tools/knot_figs.py            # then python3 tools/build.py
    python3 tools/knot_figs.py --preview  # also dist/knots_preview.html, every figure on one page

Each strand is a list of [x, y, depth] points in a 320-wide box (y down; depth > 0 is nearer the viewer).
kfSvg in src/core.js draws a smooth curve through the points and, where strands cross, puts the nearer one on top.
A figure lists its strands once; each step shows some of them, cut at a point index (fractional is fine), plus arrows.
Colour keys: a = braid or main line, b = leader or mono, r / r2 = ropes, w = wire, m = metal, p = wood.
"""
import json
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAU = 2 * math.pi


def num(v):
    v = round(v, 1)
    return int(v) if v == int(v) else v       # 160 rather than 160.0 keeps the JSON small


def P(x, y, z=0):
    return [num(x), num(y), num(z)]


def rope(c, w, pts, closed=False, free=(0, 0)):
    d = {"c": c, "w": w, "p": [P(*p) for p in pts]}
    if closed:
        d["cl"] = 1
    if any(free):
        d["f"] = [int(free[0]), int(free[1])]
    return d


def helix(ax, ay, bx, by, r, turns, start=0.0, per=8, flip=False):
    """Wraps around the axis A->B (in the picture plane). Angle 0 sits on the right-hand side of the axis
    (for an axis pointing right, that is below it, since y points down); the strand comes forward (depth > 0)
    as the angle grows. flip=True wraps the other way round."""
    dx, dy = bx - ax, by - ay
    L = math.hypot(dx, dy)
    nx, ny = -dy / L, dx / L           # right-hand normal on screen (y down)
    n = max(2, int(round(turns * per)))
    out = []
    for i in range(n + 1):
        s = i / n
        a = start + TAU * turns * s
        c, z = math.cos(a), math.sin(a) * (-1 if flip else 1)
        out.append((ax + dx * s + nx * r * c, ay + dy * s + ny * r * c, r * z))
    return out


def ring(cx, cy, r, n=14, z=0.0, tilt=0.0):
    """A ring in the picture plane (tilt > 0 brings its right side forward)."""
    return [(cx + r * math.cos(TAU * i / n), cy + r * math.sin(TAU * i / n), z + tilt * math.cos(TAU * i / n)) for i in range(n)]


def doubled(center, gap):
    """A line folded in two that follows `center` (x, y, z points): out on one side, round the end, back on the other."""
    pts = [tuple(c) for c in center]
    def normal(i):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        return -dy / L, dx / L
    h = gap / 2
    out = [(x + normal(i)[0] * h, y + normal(i)[1] * h, z) for i, (x, y, z) in enumerate(pts)]
    x, y, z = pts[-1]
    nx, ny = normal(len(pts) - 1)
    tx, ty = ny, -nx                       # forward direction at the end
    for k in range(1, 6):
        a = math.pi * k / 6
        out.append((x + nx * h * math.cos(a) + tx * h * 1.2 * math.sin(a), y + ny * h * math.cos(a) + ty * h * 1.2 * math.sin(a), z))
    back = [(x - normal(i)[0] * h, y - normal(i)[1] * h, z) for i, (x, y, z) in enumerate(pts)]
    return out + back[::-1]


def arc(cx, cy, r, a0, a1, n=6, z0=0.0, z1=None, ry=None):
    """Points on a circle (angles in degrees, 0 = right, 90 = down), depth going from z0 to z1."""
    z1 = z0 if z1 is None else z1
    ry = r if ry is None else ry
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n)),
             z0 + (z1 - z0) * i / n) for i in range(n + 1)]


FIGS = {}


def fig(kid, h, ropes, steps, shapes=None):
    f = {"h": h, "R": ropes, "S": steps}
    if shapes:
        f["sh"] = shapes
    FIGS[kid] = f


def step(show, arrows=None):
    s = {"v": show}
    if arrows:
        s["a"] = [[[num(x), num(y)] for x, y in a] for a in arrows]
    return s


# ---------------------------------------------------------------- shared pieces
def hook(ex, ey, er=14, length=30):
    """Hook hanging from an eye at (ex, ey): returns (eye ring, shank and bend)."""
    eye = rope("m", 4, ring(ex, ey, er, n=16), closed=True)
    top = ey + er
    shank = rope("m", 4, [(ex, top), (ex, top + length * 0.5), (ex, top + length), (ex + 3, top + length + 13),
                          (ex + 13, top + length + 19), (ex + 24, top + length + 15), (ex + 29, top + length + 4),
                          (ex + 29, top + length - 10)], free=(0, 1))
    return eye, shank


def through_eye(ex, ey, er, y_tag, x_tag):
    """Standing line from the right at the eye's height, in through the eye from the front, round its left bar,
    back out in front and away to the right at height y_tag, ending near x_tag."""
    return [(340, ey, 3), (250, ey, 3), (150, ey, 3), (ex + er + 14, ey, 3), (ex + er * 0.4, ey, 1.5), (ex - er * 0.45, ey, -3),
            (ex - er - 5, ey + 1, -4), (ex - er - 9, ey + er * 0.55, 0), (ex - er * 0.6, ey + er * 0.75, 4),
            (ex + er * 0.3, ey + er + 6, 5), (ex + er + 14, y_tag, 5), (x_tag, y_tag, 4)]


# ---------------------------------------------------------------- Improved clinch
def clinch():
    ex, ey, er = 50, 70, 14
    eye, shank = hook(ex, ey, er)
    lead = through_eye(ex, ey, er, 100, 104) + [(116, 92, 2)]
    wraps = helix(124, ey, 236, ey, 12, 5.5, per=10)          # 5.5 turns round the standing line, ends on top
    back = [(244, 46, 4), (226, 30, 8), (160, 26, 8), (104, 30, 8), (92, 44, 8), (90, 70, 8), (89, 86, 0),
            (88, 102, -8), (87, 116, -8)]                     # back over the top, then down through the small loop
    big = [(102, 130, -10), (150, 126, -12), (166, 104, -12), (169, 70, -13), (171, 46, 0), (173, 28, 10), (175, 12, 10)]
    L = lead + wraps + back + big
    i_wr, i_bk, i_big = len(lead), len(lead) + len(wraps), len(lead) + len(wraps) + len(back)
    tw = helix(80, ey, 128, ey, 8, 5.5, per=10)
    tight = through_eye(ex, ey, er, 82, 72) + tw + [(134, 56, 4), (120, 52, 9), (86, 52, 9), (76, 58, 9), (75, 70, 8),
                                                     (74, 82, -9), (73, 98, -9)]
    n_t = len(tight) - 1
    fig("clinch", 170, {"E": eye, "K": shank, "L": rope("b", 5, L), "T": rope("b", 5, tight, free=(0, 1))}, [
        step({"E": -1, "K": -1, "L": i_wr - 1}, [[(122, 102), (136, 104), (140, 86), (132, 72)]]),
        step({"E": -1, "K": -1, "L": i_bk}, [[(252, 40), (236, 18), (150, 14), (100, 20)]]),
        step({"E": -1, "K": -1, "L": i_big}, [[(98, 136), (150, 140), (178, 116)]]),
        step({"E": -1, "K": -1, "L": -1}, [[(250, 92), (300, 92)]]),
        step({"E": -1, "K": -1, "T": -1}, [[(170, 92), (240, 92)]]),
        step({"E": -1, "K": -1, "T": n_t - 1.5}),
    ])


clinch()


def scale(pts, cx, cy, k, dx=0, dy=0):
    """scale points about (cx, cy) by k (depth too), then shift"""
    return [(cx + (x - cx) * k + dx, cy + (y - cy) * k + dy, z * k) for x, y, z in pts]


def cut(lst):
    """index of the last point of a list, for cutting a strand there"""
    return len(lst) - 1


# ---------------------------------------------------------------- Palomar
def palomar():
    ex, ey, er = 56, 66, 14
    eye, shank = hook(ex, ey, er)
    c1 = [(340, ey, 3), (250, ey, 3), (150, ey, 3), (100, ey, 3), (80, ey, 2), (ex + 4, ey, 0.5), (ex - 6, ey, -2),
          (ex - 18, ey, -3), (ex - 30, ey, -3), (ex - 40, ey, -3)]
    c2 = [(340, ey, 2), (250, ey, 2), (190, ey, 2), (160, ey, 2), (130, ey, 2), (100, ey, 2), (80, ey, 1.5), (ex + 4, ey, 0.5),
          (ex - 6, ey, -2), (ex - 16, ey + 2, -3), (32, 76, -2), (30, 92, 0), (40, 106, 2), (70, 112, 3), (110, 110, 3),
          (140, 100, 3), (156, 84, 4), (160, ey, 6), (156, 50, 4), (142, 42, 1), (128, 46, -2), (124, 58, -4), (124, ey, -6),
          (124, 80, -4), (122, 94, 3), (121, 106, 7), (119, 120, 6), (116, 132, 5)]
    fig("palomar", 170, {"E": eye, "K": shank, "A": rope("b", 4, doubled(c1, 8)), "B": rope("b", 4, doubled(c2, 8))}, [
        step({"E": -1, "K": -1, "A": -1}),
        step({"E": -1, "K": -1, "B": -1}),
        step({"E": -1, "K": -1, "B": -1}, [[(110, 144), (86, 158), (54, 156), (36, 136), (36, 104)]]),
        step({"E": -1, "K": -1, "B": -1}, [[(250, 82), (300, 82)]]),
        step({"E": -1, "K": -1, "B": 2 * len(c2) + 5 - 1 - 2.5}),     # the tag cut off just past the knot
    ])


# ---------------------------------------------------------------- Uni
def uni():
    ex, ey, er = 46, 70, 14
    eye, shank = hook(ex, ey, er)
    lead = through_eye(ex, ey, er, 86, 120) + [(180, 85, 3), (236, 84, 3), (250, 82, 3)]
    loop = [(262, 74, 4), (262, 54, 5), (248, 40, 5), (220, 34, 5), (186, 36, 5), (156, 46, 6), (140, 62, 7), (138, 78, 8),
            (140, 98, 6), (150, 108, 4)]
    wr = helix(158, 77.5, 232, 77.5, 16, 5, per=10)
    tail = [(244, 106, 2), (256, 114, 2)]
    L = lead + loop + wr + tail
    t1 = through_eye(ex, ey, er, 84, 120) + [(150, 84, 3), (166, 84, 3)] + helix(170, 77, 206, 77, 10, 5, per=10) + \
        [(214, 92, 2), (228, 100, 2)]
    t2 = through_eye(ex, ey, er, 82, 66) + helix(74, 76, 110, 76, 9, 5, per=10) + [(118, 90, 2), (130, 98, 2)]
    fig("uni", 150, {"E": eye, "K": shank, "L": rope("b", 5, L), "T": rope("b", 5, t1, free=(0, 1)), "U": rope("b", 5, t2, free=(0, 1))}, [
        step({"E": -1, "K": -1, "L": cut(lead)}, [[(256, 70), (262, 46), (222, 28), (170, 34)]]),
        step({"E": -1, "K": -1, "L": cut(lead + loop)}, [[(160, 112), (172, 104), (180, 62), (190, 60), (194, 96)]]),
        step({"E": -1, "K": -1, "L": -1}),
        step({"E": -1, "K": -1, "T": -1}, [[(234, 104), (266, 120)]]),
        step({"E": -1, "K": -1, "U": -1}, [[(230, 58), (290, 58)]]),
        step({"E": -1, "K": -1, "U": len(t2) - 2.6}),
    ])


# ---------------------------------------------------------------- Double uni
def dbluni():
    A0 = [(-10, 62, 0), (100, 62, 0), (200, 62, 0), (250, 62, 0)]
    B0 = [(330, 80, 0), (220, 80, 0), (120, 80, 0), (70, 80, 0)]
    loop = [(266, 70, 3), (268, 92, 4), (254, 108, 4), (226, 112, 4), (196, 104, 5), (182, 88, 6), (180, 70, 7), (186, 50, 6), (198, 42, 5)]
    wr = helix(204, 71, 252, 71, 16, 4, start=math.pi, per=10)
    A = A0 + loop + wr + [(262, 46, 2), (272, 40, 2)]
    def tightA(x1):        # uni of line A tied round line B, its turns ending at x1 (going left)
        return [(-10, 62, 0), (x1 - 60, 62, 0), (x1 + 6, 62, 0), (x1 + 16, 70, 2), (x1 + 10, 86, 2)] + \
            helix(x1, 71, x1 - 34, 71, 11, 4, per=10, flip=True) + [(x1 - 42, 86, 2), (x1 - 50, 94, 2)]
    def tightB(x0):        # mirror for line B, its turns starting at x0 (going right)
        return [(330, 80, 0), (x0 + 60, 80, 0), (x0 - 6, 80, 0), (x0 - 16, 72, 2), (x0 - 10, 56, 2)] + \
            helix(x0, 71, x0 + 34, 71, 11, 4, per=10) + [(x0 + 42, 56, 2), (x0 + 50, 48, 2)]
    tA, tB = tightA(256), tightB(64)
    cA, cB = tightA(196), tightB(124)
    fig("dbluni", 150, {"A": rope("a", 5, A, free=(0, 1)), "B": rope("b", 5, B0, free=(0, 1)),
                        "TA": rope("a", 5, tA, free=(0, 1)), "TB": rope("b", 5, tB, free=(0, 1)),
                        "CA": rope("a", 5, cA[:-1], free=(0, 1)), "CB": rope("b", 5, cB[:-1], free=(0, 1))}, [
        step({"A": cut(A0), "B": -1}),
        step({"A": cut(A0 + loop), "B": -1}, [[(206, 38), (214, 60), (222, 92), (232, 60)]]),
        step({"A": -1, "B": -1}),
        step({"TA": -1, "B": -1}, [[(206, 104), (180, 116)]]),
        step({"TA": -1, "TB": -1}),
        step({"CA": -1, "CB": -1}, [[(70, 48), (16, 48)], [(250, 96), (304, 96)]]),
    ])


# ---------------------------------------------------------------- Bowline
def bowline():
    S = [(160, -12, 0), (160, 20, 0), (160, 46, 0), (161, 62, 0), (168, 80, 0), (184, 96, 0), (192, 118, 0), (184, 140, 0),
         (162, 150, 0), (138, 144, 0), (124, 126, 0), (126, 104, 0), (140, 88, 1), (162, 74, 4), (180, 66, 3), (202, 68, 2),
         (228, 92, 1), (238, 132, 0), (224, 172, 0), (182, 190, 0), (130, 186, 0), (100, 162, 0), (96, 130, 0), (104, 110, 0)]
    up = [(104, 132, -2), (116, 152, -3), (136, 160, -4), (148, 154, -4), (148, 136, 0), (148, 114, 3), (148, 92, 6),
          (148, 72, 6), (150, 56, 5)]
    rnd = [(156, 46, -5), (168, 42, -5), (178, 48, -2), (182, 58, 0)]
    down = [(182, 68, 6), (174, 88, 6), (166, 106, 4), (160, 128, 0), (158, 146, -4), (158, 162, -4), (158, 178, 0)]
    R = S + up + rnd + down
    fig("bowline", 200, {"R": rope("r", 7, R)}, [
        step({"R": cut(S)}, [[(100, 122), (110, 150), (140, 166), (150, 136)]]),
        step({"R": cut(S + up)}, [[(144, 52), (156, 36), (176, 38), (188, 54)]]),
        step({"R": cut(S + up + rnd)}, [[(190, 64), (180, 92), (168, 120)]]),
        step({"R": -1}),
        step({"R": -1}, [[(180, 32), (180, 4)], [(130, 170), (130, 198)]]),
        step({"R": -1}),
    ])


# ---------------------------------------------------------------- Clove hitch (on a rail)
def clove():
    rail = rope("m", 22, [(-20, 60, 0), (150, 60, 0), (340, 60, 0)])
    R = [(80, 178, 2), (92, 140, 3), (102, 104, 4), (108, 80, 6), (110, 60, 12), (108, 42, 4), (100, 46, -8), (96, 60, -12),
         (94, 78, -8), (96, 92, 0), (110, 96, 8), (130, 86, 8), (150, 76, 10), (156, 60, 12), (154, 42, 4), (146, 46, -8),
         (142, 60, -12), (140, 78, -8), (144, 92, -6), (156, 110, 0), (170, 140, 0), (184, 178, 0)]
    fig("clove", 170, {"M": rail, "R": rope("r", 9, R)}, [
        step({"M": -1, "R": 9}, [[(98, 102), (122, 98), (146, 82)]]),
        step({"M": -1, "R": 18}, [[(150, 96), (160, 116), (176, 132)]]),
        step({"M": -1, "R": -1}),
        step({"M": -1, "R": -1}, [[(64, 140), (52, 168)], [(200, 136), (212, 164)]]),
    ])


# ---------------------------------------------------------------- Figure-eight stopper
def eight():
    R = [(340, 84, 0), (260, 84, 0), (210, 84, 0), (180, 82, 0), (156, 76, 0), (140, 62, 0), (140, 44, 0), (156, 32, 0),
         (176, 34, 0), (188, 48, 2), (188, 66, 4), (186, 84, 5), (182, 102, 3), (190, 114, 0), (206, 114, -3), (214, 100, -5),
         (214, 84, -6), (208, 68, 0), (196, 60, 6), (184, 60, 6), (172, 64, 4), (168, 80, -4), (166, 100, -3), (164, 120, 0)]
    R = scale(R, 178, 76, 1.45, dx=-12, dy=4)
    k = lambda pts: [(178 + (x - 178) * 1.45 - 12, 76 + (y - 76) * 1.45 + 4) for x, y in pts]
    fig("eight", 170, {"R": rope("r", 8, R)}, [
        step({"R": 12}, [k([(192, 116), (212, 110), (218, 88)])]),
        step({"R": 17}, [k([(204, 56), (180, 56), (170, 84)])]),
        step({"R": -1}),
        step({"R": -1}, [k([(232, 70), (250, 70)])[0:1] + [(318, 70)], k([(176, 120), (178, 138)])]),
    ])


# ---------------------------------------------------------------- Round turn and two half hitches (on a rail)
def roundturn():
    rail = rope("m", 22, [(-20, 40, 0), (150, 40, 0), (340, 40, 0)])
    rt = [(110, 178, 2), (110, 130, 3), (112, 90, 4), (116, 62, 6), (120, 40, 12), (118, 22, 4), (108, 26, -8), (104, 40, -12),
          (104, 56, -8), (112, 66, 0), (132, 62, 8), (144, 40, 12), (142, 22, 4), (132, 26, -8), (128, 40, -12), (130, 58, -8),
          (146, 70, 0), (164, 76, 2)]
    h1 = [(160, 88, 3), (134, 98, 4), (111, 104, -8), (92, 106, -2), (88, 118, 3), (111, 122, 8), (134, 118, 5), (146, 106, -4),
          (164, 106, 0)]
    h2 = [(160, 122, 3), (136, 132, 4), (110, 138, -8), (92, 140, -2), (88, 152, 3), (110, 156, 8), (134, 152, 5),
          (146, 140, -4), (166, 142, 0), (180, 166, 0)]
    R = rt + h1 + h2
    fig("roundturn", 170, {"M": rail, "R": rope("r", 8, R)}, [
        step({"M": -1, "R": cut(rt)}, [[(170, 86), (140, 100), (112, 104)]]),
        step({"M": -1, "R": cut(rt + h1)}, [[(170, 118), (140, 134), (110, 140)]]),
        step({"M": -1, "R": -1}),
        step({"M": -1, "R": -1}, [[(196, 156), (196, 92)], [(78, 112), (78, 164)]]),
    ])


# ---------------------------------------------------------------- Cleat hitch (seen from above)
def cleat():
    bar = rope("m", 14, [(90, 84, 0), (160, 84, 0), (230, 84, 0)], free=(1, 1))
    turn = [(-10, 150, 2), (60, 132, 2), (130, 116, 2), (196, 108, 2), (222, 102, 1), (232, 92, -6), (232, 76, -6), (220, 62, -2),
            (190, 56, 1), (160, 54, 1), (126, 56, 1), (100, 62, -2), (88, 76, -6), (88, 92, -6), (100, 106, -2), (118, 108, 2)]
    eight1 = [(134, 100, 4), (160, 84, 10), (190, 66, 4), (214, 58, 0), (228, 66, -6), (230, 84, -7), (224, 100, -4), (206, 108, 0),
              (186, 100, 5), (160, 84, 12), (132, 66, 5), (110, 60, 0)]
    lock = [(96, 64, -6), (92, 84, -8), (98, 102, -4), (112, 104, 2), (126, 96, 8), (132, 84, 4), (140, 76, -2), (156, 74, -1),
            (176, 80, 0)]
    R = turn + eight1 + lock
    fig("cleat", 170, {"C": bar, "R": rope("r", 8, R)}, [
        step({"C": -1, "R": cut(turn)}, [[(130, 104), (158, 86), (196, 64)]]),
        step({"C": -1, "R": cut(turn + eight1)}),
        step({"C": -1, "R": cut(turn + eight1)}, [[(104, 56), (90, 66), (92, 100), (110, 106)]]),
        step({"C": -1, "R": -1}),
        step({"C": -1, "R": -1}, [[(40, 150), (6, 160)]]),
    ], shapes=[["rect", 136, 70, 48, 28, 8]])


# ---------------------------------------------------------------- Sheet bend
def sheet():
    B = [(-10, 62, 0), (60, 62, 0), (120, 62, 0), (160, 62, 0), (176, 64, 0), (188, 74, 0), (190, 86, 0), (184, 96, 0), (170, 102, 0),
         (130, 102, 0), (90, 102, 0), (54, 102, 0)]
    T = [(330, 154, -2), (250, 144, -3), (190, 132, -4), (160, 116, -5), (152, 102, -6), (150, 88, 3), (150, 72, 6), (150, 62, 7),
         (154, 48, 5), (166, 40, 2), (182, 42, 0), (190, 54, -6), (192, 70, -8), (194, 88, -8), (188, 104, -7), (178, 118, -3),
         (164, 122, 2), (158, 112, 6), (156, 102, 7), (146, 92, -3), (132, 88, -1), (110, 84, 0), (82, 82, 0)]
    fig("sheet", 170, {"B": rope("r", 10, B, free=(0, 1)), "T": rope("r2", 7, T)}, [
        step({"B": -1, "T": 2}, [[(178, 124), (156, 108), (150, 80)]]),
        step({"B": -1, "T": 8}, [[(170, 34), (200, 48), (202, 100), (184, 120)]]),
        step({"B": -1, "T": 16}, [[(160, 108), (146, 92), (118, 86)]]),
        step({"B": -1, "T": -1}),
        None,
        step({"B": -1, "T": -1}, [[(30, 50), (2, 50)], [(250, 156), (300, 166)]]),
    ])


def weave(x0, x1, yc, r, n, side=1, pat="FBBF"):
    """FG-style weave: n half passes from one side of the axis y=yc to the other between x0 and x1;
    pat says which passes cross in front (F) or behind (B)."""
    pts, dx = [], (x1 - x0) / n
    for i in range(n):
        xa = x0 + dx * i
        if i == 0:
            pts.append((xa, yc + side * r, 0))
        pts.append((xa + dx / 2, yc, r if pat[i % len(pat)] == "F" else -r))
        side = -side
        pts.append((xa + dx, yc + side * r, 0))
    return pts


def twist(y0, y1, xc, r, turns, phase, per=10):
    """one strand of a two-strand twist along a vertical axis x=xc, from y0 to y1"""
    n = max(2, int(turns * per))
    out = []
    for i in range(n + 1):
        s = i / n
        y = y0 + (y1 - y0) * s
        th = TAU * turns * (y - min(y0, y1)) / abs(y1 - y0) + phase
        out.append((xc + r * math.cos(th), y, r * math.sin(th)))
    return out


def twist_h(x0, x1, yc, r, turns, phase, per=10):
    """one strand of a two-strand twist along a horizontal axis y=yc"""
    n = max(2, int(turns * per))
    out = []
    for i in range(n + 1):
        s = i / n
        x = x0 + (x1 - x0) * s
        th = TAU * turns * (x - min(x0, x1)) / abs(x1 - x0) + phase
        out.append((x, yc + r * math.cos(th), r * math.sin(th)))
    return out


# ---------------------------------------------------------------- FG
def fg():
    braid = rope("a", 4, [(-10, 70, 0), (160, 70, 0), (330, 70, 0)])
    lead_up = [(196, 182, 4), (198, 130, 4), (200, 96, 4)]
    w1 = weave(200, 168, 70, 13, 4, side=1)
    w2 = weave(200, 104, 70, 13, 12, side=1)
    L1 = lead_up + w1 + [(162, 54, 0), (150, 40, 0)]
    L2 = lead_up + w2 + [(98, 54, 0), (88, 40, 0)]
    # finished: leader from the right, braid weave on it, braid hitches toward the rod on the left
    leader = [(330, 84, 0), (250, 84, 0), (180, 84, 0), (120, 84, 0), (104, 84, 0)]
    main = [(-10, 80, 1), (60, 80, 1), (106, 81, 1), (130, 84, -9), (200, 84, -9), (252, 84, -9), (262, 84, 0)]
    wv = weave(262, 142, 84, 8, 14, side=-1)
    hh = helix(136, 82, 112, 82, 8, 2, per=10, flip=True)
    hb = helix(104, 80, 64, 80, 6, 4, per=10, flip=True)
    B5 = main + wv + hh + [(106, 92, 2)]
    B8 = main + wv + hh + hb + [(58, 88, 2)]
    fig("fg", 170, {"BR": braid, "L1": rope("b", 5, L1, free=(0, 1)), "L2": rope("b", 5, L2, free=(0, 1)),
                    "LD": rope("b", 6, leader, free=(0, 1)), "LT": rope("b", 6, leader[:3] + [(150, 84, 0), (134, 84, 0)], free=(0, 1)),
                    "B5": rope("a", 4, B5, free=(0, 1)), "B8": rope("a", 4, B8, free=(0, 1)),
                    "X": rope("b", 5, [(196, 182, 4), (198, 120, 4), (200, 70, 4), (202, 30, 4), (203, 12, 4)], free=(0, 1))}, [
        step({"BR": -1}, [[(70, 52), (14, 52)], [(250, 52), (306, 52)]]),
        step({"BR": -1, "X": -1}),
        step({"BR": -1, "L1": -1}, [[(146, 36), (128, 52), (128, 90)]]),
        step({"BR": -1, "L2": -1}),
        step({"LD": -1, "B5": -1}),
        step({"LD": -1, "B5": -1}, [[(270, 106), (316, 106)], [(60, 62), (14, 62)]]),
        step({"LT": -1, "B5": -1}),
        step({"LT": -1, "B8": -1}),
    ])


# ---------------------------------------------------------------- Albright
def albright():
    lead = [(330, 62, 0), (250, 62, 0), (150, 62, 0), (112, 62, 0), (98, 66, 0), (94, 75, 0), (98, 84, 0), (112, 88, 0), (150, 88, 0),
            (176, 88, 0)]
    thin_in = [(-10, 75, 0), (40, 75, 0), (72, 75, 0), (86, 75, -3), (96, 75, -5), (112, 75, -1), (150, 75, 0), (186, 75, 0),
               (198, 75, 0)]
    wr = helix(190, 75, 124, 75, 19, 6, start=math.pi * 0.5, per=10)
    out = [(116, 70, -5), (102, 73, -6), (94, 77, -6), (80, 84, 0), (62, 92, 0)]
    T = thin_in + wr + out
    fig("albright", 150, {"L": rope("b", 6, lead, free=(0, 1)), "T": rope("a", 4, T, free=(0, 1))}, [
        step({"L": -1, "T": 1.6}, [[(48, 60), (80, 60), (110, 74)]]),
        step({"L": -1, "T": cut(thin_in)}, [[(204, 70), (206, 50), (190, 46)]]),
        step({"L": -1, "T": cut(thin_in + wr)}, [[(118, 60), (100, 66), (84, 82)]]),
        step({"L": -1, "T": -1}),
        step({"L": -1, "T": -1}, [[(260, 50), (306, 50)], [(50, 60), (6, 60)]]),
        step({"L": len(lead) - 1.7, "T": len(T) - 2.6}),
    ])


# ---------------------------------------------------------------- Bimini twist
def bimini():
    open_loop = [(330, 52, 0), (220, 54, 0), (120, 56, 0), (52, 58, 0), (30, 64, 0), (24, 76, 0), (30, 88, 0), (52, 92, 0),
                 (120, 94, 0), (220, 96, 0), (300, 98, 0)]
    def twisted(x0, x1, turns, legs):
        A = twist_h(x0, x1, 76, 5, turns, 0)          # strand from the loop's top leg
        Bs = twist_h(x0, x1, 76, 5, turns, math.pi)  # strand from the loop's bottom leg
        main = [(330, legs[0], 0), (290, legs[0] + 4, 0), (x1 + 16, 70, 0)]
        loop = [(x0 - 12, 66, 0), (70, 58, 0), (40, 58, 0), (24, 70, 0), (24, 82, 0), (40, 94, 0), (70, 94, 0), (x0 - 12, 86, 0)]
        tail = [(x1 + 16, 82, 0), (290, legs[1] - 4, 0), (320, legs[1], 0)]
        return main + A[::-1] + loop + Bs + tail
    T2 = twisted(110, 250, 7, (52, 100))
    T3 = twisted(150, 246, 9, (40, 112))
    # tag rolls back over the twists (outer wraps), then hitches at the loop's base
    base = [(330, 40, 0), (290, 46, 0), (262, 70, 0)] + twist_h(246, 150, 76, 5, 9, 0) + \
        [(138, 66, 0), (70, 58, 0), (40, 58, 0), (24, 70, 0), (24, 82, 0), (40, 94, 0), (70, 94, 0), (138, 86, 0)] + twist_h(150, 246, 76, 5, 9, math.pi)
    roll_half = helix(250, 76, 196, 76, 10, 5, start=math.pi * 0.5, per=10)
    roll_full = helix(250, 76, 152, 76, 10, 9, start=math.pi * 0.5, per=10)
    hitch = [(146, 64, 2), (140, 52, 4), (132, 56, -4), (134, 66, -5), (142, 70, 3)]
    lock = helix(140, 76, 118, 76, 14, 3, start=math.pi * 0.5, per=10, flip=True) + [(112, 80, -4), (124, 82, -6), (138, 96, 0)]
    R4 = base + [(262, 82, 0)] + roll_half
    R5 = base + [(262, 82, 0)] + roll_full + hitch
    R6 = R5 + lock
    fig("bimini", 150, {"O": rope("a", 4, open_loop, free=(0, 1)), "T2": rope("a", 4, T2, free=(0, 1)), "T3": rope("a", 4, T3, free=(0, 1)),
                        "R4": rope("a", 4, R4, free=(0, 1)), "R5": rope("a", 4, R5, free=(0, 1)), "R6": rope("a", 4, R6, free=(0, 1))}, [
        step({"O": -1}),
        step({"T2": -1}, [[(22, 40), (8, 58), (8, 94), (22, 112)]]),
        step({"T3": -1}, [[(300, 30), (318, 18)], [(300, 124), (318, 138)], [(40, 44), (12, 44)]]),
        step({"R4": -1}, [[(192, 104), (160, 104)]]),
        step({"R5": -1}),
        step({"R6": -1}),
        step({"R6": -1}, [[(60, 30), (40, 50)]]),
    ])


# ---------------------------------------------------------------- Haywire twist
def haywire():
    ring_ = rope("m", 4, ring(52, 70, 12, n=16), closed=True)
    body = rope("m", 9, [(40, 70, -1), (24, 70, -1), (6, 70, -1)], free=(0, 1))
    thru = [(340, 64, 3), (200, 64, 3), (90, 64, 3), (66, 64, 2), (52, 66, 0), (44, 68, -3), (37, 70, -4), (34, 78, 0), (40, 86, 3),
            (52, 84, 4), (66, 78, 4)]
    W1 = thru + [(100, 76, 3), (150, 76, 3)]
    A = twist_h(72, 132, 71, 7, 3, 0)
    Bs = twist_h(72, 132, 71, 7, 3, math.pi)
    W2main = [(340, 64, 3), (200, 64, 3), (150, 64, 3), (138, 66, 2)] + A[::-1] + [(64, 66, 2), (52, 66, 0), (44, 68, -3), (37, 70, -4),
                                                                                    (34, 78, 0), (40, 86, 3), (54, 82, 4), (66, 76, 3)] + Bs
    W2 = W2main + [(146, 80, 3), (166, 82, 3)]
    barrel = helix(140, 64, 162, 64, 4, 5, start=0, per=10)
    W3 = W2main + [(138, 76, 2)] + barrel + [(166, 74, 2), (166, 96, 2)]
    W4 = W2main + [(138, 76, 2)] + barrel + [(166, 74, 2), (166, 94, 2), (170, 100, 2), (190, 100, 2)]
    K = 1.35
    sc = lambda pts: scale(pts, 20, 70, K, dx=-6, dy=4)
    sa = lambda pts: [(20 + (x - 20) * K - 6, 70 + (y - 70) * K + 4) for x, y in pts]
    ring_["p"] = [P(*q) for q in sc([tuple(v) for v in ring_["p"]])]
    body["p"] = [P(*q) for q in sc([tuple(v) for v in body["p"]])]
    fig("haywire", 150, {"RG": ring_, "BD": body, "W1": rope("w", 4, sc(W1), free=(0, 1)), "W2": rope("w", 4, sc(W2), free=(0, 1)),
                         "W3": rope("w", 4, sc(W3), free=(0, 1)), "W4": rope("w", 4, sc(W4), free=(0, 1))}, [
        step({"BD": -1, "RG": -1, "W1": -1}),
        step({"BD": -1, "RG": -1, "W2": -1}, [sa([(100, 100), (120, 106), (132, 96)])]),
        step({"BD": -1, "RG": -1, "W3": -1}),
        step({"BD": -1, "RG": -1, "W4": -1}, [sa([(200, 112), (212, 92), (200, 74)])]),
    ])


# ---------------------------------------------------------------- Non-slip loop
LURE = "M14 74C24 58 52 56 70 66 74 70 74 78 70 82 52 92 24 90 14 74ZM14 74L4 64 6 74 4 84Z"


def loop():
    eye = rope("m", 3, ring(80, 74, 7, n=12), closed=True)
    ovh = [(340, 70, 0), (260, 70, 0), (212, 70, 0), (196, 70, 3), (176, 70, 0), (158, 62, -2), (150, 46, 0), (162, 30, 2),
           (184, 30, 2), (198, 42, 1), (198, 58, -1), (192, 70, -3), (182, 84, 0), (168, 82, 2), (162, 68, 5), (158, 54, 0),
           (152, 40, -5), (140, 32, -3), (118, 38, 0), (100, 56, 0), (88, 70, 1)]
    back = [(80, 74, -1), (73, 76, -3), (68, 82, 0), (72, 90, 3), (86, 88, 4), (110, 84, 3), (132, 76, 3), (150, 62, 6), (166, 52, 0),
            (184, 50, -4), (200, 50, -5), (214, 54, -2), (220, 61, 0)]
    wr = helix(222, 70, 262, 70, 9, 4, start=math.pi, per=10)
    tuck = [(262, 61, 0), (256, 46, 3), (232, 38, 4), (210, 42, 6), (198, 50, 7), (186, 56, 0), (176, 64, -5), (166, 80, -5),
            (156, 98, -3), (150, 112, 0)]
    R = ovh + back + wr + tuck
    fig("loop", 150, {"E": eye, "R": rope("b", 4.5, R, free=(0, 1))}, [
        step({"E": -1, "R": cut(ovh)}, [[(92, 82), (84, 96), (100, 100)]]),
        step({"E": -1, "R": cut(ovh + back)}, [[(226, 46), (236, 84), (248, 60)]]),
        step({"E": -1, "R": cut(ovh + back + wr)}, [[(266, 54), (240, 30), (204, 40)]]),
        step({"E": -1, "R": -1}),
        step({"E": -1, "R": -1}, [[(280, 84), (318, 84)]]),
        step({"E": -1, "R": len(R) - 2.7}),
    ], shapes=[["path", LURE]])


# ---------------------------------------------------------------- Snell
def snell():
    eye = rope("m", 4, ring(262, 60, 9, n=14), closed=True)
    shank = rope("m", 4, [(253, 62, 0), (232, 66, 0), (170, 66, 0), (104, 66, 0), (84, 74, 0), (74, 92, 0), (80, 110, 0), (98, 118, 0),
                          (114, 108, 0), (116, 90, 0)], free=(0, 1))
    thru = [(340, 50, 3), (300, 52, 3), (276, 56, 2), (262, 60, 0), (254, 62, -3), (246, 70, 1), (232, 76, 2), (180, 76, 2), (120, 76, 2),
            (110, 76, 2)]
    loopb = [(100, 82, 2), (98, 98, 2), (110, 106, 2), (160, 104, 2), (220, 102, 2), (238, 98, 2)]
    wr = helix(236, 72, 152, 72, 15, 7, start=math.pi, per=10)
    tail = [(146, 92, 2), (136, 100, 2)]
    R = thru + loopb + wr + tail
    tw = helix(248, 70, 206, 70, 9, 7, start=math.pi, per=10)
    tight = [(340, 50, 3), (300, 52, 3), (276, 56, 2), (262, 60, 0), (254, 62, -3), (250, 70, 1)] + tw + [(200, 80, 2), (192, 88, 2)]
    fig("snell", 150, {"E": eye, "K": shank, "R": rope("b", 4.5, R, free=(0, 1)), "T": rope("b", 4.5, tight, free=(0, 1))}, [
        step({"E": -1, "K": -1, "R": cut(thru)}),
        step({"E": -1, "K": -1, "R": cut(thru + loopb)}, [[(232, 110), (218, 120), (204, 84)]]),
        step({"E": -1, "K": -1, "R": -1}),
        step({"E": -1, "K": -1, "R": -1}, [[(132, 106), (110, 124)]]),
        step({"E": -1, "K": -1, "T": -1}, [[(290, 36), (326, 30)]]),
        step({"E": -1, "K": -1, "T": len(tight) - 1.7}),
    ])


# ---------------------------------------------------------------- Dropper loop
def dropper():
    L1 = [(-10, 50, 0), (80, 50, 0), (120, 50, 0), (150, 50, 0), (168, 62, 0), (174, 92, 0), (164, 122, 0), (140, 130, 0),
          (118, 122, 0), (108, 94, 0), (114, 66, 0), (134, 50, 3), (156, 42, 2), (180, 44, 1), (220, 50, 0), (330, 50, 0)]
    up_t1 = twist(46, 72, 160, 6, 2.5, 0)
    lo_t1 = twist(90, 112, 160, 6, 2.5, 0)
    leg1 = [(-10, 40, 0), (80, 40, 0), (140, 40, 0), (154, 42, 0)] + up_t1 + [(150, 78, 0), (150, 86, 0)] + lo_t1 + \
        [(152, 118, 0), (146, 136, 0), (160, 150, 0), (174, 136, 0), (168, 118, 0)]
    up_t2 = twist(72, 46, 160, 6, 2.5, math.pi)
    lo_t2 = twist(112, 90, 160, 6, 2.5, math.pi)
    T = leg1 + lo_t2 + [(170, 86, 0), (170, 78, 0)] + up_t2 + [(166, 42, 0), (180, 40, 0), (240, 40, 0), (330, 40, 0)]
    line = rope("a", 4.5, [(-10, 56, 0), (160, 56, 0), (330, 56, 0)])
    wl = helix(126, 56, 152, 56, 6, 3, per=10)
    wr2 = helix(168, 56, 194, 56, 6, 3, per=10)
    dl = [(122, 50, -2)] + wl + [(156, 64, 1), (152, 90, 2), (148, 110, 2), (160, 122, 2), (172, 110, 2), (168, 90, 2), (164, 64, 1)] + wr2 + [(198, 62, -2)]
    hk_shank = hook(160, 125, 6, 16)[1]
    hk_eye = rope("m", 4, ring(160, 125, 6, n=16, tilt=6), closed=True)
    fig("dropper", 170, {"L1": rope("a", 4.5, L1), "T": rope("a", 4.5, T), "LN": line, "DL": rope("a", 4.5, dl, free=(0, 1)),
                         "HE": hk_eye, "HK": hk_shank}, [
        step({"L1": -1}),
        step({"T": -1}),
        step({"T": -1}, [[(160, 156), (184, 150), (182, 96), (164, 82)]]),
        step({"T": -1}, [[(60, 26), (14, 26)], [(260, 26), (306, 26)]]),
        step({"LN": -1, "DL": -1}, [[(60, 40), (14, 40)], [(260, 40), (306, 40)]]),
        step({"LN": -1, "DL": -1, "HE": -1, "HK": -1}),
    ])


# ---------------------------------------------------------------- Perfection loop
def perfection():
    l1 = [(340, 70, 0), (260, 70, 0), (190, 70, 0), (150, 70, 0), (128, 74, 0), (116, 90, 0), (124, 106, 0), (142, 108, 0), (154, 96, 0),
          (152, 80, -3), (150, 70, -4), (150, 56, -2), (152, 44, 0)]
    l2 = [(166, 44, 2), (178, 60, 4), (176, 86, 5), (162, 108, 5), (138, 118, 5), (112, 110, 5), (102, 90, 5), (108, 70, 4), (120, 60, 4)]
    th = [(130, 66, 2.5), (136, 90, 2.5), (140, 118, 2.5), (142, 132, 2)]
    R = scale(l1 + l2 + th, 140, 84, 1.3)
    k = lambda pts: [(140 + (x - 140) * 1.3, 84 + (y - 84) * 1.3) for x, y in pts]
    fin = [(340, 70, 0), (240, 70, 0), (170, 70, 0), (150, 70, 2), (136, 64, 4), (124, 58, 2), (100, 54, 0), (60, 52, 0), (34, 62, 0),
           (32, 80, 0), (54, 90, 0), (96, 88, 0), (124, 80, 0), (140, 72, -3), (150, 76, 0), (146, 88, 2), (138, 98, 2)]
    fig("perfection", 150, {"R": rope("b", 4.5, R, free=(0, 1)), "F": rope("b", 4.5, fin, free=(0, 1))}, [
        step({"R": cut(l1)}, [k([(158, 40), (182, 52), (184, 90)])]),
        step({"R": cut(l1 + l2)}, [k([(126, 56), (134, 86), (140, 116)])]),
        step({"R": -1}),
        step({"R": -1}, [k([(104, 98), (84, 92), (60, 86)])]),
        step({"F": -1}, [[(250, 56), (300, 56)]]),
        step({"F": len(fin) - 1.7}),
    ])


# ---------------------------------------------------------------- Arbor knot
def arbor():
    core = rope("m", 26, [(90, 30, 0), (90, 85, 0), (90, 140, 0)])
    wrap = [(340, 80, 0), (240, 80, 0), (150, 80, 0), (112, 80, 4), (90, 84, 16), (72, 88, 4), (68, 96, -4), (90, 100, -16),
            (112, 104, -4), (124, 102, 0), (150, 98, 1), (170, 98, 1)]
    ovh = [(184, 98, 2), (194, 88, 4), (194, 74, 2), (184, 66, -3), (172, 72, -4), (168, 84, -2), (176, 92, 4), (188, 104, 0),
           (204, 110, 0)]
    stop = [(220, 112, 0), (232, 104, 2), (228, 96, 0), (220, 100, -2), (224, 112, 2), (234, 120, 0)]
    R = wrap + ovh + stop
    tight_x = -70
    T = wrap[:3] + [(140, 80, 2), (112, 80, 4), (90, 84, 16), (72, 88, 4), (68, 96, -4), (90, 100, -16), (112, 104, -4), (118, 98, 0)] + \
        [(x + tight_x, y, z) for x, y, z in ovh[1:7]] + [(132, 100, 0), (144, 106, 0), (150, 112, 0), (158, 108, 1), (156, 100, 0), (150, 104, -1), (154, 114, 1), (160, 120, 0)]
    fig("arbor", 170, {"C": core, "R": rope("a", 4, R, free=(0, 1)), "T": rope("a", 4, T, free=(0, 1))}, [
        step({"C": -1, "R": cut(wrap)}),
        step({"C": -1, "R": cut(wrap + ovh)}),
        step({"C": -1, "R": -1}),
        step({"C": -1, "T": -1}, [[(260, 66), (306, 66)]]),
        step({"C": -1, "T": len(T) - 1.6}),
    ], shapes=[["rect", 64, 22, 52, 9, 3], ["rect", 64, 139, 52, 9, 3]])


# ---------------------------------------------------------------- Anchor bend (round turn on the ring, drawn lying on its side)
def anchor():
    # drawn upright (ring at the top, rope hanging down), then turned a quarter turn so the rope runs off to the right
    k = 1.2
    rot = lambda pts: [(106 + (y - 68) * k, 76 - (x - 156) * k, z * k) for x, y, z in pts]
    rota = lambda pts: [(106 + (y - 68) * k, 76 - (x - 156) * k) for x, y in pts]
    rg = rope("m", 8, rot(ring(160, 38, 30, n=18)), closed=True)
    shank = rope("m", 14, rot([(160, 6, -1), (160, -14, -1), (160, -40, -1)]))

    def turn(xc):              # up behind the bar, over it, down in front
        return [(xc - 4, 86, -4), (xc - 3, 72, -8), (xc - 1, 58, -4), (xc + 3, 52, 2), (xc + 6, 58, 7), (xc + 7, 70, 8), (xc + 7, 82, 6)]
    S = [(140, 255, 0), (140, 184, 0), (140, 150, 0), (140, 118, 0), (141, 96, -2)]
    t1 = turn(146)
    mid = [(155, 92, 3), (160, 96, 0)]
    t2 = turn(166)
    rt = S + t1 + mid + t2
    behind = [(175, 96, 4), (168, 108, 2), (150, 114, -6), (132, 112, -6), (122, 102, 0), (122, 86, 3)]
    tuck = [(128, 76, 3), (146, 76, 3), (166, 76, 3), (184, 76, 3), (196, 84, 2)]
    hh = [(198, 100, 2), (184, 124, 6), (156, 130, 7), (138, 128, -6), (126, 134, -4), (126, 146, 2), (142, 148, 6), (160, 142, -3),
          (172, 140, -4), (188, 150, 0), (200, 166, 0)]
    R = rt + behind + tuck + hh
    fig("anchor", 136, {"G": rg, "SH": shank, "R": rope("r", 9, rot(R), free=(0, 1))}, [
        step({"SH": -1, "G": -1, "R": cut(rt) + 1}, [rota([(188, 96), (178, 118), (150, 124), (126, 118)])]),
        step({"SH": -1, "G": -1, "R": cut(rt + behind + tuck)}, [rota([(114, 98), (114, 66), (150, 62)])]),
        step({"SH": -1, "G": -1, "R": -1}, [rota([(208, 104), (198, 138), (170, 144)])]),
        step({"SH": -1, "G": -1, "R": -1}, [[(262, 122), (310, 122)]]),
    ])


# ---------------------------------------------------------------- Rolling hitch (on a pole; pull to the right)
def rolling():
    k = 1.45
    sc = lambda pts: scale(pts, 160, 80, k, dy=-4)
    sa = lambda pts: [(160 + (x - 160) * k, 80 + (y - 80) * k - 4) for x, y in pts]
    pole = rope("p", 26, [(-20, 72, 0), (160, 72, 0), (340, 72, 0)])
    S = [(330, 150, 1), (282, 130, 1), (238, 112, 1), (204, 98, 1), (178, 90, 1), (160, 86, 1), (150, 84, 2)]
    t1 = [(147, 78, 6), (147, 70, 12), (148, 62, 8), (151, 55, 2), (155, 58, -8), (157, 70, -12), (159, 80, -8), (162, 87, 4)]
    t2 = [(166, 80, 9), (167, 70, 12), (168, 62, 8), (171, 55, 2), (175, 58, -8), (177, 70, -12), (179, 80, -8), (182, 88, 2)]
    rider = [(180, 96, 7), (168, 100, 7), (152, 100, 7), (138, 94, 7)]
    t3 = [(133, 84, 9), (132, 70, 12), (132, 62, 8), (129, 55, 2), (125, 58, -8), (123, 70, -12), (123, 80, -8), (126, 89, -3),
          (132, 98, -4), (134, 112, 0), (132, 128, 0)]
    R = S + t1 + t2 + rider + t3
    fig("rolling", 170, {"PL": pole, "R": rope("r", 11, sc(R), free=(0, 1))}, [
        step({"PL": -1, "R": cut(S + t1)}, [sa([(170, 92), (176, 86), (176, 64)])]),
        step({"PL": -1, "R": cut(S + t1 + t2)}, [sa([(192, 98), (174, 110), (140, 106)])]),
        step({"PL": -1, "R": -1}),
        step({"PL": -1, "R": -1}, [[(262, 150), (306, 166)]]),
    ])


# ---------------------------------------------------------------- Reef knot
def reef():
    # half knot: the right rope (B) crosses over the left one (lower crossing), then under it (upper crossing)
    A1 = [(-10, 116, 0), (90, 112, 0), (140, 104, 0), (160, 96, -5), (178, 84, 0), (180, 70, 0), (160, 62, 5), (142, 50, 0), (130, 34, 0),
          (112, 20, 0)]
    B1 = [(330, 116, 0), (230, 112, 0), (180, 104, 0), (160, 96, 5), (142, 84, 0), (140, 70, 0), (160, 62, -5), (178, 50, 0), (190, 34, 0),
          (208, 20, 0)]
    # reef laid open: each bight holds both parts of the other rope. The cream legs pass over the red bight's curve,
    # the cream curve passes over both red legs, and in the middle the red bight lies over the cream bight.
    A2 = [(-10, 100, 0), (40, 100, 0), (96, 100, 4), (130, 100, 0), (150, 100, -4), (180, 100, 0), (204, 98, 0), (217, 90, 4),
          (223, 80, 0), (220, 70, 4), (206, 58, 0), (180, 54, 0), (150, 56, -4), (126, 60, 0), (96, 60, 4), (60, 60, 0), (20, 60, 0)]
    B2 = [(330, 90, 0), (270, 90, 0), (217, 90, -4), (196, 92, 0), (170, 96, 0), (150, 100, 4), (126, 108, 0), (104, 110, 0),
          (96, 100, -4), (92, 80, 0), (96, 60, -4), (106, 50, 0), (126, 50, 0), (150, 56, 4), (176, 66, 0), (200, 70, 0), (220, 70, -4),
          (260, 70, 0), (300, 70, 0)]

    def squeeze(pts):        # pull the loose knot tight: the middle shrinks toward the centre, the ends stay long
        out = []
        for i, (x, y, z) in enumerate(pts):
            nx, ny = 160 + (x - 160) * 0.62, 80 + (y - 80) * 0.6
            if i == 0 or i == len(pts) - 1:
                nx = x
            out.append((nx, ny, z * 0.7))
        return out
    A3, B3 = squeeze(A2), squeeze(B2)
    fig("reef", 150, {"A1": rope("r", 8, A1, free=(0, 1)), "B1": rope("r2", 8, B1, free=(0, 1)),
                      "A2": rope("r", 8, A2, free=(0, 1)), "B2": rope("r2", 8, B2, free=(0, 1)),
                      "A3": rope("r", 8, A3, free=(0, 1)), "B3": rope("r2", 8, B3, free=(0, 1))}, [
        step({"A1": -1, "B1": -1}),
        step({"A2": -1, "B2": -1}),
        step({"A3": -1, "B3": -1}, [[(44, 106), (8, 106)], [(276, 100), (312, 100)]]),
    ])


for f in (palomar, uni, dbluni, bowline, clove, eight, roundturn, cleat, sheet, fg, albright, bimini, haywire, loop, snell, dropper,
          perfection, arbor, anchor, rolling, reef):
    f()


def main():
    out = os.path.join(ROOT, "data", "knot_figs.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(FIGS, f, ensure_ascii=False, separators=(",", ":"))
    print("wrote", out, len(FIGS), "figures,", os.path.getsize(out), "bytes")
    if "--preview" in sys.argv:
        preview()


def preview():
    core = open(os.path.join(ROOT, "src", "core.js"), encoding="utf-8").read()
    knots = {k["id"]: k for k in json.load(open(os.path.join(ROOT, "data", "knots.json"), encoding="utf-8"))}
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    css = """body{margin:0;padding:12px;background:#06101e;color:#eef4fb;font:13px/1.4 sans-serif}
.k{margin-bottom:18px}.k h2{margin:4px 0;font-size:16px}.row{display:flex;flex-wrap:wrap;gap:10px}
.c{width:300px}.c p{margin:2px 0 0;color:#8ea7c4;font-size:11.5px}
.kf{display:block;width:300px;height:auto;border-radius:12px;--kf-bg:#12253f;background:var(--kf-bg)}
.kf .kf-gap{stroke:var(--kf-bg)}.kf .kf-dot{fill:var(--kf-bg)}.kf .kf-sh{fill:#1f3a5c}
.kf .kf-arr{fill:none;stroke:#f6c318;stroke-width:2.2;stroke-dasharray:5 4;stroke-linecap:round}.kf .kf-head{fill:#f6c318}"""
    html = ["<!doctype html><meta charset=utf-8><style>", css, "</style><div id=o></div><script>", core,
            "\nconst FIGS=", json.dumps(FIGS), ";const KN=", json.dumps(knots, ensure_ascii=False), ";const ONLY=", json.dumps(only),
            """;let h='';for(const id in FIGS){if(ONLY.length&&!ONLY.includes(id))continue;const f=FIGS[id],k=KN[id]||{steps:{en:[]},name:{en:id}};
h+=`<div class=k><h2>${k.name.en} (${id})</h2><div class=row>`;f.S.forEach((s,i)=>{h+=`<div class=c>${kfSvg(f,i,'')}<p>${i+1}. ${(k.steps.en[i]||'').slice(0,90)}</p></div>`});h+='</div></div>'}
document.getElementById('o').innerHTML=h;</script>"""]
    os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
    p = os.path.join(ROOT, "dist", "knots_preview.html")
    with open(p, "w", encoding="utf-8") as f:
        f.write("".join(html))
    print("preview", p)


if __name__ == "__main__":
    main()
