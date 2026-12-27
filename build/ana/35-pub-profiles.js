/* ============================================================================
   Section 3b — one profile per leading publisher (generated from the data)
   ========================================================================== */
sec("pubprof", "ملفات الجهات الكبرى", "Leading publisher profiles");

(function () {
  var list = entRows().slice(0, 20);
  list.forEach(function (p, i) {
    ana({ sec: "pubprof",
      t: ["ملف الجهة: " + p.name, "Publisher profile: " + p.name],
      s: ["الترتيب " + (i + 1) + " في عدد المجموعات: النصيب، والاستخدام، والصيغ.", "Rank " + (i + 1) + " by dataset count: share, use and formats."],
      ex: { what: ["بيجمع كل ما يتعلق بجهة واحدة: عدد مجموعاتها، نصيبها من الكتالوج، تحميلاتها ومشاهداتها واستدعاءاتها، والصيغ اللي بتقدمها.",
                   "It gathers everything about one publisher: dataset count, share of the catalogue, downloads, views, API calls and the formats it offers."],
            ana: ["زي ملف تعريف بمورد واحد: إيه بيورد، وبكام، ومين بيشتري منه.",
                  "Like a profile of one supplier: what it supplies, how much, and who buys."],
            why: ["الملف بيخلي المقارنة بين الجهات ممكنة برقم واحد لكل جهة، بدل انطباع عام.",
                  "The profile makes publishers comparable on one page instead of by impression."] },
      run: function () {
        var tot = total(), dlAll = sumBy(ROWS, "dl").sum;
        var fm = {}; p.rows.forEach(function (r) { (r.formats || []).forEach(function (f) { fm[f] = (fm[f] || 0) + 1; }); });
        var fml = Object.keys(fm).sort(function (a, b) { return fm[b] - fm[a]; }).map(function (k) { return k + " (" + fm[k] + ")"; }).join(" · ");
        var rankDl = entRows().slice().sort(function (a, b) { return b.dl - a.dl; }).findIndex(function (x) { return x.name === p.name; }) + 1;
        return {
          html: figs([[t("مجموعات", "Datasets"), fmt(p.n), "", t("الترتيب " + (i + 1) + " من " + ENT.length, "rank " + (i + 1) + " of " + ENT.length)],
                      [t("النصيب", "Share"), pct(share(p.n, tot)), "", t("من المحفوظ", "of stored")],
                      [t("التحميلات", "Downloads"), fmt(p.dl), "", t("ترتيبها " + rankDl, "rank " + rankDl)],
                      [t("استدعاءات الواجهة", "API calls"), fmt(p.api), "", t("الصيغ: " + (fml || "—"), "formats: " + (fml || "—"))]]),
          f: "share = " + fmt(p.n) + " / " + fmt(tot) + " = " + pct(share(p.n, tot)) + "\ndownloads_per_dataset = " + fmt(p.dl) + " / " + fmt(p.n) + " = " + fmt(p.dl / (p.n || 1), 1),
          as: t("العدادات زي ما نشرتها البوابة، والنصيب من الصفوف المحفوظة مش من الرقم المعلن.",
                "Counters are as the portal publishes them; the share is of stored rows, not the published total."),
          cn: t(p.name + " بتنشر " + fmt(p.n) + " مجموعة (" + pct(share(p.n, tot)) + " من الكتالوج المحفوظ)، بتحميلات " + fmt(p.dl) +
                " أي " + fmt(p.dl / (p.n || 1), 1) + " لكل مجموعة، وترتيبها " + rankDl + " في الاستخدام. " +
                (rankDl < i + 1 ? "استخدامها أعلى من حجمها، فمحتواها مطلوب." : rankDl > i + 1 ? "استخدامها أقل من حجمها، فعندها مجال تحسين في الصيغ والتوثيق." : "حجمها واستخدامها متوافقين."),
                p.name + " publishes " + fmt(p.n) + " datasets (" + pct(share(p.n, tot)) + " of the stored catalogue), with " + fmt(p.dl) +
                " downloads, " + fmt(p.dl / (p.n || 1), 1) + " per dataset, ranking " + rankDl + " on use. " +
                (rankDl < i + 1 ? "Its use is higher than its size, so its content is in demand." : rankDl > i + 1 ? "Its use is lower than its size, leaving room to improve formats and documentation." : "Its size and use match."))
        };
      }});
  });
})();
