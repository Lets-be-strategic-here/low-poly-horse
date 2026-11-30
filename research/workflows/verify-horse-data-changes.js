export const meta = {
  name: 'verify-horse-data-changes',
  description: 'Re-check proposed horse marking, coat and gear changes: a skeptic and a blind reader per horse, a tie-breaker where they disagree, majority vote in code',
  phases: [
    { title: 'Verify', detail: 'one skeptic (sees the claim, tries to refute) and one blind reader (does not see the values) per horse' },
    { title: 'Tie-break', detail: 'a third blind reader only for fields the first two disagree on' },
  ],
}

const claims = args

const SCHEMA = {
  type: 'object',
  properties: {
    horseConfirmed: { type: 'boolean', description: 'true if every photo or page you relied on was checked to be this horse' },
    fields: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'the data path exactly as given, e.g. legs.LH' },
          reading: { type: 'string', description: 'your own value in data terms (e.g. pastern, star-stripe-snip, 0.3, true), or "unclear"' },
          verdict: { type: 'string', enum: ['confirm', 'refute', 'unclear'] },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          evidence: { type: 'string', description: 'URLs you opened and exactly what you saw: which side of the horse, how you told near from far, bandage or hair' },
        },
        required: ['path', 'reading', 'verdict', 'confidence', 'evidence'],
      },
    },
    notes: { type: 'string', description: 'anything else you noticed, e.g. a different value for a field you were not asked about' },
    pageLoads: { type: 'number' },
  },
  required: ['horseConfirmed', 'fields', 'notes'],
}

const browser = (label) => `
Browser: use ONLY the chrome-devtools MCP tools. Load them with ToolSearch, e.g. "select:mcp__chrome-devtools__new_page,mcp__chrome-devtools__navigate_page,mcp__chrome-devtools__take_screenshot,mcp__chrome-devtools__take_snapshot,mcp__chrome-devtools__evaluate_script,mcp__chrome-devtools__close_page". Open your own page with new_page using isolatedContext "${label}", pass that pageId on every call, and close your page when you finish. Many agents share this browser: never use the Playwright MCP or claude-in-chrome tools, and never touch another agent's page.
- Do not log in. Submit no forms except a site's own search box. Never put personal information (names, emails, usernames) in any URL or request.
- Do not create, edit or write any file. Take screenshots inline only (no filePath).
- Budget: about 25 page loads.
- To see a photo properly, navigate to the image URL itself (list them on a gallery page with evaluate_script, e.g. [...document.images].map(i => i.src + ' ' + i.naturalWidth)) and screenshot it. When the legs are small, zoom with evaluate_script (e.g. an img style transform or a crop via object-position) and screenshot again.
- Check that each photo is this horse (page title, caption, saddle number, silks). netkeiba photo pages sometimes show a different horse.
Good sources: the uma-furusato gallery https://uma-furusato.com/search_horse/<JBIS id>.html?gallery (unhooded stud and farm photos, often from both sides; the JBIS id is in the jbis.or.jp/horse/<id>/ link on the horse's Japanese Wikipedia page), the netkeiba photo list https://en.netkeiba.com/db/horse/horse_photo_list.html?id=<netkeiba id>, the JRA hall-of-fame galleries https://www.jra.go.jp/gallery/dendo/, JBIS horse pages https://www.jbis.or.jp/horse/<id>/ (search may error; go straight to the horse page), Wikimedia Commons, and JRA-VAN memorial pages.`

