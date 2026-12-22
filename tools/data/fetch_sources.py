"""Fetch the daily fish price bulletin and Qatar's official weather warnings into small JSON files for the app.

Runs on GitHub's servers (.github/workflows/data.yml), because the phone cannot read these sites itself:
neither sends the CORS headers a web page needs. The files go to the `data` branch and the app reads them from
raw.githubusercontent.com, which does.

    python3 tools/data/fetch_sources.py OUT_DIR          # updates OUT_DIR/fish_prices.json and OUT_DIR/marine.json
    python3 tools/data/fetch_sources.py OUT_DIR --probe  # also keeps raw copies of every source in OUT_DIR/raw/

A source that fails or parses to nothing leaves its old file in place, so the app keeps the last good data
and shows its date. Standard library only.

Sources
- Fish: the Ministry of Commerce and Industry's mandatory daily maximum-price bulletin, issued after the
  morning auction (Arabic and English pages of the same table, matched by row number).
- Warnings: the CAP alert feeds of Qatar's Civil Aviation Authority, which runs the Meteorology Department
  (qweather), as listed by the WMO. An alert counts as marine when its text speaks of the sea, waves or offshore.
"""
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser

MOCI = {"ar": "https://www.moci.gov.qa/bulletin-details/17", "en": "https://www.moci.gov.qa/en/bulletin-details/17"}
CAP_RSS = {"ar": "https://cap-sources.s3.amazonaws.com/qa-caa-ar/rss.xml", "en": "https://cap-sources.s3.amazonaws.com/qa-caa-en/rss.xml"}
PROBE_EXTRA = {"qweather": "https://qweather.gov.qa/", "qweather_www": "https://www.qweather.gov.qa/"}
UA = "Mozilla/5.0 (compatible; mayat-qatar-data/1.0; +https://github.com/i-7bm/mayat-qatar)"
QATAR = timezone(timedelta(hours=3))
MARINE = re.compile(r"marine|\bseas?\b|wave|offshore|بحري(?!ن)|البحر(?!ين)|أمواج|امواج|موج", re.I)   # not البحرين


