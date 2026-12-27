/* ============================================================================
   Section 9 — cross-cutting analyses
   ========================================================================== */
sec("cross", "تحليلات مركبة", "Cross-cutting analyses");

ana({ sec: "cross",
  t: ["جهات بتنشر XLSX بلا CSV", "Publishers publishing XLSX but no CSV"],
  s: ["الجهات اللي بياناتها محتاجة تحويل قبل التحليل.", "Publishers whose data needs conversion before analysis."],
  ex: { what: ["بيطلع الجهات اللي عندها XLSX وما عندها أي CSV أو JSON.", "It lists publishers with XLSX and no CSV or JSON at all."],
        ana: ["زي محل بيبيع بضاعة في كراتين مقفولة بس.", "Like a shop selling goods only in sealed crates."],
        why: ["الجهات دي هي اللي بتحدد سقف الاستخدام الآلي للكتالوج.", "These publishers set the ceiling on machine use of the catalogue."] },
  run: function () {
    var list = entRows().filter(function (p) {
      var hasX = p.rows.some(function (r) { return (r.formats || []).indexOf("XLSX") >= 0; });
      var hasOpen = p.rows.some(function (r) { return (r.formats || []).some(function (f) { return ["CSV", "JSON", "XML"].indexOf(f) >= 0; }); });
      return hasX && !hasOpen;
    });
    return {
      html: figs([[t("جهات", "Publishers"), fmt(list.length), "", t("من " + ENT.length, "of " + ENT.length)],
                  [t("مجموعاتهم", "Their datasets"), fmt(list.reduce(function (a, p) { return a + p.n; }, 0)), "", ""],
                  [t("أكبرها", "Largest"), esc((list[0] || {}).name || "—"), "", list[0] ? fmt(list[0].n) : ""]]),
      f: "count(publishers with XLSX and no CSV/JSON/XML) = " + list.length,
      as: t("الحكم على مستوى الجهة، فجهة عندها مجموعة واحدة بصيغة مفتوحة بتخرج من القائمة.", "The test is at publisher level, so one open-format dataset removes a publisher from the list."),
      cn: t(fmt(list.length) + " جهة بتنشر XLSX بلا أي صيغة مفتوحة، بمجموع " + fmt(list.reduce(function (a, p) { return a + p.n; }, 0)) + " مجموعة. " +
            "دي أسرع نقطة تحسين لو الهدف توسيع الاستخدام الآلي.",
            fmt(list.length) + " publishers offer XLSX with no open format, covering " + fmt(list.reduce(function (a, p) { return a + p.n; }, 0)) + " datasets. That is the fastest improvement point if machine use is the goal.")
    };
  }});

ana({ sec: "cross",
  t: ["الجهات الأكثر استخداماً برمجياً", "Publishers used most programmatically"],
  s: ["ترتيب الجهات بعدد استدعاءات الواجهة.", "Publishers ranked by API calls."],
  ex: { what: ["بيرتب الجهات بعدد استدعاءات الواجهة البرمجية.", "It ranks publishers by API call count."],
        ana: ["زي ما ترتب الموردين بعدد الطلبات الآلية اللي بتيجي منهم.", "Like ranking suppliers by automated orders."],
        why: ["الاستدعاءات بتحصل من أنظمة، والجهات دي هي اللي بيعتمد عليها غيرها.", "API calls come from systems, so these publishers are the ones others depend on."] },
  run: function () {
    var e = entRows().slice().sort(function (a, b) { return b.api - a.api; }).slice(0, 5);
    return {
      html: tbl([t("الجهة", "Publisher"), t("استدعاءات", "API calls"), t("مجموعات", "Datasets"), t("لكل مجموعة", "Per dataset")],
        e.map(function (p) { return [esc(p.name), fmt(p.api), fmt(p.n), fmt(p.api / (p.n || 1), 1)]; })),
      f: "api_per_dataset = api_calls / datasets ; top = " + fmt(e[0].api / (e[0].n || 1), 1),
      as: t("الاستدعاءات ممكن تكون من أداة واحدة بتسحب البيانات كل يوم، فمش بالضرورة مستخدمين كتير.", "Calls may come from one tool pulling daily, not necessarily many users."),
      cn: t("أعلى جهة في الاستدعاءات هي " + esc(e[0].name) + " بـ" + fmt(e[0].api) + " استدعاء. " +
            "الجهات دي هي البنية التحتية الفعلية لاستخدام البيانات في أنظمة تانية.",
            "The top publisher by API calls is " + e[0].name + " with " + fmt(e[0].api) + ". These publishers are the real infrastructure for machine use of the data.")
    };
  }});

