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


# The Met Department's daily weather report (H asked, v1.19). On 20 Dec 2026 the Department extended its marine warning
# to Thu 24 Dec on X and in its daily reports, but never in the CAP feed (last item 17 Dec), so the app showed none. The
# report goes out twice a day (about 5:30-8 am and 4:30-6 pm Qatar time) through QNA, the state news agency, in Arabic
# and English. qweather.gov.qa does not answer servers outside Qatar, and QNA's API sends no CORS header, so only this
# job can read it (the phone reads the CAP feeds itself).
QNA_API = "https://qna.org.qa/Umbraco/api/NewsBulletin/GetNormalNewsBulletin"
BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
WARN_EN = re.compile(r"\bwarn(?:s|ed|ing)?\b", re.I)
WARN_AR = re.compile(r"تحذر|حذرت|تحذير|يحذر|محذرة")
QNA_SIZES = [30, 12, 6]   # bulletins per page: the site's own page asks for 6; a larger page means fewer calls
QNA_EVERY = timedelta(minutes=25)   # read QNA at most this often, however often the job runs


def plain(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h or ""))).replace("\u00a0", " ").strip()


def qna_page(lang, day, page):
    while True:
        body = {"sections": ["General_Bulletins"], "categories": [], "page": page, "PageSize": QNA_SIZES[0],
                "fromDate": f"{day.month}/{day.day}/{day.year}", "toDate": f"{day.month}/{day.day}/{day.year}", "language": lang, "userEmail": None}
        req = urllib.request.Request(QNA_API, data=json.dumps(body).encode(), method="POST", headers={
            "User-Agent": BROWSER, "Content-Type": "application/json", "Accept": "application/json", "Referer": "https://qna.org.qa/ar-QA/newsbulletins"})
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                d = json.loads(r.read().decode("utf-8", "replace"))
            break
        except urllib.error.HTTPError as e:
            if e.code == 400 and page == 1 and len(QNA_SIZES) > 1:
                QNA_SIZES.pop(0)   # that page size is refused: a smaller one (page numbers depend on it, so only on page 1)
                continue
            raise
    res = d.get("result") or {}
    return res.get("data") or [], (res.get("pagination") or {}).get("totalPages") or 1


def is_report(it, lang):
    """Whether a bulletin is the Met Department's daily weather report (not, say, Japan's weather agency)."""
    t = plain(it.get("body"))[:600]
    if lang == "ar":
        return t.startswith("الدوحة") and "إدارة الأرصاد الجوية" in t and "على الساحل" in t
    return t.startswith("Doha") and re.search(r"Department of Meteorology|Meteorology Department", t) is not None and "inshore" in t.lower()


def pub_time(it):
    return datetime.fromisoformat(it["publishDateTime"][:19]).replace(tzinfo=QATAR)   # QNA gives Qatar time


def latest_report(lang, raw_dir=None, pages=None):
    """The newest daily report, today's or yesterday's. Bulletins come newest first, so paging stops at the report
    already known from the last run (kept in raw/). pages: a stand-in for qna_page in the tests."""
    fetch, prev = pages or qna_page, None
    path = os.path.join(raw_dir, f"qna_report_{lang}.json") if raw_dir else None
    if path and os.path.exists(path):
        try:
            with open(path, encoding="utf-8") as f:
                prev = json.load(f)
        except (OSError, ValueError):
            prev = None
    now = datetime.now(QATAR)
    if prev and now - pub_time(prev) > timedelta(hours=36):
        prev = None
    for back in (0, 1):
        day, page, total = now - timedelta(days=back), 1, 1
        while page <= min(total, 30):
            items, total = fetch(lang, day, page)
            for it in items:
                if prev and it.get("publishDateTime", "")[:19] <= prev["publishDateTime"][:19]:
                    return prev   # nothing newer than the report we have
                if is_report(it, lang):
                    if path:
                        os.makedirs(raw_dir, exist_ok=True)
                        with open(path, "w", encoding="utf-8") as f:
                            json.dump({k: it.get(k) for k in ("id", "title", "body", "publishDateTime", "url")}, f, ensure_ascii=False)
                    return it
            page += 1
    return prev


def num_ar(t):
    t = t.translate(DIGITS)
    t = re.sub(r"قدمين(?:\s*اثنتين)?", "2 أقدام", t)
    t = re.sub(r"قدم واحد(?:ة)?", "1 قدم", t)
    return t


def offshore_en(t, head, tail):
    """The offshore half of one part of an English report, e.g. head 'Wind inshore', tail 'Sea state'."""
    m = re.search(re.escape(head) + r"(.*?)(?:" + tail + r"|$)", t, re.S | re.I)
    if not m:
        return ""
    part = m.group(1)
    i = re.search(r"offshore", part, re.I)
    return part[i.end():] if i else ""


def offshore_ar(t, head, tail):
    m = re.search(head + r"(.*?)(?:" + tail + r"|$)", t, re.S)
    if not m:
        return ""
    part = m.group(1)
    k = max(part.rfind("وفي البحر"), part.rfind("وفي عرض البحر"))
    return part[k:] if k >= 0 else ""


