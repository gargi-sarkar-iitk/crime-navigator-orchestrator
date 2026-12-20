#!/usr/bin/env python3
"""Root causes of narrative-query P@1 failures of the reference pipeline (B3-v1.1 = Python Eq. 1).
Rules, applied in order to each failed query:
  no_result        the pipeline returns nothing;
  s1_substring     the top path comes from Stage 1 and no keyword matching its title starts a word
                   of the title (e.g. "action" in "transactional", "pin" in "Swapping");
  s1_other_title   the top path comes from Stage 1 through a word match (a keyword starts a word of
                   another category's path title, e.g. "whatsapp", "otp", "website" in "websites");
In addition, for every Stage-1 failure it records whether the Stage 2-3 ranking alone (Eq. 1 over
all paths) would have put a relevant path first ("masked").
  tie              no Stage-1 match; a relevant path has the top score but is ordered below an equal score;
  outscored        no Stage-1 match; another path scores strictly higher than every relevant path
                   (shared techniques), or no relevant path scores at all."""
import json, re, sys, collections
sys.path.insert(0, __import__("os").path.dirname(__file__))
import cn_eval as ce

def main(qfile, backend, frontend, out):
    nav, tech, subs, details, paths = ce.load_corpus(backend, frontend)
    Q = [q for q in json.load(open(qfile))["queries"] if q["type"] == "narrative"]
    res, rows = collections.Counter(), []
    for q in Q:
        kw = q["keywords"]; rel = {p["pid"] for p in paths if p["category"] == q["target_category"]}
        r = ce.rank_cn(paths, tech, subs, kw)
        if r and r[0] in rel:
            continue
        first = ce.stage1(paths, kw)
        QE, QP = ce.build_Q(tech, subs, kw)
        sc = {p["pid"]: ce.sigma(p, QE, QP) for p in paths}
        if not r:
            c = "no_result"
        elif r[0] in first:
            t = paths[r[0]]["title"]
            hits = [k for k in kw if re.search(k, t, re.I)]
            word = [k for k in hits if re.search(r"\b" + re.escape(k), t, re.I)]
            c = "s1_other_title" if word else "s1_substring"
            s23 = sorted(paths, key=lambda p: -sc[p["pid"]])
            if sc[s23[0]["pid"]] > 0 and s23[0]["pid"] in rel:
                res["masked"] += 1
        else:
            best = max(sc[p] for p in rel)
            c = "tie" if best == sc[r[0]] and best > 0 else "outscored"
        res[c] += 1
        rows.append({"qid": q["qid"], "target": q["target_category"], "cause": c,
                     "top": paths[r[0]]["category"] + " / " + paths[r[0]]["title"] if r else None})
    masked = res.pop("masked", 0)
    json.dump({"counts": res, "masked_by_stage1": masked, "n_failed": sum(res.values()), "n": len(Q), "rows": rows}, open(out, "w"), indent=1)
    print(len(Q), sum(res.values()), dict(res), "masked by Stage 1:", masked)

if __name__ == "__main__":
    main(*sys.argv[1:5])