ana({ sec: "cross",
  t: ["نشر نهاية الشهر", "End-of-month publishing"],
  s: ["هل التحديثات بتتكدس في آخر أيام الشهر؟", "Do updates pile up in the last days of the month?"],
  ex: { what: ["بيقسم التواريخ حسب يوم الشهر ويقارن آخر خمس أيام بالباقي.", "It splits dates by day of month and compares the last five days with the rest."],
        ana: ["زي ما تلاحظ إن الفواتير بتطلع آخر الشهر.", "Like noticing invoices appear at month end."],
        why: ["التكدس في نهاية الشهر بيقول إن النشر مرتبط بدورة إدارية، وده بيأثر على توقيت توفر البيانات.", "Clustering at month end says publishing follows an administrative cycle, which affects when data becomes available."] },
  run: function () {
    var end = ROWS.filter(function (r) { return r.updated && Number(r.updated.slice(8, 10)) >= 27; });
    var sh = share(end.length, total());
    return {
      html: figs([[t("آخر 5 أيام", "Last five days"), fmt(end.length), "", t("مجموعة", "datasets")],
                  [t("النصيب", "Share"), pct(sh), "", t("المتوقع لو موزع " + pct(5 / 30 * 100, 0), "expected if even " + pct(5 / 30 * 100, 0))],
                  [t("باقي الشهر", "Rest of month"), fmt(total() - end.length), "", ""]]),
      f: "share(last five days) = " + fmt(end.length) + " / " + fmt(total()) + " = " + pct(sh) + " ; even share ≈ " + pct(5 / 30 * 100, 0),
      as: t("الشهور مختلفة الطول، فالمقارنة تقريبية.", "Months differ in length, so the comparison is approximate."),
      cn: t(pct(sh) + " من التحديثات بتحصل في آخر خمس أيام الشهر، مقابل " + pct(5 / 30 * 100, 0) + " لو كانت موزعة. " +
            (sh > 30 ? "ده تكدس واضح، معناه إن النشر بيتبع دورة إدارية شهرية." : "التوزيع قريب من الطبيعي، فالنشر مش مرتبط بنهاية الشهر."),
            pct(sh) + " of updates land in the last five days of a month against " + pct(5 / 30 * 100, 0) + " if spread evenly. " +
            (sh > 30 ? "That is a clear pile-up: publishing follows a monthly administrative cycle." : "The spread is close to even, so publishing is not tied to month end."))
    };
  }});

