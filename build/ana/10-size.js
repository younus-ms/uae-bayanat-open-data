/* ============================================================================
   Section 1 — size and composition of the catalogue
   ========================================================================== */
sec("size", "حجم الكتالوج وتكوينه", "Catalogue size and composition");

ana({ sec: "size",
  t: ["حجم الكتالوج المعلن مقابل ما في اللقطة", "Published catalogue size against the snapshot"],
  s: ["كم مجموعة بيانات تعرضها البوابة، وكم منها محفوظ هنا.", "How many datasets the portal lists, and how many are stored here."],
  ex: { what: ["بيقارن رقم البوابة الرسمي لعدد مجموعات البيانات بعدد الصفوف المحفوظة في اللقطة، ويحسب نسبة التغطية.",
               "It compares the portal's official dataset count with the rows stored in the snapshot and computes coverage."],
        ana: ["زي ما تعرف عدد كتب المكتبة من كتالوجها، وتعد اللي على الرف فعلاً.",
              "Like knowing a library's catalogue count and then counting what is actually on the shelf."],
        why: ["عشان أي تحليل بعد كده تعرف بالظبط بيمثل الكتالوج كله ولا جزء منه.",
              "So every later analysis is read with the right scope: whole catalogue or part of it."] },
  run: function () {
    var rep = reported(), got = total(), cov = covered();
    return {
      html: figs([[t("معلن", "Published"), fmt(rep), t("مجموعة", "datasets"), t("صفحة البوابة", "portal home")],
                  [t("محفوظ", "Stored"), fmt(got), t("مجموعة", "datasets"), t("اللقطة", "snapshot")],
                  [t("التغطية", "Coverage"), pct(cov), "", t("محفوظ ÷ معلن", "stored ÷ published")]]),
      f: "coverage = " + fmt(got) + " / " + fmt(rep) + " = " + pct(cov),
      as: t("رقم البوابة ثابت وقت السحب؛ لو أضافت البوابة مجموعات بعد السحب، الرقم يتغير.",
            "The portal figure is fixed at retrieval time; if datasets are added later, it moves."),
      cn: t("اللقطة تغطي " + pct(cov) + " من الكتالوج المعلن (" + fmt(got) + " من " + fmt(rep) + "). كل تحليل مبني على الصفوف يقول ذلك في مكانه.",
            "The snapshot covers " + pct(cov) + " of the published catalogue (" + fmt(got) + " of " + fmt(rep) + "). Every row-based analysis says so where it applies.")
    };
  }});

ana({ sec: "size",
  t: ["عدد الجهات الناشرة", "How many publishers"],
  s: ["كام جهة حكومية بتنشر بيانات على البوابة.", "How many government entities publish data on the portal."],
  ex: { what: ["بيعد الجهات المختلفة اللي ظهرت في الكتالوج.", "It counts the distinct publishers that appear in the catalogue."],
        ana: ["زي ما تعد المحلات اللي بتبيع في سوق واحد.",
              "Like counting the shops selling in one market."],
        why: ["عدد الجهات بيقول إذا كانت البيانات جاية من مصدر واحد ولا من منظومة.",
              "The count says whether the data comes from one source or a whole ecosystem."] },
  run: function () {
    var n = ENT.length, rep = META.entities_reported || null;
    return {
      html: figs([[t("جهات في اللقطة", "Publishers in snapshot"), fmt(n), "", t("أسماء مختلفة", "distinct names")],
                  [t("معلن على البوابة", "Published by portal"), rep ? fmt(rep) : "—", "", t("صفحة البوابة", "portal home")],
                  [t("متوسط المجموعات لكل جهة", "Mean datasets per publisher"), fmt(total() / (n || 1), 1), "", t("محفوظ ÷ جهات", "stored ÷ publishers")]]),
      f: "mean = " + fmt(total()) + " / " + fmt(n) + " = " + fmt(total() / (n || 1), 1),
      as: t("الجهة زي ما كتبت اسمها على البوابة، بدون توحيد للأسماء المتشابهة.",
            "Publishers are taken as the portal writes their names, with no merging of similar names."),
      cn: t("الكتالوج موزع على " + fmt(n) + " جهة، بمتوسط " + fmt(total() / (n || 1), 1) + " مجموعة لكل جهة، يعني المنظومة موزعة ومش من مصدر واحد.",
            "The catalogue is spread across " + fmt(n) + " publishers, averaging " + fmt(total() / (n || 1), 1) + " datasets each, so the ecosystem is distributed rather than single-source.")
    };
  }});

