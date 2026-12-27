# بيانات الإمارات المفتوحة — UAE Bayanat Open Data

**أسئلة يجيبها:** أي الجهات تنشر أكثر؟ وأي مجموعات بلا ترخيص موحّد؟
**Questions it answers:** Which entities publish most, and which datasets carry no single licence?

> **البيانات غير مضمّنة في هذا المستودع** — ترخيص المصدر لا يسمح بإعادة توزيع البيانات. الكود وسكربتات البناء والتحليلات موجودة كاملة، وطريقة تنزيل البيانات من المصدر مشروحة في قسم تحديث البيانات أدناه.
> **The data is not included in this repository** — the source licence does not permit redistribution. The code, build scripts and analyses are complete; how to fetch the data yourself is described in the data-refresh section below.


![لقطة من البرنامج / Screenshot](shots/overview-ar.png)


تطبيق صفحة واحدة يعمل بدون إنترنت، مبني على كتالوج بوابة البيانات المفتوحة الإماراتية (bayanat.ae): كل مجموعة بيانات منشورة مع جهتها، وصيغها، وتاريخ آخر تحديث، وعدادات التحميل والمشاهدة واستدعاء الواجهة كما تنشرها البوابة.

A single-file, fully offline app built on the catalogue of the UAE Open Data Portal (bayanat.ae): every published dataset with its publisher, formats, last-update date, and the portal's own download, view and API-call counters.

---

## ما الذي يفعله البرنامج — What it does

- **نظرة عامة:** أرقام البوابة المعلنة (3,596 مجموعة، 56 جهة، 8,236 مورد بيانات، 11 موضوعاً) مقابل ما في اللقطة، وأكبر الجهات الناشرة، وأكثر المجموعات تحميلاً.
- **السلاسل الزمنية:** عدد المجموعات حسب سنة أو شهر آخر تحديث، مع جدول وعدّادات الاستخدام وتصدير CSV.
- **مقارنة الجهات:** ترتيب الجهات بعدد المجموعات أو بالتحميلات أو المشاهدات أو الاستدعاءات، مع النصيب والنصيب التراكمي.
- **محاكاة:** إسقاط حسابي لحجم الكتالوج بمعدل نمو تختاره، مع المعادلة والافتراض وفصل المقاس عن المتوقع.
- **104 تحليلاً مرقّماً** في 12 قسماً، كل واحد بأرقامه ومعادلته وافتراضه وخلاصة مستخرجة من الأرقام.
- **المصادر والمنهج:** المسار المستخدم، تاريخ السحب، الترخيص، حدود التغطية، وجدول تحقق بـ25 رقماً.

## التشغيل — Run it

افتح `UAE-Bayanat.html` بالنقر المزدوج. لا يحتاج إنترنت ولا أي مكتبة خارجية.
Open `UAE-Bayanat.html` by double-clicking. No internet, no external libraries.

اللغة: زر العربية/English في الأعلى، وقائمة «اللغة الافتراضية» تحدد لغة الفتح التالية (محفوظة في المتصفح فقط).
Language: the العربية/English switch at the top; the "Default language" list sets the opening language next time (stored in the browser only).

## التغطية — Coverage

- أرقام البوابة المعلنة: **3,596** مجموعة، **56** جهة، **8,236** مورد بيانات، **11** موضوعاً.
- ما في اللقطة: **1,314** مجموعة فريدة (من **3,957** صفاً خاماً؛ البوابة تكرر بعض المجموعات بثلاثة معرّفات متطابقة في المحتوى)، من **39** جهة، في **6** صيغ.
- التغطية **36.5%** من الكتالوج المعلن، وكلها من تحديثات **2026** (واجهة القائمة ترجع الأحدث أولاً، وأعمق ما وصلت له الجلسات).
- **ملفات البيانات نفسها** (XLSX/CSV) مستضافة على `data.bayanat.ae`، ولم يستجب هذا المضيف من خارج الإمارات أثناء البناء (انتهاء مهلة، أو حجب على مستوى الشبكة). لذلك **لم تُقرأ صفوف الملفات**، والتحليلات كلها على الكتالوج (البيانات الوصفية والعدادات)، وليس على قيم المؤشرات داخل الملفات.

## الترخيص — Licence