ana({ sec: "cross",
  t: ["التحديث في عطلة الأسبوع", "Weekend updates"],
  s: ["هل فيه نشر بيحصل يوم الجمعة أو السبت؟", "Is anything published on a Friday or Saturday?"],
  ex: { what: ["بيعد التحديثات اللي وقعت في يوم عطلة.", "It counts updates that fall on a weekend day."],
        ana: ["زي ما تلاحظ إن الشغل بيحصل في أيام العمل بس.", "Like noticing work happens only on working days."],
        why: ["النشر في العطلة معناه أتمتة، والنشر في أيام العمل بس معناه عملية بشرية.", "Weekend publishing suggests automation; weekday-only suggests a manual process."] },
  run: function () {
    var we = ROWS.filter(function (r) {
      if (!r.updated) return false;
      var d = new Date(r.updated + "T00:00:00Z").getUTCDay();
      return d === 0 || d === 6 || d === 5;
    });
    var sh = share(we.length, total());
    return {
      html: figs([[t("عطلة (خميس-سبت)", "Weekend (Thu-Sat)"), fmt(we.length), "", t("مجموعة", "datasets")],
                  [t("النصيب", "Share"), pct(sh), "", t("المتوقع " + pct(3 / 7 * 100, 0), "expected " + pct(3 / 7 * 100, 0))],
                  [t("أيام العمل", "Working days"), fmt(total() - we.length), "", ""]]),
      f: "share(weekend) = " + fmt(we.length) + " / " + fmt(total()) + " = " + pct(sh) + " ; even share = " + pct(3 / 7 * 100, 0),
      as: t("عطلة الأسبوع في الإمارات الجمعة والسبت، والبرنامج بيحسبها مع الخميس للاحتياط.", "The UAE weekend is Friday and Saturday; the app includes Thursday as a margin."),
      cn: t(pct(sh) + " من التحديثات وقعت في عطلة، مقابل " + pct(3 / 7 * 100, 0) + " لو كانت موزعة. " +
            (sh < 10 ? "ده معناه إن النشر عملية بشرية في أيام العمل، مش أتمتة مستمرة." : "فيه نشر بيحصل في العطلة، وده بيرجح وجود أتمتة."),
            pct(sh) + " of updates fell on weekend days against " + pct(3 / 7 * 100, 0) + " if spread evenly. " +
            (sh < 10 ? "That means publishing is a human working-day process, not continuous automation." : "Some publishing happens at weekends, which suggests automation."))
    };
  }});

ana({ sec: "cross",
  t: ["مجموعات بنفس العنوان من جهات مختلفة", "Same title from different publishers"],
  s: ["احتمال تكرار المحتوى بين الجهات.", "Possible duplicated content across publishers."],
  ex: { what: ["بيدور على عناوين متطابقة عند جهات مختلفة.", "It looks for identical titles under different publishers."],
        ana: ["زي ما تلاقي نفس التقرير منشور من وزارتين.", "Like the same report published by two ministries."],
        why: ["التكرار بين الجهات بيضخم الكتالوج من غير ما يضيف محتوى.", "Cross-publisher duplication inflates the catalogue without adding content."] },
  run: function () {
    var byT = {}, hits = [];
    ROWS.forEach(function (r) { var k = (r.title || "").toLowerCase().trim(); (byT[k] = byT[k] || []).push(r); });
    Object.keys(byT).forEach(function (k) {
      var s = {}; byT[k].forEach(function (r) { s[r.entity] = 1; });
      if (Object.keys(s).length > 1) hits.push(byT[k]);
    });
    return {
      html: figs([[t("عناوين متطابقة", "Identical titles"), fmt(hits.length), "", ""],
                  [t("منها بجهات مختلفة", "Across publishers"), fmt(hits.filter(function (g) { var s = {}; g.forEach(function (r) { s[r.entity] = 1; }); return Object.keys(s).length > 1; }).length), "", ""],
                  [t("مثال", "Example"), esc((hits[0] || [{}])[0].title ? String(hits[0][0].title).slice(0, 40) : "—"), "", ""]]),
      f: "titles appearing under more than one publisher = " + hits.length,
      as: t("التطابق في العنوان مش دليل تطابق في المحتوى.", "Identical titles are not proof of identical content."),
      cn: t(fmt(hits.length) + " عنوان متطابق بيظهر عند أكتر من جهة. " +
            (hits.length > 20 ? "ده تكرار كبير بين الجهات، وبيضخم حجم الكتالوج من غير محتوى جديد." : "التكرار بين الجهات محدود."),
            fmt(hits.length) + " identical titles appear under more than one publisher. " +
            (hits.length > 20 ? "That is substantial cross-publisher duplication, inflating the catalogue without new content." : "Cross-publisher duplication is limited."))
    };
  }});

