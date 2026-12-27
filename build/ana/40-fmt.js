/* ============================================================================
   Section 4 — formats
   ========================================================================== */
sec("fmt", "الصيغ والملفات", "Formats and files");

function fmtTop(n) { return fmtCounts().slice(0, n || 99); }
ana({ sec: "fmt",
  t: ["توزيع الصيغ", "Format mix"],
  s: ["كام مجموعة بتتوفر بكل صيغة ملف.", "How many datasets come in each file format."],
  ex: { what: ["بيعد لكل صيغة عدد المجموعات اللي بتقدمها.", "It counts, per format, the datasets that offer it."],
        ana: ["زي ما تعد الكتب المتوفرة ورقياً وإلكترونياً وصوتياً.",
              "Like counting books available in print, digital and audio."],
        why: ["الصيغة بتحدد إذا كانت البيانات قابلة للاستخدام الآلي ولا للقراءة بس.",
              "The format decides whether the data is machine-usable or only readable."] },
  run: function () {
    var f = fmtTop();
    return {
      html: tbl([t("الصيغة", "Format"), t("مجموعات", "Datasets"), t("النصيب", "Share")],
        f.map(function (x) { return [esc(x.ext), fmt(x.n), pct(share(x.n, total()))]; })),
      f: "share(ext) = count(datasets offering ext) / " + fmt(total()),
      as: t("المجموعة ممكن تقدم أكتر من صيغة، فمجموع النسب بيعدي 100%.",
            "A dataset may offer more than one format, so the shares sum past 100%."),
      cn: t("أكثر صيغة هي " + f[0].ext + " في " + fmt(f[0].n) + " مجموعة (" + pct(share(f[0].n, total())) + "). " +
            (f[0].ext === "CSV" || f[0].ext === "JSON" ? "ده يعني إن الكتالوج ميسّر للاستخدام الآلي." : "ده يعني إن الكتالوج في أغلبه ملفات جداول محتاجة خطوة تحويل قبل الاستخدام الآلي."),
            "The most common format is " + f[0].ext + " in " + fmt(f[0].n) + " datasets (" + pct(share(f[0].n, total())) + "). " +
            (f[0].ext === "CSV" || f[0].ext === "JSON" ? "That means the catalogue is machine-friendly." : "That means most of the catalogue is spreadsheet files that need a conversion step before machine use."))
    };
  }});

ana({ sec: "fmt",
  t: ["نصيب الصيغ المفتوحة (CSV/JSON/XML)", "Share of open formats (CSV/JSON/XML)"],
  s: ["كام مجموعة بتقدم صيغة مقروءة آلياً.", "How many datasets offer a machine-readable format."],
  ex: { what: ["بيعد المجموعات اللي فيها CSV أو JSON أو XML على الأقل.",
               "It counts datasets offering at least one of CSV, JSON or XML."],
        ana: ["زي ما تسأل: كام ملف ينفع تفتحه بأي برنامج من غير ترخيص؟",
              "Like asking how many files open in any program without a licence."],
        why: ["الصيغ دي هي اللي بتخلي البيانات قابلة للتحليل الآلي والربط بأنظمة تانية.",
              "These formats are what make data analysable and connectable to other systems."] },
  run: function () {
    var open = ROWS.filter(function (r) { return (r.formats || []).some(function (f) { return ["CSV", "JSON", "XML"].indexOf(f) >= 0; }); });
    var sh = share(open.length, total());
    return {
      html: figs([[t("مجموعات بصيغة مفتوحة", "Datasets with an open format"), fmt(open.length), "", t("من " + fmt(total()), "of " + fmt(total()))],
                  [t("النصيب", "Share"), pct(sh), "", ""],
                  [t("بلا صيغة مفتوحة", "Without one"), fmt(total() - open.length), "", ""]]),
      f: "open = |{d : formats(d) ∩ {CSV,JSON,XML} ≠ ∅}| = " + fmt(open.length) + " ; share = " + pct(sh),
      as: t("الصيغة المفتوحة مش معناها إن المحتوى منظم أو موثق.",
            "An open format does not mean the content is tidy or documented."),
      cn: t(pct(sh) + " من الكتالوج بيتقدم بصيغة مفتوحة (" + fmt(open.length) + " مجموعة). " +
            (sh > 50 ? "أغلب الكتالوج قابل للاستخدام الآلي." : "أقل من النص قابل للاستخدام الآلي مباشرة، والباقي محتاج خطوة تحويل."),
            pct(sh) + " of the catalogue offers an open format (" + fmt(open.length) + " datasets). " +
            (sh > 50 ? "Most of the catalogue is machine-usable." : "Less than half is directly machine-usable; the rest needs a conversion step."))
    };
  }});

