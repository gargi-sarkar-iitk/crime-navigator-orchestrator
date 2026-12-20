#!/usr/bin/env python3
"""
Builds the rule-generated part of the CN query instrument (title and technique
queries, one of each for all 20 categories) and merges annotator-written
narrative queries into one versioned file.

  python3 make_queries.py --backend B --frontend F --out queries_v1.0.json \
        [--narratives narrative_queries_final.csv]

Rules (fixed, so anyone can regenerate the same queries):
  title      content words of the category title, minus GENERIC.
  technique  the technique in the category's crime paths that appears in the
             fewest of the 31 paths (ties: first in path order); its title's
             content words, at most 4.
  narrative  taken from the adjudicated annotator CSV (see ANNOTATION_PROTOCOL.md).
"""
import argparse, csv, json, re, sys
from collections import Counter
sys.path.insert(0, __import__("os").path.dirname(__file__))
from cn_eval import load_corpus, STOP

GENERIC = {"fraud", "frauds", "fruad", "scam", "scams", "use", "plan", "get"}


def words(s, extra=()):
    return [w for w in re.findall(r"[a-z0-9]+", s.lower()) if w not in STOP and w not in GENERIC and w not in extra and len(w) > 2]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--backend", required=True)
    ap.add_argument("--frontend", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--narratives")
    ap.add_argument("--version", default="1.0")
    ap.add_argument("--narrative-rule", default="annotator-written, adjudicated; see ANNOTATION_PROTOCOL.md")
    a = ap.parse_args()
    nav, tech, subs, details, paths = load_corpus(a.backend, a.frontend)
    df = Counter(t for p in paths for t in {s["tnid"] for s in p["steps"]})
    cats = list(dict.fromkeys(p["category"] for p in paths))
    qs = []
    for i, c in enumerate(cats, 1):
        qs.append({"qid": f"T{i:02d}", "type": "title", "target_category": c, "keywords": words(c),
                   "source": "rule:title", "generated_by": "make_queries.py"})
        steps = [s["tnid"] for p in paths if p["category"] == c for s in p["steps"]]
        best = min(dict.fromkeys(steps), key=lambda t: (df[t], steps.index(t)))
        qs.append({"qid": f"E{i:02d}", "type": "technique", "target_category": c,
                   "keywords": words(tech[best]["title"])[:4], "source": f"rule:technique:{best}",
                   "generated_by": "make_queries.py"})
    if a.narratives:
        for r in csv.DictReader(open(a.narratives, encoding="utf-8")):
            if r.get("include", "yes").strip().lower() != "yes":
                continue
            kws = [k.strip() for k in r["keywords"].split(";") if k.strip()]
            qs.append({"qid": r["qid"], "type": "narrative", "target_category": r["adjudicated_category"].strip(),
                       "keywords": kws, "text": r.get("narrative", ""), "source": r.get("source", ""),
                       "generated_by": "annotator" if a.narrative_rule.startswith("annotator") else "narratives_from_text.py"})
        missing = {q["target_category"] for q in qs if q["type"] == "narrative"} - set(cats)
        if missing:
            sys.exit(f"unknown categories in narrative file: {missing}")
    doc = {"instrument": "CN-QS", "version": a.version,
           "categories": cats, "n_paths": len(paths),
           "rules": {"title": "content words of category title minus generic fraud/scam words",
                     "technique": "content words (max 4) of the category's least-shared technique title",
                     "narrative": a.narrative_rule},
           "queries": qs}
    json.dump(doc, open(a.out, "w"), indent=1)
    print(f"wrote {len(qs)} queries -> {a.out}")


if __name__ == "__main__":
    main()
