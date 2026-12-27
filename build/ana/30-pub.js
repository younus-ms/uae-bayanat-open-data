/* ============================================================================
   Section 3 — publishers
   ========================================================================== */
sec("pub", "الجهات الناشرة", "Publishers");

function entRows() {
  return ENT.map(function (e) {
    var rs = rowsOfEntity(e.name);
    return { name: e.name, n: e.n, dl: sumBy(rs, "dl").sum, views: sumBy(rs, "views").sum, api: sumBy(rs, "api").sum, rows: rs };
  }).sort(function (a, b) { return b.n - a.n; });
}
ana({ sec: "pub",
  t: ["نصيب أعلى 5 جهات", "Share of the top five publishers"],
  s: ["تركيز القمة: كام في المية من الكتالوج في إيد خمس جهات.", "Top concentration: what share of the catalogue five publishers hold."],
  ex: { what: ["بيجمع مجموعات أكبر خمس جهات ويقسمها على إجمالي المحفوظ.",
               "It adds the datasets of the five largest publishers and divides by the stored total."],
        ana: ["زي ما تشوف نصيب أكبر خمس شركات من السوق.",
              "Like seeing the top five companies' share of a market."],
        why: ["لو النصيب عالي، فتنوع البيانات هش: تعطل جهة واحدة بيأثر على نص الكتالوج.",
              "If the share is high, variety is fragile: one publisher stalling affects half the catalogue."] },
  run: function () {
    var e = entRows(), top = e.slice(0, 5), s = top.reduce(function (a, x) { return a + x.n; }, 0);
    return {
      html: figs([[t("مجموعات الخمسة", "Top-five datasets"), fmt(s), "", ""],
                  [t("نصيبهم", "Their share"), pct(share(s, total())), "", t("من المحفوظ", "of stored")],
                  [t("الأولى", "Largest"), esc(top[0].name), "", fmt(top[0].n) + " " + t("مجموعة", "datasets")],
                  [t("باقي الجهات", "Everyone else"), fmt(total() - s), "", fmt(e.length - 5) + " " + t("جهة", "publishers")]]),
      f: "top5 = " + top.map(function (x) { return x.n; }).join(" + ") + " = " + fmt(s) + " ; share = " + pct(share(s, total())),
      as: t("الترتيب بعدد المجموعات في اللقطة، والنصيب من المحفوظ مش من الرقم المعلن.",
            "Ranked by dataset count in the snapshot; the share is of stored rows, not of the published total."),
      cn: t("أكبر خمس جهات بتمسك " + pct(share(s, total())) + " من الكتالوج المحفوظ. " +
            (share(s, total()) > 50 ? "ده يعني إن القمة مسيطرة، والتنوع معتمد على عدد قليل من الجهات." : "ده يعني إن القمة مش مسيطرة، والكتالوج موزع."),
            "The five largest publishers hold " + pct(share(s, total())) + " of the stored catalogue. " +
            (share(s, total()) > 50 ? "That means the top dominates and variety depends on a few publishers." : "That means the top does not dominate and the catalogue is spread."))
    };
  }});

