// Append-only audit trail for investigative workspace operations (T3).
// One document per request: who, what, which layer, when, and a SHA-256 of the
// request body (deltaHash). Each entry also stores the hash of the previous
// entry, so deleting or editing an entry breaks the chain and is detectable.
// The application never updates or deletes AuditLog documents. In production,
// give the application's MongoDB user insert/find rights only on this collection.
const crypto = require("crypto");
const mongoose = require("mongoose");

const AuditLog =
  mongoose.models.AuditLog ||
  mongoose.model(
    "AuditLog",
    new mongoose.Schema(
      {
        timestamp: { type: Date, default: Date.now, immutable: true },
        userId: { type: String, immutable: true },
        action: { type: String, immutable: true },
        layerId: { type: String, immutable: true },
        method: { type: String, immutable: true },
        path: { type: String, immutable: true },
        deltaHash: { type: String, immutable: true },
        prevHash: { type: String, immutable: true },
        entryHash: { type: String, immutable: true },
        status: { type: Number },
      },
      { versionKey: false }
    )
  );

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

// Entries are written one at a time, so each one links to the entry written
// just before it, also when requests arrive together. The chain head moves only
// after an entry has been stored.
let lastHash = null;
let queue = Promise.resolve();
const chainHead = async () => {
  if (lastHash) return lastHash;
  const last = await AuditLog.findOne({}).sort({ timestamp: -1, _id: -1 }).lean();
  return last ? last.entryHash : "GENESIS";
};

const appendEntry = (fields) => {
  const run = queue.then(async () => {
    const prevHash = await chainHead();
    const record = { ...fields, prevHash };
    record.entryHash = sha256(prevHash + JSON.stringify(record));
    const doc = await AuditLog.create(record);
    lastHash = record.entryHash;
    return doc;
  });
  queue = run.catch(() => {});
  return run;
};

const auditLog = (action) => async (req, res, next) => {
  try {
    const doc = await appendEntry({
      timestamp: new Date(),
      userId: req.userId ? String(req.userId) : "anonymous",
      action,
      layerId: req.params.layerID || null,
      method: req.method,
      path: req.originalUrl,
      deltaHash: sha256(JSON.stringify(req.body || {})),
    });
    res.on("finish", () => {
      // Response status is recorded as a separate field update only once;
      // the hashed fields above are immutable.
      AuditLog.updateOne({ _id: doc._id, status: { $exists: false } }, { $set: { status: res.statusCode } }).catch(() => {});
    });
    next();
  } catch (err) {
    // Fail closed: no audit entry, no action.
    res.status(503).send({ success: false, message: "Audit log unavailable" });
  }
};

module.exports = { auditLog, AuditLog };
