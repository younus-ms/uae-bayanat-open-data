/* ============================================================================
   Section 7 — simulations (measured vs projected, formula always shown)
   ========================================================================== */
sec("sim", "محاكاة وإسقاطات", "Simulations and projections");

function lastYear() { var y = years().filter(function (x) { return yv(x) !== null; }); return y[y.length - 1]; }
function simGrow(rate, yearsAhead) {
  var y0 = lastYear(), v0 = yv(y0), out = [];
  var v = v0;
  for (var i = 1; i <= yearsAhead; i++) { v = v * (1 + rate / 100); out.push([y0 + i, v]); }
  return { y0: y0, v0: v0, pts: out };
}
ana({ sec: "sim",
  t: ["إسقاط حجم الكتالوج بنمو 5% سنوياً", "Projecting catalogue size at 5% a year"],
  s: ["مقاس حتى آخر سنة، ثم إسقاط حسابي بمعدل ثابت.", "Measured to the last year, then an arithmetic projection at a fixed rate."],
  ex: { what: ["بياخد عدد مجموعات آخر سنة ويطبق عليه نمو 5% كل سنة.", "It takes the last year's count and applies 5% growth each year."],
        ana: ["زي ما تحسب فلوسك لو حطيت 5% فايدة سنوياً.", "Like working out your money at 5% interest a year."],
        why: ["بيوضح أثر معدل صغير على مدى سنين، وده بيحط توقعات النشر في سياق.", "It shows what a small rate does over years and puts publishing expectations in context."] },
  run: function () {
    var s5 = simGrow(5, 5), last = s5.pts[s5.pts.length - 1];
    return {
      html: figs([[t("المقاس", "Measured"), fmt(s5.v0), "", String(s5.y0)],
                  [t("بعد 5 سنين", "In five years"), fmt(last[1]), t("مجموعة", "datasets"), String(last[0])],
                  [t("الفرق", "Difference"), sgn(last[1] - s5.v0), "", pct(((last[1] / s5.v0) - 1) * 100)]]),
      f: "projected(" + last[0] + ") = " + fmt(s5.v0) + " × 1.05^5 = " + fmt(last[1]),
      as: t("المعدل افتراض مش قياس: مفيش في اللقطة سلسلة سنين كافية لحساب معدل حقيقي.", "The rate is an assumption, not a measurement: the snapshot has no multi-year series to estimate one."),
      cn: t("لو النشر كمل بنمو 5% سنوياً، الكتالوج يوصل " + fmt(last[1]) + " مجموعة في " + last[0] + "، أي " + pct(((last[1] / s5.v0) - 1) * 100) + " زيادة. ده سيناريو للتخطيط ومش توقع مبني على قياس.",
            "If publishing continues at 5% a year, the catalogue reaches " + fmt(last[1]) + " datasets in " + last[0] + ", up " + pct(((last[1] / s5.v0) - 1) * 100) + ". That is a planning scenario, not a measured forecast.")
    };
  }});

ana({ sec: "sim",
  t: ["إسقاط حجم الكتالوج بنمو 20% سنوياً", "Projecting catalogue size at 20% a year"],
  s: ["نفس الطريقة بمعدل أعلى للمقارنة.", "The same method at a higher rate, for comparison."],
  ex: { what: ["بيطبق نفس المعادلة بمعدل 20% بدل 5%.", "It applies the same formula at 20% instead of 5%."],
        ana: ["زي ما تحسب نفس الفلوس بفايدة أعلى وتشوف الفرق.", "Like running the same money at a higher interest rate."],
        why: ["مقارنة معدلين بتوضح إن النمو المركب حساس جداً للمعدل على المدى الطويل.", "Comparing two rates shows how sensitive compound growth is over time."] },
  run: function () {
    var a = simGrow(5, 5), b = simGrow(20, 5), la = a.pts[4], lb = b.pts[4];
    return {
      html: figs([[t("عند 5%", "At 5%"), fmt(la[1]), "", String(la[0])],
                  [t("عند 20%", "At 20%"), fmt(lb[1]), "", String(lb[0])],
                  [t("الفرق بينهما", "Gap"), fmt(lb[1] - la[1]), t("مجموعة", "datasets"), ""],
                  [t("نسبة الفرق", "Ratio"), fmt(lb[1] / la[1], 2) + "×", "", ""]]),
      f: "20% path = " + fmt(b.v0) + " × 1.20^5 = " + fmt(lb[1]) + " ; 5% path = " + fmt(la[1]),
      as: t("المعدلان افتراضان متساويان في الأهلية: مفيش بيانات كافية تفضّل واحد.", "Both rates are equally arbitrary assumptions; the data cannot prefer either."),
      cn: t("بعد خمس سنين، الفرق بين نمو 5% ونمو 20% هو " + fmt(lb[1] - la[1]) + " مجموعة (" + fmt(lb[1] / la[1], 2) + " ضعف). ده بيقول إن أي إسقاط طويل الأمد حساس جداً للمعدل المختار.",
            "After five years the gap between 5% and 20% growth is " + fmt(lb[1] - la[1]) + " datasets (" + fmt(lb[1] / la[1], 2) + "×). Any long projection is therefore very sensitive to the rate chosen.")
    };
  }});

