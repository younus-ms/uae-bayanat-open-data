/* ============================================================================
   Part 3: shell — tabs, header, language, routing
   ========================================================================== */
var TABS = [
 { id: "overview", ar: "نظرة عامة", en: "Overview" },
 { id: "series", ar: "السلاسل الزمنية", en: "Series" },
 { id: "compare", ar: "مقارنة الجهات", en: "Publishers" },
 { id: "simulate", ar: "محاكاة", en: "Simulation" },
 { id: "analyses", ar: "التحليلات", en: "Analyses" },
 { id: "sources", ar: "المصادر والمنهج", en: "Sources & method" }
];
var state = {
  screen: "overview",
  gran: "year",
  metric: "count",
  topn: 12,
  sim: { base: null, rate: 8, horizon: 2032 },
  anaQ: ""
};
function setHash() {
  var h = "#" + state.screen;
  try { history.replaceState(null, "", h); } catch (e) {}
}
function readHash() {
  var h = (location.hash || "").replace(/^#/, "");
  if (!h) return;
  var parts = h.split("/");
  if (parts[0] === "a" && parts[1]) { state.screen = "analyses"; state.jump = Number(parts[1]); return; }
  for (var i = 0; i < TABS.length; i++) if (TABS[i].id === parts[0]) state.screen = parts[0];
}
function renderTabs() {
  var box = el("tabs"); if (!box) return;
  box.innerHTML = TABS.map(function (x) {
    return '<button type="button" role="tab" id="tab-' + x.id + '" data-tab="' + x.id + '" aria-selected="' +
      (state.screen === x.id ? "true" : "false") + '">' + esc(t(x.ar, x.en)) + "</button>";
  }).join("");
}
function renderHead() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAr() ? "rtl" : "ltr";
  document.title = t("بيانات الإمارات المفتوحة — بوابة البيانات المفتوحة", "UAE Bayanat Open Data — catalogue");
  var ti = el("appTitle"); if (ti) ti.textContent = t("بيانات الإمارات المفتوحة", "UAE Bayanat Open Data");
  var sub = el("appSub");
  if (sub) sub.textContent = t("بوابة البيانات المفتوحة لدولة الإمارات · لقطة " + String(META.retrieved_utc || "").slice(0, 10),
                               "UAE Open Data Portal · snapshot " + String(META.retrieved_utc || "").slice(0, 10));
  var lbl = el("lblDefault"); if (lbl) lbl.textContent = t("اللغة الافتراضية", "Default language");
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === LANG ? "true" : "false");
  });
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
}
function setLang(l) { LANG = l === "en" ? "en" : "ar"; lsSet("uae.lang", LANG); render(); }
function setDefLang(l) { DEFLANG = l === "en" ? "en" : "ar"; lsSet("uae.deflang", DEFLANG); setLang(DEFLANG); }
function renderFoot() {
  var f = el("foot"); if (!f) return;
  f.innerHTML = '<div class="foot-in">' + t(
    "المصدر: بوابة البيانات المفتوحة لدولة الإمارات (bayanat.ae). اللقطة: " + String(META.retrieved_utc || "").slice(0, 10) +
    ". البرنامج يعمل بالكامل بدون إنترنت من بيانات مخزّنة داخله، وكل رقم فيه يحمل اسم حقله وسنته.",
    "Source: UAE Open Data Portal (bayanat.ae). Snapshot: " + String(META.retrieved_utc || "").slice(0, 10) +
    ". The app runs fully offline from data stored inside it, and every figure names its field and year.") + "</div>";
}

