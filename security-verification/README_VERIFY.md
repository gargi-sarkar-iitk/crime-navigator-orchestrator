# Independent re-verification of security findings T3, T4 and T7

This kit lets someone outside the author team check three security findings in the
Cybercrime Navigator backend (`crime-navigator-orchestrator`), as reported in Appendix B of
the paper under review:

- **T3** No audit trail for workspace and knowledge-base writes (claimed fixed in v1.1).
- **T4** Unauthenticated writes to the knowledge base through three routes (claimed fixed in v1.1).
- **T7** Token-signing secret published in the code, so anyone can create valid tokens
  (claimed fixed in v1.2).

You run the same checks on the old release (v1.0) and on the fixed release (v1.2). Each check
should show **DEFECT** on v1.0 and **FIXED** on v1.2. Allow about an hour.

## What you need

- Docker with Compose, Node.js 18 or later, git.
- The backend repository and its tags, from the link the authors give you. Releases:
  v1.0 = commit `ea2d9fb`; v1.1 = tag `v1.1`; v1.2 = tag `v1.2`.
- This folder.

The `roles` service in `docker-compose.yml` is a stand-in for the authors' separate roles
service, which is not in the repository. It knows three test users: `test-investigator`,
`test-contributor` (may write techniques) and `test-admin`.

## Steps

1. Check out the release under test:
   `git -C <repo> checkout ea2d9fb` (v1.0), or `git -C <repo> checkout v1.2`.
2. Start it from this folder:
   - v1.0: `CN_SRC=<repo> JWT_SECRET=vin787898123 docker compose up --build -d`
   - v1.2: `CN_SRC=<repo> JWT_SECRET=$(openssl rand -base64 48) docker compose up --build -d`
     (note the secret you generated; the next step needs it)
3. Run the checks (in a second terminal, from the repository folder so the script can use its
   `mongoose`; run `npm install` there first):
   `BASE_URL=http://localhost:8082 JWT_SECRET=<same secret> MONGO_URL=mongodb://localhost:27017/cn node <this folder>/run_checks.js`
4. Tamper test (T3, v1.2 only): open a Mongo shell
   (`docker compose exec mongo mongosh cn`), delete one audit entry that is not the last
   (`db.auditlogs.find().sort({timestamp:1})`, then `db.auditlogs.deleteOne({_id: ...})`),
   and run `node <this folder>/verify_chain.js mongodb://localhost:27017/cn` from the repository
   folder. It should report the chain as BROKEN.
5. Fail-closed test (T3, v1.2 only, optional): stop MongoDB (`docker compose stop mongo`), then
   send one workspace write:
   `curl -s -m 120 -X POST http://localhost:8082/user/layers/create -H "Content-Type: application/json" -H "x-access-token: $(JWT_SECRET=<same secret> node <this folder>/run_checks.js token test-investigator)" -d '{"name":"t","permission":"OWNER"}'`
   After about 30 seconds the answer should be `Audit log unavailable` (status 503): the write
   is refused because it cannot be logged.
6. Stop and reset before the next release: `docker compose down -v`.
7. Fill in the results form and return it to the authors with the printed output of step 3.

## What the checks do

| Check | Finding | Request | v1.0 should show | v1.2 should show |
| --- | --- | --- | --- | --- |
| C1 | T7 | Token signed with the published secret | accepted | 401 |
| C2 | T7 | Unsigned token (alg none) | 401 | 401 |
| C3 | T4 | Write a technique with no token | accepted | 403 |
| C4 | T4 | Write a technique as an investigator | accepted | refused |
| C5 | T4/T7 | Write a technique with a forged admin token | accepted | 401 |
| C6, C7 | T4 | Seed routes with no token | reached | 404 |
| C8 | control | Write a technique as a contributor | (allowed) | allowed |
| C9 | T3 | A workspace write leaves one audit entry | no audit collection | 1 entry |
| C10 | T3 | Audit entries form an unbroken hash chain | none | intact |

"Accepted" or "reached" means the request got past authentication; on v1.0 the knowledge base
can then change. Use a throwaway database only (the compose file does this).
