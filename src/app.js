{
'use strict';
const STATIONS = /*@STATIONS@*/[];
const KNOTS = /*@KNOTS@*/[];
const VERSION = '1.19';
const KEY = 'mayat-qatar:v1', MARKS_KEY = 'mayat-qatar:marks', WX_KEY = 'mayat-qatar:wx3:';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');

/* ================= strings ================= */
const STR = {
  ar: {
    app: 'مايات قطر', sub: 'المد والجزر والوقفة · بتوقيت قطر',
    today: 'اليوم', tides: 'المد والجزر', weather: 'الطقس', prayer: 'الصلاة', tools: 'الأدوات', home: 'الرئيسية',
    move: 'الحركة', water: 'الماية', windTile: 'الهوا', leftToWaqfa: 'باقي على الوقفة', hiLo: 'أعلى مد وأدنى جزر', highest: 'أعلى', lowest: 'أدنى',
    waveHt: 'ارتفاع الموج', wavesFromTo: 'من {a} إلى {b} م', untilT: 'إلى {t}', sajiW: 'سقي', thabarW: 'ثبر', choosePort: 'اختر المنطقة', halulNote: 'حالول ما لها جدول مد رسمي، فأوقاتها محسوبة على جوالك من نموذج بحري عالمي (\u2066Open\u2011Meteo\u2069)، وهي تقريبية.', dynLoading: 'جاري حساب مد {p} من النموذج البحري…', dynNeedNet: 'مد {p} يتحسب أول مرة من الإنترنت، وبعدها يشتغل بدون اتصال. تأكد من الاتصال وجرّب.', dynFitErr: 'ما قدرنا نحسب مد {p} من البيانات اللي وصلت. جرّب بعدين.', dynTry: 'احسب المد',
    nextWaqfa: 'الوقفة الجاية', hm: 'ساعات : دقائق باقية', waqfaH: 'وقفة المد {t}', waqfaL: 'وقفة الجزر {t}',
    saji: 'سقي ↑', thabar: 'ثبر ↓', sajiLong: 'الماية سقي (طالعة)', thabarLong: 'الماية ثبر (نازلة)',
    prev: 'السابقة {t}', next: 'الجاية {t}', high: 'مد', low: 'جزر', todayTides: 'مايات اليوم',
    haml: 'حمل', fasad: 'فساد', hamlD: 'تيار قوي', fasadD: 'تيار ضعيف', dayOf: 'اليوم {d} من {n}',
    hijriLbl: 'الشهر العربي', moon: 'القمر', lit: 'الإضاءة {p}٪',
    moonNames: ['محاق', 'هلال متزايد', 'التربيع الأول', 'أحدب متزايد', 'بدر', 'أحدب متناقص', 'التربيع الأخير', 'هلال متناقص'],
    sun: 'الشمس', sunrise: 'الشروق', sunset: 'الغروب',
    moonrise: 'شروق القمر', moonset: 'غروب القمر', active: 'أنشط وقت', nextPh: 'الطور الجاي', moonCal: 'تقويم القمر', ah: 'هـ',
    calHint: 'اضغط على أي يوم تشوف ماياته.', prevMonth: 'الشهر السابق', nextMonth: 'الشهر الجاي', curStr: 'قوة التيار', pctV: '{p}٪',
    dIn: ['اليوم', 'باكر', 'بعد يومين'], dInN: 'بعد {n} أيام', dInM: 'بعد {n} يوم',
    vis: 'الرؤية', km: 'كم', pres: 'الضغط', mb: 'مليبار', sec: 'ث', week7: 'توقع سبعة أيام', wxOff: 'بدون اتصال', wxMore: 'تفاصيل الطقس',
    wxc: { clear: 'صحو', mostly: 'صحو غالباً', partly: 'غائم جزئياً', cloudy: 'غائم', fog: 'ضباب', drizzle: 'رذاذ', rain: 'مطر', heavy: 'مطر غزير', showers: 'زخات مطر', storm: 'عاصفة رعدية', snow: 'ثلج' },
    wind: 'الرياح', windNow: 'الرياح الحين', gust: 'هبات', temp: 'الحرارة', hum: 'الرطوبة', waves: 'الموج', sst: 'حرارة البحر',
    period: 'الدورة', from: '{d}', updated: 'تحديث {t}', stale: 'محفوظ من {t} · بلا اتصال',
    wxLoading: 'جاري جلب الطقس…', wxErr: 'تعذّر جلب الطقس. تأكد من الاتصال بالإنترنت.', retry: 'إعادة المحاولة',
    next48: 'الـ 48 ساعة الجاية', week: 'الأسبوع', windMap: 'خريطة الرياح', wxSrc: 'بيانات الطقس: Open-Meteo.com',
    dirs: ['شمالية', 'شمالية شرقية', 'شرقية', 'جنوبية شرقية', 'جنوبية', 'جنوبية غربية', 'غربية', 'شمالية غربية'],
    bf: ['خفيف', 'معتدل', 'نشط', 'قوي', 'عاصف'], bft: 'بوفورت {n}',
    kn: 'عقدة', kmh: 'كم/س', ms: 'م/ث', m: 'م',
    prayers: { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' },
    nextPrayer: 'الصلاة الجاية', inT: 'بعد {t}', qibla: 'القبلة', qiblaDeg: 'اتجاه القبلة {d}° من الشمال الحقيقي',
    compassOn: 'تشغيل البوصلة', compassHint: 'خلّ الجوال مسطّح وبعيد عن الحديد والمكينة، ولف لين تصير الكعبة تحت المؤشر اللي فوق.',
    compassNo: 'البوصلة غير متاحة على هذا الجهاز أو المتصفح.', facing: 'أنت مواجه القبلة ✓',
    qiblaFrom: 'اتجاه القبلة من الشمال', qiblaStart: 'شغّل البوصلة ولف لين تصير الكعبة فوق', turnR: 'لف يمين {d}', turnL: 'لف يسار {d}',
    makkahKm: 'مكة المكرمة على بعد {km} كم', cardinals: ['ش', 'ق', 'ج', 'غ'],
    method: 'حسب دار التقويم القطري: الفجر على 18 درجة، العصر بظل المثل، العشاء بعد المغرب بساعة ونص. من الوكرة للخور نفس توقيت الدوحة، وغيرها (دخان، أبو سمرة، الشمال، البحر) محسوب لموقعك.',
    forLoc: 'حسب {p}', useMyLoc: 'حسب موقعي', locDoha: 'موقعك · توقيت الدوحة والساحل الشرقي', locNear: 'موقعك · قرب {p}',
    pos: 'موقعي', conv: 'المحوّل', marks: 'مواقعي', troll: 'الترولنق', knots: 'الربطات', prices: 'الأسعار',
    fpTitle: 'أسعار السمك', fpSrc: 'نشرة وزارة التجارة والصناعة اليومية: أعلى سعر مسموح للبيع.', fpDate: 'نشرة {d}', updAt: 'آخر تحديث {t}',
    fpSearch: 'دوّر على سمكة', fpKg: '{p} ر.ق/كيلو', fpPack: '{p} ر.ق/عبوة', fpNone: 'ما لقينا شي بهالاسم', fpLoading: 'نجيب النشرة…',
    fpFail: 'ما قدرنا نجيب النشرة. تأكد من الإنترنت وجرب بعدين.', fpOld: 'هذي آخر نشرة وصلتنا، مب نشرة اليوم.', fpOpen: 'افتح النشرة في موقع الوزارة',
    fpSort: ['ترتيب النشرة', 'الأرخص', 'الأغلى'], fpWas: 'كان {p}',
    mwOn: 'تحذير بحري', mwNone: 'ما في تحذير بحري اليوم', mwUnknown: 'ما قدرنا نتأكد من التحذير البحري', mwChecking: 'نتأكد من التحذير البحري…',
    mwUntil: 'إلى {t}', mwStarts: 'يبدأ {t}', mwWaves: 'الموج {a}–{b} قدم',
    mwWind: 'الرياح {a}–{b} {u}', mwWind1: 'الرياح {a} {u}', mwWindTo: 'الرياح تصل {g} {u}', mwReach: '، تصل {g}', mwWindFc: 'سرعة الرياح من توقعات الطقس في {p} خلال وقت التحذير',
    tripTitle: 'أيام الطلعة', tripSheet: 'أفضل أيام الطلعة', tripV: ['لا تطلع', 'بحذر', 'زين للطلعة'], tripDone: 'خلص وقت اليوم', tripNoFc: 'ما في توقعات',
    tripFrom: 'بحذر · من {t}', tripUntil: 'بحذر · لين {t}', tripWarnL: 'تحذير بحري', tripWaveOver: 'الموج يوصل {v} قدم', tripWindOver: 'الهوا يوصل {v} {u}', tripGustOver: 'الهبات توصل {v} {u}', tripNear: 'قريب من حدودك',
    tripWind: 'الهوا {d}{a}–{b} {u}', tripWind1: 'الهوا {d}{a} {u}', tripWave: 'الموج {a}–{b} قدم', tripWave1: 'الموج {a} قدم', tripBestT: 'أحسن وقت', tripBest: 'أحسن يوم',
    tripBestDay: 'أحسن يوم: {d} · نشاط السمك {f}', tripNone: 'ما في يوم مناسب على حدودك هالأسبوع', tripNeedWx: 'يبي توقعات الطقس، تأكد من الاتصال', tripLims: 'حدودك',
    tripLimWave: 'الموج', tripLimWind: 'الهوا', tripFt: 'قدم', tripDn: 'نزّل حد {k}', tripUp: 'زود حد {k}',
    tripLimHint: 'حطها على حسب طرادك. اليوم يصير «زين» إذا ما في تحذير بحري، والموج والهوا تحت حدودك من قبل الشروق بساعتين لين بعد الغروب بساعتين. الهبات تنقبل لين مرة ونص حد الهوا تقريباً.',
    tripHours: 'ساعة بساعة', tripTimeH: 'الوقت', tripWaterH: 'الماية', tripApprox: 'تقريبي', tripToday: 'اليوم',
    tripAlStale: 'التحذيرات ما تحدثت من فترة ({a})، فتأكد من الأرصاد قبل لا تطلع.',
    tripNote: 'الهوا والموج من توقعات Open-Meteo للمنطقة، وأدقها لأول 3 أيام. التحذيرات من الأرصاد الجوية. للاسترشاد فقط وليست للملاحة.', fpBad: 'السعر غلط في النشرة',
    fcTitle: 'حاسبة السمك', fcHint: 'اضغط + جنب أي سمكة تحت عشان تضيفها، وبعدين حط كم كيلو.', fcTotal: 'المجموع', fcNote: 'حسب أعلى سعر مسموح في النشرة.',
    fcClear: 'امسح الكل', fcAdd: 'أضف {n} للحاسبة', fcAdded: '{n} · {k} كيلو', fcKg: 'كيلو', fcNoPrice: 'ما له سعر في النشرة', fcLess: 'نص كيلو أقل',
    fcMore: 'نص كيلو زيادة', fcDel: 'شيل {n}', fcQr: '{p} ر.ق', fcKgOf: 'كم كيلو {n}', fcSee: 'شوف الحاسبة',
    mwNew: 'نزل تحذير بحري جديد', daysTitle: 'الأيام الجاية', daysHint: 'اضغط على أي يوم عشان تشوف مده وجزره', daysMoon: 'تقويم القمر', mwFrom: 'من {a} إلى {b}', mwTitle: 'التحذيرات', mwSrc: 'المصدر: الأرصاد الجوية القطرية: تنبيهاتها الرسمية (الهيئة العامة للطيران المدني) وتقريرها اليومي اللي تنشره وكالة الأنباء القطرية (قنا).',
    mwOther: 'تنبيهات ثانية', mwOpen: 'افتح موقع الأرصاد', mwNoneLong: 'ما في تحذير بحري ساري من الأرصاد حسب آخر تحديث.',
    mwPend: 'ما تأكدنا من التحذير البحري', mwPendWas: 'آخر تحذير لين {t}', mwPendLong: 'آخر تقرير يومي للأرصاد كان فيه تحذير بحري لين {t}، والتقرير اللي بعده ما وصلنا للحين. لا تعتمد على إن التحذير خلص قبل لا تتأكد.',
    mwRep: 'من تقرير الأرصاد اليومي ({t})', mwRepOpen: 'اقرأ التقرير', mwRepChk: 'التقرير اليومي: آخر تحقق {t}',
    kAll: 'الكل', kFish: 'صيد', kBoat: 'بحرية', kSteps: 'الخطوات', kTip: 'نصيحة', kVideo: 'شوف فيديو',
    fish: 'نشاط السمك', faLv: ['ضعيف', 'متوسط', 'عالي'], faMaj: 'رئيسية', faMin: 'فرعية', faNow: 'الحين فترة {k} إلى {t}',
    faNext: 'الجاية: فترة {k} من {a} إلى {b}', faNone: 'خلصت فترات اليوم', faMore: 'التفاصيل', faTimes: 'أوقات الصيد',
    faWhy: 'ليش هالتقييم', faMoon: 'طور القمر', faTide: 'قوة التيار', faLight: 'فترات مع الشروق أو الغروب', faRise: 'مع الشروق',
    faSet: 'مع الغروب', faAt: 'نشاط {l} {p}', faIn: 'فترة {k}', faDrag: 'اسحب على الرسم عشان تشوف أي وقت', faDays: 'أيام نشاط السمك', faBest: 'أحسن فترة: {k} من {a} إلى {b}', faPrev: 'من البارحة', faSlider: 'الوقت على رسم نشاط السمك', faNoTide: 'ما في جدول مد لهالميناء بعد، فحسبنا التيار على يوم عادي.',
    faNote: 'تقدير من القمر والشمس وحركة الماية مثل جداول السولونار، مب وعد. الرئيسية: القمر فوق أو تحت، ساعة قبل وبعد. الفرعية: شروق القمر وغروبه، نص ساعة قبل وبعد.',
    kTest: 'جرّب كل ربطة بشدة قوية قبل ما تعتمد عليها، خصوصاً في ربط القارب والباورة.',
    locate: 'حدد موقعي', locating: 'جاري تحديد الموقع…', acc: 'الدقة ± {m} م',
    geoErr: 'ما قدرنا نحدد موقعك. فعّل خدمة الموقع للمتصفح وحاول مرة ثانية.', geoNo: 'تحديد الموقع غير متاح هنا.',
    ddm: 'درجات ودقائق (GPS)', dms: 'درجات ودقائق وثواني', dd: 'درجات عشرية',
    copy: 'نسخ', copied: 'تم النسخ', save: 'حفظ الموقع', openMap: 'افتح في الخرائط',
    convHint: 'الصق أو اكتب الإحداثيات بأي صيغة', convBad: 'ما قدرنا نقرأ الإحداثيات. مثال: 25 17.502 N 51 32.070 E',
    marksEmpty: 'ما عندك مواقع محفوظة. احفظ محدق أو قرقور من «موقعي» أو «المحوّل».',
    name: 'الاسم', note: 'ملاحظة', kind: 'النوع', kinds: { spot: 'محدق', trap: 'قرقور', other: 'أخرى' },
    add: 'إضافة', cancel: 'إلغاء', del: 'حذف', delAsk: 'متأكد تحذف «{n}»؟ اضغط حذف مرة ثانية.', copyAll: 'نسخ الكل',
    away: '{km} كم · اتجاه {b}°', nearest: 'الأقرب', saved: 'تم الحفظ',
    settings: 'الإعدادات', lang: 'اللغة', theme: 'المظهر', themes: { auto: 'تلقائي', dark: 'ليلي', light: 'نهاري' },
    text: 'حجم الخط', textN: 'عادي', textB: 'كبير', timeFmt: 'صيغة الوقت', h24: '24 ساعة', h12: '12 ساعة',
    windU: 'وحدة الرياح', hadj: 'تعديل الشهر العربي', hadjHint: 'إذا كان الشهر عندكم يبدأ قبل أو بعد التقويم بيوم.',
    close: 'إغلاق', am: 'ص', pm: 'م', approx: 'تقريبي',
    disclaimer: 'أوقات المد محسوبة على جوالك من نموذج توافقي مُعاير على جداول إدارة الأرصاد الجوية القطرية. الفرق المعتاد أقل من 15 دقيقة، وقد يزيد في أيام الفساد لما تطول الوقفة. الرياح القوية والضغط تقدّم وتأخّر الماية. للاسترشاد فقط وليست للملاحة.',
    khorNote: 'بيانات الخور الرسمية قليلة، فأوقاتها تقريبية أكثر من باقي المناطق.',
    laffanNote: 'راس لفان ما لها جدول من الأرصاد، فأوقاتها من نموذج مد عالمي (FES) وتقريبية أكثر من باقي المناطق.',
    simaismaNote: 'سميسمة ما لها جدول من الأرصاد، فأوقاتها محسوبة بين الدوحة وراس لفان، وتقريبية أكثر من باقي المناطق.',
    worksOffline: 'المد والصلاة والقمر تشتغل بدون إنترنت. الطقس يحتاج اتصال.',
    gpsPort: 'الأقرب لي',
    scrubHint: 'اسحب الرسم يمين ويسار',
    nowBtn: 'الحين', approxM: '≈ {v} م', levelPct: '{p}٪ من المدى',
    nextFrom: 'الوقفة الجاية بعد {d}: {k} الساعة {t}', heightsNote: 'الارتفاعات تقريبية، فوق صفر الخريطة.',
    tr: { live: 'طعم حي', hammour: 'هامور', spoon: 'كنعد', line: 'الخيط', depth: 'العمق', speed: 'سرعة الجدول',
      rod: 'سنارة {n}', addRod: '+ سنارة', hint: 'اكتب العمق يطلع لك الخيط، أو اكتب الخيط يطلع لك العمق.',
      foot: 'النتائج من أرقام الجدول نفسه: أمتاره لما تختار م وأقدامه لما تختار قدم، ومحسوبة بين الصفوف، وتصح على سرعة الجدول بس. اللون = 10 م من الخيط الملوّن. في جدول الطعم الحي غلطتين مطبوعة صحّحناها: بلد 8 على 30 م عمقه 6.9 م (22.5 قدم، مطبوع 9 م)، وبلد 16 على 110 م عمقه 53.6 م (176 قدم، مطبوع 41 م). بيانات الجداول: @alrashed_trolling' }
  },
  en: {
    app: 'Qatar Tides', sub: 'Tides, waqfa and haml · Qatar time',
    today: 'Today', tides: 'Tides', weather: 'Weather', prayer: 'Prayer', tools: 'Tools', home: 'Home',
    move: 'Movement', water: 'Water', windTile: 'Wind', leftToWaqfa: 'Time to the waqfa', hiLo: 'Highest high, lowest low', highest: 'Highest', lowest: 'Lowest',
    waveHt: 'Wave height', wavesFromTo: '{a} to {b} m', untilT: 'until {t}', sajiW: 'Saqi', thabarW: 'Thabar', choosePort: 'Choose a port', halulNote: 'Halul has no official tide table, so its times are worked out on your phone from a global ocean model (Open-Meteo). They are approximate.', dynLoading: 'Working out the {p} tide from the ocean model…', dynNeedNet: 'The {p} tide is worked out once from the internet, then it works offline. Check your connection and try again.', dynFitErr: "Couldn't work out the {p} tide from the data received. Try again later.", dynTry: 'Work out the tide',
    nextWaqfa: 'Next waqfa', hm: 'hours : minutes left', waqfaH: 'High-water stand {t}', waqfaL: 'Low-water stand {t}',
    saji: 'Saqi ↑', thabar: 'Thabar ↓', sajiLong: 'Saqi: water rising', thabarLong: 'Thabar: water falling',
    prev: 'Last {t}', next: 'Next {t}', high: 'High', low: 'Low', todayTides: "Today's tides",
    haml: 'Haml', fasad: 'Fasad', hamlD: 'strong current', fasadD: 'weak current', dayOf: 'day {d} of {n}',
    hijriLbl: 'Hijri date', moon: 'Moon', lit: '{p}% lit',
    moonNames: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
    sun: 'Sun', sunrise: 'Sunrise', sunset: 'Sunset',
    moonrise: 'Moonrise', moonset: 'Moonset', active: 'Most active', nextPh: 'Next phase', moonCal: 'Moon calendar', ah: 'AH',
    calHint: 'Tap a day to see its tides.', prevMonth: 'Previous month', nextMonth: 'Next month', curStr: 'Current', pctV: '{p}%',
    dIn: ['today', 'tomorrow', 'in 2 days'], dInN: 'in {n} days', dInM: 'in {n} days',
    vis: 'Visibility', km: 'km', pres: 'Pressure', mb: 'hPa', sec: 's', week7: '7-day forecast', wxOff: 'Offline', wxMore: 'Weather details',
    wxc: { clear: 'Clear', mostly: 'Mostly clear', partly: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', heavy: 'Heavy rain', showers: 'Showers', storm: 'Thunderstorm', snow: 'Snow' },
    wind: 'Wind', windNow: 'Wind now', gust: 'gusts', temp: 'Temp', hum: 'Humidity', waves: 'Waves', sst: 'Sea temp',
    period: 'period', from: 'from {d}', updated: 'Updated {t}', stale: 'Saved {t} · offline',
    wxLoading: 'Loading weather…', wxErr: "Couldn't load the weather. Check your connection.", retry: 'Try again',
    next48: 'Next 48 hours', week: 'This week', windMap: 'Wind map', wxSrc: 'Weather data: Open-Meteo.com',
    dirs: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    bf: ['Light', 'Moderate', 'Fresh', 'Strong', 'Gale'], bft: 'Beaufort {n}',
    kn: 'kn', kmh: 'km/h', ms: 'm/s', m: 'm',
    prayers: { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' },
    nextPrayer: 'Next prayer', inT: 'in {t}', qibla: 'Qibla', qiblaDeg: 'Qibla bearing {d}° from true north',
    compassOn: 'Start compass', compassHint: 'Hold the phone flat, away from steel and the engine, and turn until the Kaaba sits under the marker at the top.',
    compassNo: "The compass isn't available on this device or browser.", facing: 'You are facing the qibla ✓',
    qiblaFrom: 'qibla bearing from north', qiblaStart: 'Start the compass and turn until the Kaaba is at the top', turnR: 'Turn right {d}', turnL: 'Turn left {d}',
    makkahKm: 'Makkah is {km} km away', cardinals: ['N', 'E', 'S', 'W'],
    method: 'Qatar Calendar House times: Fajr 18°, Asr at one shadow length, Isha 90 min after Maghrib. Al Wakrah to Al Khor use Doha times; elsewhere (Dukhan, Abu Samra, Al Shamal, at sea) times are computed for your position.',
    forLoc: 'For {p}', useMyLoc: 'Use my position', locDoha: 'your position (Doha and east coast times)', locNear: 'your position, near {p}',
    pos: 'Position', conv: 'Convert', marks: 'Marks', troll: 'Trolling', knots: 'Knots', prices: 'Prices',
    fpTitle: 'Fish prices', fpSrc: "The Ministry of Commerce and Industry's daily bulletin: the highest price allowed.", fpDate: 'Bulletin of {d}', updAt: 'Updated {t}',
    fpSearch: 'Search a fish', fpKg: 'QR {p}/kg', fpPack: 'QR {p}/pack', fpNone: 'No fish by that name', fpLoading: 'Getting the bulletin…',
    fpFail: "Couldn't get the bulletin. Check the internet and try later.", fpOld: "This is the last bulletin we got, not today's.", fpOpen: 'Open the bulletin on the ministry site',
    fpSort: ['Bulletin order', 'Cheapest', 'Dearest'], fpWas: 'was {p}',
    mwOn: 'Marine warning', mwNone: 'No marine warning today', mwUnknown: "Couldn't check for a marine warning", mwChecking: 'Checking for a marine warning…',
    mwUntil: 'until {t}', mwStarts: 'starts {t}', mwWaves: 'seas {a}–{b} ft',
    mwWind: 'wind {a}–{b} {u}', mwWind1: 'wind {a} {u}', mwWindTo: 'wind reaching {g} {u}', mwReach: ', reaching {g}', mwWindFc: 'Wind speed from the weather forecast at {p} for the warning period',
    tripTitle: 'Days to go out', tripSheet: 'Best days to go out', tripV: ['Stay in', 'With care', 'Good to go'], tripDone: 'Day is over', tripNoFc: 'No forecast',
    tripFrom: 'With care · from {t}', tripUntil: 'With care · until {t}', tripWarnL: 'Marine warning', tripWaveOver: 'seas up to {v} ft', tripWindOver: 'wind up to {v} {u}', tripGustOver: 'gusts up to {v} {u}', tripNear: 'close to your limits',
    tripWind: 'wind {d}{a}–{b} {u}', tripWind1: 'wind {d}{a} {u}', tripWave: 'seas {a}–{b} ft', tripWave1: 'seas {a} ft', tripBestT: 'best time', tripBest: 'Best day',
    tripBestDay: 'Best day: {d} · fish activity {f}', tripNone: 'No day this week within your limits', tripNeedWx: 'Needs the weather forecast; check your connection', tripLims: 'Your limits',
    tripLimWave: 'Seas', tripLimWind: 'Wind', tripFt: 'ft', tripDn: 'Lower the {k} limit', tripUp: 'Raise the {k} limit',
    tripLimHint: 'Set them for your boat. A day is good when there is no marine warning and the seas and wind stay under your limits from two hours before sunrise to two hours after sunset. Gusts may reach about one and a half times the wind limit.',
    tripHours: 'Hour by hour', tripTimeH: 'Time', tripWaterH: 'Tide', tripApprox: 'rough', tripToday: 'Today',
    tripAlStale: 'The warnings have not updated for a while ({a}); check with the Meteorology Department before you go.',
    tripNote: 'Wind and seas come from the Open-Meteo forecast for the area, best for the first 3 days. Warnings come from the Meteorology Department. A guide only, not for navigation.', fpBad: 'Wrong price in the bulletin',
    fcTitle: 'Fish calculator', fcHint: 'Tap + next to any fish below to add it, then set the kilos.', fcTotal: 'Total', fcNote: 'At the highest price the bulletin allows.',
    fcClear: 'Clear all', fcAdd: 'Add {n} to the calculator', fcAdded: '{n} · {k} kg', fcKg: 'kg', fcNoPrice: 'No price in the bulletin', fcLess: 'Half a kilo less',
    fcMore: 'Half a kilo more', fcDel: 'Remove {n}', fcQr: 'QR {p}', fcKgOf: 'Kilos of {n}', fcSee: 'See the calculator',
    mwNew: 'New marine warning', daysTitle: 'Coming days', daysHint: 'Tap a day to see its tides', daysMoon: 'Moon calendar', mwFrom: 'from {a} to {b}', mwTitle: 'Warnings', mwSrc: "Source: Qatar Meteorology Department: its official alerts (Civil Aviation Authority) and its daily report as published by Qatar News Agency (QNA).",
    mwOther: 'Other alerts', mwOpen: 'Open the Meteorology site', mwNoneLong: 'No marine warning from the Meteorology Department is in force as of the last update.',
    mwPend: 'Marine warning unconfirmed', mwPendWas: 'last one until {t}', mwPendLong: "The Met Department's last daily report carried a marine warning until {t}, and its next report hasn't reached us yet. Don't assume the warning is over until you've checked.",
    mwRep: "from the Met Department's daily report ({t})", mwRepOpen: 'Read the report', mwRepChk: 'Daily report: last checked {t}',
    kAll: 'All', kFish: 'Fishing', kBoat: 'Boat', kSteps: 'Steps', kTip: 'Tip', kVideo: 'Watch a video',
    fish: 'Fish activity', faLv: ['Low', 'Average', 'High'], faMaj: 'major', faMin: 'minor', faNow: 'Now: {k} period until {t}',
    faNext: 'Next: {k} period {a} – {b}', faNone: "Today's periods are over", faMore: 'Details', faTimes: 'Fishing times',
    faWhy: 'Why this rating', faMoon: 'Moon phase', faTide: 'Current', faLight: 'Periods at sunrise or sunset', faRise: 'at sunrise',
    faSet: 'at sunset', faAt: '{l} activity {p}', faIn: '{k} period', faDrag: 'Drag across the chart to read any time', faDays: 'Fish activity by day', faBest: 'Best: {k} period {a} – {b}', faPrev: 'from the night before', faSlider: 'Time on the fish activity chart', faNoTide: "No tide table for this port yet, so a typical day's current is used.",
    faNote: 'An estimate from the moon, the sun and the moving water, like solunar tables, not a promise. Major: the moon overhead or underfoot, an hour either side. Minor: moonrise and moonset, half an hour either side.',
    kTest: 'Test every knot with a hard pull before you rely on it, especially when tying up the boat or the anchor.',
    locate: 'Find my position', locating: 'Finding your position…', acc: 'accuracy ± {m} m',
    geoErr: "Couldn't get your position. Turn on location for the browser and try again.", geoNo: "Location isn't available here.",
    ddm: 'Degrees, minutes (GPS)', dms: 'Degrees, minutes, seconds', dd: 'Decimal degrees',
    copy: 'Copy', copied: 'Copied', save: 'Save mark', openMap: 'Open in Maps',
    convHint: 'Paste or type coordinates in any format', convBad: "Couldn't read those coordinates. Example: 25 17.502 N 51 32.070 E",
    marksEmpty: 'No saved marks yet. Save a fishing spot or a trap from Position or Convert.',
    name: 'Name', note: 'Note', kind: 'Type', kinds: { spot: 'Fishing spot', trap: 'Trap (gargoor)', other: 'Other' },
    add: 'Add', cancel: 'Cancel', del: 'Delete', delAsk: 'Delete “{n}”? Tap Delete again.', copyAll: 'Copy all',
    away: '{km} km · bearing {b}°', nearest: 'Nearest', saved: 'Saved',
    settings: 'Settings', lang: 'Language', theme: 'Theme', themes: { auto: 'Auto', dark: 'Night', light: 'Day' },
    text: 'Text size', textN: 'Normal', textB: 'Large', timeFmt: 'Time format', h24: '24-hour', h12: '12-hour',
    windU: 'Wind unit', hadj: 'Hijri date adjustment', hadjHint: 'If the month starts a day earlier or later where you are.',
    close: 'Close', am: 'am', pm: 'pm', approx: 'approximate',
    disclaimer: "Tide times are computed on your phone from a harmonic model fitted to Qatar Meteorology Department tables. They usually agree within 15 minutes, less closely on fasad days when the water stands for a long time. Strong wind and pressure move the tide earlier or later. For guidance only, not for navigation.",
    khorNote: 'Official data for Al Khor is thin, so its times are rougher than the other ports.',
    laffanNote: 'QMD publishes no table for Ras Laffan, so its times come from a global tide model (FES) and are rougher than the other ports.',
    simaismaNote: 'QMD publishes no table for Simaisma, so its times are worked out between Doha and Ras Laffan and are rougher than the other ports.',
    worksOffline: 'Tides, prayer times and the moon work offline. Weather needs a connection.',
    gpsPort: 'Nearest to me',
    scrubHint: 'Drag the graph left or right',
    nowBtn: 'Now', approxM: '≈ {v} m', levelPct: '{p}% of range',
    nextFrom: 'Next waqfa in {d}: {k} at {t}', heightsNote: 'Heights are approximate, above chart datum.',
    tr: { live: 'Live bait', hammour: 'Hammour', spoon: 'King fish', line: 'Line', depth: 'Depth', speed: 'Chart speed',
      rod: 'Rod {n}', addRod: '+ Add rod', hint: 'Type the depth to get the line, or type the line to get the depth.',
      foot: "Results use the chart's own numbers: its meters in m mode and its feet in ft mode, worked out between rows. They hold only at the chart speed. 1 color = 10 m of metered line. Two misprints on the Live Bait chart are corrected: lead 8 at 30 m is 6.9 m (22.5 ft, printed 9 m) and lead 16 at 110 m is 53.6 m (176 ft, printed 41 m). Chart data: @alrashed_trolling" }
  }
};
const MONTHS = {
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};
const WEEKDAYS = { ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
const HMONTHS = {
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
  en: ['Muharram', 'Safar', "Rabi' I", "Rabi' II", 'Jumada I', 'Jumada II', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah']
};

/* ================= settings ================= */
const DEF = { tab: 'today', station: 'doha', lang: 'ar', theme: 'auto', big: false, h12: false, wind: 'kn', hadj: 0, tool: 'pos', tday: 0, prayGps: false, cart: [], trip: { wave: 3, wind: 15 },
  troll: { tab: 'spoon', depthUnit: 'm', rods: null } };
function loadS() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
  const o = Object.assign({}, DEF, s && typeof s === 'object' ? s : {});
  if (!['today', 'tides', 'weather', 'prayer', 'tools'].includes(o.tab)) o.tab = 'today';
  if (!STATIONS.some(x => x.id === o.station)) o.station = 'doha';
  if (!['ar', 'en'].includes(o.lang)) o.lang = 'ar';
  if (!['auto', 'dark', 'light'].includes(o.theme)) o.theme = 'auto';
  if (!['kn', 'kmh', 'ms'].includes(o.wind)) o.wind = 'kn';
  o.hadj = [-1, 0, 1].includes(o.hadj) ? o.hadj : 0;
  delete o.zoom;
  o.tday = 0;
  if (!['pos', 'conv', 'marks', 'troll', 'knots', 'prices'].includes(o.tool)) o.tool = 'pos';
  if (!o.troll || typeof o.troll !== 'object') o.troll = Object.assign({}, DEF.troll);
  const tp = o.trip && typeof o.trip === 'object' ? o.trip : {};
  o.trip = { wave: Number.isInteger(tp.wave) && tp.wave >= 1 && tp.wave <= 12 ? tp.wave : 3, wind: Number.isInteger(tp.wind) && tp.wind >= 5 && tp.wind <= 40 ? tp.wind : 15 };
  o.cart = Array.isArray(o.cart) ? o.cart.filter(x => x && typeof x.en === 'string' && Number.isFinite(x.kg) && x.kg > 0).slice(0, 60) : [];
  return o;
}
const S = loadS();
function saveS() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }
let MARKS = [];
try { const m = JSON.parse(localStorage.getItem(MARKS_KEY) || '[]'); if (Array.isArray(m)) MARKS = m.filter(x => x && Number.isFinite(x.lat) && Number.isFinite(x.lon)); } catch (e) { MARKS = []; }
function saveMarks() { try { localStorage.setItem(MARKS_KEY, JSON.stringify(MARKS)); } catch (e) { /* storage blocked */ } }

function t(k, v) {
  const L = STR[S.lang];
  let s = k.split('.').reduce((o, p) => (o == null ? o : o[p]), L);
  if (s == null) s = k.split('.').reduce((o, p) => (o == null ? o : o[p]), STR.en);
  if (typeof s !== 'string') return s;
  if (v) for (const n in v) s = s.split('{' + n + '}').join(v[n]);
  return s;
}
const station = () => STATIONS.find(x => x.id === S.station) || STATIONS[0];
const sName = st => S.lang === 'ar' ? st.ar : st.en;

/* ================= formatting ================= */
function fmtT(ms) {
  const p = qParts(ms);
  if (!S.h12) return pad(p.hh) + ':' + pad(p.mi);
  const h = p.hh % 12 || 12;
  return h + ':' + pad(p.mi) + ' ' + (p.hh < 12 ? t('am') : t('pm'));
}
// a time range; each time is isolated so Arabic ص/م suffixes keep their place and the range follows the reading direction
const rangeHtml = (a, b) => `<bdi>${esc(fmtT(a))}</bdi> – <bdi>${esc(fmtT(b))}</bdi>`;
// time with a small am/pm suffix, for the big figures
function timeHtml(ms) {
  const s = fmtT(ms), m = s.match(/^(\S+) (\S+)$/);
  return m ? `${esc(m[1])}<small style="font-size:.55em;margin-inline-start:3px">${esc(m[2])}</small>` : esc(s);
}
function fmtDur(ms) {
  const mins = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(mins / 60), m = mins % 60;
  return S.lang === 'ar' ? (h ? `${h} س ${m} د` : `${m} د`) : (h ? `${h} h ${m} min` : `${m} min`);
}
function dateLbl(ms, long) {
  const p = qParts(ms);
  const wd = WEEKDAYS[S.lang][p.wd], mo = MONTHS[S.lang][p.m - 1];
  return S.lang === 'ar' ? `${long ? wd + ' ' : ''}${p.d} ${mo}` : `${long ? wd + ' ' : ''}${p.d} ${mo}`;
}
function hijriOfMs(ms) { const p = qParts(ms); return hijriOf(p.y, p.m, p.d, S.hadj); }
function hijriLbl(h) { return `${h.d} ${HMONTHS[S.lang][h.m - 1]} ${h.y}`; }
function dirName(deg) { return t('dirs')[Math.round(((deg % 360) + 360) % 360 / 45) % 8]; }
function windVal(kn) { const v = S.wind === 'kmh' ? kn * 1.852 : S.wind === 'ms' ? kn * 0.514444 : kn; return Math.round(v); }
function windUnit() { return t(S.wind); }
function beaufort(kn) { const lim = [1, 4, 7, 11, 17, 22, 28, 34, 41, 48, 56, 64]; let b = 0; while (b < lim.length && kn >= lim[b]) b++; return b; }
function bfTier(kn) { return kn < 11 ? 0 : kn < 17 ? 1 : kn < 22 ? 2 : kn < 28 ? 3 : 4; }
const BF_COL = ['var(--b1)', 'var(--b2)', 'var(--b3)', 'var(--b4)', 'var(--b5)'];

/* ================= icons ================= */
const I = {
  gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  today: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/></svg>',
  pinFill: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.4 7-12a7 7 0 0 0-14 0c0 5.6 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.7" fill="var(--panel)"/></svg>',
  caret: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 9h13L12 16.5z" fill="currentColor"/></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cal: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="1.5" fill="currentColor" stroke="none"/></svg>',
  plusSm: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  xSm: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  calcSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 6.5h7"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h3.5"/></svg>',
  boatSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 15.5h18l-2.6 4.5H5.6z"/><path d="M12 3v12.5"/><path d="M12 4.5l6.5 9H12"/><path d="M12 7.5l-4.5 6H12"/></svg>',
  tpGo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  tpCare: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 6v8"/><path d="M12 18.5h.01"/></svg>',
  tpNo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
  tpNa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg>',
  warnSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  checkSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m8 12.5 2.8 2.7L16.5 9.5"/></svg>',
  fish: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12c2.4-3.5 6-5 9.4-4.4 2.6.5 4.5 2.2 5.6 4.4-1.1 2.2-3 3.9-5.6 4.4C12 17 8.4 15.5 6 12z"/><path d="M6 12 2.5 8.5v7L6 12z"/><circle cx="16.4" cy="11" r=".6" fill="currentColor"/></svg>',
  moonSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/></svg>',
  waveSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2.5 9.5c2.4 0 2.4-2.5 4.8-2.5s2.4 2.5 4.7 2.5 2.4-2.5 4.8-2.5 2.4 2.5 4.7 2.5"/><path d="M2.5 16c2.4 0 2.4-2.5 4.8-2.5S9.7 16 12 16s2.4-2.5 4.8-2.5S19.2 16 21.5 16"/></svg>',
  moveSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h14l-3.5-3.5"/><path d="M20 16H6l3.5 3.5"/></svg>',
  windSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10.5a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 12.5h15a3 3 0 1 1-3 3"/><path d="M3 17h7"/></svg>',
  arrUp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>',
  arrDown: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/></svg>',
  rise: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17a5 5 0 0 1 10 0"/><path d="M3 17h18M12 3.5v6M9 6.5l3-3 3 3"/></svg>',
  set: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17a5 5 0 0 1 10 0"/><path d="M3 17h18M12 3.5v6M9 6.5l3 3 3-3"/></svg>',
  mrise: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18"/><path d="M15.5 6.5a5.2 5.2 0 1 0 3.6 8.4 4.3 4.3 0 0 1-3.6-8.4z"/><path d="M6.5 16V9M4.2 11.3 6.5 9l2.3 2.3"/></svg>',
  mset: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18"/><path d="M15.5 6.5a5.2 5.2 0 1 0 3.6 8.4 4.3 4.3 0 0 1-3.6-8.4z"/><path d="M6.5 9v7M4.2 13.7 6.5 16l2.3-2.3"/></svg>',
  tides: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 9c2.5 0 2.5-2.5 5-2.5S9.5 9 12 9s2.5-2.5 5-2.5S19.5 9 22 9"/><path d="M2 15c2.5 0 2.5-2.5 5-2.5S9.5 15 12 15s2.5-2.5 5-2.5 2.5 2.5 5 2.5"/></svg>',
  weather: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h8"/></svg>',
  prayer: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 20 7v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/><path d="M4 10.5l8 4 8-4"/></svg>',
  tools: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  prev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  play: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'
};
function arrowSvg(deg, size) {
  // wind "from" deg: arrow points downwind
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="transform:rotate(${(deg + 180) % 360}deg)" aria-hidden="true"><path d="M12 3l5 9h-3.4v9h-3.2v-9H7z" fill="currentColor"/></svg>`;
}
// moon disc: lit part (waxing lit on the right, as seen from the northern hemisphere) and a few faint craters
function moonSvg(k, waxing, size) {
  const r = 10, cx = 12, cy = 12, rx = Math.abs(1 - 2 * k) * r;
  const outer = waxing ? 1 : 0, inner = waxing ? (k < 0.5 ? 0 : 1) : (k < 0.5 ? 1 : 0);
  const lit = k > 0.985 ? `<circle cx="12" cy="12" r="10" fill="#f1e6c2"/>` : k < 0.015 ? '' :
    `<path d="M${cx} ${cy - r} A${r} ${r} 0 0 ${outer} ${cx} ${cy + r} A${rx.toFixed(2)} ${r} 0 0 ${inner} ${cx} ${cy - r}Z" fill="#f1e6c2"/>`;
  return `<svg class="moon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#18263d" stroke="var(--rule)" stroke-width=".8"/>${lit}`
    + '<g fill="#7d879a" opacity=".42"><circle cx="8.3" cy="9" r="1.9"/><circle cx="14.8" cy="14.6" r="1.5"/><circle cx="10.4" cy="16.3" r="1"/><circle cx="15.3" cy="7.7" r="1.1"/><circle cx="6.5" cy="13.7" r=".8"/></g></svg>';
}
function moonName(e) { return t('moonNames')[moonPhaseIdx(e)]; }
// "today", "tomorrow", "in 2 days", "in 5 days"
function daysTxt(n) { return n < 3 ? t('dIn')[Math.max(0, n)] : t(n <= 10 ? 'dInN' : 'dInM', { n }); }
// WMO weather code -> condition key, emoji and words
function wxInfo(code, isDay) {
  const c = code == null ? 3 : code, night = isDay === 0;
  const k = c === 0 ? 'clear' : c === 1 ? 'mostly' : c === 2 ? 'partly' : c === 3 ? 'cloudy' : c === 45 || c === 48 ? 'fog'
    : c >= 51 && c <= 57 ? 'drizzle' : c === 65 || c === 67 || c === 82 ? 'heavy' : c >= 61 && c <= 67 ? 'rain'
    : c >= 80 && c <= 82 ? 'showers' : c >= 95 ? 'storm' : c >= 71 && c <= 86 ? 'snow' : 'cloudy';
  const ico = { clear: night ? '\u{1F319}' : '☀️', mostly: night ? '\u{1F319}' : '\u{1F324}️', partly: night ? '☁️' : '⛅',
    cloudy: '☁️', fog: '\u{1F32B}️', drizzle: '\u{1F326}️', rain: '\u{1F327}️', heavy: '\u{1F327}️',
    showers: '\u{1F326}️', storm: '⛈️', snow: '❄️' }[k];
  return { k, ico, txt: t('wxc')[k] };
}

/* ================= tide helpers ================= */
function dayExtremes(st, d0) { return tideExtremes(st, d0 - 30 * 60000, d0 + DAY + 30 * 60000, 6).filter(e => e.t >= d0 && e.t < d0 + DAY); }
function waqfaState(st, now) {
  const fwd = tideExtremes(st, now, now + 16 * HOUR, 6);
  const back = tideExtremes(st, now - 16 * HOUR, now, 6);
  const next = fwd.find(e => e.t > now), prev = back.length ? back[back.length - 1] : null;
  return { next, prev, rising: next ? next.type === 'H' : true };
}

/* ================= tide chart ================= */
const figRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(es => es.forEach(e => drawFig(e.target))) : null;
function observeFigs() {
  document.querySelectorAll('.fig[data-st]').forEach(f => { if (figRO) figRO.observe(f); drawFig(f); });
}
function drawFig(fig) {
  const svg = fig.querySelector('svg');
  if (!svg) return;
  const W = fig.clientWidth, H = fig.clientHeight;
  if (!W || !H) return;
  const st = STATIONS.find(x => x.id === fig.dataset.st);
  const d0 = +fig.dataset.d0, mini = fig.dataset.mini === '1';
  const rg = tideRange(st), span = rg.hi - rg.lo;
  const padT = mini ? 3 : 26, padB = mini ? 3 : 34, padX = mini ? 1 : 6;
  const x = ms => padX + (ms - d0) / DAY * (W - 2 * padX);
  const y = v => padT + (1 - (v - rg.lo + span * 0.04) / (span * 1.08)) * (H - padT - padB);
  let out = '';
  if (!mini) {
    const pt = prayerTimes(d0, st.lat, st.lon);
    out += `<rect x="${x(d0)}" y="0" width="${Math.max(0, x(pt.rise) - x(d0))}" height="${H - padB + 6}" fill="var(--night)"/>`;
    out += `<rect x="${x(pt.set)}" y="0" width="${Math.max(0, x(d0 + DAY) - x(pt.set))}" height="${H - padB + 6}" fill="var(--night)"/>`;
    const step = W < 340 ? 6 : 3;
    for (let h = 0; h <= 24; h += step) {
      const xx = x(d0 + h * HOUR);
      out += `<line x1="${xx}" x2="${xx}" y1="${padT - 6}" y2="${H - padB + 6}" stroke="var(--rule)" stroke-width="1"/>`;
      out += `<text x="${Math.min(W - 8, Math.max(8, xx))}" y="${H - 8}" font-size="12" fill="var(--ink-soft)" text-anchor="middle" font-family="var(--font-num)">${pad(h % 24)}</text>`;
    }
  }
  let path = '';
  const n = mini ? 72 : 144;
  for (let i = 0; i <= n; i++) {
    const ms = d0 + i * DAY / n;
    path += (i ? 'L' : 'M') + x(ms).toFixed(1) + ' ' + y(tideAt(st, ms)).toFixed(1);
  }
  const base = H - padB + (mini ? 3 : 6);
  out += `<path d="${path}L${x(d0 + DAY).toFixed(1)} ${base}L${x(d0).toFixed(1)} ${base}Z" fill="var(--sea-fill)"/>`;
  out += `<path d="${path}" fill="none" stroke="var(--sea)" stroke-width="${mini ? 2 : 2.6}" stroke-linejoin="round"/>`;
  const now = Date.now();
  if (!mini) {
    for (const e of dayExtremes(st, d0)) {
      const xx = x(e.t), yy = y(e.h);
      out += `<circle cx="${xx}" cy="${yy}" r="4.5" fill="var(--bg)" stroke="var(--sea)" stroke-width="2.4"/>`;
      const lx = Math.min(W - 22, Math.max(22, xx)), ly = e.type === 'H' ? yy - 10 : yy + 20;
      out += `<text x="${lx}" y="${ly}" font-size="14" font-weight="700" fill="var(--ink)" text-anchor="middle" font-family="var(--font-num)">${esc(fmtT(e.t).replace(/ (ص|م|am|pm)$/, ''))}</text>`;
    }
    if (now >= d0 && now < d0 + DAY) {
      const xx = x(now), yy = y(tideAt(st, now));
      out += `<line x1="${xx}" x2="${xx}" y1="${padT - 10}" y2="${H - padB + 6}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 4"/>`;
      out += `<circle cx="${xx}" cy="${yy}" r="6" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/>`;
    }
  } else if (now >= d0 && now < d0 + DAY) {
    out += `<circle cx="${x(now)}" cy="${y(tideAt(st, now))}" r="3.2" fill="var(--accent)"/>`;
  }
  svg.innerHTML = out;
}
const fig = (st, d0, mini, label) => `<div class="fig${mini ? ' sm' : ''}" data-st="${st.id}" data-d0="${d0}" data-mini="${mini ? 1 : 0}" dir="ltr"><svg role="img" aria-label="${esc(label || '')}"></svg></div>`;

/* ================= time scrubber ================= */
// A wide tide curve inside a horizontal scroller; the fixed centre line is the time being read.
let scrubMem = {}, scrubBusy = 0;
const scrubFns = new Map();
const scrubRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(es => es.forEach(e => { const f = scrubFns.get(e.target); if (f) f(); })) : null;
/* --- ports with no tide table (Halul): fit constants on the phone from Open-Meteo sea level, cache them --- */
const DYN_KEY = 'mayat-qatar:dyn:', dynBusy = {}, dynErr = {};
function dynLoad() {
  for (const st of STATIONS) {
    if (!st.dyn) continue;
    try { const c = JSON.parse(localStorage.getItem(DYN_KEY + st.id) || 'null'); if (c && c.k) { st.k = c.k; st.hm = c.hm; st._range = null; st._dynAt = c.at; } } catch (e) { /* none yet */ }
  }
}
async function dynFit(st) {
  if (dynBusy[st.id]) return;
  dynBusy[st.id] = true; dynErr[st.id] = null;
  try {
    let d = null;
    for (const pd of [92, 61, 31]) {  // longest history the API gives
      try { d = await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${st.mlat}&longitude=${st.mlon}&hourly=sea_level_height_msl&timezone=GMT&past_days=${pd}&forecast_days=8&timeformat=unixtime`); } catch (e) { d = null; }
      if (d && d.hourly && d.hourly.sea_level_height_msl) break;
    }
    if (!d || !d.hourly) throw new Error('net');
    const r = fitTide(d.hourly.time.map(x => x * 1000), d.hourly.sea_level_height_msl);
    if (!r || r.n < 24 * 25 || r.r2 < 0.6) throw new Error('fit');
    const maxA = Math.max(...Object.values(r.k).map(v => v[0])), k = {};
    for (const c in r.k) k[c] = [+(r.k[c][0] / maxA).toFixed(4), +r.k[c][1].toFixed(2)];
    st.k = k; st._range = null;
    st.hm = [+maxA.toFixed(4), +(-maxA * tideRange(st).lo).toFixed(4)];  // metres above the lowest level of the year
    st._dynAt = Date.now();
    try { localStorage.setItem(DYN_KEY + st.id, JSON.stringify({ k, hm: st.hm, at: st._dynAt, r2: +r.r2.toFixed(3), n: r.n })); } catch (e) { /* full */ }
  } catch (e) { dynErr[st.id] = e.message === 'fit' ? 'fit' : 'net'; }
  dynBusy[st.id] = false;
  if (S.station === st.id) render();
}
// true when the port can show tides; otherwise starts the fit (once) and the view shows its status card
function tidesReady(st) {
  if (st.k) { if (st.dyn && Date.now() - (st._dynAt || 0) > 60 * DAY && navigator.onLine !== false) dynFit(st); return true; }
  if (st.dyn && !dynBusy[st.id] && !dynErr[st.id]) afterHooks.push(() => dynFit(st));
  return false;
}
function dynCard(st) {
  const p = sName(st), msg = dynErr[st.id] === 'fit' ? t('dynFitErr', { p }) : dynErr[st.id] ? t('dynNeedNet', { p }) : t('dynLoading', { p });
  return `<section class="card" aria-live="polite"><p style="margin:0 0 10px;font-weight:600">${esc(msg)}</p>
    ${dynErr[st.id] ? `<button type="button" class="btn sm primary" data-act="dyn-retry">${esc(t('dynTry'))}</button>` : ''}
    <p class="note small" style="margin:10px 0 0">${esc(t(st.note))}</p></section>`;
}
function levelTxt(st, v) {
  if (st.hm) return t('approxM', { v: Math.max(0, st.hm[0] * v + st.hm[1]).toFixed(2) });
  const r = tideRange(st);
  return t('levelPct', { p: Math.round((v - r.lo) / (r.hi - r.lo) * 100) });
}
function scrubHtml(st, t0, t1, tStart) {
  afterHooks.push(() => mountScrub($('scrub-' + st.id), st, t0, t1, tStart));
  return `<div id="scrub-${st.id}">
    <div class="scrub-read">
      <div><div class="sr-time" data-s="time"></div><div class="sr-date" data-s="date"></div></div>
      <div class="sr-lvl"><b data-s="lvl"></b><div><span class="chip2" data-s="dir"></span></div></div>
      <div class="sr-next" data-s="next"></div>
    </div>
    <div class="scrub-wrap" dir="ltr">
      <div class="scrub" data-s="sc" tabindex="0" role="slider" aria-label="${esc(t('scrubHint'))}"><div class="scrub-track" data-s="tr"><svg aria-hidden="true"></svg></div></div>
      <div class="scrub-y" data-s="yax" aria-hidden="true"></div>
      <div class="scrub-cursor"></div><div class="scrub-dot" data-s="dot"></div>
    </div>
    <div class="scrub-foot"><span class="small muted">${esc(t('scrubHint'))}</span><button type="button" class="btn sm" data-s="now">${esc(t('nowBtn'))}</button></div>
    ${st.hm ? `<p class="small muted" style="margin:6px 0 0">${esc(t('heightsNote'))}</p>` : ''}
  </div>`;
}
function mountScrub(root, st, t0, t1, tStart) {
  if (!root) return;
  const q = k => root.querySelector(`[data-s="${k}"]`);
  const sc = q('sc'), tr = q('tr'), svg = tr.querySelector('svg'), dot = q('dot');
  const key = S.tab + ':' + t0, mem = scrubMem[key] || (scrubMem[key] = { moved: false, cur: 0 });
  const ext = tideExtremes(st, t0 - 4 * DAY, t1 + 4 * DAY, 6);
  const rg = tideRange(st), span = rg.hi - rg.lo;
  const H = 214, AX = 24, padT = 54, padB = AX + 44;      // AX: hour axis band at the bottom
  let PXD = 600, padL = 0, cur = Math.min(t1, Math.max(t0, mem.moved ? mem.cur : tStart)), raf = 0, user = false, lastW = 0, snap = null;
  const uid = st.id + '-' + S.tab, base = H - AX;
  const xOf = ms => padL + (ms - t0) / DAY * PXD;
  const yOf = v => padT + (1 - (v - rg.lo) / span) * (H - padT - padB);
  const mtr = v => Math.max(0, st.hm[0] * v + st.hm[1]).toFixed(2);
  // metre scale: dashed lines across the curve, labels fixed at the right edge
  const grid = [];
  if (st.hm) {
    const m0 = st.hm[0] * rg.lo + st.hm[1], m1 = st.hm[0] * rg.hi + st.hm[1], stp = m1 - m0 > 2.6 ? 1 : 0.5;
    for (let m = Math.ceil(Math.max(0, m0) / stp) * stp; m <= m1 + 1e-9; m += stp) grid.push({ m, y: yOf((m - st.hm[1]) / st.hm[0]) });
  }
  q('yax').innerHTML = grid.map(g => `<span style="top:${g.y.toFixed(1)}px">${g.m % 1 ? g.m.toFixed(1) : g.m} ${esc(t('m'))}</span>`).join('');
  const txt = (x, y, str, o) => `<text x="${x.toFixed(1)}" y="${y}" font-size="${o.fs}" font-weight="${o.fw || 400}" fill="${o.c}" text-anchor="${o.a || 'middle'}" font-family="var(${o.f || '--font-num'})">${esc(str)}</text>`;
  function draw() {
    // draw past both ends too, so the margins either side of the cursor are not blank
    const W = tr.clientWidth, now = Date.now(), a0 = t0 - padL / PXD * DAY, a1 = t1 + padL / PXD * DAY, xNow = now >= a0 && now <= a1 ? xOf(now) : -1e9;
    const grad = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(${c});stop-opacity:.34"/><stop offset="1" style="stop-color:var(${c});stop-opacity:.03"/></linearGradient>`;
    let o = `<defs>${grad('gu-' + uid, '--up')}${grad('gd-' + uid, '--down')}</defs>`;
    for (let d = qMidnight(a0); d < a1 + DAY; d += DAY) {
      const pt = prayerTimes(d, st.lat, st.lon);
      const a = Math.max(xOf(d), 0), b = xOf(pt.rise), c = xOf(pt.set), e = Math.min(xOf(d + DAY), W);
      if (b > a) o += `<rect x="${a.toFixed(1)}" y="0" width="${(b - a).toFixed(1)}" height="${H}" fill="var(--night)"/>`;
      if (e > c) o += `<rect x="${c.toFixed(1)}" y="0" width="${(e - c).toFixed(1)}" height="${H}" fill="var(--night)"/>`;
    }
    for (const g of grid) o += `<line x1="0" x2="${W}" y1="${g.y.toFixed(1)}" y2="${g.y.toFixed(1)}" stroke="var(--rule)" stroke-width="1" stroke-dasharray="3 5"/>`;
    // the curve in rising and falling runs: green line and fill while it rises, red while it falls
    let up = '', dn = '', fu = '', fd = '', run = '', rx0 = 0, dir = null, px = 0, py = 0, pv = null;
    const close = () => { const seg = `M${rx0} ${base}${run}L${px} ${base}Z`; if (dir === 'u') fu += seg; else fd += seg; };
    for (let ms = Math.floor(a0 / 600000) * 600000; ms <= a1 + 600000; ms += 10 * 60000) {
      const v = tideAt(st, ms), x = xOf(ms).toFixed(1), y = yOf(v).toFixed(1);
      if (pv != null) {
        const d = v > pv ? 'u' : 'd';
        if (d !== dir) {
          if (dir) close();
          run = `L${px} ${py}`; rx0 = px; dir = d;
          if (d === 'u') up += `M${px} ${py}`; else dn += `M${px} ${py}`;
        }
        if (d === 'u') up += `L${x} ${y}`; else dn += `L${x} ${y}`;
        run += `L${x} ${y}`;
      }
      px = x; py = y; pv = v;
    }
    if (dir) close();
    o += `<path d="${fu}" fill="url(#gu-${uid})"/><path d="${fd}" fill="url(#gd-${uid})"/>`;
    o += `<path d="${up}" fill="none" stroke="var(--up)" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`;
    o += `<path d="${dn}" fill="none" stroke="var(--down)" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`;
    o += `<line x1="0" x2="${W}" y1="${H - AX}" y2="${H - AX}" stroke="var(--rule)" stroke-width="1"/>`;
    for (let d = qMidnight(a0); d < a1 + DAY; d += DAY) {
      const xm = xOf(d);
      if (d > a0) o += `<line x1="${xm.toFixed(1)}" x2="${xm.toFixed(1)}" y1="0" y2="${H}" stroke="var(--rule)" stroke-width="1.5"/>`;
      if (d + DAY > a0 && d < a1) o += txt(xm + 8, 17, dateLbl(d + 3 * HOUR, true), { fs: 12.5, fw: 600, c: 'var(--ink-soft)', a: 'start', f: '--font-ui' });
      for (let h = 3; h < 24; h += 3) {
        const xx = xOf(d + h * HOUR);
        if (xx < 0 || xx > W || Math.abs(xx - xNow) < 30) continue;
        o += `<line x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${H - AX}" y2="${H - AX + 4}" stroke="var(--ink-soft)" stroke-width="1"/>`;
        o += txt(xx, H - 7, S.h12 ? String(h % 12 || 12) : pad(h), { fs: 11.5, c: 'var(--ink-soft)' });
      }
    }
    // high/low labels: time, then approx metres; skip a label that would crowd the previous one on the same side
    const last = { H: -1e9, L: -1e9 };
    for (const e of ext) {
      if (e.t < a0 || e.t > a1) continue;
      const xx = xOf(e.t), yy = yOf(e.h), up = e.type === 'H';
      o += `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
      if (xx - last[e.type] < 62) continue;
      last[e.type] = xx;
      const y1 = up ? yy - 24 : yy + 21, y2 = up ? yy - 11 : yy + 34;
      o += txt(xx, y1.toFixed(1), fmtT(e.t), { fs: 13.5, fw: 700, c: 'var(--ink)' });
      if (st.hm) o += txt(xx, y2.toFixed(1), mtr(e.h), { fs: 11, c: 'var(--ink-soft)' });
    }
    if (xNow > -1e8) {
      o += `<line x1="${xNow.toFixed(1)}" x2="${xNow.toFixed(1)}" y1="24" y2="${H - AX}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 4" opacity=".65"/>`;
      o += txt(xNow, H - 7, t('nowBtn'), { fs: 11, fw: 700, c: 'var(--ink)', f: '--font-ui' });
    }
    svg.innerHTML = o;
  }
  function layout() {
    const vw = sc.clientWidth;
    if (!vw) return;
    PXD = Math.round(Math.max(420, vw * 1.45));
    padL = vw / 2;
    tr.style.width = ((t1 - t0) / DAY * PXD + vw) + 'px';
    draw();
    goTo(cur, false);
  }
  function goTo(ms, smooth) {
    const left = (ms - t0) / DAY * PXD;
    if (smooth) sc.scrollTo({ left, behavior: 'smooth' }); else sc.scrollLeft = left;
    snap = { sl: Math.round(Math.min(left, sc.scrollWidth - sc.clientWidth)), ms };
    if (!smooth) update();
  }
  function update() {
    cur = snap && Math.abs(sc.scrollLeft - snap.sl) <= 1 ? snap.ms : Math.min(t1, Math.max(t0, t0 + sc.scrollLeft / PXD * DAY));
    if (user) { mem.cur = cur; mem.moved = true; scrubBusy = Date.now(); }
    const v = tideAt(st, cur), up = tideAt(st, cur + 5 * 60000) > v;
    const s12 = fmtT(cur).match(/^(\S+) (\S+)$/);
    q('time').innerHTML = s12 ? `<span class="ltr">${esc(s12[1])}</span><small>${esc(s12[2])}</small>` : `<span class="ltr">${esc(fmtT(cur))}</span>`;
    const hj = hijriOfMs(cur);
    q('date').textContent = dateLbl(cur, true) + ' · ' + hj.d + ' ' + HMONTHS[S.lang][hj.m - 1];
    const lv = q('lvl'); lv.textContent = levelTxt(st, v); lv.className = st.hm ? '' : 'pct';
    const d = q('dir'); d.className = 'chip2 ' + (up ? 'up' : 'down'); d.textContent = t(up ? 'saji' : 'thabar');
    const nx = ext.find(e => e.t > cur);
    q('next').textContent = nx ? t('nextFrom', { d: fmtDur(nx.t - cur), k: t(nx.type === 'H' ? 'high' : 'low'), t: fmtT(nx.t) }) : '';
    dot.style.top = yOf(v).toFixed(1) + 'px';
    sc.setAttribute('aria-valuemin', 0); sc.setAttribute('aria-valuemax', Math.round((t1 - t0) / 60000));
    sc.setAttribute('aria-valuenow', Math.round((cur - t0) / 60000));
    sc.setAttribute('aria-valuetext', `${dateLbl(cur, true)} ${fmtT(cur)}, ${levelTxt(st, v)}, ${t(up ? 'saji' : 'thabar')}`);
  }
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(ev => sc.addEventListener(ev, () => { user = true; snap = null; }, { passive: true }));
  sc.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, { passive: true });
  sc.addEventListener('keydown', e => {
    const step = (e.shiftKey ? HOUR : 10 * 60000) / DAY * PXD;
    if (e.key === 'ArrowRight') { sc.scrollLeft += step; e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { sc.scrollLeft -= step; e.preventDefault(); }
  });
  // mouse drag on desktop; touch scrolling is native
  let drag = null;
  sc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { drag = { x: e.clientX, s: sc.scrollLeft }; sc.setPointerCapture(e.pointerId); sc.style.cursor = 'grabbing'; } });
  sc.addEventListener('pointermove', e => { if (drag) sc.scrollLeft = drag.s - (e.clientX - drag.x); });
  const endDrag = () => { drag = null; sc.style.cursor = ''; };
  sc.addEventListener('pointerup', endDrag); sc.addEventListener('pointercancel', endDrag);
  q('now').addEventListener('click', () => {
    const now = Date.now();
    mem.moved = false; user = false;
    if (now < t0 || now > t1) { S.tday = 0; scrubMem = {}; render(); return; }
    goTo(now, true);
  });
  const onSize = () => { if (sc.clientWidth !== lastW) { lastW = sc.clientWidth; layout(); } };
  onSize();
  if (scrubRO) { scrubFns.set(sc, onSize); scrubRO.observe(sc); }
}

/* ================= shell ================= */
const TABS = ['today', 'tides', 'weather', 'prayer', 'tools'];
function applyChrome() {
  const root = document.documentElement;
  root.lang = S.lang; root.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  if (S.theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', S.theme);
  root.classList.toggle('big', !!S.big);
  document.title = t('app');
  $('app-title').textContent = t('app');
  $('app-sub').textContent = t('sub');
  $('settings-btn').innerHTML = I.gear;
  $('settings-btn').setAttribute('aria-label', t('settings'));
  document.body.dataset.tab = S.tab;
  $('nav').innerHTML = TABS.map(k => `<button type="button" data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${I[k]}<span>${esc(t(k === 'today' ? 'home' : k))}</span></button>`).join('');
  renderPorts();
}
// one pill in the header shows the port; tapping it opens the list
function renderPorts() {
  const st = station();
  $('portbar').hidden = S.tab === 'tools';
  $('port-pill').innerHTML = `${I.pinFill}<span>${esc(sName(st))}</span>${I.caret}`;
  $('port-pill').setAttribute('aria-label', `${t('choosePort')}: ${sName(st)}`);
}
function openPorts() {
  $('sheet-box').innerHTML = `
    <div class="row"><h2 id="sheet-title" style="margin:0;font-size:19px;color:var(--ink)">${esc(t('choosePort'))}</h2><button type="button" class="btn sm" data-act="close">${esc(t('close'))}</button></div>
    <div class="plist2">
      <button type="button" class="prt gps" data-port="gps">${I.pin}<span>${esc(t('gpsPort'))}</span></button>
      ${STATIONS.map(st => `<button type="button" class="prt" data-port="${st.id}" aria-pressed="${st.id === S.station}"><span>${esc(sName(st))}</span>${st.id === S.station ? I.check : ''}</button>`).join('')}
    </div>`;
  sheetReturn = $('port-pill');
  $('sheet').hidden = false;
  const cur = $('sheet-box').querySelector('[aria-pressed="true"]') || $('sheet-box').querySelector('button');
  if (cur) cur.focus();
}
/* ================= moon calendar (sheet) ================= */
let mcalOff = 0;   // Hijri months from the current one
// Qatar midnight of day 1 of the Hijri month `off` months from now (follows the Hijri adjustment setting)
/* ---- fish activity: a card on Today and a sheet with the day's chart, periods, reasons and the coming days ---- */
const FA_NOW = [0.3, 0.55];   // activity limits for low / average / high at a moment: high is about a tenth of the time, mostly in major periods
const faStars = lv => `<span class="stars" aria-hidden="true">${[0, 1, 2].map(i => `<i${i <= lv ? ' class="on"' : ''}>★</i>`).join('')}</span>`;
function faChart(fa, d0, now, big, live) {
  const W = 320, H = big ? 150 : 96, padT = 10, padB = 20, padX = 4, M10 = 600000;
  const x = ms => padX + (ms - d0) / DAY * (W - 2 * padX), y = v => padT + (1 - v) * (H - padT - padB), base = H - padB;
  let o = `<rect x="${x(d0)}" y="0" width="${Math.max(0, x(fa.rise) - x(d0)).toFixed(1)}" height="${base}" fill="var(--night)"/>`
    + `<rect x="${x(fa.set).toFixed(1)}" y="0" width="${Math.max(0, x(d0 + DAY) - x(fa.set)).toFixed(1)}" height="${base}" fill="var(--night)"/>`;
  for (const p of fa.periods) {
    const a = Math.max(d0, p.a), b = Math.min(d0 + DAY, p.b);
    o += `<rect class="fa-${p.kind}" x="${x(a).toFixed(1)}" y="${padT - 6}" width="${(x(b) - x(a)).toFixed(1)}" height="${base - padT + 6}" rx="4"/>`;
  }
  for (let h = 0; h <= 24; h += 6) {
    const xx = x(d0 + h * HOUR);
    o += `<line x1="${xx}" x2="${xx}" y1="${padT - 6}" y2="${base}" stroke="var(--rule)"/>`
      + `<text x="${Math.min(W - 9, Math.max(9, xx))}" y="${H - 5}" font-size="12" fill="var(--ink-soft)" text-anchor="middle" font-family="var(--font-num)">${pad(h % 24)}</text>`;
  }
  const d = fa.curve.map((v, i) => (i ? 'L' : 'M') + x(d0 + i * M10).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
  o += `<path class="fa-area" d="${d}L${x(d0 + DAY)} ${base}L${x(d0)} ${base}Z"/><path class="fa-line" d="${d}"/>`;
  if (now >= d0 && now < d0 + DAY) {
    const i = (now - d0) / M10, k = Math.floor(i), v = fa.curve[k] + (fa.curve[Math.min(k + 1, fa.curve.length - 1)] - fa.curve[k]) * (i - k);
    o += `<line x1="${x(now).toFixed(1)}" x2="${x(now).toFixed(1)}" y1="${padT - 6}" y2="${base}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 4"/>`
      + (live ? '' : `<circle cx="${x(now).toFixed(1)}" cy="${y(v).toFixed(1)}" r="5" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/>`);
  }
  if (live) o += `<g class="fa-cur"><line x1="0" x2="0" y1="${padT - 6}" y2="${base}"/><circle cx="0" cy="0" r="6"/></g>`;
  return `<svg class="fa-chart" viewBox="0 0 ${W} ${H}" aria-hidden="true">${o}</svg>`;
}
function faStatus(fa, now) {
  const kName = p => t(p.kind === 'maj' ? 'faMaj' : 'faMin');
  const cur = fa.periods.find(p => p.a <= now && now < p.b);
  if (cur) return t('faNow', { k: kName(cur), t: fmtT(cur.b) });
  const nx = fa.periods.find(p => p.a > now);
  return nx ? t('faNext', { k: kName(nx), a: fmtT(nx.a), b: fmtT(nx.b) }) : t('faNone');
}
function faCard(st, now, d0) {
  const fa = fishActivity(st, d0), pct = Math.round(fa.score * 100), lv = t('faLv')[fa.level];
  return `<button type="button" class="card fa" data-act="fish" aria-label="${esc(`${t('fish')}: ${lv}, ${pct}%. ${faStatus(fa, now)}`)}">
    <span class="fa-top"><span class="ct2">${I.fish}<span>${esc(t('fish'))}</span></span><span class="fa-lv l${fa.level}">${faStars(fa.level)}<b>${esc(lv)}</b></span></span>
    <span class="fa-mid"><b class="fa-sc ltr">${pct}<small>${S.lang === 'ar' ? '٪' : '%'}</small></b><span class="fa-st">${esc(faStatus(fa, now))}</span></span>
    ${faChart(fa, d0, now, false)}
    <span class="more">${esc(t('faMore'))}</span>
  </button>`;
}
// the sheet shows one day at a time; the row of the coming 7 days on top picks it (H asked, v1.17.1)
let faDay = 0;
function openFishAct(k, focusSel) {
  faDay = k || 0;
  const st = station(), now = Date.now(), today0 = qMidnight(now), d0 = today0 + faDay * DAY, box = $('sheet-box'), keep = focusSel ? box.scrollTop : null;
  const fa = fishActivity(st, d0), pct = v => v == null ? '–' : t('pctV', { p: Math.round(v * 100) });
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => ({ k: i, d0: today0 + i * DAY, f: fishActivity(st, today0 + i * DAY, true) }));
  const chips = days.map(x => `<button type="button" class="fa-day l${x.f.level}" data-faday="${x.k}" aria-pressed="${x.k === faDay}" aria-label="${esc(`${tripDayNm(x)} ${dateLbl(x.d0)}: ${t('faLv')[x.f.level]} ${pct(x.f.score)}`)}"><small>${esc(tripDayNm(x, true))}</small><b class="ltr">${Math.round(x.f.score * 100)}</b>${faStars(x.f.level)}</button>`).join('');
  const per = fa.periods.map(p => `<li class="${p.kind}"><b>${esc(t(p.kind === 'maj' ? 'faMaj' : 'faMin'))}</b><span>${rangeHtml(p.a, p.b)}</span>${p.a < d0 ? `<em>${esc(t('faPrev'))}</em>` : p.sun ? `<em>${esc(t(p.sun === 'rise' ? 'faRise' : 'faSet'))}</em>` : ''}</li>`).join('');
  const rank = p => (p.kind === 'maj' ? 0 : 2) + (p.sun ? 0 : 1), bp = fa.periods.slice().sort((p, q) => rank(p) - rank(q) || p.a - q.a)[0];
  const stat = faDay ? (bp ? t('faBest', { k: t(bp.kind === 'maj' ? 'faMaj' : 'faMin'), a: fmtT(bp.a), b: fmtT(bp.b) }) : t('faNone')) : faStatus(fa, now);
  const peak = fa.curve.reduce((m, v, i) => v > fa.curve[m] ? i : m, 0);
  const fx = (k, v, extra) => `<div class="fa-fx"><span>${esc(t(k))}${extra ? ` <small class="muted">· ${esc(extra)}</small>` : ''}</span><b class="ltr">${esc(pct(v))}</b><span class="sbar" aria-hidden="true"><i style="width:${v == null ? 0 : Math.round(v * 100)}%"></i></span></div>`;
  $('sheet-box').innerHTML = `
    <div class="fa-head"><h2 id="sheet-title">${esc(t('fish'))}</h2><span class="small muted">${esc(dateLbl(d0, true))} · ${esc(sName(st))}</span></div>
    <div class="fa-days" role="group" aria-label="${esc(t('faDays'))}">${chips}</div>
    <div class="fa-sum"><span class="fa-lv l${fa.level}">${faStars(fa.level)}<b>${esc(t('faLv')[fa.level])}</b></span><b class="fa-sc ltr">${Math.round(fa.score * 100)}<small>${S.lang === 'ar' ? '٪' : '%'}</small></b></div>
    <p class="fa-read" id="fa-read"></p>
    <div class="fa-live" id="fa-live" role="slider" tabindex="0" aria-label="${esc(t('faSlider'))}" aria-valuemin="0" aria-valuemax="1435">${faChart(fa, d0, now, true, true)}</div>
    <p class="small muted fa-hint">${esc(t('faDrag'))}</p>
    <p class="fa-st fa-stc">${esc(stat)}</p>
    <h3 class="fa-h3">${esc(t('faTimes'))}</h3>
    <ul class="fa-per">${per || `<li>${esc(t('faNone'))}</li>`}</ul>
    <h3 class="fa-h3">${esc(t('faWhy'))}</h3>
    ${fx('faMoon', fa.moon, moonName(moonInfo(d0 + 12 * HOUR).elong))}${fx('faTide', fa.tide)}${fx('faLight', fa.light)}
    ${fa.tide == null ? `<p class="small muted">${esc(t('faNoTide'))}</p>` : ''}
    <p class="small muted" style="margin:12px 0 0">${esc(t('faNote'))}</p>
    <button type="button" class="btn" data-act="close" style="width:100%;margin-top:12px">${esc(t('close'))}</button>`;
  $('sheet').hidden = false;
  mountFaScrub(fa, d0, faDay ? (bp ? bp.c : d0 + peak * 600000) : now);   // a coming day opens on its best period
  if (keep != null) box.scrollTop = keep;
  const f = focusSel ? box.querySelector(focusSel) : null;
  (f || box.querySelector('[data-act="close"]')).focus({ preventScroll: true });
}
// drag across the chart (or use the arrow keys) to read the activity at any time of today; starts at now
function mountFaScrub(fa, d0, now) {
  const box = $('fa-live'), svg = box.querySelector('svg'), cur = svg.querySelector('.fa-cur'), out = $('fa-read');
  const W = 320, H = 150, padT = 10, padB = 20, padX = 4, M5 = 300000;
  const x = ms => padX + (ms - d0) / DAY * (W - 2 * padX), y = v => padT + (1 - v) * (H - padT - padB);
  const at = ms => { const i = (ms - d0) / 600000, k = Math.min(Math.floor(i), fa.curve.length - 2); return fa.curve[k] + (fa.curve[k + 1] - fa.curve[k]) * (i - k); };
  let tm = 0;
  const set = ms => {
    tm = Math.min(d0 + DAY - M5, Math.max(d0, Math.round(ms / M5) * M5));
    const v = at(tm), lv = v < FA_NOW[0] ? 0 : v < FA_NOW[1] ? 1 : 2, p = fa.periods.find(q => q.a <= tm && tm < q.b);
    cur.querySelector('line').setAttribute('x1', x(tm).toFixed(1)); cur.querySelector('line').setAttribute('x2', x(tm).toFixed(1));
    cur.querySelector('circle').setAttribute('cx', x(tm).toFixed(1)); cur.querySelector('circle').setAttribute('cy', y(v).toFixed(1));
    const txt = `${fmtT(tm)} · ${t('faAt', { l: t('faLv')[lv], p: t('pctV', { p: Math.round(v * 100) }) })}${p ? ' · ' + t('faIn', { k: t(p.kind === 'maj' ? 'faMaj' : 'faMin') }) : ''}`;
    out.innerHTML = `<bdi>${esc(fmtT(tm))}</bdi> · <span class="fa-lv l${lv}">${esc(t('faAt', { l: t('faLv')[lv], p: t('pctV', { p: Math.round(v * 100) }) }))}</span>${p ? ` · <b>${esc(t('faIn', { k: t(p.kind === 'maj' ? 'faMaj' : 'faMin') }))}</b>` : ''}`;
    box.setAttribute('aria-valuenow', String((tm - d0) / 60000)); box.setAttribute('aria-valuetext', txt);
  };
  const fromX = e => { const r = svg.getBoundingClientRect(); return d0 + ((e.clientX - r.left) / r.width * W - padX) / (W - 2 * padX) * DAY; };
  box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); set(fromX(e)); });
  box.addEventListener('pointermove', e => { if (box.hasPointerCapture(e.pointerId)) set(fromX(e)); });
  box.addEventListener('keydown', e => {
    const step = { ArrowRight: 10, ArrowLeft: -10, ArrowUp: 10, ArrowDown: -10, PageUp: 60, PageDown: -60 }[e.key];
    if (step) set(tm + step * 60000); else if (e.key === 'Home') set(d0); else if (e.key === 'End') set(d0 + DAY); else return;
    e.preventDefault();
  });
  set(now);
}
function hMonthStart(off) {
  const today0 = qMidnight(Date.now());
  let d1 = today0 - (hijriOfMs(today0 + 12 * HOUR).d - 1) * DAY;
  for (let i = 0; i < off; i++) { d1 += 29 * DAY; if (hijriOfMs(d1 + 12 * HOUR).d !== 1) d1 += DAY; }
  for (let i = 0; i > off; i--) { const last = d1 - DAY; d1 = last - (hijriOfMs(last + 12 * HOUR).d - 1) * DAY; }
  return d1;
}
function openMoonCal(focusSel) {
  const d1 = hMonthStart(mcalOff), h1 = hijriOfMs(d1 + 12 * HOUR), today0 = qMidnight(Date.now());
  const len = hijriOfMs(d1 + 29 * DAY + 12 * HOUR).d === 30 ? 30 : 29, mon = HMONTHS[S.lang][h1.m - 1];
  let cells = '';
  for (let i = 0; i < len; i++) {
    // the moon of the night that opens this Hijri day (it starts at the sunset before), seen at midnight
    const ms = d1 + i * DAY, mi = moonInfo(ms), nm = moonName(mi.elong), hf = hamlFasad(i + 1), now = ms === today0;
    cells += `<button type="button" class="mday ${hf.kind}${now ? ' today' : ''}" data-mday="${ms}"${now ? ' aria-current="date"' : ''} aria-label="${esc(`${i + 1} ${mon}, ${dateLbl(ms, true)}: ${nm}, ${t(hf.kind)}`)}"><b>${i + 1}</b>${moonSvg(mi.illum, mi.waxing, 34)}<span>${esc(nm)}</span></button>`;
  }
  const ar = S.lang === 'ar';
  $('sheet-box').innerHTML = `
    <div class="mc-head">
      <button type="button" class="icon-btn" data-mcal="-1" aria-label="${esc(t('prevMonth'))}">${ar ? I.prev : I.next}</button>
      <div><h2 id="sheet-title">${esc(`${mon} ${h1.y} ${t('ah')}`)}</h2><span class="small muted">${esc(dateLbl(d1) + ' – ' + dateLbl(d1 + (len - 1) * DAY))}</span></div>
      <button type="button" class="icon-btn" data-mcal="1" aria-label="${esc(t('nextMonth'))}">${ar ? I.next : I.prev}</button>
    </div>
    <div class="mgrid">${cells}</div>
    <div class="mc-foot"><span class="legend"><i style="background:var(--haml)"></i>${esc(t('haml'))}<i style="background:var(--fasad)"></i>${esc(t('fasad'))}</span><span class="small muted">${esc(t('calHint'))}</span></div>
    <button type="button" class="btn" data-act="close" style="width:100%;margin-top:12px">${esc(t('close'))}</button>`;
  $('sheet').hidden = false;
  const f = (focusSel && $('sheet-box').querySelector(focusSel)) || $('sheet-box').querySelector('.mday.today') || $('sheet-box').querySelector('[data-act="close"]');
  if (f) f.focus({ preventScroll: true });
}
function render() {
  const fn = { today: vToday, tides: vTides, weather: vWeather, prayer: vPrayer, tools: vTools }[S.tab];
  if (figRO) figRO.disconnect();
  if (scrubRO) { scrubRO.disconnect(); scrubFns.clear(); }
  $('view').innerHTML = fn();
  observeFigs();
  afterRender();
}
let afterHooks = [];
function afterRender() { const h = afterHooks; afterHooks = []; h.forEach(f => f()); }

/* ================= Today ================= */
let todayNext = null, todayPrev = null;
function fmtCount(ms) { const s = Math.max(0, Math.floor(ms / 1000)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); }
// icons inside the state tiles: a dashed ring with the water's movement or strength
function tileIcon(kind) {
  const ring = '<circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="5.5 5" opacity=".9"/>';
  const wave = (y, w) => `<path d="M15 ${y}c4.3 0 4.3-3.6 8.6-3.6s4.3 3.6 8.6 3.6 4.3-3.6 8.6-3.6 4.3 3.6 8.6 3.6" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/>`;
  const g = kind === 'up' ? `<path d="M32 33V13M24.5 20.5 32 13l7.5 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>${wave(42, 3)}${wave(50, 3)}`
    : kind === 'down' ? `<path d="M32 13v20M24.5 25.5 32 33l7.5-7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>${wave(42, 3)}${wave(50, 3)}`
    : kind === 'haml' ? `${wave(24, 3.6)}${wave(33, 3.6)}${wave(42, 3.6)}`
    : `${wave(29, 3)}${wave(39, 3)}`;
  return `<div class="tico"><svg viewBox="0 0 64 64" aria-hidden="true">${ring}${g}</svg></div>`;
}
// small wind rose: needle points downwind, like the weather tab
function roseSvg(deg) {
  const ticks = [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="32" y1="${a % 90 ? 8 : 6}" x2="32" y2="${a % 90 ? 11 : 12}" transform="rotate(${a} 32 32)" stroke="currentColor" stroke-width="${a % 90 ? 1.6 : 2.4}" opacity="${a % 90 ? 0.55 : 1}"/>`).join('');
  const needle = deg == null ? '' : `<path d="M32 21 L38.5 42 L32 37.5 L25.5 42 Z" fill="currentColor" transform="rotate(${(deg + 180) % 360} 32 32)"/>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="32" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="1" opacity=".35"/>${ticks}<text x="32" y="19.5" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)" font-family="var(--font-ui)">${S.lang === 'ar' ? 'ش' : 'N'}</text>${needle}</svg>`;
}
function vToday() {
  const st = station(), now = Date.now(), d0 = qMidnight(now);
  if (!tidesReady(st)) {
    const hij = hijriOfMs(now), hf = hamlFasad(hij.d);
    todayNext = null;
    afterHooks.push(() => loadWx(st, false, 'today'), todayMarine);
    return `<div class="datebar"><button type="button" data-act="days" aria-label="${esc(`${dateLbl(now, true)} · ${t('daysTitle')}`)}">${I.cal}<span>${esc(dateLbl(now, true))}</span></button><i aria-hidden="true"></i><button type="button" data-act="days" aria-label="${esc(`${hij.d} ${HMONTHS[S.lang][hij.m - 1]} · ${t('daysTitle')}`)}">${I.moonSm}<span>${esc(hij.d + ' ' + HMONTHS[S.lang][hij.m - 1])}</span></button></div>
    ${marineStrip(marineData())}
    ${dynCard(st)}
    <div class="tiles" style="grid-template-columns:repeat(2,minmax(0,1fr))">
      <section class="tile ${hf.kind}"><div class="tl">${I.waveSm}<span>${esc(t('water'))}</span></div><b class="tv">${esc(t(hf.kind))}</b>${tileIcon(hf.kind)}<div class="tc">${esc(t('dayOf', { d: hf.day, n: hf.len }))}</div></section>
      <section class="tile wind" id="tile-wind"><div class="tl">${I.windSm}<span>${esc(t('windTile'))}</span></div><b class="tv" data-w="spd">–</b><div class="tico" data-w="rose">${roseSvg(null)}</div><div class="tc" data-w="dir">${esc(t('wxLoading'))}</div></section>
    </div>
    ${faCard(st, now, d0)}
    ${tripCard(st)}
    ${wmCards(st, now, d0)}
    <p class="foot">${esc(t('disclaimer'))}</p>`;
  }
  const w = waqfaState(st, now), ev = dayExtremes(st, d0), cs = Math.round(currentStrength(st, d0) * 100);
  const hij = hijriOfMs(now), hf = hamlFasad(hij.d);
  todayNext = w.next; todayPrev = w.prev;
  const frac = w.prev && w.next ? (now - w.prev.t) / (w.next.t - w.prev.t) : 0;
  const hi = ev.filter(e => e.type === 'H').sort((a, b) => b.h - a.h)[0], lo = ev.filter(e => e.type === 'L').sort((a, b) => a.h - b.h)[0];
  const hl = (k, e) => `<div class="hl ${k}"><span class="hb">${k === 'hi' ? I.arrUp : I.arrDown}</span><div><span class="k">${esc(t(k === 'hi' ? 'highest' : 'lowest'))}</span><b>${timeHtml(e.t)}</b><small>${esc(levelTxt(st, e.h))}</small></div></div>`;
  afterHooks.push(() => loadWx(st, false, 'today'), todayMarine);
  return `
  <div class="datebar">
    <button type="button" data-act="days" aria-label="${esc(`${dateLbl(now, true)} · ${t('daysTitle')}`)}">${I.cal}<span>${esc(dateLbl(now, true))}</span></button><i aria-hidden="true"></i><button type="button" data-act="days" aria-label="${esc(`${hij.d} ${HMONTHS[S.lang][hij.m - 1]} · ${t('daysTitle')}`)}">${I.moonSm}<span>${esc(hij.d + ' ' + HMONTHS[S.lang][hij.m - 1])}</span></button>
  </div>
  ${marineStrip(marineData())}
  <div class="tiles">
    <section class="tile ${w.rising ? 'up' : 'down'}">
      <div class="tl">${I.moveSm}<span>${esc(t('move'))}</span></div>
      <b class="tv">${esc(t(w.rising ? 'sajiW' : 'thabarW'))}</b>
      ${tileIcon(w.rising ? 'up' : 'down')}
      <div class="tc">${w.next ? esc(t('untilT', { t: fmtT(w.next.t) })) : ''}</div>
    </section>
    <section class="tile ${hf.kind}">
      <div class="tl">${I.waveSm}<span>${esc(t('water'))}</span></div>
      <b class="tv">${esc(t(hf.kind))}</b>
      ${tileIcon(hf.kind)}
      <div class="tc">${esc(t('dayOf', { d: hf.day, n: hf.len }))}</div>
      <div class="tc cs">${esc(t('curStr'))} <b class="ltr">${esc(t('pctV', { p: cs }))}</b></div>
      <div class="sbar" aria-hidden="true"><i style="width:${cs}%"></i></div>
    </section>
    <section class="tile wind" id="tile-wind">
      <div class="tl">${I.windSm}<span>${esc(t('windTile'))}</span></div>
      <b class="tv" data-w="spd">–</b>
      <div class="tico" data-w="rose">${roseSvg(null)}</div>
      <div class="tc" data-w="dir">${esc(t('wxLoading'))}</div>
    </section>
  </div>
  <section class="card waqfa" aria-labelledby="wq">
    <div class="wq-t" id="wq">${I.waveSm}<span>${esc(t('leftToWaqfa'))}</span>${I.waveSm}</div>
    <div class="wq-c" data-live="count">${fmtCount(w.next ? w.next.t - now : 0)}</div>
    <div class="wq-w">${w.next ? esc(t(w.next.type === 'H' ? 'waqfaH' : 'waqfaL', { t: fmtT(w.next.t) })) : ''}</div>
    <div class="bar" aria-hidden="true"><i data-live="bar" style="width:${(Math.min(1, Math.max(0, frac)) * 100).toFixed(1)}%"></i></div>
    <div class="ends"><span>${w.prev ? esc(t('prev', { t: fmtT(w.prev.t) })) : ''}</span><span>${esc(t(w.rising ? 'sajiLong' : 'thabarLong'))}</span></div>
  </section>
  <section class="card">
    <h2 class="ct">${I.waveSm}<span>${esc(t('hiLo'))}</span></h2>
    <div class="hl2">${hi ? hl('hi', hi) : ''}${lo ? hl('lo', lo) : ''}</div>
    <div class="wv" data-w="waves">${I.waveSm}<span>${esc(t('waveHt'))}</span><b>…</b></div>
  </section>
  <section class="card" aria-labelledby="tt">
    <div class="row" style="margin-bottom:10px"><h2 class="ct" id="tt" style="margin:0">${I.tides}<span>${esc(t('todayTides'))}</span></h2><span class="legend"><i class="up"></i>${esc(t('sajiW'))}<i class="down"></i>${esc(t('thabarW'))}</span></div>
    ${scrubHtml(st, d0 - DAY, d0 + 8 * DAY, now)}
    <div class="events">${ev.map(e => `<div class="ev ${e.type}"><div class="t">${timeHtml(e.t)}</div><div class="k">${esc(t(e.type === 'H' ? 'high' : 'low'))}</div></div>`).join('')}</div>
    ${st.note ? `<p class="note small" style="margin:10px 0 0">${esc(t(st.note))}</p>` : ''}
  </section>
  ${faCard(st, now, d0)}
  ${tripCard(st)}
  ${wmCards(st, now, d0)}
  <p class="foot">${esc(t('disclaimer'))} ${esc(t('worksOffline'))}</p>`;
}
// days to go out (H asked, v1.17): the coming week from the chosen port's forecast, the official marine warnings and the
// user's limits (tripDay in core.js), with the fishing and the tide of each day
const FT_PER_M = 3.28084, ftR = m => Math.round(m * FT_PER_M);
function tripInput(st) {
  let d = wxMem[st.id] || null;
  if (!d) { try { d = JSON.parse(localStorage.getItem(WX_KEY + st.id) || 'null'); } catch (e) { d = null; } }
  if (!d || !d.f || !d.f.hourly || !d.f.hourly.time) return null;
  const h = d.f.hourly, wv = new Map(), mh = d.m && d.m.hourly;
  if (mh && mh.wave_height) mh.time.forEach((x, i) => wv.set(x, mh.wave_height[i]));
  return { at: d.at, hourly: { t: h.time.map(x => Date.parse(x + ':00+03:00')), wind: h.wind_speed_10m || [], gust: h.wind_gusts_10m || null, dir: h.wind_direction_10m || null, wave: h.time.map(x => wv.has(x) ? wv.get(x) : null) } };
}
function tripWeek(st) {
  const inp = tripInput(st), c = marineData(), now = Date.now(), d0 = qMidnight(now);
  const al = c ? (c.d.alerts || []).filter(a => a.marine).map(a => ({ a: Date.parse(a.onset || a.sent), b: a.expires ? Date.parse(a.expires) : Infinity, w: a.waves })) : [];
  const lim = { wind: S.trip.wind, wave: S.trip.wave / FT_PER_M }, days = [];
  for (let k = 0; k < 7; k++) {
    const dd = d0 + k * DAY;
    days.push({ k, d0: dd, fa: fishActivity(st, dd, true), al: al.filter(x => x.a < dd + DAY && x.b > dd),
      r: inp ? tripDay(st, dd, inp.hourly, al, lim, k ? null : now) : { v: null, hrs: [], done: false } });
  }
  const pick = v => days.filter(x => x.r.v === v).sort((p, q) => q.fa.score - p.fa.score)[0];
  return { days, best: pick(2) || pick(1) || null, inp, stale: !c || now - Date.parse(c.d.fetched) > 12 * HOUR, c };
}
const tripCls = r => r.done ? 'done' : r.v == null ? 'na' : ['no', 'care', 'go'][r.v];
const tripVTxt = r => r.done ? t('tripDone') : r.v == null ? t('tripNoFc') : t('tripV')[r.v];
// «اليوم», then the weekday's own name: H asked for no «باجر» (v1.17.2)
function tripDayNm(x, short) {
  if (x.k === 0) return t('tripToday');
  const w = WEEKDAYS[S.lang][qParts(x.d0 + 12 * HOUR).wd];
  return short && S.lang === 'ar' ? w.replace(/^ال/, '') : w;
}
function tripCard(st) {
  const w = tripWeek(st), ico = { go: I.tpGo, care: I.tpCare, no: I.tpNo, na: I.tpNa, done: I.tpNa };
  const cells = w.days.map(x => `<span class="tp-c ${tripCls(x.r)}${w.best === x ? ' best' : ''}"><small>${esc(tripDayNm(x, true))}</small><i>${ico[tripCls(x.r)]}</i></span>`).join('');
  const lv = w.best ? t('faLv')[w.best.fa.level] : '';
  const sum = !w.inp ? t('tripNeedWx') : w.best ? t('tripBestDay', { d: tripDayNm(w.best), f: S.lang === 'en' ? lv.toLowerCase() : lv }) : t('tripNone');
  const aria = `${t('tripTitle')}: ${w.days.map(x => `${tripDayNm(x)} ${tripVTxt(x.r)}`).join(S.lang === 'ar' ? '، ' : ', ')}. ${sum}`;
  return `<button type="button" class="card fa tp" id="trip" data-act="trip" aria-label="${esc(aria)}">
    <span class="fa-top"><span class="ct2">${I.boatSm}<span>${esc(t('tripTitle'))}</span></span></span>
    <span class="tp-row" aria-hidden="true">${cells}</span>
    <span class="tp-sum">${esc(sum)}</span>
    <span class="more">${esc(t('faMore'))}</span>
  </button>`;
}
function tripRefresh() {
  const el = $('trip');
  if (!el || S.tab !== 'today') return;
  const had = document.activeElement === el;
  el.outerHTML = tripCard(station());
  if (had) $('trip').focus({ preventScroll: true });
}
// the fishing period worth naming: majors before minors, at sunrise or sunset first, and only in hours fit to be out
function tripBestTime(x) {
  const fit = tm => !x.r.hrs.length || x.r.hrs.some(h => h.fit && Math.abs(h.t - tm) <= 30 * 60000);
  const rank = p => (p.kind === 'maj' ? 0 : 2) + (p.sun ? 0 : 1);
  return x.fa.periods.filter(p => fit(p.c)).sort((p, q) => rank(p) - rank(q) || p.a - q.a)[0] || null;
}
const tripArrow = d => `<svg class="tp-ar" viewBox="0 0 12 12" width="12" height="12" style="transform:rotate(${Math.round((d + 180) % 360)}deg)" aria-hidden="true"><path d="M6 1 9.5 10.5 6 8.5 2.5 10.5Z" fill="currentColor"/></svg>`;
function tripDayCard(st, x, best) {
  const r = x.r, cls = tripCls(r), u = windUnit();
  let badge = esc(tripVTxt(r));
  if (r.v === 1 && r.win) {
    const first = r.hrs[0].t, last = r.hrs[r.hrs.length - 1].t;
    badge = r.win[0] <= first ? esc(t('tripUntil', { t: fmtT(r.win[1]) })) : r.win[1] >= last ? esc(t('tripFrom', { t: fmtT(r.win[0]) })) : `${esc(t('tripV')[1])} · ${rangeHtml(r.win[0], r.win[1])}`;
  }
  const why = [];
  if (r.warn) { const a = x.al.find(y => y.w); why.push(t('tripWarnL') + (a ? ' · ' + t('mwWaves', { a: a.w[0], b: a.w[1] }) : '')); }
  if (!r.warn && r.over && r.over.wave && r.wave) why.push(t('tripWaveOver', { v: ftR(r.wave[1]) }));
  if (!r.warn && r.over && r.over.wind) why.push(r.wind[1] > S.trip.wind ? t('tripWindOver', { v: windVal(r.wind[1]), u }) : t('tripGustOver', { v: windVal(r.gust), u }));
  if (!why.length && r.v === 1 && r.near) why.push(t('tripNear'));
  const lines = [];
  if (why.length && !r.done) lines.push(`<p class="tp-l why">${I.warnSm}<span>${esc(why.join(' · '))}</span></p>`);
  if (r.wind && !r.done) {
    const a = windVal(r.wind[0]), b = windVal(r.wind[1]), dn = r.dir != null ? dirName(r.dir) + ' ' : '', parts = [a === b ? t('tripWind1', { d: dn, a: b, u }) : t('tripWind', { d: dn, a, b, u })];
    if (r.gust != null && windVal(r.gust) > b) parts.push(`${t('gust')} ${windVal(r.gust)}`);
    if (r.wave) parts.push(ftR(r.wave[0]) === ftR(r.wave[1]) ? t('tripWave1', { a: ftR(r.wave[1]) }) : t('tripWave', { a: ftR(r.wave[0]), b: ftR(r.wave[1]) }));
    lines.push(`<p class="tp-l">${I.windSm}<span>${esc(parts.join(' · '))}</span></p>`);
  }
  const hf = hamlFasad(hijriOfMs(x.d0 + 12 * HOUR).d), cs = st.k ? Math.round(currentStrength(st, x.d0) * 100) : null;
  const ev = st.k ? dayExtremes(st, x.d0) : [];
  lines.push(`<p class="tp-l">${I.waveSm}<span>${esc(`${t(hf.kind)} · ${t('dayOf', { d: hf.day, n: hf.len })}${cs != null ? ` · ${t('curStr')} ${t('pctV', { p: cs })}` : ''}`)}${ev.length ? '<br>' + ev.map(e => `<span class="tp-ev ${e.type}">${esc(t(e.type === 'H' ? 'high' : 'low'))} <bdi>${esc(fmtT(e.t))}</bdi></span>`).join(' · ') : ''}</span></p>`);
  const bp = r.done ? null : tripBestTime(x);
  lines.push(`<p class="tp-l">${I.fish}<span>${esc(`${t('fish')} ${t('faLv')[x.fa.level]}`)}${bp ? ` · ${esc(t('tripBestT'))} ${rangeHtml(bp.a, bp.b)}` : ''}</span></p>`);
  const rows = r.hrs.map(h => {
    const up = st.k ? tideAt(st, h.t + 300000) > tideAt(st, h.t - 300000) : null;
    return `<tr${h.fit ? '' : ' class="bad"'}><td>${h.warn ? I.warnSm : ''}<bdi>${esc(fmtT(h.t))}</bdi></td><td>${h.d != null ? tripArrow(h.d) : ''}<span class="ltr">${windVal(h.w)}</span></td><td><span class="ltr">${h.g != null ? windVal(h.g) : '–'}</span></td><td><span class="ltr">${h.v != null ? ftR(h.v) : '–'}</span></td><td>${up == null ? '' : esc(t(up ? 'sajiW' : 'thabarW'))}</td></tr>`;
  }).join('');
  const tbl = rows ? `<details class="tp-hrs"><summary>${esc(t('tripHours'))}</summary><table><thead><tr><th>${esc(t('tripTimeH'))}</th><th>${esc(t('windTile'))} <small>${esc(u)}</small></th><th>${esc(t('gust'))}</th><th>${esc(t('tripLimWave'))} <small>${esc(t('tripFt'))}</small></th><th>${esc(t('tripWaterH'))}</th></tr></thead><tbody>${rows}</tbody></table></details>` : '';
  return `<section class="tp-day ${cls}${best ? ' best' : ''}" aria-label="${esc(`${tripDayNm(x)} ${dateLbl(x.d0)}`)}">
    <div class="tp-dh"><span class="tp-dn"><b>${esc(tripDayNm(x))}</b> <small>${esc(dateLbl(x.d0))}${x.k >= 3 ? ` · ${esc(t('tripApprox'))}` : ''}</small>${best ? `<em class="tp-best">${esc(t('tripBest'))}</em>` : ''}</span><span class="tp-b ${cls}">${badge}</span></div>
    ${lines.join('')}${tbl}
  </section>`;
}
function openTrip(focusSel) {
  const st = station(), w = tripWeek(st), box = $('sheet-box'), keep = focusSel ? [$('sheet').scrollTop, box.scrollTop] : null;
  const lim = (k, val, unit) => `<div class="tp-lim"><span>${esc(t(k === 'wave' ? 'tripLimWave' : 'tripLimWind'))}</span>
    <button type="button" class="tp-st" data-trip="${k}" data-d="-1" aria-label="${esc(t('tripDn', { k: t(k === 'wave' ? 'tripLimWave' : 'tripLimWind') }))}">−</button>
    <b class="ltr">${val}</b><small>${esc(unit)}</small>
    <button type="button" class="tp-st" data-trip="${k}" data-d="1" aria-label="${esc(t('tripUp', { k: t(k === 'wave' ? 'tripLimWave' : 'tripLimWind') }))}">+</button></div>`;
  box.innerHTML = `
    <div class="fa-head" id="tp-sheet"><h2 id="sheet-title">${esc(t('tripSheet'))}</h2><span class="small muted">${esc(sName(st))}</span></div>
    <div class="tp-lims"><span class="tp-lt">${esc(t('tripLims'))}</span>${lim('wave', S.trip.wave, t('tripFt'))}${lim('wind', windVal(S.trip.wind), windUnit())}<p class="small muted">${esc(t('tripLimHint'))}</p></div>
    ${w.stale ? `<p class="small tp-stale">${esc(t('tripAlStale', { a: w.c ? ago(w.c.d.fetched) : '–' }))}</p>` : ''}
    ${w.inp ? '' : `<p class="small muted">${esc(t('tripNeedWx'))}</p>`}
    ${w.days.map(x => tripDayCard(st, x, w.best === x)).join('')}
    <p class="small muted" style="margin:12px 0 0">${esc(t('tripNote'))}</p>
    <button type="button" class="btn" data-act="close" style="width:100%;margin-top:12px">${esc(t('close'))}</button>`;
  $('sheet').hidden = false;
  if (keep) { $('sheet').scrollTop = keep[0]; box.scrollTop = keep[1]; }
  const f = focusSel && focusSel !== true ? box.querySelector(focusSel) : null;
  if (f) { f.focus({ preventScroll: true }); return; }
  if (focusSel === true && !box.contains(document.activeElement)) return;
  box.querySelector('[data-act="close"]').focus({ preventScroll: true });
  // the week needs a fresh forecast: fetch one when the phone's copy is missing or over 3 hours old, then fill the sheet again
  if (!focusSel && (!w.inp || Date.now() - w.inp.at > 3 * HOUR))
    getWx(st, !!w.inp).then(() => { if (!$('sheet').hidden && $('tp-sheet') && S.station === st.id) openTrip(true); tripRefresh(); }).catch(() => {});
}
// the coming days (H asked, v1.18: tapping either date on Today): each day's dates, haml or fasad, current and tides;
// a day opens the Tides tab on that day, as the moon calendar's days do
function openDays() {
  const st = station(), today0 = qMidnight(Date.now()), ok = !!st.k;
  const rows = [];
  for (let k = 0; k < 30; k++) {
    const di = today0 + k * DAY, h = hijriOfMs(di + 12 * HOUR), f = hamlFasad(h.d);
    rows.push(`<button type="button" class="wday" data-gday="${k}"${k ? '' : ' aria-current="date"'}>
      <div class="row"><b>${esc(k ? dateLbl(di, true) : `${t('tripToday')} · ${dateLbl(di, true)}`)}</b><span class="tag ${f.kind}" style="font-size:12px;padding:1px 8px">${esc(t(f.kind))} · ${esc(t('dayOf', { d: f.day, n: f.len }))}</span></div>
      <div class="row small muted"><span>${esc(hijriLbl(h))}</span>${ok ? `<span>${esc(t('curStr'))} <span class="ltr">${esc(t('pctV', { p: Math.round(currentStrength(st, di) * 100) }))}</span></span>` : ''}</div>
      ${ok ? `<div class="times">${dayExtremes(st, di).map(e => `<span class="${e.type}">${e.type === 'H' ? '▲' : '▼'} <bdi>${esc(fmtT(e.t))}</bdi></span>`).join('')}</div>` : ''}
    </button>`);
  }
  $('sheet-box').innerHTML = `
    <div class="fa-head"><h2 id="sheet-title">${esc(t('daysTitle'))}</h2><span class="small muted">${esc(sName(st))}</span></div>
    <p class="small muted" style="margin:6px 0 0;text-align:center">${esc(t('daysHint'))}</p>
    <div class="days-list">${rows.join('')}</div>
    <button type="button" class="btn" data-days-moon="1" style="width:100%;margin-top:12px">${I.moonSm} ${esc(t('daysMoon'))}</button>
    <button type="button" class="btn" data-act="close" style="width:100%;margin-top:8px">${esc(t('close'))}</button>`;
  $('sheet').hidden = false;
  $('sheet-box').querySelector('[data-act="close"]').focus({ preventScroll: true });
}
// two cards under the curve: the weather now (filled in by todayWx) and the moon (computed here, works offline)
function wmCards(st, now, d0) {
  const pt = prayerTimes(d0, st.lat, st.lon), mo = moonInfo(now), me = moonEvents(d0, st.lat, st.lon), np = nextPhase(now);
  const tm = x => x == null ? '–' : `<span class="ltr">${esc(fmtT(x))}</span>`;
  // solunar major periods: an hour either side of the moon passing overhead and underfoot
  const act = [me.up, me.lo].filter(x => x != null).sort((a, b) => a - b)
    .map(x => `<span>${rangeHtml(x - HOUR, x + HOUR)}</span>`).join('');
  const kv = (k, w) => `<span class="kv"><small>${esc(t(k))}</small><b data-w="${w}">–</b></span>`;
  return `<div class="wm">
    <button type="button" class="card wxc" data-act="go-wx" id="wx-card">
      <span class="ct2">${I.weather}<span>${esc(t('weather'))}</span></span>
      <span class="wx-ico" data-w="ico" aria-hidden="true"></span>
      <span class="wx-t" data-w="temp">–</span>
      <span class="wx-c" data-w="cond">${esc(t('wxLoading'))}</span>
      <span class="pair2"><span>${I.rise}<small>${esc(t('sunrise'))}</small><b>${tm(pt.sunrise)}</b></span><span>${I.set}<small>${esc(t('sunset'))}</small><b>${tm(pt.set)}</b></span></span>
      ${kv('pres', 'pres')}${kv('hum', 'hum')}${kv('sst', 'sst')}
      <span class="more">${esc(t('wxMore'))}</span>
    </button>
    <button type="button" class="card mnc" data-act="moon-cal">
      <span class="ct2">${I.moonSm}<span>${esc(t('moon'))}</span></span>
      ${moonSvg(mo.illum, mo.waxing, 50)}
      <b class="mn-n">${esc(moonName(mo.elong))}</b>
      <span class="wx-c">${esc(t('lit', { p: Math.round(mo.illum * 100) }))}</span>
      <span class="pair2"><span>${I.mrise}<small>${esc(t('moonrise'))}</small><b>${tm(me.rise)}</b></span><span>${I.mset}<small>${esc(t('moonset'))}</small><b>${tm(me.set)}</b></span></span>
      <span class="kv col"><small>${esc(t('active'))}</small><b class="acts">${act || '–'}</b></span>
      <span class="kv col"><small>${esc(t('nextPh'))}</small><b>${esc(t('moonNames')[np.i * 2])} · ${esc(daysTxt(Math.round((qMidnight(np.t) - d0) / DAY)))}</b></span>
      <span class="more">${esc(t('moonCal'))}</span>
    </button>
  </div>`;
}
// wind tile, weather card and today's wave range, once the weather arrives
function todayWx(d) {
  const tile = $('tile-wind');
  if (tile) {
    const c = (d && d.f && d.f.current) || {}, kn = c.wind_speed_10m, dir = c.wind_direction_10m;
    tile.querySelector('[data-w="spd"]').innerHTML = kn == null ? '–' : `${windVal(kn)}<small>${esc(windUnit())}</small>`;
    tile.querySelector('[data-w="rose"]').innerHTML = roseSvg(dir == null ? null : dir);
    tile.querySelector('[data-w="dir"]').innerHTML = dir == null ? esc(t('wxErr')) : `${esc(dirName(dir))}<br>${esc(t('gust'))} <span class="ltr">${windVal(c.wind_gusts_10m || 0)}</span>`;
  }
  const card = $('wx-card');
  if (card) {
    const q = k => card.querySelector(`[data-w="${k}"]`), c = d && d.f && d.f.current, mc = d && d.m && d.m.current;
    if (c) {
      const wi = wxInfo(c.weather_code, c.is_day);
      q('ico').textContent = wi.ico; q('cond').textContent = wi.txt;
      q('temp').innerHTML = c.temperature_2m != null ? `<span class="ltr">${Math.round(c.temperature_2m)}°</span>` : '–';
      q('pres').innerHTML = c.pressure_msl != null ? `<span class="ltr">${Math.round(c.pressure_msl)}</span> ${esc(t('mb'))}` : '–';
      q('hum').innerHTML = c.relative_humidity_2m != null ? `<span class="ltr">${esc(t('pctV', { p: Math.round(c.relative_humidity_2m) }))}</span>` : '–';
      q('sst').innerHTML = mc && mc.sea_surface_temperature != null ? `<span class="ltr">${Math.round(mc.sea_surface_temperature)}°</span>` : '–';
    } else q('cond').textContent = t('wxOff');
  }
  const wv = document.querySelector('[data-w="waves"] b');
  if (wv) {
    const mh = d && d.m && d.m.hourly, p = qParts(Date.now()), day = `${p.y}-${pad(p.m)}-${pad(p.d)}`;
    const vals = mh && mh.wave_height ? mh.time.map((tm, i) => tm.startsWith(day) ? mh.wave_height[i] : null).filter(v => v != null) : [];
    wv.textContent = vals.length ? t('wavesFromTo', { a: Math.min(...vals).toFixed(1), b: Math.max(...vals).toFixed(1) }) : '–';
  }
  tripRefresh();
}

/* ================= Tides ================= */
function vTides() {
  const st = station(), today0 = qMidnight(Date.now());
  if (!tidesReady(st)) return dynCard(st);
  const d0 = today0 + S.tday * DAY;
  const ev = dayExtremes(st, d0), hij = hijriOfMs(d0 + 12 * HOUR), hf = hamlFasad(hij.d);
  const week = [];
  for (let i = 0; i < 7; i++) {
    const di = d0 + i * DAY, h = hijriOfMs(di + 12 * HOUR), f = hamlFasad(h.d);
    week.push(`<button type="button" class="wday" data-day="${S.tday + i}" ${i === 0 ? 'aria-current="true"' : ''}>
      <div class="row"><b>${esc(dateLbl(di, true))}</b><span class="tag ${f.kind}" style="font-size:12px;padding:1px 8px">${esc(t(f.kind))}</span></div>
      <div class="row small muted"><span>${esc(hijriLbl(h))}</span><span>${esc(t('curStr'))} <span class="ltr">${esc(t('pctV', { p: Math.round(currentStrength(st, di) * 100) }))}</span></span></div>
      <div class="times">${dayExtremes(st, di).map(e => `<span class="${e.type}">${e.type === 'H' ? '▲' : '▼'} <span class="ltr">${esc(fmtT(e.t))}</span></span>`).join('')}</div>
      ${fig(st, di, true, '')}
    </button>`);
  }
  return `
  <section class="card">
    <div class="datenav">
      <button type="button" class="icon-btn" data-shift="-1" aria-label="${S.lang === 'ar' ? 'اليوم السابق' : 'Previous day'}">${S.lang === 'ar' ? I.prev : I.next}</button>
      <div class="mid"><b>${esc(dateLbl(d0, true))}</b><span class="small muted">${esc(hijriLbl(hij))} · <span style="color:var(--${hf.kind})">${esc(t(hf.kind))}</span> · ${esc(t('curStr'))} <span class="ltr">${esc(t('pctV', { p: Math.round(currentStrength(st, d0) * 100) }))}</span></span></div>
      <button type="button" class="icon-btn" data-shift="1" aria-label="${S.lang === 'ar' ? 'اليوم التالي' : 'Next day'}">${S.lang === 'ar' ? I.next : I.prev}</button>
    </div>
    ${S.tday !== 0 ? `<div style="text-align:center;margin-top:8px"><button type="button" class="btn sm" data-shift="0">${esc(t('today'))}</button></div>` : ''}
    <div style="margin-top:10px">${scrubHtml(st, d0 - DAY, d0 + 8 * DAY, S.tday === 0 ? Date.now() : d0 + 12 * HOUR)}</div>
    ${st.note ? `<p class="note small" style="margin:10px 0 0">${esc(t(st.note))}</p>` : ''}
    <div class="events">${ev.map(e => `<div class="ev ${e.type}"><div class="t">${timeHtml(e.t)}</div><div class="k">${esc(t(e.type === 'H' ? 'high' : 'low'))}</div></div>`).join('')}</div>
  </section>
  <h2 class="h2">${esc(sName(st))} · ${esc(t('week'))}</h2>
  <div class="week">${week.join('')}</div>
  <p class="foot">${esc(t('disclaimer'))}</p>`;
}

/* ================= Weather ================= */
const wxMem = {};
function wxUrls(st) {
  const f = `https://api.open-meteo.com/v1/forecast?latitude=${st.lat}&longitude=${st.lon}&current=temperature_2m,relative_humidity_2m,weather_code,is_day,pressure_msl,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant&wind_speed_unit=kn&timezone=Asia%2FQatar&forecast_days=7`;
  const m = `https://marine-api.open-meteo.com/v1/marine?latitude=${st.mlat}&longitude=${st.mlon}&current=wave_height,wave_direction,wave_period,sea_surface_temperature&hourly=wave_height&daily=wave_height_max&timezone=Asia%2FQatar&forecast_days=7`;
  return { f, m };
}
async function getJSON(url) {
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => ac && ac.abort(), 15000);
  try {
    const r = await fetch(url, ac ? { signal: ac.signal } : {});
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(timer); }
}
async function getWx(st, force) {
  const key = WX_KEY + st.id;
  let cached = wxMem[st.id] || null;
  if (!cached) { try { cached = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { cached = null; } }
  if (cached && !force && Date.now() - cached.at < 40 * 60000) return cached;
  try {
    const u = wxUrls(st);
    const [f, m] = await Promise.all([getJSON(u.f), getJSON(u.m).catch(() => null)]);
    if (!f || !f.hourly) throw new Error('bad data');
    const data = { at: Date.now(), f, m };
    wxMem[st.id] = data;
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { /* full or blocked */ }
    return data;
  } catch (e) {
    if (cached) return Object.assign({}, cached, { stale: true });
    throw e;
  }
}
function loadWx(st, force, where) {
  getWx(st, force).then(d => {
    if (S.station !== st.id) return;
    if (where === 'today' && S.tab === 'today') todayWx(d);
    if (where === 'weather' && S.tab === 'weather' && $('wx-body')) $('wx-body').innerHTML = wxFullHtml(d);
  }).catch(() => {
    if (where === 'today') { if (S.tab === 'today' && S.station === st.id) todayWx(null); return; }
    const box = $('wx-body');
    if (!box || S.station !== st.id) return;
    box.innerHTML = `${where === 'today' ? `<h2>${esc(t('windNow'))}</h2>` : ''}<p class="muted" style="margin:0 0 10px">${esc(t('wxErr'))}</p><button type="button" class="btn sm" data-act="wx-retry" data-where="${where}">${esc(t('retry'))}</button>`;
  });
}
function nowIdx(times) {
  const p = qParts(Date.now());
  const key = `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.hh)}:00`;
  const i = times.indexOf(key);
  return i >= 0 ? i : 0;
}
function windNowBlock(d) {
  const c = d.f.current || {};
  const kn = c.wind_speed_10m, dir = c.wind_direction_10m, tier = bfTier(kn || 0);
  return `
    <div class="wind-now">
      <div class="arrow" style="color:${BF_COL[tier]}">${arrowSvg(dir || 0, 34)}</div>
      <div>
        <div><span class="big ltr">${windVal(kn || 0)}</span> <span class="muted">${esc(windUnit())}</span> · <b>${esc(t('from', { d: dirName(dir || 0) }))}</b></div>
        <div class="small muted">${esc(t('gust'))} <span class="ltr">${windVal(c.wind_gusts_10m || 0)}</span> ${esc(windUnit())} · <span style="color:${BF_COL[tier]};font-weight:600">${esc(t('bf')[tier])}</span> · ${esc(t('bft', { n: beaufort(kn || 0) }))}</div>
      </div>
    </div>`;
}
function wxFullHtml(d) {
  const c = d.f.current || {}, mc = d.m && d.m.current ? d.m.current : {}, h = d.f.hourly, i0 = nowIdx(h.time), mh = d.m && d.m.hourly ? d.m.hourly : null;
  const wi = wxInfo(c.weather_code, c.is_day), vis = c.visibility != null ? c.visibility : h.visibility ? h.visibility[i0] : null;
  const stamp = d.stale ? t('stale', { t: fmtT(d.at) }) : t('updated', { t: fmtT(d.at) });
  const deg = v => `<span class="ltr">${Math.round(v)}°</span>`, num = v => `<span class="ltr">${v}</span>`;
  const row = (k, v) => `<div><span>${esc(t(k))}</span><b>${v}</b></div>`;
  let hours = '';
  for (let i = i0; i < Math.min(h.time.length, i0 + 48); i++) {
    const kn = h.wind_speed_10m[i], tier = bfTier(kn);
    const hh = +h.time[i].slice(11, 13);
    const lbl = i === i0 ? (S.lang === 'ar' ? 'الحين' : 'Now') : (S.h12 ? ((hh % 12 || 12) + (hh < 12 ? t('am') : t('pm'))) : pad(hh) + ':00');
    const newDay = hh === 0 && i !== i0;
    hours += `<div class="hour"${newDay ? ' style="box-shadow:inset 0 2px 0 var(--sea)"' : ''}><div class="h">${esc(lbl)}</div><div style="color:${BF_COL[tier]}">${arrowSvg(h.wind_direction_10m[i], 22)}</div><b class="ltr">${windVal(kn)}</b><div class="g">${esc(t('gust'))} <span class="ltr">${windVal(h.wind_gusts_10m[i])}</span></div>${mh && mh.wave_height && mh.wave_height[i] != null ? `<div class="g">${mh.wave_height[i].toFixed(1)} ${esc(t('m'))}</div>` : ''}<div class="bf" style="background:${BF_COL[tier]}"></div></div>`;
  }
  // 7 days: icon, low and high on one temperature scale for the week, then wind and waves
  const dd = d.f.daily, md = d.m && d.m.daily ? d.m.daily : null, today0 = qMidnight(Date.now());
  const lo = Math.min(...dd.temperature_2m_min), hi = Math.max(...dd.temperature_2m_max), sp = Math.max(1, hi - lo);
  const days = dd.time.map((ds, i) => {
    const [y, m, dn] = ds.split('-').map(Number), d0 = qDayStart(y, m, dn), wd = qParts(d0 + 12 * HOUR).wd;
    const a = dd.temperature_2m_min[i], b = dd.temperature_2m_max[i], kn = dd.wind_speed_10m_max[i], tier = bfTier(kn);
    const wx = wxInfo(dd.weather_code ? dd.weather_code[i] : null, 1);
    const wv = md && md.wave_height_max && md.wave_height_max[i] != null ? ` · ${esc(t('waves'))} ${num(md.wave_height_max[i].toFixed(1))} ${esc(t('m'))}` : '';
    return `<div class="fday">
      <b class="fd-n">${esc(d0 === today0 ? t('today') : WEEKDAYS[S.lang][wd])}</b>
      <span class="fd-i" role="img" aria-label="${esc(wx.txt)}">${wx.ico}</span>
      <span class="fd-lo">${deg(a)}</span>
      <span class="tbar" aria-hidden="true"><i style="inset-inline-start:${((a - lo) / sp * 100).toFixed(1)}%;width:${(Math.max(0.05, (b - a) / sp) * 100).toFixed(1)}%"></i></span>
      <span class="fd-hi">${deg(b)}</span>
      <span class="fd-w"><span style="color:${BF_COL[tier]}">${arrowSvg(dd.wind_direction_10m_dominant[i], 16)}</span><span>${num(windVal(kn) + '–' + windVal(dd.wind_gusts_10m_max[i]))} ${esc(windUnit())}${wv}</span></span>
    </div>`;
  }).join('');
  return `<section class="card wx-hero">
      <div class="wx-big" role="img" aria-label="${esc(wi.txt)}">${wi.ico}</div>
      <div class="wx-temp">${c.temperature_2m != null ? deg(c.temperature_2m) : '–'}</div>
      <div class="wx-cond">${esc(wi.txt)}</div>
      <p class="small muted" style="margin:6px 0 0">${esc(stamp)}</p>
    </section>
    <section class="card"><h2>${esc(t('windNow'))}</h2>${windNowBlock(d)}</section>
    <section class="card"><div class="kvl">
      ${row('hum', c.relative_humidity_2m != null ? num(esc(t('pctV', { p: Math.round(c.relative_humidity_2m) }))) : '–')}
      ${row('vis', vis != null ? `${num(vis >= 9950 ? Math.round(vis / 1000) : (vis / 1000).toFixed(1))} ${esc(t('km'))}` : '–')}
      ${row('pres', c.pressure_msl != null ? `${num(Math.round(c.pressure_msl))} ${esc(t('mb'))}` : '–')}
      ${row('sst', mc.sea_surface_temperature != null ? deg(mc.sea_surface_temperature) : '–')}
      ${row('waves', mc.wave_height != null ? `${num(mc.wave_height.toFixed(1))} ${esc(t('m'))}${mc.wave_period ? ` · ${esc(t('period'))} ${num(Math.round(mc.wave_period))} ${esc(t('sec'))}` : ''}` : '–')}
    </div></section>
    <section class="card"><h2>${esc(t('next48'))}</h2><div class="hours" dir="${S.lang === 'ar' ? 'rtl' : 'ltr'}">${hours}</div></section>
    <section class="card"><h2>${esc(t('week7'))}</h2><div class="days">${days}</div></section>`;
}
function vWeather() {
  const st = station();
  afterHooks.push(() => loadWx(st, false, 'weather'));
  return `<div id="wx-body" aria-live="polite"><section class="card"><p class="muted" style="margin:0">${esc(t('wxLoading'))}</p></section></div>
  <div class="btns" style="margin-top:0"><a class="btn" href="https://www.windy.com/?${st.lat},${st.lon},9" target="_blank" rel="noopener">${esc(t('windMap'))}</a><button type="button" class="btn" data-act="wx-retry" data-where="weather">${esc(t('retry'))}</button></div>
  <p class="foot"><a href="https://open-meteo.com/" target="_blank" rel="noopener">${esc(t('wxSrc'))}</a> (CC BY 4.0)</p>`;
}

/* ================= Prayer + Qibla ================= */
let heading = null, compassOn = false;
function prayerLoc() {
  if (gps) {
    const near = STATIONS.reduce((a, b) => distanceKm(gps.lat, gps.lon, a.lat, a.lon) < distanceKm(gps.lat, gps.lon, b.lat, b.lon) ? a : b);
    return { lat: gps.lat, lon: gps.lon, gps: true, name: inDohaZone(gps.lat, gps.lon) ? t('locDoha') : t('locNear', { p: sName(near) }) };
  }
  const st = station();
  return { lat: st.lat, lon: st.lon, gps: false, name: sName(st) };
}
// QCH times for one Qatar day; Ramadan follows the app's Hijri date (with the user's ±1 day setting)
function dayPrayers(d0, L) { return qatarPrayer(d0, L.lat, L.lon, { ramadan: hijriOfMs(d0 + 12 * HOUR).m === 9 }); }
function vPrayer() {
  if (S.prayGps && !gps && gpsWatch == null && !gpsErr) afterHooks.push(startGPS); // keep following the phone once allowed
  if (compassOn) afterHooks.push(kickCompass);
  const now = Date.now(), d0 = qMidnight(now), L = prayerLoc();
  const pt = dayPrayers(d0, L), ptN = dayPrayers(d0 + DAY, L);
  const order = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  let nextK = order.find(k => k !== 'sunrise' && pt[k] > now), nextT = nextK ? pt[nextK] : ptN.fajr;
  if (!nextK) nextK = 'fajr';
  const qb = bearingTo(L.lat, L.lon, KAABA[0], KAABA[1]);
  return `
  <section class="card hero">
    <div class="label">${esc(t('nextPrayer'))}</div>
    <div class="what" style="font-size:24px;margin-top:2px">${esc(t('prayers.' + nextK))} · <span class="ltr">${esc(fmtT(nextT))}</span></div>
    <div class="what" data-live="pcount" data-at="${nextT}">${esc(t('inT', { t: fmtDur(nextT - now) }))}</div>
  </section>
  <section class="card">
    <div class="row"><h2 style="margin:0">${esc(dateLbl(now, true))}</h2><span class="small muted">${esc(hijriLbl(hijriOfMs(now)))}</span></div>
    <div class="plist">${order.map(k => `<div class="prow${k === nextK && nextT === pt[k] ? ' next' : ''}"><span>${esc(t('prayers.' + k))}</span><b class="ltr">${esc(fmtT(pt[k]))}</b></div>`).join('')}</div>
    <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><span class="small" style="color:var(--ink)">${I.pin} ${esc(t('forLoc', { p: L.name }))}</span>
      ${L.gps ? '' : `<button type="button" class="btn sm" data-act="pray-gps">${I.pin}${esc(S.prayGps && gpsWant && !gpsErr ? t('locating') : t('useMyLoc'))}</button>`}</div>
    ${S.prayGps && gpsErr && !gps ? `<p class="note small" style="margin:8px 0 0">${esc(gpsErr === 'no' ? t('geoNo') : t('geoErr'))}</p>` : ''}
    <p class="small muted" style="margin:8px 0 0">${esc(t('method'))}</p>
  </section>
  <section class="card qibla-card">
    <div class="row"><h2 style="margin:0">${esc(t('qibla'))}</h2><span class="small muted">${esc(t('makkahKm', { km: Math.round(distanceKm(L.lat, L.lon, KAABA[0], KAABA[1])).toLocaleString('en-US') }))}</span></div>
    <div class="compass" id="compass" data-qb="${qb}" aria-label="${esc(t('qiblaDeg', { d: Math.round(qb) }))}">${compassSvg(qb)}</div>
    <div class="qibla-read"><b class="ltr">${Math.round(qb)}°</b><span>${esc(t('qiblaFrom'))}</span></div>
    <p class="qibla-status" id="qibla-txt" aria-live="polite">${esc(heading == null ? t('qiblaStart') : qiblaStatus(qb, heading))}</p>
    ${compassOn && heading != null ? '' : `<div style="text-align:center"><button type="button" class="btn primary" data-act="compass">${esc(t('compassOn'))}</button></div>`}
    <p class="small muted" style="margin:10px 0 0;text-align:center">${esc(t('compassHint'))}</p>
  </section>`;
}
// Kaaba icon (drawn here, no image file), centred on 0,0
const KAABA_ICON = `<circle r="21" fill="#f6efdc" stroke="var(--accent)" stroke-width="3"/>
  <g transform="translate(-13.2 -14) scale(.84)">
    <path d="M16 2 L31 9 L16 16 L1 9 Z" fill="#3b3b3b"/>
    <path d="M1 9 L16 16 L16 33 L1 26 Z" fill="#0d0d0d"/>
    <path d="M16 16 L31 9 L31 26 L16 33 Z" fill="#1c1c1c"/>
    <path d="M1 12.4 L16 19.4 L16 21.8 L1 14.8 Z" fill="#c8962c"/>
    <path d="M16 19.4 L31 12.4 L31 14.8 L16 21.8 Z" fill="#e0b34a"/>
    <path d="M20 24.2 L23.6 22.5 L23.6 28.4 L20 30.1 Z" fill="#e0b34a"/>
  </g>`;
// compass geometry: centre, bezel, tick ring, letters, Kaaba badge on the rim
const CG = { x: 150, y: 160, R: 134, tick: 128, lbl: 94, badge: 117 };
let shownHead = null, qAligned = false, compRaf = 0;
const turnOf = (qb, h) => ((qb - h + 540) % 360) - 180;          // + means the qibla is to the right
const degTxt = d => '⁦' + d + '°⁩';                       // keep "23°" in order inside Arabic text
function qiblaStatus(qb, h) {
  const d = turnOf(qb, h);
  return Math.abs(d) < 5 ? t('facing') : t(d > 0 ? 'turnR' : 'turnL', { d: degTxt(Math.round(Math.abs(d))) });
}
function compassSvg(qb) {
  const h = shownHead == null ? 0 : shownHead, { x, y } = CG, rot = a => `rotate(${a} ${x} ${y})`;
  let ticks = '';
  for (let a = 0; a < 360; a += 5) {
    const card = a % 90 === 0, major = a % 30 === 0, len = card ? 14 : major ? 10 : 5;
    ticks += `<line x1="${x}" y1="${y - CG.tick}" x2="${x}" y2="${y - CG.tick + len}" transform="${rot(a)}" stroke="var(${card ? '--ink' : '--ink-soft'})" stroke-width="${card ? 3 : major ? 2 : 1}" opacity="${major ? 1 : 0.5}"/>`;
  }
  const lbl = t('cardinals').map((c, i) => `<text x="${x}" y="${y - CG.lbl}" transform="${rot(i * 90)}" text-anchor="middle" dominant-baseline="central" font-size="19" font-weight="700" fill="${i === 0 ? 'var(--haml)' : 'var(--ink)'}" font-family="var(--font-ui)">${c}</text>`).join('');
  return `<svg viewBox="0 0 300 310" aria-hidden="true">
    <circle class="ring-glow" cx="${x}" cy="${y}" r="${CG.R}" fill="none" stroke="var(--accent)" stroke-width="12" opacity="0"/>
    <circle class="ring" cx="${x}" cy="${y}" r="${CG.R}" fill="var(--panel-2)" stroke="var(--rule)" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="66" fill="none" stroke="var(--rule)" stroke-width="1" stroke-dasharray="2 5"/>
    <g id="dial" transform="${rot(-h)}">${ticks}${lbl}</g>
    <g id="qgrp" transform="${rot(qb - h)}">
      <line x1="${x}" y1="${y - 13}" x2="${x}" y2="${y - 84}" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>
      <path d="M${x} ${y - 95} L${x + 8} ${y - 81} L${x - 8} ${y - 81} Z" fill="var(--accent)"/>
      <g id="kbadge" transform="translate(${x} ${y - CG.badge}) rotate(${-(qb - h)})">${KAABA_ICON}</g>
    </g>
    <path class="mark" d="M${x} 20 L${x - 10} 3 L${x + 10} 3 Z" fill="var(--ink)"/>
    <circle cx="${x}" cy="${y}" r="11" fill="var(--panel)" stroke="var(--rule)" stroke-width="2"/>
    <circle class="hub" cx="${x}" cy="${y}" r="4.5" fill="var(--ink)"/>
  </svg>`;
}
// Smooth, unwrapped rotation each frame while the compass runs on the prayer tab
function compassFrame() {
  const c = $('compass');
  if (!c || S.tab !== 'prayer' || heading == null) { compRaf = 0; return; }
  shownHead = shownHead == null ? heading : (shownHead + 0.22 * turnOf(heading, shownHead) + 360) % 360;
  const qb = +c.dataset.qb, rel = qb - shownHead;
  c.querySelector('#dial').setAttribute('transform', `rotate(${-shownHead} ${CG.x} ${CG.y})`);
  c.querySelector('#qgrp').setAttribute('transform', `rotate(${rel} ${CG.x} ${CG.y})`);
  c.querySelector('#kbadge').setAttribute('transform', `translate(${CG.x} ${CG.y - CG.badge}) rotate(${-rel})`);
  const aligned = Math.abs(turnOf(qb, shownHead)) < 5;
  c.classList.toggle('aligned', aligned);
  if (aligned && !qAligned && navigator.vibrate) navigator.vibrate(40);
  qAligned = aligned;
  const txt = $('qibla-txt'); if (txt) txt.textContent = qiblaStatus(qb, shownHead);
  compRaf = requestAnimationFrame(compassFrame);
}
function kickCompass() { if (compassOn && heading != null && !compRaf) compRaf = requestAnimationFrame(compassFrame); }
function startCompass() {
  const DOE = window.DeviceOrientationEvent;
  if (!DOE) { toast(t('compassNo')); return; }
  const go = () => {
    if (compassOn) return;
    compassOn = true;
    window.addEventListener('deviceorientationabsolute', onOri, true);
    window.addEventListener('deviceorientation', onOri, true);
    setTimeout(() => { if (heading == null) { compassOn = false; toast(t('compassNo')); } }, 2500);
  };
  try {
    if (typeof DOE.requestPermission === 'function') {
      // iOS asks the user here; some Chrome builds also expose it. Listen either way: no readings within 2.5 s means no compass.
      DOE.requestPermission().then(go, go);
    } else go();
  } catch (e) { toast(t('compassNo')); }
}
function onOri(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
  else if (e.absolute && typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
  if (h == null) return;
  const first = heading == null;
  heading = h;
  if (first && S.tab === 'prayer') render();   // swaps the start button for live turn guidance
  kickCompass();
}

/* ================= Tools: position, converter, marks, trolling ================= */
let gps = null, gpsErr = null, gpsWatch = null, gpsWant = false;
function startGPS() {
  gpsWant = true;
  if (!navigator.geolocation) { gpsErr = 'no'; render(); return; }
  if (gpsWatch != null) return;
  try {
    gpsWatch = navigator.geolocation.watchPosition(p => {
      const first = !gps;
      gps = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, at: Date.now() };
      gpsErr = null;
      if (pendingNearest) { pendingNearest = false; pickNearest(); }
      if (S.tab === 'tools' && (S.tool === 'pos' || S.tool === 'marks')) updateGPSView(first);
      if (S.tab === 'prayer' && first) render();
    }, err => {
      gpsErr = err && err.code === 1 ? 'denied' : 'err';
      gpsWatch = null;
      if (pendingNearest) { pendingNearest = false; toast(t('geoErr')); }
      if (S.tab === 'tools' || S.tab === 'prayer') render();
    }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
  } catch (e) { gpsErr = 'no'; render(); }
}
let pendingNearest = false;
function pickNearest() {
  if (!gps) { pendingNearest = true; startGPS(); toast(t('locating')); return; }
  let best = STATIONS[0], bd = Infinity;
  for (const st of STATIONS) { const d = distanceKm(gps.lat, gps.lon, st.lat, st.lon); if (d < bd) { bd = d; best = st; } }
  S.station = best.id; saveS(); renderPorts(); render();
  toast(`${t('nearest')}: ${sName(best)} (${bd.toFixed(0)} ${S.lang === 'ar' ? 'كم' : 'km'})`);
}
function coordBlock(lat, lon, idp) {
  const rows = [['ddm', t('ddm')], ['dms', t('dms')], ['dd', t('dd')]].map(([m, lbl]) => {
    const txt = m === 'dd' ? `${fmtCoord(lat, true, 'dd')}, ${fmtCoord(lon, false, 'dd')}` : `${fmtCoord(lat, true, m)}  ${fmtCoord(lon, false, m)}`;
    return `<div class="coord"><div><div class="k">${esc(lbl)}</div><div class="v" id="${idp}-${m}">${esc(m === 'dd' ? txt : `${fmtCoord(lat, true, m)}\n${fmtCoord(lon, false, m)}`).replace('\n', '<br>')}</div></div><button type="button" class="btn sm" data-copy="${esc(txt)}">${esc(t('copy'))}</button></div>`;
  }).join('');
  return rows;
}
function mapsLink(lat, lon) { return `https://maps.google.com/?q=${lat.toFixed(6)},${lon.toFixed(6)}`; }
function vTools() {
  const seg = ['pos', 'conv', 'marks', 'knots', 'prices', 'troll'].map(k => `<button type="button" data-tool="${k}" aria-pressed="${S.tool === k}">${esc(t(k))}</button>`).join('');
  let body = '';
  if (S.tool === 'pos') body = posHtml();
  else if (S.tool === 'conv') body = convHtml();
  else if (S.tool === 'marks') body = marksHtml();
  else if (S.tool === 'knots') body = knotsHtml();
  else if (S.tool === 'prices') body = pricesHtml();
  else body = trollHtml();
  return `<div class="seg" role="group">${seg}</div>${body}`;
}
/* ================= data GitHub fetches for us: fish prices and official warnings ================= */
// tools/data/fetch_sources.py runs on GitHub every two hours (.github/workflows/data.yml) and keeps these files on the
// `data` branch; raw.githubusercontent.com lets a page read them. Each is kept in localStorage for offline use.
const DATA_URL = 'https://raw.githubusercontent.com/i-7bm/mayat-qatar/data/';
const dataMem = {};
// the copy we already have (memory, then storage), or undefined before the first fetch of this session
function cachedData(name) {
  if (dataMem[name]) return dataMem[name];
  try { const c = JSON.parse(localStorage.getItem('mayat-qatar:data:' + name)); if (c && c.d) return (dataMem[name] = c); } catch { /* none */ }
  return undefined;
}
async function getData(name, maxMin) {
  const key = 'mayat-qatar:data:' + name;
  let c = cachedData(name);
  if (c && Date.now() - c.at < maxMin * 60000) return c;
  try {
    const r = await fetch(DATA_URL + name + '?m=' + Math.floor(Date.now() / 600000), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    c = { at: Date.now(), d: await r.json() };
    dataMem[name] = c;
    try { localStorage.setItem(key, JSON.stringify(c)); } catch { /* full storage: keep it in memory */ }
  } catch { /* offline or not published yet: the last copy, if any */ }
  return c || null;
}
// the official warning feeds read by the phone itself (v1.18). H found the warnings slow: GitHub ran the data job only
// every 4 to 8 hours instead of 2, while the feeds allow any site to read them (Access-Control-Allow-Origin: *, checked
// 20 Dec 2026). The same rules as tools/data/fetch_sources.py; the copy GitHub keeps is the fallback.
const CAP_RSS = { ar: 'https://cap-sources.s3.amazonaws.com/qa-caa-ar/rss.xml', en: 'https://cap-sources.s3.amazonaws.com/qa-caa-en/rss.xml' };
const CAP_MARINE = /marine|\bseas?\b|wave|offshore|بحري(?!ن)|البحر(?!ين)|أمواج|امواج|موج/i;
const AR_WAVES_RE = /(\d+(?:\.\d+)?)\s*(?:إلى|الى|-|–)\s*(\d+(?:\.\d+)?)\s*(قدم|أقدام)/;
const arDig = s => (s || '').replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 0x660));
const isoZ = s => { const v = Date.parse(s || ''); return isNaN(v) ? null : new Date(v).toISOString().replace(/\.\d{3}Z$/, 'Z'); };
const capDocs = new Map();   // CAP file address → its parsed alert; a published file never changes
let capLoaded = false;
function capParse(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml'), root = doc.documentElement;
  if (doc.getElementsByTagName('parsererror').length || root.localName !== 'alert') return null;
  const kid = (el, tag) => [...el.children].find(x => x.localName === tag);
  const txt = (el, tag) => { const x = kid(el, tag); return x ? x.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const a = { id: txt(root, 'identifier'), sent: txt(root, 'sent'), status: txt(root, 'status'), type: txt(root, 'msgType'), refs: txt(root, 'references'), info: {} };
  for (const inf of [...root.children].filter(x => x.localName === 'info')) {
    const lang = (txt(inf, 'language') || 'en').toLowerCase().slice(0, 2);
    a.info[lang] = { ev: txt(inf, 'event'), hl: txt(inf, 'headline'), d: txt(inf, 'description'), ins: txt(inf, 'instruction'), sev: txt(inf, 'severity'),
      eff: txt(inf, 'effective'), on: txt(inf, 'onset'), exp: txt(inf, 'expires'),
      area: [...inf.children].filter(x => x.localName === 'area').map(ar => txt(ar, 'areaDesc')).filter(Boolean).join('; ') };
  }
  return a;
}
function capWaves(a) {
  for (const [l, re] of [['en', /(\d+(?:\.\d+)?)\s*(?:to|-|–)\s*(\d+(?:\.\d+)?)\s*(?:feet|ft)/], ['ar', /(\d+(?:\.\d+)?)\s*(?:إلى|الى|-|–)\s*(\d+(?:\.\d+)?)\s*(?:قدم|أقدام)/]]) {
    const m = arDig((a[l] || {}).d).match(re);
    if (m && +m[1] > 0 && +m[1] <= +m[2] && +m[2] <= 30) return [+m[1], +m[2]];
  }
  return null;
}
function capWind(a) {
  for (const [l, unit] of [['en', '(?:kt|kts|knots?)\\b'], ['ar', 'عقد']]) {
    const i = a[l] || {}, d = arDig((i.hl || '') + ' . ' + (i.d || ''));
    const rng = d.match(new RegExp('(\\d{1,2})\\s*(?:to|-|–|إلى|الى)\\s*(\\d{1,2})\\s*' + unit, 'i'));
    let lo = null, hi = null;
    if (rng && +rng[1] > 0 && +rng[1] <= +rng[2] && +rng[2] <= 80) { lo = +rng[1]; hi = +rng[2]; }
    const reach = d.match(new RegExp('(?:reach\\w*|gust\\w*|up to|تصل|هبات)\\D{0,12}?(\\d{1,2})\\s*' + unit, 'i'));
    let g = reach ? +reach[1] : null;
    if (g != null && hi != null && g <= hi) g = null;
    if (hi != null || g) return [hi != null ? [lo, hi] : null, g];
  }
  return [null, null];
}
function capFixAr(a) {
  const ar = a.ar, w = a.waves;
  if (!ar || !w || !(a.en && a.en.d)) return;
  const d = ar.d || '', m = arDig(d).match(AR_WAVES_RE);
  if (m && (+m[1] !== +w[0] || +m[2] !== +w[1])) { ar.d_orig = d; ar.d = d.slice(0, m.index) + `${w[0]} إلى ${w[1]} قدم` + d.slice(m.index + m[0].length); }
}
function capBuild(docs, now) {
  const alerts = new Map();
  for (const [link, a] of docs) {
    if (!a || !['actual', ''].includes((a.status || '').toLowerCase())) continue;
    const key = a.id || link;
    if (!alerts.has(key)) alerts.set(key, { id: key, sent: isoZ(a.sent) || a.sent, type: a.type, refs: a.refs, info: {} });
    Object.assign(alerts.get(key).info, a.info);
  }
  const all = [...alerts.values()];
  const cancelled = all.filter(a => (a.type || '').toLowerCase() === 'cancel').flatMap(a => (a.refs || '').split(/\s+/)).filter(Boolean);
  let out = [];
  for (const a of all) {
    if ((a.type || '').toLowerCase() === 'cancel' || cancelled.some(r => r.includes(a.id))) continue;
    const inf = a.info.ar || a.info.en || Object.values(a.info)[0];
    if (!inf) continue;
    const exp = inf.exp ? isoZ(inf.exp) : null;
    if (exp && Date.parse(exp) < now - DAY) continue;   // long over
    const text = Object.values(a.info).map(i => [i.ev, i.hl, i.d].join(' ')).join(' ');
    const rec = { id: a.id, sent: a.sent, onset: isoZ(inf.on || inf.eff || '') || a.sent, expires: exp, sev: inf.sev || '', marine: CAP_MARINE.test(text) };
    for (const l of ['ar', 'en']) if (a.info[l]) rec[l] = { ev: a.info[l].ev, hl: a.info[l].hl, d: a.info[l].d, ins: a.info[l].ins, area: a.info[l].area };
    out.push(rec);
  }
  // the feeds carry each warning twice, one alert per language minutes apart: join them
  const ms = x => { const v = Date.parse(x || ''); return isNaN(v) ? null : v; };
  const close = (p, q) => p != null && q != null && Math.abs(p - q) <= 45 * 60000;
  for (const a of out.filter(x => x.ar && !x.en)) {
    const b = out.find(y => y.en && !y.ar && close(ms(a.sent), ms(y.sent)) && (close(ms(a.expires), ms(y.expires)) || (a.expires == null && y.expires == null)) && a.marine === y.marine);
    if (b) { a.en = b.en; out = out.filter(y => y !== b); }
  }
  for (const a of out) { a.waves = capWaves(a); const [w, r] = capWind(a); if (w) a.wind = w; if (r) a.wmax = r; capFixAr(a); }
  out.sort((x, y) => (y.sent || '').localeCompare(x.sent || ''));
  return { v: 1, fetched: isoZ(new Date(now).toISOString()), src: 'https://www.qweather.gov.qa/', feed: CAP_RSS.ar, direct: true, alerts: out };
}
async function capFetch(maxMin) {
  const c0 = cachedData('cap-direct');
  if (c0 && Date.now() - c0.at < maxMin * 60000) return c0;
  if (!capLoaded) { capLoaded = true; try { const o = JSON.parse(localStorage.getItem('mayat-qatar:cap') || '{}'); for (const k in o) capDocs.set(k, o[k]); } catch { /* none kept yet */ } }
  const links = [];
  let ok = 0;
  await Promise.all(Object.values(CAP_RSS).map(async url => {
    try {
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok) return;
      const doc = new DOMParser().parseFromString(await r.text(), 'application/xml');
      if (doc.getElementsByTagName('parsererror').length) return;
      ok++;
      for (const it of [...doc.getElementsByTagName('item')].slice(0, 25)) { const l = ((it.getElementsByTagName('link')[0] || {}).textContent || '').trim(); if (l && !links.includes(l)) links.push(l); }
    } catch { /* offline or blocked: the other feed, or the copy GitHub keeps */ }
  }));
  if (ok < 2) return null;
  let miss = 0;
  await Promise.all(links.filter(l => !capDocs.has(l)).map(async l => {
    try { const r = await fetch(l); if (r.ok) capDocs.set(l, capParse(await r.text())); else miss++; } catch { miss++; }
  }));
  if (miss) return null;   // half a picture could hide a warning: use the full copy GitHub keeps instead
  const keep = {};
  for (const l of links) keep[l] = capDocs.get(l);
  try { localStorage.setItem('mayat-qatar:cap', JSON.stringify(keep)); } catch { /* full storage: memory only */ }
  const c = { at: Date.now(), d: capBuild(links.map(l => [l, capDocs.get(l)]), Date.now()) };
  dataMem['cap-direct'] = c;
  try { localStorage.setItem('mayat-qatar:data:cap-direct', JSON.stringify(c)); } catch { /* full storage: memory only */ }
  return c;
}
// v1.18 kept the phone's own reading under marine.json, the name of GitHub's copy: move it to its own name
try {
  const o = JSON.parse(localStorage.getItem('mayat-qatar:data:marine.json') || 'null');
  if (o && o.d && o.d.direct) { localStorage.setItem('mayat-qatar:data:cap-direct', JSON.stringify(o)); localStorage.removeItem('mayat-qatar:data:marine.json'); }
} catch { /* nothing kept */ }
// the warnings the app shows (v1.19): the official CAP alerts, from the phone's own reading when it is newer than GitHub's
// copy, plus the warning of the Met Department's newest daily report, which only GitHub can read (QNA sends no CORS
// header). On 20 Dec 2026 the Department extended its marine warning to 24 Dec in its reports and on X but not in the
// CAP feed, and the app showed none. d.report sums up the newest report: {id, sent, until, warn}.
function marineData() {
  const g = cachedData('marine.json'), p = cachedData('cap-direct');
  if (!g && !p) return undefined;
  const gd = g ? g.d : null, f = x => { const v = Date.parse((x && x.fetched) || ''); return isNaN(v) ? 0 : v; };
  const cap = p && (!gd || f(p.d) >= f(gd)) ? p.d : gd;
  const reps = gd ? (gd.alerts || []).filter(a => a.src === 'report') : [];
  return { at: Math.max(g ? g.at : 0, p ? p.at : 0), d: { ...cap, alerts: (cap.alerts || []).filter(a => a.src !== 'report').concat(reps),
    report: gd ? gd.report || null : null, report_fetched: gd ? gd.report_fetched || null : null } };
}
// the newest daily report warned and its time is over, and nothing newer has reached us (GitHub reads QNA every few
// hours): neither «warning» nor «no warning» is known. Only within 12 hours of its end.
function marinePending(d) {
  const r = d.report, now = Date.now(), u = r && r.warn ? Date.parse(r.until) : NaN;
  return !isNaN(u) && u <= now && now - u < 12 * HOUR ? u : null;
}
const dayTime = ms => (qMidnight(ms) === qMidnight(Date.now()) ? '' : WEEKDAYS[S.lang][qParts(ms).wd] + ' ') + fmtT(ms);
const ago = iso => { const ms = Date.parse(iso); return isNaN(ms) ? '' : t('updAt', { t: dayTime(ms) }); };
// marine warnings in force today: marine alerts that started before tonight's midnight and end after now
function marineNow(d) {
  const now = Date.now(), end = qMidnight(now) + DAY;
  return (d.alerts || []).filter(a => a.marine && (!a.expires || Date.parse(a.expires) > now) && Date.parse(a.onset || a.sent) < end);
}
function otherNow(d) {
  const now = Date.now();
  return (d.alerts || []).filter(a => !a.marine && (!a.expires || Date.parse(a.expires) > now) && Date.parse(a.onset || a.sent) < now + DAY);
}
const alInfo = a => a[S.lang] || a.ar || a.en || {};
function marineStrip(c) {
  if (c === undefined) return `<div class="mw unk" id="mw" role="status">${I.warnSm}<span>${esc(t('mwChecking'))}</span></div>`;
  const stale = !c || !(Date.now() - Date.parse(c.d.fetched) <= 12 * HOUR);
  if (stale) return `<button type="button" class="mw unk" id="mw" data-act="marine">${I.warnSm}<span>${esc(t('mwUnknown'))}</span>${c ? `<small>${esc(ago(c.d.fetched))}</small>` : ''}</button>`;
  const on = marineNow(c.d), pend = on.length ? null : marinePending(c.d);
  if (pend) return `<button type="button" class="mw pend" id="mw" data-act="marine">${I.warnSm}<span>${esc(t('mwPend'))}</span><small>${esc(t('mwPendWas', { t: dayTime(pend) }))}</small></button>`;
  if (!on.length) return `<button type="button" class="mw off" id="mw" data-act="marine">${I.checkSm}<span>${esc(t('mwNone'))}</span><small>${esc(ago(c.d.fetched))}</small></button>`;
  const a = on[0], i = alInfo(a), on0 = Date.parse(a.onset || a.sent);
  const what = a.waves ? t('mwWaves', { a: a.waves[0], b: a.waves[1] }) : i.hl;
  const when = on0 > Date.now() ? t('mwStarts', { t: dayTime(on0) }) : a.expires ? t('mwUntil', { t: dayTime(Date.parse(a.expires)) }) : '';
  return `<button type="button" class="mw on" id="mw" data-act="marine">${I.warnSm}<span><b>${esc(t('mwOn'))}</b>${what ? ` · ${esc(what)}` : ''}</span>${when ? `<small>${esc(when)}</small>` : ''}</button>`;
}
async function todayMarine() {
  const m0 = marineData(), before = new Set(m0 ? m0.d.alerts.filter(a => a.marine).map(a => a.id) : []), wasOn = !!(m0 && marineNow(m0.d).length);
  await Promise.all([capFetch(3), getData('marine.json', 20)]);
  const c = marineData() || null;
  // a new marine warning: a new official alert, or a daily report that warns when no warning was in force (not every report of a long warning)
  if (m0 && c && c.d.alerts.some(a => a.marine && !before.has(a.id) && (!a.expires || Date.parse(a.expires) > Date.now()) && (a.src !== 'report' || !wasOn))) toast(t('mwNew'));
  const el = $('mw');
  if (el && S.tab === 'today') el.outerHTML = marineStrip(c);
  tripRefresh();
}
// wind speed for a warning (H asked, v1.15): the warning's own figures when it gives them; otherwise, for a warning
// about wind, the chosen port's forecast over the warning's hours (the Met Department's text often only says «fresh to strong»)
const WINDY = /wind|رياح/i;
const alText = a => ['ar', 'en'].map(l => a[l] ? [a[l].ev, a[l].hl, a[l].d].join(' ') : '').join(' ');
function wxFresh(st) {
  let d = wxMem[st.id] || null;
  if (!d) { try { d = JSON.parse(localStorage.getItem(WX_KEY + st.id) || 'null'); } catch (e) { d = null; } }
  return d && d.f && d.f.hourly && Date.now() - d.at < 12 * HOUR ? d : null;
}
function warnWind(a) {
  if (a.wind || a.wmax) return { lo: a.wind ? a.wind[0] : null, hi: a.wind ? a.wind[1] : null, reach: a.wmax || null, gust: a.wgust == null ? null : a.wgust };
  if (!WINDY.test(alText(a))) return null;
  const st = station(), d = wxFresh(st);
  if (!d) return null;
  const h = d.f.hourly, a0 = Math.max(Date.parse(a.onset || a.sent), Math.floor(Date.now() / HOUR) * HOUR), b0 = a.expires ? Date.parse(a.expires) : a0 + DAY;
  let lo = Infinity, hi = -Infinity, g = -Infinity;
  h.time.forEach((x, k) => {
    const ms = Date.parse(x + ':00+03:00'), w = h.wind_speed_10m[k], gu = h.wind_gusts_10m ? h.wind_gusts_10m[k] : null;
    if (ms < a0 || ms > b0 || w == null) return;
    lo = Math.min(lo, w); hi = Math.max(hi, w); if (gu != null) g = Math.max(g, gu);
  });
  return hi < 0 ? null : { lo, hi, gust: g, st };
}
function windTxt(w) {
  const u = windUnit(), hi = w.hi == null ? null : windVal(w.hi), lo = w.lo == null ? null : windVal(w.lo);
  let s = hi == null ? t('mwWindTo', { g: windVal(w.reach), u }) : lo === hi ? t('mwWind1', { a: hi, u }) : t('mwWind', { a: lo, b: hi, u });
  if (w.reach && hi != null) s += t('mwReach', { g: windVal(w.reach) });
  if (w.gust != null && windVal(w.gust) > hi) s += ` · ${t('gust')} ${windVal(w.gust)}`;
  return s;
}
function openMarine(again) {
  const c = marineData() || null, hadFocus = again && $('sheet-box').contains(document.activeElement);
  const one = (a, past) => { const i = alInfo(a), a0 = Date.parse(a.onset || a.sent), b0 = a.expires ? Date.parse(a.expires) : null, w = past ? null : warnWind(a);
    return `<div class="mw-al${past ? ' past' : a.marine ? ' on' : ''}"><b>${esc(i.ev || i.hl || t('mwOn'))}</b>${a.waves ? `<p class="mw-wv">${I.waveSm}<span>${esc(t('mwWaves', { a: a.waves[0], b: a.waves[1] }))}</span></p>` : ''}${w ? `<p class="mw-wd">${I.windSm}<span>${esc(windTxt(w))}</span></p>${w.st ? `<p class="small muted mw-fc">${esc(t('mwWindFc', { p: sName(w.st) }))}</p>` : ''}` : ''}${i.hl && i.ev ? `<p>${esc(i.hl)}</p>` : ''}${i.d ? `<p class="small">${esc(i.d)}</p>` : ''}${i.ins ? `<p class="small muted">${esc(i.ins)}</p>` : ''}<p class="small muted">${esc(b0 ? t('mwFrom', { a: dayTime(a0), b: dayTime(b0) }) : dayTime(a0))}</p>${a.src === 'report' ? `<p class="small muted mw-rep">${esc(t('mwRep', { t: dayTime(Date.parse(a.sent)) }))}${i.url ? ` · <a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(t('mwRepOpen'))}</a>` : ''}</p>` : ''}</div>`; };
  const on = c ? marineNow(c.d) : [], other = c ? otherNow(c.d) : [], pend = c && !on.length ? marinePending(c.d) : null;
  const last = pend ? c.d.alerts.find(a => a.src === 'report' && a.marine) : null;
  $('sheet-box').innerHTML = `
    <h2 id="sheet-title">${esc(t('mwTitle'))}</h2>
    ${!c ? `<p>${esc(t('mwUnknown'))}</p>` : on.length ? on.map(a => one(a)).join('') : pend ? `<p class="mw-pend">${I.warnSm}<span>${esc(t('mwPendLong', { t: dayTime(pend) }))}</span></p>${last ? one(last, true) : ''}` : `<p class="mw-ok">${I.checkSm}<span>${esc(t('mwNoneLong'))}</span></p>`}
    ${other.length ? `<h3 class="fa-h3">${esc(t('mwOther'))}</h3>${other.map(a => one(a)).join('')}` : ''}
    <p class="small muted" id="mw-src" style="margin:12px 0 0">${esc(t('mwSrc'))}${c ? ' ' + esc(ago(c.d.fetched)) : ''}${c && c.d.report_fetched ? ' · ' + esc(t('mwRepChk', { t: dayTime(Date.parse(c.d.report_fetched)) })) : ''}</p>
    <a class="btn" href="https://www.qweather.gov.qa/" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:12px">${esc(t('mwOpen'))}</a>
    <button type="button" class="btn" data-act="close" style="width:100%;margin-top:8px">${esc(t('close'))}</button>`;
  $('sheet').hidden = false;
  if (again && !hadFocus) return;
  $('sheet-box').querySelector('[data-act="close"]').focus({ preventScroll: true });
  if (again) return;
  // the forecast wind needs the port's weather: fetch it when the phone has none fresh, then fill the sheet again
  const st = station();
  if (on.concat(other).some(a => !a.wind && !a.wmax && WINDY.test(alText(a))) && !wxFresh(st))
    getWx(st).then(() => { if (!$('sheet').hidden && $('mw-src') && S.station === st.id) openMarine(true); }).catch(() => {});
}
let fpQuery = '', fpSort = 0;
function pricesHtml() {
  afterHooks.push(() => getData('fish_prices.json', 60).then(c => { if (S.tab === 'tools' && S.tool === 'prices' && $('fp')) { fpData = c; fillPrices(); } }));
  return `<section class="card fc" id="fc" aria-labelledby="fc-h"></section>
  <section class="card fp">
    <h2 class="ct">${I.fish}<span>${esc(t('fpTitle'))}</span></h2>
    <div id="fp-when" class="small muted"></div>
    <input type="search" id="fp-q" class="fp-q" placeholder="${esc(t('fpSearch'))}" value="${esc(fpQuery)}" autocomplete="off" enterkeyhint="search" aria-label="${esc(t('fpSearch'))}">
    <div class="opt fp-sort" role="group">${t('fpSort').map((x, i) => `<button type="button" data-fpsort="${i}" aria-pressed="${fpSort === i}">${esc(x)}</button>`).join('')}</div>
    <ul class="fp-list" id="fp" aria-live="polite"><li class="muted">${esc(t('fpLoading'))}</li></ul>
    <p class="small muted" style="margin:10px 0 0">${esc(t('fpSrc'))}</p>
    <a class="small" href="https://www.moci.gov.qa/bulletin-details/17" target="_blank" rel="noopener">${esc(t('fpOpen'))}</a>
  </section>
  <button type="button" class="fc-bar" id="fc-bar" data-fc="top" hidden></button>`;
}
let fpData;
const qr = v => (Math.round(v * 100) / 100).toString();
function fillPrices() {
  const ul = $('fp'), when = $('fp-when');
  if (!ul) return;
  const c = fpData;
  fillCalc();
  if (!c || !c.d.items || !c.d.items.length) { ul.innerHTML = `<li class="muted">${esc(t(c === undefined ? 'fpLoading' : 'fpFail'))}</li>`; return; }
  const d = c.d, L = S.lang, today = qParts(Date.now());
  const isToday = d.date ? d.date === `${today.y}-${String(today.m).padStart(2, '0')}-${String(today.d).padStart(2, '0')}` : qMidnight(Date.parse(d.since || d.fetched)) === qMidnight(Date.now());
  const dLbl = d.date ? dateLbl(Date.parse(d.date + 'T12:00:00+03:00'), true) : '';
  when.innerHTML = `${d.date ? esc(t('fpDate', { d: dLbl })) + ' · ' : ''}${esc(ago(d.fetched))}${isToday ? '' : `<br><span class="fp-old">${esc(t('fpOld'))}</span>`}`;
  const q = fpQuery.trim().toLowerCase();
  let items = d.items.filter(i => !q || (i.ar || '').toLowerCase().includes(q) || (i.en || '').toLowerCase().includes(q));
  const kg = i => i.odd ? null : i.kg;
  if (fpSort) items = items.slice().sort((a, b) => fpSort === 1 ? (kg(a) || 1e9) - (kg(b) || 1e9) : (kg(b) || 0) - (kg(a) || 0));
  const prev = d.prev && d.prev.kg;
  ul.innerHTML = items.length ? items.map(i => {
    const was = prev && !i.odd ? prev[i.en] : null, diff = was != null && i.kg != null ? Math.round((i.kg - was) * 100) / 100 : 0;
    const country = L === 'ar' ? i.c_ar : i.c_en, local = /qatar|قطر/i.test(country || '');
    const nm = (L === 'ar' ? i.ar : i.en) || i.en || i.ar;
    return `<li>${!i.odd && i.kg ? `<button type="button" class="fp-add" data-fcadd="${esc(i.en)}" aria-label="${esc(t('fcAdd', { n: nm }))}">${I.plusSm}</button>` : '<span class="fp-add-x"></span>'}<span class="fp-n">${esc(nm)}${local || !country ? '' : `<small>${esc(country)}</small>`}</span>`
      + `<span class="fp-p">${i.odd ? `<span class="fp-bad">${esc(t('fpBad'))}</span>` : i.kg ? `<b class="ltr">${esc(qr(i.kg))}</b><small>${esc(L === 'ar' ? 'ر.ق/كيلو' : 'QR/kg')}</small>` : ''}${i.pk ? `<small>${esc(t('fpPack', { p: qr(i.pk) }))}</small>` : ''}`
      + `${diff ? `<em class="${diff > 0 ? 'up' : 'dn'}" title="${esc(t('fpWas', { p: qr(was) }))}">${diff > 0 ? '▲' : '▼'} ${esc(qr(Math.abs(diff)))}</em>` : ''}</span></li>`;
  }).join('') : `<li class="muted">${esc(t('fpNone'))}</li>`;
}
// the fish calculator (H asked, v1.14): fish from the bulletin × kilos = what it all costs, at the bulletin's maximum prices
const fcItem = en => fpData && fpData.d && fpData.d.items ? fpData.d.items.find(i => i.en === en) : null;
const fcPrice = en => { const i = fcItem(en); return i && !i.odd && i.kg ? i.kg : null; };
const fcName = en => { const i = fcItem(en); return i ? (S.lang === 'ar' ? i.ar : i.en) || en : en; };
const kgTxt = v => (Math.round(v * 100) / 100).toString();
function fcSum() { return S.cart.reduce((s, x) => s + (fcPrice(x.en) || 0) * x.kg, 0); }
function fillCalc(focusSel) {
  const box = $('fc'), bar = $('fc-bar');
  if (!box) return;
  const lines = S.cart.map((x, k) => {
    const p = fcPrice(x.en), nm = fcName(x.en);
    return `<div class="fc-line">
      <div class="fc-top"><span class="fc-n">${esc(nm)}<small>${p ? esc(t('fpKg', { p: qr(p) })) : esc(t('fcNoPrice'))}</small></span>
        <button type="button" class="fc-x" data-fc="del" data-k="${k}" aria-label="${esc(t('fcDel', { n: nm }))}">${I.xSm}</button></div>
      <div class="fc-row"><span class="fc-kg">
        <button type="button" data-fc="dec" data-k="${k}" aria-label="${esc(t('fcLess'))}">−</button>
        <input type="text" inputmode="decimal" data-fckg="${k}" value="${esc(kgTxt(x.kg))}" aria-label="${esc(t('fcKgOf', { n: nm }))}">
        <button type="button" data-fc="inc" data-k="${k}" aria-label="${esc(t('fcMore'))}">+</button><small>${esc(t('fcKg'))}</small></span>
        <b class="fc-s ltr" data-fcs="${k}">${p ? esc(t('fcQr', { p: qr(p * x.kg) })) : '–'}</b></div>
    </div>`;
  }).join('');
  box.innerHTML = `<h2 class="ct" id="fc-h" tabindex="-1">${I.calcSm}<span>${esc(t('fcTitle'))}</span></h2>
    ${S.cart.length ? lines : `<p class="small muted" style="margin:6px 0 0">${esc(t('fcHint'))}</p>`}
    ${S.cart.length ? `<div class="fc-total"><span>${esc(t('fcTotal'))}</span><b class="ltr" id="fc-t">${esc(t('fcQr', { p: qr(fcSum()) }))}</b></div>
    <div class="fc-foot"><span class="small muted">${esc(t('fcNote'))}</span><button type="button" class="btn sm" data-fc="clear">${esc(t('fcClear'))}</button></div>` : ''}`;
  if (bar) {
    bar.hidden = !S.cart.length;
    bar.innerHTML = `${I.calcSm}<span>${esc(t('fcTotal'))}</span><b class="ltr">${esc(t('fcQr', { p: qr(fcSum()) }))}</b><small>${esc(t('fcSee'))}</small>`;
  }
  if (focusSel) { const f = box.querySelector(focusSel) || box.querySelector('h2'); if (f) f.focus({ preventScroll: true }); }
  fcWatch();
}
// the total bar steps aside while the calculator's own total is on screen
let fcIO = null;
function fcWatch() {
  if (!('IntersectionObserver' in window)) return;
  if (!fcIO) fcIO = new IntersectionObserver(es => {
    const bar = $('fc-bar');
    if (bar) bar.classList.toggle('inview', es[es.length - 1].isIntersecting);
  }, { rootMargin: '0px 0px -140px 0px' });
  fcIO.disconnect();
  const tt = $('fc-t');
  if (tt) fcIO.observe(tt); else { const bar = $('fc-bar'); if (bar) bar.classList.remove('inview'); }
}
// typing in a kilo box changes only the figures, so the box keeps focus
function fcTyped(k, v) {
  const x = S.cart[k], kg = parseNum(v);
  if (!x || kg == null || kg <= 0) return;
  x.kg = Math.min(kg, 999);
  saveS();
  const p = fcPrice(x.en), s = document.querySelector(`[data-fcs="${k}"]`), tt = $('fc-t'), bar = $('fc-bar');
  if (s) s.textContent = p ? t('fcQr', { p: qr(p * x.kg) }) : '–';
  if (tt) tt.textContent = t('fcQr', { p: qr(fcSum()) });
  if (bar) { const b = bar.querySelector('b'); if (b) b.textContent = t('fcQr', { p: qr(fcSum()) }); }
}
/* ================= knots: list by kind, then one knot's steps ================= */
let knotSel = null, knotCat = 'all';
const kfMemo = {};   // step pictures only depend on the knot and the step (colours come from CSS), so draw each once
const knotPic = (k, i) => k.fig ? (kfMemo[k.id + ':' + i] || (kfMemo[k.id + ':' + i] = kfSvg(k.fig, i, ''))) : '';
function knotsHtml() {
  const L = S.lang, O = L === 'ar' ? 'en' : 'ar', odir = O === 'ar' ? 'rtl' : 'ltr';
  const catTxt = c => t(c === 'all' ? 'kAll' : c === 'fish' ? 'kFish' : 'kBoat');
  const k = KNOTS.find(x => x.id === knotSel);
  if (k) {
    const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(k.yt + ' tutorial');
    return `<button type="button" class="btn sm kback" data-act="knot-back">${L === 'ar' ? I.prev : I.next}<span>${esc(t('knots'))}</span></button>
    <section class="card">
      <div class="kn-h"><h2 class="kn-t">${esc(k.name[L])}</h2><span class="kn-cat ${k.cat}">${esc(catTxt(k.cat))}</span></div>
      <div class="kn-o" dir="${odir}">${esc(k.name[O])}</div>
      <p class="kn-use">${esc(k.use[L])}</p>
    </section>
    <section class="card"><h2>${esc(t('kSteps'))}</h2><ol class="ksteps">${k.steps[L].map((s, i) => `<li>${esc(s)}${knotPic(k, i)}</li>`).join('')}</ol></section>
    <p class="note" style="margin:0"><b>${esc(t('kTip'))}:</b> ${esc(k.tip[L])}</p>
    <div class="btns" style="margin-top:0"><a class="btn" href="${esc(yt)}" target="_blank" rel="noopener">${I.play}<span>${esc(t('kVideo'))}</span></a></div>
    <p class="foot">${esc(t('kTest'))}</p>`;
  }
  const cats = ['all', 'fish', 'boat'].map(c => `<button type="button" data-kcat="${c}" aria-pressed="${knotCat === c}">${esc(catTxt(c))}</button>`).join('');
  const list = KNOTS.filter(x => knotCat === 'all' || x.cat === knotCat).map(x => `<button type="button" class="knot" data-knot="${x.id}">
      <span class="kn-n"><b>${esc(x.name[L])}</b><small dir="${odir}">${esc(x.name[O])}</small></span>
      <span class="kn-u">${esc(x.use[L])}</span>
    </button>`).join('');
  return `<div class="opt kcats" role="group" aria-label="${esc(t('knots'))}">${cats}</div><section class="card klist">${list}</section><p class="foot">${esc(t('kTest'))}</p>`;
}
function posHtml() {
  if (!gpsWant) return `<section class="card" style="text-align:center"><p class="muted">${esc(t('ddm'))} · ${esc(t('dms'))} · ${esc(t('dd'))}</p><button type="button" class="btn primary" data-act="gps">${I.pin}${esc(t('locate'))}</button></section>`;
  if (gpsErr && !gps) return `<section class="card"><p class="note">${esc(gpsErr === 'no' ? t('geoNo') : t('geoErr'))}</p><div class="btns"><button type="button" class="btn" data-act="gps-retry">${esc(t('retry'))}</button></div></section>`;
  if (!gps) return `<section class="card"><p class="muted" style="margin:0">${esc(t('locating'))}</p></section>`;
  return `<section class="card" id="pos-card">${posInner()}</section>`;
}
function posInner() {
  const st = STATIONS.reduce((a, b) => distanceKm(gps.lat, gps.lon, a.lat, a.lon) < distanceKm(gps.lat, gps.lon, b.lat, b.lon) ? a : b);
  return `${coordBlock(gps.lat, gps.lon, 'gp')}
    <p class="small muted" style="margin:6px 0 0">${esc(t('acc', { m: Math.round(gps.acc) }))} · ${esc(t('nearest'))}: ${esc(sName(st))}</p>
    <div class="btns"><button type="button" class="btn primary" data-act="mark-new" data-lat="${gps.lat}" data-lon="${gps.lon}">${esc(t('save'))}</button><a class="btn" href="${mapsLink(gps.lat, gps.lon)}" target="_blank" rel="noopener">${esc(t('openMap'))}</a></div>`;
}
function updateGPSView(first) {
  if (S.tool === 'pos') { const c = $('pos-card'); if (c && !first) c.innerHTML = posInner(); else render(); }
  else if (S.tool === 'marks') { document.querySelectorAll('[data-away]').forEach(el => { const m = MARKS.find(x => x.id === el.dataset.away); if (m) el.textContent = awayTxt(m); }); }
}
let convText = '';
function convHtml() {
  const r = convText.trim() ? parseCoords(convText) : null;
  return `<section class="card">
    <label class="f" for="conv-in">${esc(t('convHint'))}</label>
    <textarea id="conv-in" placeholder="25 17.502 N 51 32.070 E" spellcheck="false" autocomplete="off">${esc(convText)}</textarea>
    <div id="conv-out" aria-live="polite">${convOut(r)}</div>
  </section>`;
}
function convOut(r) {
  if (!convText.trim()) return '';
  if (!r) return `<p class="note" style="margin-top:10px">${esc(t('convBad'))}</p>`;
  return `<div style="margin-top:8px">${coordBlock(r.lat, r.lon, 'cv')}</div>
    <div class="btns"><button type="button" class="btn primary" data-act="mark-new" data-lat="${r.lat}" data-lon="${r.lon}">${esc(t('save'))}</button><a class="btn" href="${mapsLink(r.lat, r.lon)}" target="_blank" rel="noopener">${esc(t('openMap'))}</a></div>`;
}
let markDraft = null, delArm = null;
function awayTxt(m) {
  const from = gps || station();
  const km = distanceKm(from.lat, from.lon, m.lat, m.lon), b = bearingTo(from.lat, from.lon, m.lat, m.lon);
  return t('away', { km: km < 10 ? km.toFixed(1) : Math.round(km), b: Math.round(b) }) + ' · ' + (gps ? (S.lang === 'ar' ? 'من موقعك' : 'from you') : (S.lang === 'ar' ? 'من ' : 'from ') + sName(station()));
}
function marksHtml() {
  let draft = '';
  if (markDraft) {
    draft = `<section class="card" id="mark-form">
      <div class="v num ltr" style="font-size:20px">${esc(fmtCoord(markDraft.lat, true, 'ddm'))}  ${esc(fmtCoord(markDraft.lon, false, 'ddm'))}</div>
      <label class="f" for="mk-name">${esc(t('name'))}<input type="text" id="mk-name" maxlength="60" autocomplete="off" value="${esc(markDraft.name || '')}"></label>
      <div class="f">${esc(t('kind'))}<div class="opt" id="mk-kind">${['spot', 'trap', 'other'].map(k => `<button type="button" data-kind="${k}" aria-pressed="${(markDraft.kind || 'spot') === k}">${esc(t('kinds.' + k))}</button>`).join('')}</div></div>
      <label class="f" for="mk-note">${esc(t('note'))}<input type="text" id="mk-note" maxlength="140" autocomplete="off" value="${esc(markDraft.note || '')}"></label>
      <div class="btns"><button type="button" class="btn primary" data-act="mark-save">${esc(t('add'))}</button><button type="button" class="btn" data-act="mark-cancel">${esc(t('cancel'))}</button></div>
    </section>`;
  }
  const list = MARKS.length ? MARKS.slice().sort((a, b) => b.at - a.at).map(m => `
    <div class="mark">
      <div class="row"><b>${esc(m.name || t('kinds.' + (m.kind || 'spot')))}</b><span class="tag" style="color:var(--sea);font-size:12px;padding:1px 8px">${esc(t('kinds.' + (m.kind || 'spot')))}</span></div>
      <div class="num ltr" style="font-size:19px;font-weight:600">${esc(fmtCoord(m.lat, true, 'ddm'))}  ${esc(fmtCoord(m.lon, false, 'ddm'))}</div>
      ${m.note ? `<div class="small">${esc(m.note)}</div>` : ''}
      <div class="small muted" data-away="${esc(m.id)}">${esc(awayTxt(m))}</div>
      <div class="btns" style="margin-top:4px">
        <button type="button" class="btn sm" data-copy="${esc(fmtCoord(m.lat, true, 'ddm') + '  ' + fmtCoord(m.lon, false, 'ddm'))}">${esc(t('copy'))}</button>
        <a class="btn sm" href="${mapsLink(m.lat, m.lon)}" target="_blank" rel="noopener">${esc(t('openMap'))}</a>
        <button type="button" class="btn sm" data-del="${esc(m.id)}">${esc(t('del'))}</button>
      </div>
      ${delArm === m.id ? `<p class="note small" style="margin:4px 0 0">${esc(t('delAsk', { n: m.name || '' }))}</p>` : ''}
    </div>`).join('') : `<div class="empty">${esc(t('marksEmpty'))}</div>`;
  return `${draft}<section class="card"><div class="row"><h2 style="margin:0">${esc(t('marks'))} (${MARKS.length})</h2>${MARKS.length ? `<button type="button" class="btn sm" data-act="marks-copy">${esc(t('copyAll'))}</button>` : ''}</div>${list}</section>
    ${!gps ? `<div class="btns" style="margin-top:0"><button type="button" class="btn" data-act="gps">${I.pin}${esc(t('locate'))}</button></div>` : ''}`;
}

/* --- Trolling calculator ---
   Everything between CALC-START and CALC-END is copied verbatim (minus 2 spaces of indent) from i-7bm/trolling
   index.html. To take a newer version, replace that block whole; keep app-only additions below it. */
/* CALC-START */
const FT = 0.3048; // metres in one foot

// Depth at each line-out row (m) exactly as printed on the charts:
// `ft` = the feet numbers, `m` = the meter numbers. Columns follow `sizes`.
const METHODS = {
  live: {
    species: 'King Mackerel', speciesAr: 'كنعد',
    method: 'Live bait', methodAr: 'طعم حي',
    speedKmh: '1.5–4.5', speedKn: '0.8–2.4',
    sizeLabel: 'Lead weight', sizeLabelAr: 'بلد', sizeNoun: 'Lead',
    sizes: [4, 6, 8, 10, 12, 14, 16],
    rows: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130],
    ft: [
      [5.5, 6, 7.5, 8.5, 11, 13.5, 16],
      [11, 12, 15, 17, 22, 27, 32],
      [16.5, 18, 22.5, 25.5, 33, 40.5, 48],
      [22, 24, 30, 34, 44, 54, 64],
      [27, 30, 37.5, 42.5, 55, 67.5, 80],
      [33, 36, 45, 51, 66, 81, 96],
      [38.5, 42, 52.5, 59.5, 77, 94.5, 112],
      [44, 48, 60, 68, 88, 108, 128],
      [49.5, 54, 67.5, 76.5, 99, 121.5, 144],
      [55, 60, 75, 85, 110, 135, 160],
      [60.5, 66, 82.5, 93.5, 121, 148.5, 176],
      [66, 72, 90, 102, 132, 162, 192],
      [71.5, 78, 97.5, 110.5, 143, 175.5, 208]
    ],
    m: [
      [1.6, 1.8, 2.3, 2.5, 3, 4, 5],
      [3, 3.5, 4.5, 5, 7, 9, 10],
      [5, 5.5, 6.9, 8, 10.5, 12.5, 14.5],     // lead 8 is misprinted 9 m; 22.5 ft = 6.9 m
      [6.7, 7, 10, 10.5, 13.5, 16.5, 19.5],
      [8, 9, 11.5, 13, 16.5, 20.5, 24.5],
      [10, 11, 13, 15.5, 20, 24.5, 29],
      [12, 13, 16, 18, 23.5, 29, 34],
      [13.5, 14.5, 18, 21, 27, 33, 39],
      [15, 16.5, 20.5, 23, 30, 37, 44],
      [17, 18, 23, 26, 33.5, 41, 49],
      [18.5, 20, 25, 28.5, 37, 45, 53.6],     // lead 16 is misprinted 41 m; 176 ft = 53.6 m
      [20, 22, 27.5, 31, 40, 49, 58.5],
      [22, 24, 30, 33.5, 43.5, 53.5, 63]
    ]
  },
  hammour: {
    species: 'Hammour', speciesAr: 'هامور',
    method: 'Yo-Zuri board lures', methodAr: 'بورد',
    speedKmh: '6–7', speedKn: '3.2–3.8',
    sizeLabel: 'Board size', sizeLabelAr: 'بورد', sizeNoun: 'Board',
    sizes: [9, 10, 11, 12],
    rows: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70],
    ft: [
      [15, 19, 18, 20],
      [24, 25, 24, 27],
      [29, 32, 31, 36],
      [32, 38, 33, 42],
      [37, 41, 41, 48],
      [39, 46, 43, 53],
      [40, 48, 48, 55],
      [41.5, 51, 52, 59],
      [43, 54, 53, 63],
      [43.5, 56, 55, 63.5],
      [44, 58, 58, 64],
      [44.5, 59, 61, 68],
      [45, 60, 64, 72]
    ],
    m: [
      [4.5, 5.5, 5.5, 6],
      [7.3, 7.6, 7.3, 8.2],
      [8.8, 9.8, 9.4, 11],
      [9.7, 11.6, 10, 12.8],
      [11.3, 12.5, 12.5, 14.6],
      [11.9, 14, 13.1, 15.2],
      [12.2, 14.6, 14.6, 16.8],
      [12.7, 15.5, 15.8, 18],
      [13.1, 16.5, 16.2, 19.2],
      [13.2, 17.1, 17, 19.4],
      [13.4, 17.7, 17.7, 20],
      [13.7, 18, 18.6, 20.7],                 // board 12 is hidden on the source image; 68 ft = 20.7 m
      [13.8, 18.3, 19.5, 23]
    ]
  },
  spoon: {
    species: 'King Mackerel', speciesAr: 'كنعد',
    method: 'Yo-Zuri board spoon', methodAr: 'بورد سبون',
    speedKmh: '11–12', speedKn: '5.9–6.5',
    sizeLabel: 'Board size', sizeLabelAr: 'بورد', sizeNoun: 'Board',
    sizes: [6, 7, 8, 9, 10, 11, 12],
    rows: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70],
    ft: [
      [12, 12, 15, 16, 18, 20, 21],
      [15, 17, 20, 23, 25, 27, 28],
      [18, 22, 26, 30, 32, 35, 39],
      [20, 24, 30, 35, 40, 41, 45],
      [23, 27, 35, 40, 45, 48, 51],
      [24.5, 28, 37, 43, 49, 52, 55],
      [25, 31, 40, 47, 54, 55, 62],
      [26.5, 33, 42, 49, 56, 59, 69],
      [28, 35, 44, 54, 62, 62, 72],
      [29, 37, 46, 56, 64, 67, 77],
      [30, 39, 47, 58, 66, 70, 79],
      [31, 40, 49, 60, 70, 72, 83],
      [32, 42, 51, 64, 73, 76, 87]
    ],
    m: [
      [4, 4, 5, 5.5, 6, 6.5, 7],
      [5, 5.5, 6.5, 7.5, 8, 9, 9.5],
      [6, 7, 8.5, 10, 10.5, 11.5, 13],
      [6.5, 8, 10, 11.5, 13, 13.5, 14.5],
      [7.5, 9, 11.5, 13, 14.5, 15.5, 16.5],
      [8, 9.5, 12, 14, 16, 17, 17.5],
      [8, 10, 13, 15, 17.5, 17.5, 20.5],
      [8.5, 11, 14, 16, 18, 19.5, 22.5],
      [9.5, 11.5, 14.5, 17.5, 20.5, 20.5, 23.5],
      [10, 12, 15, 18, 21, 22, 25.5],
      [10, 13, 15, 19, 21.5, 23, 26],
      [10, 13, 16, 19.5, 23, 23.5, 27],
      [10.5, 14, 16.5, 21, 24, 25, 28.5]
    ]
  }
};

