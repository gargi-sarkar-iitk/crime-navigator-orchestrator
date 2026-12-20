#!/usr/bin/env python3
"""
Cybercrime Navigator retrieval evaluation harness (instrument v1.0).

Runs every configuration on one versioned query file and writes per-query
rankings, metrics with uncertainty, paired tests, and LaTeX tables.

Configurations
  B1        Stage 1 only: regex of each keyword over crime-path titles
            (ordering as in search.controller.js: reversed natural order,
            grouped by category).
  B2        Stage 1 hits, then paths ranked by sigma with Q built from
            technique-title matches only (Stage 2).
  B3-fixed  Stage 1 hits, then paths ranked by sigma (Eq. 1) with Q built
            from Stages 2 and 3. Same as the released pipeline, with the
            three defects listed in README fixed.
  B3-released  The released controller code itself (run_released.js),
            executed unmodified against an in-memory copy of the seed data.
  B3-v1.1   The patched controller (cn_sandbox_patched/, from
            cn-v1.1-fixes.patch), executed the same way. Should equal B3-fixed.
  BM25-title  Okapi BM25 (k1=1.5, b=0.75) over category title + path title
            + technique titles (the constrained baseline of the original paper).
  BM25-full   BM25 over the full released text of each path: titles,
            technique and sub-technique titles, technique desc/procedure/
            mitigation text.
  Dense-<m>   Cosine similarity of mean embeddings over the BM25-full text.
            m = spacy (en_core_web_md static vectors, runs offline) or
            m = st:<model> (sentence-transformers, e.g. st:all-MiniLM-L6-v2).

Unit of ranking: crime paths (31). A path is relevant if it belongs to the
query's target category. Metrics: P@1, Success@3 (a relevant path in the top
3), MRR, MAP. A query whose system output is empty scores 0 on every metric.

Usage
  python3 cn_eval.py --queries queries_v1.json --out results/ \
      --backend PATH/crime-navigator-orchestrator \
      --frontend PATH/cybercrime-navigator [--dense spacy] [--dense st:all-MiniLM-L6-v2]
"""
import argparse, glob, json, math, os, re, subprocess, sys
from collections import OrderedDict, defaultdict

import numpy as np
from scipy import stats

HERE = os.path.dirname(os.path.abspath(__file__))
STOP = set("""a an the and or of to in on for with by from via using is are was were be been this that
these those it its as at into over under about after before their his her they them he she we you your our i my me
""".split())


# ---------------------------------------------------------------- corpus
def load_js_data(path):
    """navigator-data.js -> python list, via node."""
    code = f"process.stdout.write(JSON.stringify(require({json.dumps(path)}).data))"
    return json.loads(subprocess.check_output(["node", "-e", code]))


def load_corpus(backend, frontend):
    nav = load_js_data(os.path.join(backend, "model", "navigator-data.js"))
    cats = json.load(open(os.path.join(frontend, "src", "assets", "validationData.json")))
    tech, subs = OrderedDict(), []
    for t in nav:
        for e in t["techniques"]:
            # Some technique ids occur twice in the release with different titles (e.g. CN0218).
            # The JS pipeline searches every record, so a keyword matching either title selects the id;
            # keep all titles (joined) so Python Eq. 1 sees the same matches.
            if e["id"] in tech:
                if e["title"] not in tech[e["id"]]["title"].split(" / "):
                    tech[e["id"]]["title"] += " / " + e["title"]
                tech[e["id"]]["subs"] = tech[e["id"]]["subs"] + (e.get("subtechniques") or [])
            else:
                tech[e["id"]] = {"title": e["title"], "subs": list(e.get("subtechniques") or [])}
            for s in e.get("subtechniques") or []:
                subs.append((e["id"], s["id"], s["title"]))
    details = {}
    for f in glob.glob(os.path.join(frontend, "src", "assets", "tactics-data", "*", "*", "index.json")):
        s = open(f, encoding="utf-8-sig").read().strip()
        if not s:
            continue
        try:
            d = json.loads(re.sub(r",\s*([}\]])", r"\1", s))
        except json.JSONDecodeError:
            continue
        details[os.path.basename(os.path.dirname(f))] = d
    paths = []
    for c in cats:
        for p in c["path"]:
            paths.append({"pid": len(paths), "category": c["title"].strip(), "title": p["title"].strip(),
                          "desc": p.get("desc") or "", "steps": p["path"]})
    return nav, tech, subs, details, paths