/* ---------- coverage banner ---------- */
function coverageNote() {
  var cov = covered();
  if (cov === null) return "";
  if (cov >= 99.5) {
    return note(t("التغطية: اللقطة فيها <b>" + fmt(total()) + "</b> مجموعة بيانات، وهي كل ما تعرضه البوابة وقت السحب (<b>" + fmt(reported()) + "</b>).",
                  "Coverage: the snapshot holds <b>" + fmt(total()) + "</b> datasets, which is everything the portal lists at retrieval time (<b>" + fmt(reported()) + "</b>)."));
  }
  return note(t("التغطية: اللقطة فيها <b>" + fmt(total()) + "</b> مجموعة بيانات من أصل <b>" + fmt(reported()) +
               "</b> تعرضها البوابة، أي <b>" + pct(cov) + "</b>. الأرقام المبنية على الصفوف تخص هذه المجموعة فقط، والأرقام الكلية للبوابة مذكورة كما نشرتها.",
               "Coverage: the snapshot holds <b>" + fmt(total()) + "</b> of the <b>" + fmt(reported()) +
               "</b> datasets the portal lists, i.e. <b>" + pct(cov) + "</b>. Row-based figures describe this set only; portal totals are quoted as published."), "proj");
}

/* ============================================================================
   Part 4: screens
   ========================================================================== */
var METRICS = {
  count: { ar: "عدد مجموعات البيانات", en: "Datasets", key: "n" },
  dl: { ar: "التحميلات", en: "Downloads", key: "dl" },
  views: { ar: "المشاهدات", en: "Views", key: "views" },
  api: { ar: "استدعاءات الواجهة", en: "API calls", key: "api" }
};
function mname(k) { return t(METRICS[k].ar, METRICS[k].en); }

function kpiCard(label, value, unit, sub, exKey) {
  return '<div class="card kpi"><div class="n">' + label + '</div><div class="v">' + value +
    (unit ? '<span class="u">' + unit + "</span>" : "") + "</div>" +
    (sub ? '<div class="prov">' + sub + "</div>" : "") + (exKey ? ex(exKey) : "") + "</div>";
}