const AR_COLORS = ['', 'لون', 'لونين', 'ثلاثة ألوان', 'أربعة ألوان', 'خمسة ألوان', 'ستة ألوان', 'سبعة ألوان',
  'ثمانية ألوان', 'تسعة ألوان', 'عشرة ألوان', 'أحد عشر لون', 'اثنا عشر لون', 'ثلاثة عشر لون'];

// Depth column for one board/lead in 'm' or 'ft', with 0 m line = 0 depth in front.
function column(m, size, unit) {
  const j = m.sizes.indexOf(size);
  const table = unit === 'ft' ? m.ft : m.m;
  return [0].concat(table.map(row => row[j]));
}

function otherUnit(unit) { return unit === 'ft' ? 'm' : 'ft'; }

// Target depth -> line out (m), linear between chart rows.
// Where the chart repeats a depth on several rows, the shortest line wins.
function lineForDepth(m, size, target, unit) {
  if (!(target > 0)) return null;
  const L = [0].concat(m.rows);
  const D = column(m, size, unit);
  if (target > D[D.length - 1] + 1e-9) return { over: true };
  for (let i = 0; i < D.length - 1; i++) {
    if (target <= D[i + 1] + 1e-9) {
      const span = D[i + 1] - D[i];
      const t = span > 0 ? Math.min(1, Math.max(0, (target - D[i]) / span)) : 1;
      return { line: L[i] + t * (L[i + 1] - L[i]) };
    }
  }
  return { over: true };
}