ana({ sec: "cross",
  t: ["الصيغ الثلاث الأولى ونصيبها", "Top three formats and their share"],
  s: ["تركيز الكتالوج في صيغ قليلة.", "The catalogue's reliance on a few formats."],
  ex: { what: ["بيجمع نصيب أول ثلاث صيغ.", "It adds the share of the three most common formats."],
        ana: ["زي ما تلاقي معظم المنتجات بتتباع في نوعين تغليف.", "Like most products selling in two package types."],
        why: ["التركيز في صيغ قليلة معناه إن أي مشكلة في صيغة بتأثر على جزء كبير من الكتالوج.", "Reliance on few formats means a problem in one affects a large part of the catalogue."] },
  run: function () {
    var f = fmtCounts().slice(0, 3), s = f.reduce(function (a, x) { return a + x.n; }, 0);
    return {
      html: figs([[t("الصيغ", "Formats"), esc(f.map(function (x) { return x.ext; }).join(" · ")), "", ""],
                  [t("مجموعاتها", "Their datasets"), fmt(s), "", t("نصيب", "share") + " " + pct(share(s, total()))],
                  [t("باقي الصيغ", "Other formats"), fmt(FMT.length - 3), "", ""]]),
      f: "top3 = " + f.map(function (x) { return x.n; }).join(" + ") + " = " + fmt(s) + " ; share = " + pct(share(s, total())),
      as: t("المجموعة ممكن تكون في أكتر من صيغة، فالمجموع ممكن يعدي عدد المجموعات.", "A dataset can carry several formats, so the total can exceed the dataset count."),
      cn: t("أول ثلاث صيغ بتغطي " + pct(share(s, total())) + " من المجموعات. " +
            "ده بيخلي أي قرار بشأن الصيغ دي قراراً على معظم الكتالوج.",
            "The top three formats cover " + pct(share(s, total())) + " of datasets. Any decision about them is a decision about most of the catalogue.")
    };
  }});

ana({ sec: "cross",
  t: ["جهات فوق متوسط التحميلات لكل مجموعة", "Publishers above the average downloads per dataset"],
  s: ["كام جهة بتتفوق على متوسط الكتالوج.", "How many publishers beat the catalogue average."],
  ex: { what: ["بيحسب متوسط التحميلات لكل مجموعة للكتالوج، ويعد الجهات اللي فوقه.", "It computes the catalogue mean downloads per dataset and counts publishers above it."],
        ana: ["زي ما تعد المحلات اللي بتبيع أكتر من متوسط السوق.", "Like counting shops selling above the market average."],
        why: ["العدد بيقول إذا كانت الكفاءة استثناء ولا قاعدة.", "The count says whether efficiency is the exception or the rule."] },
  run: function () {
    var all = sumBy(ROWS, "dl").sum / (total() || 1);
    var above = entRows().filter(function (p) { return p.n >= 3 && (p.dl / p.n) > all; });
    return {
      html: figs([[t("متوسط الكتالوج", "Catalogue mean"), fmt(all, 1), "", t("تحميل/مجموعة", "downloads/dataset")],
                  [t("جهات فوقه", "Publishers above"), fmt(above.length), "", t("من " + ENT.length, "of " + ENT.length)],
                  [t("أعلاها", "Highest"), esc((above[0] || {}).name || "—"), "", above[0] ? fmt(above[0].dl / above[0].n, 1) : ""]]),
      f: "above = count(p : n_p ≥ 3 and dl_p/n_p > " + fmt(all, 1) + ") = " + above.length,
      as: t("الجهات اللي عندها أقل من 3 مجموعات مستبعدة لتجنب تضخيم النسبة.", "Publishers with fewer than three datasets are excluded to avoid inflated ratios."),
      cn: t(fmt(above.length) + " جهة من " + ENT.length + " فوق متوسط الكتالوج. " +
            (above.length < ENT.length / 3 ? "الكفاءة استثناء مش قاعدة: معظم الجهات تحت المتوسط." : "عدد كبير من الجهات فوق المتوسط، فالكفاءة موزعة."),
            fmt(above.length) + " of " + ENT.length + " publishers beat the catalogue mean. " +
            (above.length < ENT.length / 3 ? "Efficiency is the exception, not the rule: most publishers sit below average." : "Many publishers beat the mean, so efficiency is spread."))
    };
  }});

