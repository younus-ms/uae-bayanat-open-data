/* ============================================================================
   Section 8 — data quality, coverage and caveats
   ========================================================================== */
sec("qual", "جودة البيانات والتحذيرات", "Data quality and caveats");

ana({ sec: "qual",
  t: ["تغطية اللقطة مقابل الكتالوج المعلن", "Snapshot coverage against the published catalogue"],
  s: ["نسبة ما هو محفوظ فعلاً مما تعلنه البوابة.", "What is actually stored against what the portal announces."],
  ex: { what: ["بيقسم عدد الصفوف المحفوظة على العدد المعلن للبوابة.", "It divides stored rows by the portal's published count."],
        ana: ["زي ما تقارن عدد الكتب اللي عديتها بعدد الكتالوج الرسمي.", "Like comparing counted books with the official catalogue count."],
        why: ["كل رقم في البرنامج لازم يتقرا مع نسبة التغطية دي، وإلا يبقى مضلل.", "Every figure in the app must be read with this coverage, or it misleads."] },
  run: function () {
    var cov = covered();
    return {
      html: figs([[t("معلن", "Published"), fmt(reported()), "", ""],
                  [t("محفوظ", "Stored"), fmt(total()), "", ""],
                  [t("التغطية", "Coverage"), pct(cov), "", cov < 99 ? t("جزئية", "partial") : t("كاملة", "full")]]),
      f: "coverage = " + fmt(total()) + " / " + fmt(reported()) + " = " + pct(cov),
      as: t("الرقم المعلن من الصفحة الرئيسية للبوابة، والمحفوظ من صفوف القائمة.", "The published figure is from the portal home page; stored is from listing rows."),
      cn: t("التغطية " + pct(cov) + ". " + (cov < 99 ? "التحليلات المبنية على الصفوف بتوصف الجزء المحفوظ فقط، والبرنامج بيقول ذلك في كل شاشة." : "التغطية كاملة وكل التحليلات بتوصف الكتالوج كله."),
            "Coverage is " + pct(cov) + ". " + (cov < 99 ? "Row-based analyses describe the stored part only, and the app says so on every screen." : "Coverage is full and every analysis describes the whole catalogue."))
    };
  }});

ana({ sec: "qual",
  t: ["تكرار السجلات في البوابة", "Duplicate records in the portal"],
  s: ["نفس المجموعة بأكثر من معرّف.", "The same dataset under several identifiers."],
  ex: { what: ["بيعد الصفوف الخام ويقارنها بعدد المجموعات الفريدة بعد إزالة التكرار بالعنوان والجهة والتاريخ.", "It counts raw rows and compares them with distinct datasets after removing duplicates by title, publisher and date."],
        ana: ["زي ما تلاقي نفس الكتاب مسجل تلات مرات في الفهرس بثلاث أرقام.", "Like the same book catalogued three times under three numbers."],
        why: ["لو التكرار ماتشالش، كل عدّ في البرنامج بيطلع مضاعف.", "Without de-duplication every count in the app would be inflated."] },
  run: function () {
    var raw = META.rows_raw || total(), uniq = total(), dup = raw - uniq;
    return {
      html: figs([[t("صفوف خام", "Raw rows"), fmt(raw), "", ""],
                  [t("مجموعات فريدة", "Distinct datasets"), fmt(uniq), "", ""],
                  [t("تكرار", "Duplicates"), fmt(dup), "", t("نسبة", "rate") + " " + pct(share(dup, raw))]]),
      f: "duplicates = " + fmt(raw) + " − " + fmt(uniq) + " = " + fmt(dup) + " ; rate = " + pct(share(dup, raw)),
      as: t("إزالة التكرار بالعنوان + الجهة + تاريخ التحديث؛ ممكن مجموعتين مختلفتين بنفس العنوان تتشالوا بالغلط.", "De-duplication uses title + publisher + update date; two genuinely different datasets with the same title could be merged by mistake."),
      cn: t("البوابة بتعرض " + fmt(dup) + " سجل مكرر (" + pct(share(dup, raw)) + " من الصفوف). لو اتعدوا كمجموعات، أي رقم في الكتالوج بيطلع أعلى من الحقيقة بنفس النسبة.",
            "The portal lists " + fmt(dup) + " duplicate records (" + pct(share(dup, raw)) + " of rows). Counted as datasets, every catalogue figure would be inflated by that share.")
    };
  }});

