// Fold the JRHA 'Stallions in Japan' sweeps (jrha/found.json = the 2026 pages, jrha/found-pdf.json = the 2019-2024 sheets)
// into the size patches: new heights, confirmations of heights that were sourced from en.wikipedia only, and notes where
// the catalogue and a stallion station's own page differ.
// usage: node build_size_extras.js <repo dir> <scratch dir>
const fs = require('fs'), path = require('path')
const [dir, S] = process.argv.slice(2)
const w = {}
Function('window', fs.readFileSync(path.join(dir, 'data', 'horses.js'), 'utf8'))(w)
const H = new Map(w.HORSES.map((h) => [h.id, h]))
const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\s+/g, ' ').trim()}'`
const web = JSON.parse(fs.readFileSync(path.join(S, 'jrha', 'found.json'), 'utf8')).filter((x) => x.withersCm)
const pdf = JSON.parse(fs.readFileSync(path.join(S, 'jrha', 'found-pdf.json'), 'utf8')).filter((x) => x.withersCm)
const jrha = new Map()
for (const x of pdf) jrha.set(x.id, { cm: x.withersCm, url: x.url, what: `JRHA Stallions in Japan ${x.year} sheet` })
for (const x of web) jrha.set(x.id, { cm: x.withersCm, url: x.url, what: `JRHA Stallions in Japan 2026${x.where === '功労馬' ? ', listed as a pensioned sire (功労馬)' : `, standing at ${x.where}`}` })
const patches = JSON.parse(fs.readFileSync(path.join(S, 'gap', 'size-patches.json'), 'utf8'))
const byId = new Map(patches.map((p) => [p.id, p]))
const log = []
const addNote = (h, text) => q(`${(h.size.notes || '').trim()}${h.size.notes ? ' ' : ''}${text}`)
for (const [id, j] of jrha) {
  const h = H.get(id), p = byId.get(id)
  if (p) { // already patched from the workflow: same figure, or a note on the difference
    const cm = +p.set['size.withersCm']
    if (id === 'jungle-pocket') { // the workflow only had en.wikipedia's "16 hands"; the catalogue sheet is the primary source
      p.set['size.withersCm'] = String(j.cm)
      p.set['size.notes'] = addNote(h, `Measured: 体高 ${j.cm} cm (adult, at stud; ${j.what}).`)
      p.addSources = [j.url, ...(p.addSources || [])]
      log.push(`fix  ${id}: ${cm} -> ${j.cm} (${j.what})`)
    } else if (Math.abs(cm - j.cm) >= 0.5) {
      p.set['size.notes'] = q(p.set['size.notes'].slice(1, -1).replace(/\\'/g, "'") + ` The ${j.what.replace(/,.*/, '')} gives ${j.cm} cm.`)
      if (!p.addSources.includes(j.url)) p.addSources.push(j.url)
      log.push(`note ${id}: station page ${cm}, catalogue ${j.cm}`)
    } else if (!p.addSources.some((u) => /jrha/.test(u))) { p.addSources.push(j.url); log.push(`src  ${id}: catalogue agrees (${j.cm})`) }
    continue
  }
  const cur = h.size.withersCm
  if (cur == null) {
    patches.push({ id, set: { 'size.withersCm': String(j.cm), 'size.notes': addNote(h, `Measured: 体高 ${j.cm} cm (adult, at stud; ${j.what}).`) }, removeUncertain: ['size.withersCm'], addSources: [j.url] })
    log.push(`new  ${id}: ${j.cm} (${j.what})`)
  } else if (Math.abs(cur - j.cm) < 0.5) {
    patches.push({ id, set: { 'size.notes': addNote(h, `The ${j.what.replace(/,.*/, '')} gives the same 体高 ${j.cm} cm.`) }, removeUncertain: ['size.withersCm'], addSources: [j.url] })
    log.push(`conf ${id}: ${cur} confirmed (${j.what})`)
  } else {
    patches.push({ id, set: { 'size.withersCm': String(j.cm), 'size.notes': addNote(h, `Measured as an adult at stud: 体高 ${j.cm} cm (${j.what}); the earlier figure here was ${cur} cm.`) }, removeUncertain: ['size.withersCm'], addSources: [j.url] })
    log.push(`upd  ${id}: ${cur} -> ${j.cm} (${j.what})`)
  }
}
fs.writeFileSync(path.join(S, 'gap', 'size-patches.json'), JSON.stringify(patches, null, 1))
console.log(log.join('\n')); console.log('patches now:', patches.length)
