# مايات قطر · Qatar Tides

تطبيق ويب لصيادين قطر: الوقفة، السقي والثبر، أوقات المد والجزر مع رسم تسحبه وتعرف الوقت والمستوى بالضبط، الحمل والفساد وقوة التيار، التحذير البحري من الأرصاد، نشاط السمك (تقييم اليوم وأوقات الصيد الرئيسية والفرعية والأيام الجاية)، الرياح والطقس وتوقع سبعة أيام، أوقات الصلاة والقبلة، القمر (شروقه وغروبه وأنشط وقت وتقويم القمر للشهر العربي)، الإحداثيات والتحويل، حاسبة الترولنق، العلامات، والربطات (صيد وبحرية) بالخطوات مع صورة لكل خطوة، وأسعار السمك من نشرة وزارة التجارة والصناعة اليومية.

**افتح التطبيق:** https://i-7bm.github.io/mayat-qatar/

في الآيفون: افتحه في Safari ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية». المد والجزر والصلاة والقمر تشتغل بدون إنترنت، والطقس يحتاج اتصال.

المناطق: الدوحة، الوكرة، مسيعيد، الخور، راس لفان، الرويس، دخان، أبو سمرة، حالول.

> للاسترشاد فقط، مو للملاحة.

---

## English

A phone-first web app (installable PWA) for fishing in Qatar: waqfa countdown, rising/falling tide, a swipeable tide graph that reads the exact time and level under the cursor, haml/fasad and the day's current strength, the official marine warning with the wave heights and wind speed (read straight from the Meteorology Department's alert feeds whenever the app is open), the coming 30 days with both dates, haml or fasad and tides, fish activity (today's rating, its major and minor fishing times and a time cursor), the best days to go out this week (warnings, wind and seas against your own limits, with each day's tides and fish activity), wind, weather and a 7-day forecast, prayer times and qibla, the moon (rise, set, most active times, a Hijri-month moon calendar), coordinates and a converter, a trolling line calculator, saved marks, and a step-by-step knots guide (fishing and boat) with a drawing for each step, and fish prices from the Ministry of Commerce and Industry's daily bulletin, with a calculator that totals the fish and kilos you pick.

- **Tides** are computed on the device from harmonic constants (`data/stations.json`). The constants were fitted to the Qatar Meteorology Department's published high/low times. Median timing error is 6–8 min at most ports and about 17 min at Al Khor. Ras Laffan was fitted to a global tide model, so it is approximate. Simaisma has no table either: its constants are made between Doha's and Ras Laffan's, so it is approximate too. Halul has no tide table at all: the phone works its tides out once from Open-Meteo's ocean-model sea level and then keeps them offline (approximate).
- **Heights** in metres are approximate (≈), above chart datum.
- **Current strength** is how far the water rises and falls that day, as a share of the strongest day of the year at the same port (tidal current follows the rate of change of the level). It is worked out from the tide, not measured.
- **Moon** rise, set, transits and phases come from the main terms of Meeus' lunar theory: phases within a few minutes of USNO, rise and set within a few minutes of published tables. «Most active time» is the solunar major period, an hour either side of the moon passing overhead and underfoot.
- **Marine warnings and fish prices** are fetched by a GitHub Actions job (`.github/workflows/data.yml`) from the Civil Aviation Authority's official CAP warning feeds (the Meteorology Department's warnings), the Meteorology Department's daily weather report as published by Qatar News Agency (QNA), which carries its warnings when the CAP feed is not updated, and the ministry's daily maximum-price bulletin, and kept on the `data` branch for the app to read. The phone also reads the CAP feeds itself.
- **Fish activity** is an estimate in the manner of solunar fishing forecasts: the day's rating weighs the moon's phase (new and full best), the day's current strength and solunar periods that meet sunrise or sunset; the curve through the day adds first and last light and moving water.
- **Weather and sea state:** [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
- **Prayer times:** Qatar Calendar House times (Fajr 18°, Isha = Maghrib + 90 min). Doha and the east coast from Al Wakrah to Al Khor show Doha's official times; elsewhere they are computed for your position. They match QCH's 2026 Doha tables to the minute on 96–99 % of days, never more than 1 min out.

Not for navigation.

## Develop

```
python3 tools/build.py      # rebuild docs/ after editing src/ or data/
node tools/test_engine.js   # check tide times against QMD, current strength, the moon and fish activity
```

GitHub Pages serves `docs/` from the `main` branch. See `CLAUDE.md` for how the code is laid out.