def get(url, raw_dir=None, name=None, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ar,en;q=0.8"})
            with urllib.request.urlopen(req, timeout=45) as r:
                body = r.read()
            if raw_dir and name:
                os.makedirs(raw_dir, exist_ok=True)
                with open(os.path.join(raw_dir, name), "wb") as f:
                    f.write(body)
            return body.decode("utf-8", "replace")
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            last = e
            time.sleep(4 * (i + 1))
    print(f"fetch failed: {url}: {last!r}", file=sys.stderr)
    return None


# ---------------------------------------------------------------- fish prices
class Tables(HTMLParser):
    """Every table row's cell texts, in page order."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows, self.row, self.cell = [], None, None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row = []
        elif tag in ("td", "th") and self.row is not None:
            self.cell = []

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.row is not None and self.cell is not None:
            self.row.append(" ".join("".join(self.cell).split()))
            self.cell = None
        elif tag == "tr" and self.row is not None:
            if self.row:
                self.rows.append(self.row)
            self.row = None

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)


def num(s):
    s = (s or "").translate(str.maketrans("٠١٢٣٤٥٦٧٨٩٫", "0123456789."))
    m = re.search(r"\d+(?:[.,]\d+)?", s.replace(",", ""))
    return float(m.group(0)) if m else None


def bulletin_rows(page):
    """Rows of the price table: [{n, name, country, kg, pack, unit}] keyed by the row number."""
    p = Tables()
    p.feed(page)
    out = {}
    for r in p.rows:
        if len(r) >= 6 and re.fullmatch(r"\d+", r[0].strip().translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))):
            n = int(r[0].strip().translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))
            out[n] = {"name": r[1].strip(), "country": r[2].strip(), "kg": num(r[3]), "pack": num(r[4]), "unit": r[5].strip()}
    return out


MONTHS = {m: i + 1 for i, m in enumerate(["january", "february", "march", "april", "may", "june", "july", "august",
                                          "september", "october", "november", "december"])}
AR_MONTHS = {m: i + 1 for i, m in enumerate(["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس",
                                             "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"])}


def bulletin_date(page):
    """The bulletin's own date if the page shows one, as YYYY-MM-DD."""
    text = html.unescape(re.sub(r"<[^>]+>", " ", page)).translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
    for pat, order in ((r"\b(20\d\d)-(\d{1,2})-(\d{1,2})\b", "ymd"), (r"\b(\d{1,2})[/-](\d{1,2})[/-](20\d\d)\b", "dmy")):
        m = re.search(pat, text)
        if m:
            g = [int(x) for x in m.groups()]
            y, mo, d = g if order == "ymd" else (g[2], g[1], g[0])
            if 1 <= mo <= 12 and 1 <= d <= 31:
                return f"{y:04d}-{mo:02d}-{d:02d}"
    m = re.search(r"\b(\d{1,2})\s+([A-Za-z]+|[\u0600-\u06FF]+)\s+(20\d\d)\b", text)
    if m:
        mo = MONTHS.get(m.group(2).lower()) or AR_MONTHS.get(m.group(2))
        if mo:
            return f"{int(m.group(3)):04d}-{mo:02d}-{int(m.group(1)):02d}"
    return None


def fish_prices(old, raw_dir=None):
    pages = {k: get(u, raw_dir, f"moci_{k}.html") for k, u in MOCI.items()}
    rows = {k: bulletin_rows(p) if p else {} for k, p in pages.items()}
    base = rows["ar"] or rows["en"]
    if len(base) < 5:
        print(f"fish: too few rows (ar {len(rows['ar'])}, en {len(rows['en'])}), keeping the old file", file=sys.stderr)
        return None
    items = []
    for n in sorted(base):
        a, e = rows["ar"].get(n, {}), rows["en"].get(n, {})
        it = {"n": n, "ar": a.get("name") or e.get("name"), "en": e.get("name") or a.get("name"),
              "c_ar": a.get("country") or e.get("country"), "c_en": e.get("country") or a.get("country"),
              "kg": (a or e).get("kg"), "pk": (a or e).get("pack"), "u_ar": a.get("unit") or e.get("unit"), "u_en": e.get("unit") or a.get("unit")}
        items.append(it)
    kgs = sorted(i["kg"] for i in items if i["kg"])
    med = kgs[len(kgs) // 2] if kgs else 0
    for i in items:
        if i["kg"] and med and i["kg"] > max(150, 6 * med):
            i["odd"] = True   # shown as printed, with a question mark
    date = bulletin_date(pages["ar"] or "") or bulletin_date(pages["en"] or "")
    now = datetime.now(timezone.utc)
    out = {"v": 1, "fetched": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "date": date, "src": MOCI["ar"], "items": items, "prev": None}
    # keep the previous bulletin's prices to show what moved; a new bulletin is a new date or a change in any price
    if old and old.get("items"):
        same = [(i["en"], i["kg"]) for i in old["items"]] == [(i["en"], i["kg"]) for i in items] and old.get("date") == date
        if same:
            out["prev"], out["since"] = old.get("prev"), old.get("since", old.get("fetched"))
        else:
            out["prev"] = {"date": old.get("date") or old.get("since", old.get("fetched", ""))[:10],
                           "kg": {i["en"]: i["kg"] for i in old["items"] if not i.get("odd")}}
            out["since"] = out["fetched"]
    else:
        out["since"] = out["fetched"]
    return out


# ---------------------------------------------------------------- warnings
def cap_alert(xml):
    root = ET.fromstring(xml)
    if not root.tag.endswith("alert"):
        return None
    CAPNS = {"cap": root.tag[1:root.tag.index("}")] if root.tag.startswith("{") else "urn:oasis:names:tc:emergency:cap:1.2"}

    def text_of(el, tag):
        x = el.find(tag, CAPNS)
        return " ".join((x.text or "").split()) if x is not None and x.text else ""
    a = {"id": text_of(root, "cap:identifier"), "sent": text_of(root, "cap:sent"), "status": text_of(root, "cap:status"),
         "type": text_of(root, "cap:msgType"), "refs": text_of(root, "cap:references"), "info": {}}
    for info in root.findall("cap:info", CAPNS):
        lang = (text_of(info, "cap:language") or "en").lower()[:2]
        a["info"][lang] = {"ev": text_of(info, "cap:event"), "hl": text_of(info, "cap:headline"), "d": text_of(info, "cap:description"),
                           "ins": text_of(info, "cap:instruction"), "sev": text_of(info, "cap:severity"),
                           "eff": text_of(info, "cap:effective"), "on": text_of(info, "cap:onset"), "exp": text_of(info, "cap:expires"),
                           "area": "; ".join(" ".join((x.text or "").split()) for x in info.findall("cap:area/cap:areaDesc", CAPNS))}
    return a


def iso_utc(s):
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00")).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    except ValueError:
        return None


def warnings(old, raw_dir=None):
    alerts, seen, ok = {}, set(), False
    now = datetime.now(timezone.utc)
    for lang, url in CAP_RSS.items():
        rss = get(url, raw_dir, f"cap_{lang}.xml")
        if not rss:
            continue
        ok = True
        try:
            channel = ET.fromstring(rss)
        except ET.ParseError as e:
            print(f"warnings: bad RSS {url}: {e}", file=sys.stderr)
            continue
        for item in channel.iter("item"):
            link = (item.findtext("link") or "").strip()
            if not link or link in seen:
                continue
            seen.add(link)
            xml = get(link, raw_dir, f"cap_item_{len(seen)}.xml")
            if not xml:
                continue
            try:
                a = cap_alert(xml)
            except ET.ParseError:
                continue
            if not a or a["status"].lower() not in ("actual", ""):
                continue
            # one record per alert: Arabic and English feeds carry the same alert, sometimes as two documents
            key = a["id"] or link
            rec = alerts.setdefault(key, {"id": key, "sent": iso_utc(a["sent"]) or a["sent"], "type": a["type"], "refs": a["refs"], "info": {}})
            rec["info"].update(a["info"])
    if not ok:
        print("warnings: no feed could be read, keeping the old file", file=sys.stderr)
        return None
    out = []
    cancelled = {r for a in alerts.values() if a["type"].lower() in ("cancel",) for r in a["refs"].split()}
    for a in alerts.values():
        if a["type"].lower() == "cancel" or any(a["id"] in c for c in cancelled):
            continue
        inf = a["info"].get("ar") or a["info"].get("en") or next(iter(a["info"].values()), None)
        if not inf:
            continue
        exp = iso_utc(inf.get("exp", "")) if inf.get("exp") else None
        if exp and exp < (now - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ"):
            continue  # long over
        text = " ".join(" ".join((i.get("ev", ""), i.get("hl", ""), i.get("d", ""))) for i in a["info"].values())
        out.append({"id": a["id"], "sent": a["sent"], "onset": iso_utc(inf.get("on") or inf.get("eff") or "") or a["sent"], "expires": exp,
                    "sev": inf.get("sev", ""), "marine": bool(MARINE.search(text)),
                    **{lang: {k: i.get(k, "") for k in ("ev", "hl", "d", "ins", "area")} for lang, i in a["info"].items() if lang in ("ar", "en")}})
    def ms(x):
        try:
            return datetime.fromisoformat((x or "").replace("Z", "+00:00")).timestamp()
        except ValueError:
            return None
    for a in [x for x in out if "ar" in x and "en" not in x]:
        for b in [x for x in out if "en" in x and "ar" not in x]:
            ds, de = (ms(a["sent"]), ms(b["sent"])), (ms(a["expires"]), ms(b["expires"]))
            close = lambda p: p[0] is not None and p[1] is not None and abs(p[0] - p[1]) <= 45 * 60
            if close(ds) and (close(de) or (a["expires"] is None and b["expires"] is None)) and a["marine"] == b["marine"]:
                a["en"] = b["en"]
                out.remove(b)
                break
    for a in out:
        a["waves"] = waves_ft(a)
        wind, reach = wind_kt(a)
        if wind:
            a["wind"] = wind
        if reach:
            a["wmax"] = reach
        fix_ar_waves(a)
    out.sort(key=lambda x: x["sent"] or "", reverse=True)
    return {"v": 1, "fetched": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "src": "https://www.qweather.gov.qa/", "feed": CAP_RSS["ar"], "alerts": out}


def waves_ft(a):
    """Wave heights in feet from the warning text, as [low, high], or None."""
    for lang, pat in (("en", r"(\d+(?:\.\d+)?)\s*(?:to|-|–)\s*(\d+(?:\.\d+)?)\s*(?:feet|ft)"),
                      ("ar", r"(\d+(?:\.\d+)?)\s*(?:إلى|الى|-|–)\s*(\d+(?:\.\d+)?)\s*(?:قدم|أقدام)")):
        d = (a.get(lang) or {}).get("d", "")
        m = re.search(pat, d.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))
        if m:
            lo, hi = float(m.group(1)), float(m.group(2))
            if 0 < lo <= hi <= 30:
                return [lo if lo % 1 else int(lo), hi if hi % 1 else int(hi)]
    return None


DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def wind_kt(a):
    """Wind speed in knots when the warning gives it: ([low, high] or None, reaching or None). H asked for the wind
    speed beside the waves (v1.15); the Met Department's warnings often only say «fresh to strong», and then the app
    shows the port's forecast for the warning's hours instead."""
    for lang, unit in (("en", r"(?:kt|kts|knots?)\b"), ("ar", r"عقد")):
        i = a.get(lang) or {}
        d = (i.get("hl", "") + " . " + i.get("d", "")).translate(DIGITS)
        rng = re.search(r"(\d{1,2})\s*(?:to|-|–|إلى|الى)\s*(\d{1,2})\s*" + unit, d, re.I)
        lo = hi = None
        if rng and 0 < int(rng.group(1)) <= int(rng.group(2)) <= 80:
            lo, hi = int(rng.group(1)), int(rng.group(2))
        reach = re.search(r"(?:reach\w*|gust\w*|up to|تصل|هبات)\D{0,12}?(\d{1,2})\s*" + unit, d, re.I)
        g = int(reach.group(1)) if reach else None
        if g is not None and hi is not None and g <= hi:
            g = None
        if hi is not None or g:
            return ([lo, hi] if hi is not None else None), g
    return None, None


AR_WAVES = re.compile(r"(\d+(?:\.\d+)?)\s*(?:إلى|الى|-|–)\s*(\d+(?:\.\d+)?)\s*(قدم|أقدام)")


def fix_ar_waves(a):
    """H asked (v1.13.1) to correct the Arabic text's wave heights when they disagree with the English text, as on
    17 Dec 2026 («7- 113قدم» for 7 to 13 feet). The text as published is kept in d_orig."""
    ar, w = a.get("ar"), a.get("waves")
    if not ar or not w or not (a.get("en") or {}).get("d"):
        return
    d = ar.get("d", "")
    m = AR_WAVES.search(d.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))
    if m and [float(m.group(1)), float(m.group(2))] != [float(w[0]), float(w[1])]:
        ar["d_orig"] = d
        ar["d"] = d[:m.start()] + f"{w[0]} إلى {w[1]} قدم" + d[m.end():]


def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else "out"
    probe = "--probe" in sys.argv
    raw = os.path.join(out_dir, "raw")
    os.makedirs(out_dir, exist_ok=True)
    report = {}
    for name, fn in (("fish_prices.json", fish_prices), ("marine.json", warnings)):
        path = os.path.join(out_dir, name)
        new = fn(load(path), raw)
        if new:
            with open(path, "w", encoding="utf-8") as f:
                json.dump(new, f, ensure_ascii=False, separators=(",", ":"))
            report[name] = "updated"
        else:
            report[name] = "kept old" if os.path.exists(path) else "missing"
    if probe:
        for k, u in PROBE_EXTRA.items():
            get(u, raw, f"{k}.html", tries=1)
    # a look at QNA's news bulletins, where the Met Department's daily report goes out (the API its own page calls)
    dd = datetime.now(QATAR)
    day = f"{dd.month}/{dd.day}/{dd.year}"
    tries_ = {
        "a": ({"sections": ["General_Bulletins"], "categories": [], "page": 1, "PageSize": 6, "fromDate": day, "toDate": day, "language": "ar", "userEmail": None}, False),
        "b": ({"sections": ["General_Bulletins"], "categories": [], "page": 1, "PageSize": 6, "fromDate": day, "toDate": day, "language": "en", "userEmail": ""}, False),
        "c": ({"sections": ["General_Bulletins"], "categories": [], "page": 1, "PageSize": 6, "fromDate": None, "toDate": None, "language": "ar", "userEmail": None}, False),
        "d": ({"sections": ["General_Bulletins"], "categories": [], "page": 1, "PageSize": 6, "fromDate": day, "toDate": day, "language": "ar-QA", "userEmail": None}, True),
    }
    os.makedirs(raw, exist_ok=True)
    for k, (body, origin) in tries_.items():
        hdr = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
               "Content-Type": "application/json", "Accept": "application/json, text/plain, */*", "Referer": "https://qna.org.qa/ar-QA/newsbulletins"}
        if origin:
            hdr["Origin"] = "https://qna.org.qa"
        req = urllib.request.Request("https://qna.org.qa/Umbraco/api/NewsBulletin/GetNormalNewsBulletin", data=json.dumps(body).encode(), method="POST", headers=hdr)
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                txt, acao = r.read().decode("utf-8", "replace"), r.headers.get("Access-Control-Allow-Origin")
            report[f"bul_{k}"] = {"ok": len(txt), "acao": acao}
        except urllib.error.HTTPError as e:
            txt = e.read().decode("utf-8", "replace")
            report[f"bul_{k}"] = {"http": e.code}
        except Exception as e:  # noqa: BLE001 - a probe
            txt, report[f"bul_{k}"] = "", repr(e)[:200]
        with open(os.path.join(raw, f"probe_bul_{k}.txt"), "w", encoding="utf-8") as f:
            f.write(txt)
    print(json.dumps(report))



if __name__ == "__main__":
    main()