def report_figures(ta, te):
    """Offshore seas and wind from the report: (waves [low, top], wind [low, high], gust, reaching), English first.
    The top of the seas is the highest figure given («3-5 ft, rising to 8 ft» → [3, 8])."""
    waves = wind = gust = reach = None
    sea = offshore_en(te, "Sea state", "Visibility|Area High Tide")
    m = re.search(r"(\d+)\s*(?:-|–|to)\s*(\d+)\s*(?:ft|feet|foot)\b", sea, re.I)
    if m:
        top = re.search(r"(?:ris\w*|surg\w*|reach\w*|up)\s*(?:to\s*)?(\d+)\s*(?:ft|feet|foot)\b", sea[m.end():], re.I)
        waves = [int(m.group(1)), max(int(m.group(2)), int(top.group(1)) if top else 0)]
    else:
        sea = num_ar(offshore_ar(ta, "ويتراوح ارتفاع الموج", "ويتراوح مدى الرؤية|أعلى درجة|أدنى درجة"))
        m = re.search(r"بين (\d+) و\s*(\d+) (?:أقدام|قدما|قدم)", sea)
        if m:
            top = re.search(r"(?:يرتفع|ترتفع|يصل|تصل)(?: إلى)? (\d+) (?:أقدام|قدما|قدم)", sea[m.end():])
            waves = [int(m.group(1)), max(int(m.group(2)), int(top.group(1)) if top else 0)]
    wnd = offshore_en(te, "Wind inshore", "Sea state|Visibility")
    m = re.search(r"(\d+)\s*(?:-|–|to)\s*(\d+)\s*(?:KT|kts?|knots?)\b", wnd, re.I)
    if m:
        wind = [int(m.group(1)), int(m.group(2))]
        g = re.search(r"gust\w*\s*(?:up\s*)?(?:to\s*)?(\d+)\s*(?:KT|kts?|knots?)\b", wnd[m.end():], re.I)
        r = re.search(r"(?:reach\w*|ris\w*|up)\s*(?:to\s*)?(\d+)\s*(?:KT|kts?|knots?)\b", wnd[m.end():], re.I)
        gust, reach = g and int(g.group(1)), r and int(r.group(1))
    else:
        wnd = num_ar(offshore_ar(ta, "وتكون الرياح", "ويتراوح ارتفاع الموج"))
        m = re.search(r"بين (\d+) و\s*(\d+) عقدة", wnd)
        if m:
            wind = [int(m.group(1)), int(m.group(2))]
            g = re.search(r"هبات (?:تصل|قد تصل)(?: إلى)? (\d+) عقدة", wnd[m.end():])
            r = re.search(r"(?:تصل|ترتفع|يرتفع)(?: إلى)? (\d+) عقدة", wnd[m.end():]) if not g else None
            gust, reach = g and int(g.group(1)), r and int(r.group(1))
    if waves and not 0 < waves[0] <= waves[1] <= 40:
        waves = None
    if wind and not 0 < wind[0] <= wind[1] <= 80:
        wind = gust = reach = None
    gust = gust if gust and wind and gust > wind[1] else None
    reach = reach if reach and wind and reach > wind[1] else None
    return waves, wind, gust, reach


def report_end(ta, te, start):
    """When the report's forecast runs out: «until 6:00 pm» / «حتى الساعة السادسة من مساء اليوم», the first such time after it went out."""
    m = re.search(r"until (\d{1,2})(?::(\d{2}))?\s*(am|pm)", te, re.I)
    if m:
        hour, minute = int(m.group(1)) % 12 + (12 if m.group(3).lower() == "pm" else 0), int(m.group(2) or 0)
    else:
        m = re.search(r"حتى الساعة \S+ من (مساء|صباح)", ta)
        hour, minute = (18 if m.group(1) == "مساء" else 6) if m else (18 if start.hour < 12 else 6), 0
    end = start.replace(hour=hour, minute=minute, second=0, microsecond=0)
    return end if end > start else end + timedelta(days=1)


def warn_lines(t, lang):
    """The report's sentences that carry the warning, without the dateline."""
    if lang == "ar":
        t = re.sub(r"^.*?/قنا/\s*", "", t)
        parts = [x.strip(" .") for x in re.split(r"\.+", t)]
        return [x for x in parts if WARN_AR.search(x)][:2]
    t = re.sub(r"^.*?\(QNA\)\s*-\s*", "", t)
    return [x.strip() for x in re.split(r"(?<=\.)\s+", t) if WARN_EN.search(x)][:2]


