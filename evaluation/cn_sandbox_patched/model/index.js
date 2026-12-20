// In-memory stand-in for the MongoDB models used by search.controller.js.
// Documents are built the same way routes/user.routes.js (/appendNavigationData,
// /appendValidationData) builds them, in corpus order (= Mongo natural order).
const path = require('path');
const nav = require(process.env.CN_NAVIGATOR_JS || './navigator-data').data;
const corpus = require(process.env.CN_VALIDATION_JSON);
let n = 0; const oid = () => 'oid' + String(++n).padStart(6, '0');
const tactics = [], techniques = [], subs = [], crimepaths = [], validations = [];
for (const t of nav) {
  const tid = oid(); tactics.push({ _id: tid, title: t.title, desc: t.desc });
  for (const e of t.techniques) {
    const eid = oid();
    techniques.push({ _id: eid, title: e.title, id: e.id, parentID: tid, subtechniques: e.subtechniques });
    for (const s of e.subtechniques || []) subs.push({ _id: oid(), title: s.title, id: s.id, parentID: eid });
  }
}
for (const c of corpus) {
  const uid = oid();
  for (const p of c.path) crimepaths.push({ _id: oid(), title: p.title, desc: p.desc, reference_links: p.reference_links, path: p.path, uniqueId: uid });
  validations.push({ _id: oid(), title: c.title, desc: c.desc, uniqueId: uid });
}
function match(doc, q) {
  for (const [k, v] of Object.entries(q || {})) {
    if (k === '$or') { if (!v.some(sub => match(doc, sub))) return false; continue; }
    if (v && typeof v === 'object' && '$regex' in v) {
      if (!new RegExp(v.$regex, v.$options || '').test(String(doc[k] ?? ''))) return false; continue;
    }
    if (String(doc[k]) !== String(v)) return false;
  }
  return true;
}
function model(docs) {
  return {
    find: (q) => Promise.resolve(docs.filter(d => match(d, q)).map(d => ({ ...d }))),
    findOne: (q) => Promise.resolve((d => d ? { ...d } : null)(docs.find(d => match(d, q)))),
    aggregate: (pipe) => {
      let out = docs.map(d => ({ ...d }));
      for (const st of pipe) {
        if (st.$match) out = out.filter(d => match(d, st.$match));
        if (st.$group) {
          const key = st.$group._id.slice(1); const field = Object.keys(st.$group).find(k => k !== '_id');
          const g = new Map();
          for (const d of out) { const k = d[key]; if (!g.has(k)) g.set(k, []); g.get(k).push(d); }
          out = [...g.entries()].map(([k, arr]) => ({ _id: k, [field]: arr }));
        }
      }
      return Promise.resolve(out);
    },
  };
}
module.exports = {
  mongoose: {}, crimepaths: model(crimepaths), validationData: model(validations),
  tactics: model(tactics), technique: model(techniques), subTechnique: model(subs),
  _raw: { crimepaths, validations },
};