def text_of(v):
    if isinstance(v, str):
        return v
    if isinstance(v, (list, tuple)):
        return " ".join(text_of(x) for x in v)
    if isinstance(v, dict):
        return " ".join(text_of(x) for x in v.values())
    return ""


def tokens(s):
    return [w for w in re.findall(r"[a-z0-9]+", s.lower()) if w not in STOP and len(w) > 1]


# ---------------------------------------------------------------- CN pipeline (fixed)
def kw_regexes(keywords):
    out = []
    for k in keywords:
        try:
            out.append(re.compile(k, re.I))
        except re.error:
            out.append(re.compile(re.escape(k), re.I))
    return out


def stage1(paths, keywords):
    """Path-title regex; order replicates the controller (reverse natural order, grouped by category)."""
    rx = kw_regexes(keywords)
    hits = [p for p in paths if any(r.search(p["title"]) for r in rx)][::-1]
    groups = OrderedDict()
    for p in hits:
        groups.setdefault(p["category"], []).append(p["pid"])
    return [pid for g in groups.values() for pid in g]


def build_Q(tech, subs, keywords, use_stage3=True):
    """Q_E: matched technique ids (+ parents of matched sub-techniques);
       Q_P: (technique, sub) pairs - all subs of matched techniques (as the controller does)
            plus individually matched sub-techniques."""
    rx = kw_regexes(keywords)
    QE, QP = set(), set()
    for tid, t in tech.items():
        if any(r.search(t["title"]) for r in rx):
            QE.add(tid)
            QP.update((tid, s["id"]) for s in t["subs"])
    if use_stage3:
        for tid, sid, title in subs:
            if any(r.search(title) for r in rx):
                QE.add(tid)
                QP.add((tid, sid))
    return QE, QP


def sigma(path, QE, QP):
    """Eq. 1: sum over path steps of 1[e in Q] + sum_p 1[p in Q]."""
    sc = 0
    for st in path["steps"]:
        if st["tnid"] in QE:
            sc += 1
            sc += sum((st["tnid"], s) in QP for s in st.get("stnid") or [])
    return sc


def rank_cn(paths, tech, subs, keywords, stage2=True, stage3=True):
    first = stage1(paths, keywords)
    if not stage2:
        return first
    QE, QP = build_Q(tech, subs, keywords, use_stage3=stage3)
    scored = sorted(((sigma(p, QE, QP), p["pid"]) for p in paths), key=lambda x: -x[0])
    rest = [pid for s, pid in scored if s > 0 and pid not in first]
    return first + rest


# ---------------------------------------------------------------- baselines
class BM25:
    def __init__(self, docs, k1=1.5, b=0.75):
        self.docs = [tokens(d) for d in docs]
        self.k1, self.b = k1, b
        self.avg = np.mean([len(d) for d in self.docs])
        df = defaultdict(int)
        for d in self.docs:
            for w in set(d):
                df[w] += 1
        N = len(self.docs)
        self.idf = {w: math.log(1 + (N - n + 0.5) / (n + 0.5)) for w, n in df.items()}
        self.tf = [defaultdict(int) for _ in self.docs]
        for i, d in enumerate(self.docs):
            for w in d:
                self.tf[i][w] += 1

    def rank(self, query):
        q = tokens(query)
        sc = []
        for i, d in enumerate(self.docs):
            s = 0.0
            for w in q:
                f = self.tf[i].get(w, 0)
                if f:
                    s += self.idf[w] * f * (self.k1 + 1) / (f + self.k1 * (1 - self.b + self.b * len(d) / self.avg))
            sc.append(s)
        order = sorted(range(len(sc)), key=lambda i: -sc[i])
        return [i for i in order if sc[i] > 0]


