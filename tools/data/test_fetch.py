"""Offline check of the parsers in fetch_sources.py against tools/data/fixtures (run: python3 tools/data/test_fetch.py)."""
import json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import fetch_sources as fs

FIX = os.path.join(os.path.dirname(__file__), "fixtures")
MAP = {fs.MOCI["ar"]: "moci_ar.html", fs.MOCI["en"]: "moci_en.html", fs.CAP_RSS["ar"]: "cap_rss.xml", fs.CAP_RSS["en"]: "cap_rss.xml"}
fs.get = lambda url, raw_dir=None, name=None, tries=3: open(os.path.join(FIX, MAP.get(url) or url.replace("fixture://", "")), encoding="utf-8").read()

fish = fs.fish_prices(None)
assert fish and len(fish["items"]) == 6, fish
assert fish["date"] == "2026-12-17", fish["date"]
a = fish["items"][2]
assert a["ar"] == "صافي غزال كبير" and a["en"] == "Big Safi Gazel" and a["kg"] == 94.0 and a["pk"] == 0.0, a
# a changed price keeps the old bulletin as "prev"
fish2 = fs.fish_prices({**fish, "items": [{**i, "kg": i["kg"] + 1} for i in fish["items"]], "date": "2026-12-16"})
assert fish2["prev"]["kg"]["Big Safi Gazel"] == 95.0 and fish2["prev"]["date"] == "2026-12-16", fish2["prev"]
# same bulletin again: nothing moves
fish3 = fs.fish_prices(fish2)
assert fish3["prev"] == fish2["prev"] and fish3["since"] == fish2["since"]

class FixedNow(fs.datetime):   # the warning fixtures are of 17 Dec 2026, so the tests read them on 18 Dec
    @classmethod
    def now(cls, tz=None):
        return cls(2026, 12, 18, 6, 0, tzinfo=tz or fs.timezone.utc)


real_datetime, fs.datetime = fs.datetime, FixedNow
w = fs.warnings(None)
ids = [x["id"] for x in w["alerts"]]
assert ids == ["QA-2026-12-17-1"], ids          # the fog alert is long over
m = w["alerts"][0]
assert m["marine"] and m["ar"]["ev"] == "تحذير بحري" and m["expires"] == "2026-12-20T15:00:00Z" and m["onset"] == "2026-12-17T09:00:00Z", m
assert not fs.MARINE.search("طريق البحرين") and fs.MARINE.search("أمواج عالية في البحر")
# the two feeds as the real ones come: one alert per language, minutes apart, Arabic text with a typo
two = {"rss": """<rss version="2.0"><channel><item><link>fixture://cap_two_en.xml</link></item><item><link>fixture://cap_two_ar.xml</link></item></channel></rss>"""}
alert = lambda ident, sent, lang, ev, d: f"""<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>{ident}</identifier><sent>{sent}</sent><status>Actual</status><msgType>Alert</msgType>
<info><language>{lang}</language><event>{ev}</event><severity>Moderate</severity><onset>{sent}</onset><expires>2026-12-20T15:20:00+03:00</expires><headline>{ev}</headline><description>{d}</description></info></alert>"""
docs = {"rss": two["rss"], "fixture://cap_two_en.xml": alert("E1", "2026-12-17T14:23:32+03:00", "en-US", "strong wind", "A marine warning is also in effect, as wave heights are expected to range between 7 to 13 feet."),
        "fixture://cap_two_ar.xml": alert("A1", "2026-12-17T14:21:21+03:00", "ar", "رياح قوية", "مع تحذير داخل البحر حيث يتراوح ارتفاع الموج ما بين 7- 113قدم احيانا")}
