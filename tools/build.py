"""Build the GitHub Pages site in docs/ from src/ and data/.

    python3 tools/build.py            # docs/index.html, docs/sw.js, docs/manifest.webmanifest
    python3 tools/build.py --icons    # also redraw the app icons (needs Pillow)
    python3 tools/build.py --preview  # also write dist/preview.html: one file, no service worker
    python3 tools/build.py --remix    # also remake the constants of mixed ports ("mix" in data/stations.json)

Edit src/ and data/, never docs/ by hand.
"""
import cmath
import json
import math
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
DATA = os.path.join(ROOT, "data")
OUT = os.path.join(ROOT, "docs")


def read(*parts):
    with open(os.path.join(*parts), encoding="utf-8") as f:
        return f.read()


def write(path, text):
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def mix_constants(stations, s):
    """Constants for a port with no tide table of its own, "mix": [port a, port b, w]: each constituent's amplitude
    and phase taken as one complex number, (1 - w)·a + w·b, so the tide changes smoothly along the coast between them.
    Simaisma (H asked, v1.16): Doha and Ras Laffan, w = 0.45 by distance along the coast. The same method put Al Wakrah
    (from Doha and Mesaieed) within a median 19 min of QMD's times, against 7 min for Wakrah's own constants."""
    a, b, w = s["mix"]
    A, B = (next(x for x in stations if x["id"] == i) for i in (a, b))
    z = {c: (1 - w) * A["hm"][0] * A["k"][c][0] * cmath.exp(1j * math.radians(A["k"][c][1]))
         + w * B["hm"][0] * B["k"][c][0] * cmath.exp(1j * math.radians(B["k"][c][1])) for c in A["k"]}
    top = max(abs(v) for v in z.values())
    k = {c: [round(abs(v) / top, 4), round(round(math.degrees(cmath.phase(v)) % 360, 2) % 360, 2)] for c, v in z.items()}
    return k, [round(top, 4), round((1 - w) * A["hm"][1] + w * B["hm"][1], 4)]


def dump_stations(stations):
    # the layout data/stations.json is kept in: one line of fields per port, then its constants one per line
    out = []
    for s in stations:
        head = ", ".join(f"{json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}" for k, v in s.items() if k != "k")
        if s.get("k") is None:
            out.append("  {" + head + ', "k": null}')
        else:
            out.append("  {" + head + ', "k": {\n' + ",\n".join(f"    {json.dumps(c)}: {json.dumps(v)}" for c, v in s["k"].items()) + "\n  }}")
    return "[\n" + ",\n".join(out) + "\n]\n"


def check_mixed(remix):
    # a mixed port must follow the ports it is made from; stop if they were refitted and it was not remade
    stations = json.loads(read(DATA, "stations.json"))
    stale = []
    for s in stations:
        if "mix" in s:
            k, hm = mix_constants(stations, s)
            if s.get("k") != k or s.get("hm") != hm:
                stale.append(s["id"])
                s["k"], s["hm"] = k, hm
    if stale and remix:
        write(os.path.join(DATA, "stations.json"), dump_stations(stations))
        print("remade", ", ".join(stale))
    elif stale:
        sys.exit(f"data/stations.json: {', '.join(stale)} no longer match the ports they are made from; run python3 tools/build.py --remix")


def stations_js():
    # relative harmonic constants per port; "hm": [a, b] maps relative height to approx metres
    stations = json.loads(read(DATA, "stations.json"))
    return json.dumps(stations, ensure_ascii=False, separators=(",", ":"))


def knots_js():
    # knot guide for the Tools tab: name, use, steps and a tip in Arabic and English, plus a video search
    knots = json.loads(read(DATA, "knots.json"))
    ids = set()
    for k in knots:
        assert k["id"] not in ids, k["id"]
        ids.add(k["id"])
        assert k["cat"] in ("fish", "boat"), k["id"]
        assert k["yt"].strip(), k["id"]
        for f in ("name", "use", "tip"):
            assert k[f]["ar"].strip() and k[f]["en"].strip(), (k["id"], f)
        st = k["steps"]
        assert st["ar"] and len(st["ar"]) == len(st["en"]), (k["id"], "steps")
        assert all(x.strip() for x in st["ar"] + st["en"]), (k["id"], "empty step")
    # step pictures, made by tools/knot_figs.py: one entry per step (null = no picture for that step)
    figs = json.loads(read(DATA, "knot_figs.json"))
    for k in knots:
        f = figs.pop(k["id"], None)
        if not f:
            continue
        assert len(f["S"]) == len(k["steps"]["en"]), (k["id"], "pictures vs steps")
        for s in f["S"]:
            assert s is None or all(r in f["R"] for r in s["v"]), (k["id"], "unknown strand")
        k["fig"] = f
    assert not figs, ("pictures for unknown knots", list(figs))
    return json.dumps(knots, ensure_ascii=False, separators=(",", ":"))