ana({ sec: "sim",
  t: ["إسقاط نصيب أكبر جهة عند ثبات النشر", "Projecting the top publisher's share if publishing holds"],
  s: ["لو كل جهة نشرت بنفس معدلها الحالي، هل التركيز بيزيد؟", "If every publisher keeps its current rate, does concentration rise?"],
  ex: { what: ["بيحسب نصيب أكبر جهة بعد سنتين لو الكتالوج كبر بنسبة والنصيب فضل زي ما هو.", "It computes the top publisher's share in two years if the catalogue grows and the share holds."],
        ana: ["زي ما تسأل: لو السوق كبر، هل حصة أكبر تاجر هتقل؟", "Like asking whether the biggest trader's share falls as the market grows."],
        why: ["ثبات النصيب معناه إن التركيز مش بيتحسن مع النمو، وده مهم لسياسة النشر.", "A steady share means growth does not reduce concentration, which matters for publishing policy."] },
  run: function () {
    var e = entRows()[0], g = simGrow(10, 2), sh = share(e.n, total());
    var proj = g.pts[1][1] * (sh / 100);
    return {
      html: figs([[t("نصيبها الآن", "Current share"), pct(sh), "", ""],
                  [t("الكتالوج بعد سنتين", "Catalogue in two years"), fmt(g.pts[1][1]), "", String(g.pts[1][0])],
                  [t("نصيبها المتوقع", "Projected share"), pct(sh), "", t("ثابت بالافتراض", "held constant")],
                  [t("مجموعاتها المتوقعة", "Its projected datasets"), fmt(proj), "", ""]]),
      f: "projected = " + fmt(g.pts[1][1]) + " × " + fmt(sh, 1) + "% = " + fmt(proj),
      as: t("النصيب مثبت بالافتراض؛ لو الجهة نشرت أسرع من غيرها، النصيب يزيد.", "The share is held constant by assumption; if the publisher moves faster than others, the share rises."),
      cn: t("لو الكتالوج كبر 10% سنوياً ونصيب " + esc(e.name) + " فضل زي ما هو (" + pct(sh) + ")، تفضل مسيطرة بنفس النسبة، والتركيز مايتحسنش مع النمو.",
            "If the catalogue grows 10% a year and " + e.name + "'s share holds at " + pct(sh) + ", it stays dominant at the same level and concentration does not improve with growth.")
    };
  }});

ana({ sec: "sim",
  t: ["كم سنة تحتاج الجهات الأخرى لتجاوز الأولى", "How long other publishers need to overtake the leader"],
  s: ["بمعدل نمو مفترض للبقية وثبات الأولى.", "At an assumed growth rate for the rest with the leader held flat."],
  ex: { what: ["بيحسب عدد السنين اللازمة لمجموع بقية الجهات يتجاوز أكبر جهة، بمعدل نمو مفترض.", "It computes the years needed for all other publishers combined to pass the leader at an assumed rate."],
        ana: ["زي ما تحسب إمتى مجموع الصغار هيعدي الكبير.", "Like working out when the small players together pass the big one."],
        why: ["الرقم بيحول التركيز من وصف لحالة إلى مسافة زمنية مفهومة.", "It turns concentration from a state into a comprehensible time distance."] },
  run: function () {
    var e = entRows()[0], rest = total() - e.n, rate = 5, yrs = 0, v = rest;
    while (v < e.n && yrs < 60) { v = v * (1 + rate / 100); yrs++; }
    return {
      html: figs([[t("الأولى", "Leader"), fmt(e.n), "", esc(e.name)],
                  [t("الباقي", "Everyone else"), fmt(rest), "", ""],
                  [t("السنين اللازمة", "Years needed"), fmt(yrs), t("سنة", "years"), t("عند نمو 5%", "at 5% growth")]]),
      f: "rest × 1.05^n ≥ " + fmt(e.n) + "  →  n = " + yrs,
      as: t("معدل 5% مفترض للبقية، والأولى مثبتة عند عددها الحالي.", "A 5% rate is assumed for the rest while the leader is held at its current count."),
      cn: t("بمعدل نمو 5% لبقية الجهات، محتاجين " + fmt(yrs) + " سنة لمجموعهم يتجاوز " + esc(e.name) + " لو عددها فضل ثابت. ده بيبين إن التركيز الحالي مش هيتغير في المدى القريب.",
            "At 5% growth for the others, they need " + fmt(yrs) + " years to pass " + e.name + " if its count stays flat. Current concentration will not change in the near term.")
    };
  }});

