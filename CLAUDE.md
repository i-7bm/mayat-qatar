# مايات قطر (Qatar Tides): notes for Claude

Phone-first PWA for fishing in Qatar. Arabic first (RTL), English second. Served by GitHub Pages from `docs/` on `main`: https://i-7bm.github.io/mayat-qatar/

The owner (H) prefers short replies in Gulf Arabic.

## Workflow

- Edit `src/` and `data/`. Never edit `docs/` by hand; it is build output.
- After any change: `python3 tools/build.py`, then `node tools/test_engine.js` (fails if a port's median error goes above 20 min).
- Every release: bump `VERSION` in `src/app.js` and `CACHE` in `src/sw.js` (`mayat-qatar-v3` → `v4` …). Otherwise installed copies keep serving the old cached version.
- Check at 390 px wide, in Arabic and English, in dark and light themes.

## Layout

- `src/core.js`: tide engine (`tideAt`, `tideExtremes`, `tideRange`), Qatar time helpers, prayer times, moon, Hijri, haml/fasad, bearings, and coordinate parsing and formatting. No DOM, so Node can test it.
- `src/app.js`: UI. Strings live in `STR.ar` and `STR.en`. Holds the tabs (today, tides, weather, prayer, tools), the tide scrubber (`scrubHtml` / `mountScrub`), weather, compass, GPS, converter, marks, trolling calculator and settings. Stations are injected at `/*@STATIONS@*/[]`.
- `src/template.html`: CSS (themes via CSS variables) and the page shell, with build placeholders.
- `src/sw.js`: offline cache. Cache-first for the app and fonts; weather always goes to the network.
- `data/stations.json`: ports with relative harmonic constants (M2 S2 N2 K2 K1 O1 P1 Q1 M4 MS4, amplitude relative to the largest, phase in degrees). `hm: [a, b]` gives metres ≈ a·h + b above chart datum. Abu Samra has no `hm`, so its level shows as a % of the range. `note` is an i18n key for ports marked approximate.
- `data/qmd_events.json`: QMD published high/low times used for validation (`[station, "H"|"L", epoch ms, group]`).
- `tools/fit/`: offline fitting of constants to QMD event times (Python, numpy, scipy). The 2026 QNA text bulletins swap the high/low labels; see `SWAPPED` in `qmd_events.py`.

## Facts the app relies on

- Qatar time is UTC+3 with no DST.
- Prayer times: Fajr 18°, Isha = Maghrib + 90 min, Asr at shadow factor 1.
- Haml/fasad by Hijri day: haml is days 12–19 and 27–4; fasad is days 5–11 and 20–26.
- Hijri dates come from `Intl` islamic-umalqura, with a ±1 day user adjustment.
- Accuracy against QMD, median minutes: Doha 8, Wakrah 7, Mesaieed 8, Al Khor 17, Ruwais 6, Dukhan 6, Abu Samra 8. Al Khor and Ras Laffan are flagged approximate in the UI.

## Rules

- Do not copy Navionics, C-MAP or Admiralty (UKHO) tide data into this public repo or the app. Use them only to check results by eye.
- No API keys in client code; the repo and the site are public. If a paid API is ever added, put a proxy (for example a Cloudflare Worker) in front of it.
- Keep the Open-Meteo attribution (CC BY 4.0) and the "not for navigation" notice.