ana({ sec: "fmt",
  t: ["مجموعات بصيغة واحدة بس", "Single-format datasets"],
  s: ["اللي معندهاش بديل لو الصيغة ما اشتغلتش.", "Datasets with no fallback if the format fails."],
  ex: { what: ["بيعد المجموعات اللي بتقدم صيغة واحدة، ويحسب نصيبها.",
               "It counts datasets offering exactly one format and computes their share."],
        ana: ["زي وثيقة متوفرة بصيغة واحدة بس: لو مش عندك البرنامج، مفيش بديل.",
              "Like a document in one format only: without that program there is no fallback."],
        why: ["الصيغة الواحدة مخاطرة استخدام: أي مشكلة في الصيغة بتخلي البيانات مش قابلة للاستخدام.",
              "A single format is a usage risk: any problem with it makes the data unusable."] },
  run: function () {
    var one = ROWS.filter(function (r) { return (r.formats || []).length === 1; });
    var sh = share(one.length, total());
    return {
      html: figs([[t("صيغة واحدة", "One format"), fmt(one.length), "", t("مجموعة", "datasets")],
                  [t("النصيب", "Share"), pct(sh), "", ""],
                  [t("أكثر صيغة مفردة", "Most common single format"), (function () {
                    var c = {}; one.forEach(function (r) { c[r.formats[0]] = (c[r.formats[0]] || 0) + 1; });
                    var k = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0];
                    return k ? esc(k) + " (" + fmt(c[k]) + ")" : "—";
                  })(), "", ""]]),
      f: "single = |{d : |formats(d)| = 1}| = " + fmt(one.length) + " ; share = " + pct(sh),
      as: t("العدد من الصفوف المحفوظة، والصيغ زي ما كتبتها البوابة.",
            "Counts come from stored rows, with formats as the portal writes them."),
      cn: t(pct(sh) + " من المجموعات بتقدم صيغة واحدة بس (" + fmt(one.length) + " مجموعة). " +
            (sh > 40 ? "ده معناه إن جزء كبير من الكتالوج معتمد على صيغة واحدة، وأي مشكلة فيها بتوقف الاستخدام." : "معظم المجموعات بتقدم أكتر من صيغة، ففي بديل لو صيغة ما اشتغلتش."),
            pct(sh) + " of datasets offer a single format (" + fmt(one.length) + "). " +
            (sh > 40 ? "That means a large part of the catalogue depends on one format, and any problem with it stops use." : "Most datasets offer more than one format, so there is a fallback."))
    };
  }});

ana({ sec: "fmt",
  t: ["مجموعات فيها CSV", "Datasets that include CSV"],
  s: ["الصيغة الأسهل للتحليل السريع.", "The easiest format for quick analysis."],
  ex: { what: ["بيعد المجموعات اللي بتقدم CSV، ويقارنها بالكتالوج كله.",
               "It counts datasets that include CSV and compares them with the whole catalogue."],
        ana: ["زي ما تسأل: كام ملف ينفع تفتحه في أي برنامج جداول من غير تحويل؟",
              "Like asking how many files open in any spreadsheet program without conversion."],
        why: ["CSV هو أقل صيغة بتطلب أدوات، فوجوده بيوسع عدد اللي يقدروا يستخدموا البيانات.",
              "CSV needs the fewest tools, so its presence widens who can use the data."] },
  run: function () {
    var c = ROWS.filter(function (r) { return (r.formats || []).indexOf("CSV") >= 0; });
    var sh = share(c.length, total());
    return {
      html: figs([[t("فيها CSV", "Includes CSV"), fmt(c.length), "", ""],
                  [t("النصيب", "Share"), pct(sh), "", ""],
                  [t("بلا CSV", "Without CSV"), fmt(total() - c.length), "", ""]]),
      f: "csv = |{d : CSV ∈ formats(d)}| = " + fmt(c.length) + " ; share = " + pct(sh),
      as: t("وجود CSV مش معناه إن الملف نظيف أو موثق.", "Having CSV does not mean the file is clean or documented."),
      cn: t(pct(sh) + " من الكتالوج فيه CSV (" + fmt(c.length) + " مجموعة). " +
            (sh > 25 ? "ده بيوسع دائرة المستخدمين اللي مش عندهم أدوات متخصصة." : "ده معناه إن معظم البيانات محتاجة أدوات جداول أو تحويل قبل التحليل."),
            pct(sh) + " of the catalogue includes CSV (" + fmt(c.length) + " datasets). " +
            (sh > 25 ? "That widens the audience beyond people with specialised tools." : "That means most data needs spreadsheet tools or conversion before analysis."))
    };
  }});