ana({ sec: "pub",
  t: ["الجهة الأكثر استخداماً مش الأكثر نشراً", "Most used is not most published"],
  s: ["مقارنة ترتيب الجهات بعدد المجموعات وبعدد التحميلات.", "Comparing publisher rank by dataset count with rank by downloads."],
  ex: { what: ["بيرتب الجهات مرتين: بعدد المجموعات وبالتحميلات، ويشوف مين بيقفز لفوق.",
               "It ranks publishers twice, by dataset count and by downloads, and sees who jumps."],
        ana: ["زي ما تلاقي متجر صغير عنده صنف واحد بيتباع أكتر من سلسلة كبيرة.",
              "Like a small shop with one item outselling a big chain."],
        why: ["الحجم مش دليل الاستخدام. الجهة اللي عندها بيانات قليلة ومستخدمة كتير بتقول إن المحتوى هو اللي مهم.",
              "Size is not use. A publisher with few but heavily used datasets shows content is what matters."] },
  run: function () {
    var e = entRows();
    var byDl = e.slice().sort(function (a, b) { return b.dl - a.dl; });
    var top = byDl[0];
    var rankN = e.findIndex(function (x) { return x.name === top.name; }) + 1;
    return {
      html: figs([[t("الأكثر تحميلاً", "Most downloaded"), esc(top.name), "", ""],
                  [t("تحميلاتها", "Its downloads"), fmt(top.dl), "", ""],
                  [t("ترتيبها بالعدد", "Rank by count"), fmt(rankN) + " / " + fmt(e.length), "", ""],
                  [t("مجموعاتها", "Its datasets"), fmt(top.n), "", t("من " + fmt(total()), "of " + fmt(total()))]]),
      f: "rank_count(" + esc(top.name) + ") = " + rankN + " ; rank_downloads = 1 ; downloads = " + fmt(top.dl),
      as: t("التحميلات عداد منشور على البوابة وبيتحسب لكل نقرة تنزيل، ومش عدد مستخدمين مختلفين.",
            "Downloads are a counter the portal publishes per download click, not a count of distinct users."),
      cn: t("أكتر جهة تحميلاً هي " + esc(top.name) + " بترتيب " + fmt(rankN) + " بعدد المجموعات. " +
            (rankN > 3 ? "يعني الاستخدام مش تابع للحجم: جهة متوسطة الحجم بتتصدر الاستخدام." : "يعني الحجم والاستخدام متوافقين عند القمة."),
            "The most downloaded publisher is " + esc(top.name) + ", ranked " + fmt(rankN) + " by dataset count. " +
            (rankN > 3 ? "So use does not follow size: a mid-sized publisher leads on use." : "So size and use agree at the top."))
    };
  }});

ana({ sec: "pub",
  t: ["تحميلات لكل مجموعة: أفضل الجهات", "Downloads per dataset: the best publishers"],
  s: ["كفاءة المحتوى: متوسط التحميلات لكل مجموعة لكل جهة.", "Content efficiency: mean downloads per dataset for each publisher."],
  ex: { what: ["بيقسم تحميلات كل جهة على عدد مجموعاتها، ويطلع أعلى الجهات.",
               "It divides each publisher's downloads by its dataset count and lists the highest."],
        ana: ["زي ما تحسب مبيعات كل موظف، مش مبيعات الفرع كله.",
              "Like measuring sales per employee, not per branch."],
        why: ["بيقول مين بياناته بتتشاف فعلاً، بدل مين بينشر أكتر.",
              "It shows whose data is actually used, rather than who publishes most."] },
  run: function () {
    var e = entRows().filter(function (x) { return x.n >= 3; }).map(function (x) { return { name: x.name, r: x.dl / x.n, n: x.n, dl: x.dl }; })
      .sort(function (a, b) { return b.r - a.r; });
    var top = e.slice(0, 5);
    return {
      html: tbl([t("الجهة", "Publisher"), t("مجموعات", "Datasets"), t("تحميلات", "Downloads"), t("لكل مجموعة", "Per dataset")],
        top.map(function (x) { return [esc(x.name), fmt(x.n), fmt(x.dl), fmt(x.r, 1)]; })),
      f: "per_dataset = downloads / datasets ; e.g. " + fmt(top[0].dl) + " / " + fmt(top[0].n) + " = " + fmt(top[0].r, 1),
      as: t("الجهات اللي عندها أقل من 3 مجموعات مستبعدة، لأن القسمة على عدد صغير بتضخم الرقم.",
            "Publishers with fewer than three datasets are excluded, because dividing by a small number inflates the figure."),
      cn: t("أعلى جهة في التحميلات لكل مجموعة هي " + esc(top[0].name) + " بـ" + fmt(top[0].r, 1) + " تحميل لكل مجموعة. " +
            "ده معناه إن المحتوى اللي بتنشره بيتقرا، مش مجرد موجود.",
            "The top publisher by downloads per dataset is " + esc(top[0].name) + " at " + fmt(top[0].r, 1) + " downloads per dataset. " +
            "That means what it publishes gets read, not merely listed.")
    };
  }});

