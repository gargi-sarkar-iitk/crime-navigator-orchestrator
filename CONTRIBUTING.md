# Contributing to Cybercrime Navigator

Cybercrime Navigator (CN) is a research prototype. It should not be used on live case data
until an agency has re-verified the release in its own environment (see the security notes in
the release). Contributions are welcome, especially new techniques, crime paths and
jurisdiction-specific adaptations.

## Two ways to add knowledge

1. **In a running deployment (`userDefined`).** An authenticated user with the contributor role
   can add techniques through `POST /user/technique/upsert`. These entries are marked
   `userDefined: true`, are visible in that deployment only, and are written to the audit log.
   Core entries (`userDefined: false`) cannot be edited this way.
2. **In the reference release (pull request).** To add or change entries in the published seed
   data, open a pull request. Maintainers review every change before it is merged.

## What goes where

| Change | File |
|---|---|
| Tactics, techniques, sub-techniques | `model/navigator-data.js` (this repository) |
| Crime paths and categories | `src/assets/validationData.json` (frontend repository) |
| Technique description, procedure, mitigation, references | `src/assets/tactics-data/<tactic>/<technique ID>/` (frontend repository) |

## Rules for new entries

- **Identifiers.** Technique IDs are `CN` + tactic number + technique number (e.g. `CN0412`);
  sub-technique IDs are three digits under their technique. Use the next free number and check
  that it is not already used anywhere in the seed file. (`CN0218` currently occurs twice; it
  will be renumbered in the next release, so do not reuse it.)
- **Describe behaviour and evidence, not exploitation.** Say what the offender does, what the
  victim experiences and which artifacts the step leaves. Do not add exploit code, step-by-step
  execution instructions or working examples of SIM-swap, spoofing or malware mechanics.
- **No group descriptors.** Do not add ethnic, caste, religious or community labels to any
  technique, path or place. Place information, where needed, stays at state and district level.
- **Sources.** Give at least one source for each new technique or path: a public advisory, a
  published report, or an anonymised case pattern your unit has seen. Never include personal
  data, case numbers or complaint text that could identify anyone.
- **Crime paths** must reference only technique and sub-technique IDs that exist in the seed file.

## Adapting CN to another jurisdiction

Start from the techniques whose mechanics are local (for example UPI and AEPS exfiltration,
GST shell companies, NCRP categories, statutory references to the BNSS and the IT Act) and
replace them with local equivalents. Keep the tactic structure. Add local crime paths for the
complaint categories your agency uses, and map legal-process steps to your own procedure.

## Before you open a pull request

- Run the evaluation scripts in `evaluation/` (tag `eval-v1.0`) on your branch and report any
  change in the results; changes to titles affect retrieval.
- Check that the seed file still loads and that every crime path resolves.

## Licence

This repository (backend) is released under the MIT License; the frontend and knowledge base
repository is released under the GNU General Public License v2.0. By contributing you agree that
your contribution is released under the licence of the repository you contribute to.

## Security issues

Do not open a public issue for a security problem. Contact the maintainers privately through
the address in the repository profile, with steps to reproduce.
