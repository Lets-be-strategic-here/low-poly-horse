// Turn the horse-text-audit workflow run into a patch file for research/tools/apply.js.
// Reads the run's journal.jsonl (so a run stopped early still counts): a change is applied only when the skeptic
// confirmed or adjusted it; a field the researcher confirmed from a primary page loses its `uncertain` flag.
// usage: node build_text_patches.js <repo dir> <out.json> <journal.jsonl>
const fs = require('fs'), path = require('path')
const [dir, outPath, journal] = process.argv.slice(2)
const w = {}
Function('window', fs.readFileSync(path.join(dir, 'data', 'horses.js'), 'utf8'))(w)
const H = new Map(w.HORSES.map((h) => [h.id, h]))
const rows = fs.readFileSync(journal, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
const label = {}
for (const r of rows) if (r.type === 'started') label[r.key] = r.label
const audits = {}, checks = {}
for (const r of rows) {
  if (r.type !== 'result' || !r.result) continue
  const m = /^(audit|verify):(\d+)$/.exec(label[r.key] || '')
  if (!m) continue
  if (m[1] === 'audit') audits[m[2]] = r.result; else checks[m[2]] = r.result
}
const ALLOWED = new Set(['born', 'sex', 'coat.reg', 'silks.owner', 'silks.desc', 'silks.colors', 'saddleNumber', 'size.weightKg', 'size.typicalKg', 'style.primary', 'style.secondary', 'career'])
const COAT = { 鹿毛: 'kage', 黒鹿毛: 'kurokage', 青鹿毛: 'aokage', 青毛: 'ao', 栗毛: 'kuri', 栃栗毛: 'tochikuri', 芦毛: 'ashige', 白毛: 'shiroge' }
const STYLES = new Set(['nige', 'senko', 'sashi', 'oikomi'])
const str = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\s+/g, ' ').trim()}'`
const lit = (v) => (v === null ? 'null' : typeof v === 'number' ? String(v) : typeof v === 'string' ? str(v) : Array.isArray(v) ? `[${v.map(lit).join(', ')}]` : null)
const parse = (s) => { try { return JSON.parse(s) } catch (e) { return undefined } }
const valid = (p, v) => {
  if (p === 'born') return Number.isInteger(v) && v > 1900 && v < 2030
  if (p === 'sex') return ['male', 'female', 'gelding'].includes(v)
  if (p === 'coat.reg') return !!COAT[v]
  if (p === 'saddleNumber') return v === null || (Number.isInteger(v) && v >= 1 && v <= 28)
  if (p === 'size.weightKg') return Array.isArray(v) && v.length === 2 && v.every((x) => Number.isFinite(x) && x > 350 && x < 650) && v[0] <= v[1]
  if (p === 'size.typicalKg') return Number.isFinite(v) && v > 350 && v < 650
  if (p === 'style.primary') return STYLES.has(v)
  if (p === 'style.secondary') return v === null || STYLES.has(v)
  if (p === 'silks.colors') return Array.isArray(v) && v.length >= 1 && v.every((x) => /^#[0-9a-fA-F]{6}$/.test(x))
  return typeof v === 'string' && v.trim().length > 1
}
const byId = new Map(), log = [], count = {}, held = []
const P = (id) => { if (!byId.has(id)) byId.set(id, { id, set: {}, removeUncertain: [], addUncertain: [], addSources: [] }); return byId.get(id) }
let groups = 0, proposed = 0
for (const [g, a] of Object.entries(audits)) {
  groups++
  const ck = checks[g] && checks[g].checks
  for (const h of a.horses || []) {
    const cur = H.get(h.id)
    if (!cur) { log.push(`?? unknown id ${h.id}`); continue }
    for (const c of h.changes || []) {
      proposed++
      const v = ck && ck.find((x) => x.id === h.id && x.path === c.path)
      const verdict = v ? v.verdict : 'unchecked'
      count[verdict] = (count[verdict] || 0) + 1
      if (!v || (verdict !== 'confirm' && verdict !== 'adjust')) { if (verdict === 'unclear' || verdict === 'unchecked') held.push(`${h.id} ${c.path}: ${c.old} -> ${c.proposed} [${verdict}] ${(v ? v.note : '').slice(0, 140)}`); continue }
      if (!ALLOWED.has(c.path)) { log.push(`!! ${h.id} ${c.path}: path not in scope; skipped`); continue }
      const val = parse(v.value)
      if (val === undefined || !valid(c.path, val)) { log.push(`!! ${h.id} ${c.path}: value ${String(v.value).slice(0, 80)} not usable; skipped`); continue }
      const curVal = c.path.split('.').reduce((o, k) => (o == null ? o : o[k]), cur)
      if (JSON.stringify(curVal) === JSON.stringify(val)) { log.push(`== ${h.id} ${c.path}: already ${JSON.stringify(val)}`); continue }
      const p = P(h.id)
      p.set[c.path] = lit(val)
      if (c.path === 'coat.reg') p.set['coat.key'] = str(COAT[val])
      if (c.path === 'style.primary' || c.path === 'style.secondary') p.set['style.why'] = str(`${(cur.style.why || '').trim()} Corrected in the Dec 2026 audit: ${String(v.note).slice(0, 220)}`)
      p.removeUncertain.push(c.path.replace(/^size\.weightKg$/, 'size.weightKg'))
      for (const u of [v.url, c.url]) if (/^https?:\/\//.test(u || '') && !p.addSources.includes(u)) p.addSources.push(u)
      log.push(`~  ${h.id} ${c.path}: ${JSON.stringify(curVal).slice(0, 70)} -> ${JSON.stringify(val).slice(0, 90)} [${verdict}]`)
    }
    // fields a primary page confirmed as they are: drop the flag (only an entry that starts with that exact path)
    const changed = new Set((h.changes || []).map((c) => c.path))
    for (const c of h.confirmed || []) {
      if (!ALLOWED.has(c.path) || changed.has(c.path)) continue
      if (!cur.uncertain.some((u) => u === c.path || u.startsWith(c.path + ' ') || u.startsWith(c.path + '('))) continue
      const p = P(h.id)
      if (!p.removeUncertain.includes(c.path)) p.removeUncertain.push(c.path)
      if (/^https?:\/\//.test(c.url || '') && !p.addSources.includes(c.url)) p.addSources.push(c.url)
      count.flagCleared = (count.flagCleared || 0) + 1
    }
    const m = h.measurements
    if (m && (m.withersCm != null || m.girthCm != null || m.cannonCm != null)) held.push(`${h.id} MEASUREMENT (one researcher, not re-checked): ${m.withersCm}/${m.girthCm}/${m.cannonCm} ${String(m.measured).slice(0, 90)} ${m.url}`)
  }
}
const patches = [...byId.values()]
fs.writeFileSync(outPath, JSON.stringify(patches, null, 1))
console.log(`groups read: ${groups}; with a skeptic result: ${Object.keys(checks).length}; proposed changes: ${proposed}; ${JSON.stringify(count)}`)
console.log(log.join('\n'))
console.log('--- held back (unclear, unchecked, or needs a decision):'); console.log(held.join('\n') || '(none)')
console.log(`patches: ${patches.length} horses; with value changes: ${patches.filter((p) => Object.keys(p.set).length).length}`)
