/* ============================================================================
   Section 5 — use: downloads and views
   ========================================================================== */
sec("use", "الاستخدام: التحميلات والمشاهدات", "Use: downloads and views");

function numRows(key) { return ROWS.filter(function (r) { return typeof r[key] === "number" && isFinite(r[key]); }); }
function topBy(key, n) { return ROWS.slice().sort(function (a, b) { return (b[key] || 0) - (a[key] || 0); }).slice(0, n || 10); }
ana({ sec: "use",
  t: ["إجمالي التحميلات والمشاهدات", "Total downloads and views"],
  s: ["حجم الاستخدام المسجل على البوابة.", "The recorded use of the catalogue."],
  ex: { what: ["بيجمع عدادات التحميل والمشاهدة لكل مجموعات الكتالوج.", "It sums the download and view counters across the catalogue."],
        ana: ["زي ما تجمع عدد زوار محل وعدد اللي اشتروا منه.", "Like adding a shop's visitors and its buyers."],
        why: ["الرقم بيقول إن البيانات بتتشاف فعلاً، مش مجرد منشورة.", "The figure says the data is actually used, not just published."] },
  run: function () {
    var dl = sumBy(ROWS, "dl"), vw = sumBy(ROWS, "views");
    return {
      html: figs([[t("التحميلات", "Downloads"), fmt(dl.sum), "", t("من " + fmt(dl.n) + " مجموعة", "over " + fmt(dl.n) + " datasets")],
                  [t("المشاهدات", "Views"), fmt(vw.sum), "", ""],
                  [t("مشاهدة لكل تحميل", "Views per download"), fmt(vw.sum / (dl.sum || 1), 2), "", ""],
                  [t("متوسط التحميلات", "Mean downloads"), fmt(dl.mean, 1), "", t("لكل مجموعة", "per dataset")]]),
      f: "views_per_download = " + fmt(vw.sum) + " / " + fmt(dl.sum) + " = " + fmt(vw.sum / (dl.sum || 1), 2),
      as: t("العدادات منشورة على البوابة ومجمعة كما هي، ومش معدلة على عدد السكان أو المدة.", "The counters are the portal's own, summed as published and not adjusted for population or time."),
      cn: t("الكتالوج اتشافت " + fmt(vw.sum) + " مرة واتحمل " + fmt(dl.sum) + " مرة، أي " + fmt(vw.sum / (dl.sum || 1), 2) + " مشاهدة لكل تحميل. " +
            (vw.sum / (dl.sum || 1) > 3 ? "ده يعني إن معظم الاستخدام تصفح مش تنزيل، والبيانات بتتشاف أكتر ما بتتحمل." : "ده يعني إن الزيارة بتنتهي بتحميل في أغلب الحالات، فالاستخدام عملي."),
            "The catalogue was viewed " + fmt(vw.sum) + " times and downloaded " + fmt(dl.sum) + " times, " + fmt(vw.sum / (dl.sum || 1), 2) + " views per download. " +
            (vw.sum / (dl.sum || 1) > 3 ? "That means most use is browsing, not downloading." : "That means a visit usually ends in a download, so use is practical."))
    };
  }});