ana({ sec: "pub",
  t: ["الجهات اللي ما بتستخدمش الواجهة البرمجية", "Publishers with no API use"],
  s: ["جهات بياناتها منشورة لكن محدش بيستخدمها برمجياً.", "Publishers whose data nobody pulls programmatically."],
  ex: { what: ["بيجمع استدعاءات الواجهة لكل جهة، ويطلع اللي عندها صفر.",
               "It sums API calls per publisher and lists those at zero."],
        ana: ["زي مكتبة فيها كتب ماحدش بيستعيرها.",
              "Like a library with books nobody borrows."],
        why: ["البيانات اللي مابتتستخدمش برمجياً مش مؤثرة في قرارات آلية، حتى لو موجودة.",
              "Data nobody pulls programmatically does not feed automated decisions, even when it exists."] },
  run: function () {
    var e = entRows();
    var zero = e.filter(function (x) { return x.api === 0; });
    var zs = zero.reduce(function (a, x) { return a + x.n; }, 0);
    return {
      html: figs([[t("جهات بصفر استدعاءات", "Publishers at zero"), fmt(zero.length), "", t("من " + e.length, "of " + e.length)],
                  [t("مجموعاتهم", "Their datasets"), fmt(zs), "", t("من " + fmt(total()), "of " + fmt(total()))],
                  [t("نصيبهم", "Their share"), pct(share(zs, total())), "", ""]]),
      f: "zero_api = " + zero.length + " publishers ; datasets = " + fmt(zs) + " ; share = " + pct(share(zs, total())),
      as: t("عداد الاستدعاءات منشور على البوابة وبيتحسب على مستوى المجموعة، ومش بيقيس جودة البيانات.",
            "The API counter is published by the portal per dataset and does not measure data quality."),
      cn: t(fmt(zero.length) + " جهة عندها صفر استدعاءات برمجية، أي " + pct(share(zs, total())) + " من الكتالوج. " +
            "ده معناه إن جزء من البيانات منشور للقراءة البشرية أكتر منه للاستخدام الآلي.",
            fmt(zero.length) + " publishers have zero API calls, " + pct(share(zs, total())) + " of the catalogue. " +
            "That means part of the data is published for human reading more than for machine use.")
    };
  }});

ana({ sec: "pub",
  t: ["العلاقة بين حجم الجهة واستخدامها", "Size against use"],
  s: ["ارتباط عدد المجموعات بتحميلات الجهة.", "Correlation between dataset count and downloads."],
  ex: { what: ["بيحسب معامل ارتباط بيرسون بين عدد مجموعات كل جهة وإجمالي تحميلاتها.",
               "It computes Pearson's correlation between each publisher's dataset count and total downloads."],
        ana: ["زي ما تسأل: هل المحلات الكبيرة بتبيع أكتر فعلاً؟",
              "Like asking whether bigger shops really sell more."],
        why: ["لو الارتباط ضعيف، فالحجم مش هو اللي بيجيب استخدام، والمحتوى هو العامل.",
              "If the correlation is weak, size is not what brings use; content is."] },
  run: function () {
    var e = entRows().filter(function (x) { return x.n > 0; });
    var r = pearson(e.map(function (x) { return [x.n, x.dl]; }));
    return {
      html: figs([[t("الارتباط", "Correlation"), fmt(r, 2), "", t("بيرسون", "Pearson")],
                  [t("جهات", "Publishers"), fmt(e.length), "", ""],
                  [t("تفسير", "Reading"), r === null ? "—" : Math.abs(r) > 0.6 ? t("قوي", "strong") : Math.abs(r) > 0.3 ? t("متوسط", "moderate") : t("ضعيف", "weak"), "", ""]]),
      f: "r = cov(n, downloads) / (σ_n × σ_downloads) = " + fmt(r, 3),
      as: t("الارتباط بيقيس التزامن ومش السببية: ممكن عامل تالت (زي نوع البيانات) يحرك الاتنين.",
            "Correlation measures co-movement, not causation: a third factor such as data type may drive both."),
      cn: t(r === null ? "البيانات مش كافية لحساب الارتباط." : "الارتباط بين حجم الجهة واستخدامها " + (Math.abs(r) > 0.6 ? "قوي" : Math.abs(r) > 0.3 ? "متوسط" : "ضعيف") + " (" + fmt(r, 2) + "). " +
            (Math.abs(r) > 0.6 ? "الحجم بيرتبط بالاستخدام، فالجهات الكبيرة هي الأكثر استخداماً." : "الحجم مش هو اللي بيحدد الاستخدام، وده معناه إن محتوى البيانات هو العامل الأهم."),
            r === null ? "There is not enough data to compute the correlation." : "The correlation between publisher size and use is " + (Math.abs(r) > 0.6 ? "strong" : Math.abs(r) > 0.3 ? "moderate" : "weak") + " (" + fmt(r, 2) + "). " +
            (Math.abs(r) > 0.6 ? "Size tracks use, so the larger publishers are the most used." : "Size does not determine use, which means the content of the data matters more."))
    };
  }});