// Line out (m) -> depth in 'm' or 'ft', linear between chart rows.
function depthForLine(m, size, lineM, unit) {
  if (!(lineM > 0)) return null;
  const L = [0].concat(m.rows);
  const D = column(m, size, unit);
  if (lineM > L[L.length - 1] + 1e-9) return { over: true };
  for (let i = 0; i < L.length - 1; i++) {
    if (lineM <= L[i + 1] + 1e-9) {
      const t = Math.min(1, (lineM - L[i]) / (L[i + 1] - L[i]));
      return { depth: D[i] + t * (D[i + 1] - D[i]) };
    }
  }
  return { over: true };
}

// One rod: whichever field was typed last drives the other. Depths are in `unit`,
// read from that unit's own chart numbers; `other` is the chart's depth in the other unit.
function solve(m, rod, unit) {
  const maxRow = m.rows[m.rows.length - 1];
  if (rod.driver === 'line') {
    const r = depthForLine(m, rod.size, rod.lineM, unit);
    if (!r) return { kind: 'empty' };
    if (r.over) return { kind: 'too-long', maxRow };
    const o = depthForLine(m, rod.size, rod.lineM, otherUnit(unit));
    return { kind: 'ok', line: rod.lineM, depth: r.depth, other: o.depth };
  }
  const r = lineForDepth(m, rod.size, rod.depth, unit);
  if (!r) return { kind: 'empty' };
  if (r.over) {
    let sug = null;
    for (const s of m.sizes) {
      const rr = lineForDepth(m, s, rod.depth, unit);
      if (rr && !rr.over) { sug = { size: s, line: rr.line }; break; }
    }
    const col = column(m, rod.size, unit);
    return { kind: 'too-deep', max: col[col.length - 1], maxRow, sug };
  }
  const o = depthForLine(m, rod.size, r.line, otherUnit(unit));
  return { kind: 'ok', line: r.line, depth: rod.depth, other: o.depth };
}

