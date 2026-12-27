/* ============================================================================
   Part 2: plain explanations for every screen, chart, table and control
   ========================================================================== */
var EX = {
 "screen:overview": {
  what: ["الصفحة دي بتعرض صورة سريعة عن كتالوج البيانات المفتوحة الإماراتي: كام مجموعة بيانات منشورة، وكام جهة بتنشر، وأحدث تاريخ تحديث، وأكبر الجهات الناشرة، وتوزيع التحديثات على السنين.",
         "This screen gives a quick picture of the UAE open data catalogue: how many datasets are published, how many entities publish them, the latest update date, the largest publishers, and how updates fall across the years."],
  ana: ["زي فهرس مكتبة: أول حاجة بنشوفها عدد الكتب والأقسام، وبعدين ندخل على الرفوف.",
        "Like a library index: first you see how many books and which sections, then you go to the shelves."],
  where: ["من بوابة البيانات المفتوحة الإماراتية (bayanat.ae) نفسها: أرقام الصفحة الرئيسية للبوابة، وصفوف الكتالوج اللي اتسحبت من واجهة القائمة الخاصة بالبوابة.",
          "From the UAE Open Data Portal (bayanat.ae) itself: the portal's own home-page counters, and the catalogue rows pulled from the portal's listing endpoint."],
  why: ["عشان تعرف حجم المنظومة ومين بيغذيها قبل ما تدخل في التحليل، وتعرف كمان إذا كانت الأرقام دي تغطي الكتالوج كله ولا جزء منه.",
        "So you know the size of the ecosystem and who feeds it before the analysis starts, and you can see whether the figures cover the whole catalogue or part of it."]
 },
 "screen:series": {
  what: ["الصفحة دي بتعرض عدد مجموعات البيانات حسب سنة أو شهر آخر تحديث، ويمكن تفصيلها لمؤشرات تانية زي التحميلات والمشاهدات واستدعاءات الواجهة البرمجية.",
         "This screen shows how many datasets carry each last-update year or month, and can be broken down by other measures such as downloads, views and API calls."],
  ana: ["زي ما تحسب عدد الملفات اللي اتعدلت في كل شهر في شركة: الرقم بيقول متى الشركة بتشتغل، مش بس كام ملف عندها.",
        "Like counting how many files a company revised each month: it says when the company is working, not just how many files it has."],
  where: ["من تاريخ آخر تحديث المسجل على كل مجموعة بيانات في الكتالوج. السنة أو الشهر هو تاريخ التحديث المعلن على البوابة، مش تاريخ النشر الأصلي.",
          "From the last-update date recorded on each dataset. The year or month is the update date the portal shows, not the original publication date."],
  why: ["التحديث المستمر هو الفرق بين بيانات حية وأرشيف. الرسم بيبان فيه فترات النشاط وفترات التوقف بوضوح.",
        "Continuous updating is the difference between live data and an archive. The chart shows active periods and quiet ones plainly."]
 },
 "screen:compare": {
  what: ["الصفحة دي بتقارن الجهات الناشرة جنب بعض: عدد مجموعات البيانات، ونصيب كل جهة من الكتالوج، والتحميلات والمشاهدات واستدعاءات الواجهة.",
         "This screen compares publishers side by side: how many datasets each one publishes, its share of the catalogue, and its downloads, views and API calls."],
  ana: ["زي ما تقارن سلاسل في سوق: مش مهم مين عنده أكبر عدد، المهم مين بيغطي إيه ومين مسيطر.",
        "Like comparing supermarket chains: the count matters less than who covers what and who dominates."],
  where: ["من الكتالوج: اسم الجهة زي ما كتبته البوابة، والعدد محسوب من صفوف الكتالوج المسحوبة.",
          "From the catalogue: the entity name as the portal writes it, with counts computed from the harvested catalogue rows."],
  why: ["عشان تعرف إذا كانت المنظومة موزعة على جهات كتير ولا مركزة في كام جهة، والمركزة دي بتأثر على تنوع البيانات المتاحة.",
        "So you can see whether the ecosystem is spread across many publishers or concentrated in a few, and concentration affects how varied the available data is."]
 },
 "screen:simulate": {
  what: ["القسم ده بياخد الأرقام المقاسة ويطبق عليها معدل تغيير تختاره أنت لسنين جاية. مفيش أي رقم فيه منشور من البوابة: كل ما بعد آخر سنة مقاسة هو حساب ظاهر بمعادلته.",
         "This section takes measured figures and applies a rate of change you choose, forward in time. None of it is published by the portal: everything after the last measured year is arithmetic with the formula shown."],
  ana: ["زي ما تحسب ميعاد وصولك لو مشيت بنفس السرعة: مفيد للتخطيط، ومش وعد.",
        "Like working out your arrival time if you keep your current speed: useful for planning, not a promise."],
  where: ["نقطة البداية رقم مقاس من الكتالوج (سنة محددة ومكتوبة)، والباقي حساب البرنامج.",
          "The starting point is a measured catalogue figure (year named), and the rest is this app's arithmetic."],
  why: ["عشان تشوف أثر معدل معين على حجم الكتالوج أو نصيب جهة، وتفرّق بالعين بين المقاس والمتوقع.",
        "So you can see what a given rate does to catalogue size or to one publisher's share, and separate measured from projected by eye."]
 },
 "screen:analyses": {
  what: ["الصفحة دي فيها التحليلات المرقّمة: كل واحد بيحسب أرقامه من الكتالوج المسحوب، ويكتب المعادلة والافتراض والخلاصة.",
         "This screen holds the numbered analyses: each one computes its figures from the harvested catalogue and writes the formula, the assumption and the conclusion."],
  ana: ["زي تقرير مراجعة: قياس، ثم طريقة القياس، ثم جملة تقول النتيجة معناها إيه.",
        "Like an audit note: a measurement, how it was measured, then one sentence saying what the result means."],
  where: ["من نفس اللقطة المخزنة جوه البرنامج، وكل تحليل بيسمي الحقل اللي بيحسب منه.",
          "From the snapshot stored inside the app, and every analysis names the field it computes from."],
  why: ["عشان تعرف مش بس الرقم، لكن إيه اللي بيقوله عن المنظومة، وإيه اللي مايقولهوش.",
        "So you get not just the number but what it says about the ecosystem, and what it does not say."]
 },
 "screen:sources": {
  what: ["الصفحة دي بتقول المصدر بالظبط: مين نشر البيانات، تحت أي ترخيص، إزاي البرنامج سحبها، وإيه اللي كان متاح وإيه اللي ماكانش.",
         "This screen states the source exactly: who published the data, under which licence, how the app obtained it, and what was and was not reachable."],
  ana: ["زي الملصق على علبة دواء: المادة والجرعة والتحذيرات. من غير المصدر مش تقدر تعتمد على الرقم.",
        "Like the label on a medicine box: the ingredient, the dose and the warnings. Without the source you cannot rely on the number."],
  where: ["فيها مسار الواجهة المستخدم، وتاريخ السحب، وحدود التغطية، وملاحظة إن الملفات نفسها ماكانتش متاحة.",
          "It gives the endpoint used, the retrieval date, the coverage limits, and the note that the files themselves were not reachable."],
  why: ["عشان أي حد يقدر يعيد نفس الأرقام، ويعرف بالظبط إيه اللي البرنامج بيغطيه وإيه اللي لأ.",
        "So anyone can reproduce the same numbers and know exactly what this app covers and what it does not."]
 },
 "chart:timeline": {
  what: ["خط بيوضح عدد مجموعات البيانات حسب سنة آخر تحديث، سنة بسنة. السنة اللي مافيهاش نقطة معناها إن مفيش تحديث مسجل فيها في اللقطة.",
         "A line showing how many datasets carry each last-update year, year by year. A year with no point means no update was recorded there in the snapshot."],
  ana: ["زي ما ترسم عدد الرسايل اللي وصلت كل سنة: الشكل بيقول إذا كان الشغل مستمر ولا متقطع.",
        "Like plotting how many letters arrived each year: the shape shows whether work is steady or intermittent."],
  where: ["من حقل تاريخ آخر تحديث في كل صف من الكتالوج.",
          "From the last-update field on every catalogue row."],
  why: ["عشان تعرف هل البوابة بتتحدث بانتظام، ولا التحديثات متركزة في فترة واحدة.",
        "So you can see whether the portal updates steadily or the updates pile into one period."]
 },
 "chart:monthly": {
  what: ["نفس الفكرة لكن بالشهر، عشان تشوف التوزيع جوه السنة.",
         "The same idea by month, so you can see the spread inside a year."],
  ana: ["زي ما تبص على تقويم: الشهور اللي فيها حركة والشهور اللي فيها سكون.",
        "Like looking at a calendar: months with movement and months at rest."],
  where: ["من نفس تاريخ آخر تحديث، مقصوص على أول سبعة حروف (سنة-شهر).",
          "From the same last-update date, cut to its first seven characters (year-month)."],
  why: ["عشان تعرف إذا كانت التحديثات موسمية أو متجمعة في نهاية السنة.",
        "So you can see whether updates are seasonal or bunched at year end."]
 },
 "chart:publishers": {
  what: ["أعمدة أفقية: طول العمود عدد مجموعات البيانات لكل جهة، ومكتوب جنبه الرقم.",
         "Horizontal bars: bar length is the dataset count for each publisher, with the number beside it."],
  ana: ["زي ما تصف صناديق على رف: الرف بيبان فيه مين شايل الحمولة الأكبر.",
        "Like lining boxes on a shelf: the shelf shows who carries the biggest load."],
  where: ["من حقل الجهة الناشرة في كل صف من الكتالوج.",
          "From the publisher field on every catalogue row."],
  why: ["عشان تشوف التركيز في لمحة قبل ما تحسب أرقام التركيز بالظبط.",
        "So you see concentration at a glance before computing the exact concentration figures."]
 },
 "chart:sim": {
  what: ["الجزء المتصل هو التاريخ المقاس، والجزء المتقطع هو الإسقاط المحسوب من المعدل اللي اخترته.",
         "The solid part is measured history; the dashed part is the projection computed from the rate you chose."],
  ana: ["زي خط على الأرض: الجزء اللي اتخطى بلون، والجزء المتوقع بخط متقطع.",
        "Like a line on the floor: the part already walked is solid, the expected continuation is dashed."],
  where: ["آخر سنة مقاسة من الكتالوج، وكل ما بعدها حساب البرنامج.",
          "The last measured year from the catalogue, and everything after it is this app's arithmetic."],
  why: ["عشان تفرّق بالعين بين المقاس والمتوقع من غير ما تقرا الأرقام.",
        "So your eye separates measured from projected without reading numbers."]
 },
 "ctl:granularity": {
  what: ["زرار بين السنة والشهر: بيغير وحدة الرسم والجدول.",
         "A switch between year and month that changes the unit of the chart and table."],
  ana: ["زي ما تزوم على خريطة: نفس المكان بتفصيل أكتر.",
        "Like zooming a map: same place, more detail."],
  where: ["من تاريخ آخر تحديث في الكتالوج.",
          "From the last-update date in the catalogue."],
  why: ["عشان تشوف الصورة الكبيرة بالسنين والتفصيل بالشهور من غير ما تغير الشاشة.",
        "So you can see the big picture by year and the detail by month without changing screens."]
 },
 "ctl:metric": {
  what: ["قائمة بتختار المقياس: عدد المجموعات، أو التحميلات، أو المشاهدات، أو استدعاءات الواجهة البرمجية.",
         "A list that picks the measure: dataset count, downloads, views or API calls."],
  ana: ["زي ما تختار وحدة القياس على جهاز: نفس الجهاز بيقيس حاجات مختلفة.",
        "Like choosing the unit on a meter: the same device measures different things."],
  where: ["العدادات دي منشورة على البوابة نفسها لكل مجموعة بيانات، ومخزنة كما هي.",
          "These counters are published by the portal itself for each dataset and stored as they are."],
  why: ["عشان تقارن الحجم بالاستخدام: جهة عندها مجموعات قليلة قد تكون هي الأكثر استخداماً.",
        "So you can compare size with use: a publisher with few datasets may be the most used."]
 },
 "ctl:topn": {
  what: ["قائمة بتحدد كام جهة تظهر في الرسم والجدول.",
         "A list that sets how many publishers appear in the chart and table."],
  ana: ["زي ما تقرر كام اسم تكتب في قائمة مختصرة.",
        "Like deciding how many names go on a short list."],
  where: ["ترتيب تنازلي بعدد مجموعات البيانات في اللقطة.",
          "Descending order by dataset count in the snapshot."],
  why: ["عشان الرسم يفضل مقروء، والأرقام الكاملة تفضل في الجدول والتصدير.",
        "So the chart stays readable while the full figures stay in the table and the export."]
 },
 "ctl:export": {
  what: ["زرار بيحمّل البيانات اللي على الشاشة كملف CSV يفتح في Excel.",
         "A button that downloads the data on screen as a CSV file that opens in Excel."],
  ana: ["زي ما تصور الجدول، لكن بدل صورة بتاخد الأرقام نفسها.",
        "Like photographing the table, except you get the numbers themselves."],
  where: ["من نفس اللقطة المخزنة، والملف بيتنزل على جهازك.",
          "From the same stored snapshot; the file downloads to your device."],
  why: ["عشان تكمل شغلك في Excel أو تراجع الأرقام بنفسك.",
        "So you can continue in Excel or check the numbers yourself."]
 },
 "table:publishers": {
  what: ["لكل جهة: عدد مجموعات البيانات، النصيب من الكتالوج، والنصيب التراكمي.",
         "For each publisher: dataset count, share of the catalogue, and cumulative share."],
  ana: ["زي ترتيب في مسابقة مع نسبة كل متسابق من المجموع.",
        "Like a ranking with each competitor's percentage of the total."],
  where: ["محسوب من صفوف الكتالوج المسحوبة.",
          "Computed from the harvested catalogue rows."],
  why: ["عشان تعرف كام جهة بتغطي نص الكتالوج، وده مقياس التركيز الحقيقي.",
        "So you know how many publishers cover half the catalogue, which is the real concentration measure."]
 },
 "table:timeline": {
  what: ["كل صف سنة، وفيه عدد المجموعات والتحميلات والمشاهدات واستدعاءات الواجهة المسجلة في تلك السنة.",
         "Each row is a year, with dataset count and the downloads, views and API calls recorded that year."],
  ana: ["زي كشف حساب سنوي: كل سنة بحجمها ونشاطها.",
        "Like a yearly statement: each year with its size and its activity."],
  where: ["من تاريخ آخر تحديث والعدادات المنشورة على البوابة.",
          "From the last-update date and the counters the portal publishes."],
  why: ["عشان تقارن النشاط بالحجم: سنة فيها تحديثات كتير مش بالضرورة سنة فيها استخدام كتير.",
        "So you can compare activity with size: a year with many updates is not necessarily a year with much use."]
 }
};