const READING = `
How to read (use these data terms):
- Left and right are the HORSE's own. If the horse's head points to the left edge of the photo, you are looking at its LEFT side (LF and LH are the near legs); head to the right edge = its RIGHT side. In a head-on photo the horse's left is on YOUR right.
- The near leg: its hoof usually sits lower in the frame, it overlaps the far leg, and the far hind is often partly hidden. Legs cross in motion, so prefer standing photos. Always say which side the photo shows and how you told near from far. Mirrored left/right readings are the most common mistake found so far.
- Bandages and boots are not markings: they have a flat, even top edge and fabric texture or stripes. White hair has an irregular edge, often with pink skin under it.
- Leg white height: none | coronet (thin band at the hoof top) | pastern (up to, not over, the fetlock joint) | fetlock (covers the fetlock joint) | sock (to about mid-cannon) | stocking (to the knee or hock).
- Face: none | star (forehead) | stripe (narrow, down the nose) | blaze (wider, down to the muzzle) | wide-blaze | bald | snip (white at or between the nostrils), and combinations such as star-stripe, star-snip, stripe-snip, star-stripe-snip, blaze-snip.
- coat.greyness: 0 = black, 1 = white. Calibration from the data: Mejiro McQueen 1990-93 = 0.25, Seiun Sky 1998 = 0.3, Tamamo Cross 1988 = 0.45.
- Hood (メンコ) colours: main / trim / ear covers as hex.
- If you cannot see a field clearly enough, its reading is "unclear". Never fill a value from memory: every reading needs a page you opened.`

const FIELD_HELP = {
  'face.type': 'the face marking',
  'legs.LF': 'white on the left fore, and how high',
  'legs.RF': 'white on the right fore, and how high',
  'legs.LH': 'white on the left hind, and how high',
  'legs.RH': 'white on the right hind, and how high',
  'coat.greyness': 'how grey the coat was in his or her racing years (a number from 0 to 1)',
  'silks.owner': 'the registered owner (馬主) during the racing career, as JBIS or netkeiba gives it',
  'silks.desc': "the owner's registered racing silks (勝負服) in JRA notation (e.g. 緑、白襷), and whether the sleeves had a hoop",
  'gear.hood': 'whether the horse raced in a hood (メンコ) in its signature race (saddle number below) or in its races generally: reading "true" or "false"',
  'gear.hoodColors': 'the hood colours in the signature race (saddle number below): main / trim / ears as hex, and which race your photo is from',
  'gear.hoodColors.ears': 'in races, did the hood have ear covers? reading: their colour as hex, or "false" if the ears stuck out bare',
  'gear.hoodColors.trim': 'the colour of the hood edging and eye-hole rims, as hex',
  'gear.bandages': 'leg wraps in races: which legs (fore / hind) and their colour, e.g. { fore: "#f2f0ea", hind: null }, or "null" if the legs were bare',
  'gear.bridle': 'the bridle colour in races, as hex',
  'gear.shadowRoll': 'a sheepskin noseband (shadow roll) in races: its colour as hex, or "false" if none',
  'coat.tone': 'how dark the coat looks for its registered colour: 0 = ordinary, -1 = darkest, +1 = lightest (a number)',
  'size.withersCm': 'height at the withers (体高) in cm, from a measurement in a source (say when and where it was measured)',
  'silks.colors': 'the silks colours as hex, sampled from colour photos of the jockey in good light (body first, then pattern/sleeves)',
}

const header = (c) =>
  `Horse: ${c.en} (${c.jp}), foaled ${c.born}, ${c.sex}, registered coat ${c.coat}.\nCareer: ${c.career}\nSignature race (its saddle cloth number in the data): number ${c.saddleNumber}.`

const skepticPrompt = (c, label) => `You are a skeptical checker for the low-poly-horse project, which models real Japanese racehorses. An earlier browser check proposed changing some values for this horse. Try hard to REFUTE each proposed change; confirm it only if your own look at the photos agrees.

${header(c)}

Proposed changes (current value -> proposed value):
${c.changes.map((x) => `- ${x.path}: ${x.old} -> ${x.proposed}`).join('\n')}

The earlier checker's evidence (its confidence: ${c.conf}):
${c.evidence}

Steps:
1. Re-open each cited photo. Check it is this horse, say which side of the horse it shows and how you know, tell near legs from far legs, and rule out bandages. Look for the classic errors: a mirrored left/right reading, a bandage read as white hair, the wrong horse, a height off by one step.
2. Find at least one more photo the earlier check did not cite, ideally from the other side of the horse, and read the same fields there.
3. For each changed field return: reading (your own value in data terms, or "unclear"); verdict ("confirm" if your reading matches the proposed value, "refute" if it does not, "unclear" if you could not see it well enough; when in doubt use "unclear", never "confirm"); confidence; evidence (the URLs you opened and exactly what you saw).
Return exactly one entry in fields per changed field, with the path exactly as written above. Put anything else you noticed (for example a different value on an unchanged leg) in notes.
${READING}
${browser(label)}`

