/* ============================================================================
   Section 2 — updates over time
   ========================================================================== */
sec("time", "التحديثات والزمن", "Updates over time");

function yearRowsSorted() {
  return years().filter(function (y) { return yv(y) !== null; });
}
ana({ sec: "time",
  t: ["أول وآخر سنة تحديث", "First and last update year"],
  s: ["المدى الزمني اللي بتغطيه اللقطة.", "The time span the snapshot covers."],
  ex: { what: ["بيقرا أقدم وأحدث تاريخ تحديث في الكتالوج ويحسب الفرق بينهم.",
               "It reads the earliest and latest update dates in the catalogue and computes the gap."],
        ana: ["زي ما تقول إن أرشيف شركة بيغطي من 2009 لحد 2026.",
              "Like saying a company's archive runs from 2009 to 2026."],
        why: ["المدى بيقول إذا كانت البيانات حية ولا أرشيف قديم، وده بيأثر على أي قرار مبني عليها.",
              "The span says whether the data is live or an old archive, which affects any decision built on it."] },
  run: function () {
    var a = META.oldest_update, b = META.newest_update;
    var d = a && b ? daysBetween(a, b) : null;
    return {
      html: figs([[t("أقدم", "Earliest"), esc(a || "—"), "", t("تاريخ تحديث", "update date")],
                  [t("أحدث", "Latest"), esc(b || "—"), "", t("تاريخ تحديث", "update date")],
                  [t("المدى", "Span"), d === null ? "—" : fmt(d / 365.25, 1), t("سنة", "years"), d === null ? "" : fmt(d) + " " + t("يوم", "days")]]),
      f: "span_days = " + (a && b ? b + " − " + a + " = " + fmt(d) + " days" : "—"),
      as: t("التواريخ دي لتحديث المجموعة على البوابة، مش لتاريخ الحدث اللي بتقيسه البيانات.",
            "These are dataset update dates on the portal, not the date of the event the data measures."),
      cn: t("الكتالوج بيغطي تحديثات من " + a + " لـ " + b + "، أي " + (d === null ? "—" : fmt(d / 365.25, 1)) + " سنة. أقدم تاريخ مش معناه إن البيانات قديمة: المجموعة ممكن تكون اتحدثت مرة واحدة بس.",
            "Catalogue updates run from " + a + " to " + b + ", a span of " + (d === null ? "—" : fmt(d / 365.25, 1)) + " years. The oldest date does not mean the data is stale: a dataset may simply have been updated once.")
    };
  }});

ana({ sec: "time",
  t: ["التحديثات في السنة الأخيرة", "Updates in the latest year"],
  s: ["كام مجموعة اتحدثت في سنة أحدث تاريخ.", "How many datasets were updated in the latest year."],
  ex: { what: ["بيعد المجموعات اللي آخر تحديث ليها في أحدث سنة موجودة في اللقطة، ونصيبها.",
               "It counts datasets whose last update falls in the newest year present and computes the share."],
        ana: ["زي ما تسأل: كام ملف في الشركة اتعدل السنة دي؟",
              "Like asking how many files at the company were revised this year."],
        why: ["النسبة دي أسرع مقياس لحيوية البوابة: لو صغيرة، فمعظم البيانات قديمة.",
              "This share is the quickest measure of portal vitality: if small, most data is old."] },
  run: function () {
    var ys = yearRowsSorted(), last = ys[ys.length - 1], n = yv(last);
    return {
      html: figs([[t("السنة", "Year"), String(last), "", ""],
                  [t("مجموعات", "Datasets"), fmt(n), "", t("آخر تحديث", "last update")],
                  [t("نصيبها", "Share"), pct(share(n, total())), "", t("من المحفوظ", "of stored")],
                  [t("باقي السنين", "Other years"), fmt(total() - n), "", ""]]),
      f: "share(" + last + ") = " + fmt(n) + " / " + fmt(total()) + " = " + pct(share(n, total())),
      as: t("السنة دي هي أحدث سنة فيها تحديث مسجل، ومش بالضرورة السنة الحالية.",
            "This is the newest year with a recorded update, not necessarily the current year."),
      cn: t(fmt(n) + " مجموعة اتحدثت في " + last + "، أي " + pct(share(n, total())) + " من الكتالوج المحفوظ. " +
            (share(n, total()) > 40 ? "ده معناه إن البوابة بتتحدث بنشاط." : "ده معناه إن جزء كبير من البيانات ما اتحدثش في السنة دي."),
            fmt(n) + " datasets carry a " + last + " update, " + pct(share(n, total())) + " of the stored catalogue. " +
            (share(n, total()) > 40 ? "That shows the portal is actively updated." : "That means a large part of the data was not updated in that year."))
    };
  }});