/* ============================================================================
   Charts (inline SVG, no libraries)
   ========================================================================== */
function niceTicks(min, max, count) {
  var span = max - min;
  if (span <= 0) span = Math.abs(max) || 1;
  var step = Math.pow(10, Math.floor(Math.log(span / count) / Math.LN10));
  var err = (span / count) / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var out = [], v = Math.ceil(min / step) * step;
  for (; v <= max + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
function svgLine(lines, opts) {
  opts = opts || {};
  var W = 940, H = opts.height || 320, ml = 58, mr = 16, mt = 14, mb = 34;
  var x0 = opts.x0, x1 = opts.x1, dec = opts.dec === undefined ? 0 : opts.dec;
  var all = [];
  lines.forEach(function (L) { L.pts.forEach(function (p) { if (p[1] !== null) all.push(p[1]); }); });
  if (!all.length) return note(t("لا توجد بيانات للرسم.", "No data to plot."));
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.08 || 1;
  lo = Math.max(0, lo - pad); hi = hi + pad;
  var ticks = niceTicks(lo, hi, 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  function X(x) { return ml + ((x - x0) / (x1 - x0 || 1)) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - lo) / (hi - lo || 1)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  ticks.forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec" stroke-width="1"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + fmt(v, Math.abs(v) < 10 ? 1 : 0) + "</text>";
  });
  var step = Math.max(1, Math.ceil((x1 - x0) / 9));
  for (var xx = x0; xx <= x1; xx += step) {
    s += '<text x="' + X(xx).toFixed(1) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11" fill="#5a6a76">' + xx + "</text>";
  }
  lines.forEach(function (L) {
    var d = "", open = false;
    L.pts.forEach(function (p) {
      if (p[1] === null) { open = false; return; }
      d += (open ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1) + " ";
      open = true;
    });
    s += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + (L.width || 2.2) + '"' +
      (L.dash ? ' stroke-dasharray="6 5"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    L.pts.forEach(function (p) {
      if (p[1] === null) return;
      s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (L.dot === false ? 0 : 2.4) + '" fill="' + L.color + '">' +
        "<title>" + esc(L.label + " · " + p[0] + ": " + fmt(p[1], dec)) + "</title></circle>";
    });
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function legend(lines) {
  var h = '<div class="legend">';
  lines.forEach(function (L) {
    h += '<span><i style="background:' + L.color + (L.dash ? ";background:repeating-linear-gradient(90deg," + L.color + " 0 5px,transparent 5px 9px)" : "") + '"></i>' + esc(L.label) + "</span>";
  });
  return h + "</div>";
}
var COLORS = ["#0d6b62", "#1f4e79", "#a9551a", "#6b4c9a", "#2b7a3d", "#8c2f39"];
function svgBars(items, opts) {
  opts = opts || {};
  var dec = opts.dec === undefined ? 0 : opts.dec;
  var W = 940, rowH = 32, ml = opts.ml || 240, mr = 110, mt = 8, mb = 26;
  var H = mt + items.length * rowH + mb;
  if (!items.length) return note(t("لا توجد بيانات للرسم.", "No data to plot."));
  var hi = Math.max.apply(null, items.map(function (x) { return x.v; }));
  var span = hi || 1;
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 6, w = Math.max(1, (it.v / span) * (W - ml - mr));
    s += '<text x="' + (ml - 10) + '" y="' + (y + 14) + '" text-anchor="end" font-size="11.5" fill="#0f1d26">' + esc(it.label.length > 38 ? it.label.slice(0, 37) + "…" : it.label) + "</text>";
    s += '<rect x="' + ml + '" y="' + y + '" width="' + w.toFixed(1) + '" height="18" rx="3" fill="' + (it.color || COLORS[0]) + '"><title>' +
      esc(it.label + ": " + fmt(it.v, dec)) + "</title></rect>";
    s += '<text x="' + (ml + w + 8).toFixed(1) + '" y="' + (y + 14) + '" font-size="11.5" fill="#2f404b">' + fmt(it.v, dec) + "</text>";
  });
  s += '<line x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function explainHtml(e) {
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" + t(e.where[0], e.where[1]) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function ex(key) { return explainHtml(EX[key]); }
