/* ============================================================================
   Part 6: wiring, routing, self-test
   ========================================================================== */
var ERRORS = [];
function view() {
  var h = "";
  try {
    if (state.screen === "overview") h = viewOverview();
    else if (state.screen === "series") h = viewSeries();
    else if (state.screen === "compare") h = viewCompare();
    else if (state.screen === "simulate") h = viewSimulate();
    else if (state.screen === "analyses") h = viewAnalyses();
    else h = viewSources();
  } catch (e) { ERRORS.push(state.screen + ": " + e.message + " @ " + (e.stack || "").split("\n")[1]); h = note("Error: " + esc(e.message + " @ " + (e.stack || "").split("\n")[1])); }
  return h;
}
function render() {
  renderHead(); renderTabs();
  var v = el("view"); if (v) v.innerHTML = view();
  var bar = el("posbar"); if (bar) bar.classList.remove("on");
  renderFoot();
  if (state.screen === "analyses") {
    var q = el("anaQ");
    if (q) q.addEventListener("input", function () { state.anaQ = q.value; applyAnaFilter(); });
    var ea = el("expAna");
    if (ea) ea.addEventListener("click", function () {
      csvDownload("uae-analyses.csv", [["n", "section", "title_en", "title_ar"]].concat(
        ANA.map(function (a) { return [a.n, a.sec, a.t[1], a.t[0]]; })));
    });
    if (state.jump) { var tgt = el("a" + state.jump); if (tgt) tgt.scrollIntoView(); state.jump = null; }
  }
  if (state.screen === "series") {
    var g = el("gran"); if (g) g.addEventListener("change", function () { state.gran = g.value; render(); });
    var tn = el("topnS"); if (tn) tn.addEventListener("change", function () { state.topn = Number(tn.value); render(); });
    var es = el("expSeries");
    if (es) es.addEventListener("click", function () {
      var rows = [["period", "datasets", "downloads", "views", "api_calls"]];
      if (state.gran === "month") months().forEach(function (m) {
        var rs = ROWS.filter(function (r) { return monthOf(r) === m; });
        rows.push([m, mv(m), sumBy(rs, "dl").sum, sumBy(rs, "views").sum, sumBy(rs, "api").sum]);
      });
      else years().forEach(function (y) {
        var rs = rowsInYear(y);
        rows.push([y, yv(y), sumBy(rs, "dl").sum, sumBy(rs, "views").sum, sumBy(rs, "api").sum]);
      });
      csvDownload("uae-series.csv", rows);
    });
  }
  if (state.screen === "compare") {
    var ms = el("metricS"); if (ms) ms.addEventListener("change", function () { state.metric = ms.value; render(); });
    var tc = el("topnC"); if (tc) tc.addEventListener("change", function () { state.topn = Number(tc.value); render(); });
  }
  if (state.screen === "simulate") {
    var rr = el("simRate"); if (rr) rr.addEventListener("change", function () { state.sim.rate = Number(rr.value); render(); });
    var hz = el("simHz"); if (hz) hz.addEventListener("change", function () { state.sim.horizon = Number(hz.value); render(); });
  }
  setHash();
}
function boot() {
  var m = /[?&]lang=(ar|en)/.exec(location.search);
  if (m) { LANG = m[1]; lsSet("uae.lang", LANG); }
  var dl = document.querySelector("[data-deflang]");
  if (dl) { dl.value = DEFLANG; dl.addEventListener("change", function () { setDefLang(dl.value); }); }
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  document.addEventListener("click", function (ev) {
    var tb = ev.target.closest ? ev.target.closest("[data-tab]") : null;
    if (tb) { state.screen = tb.getAttribute("data-tab"); render(); window.scrollTo(0, 0); return; }
    var go = ev.target.closest ? ev.target.closest("[data-goto]") : null;
    if (go) { ev.preventDefault(); var n = go.getAttribute("data-goto"); var tgt = el("a" + n); if (tgt) tgt.scrollIntoView(); return; }
    var cp = ev.target.closest ? ev.target.closest("[data-copy]") : null;
    if (cp) {
      var nn = cp.getAttribute("data-copy");
      var url = location.href.split("#")[0] + "#a" + nn;
      try { navigator.clipboard.writeText(url); toast(t("تم نسخ الرابط", "Link copied")); } catch (e) { toast(url); }
      return;
    }
  });
  readHash();
  render();
  if (/[?&]selftest=1/.test(location.search)) selfTest();
}
function selfTest() {
  var rep = { errors: [], steps: 0, langs: {} };
  var tabIds = TABS.map(function (x) { return x.id; });
  ["ar", "en"].forEach(function (lg) {
    LANG = lg; render();
    var r = { screens: {}, analyses: 0, details: 0, charts: 0, tables: 0 };
    tabIds.forEach(function (id) {
      state.screen = id; render();
      var v = el("view");
      var txt = v.textContent || "";
      r.screens[id] = { chars: txt.length, charts: v.querySelectorAll("svg.chart").length, tables: v.querySelectorAll("table").length, expl: v.querySelectorAll("details.explain").length };
      r.charts += v.querySelectorAll("svg.chart").length;
      r.tables += v.querySelectorAll("table").length;
      rep.steps++;
    });
    state.screen = "analyses"; render();
    ANA.forEach(function (a) {
      var card = el("a" + a.n);
      if (card && (card.textContent || "").length > 120) r.analyses++;
      r.details += card ? card.querySelectorAll("details.explain").length : 0;
    });
    document.querySelectorAll("details.explain").forEach(function (x) { x.open = true; rep.steps++; });
    var q = el("anaQ"); if (q) { q.value = lg === "ar" ? "جهة" : "publisher"; q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }
    state.screen = "series"; render();
    var g = el("gran"); if (g) { g.value = "month"; g.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    state.screen = "compare"; render();
    var ms = el("metricS"); if (ms) { ms.value = "dl"; ms.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    state.screen = "simulate"; render();
    var rr = el("simRate"); if (rr) { rr.value = "12"; rr.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var hz = el("simHz"); if (hz) { hz.value = hz.options[hz.options.length - 1].value; hz.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    rep.langs[lg] = r;
  });
  rep.errors = ERRORS.slice();
  rep.counts = { analyses: ANA.length, sections: SECS.length, datasets: total(), entities: ENT.length, formats: FMT.length };
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = "SELFTEST " + JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
}
boot();
})();