ana({ sec: "qual",
  t: ["كل التحديثات في سنة واحدة", "All updates fall in one year"],
  s: ["أثر تركّز التواريخ على أي تحليل زمني.", "How concentrated dates limit any time analysis."],
  ex: { what: ["بيعد السنين المختلفة اللي فيها تحديثات ويحسب نصيب أكبر سنة.", "It counts distinct update years and the largest year's share."],
        ana: ["زي ما تلاقي كل ملفات الشركة اتعدلت في شهر واحد.", "Like finding every company file was revised in one month."],
        why: ["لو كل التواريخ في سنة واحدة، مفيش تحليل اتجاه ممكن، وأي إسقاط يبقى افتراض.", "If every date sits in one year, no trend analysis is possible and any projection is an assumption."] },
  run: function () {
    var ys = years().filter(function (y) { return yv(y) !== null; });
    var top = ys.slice().sort(function (a, b) { return yv(b) - yv(a); })[0];
    return {
      html: figs([[t("سنين فيها تحديث", "Years with updates"), fmt(ys.length), "", ys.join(", ")],
                  [t("أكبر سنة", "Largest year"), String(top), "", pct(share(yv(top), total()))],
                  [t("أقدم تاريخ", "Oldest date"), esc(META.oldest_update || "—"), "", ""]]),
      f: "distinct_years = " + ys.length + " ; largest = " + top + " with " + pct(share(yv(top), total())),
      as: t("التواريخ هي تواريخ تحديث المجموعة على البوابة، ومش تواريخ الأحداث اللي بتقيسها البيانات.", "The dates are dataset update dates on the portal, not the dates of the events the data measures."),
      cn: t("كل التحديثات في " + ys.length + " سنة (" + ys.join(", ") + ")، وأكبرها " + pct(share(yv(top), total())) + ". " +
            (ys.length <= 2 ? "ده معناه إن التحليل الزمني في البرنامج محدود، وأي إسقاط سنوي افتراض صريح." : "فيه مدى كافي لتحليل الاتجاه."),
            "All updates sit in " + ys.length + " year(s) (" + ys.join(", ") + "), the largest holding " + pct(share(yv(top), total())) + ". " +
            (ys.length <= 2 ? "So time analysis in this app is limited and any yearly projection is an explicit assumption." : "There is enough range for trend analysis."))
    };
  }});

ana({ sec: "qual",
  t: ["جهات بأسماء متشابهة", "Publishers with similar names"],
  s: ["خطر تقسيم جهة واحدة لأكتر من اسم.", "The risk of splitting one publisher across names."],
  ex: { what: ["بيدور على أسماء جهات بتشترك في كلمة أساسية، وده مؤشر على تقسيم محتمل.", "It looks for publisher names sharing a key word, a sign of possible splitting."],
        ana: ["زي ما تلاقي نفس الشركة مسجلة باسمين مختلفين.", "Like the same company registered under two names."],
        why: ["لو الاسمين اتعدوا جهتين، ترتيب الجهات ونصيبها بيتقسم بالغلط.", "If two names count as two publishers, rankings and shares split incorrectly."] },
  run: function () {
    var groups = {};
    ENT.forEach(function (e) {
      var w = (e.name || "").toLowerCase().replace(/[^a-z\u0600-\u06FF ]/g, " ").split(/\s+/).filter(function (x) { return x.length > 4; })[0];
      if (!w) return;
      (groups[w] = groups[w] || []).push(e.name);
    });
    var multi = Object.keys(groups).filter(function (k) { return groups[k].length > 1; }).map(function (k) { return groups[k]; });
    return {
      html: figs([[t("جهات", "Publishers"), fmt(ENT.length), "", ""],
                  [t("مجموعات أسماء متشابهة", "Similar-name groups"), fmt(multi.length), "", ""],
                  [t("مثال", "Example"), esc((multi[0] || []).join(" / ") || "—"), "", ""]]),
      f: "groups sharing a first significant word = " + multi.length,
      as: t("التشابه في الاسم مش دليل على نفس الجهة؛ ممكن جهتين حكوميتين مختلفتين.", "Name similarity is not proof of one publisher; they may be different government bodies."),
      cn: t(multi.length ? "في " + fmt(multi.length) + " مجموعة أسماء متشابهة، وأي دمج أو تفريق بينها بيغير ترتيب الجهات. البرنامج بيسيبها منفصلة زي البوابة." : "مفيش أسماء متشابهة تحتاج مراجعة.",
            multi.length ? fmt(multi.length) + " groups share a similar name, and merging or splitting them would change publisher rankings. The app keeps them separate as the portal lists them." : "No similar names need review.")
    };
  }});