function round1(x) { return Math.round(x * 10) / 10; }
function trim1(x) { const r = round1(x); return Number.isInteger(r) ? String(r) : r.toFixed(1); }
function fixed1(x) { return round1(x).toFixed(1); }
function round4(x) { return Math.round(x * 1e4) / 1e4; }

function splitColors(meters) {
  const total = round1(meters);
  const c = Math.floor(total / 10 + 1e-9);
  return { c, e: round1(total - c * 10) };
}
function colorsEn(meters) {
  const { c, e } = splitColors(meters);
  if (c === 0) return trim1(e) + ' m · less than 1 color';
  const words = c === 1 ? '1 color' : c + ' colors';
  return e > 0 ? words + ' + ' + trim1(e) + ' m' : words;
}
function colorsAr(meters) {
  const { c, e } = splitColors(meters);
  if (c === 0) return trim1(e) + ' م · أقل من لون';
  const name = AR_COLORS[c] || (c + ' ألوان');
  return e > 0 ? name + ' + ' + trim1(e) + ' م' : name;
}

// Accepts 6.5, 6,5 and Arabic-Indic digits from an Arabic keyboard.
function parseNum(s) {
  if (s == null) return null;
  const t = String(s).trim()
    .replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, ch => String(ch.charCodeAt(0) - 0x06F0))
    .replace(/[٫,،]/g, '.');
  if (t === '' || t === '.') return null;
  const v = parseFloat(t);
  return Number.isFinite(v) ? v : null;
}
/* CALC-END */
// app-only additions to the upstream chart data
METHODS.live.sizeNounAr = 'بلد'; METHODS.hammour.sizeNounAr = 'بورد'; METHODS.spoon.sizeNounAr = 'بورد';
const TR_ORDER = ['spoon', 'hammour', 'live'], MAX_RODS = 4;
function trState() {
  const tr = S.troll;
  if (!TR_ORDER.includes(tr.tab)) tr.tab = 'spoon';
  if (tr.depthUnit !== 'ft') tr.depthUnit = 'm';
  if (!tr.rods || typeof tr.rods !== 'object') tr.rods = {};
  const defs = { live: [{ size: 8, driver: 'depth', depth: 10, lineM: null }], hammour: [{ size: 10, driver: 'depth', depth: 15, lineM: null }], spoon: [{ size: 6, driver: 'depth', depth: 6, lineM: null }, { size: 9, driver: 'line', depth: null, lineM: 30 }] };
  const num = v => Number.isFinite(v) ? v : null;
  // v1.4 and earlier kept depths in metres (depthM); now a depth is kept in the unit on screen, as upstream does
  const oldDepth = v => v == null ? null : round4(tr.depthUnit === 'ft' ? v / FT : v);
  for (const k of TR_ORDER) {
    const m = METHODS[k];
    const list = Array.isArray(tr.rods[k]) ? tr.rods[k].filter(r => r && typeof r === 'object').slice(0, MAX_RODS) : [];
    tr.rods[k] = (list.length ? list : defs[k]).map(r => ({ size: m.sizes.includes(r.size) ? r.size : m.sizes[0], driver: r.driver === 'line' ? 'line' : 'depth',
      depth: 'depth' in r ? num(r.depth) : oldDepth(num(r.depthM)), lineM: num(r.lineM) }));
  }
  return tr;
}
// Switching m/ft keeps every rod's line where it is and shows the chart's own depth in the new unit (as upstream)
function convertDepths(from, to) {
  for (const k of TR_ORDER) {
    const m = METHODS[k];
    S.troll.rods[k].forEach(rod => {
      if (rod.driver !== 'depth' || !(rod.depth > 0)) return;
      const r = lineForDepth(m, rod.size, rod.depth, from);
      const d = r && !r.over ? depthForLine(m, rod.size, r.line, to) : null;
      rod.depth = round4(d && !d.over ? d.depth : (to === 'ft' ? rod.depth / FT : rod.depth * FT));
    });
  }
}
function trollHtml() {
  const tr = trState(), m = METHODS[tr.tab], ar = S.lang === 'ar';
  afterHooks.push(trollRefresh);
  const tabs = TR_ORDER.map(k => `<button type="button" data-ttab="${k}" aria-pressed="${tr.tab === k}">${esc(t('tr.' + k))}</button>`).join('');
  return `<section class="card">
    <div class="opt" role="group">${tabs}</div>
    <div class="row" style="margin-top:12px;align-items:flex-end">
      <div><b style="font-size:18px">${esc(ar ? m.speciesAr + ' – ' + m.methodAr : m.species + ' – ' + m.method)}</b><div class="small muted">${esc(t('tr.speed'))}: ${ar ? `<span class="ltr">${m.speedKmh}</span> كم/س ≈ <span class="ltr">${m.speedKn}</span> عقدة` : `<span class="ltr">${m.speedKmh} km/h ≈ ${m.speedKn} kn</span>`}</div></div>
      <div class="opt" role="group" style="margin:0;flex:none;flex-wrap:nowrap"><button type="button" data-du="m" aria-pressed="${tr.depthUnit === 'm'}">${ar ? 'م' : 'm'}</button><button type="button" data-du="ft" aria-pressed="${tr.depthUnit === 'ft'}">${ar ? 'قدم' : 'ft'}</button></div>
    </div>
    <p class="small muted" style="margin:10px 0 0">${esc(t('tr.hint'))}</p>
  </section>
  <div id="rods" style="display:flex;flex-direction:column;gap:12px">${tr.rods[tr.tab].map((r, i) => rodHtml(m, r, i, tr.rods[tr.tab].length)).join('')}</div>
  ${tr.rods[tr.tab].length < MAX_RODS ? `<button type="button" class="btn" data-act="rod-add" style="width:100%;border-style:dashed">${esc(t('tr.addRod'))}</button>` : ''}
  <p class="foot">${esc(t('tr.foot'))}</p>`;
}
function rodHtml(m, rod, i, count) {
  const tr = S.troll, ar = S.lang === 'ar', n = m.rows[m.rows.length - 1] / 10;
  return `<article class="card" data-rod="${i}">
    <div class="row"><b>${esc(t('tr.rod', { n: i + 1 }))}</b>${count > 1 ? `<button type="button" class="btn sm" data-act="rod-del" data-rod="${i}">${esc(t('del'))}</button>` : ''}</div>
    <div class="small muted" style="margin-top:6px">${esc(ar ? m.sizeLabelAr : m.sizeLabel)}</div>
    <div class="chips" style="--n:${m.sizes.length}">${m.sizes.map(s => `<button type="button" class="chip" data-size="${s}" data-rod="${i}" aria-pressed="${rod.size === s}">${s}</button>`).join('')}</div>
    <div class="pair">
      <div class="field" data-f="line"><label class="k" for="tl-${i}">${esc(t('tr.line'))} (${ar ? 'م' : 'm'})</label><input id="tl-${i}" data-in="line" data-rod="${i}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done"><div class="alt" data-o="line"></div></div>
      <div class="field" data-f="depth"><label class="k" for="td-${i}">${esc(t('tr.depth'))} (${ar ? (tr.depthUnit === 'ft' ? 'قدم' : 'م') : tr.depthUnit})</label><input id="td-${i}" data-in="depth" data-rod="${i}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done"><div class="alt" data-o="depth"></div></div>
    </div>
    <div class="strip" style="--n:${n}" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<span class="cell" style="--c:var(--b${(k % 5) + 1})"><i></i></span>`).join('')}</div>
    <div class="note" data-o="note" hidden style="margin-top:10px"></div>
  </article>`;
}
function updateRod(i, typing) {
  const tr = S.troll, m = METHODS[tr.tab], rod = tr.rods[tr.tab][i];
  const card = document.querySelector(`#rods [data-rod="${i}"].card`);
  if (!card || !rod) return;
  const unit = tr.depthUnit, ar = S.lang === 'ar', res = solve(m, rod, unit), ok = res.kind === 'ok', lineDrv = rod.driver === 'line';
  const uLbl = u => ar ? (u === 'ft' ? 'قدم' : 'م') : u;
  card.querySelector('[data-f="line"]').classList.toggle('res', !lineDrv && ok);
  card.querySelector('[data-f="depth"]').classList.toggle('res', lineDrv && ok);
  const lineShown = lineDrv ? (rod.lineM > 0 ? rod.lineM : null) : (ok ? Math.max(1, Math.round(res.line)) : null);

  const li = card.querySelector('[data-in="line"]'), di = card.querySelector('[data-in="depth"]');
  if (!(typing && lineDrv)) li.value = lineShown == null ? '' : trim1(lineShown);
  if (!(typing && !lineDrv)) di.value = lineDrv ? (ok ? fixed1(res.depth) : '') : (rod.depth == null ? '' : trim1(rod.depth));
  li.placeholder = lineDrv ? '0' : '—'; di.placeholder = lineDrv ? '—' : '0';
  card.querySelector('[data-o="line"]').textContent = lineShown == null ? '' : (ar ? colorsAr(lineShown) : colorsEn(lineShown));
  card.querySelector('[data-o="depth"]').textContent = ok ? fixed1(res.other) + ' ' + uLbl(otherUnit(unit)) : '';
  const fill = lineShown || 0;
  card.querySelectorAll('.cell i').forEach((el, k) => el.style.setProperty('--f', String(Math.max(0, Math.min(1, (fill - k * 10) / 10)))));
  const note = card.querySelector('[data-o="note"]');
  if (res.kind === 'too-deep') {
    const u = uLbl(unit), target = trim1(rod.depth), max = trim1(res.max);
    const noun = ar ? m.sizeNounAr : m.sizeNoun;
    let html = ar ? `<p style="margin:0">${esc(noun)} ${rod.size} ما يوصل ${target} ${u}. أقصى عمق له ${max} ${u} مع ${esc(AR_COLORS[res.maxRow / 10] || (res.maxRow / 10 + ' ألوان'))} (${res.maxRow} م).</p>`
      : `<p style="margin:0">${esc(noun)} ${rod.size} can't reach ${target} ${u}. It runs ${max} ${u} deep at most, with ${res.maxRow / 10} colors (${res.maxRow} m) out.</p>`;
    if (res.sug) { const sl = Math.max(1, Math.round(res.sug.line)); html += `<button type="button" class="btn sm primary" style="margin-top:8px" data-size="${res.sug.size}" data-rod="${i}">${ar ? `استخدم ${esc(noun)} ${res.sug.size}: ${sl} م · ${esc(colorsAr(sl))}` : `Use ${esc(noun.toLowerCase())} ${res.sug.size}: ${sl} m · ${esc(colorsEn(sl))}`}</button>`; }
    note.innerHTML = html; note.hidden = false;
  } else if (res.kind === 'too-long') {
    note.innerHTML = ar ? `<p style="margin:0">الجدول يوقف عند ${res.maxRow} م (${esc(AR_COLORS[res.maxRow / 10] || (res.maxRow / 10 + ' ألوان'))}). اكتب ${res.maxRow} م أو أقل.</p>` : `<p style="margin:0">This chart stops at ${res.maxRow} m (${res.maxRow / 10} colors). Enter ${res.maxRow} m or less.</p>`;
    note.hidden = false;
  } else { note.hidden = true; note.innerHTML = ''; }
}

