/* ============================================================================
   Section 6 — format profiles, sector keywords, and use mix (generated)
   ========================================================================== */
sec("fmtprof", "ملفات الصيغ", "Format profiles");
sec("kw", "القطاعات من عناوين المجموعات", "Sectors from dataset titles");
sec("mix", "تركيبة الاستخدام لكل جهة", "Use mix per publisher");

(function () {
  fmtCounts().forEach(function (f) {
    ana({ sec: "fmtprof",
      t: ["ملف الصيغة: " + f.ext, "Format profile: " + f.ext],
      s: ["كام مجموعة بتقدم " + f.ext + "، ونصيبها، ومتوسط استخدامها.", "How many datasets offer " + f.ext + ", their share and mean use."],
      ex: { what: ["بيجمع كل مجموعات صيغة واحدة ويقارن استخدامها بمتوسط الكتالوج.",
                   "It gathers every dataset in one format and compares their use with the catalogue mean."],
            ana: ["زي ما تقارن مبيعات قسم كامل بمتوسط المحل.",
                  "Like comparing one department's sales with the shop average."],
            why: ["لو صيغة معينة استخدامها أعلى، فالمستخدمين بيفضلوها، وده بيوجه قرار النشر.",
                  "If a format's use runs higher, users prefer it, which should steer publishing decisions."] },
      run: function () {
        var rs = rowsWithFormat(f.ext), dl = sumBy(rs, "dl").sum, vw = sumBy(rs, "views").sum, api = sumBy(rs, "api").sum;
        var allDl = sumBy(ROWS, "dl").sum, allN = total();
        var perDs = dl / (rs.length || 1), allPer = allDl / (allN || 1);
        return {
          html: figs([[t("مجموعات", "Datasets"), fmt(rs.length), "", t("النصيب", "share") + " " + pct(share(rs.length, allN))],
                      [t("تحميلات", "Downloads"), fmt(dl), "", pct(share(dl, allDl)) + " " + t("من الكل", "of all")],
                      [t("لكل مجموعة", "Per dataset"), fmt(perDs, 1), "", t("متوسط الكتالوج " + fmt(allPer, 1), "catalogue mean " + fmt(allPer, 1))],
                      [t("استدعاءات", "API calls"), fmt(api), "", ""]]),
          f: "per_dataset(" + f.ext + ") = " + fmt(dl) + " / " + fmt(rs.length) + " = " + fmt(perDs, 1) + " vs catalogue " + fmt(allPer, 1),
          as: t("المجموعة ممكن تقدم أكتر من صيغة، فالمجموعات في الصيغ المختلفة بتتداخل.",
                "A dataset can offer several formats, so format groups overlap."),
          cn: t("صيغة " + f.ext + " في " + fmt(rs.length) + " مجموعة، بمتوسط " + fmt(perDs, 1) + " تحميل لكل مجموعة مقابل " + fmt(allPer, 1) + " للكتالوج. " +
                (perDs > allPer ? "يعني الصيغة دي بتتحمل أكتر من المتوسط، فالمستخدمين بيفضلوها." : "يعني الصيغة دي أقل من المتوسط في الاستخدام، وممكن تكون بديل مش أساسي."),
                "Format " + f.ext + " appears in " + fmt(rs.length) + " datasets, averaging " + fmt(perDs, 1) + " downloads per dataset against " + fmt(allPer, 1) + " for the catalogue. " +
                (perDs > allPer ? "So this format is downloaded above average and users prefer it." : "So this format sits below average use and is likely a fallback rather than a primary."))
        };
      }});
  });
})();

