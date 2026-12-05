# مايات قطر (Qatar Tides): notes for Claude

Phone-first PWA for fishing in Qatar. Arabic first (RTL), English second. Served by GitHub Pages from `docs/` on `main`: https://i-7bm.github.io/mayat-qatar/

The owner (H) prefers short replies in Gulf Arabic.

## Workflow

- Edit `src/` and `data/`. Never edit `docs/` by hand; it is build output.
- After any change: `python3 tools/build.py`, then `node tools/test_engine.js` (fails if a port's median error goes above 20 min, if haml days stop carrying clearly stronger currents than fasad days at Doha, or if the moon's phases drift over 10 min from USNO or its rise/set over 6 min from a published Umm Salal table), `node tools/test_prayer.js` (fails if a prayer is exact on under 95 % of days or ever more than 1 min out) and `node tools/test_fit.js` (checks the on-phone harmonic fit used for Halul against known ports).
- Every release: bump `VERSION` in `src/app.js` and `CACHE` in `src/sw.js` (`mayat-qatar-v3` → `v4` …). Otherwise installed copies keep serving the old cached version.
- Check at 390 px wide, in Arabic and English, in dark and light themes.

## Layout

- `src/core.js`: tide engine (`tideAt`, `tideExtremes`, `tideRange`), current strength (`dayMove`, `currentStrength`), Qatar time helpers, prayer times (`qatarPrayer`, `prayerTimes`, `QCH`), moon (`moonPos` from the main Meeus ch. 47 terms, `moonInfo` with the true elongation, `moonPhaseIdx`, `nextPhase`, `moonEvents` for rise, set and both transits), Hijri, haml/fasad, bearings, coordinate parsing and formatting, and the knot picture renderer `kfSvg` (see `data/knot_figs.json`). No DOM, so Node can test it.
- `src/app.js`: UI. Strings live in `STR.ar` and `STR.en`. Holds the tabs (today, tides, weather, prayer, tools), the tide scrubber (`scrubHtml` / `mountScrub`: day view only, since H had the Week button removed in v1.9.1; metre scale at the left edge, green fill rising and red falling), the weather and moon cards on Today (`wmCards`, filled by `todayWx`), the moon calendar sheet (`openMoonCal`, `hMonthStart`), weather (`wxFullHtml`, WMO codes to words and emoji in `wxInfo`), qibla compass, GPS, converter, marks, trolling calculator, the knots guide (`knotsHtml`) and settings. Stations are injected at `/*@STATIONS@*/[]` and knots at `/*@KNOTS@*/[]`.
- Trolling calculator: the code between `/* CALC-START */` and `/* CALC-END */` in `src/app.js` is copied verbatim (minus 2 spaces of indent) from `index.html` in H's repo i-7bm/trolling. To take a newer version ("take the last update for trolling"), replace that block whole, keep app-only additions (such as `sizeNounAr`) below it, and port any changes to how rods are stored or shown into `trState` / `updateRod`. Last synced with i-7bm/trolling 7d5839e (chart meter numbers in m mode, feet numbers in ft mode).
- `src/template.html`: CSS (themes via CSS variables) and the page shell, with build placeholders. Look (v1.6, modelled on how tidy H found the Kuwaiti app الوقفة, without copying its artwork): deep navy ground with an original contour-line pattern (`body::before`, masked SVG), our own logo mark (crescent over waves) centred in the header, a port pill that opens a list in the sheet, and on the home tab a date bar, three state tiles (الحركة / الماية / الهوا), the waqfa countdown with seconds, the day's highest high and lowest low with the wave range, then the draggable curve (green rising, red-orange falling). Colour tokens: `--up` rising (shown as سقي, the Qatari word; code keys stay `saji`), `--down` thabar, `--wind`, `--waqfa`, `--haml`, `--fasad`, `--topo`. Class names are global: `.mark` already belongs to saved marks, so the logo uses `.logo-mark`.
- `src/sw.js`: offline cache. Cache-first for the app and fonts; weather always goes to the network.
- Halul (`"dyn": "om"`, `"k": null` in `data/stations.json`) has no official tide table. On first use the phone fetches Open-Meteo marine `sea_level_height_msl` (past 92 days + 8 forecast days), fits constants with `fitTide` in core.js (M2 S2 N2 K1 O1 Q1 M4 MS4; K2 and P1 tied to S2 and K1), caches them in localStorage (`mayat-qatar:dyn:halul`) and refits after 60 days. Until then the Today and Tides tabs show a status card (`dynCard`). Heights are metres above the year's lowest predicted level. Approximate; the UI says so.
- `data/stations.json`: ports with relative harmonic constants (M2 S2 N2 K2 K1 O1 P1 Q1 M4 MS4, amplitude relative to the largest, phase in degrees). `hm: [a, b]` gives metres ≈ a·h + b above chart datum. Abu Samra has no `hm`, so its level shows as a % of the range. `note` is an i18n key for ports marked approximate.
- `data/knots.json`: the knots guide in Tools («الربطات»): 13 fishing knots and 9 boat knots, each with Arabic and English name, use, numbered steps and a tip, plus `yt`, the YouTube search behind «شوف فيديو». The steps are written for this app (do not paste text from knot sites); `build.py` stops if a knot lacks a field or its Arabic and English steps differ in number. Gulf words used: ميدار (hook), بلد (sinker), مكينة (reel), باورة (anchor), سويفل, برايد, ليدر.
- `data/knot_figs.json`: a drawing for each knot step (v1.11, H asked for pictures in the steps). Generated: edit `tools/knot_figs.py`, run it, then `build.py`, which joins each knot to its figure and stops if a figure's step count differs from the knot's. Strands are [x, y, depth] points in a 320-wide box; `kfSvg` draws a smooth curve through them and, where strands cross, puts the nearer one on top, so over/under comes from depth alone. A step lists the strands it shows, cut at a point index, plus arrows; `null` means no picture. `python3 tools/knot_figs.py --preview [ids]` writes `dist/knots_preview.html` with every picture under its English step. Check that each drawing is the real knot, not just the look: the reef knot was first drawn as a granny, which a crossing-sign count (writhe 0 for a reef, ±6 for a granny) caught. Colours come from CSS (`--kf-bg`, `--kf-sh`, `--accent-text`), so the pictures follow the theme; `knotPic` in app.js keeps each drawn step.
- `data/qmd_events.json`: QMD published high/low times used for validation (`[station, "H"|"L", epoch ms, group]`).
- `data/qch_doha_2026.json`: Qatar Calendar House Doha prayer times for Jun–Dec 2026 and Ramadan 1447, used by `test_prayer.js`.
- `tools/fit/`: offline fitting of constants to QMD event times (Python, numpy, scipy). The 2026 QNA text bulletins swap the high/low labels; see `SWAPPED` in `qmd_events.py`.

