# دليل الكود — Code guide

## البنية — Structure

```
build/
  shell.html        القالب: كل CSS، الهيكل، شريط اللغة، التبويبات، عنصر البيانات
  app_core.js       البيانات، اللغة، التنسيق، دوال الوصول للكتالوج، أدوات صغيرة
  app_views.js      شروح «شرح مبسط» لكل شاشة/رسم/جدول/تحكم + الرسوم SVG
  app_shell.js      التبويبات، الترويسة، اللغة، شاشات: نظرة عامة/سلاسل/مقارنة/محاكاة/مصادر
  app_ana.js        إطار التحليلات (sec/ana/anaCard/viewAnalyses) والبحث
  ana/*.js          التحليلات المرقّمة، كل ملف قسم أو أكثر
  app_boot.js       التوجيه، الأحداث، الاختبار الذاتي
build.py            يدمج كل ما سبق + data/snapshot.json في ملف HTML واحد
build_snapshot.py   يبني data/snapshot.json من data/raw/catalog_rows.json
verify.py           تحقق مستقل: إعادة حساب 25 رقماً + قراءة جدول التحقق من المتصفح
```

## تدفق البيانات — Data flow

1. `data/raw/catalog_rows.json` — صفوف كما سُحبت: `[id, title, entity, formats, downloads, views, apiCalls, updated]`.
2. `build_snapshot.py` يزيل التكرار بـ (العنوان + الجهة + تاريخ التحديث)، ويحسب: الجدول الزمني (سنة/شهر)، الجهات، الصيغ، مجموعات الصيغ، الكلمات المفتاحية، والإحصاءات (وسيط/متوسط/أعلى التحميلات، عدد المحدَّث في 90 يوماً، العناوين العربية، عدد ما له استدعاءات).
3. `build/build.py` يضع اللقطة في `<script id="uae-data" type="application/json">` ويدمج الكود، فيخرج `app/UAE-Bayanat.html`.

## أجزاء الكود المهمة — Key parts

- **اللغة:** `t(ar, en)` تختار النص حسب `LANG`؛ `DEFLANG` تُحفظ في `localStorage` تحت `uae.deflang`، واللغة الحالية تحت `uae.lang`. الاتجاه يُضبط في `renderHead` عبر `document.documentElement.dir`.
- **الأرقام:** `fmt` (فواصل آلاف)، `sgn` (إشارة)، `pct`، `share`. كلها تُرجع `—` عند القيمة الناقصة، ولا تُقرب صفراً مكان فراغ.
- **الوصول للكتالوج:** `years()`, `months()`, `yv()`, `mv()`, `rowsInYear()`, `rowsOfEntity()`, `rowsWithFormat()`, `sumBy()`.
- **الإحصاء:** `median`, `quantile`, `gini`, `hhi`, `pearson` — كلها مكتوبة يدوياً بلا مكتبات.
- **الرسوم:** `svgLine` (خطوط مع فراغات حقيقية عند القيم الناقصة) و`svgBars` (أعمدة أفقية تبدأ من الصفر) — SVG مكتوب داخل الصفحة.
- **الشرح المبسط:** `EX` كائن مفاتيحه `screen:*`, `chart:*`, `table:*`, `ctl:*`، و`explainHtml` يبني `<details>` بأربعة أقسام: ما الذي يقيسه، مثال من الحياة، من أين تأتي الأرقام، لماذا يهم.
- **التحليلات:** `sec(id, ar, en)` يعلن قسماً، `ana({sec, t, s, ex, run})` يضيف تحليلاً ويأخذ رقماً تسلسلياً. `run()` تُرجع `{html, f, as, cn}`: أرقام، معادلة، افتراض، خلاصة. `anaBody` تلفّها بـ try/catch حتى لا يُسقط تحليل واحد الشاشة.
- **البحث في التحليلات:** `normQ` يطبع الحروف العربية (همزات، تاء مربوطة، تشكيل) ثم بحث نصي بسيط.
- **التصدير:** `csvDownload` يبني CSV مع BOM حتى يفتح بالعربي في Excel.
- **جدول التحقق:** `verifyRows()` في `app_shell.js` هو مصدر الأرقام التي يقرأها `verify.py` من الصفحة المطبوعة. أي تغيير في تعريف رقم يجب أن يتغير في المكانين، وإلا يفشل التحقق.

## إضافة تحليل جديد — Adding an analysis

```js
ana({ sec: "cross",
  t: ["العنوان بالعربي", "Title in English"],
  s: ["سطر وصف", "One-line description"],
  ex: { what: ["...", "..."], ana: ["...", "..."], why: ["...", "..."] },
  run: function () {
    return { html: figs([...]), f: "formula with real numbers", as: t("...", "..."), cn: t("...", "...") };
  }});
```

## الاختبار الذاتي — Self-test

`UAE-Bayanat.html?selftest=1` يفتح كل شاشة وكل تحكم وكل تحليل في اللغتين ويكتب النتيجة في `<pre id="selftest">` وفي `window.__SELFTEST__`: عدد التحليلات، عدد الأقسام، والأخطاء.