(function () {
  var keys = Object.keys(KW);
  keys.forEach(function (k) {
    ana({ sec: "kw",
      t: ["قطاع بالكلمات المفتاحية: " + k, "Sector by title keywords: " + k],
      s: ["المجموعات اللي عنوانها بيدل على القطاع ده.", "Datasets whose titles point to this sector."],
      ex: { what: ["بيدور على كلمات مفتاحية في عناوين المجموعات ويجمع اللي يخص القطاع.",
                   "It searches title keywords and gathers the datasets that belong to the sector."],
            ana: ["زي ما تفرز كتب المكتبة بالعنوان لما ماتكونش مفهرسة بالموضوع.",
                  "Like sorting library books by title when they are not catalogued by subject."],
            why: ["البوابة مش بتعطي موضوع لكل مجموعة في الكتالوج المسحوب، فالعنوان أقرب دليل متاح.",
                  "The harvested catalogue carries no subject per dataset, so the title is the closest available signal."] },
      run: function () {
        var n = (KW[k] || {}).n || 0, samples = (KW[k] || {}).samples || [];
        var rs = ROWS.filter(function (r) { var tt = (r.title || "").toLowerCase(); return (KW[k].samples || []).length && false; });
        return {
          html: figs([[t("مجموعات", "Datasets"), fmt(n), "", t("النصيب", "share") + " " + pct(share(n, total()))],
                      [t("أمثلة", "Examples"), esc((samples[0] || "—").slice(0, 46)), "", esc((samples[1] || "").slice(0, 46))],
                      [t("ثاني مثال", "Another"), esc((samples[2] || "—").slice(0, 46)), "", ""]]),
          f: "count = |{d : title(d) contains a " + k + " keyword}| = " + n + " ; share = " + pct(share(n, total())),
          as: t("التصنيف بالعنوان تقريبي: مجموعة عن «تمويل المستشفيات» ممكن تتحسب صحة أو اقتصاد.",
                "Title-based classification is approximate: a dataset on hospital financing may count as health or economy."),
          cn: t("القطاع " + k + " بيغطي " + fmt(n) + " مجموعة (" + pct(share(n, total())) + ") حسب العنوان. " +
                (share(n, total()) > 15 ? "ده قطاع كبير في الكتالوج، وبيبان إنه أولوية نشر." : "ده قطاع صغير نسبياً في الكتالوج."),
                "The " + k + " sector covers " + fmt(n) + " datasets (" + pct(share(n, total())) + ") by title. " +
                (share(n, total()) > 15 ? "That is a large sector in the catalogue and looks like a publishing priority." : "That is a relatively small sector in the catalogue."))
        };
      }});
  });
})();

(function () {
  entRows().slice(0, 10).forEach(function (p) {
    ana({ sec: "mix",
      t: ["تركيبة الاستخدام: " + p.name, "Use mix: " + p.name],
      s: ["التحميلات مقابل المشاهدات مقابل الاستدعاءات لهذه الجهة.", "Downloads against views against API calls for this publisher."],
      ex: { what: ["بيقارن الأنواع الثلاثة للاستخدام عند جهة واحدة، ويحسب نسبتها لبعض.",
                   "It compares the three kinds of use for one publisher and their ratios."],
            ana: ["زي ما تشوف عميل بيشتري مباشرة ولا بيسأل الأول ولا بيطلب بالجملة.",
                  "Like seeing whether a customer buys directly, asks first, or orders wholesale."],
            why: ["التركيبة بتقول نوع الجمهور: بشر بيدوروا، ولا أنظمة بتسحب البيانات آلياً.",
                  "The mix shows the audience: humans searching, or systems pulling data automatically."] },
      run: function () {
        var per = p.dl / (p.views || 1), apiShare = share(p.api, (p.api + p.dl) || 1);
        return {
          html: figs([[t("تحميلات", "Downloads"), fmt(p.dl), "", ""],
                      [t("مشاهدات", "Views"), fmt(p.views), "", ""],
                      [t("استدعاءات", "API calls"), fmt(p.api), "", t("نصيبها من (استدعاء + تحميل)", "share of (API + downloads)") + " " + pct(apiShare)],
                      [t("تحميل لكل مشاهدة", "Downloads per view"), fmt(per, 2), "", ""]]),
          f: "api_share = " + fmt(p.api) + " / (" + fmt(p.api) + " + " + fmt(p.dl) + ") = " + pct(apiShare),
          as: t("الاستدعاءات ممكن تكون من نفس المستخدم اللي بيحمل، فالنسب مش مستخدمين مختلفين.",
                "API calls may come from the same user who downloads, so the ratios are not distinct users."),
          cn: t(p.name + ": " + fmt(p.dl) + " تحميل و" + fmt(p.views) + " مشاهدة و" + fmt(p.api) + " استدعاء. " +
                (apiShare > 20 ? "الاستخدام الآلي واضح عندها، وده بيخليها مهمة لأنظمة تانية." : "استخدامها بشري في أغلبه، والاستخدام الآلي محدود."),
                p.name + ": " + fmt(p.dl) + " downloads, " + fmt(p.views) + " views and " + fmt(p.api) + " API calls. " +
                (apiShare > 20 ? "Machine use is visible here, which makes it important to other systems." : "Its use is mostly human, with limited machine use."))
        };
      }});
  });
})();