ana({ sec: "qual",
  t: ["مجموعات بلا تاريخ تحديث", "Datasets with no update date"],
  s: ["الصفوف اللي التاريخ فيها ناقص.", "Rows with a missing date."],
  ex: { what: ["بيعد الصفوف اللي مافيهاش تاريخ تحديث صالح.", "It counts rows without a valid update date."],
        ana: ["زي ملف من غير تاريخ على الغلاف.", "Like a file with no date on the cover."],
        why: ["الملف اللي بلا تاريخ ماينفعش يدخل أي تحليل زمني، ولازم يتسمى كناقص.", "A row without a date cannot enter time analysis and must be named as missing."] },
  run: function () {
    var miss = ROWS.filter(function (r) { return !r.updated; });
    return {
      html: figs([[t("بلا تاريخ", "No date"), fmt(miss.length), "", t("من " + fmt(total()), "of " + fmt(total()))],
                  [t("النصيب", "Share"), pct(share(miss.length, total())), "", ""],
                  [t("مثال", "Example"), esc((miss[0] || {}).title ? String(miss[0].title).slice(0, 40) : "—"), "", ""]]),
      f: "missing_date = " + miss.length + " ; share = " + pct(share(miss.length, total())),
      as: t("التاريخ الناقص مش بيتملى بتقدير، وبيتحسب فراغ.", "A missing date is never estimated; it counts as a gap."),
      cn: t(fmt(miss.length) + " مجموعة بلا تاريخ تحديث (" + pct(share(miss.length, total())) + "). دي خارج أي تحليل زمني في البرنامج.",
            fmt(miss.length) + " datasets have no update date (" + pct(share(miss.length, total())) + "). They sit outside every time analysis here.")
    };
  }});

ana({ sec: "qual",
  t: ["الصيغ الغريبة أو غير الموحدة", "Irregular or non-standard format labels"],
  s: ["أسماء صيغ مش من العائلة المعروفة.", "Format labels outside the usual family."],
  ex: { what: ["بيطلع الصيغ اللي مش CSV/JSON/XML/XLSX/PDF/DOC.", "It lists formats outside CSV/JSON/XML/XLSX/PDF/DOC."],
        ana: ["زي ما تلاقي ملفات بامتدادات مش متعارف عليها.", "Like finding files with unfamiliar extensions."],
        why: ["الامتدادات غير الموحدة بتصعّب المعالجة الآلية وتشوش على المستخدم.", "Non-standard extensions complicate automated processing and confuse users."] },
  run: function () {
    var known = ["CSV", "JSON", "XML", "XLSX", "PDF", "DOC", "Word", "XLS"];
    var odd = FMT.filter(function (f) { return known.indexOf(f.ext) < 0; });
    return {
      html: odd.length ? tbl([t("الصيغة", "Format"), t("مجموعات", "Datasets")], odd.map(function (f) { return [esc(f.ext), fmt(f.n)]; }))
        : note(t("كل الامتدادات في اللقطة معروفة.", "Every extension in the snapshot is a known one.")),
      f: "irregular = |{ext : ext ∉ known}| = " + odd.length,
      as: t("الامتداد زي ما كتبته البوابة، وبدون توحيد لحالة الحروف.", "Extensions are as the portal writes them, without case normalisation."),
      cn: t(odd.length ? "في " + fmt(odd.length) + " امتداد غير معتاد، ومجموع المجموعات فيه " + fmt(odd.reduce(function (a, f) { return a + f.n; }, 0)) + ". دي محتاجة توحيد في النشر." : "الامتدادات كلها معروفة، ومفيش مشكلة تسمية.",
            odd.length ? fmt(odd.length) + " irregular extensions cover " + fmt(odd.reduce(function (a, f) { return a + f.n; }, 0)) + " datasets. These need standardising at publication." : "All extensions are known; there is no labelling problem.")
    };
  }});

ana({ sec: "qual",
  t: ["مجموعات بلا أي عداد استخدام", "Datasets with no usage counter at all"],
  s: ["صفوف فيها تحميل ومشاهدة واستدعاء بصفر.", "Rows where downloads, views and API calls are all zero."],
  ex: { what: ["بيعد المجموعات اللي الثلاثة عدادات فيها صفر.", "It counts datasets with all three counters at zero."],
        ana: ["زي منتج على الرف من غير أي باركود حركة.", "Like a shelf item with no movement record at all."],
        why: ["الصفر الثلاثي ممكن يكون مجموعة جديدة، أو مشكلة في تسجيل العدادات.", "A triple zero may be a brand-new dataset or a counter problem."] },
  run: function () {
    var z = ROWS.filter(function (r) { return (r.dl || 0) === 0 && (r.views || 0) === 0 && (r.api || 0) === 0; });
    return {
      html: figs([[t("بلا أي عداد", "No counter at all"), fmt(z.length), "", t("مجموعة", "datasets")],
                  [t("النصيب", "Share"), pct(share(z.length, total())), "", ""],
                  [t("مثال", "Example"), esc((z[0] || {}).title ? String(z[0].title).slice(0, 40) : "—"), "", ""]]),
      f: "zero_all = |{d : dl = views = api = 0}| = " + z.length,
      as: t("الصفر ممكن يكون مجموعة جديدة لسه محدش شافها، ومش بالضرورة عيب في البيانات.", "A zero may be a new dataset nobody has seen yet, not necessarily a data fault."),
      cn: t(fmt(z.length) + " مجموعة (" + pct(share(z.length, total())) + ") بلا أي استخدام مسجل. " +
            (share(z.length, total()) > 10 ? "ده عدد كبير بيستاهل مراجعة: يا إما جديدة، يا إما مش واصلة للمستخدمين." : "العدد محدود، وده طبيعي في كتالوج كبير."),
            fmt(z.length) + " datasets (" + pct(share(z.length, total())) + ") have no recorded use at all. " +
            (share(z.length, total()) > 10 ? "That is a large group worth reviewing: either new, or not reaching users." : "The number is limited, which is normal in a large catalogue."))
    };
  }});

