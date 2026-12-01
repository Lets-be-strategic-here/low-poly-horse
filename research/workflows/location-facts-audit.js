export const meta = {
  name: 'location-facts-audit',
  description: 'Audit the checkable facts of every location (course lengths, straights, widths, elevation, direction, race list, full-gate field size) against official pages; a skeptic re-checks every proposed change (all agents on Opus)',
  phases: [
    { title: 'Audit', detail: 'one researcher per location', model: 'opus' },
    { title: 'Verify', detail: 'a skeptic re-opens the cited page for every proposed change', model: 'opus' },
  ],
}

const A = args
const M = 'opus'
const RULES = 'Rules: never fill or change anything from memory: every proposed change, every confirmation and every new figure needs a URL you actually opened and an exact quote from it. Prefer official pages: JRA course pages (jra.go.jp/facilities/race/<course>/course/), the NAR site (keiba.go.jp) and each local racecourse\'s own site, then Japanese Wikipedia. Never put personal information in any web request; use a generic User-Agent if one is needed. Do not create or modify any file. Do not spawn other agents.'
const WEB = 'Tools: load the web tools first with ToolSearch (query "select:WebSearch,WebFetch").'
const SCOPE = `In scope (use these exact dotted paths into the entry):
- facts.turfCircM, facts.dirtCircM (one lap of the course the entry models, in metres; for a JRA course with several rail positions use the A course), facts.turfStraightM, facts.dirtStraightM (the home straight), facts.elevationM (the course's height difference), turf.widthM and dirt.widthM (course width; a range on the page becomes its A-course or narrowest figure: say which in the quote), hand ("right" or "left": the direction races are run).
- facts.races: the graded races the entry lists (name, surface, distM, month): report a wrong distance, surface or month as a change to the whole array only if you are sure; otherwise describe it in notes.
- facts.maxRunners: a NEW key if it is missing: the full-gate field size (フルゲート / 出走可能頭数) on this course, as an object such as {"turf": 18, "dirt": 16} (a dirt-only course has just "dirt"), from an official page.
- Any entry in the location's \`uncertain\` list that a page you opened settles (give the path it names).
Out of scope: colours, the look of the stands, landmark and skyline positions, and anything read from photos or judged by eye.`

const AUDIT = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    changes: { type: 'array', items: { type: 'object', properties: {
      path: { type: 'string' },
      old: { type: 'string', description: 'the value in the entry now, as JSON ("undefined" for a new key)' },
      proposed: { type: 'string', description: 'the corrected or new value written as JSON' },
      quote: { type: 'string' }, url: { type: 'string' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    }, required: ['path', 'old', 'proposed', 'quote', 'url', 'confidence'] } },
    confirmed: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, url: { type: 'string' } }, required: ['path', 'url'] } },
    settled: { type: 'array', description: 'entries of the uncertain list that a page settles, quoted verbatim, with what settles them', items: { type: 'object', properties: { uncertain: { type: 'string' }, finding: { type: 'string' }, url: { type: 'string' } }, required: ['uncertain', 'finding', 'url'] } },
    notes: { type: 'string' },
    searched: { type: 'array', items: { type: 'string' } },
  },
  required: ['id', 'changes', 'confirmed', 'settled', 'notes', 'searched'],
}
const CHECK = {
  type: 'object',
  properties: {
    checks: { type: 'array', items: { type: 'object', properties: {
      path: { type: 'string' },
      verdict: { type: 'string', enum: ['confirm', 'adjust', 'refute', 'unclear'] },
      value: { type: 'string', description: 'the value to store, as JSON' },
      quote: { type: 'string' }, url: { type: 'string' }, note: { type: 'string' },
    }, required: ['path', 'verdict', 'value', 'quote', 'url', 'note'] } },
  },
  required: ['checks'],
}

const idx = []
for (let i = A.from; i < A.to; i++) idx.push(i)
const results = await pipeline(
  idx,
  (i) => agent(
    `You audit the checkable FACTS of one location in a dataset of Japanese racecourses and training places (the low-poly-horse project draws each one as a stylised 3D scene). Your location: read the JSON file ${A.dir}/loc-${i}.json with the Read tool. It is one entry: id, en, jp, builder, hand, turf / dirt (widths and look), facts (lengths, elevation, straightProfile, races), signature, sources (pages already used) and uncertain (what earlier researchers could not confirm). Some entries are a race-day variant of a course (for example a course on Derby day): audit the facts they carry in the same way. Use the entry's id unchanged.\n\n${SCOPE}\n\nReturn: a change for every in-scope value a page contradicts (with the exact quote), facts.maxRunners if it is missing and a page gives it, the in-scope values a page confirms as they are, and the uncertain entries a page settles. If the entry is not a racecourse (a beach, a training hill, a snowy field, a paddock), audit whatever facts it states (lengths, gradients, widths, places) the same way; an empty result is fine.\n\n${RULES}\n${WEB}\nBudget: about 12 page loads.`,
    { label: `audit:${i}`, phase: 'Audit', schema: AUDIT, model: M, agentType: 'general-purpose' },
  ),
  (r, i) => {
    if (!r || !(r.changes || []).length) return { index: i, audit: r, checks: [] }
    return agent(
      `SKEPTIC. An earlier researcher proposed the corrections below to one location entry of a dataset of Japanese racecourses. For each one, re-open the cited page (and a second official page where you can) and check that the page is about this course, that the quote is really there, that the figure is for the right course layout (turf versus dirt, the A course or the narrowest width, the home straight and not the back straight), and that the value is in the right form and unit. Verdicts: confirm, adjust (store your corrected value and say what changed), refute (the entry was right or the page does not support the change), unclear (keep the entry). Return exactly one check per proposed change, with the same path.\n\nThe entry itself is in ${A.dir}/loc-${i}.json (read it with the Read tool).\n\n${SCOPE}\n\n${RULES}\n${WEB}\n\nPROPOSED CHANGES:\n${JSON.stringify(r.changes)}`,
      { label: `verify:${i}`, phase: 'Verify', schema: CHECK, model: M, agentType: 'general-purpose' },
    ).then((v) => ({ index: i, audit: r, checks: v ? v.checks : null }))
  },
)
const done = results.filter(Boolean)
const count = {}
for (const r of done) for (const c of r.checks || []) count[c.verdict] = (count[c.verdict] || 0) + 1
log(`Done: ${done.length} of ${idx.length} locations; ${JSON.stringify(count)}`)
return { summary: count, results: done }