const blindPrompt = (c, paths, label, tiebreak) => `You are reading one real racehorse's markings and gear from photos for the low-poly-horse project, which models real Japanese racehorses. You are deliberately NOT told the values already in the data: read them yourself.

${header(c)}

Fields to read (return exactly one entry per path, with the path exactly as written):
${paths.map((p) => `- ${p}: ${FIELD_HELP[p] || p}`).join('\n')}

Pages known to show this horse (start here, but also use at least one photo from somewhere else, and photos of both sides where you can):
${c.sources.join('\n')}
${tiebreak ? '\nTwo earlier readers disagreed on these fields. Prefer unhooded standing photos (stud, farm, retirement) and check each leg from both sides where possible.\n' : ''}
For each field return: reading (data terms, or "unclear"), verdict "unclear" (verdicts are not used in this task), confidence, and evidence (the URLs and exactly what you saw: which side of the horse each photo shows and how you told near from far).
${READING}
${browser(label)}`

// ---- voting, in code ----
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
    const sup = 1 + usable.length - opp.length // the first checker counts as one vote for the proposal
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

log(`Verifying ${claims.length} horses, ${claims.reduce((n, c) => n + c.changes.length, 0)} changed fields`)

const results = await parallel(claims.map((c) => async () => {
  const [a, b] = await parallel([
    () => agent(skepticPrompt(c, `skeptic-${c.id}`), { label: `skeptic:${c.id}`, phase: 'Verify', schema: SCHEMA }),
    () => agent(blindPrompt(c, c.read, `blind-${c.id}`, false), { label: `blind:${c.id}`, phase: 'Verify', schema: SCHEMA }),
  ])
  let readers = [{ who: 'skeptic', r: a }, { who: 'blind', r: b }]
  let decided = decide(c, readers)
  const disputed = decided.filter((d) => d.needTie).map((d) => d.path)
  let t = null
  if (disputed.length) {
    const paths = disputed.some((p) => p.startsWith('legs.'))
      ? [...new Set([...disputed, 'legs.LF', 'legs.RF', 'legs.LH', 'legs.RH'])]
      : disputed
    t = await agent(blindPrompt(c, paths, `tiebreak-${c.id}`, true), { label: `tiebreak:${c.id}`, phase: 'Tie-break', schema: SCHEMA })
    readers = [...readers, { who: 'tiebreak', r: t }]
    decided = decide(c, readers)
  }
  log(`${c.id}: ${decided.map((d) => `${d.path} ${d.decision}${d.value != null && d.decision !== 'apply' ? ' (' + d.value + ')' : ''}`).join(', ')}`)
  return {
    id: c.id,
    decisions: decided.map(({ needTie, ...d }) => d),
    discrepancies: discrepancies(c, readers),
    horseConfirmed: { skeptic: a ? a.horseConfirmed : null, blind: b ? b.horseConfirmed : null, tiebreak: t ? t.horseConfirmed : null },
    notes: { skeptic: a ? a.notes : null, blind: b ? b.notes : null, tiebreak: t ? t.notes : null },
  }
}))

const ok = results.filter(Boolean)
const count = {}
for (const r of ok) for (const d of r.decisions) count[d.decision] = (count[d.decision] || 0) + 1
log(`Done: ${JSON.stringify(count)}; ${ok.reduce((n, r) => n + r.discrepancies.length, 0)} discrepancies on unchanged fields`)
return { summary: count, results: ok, missing: claims.filter((c) => !ok.find((r) => r.id === c.id)).map((c) => c.id) }
