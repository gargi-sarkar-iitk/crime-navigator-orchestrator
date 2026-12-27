// Stand-in for the roles service that the backend calls at ROLES_BASE_URL/checkPermission.
// The real service is not part of the repository. This one grants permissions by role,
// for three test users, so the checks can tell "refused for lack of a role" from
// "refused for lack of a token". Uses only Node's built-in modules.
//
//   JWT_SECRET=<same secret as the backend> node mock_roles.js        (listens on :9100)
const http = require("http");
const crypto = require("crypto");

const SECRET = process.env.JWT_SECRET || "";
const ROLES = {
  "test-investigator": ["LAYER:read", "LAYER:write", "SEARCH:read", "PROFILE:read"],
  "test-contributor": ["LAYER:read", "LAYER:write", "SEARCH:read", "PROFILE:read", "TECHNIQUE:write"],
  "test-admin": ["LAYER:read", "LAYER:write", "SEARCH:read", "PROFILE:read", "TECHNIQUE:write", "SEED:write"],
};

const b64url = (b) => Buffer.from(b).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
function verify(token) {
  const [h, p, s] = (token || "").split(".");
  if (!h || !p || !s) return null;
  const header = JSON.parse(Buffer.from(h, "base64").toString());
  if (header.alg !== "HS256") return null;
  const sig = b64url(crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest());
  if (sig !== s) return null;
  return JSON.parse(Buffer.from(p, "base64").toString());
}

http
  .createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const claims = verify(req.headers["x-access-token"]);
      let ok = false;
      if (claims && req.url === "/checkPermission") {
        const { permission, type } = JSON.parse(body || "{}");
        ok = (ROLES[claims.id] || []).includes(`${permission}:${type}`);
      }
      res.writeHead(claims ? 200 : 401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: ok }));
    });
  })
  .listen(process.env.MOCK_ROLES_PORT || 9100, () => console.log("mock roles service on", process.env.MOCK_ROLES_PORT || 9100));
