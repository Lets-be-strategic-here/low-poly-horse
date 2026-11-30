// Merge second-pass quirk research into data/quirks.js and research/quirks/.
// usage: node add_quirks.js <repo dir> [<kept.json>] [--write]
//   kept.json: [{ id, en, description, param: {group,key,value}|null, quote, sources, verdict, note }, ...]
//   without kept.json it only regenerates data/quirks.js from itself (to prove the formatter is lossless)
const fs = require('fs'), path = require('path')
const [dir, keptPath] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const WRITE = process.argv.includes('--write')
const w = {}
for (const f of ['horses.js', 'quirks.js']) Function('window', fs.readFileSync(path.join(dir, 'data', f), 'utf8'))(w)
const ROSTER = w.HORSES.filter((h) => h && h.id && h.coat).sort((a, b) => (a.born ?? 9999) - (b.born ?? 9999) || a.en.localeCompare(b.en))
const numOf = new Map(ROSTER.map((h, i) => [h.id, i + 1]))
const RANGE = {
  conf: { neck: [0.85, 1.2], crest: [0.6, 1.6], head: [0.88, 1.15], profile: [-1, 1], ears: [0.7, 1.4], earSet: [-1, 1], earTilt: [-1, 1], chestDepth: [0.9, 1.12], chestWidth: [0.9, 1.15], barrel: [0.9, 1.1], hindquarters: [0.9, 1.15], withers: [-1, 1], tuckUp: [0, 1], bone: [0.9, 1.15], hoof: [0.9, 1.1], tailSet: [-1, 1] },
  run: { headCarriage: [-1, 1], neckPump: [0.5, 1.5], stride: [0.88, 1.12], kneeAction: [0.7, 1.3], hindDrive: [0.8, 1.2], bodyLow: [0, 1], roll: [0.5, 1.5], earsAtSpeed: [-1, 1], tailCarriage: [-1, 1] },
}
const short = (t) => {
  const s = t.replace(/\s+/g, ' ').trim()
  const cut = s.search(/(?<=[.!?])\s/)
  const first = cut > 30 ? s.slice(0, cut) : s
  return first.length > 180 ? first.slice(0, 177).replace(/\s\S*$/, '') + '…' : first
}
const QUIRKS = { ...w.QUIRKS }
const kept = keptPath ? JSON.parse(fs.readFileSync(keptPath, 'utf8')) : []
const added = new Map(), skipped = []
for (const q of kept) {
  const h = ROSTER.find((x) => x.id === q.id)
  if (!h) { skipped.push({ id: q.id, why: 'unknown horse id' }); continue }
  if (w.QUIRKS[q.id]) { skipped.push({ id: q.id, why: 'already has quirks (first pass); not merged' }); continue }
  if (!added.has(q.id)) added.set(q.id, { vals: {}, notes: [] })
  const e = added.get(q.id)
  let tag = null
  if (q.param && RANGE[q.param.group]?.[q.param.key]) {
    const [lo, hi] = RANGE[q.param.group][q.param.key], k = `${q.param.group}.${q.param.key}`
    ;(e.vals[k] ??= []).push(Math.min(hi, Math.max(lo, q.param.value)))
    tag = k
  } else if (q.param) skipped.push({ id: q.id, param: q.param, why: 'unknown key (kept as a note only)' })
  e.notes.push({ text: short(q.description), source: q.sources?.[0] ?? null, param: tag })
}
for (const [id, e] of added) {
  const conf = {}, run = {}
  for (const [k, vs] of Object.entries(e.vals)) {
    const [g, key] = k.split('.'), v = +(vs.reduce((a, b) => a + b, 0) / vs.length).toFixed(2)
    ;(g === 'conf' ? conf : run)[key] = v
  }
  const entry = {}
  if (Object.keys(conf).length) entry.conf = conf
  if (Object.keys(run).length) entry.run = run
  entry.notes = e.notes.sort((a, b) => (b.param ? 1 : 0) - (a.param ? 1 : 0))
  QUIRKS[id] = entry
}
// ---- data/quirks.js: keep the header comment, rewrite the body in roster order
const file = path.join(dir, 'data', 'quirks.js'), raw = fs.readFileSync(file, 'utf8'), crlf = raw.includes('\r\n'), old = raw.replace(/\r\n/g, '\n')
let header = old.slice(0, old.indexOf('window.QUIRKS = {'))
if (added.size) {
  const total = Object.keys(QUIRKS).length
  header = header.replace(/ \*\/\n\n?$/, `\n   Second pass (research/workflows/horse-gap-research.js, 30 Nov 2026): the horses the first pass found nothing for were\n   researched again from interviews, race reviews and conformation columns, and each claim re-read by a skeptic; that\n   added ${kept.filter((q) => added.has(q.id)).length} quirks on ${added.size} more horses (${total} horses in all). The #numbers are the horses' places in the roster. */\n\n`)
}
const lines = [header.replace(/\n+$/, '\n'), 'window.QUIRKS = {']
const fmt = (o) => JSON.stringify(o).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ')
for (const h of ROSTER) {
  const q = QUIRKS[h.id]
  if (!q) continue
  lines.push(`  // #${numOf.get(h.id)} ${h.en} ${h.jp}`)
  lines.push(`  ${JSON.stringify(h.id)}: {`)
  if (q.conf) lines.push(`    conf: ${fmt(q.conf)},`)
  if (q.run) lines.push(`    run: ${fmt(q.run)},`)
  lines.push('    notes: [')
  for (const n of q.notes) lines.push(`      ${JSON.stringify(n)},`)
  lines.push('    ],')
  lines.push('  },')
}
lines.push('};', '')
const next = lines.join('\n')
const diffLines = (a, b) => { const A = a.split('\n'), B = new Set(b.split('\n')); return A.filter((l) => !B.has(l)) }
console.log(`quirks.js: ${Object.keys(w.QUIRKS).length} -> ${Object.keys(QUIRKS).length} horses; old lines not in the new file: ${diffLines(old, next).length}; new lines not in the old: ${diffLines(next, old).length}`)
if (!keptPath) console.log('sample of changed lines:', diffLines(old, next).slice(0, 6), diffLines(next, old).slice(0, 6))
console.log('added:', [...added.keys()].join(' ') || '(none)', '| skipped:', JSON.stringify(skipped))
// the regenerated file must load and keep every old entry unchanged
const chk = {}; Function('window', next)(chk)
for (const id of Object.keys(w.QUIRKS)) if (JSON.stringify(chk.QUIRKS[id]) !== JSON.stringify(w.QUIRKS[id])) throw new Error('entry changed: ' + id)
if (WRITE && added.size) {
  fs.writeFileSync(file, crlf ? next.replace(/\n/g, '\r\n') : next)
  // ---- research/quirks/quirks-verified.json
  const vf = path.join(dir, 'research', 'quirks', 'quirks-verified.json'), vraw = fs.readFileSync(vf, 'utf8'), v = JSON.parse(vraw)
  const pass2 = kept.filter((q) => added.has(q.id)).map((q) => ({ n: numOf.get(q.id), en: q.en, id: q.id, pass: 2, description: q.description, param: q.param, quote: q.quote, sources: q.sources, verdict: q.verdict, note: q.note }))
  v.note += ' Entries with "pass": 2 come from the second pass of 30 Nov 2026 (research/workflows/horse-gap-research.js); their "n" is the roster number at that date (the first-pass numbers predate Win Marilyn, #151).'
  v.kept = v.kept.concat(pass2)
  fs.writeFileSync(vf, JSON.stringify(v, null, 1) + (vraw.endsWith('\n') ? '\n' : ''))
  // ---- research/quirks/README.md: a section for the second pass
  const rf = path.join(dir, 'research', 'quirks', 'README.md'), rraw = fs.readFileSync(rf, 'utf8'), rcrlf = rraw.includes('\r\n')
  const f2 = (o) => (o ? Object.entries(o).map(([k, x]) => `${k} ${x}`).join(', ') : '')
  let md = `\n## Second pass (30 Nov 2026)\n\nThe first pass found nothing it could source for 30 roster horses. The **gap-research workflow** (\`research/workflows/horse-gap-research.js\`) researched those horses again, five to a researcher, from jockey and trainer interviews, race reviews, conformation columns and stud profiles, and a skeptic re-read every cited page.\n\n- **${pass2.length} quirks** on **${added.size} horses** survived (verified or adjusted). ${pass2.filter((q) => q.param && RANGE[q.param.group]?.[q.param.key]).length} map onto a control; the rest show on the horse card under "Known for".\n- Still without a sourced quirk: ${ROSTER.filter((h) => !QUIRKS[h.id]).map((h) => h.en).join(', ') || 'none'}.\n\n| # | Horse | Build | Running style | Known for (no control) |\n|---|---|---|---|---|\n`
  for (const h of ROSTER) if (added.has(h.id)) { const q = QUIRKS[h.id]; md += `| ${numOf.get(h.id)} | ${h.en} (${h.jp}) | ${f2(q.conf)} | ${f2(q.run)} | ${q.notes.filter((n) => !n.param).length} |\n` }
  const out = rraw.replace(/\r\n/g, '\n').replace(/\n*$/, '\n') + md
  fs.writeFileSync(rf, rcrlf ? out.replace(/\n/g, '\r\n') : out)
  console.log('written: data/quirks.js, research/quirks/quirks-verified.json, research/quirks/README.md')
}