ana({ sec: "fmt",
  t: ["صيغ قديمة أو مغلقة", "Legacy or closed formats"],
  s: ["ملفات PDF وDOC بين البيانات: للقراءة مش للتحليل.", "PDF and DOC files among the data: readable, not analysable."],
  ex: { what: ["بيعد المجموعات اللي بتقدم PDF أو DOC، ويحسب نصيبها.",
               "It counts datasets offering PDF or DOC and computes their share."],
        ana: ["زي تقرير مطبوع: تقدر تقرا منه، لكن مش تقدر تحسب عليه.",
              "Like a printed report: you can read it, but you cannot compute on it."],
        why: ["البيانات في PDF مش بيانات قابلة للتحليل، ووجودها بيقلل القيمة المفتوحة للمجموعة.",
              "Data in PDF is not analysable data, and its presence lowers the dataset's open value."] },
  run: function () {
    var p = ROWS.filter(function (r) { return (r.formats || []).some(function (f) { return f === "PDF" || f === "DOC" || f === "Word"; }); });
    var sh = share(p.length, total());
    return {
      html: figs([[t("فيها PDF/DOC", "With PDF/DOC"), fmt(p.length), "", ""],
                  [t("النصيب", "Share"), pct(sh), "", ""],
                  [t("منها بلا صيغة مفتوحة", "Of those, no open format"), fmt(p.filter(function (r) { return !(r.formats || []).some(function (f) { return ["CSV", "JSON", "XML", "XLSX"].indexOf(f) >= 0; }); }).length), "", ""]]),
      f: "pdf = |{d : formats(d) ∩ {PDF,DOC,Word} ≠ ∅}| = " + fmt(p.length) + " ; share = " + pct(sh),
      as: t("الملف المرفق بصيغة PDF ممكن يكون ملحق تقرير مش البيانات نفسها.",
            "A PDF attachment may be a report annex rather than the data itself."),
      cn: t(fmt(p.length) + " مجموعة (" + pct(sh) + ") فيها PDF أو DOC. " +
            "الجزء اللي منها بلا أي صيغة قابلة للتحليل هو بيانات للقراءة بس، ومش ممكن تُحسب.",
            fmt(p.length) + " datasets (" + pct(sh) + ") include PDF or DOC. " +
            "The part with no analysable format is read-only data that cannot be computed on.")
    };
  }});

ana({ sec: "fmt",
  t: ["متوسط عدد الصيغ لكل مجموعة", "Mean formats per dataset"],
  s: ["كام صيغة بتقدمها المجموعة في المتوسط.", "How many formats a dataset offers on average."],
  ex: { what: ["بيقسم إجمالي الصيغ على عدد المجموعات.", "It divides total formats by dataset count."],
        ana: ["زي متوسط عدد اللغات اللي بيقدمها كتاب واحد.",
              "Like the average number of languages one book is available in."],
        why: ["المتوسط بيقول إذا كانت البوابة بتشجع صيغ متعددة ولا صيغة واحدة.",
              "The average says whether the portal encourages multiple formats or just one."] },
  run: function () {
    var tot = 0; ROWS.forEach(function (r) { tot += (r.formats || []).length; });
    var mean = tot / (ROWS.length || 1);
    return {
      html: figs([[t("إجمالي الصيغ", "Total formats"), fmt(tot), "", ""],
                  [t("المجموعات", "Datasets"), fmt(ROWS.length), "", ""],
                  [t("المتوسط", "Mean"), fmt(mean, 2), t("صيغة/مجموعة", "formats/dataset"), ""]]),
      f: "mean = " + fmt(tot) + " / " + fmt(ROWS.length) + " = " + fmt(mean, 2),
      as: t("المجموعة اللي بتقدم نفس الصيغة مرتين بتتحسب مرة واحدة في اللقطة.",
            "A dataset offering the same format twice counts once in the snapshot."),
      cn: t("المجموعة بتقدم " + fmt(mean, 2) + " صيغة في المتوسط. " +
            (mean > 1.5 ? "ده يعني إن البوابة بتشجع نشر أكثر من صيغة، وده بيوسع الاستخدام." : "ده يعني إن معظم المجموعات بتقدم صيغة واحدة، والبدائل قليلة."),
            "A dataset offers " + fmt(mean, 2) + " formats on average. " +
            (mean > 1.5 ? "That means the portal encourages more than one format, which widens use." : "That means most datasets offer one format, with few alternatives."))
    };
  }});