ana({ sec: "size",
  t: ["أكبر جهة ناشرة ونصيبها", "The largest publisher and its share"],
  s: ["مين بتنشر أكتر، وكام في المية من الكتالوج.", "Who publishes most, and what share of the catalogue that is."],
  ex: { what: ["بيرتب الجهات بعدد المجموعات ويحسب نصيب الأولى.", "It ranks publishers by dataset count and computes the leader's share."],
        ana: ["زي أكبر تاجر في سوق: نصيبه بيقول إذا كان السوق متوازن ولا تابع له.",
              "Like the biggest trader in a market: their share says whether the market is balanced or dependent on them."],
        why: ["النصيب الكبير معناه إن تنوع البيانات معتمد على جهة واحدة، وده مخاطرة لو توقفت.",
              "A large share means variety depends on one publisher, which is a risk if it stops."] },
  run: function () {
    var e = entCounts(), top = e[0], sh = share(top.n, total());
    return {
      html: figs([[t("الجهة", "Publisher"), esc(top.name), "", ""],
                  [t("مجموعاتها", "Its datasets"), fmt(top.n), "", t("في اللقطة", "in snapshot")],
                  [t("نصيبها", "Its share"), pct(sh), "", t("من المحفوظ", "of stored")],
                  [t("الثانية", "Runner-up"), fmt(e[1] ? e[1].n : 0), "", e[1] ? esc(e[1].name) : "—"]]),
      f: "share = " + fmt(top.n) + " / " + fmt(total()) + " = " + pct(sh),
      as: t("النصيب محسوب من الصفوف المحفوظة، مش من الرقم المعلن للبوابة.",
            "The share is computed from stored rows, not from the portal's published total."),
      cn: t("أكبر جهة هي " + esc(top.name) + " بـ" + fmt(top.n) + " مجموعة، أي " + pct(sh) + " من المحفوظ. " +
            (sh > 25 ? "التركيز عالي، وتنوع الكتالوج معتمد بشكل واضح على جهة واحدة." : "التركيز متوسط، والباقي موزع على جهات أخرى."),
            "The largest publisher is " + esc(top.name) + " with " + fmt(top.n) + " datasets, " + pct(sh) + " of what is stored. " +
            (sh > 25 ? "Concentration is high and catalogue variety clearly depends on one publisher." : "Concentration is moderate, with the rest spread across other publishers."))
    };
  }});

ana({ sec: "size",
  t: ["تركيز النشر: مؤشر هيرفندال", "Publishing concentration: HHI"],
  s: ["مقياس تركيز بين 0 (توزيع كامل) و10,000 (جهة واحدة).", "A concentration measure from 0 (perfectly spread) to 10,000 (one publisher)."],
  ex: { what: ["بيحسب مجموع مربعات نسب الجهات، عشان يشوف إذا كانت السوق موزعة ولا مركزة.",
               "It sums the squares of publisher shares to see whether the field is spread or concentrated."],
        ana: ["زي ما تقيس إذا كان السوق فيه 50 محل صغير ولا 3 محلات كبيرة.",
              "Like measuring whether a market has 50 small shops or 3 big ones."],
        why: ["التركيز العالي معناه إن قرارات قليلة تتحكم في معظم البيانات المتاحة.",
              "High concentration means few decisions control most of the available data."] },
  run: function () {
    var counts = ENT.map(function (e) { return e.n; }), v = hhi(counts);
    var lvl = v === null ? "—" : v < 1500 ? t("منخفض", "low") : v < 2500 ? t("متوسط", "moderate") : t("عالي", "high");
    return {
      html: figs([[t("المؤشر", "HHI"), fmt(v, 0), "", t("مجموع مربعات النسب", "sum of squared shares")],
                  [t("المستوى", "Level"), lvl, "", t("حسب العتبات الشائعة", "common thresholds")],
                  [t("عدد الجهات", "Publishers"), fmt(counts.length), "", ""]]),
      f: "HHI = Σ (share_i × 100)² over " + counts.length + " publishers = " + fmt(v, 0),
      as: t("المؤشر محسوب على عدد المجموعات لكل جهة، مش على حجم البيانات أو استخدامها.",
            "The index uses dataset counts per publisher, not data volume or usage."),
      cn: t("تركيز النشر " + lvl + " (HHI = " + fmt(v, 0) + "). " + (v >= 2500 ? "ده معناه إن كام جهة بيمسكوا معظم الكتالوج." : "ده معناه إن الكتالوج موزع على جهات كتير، ومفيش جهة مسيطرة لوحدها."),
            "Publishing concentration is " + lvl + " (HHI = " + fmt(v, 0) + "). " + (v >= 2500 ? "That means a few publishers hold most of the catalogue." : "That means the catalogue is spread across many publishers with no single dominant one."))
    };
  }});

