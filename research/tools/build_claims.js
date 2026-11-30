// Build verification claims: node build_claims.js <horses.js> <evidence.json> <out.json> <patches1.json> [patches2.json ...]
// Each claim: one horse, its changed fields (old -> proposed), the first agent's evidence, the fields a blind reader should read.
const fs = require('fs');
const [file, evFile, out, ...patchFiles] = process.argv.slice(2);
const win = {};
Function('window', fs.readFileSync(file, 'utf8'))(win);
const H = Object.fromEntries(win.HORSES.map((h) => [h.id, h]));
const ev = JSON.parse(fs.readFileSync(evFile, 'utf8'));
const get = (o, path) => path.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
const lit = (v) => (typeof v === 'string' ? v : JSON.stringify(v));
const SKIP = /\.notes$/; // notes follow the decision; not verified separately
const claims = [];
for (const pf of patchFiles) {
  for (const p of JSON.parse(fs.readFileSync(pf, 'utf8'))) {
    if (!p.change) continue;
    const h = H[p.id];
    const e = ev[p.id];
    if (!e) throw new Error(`no evidence for ${p.id}`);
    const changes = Object.entries(p.set)
      .filter(([path]) => !SKIP.test(path))
      .map(([path, v]) => ({ path, old: lit(get(h, path) ?? null), proposed: Function(`return ${v}`)() }))
      .map((c) => ({ ...c, proposed: lit(c.proposed) }))
      .filter((c) => c.old !== c.proposed);
    const markings = changes.some((c) => /^(legs|face)\./.test(c.path));
    const read = [...new Set([...(markings ? ['face.type', 'legs.LF', 'legs.RF', 'legs.LH', 'legs.RH'] : []), ...changes.map((c) => c.path)])];
    claims.push({
      id: h.id, en: h.en, jp: h.jp, born: h.born, sex: h.sex,
      coat: h.coat.reg, career: h.career, saddleNumber: h.saddleNumber ?? null,
      changes, read,
      current: Object.fromEntries(read.map((path) => [path, lit(get(h, path) ?? null)])),
      evidence: e.evidence, conf: e.conf, sources: e.sources,
    });
  }
}
fs.writeFileSync(out, JSON.stringify(claims));
console.log(claims.length, 'claims;', claims.reduce((n, c) => n + c.changes.length, 0), 'changed fields');
for (const c of claims) console.log(' ', c.id, c.changes.map((x) => `${x.path} ${x.old}->${x.proposed}`).join('; '));
