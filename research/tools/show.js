// Print current values for horse ids: node show.js <horses.js> id1 id2 ...   (or "batch:N-M" by roster index, 1-based)
const fs = require('fs');
const [file, ...ids] = process.argv.slice(2);
const win = {};
Function('window', fs.readFileSync(file, 'utf8'))(win);
const H = win.HORSES;
let want = [];
for (const x of ids) {
  const m = /^idx:(\d+)-(\d+)$/.exec(x);
  if (m) want.push(...H.slice(+m[1] - 1, +m[2]).map((h) => h.id));
  else want.push(x);
}
for (const id of want) {
  const h = H.find((e) => e.id === id);
  if (!h) { console.log(`?? ${id}`); continue; }
  const g = h.gear || {};
  console.log(`## ${h.id} (${h.jp}, ${h.born})`);
  console.log(`  coat ${h.coat.reg} key=${h.coat.key} grey=${h.coat.greyness ?? '-'} tone=${h.coat.tone ?? '-'} mane=${h.coat.mane ?? '-'} tail=${h.coat.tail ?? '-'}`);
  console.log(`  face ${h.face.type} | legs LF=${h.legs.LF} RF=${h.legs.RF} LH=${h.legs.LH} RH=${h.legs.RH}`);
  console.log(`  gear hood=${g.hood} ${JSON.stringify(g.hoodColors || '')} pattern=${g.hoodPattern || '-'} blinkers=${g.blinkers} shadowRoll=${g.shadowRoll} bitLifter=${g.bitLifter ?? '-'} pompom=${JSON.stringify(g.pompom ?? '-')} bandages=${JSON.stringify(g.bandages ?? '-')}`);
  console.log(`  silks ${h.silks.owner} | ${h.silks.desc} | ${JSON.stringify(h.silks.colors)}`);
  console.log(`  size ${JSON.stringify(h.size.weightKg)} typ=${h.size.typicalKg} withers=${h.size.withersCm} build=${h.size.build} | saddle#=${h.saddleNumber} | style=${h.style.primary}/${h.style.secondary}`);
  console.log(`  uncertain: ${JSON.stringify(h.uncertain)}`);
}