ana({ sec: "use",
  t: ["وسيط التحميلات لكل مجموعة", "Median downloads per dataset"],
  s: ["المجموعة النموذجية: كام تحميل.", "The typical dataset: how many downloads."],
  ex: { what: ["بيرتب عدد التحميلات وياخد القيمة اللي في النص.", "It sorts download counts and takes the middle value."],
        ana: ["زي متوسط دخل الشخص في نص الصف، مش متوسط مجموع الفريق كله.", "Like the income of the person in the middle of the queue."],
        why: ["الوسيط مش بيتأثر بمجموعة واحدة شعبية، فبيوصف الحالة العادية.", "The median is not pulled by one popular dataset, so it describes the ordinary case."] },
  run: function () {
    var d = ST.downloads || {};
    return {
      html: figs([[t("الوسيط", "Median"), fmt(d.median), "", t("تحميل", "downloads")],
                  [t("المتوسط", "Mean"), fmt(d.mean, 1), "", ""],
                  [t("أعلى قيمة", "Maximum"), fmt(d.max), "", ""],
                  [t("الربع الأعلى", "75th percentile"), fmt(d.p75), "", ""]]),
      f: "median = middle value of " + fmt(d.n) + " download counts = " + fmt(d.median),
      as: t("العدادات بتتراكم مع الوقت، فالمجموعات القديمة عندها فرصة أكبر للتراكم.", "Counters accumulate over time, so older datasets have had longer to accumulate."),
      cn: t("نص المجموعات عندها " + fmt(d.median) + " تحميل أو أقل، بينما المتوسط " + fmt(d.mean, 1) + ". " +
            (d.mean > d.median * 2 ? "الفرق الكبير معناه إن قلة من المجموعات بتشيل معظم التحميلات." : "الفرق محدود، معناه إن الاستخدام موزع نسبياً."),
            "Half the datasets have " + fmt(d.median) + " downloads or fewer, while the mean is " + fmt(d.mean, 1) + ". " +
            (d.mean > d.median * 2 ? "That wide gap means a few datasets carry most downloads." : "The gap is limited, so use is fairly spread."))
    };
  }});

ana({ sec: "use",
  t: ["تركيز التحميلات بين المجموعات", "Concentration of downloads"],
  s: ["مؤشر جيني لتوزيع التحميلات.", "A Gini index of the download distribution."],
  ex: { what: ["بيحسب معامل جيني لتوزيع التحميلات بين المجموعات، من 0 (توزيع كامل) لـ1 (كل التحميلات في مجموعة واحدة).",
               "It computes the Gini coefficient of downloads across datasets, from 0 (even) to 1 (all in one)."],
        ana: ["زي ما تقيس إذا كان دخل البلد موزع ولا محتكر.", "Like measuring whether a country's income is spread or captured."],
        why: ["التركيز العالي معناه إن الكتالوج في الحقيقة شغال على كام مجموعة، والباقي مش مستخدم.", "High concentration means the catalogue really works through a few datasets while the rest sit unused."] },
  run: function () {
    var v = gini(numRows("dl").map(function (r) { return r.dl; }));
    return {
      html: figs([[t("جيني", "Gini"), fmt(v, 3), "", t("0 = توزيع، 1 = تركيز", "0 = even, 1 = concentrated")],
                  [t("مجموعات", "Datasets"), fmt(numRows("dl").length), "", ""],
                  [t("أعلى 10 مجموعات", "Top ten share"), pct(share(topBy("dl", 10).reduce(function (a, r) { return a + (r.dl || 0); }, 0), sumBy(ROWS, "dl").sum)), "", ""]]),
      f: "G = (2Σ i·x_i)/(nΣx_i) − (n+1)/n = " + fmt(v, 3),
      as: t("جيني بيتأثر بالمجموعات اللي عندها صفر تحميل، وبيعاملها كأنها جزء من التوزيع.", "Gini counts zero-download datasets as part of the distribution."),
      cn: t("توزيع التحميلات " + (v > 0.6 ? "شديد التركيز" : v > 0.35 ? "متوسط التركيز" : "قريب من التوزيع") + " (جيني " + fmt(v, 3) + "). " +
            (v > 0.6 ? "ده معناه إن الاستخدام الفعلي محصور في نسبة صغيرة من الكتالوج." : "ده معناه إن الاستخدام موزع على شريحة أوسع من الكتالوج."),
            "Downloads are " + (v > 0.6 ? "highly concentrated" : v > 0.35 ? "moderately concentrated" : "close to even") + " (Gini " + fmt(v, 3) + "). " +
            (v > 0.6 ? "That means real use is confined to a small share of the catalogue." : "That means use spreads across a wider slice of the catalogue."))
    };
  }});

