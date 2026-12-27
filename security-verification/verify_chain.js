// T3 checks: a workspace write adds one audit entry, and the entries form an unbroken hash chain.
// Run from the backend's folder (it uses the backend's own mongoose):
//
//   node /path/to/verify/verify_chain.js mongodb://localhost:27017/cn
//
// Or let run_checks.js call checkAudit() with MONGO_URL set.
const path = require("path");
const crypto = require("crypto");
const mongoose = require(require.resolve("mongoose", { paths: [process.cwd(), __dirname] }));

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const FIELDS = ["timestamp", "userId", "action", "layerId", "method", "path", "deltaHash", "prevHash"];

async function entries() {
  const names = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name);
  if (!names.includes("auditlogs")) return null;
  return mongoose.connection.db.collection("auditlogs").find({}).toArray();
}

// Follows prevHash links from GENESIS; reports entries whose hash does not match their fields,
// entries no chain reaches, and forks.
function verifyChain(list) {
  const problems = [];
  const byPrev = new Map();
  for (const e of list) {
    const rec = {};
    for (const f of FIELDS) rec[f] = f === "timestamp" ? new Date(e.timestamp).toISOString() : e[f] === undefined ? null : e[f];
    const ordered = JSON.parse(JSON.stringify(rec));
    if (sha256(e.prevHash + JSON.stringify(ordered)) !== e.entryHash) problems.push(`entry ${e._id}: hash does not match its fields`);
    if (!byPrev.has(e.prevHash)) byPrev.set(e.prevHash, []);
    byPrev.get(e.prevHash).push(e);
  }
  let head = "GENESIS", seen = 0;
  while (byPrev.has(head)) {
    const next = byPrev.get(head);
    if (next.length > 1) problems.push(`fork after ${head.slice(0, 12)}: ${next.length} entries share one predecessor`);
    seen += 1;
    head = next[0].entryHash;
  }
  if (seen !== list.length) problems.push(`${list.length - seen} entries are not reachable from the start of the chain (an entry was removed or altered)`);
  return problems;
}

async function checkAudit(url, doWrite, record) {
  await mongoose.connect(url);
  const before = await entries();
  await doWrite();
  await new Promise((r) => setTimeout(r, 1000));
  const after = await entries();
  if (after === null) {
    record("C9", "T3", "Workspace write leaves an audit entry (no audit collection exists)", { status: "none" }, () => false);
  } else {
    const added = after.length - (before ? before.length : 0);
    const last = after[after.length - 1];
    const okFields = last && FIELDS.every((f) => f in last) && last.entryHash;
    record("C9", "T3", `Workspace write leaves an audit entry (${added} added)`, { status: added }, () => added === 1 && okFields);
    const problems = verifyChain(after);
    record("C10", "T3", `Audit chain intact over ${after.length} entries${problems.length ? ": " + problems[0] : ""}`, { status: problems.length ? "broken" : "intact" }, () => problems.length === 0);
  }
  await mongoose.disconnect();
}

module.exports = { checkAudit, verifyChain };

if (require.main === module) {
  (async () => {
    await mongoose.connect(process.argv[2] || process.env.MONGO_URL);
    const list = await entries();
    if (list === null) console.log("No audit collection.");
    else {
      const problems = verifyChain(list);
      console.log(problems.length ? `Chain BROKEN:\n- ${problems.join("\n- ")}` : `Chain intact: ${list.length} entries.`);
    }
    await mongoose.disconnect();
  })();
}
