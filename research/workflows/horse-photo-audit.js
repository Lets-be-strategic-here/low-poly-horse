export const meta = {
  name: 'horse-photo-audit',
  description: 'Double-blind photo audit of horse markings and gear: a blind reader per horse, and a second blind reader wherever the first differs from the data; the vote is taken in code (all agents on Opus)',
  phases: [
    { title: 'Read', detail: 'one blind reader per horse: face, four legs, hood, blinkers, shadow roll, bandages, bridle', model: 'opus' },
    { title: 'Second read', detail: 'a second blind reader for every horse whose first read differs from the data', model: 'opus' },
  ],
}

const A = args
const M = 'opus'
const LEG = { n: 'none', c: 'coronet', p: 'pastern', f: 'fetlock', s: 'sock', k: 'stocking' }
const VOTED = ['face.type', 'legs.LF', 'legs.RF', 'legs.LH', 'legs.RH', 'gear.hood', 'gear.blinkers', 'gear.shadowRoll']
const ALL = [...VOTED, 'gear.hoodColors', 'gear.bandages', 'gear.bridle']
const current = (i) => {
  const [face, legs, gear] = A.cur[i].split(' ')
  return { 'face.type': face, 'legs.LF': LEG[legs[0]], 'legs.RF': LEG[legs[1]], 'legs.LH': LEG[legs[2]], 'legs.RH': LEG[legs[3]], 'gear.hood': gear[0] === '1' ? 'true' : 'false', 'gear.blinkers': gear[1] === '1' ? 'true' : 'false', 'gear.shadowRoll': gear[2] === '1' ? 'true' : 'false' }
}

const READ = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    horseConfirmed: { type: 'boolean', description: 'true if every photo you relied on was checked to be this horse' },
    fields: { type: 'array', items: { type: 'object', properties: {
      path: { type: 'string' },
      reading: { type: 'string', description: 'your own value in data terms, or "unclear"' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
      evidence: { type: 'string', description: 'the URLs you opened and exactly what you saw: which side of the horse, how you told near from far, bandage or hair' },
    }, required: ['path', 'reading', 'confidence', 'evidence'] } },
    notes: { type: 'string' },
  },
  required: ['id', 'horseConfirmed', 'fields', 'notes'],
}

const BROWSER = (label) => `Browser: use ONLY the chrome-devtools MCP tools. Load them with ToolSearch, e.g. "select:mcp__chrome-devtools__new_page,mcp__chrome-devtools__navigate_page,mcp__chrome-devtools__take_screenshot,mcp__chrome-devtools__take_snapshot,mcp__chrome-devtools__evaluate_script,mcp__chrome-devtools__close_page". Open your own page with new_page using isolatedContext "${label}", pass that pageId on every call, and CLOSE your page when you finish (the machine is shared and short of memory: never keep more than one page open, and never leave one open). Other agents share this browser: never use the Playwright MCP or claude-in-chrome tools, and never touch another agent's page.
- Do not log in. Submit no forms except a site's own search box. Never put personal information in any URL or request.
- Do not create, edit or write any file. Take screenshots inline only (no filePath), and prefer JPEG at moderate quality.
- To see a photo properly, navigate to the image URL itself (list them on a gallery page with evaluate_script, e.g. [...document.images].map(i => i.src + ' ' + i.naturalWidth)) and screenshot it; zoom with evaluate_script when the detail is small.
- Check that each photo is this horse (page title, caption, saddle number, silks). netkeiba photo pages sometimes show a different horse.
- Budget: about 20 page loads. Do not spawn other agents.
Good sources: the netkeiba photo list https://en.netkeiba.com/db/horse/horse_photo_list.html?id=<netkeiba id> (the id is in the horse's db.netkeiba.com URL), the uma-furusato gallery https://uma-furusato.com/search_horse/<JBIS id>.html?gallery (unhooded stud and farm photos, often from both sides; the JBIS id is in the jbis.or.jp/horse/<id>/ link on the horse's Japanese Wikipedia page), JBIS stallion photos https://www.jbis.or.jp/horse/<id>/, the JRA hall-of-fame galleries https://www.jra.go.jp/gallery/dendo/, JRA race result photo pages, Wikimedia Commons, and JRA-VAN memorial pages.`

const READING = `How to read (use these data terms):
- Left and right are the HORSE's own. If the horse's head points to the left edge of the photo, you are looking at its LEFT side (LF and LH are the near legs); head to the right edge = its RIGHT side. In a head-on photo the horse's left is on YOUR right.
- The near leg: its hoof usually sits lower in the frame, it overlaps the far leg, and the far hind is often partly hidden. Legs cross in motion, so prefer standing photos, and use photos of BOTH sides or a front view to settle which leg is which. Always say which side the photo shows and how you told near from far. Mirrored left/right readings are the most common mistake found so far in this project.
- Bandages and boots are not markings: they have a flat, even top edge and fabric texture. White hair has an irregular edge, often with pink skin or a pale hoof under it.
- legs.*: none | coronet (thin band at the hoof top) | pastern (up to, not over, the fetlock joint) | fetlock (covers the fetlock joint) | sock (to about mid-cannon) | stocking (to the knee or hock).
- face.type: none | star | stripe | blaze | wide-blaze | bald | snip | star-stripe | star-snip | stripe-snip | star-stripe-snip | blaze-snip. A stripe is narrower than the nasal bone; a blaze is as wide or wider. Prefer unhooded photos (a hood hides the forehead).
- gear.hood: "true" or "false": did it race in a hood (メンコ) in its signature race, or in most of its races. gear.hoodColors: main / trim / ears as hex (ears "false" if the ears stuck out bare), or "none".
- gear.blinkers: "true" or "false" (cups at the eyes, in races). gear.shadowRoll: "true" or "false" (a sheepskin roll on the noseband, in races), with its colour as hex after it.
- gear.bandages: which legs were wrapped in races and their colour, e.g. "fore #f2f0ea, hind none", or "none".
- gear.bridle: one category word then the hex: brown | black | white | red | blue | navy | green | yellow | orange | pink | purple | other. Black-and-white photos cannot settle a colour.
- If you cannot see a field clearly enough, its reading is "unclear". Never fill a value from memory: every reading needs a page you opened.`

