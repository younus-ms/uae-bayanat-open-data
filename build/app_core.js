/* ============================================================================
   بيانات الإمارات المفتوحة — UAE Bayanat Open Data
   Single-file offline app built from a snapshot of the UAE Open Data Portal
   (bayanat.ae) catalogue: every published dataset with its publisher, formats,
   last-update date and the portal's own download / view / API-call counters.
   Part 1: data, language, formatting, small helpers.
   ========================================================================== */
(function () {
"use strict";

var D = JSON.parse(document.getElementById("uae-data").textContent);
var META = D.meta, TL = D.timeline || { by_year: {}, by_month: {} };
var ENT = D.entities || [], FMT = D.formats || [], FSET = D.format_sets || [];
var KW = D.keywords || {}, ST = D.stats || {}, ROWS = D.datasets || [];

/* ---------- language ---------- */
var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
var DEFLANG = lsGet("uae.deflang", "ar") === "en" ? "en" : "ar";
var LANG = lsGet("uae.lang", DEFLANG) === "en" ? "en" : "ar";
function isAr() { return LANG === "ar"; }
function t(a, b) { return LANG === "ar" ? a : b; }

/* ---------- DOM ---------- */
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function nd(s) { return '<bdi class="nd">' + s + "</bdi>"; }

/* ---------- numbers ---------- */
function fmt(v, dec) {
  if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) return "—";
  var d = dec === undefined ? 0 : dec;
  var x = Number(v);
  if (Math.abs(x) >= 1000 && d === 0) return x.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function sgn(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return (v > 0 ? "+" : v < 0 ? "−" : "") + fmt(Math.abs(v), dec);
}
function pct(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : fmt(v, dec === undefined ? 1 : dec) + "%"; }
function share(a, b) { return b ? (a / b) * 100 : null; }

/* ---------- catalogue access ---------- */
function years() { return Object.keys(TL.by_year || {}).map(Number).sort(function (a, b) { return a - b; }); }
function months() { return Object.keys(TL.by_month || {}).sort(); }
function yv(y) { var v = (TL.by_year || {})[y]; return v === undefined ? null : v; }
function mv(m) { var v = (TL.by_month || {})[m]; return v === undefined ? null : v; }
function total() { return ST.datasets || ROWS.length; }
function reported() { return META.total_reported || total(); }
function covered() { return reported() ? (total() / reported()) * 100 : null; }

function entCounts() { return ENT.slice().sort(function (a, b) { return b.n - a.n; }); }
function fmtCounts() { return FMT.slice().sort(function (a, b) { return b.n - a.n; }); }
function rowsOfEntity(name) { return ROWS.filter(function (r) { return r.entity === name; }); }
function rowsWithFormat(ext) { return ROWS.filter(function (r) { return (r.formats || []).indexOf(ext) >= 0; }); }
function sumBy(rows, key) {
  var s = 0, n = 0;
  rows.forEach(function (r) { if (typeof r[key] === "number" && isFinite(r[key])) { s += r[key]; n++; } });
  return { sum: s, n: n, mean: n ? s / n : null };
}
function median(arr) {
  var a = arr.slice().sort(function (x, y) { return x - y; });
  if (!a.length) return null;
  var m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function quantile(arr, p) {
  var a = arr.slice().sort(function (x, y) { return x - y; });
  if (!a.length) return null;
  var i = Math.min(a.length - 1, Math.max(0, Math.round(p * (a.length - 1))));
  return a[i];
}
function gini(values) {
  var a = values.filter(function (v) { return typeof v === "number" && isFinite(v) && v >= 0; }).sort(function (x, y) { return x - y; });
  var n = a.length; if (n < 2) return null;
  var s = 0; for (var i = 0; i < n; i++) s += a[i];
  if (s === 0) return null;
  var acc = 0;
  for (var j = 0; j < n; j++) acc += (j + 1) * a[j];
  return (2 * acc) / (n * s) - (n + 1) / n;
}
function hhi(counts) {
  var tot = counts.reduce(function (a, b) { return a + b; }, 0);
  if (!tot) return null;
  return counts.reduce(function (a, c) { return a + Math.pow((c / tot) * 100, 2); }, 0);
}
function pearson(pairs) {
  var n = pairs.length; if (n < 3) return null;
  var sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  pairs.forEach(function (p) { sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; syy += p[1] * p[1]; sxy += p[0] * p[1]; });
  var num = n * sxy - sx * sy;
  var den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  return den === 0 ? null : num / den;
}
function yearOf(r) { return r.updated ? Number(String(r.updated).slice(0, 4)) : null; }
function monthOf(r) { return r.updated ? String(r.updated).slice(0, 7) : null; }
function rowsInYear(y) { return ROWS.filter(function (r) { return yearOf(r) === Number(y); }); }
function rowsBetween(a, b) { return ROWS.filter(function (r) { return r.updated && r.updated >= a && r.updated <= b; }); }
function daysBetween(a, b) { return Math.round((new Date(b + "T00:00:00Z") - new Date(a + "T00:00:00Z")) / 86400000); }

/* ---------- fragments ---------- */
function prov(code, extra) {
  var s = nd(code) + " · " + esc(t("بوابة البيانات المفتوحة الإماراتية", "UAE Open Data Portal"));
  if (extra) s += " · " + extra;
  return '<div class="prov">' + s + "</div>";
}
function figs(items) {
  var h = '<div class="figs">';
  items.forEach(function (f) {
    h += '<div class="fig"><div class="fl">' + f[0] + '</div><div class="fv">' + f[1] +
      (f[2] ? '<span class="fu">' + f[2] + "</span>" : "") + "</div>" +
      (f[3] ? '<div class="fn">' + f[3] + "</div>" : "") + "</div>";
  });
  return h + "</div>";
}
function formula(txt) { return '<div class="formula">' + esc(txt) + "</div>"; }
function note(txt, cls) { return '<div class="note' + (cls ? " " + cls : "") + '">' + txt + "</div>"; }
function concl(txt) { return '<div class="concl"><span class="cl">' + t("الخلاصة", "Conclusion") + "</span>" + txt + "</div>"; }
function cap(txt) { return '<div class="cap">' + txt + "</div>"; }
function tbl(headers, rows, cls) {
  var h = '<div class="scroll"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>";
  headers.forEach(function (x) { h += "<th>" + x + "</th>"; });
  h += "</tr></thead><tbody>";
  rows.forEach(function (r) {
    h += "<tr>";
    r.forEach(function (cell, i) {
      if (cell && typeof cell === "object" && cell.html !== undefined) h += "<td" + (cell.cls ? ' class="' + cell.cls + '"' : "") + ">" + cell.html + "</td>";
      else h += "<td" + (i > 0 ? ' class="num"' : "") + ">" + cell + "</td>";
    });
    h += "</tr>";
  });
  return h + "</tbody></table></div>";
}
function toast(msg) {
  var box = el("toast"); if (!box) return;
  box.textContent = msg; box.classList.add("on");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { box.classList.remove("on"); }, 2600);
}
function csvDownload(name, rows) {
  var out = rows.map(function (r) {
    return r.map(function (c) {
      var s = c === null || c === undefined ? "" : String(c);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(",");
  }).join("\r\n");
  var blob = new Blob(["\ufeff" + out], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(t("تم تنزيل الملف: ", "File downloaded: ") + name);
}