ana({ sec: "qual",
  t: ["العناوين العربية مقابل الإنجليزية", "Arabic against English titles"],
  s: ["لغة عناوين المجموعات في اللقطة.", "The language of dataset titles in the snapshot."],
  ex: { what: ["بيعد العناوين اللي فيها حروف عربية ويقارنها بالإجمالي.", "It counts titles containing Arabic letters and compares with the total."],
        ana: ["زي ما تعد لافتات المحلات بالعربي والإنجليزي في شارع.", "Like counting Arabic and English shop signs on a street."],
        why: ["العنوان بلغة واحدة بيقلل وصول المجموعة للجمهور اللي بيتكلم اللغة التانية.", "A single-language title limits a dataset's reach to the other language audience."] },
  run: function () {
    var ar = ST.arabic_titles || 0, sh = share(ar, total());
    return {
      html: figs([[t("عناوين عربية", "Arabic titles"), fmt(ar), "", pct(sh)],
                  [t("غير عربية", "Non-Arabic"), fmt(total() - ar), "", pct(100 - sh)],
                  [t("الإجمالي", "Total"), fmt(total()), "", ""]]),
      f: "arabic_share = " + fmt(ar) + " / " + fmt(total()) + " = " + pct(sh),
      as: t("المقياس على العنوان بس، ومش على وصف المجموعة أو محتواها.", "The measure covers the title only, not the dataset description or its content."),
      cn: t(pct(sh) + " من العناوين عربية (" + fmt(ar) + " مجموعة). " +
            (sh < 20 ? "ده معناه إن الكتالوج في أغلبه إنجليزي العنوان، وده بيقلل وصول الجمهور العربي." : "ده معناه إن جزء كبير من الكتالوج معنون بالعربي، فالوصول أوسع."),
            pct(sh) + " of titles are in Arabic (" + fmt(ar) + " datasets). " +
            (sh < 20 ? "That means most of the catalogue is titled in English, limiting reach to Arabic readers." : "That means a large share is titled in Arabic, so reach is wider."))
    };
  }});

ana({ sec: "qual",
  t: ["جهات بلا مجموعات", "Publishers with no datasets"],
  s: ["جهات مسجلة على البوابة وما نشرتش.", "Entities registered on the portal that publish nothing."],
  ex: { what: ["بيطلع الجهات اللي عدد مجموعاتها صفر.", "It lists publishers with zero datasets."],
        ana: ["زي ما تلاقي محل مسجل في السوق ومفتحش.", "Like a shop registered in a market that never opened."],
        why: ["الجهة الفاضية بتقول إن المنظومة عندها مساحة نمو في النشر مش في التسجيل.", "An empty publisher shows room to grow in publishing, not in registration."] },
  run: function () {
    var z = ENT.filter(function (e) { return e.n === 0; });
    return {
      html: figs([[t("جهات بلا مجموعات", "Publishers with none"), fmt(z.length), "", t("من " + ENT.length, "of " + ENT.length)],
                  [t("أمثلة", "Examples"), esc((z[0] || {}).name || "—"), "", z.length > 1 ? esc(z[1].name) : ""]]),
      f: "count(n_i = 0) = " + z.length,
      as: t("الجهات دي ظهرت في صفحة الجهات على البوابة، وممكن تكون نشرت بيانات بعد السحب.", "These entities appear on the portal's entities page and may have published after retrieval."),
      cn: t(z.length ? fmt(z.length) + " جهة مسجلة بلا أي مجموعة منشورة. ده بيقول إن القيد على النشر مش على التسجيل." : "كل الجهات المسجلة عندها مجموعات منشورة.",
            z.length ? fmt(z.length) + " registered publishers have no published datasets. The constraint is on publishing, not registration." : "Every registered publisher has published datasets.")
    };
  }});
