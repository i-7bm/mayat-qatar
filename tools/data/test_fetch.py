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

w = fs.warnings(None)
ids = [x["id"] for x in w["alerts"]]
assert ids == ["QA-2026-12-17-1"], ids          # the fog alert is long over
m = w["alerts"][0]
assert m["marine"] and m["ar"]["ev"] == "تحذير بحري" and m["expires"] == "2026-12-20T15:00:00Z" and m["onset"] == "2026-12-17T09:00:00Z", m
assert not fs.MARINE.search("طريق البحرين") and fs.MARINE.search("أمواج عالية في البحر")
print("ok:", len(fish["items"]), "fish rows;", len(w["alerts"]), "warning;", json.dumps(m["en"])[:80])