def path_docs(paths, tech, details, full):
    docs = []
    for p in paths:
        parts = [p["category"], p["title"]]
        for st in p["steps"]:
            t = tech.get(st["tnid"])
            if not t:
                continue
            parts.append(t["title"])
            if full:
                wanted = set(st.get("stnid") or [])
                parts += [s["title"] for s in t["subs"] if s["id"] in wanted]
                d = details.get(st["tnid"], {})
                parts += [text_of(d.get(k, "")) for k in ("desc", "procedure", "mitigation")]
        if full:
            parts.append(p["desc"])
        docs.append(" ".join(parts))
    return docs


class Dense:
    def __init__(self, spec, docs):
        self.spec = spec
        if spec == "spacy":
            import spacy
            self.nlp = spacy.load("en_core_web_md", disable=["parser", "ner", "tagger", "lemmatizer"])
            self.enc = lambda xs: np.array([self.nlp(x).vector for x in xs])
        elif spec.startswith("st:"):
            from sentence_transformers import SentenceTransformer
            m = SentenceTransformer(spec[3:])
            self.enc = lambda xs: m.encode(xs, normalize_embeddings=True)
        else:
            raise ValueError(spec)
        self.D = self._norm(self.enc(docs))

    @staticmethod
    def _norm(X):
        n = np.linalg.norm(X, axis=1, keepdims=True)
        return X / np.where(n == 0, 1, n)

    def rank(self, query):
        q = self._norm(self.enc([query]))[0]
        s = self.D @ q
        return [int(i) for i in np.argsort(-s, kind="stable")]


# ---------------------------------------------------------------- released code
def run_released(queries, backend, frontend, workdir, sandbox="./cn_sandbox"):
    tag = os.path.basename(sandbox.rstrip("/"))
    qf = os.path.join(workdir, f"_{tag}_in.json")
    of = os.path.join(workdir, f"_{tag}_out.json")
    json.dump([{"qid": q["qid"], "keywords": q["keywords"]} for q in queries], open(qf, "w"))
    env = dict(os.environ, CN_SANDBOX=sandbox,
               CN_NAVIGATOR_JS=os.path.join(backend, "model", "navigator-data.js"),
               CN_VALIDATION_JSON=os.path.join(frontend, "src", "assets", "validationData.json"))
    subprocess.check_call(["node", os.path.join(HERE, "run_released.js"), qf, of], env=env, cwd=HERE,
                          stdout=subprocess.DEVNULL)
    return {r["qid"]: r for r in json.load(open(of))}


def released_to_pids(rec, paths):
    by_title = defaultdict(list)
    for p in paths:
        by_title[(p["category"], p["title"])].append(p["pid"])
    out = []
    for r in rec["results"]:
        for t in r["paths"]:
            for pid in by_title.get((r["category"], t), []):
                if pid not in out:
                    out.append(pid)
    return out


# ---------------------------------------------------------------- metrics
def metrics(ranking, relevant):
    rel = [1 if pid in relevant else 0 for pid in ranking]
    p1 = float(bool(rel[:1]) and rel[0] == 1)
    s3 = float(any(rel[:3]))
    rr = next((1.0 / (i + 1) for i, r in enumerate(rel) if r), 0.0)
    hits, ap = 0, 0.0
    for i, r in enumerate(rel):
        if r:
            hits += 1
            ap += hits / (i + 1)
    ap = ap / len(relevant) if relevant else 0.0
    return {"P@1": p1, "S@3": s3, "MRR": rr, "AP": ap}


def clopper_pearson(k, n, a=0.05):
    lo = 0.0 if k == 0 else stats.beta.ppf(a / 2, k, n - k + 1)
    hi = 1.0 if k == n else stats.beta.ppf(1 - a / 2, k + 1, n - k)
    return lo, hi


def boot_ci(x, B=10000, seed=7):
    x = np.asarray(x, float)
    if len(x) == 0:
        return (float("nan"),) * 2
    rng = np.random.default_rng(seed)
    m = x[rng.integers(0, len(x), (B, len(x)))].mean(1)
    return float(np.percentile(m, 2.5)), float(np.percentile(m, 97.5))