/* ================= settings sheet ================= */
function openSettings() {
  const o = (key, val, label) => `<button type="button" data-set="${key}" data-val="${val}" aria-pressed="${String(S[key]) === String(val)}">${esc(label)}</button>`;
  $('sheet-box').innerHTML = `
    <div class="row"><h2 id="sheet-title" style="margin:0;font-size:19px;color:var(--ink)">${esc(t('settings'))}</h2><button type="button" class="btn sm" data-act="close">${esc(t('close'))}</button></div>
    <div class="setrow"><div class="small muted">${esc(t('lang'))}</div><div class="opt">${o('lang', 'ar', 'العربية')}${o('lang', 'en', 'English')}</div></div>
    <div class="setrow"><div class="small muted">${esc(t('theme'))}</div><div class="opt">${['auto', 'dark', 'light'].map(k => o('theme', k, t('themes.' + k))).join('')}</div></div>
    <div class="setrow"><div class="small muted">${esc(t('text'))}</div><div class="opt">${o('big', false, t('textN'))}${o('big', true, t('textB'))}</div></div>
    <div class="setrow"><div class="small muted">${esc(t('timeFmt'))}</div><div class="opt">${o('h12', false, t('h24'))}${o('h12', true, t('h12'))}</div></div>
    <div class="setrow"><div class="small muted">${esc(t('windU'))}</div><div class="opt">${['kn', 'kmh', 'ms'].map(k => o('wind', k, t(k))).join('')}</div></div>
    <div class="setrow"><div class="small muted">${esc(t('hadj'))}</div><div class="opt">${o('hadj', -1, '−1')}${o('hadj', 0, '0')}${o('hadj', 1, '+1')}</div><p class="small muted" style="margin:6px 0 0">${esc(t('hadjHint'))}</p></div>
    <p class="foot" style="padding-bottom:0">${esc(t('disclaimer'))}</p>
    <p class="foot small" style="padding-top:0">v${VERSION}</p>`;
  $('sheet').hidden = false;
  const btn = $('sheet-box').querySelector('[data-act="close"]');
  if (btn) btn.focus();
}
let sheetReturn = null;
function closeSettings() { $('sheet').hidden = true; (sheetReturn || $('settings-btn')).focus(); sheetReturn = null; }