ana({ sec: "use",
  t: ["المجموعة الأكثر تحميلاً ونصيبها", "The most downloaded dataset and its share"],
  s: ["مين المجموعة اللي بتشيل أكبر استخدام.", "Which dataset carries the most use."],
  ex: { what: ["بيطلع المجموعة اللي عندها أعلى تحميلات ويحسب نصيبها من إجمالي التحميلات.", "It finds the most downloaded dataset and its share of all downloads."],
        ana: ["زي أشهر كتاب في مكتبة: نصيبه من الاستعارة بيقول حجم الاعتماد عليه.", "Like the most borrowed book in a library."],
        why: ["لو مجموعة واحدة بتشيل نصيب كبير، فالمحتوى الفعلي للبوابة في نظر المستخدمين ضيق.", "If one dataset carries a large share, the portal's real content is narrow in users' eyes."] },
  run: function () {
    var t1 = topBy("dl", 1)[0], sh = share(t1.dl, sumBy(ROWS, "dl").sum);
    return {
      html: figs([[t("المجموعة", "Dataset"), esc(t1.title), "", ""],
                  [t("تحميلاتها", "Its downloads"), fmt(t1.dl), "", ""],
                  [t("نصيبها", "Its share"), pct(sh), "", t("من كل التحميلات", "of all downloads")],
                  [t("جهتها", "Publisher"), esc(t1.entity), "", ""]]),
      f: "share = " + fmt(t1.dl) + " / " + fmt(sumBy(ROWS, "dl").sum) + " = " + pct(sh),
      as: t("العداد بيتراكم من تاريخ النشر، والمجموعات القديمة ممكن تكون أعلى لسبب السن مش المحتوى.", "The counter accumulates since publication, so older datasets can lead simply because of age."),
      cn: t("أكثر مجموعة تحميلاً هي «" + esc(t1.title) + "» بـ" + pct(sh) + " من كل التحميلات. " +
            (sh > 10 ? "ده تركيز واضح في مجموعة واحدة." : "ده نصيب معقول، مش مركز في مجموعة واحدة."),
            "The most downloaded dataset is “" + esc(t1.title) + "” with " + pct(sh) + " of all downloads. " +
            (sh > 10 ? "That is clear concentration in one dataset." : "That is a reasonable share, not concentrated in one dataset."))
    };
  }});

ana({ sec: "use",
  t: ["العلاقة بين عمر المجموعة واستخدامها", "Dataset age against use"],
  s: ["هل المجموعات الأقدم بتتحمل أكتر؟", "Do older datasets get downloaded more?"],
  ex: { what: ["بيحسب ارتباط بين سنة آخر تحديث وعدد التحميلات.", "It correlates the last-update year with downloads."],
        ana: ["زي ما تسأل: هل المنتجات القديمة بتبيع أكتر من الجديدة؟", "Like asking whether older products outsell new ones."],
        why: ["لو الارتباط قوي، فالعمر هو اللي بيحدد الاستخدام، ومش الجودة أو الموضوع.", "If it is strong, age drives use rather than quality or topic."] },
  run: function () {
    var pairs = ROWS.filter(function (r) { return r.updated && typeof r.dl === "number"; }).map(function (r) { return [Number(r.updated.slice(0, 4)), r.dl]; });
    var r0 = pearson(pairs);
    return {
      html: figs([[t("الارتباط", "Correlation"), fmt(r0, 2), "", t("سنة مقابل تحميلات", "year vs downloads")],
                  [t("مجموعات", "Datasets"), fmt(pairs.length), "", ""],
                  [t("قراءة", "Reading"), r0 === null ? "—" : Math.abs(r0) > 0.3 ? t("موجود", "present") : t("ضعيف", "weak"), "", ""]]),
      f: "r(update_year, downloads) = " + fmt(r0, 3),
      as: t("اللقطة كلها في سنة واحدة تقريباً، فالمدى الزمني ضيق والارتباط محدود الدلالة.", "The snapshot sits almost entirely in one year, so the time range is narrow and the correlation is weakly informative."),
      cn: t(r0 === null ? "البيانات مش كافية." : "الارتباط " + fmt(r0, 2) + "، " + (Math.abs(r0) > 0.3 ? "فالعمر بيلعب دور في الاستخدام." : "فالعمر مش هو اللي بيحدد الاستخدام في هذه اللقطة."),
            r0 === null ? "Not enough data." : "The correlation is " + fmt(r0, 2) + ", so " + (Math.abs(r0) > 0.3 ? "age plays a role in use." : "age does not determine use in this snapshot."))
    };
  }});

