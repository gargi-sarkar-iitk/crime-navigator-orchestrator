#!/usr/bin/env python3
"""
Narrative queries taken from the complaint text itself, by a fixed rule (no person in the loop).

  python3 narratives_from_text.py --cases cases.json --labels labels.json \
          --out narrative_queries_final.csv [--top 5]

cases.json   {qid: {"complaint": text, ...}}   redacted complaint text
labels.json  {qid: reference label}            a CN category, "NONE" or "Digital Arrest"

Rule (fixed before any system was run on the sample):
  1. remove redaction placeholders such as [name] or [number];
  2. lower-case and split into runs of letters (digits are dropped: amounts and dates
     are not search terms);
  3. drop scikit-learn's English stop-word list, the generic words of make_queries.py
     (fraud, scam, ...), a fixed list of Telugu and Hindi function words written in Latin
     script, and police boilerplate (victim, suspect, complainant, sir, ...);
  4. drop words of fewer than 3 letters; keep the first occurrence of each word.
The primary query ("full") is every remaining word in order. A sensitivity query ("top")
keeps the --top words with the highest inverse document frequency over the sample
(ties: first occurrence), i.e. the words most specific to that complaint.
Complaints whose label is NONE or Digital Arrest get include=no: CN v1.1 has no crime
path for them, so they are counted separately and not scored.
"""
import argparse, csv, json, math, re
from collections import Counter

from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

GENERIC = {"fraud", "frauds", "fruad", "scam", "scams", "use", "plan", "get"}
INDIC = set("""ki ku ni lo nu ga ani ane aney anna chesi chesaru chesharu chesindi chestaru chestunnamu cheyandi
cheyamani cheppi cheppaga chepparu cheppadu cheppina vachi vachina vacho vachindi ayyaru ayyi ayyindi ayindi
tho tolo kosam ledu ledhu ledani undi vundi unnaru kani valla vala oka okka thanu atanu aame ame meeku meku
mee naa naku ite aithe inka malli taruvatha tarvatha thervatha tharvatha vaadu vallu dwara dawara nundi
nunchi nuchi kuda kooda mariyu emi enti hai hain tha thi kya aur nahi bhi koi kuch mein main mujhe uske
unke usne maine kiya gaya""".split())
BOILER = {"victim", "victims", "suspect", "suspects", "complainant", "sir", "madam", "mam", "dear", "kindly",
          "please", "pls", "regards", "request", "requesting", "respected"}
DROP = set(ENGLISH_STOP_WORDS) | GENERIC | INDIC | BOILER
OUT = {"NONE", "Digital Arrest"}


def words(text):
    t = re.sub(r"\[[^\]]*\]", " ", text).lower()
    seen = []
    for w in re.findall(r"[a-z]+", t):
        if len(w) >= 3 and w not in DROP and w not in seen:
            seen.append(w)
    return seen


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cases", required=True)
    ap.add_argument("--labels", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--top", type=int, default=0, help="0 = full rule; k = the k highest-IDF words")
    a = ap.parse_args()
    cases = json.load(open(a.cases, encoding="utf-8"))
    labels = json.load(open(a.labels, encoding="utf-8"))
    ids = sorted(labels)
    W = {i: words(cases[i]["complaint"]) for i in ids}
    df = Counter(w for i in ids for w in set(W[i]))
    N = len(ids)
    with open(a.out, "w", newline="", encoding="utf-8") as f:
        wr = csv.writer(f)
        wr.writerow(["qid", "adjudicated_category", "narrative", "keywords", "source", "include"])
        for i in ids:
            kw = W[i]
            if a.top:
                kw = sorted(kw, key=lambda w: (-math.log(N / df[w]), kw.index(w)))[:a.top]
            lab = labels[i]
            wr.writerow([i, "" if lab in OUT else lab, cases[i]["complaint"], ";".join(kw),
                         "TGCSB complaint", "no" if lab in OUT else "yes"])
    inc = sum(labels[i] not in OUT for i in ids)
    print(f"{len(ids)} complaints; {inc} scored, {len(ids) - inc} outside CN coverage; "
          f"median keywords {sorted(len(W[i]) for i in ids)[len(ids) // 2]}")


if __name__ == "__main__":
    main()
