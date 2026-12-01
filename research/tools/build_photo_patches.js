// Turn the horse-photo-audit workflow runs into a patch file for research/tools/apply.js.
// It reads the runs' journal.jsonl files (so a run that was stopped early still counts) and takes the vote again here.
// usage: node build_photo_patches.js <repo dir> <night dir> <out.json> <journal.jsonl> [<journal.jsonl> ...]
const fs = require('fs'), path = require('path')
const [dir, night, outPath, ...journals] = process.argv.slice(2)
const w = {}
Function('window', fs.readFileSync(path.join(dir, 'data', 'horses.js'), 'utf8'))(w)
const H = new Map(w.HORSES.map((h) => [h.id, h]))
const order = JSON.parse(fs.readFileSync(path.join(night, 'photo-args.json'), 'utf8')).horses
const VOTED = ['face.type', 'legs.LF', 'legs.RF', 'legs.LH', 'legs.RH', 'gear.hood', 'gear.blinkers', 'gear.shadowRoll']
const norm = (p, v) => {
  if (v == null) return 'unclear'
  const s = String(v).trim().toLowerCase().replace(/^['"]|['"]$/g, '')
  if (!s || s.startsWith('unclear') || s === 'unknown' || s === 'n/a') return 'unclear'
  if (p.startsWith('legs.')) { const m = /\b(none|coronet|pastern|fetlock|sock|stocking)\b/.exec(s); return m ? m[1] : 'unclear' }
  if (p === 'face.type') { const m = /^[a-z]+(-[a-z]+)*/.exec(s); return m ? m[0] : 'unclear' }
  const m = /\b(true|false)\b/.exec(s); return m ? m[1] : 'unclear'
}
const FACES = new Set(['none', 'star', 'stripe', 'blaze', 'wide-blaze', 'bald', 'snip', 'star-stripe', 'star-snip', 'stripe-snip', 'star-stripe-snip', 'blaze-snip'])
const dataOf = (h, p) => { const v = p.split('.').reduce((o, k) => (o == null ? o : o[k]), h); return p.startsWith('gear.') ? String(!!v) : String(v) }
// collect reads by horse index from the journals
const reads = {} // index -> { a, b }
for (const j of journals) {
  const rows = fs.readFileSync(j, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
  const label = {}
  for (const r of rows) if (r.type === 'started') label[r.key] = r.label
  for (const r of rows) {
    if (r.type !== 'result' || !r.result) continue
    const m = /^(read|second):(\d+)$/.exec(label[r.key] || '')
    if (!m) continue
    ;(reads[m[2]] ??= {})[m[1] === 'read' ? 'a' : 'b'] = r.result
  }
}
const field = (r, p) => (r && Array.isArray(r.fields) ? r.fields.find((x) => x.path === p) : null)
const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\s+/g, ' ').trim()}'`
const urls = (t) => [...new Set((String(t || '').match(/https?:\/\/[^\s)\]'",;]+/g) || []).map((u) => u.replace(/[.,]+$/, '')))]
const patches = [], log = [], gearReview = [], count = {}
let horses = 0, waitingSecond = 0
for (const [i, r] of Object.entries(reads).sort((x, y) => x[0] - y[0])) {
  const id = order[i].id, h = H.get(id)
  if (!h || !r.a) continue
  horses++
  const set = {}, rm = new Set(), add = [], src = new Set()
  let legsConfirmed = 0, pending = false
  for (const p of VOTED) {
    const cur = dataOf(h, p), fa = field(r.a, p), va = norm(p, fa && fa.reading), fb = field(r.b, p), vb = fb ? norm(p, fb.reading) : null
    let d
    if (va === 'unclear') d = 'unread'
    else if (va === cur) d = 'confirmed'
    else if (!r.b) { d = 'awaiting-second'; pending = true }
    else if (vb == null || vb === 'unclear') d = 'single-differs'
    else if (vb === va) d = 'change'
    else if (vb === cur) d = 'keep'
    else d = 'disputed'
    count[d] = (count[d] || 0) + 1
    const short = p.replace('gear.', '')
    if (d === 'confirmed') { if (p.startsWith('legs.')) legsConfirmed++; if (p === 'face.type') rm.add('face'); if (p.startsWith('legs.')) rm.add(p) }
    if (d === 'change') {
      if (p.startsWith('gear.')) { gearReview.push(`${id} ${p}: data ${cur} -> both readers ${va} | ${(fa.evidence || '').slice(0, 220)}`); continue }
      if (p === 'face.type' && !FACES.has(va)) { log.push(`!! ${id} face.type: readers agree on "${va}", not a known type; skipped`); continue }
      set[p] = `'${va}'`
      for (const u of [...urls(fa.evidence), ...urls(fb.evidence)].slice(0, 3)) src.add(u)
      if (p === 'face.type') { set['face.notes'] = q(`Two blind photo readers (Dec 2026) both read ${va}: ${String(fb.evidence || fa.evidence).replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 260)}`); rm.add('face') }
      else rm.add(p)
      log.push(`~  ${id} ${p}: ${cur} -> ${va} (${fa.confidence}/${fb.confidence})`)
    }
    if (d === 'keep') add.push(`${p} (kept ${cur}; one of two blind checks read ${va})`)
    if (d === 'disputed') add.push(`${p} (three readings: the data ${cur}, two blind checks ${va} and ${vb})`)
    if (d === 'single-differs') add.push(`${p} (one blind check read ${va}; the data has ${cur})`)
  }
  if (pending) waitingSecond++
  // all four legs confirmed by an independent blind read: the general "legs ..." flags can go
  if (legsConfirmed === 4) rm.add('legs')
  const removeUncertain = [...rm].filter((x) => x !== 'legs' || legsConfirmed === 4)
  // never remove a flag for a path we are adding a note about
  const addPaths = new Set(add.map((x) => x.split(' ')[0]))
  const rmFinal = removeUncertain.filter((x) => ![...addPaths].some((p) => p === x || (x === 'legs' && p.startsWith('legs.')) || (x === 'face' && p.startsWith('face'))))
  if (Object.keys(set).length || rmFinal.length || add.length) patches.push({ id, set, removeUncertain: rmFinal, addUncertain: add, addSources: [...src] })
}
fs.writeFileSync(outPath, JSON.stringify(patches, null, 1))
console.log(`horses read: ${horses} (of ${order.length}); still waiting for a second read: ${waitingSecond}`)
console.log('decisions:', JSON.stringify(count))
console.log(log.join('\n'))
console.log('--- gear changes both readers agree on (review by hand):'); console.log(gearReview.join('\n') || '(none)')
console.log(`patches: ${patches.length} horses; with value changes: ${patches.filter((p) => Object.keys(p.set).length).length}`)
