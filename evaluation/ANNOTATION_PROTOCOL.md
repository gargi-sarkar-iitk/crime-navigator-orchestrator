# CN query instrument v1.0 — narrative queries from real TGCSB complaints (current plan)

The narrative queries are 152 real complaints from the Telangana Cyber Security Bureau, filed Jan 2024 –
Dec 2025. `tg/sample.py` draws them reproducibly (seed 20261217) from the 203,632 complaints that have a
narrative of at least 15 words after de-duplication: 9 from each of the 15 CN categories that a police minor
head maps to (mapping table in the script and in the paper, Table "police-map"), plus 20 from unmapped heads.
Three of the 155 drawn (R075, R105, R135) were removed because the complainant or a named company could be
identified after redaction. `tg/clean2.py` strips the portal category path and redacts names, phone, card,
account and reference numbers, IFSC codes, UPI IDs, e-mails, links and addresses; the author checked every
complaint against the original (`PRIVATE_redaction_review_155.xlsx`).

Reference labels (author, done 18 Dec 2026): the mapped category was the starting point for the 135 mapped
complaints; the author read all of them and changed 13; the author labelled the 20 unmapped ones.
Result: 135 complaints in 16 CN categories, 14 None, 3 Digital Arrest.

**Queries for the reported run** are built from the complaint text by `narratives_from_text.py` (fixed
rule, no person in the loop); the outside-annotator steps below were not used. The page and these steps
remain available if keyword queries typed by an intake officer are collected later.

**Digital Arrest** is a label only. It is not a CN v1.1 category, so Digital Arrest complaints, like None,
get include=no and are reported as a coverage gap, not scored.

The work happens in the "CN narrative query annotation" page:

1. **Select tab (you):** the 152 reference labels are already loaded (owner-only; the writer cannot see them).
   Check them, then hand the cases to the writer.
2. **Write tab (outside person):** reads each complaint (no police head shown) and types 3–5 keywords.
3. **Label tab (outside person):** after all keywords, picks a CN category, Digital Arrest or None for each.
4. **Resolve tab (you):** kappa between the reference label and the outside person's label; agree final labels.
5. **Export tab:** `narrative_labels.csv` → `kappa.py`; `narrative_queries_final.csv` →
   `make_queries.py --narratives ... --version 1.0`; then `cn_eval.py`.

`PRIVATE_R_to_acknowledgement.csv` maps R001–R155 to the NCRP acknowledgement numbers. Keep it, the
redaction review workbook, the master data and the two private redaction lists that `clean2.py` reads if
present (`names_to_redact.txt`, `extra_redactions.json`, which hold real names) out of the repository and the
shared page.

---

The original plan (rewriting public news reports) follows for reference; it is no longer needed.

# CN query instrument v1.0 — narrative query protocol (one external person)

Reviewer 1 (points 3.1, 3.5, 3.7, 3.8) asks for narrative queries that the ontology's authors did not
write, labelled by two annotators with agreement reported. With only one person outside the project
available, this design keeps the two things that matter most:

- the **query wording** comes from someone who has never seen the ontology (this removes the circularity), and
- there are **two independent category labels** per narrative, so Cohen's kappa can be reported.

Its weakness, which the paper states openly (Sec. 5.1 and limitation 1), is that one labeller is an author
and the other also wrote the narratives.

## People

| Role | Who | Must NOT see, until their part is done |
|---|---|---|
| Selector + labeller A | first author | — |
| Writer + labeller B (W) | one person outside the project | the CN ontology, crime-path titles, the CN interface, the 35 reference links, and the first author's category labels |

## Steps (about 2 working days for W)

1. **Select cases (first author, half a day).** Pick 40 publicly reported Indian cyber-fraud cases (news, I4C or
   state police advisories) dated after 1 Oct 2023 and NOT among the 35 reference links in
   `validationData.json`; aim for 2 per category, 1 if a category has no recent public case (record which).
   For each, write your category in `labels_A.csv` (`item_id,coder_a`) **before** W starts, and do not
   share it. Save URL, date and outlet in `sources.csv`. If time is short, 20 cases (1 per category) still
   works, with wider intervals.
2. **Write (W).** For each article (shown without your category), W writes a 2–4 sentence first-person
   complaint as a victim would tell it at a police station, then 3–5 keywords an intake officer would type.
   Shuffle the order of articles before giving them to W.
3. **Label (W).** Only after writing all narratives, W assigns each narrative to one of the 20 categories,
   given as a list of names only (no paths, no techniques), or `NONE`. Save as `labels_B.csv`
   (`item_id,coder_b`).
4. **Agreement.** Merge into `narrative_labels.csv` (`item_id,coder_a,coder_b`) and run
   `python3 kappa.py narrative_labels.csv`. This value goes into the abstract and Sec. 5.1.
5. **Adjudicate.** Discuss each disagreement with W and agree a final label. Items with no agreement, or
   labelled `NONE` by both, get `include=no`; report their number.
6. **Freeze.** Fill `narrative_queries_final.csv` (columns `qid,adjudicated_category,narrative,keywords,
   source,include`; keywords separated by `;`). Run `make_queries.py --narratives narrative_queries_final.csv
   --version 1.0`, commit the JSON and CSVs with the code, tag `eval-v1.0`, then run `cn_eval.py`.
   Do not edit queries after seeing results.

## The 40-narrative tactic coding check (Reviewer 1 point 3.5)

This is a different kappa: agreement on **tactic** coding of 40 incident narratives in the ontology's source
corpus. If the original second coder's labels still exist, use them:
`python3 kappa.py coding_check_40.csv --multilabel`.

If they are lost, W can be the second coder, but **only after** finishing steps 2–3 above, because coding
requires showing W the ontology and codebook. The first author and W then code the same 40 narratives independently,
and the paper says the check was redone for this revision.

## What goes in the paper

- Number of narrative queries, how many were excluded, and why.
- Narrative-label kappa [95% CI], with the sentence that one labeller is an author.
- Tactic-coding kappa (mean per tactic) with raw agreement and Krippendorff's alpha.
- `results_tables.tex` (generated), the eval tag and the code commit (`v1.1`, `1c8f37d`).