ana({ sec: "sim",
  t: ["أثر إضافة 100 مجموعة على نصيب القمة", "Effect of 100 new datasets on the top share"],
  s: ["لو أضافت جهة صغيرة 100 مجموعة، إيه اللي يتغير؟", "If a small publisher adds 100 datasets, what changes?"],
  ex: { what: ["بيحسب نصيب أكبر جهة قبل وبعد إضافة 100 مجموعة لجهة صغيرة.", "It computes the leader's share before and after a small publisher adds 100 datasets."],
        ana: ["زي ما تسأل: لو محل صغير كبر، هل حصة الكبير هتتأثر؟", "Like asking whether a small shop growing affects the big one's share."],
        why: ["بيوضح إن نصيب القمة بيتحرك ببطء، وإن تغيير التركيز محتاج إضافة كبيرة.", "It shows the top share moves slowly, and changing concentration needs a large addition."] },
  run: function () {
    var e = entRows()[0], before = share(e.n, total()), after = share(e.n, total() + 100);
    return {
      html: figs([[t("قبل", "Before"), pct(before), "", fmt(total()) + " " + t("مجموعة", "datasets")],
                  [t("بعد", "After"), pct(after), "", fmt(total() + 100) + " " + t("مجموعة", "datasets")],
                  [t("التغير", "Change"), sgn(after - before, 2), t("نقطة", "pp"), ""]]),
      f: "share_before = " + fmt(e.n) + "/" + fmt(total()) + " ; share_after = " + fmt(e.n) + "/" + fmt(total() + 100),
      as: t("الإضافة بتحصل في جهة واحدة صغيرة، والباقي ثابت.", "The addition goes to one small publisher and everything else is held fixed."),
      cn: t("إضافة 100 مجموعة بتقلل نصيب القمة من " + pct(before) + " لـ" + pct(after) + "، أي " + sgn(after - before, 2) + " نقطة. التركيز بيتحرك ببطء، فتغييره محتاج إضافات كبيرة من جهات تانية.",
            "Adding 100 datasets lowers the leader's share from " + pct(before) + " to " + pct(after) + ", " + sgn(after - before, 2) + " points. Concentration moves slowly, so changing it needs large additions elsewhere.")
    };
  }});

ana({ sec: "sim",
  t: ["السنين اللازمة لمضاعفة الكتالوج", "Years needed to double the catalogue"],
  s: ["عند معدل 10% سنوياً.", "At 10% a year."],
  ex: { what: ["بيحسب عدد السنين لمضاعفة الحجم عند معدل مفترض.", "It computes the years to double the size at an assumed rate."],
        ana: ["زي ما تحسب إمتى فلوسك تبقى الضعف بفايدة ثابتة.", "Like working out when your money doubles at a fixed interest rate."],
        why: ["المضاعفة مقياس مفهوم بيربط المعدل بزمن ملموس.", "Doubling time ties a rate to a tangible horizon."] },
  run: function () {
    var rate = 10, n = 0, v = 1;
    while (v < 2 && n < 100) { v = v * (1 + rate / 100); n++; }
    return {
      html: figs([[t("المعدل", "Rate"), pct(rate, 0), "", t("سنوياً", "per year")],
                  [t("سنين المضاعفة", "Doubling time"), fmt(n), t("سنة", "years"), t("معادلة 72 تعطي ~" + fmt(72 / rate, 1), "rule of 72 gives ~" + fmt(72 / rate, 1))]]),
      f: "1.10^n ≥ 2  →  n = " + n,
      as: t("المعدل افتراضي؛ اللقطة مش كفاية لحساب معدل حقيقي.", "The rate is assumed; the snapshot cannot support a real one."),
      cn: t("عند نمو 10% سنوياً، الكتالوج بيتضاعف في " + fmt(n) + " سنة. أي أسرع من كده معناه إن البوابة بتضيف بيانات بوتيرة عالية جداً.",
            "At 10% growth a year the catalogue doubles in " + fmt(n) + " years. Anything faster means the portal is adding data at a very high rate.")
    };
  }});

