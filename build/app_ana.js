/* ============================================================================
   Part 5: the numbered analyses — framework
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) { o.n = ANA.length + 1; ANA.push(o); return o; }
function secName(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en); return ""; }

function anaBody(a) {
  var r;
  try { r = a.run(); }
  catch (e) { ERRORS.push("analysis " + a.n + ": " + e.message); return note("Analysis " + a.n + " failed: " + esc(e.message)); }
  var h = r.html || "";
  if (r.f) h += formula(r.f);
  if (r.as) h += cap("<b>" + t("الافتراض", "Assumption") + ":</b> " + r.as);
  if (r.cn) h += concl(r.cn);
  return h;
}
function anaExplain(a) {
  var e = a.ex;
  if (!e) return "";
  function row(label, pair, fallback) {
    if (!pair) return fallback ? '<p><span class="ex-l">' + label + "</span>" + fallback + "</p>" : "";
    return '<p><span class="ex-l">' + label + "</span>" + t(pair[0], pair[1]) + "</p>";
  }
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    row(t("ما الذي يقيسه", "What it measures"), e.what) +
    row(t("مثال من الحياة", "An everyday analogy"), e.ana) +
    row(t("من أين تأتي الأرقام", "Where the numbers come from"), e.where,
        t("من اللقطة المخزنة داخل البرنامج: صفوف الكتالوج المسحوبة من بوابة البيانات المفتوحة، وكل رقم بيسمي حقله.",
          "From the snapshot stored inside the app: catalogue rows taken from the UAE Open Data Portal, with every figure naming its field.")) +
    row(t("لماذا يهم", "Why it matters"), e.why) +
    "</div></details>";
}
function anaCard(a) {
  var lbl = t("نسخ رابط التحليل ", "Copy link to analysis ");
  return '<section class="ana" id="a' + a.n + '" data-n="' + a.n + '" data-sec="' + a.sec + '">' +
    '<div class="ana-h"><span class="ana-n" aria-hidden="true">' + a.n + "</span>" +
    '<div><h4 class="ana-t">' + esc(t(a.t[0], a.t[1])) + "</h4>" +
    '<div class="ana-s">' + esc(t(a.s[0], a.s[1])) + "</div></div>" +
    '<button type="button" class="ana-link" data-copy="' + a.n + '" title="' + esc(lbl + a.n) + '" aria-label="' + esc(lbl + a.n) + '">' +
    t("رابط", "Link") + "</button></div>" +
    '<div class="ana-b">' + anaBody(a) + "</div>" + anaExplain(a) + "</section>";
}
function normQ(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim();
}
function viewAnalyses() {
  var h = "<h2>" + t("التحليلات المرقّمة", "Numbered analyses") + "</h2>" +
    '<p class="lede">' + t("كل تحليل بيحسب أرقامه من اللقطة المخزنة، وبيعرض المعادلة والافتراض والخلاصة المستخرجة من الأرقام.",
      "Each analysis computes its figures from the stored snapshot and shows the formula, the assumption and the conclusion drawn from the numbers.") + "</p>" + ex("screen:analyses");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld" style="flex:1 1 320px">' +
    '<label for="anaQ">' + t("ابحث في التحليلات", "Search the analyses") + '</label>' +
    '<input id="anaQ" type="search" value="' + esc(state.anaQ) + '" placeholder="' +
    esc(t("مثال: جهة، صيغة، تحميلات، 12", "e.g. publisher, format, downloads, 12")) + '" style="width:100%"></div></div>' +
    '<div class="ctl-notes">' + ex("ctl:export") + '<button type="button" class="btn-sm" id="expAna">' + t("تنزيل قائمة التحليلات CSV", "Download analysis list CSV") + "</button></div></div>";
  h += '<div class="toc">';
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="toc-s"><div class="toc-h">' + esc(t(s.ar, s.en)) + " · " + list.length + "</div><div class=\"toc-l\">" +
      list.map(function (a) { return '<a href="#a' + a.n + '" data-goto="' + a.n + '"><span class="toc-n">' + a.n + "</span>" + esc(t(a.t[0], a.t[1])) + "</a>"; }).join("") +
      "</div></div>";
  });
  h += "</div></div>";
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="sec-h"><h3>' + esc(t(s.ar, s.en)) + "</h3><span><bdi>" + list[0].n + "–" + list[list.length - 1].n + "</bdi></span></div>";
    list.forEach(function (a) {
      a._q = normQ([a.n, a.t[0], a.t[1], a.s[0], a.s[1]].join(" "));
      h += anaCard(a);
    });
  });
  return h;
}
function applyAnaFilter() {
  var q = normQ(state.anaQ);
  ANA.forEach(function (a) {
    var card = el("a" + a.n); if (!card) return;
    card.style.display = (!q || (a._q && a._q.indexOf(q) >= 0)) ? "" : "none";
  });
  document.querySelectorAll(".sec-h").forEach(function (sh) {
    var nx = sh.nextElementSibling, any = false;
    while (nx && nx.classList && nx.classList.contains("ana")) {
      if (nx.style.display !== "none") any = true;
      nx = nx.nextElementSibling;
    }
    sh.style.display = any ? "" : "none";
  });
}

/*__ANALYSES__*/
