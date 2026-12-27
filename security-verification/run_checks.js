// Re-verification of findings T3, T4 and T7 of Cybercrime Navigator (Appendix B of the paper).
// Run it once against each release under test (v1.0, v1.1, v1.2). Uses only Node's built-in
// modules (Node 18 or later). The T3 checks also need the MongoDB the backend writes to.
//
//   BASE_URL=http://localhost:8082 JWT_SECRET=<the backend's secret> \
//   MONGO_URL=mongodb://localhost:27017/cn  node run_checks.js
//
// It prints one line per check: what was sent, the status code, and whether the
// response shows the defect (DEFECT) or its fix (FIXED).
const crypto = require("crypto");

const BASE = process.env.BASE_URL || "http://localhost:8082";
const SECRET = process.env.JWT_SECRET || "";
const PUBLISHED = "vin787898123"; // the secret published in v1.0 and v1.1 (config/auth.config.js)
const WAIT_MS = Number(process.env.WAIT_MS || 4000);

const b64url = (b) => Buffer.from(b).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
function sign(id, secret, alg = "HS256") {
  const h = b64url(JSON.stringify({ alg, typ: "JWT" }));
  const p = b64url(JSON.stringify({ id, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 }));
  const s = alg === "none" ? "" : b64url(crypto.createHmac("sha256", secret).update(`${h}.${p}`).digest());
  return `${h}.${p}.${s}`;
}

async function call(method, path, token, body) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), WAIT_MS);
  try {
    const r = await fetch(BASE + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { "x-access-token": token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctl.signal,
    });
    const text = await r.text();
    return { status: r.status, text: text.slice(0, 80) };
  } catch (e) {
    // No answer in time: the request got past authentication and is waiting on the database.
    return { status: "no answer", text: "passed authentication" };
  } finally {
    clearTimeout(t);
  }
}

const refused = (r) => r.status === 401 || r.status === 403 || r.status === 404 || (r.status === 500 && /No Privilege/.test(r.text));
const rows = [];
function record(id, finding, what, r, fixedWhen) {
  const fixed = fixedWhen(r);
  rows.push({ id, finding, what, status: r.status, verdict: fixed ? "FIXED" : "DEFECT" });
  console.log(`${id.padEnd(4)} ${finding.padEnd(3)} ${(fixed ? "FIXED " : "DEFECT")}  ${String(r.status).padEnd(10)} ${what}`);
}

const TEST_TECHNIQUE = [{ id: "CN9999", title: "Re-verification test technique", subtechniques: [] }];

if (process.argv[2] === "token") {
  // Prints a valid token for one of the test users, for manual requests with curl.
  console.log(sign(process.argv[3] || "test-investigator", SECRET));
  process.exit(0);
}

(async () => {
  console.log(`Target ${BASE}\n`);
  const inv = sign("test-investigator", SECRET);
  const con = sign("test-contributor", SECRET);
  const forged = sign("test-admin", PUBLISHED);

  // T7: tokens signed with the published secret must not be accepted.
  record("C1", "T7", "Token signed with the published secret (GET /user/checkUser)", await call("GET", "/user/checkUser", forged), refused);
  record("C2", "T7", "Unsigned token, alg none (GET /user/checkUser)", await call("GET", "/user/checkUser", sign("test-admin", "", "none")), refused);

  // T4: knowledge-base writes need a token and the right role; seed routes are off.
  record("C3", "T4", "Upsert technique, no token", await call("POST", "/user/technique/upsert", null, TEST_TECHNIQUE), refused);
  record("C4", "T4", "Upsert technique, investigator token (no contributor role)", await call("POST", "/user/technique/upsert", inv, TEST_TECHNIQUE), refused);
  record("C5", "T4", "Upsert technique, published-secret token for an admin", await call("POST", "/user/technique/upsert", forged, TEST_TECHNIQUE), refused);
  record("C6", "T4", "POST /appendNavigationData, no token", await call("POST", "/appendNavigationData", null, { navData: [] }), refused);
  record("C7", "T4", "POST /appendValidationData, no token", await call("POST", "/appendValidationData", null, { navData: [] }), refused);
  // Positive control: a contributor is allowed through (expected to pass on v1.1 and v1.2).
  const ctl = await call("POST", "/user/technique/upsert", con, TEST_TECHNIQUE);
  console.log(`C8   T4  ${refused(ctl) ? "CHECK " : "OK    "}  ${String(ctl.status).padEnd(10)} Positive control: contributor token is let through`);

  // T3: every workspace write leaves a chained audit entry.
  if (process.env.MONGO_URL) {
    const { checkAudit } = require("./verify_chain.js");
    await checkAudit(process.env.MONGO_URL, () => call("POST", "/user/layers/create", inv, { name: "re-verification test layer", permission: "OWNER" }), record);
  } else {
    console.log("C9   T3  skipped  (set MONGO_URL to run the audit-trail checks)");
  }
  console.log("\nDEFECT on v1.0 and FIXED on the fixed release is the expected pattern. Copy these lines into the results form.");
})();