SW_SNIPPET = """<script>
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller; let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloading) return; reloading = true; location.reload(); });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
      }).catch(() => {});
    });
  }
</script>"""

PWA_LINKS = ('<link rel="manifest" href="manifest.webmanifest">\n'
             '<link rel="apple-touch-icon" href="icon-180.png">\n'
             '<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">')


def assemble(pwa):
    html = read(SRC, "template.html")
    core = read(SRC, "core.js").replace(
        "if (typeof module !== 'undefined') module.exports",
        "if (typeof module !== 'undefined' && module.exports) module.exports")
    app = read(SRC, "app.js").replace("/*@STATIONS@*/[]", stations_js()).replace("/*@KNOTS@*/[]", knots_js())
    html = html.replace("/*@CORE@*/", core).replace("/*@APP@*/", app)
    if pwa:
        return html.replace("<!--@PWA@-->", PWA_LINKS).replace("<!--@SW@-->", SW_SNIPPET)
    return html.replace("<!--@PWA@-->\n", "").replace("<!--@SW@-->\n", "")


MANIFEST = {
    "name": "مايات قطر · Qatar Tides", "short_name": "مايات قطر",
    "description": "المد والجزر والوقفة والحمل والفساد والرياح وأوقات الصلاة لصيادي قطر",
    "lang": "ar", "dir": "rtl", "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#06101e", "theme_color": "#06101e",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
              {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}


def icon(size, maskable=False):
    from PIL import Image, ImageDraw
    S = 1024
    im = Image.new("RGB", (S, S), "#06101e")
    d = ImageDraw.Draw(im)
    cx, cy, r = 650, 330, 150  # crescent moon
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#f6c318")
    d.ellipse([cx - r + 70, cy - r - 30, cx + r + 70, cy + r - 30], fill="#061a22")
    for i, (y0, w, col) in enumerate([(560, 34, "#3ddc97"), (680, 34, "#4cc3d6"), (800, 34, "#5aa9ff")]):
        rr, x = w / 2, 120.0  # waves drawn as stamped circles for smooth edges
        while x <= 904:
            yy = y0 + 46 * math.sin((x - 120) / 785 * 2 * math.pi * 1.5 + i * 0.9)
            d.ellipse([x - rr, yy - rr, x + rr, yy + rr], fill=col)
            x += 1.5
    if maskable:
        im2 = Image.new("RGB", (S, S), "#06101e")
        small = im.resize((int(S * 0.78), int(S * 0.78)), Image.LANCZOS)
        im2.paste(small, ((S - small.width) // 2, (S - small.height) // 2))
        im = im2
    return im.resize((size, size), Image.LANCZOS)


def main(args):
    check_mixed("--remix" in args)
    os.makedirs(OUT, exist_ok=True)
    write(os.path.join(OUT, "index.html"), assemble(True))
    write(os.path.join(OUT, "manifest.webmanifest"), json.dumps(MANIFEST, ensure_ascii=False, indent=2) + "\n")
    shutil.copy(os.path.join(SRC, "sw.js"), os.path.join(OUT, "sw.js"))
    write(os.path.join(OUT, ".nojekyll"), "")
    if "--icons" in args:
        for name, size, mask in (("icon-180.png", 180, False), ("icon-192.png", 192, False),
                                 ("icon-512.png", 512, False), ("icon-maskable-512.png", 512, True)):
            icon(size, mask).save(os.path.join(OUT, name), optimize=True)
    if "--preview" in args:
        os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
        write(os.path.join(ROOT, "dist", "preview.html"), assemble(False))
    print("built docs/index.html", os.path.getsize(os.path.join(OUT, "index.html")), "bytes")


if __name__ == "__main__":
    main(sys.argv[1:])