function viewOverview() {
  var y = years(), ms = months();
  var h = "<h2>" + t("نظرة عامة على الكتالوج", "Catalogue overview") + "</h2>" +
    '<p class="lede">' + t("صورة سريعة عن حجم البيانات المفتوحة الإماراتية: كم مجموعة بيانات، وكام جهة تنشرها، وإمتى اتحدثت آخر مرة، ومين أكبر الناشرين.",
      "A quick picture of the UAE open data catalogue: how many datasets, how many publishers, when they were last updated, and who publishes most.") + "</p>" + ex("screen:overview");
  h += '<div class="grid g4">' +
    kpiCard(t("مجموعات البيانات (البوابة)", "Datasets (portal)"), fmt(reported()), "", t("رقم البوابة الرئيسية", "portal home counter")) +
    kpiCard(t("في اللقطة", "In snapshot"), fmt(total()), "", t("صفوف مسحوبة من الكتالوج", "catalogue rows harvested")) +
    kpiCard(t("الجهات الناشرة", "Publishers"), fmt(ST.entities || ENT.length), "", t("جهات مختلفة في اللقطة", "distinct publishers in the snapshot")) +
    kpiCard(t("موارد البيانات (البوابة)", "Data resources (portal)"), fmt(META.resources || 0), "", t("ملفات داخل المجموعات", "files inside the datasets")) +
    "</div>";
  h += '<div class="grid g4">' +
    kpiCard(t("أحدث تحديث", "Latest update"), esc(META.newest_update || "—"), "", t("تاريخ آخر تحديث في اللقطة", "latest update date in the snapshot")) +
    kpiCard(t("أقدم تحديث", "Oldest update"), esc(META.oldest_update || "—"), "", t("أقدم تاريخ تحديث مسجل", "earliest recorded update date")) +
    kpiCard(t("حدّثت في 90 يوم", "Updated in 90 days"), fmt(ST.fresh90 || 0), t("مجموعة", "datasets"), t("مقاسة من أحدث تاريخ في اللقطة", "measured from the newest date in the snapshot")) +
    kpiCard(t("وسيط التحميلات", "Median downloads"), fmt(ST.downloads && ST.downloads.median), "", t("لكل مجموعة بيانات", "per dataset")) +
    "</div>";
  h += coverageNote();
  h += '<div class="card"><h3>' + t("التحديثات حسب السنة", "Updates by year") + "</h3>" + ex("chart:timeline") +
    (y.length < 2
      ? note(t("كل التحديثات في اللقطة واقع في سنة واحدة (" + y[0] + ")، فمفيش خط اتجاه ممكن: الرقم " + fmt(yv(y[0])) + " مجموعة في تلك السنة. التحليل الزمني بيحتاج سنتين على الأقل، وده محدود هنا ومذكور في المصادر.",
             "Every update in the snapshot falls in one year (" + y[0] + "), so no trend line is possible: " + fmt(yv(y[0])) + " datasets carry that year. Time analysis needs at least two years, and that limit is stated on the sources screen."), "proj")
      : legend([{ color: COLORS[0], label: t("عدد المجموعات", "Datasets") }]) +
        svgLine([{ pts: y.map(function (yy) { return [yy, yv(yy)]; }), color: COLORS[0], label: t("عدد المجموعات", "Datasets") }],
          { x0: y[0], x1: y[y.length - 1], dec: 0, aria: t("التحديثات حسب السنة", "Updates by year") })) +
    cap(t("كل نقطة عدد مجموعات البيانات اللي آخر تحديث ليها في تلك السنة. السنة اللي مافيهاش نقطة معناها مفيش تحديث مسجل فيها.",
          "Each point is the number of datasets whose last update falls in that year. A year with no point has no recorded update.")) + "</div>";
  var top = entCounts().slice(0, state.topn);
  h += '<div class="card"><h3>' + t("أكبر الجهات الناشرة", "Largest publishers") + "</h3>" + ex("chart:publishers") +
    svgBars(top.map(function (e, i) { return { label: e.name, v: e.n, color: COLORS[i % COLORS.length] }; }), { aria: t("أكبر الجهات الناشرة", "Largest publishers") }) +
    cap(t("طول العمود عدد مجموعات البيانات المنشورة من الجهة في اللقطة.", "Bar length is the number of datasets the publisher has in the snapshot.")) + "</div>";
  h += '<div class="card"><h3>' + t("أكثر المجموعات تحميلاً", "Most downloaded datasets") + "</h3>" +
    tbl([t("المجموعة", "Dataset"), t("الجهة", "Publisher"), t("التحميلات", "Downloads"), t("آخر تحديث", "Updated")],
      ROWS.slice().sort(function (a, b) { return (b.dl || 0) - (a.dl || 0); }).slice(0, 10).map(function (r) {
        return [esc(r.title), esc(r.entity), fmt(r.dl), esc(r.updated || "—")];
      })) + "</div>";
  return h;
}

