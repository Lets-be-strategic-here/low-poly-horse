// Turn the signature-race-brackets run (its journal, so a run cut short still counts) into patches:
// saddleBracket (the 枠番 in the race where the horse wore its saddleNumber) and saddleRace (which race that was).
// A row is used only if its 馬番 equals the stored saddleNumber and the bracket is the one JRA's rule gives that
// number in a field of that size (a self-check on the table reading).
// usage: node build_bracket_patches.js <repo dir> <out.json> <journal.jsonl>
const fs = require('fs'), path = require('path')
const [dir, out, journal] = process.argv.slice(2)
const w = {}
Function('window', fs.readFileSync(path.join(dir, 'data', 'horses.js'), 'utf8'))(w)
const H = new Map(w.HORSES.map((h) => [h.id, h]))
const bracketOf = (n, N) => { if (N <= 8) return Math.min(n, 8); const q = Math.floor(N / 8), r = N % 8, cut = (8 - r) * q; return n <= cut ? Math.ceil(n / q) : Math.min(8, 8 - r + Math.ceil((n - cut) / (q + 1))) }
const str = (s) => "'" + String(s).split('\\').join('\\\\').split("'").join("\\'").replace(/\s+/g, ' ').trim() + "'"
const rows = fs.readFileSync(journal, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
const patches = [], log = []
let seen = 0
for (const r of rows) {
  if (r.type !== 'result' || !r.result || !Array.isArray(r.result.horses)) continue
  for (const x of r.result.horses) {
    const h = H.get(x.id)
    if (!h) continue
    seen++
    if (!x.matched || x.number == null || x.bracket == null || !x.runners) { log.push(`-- ${x.id}: no race matches number ${h.saddleNumber} (${String(x.others).slice(0, 120)})`); continue }
    if (x.number !== h.saddleNumber) { log.push(`!! ${x.id}: row has number ${x.number}, data ${h.saddleNumber}; skipped`); continue }
    const rule = bracketOf(x.number, x.runners)
    if (rule !== x.bracket) { log.push(`?? ${x.id}: ${x.race}: bracket ${x.bracket} for number ${x.number} of ${x.runners}, the rule gives ${rule}; skipped`); continue }
    if (x.bracket < 1 || x.bracket > 8) continue
    const where = `${x.race}${x.jp ? ` (${x.jp})` : ''}, ${x.date}${x.course ? `, ${x.course}` : ''}: bracket ${x.bracket}, number ${x.number} of ${x.runners}${x.finish ? `, finished ${x.finish}` : ''}`
    patches.push({ id: x.id, set: { saddleBracket: String(x.bracket), saddleRace: str(where) }, addSources: /^https?:\/\//.test(x.url || '') ? [x.url] : [] })
    log.push(`ok ${x.id}: ${where}`)
  }
}
fs.writeFileSync(out, JSON.stringify(patches, null, 1))
console.log(`horses reported: ${seen}; patches: ${patches.length}`)
console.log(log.filter((l) => !l.startsWith('ok')).join('\n'))
const differs = patches.filter((p) => bracketOf(H.get(p.id).saddleNumber, 18) !== +p.set.saddleBracket)
console.log(`cap colour changes against the old 18-runner assumption: ${differs.length} (${differs.map((p) => p.id).join(' ')})`)
