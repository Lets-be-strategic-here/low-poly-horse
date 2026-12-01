export const meta = {
  name: 'horse-text-audit',
  description: 'Audit the text-sourced facts of every horse (registry colour, owner and silks wording, saddle number, race weights, running style, career line, published measurements) against primary pages; a skeptic re-checks every proposed change (all agents on Opus)',
  phases: [
    { title: 'Audit', detail: '50 researchers, 3 horses each: compare the data with registry and race-table pages', model: 'opus' },
    { title: 'Verify', detail: 'a skeptic re-opens the cited page for every proposed change', model: 'opus' },
  ],
}

const A = args
const M = 'opus'
const RULES = 'Rules: these are REAL racehorses (not the Uma Musume game characters). Check each page is about the right horse (same Japanese name and foaling year; several names are shared by other horses). Never fill or change anything from memory: every proposed change and every confirmation needs a URL you actually opened and an exact quote from it. Never put personal information in any web request; use a generic User-Agent if one is needed. Do not create or modify any file. Do not spawn other agents.'
const WEB = 'Tools: load the web tools first with ToolSearch (query "select:WebSearch,WebFetch"). JBIS often returns 403 to WebFetch: use netkeiba (https://db.netkeiba.com/horse/<id>/ and https://db.netkeiba.com/horse/result/<id>/, or the English https://en.netkeiba.com/db/horse/<id>/), the JRA site, and Japanese Wikipedia (its 競走成績 table has 馬番, 馬体重 and often 通過) instead. A search for the Japanese name plus netkeiba finds the id.'
const FIELDS = `Fields in scope (use these exact paths):
- born (foaling year, a number), sex ("male" | "female" | "gelding"), coat.reg (the registered colour, verbatim: 鹿毛 / 黒鹿毛 / 青鹿毛 / 青毛 / 栗毛 / 栃栗毛 / 芦毛 / 白毛).
- silks.owner (the registered owner, 馬主, during its racing career), silks.desc (the owner's registered racing silks, 勝負服 / 服色, in JRA notation such as 「黄、黒縦縞、袖青一本輪」 followed by the same in English in brackets, or the other way round: keep the entry's own layout), silks.colors (an array of hex colours, body first, one for every colour the notation names).
- saddleNumber (its 馬番 in its signature win: the biggest win named first in the career line).
- size.weightKg ([lightest, heaviest] race-day 馬体重 over the career) and size.typicalKg (its weight at its biggest wins).
- style.primary and style.secondary: nige (逃げ, leads) | senko (先行, top third) | sashi (差し, mid-pack then closes) | oikomi (追込, near the back then a late run). Judge from the 通過 column (position at the first corner divided by field size) across its graded races. Propose a change only when the data is clearly wrong, not for a borderline call.
- career (one line of key wins with years): only real factual errors (a wrong year, a race it did not win, a wrong count).
Out of scope: markings, coat shade, gear and anything read from photos (another team checks those).`

const AUDIT = {
  type: 'object',
  properties: {
    horses: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' },
      changes: { type: 'array', items: { type: 'object', properties: {
        path: { type: 'string' },
        old: { type: 'string', description: 'the value in the data now, as JSON' },
        proposed: { type: 'string', description: 'the corrected value written as JSON: a number like 7, a string like "sashi", an array like [470, 486]' },
        quote: { type: 'string', description: 'the exact text of the page that supports the proposed value (Japanese is fine)' },
        url: { type: 'string' },
        confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
      }, required: ['path', 'old', 'proposed', 'quote', 'url', 'confidence'] } },
      confirmed: { type: 'array', description: 'in-scope fields a primary page confirmed as they are', items: { type: 'object', properties: { path: { type: 'string' }, url: { type: 'string' } }, required: ['path', 'url'] } },
      measurements: { type: ['object', 'null'], description: 'only if a page gives ADULT 体高 / 胸囲 / 管囲 for this horse and the entry has none', properties: { withersCm: { type: ['number', 'null'] }, girthCm: { type: ['number', 'null'] }, cannonCm: { type: ['number', 'null'] }, measured: { type: 'string' }, quote: { type: 'string' }, url: { type: 'string' } }, required: ['withersCm', 'girthCm', 'cannonCm', 'measured', 'quote', 'url'] },
      notes: { type: 'string' },
      searched: { type: 'array', items: { type: 'string' } },
    }, required: ['id', 'changes', 'confirmed', 'measurements', 'notes', 'searched'] } },
  },
  required: ['horses'],
}
const CHECK = {
  type: 'object',
  properties: {
    checks: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, path: { type: 'string' },
      verdict: { type: 'string', enum: ['confirm', 'adjust', 'refute', 'unclear'] },
      value: { type: 'string', description: 'the value to store, as JSON (the proposed one for confirm, your corrected one for adjust, the old one for refute or unclear)' },
      quote: { type: 'string' }, url: { type: 'string' },
      note: { type: 'string', description: 'what you saw on the page and why' },
    }, required: ['id', 'path', 'verdict', 'value', 'quote', 'url', 'note'] } },
  },
  required: ['checks'],
}