/* ================= utils ================= */
let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg; el.hidden = false;
  const bar = $('fc-bar');
  el.classList.toggle('above', !!(bar && !bar.hidden && !bar.classList.contains('inview')));   // clear of the calculator's total bar
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}
function copyText(txt) {
  const done = () => toast(t('copied'));
  const fallback = () => {
    try { const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
    catch (e) { toast(txt); }
  };
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback(); } catch (e) { fallback(); }
}

/* ================= events ================= */
// No zooming (H asked, v1.11.2). Safari lets people pinch even with user-scalable=no, so its gesture events are stopped too.
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
$('nav').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]');
  if (!b || b.dataset.tab === S.tab) return;
  S.tab = b.dataset.tab; saveS();
  applyChrome(); render(); window.scrollTo(0, 0);
  const nb = $('nav').querySelector(`[data-tab="${S.tab}"]`);
  if (nb) nb.focus();
});
$('port-pill').addEventListener('click', openPorts);
$('settings-btn').addEventListener('click', openSettings);
$('sheet').addEventListener('click', e => {
  if (e.target === $('sheet')) { closeSettings(); return; }
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'close') { closeSettings(); return; }
  if (b.dataset.port) {
    const pid = b.dataset.port;
    closeSettings();
    if (pid === 'gps') pickNearest();
    else if (pid !== S.station) { S.station = pid; saveS(); renderPorts(); render(); }
    return;
  }
  if (b.dataset.trip) {
    const k = b.dataset.trip, dv = +b.dataset.d, lo = k === 'wave' ? 1 : 5, hi = k === 'wave' ? 12 : 40;
    S.trip[k] = Math.min(hi, Math.max(lo, S.trip[k] + dv));
    saveS(); openTrip(`[data-trip="${k}"][data-d="${dv}"]`); tripRefresh();
    return;
  }
  if (b.dataset.faday != null) { openFishAct(+b.dataset.faday, `[data-faday="${b.dataset.faday}"]`); return; }
  if (b.dataset.mcal) { mcalOff += +b.dataset.mcal; openMoonCal(`[data-mcal="${b.dataset.mcal}"]`); return; }
  if (b.dataset.daysMoon) { mcalOff = 0; openMoonCal(); return; }
  if (b.dataset.gday != null) {
    S.tday = +b.dataset.gday; S.tab = 'tides'; saveS();
    closeSettings(); scrubMem = {}; applyChrome(); render(); window.scrollTo(0, 0); return;
  }
  if (b.dataset.mday) {
    S.tday = Math.round((+b.dataset.mday - qMidnight(Date.now())) / DAY); S.tab = 'tides'; saveS();
    closeSettings(); scrubMem = {}; applyChrome(); render(); window.scrollTo(0, 0); return;
  }
  if (b.dataset.set) {
    const k = b.dataset.set, v = b.dataset.val;
    S[k] = v === 'true' ? true : v === 'false' ? false : (k === 'hadj' ? +v : v);
    saveS(); applyChrome(); render(); openSettings();
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) closeSettings(); });
$('view').addEventListener('click', e => {
  const b = e.target.closest('button, [data-copy]');
  if (!b) return;
  if (b.dataset.copy) { copyText(b.dataset.copy); return; }
  if (b.dataset.shift != null) { const v = +b.dataset.shift; S.tday = v === 0 ? 0 : S.tday + v; scrubMem = {}; render(); return; }
  if (b.dataset.day != null) { S.tday = +b.dataset.day; scrubMem = {}; render(); window.scrollTo({ top: 0 }); return; }
  if (b.dataset.tool) { S.tool = b.dataset.tool; saveS(); render(); return; }
  if (b.dataset.knot) { knotSel = b.dataset.knot; render(); window.scrollTo(0, 0); return; }
  if (b.dataset.kcat) { knotCat = b.dataset.kcat; render(); return; }
  if (b.dataset.fcadd) {
    const en = b.dataset.fcadd, x = S.cart.find(y => y.en === en);
    if (x) x.kg += 1; else S.cart.push({ en, kg: 1 });
    saveS();
    // when the calculator sits above the screen, keep the tapped row where it was while the calculator grows
    const box = $('fc'), keep = box && box.getBoundingClientRect().top < 0, y0 = b.getBoundingClientRect().top;
    fillCalc();
    if (keep) { const dy = b.getBoundingClientRect().top - y0; if (Math.abs(dy) > 1) window.scrollBy(0, dy); }
    toast(t('fcAdded', { n: fcName(en), k: kgTxt((x || S.cart[S.cart.length - 1]).kg) }));
    return;
  }
  if (b.dataset.fc) {
    const k = +b.dataset.k, x = S.cart[k], act = b.dataset.fc;
    if (act === 'top') { $('fc').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (act === 'clear') { S.cart = []; saveS(); fillCalc('h2'); return; }
    if (!x) return;
    if (act === 'inc') x.kg = Math.min(999, Math.round((x.kg + 0.5) * 2) / 2);
    else if (act === 'dec') x.kg = Math.max(0.5, Math.round((x.kg - 0.5) * 2) / 2);
    else if (act === 'del') S.cart.splice(k, 1);
    saveS();
    if (act === 'del') fillCalc(S.cart.length ? `[data-fc="del"][data-k="${Math.min(k, S.cart.length - 1)}"]` : 'h2');
    else fillCalc(`[data-fc="${act}"][data-k="${k}"]`);
    return;
  }
  if (b.dataset.fpsort) { fpSort = +b.dataset.fpsort; document.querySelectorAll('[data-fpsort]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.fpsort === fpSort))); fillPrices(); return; }
  if (b.dataset.ttab) { S.troll.tab = b.dataset.ttab; saveS(); render(); trollRefresh(); return; }
  if (b.dataset.du) { if (b.dataset.du !== S.troll.depthUnit) { trState(); convertDepths(S.troll.depthUnit, b.dataset.du); S.troll.depthUnit = b.dataset.du; } saveS(); render(); trollRefresh(); return; }
  if (b.dataset.kind) { if (markDraft) { markDraft.name = ($('mk-name') || {}).value; markDraft.note = ($('mk-note') || {}).value; markDraft.kind = b.dataset.kind; } render(); return; }
  if (b.dataset.size && b.dataset.rod != null) {
    const rods = S.troll.rods[S.troll.tab], i = +b.dataset.rod;
    if (!rods[i]) return;
    rods[i].size = +b.dataset.size; saveS();
    const card = b.closest('.card');
    card.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.size === rods[i].size)));
    updateRod(i, false); return;
  }
  if (b.dataset.del) {
    if (delArm === b.dataset.del) { MARKS = MARKS.filter(m => m.id !== b.dataset.del); delArm = null; saveMarks(); }
    else delArm = b.dataset.del;
    render(); return;
  }
  const act = b.dataset.act;
  if (act === 'wx-retry') { loadWx(station(), true, b.dataset.where); const box = b.dataset.where === 'today' ? $('wx-today') : $('wx-body'); if (box) box.insertAdjacentHTML('beforeend', `<p class="small muted">${esc(t('wxLoading'))}</p>`); }
  else if (act === 'moon-cal') { mcalOff = 0; sheetReturn = b; openMoonCal(); }
  else if (act === 'days') { sheetReturn = b; openDays(); }
  else if (act === 'fish') { sheetReturn = b; openFishAct(); }
  else if (act === 'marine') { sheetReturn = b; openMarine(); }
  else if (act === 'trip') { sheetReturn = b; openTrip(); }
  else if (act === 'go-wx') { S.tab = 'weather'; saveS(); applyChrome(); render(); window.scrollTo(0, 0); }
  else if (act === 'knot-back') {
    const id = knotSel; knotSel = null; render();
    const el = document.querySelector(`[data-knot="${id}"]`);
    if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }
  }
  else if (act === 'compass') startCompass();
  else if (act === 'gps') { startGPS(); render(); }
  else if (act === 'dyn-retry') { const st = station(); dynErr[st.id] = null; dynFit(st); render(); }
  else if (act === 'pray-gps') { S.prayGps = true; saveS(); gpsErr = null; startGPS(); render(); }
  else if (act === 'gps-retry') { gpsErr = null; gpsWatch = null; startGPS(); render(); }
  else if (act === 'mark-new') { markDraft = { lat: +b.dataset.lat, lon: +b.dataset.lon, kind: 'spot', name: '', note: '' }; S.tool = 'marks'; saveS(); render(); const n = $('mk-name'); if (n) n.focus(); }
  else if (act === 'mark-cancel') { markDraft = null; render(); }
  else if (act === 'mark-save') {
    if (!markDraft) return;
    MARKS.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), lat: markDraft.lat, lon: markDraft.lon,
      name: (($('mk-name') || {}).value || '').trim().slice(0, 60), note: (($('mk-note') || {}).value || '').trim().slice(0, 140), kind: markDraft.kind || 'spot', at: Date.now() });
    saveMarks(); markDraft = null; render(); toast(t('saved'));
  } else if (act === 'marks-copy') {
    copyText(MARKS.map(m => `${m.name || t('kinds.' + m.kind)} (${t('kinds.' + m.kind)}): ${fmtCoord(m.lat, true, 'ddm')}  ${fmtCoord(m.lon, false, 'ddm')}${m.note ? ' – ' + m.note : ''}`).join('\n'));
  } else if (act === 'rod-add') {
    const rods = S.troll.rods[S.troll.tab]; if (rods.length >= MAX_RODS) return;
    const last = rods[rods.length - 1]; rods.push(Object.assign({}, last)); saveS(); render(); trollRefresh();
  } else if (act === 'rod-del') { S.troll.rods[S.troll.tab].splice(+b.dataset.rod, 1); saveS(); render(); trollRefresh(); }
});
$('view').addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.fckg != null) fillCalc();   // a cleared or zero kilo box goes back to its last good figure
});
$('view').addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'fp-q') { fpQuery = el.value; fillPrices(); return; }
  if (el.dataset && el.dataset.fckg != null) { fcTyped(+el.dataset.fckg, el.value); return; }
  if (el.id === 'conv-in') { convText = el.value; $('conv-out').innerHTML = convOut(convText.trim() ? parseCoords(convText) : null); return; }
  if (el.dataset && el.dataset.in) {
    const tr = S.troll, rod = tr.rods[tr.tab][+el.dataset.rod];
    if (!rod) return;
    const v = parseNum(el.value);
    if (el.dataset.in === 'depth') { rod.driver = 'depth'; rod.depth = v; }
    else { rod.driver = 'line'; rod.lineM = v; }
    updateRod(+el.dataset.rod, true); saveS();
  }
});
$('view').addEventListener('focusout', e => { const el = e.target; if (el.dataset && el.dataset.in) updateRod(+el.dataset.rod, false); });
$('view').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.in) { e.preventDefault(); e.target.blur(); } });
function trollRefresh() { if (S.tab === 'tools' && S.tool === 'troll') S.troll.rods[S.troll.tab].forEach((r, i) => updateRod(i, false)); }

