// Runs the released search pipeline (routes: searchItems -> searchTechnique -> searchSubTechnique)
// on each query and records what the endpoint would return.
// usage: CN_VALIDATION_JSON=... node run_released.js queries.json out.json
const fs = require('fs');
const [,, qfile, outfile] = process.argv;
console.log = () => {}; // controller logs heavily
const ctl = require((process.env.CN_SANDBOX || './cn_sandbox') + '/controller/search.controller.js');
const queries = JSON.parse(fs.readFileSync(qfile));
let current = null;
process.on('unhandledRejection', (e) => { if (current) current.error = String(e && e.message || e); });
process.on('uncaughtException', (e) => { if (current) current.error = String(e && e.message || e); });
const runOne = (q) => new Promise((resolve) => {
  const rec = { qid: q.qid, status: 'no_response', results: [] }; current = rec;
  const req = { body: { searchItems: q.keywords } };
  const res = {
    status() { return this; },
    send(body) {
      if (body && body.result) { rec.status = 'ok'; rec.results = body.result.map(r => ({ category: r.title.trim(), paths: (r.path || []).map(p => p.title.trim()), score: r.score ?? null })); }
      else { rec.status = 'no_result_message'; }
      finish();
    },
  };
  let done = false; const finish = () => { if (!done) { done = true; setTimeout(() => resolve(rec), 0); } };
  const chain = [ctl.searchItems, ctl.searchTechnique, ctl.searchSubTechnique, () => {}];
  const step = (i) => () => { try { const r = chain[i](req, res, step(i + 1)); if (r && r.catch) r.catch(e => { rec.error = String(e.message || e); }); } catch (e) { rec.error = String(e.message || e); } };
  step(0)();
  setTimeout(() => { if (rec.error && rec.status === 'no_response') rec.status = 'crashed'; finish(); }, 1000);
});
(async () => {
  const out = [];
  for (const q of queries) out.push(await runOne(q));
  fs.writeFileSync(outfile, JSON.stringify(out, null, 1));
  process.stdout.write(`ran ${out.length} queries\n`);
})();