## Facts the app relies on

- Qatar time is UTC+3 with no DST.
- Prayer times follow the Qatar Calendar House (QCH) tables, the source Qatar's prayer apps use: Fajr 18°, Asr at shadow factor 1, Isha = Maghrib + 90 min (Ramadan too), plus QCH's precautions in `QCH` (fitted to its 2026 tables; Maghrib is fitted from the geometric sunset and gets about 1 extra minute in Ramadan). Al Wakrah to Al Khor and the sea off it (`inDohaZone`) use Doha's times, as QCH rules; anywhere else is computed for the point. The Prayer tab uses the phone's position after the user taps «حسب موقعي» (`S.prayGps`), otherwise the chosen port. QCH changed its precautions in late 2025, so refit `QCH` against new tables if `test_prayer.js` starts failing.
- Haml/fasad by Hijri day: haml is days 12–19 and 27–4; fasad is days 5–11 and 20–26.
- Current strength (`قوة التيار`, under «اليوم N من M» in the water tile and in the Tides tab) = the day's sum of level changes every 30 min, divided by the largest such day of 2026 at that port. 2026 averages at Doha: haml about 81 %, fasad about 59 %. Al Khor is more diurnal, so its strength does not follow haml/fasad.
- Moon: the calendar names each Hijri day by the moon at the midnight that opens it, with the four main phases spanning ±20° of elongation (about three nights each, like Gulf moon calendars). «أنشط وقت» is an hour either side of the upper and lower transit (solunar major periods). Moonrise/set use the moon's standard altitude 0.7275·parallax − 0.5667°.
- Weather (Open-Meteo) adds `weather_code`, `is_day`, `pressure_msl`, `visibility` and daily `weather_code`; the cache key is `mayat-qatar:wx3:`.
- Hijri dates come from `Intl` islamic-umalqura, with a ±1 day user adjustment.
- Accuracy against QMD, median minutes: Doha 8, Wakrah 7, Mesaieed 8, Al Khor 17, Ruwais 6, Dukhan 6, Abu Samra 8. Al Khor and Ras Laffan are flagged approximate in the UI.

## Rules

- Do not copy Navionics, C-MAP or Admiralty (UKHO) tide data into this public repo or the app. Use them only to check results by eye.
- No API keys in client code; the repo and the site are public. If a paid API is ever added, put a proxy (for example a Cloudflare Worker) in front of it.
- Keep the Open-Meteo attribution (CC BY 4.0) and the "not for navigation" notice.