/* live countdowns; full refresh every few minutes or when a waqfa passes */
let lastFull = Date.now(), lastNext = null;
function tick() {
  const now = Date.now();
  if (document.hidden) return;
  if (S.tab === 'today') {
    const st = station();
    if (!st.k) return;
    const w = waqfaState(st, now);
    const key = w.next ? Math.round(w.next.t / 60000) : 0;
    if (((lastNext !== null && key !== lastNext) || now - lastFull > 5 * 60000) && now - scrubBusy > 15000) { lastFull = now; lastNext = key; render(); return; }
    lastNext = key;
  } else if (S.tab === 'prayer') {
    const el = document.querySelector('[data-live="pcount"]');
    if (el) { const at = +el.dataset.at; if (at <= now) render(); else el.textContent = t('inT', { t: fmtDur(at - now) }); }
  }
}
setInterval(tick, 20000);
setInterval(() => {
  if (document.hidden || S.tab !== 'today' || !todayNext) return;
  const now = Date.now(), c = document.querySelector('[data-live="count"]');
  if (!c) return;
  if (now >= todayNext.t) { if (now - scrubBusy > 15000) render(); return; }
  c.textContent = fmtCount(todayNext.t - now);
  const bar = document.querySelector('[data-live="bar"]');
  if (bar && todayPrev) bar.style.width = (Math.min(1, Math.max(0, (now - todayPrev.t) / (todayNext.t - todayPrev.t))) * 100).toFixed(1) + '%';
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { lastFull = 0; tick(); } });

dynLoad();
try { STATIONS.forEach(x => localStorage.removeItem('mayat-qatar:wx2:' + x.id)); } catch (e) { /* storage blocked */ }
applyChrome();
render();
if (S.tab === 'tools' && S.tool === 'troll') trollRefresh();
}