const groups = []
for (let g = 0; g < A.groups; g++) groups.push(g)
log(`${A.groups} groups of 3 horses`)

const results = await pipeline(
  groups,
  (g) => agent(
    `You audit the TEXT-sourced facts in a dataset of real Japanese racehorses against primary pages (registry pages and race tables). The data was compiled by earlier researchers; your job is to find what is wrong and confirm what is right.\n\nYour horses: read the JSON file ${A.dir}/group-${g}.json with the Read tool. It holds 3 entries, each with id, en, jp, born, sex, coatReg, silks { owner, desc, colors }, saddleNumber, size { weightKg, typicalKg, withersCm, girthCm, cannonCm }, style { primary, secondary }, career, uncertain (the fields earlier researchers could not confirm: check those first) and sources (pages already used). Use each id unchanged.\n\n${FIELDS}\n\nFor each horse: open its race table and registry page, compare every in-scope field with the entry, and return (a) a change for every value that a page you opened contradicts, with the exact quote, (b) the in-scope fields a primary page confirms as they are, and (c) measurements, only if a page gives adult 体高 / 胸囲 / 管囲 and the entry has none (stallion-station pages and the JRHA 「Stallions in Japan」 catalogue have already been searched, so only report a figure you actually meet on a page).\n\n${RULES}\n${WEB}\nBudget: about 10 page loads per horse. Return one entry per horse (all 3), even when nothing needs changing.`,
    { label: `audit:${g}`, phase: 'Audit', schema: AUDIT, model: M, agentType: 'general-purpose' },
  ),
  (r, g) => {
    const claims = ((r && r.horses) || []).flatMap((h) => (h.changes || []).map((c) => ({ id: h.id, ...c })))
    if (!claims.length) return { group: g, audit: r, checks: [] }
    return agent(
      `SKEPTIC. An earlier researcher proposed the corrections below to a dataset of real Japanese racehorses. For each one, re-open the cited page (and a second primary page where you can) and check: (1) the page is about this real horse (same Japanese name and foaling year); (2) the quote is really there; (3) the proposed value follows from it and is in the right form. Verdicts: confirm (store the proposed value), adjust (store your corrected value and say what changed), refute (the data was right, or the page does not support the change), unclear (cannot be settled: keep the data). Be strict about style.primary / style.secondary: confirm a change only if the 通過 positions across its graded races clearly contradict the data. Return exactly one check per proposed change, with the same id and path.\n\nThe horses' own entries are in ${A.dir}/group-${g}.json (read it with the Read tool for names and foaling years).\n\n${FIELDS}\n\n${RULES}\n${WEB}\n\nPROPOSED CHANGES:\n${JSON.stringify(claims)}`,
      { label: `verify:${g}`, phase: 'Verify', schema: CHECK, model: M, agentType: 'general-purpose' },
    ).then((v) => ({ group: g, audit: r, checks: v ? v.checks : null }))
  },
)

const done = results.filter(Boolean)
const all = done.flatMap((r) => r.checks || [])
const count = {}
for (const c of all) count[c.verdict] = (count[c.verdict] || 0) + 1
const meas = done.flatMap((r) => ((r.audit && r.audit.horses) || []).filter((h) => h.measurements && (h.measurements.withersCm != null || h.measurements.girthCm != null || h.measurements.cannonCm != null)).map((h) => ({ id: h.id, ...h.measurements })))
log(`Done: ${done.length} of ${A.groups} groups; proposed changes ${all.length}: ${JSON.stringify(count)}; measurements reported for ${meas.length} horses`)
return { groupsDone: done.length, groupsTotal: A.groups, summary: count, results: done, measurements: meas }