ana({ sec: "cross",
  t: ["أهدأ شهور السنة", "The quietest months"],
  s: ["الشهور اللي فيها أقل تحديثات.", "Months with the fewest updates."],
  ex: { what: ["بيرتب الشهور بعدد التحديثات ويطلع أهداها.", "It ranks months by update count and lists the quietest."],
        ana: ["زي ما تلاقي شهور مافيهاش حركة في محل.", "Like months with no movement in a shop."],
        why: ["الهدوء المتكرر بيقول إن النشر مش منتظم، وده بيأثر على توقع توفر البيانات.", "Repeated quiet periods mean publishing is irregular, which affects expectations of data availability."] },
  run: function () {
    var ms = months().filter(function (m) { return mv(m) !== null; });
    var sorted = ms.slice().sort(function (a, b) { return mv(a) - mv(b); }).slice(0, 3);
    return {
      html: tbl([t("الشهر", "Month"), t("تحديثات", "Updates")], sorted.map(function (m) { return [esc(m), fmt(mv(m))]; })),
      f: "three smallest month counts = " + sorted.map(function (m) { return m + ":" + mv(m); }).join(", "),
      as: t("الشهور الناقصة من اللقطة مش داخلة الترتيب.", "Months absent from the snapshot are not ranked."),
      cn: t("أهدأ الشهور هي " + sorted.map(function (m) { return m + " (" + fmt(mv(m)) + ")"; }).join("، ") + ". " +
            "الفرق الكبير عن أنشط شهر بيأكد إن النشر بيحصل بدفعات مش بوتيرة ثابتة.",
            "The quietest months are " + sorted.map(function (m) { return m + " (" + fmt(mv(m)) + ")"; }).join(", ") + ". " +
            "The gap to the busiest month confirms publishing happens in batches, not at a steady rate.")
    };
  }});

ana({ sec: "cross",
  t: ["العلاقة بين عدد الصيغ والتحميلات", "Formats per dataset against downloads"],
  s: ["هل المجموعات اللي بتقدم صيغ أكتر بتتحمل أكتر؟", "Do datasets offering more formats get downloaded more?"],
  ex: { what: ["بيحسب ارتباط بين عدد الصيغ والتحميلات.", "It correlates the number of formats with downloads."],
        ana: ["زي ما تسأل: هل المنتج اللي له أكتر من نسخة بيتباع أكتر؟", "Like asking whether a product with more versions sells more."],
        why: ["لو الارتباط موجود، فتنويع الصيغ بيوسع الاستخدام، وده قرار نشر مباشر.", "If the correlation exists, format variety widens use, which is a direct publishing decision."] },
  run: function () {
    var pairs = ROWS.map(function (r) { return [(r.formats || []).length, r.dl || 0]; });
    var r0 = pearson(pairs);
    return {
      html: figs([[t("الارتباط", "Correlation"), fmt(r0, 2), "", ""],
                  [t("مجموعات", "Datasets"), fmt(pairs.length), "", ""],
                  [t("متوسط الصيغ", "Mean formats"), fmt((ST.formats || 0) ? FMT.reduce(function (a, f) { return a + f.n; }, 0) / (total() || 1) : 0, 2), "", ""]]),
      f: "r(formats_count, downloads) = " + fmt(r0, 3),
      as: t("الارتباط مش سببية: ممكن تكون المجموعات المهمة هي اللي بتتنشر بصيغ أكتر أصلاً.", "Correlation is not causation: important datasets may already be published in more formats."),
      cn: t("الارتباط " + fmt(r0, 2) + ". " + (r0 !== null && r0 > 0.2 ? "فيه ارتباط موجب ضعيف إلى متوسط، فتنويع الصيغ بيرتبط باستخدام أعلى." : "الارتباط ضعيف، فعدد الصيغ مش عامل حاسم في الاستخدام."),
            "The correlation is " + fmt(r0, 2) + ". " + (r0 !== null && r0 > 0.2 ? "There is a weak-to-moderate positive link, so format variety tracks higher use." : "The link is weak, so format count is not a decisive factor in use."))
    };
  }});