ana({ sec: "sim",
  t: ["سيناريو تجميد النشر", "Publishing freeze scenario"],
  s: ["لو وقف التحديث، إمتى يبقى نصف الكتالوج قديم؟", "If updates stop, when does half the catalogue become old?"],
  ex: { what: ["بيحسب بعد كام سنة هيبقى نص الكتالوج أقدم من 3 سنين لو وقف النشر.", "It computes how many years until half the catalogue is over three years old if publishing stops."],
        ana: ["زي ما تسأل: لو المصنع وقف، إمتى نص المخزون يبقى قديم؟", "Like asking when half the stock becomes old if the factory stops."],
        why: ["بيحول فكرة «الجمود» لرقم زمني.", "It turns staleness into a time figure."] },
  run: function () {
    var y0 = lastYear();
    return {
      html: figs([[t("آخر تحديث", "Last update year"), String(y0), "", ""],
                  [t("نص الكتالوج أقدم من 3 سنين", "Half older than 3 years"), String(y0 + 3), "", t("لو وقف النشر", "if publishing stops")],
                  [t("الكل أقدم من 3 سنين", "All older than 3 years"), String(y0 + 3), "", t("نفس السنة", "same year")]]),
      f: "stale_year = " + y0 + " + 3 = " + (y0 + 3),
      as: t("الافتراض إن كل المجموعات اتحدثت في نفس السنة، وهي في اللقطة كلها 2026.", "It assumes every dataset was updated in the same year, which the snapshot nearly satisfies (all 2026)."),
      cn: t("لو وقف التحديث بعد " + y0 + "، في " + (y0 + 3) + " هيبقى كل الكتالوج أقدم من ثلاث سنين. ده بيحط سقف زمني لقيمة البيانات المنشورة.",
            "If updates stop after " + y0 + ", by " + (y0 + 3) + " the whole catalogue is more than three years old. That sets a time limit on the published data's value.")
    };
  }});

ana({ sec: "sim",
  t: ["حساسية النصيب لتغير الحجم", "Share sensitivity to size change"],
  s: ["إيه اللي يحصل لنصيب جهة لو زادت 25%؟", "What happens to a publisher's share if it grows 25%?"],
  ex: { what: ["بيحسب نصيب جهة قبل وبعد زيادة 25% في مجموعاتها مع ثبات الباقي.", "It computes a publisher's share before and after a 25% increase with the rest fixed."],
        ana: ["زي ما تزيد رف في محل وتشوف نصيبه من المساحة.", "Like adding a shelf and seeing its share of the floor."],
        why: ["بيوضح العلاقة غير الخطية بين النمو والنصيب.", "It shows the non-linear relation between growth and share."] },
  run: function () {
    var e = entRows()[3] || entRows()[0], before = share(e.n, total()), after = share(e.n * 1.25, total() + e.n * 0.25);
    return {
      html: figs([[t("الجهة", "Publisher"), esc(e.name), "", ""],
                  [t("قبل", "Before"), pct(before), "", fmt(e.n) + " " + t("مجموعة", "datasets")],
                  [t("بعد +25%", "After +25%"), pct(after), "", fmt(Math.round(e.n * 1.25)) + " " + t("مجموعة", "datasets")],
                  [t("التغير", "Change"), sgn(after - before, 2), t("نقطة", "pp"), ""]]),
      f: "share_after = " + fmt(Math.round(e.n * 1.25)) + " / " + fmt(total() + Math.round(e.n * 0.25)) + " = " + pct(after),
      as: t("النمو في جهة واحدة والباقي ثابت، وده افتراض مش سيناريو محتمل بالضرورة.", "Growth happens in one publisher with the rest fixed, which is an assumption rather than a likely scenario."),
      cn: t("لو " + esc(e.name) + " زودت مجموعاتها 25%، نصيبها يتحرك من " + pct(before) + " لـ" + pct(after) + ". الحركة صغيرة لأن المقام بيكبر مع البسط.",
            "If " + e.name + " adds 25% more datasets, its share moves from " + pct(before) + " to " + pct(after) + ". The move is small because the denominator grows with the numerator.")
    };
  }});
