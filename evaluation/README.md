# Cybercrime Navigator — retrieval evaluation kit (instrument CN-QS v1.0)

For the FSIDI-D-26-00528 revision. Everything here runs on the public repositories:
`crime-navigator-orchestrator` (backend) and `Cybercrime-Navigator` (frontend), commits of 19 Sep 2023.

## Files

| File | What it does |
|---|---|
| `cn_eval.py` | Runs B1, B2, B3-fixed, B3-released, BM25-title, BM25-full and dense baselines on one query file; writes `summary.json`, `per_query.json`, `results_tables.tex` |
| `run_released.js` + `cn_sandbox/` | Executes the **unmodified** released `search.controller.js` (v1.0) against an in-memory copy of the seed data, built the way `/appendNavigationData` and `/appendValidationData` build it |
| `cn_sandbox_patched/` | The v1.1 `search.controller.js` from `cn-v1.1-fixes.patch`, run the same way (system `B3-v1.1`). The harness checks it gives the same rankings as the Python implementation of Eq. 1 |
| `make_queries.py` | Generates title and technique queries by fixed rules for all 20 categories; merges the narrative CSV into a versioned JSON |
| `narratives_from_text.py` | Builds the narrative queries from the redacted complaint text by a fixed rule (full text; `--top 5` for the sensitivity run). Complaints labelled NONE or Digital Arrest get include=no |
| `failure_analysis.py` | Assigns each narrative P@1 failure of the reference pipeline one root cause by fixed rules (Table 12) |
| `tg/sample.py`, `tg/clean2.py` | Stratified random sample from the TGCSB master data (seed 20261217) and redaction |
| `queries_v1.0.json`, `queries_v1.0_top5.json`, `FROZEN_SHA256.txt` | The frozen instrument (175 queries each) and its hashes |
| `results_v1.0/`, `results_v1.0_top5/` | Outputs of the reported runs |
| `kappa.py` | Cohen's kappa (bootstrap CI), Krippendorff's alpha, per-label agreement; `--multilabel` for tactic coding |
| `ANNOTATION_PROTOCOL.md` | Sample, redaction and reference labels; the optional outside-annotator workflow, not used for the reported run |
| `queries_v1.0_generated.json` | The 40 rule-generated queries (no narratives yet) |
| `*_TEMPLATE.csv` | Column layouts for the final narrative queries, the two labellers' categories, and the 40-narrative tactic coding check |
| `narrative_PILOT_claude_draft_NOT_FOR_REPORTING.csv` | 20 narratives drafted by Claude to test the harness. **Not independent, not annotated — never report numbers from them.** |

## Run (as reported)

```bash
pip install numpy scipy scikit-learn spacy && python3 -m spacy download en_core_web_md
# narrative queries from complaint text (cases.json: redacted text; labels.json: reference labels)
python3 narratives_from_text.py --cases tgq/cases.json --labels tgq/labels.json --out tgq/narr_full.csv
python3 narratives_from_text.py --cases tgq/cases.json --labels tgq/labels.json --out tgq/narr_top5.csv --top 5
python3 make_queries.py --backend B --frontend F --out queries_v1.0.json --narratives tgq/narr_full.csv \
    --narrative-rule "complaint text, fixed rule: narratives_from_text.py (full)"
python3 cn_eval.py --queries queries_v1.0.json --out results_v1.0 --backend B --frontend F --dense spacy
python3 failure_analysis.py queries_v1.0.json B F results_v1.0/failures.json
```
(B, F = the two repositories at the evaluated commits.) `--dense st:<model>` runs a sentence-transformer
instead of static word vectors where the model can be downloaded. `results_v1.0/results_tables.tex` is
input by the manuscript as Tables 10 and 11. `queries_v1.0*.json` contain the redacted complaint text, as the TGCSB data-sharing MoU permits; the mapping
to NCRP acknowledgement numbers is not released. `FROZEN_SHA256.txt` gives the hashes of the files as run.

## Defects found in the released search code (commit ea2d9fb)

1. **Crash on any query with no crime-path title match.** `searchItems` only sets
   `req.validationResult` when Stage 1 finds something; `compareAgainstValidationData` then reads
   `req.validationResult.length` and throws. The rejection is unhandled; on Node 18 (the Dockerfile
   base image) an unhandled rejection terminates the process, so one such query stops the backend.
   On CN-QS v1.0 this happened on 11 of 40 title and technique queries, 8 of 135 full-text narrative queries and 63 of 135 five-word ones.
2. **"No result" whenever no sub-technique title matches**, even if Stage 1 or Stage 2 found paths
   (`searchSubTechnique` returns early). Example: the query `KYC` matches the path title
   "KYC fraud using vishing" but returns "No result".
3. **Score is not Eq. 1.** `generateScores` keeps, for each path, the score against the *first*
   query triple that gives a positive score and ignores the rest, instead of summing over Q. Ties keep
   insertion (corpus) order, not alphabetical order. v1.1 builds Q as a set (a technique matched by
   both Stage 2 and Stage 3 counts once), exactly as Eq. 1 is written.

`B3-fixed` in `cn_eval.py` is the released pipeline with exactly these three defects corrected.
Anything else (stage order, regex matching, expanding a matched technique to all its sub-techniques) is unchanged.

## Pilot run (Claude-drafted narratives, NOT reportable)

Shown only to show the harness works and what the released code does. On 60 queries the released
endpoint crashed on 24 and returned "No result" on 6; on the 20 pilot narrative queries, 13 crashed and 3
returned "No result". With the defects fixed, narrative P@1 was 0.50 for B3-v1.1 and 0.50 for BM25-full
(McNemar 4/4, p = 1.0). Expect the annotated instrument to look similar: plan the paper's argument on the
system and its evidence links, not on beating BM25.

Before you run the annotated instrument, decide whether v1.1 should also switch Stage 1 to whole-word
matching (the pilot showed "app" matching inside "WhatsApp"). Decide it **before** seeing the final
results and say so in the paper; changing the method after looking at the test results would bias them.
