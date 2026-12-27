#!/usr/bin/env python3
"""Build the offline snapshot for the UAE Bayanat Open Data app.

Input : data/raw/catalog_rows.json  - rows harvested from the portal's own listing API
        data/raw/meta.json          - portal totals, licence, retrieval facts
Output: data/snapshot.json

Every aggregate here is computed from the harvested rows only. The snapshot records
how many datasets the portal reports in total and how many rows were harvested, so the
app can state its coverage instead of implying the sample is the whole catalogue.
"""
import json, os, statistics, datetime, collections, re

ROOT = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ROOT, "data", "raw")

def load():
    rows = json.load(open(os.path.join(RAW, "catalog_rows.json"), encoding="utf-8"))
    meta = json.load(open(os.path.join(RAW, "meta.json"), encoding="utf-8"))
    return rows, meta

def to_rec(r):
    return {
        "id": r[0], "title": r[1], "entity": r[2],
        "formats": [f for f in (r[3] or "").split("|") if f],
        "dl": r[4], "views": r[5], "api": r[6], "updated": r[7],
    }

def main():
    rows, meta = load()
    recs, seen = [], set()
    raw = 0
    for r in rows:
        if not r or not r[0]:
            continue
        raw += 1
        # the portal lists some datasets more than once with different ids but identical
        # title / publisher / update date; keep one record per real dataset
        key = ((r[1] or "").strip().lower(), (r[2] or "").strip().lower(), r[7])
        if key in seen:
            continue
        seen.add(key)
        recs.append(to_rec(r))

    def year(rec):
        u = rec.get("updated")
        return int(u[:4]) if u and len(u) >= 4 else None

    def month(rec):
        u = rec.get("updated")
        return u[:7] if u and len(u) >= 7 else None

    years = collections.Counter()
    months = collections.Counter()
    entities = collections.Counter()
    formats = collections.Counter()
    fmt_sets = collections.Counter()
    for rec in recs:
        y, m = year(rec), month(rec)
        if y: years[y] += 1
        if m: months[m] += 1
        if rec["entity"]: entities[rec["entity"]] += 1
        for f in rec["formats"]:
            formats[f] += 1
        fmt_sets["+".join(sorted(rec["formats"])) or "none"] += 1

    def nums(key):
        return [r[key] for r in recs if isinstance(r.get(key), (int, float))]

    dl, vw, ap = nums("dl"), nums("views"), nums("api")

    def dist(xs):
        if not xs:
            return {"n": 0}
        s = sorted(xs)
        def q(p):
            i = min(len(s) - 1, max(0, int(round(p * (len(s) - 1)))))
            return s[i]
        return {"n": len(s), "min": s[0], "p25": q(.25), "median": statistics.median(s),
                "p75": q(.75), "p90": q(.90), "max": s[-1], "sum": sum(s),
                "mean": round(sum(s) / len(s), 3)}

    # freshness against the portal's own latest update date in the data
    dates = sorted(r["updated"] for r in recs if r.get("updated"))
    newest = dates[-1] if dates else None
    fresh90 = 0
    if newest:
        cut = (datetime.date.fromisoformat(newest) - datetime.timedelta(days=90)).isoformat()
        fresh90 = sum(1 for r in recs if r.get("updated") and r["updated"] >= cut)

    # keyword families in titles (English + Arabic), a coarse sector read
    KW = {
        "health": ["health", "hospital", "clinic", "medical", "disease", "patient", "صح", "مستشفى", "مرض"],
        "education": ["school", "student", "educat", "universit", "teacher", "تعليم", "طالب", "مدرس", "جامع"],
        "transport": ["traffic", "road", "transport", "vehicle", "accident", "airport", "port", "مرور", "طريق", "نقل"],
        "economy": ["gdp", "inflation", "price", "trade", "bank", "finance", "budget", "tax", "اقتصاد", "تضخم", "بنك", "ميزاني"],
        "population": ["population", "census", "birth", "mortality", "migration", "سكان", "تعداد", "مولد", "وفيات"],
        "energy": ["electric", "energy", "water", "gas", "oil", "power", "كهرباء", "طاقة", "مياه", "نفط"],
        "labour": ["employ", "labour", "labor", "job", "workforce", "salary", "وظائف", "عمل", "رواتب"],
        "environment": ["climate", "environment", "air quality", "waste", "emission", "بيئة", "مناخ", "نفايات"],
    }
    kw = collections.Counter()
    kw_hits = collections.defaultdict(list)
    for rec in recs:
        t = (rec["title"] or "").lower()
        for k, words in KW.items():
            if any(w in t for w in words):
                kw[k] += 1
                if len(kw_hits[k]) < 12:
                    kw_hits[k].append(rec["title"])

    arabic = sum(1 for r in recs if re.search(r"[\u0600-\u06FF]", r["title"] or ""))

    snap = {
        "meta": {
            "app": "UAE Bayanat Open Data",
            "app_ar": "بيانات الإمارات المفتوحة",
            "app_en": "UAE Bayanat Open Data",
            "publisher_ar": "بوابة البيانات المفتوحة لدولة الإمارات — bayanat.ae",
            "publisher_en": "UAE Open Data Portal — bayanat.ae",
            "portal": "https://bayanat.ae/en/Datasets",
            "api_path": "/DatasetsListing/GetDatasetsListing (the portal's own listing endpoint, called from the page)",
            "licence": meta.get("licence", ""),
            "licence_ar": meta.get("licence_ar", ""),
            "resources": meta.get("resources_reported"),
            "entities_reported": meta.get("entities_reported"),
            "topics_reported": meta.get("topics_reported"),
            "licence_url": meta.get("licence_url", ""),
            "retrieved_utc": meta.get("retrieved_utc"),
            "total_reported": meta.get("total_reported"),
            "harvested": len(recs), "rows_raw": raw,
            "newest_update": newest,
            "oldest_update": dates[0] if dates else None,
            "source_note_ar": meta.get("source_note_ar", ""),
            "source_note_en": meta.get("source_note_en", ""),
        },
        "timeline": {
            "by_year": {str(k): years[k] for k in sorted(years)},
            "by_month": {k: months[k] for k in sorted(months)},
        },
        "entities": [{"name": k, "n": v} for k, v in entities.most_common()],
        "formats": [{"ext": k, "n": v} for k, v in formats.most_common()],
        "format_sets": [{"set": k, "n": v} for k, v in fmt_sets.most_common()],
        "keywords": {k: {"n": kw[k], "samples": kw_hits[k]} for k in KW},
        "stats": {
            "datasets": len(recs),
            "entities": len(entities),
            "formats": len(formats),
            "fresh90": fresh90,
            "arabic_titles": arabic,
            "with_api_calls": sum(1 for r in recs if isinstance(r.get("api"), (int, float)) and r["api"] > 0),
            "downloads": dist(dl), "views": dist(vw), "api_calls": dist(ap),
        },
        "datasets": recs,
    }
    out = os.path.join(ROOT, "data", "snapshot.json")
    json.dump(snap, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("datasets", len(recs), "entities", len(entities), "formats", len(formats))
    print("years", sorted(years)[:3], "...", sorted(years)[-3:])
    print("snapshot bytes", os.path.getsize(out))

if __name__ == "__main__":
    main()
