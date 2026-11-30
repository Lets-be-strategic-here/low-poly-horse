// Turn the gap-research workflow result into patch files for apply.js, and print what needs a human decision.
// usage: node build_gap_patches.js <repo dir> <result.json> <out dir>
const fs = require('fs'), path = require('path')
const [dir, resPath, outDir] = process.argv.slice(2)
const w = {}
Function('window', fs.readFileSync(path.join(dir, 'data', 'horses.js'), 'utf8'))(w)
const H = new Map(w.HORSES.map((h) => [h.id, h]))
let res = JSON.parse(fs.readFileSync(resPath, 'utf8'))
if (res.result) res = res.result
const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\s+/g, ' ').trim()}'`

// ---------- measurements ----------
const OK = { withersCm: [150, 178], girthCm: [165, 200], cannonCm: [18, 23] }
const LABEL = { withersCm: '体高', girthCm: '胸囲', cannonCm: '管囲' }
const sizePatches = [], sizeLog = []
for (const r of res.sizes.horses) {
  const h = H.get(r.id)
  if (!h) { sizeLog.push(`?? unknown id ${r.id}`); continue }
  if (r.verdict === 'unsupported') { sizeLog.push(`-- ${r.id}: unsupported (${(r.note || '').slice(0, 140)})`); continue }
  const set = {}, got = [], rm = []
  for (const k of Object.keys(OK)) {
    const v = r[k]
    if (v == null) continue
    if (!(v >= OK[k][0] && v <= OK[k][1])) { sizeLog.push(`!! ${r.id}: ${k} ${v} outside ${OK[k]} - skipped (${(r.measured || '').slice(0, 80)})`); continue }
    if (h.size[k] != null && h.size[k] !== v) sizeLog.push(`~~ ${r.id}: ${k} was ${h.size[k]}, research says ${v} (kept the existing value)`)
    if (h.size[k] != null) continue
    set[`size.${k}`] = String(+(+v).toFixed(1)); got.push(`${LABEL[k]} ${+(+v).toFixed(1)} cm`); rm.push(`size.${k}`)
  }
  if (!got.length) continue
  const when = (r.measured || '').replace(/\s+/g, ' ').trim()
  const note = `${(h.size.notes || '').trim()}${h.size.notes ? ' ' : ''}Measured: ${got.join(', ')}${when ? ` (${when.replace(/\.$/, '')})` : ''}.`
  set['size.notes'] = q(note)
  sizePatches.push({ id: r.id, set, removeUncertain: rm, addSources: (r.sources || []).filter((u) => /^https?:\/\//.test(u)) })
  sizeLog.push(`ok ${r.id}: ${got.join(', ')} [${r.verdict}] ${when.slice(0, 90)}`)
}
// ---------- bridle ----------
const CAT = /^(brown|black|white|red|blue|navy|green|yellow|orange|pink|purple|other)\b/i, HEX = /#[0-9a-fA-F]{6}\b/
const bridlePatches = [], bridleLog = []
for (const g of res.bridle || []) {
  const [a, b] = g.readers || []
  const ids = new Set([...(a || []), ...(b || [])].map((x) => x.id))
  for (const id of ids) {
    const read = (rs) => { const e = (rs || []).find((x) => x.id === id), f = e && (e.fields || []).find((x) => x.path === 'gear.bridle'); const s = f ? String(f.reading).trim() : 'unclear'; const c = CAT.exec(s), hx = HEX.exec(s); return { cat: c ? c[1].toLowerCase() : 'unclear', hex: hx ? hx[0].toLowerCase() : null, conf: f ? f.confidence : 'low', ok: e ? e.horseConfirmed : false, raw: s.slice(0, 60) } }
    const ra = read(a), rb = read(b), h = H.get(id)
    if (!h) { bridleLog.push(`?? unknown id ${id}`); continue }
    const same = ra.cat !== 'unclear' && ra.cat === rb.cat
    const near = (x, y) => (x === 'blue' && y === 'navy') || (x === 'navy' && y === 'blue')
    if ((same || near(ra.cat, rb.cat)) && (ra.hex || rb.hex)) {
      const hex = (ra.conf === 'high' || !rb.hex ? ra.hex : rb.hex) || ra.hex || rb.hex
      bridlePatches.push({ id, set: { 'gear.bridle': `'${hex}'` }, removeUncertain: ['gear.bridle'] })
      bridleLog.push(`ok ${id}: ${ra.raw} | ${rb.raw} -> ${hex}`)
    } else bridleLog.push(`-- ${id}: no agreement (${ra.raw} | ${rb.raw})`)
  }
}
// ---------- the new horse: two blind readers against the entry ----------
const newLog = []
for (const rs of res.newHorse || []) for (const e of rs || []) {
  const h = H.get(e.id)
  for (const f of e.fields || []) {
    const cur = f.path.split('.').reduce((o, k) => (o == null ? o : o[k]), h)
    newLog.push(`${e.id} ${f.path}: data=${JSON.stringify(cur)} | read=${String(f.reading).slice(0, 90)} (${f.confidence})`)
  }
  newLog.push(`   notes: ${(e.notes || '').slice(0, 300)}`)
}
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'size-patches.json'), JSON.stringify(sizePatches, null, 1))
fs.writeFileSync(path.join(outDir, 'bridle-patches.json'), JSON.stringify(bridlePatches, null, 1))
fs.writeFileSync(path.join(outDir, 'quirks-kept.json'), JSON.stringify(res.quirks.kept, null, 1))
console.log(`== measurements: ${sizePatches.length} horses to patch (of ${res.sizes.horses.length} reported; groups ${res.sizes.groupsDone}/${res.sizes.groupsTotal})`)
console.log(sizeLog.join('\n'))
console.log(`== bridle: ${bridlePatches.length} to patch`)
console.log(bridleLog.join('\n'))
console.log('== new horse'); console.log(newLog.join('\n'))
console.log(`== quirks: kept ${res.quirks.kept.length} on ${new Set(res.quirks.kept.map((x) => x.id)).size} horses; dropped ${res.quirks.dropped.length}; groups ${res.quirks.groupsDone}/${res.quirks.groupsTotal}`)