fs.get = lambda url, raw_dir=None, name=None, tries=3: docs["rss"] if url in fs.CAP_RSS.values() else docs[url]
w2 = fs.warnings(None)
assert len(w2["alerts"]) == 1 and set(w2["alerts"][0]) >= {"ar", "en"} and w2["alerts"][0]["waves"] == [7, 13], w2
assert w2["alerts"][0]["ar"]["d"].endswith("ما بين 7 إلى 13 قدم احيانا") and "113" in w2["alerts"][0]["ar"]["d_orig"], w2["alerts"][0]["ar"]
fs.datetime = real_datetime
# a figure far out of line (as on 17 Dec 2026: COFFER Big 2200.00 QR) is flagged, not changed
page = {u: open(os.path.join(FIX, f), encoding="utf-8").read().replace("29.00", "2900.00") for u, f in (("ar", "moci_ar.html"), ("en", "moci_en.html"))}
fs.get = lambda url, raw_dir=None, name=None, tries=3: page["ar" if url == fs.MOCI["ar"] else "en"]
f_odd = fs.fish_prices(None)
assert [i["kg"] for i in f_odd["items"] if i.get("odd")] == [2900.0], f_odd["items"]
# wind in knots, only when the warning gives figures (the fixture, like the real 17 Dec warning, says «fresh to strong»)
assert "wind" not in w2["alerts"][0] and "wmax" not in w2["alerts"][0], w2["alerts"][0]
assert fs.wind_kt({"en": {"d": "NW wind 18-28 KT, reaching 35 KT offshore. Seas 7 to 13 feet."}}) == ([18, 28], 35)
assert fs.wind_kt({"ar": {"d": "رياح شمالية غربية ١٥ إلى ٢٥ عقدة تصل إلى ٣٠ عقدة، والموج ٧ إلى ١٣ قدم"}}) == ([15, 25], 30)
assert fs.wind_kt({"en": {"d": "Winds gusting to 40 knots at times."}}) == (None, 40)
assert fs.wind_kt({"en": {"d": "Winds 20 to 30 KT, gusts 25 KT."}}) == ([20, 30], None)
assert fs.wind_kt({"en": {"d": "North-westerly winds ranging from fresh to strong speed, waves 7 to 13 feet."}}) == (None, None)
# the Met Department's daily report through QNA (v1.19). Fixtures: the real reports of 21 Dec evening (no warning)
# and 22 Dec morning (strong wind and high seas offshore), forecast sentences only
Q = json.load(open(os.path.join(FIX, "qna_reports.json"), encoding="utf-8"))
rec, summ = fs.report_alert(Q["warn_ar"], Q["warn_en"])
assert rec["id"] == "qna-1523077" and rec["src"] == "report" and rec["marine"], rec
assert rec["onset"] == "2026-12-22T03:21:59Z" and rec["expires"] == "2026-12-22T15:00:00Z", rec   # from 6:21 am to 6 pm Qatar time
assert rec["waves"] == [3, 8] and rec["wind"] == [8, 18] and rec.get("wmax") == 25, rec       # «3-5 ft, rising to 8 ft»
assert rec["ar"]["d"].startswith("حذرت إدارة الأرصاد الجوية من رياح قوية") and rec["en"]["d"].startswith("Offshore") and rec["ar"]["url"].startswith("https://qna.org.qa/ar-QA/"), rec
assert summ == {"id": "qna-1523077", "sent": "2026-12-22T03:21:59Z", "until": "2026-12-22T15:00:00Z", "warn": True}, summ
r_ar, _ = fs.report_alert(Q["warn_ar"], None)   # the Arabic report alone gives the same figures («هبات تصل إلى 25 عقدة» are gusts)
assert r_ar["waves"] == [3, 8] and r_ar["wind"] == [8, 18] and r_ar.get("wgust") == 25 and r_ar["expires"] == rec["expires"] and "en" not in r_ar, r_ar
r_calm, s_calm = fs.report_alert(Q["calm_ar"], Q["calm_en"])
assert r_calm is None and s_calm["warn"] is False and s_calm["until"] == "2026-12-22T03:00:00Z", s_calm   # «until 6:00 am on Tuesday»
r_mix, _ = fs.report_alert(Q["calm_ar"], Q["warn_en"])   # last evening's Arabic report does not join this morning's English one
assert r_mix and "ar" not in r_mix and r_mix["id"] == "qna-1523077", r_mix
assert fs.report_figures("", "Wind inshore will be northwesterly 10 to 20 knot gusting to 30 knot at times. Offshore, it will be northwesterly at a speed of 18 to 28 knot gusting to 36 knot at times. Sea state inshore will be 3 to 5 feet. Offshore, it will be 6 to 9 feet, surging to 13 feet at times. Visibility") == ([6, 13], [18, 28], 36, None)
assert fs.report_figures("", "Wind inshore will be northwesterly 12-22 KT. Offshore, it will be northwesterly 15-25 KT, gusting to 35 KT at times. Sea state inshore will be 3-5 ft, while offshore will be 4-8 ft, rises to 12 FT at times. Visibility") == ([4, 12], [15, 25], 35, None)
assert fs.report_figures("وتكون الرياح على الساحل وفي البحر، شمالية غربية بسرعة تتراوح بين 6 و16 عقدة على الساحل، وفي البحر تتراوح سرعتها بين 8 و18 عقدة، مع هبات تصل 20 عقدة شمالا. ويتراوح ارتفاع الموج على الساحل بين قدمين و4 أقدام.. وفي البحر يتراوح بين 3 و5 أقدام، ويرتفع إلى 6 أقدام شمالا. ويتراوح مدى الرؤية", "") == ([3, 6], [8, 18], 20, None)