function timelineSeries() {
  if (state.gran === "month") {
    var ms = months();
    return { pts: ms.map(function (m) { return [m, mv(m)]; }), labels: ms };
  }
  var y = years();
  return { pts: y.map(function (yy) { return [yy, yv(yy)]; }), labels: y };
}
function viewSeries() {
  var h = "<h2>" + t("السلاسل الزمنية", "Series") + "</h2>" +
    '<p class="lede">' + t("عدد مجموعات البيانات حسب تاريخ آخر تحديث، بال سنة أو بالشهر.", "Dataset counts by last-update date, by year or by month.") + "</p>" + ex("screen:series");
  h += '<div class="card"><div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="gran">' + t("الوحدة", "Unit") + '</label><select id="gran">' +
    '<option value="year"' + (state.gran === "year" ? " selected" : "") + ">" + t("سنة", "Year") + "</option>" +
    '<option value="month"' + (state.gran === "month" ? " selected" : "") + ">" + t("شهر", "Month") + "</option></select></div>" +
    '<div class="fld"><label for="topnS">' + t("عدد الجهات", "Publishers shown") + '</label><select id="topnS">' +
    [6, 12, 20, 30].map(function (n) { return '<option value="' + n + '"' + (state.topn === n ? " selected" : "") + ">" + n + "</option>"; }).join("") +
    "</select></div></div><div class=\"ctl-notes\">" + ex("ctl:granularity") + ex("ctl:topn") + ex("ctl:export") +
    '<button type="button" class="btn-sm" id="expSeries">' + t("تنزيل CSV", "Download CSV") + "</button></div></div>";
  var ser = timelineSeries();
  h += '<h3>' + (state.gran === "month" ? t("التحديثات حسب الشهر", "Updates by month") : t("التحديثات حسب السنة", "Updates by year")) + "</h3>" +
    ex(state.gran === "month" ? "chart:monthly" : "chart:timeline") +
    legend([{ color: COLORS[0], label: t("عدد المجموعات", "Datasets") }]) +
    svgLine([{ pts: ser.pts.map(function (p, i) { return [i, p[1]]; }), color: COLORS[0], label: t("عدد المجموعات", "Datasets") }],
      { x0: 0, x1: Math.max(1, ser.pts.length - 1), dec: 0, aria: t("سلسلة زمنية", "Time series") }) +
    cap(t("محور أفقي: " + (state.gran === "month" ? "شهور" : "سنين") + " بالترتيب. القيم الناقصة تظهر فراغاً في الخط، ومش صفراً.",
          "Horizontal axis: " + (state.gran === "month" ? "months" : "years") + " in order. A missing value leaves a gap in the line, not a zero.")) + "</div>";

  var rows = state.gran === "month"
    ? months().map(function (m) { return [esc(m), fmt(mv(m)), fmt(sumBy(ROWS.filter(function (r) { return monthOf(r) === m; }), "dl").sum), fmt(sumBy(ROWS.filter(function (r) { return monthOf(r) === m; }), "views").sum), fmt(sumBy(ROWS.filter(function (r) { return monthOf(r) === m; }), "api").sum)]; })
    : years().map(function (yy) { return [esc(String(yy)), fmt(yv(yy)), fmt(sumBy(rowsInYear(yy), "dl").sum), fmt(sumBy(rowsInYear(yy), "views").sum), fmt(sumBy(rowsInYear(yy), "api").sum)]; });
  h += '<div class="card"><h3>' + t("الجدول", "Table") + "</h3>" + ex("table:timeline") +
    tbl([t("الفترة", "Period"), t("المجموعات", "Datasets"), t("التحميلات", "Downloads"), t("المشاهدات", "Views"), t("استدعاءات", "API calls")], rows) + "</div>";
  return h;
}