ana({ sec: "time",
  t: ["التحديثات في آخر 90 يوم", "Updates in the last 90 days"],
  s: ["الحيوية الحديثة مقاسة من أحدث تاريخ في اللقطة.", "Recent vitality measured from the newest date in the snapshot."],
  ex: { what: ["بيعد المجموعات اللي اتحدثت في الـ90 يوم اللي قبل أحدث تاريخ تحديث.",
               "It counts datasets updated in the 90 days before the newest update date."],
        ana: ["زي ما تسأل: إيه اللي اتحرك في الشهور التلاتة الأخيرة؟",
              "Like asking what moved in the last three months."],
        why: ["ده الرقم اللي بيقول إذا كانت البوابة حية دلوقتي ولا آخر نشاط كان من فترة.",
              "This is the number that says whether the portal is alive now or last moved a while ago."] },
  run: function () {
    var f = ST.fresh90 || 0, sh = share(f, total());
    return {
      html: figs([[t("اتحدثت في 90 يوم", "Updated in 90 days"), fmt(f), "", t("مجموعة", "datasets")],
                  [t("النصيب", "Share"), pct(sh), "", t("من المحفوظ", "of stored")],
                  [t("آخر تاريخ", "Reference date"), esc(META.newest_update || "—"), "", ""]]),
      f: "fresh90 = count(updated ≥ " + (META.newest_update || "—") + " − 90 days) = " + fmt(f) + " ; share = " + pct(sh),
      as: t("المرجع هو أحدث تاريخ في اللقطة، ومش تاريخ النهاردة، لأن السحب ممكن يكون اتعمل قبل فترة.",
            "The reference is the newest date in the snapshot, not today, because retrieval may predate the present."),
      cn: t(fmt(f) + " مجموعة (" + pct(sh) + ") اتحدثت في آخر 90 يوم قبل أحدث تاريخ. " +
            (sh > 10 ? "ده نشاط حديث واضح." : "ده نشاط حديث محدود، ومعظم الكتالوج أقدم من كده."),
            fmt(f) + " datasets (" + pct(sh) + ") were updated in the 90 days before the newest date. " +
            (sh > 10 ? "That is clear recent activity." : "That is limited recent activity; most of the catalogue is older."))
    };
  }});

