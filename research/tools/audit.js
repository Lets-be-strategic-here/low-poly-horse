// Audit data/horses.js, data/quirks.js and data/roster.js for gaps.
// usage: node audit.js <repo dir>
const fs = require('fs'), path = require('path')
const dir = process.argv[2]
const w = {}
for (const f of ['roster.js', 'horses.js', 'quirks.js']) {
  try { Function('window', fs.readFileSync(path.join(dir, 'data', f), 'utf8'))(w) } catch (e) { console.log('LOAD FAIL', f, e.message) }
}
console.log('window keys:', Object.keys(w).map((k) => `${k}:${Array.isArray(w[k]) ? 'array ' + w[k].length : typeof w[k] + ' ' + Object.keys(w[k] || {}).length}`).join(', '))
const H = w.HORSES || []
const ids = new Set(H.map((h) => h.id))
console.log('horses', H.length, 'unique ids', ids.size)

// key coverage
const cover = {}
function walk(o, pre, id) {
  for (const [k, v] of Object.entries(o || {})) {
    const p = pre ? pre + '.' + k : k
    const c = (cover[p] = cover[p] || { n: 0, nul: 0, empty: 0, ids: [] })
    c.n++
    if (v === null || v === undefined) { c.nul++; c.ids.push(id) }
    else if (v === '' || (Array.isArray(v) && !v.length)) { c.empty++; c.ids.push(id) }
    if (v && typeof v === 'object' && !Array.isArray(v) && pre.split('.').length < 2) walk(v, p, id)
  }
}
for (const h of H) walk(h, '', h.id)
console.log('--- field coverage (path: present / null / empty)')
for (const [p, c] of Object.entries(cover)) {
  const miss = H.length - c.n
  console.log(`${p}: ${c.n}${miss ? ' MISSING-IN ' + miss : ''}${c.nul ? ' null ' + c.nul : ''}${c.empty ? ' empty ' + c.empty : ''}`)
}
// horses lacking keys that most have
console.log('--- horses missing common top-level keys')
const common = Object.entries(cover).filter(([p, c]) => !p.includes('.') && c.n > H.length * 0.8).map(([p]) => p)
for (const h of H) { const m = common.filter((k) => !(k in h)); if (m.length) console.log(h.id, m.join(',')) }
// uncertain counts
const unc = H.map((h) => [h.id, (h.uncertain || []).length]).sort((a, b) => b[1] - a[1])
console.log('--- uncertain items: total', unc.reduce((n, x) => n + x[1], 0), 'horses with any', unc.filter((x) => x[1]).length, 'top', unc.slice(0, 8).map((x) => x.join(':')).join(' '))
const src = H.filter((h) => !(h.sources || []).length).map((h) => h.id)
console.log('--- no sources:', src.length, src.join(' '))
// quirks
const Q = w.QUIRKS || w.HORSE_QUIRKS || {}
const qids = new Set(Array.isArray(Q) ? Q.map((q) => q.id) : Object.keys(Q))
console.log('--- quirks entries', qids.size, '; horses without quirks:', H.filter((h) => !qids.has(h.id)).map((h) => h.id).join(' '))
console.log('quirks for unknown ids:', [...qids].filter((q) => !ids.has(q)).join(' '))
// roster
const R = w.ROSTER || []
console.log('--- roster', Array.isArray(R) ? R.length : Object.keys(R).length)
if (Array.isArray(R) && R.length) {
  console.log('roster[0]', JSON.stringify(R[0]))
  const rid = (r) => r.id || r.slug || r
  console.log('roster not in HORSES:', R.filter((r) => !ids.has(rid(r))).map(rid).join(' '))
  const rset = new Set(R.map(rid))
  console.log('HORSES not in roster:', H.filter((h) => !rset.has(h.id)).map((h) => h.id).join(' '))
}
console.log('--- sample horse'); console.log(JSON.stringify(H[40], null, 1).slice(0, 2600))
