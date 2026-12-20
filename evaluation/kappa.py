#!/usr/bin/env python3
"""
Two-coder agreement: Cohen's kappa (with 95% bootstrap CI), raw agreement,
Krippendorff's alpha (nominal), and per-label agreement.

Input CSV: one row per item, columns  item_id, coder_a, coder_b
Multi-label cells (e.g. several tactics per narrative) can be given as
'CN01;CN03'; use --multilabel to compute kappa per label (present/absent)
and the mean across labels.

  python3 kappa.py coding_check_40.csv            # one label per item
  python3 kappa.py coding_check_40.csv --multilabel
"""
import argparse, csv
from collections import Counter

import numpy as np


def cohen(a, b):
    labels = sorted(set(a) | set(b))
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    ca, cb = Counter(a), Counter(b)
    pe = sum(ca[l] * cb[l] for l in labels) / n ** 2
    return (po - pe) / (1 - pe) if pe < 1 else 1.0, po


def kripp_nominal(a, b):
    vals = sorted(set(a) | set(b))
    idx = {v: i for i, v in enumerate(vals)}
    o = np.zeros((len(vals), len(vals)))
    for x, y in zip(a, b):
        o[idx[x], idx[y]] += 1
        o[idx[y], idx[x]] += 1
    nc = o.sum(1)
    n = nc.sum()
    do = (o.sum() - np.trace(o)) / n
    de = (n * n - (nc ** 2).sum()) / (n * (n - 1))
    return 1 - do / de if de else 1.0


def boot(a, b, B=5000, seed=3):
    rng = np.random.default_rng(seed)
    a, b = np.array(a, dtype=object), np.array(b, dtype=object)
    ks = []
    for _ in range(B):
        i = rng.integers(0, len(a), len(a))
        ks.append(cohen(list(a[i]), list(b[i]))[0])
    return np.percentile(ks, 2.5), np.percentile(ks, 97.5)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("--multilabel", action="store_true")
    a = ap.parse_args()
    rows = list(csv.DictReader(open(a.csv, encoding="utf-8")))
    A = [r["coder_a"].strip() for r in rows]
    B = [r["coder_b"].strip() for r in rows]
    print(f"items: {len(rows)}")
    if not a.multilabel:
        k, po = cohen(A, B)
        lo, hi = boot(A, B)
        print(f"raw agreement {po:.3f}  Cohen's kappa {k:.3f} [95% CI {lo:.3f}, {hi:.3f}]  Krippendorff alpha {kripp_nominal(A, B):.3f}")
        for l in sorted(set(A) | set(B)):
            both = sum(x == l and y == l for x, y in zip(A, B))
            either = sum(x == l or y == l for x, y in zip(A, B))
            print(f"  {l:<30} positive agreement {both}/{either}")
        return
    SA = [set(filter(None, x.split(";"))) for x in A]
    SB = [set(filter(None, x.split(";"))) for x in B]
    labels = sorted(set().union(*SA, *SB))
    ks = []
    for l in labels:
        a1 = [l in s for s in SA]
        b1 = [l in s for s in SB]
        k, po = cohen(a1, b1)
        ks.append(k)
        print(f"  {l:<10} kappa {k:.3f}  agreement {po:.3f}  (A:{sum(a1)} B:{sum(b1)})")
    print(f"mean per-label kappa {np.mean(ks):.3f} over {len(labels)} labels")


if __name__ == "__main__":
    main()