ana({ sec: "use",
  t: ["مجموعات بلا أي تحميل", "Datasets with no downloads"],
  s: ["البيانات المنشورة اللي محدش نزلها.", "Published data nobody downloaded."],
  ex: { what: ["بيعد المجموعات اللي عداد التحميل عندها صفر.", "It counts datasets with a zero download counter."],
        ana: ["زي كتب على الرف محدش استعارها من سنة.", "Like books on a shelf nobody has borrowed."],
        why: ["الرقم بيقول كام من الكتالوج موجود بالاسم بس، ومش داخل الاستخدام الفعلي.", "The figure says how much of the catalogue exists in name only."] },
  run: function () {
    var z = ROWS.filter(function (r) { return r.dl === 0; });
    var sh = share(z.length, total());
    return {
      html: figs([[t("بلا تحميل", "No downloads"), fmt(z.length), "", t("مجموعة", "datasets")],
                  [t("النصيب", "Share"), pct(sh), "", ""],
                  [t("منها بلا مشاهدة", "Also no views"), fmt(z.filter(function (r) { return (r.views || 0) === 0; }).length), "", ""]]),
      f: "zero = |{d : downloads(d) = 0}| = " + fmt(z.length) + " ; share = " + pct(sh),
      as: t("الصفر ممكن يكون عداد مش متحدث، مش بالضرورة عدم استخدام.", "A zero may be an un-updated counter rather than a sign of no use."),
      cn: t(pct(sh) + " من الكتالوج المحفوظ عنده صفر تحميل (" + fmt(z.length) + " مجموعة). " +
            (sh > 30 ? "ده معناه إن جزء كبير منشور ومش مستخدم، وهو أكبر فرصة تحسين." : "معظم الكتالوج اتستخدم مرة على الأقل."),
            pct(sh) + " of the stored catalogue has zero downloads (" + fmt(z.length) + " datasets). " +
            (sh > 30 ? "That means a large part is published but unused, which is the biggest improvement opportunity." : "Most of the catalogue has been used at least once."))
    };
  }});