البوابة لا تعلن ترخيصاً مفتوحاً واحداً على مستوى الموقع: صفحتها الرئيسية تقول إن البيانات متاحة للاستخدام العام، والفوتر يحيل على «الشروط والأحكام» مع حفظ الحقوق. كل صفحة مجموعة بيانات فيها حقل ترخيص خاص بها لم يُقرأ في هذا البناء. **راجع صفحة المجموعة والشروط قبل أي استخدام تجاري.**
The portal states no single site-wide open licence: its home page says the data is available for public use, and the footer points to Terms and Conditions with rights reserved. Each dataset page carries its own licence field, which this build did not read. **Check the dataset page and the terms before commercial reuse.**

## مصر في هذا المصدر — Egypt in this source

البوابة إماراتية ولا تغطي مصر: كل مجموعاتها من جهات حكومية إماراتية وموضوعاتها داخل الدولة. **لا يوجد في هذا المشروع أي رقم مصري، ولم يُستنتج أي رقم مصري من بيانات إماراتية.** لبيانات مصر راجع المشاريع التالية في نفس مجلد «البيانات المفتوحة»: صحة مصر (HDX)، تعليم مصر (البنك الدولي)، تعداد مصر ٢٠١٧، البنك المركزي المصري (CBE)، محاصيل وثروة حيوانية مصر (FAO)، وأطلس مصر.

The portal covers the UAE only and does not cover Egypt: every dataset comes from a UAE government entity and concerns the UAE. **This project contains no Egyptian figure, and no Egyptian figure was inferred from UAE data.** For Egypt, see the sibling projects in the same Open Data folder: Egypt health (HDX), Egypt education (World Bank), Egypt 2017 census, Central Bank of Egypt statistics, Egypt FAOSTAT crops and livestock, and the Egypt atlas.

## التحقق — Verification

- `verify.py` يعيد حساب **25 رقماً** من الصفوف الخام بكود مستقل تماماً عن كود التطبيق (إزالة تكرار وعدّ منفصلين)، ثم يقرأ نفس الأرقام من جدول التحقق كما يطبعها المتصفح فعلياً (Chrome headless) ويقارن: **25/25 مطابقة** (`data/verification.json`).
- الاختبار الذاتي `UAE-Bayanat.html?selftest=1` يفتح كل شاشة وكل تحكم وكل تحليل في اللغتين: **0 أخطاء JavaScript**، 104 تحليلاً، 12 قسماً.
- راجع بصرياً 12 لقطة شاشة في `shots/` (كل شاشة بالعربي والإنجليزي).

## الملفات — Files

| ملف | الوصف |
| --- | --- |
| `app/UAE-Bayanat.html` | التطبيق كامل، صفحة واحدة، بدون إنترنت |
| `build/` | نظام البناء: `shell.html` (القالب)، `app_*.js` (الكود)، `ana/*.js` (التحليلات)، `build.py` |
| `data/snapshot.json` | اللقطة المخزنة داخل التطبيق |
| `data/raw/catalog_rows.json` | الصفوف الخام كما سُحبت من البوابة |
| `data/raw/meta.json` | أرقام البوابة المعلنة وبيانات الترخيص والسحب |
| `verify.py` | سكربت التحقق المستقل |
| `build_snapshot.py` | بناء اللقطة من الصفوف الخام |
| `shots/` | 12 لقطة شاشة حقيقية |
| `LOG.md` | سجل العمل والقرارات |
| `CODE-GUIDE.md` | شرح كل جزء من الكود |

## إعادة البناء — Rebuild

```bash
python3 build_snapshot.py     # من data/raw/catalog_rows.json إلى data/snapshot.json
python3 build/build.py        # إلى app/UAE-Bayanat.html
python3 verify.py             # التحقق المستقل + مقارنة الصفحة المطبوعة
```

## لينكس / Linux

```bash
bash run.sh
```

البيانات غير مضمّنة هنا، فالسكربت يتأكد من بايثون ويترجم سكربتات البناء ويطبع أمر البناء `python3 build/build.py` بعد تنزيل البيانات من المصدر.

```bash
bash run.sh
```

The data is not included, so the script checks python3, compiles the build scripts and prints the build command `python3 build/build.py` to run after fetching the data from the source.
