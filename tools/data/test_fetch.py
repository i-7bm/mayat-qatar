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
print("ok:", len(fish["items"]), "fish rows;", len(w["alerts"]), "warning;", json.dumps(m["en"])[:80])