def paired(a, b, B=10000, seed=11):
    """Paired bootstrap on per-query AP difference + exact McNemar on P@1 hits."""
    a, b = np.asarray(a["AP"]), np.asarray(b["AP"])
    d = a - b
    rng = np.random.default_rng(seed)
    bs = d[rng.integers(0, len(d), (B, len(d)))].mean(1)
    p_boot = float(min(1.0, 2 * min((bs <= 0).mean(), (bs >= 0).mean())))
    return {"mean_AP_diff": float(d.mean()), "AP_diff_CI": (float(np.percentile(bs, 2.5)), float(np.percentile(bs, 97.5))),
            "p_boot": p_boot}


def mcnemar(h1, h2):
    b = int(sum(1 for x, y in zip(h1, h2) if x and not y))
    c = int(sum(1 for x, y in zip(h1, h2) if y and not x))
    p = 1.0 if b + c == 0 else float(min(1.0, 2 * stats.binom.cdf(min(b, c), b + c, 0.5)))
    return {"only_A": b, "only_B": c, "p_exact": p}


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--queries", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--backend", required=True)
    ap.add_argument("--frontend", required=True)
    ap.add_argument("--dense", action="append", default=[])
    ap.add_argument("--reference", default=None, help="default: B3-v1.1 if available, else B3-fixed")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    nav, tech, subs, details, paths = load_corpus(a.backend, a.frontend)
    Qdoc = json.load(open(a.queries))
    queries = Qdoc["queries"]
    cats = {p["category"] for p in paths}
    for q in queries:
        assert q["target_category"] in cats, q
    rel = {q["qid"]: {p["pid"] for p in paths if p["category"] == q["target_category"]} for q in queries}

    systems = OrderedDict()
    systems["B1"] = lambda q: rank_cn(paths, tech, subs, q["keywords"], stage2=False)
    systems["B2"] = lambda q: rank_cn(paths, tech, subs, q["keywords"], stage3=False)
    systems["B3-fixed"] = lambda q: rank_cn(paths, tech, subs, q["keywords"])
    released = run_released(queries, a.backend, a.frontend, a.out)
    systems["B3-released"] = lambda q: released_to_pids(released[q["qid"]], paths)
    if os.path.isdir(os.path.join(HERE, "cn_sandbox_patched")):
        patched = run_released(queries, a.backend, a.frontend, a.out, sandbox="./cn_sandbox_patched")
        systems["B3-v1.1"] = lambda q: released_to_pids(patched[q["qid"]], paths)
    bt = BM25(path_docs(paths, tech, details, full=False))
    bf = BM25(path_docs(paths, tech, details, full=True))
    systems["BM25-title"] = lambda q: bt.rank(" ".join(q["keywords"]))
    systems["BM25-full"] = lambda q: bf.rank(" ".join(q["keywords"]))
    full_docs = path_docs(paths, tech, details, full=True)
    for spec in a.dense:
        try:
            dm = Dense(spec, full_docs)
            systems[f"Dense-{spec}"] = (lambda dm: lambda q: dm.rank(" ".join(q["keywords"])))(dm)
        except Exception as e:  # model unavailable offline
            print(f"[skip] dense {spec}: {e}", file=sys.stderr)

    per = {s: {} for s in systems}
    rankings = {s: {} for s in systems}
    for s, fn in systems.items():
        for q in queries:
            r = fn(q)
            rankings[s][q["qid"]] = [{"pid": pid, "category": paths[pid]["category"], "path": paths[pid]["title"]} for pid in r[:10]]
            per[s][q["qid"]] = metrics(r, rel[q["qid"]])

    types = ["title", "technique", "narrative"]
    present = [t for t in types if any(q["type"] == t for q in queries)]
    summary = {}
    for s in systems:
        summary[s] = {}
        for t in present + ["all"]:
            qs = [q for q in queries if t == "all" or q["type"] == t]
            m = {k: [per[s][q["qid"]][k] for q in qs] for k in ("P@1", "S@3", "MRR", "AP")}
            k1 = int(sum(m["P@1"]))
            summary[s][t] = {
                "n": len(qs), "P@1": k1 / len(qs), "P@1_hits": k1, "P@1_CI": clopper_pearson(k1, len(qs)),
                "S@3": float(np.mean(m["S@3"])), "S@3_CI": clopper_pearson(int(sum(m["S@3"])), len(qs)),
                "MRR": float(np.mean(m["MRR"])), "MRR_CI": boot_ci(m["MRR"]),
                "MAP": float(np.mean(m["AP"])), "MAP_CI": boot_ci(m["AP"]),
            }
    if any(q["qid"] in released for q in queries):
        qtype = {q["qid"]: q["type"] for q in queries}
        summary["B3-released"]["_status_counts"] = {
            t: {st: sum(1 for r in released.values() if r["status"] == st and qtype[r["qid"]] == t)
                for st in sorted({r["status"] for r in released.values()})}
            for t in present}

    ref = a.reference or ("B3-v1.1" if "B3-v1.1" in systems else "B3-fixed")
    if "B3-v1.1" in systems:
        same = sum(rankings["B3-v1.1"][q["qid"]] == rankings["B3-fixed"][q["qid"]] for q in queries)
        print(f"check: B3-v1.1 (patched JS) and B3-fixed (Python Eq. 1) give identical top-10 rankings on {same}/{len(queries)} queries")
    tests = {}
    for s in systems:
        if s == ref:
            continue
        for t in present + ["all"]:
            qs = [q["qid"] for q in queries if t == "all" or q["type"] == t]
            A = {k: [per[ref][i][k] for i in qs] for k in ("AP", "P@1")}
            B = {k: [per[s][i][k] for i in qs] for k in ("AP", "P@1")}
            tests[f"{ref} vs {s} [{t}]"] = {**paired(A, B), "mcnemar_P@1": mcnemar(A["P@1"], B["P@1"])}

    meta = {"instrument": Qdoc.get("instrument"), "version": Qdoc.get("version"), "n_queries": len(queries),
            "n_paths": len(paths), "n_categories": len(cats), "reference": ref}
    json.dump({"meta": meta, "summary": summary, "tests": tests}, open(os.path.join(a.out, "summary.json"), "w"), indent=1)
    json.dump({"per_query": per, "rankings": rankings}, open(os.path.join(a.out, "per_query.json"), "w"), indent=1)
    paper = [x for x in systems if x != "B3-fixed" or "B3-v1.1" not in systems]
    write_latex(summary, {k: v for k, v in tests.items() if "B3-fixed" not in k or "B3-v1.1" not in systems},
                present, paper, ref, meta, os.path.join(a.out, "results_tables.tex"))
    print_report(summary, tests, present, systems, ref, meta)


