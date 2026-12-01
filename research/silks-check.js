// Run the page's own silks parser over every horse and report what it makes of each owner's colours.
// It extracts SILK_WORDS, SILK_PATTERNS and parseSilks from index.html, so it tests what the page runs.
// usage: node research/silks-check.js . [--all] [--json out.json]
//   default: list the horses whose silks the parser cannot read (no JRA notation in silks.desc), the ones where a
//   researched colour in silks.colors is never used, and the ones where a pattern word is in the notation but no
//   pattern came out. --all prints every horse. Exit code 1 if a researched colour is unused or a pattern is dropped.
const fs = require('fs'), path = require('path')
const dir = process.argv[2] || '.'
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').split('\r').join('')
const a = html.indexOf('const SILK_WORDS'), b = html.indexOf('\n}\n', html.indexOf('function parseSilks')) + 3
if (a < 0 || b < 3) throw new Error('silks parser not found in index.html')
// a stand-in for THREE.Color with colour management on: stores linear-light values, like three r152+
const toLin = (c) => (c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), toS = (c) => (c < 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
class Color {
  constructor(v) { if (v instanceof Color) { this.r = v.r; this.g = v.g; this.b = v.b; return } const n = typeof v === 'number' ? v : parseInt(String(v).replace('#', ''), 16); this.r = toLin(((n >> 16) & 255) / 255); this.g = toLin(((n >> 8) & 255) / 255); this.b = toLin((n & 255) / 255) }
  clone() { return new Color(this) }
  getRGB(t, space) { const f = space === 'srgb' ? toS : (x) => x; t.r = f(this.r); t.g = f(this.g); t.b = f(this.b); return t }
  hexString() { return '#' + [this.r, this.g, this.b].map((c) => Math.round(Math.min(1, Math.max(0, toS(c))) * 255).toString(16).padStart(2, '0')).join('') }
}
const THREE = { Color, SRGBColorSpace: 'srgb' }
const { parseSilks } = new Function('THREE', 'colorOf', html.slice(a, b) + '\nreturn { parseSilks }')(THREE, (v) => new Color(v))
const w = {}
Function('window', fs.readFileSync(path.join(dir, 'data', 'horses.js'), 'utf8'))(w)
const ALL = process.argv.includes('--all'), ji = process.argv.indexOf('--json')
const hexOf = (c) => (c ? c.hexString() : null)
const near = (x, y) => { const p = new Color(x), q = new Color(y), u = {}, v = {}; p.getRGB(u, 'srgb'); q.getRGB(v, 'srgb'); return Math.hypot(u.r - v.r, u.g - v.g, u.b - v.b) < 0.02 }
const rows = [], unread = [], unused = [], noPattern = []
for (const h of w.HORSES) {
  if (!h.silks) continue
  const s = parseSilks(h.silks)
  const used = [hexOf(s.body), hexOf(s.sleeves), s.pattern && hexOf(s.pattern.color), s.sleevePattern && hexOf(s.sleevePattern.color)].filter(Boolean)
  const row = { id: h.id, parsed: s.parsed, body: hexOf(s.body), pattern: s.pattern ? `${s.pattern.kind}${s.pattern.n > 1 ? ' x' + s.pattern.n : ''} ${hexOf(s.pattern.color)}` : null, sleeves: hexOf(s.sleeves), sleevePattern: s.sleevePattern ? `${s.sleevePattern.kind}${s.sleevePattern.n > 1 ? ' x' + s.sleevePattern.n : ''} ${hexOf(s.sleevePattern.color)}` : null, desc: h.silks.desc, colors: h.silks.colors }
  rows.push(row)
  if (!s.parsed) unread.push(row)
  const miss = (h.silks.colors || []).filter((c) => !used.some((u) => near(u, c)))
  if (s.parsed && miss.length) unused.push({ ...row, miss })
  const m = (h.silks.desc || '').match(/[白黒赤青黄緑紫桃水茶鼠灰橙海薄え][^()（）;:,.\s]*[、・][^()（）;:,.\s]*/)
  if (m && m[0].split(/[、・]/).some((seg) => !seg.includes('袖') && /襷|一文字|縦縞|格子|元禄|鋸歯|霰|銭|星|菱|蛇目|段|輪|ダイヤ|山形/.test(seg)) && !s.pattern) noPattern.push(row)
}
const show = (r) => `  ${r.id.padEnd(22)} body ${r.body} ${r.pattern ? '| ' + r.pattern + ' ' : ''}| sleeves ${r.sleeves}${r.sleevePattern ? ' | sleeve ' + r.sleevePattern : ''}  <= ${String(r.desc).slice(0, 80)}`
if (ALL) { console.log('all horses:'); rows.forEach((r) => console.log(show(r))) }
console.log(`silks read: ${rows.length - unread.length} of ${rows.length}`)
console.log(`no JRA notation found in silks.desc (${unread.length}):`); unread.forEach((r) => console.log(show(r)))
console.log(`a researched colour is never used (${unused.length}):`); unused.forEach((r) => console.log(show(r) + `   unused: ${r.miss.join(' ')}`))
console.log(`the notation names a body pattern but none came out (${noPattern.length}):`); noPattern.forEach((r) => console.log(show(r)))
if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(rows, null, 1))
process.exitCode = unused.length || noPattern.length ? 1 : 0