ana({ sec: "time",
  t: ["متوسط التحديثات لكل شهر", "Mean updates per month"],
  s: ["إيقاع النشر الشهري عبر الشهور اللي فيها تحديثات.", "The monthly publishing rhythm across months that have updates."],
  ex: { what: ["بيحسب متوسط عدد المجموعات اللي بتتحدث في الشهر.",
               "It computes the average number of datasets updated per month."],
        ana: ["زي ما تحسب متوسط عدد الطلبات اللي بتوصل كل شهر.",
              "Like averaging how many orders arrive each month."],
        why: ["المتوسط بيحط أي شهر في سياقه: شهر فيه 40 تحديث كتير ولا قليل؟",
              "The average puts any month in context: is 40 updates a lot or a little?"] },
  run: function () {
    var ms = months(), vals = ms.map(function (m) { return mv(m); }).filter(function (v) { return v !== null; });
    var mean = vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null;
    var med = median(vals);
    return {
      html: figs([[t("شهور فيها تحديث", "Months with updates"), fmt(ms.length), "", ""],
                  [t("المتوسط", "Mean"), fmt(mean, 1), t("مجموعة/شهر", "datasets/month"), ""],
                  [t("الوسيط", "Median"), fmt(med, 0), "", t("أقل حساسية للشهور الكبيرة", "less sensitive to spikes")],
                  [t("أكبر شهر", "Busiest month"), fmt(Math.max.apply(null, vals)), "", ms[vals.indexOf(Math.max.apply(null, vals))] || ""]]),
      f: "mean = Σ month_counts / n_months = " + fmt(vals.reduce(function (a, b) { return a + b; }, 0)) + " / " + vals.length + " = " + fmt(mean, 1),
      as: t("الشهور اللي مافيهاش تحديث مش محسوبة، فالمتوسط بيوصف الشهور النشطة بس.",
            "Months with no update are excluded, so the mean describes active months only."),
      cn: t("في الشهور اللي فيها تحديث، المتوسط " + fmt(mean, 1) + " مجموعة والوسيط " + fmt(med, 0) + ". " +
            (mean > med * 1.5 ? "الفرق بينهم كبير، معناه إن التحديثات متجمعة في شهور قليلة جداً." : "المتوسط والوسيط قريبين، معناه إن الإيقاع منتظم نسبياً."),
            "In months with updates, the mean is " + fmt(mean, 1) + " datasets and the median " + fmt(med, 0) + ". " +
            (mean > med * 1.5 ? "The gap between them is wide, meaning updates bunch into very few months." : "Mean and median are close, meaning the rhythm is fairly steady."))
    };
  }});

ana({ sec: "time",
  t: ["أكبر شهر في التاريخ", "The busiest month"],
  s: ["الشهر اللي فيه أكبر عدد تحديثات ونصيبه.", "The month with the most updates and its share."],
  ex: { what: ["بيدور على الشهر اللي فيه أعلى عدد تحديثات ويحسب نصيبه من الكتالوج.",
               "It finds the month with the highest update count and computes its share."],
        ana: ["زي ما تدور على أنشط يوم في محل وتشوف نسبة مبيعاته.",
              "Like finding a shop's busiest day and its share of sales."],
        why: ["التجمّع في شهر واحد بيقول إن النشر بيحصل بدفعات، وده مهم لتوقيت أي تحليل.",
              "Clustering in one month says publishing happens in batches, which matters for timing any analysis."] },
  run: function () {
    var ms = months(), best = null;
    ms.forEach(function (m) { if (best === null || mv(m) > mv(best)) best = m; });
    var v = mv(best), sh = share(v, total());
    return {
      html: figs([[t("الشهر", "Month"), esc(best || "—"), "", ""],
                  [t("التحديثات", "Updates"), fmt(v), "", ""],
                  [t("النصيب", "Share"), pct(sh), "", t("من المحفوظ", "of stored")],
                  [t("متوسط باقي الشهور", "Other months mean"), fmt((total() - v) / Math.max(1, ms.length - 1), 1), "", ""]]),
      f: "share = " + fmt(v) + " / " + fmt(total()) + " = " + pct(sh),
      as: t("الشهر محسوب من تاريخ آخر تحديث، فمجموعة اتحدثت كذا مرة بتتحسب في شهرها الأخير بس.",
            "The month comes from the last-update date, so a dataset updated several times counts only in its latest month."),
      cn: t("أنشط شهر هو " + best + " بـ" + fmt(v) + " تحديث، أي " + pct(sh) + " من الكتالوج. " +
            (sh > 20 ? "ده تجمّع واضح: النشر بيحصل بدفعات مش بوتيرة ثابتة." : "التجمّع محدود، والتحديثات موزعة."),
            "The busiest month is " + best + " with " + fmt(v) + " updates, " + pct(sh) + " of the catalogue. " +
            (sh > 20 ? "That is a clear cluster: publishing happens in batches, not at a steady rate." : "Clustering is limited and updates are spread out."))
    };
  }});