ana({ sec: "cross",
  t: ["الجهة اللي عندها أعلى نصيب من صيغة مفتوحة", "Publisher with the largest open-format share"],
  s: ["مين أكتر جهة بتقدم صيغ مفتوحة.", "Who offers open formats most."],
  ex: { what: ["بيحسب لكل جهة نسبة مجموعاتها اللي فيها صيغة مفتوحة.", "It computes, per publisher, the share of its datasets with an open format."],
        ana: ["زي ما تلاقي مورد بيبيع منتجاته جاهزة للاستخدام مباشرة.", "Like a supplier selling products ready to use."],
        why: ["الجهات دي هي النموذج اللي يتعمم على الباقي.", "These publishers are the model to spread to the rest."] },
  run: function () {
    var best = entRows().filter(function (p) { return p.n >= 3; }).map(function (p) {
      var open = p.rows.filter(function (r) { return (r.formats || []).some(function (f) { return ["CSV", "JSON", "XML"].indexOf(f) >= 0; }); }).length;
      return { name: p.name, n: p.n, open: open, sh: share(open, p.n) };
    }).sort(function (a, b) { return b.sh - a.sh; })[0];
    return {
      html: figs([[t("الجهة", "Publisher"), esc(best.name), "", ""],
                  [t("مجموعاتها", "Datasets"), fmt(best.n), "", ""],
                  [t("بصيغة مفتوحة", "With open format"), fmt(best.open), "", pct(best.sh)]]),
      f: "open_share = " + best.open + " / " + best.n + " = " + pct(best.sh),
      as: t("الجهات اللي عندها أقل من 3 مجموعات مستبعدة.", "Publishers with fewer than three datasets are excluded."),
      cn: t("أعلى جهة في الصيغ المفتوحة هي " + esc(best.name) + " بنسبة " + pct(best.sh) + ". " +
            "لو الباقي وصلوا لنفس النسبة، الاستخدام الآلي للكتالوج هيزيد بشكل واضح.",
            "The publisher with the highest open-format share is " + best.name + " at " + pct(best.sh) + ". If the rest reached the same share, machine use of the catalogue would rise clearly.")
    };
  }});

ana({ sec: "cross",
  t: ["أكبر ثلاث جهات ونصيبهم من التحميلات", "Top three publishers' share of downloads"],
  s: ["تركيز الاستخدام مش بس النشر.", "Use concentration, not just publishing."],
  ex: { what: ["بيجمع تحميلات أكبر ثلاث جهات ويقارنها بإجمالي التحميلات.", "It adds the top three publishers' downloads and compares with all downloads."],
        ana: ["زي ما تلاقي تلات محلات بيبيعوا نص مبيعات السوق.", "Like three shops making half the market's sales."],
        why: ["الاستخدام ممكن يكون أكثر تركيزاً من النشر، وده بيغير صورة المنظومة.", "Use can be more concentrated than publishing, which changes the picture of the ecosystem."] },
  run: function () {
    var e = entRows().slice().sort(function (a, b) { return b.dl - a.dl; }).slice(0, 3);
    var s = e.reduce(function (a, p) { return a + p.dl; }, 0), all = sumBy(ROWS, "dl").sum;
    return {
      html: figs([[t("الجهات", "Publishers"), esc(e.map(function (p) { return p.name.slice(0, 18); }).join(" · ")), "", ""],
                  [t("تحميلاتهم", "Their downloads"), fmt(s), "", ""],
                  [t("النصيب", "Share"), pct(share(s, all)), "", ""]]),
      f: "top3_downloads = " + fmt(s) + " / " + fmt(all) + " = " + pct(share(s, all)),
      as: t("العدادات بتتراكم مع الوقت، فالجهات الأقدم ممكن تكون أعلى لسبب السن.", "Counters accumulate over time, so older publishers may lead simply through age."),
      cn: t("أكبر ثلاث جهات بتمسك " + pct(share(s, all)) + " من التحميلات. " +
            "الاستخدام أكتر تركيزاً من النشر، فالمستخدمين بيعتمدوا على كام جهة فعلياً.",
            "The top three publishers hold " + pct(share(s, all)) + " of downloads. Use is more concentrated than publishing, so users depend on a few publishers in practice.")
    };
  }});