ana({ sec: "use",
  t: ["تحميلات لكل مشاهدة", "Downloads per view"],
  s: ["نسبة التحويل من تصفح لتنزيل.", "The conversion from browsing to downloading."],
  ex: { what: ["بيقسم التحميلات على المشاهدات لكل مجموعة، ويطلع أعلى المعدلات.", "It divides downloads by views per dataset and lists the highest rates."],
        ana: ["زي ما تقيس كام زائر من كل مية اشترى فعلاً.", "Like measuring how many of a hundred visitors actually bought."],
        why: ["النسبة العالية معناها إن البيانات بتلبي حاجة فورية، مش مجرد فضول.", "A high ratio means the data meets an immediate need, not idle curiosity."] },
  run: function () {
    var rows = ROWS.filter(function (r) { return (r.views || 0) >= 50; }).map(function (r) { return { t: r.title, e: r.entity, r: (r.dl || 0) / r.views, dl: r.dl, v: r.views }; })
      .sort(function (a, b) { return b.r - a.r; }).slice(0, 5);
    return {
      html: tbl([t("المجموعة", "Dataset"), t("تحميلات", "Downloads"), t("مشاهدات", "Views"), t("تحميل/مشاهدة", "Per view")],
        rows.map(function (x) { return [esc(x.t), fmt(x.dl), fmt(x.v), fmt(x.r, 2)]; })),
      f: "ratio = downloads / views ; e.g. " + fmt(rows[0].dl) + " / " + fmt(rows[0].v) + " = " + fmt(rows[0].r, 2),
      as: t("المجموعات اللي عندها أقل من 50 مشاهدة مستبعدة، لأن النسبة بتبقى غير مستقرة.", "Datasets under 50 views are excluded because the ratio becomes unstable."),
      cn: t("أعلى نسبة تحويل هي " + fmt(rows[0].r, 2) + " تحميل لكل مشاهدة لمجموعة «" + esc(rows[0].t) + "». " +
            "النسب العالية بتدل على بيانات بتتحمل مباشرة بعد ما تتشاف، يعني المستخدم كان بيدور عليها تحديداً.",
            "The highest conversion is " + fmt(rows[0].r, 2) + " downloads per view for “" + esc(rows[0].t) + "”. " +
            "High ratios indicate data downloaded right after viewing, meaning the user came looking for it specifically.")
    };
  }});

ana({ sec: "use",
  t: ["الفجوة بين المشاهدة والتحميل", "The gap between viewing and downloading"],
  s: ["مجموعات بتتشاف كتير وبتتحمل قليل.", "Datasets viewed a lot and downloaded little."],
  ex: { what: ["بيطلع المجموعات اللي عندها مشاهدات عالية وتحميلات منخفضة.", "It finds datasets with high views and low downloads."],
        ana: ["زي منتج بيتفرج عليه الناس في الفاترينة ومحدش بيشتريه.", "Like a product people look at in the window but rarely buy."],
        why: ["الفجوة دي بتقول إن المشكلة في الصيغة أو الحجم أو الملف نفسه، مش في الموضوع.", "The gap points to format, size or the file itself rather than the topic."] },
  run: function () {
    var rows = ROWS.filter(function (r) { return (r.views || 0) >= 100 && (r.dl || 0) < (r.views || 0) * 0.1; })
      .sort(function (a, b) { return b.views - a.views; }).slice(0, 5);
    return {
      html: rows.length ? tbl([t("المجموعة", "Dataset"), t("مشاهدات", "Views"), t("تحميلات", "Downloads"), t("الصيغ", "Formats")],
        rows.map(function (r) { return [esc(r.title), fmt(r.views), fmt(r.dl), esc((r.formats || []).join(" · "))]; })) : note(t("مفيش مجموعات في الفئة دي.", "No datasets in this group.")),
      f: "viewed ≥ 100 and downloads < 10% of views ; count = " + rows.length,
      as: t("العدادات مش مقسمة على نوع المستخدم، فمشاهدة الباحث ممكن تكون غير مشاهدة المواطن.", "Counters are not split by user type, so a researcher's view differs from a citizen's."),
      cn: t(rows.length ? "في " + fmt(rows.length) + " مجموعة بتتشاف كتير وبتتحمل قليل، وأعلاها «" + esc(rows[0].title) + "» بـ" + fmt(rows[0].views) + " مشاهدة و" + fmt(rows[0].dl) + " تحميل. الفجوة دي بتشير لمشكلة في الملف نفسه." : "مفيش مجموعات في الفئة دي، يعني المشاهدة بتتحول لتحميل.",
            rows.length ? fmt(rows.length) + " datasets are viewed a lot and downloaded little; the top is “" + esc(rows[0].title) + "” with " + fmt(rows[0].views) + " views and " + fmt(rows[0].dl) + " downloads. That gap points to a problem with the file itself." : "No datasets fall in this group, so views turn into downloads.")
    };
  }});