const prompt = (i, paths, label, second) => `You are reading one real racehorse's markings and racing gear from photos for the low-poly-horse project, which models real Japanese racehorses. You are deliberately NOT told the values already in the data: read them yourself.

Your horse: read the JSON file ${A.dir}/horse-${i}.json with the Read tool. It gives id, en (English name), jp (Japanese name), born (foaling year), sex, coat (registered colour), career, saddleNumber (its number in its signature race) and sources (pages known to show this horse: start there, but also use at least one photo from somewhere else, and photos of both sides where you can). Use its id unchanged in your answer.
${second ? '\nAn earlier reader and the existing data disagree on some of these fields, so take particular care: prefer unhooded standing photos (stud, farm, retirement), and check each leg from both sides or from the front.\n' : ''}
Fields to read (return exactly one entry per path, with the path exactly as written): ${paths.join(', ')}.

${READING}

${BROWSER(label)}`

const norm = (path, v) => {
  if (v == null) return 'unclear'
  const s = String(v).trim().toLowerCase().replace(/^['"]|['"]$/g, '')
  if (!s || s.startsWith('unclear') || s === 'unknown' || s === 'n/a') return 'unclear'
  if (path.startsWith('legs.')) { const m = /\b(none|coronet|pastern|fetlock|sock|stocking)\b/.exec(s); return m ? m[1] : 'unclear' }
  if (path === 'face.type') { const m = /^[a-z]+(-[a-z]+)*/.exec(s); return m ? m[0] : 'unclear' }
  const m = /\b(true|false)\b/.exec(s)
  return m ? m[1] : 'unclear'
}
const field = (r, path) => (r && Array.isArray(r.fields) ? r.fields.find((x) => x.path === path) : null)

// at most A.limit horses in flight (one agent each at a time), so the shared machine keeps room for its owner
const queue = []
let active = 0
const pump = () => {
  while (active < A.limit && queue.length) {
    const job = queue.shift()
    active++
    job.fn().then(job.res, () => job.res(null)).finally(() => { active--; pump() })
  }
}
const limited = (fn) => new Promise((res) => { queue.push({ fn, res }); pump() })

const idx = []
for (let i = A.from; i < A.to; i++) if (i % A.mod === A.rem && !(A.skip || []).includes(i)) idx.push(i)
log(`Photo audit of ${idx.length} horses (indexes ${A.from}-${A.to - 1}, every ${A.mod}th from ${A.rem}), ${A.limit} at a time`)

const results = await Promise.all(idx.map((i) => limited(async () => {
  const cur = current(i)
  const a = await agent(prompt(i, ALL, `audit-${i}-a`, false), { label: `read:${i}`, phase: 'Read', schema: READ, model: M, agentType: 'general-purpose' })
  if (!a) return { index: i, id: null, failed: true }
  const differs = VOTED.filter((p) => { const f = field(a, p), v = norm(p, f && f.reading); return v !== 'unclear' && v !== cur[p] })
  let b = null
  if (differs.length) {
    const paths = differs.some((p) => p.startsWith('legs.')) ? [...new Set([...differs, 'legs.LF', 'legs.RF', 'legs.LH', 'legs.RH'])] : differs
    b = await agent(prompt(i, paths, `audit-${i}-b`, true), { label: `second:${i}`, phase: 'Second read', schema: READ, model: M, agentType: 'general-purpose' })
  }
  const decisions = VOTED.map((p) => {
    const fa = field(a, p), va = norm(p, fa && fa.reading), fb = field(b, p), vb = fb ? norm(p, fb.reading) : null
    let decision
    if (va === 'unclear') decision = 'unread'
    else if (va === cur[p]) decision = 'confirmed'
    else if (vb == null || vb === 'unclear') decision = 'single-differs'
    else if (vb === va) decision = 'change'
    else if (vb === cur[p]) decision = 'keep'
    else decision = 'disputed'
    return { path: p, data: cur[p], first: va, second: vb, decision, firstConfidence: fa ? fa.confidence : null, secondConfidence: fb ? fb.confidence : null }
  })
  const changed = decisions.filter((d) => d.decision !== 'confirmed' && d.decision !== 'unread')
  log(`${a.id}: ${changed.length ? changed.map((d) => `${d.path} ${d.decision} (${d.data} | ${d.first}${d.second ? ' | ' + d.second : ''})`).join(', ') : 'all read fields confirmed'}`)
  return { index: i, id: a.id, decisions, first: a, second: b }
})))

const ok = results.filter((r) => r && !r.failed)
const count = {}
for (const r of ok) for (const d of r.decisions) count[d.decision] = (count[d.decision] || 0) + 1
log(`Done: ${ok.length} of ${idx.length} horses; ${JSON.stringify(count)}`)
return { from: A.from, to: A.to, summary: count, results: ok, failed: results.filter((r) => !r || r.failed).length }