def report_alert(ar, en):
    """(alert record or None, summary of the newest report) from the newest Arabic and English daily reports.
    The record is kept after its time is over, so the app can tell «the last report warned» from «no warning»."""
    have = [x for x in (ar, en) if x]
    if not have:
        return None, None
    top = max(have, key=pub_time)
    ar = ar if ar and abs((pub_time(ar) - pub_time(top)).total_seconds()) < 5 * 3600 else None   # the same forecast only
    en = en if en and abs((pub_time(en) - pub_time(top)).total_seconds()) < 5 * 3600 else None
    ta, te = plain(ar["body"]) if ar else "", plain(en["body"]) if en else ""
    la, le = warn_lines(ta, "ar") if ar else [], warn_lines(te, "en") if en else []
    warns = bool(la or le or (ar and WARN_AR.search(ar.get("title") or "")) or (en and WARN_EN.search(en.get("title") or "")))
    start = min(pub_time(x) for x in (ar, en) if x)
    end = report_end(ta, te, start)
    z = lambda d: d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    summary = {"id": f"qna-{top['id']}", "sent": z(start), "until": z(end), "warn": warns}
    if not warns:
        return None, summary
    said = " ".join([(ar or {}).get("title") or "", (en or {}).get("title") or ""] + la + le)
    waves, wind, gust, reach = report_figures(ta, te)
    rec = {"id": summary["id"], "src": "report", "sent": z(start), "onset": z(start), "expires": z(end), "sev": "Moderate",
           "marine": MARINE.search(said) is not None, "waves": waves}
    if wind:
        rec["wind"] = wind
    if gust:
        rec["wgust"] = gust
    if reach:
        rec["wmax"] = reach
    if ar:
        rec["ar"] = {"ev": "تحذير في تقرير الأرصاد اليومي", "hl": ar.get("title") or "", "d": " ".join(x + "." for x in la), "ins": "", "area": "", "url": ar.get("url") or ""}
    if en:
        rec["en"] = {"ev": "Warning in the Met daily report", "hl": en.get("title") or "", "d": " ".join(le), "ins": "", "area": "", "url": en.get("url") or ""}
    return rec, summary


def daily_report(raw_dir=None, pages=None):
    """(the newest report's warning as a list, [] when it warns of nothing; summary), or None when QNA failed."""
    got = {}
    for lang in ("ar", "en"):
        try:
            got[lang] = latest_report(lang, raw_dir, pages)
        except Exception as e:  # noqa: BLE001 - one language failing leaves the other
            print(f"qna {lang}: {e!r}", file=sys.stderr)
            got[lang] = False
    if got["ar"] is False and got["en"] is False:
        return None
    rec, summary = report_alert(got["ar"] or None, got["en"] or None)
    return ([rec] if rec else []), summary


def marine(old, raw_dir=None):
    """The CAP warnings plus the warning of the newest daily report. A source that fails keeps its last good part;
    QNA is read at most every QNA_EVERY however often the job runs."""
    old = old or {}
    now = datetime.now(timezone.utc)
    cap = warnings(old, raw_dir)
    last = old.get("report_fetched")
    recent = bool(last) and now - datetime.fromisoformat(last.replace("Z", "+00:00")) < QNA_EVERY
    rep = None if recent else daily_report(raw_dir)
    if cap is None and rep is None:
        return None
    base = cap if cap is not None else {k: v for k, v in old.items() if k not in ("report", "report_fetched")}
    out = dict(base or {"v": 1, "fetched": None, "src": "https://www.qweather.gov.qa/", "feed": CAP_RSS["ar"], "alerts": []})
    if rep is not None:
        recs, summary = rep
        out["report_fetched"] = now.strftime("%Y-%m-%dT%H:%M:%SZ")
        if summary:
            out["report"] = summary
    else:
        recs = [x for x in old.get("alerts", []) if x.get("src") == "report"]
        out.update({k: old[k] for k in ("report", "report_fetched") if old.get(k)})
    out["alerts"] = [x for x in out.get("alerts", []) if x.get("src") != "report"] + recs
    return out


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
    if os.path.isdir(raw):   # files left by one-off probes of other sources (Dec 2026)
        for n in os.listdir(raw):
            if n.startswith("probe") or n in ("cors.json", "qweather.json"):
                os.remove(os.path.join(raw, n))
    for name, fn in (("fish_prices.json", fish_prices), ("marine.json", marine)):
        path = os.path.join(out_dir, name)
        old = load(path)
        if name == "fish_prices.json" and old and old.get("fetched") and datetime.now(timezone.utc) - datetime.fromisoformat(old["fetched"].replace("Z", "+00:00")) < timedelta(hours=1):
            report[name] = "fresh enough"   # the bulletin changes once a day: spare the ministry's site on frequent runs
            continue
        new = fn(old, raw)
        if new:
            with open(path, "w", encoding="utf-8") as f:
                json.dump(new, f, ensure_ascii=False, separators=(",", ":"))
            report[name] = "updated"
        else:
            report[name] = "kept old" if os.path.exists(path) else "missing"
    if probe:
        for k, u in PROBE_EXTRA.items():
            get(u, raw, f"{k}.html", tries=1)
    print(json.dumps(report))



if __name__ == "__main__":
    main()