ana({ sec: "time",
  t: ["سنين بلا تحديث", "Years with no update"],
  s: ["الفراغات الزمنية بين أقدم وأحدث سنة.", "Gaps between the earliest and latest year."],
  ex: { what: ["بيعد السنين اللي مافيهاش أي تحديث داخل المدى الزمني.",
               "It counts years with no update inside the covered span."],
        ana: ["زي تقويم فيه سنين فاضية تماماً.",
              "Like a calendar with completely empty years."],
        why: ["الفراغ معناه إن البوابة ماكانتش بتستقبل تحديثات في الفترة دي، وده مش نفس إن الرقم صفر.",
              "A gap means the portal received no updates in that period, which is not the same as a value of zero."] },
  run: function () {
    var ys = yearRowsSorted(), a = ys[0], b = ys[ys.length - 1], miss = [];
    for (var y = a; y <= b; y++) if (yv(y) === null) miss.push(y);
    return {
      html: figs([[t("المدى", "Span"), a + "–" + b, "", ""],
                  [t("سنين ناقصة", "Missing years"), fmt(miss.length), "", miss.length ? miss.join(", ") : t("لا يوجد", "none")],
                  [t("سنين فيها تحديث", "Years with updates"), fmt(ys.length), "", ""]]),
      f: "missing = { y : " + a + " ≤ y ≤ " + b + ", count(y) = 0 } = " + (miss.length ? miss.join(", ") : "∅"),
      as: t("السنة اللي فيها صفر تحديث مسجل تتحسب ناقصة، ومش بتتملى بتقدير.",
            "A year with zero recorded updates counts as missing and is never filled by estimation."),
      cn: t(miss.length ? "في " + fmt(miss.length) + " سنة بلا أي تحديث مسجل (" + miss.join(", ") + ")، والبرنامج بيسيبها فراغ مسمى." : "مفيش سنين فاضية داخل المدى: كل سنة فيها تحديث واحد على الأقل.",
            miss.length ? fmt(miss.length) + " years carry no recorded update (" + miss.join(", ") + "), and the app leaves them as named gaps." : "No empty years inside the span: every year has at least one update.")
    };
  }});

ana({ sec: "time",
  t: ["النمو السنوي المركب لعدد التحديثات", "Compound growth in updates per year"],
  s: ["معدل النمو من أول سنة لآخر سنة فيها تحديث.", "The growth rate from the first year with updates to the last."],
  ex: { what: ["بيحسب المعدل السنوي المركب بين أول سنة وآخر سنة.",
               "It computes the compound annual rate between the first and last year."],
        ana: ["زي ما تحسب متوسط نمو مبيعات محل من أول سنة لآخر سنة.",
              "Like averaging a shop's sales growth from its first year to its last."],
        why: ["المعدل بيوصف الاتجاه في رقم واحد، وبيمهد لأي إسقاط.",
              "The rate describes the trend in one number and sets up any projection."] },
  run: function () {
    var ys = yearRowsSorted(), a = ys[0], b = ys[ys.length - 1];
    var va = yv(a), vb = yv(b), n = b - a;
    var g = (va > 0 && vb > 0 && n > 0) ? (Math.pow(vb / va, 1 / n) - 1) * 100 : null;
    return {
      html: figs([[t("في " + a, "In " + a), fmt(va), "", ""],
                  [t("في " + b, "In " + b), fmt(vb), "", ""],
                  [t("النمو السنوي", "Annual growth"), g === null ? "—" : pct(g, 1), "", t("مركب", "compound")],
                  [t("عدد السنين", "Years"), fmt(n), "", ""]]),
      f: "CAGR = (" + fmt(vb) + " / " + fmt(va) + ")^(1/" + n + ") − 1 = " + (g === null ? "—" : pct(g, 1)),
      as: t("الاتجاه المركب بيفترض نمو أُسّي مستمر، ومش مناسب لو النشر بيحصل بدفعات.",
            "Compound growth assumes continuous exponential change, which fits poorly when publishing happens in batches."),
      cn: t(g === null ? "البيانات مش كافية لحساب معدل نمو (سنة البداية أو النهاية صفر)." : "التحديثات بترتفع بمعدل " + pct(g, 1) + " سنوياً من " + a + " لـ " + b + ". الرقم ده وصف للاتجاه، ومش وعد بالمستقبل.",
            g === null ? "There is not enough data to compute a growth rate (the first or last year is zero)." : "Updates rise by " + pct(g, 1) + " a year from " + a + " to " + b + ". That describes the trend; it does not promise the future.")
    };
  }});