def f2(x):
    return f"{x:.2f}"


def pfmt(p):
    return "$<$0.001" if p < 0.001 else f"{p:.3f}"


def ci(c):
    return f"[{c[0]:.2f}, {c[1]:.2f}]"


LABEL = {"B3-released": "B3-v1.0"}


def label(s):
    if s.startswith("Dense-st:"):
        return "Dense (" + s.split(":", 1)[1].split("/")[-1] + ")"
    if s == "Dense-spacy":
        return "Dense (static word vectors)"
    return LABEL.get(s, s)


def write_latex(summary, tests, present, systems, ref, meta, path):
    tag = f"{meta['instrument']} v{meta['version']}"
    if str(meta.get("version", "")).endswith("pilot"):
        tag += " -- PILOT, NOT REPORTABLE"
    L = []
    L.append("% Auto-generated by cn_eval.py -- do not edit by hand. Instrument: " + tag)
    L.append("\\begin{table*}[t]\\centering")
    L.append(f"\\caption{{Retrieval results on the released query instrument ({tag}; {meta['n_queries']} queries over "
             f"{meta['n_categories']} categories and {meta['n_paths']} crime paths). P@1 and S@3 with exact (Clopper--Pearson) 95\\% CIs; "
             f"MRR and MAP with bootstrap 95\\% CIs (10{{,}}000 resamples). Narrative queries are the words of real complaints, selected by a fixed rule (Section~\\ref{{sec:retrieval}}); chance P@1 on them is 0.05.}}")
    L.append("\\label{tab:ir-results}")
    L.append("{\\fontsize{7.5}{9}\\selectfont\\setlength{\\tabcolsep}{3pt}")
    L.append("\\begin{tabular}{ll" + "c" * 4 + "}\\toprule")
    L.append("\\textbf{System} & \\textbf{Query type} & \\textbf{P@1} & \\textbf{S@3} & \\textbf{MRR} & \\textbf{MAP} \\\\ \\midrule")
    for s in systems:
        for i, t in enumerate(["narrative"] + [x for x in present if x != "narrative"] + ["all"]):
            if t not in summary[s]:
                continue
            r = summary[s][t]
            name = label(s) if i == 0 else ""
            L.append(f"{name} & {t} ($n$={r['n']}) & {f2(r['P@1'])} {ci(r['P@1_CI'])} & {f2(r['S@3'])} {ci(r['S@3_CI'])} & "
                     f"{f2(r['MRR'])} {ci(r['MRR_CI'])} & {f2(r['MAP'])} {ci(r['MAP_CI'])} \\\\")
        L.append("\\midrule")
    L[-1] = "\\bottomrule"
    L.append("\\end{tabular}}\\end{table*}")
    L.append("")
    L.append("\\begin{table}[t]\\centering")
    L.append(f"\\caption{{Paired comparisons against {label(ref)} ({tag}). $\\Delta$AP: mean per-query AP difference "
             f"({label(ref)} minus comparator) with paired-bootstrap 95\\% CI; McNemar: exact test on per-query P@1 hits "
             f"($b$ = only {label(ref)} correct, $c$ = only comparator correct).}}")
    L.append("\\label{tab:paired}")
    L.append("{\\fontsize{7.5}{9}\\selectfont\\setlength{\\tabcolsep}{3pt}")
    L.append("\\begin{tabular}{llccc}\\toprule")
    L.append("\\textbf{Comparator} & \\textbf{Queries} & $\\Delta$\\textbf{AP} [95\\% CI] & $b$/$c$ & \\textbf{McNemar} $p$ \\\\ \\midrule")
    for k, v in tests.items():
        comp, t = re.match(r".* vs (.*) \[(.*)\]", k).groups()
        if t not in ("narrative", "all"):
            continue
        m = v["mcnemar_P@1"]
        L.append(f"{label(comp)} & {t} & {v['mean_AP_diff']:+.2f} {ci(v['AP_diff_CI'])} & {m['only_A']}/{m['only_B']} & {pfmt(m['p_exact'])} \\\\")
    L.append("\\bottomrule\\end{tabular}}\\end{table}")
    open(path, "w").write("\n".join(L) + "\n")


def print_report(summary, tests, present, systems, ref, meta):
    print(f"Instrument {meta['instrument']} v{meta['version']}: {meta['n_queries']} queries")
    hdr = f"{'system':<14}{'type':<11}{'n':>3}  {'P@1':>4} {'CI':>13}  {'S@3':>4}  {'MRR':>4}  {'MAP':>4}"
    print(hdr)
    for s in systems:
        for t in present + ["all"]:
            r = summary[s][t]
            print(f"{s:<14}{t:<11}{r['n']:>3}  {r['P@1']:.2f} {ci(r['P@1_CI']):>13}  {r['S@3']:.2f}  {r['MRR']:.2f}  {r['MAP']:.2f}")
    if "_status_counts" in summary.get("B3-released", {}):
        print("B3-released endpoint outcomes:", summary["B3-released"]["_status_counts"])
    for k, v in tests.items():
        if k.endswith("[narrative]") or k.endswith("[all]"):
            m = v["mcnemar_P@1"]
            print(f"{k:<45} dAP={v['mean_AP_diff']:+.2f} {ci(v['AP_diff_CI'])} McNemar b/c={m['only_A']}/{m['only_B']} p={m['p_exact']:.3f}")


if __name__ == "__main__":
    main()
