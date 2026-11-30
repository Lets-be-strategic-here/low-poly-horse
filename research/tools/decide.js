// Recompute the verify-horse-data-changes vote from saved agent results.
// usage: node decide.js <journal.jsonl> <claims.json> [extra-results.json] [--full]
const fs = require('fs')
const [journalPath, claimsPath, extraPath] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const FULL = process.argv.includes('--full')
const rows = fs.readFileSync(journalPath, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
const claims = JSON.parse(fs.readFileSync(claimsPath, 'utf8'))

const labelOf = {}
for (const r of rows) if (r.type === 'started') labelOf[r.key] = r.label
const byLabel = {}
for (const r of rows) {
  if (r.type !== 'result') continue
  const label = r.label || labelOf[r.key]
  let v = r.result !== undefined ? r.result : r.value !== undefined ? r.value : r.output
  if (typeof v === 'string') { try { v = JSON.parse(v) } catch (e) {} }
  if (v && v.structured) v = v.structured
  byLabel[label] = v
}
if (extraPath && fs.existsSync(extraPath)) Object.assign(byLabel, JSON.parse(fs.readFileSync(extraPath, 'utf8')))

const COMPARABLE = (p) => /^legs\.(LF|RF|LH|RH)$/.test(p) || p === 'face.type' || p === 'coat.greyness' || p === 'gear.hood'
function norm(path, v) {
  if (v == null) return 'unclear'
  const s = String(v).trim().toLowerCase().replace(/^['"]|['"]$/g, '')
  if (!s || s.startsWith('unclear') || s === 'unknown' || s === 'n/a') return 'unclear'
  if (path === 'coat.greyness') { const n = parseFloat(s.replace(/^[^0-9.]*/, '')); return isNaN(n) ? 'unclear' : n }
  if (path.startsWith('legs.')) { const m = /\b(none|coronet|pastern|fetlock|sock|stocking)\b/.exec(s); return m ? m[1] : 'unclear' }
  if (path === 'gear.hood') { const m = /\b(true|false)\b/.exec(s); return m ? m[1] : 'unclear' }
  if (path === 'face.type') { const m = /^[a-z]+(-[a-z]+)*/.exec(s); return m ? m[0] : 'unclear' }
  return s
}
function same(path, a, b) {
  const x = norm(path, a), y = norm(path, b)
  if (x === 'unclear' || y === 'unclear') return false
  if (path === 'coat.greyness') return Math.abs(x - y) <= 0.05 + 1e-9
  return x === y
}
function readsFor(path, readers) {
  return readers.map(({ who, r }) => {
    const f = r && Array.isArray(r.fields) ? r.fields.find((x) => x.path === path) : null
    return f
      ? { who, reading: f.reading, verdict: f.verdict, confidence: f.confidence, evidence: f.evidence }
      : { who, reading: 'unclear', verdict: 'unclear', confidence: 'low', evidence: r ? '(field missing)' : '(agent returned nothing)' }
  })
}
function decide(c, readers) {
  return c.changes.map((ch) => {
    const reads = readsFor(ch.path, readers)
    const base = { path: ch.path, old: ch.old, proposed: ch.proposed, reads }
    if (!COMPARABLE(ch.path)) {
      const sk = reads.find((x) => x.who === 'skeptic')
      return { ...base, decision: sk && sk.verdict === 'confirm' ? 'apply-if-blind-agrees' : 'review', needTie: false }
    }
    const usable = reads.filter((x) => norm(ch.path, x.reading) !== 'unclear')
    const opp = usable.filter((x) => !same(ch.path, x.reading, ch.proposed))
    const sup = 1 + usable.length - opp.length
    if (!opp.length) return { ...base, decision: sup >= 2 ? 'apply' : 'single-source', value: ch.proposed, support: sup, needTie: false }
    const tally = [{ value: ch.proposed, n: sup }]
    for (const x of opp) {
      const t = tally.find((t) => same(ch.path, t.value, x.reading))
      if (t) t.n++
      else tally.push({ value: String(norm(ch.path, x.reading)), n: 1 })
    }
    tally.sort((a, b) => b.n - a.n)
    const top = tally[0]
    const tied = tally[1] && tally[1].n === top.n
    let decision = 'disputed', value = null
    if (!tied && top.n >= 2) {
      value = top.value
      decision = same(ch.path, top.value, ch.proposed) ? 'apply' : same(ch.path, top.value, ch.old) ? 'keep-old' : 'apply-other'
    }
    return { ...base, decision, value, tally, needTie: readers.length < 3 }
  })
}
function discrepancies(c, readers) {
  const changed = new Set(c.changes.map((x) => x.path))
  const out = []
  for (const path of c.read.filter((p) => !changed.has(p) && COMPARABLE(p))) {
    for (const x of readsFor(path, readers.filter((r) => r.who !== 'skeptic'))) {
      if (norm(path, x.reading) !== 'unclear' && !same(path, x.reading, c.current[path]))
        out.push({ path, current: c.current[path], who: x.who, reading: x.reading, confidence: x.confidence, evidence: x.evidence })
    }
  }
  return out
}

const out = []
for (const c of claims) {
  const a = byLabel[`skeptic:${c.id}`], b = byLabel[`blind:${c.id}`], t = byLabel[`tiebreak:${c.id}`]
  const have = { skeptic: !!a, blind: !!b, tiebreak: !!t }
  if (!a || !b) { out.push({ id: c.id, status: 'INCOMPLETE', have }); continue }
  let readers = [{ who: 'skeptic', r: a }, { who: 'blind', r: b }]
  let decided = decide(c, readers)
  const disputed = decided.filter((d) => d.needTie).map((d) => d.path)
  let status = 'done'
  if (disputed.length) {
    if (t) { readers = [...readers, { who: 'tiebreak', r: t }]; decided = decide(c, readers) }
    else status = 'NEEDS-TIEBREAK:' + disputed.join(',')
  }
  out.push({
    id: c.id, status, have,
    decisions: decided.map(({ needTie, ...d }) => d),
    discrepancies: discrepancies(c, readers),
    horseConfirmed: { skeptic: a.horseConfirmed, blind: b.horseConfirmed, tiebreak: t ? t.horseConfirmed : null },
    notes: { skeptic: a.notes, blind: b.notes, tiebreak: t ? t.notes : null },
  })
}
if (FULL) { console.log(JSON.stringify(out, null, 1)); process.exit(0) }
for (const r of out) {
  console.log(`## ${r.id} [${r.status}] have=${JSON.stringify(r.have)}`)
  if (!r.decisions) continue
  for (const d of r.decisions)
    console.log(`  ${d.path}: ${d.old} -> ${d.proposed} => ${d.decision}${d.value != null ? ' (' + d.value + ')' : ''} | ` +
      d.reads.map((x) => `${x.who}=${String(x.reading).slice(0, 60)}/${x.verdict}/${x.confidence}`).join(' ; '))
  for (const x of r.discrepancies) console.log(`  ? unchanged ${x.path}: data=${x.current} ${x.who} read ${String(x.reading).slice(0, 50)} (${x.confidence})`)
  console.log(`  horseConfirmed ${JSON.stringify(r.horseConfirmed)}`)
}