def fixed(*t):
    class Now(real_datetime):
        @classmethod
        def now(cls, tz=None):
            return cls(*t, tzinfo=fs.timezone.utc).astimezone(tz) if tz else cls(*t, tzinfo=fs.timezone.utc)
    return Now


fs.datetime = fixed(2026, 12, 22, 7, 0)   # 10 am in Qatar
tokyo = {"id": 9, "title": "اليابان", "body": "<p>طوكيو في 22 ديسمبر /قنا/ حذرت وكالة الأرصاد الجوية اليابانية على الساحل الشرقي</p>", "publishDateTime": "2026-12-22T09:00:00", "url": ""}
older = {**tokyo, "id": 8, "publishDateTime": "2026-12-22T05:00:00"}
calls = []
def pages(lang, day, page):
    calls.append((lang, day.day, page))
    return {1: [tokyo], 2: [Q["warn_" + lang], older], 3: [older]}.get(page, []), 3
raw = tempfile.mkdtemp()
assert fs.latest_report("ar", raw, pages)["id"] == "1523072" and calls == [("ar", 22, 1), ("ar", 22, 2)], calls
calls.clear()
assert fs.latest_report("ar", raw, pages)["id"] == "1523072" and calls == [("ar", 22, 1), ("ar", 22, 2)], calls   # stops at the report it has
recs, s2 = fs.daily_report(raw, pages)
assert [x["id"] for x in recs] == ["qna-1523077"] and s2["warn"], (recs, s2)
# the marine file joins both sources; one failing keeps its last good part; QNA is read at most every 25 minutes
cap_ok = {"v": 1, "fetched": "2026-12-22T07:00:00Z", "src": "x", "feed": "y", "alerts": [{"id": "C1", "marine": True, "sent": "2026-12-17T08:00:00Z"}]}
real_warnings, real_daily = fs.warnings, fs.daily_report
fs.warnings, fs.daily_report = lambda old, raw_dir=None: cap_ok, lambda raw_dir=None: (recs, s2)
m1 = fs.marine(None)
assert [x["id"] for x in m1["alerts"]] == ["C1", "qna-1523077"] and m1["report"] == s2 and m1["report_fetched"] == "2026-12-22T07:00:00Z", m1
fs.daily_report = lambda raw_dir=None: (_ for _ in ()).throw(AssertionError("QNA read again within 25 minutes"))
m2 = fs.marine(m1)
assert [x["id"] for x in m2["alerts"]] == ["C1", "qna-1523077"] and m2["report"] == s2, m2
fs.datetime = fixed(2026, 12, 22, 8, 0)
fs.warnings, fs.daily_report = lambda old, raw_dir=None: None, lambda raw_dir=None: None
assert fs.marine(m1) is None                       # both failed: keep the old file
fs.daily_report = lambda raw_dir=None: ([], s_calm)
m3 = fs.marine(m1)                                 # the CAP feed failed, the new report warns of nothing
assert [x["id"] for x in m3["alerts"]] == ["C1"] and m3["fetched"] == "2026-12-22T07:00:00Z" and m3["report"] == s_calm, m3
fs.warnings, fs.daily_report = lambda old, raw_dir=None: {**cap_ok, "alerts": []}, lambda raw_dir=None: None
m4 = fs.marine(m1)                                 # QNA failed: the last report's warning stays
assert [x["id"] for x in m4["alerts"]] == ["qna-1523077"] and m4["report"] == s2, m4
fs.warnings, fs.daily_report, fs.datetime = real_warnings, real_daily, real_datetime
print("ok:", len(fish["items"]), "fish rows;", len(w["alerts"]), "warning;", "report:", rec["waves"], rec["wind"])
