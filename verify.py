#!/usr/bin/env python3
"""Independent check for the UAE Bayanat Open Data app.

Two independent things are compared:
  1. figures recomputed here, straight from data/raw/catalog_rows.json, with code that
     shares nothing with the app (separate de-duplication, separate counting);
  2. the same figures as the rendered page prints them, read out of the verification
     table on the app's sources screen in a real headless browser.

Run:  python3 verify.py
"""
import json, os, re, subprocess, sys, datetime, statistics, collections

ROOT = os.path.dirname(os.path.abspath(__file__))
APP = "file://" + os.path.join(ROOT, "app", "UAE-Bayanat.html") + "#sources"
RAW = os.path.join(ROOT, "data", "raw", "catalog_rows.json")
OUT = os.path.join(ROOT, "data", "verification.json")


def load_rows():
    return json.load(open(RAW, encoding="utf-8"))


def distinct(rows):
    """Independent de-duplication: one record per (title, publisher, update date)."""
    seen, out = set(), []
    for r in rows:
        if not r or not r[0]:
            continue
        k = ((r[1] or "").strip().lower(), (r[2] or "").strip().lower(), r[7])
        if k in seen:
            continue
        seen.add(k)
        out.append(r)
    return out


def expected(rows):
    d = distinct(rows)
    n = len(d)
    ents = collections.Counter(r[2] for r in d if r[2])
    years = collections.Counter(r[7][:4] for r in d if r[7])
    months = collections.Counter(r[7][:7] for r in d if r[7])
    fm = collections.Counter()
    for r in d:
        for f in (r[3] or "").split("|"):
            if f:
                fm[f] += 1
    dl = [r[4] for r in d if isinstance(r[4], (int, float))]
    vw = [r[5] for r in d if isinstance(r[5], (int, float))]
    ap = [r[6] for r in d if isinstance(r[6], (int, float))]
    top = ents.most_common()
    top5 = sum(c for _, c in top[:5])
    top10 = sum(c for _, c in top[:10])
    single = sum(1 for r in d if len([f for f in (r[3] or "").split("|") if f]) == 1)
    openf = sum(1 for r in d if set((r[3] or "").split("|")) & {"CSV", "JSON", "XML"})
    pdf = sum(1 for r in d if set((r[3] or "").split("|")) & {"PDF", "DOC", "Word"})
    zero_dl = sum(1 for r in d if r[4] == 0)
    zero_all = sum(1 for r in d if r[4] == 0 and r[5] == 0 and r[6] == 0)
    arabic = sum(1 for r in d if re.search(r"[\u0600-\u06FF]", r[1] or ""))
    ys = sorted(years)
    return {
        "datasets": n,
        "entities": len(ents),
        "formats": len(fm),
        "years": len(years),
        "months": len(months),
        "first_year": int(ys[0]),
        "last_year": int(ys[-1]),
        "year_last_count": years[ys[-1]],
        "downloads_total": sum(dl),
        "views_total": sum(vw),
        "api_total": sum(ap),
        "downloads_median": statistics.median(dl) if dl else None,
        "downloads_max": max(dl) if dl else None,
        "top1_count": top[0][1] if top else None,
        "top5_count": top5,
        "top10_count": top10,
        "csv": fm.get("CSV", 0),
        "xlsx": fm.get("XLSX", 0),
        "pdf_doc": pdf,
        "single_format": single,
        "open_format": openf,
        "zero_downloads": zero_dl,
        "zero_all": zero_all,
        "arabic_titles": arabic,
        "rows_raw": len([r for r in rows if r and r[0]]),
    }


def rendered():
    dom = subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
                          "--virtual-time-budget=9000", "--dump-dom", APP],
                         capture_output=True, text=True, timeout=180).stdout
    m = re.search(r'<table id="vtab">(.*?)</table>', dom, re.S)
    if not m:
        raise SystemExit("verification table not found in the rendered page")
    out = {}
    for tr in re.findall(r"<tr>(.*?)</tr>", m.group(1), re.S):
        cells = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if len(cells) != 2:
            continue
        key = re.sub(r"<[^>]+>", "", cells[0]).strip()
        val = re.sub(r"<[^>]+>", "", cells[1]).replace(",", "").strip()
        if val in ("—", ""):
            out[key] = None
            continue
        try:
            out[key] = float(val) if "." in val else int(val)
        except ValueError:
            out[key] = val
    return out


def main():
    rows = load_rows()
    exp = expected(rows)
    got = rendered()
    keys = sorted(exp)
    ok = 0
    print("%-18s %14s %14s  %s" % ("figure", "recomputed", "rendered", "verdict"))
    bad = []
    for k in keys:
        e, g = exp[k], got.get(k, "missing")
        same = (e == g) or (isinstance(e, (int, float)) and isinstance(g, (int, float)) and abs(e - g) <= 0.51)
        ok += 1 if same else 0
        if not same:
            bad.append(k)
        print("%-18s %14s %14s  %s" % (k, e, g, "PASS" if same else "FAIL"))
    print("\n%d / %d figures match between the independent recomputation and the rendered page" % (ok, len(keys)))
    json.dump({"checked_at": datetime.datetime.utcnow().isoformat() + "Z",
               "figures": len(keys), "passed": ok, "failed": bad,
               "recomputed": exp, "rendered": got}, open(OUT, "w"), indent=1)
    return 0 if ok == len(keys) else 1


if __name__ == "__main__":
    sys.exit(main())