ana({ sec: "size",
  t: ["كام جهة بتغطي نص الكتالوج", "How many publishers cover half the catalogue"],
  s: ["العدد التراكمي من أعلى جهة لحد ما نوصل 50%.", "The cumulative count from the top publisher until 50% is reached."],
  ex: { what: ["بيرتب الجهات تنازلياً ويجمع النسب لحد ما يعدي النص.",
               "It sorts publishers descending and adds shares until half the catalogue is covered."],
        ana: ["زي ما تسأل: كام عيلة بتمثل نص السكان؟",
              "Like asking how many families make up half the population."],
        why: ["لو العدد صغير، فمعظم البيانات في إيد قليلة، وأي تعطل عندهم بيأثر على الكتالوج كله.",
              "If the number is small, most data sits with few hands, and any interruption there hits the whole catalogue."] },
  run: function () {
    var e = entCounts(), tot = total(), cum = 0, k = 0;
    for (var i = 0; i < e.length; i++) { cum += e[i].n; k++; if (cum >= tot / 2) break; }
    return {
      html: figs([[t("جهات تغطي 50%", "Publishers covering 50%"), fmt(k), "", t("من " + e.length, "of " + e.length)],
                  [t("نصيبهم", "Their share"), pct(share(cum, tot)), "", t("تراكمي", "cumulative")],
                  [t("الباقي", "The rest"), fmt(e.length - k), t("جهة", "publishers"), t("باقي الكتالوج", "rest of catalogue")]]),
      f: "smallest k such that Σ top-k counts ≥ " + fmt(tot) + " / 2 = " + k,
      as: t("الترتيب بعدد المجموعات في اللقطة.", "Ranking by dataset count in the snapshot."),
      cn: t("عدد " + fmt(k) + " جهات فقط (" + pct(share(k, e.length)) + " من الجهات) بتغطي نص الكتالوج. " +
            (k <= e.length / 4 ? "ده تركيز واضح في قمة الهرم." : "ده توزيع معقول، مش مركز في قمة صغيرة."),
            "Only " + fmt(k) + " publishers (" + pct(share(k, e.length)) + " of them) cover half the catalogue. " +
            (k <= e.length / 4 ? "That is clear concentration at the top." : "That is a reasonable spread, not a small top group."))
    };
  }});

ana({ sec: "size",
  t: ["الجهات اللي عندها مجموعة واحدة", "Publishers with a single dataset"],
  s: ["الذيل الطويل: جهات سجلت بياناتها مرة واحدة.", "The long tail: publishers with just one dataset."],
  ex: { what: ["بيعد الجهات اللي عندها مجموعة واحدة بس، ونصيبهم من الكتالوج.",
               "It counts publishers with exactly one dataset and their share of the catalogue."],
        ana: ["زي مكتبة فيها كاتب عنده كتاب واحد وكاتب عنده مية.",
              "Like a library with one author of a single book and another of a hundred."],
        why: ["الذيل الطويل معناه تنوع في المصادر، لكنه كمان معناه بيانات ممكن ما تتحدثش تاني.",
              "A long tail means varied sources, but also data that may never be updated again."] },
  run: function () {
    var one = ENT.filter(function (e) { return e.n === 1; });
    return {
      html: figs([[t("جهات بمجموعة واحدة", "One-dataset publishers"), fmt(one.length), "", t("من " + ENT.length, "of " + ENT.length)],
                  [t("نصيبهم", "Their share"), pct(share(one.length, total())), "", t("من المحفوظ", "of stored")],
                  [t("أمثلة", "Examples"), esc((one[0] || {}).name || "—"), "", one.length > 1 ? esc(one[1].name) : ""]]),
      f: "count(n_i = 1) = " + one.length + " ; share = " + one.length + " / " + fmt(total()) + " = " + pct(share(one.length, total())),
      as: t("العدد من الصفوف المحفوظة، والجهات اللي عندها صفر مجموعات مش داخلة.",
            "Counts come from stored rows; publishers with zero datasets are excluded."),
      cn: t(fmt(one.length) + " جهة عندها مجموعة واحدة بس، أي " + pct(share(one.length, total())) + " من الكتالوج. ده ذيل طويل حقيقي: تنوع في المصادر، وبيانات قليلة الاحتمال تتحدث بانتظام.",
            fmt(one.length) + " publishers have exactly one dataset, " + pct(share(one.length, total())) + " of the catalogue. That is a real long tail: varied sources, with data unlikely to be updated regularly.")
    };
  }});
