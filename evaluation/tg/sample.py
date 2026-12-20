"""
Draws the CN-QS v1.0 narrative sample from the TGCSB 2024-2025 master data.

Fixed before any text was looked at:
  - MAP: police minor head -> CN category (only unambiguous correspondences)
  - PER_CAT complaints per mapped CN category, OTHER_N from unmapped heads
  - SEED
Steps: drop duplicate acknowledgement numbers and duplicate texts; strip the portal
category path; keep complaints with >= MIN_WORDS words; sample with SEED.
"""
import pandas as pd, numpy as np, re, json, collections, sys

SEED, PER_CAT, OTHER_N, MIN_WORDS = 20261217, 9, 20, 15

MAP = {
 "Advertisement Fraud - OLX Frauds": "Advertisement Frauds",
 "Online Frauds  - Advertisement Portal Fraud - e-Commerce platform - OLX": "Advertisement Frauds",
 "Advertisement Fraud - Fake Customer Care": "Customer Care Fraud",
 "Advertisement Portal Fraud -  Franchise": "Fake Website Frauds",
 "Business & Investment Fraud - Franchise": "Fake Website Frauds",
 "Business & Investment Fraud - Part Time Job": "Investment Fraud",
 "Business & Investment Fraud - Stocks": "Trading Fraud",
 "Business & Investment Fraud - Forex": "Trading Fraud",
 "Business & Investment Fraud - Apps Based": "Trading Fraud",
 "Business & Investment Fraud -  Apps Based": "Trading Fraud",
 "Gender Related Frauds - Sextortion": "Sextortion",
 "Gift Fraud": "Gift Fraud/Custom Frauds",
 "Impersonation - Senior Officers": "Impersonation Fraud",
 "Impersonation - Relatives/ Friends": "Impersonation Fraud",
 "Insurance Fraud - Fake Insurance": "Insurance Fraud",
 "Job Fraud": "Job Frauds",
 "Loan Fraud": "Loan Scams",
 "Matrimonial Fraud": "Matrimony Fraud",
 "Gaming Fraud": "Gambling and Online Gaming Fraud",
 "Identity Theft - KYC Update": "KYC Frauds",
 "Identity Theft - Unauthorized/AEPS": "Fingerprint Cloning",
}
# Heads whose complaints the author labels by hand (or None): sampled for the out-of-scope / unmapped set.
OTHER_MAJORS = ["Not a Cyber Crime", "Unlawful Acts", "General Computer Offences", "Lottery Fraud", "VISA Fraud",
                "Cell Tower Installation Fraud", "Mobile Fancy Number Fraud", "Crypto currency", "UPI Fraud",
                "Digital Arrest", "Identity Theft"]

HEADWORDS = re.compile(r"^(online\s*frauds?|online financial fraud|impersonation|i?dentity\s+theft|business\s*(&|and)?\s*investment\s*fraud|"
                       r"advertisement( portal)? fraud|loan fraud|cyber stalking|job fraud|gender related frauds?|insurance fraud|"
                       r"fake customer care|gaming fraud|gift fraud|matrimonial fraud|relationship fraud|visa fraud|lottery fraud|"
                       r"cell tower installation fraud|mobile fancy number fraud|crypto ?currency|upi fraud|unlawful acts|digital arrest|"
                       r"general computer offences|not a cyber crime)", re.I)

norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def learn_vocab(texts):
    c = collections.Counter()
    for t in texts:
        if not HEADWORDS.match(t):
            continue
        parts = re.split(r"\s+-+\s*|\s*-+\s+", t[:300])
        for p in parts[:-1]:
            n = norm(p)
            if 0 < len(n.split()) <= 8:
                c[n] += 1
    return {k for k, v in c.items() if v >= 20}


def strip_prefix(t, vocab):
    if not HEADWORDS.match(t):
        return t, ""
    pos, removed = 0, []
    while True:
        m = re.match(r"\s*([^-]{1,80}?)\s*(-+\s*|\s*-+)", t[pos:])
        if not m or norm(m.group(1)) not in vocab:
            break
        removed.append(m.group(1)); pos += m.end()
    rest = t[pos:]
    # last segment is glued to the narrative: strip the longest vocabulary item it starts with
    best = ""
    low = rest.lower()
    for v in vocab:
        pat = re.compile(r"^" + r"[^a-z0-9]*".join(map(re.escape, v.split())), re.I)
        m = pat.match(low)
        if m and len(m.group(0)) > len(best):
            best = rest[:m.end()]
    if best:
        removed.append(best); rest = rest[len(best):]
    if not removed:
        return t, ""
    return rest.lstrip(" .:-()[],"), " - ".join(removed)


def main(pkl, out):
    d = pd.read_pickle(pkl)
    d["major"] = d.major.astype(str).str.strip()
    d["minor"] = d.minor.astype(str).str.strip()
    d.loc[d.major.str.lower() == "loan fraud", "major"] = "Loan Fraud"
    d.loc[d.major.str.lower() == "not a cyber crime", "major"] = "Not a Cyber Crime"
    d["facts"] = d.facts.fillna("").astype(str).str.strip()
    d = d[(d.facts != "") & (d.facts.str.lower() != "nan")]
    d = d.drop_duplicates("ack").copy()
    d["k"] = d.facts.map(norm)
    d = d.drop_duplicates("k")
    vocab = learn_vocab(d.facts.tolist())
    st = d.facts.map(lambda t: strip_prefix(t, vocab))
    d["text"] = st.map(lambda x: x[0]); d["prefix"] = st.map(lambda x: x[1])
    d["nw"] = d.text.str.split().str.len()
    d = d[d.nw >= MIN_WORDS]
    rng = np.random.default_rng(SEED)
    rows = []
    d["cn"] = d.minor.map(MAP)
    for cat in sorted(set(MAP.values())):
        pool = d[d.cn == cat]
        take = pool.iloc[rng.permutation(len(pool))[:PER_CAT]]
        rows.append(take.assign(group="mapped"))
    oth = d[d.cn.isna() & d.major.isin(OTHER_MAJORS)]
    per = max(1, OTHER_N // len(OTHER_MAJORS))
    o = []
    for mj in OTHER_MAJORS:
        pool = oth[oth.major == mj]
        o.append(pool.iloc[rng.permutation(len(pool))[:per]])
    o = pd.concat(o)
    rest = oth.drop(o.index)
    if len(o) < OTHER_N:
        o = pd.concat([o, rest.iloc[rng.permutation(len(rest))[:OTHER_N - len(o)]]])
    rows.append(o.assign(group="other"))
    s = pd.concat(rows)
    s = s.iloc[rng.permutation(len(s))].reset_index(drop=True)
    s["id"] = [f"R{i+1:03d}" for i in range(len(s))]
    s.to_pickle(out)
    print(f"vocab {len(vocab)} segments; eligible {len(d)}; sample {len(s)} "
          f"({(s.group=='mapped').sum()} mapped over {s.cn.nunique()} CN categories, {(s.group=='other').sum()} other)")
    print("pool sizes:", d.groupby("cn").size().to_dict())


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