function viewCompare() {
  var h = "<h2>" + t("مقارنة الجهات الناشرة", "Publishers") + "</h2>" +
    '<p class="lede">' + t("الجهات مرتبة بعدد مجموعات البيانات، مع نصيب كل جهة من الكتالوج.", "Publishers ranked by dataset count, with each one's share of the catalogue.") + "</p>" + ex("screen:compare");
  h += '<div class="card"><div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="metricS">' + t("المقياس", "Measure") + '</label><select id="metricS">' +
    Object.keys(METRICS).map(function (k) { return '<option value="' + k + '"' + (state.metric === k ? " selected" : "") + ">" + mname(k) + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label for="topnC">' + t("عدد الجهات", "Publishers shown") + '</label><select id="topnC">' +
    [6, 12, 20, 30].map(function (n) { return '<option value="' + n + '"' + (state.topn === n ? " selected" : "") + ">" + n + "</option>"; }).join("") +
    "</select></div></div><div class=\"ctl-notes\">" + ex("ctl:metric") + ex("ctl:topn") + "</div></div>";
  var tot = total();
  var all = ENT.map(function (e) {
    var rs = rowsOfEntity(e.name);
    return { name: e.name, n: e.n, dl: sumBy(rs, "dl").sum, views: sumBy(rs, "views").sum, api: sumBy(rs, "api").sum };
  });
  var key = state.metric;
  all.sort(function (a, b) { return (b[key] || 0) - (a[key] || 0); });
  var top = all.slice(0, state.topn);
  h += '<h3>' + mname(key) + "</h3>" + ex("chart:publishers") +
    svgBars(top.map(function (e, i) { return { label: e.name, v: e[key] || 0, color: COLORS[i % COLORS.length] }; }), { aria: mname(key) }) + "</div>";
  var cum = 0;
  h += '<div class="card"><h3>' + t("الجدول الكامل", "Full table") + "</h3>" + ex("table:publishers") +
    tbl([t("الجهة", "Publisher"), t("المجموعات", "Datasets"), t("النصيب", "Share"), t("تراكمي", "Cumulative"), t("التحميلات", "Downloads"), t("المشاهدات", "Views"), t("استدعاءات", "API")],
      all.map(function (e) {
        cum += e.n;
        return [esc(e.name), fmt(e.n), pct(share(e.n, tot)), pct(share(cum, tot)), fmt(e.dl), fmt(e.views), fmt(e.api)];
      })) + "</div>";
  return h;
}

/* ---------------- simulation ---------------- */
function simBase() {
  var y = years().filter(function (yy) { return yv(yy) !== null; });
  var last = y[y.length - 1];
  return { year: last, value: yv(last) };
}
function simRateRecent() {
  var y = years().filter(function (yy) { return yv(yy) !== null; }).slice(-4);
  if (y.length < 2) return null;
  var a = yv(y[0]), b = yv(y[y.length - 1]), n = y[y.length - 1] - y[0];
  if (!a || !b || !n) return null;
  return (Math.pow(b / a, 1 / n) - 1) * 100;
}
function viewSimulate() {
  var base = simBase(), rec = simRateRecent();
  if (state.sim.base === null) state.sim.base = base.value;
  var rate = state.sim.rate, hz = state.sim.horizon;
  var h = "<h2>" + t("محاكاة النمو", "Growth simulation") + "</h2>" +
    '<p class="lede">' + t("إسقاط حسابي لحجم الكتالوج من آخر سنة مقاسة، بمعدل نمو تختاره أنت. مفيش أي رقم هنا منشور من البوابة.",
      "An arithmetic projection of catalogue size from the last measured year, at a growth rate you choose. None of these figures is published by the portal.") + "</p>" + ex("screen:simulate");
  h += '<div class="card"><div class="controls"><div class="ctl-row">' +
    '<div class="fld"><label for="simRate">' + t("معدل النمو السنوي %", "Annual growth %") + '</label><input id="simRate" type="number" step="0.5" value="' + rate + '" style="width:110px"></div>' +
    '<div class="fld"><label for="simHz">' + t("آخر سنة", "Last year") + '</label><select id="simHz">' +
    [base.year + 3, base.year + 5, base.year + 10].map(function (yy) { return '<option value="' + yy + '"' + (hz === yy ? " selected" : "") + ">" + yy + "</option>"; }).join("") +
    "</select></div></div>" + '<div class="ctl-notes">' + ex("ctl:metric") + "</div></div>";
  var pts = [], labels = [];
  years().forEach(function (yy) { if (yv(yy) !== null) { pts.push([yy, yv(yy)]); labels.push(yy); } });
  var proj = [];
  var v = base.value;
  for (var yy2 = base.year + 1; yy2 <= hz; yy2++) { v = v * (1 + rate / 100); proj.push([yy2, v]); }
  var lines = [
    { pts: pts, color: COLORS[0], label: t("مقاس", "Measured") },
    { pts: [[base.year, base.value]].concat(proj), color: COLORS[2], dash: true, label: t("إسقاط", "Projection") }
  ];
  h += '<h3>' + t("المقاس والإسقاط", "Measured and projected") + "</h3>" + ex("chart:sim") + legend(lines) +
    svgLine(lines, { x0: pts[0][0], x1: hz, dec: 0, aria: t("المقاس والإسقاط", "Measured and projected") }) + "</div>";
  var final = proj.length ? proj[proj.length - 1][1] : base.value;
  h += '<div class="card"><h3>' + t("الأرقام", "The figures") + "</h3>" +
    figs([
      [t("آخر قيمة مقاسة", "Last measured"), fmt(base.value), "", base.year + ""],
      [t("سنة الإسقاط", "Projection year"), String(hz), "", t("اختيارك", "your choice")],
      [t("القيمة المتوقعة", "Projected value"), fmt(final), t("مجموعة", "datasets"), t("حساب البرنامج", "app arithmetic")],
      [t("الفرق عن المقاس", "Gap to measured"), sgn(final - base.value), t("مجموعة", "datasets"), "+" + fmt(((final / base.value) - 1) * 100, 1) + "%"]
    ]) +
    formula("projected(" + hz + ") = " + fmt(base.value) + " × (1 + " + fmt(rate, 1) + "/100)^" + (hz - base.year) + " = " + fmt(final)) +
    cap("<b>" + t("الافتراض", "Assumption") + ":</b> " + t("المعدل اللي اخترته يستمر ثابتاً كل سنة. لو التحديثات وقفت أو تسارعت، الرقم يتغير. المعدل التاريخي المحسوب من اللقطة: " + (rec === null ? "—" : fmt(rec, 1) + "%"),
      "The rate you chose holds every year. If updates stop or accelerate, the figure changes. The historical rate computed from the snapshot: " + (rec === null ? "—" : fmt(rec, 1) + "%"))) +
    concl(t("لو استمر التحديث بنسبة " + fmt(rate, 1) + "% سنوياً، يوصل عدد المجموعات إلى " + fmt(final) + " في " + hz + ". الرقم ده أداة تخطيط، ومش وعد: أي تغيير في وتيرة النشر يغيّره.",
      "If updates continue at " + fmt(rate, 1) + "% a year, the catalogue reaches " + fmt(final) + " datasets in " + hz + ". That is a planning figure, not a promise: any change in publishing pace moves it.")) + "</div>";
  return h;
}


/* ---------- verification table: figures as this app prints them ---------- */
function verifyRows() {
  var e = entRows(), f = fmtCounts();
  function fc(ext) { return rowsWithFormat(ext).length; }
  function topSum(k) { return e.slice(0, k).reduce(function (a, x) { return a + x.n; }, 0); }
  var dl = sumBy(ROWS, "dl"), vw = sumBy(ROWS, "views"), ap = sumBy(ROWS, "api");
  var ys = years().filter(function (y) { return yv(y) !== null; });
  var months = Object.keys(TL.by_month || {}).length;
  var zeroDl = ROWS.filter(function (r) { return r.dl === 0; }).length;
  var zeroAll = ROWS.filter(function (r) { return (r.dl || 0) === 0 && (r.views || 0) === 0 && (r.api || 0) === 0; }).length;
  var single = ROWS.filter(function (r) { return (r.formats || []).length === 1; }).length;
  var openF = ROWS.filter(function (r) { return (r.formats || []).some(function (x) { return ["CSV", "JSON", "XML"].indexOf(x) >= 0; }); }).length;
  var pdf = ROWS.filter(function (r) { return (r.formats || []).some(function (x) { return ["PDF", "DOC", "Word"].indexOf(x) >= 0; }); }).length;
  var ar = ST.arabic_titles || 0;
  var first = ys[0], last = ys[ys.length - 1];
  return [
    ["datasets", total()],
    ["entities", ENT.length],
    ["formats", FMT.length],
    ["years", ys.length],
    ["months", months],
    ["first_year", first],
    ["last_year", last],
    ["year_last_count", yv(last)],
    ["downloads_total", dl.sum],
    ["views_total", vw.sum],
    ["api_total", ap.sum],
    ["downloads_median", ST.downloads ? ST.downloads.median : null],
    ["downloads_max", ST.downloads ? ST.downloads.max : null],
    ["top1_count", e[0] ? e[0].n : null],
    ["top5_count", topSum(5)],
    ["top10_count", topSum(10)],
    ["csv", fc("CSV")],
    ["xlsx", fc("XLSX")],
    ["pdf_doc", pdf],
    ["single_format", single],
    ["open_format", openF],
    ["zero_downloads", zeroDl],
    ["zero_all", zeroAll],
    ["arabic_titles", ar],
    ["rows_raw", META.rows_raw || total()]
  ];
}
function verifyTable() {
  var rows = verifyRows();
  var h = '<div class="card"><h3>' + t("جدول التحقق", "Verification table") + "</h3>" +
    '<p class="tiny">' + t("الأرقام دي زي ما البرنامج بيطبعها من اللقطة. سكربت مستقل بيعيد حسابها من الصفوف الخام ويقارن.",
      "These figures are exactly as the app prints them from the snapshot. An independent script recomputes them from the raw rows and compares.") + "</p>" +
    '<div class="scroll" style="max-height:520px"><table id="vtab"><thead><tr><th>key</th><th>value</th></tr></thead><tbody>';
  rows.forEach(function (r) { h += '<tr><td><code>' + esc(r[0]) + '</code></td><td class="num">' + (r[1] === null || r[1] === undefined ? "—" : fmt(r[1])) + "</td></tr>"; });
  return h + "</tbody></table></div></div>";
}

/* ---------------- sources ---------------- */
function viewSources() {
  var h = "<h2>" + t("المصادر والمنهج", "Sources and method") + "</h2>" + ex("screen:sources");
  h += '<div class="card"><h3>' + t("المصدر", "Source") + "</h3>" +
    '<ul class="plain">' +
    "<li>" + t("الناشر: ", "Publisher: ") + esc(t(META.publisher_ar, META.publisher_en)) + "</li>" +
    "<li>" + t("البوابة: ", "Portal: ") + '<code>' + esc(META.portal) + "</code></li>" +
    "<li>" + t("المسار المستخدم: ", "Path used: ") + '<code>' + esc(META.api_path || "") + "</code></li>" +
    "<li>" + t("تاريخ السحب: ", "Retrieved: ") + esc(META.retrieved_utc || "") + "</li>" +
    "<li>" + t("الترخيص: ", "Licence: ") + esc(t(META.licence_ar || "", META.licence || "not stated on the page") || t("غير معلن على الصفحة", "not stated on the page")) +
    (META.licence_url ? ' · <a href="' + esc(META.licence_url) + '" target="_blank" rel="noopener">' + t("صفحة البوابة", "portal page") + "</a>" : "") + "</li>" +
    "<li>" + t("أرقام البوابة: ", "Portal counters: ") + t("مجموعات " + fmt(META.total_reported) + " · جهات " + fmt(META.entities_reported) + " · موارد " + fmt(META.resources) + " · موضوعات " + fmt(META.topics_reported),
      "datasets " + fmt(META.total_reported) + " · entities " + fmt(META.entities_reported) + " · resources " + fmt(META.resources) + " · topics " + fmt(META.topics_reported)) + "</li>" +
    "</ul></div>";
  h += '<div class="card"><h3>' + t("ما كان متاحاً وما لم يكن", "What was and was not reachable") + "</h3>" +
    '<ul class="plain">' +
    "<li>" + t("الكتالوج (العنوان، الجهة، الصيغ، تاريخ آخر تحديث، عدادات التحميل والمشاهدة والواجهة): متاح من واجهة القائمة في البوابة.",
               "The catalogue (title, publisher, formats, last-update date, download/view/API counters): available from the portal's listing endpoint.") + "</li>" +
    "<li>" + t("ملفات البيانات نفسها (XLSX/CSV) مستضافة على data.bayanat.ae، وهذا المضيف لم يستجب من خارج الإمارات أثناء البناء، فلم تُقرأ صفوف الملفات.",
               "The data files themselves (XLSX/CSV) are hosted on data.bayanat.ae, which did not respond from outside the UAE during the build, so the file rows were not read.") + "</li>" +
    "<li>" + t("تغطية اللقطة: " + fmt(total()) + " من " + fmt(reported()) + " مجموعة تعرضها البوابة (" + pct(covered()) + ").",
               "Snapshot coverage: " + fmt(total()) + " of the " + fmt(reported()) + " datasets the portal lists (" + pct(covered()) + ").") + "</li>" +
    "</ul></div>";
  h += verifyTable();
  h += '<div class="card"><h3>' + t("حدود الترخيص والاستخدام التجاري", "Licence limits and commercial use") + "</h3>" +
    note(t("البوابة مابتعلنش ترخيص مفتوح واحد على مستوى الموقع. الصفحة الرئيسية بتقول إن البيانات متاحة للاستخدام العام، والفوتر بيحيل على الشروط والأحكام مع حفظ الحقوق. كل صفحة مجموعة بيانات فيها حقل ترخيص خاص بيها لم يُقرأ في هذا البناء. قبل أي استخدام تجاري، راجع صفحة المجموعة والشروط على البوابة.",
           "The portal states no single site-wide open licence. Its home page says the data is available for public use, and the footer points to Terms and Conditions with rights reserved. Each dataset page carries its own licence field, which this build did not read. Check the dataset page and the terms before any commercial reuse.")) + "</div>";
  h += '<div class="card"><h3>' + t("مصر في هذا المصدر", "Egypt in this source") + "</h3>" +
    note(t("البوابة الإماراتية لا تغطي مصر: كل مجموعاتها من جهات حكومية إماراتية وموضوعاتها داخل الدولة. لا يوجد في هذا المشروع أي رقم مصري، ولم يُستنتج أي رقم مصري من بيانات إماراتية.",
           "This portal does not cover Egypt: every dataset comes from a UAE government entity and concerns the UAE. This project contains no Egyptian figure, and no Egyptian figure was inferred from UAE data."), "proj") +
    "<p class=\"tiny\">" + t("لبيانات مصر، راجع المشاريع التالية في نفس مجلد البيانات المفتوحة: «صحة مصر (HDX)»، «تعليم مصر (البنك الدولي)»، «تعداد مصر ٢٠١٧»، «البنك المركزي المصري — CBE Statistics»، «محاصيل وثروة حيوانية مصر (FAO)»، و«أطلس مصر».",
      "For Egypt, see these projects in the same Open Data folder: Egypt health (HDX), Egypt education (World Bank), Egypt 2017 census, Central Bank of Egypt statistics, Egypt FAOSTAT crops and livestock, and the Egypt atlas.") + "</p></div>";
  h += '<div class="card"><h3>' + t("كيف يُقرأ هذا البرنامج", "How to read this app") + "</h3>" +
    '<ul class="plain">' +
    "<li>" + t("كل رقم بيسمي حقله: عدد مجموعات، أو تحميلات، أو مشاهدات، أو استدعاءات واجهة، وسنته أو تاريخه.",
               "Every figure names its field: dataset count, downloads, views or API calls, with its year or date.") + "</li>" +
    "<li>" + t("السنين الناقصة تبقى فراغاً مسمى، ومش بتتملى بتقدير.", "Missing years stay named gaps and are never filled by estimation.") + "</li>" +
    "<li>" + t("الإسقاطات مكتوب عليها «إسقاط» ومعادلتها ظاهرة، ومفصولة عن المقاس.", "Projections are labelled as projections, with their formula shown and kept apart from measured figures.") + "</li>" +
    "</ul></div>";
  return h;
}
