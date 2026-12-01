export const meta = {
  name: 'signature-race-brackets',
  description: 'For every horse, find the race in which it wore its stored saddle number (its signature race) and read the bracket (枠番) and field size from the result table, so the cap colour can be exact (all agents on Opus, web pages only)',
  phases: [
    { title: 'Find', detail: '50 researchers, 3 horses each', model: 'opus' },
  ],
}
const A = args
const SCHEMA = {
  type: 'object',
  properties: {
    horses: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' },
      matched: { type: 'boolean', description: 'true if you found a race where its 馬番 equals the stored saddleNumber' },
      race: { type: 'string', description: 'the race in English with its year, e.g. "1998 Tokyo Yushun (Japanese Derby)"' },
      jp: { type: 'string', description: 'the race name in Japanese, e.g. 東京優駿' },
      date: { type: 'string', description: 'YYYY-MM-DD' },
      course: { type: 'string', description: 'the racecourse, e.g. Tokyo' },
      finish: { type: ['integer', 'null'], description: 'its finishing position in that race' },
      bracket: { type: ['integer', 'null'], description: '枠番 in that race' },
      number: { type: ['integer', 'null'], description: '馬番 in that race' },
      runners: { type: ['integer', 'null'], description: '頭数: how many started' },
      url: { type: 'string' },
      quote: { type: 'string', description: 'the result-table row or line that gives 枠番, 馬番 and 頭数' },
      others: { type: 'string', description: 'if several of its races match the number, list them; if none, say which numbers it wore in its biggest wins' },
    }, required: ['id', 'matched', 'race', 'jp', 'date', 'course', 'finish', 'bracket', 'number', 'runners', 'url', 'quote', 'others'] } },
  },
  required: ['horses'],
}
const groups = []
for (let g = 0; g < A.groups; g++) groups.push(g)
const results = await parallel(groups.map((g) => () => agent(
  `You look up one fact per horse for a dataset of real Japanese racehorses. Each horse's entry stores a \`saddleNumber\`: the 馬番 it wore in the race the dataset treats as its signature race (usually its biggest win, sometimes another famous race, even a defeat). The dataset does not say which race that was. Find it, and read the bracket and the field size from that race's result table.

Your horses: read the JSON file ${A.dir}/group-${g}.json with the Read tool. It holds 3 entries with id, en, jp, born, saddleNumber, career (one line of its main races) and sources. Use each id unchanged. If saddleNumber is null, return matched false with empty fields.

For each horse:
1. Open its race record (netkeiba: https://db.netkeiba.com/horse/result/<id>/ or https://db.netkeiba.com/horse/<id>/, id from a search for the Japanese name; or the 競走成績 table on its Japanese Wikipedia page, which has 枠番 and 馬番 columns for most horses).
2. Find the race or races in which its 馬番 equals saddleNumber. If there are several, the signature race is the most important one among them (a G1 win before a lesser win; a famous G1 placing before a minor win), and the career line and the sources (a race id in a netkeiba or JRA URL) are hints.
3. From that race's result table take: the date, the course, its finishing position, its 枠番 (bracket), its 馬番 and the number of starters (頭数).
4. If no race matches the number, return matched false and say in \`others\` which numbers it wore in its two or three biggest wins.

Rules: real racehorses, not the Uma Musume game characters; check the page is the right horse (Japanese name and foaling year). Never answer from memory: every row needs a URL you opened and the table text quoted. Never put personal information in any web request. Do not create or modify any file, do not run scripts, do not spawn other agents. Tools: load the web tools first with ToolSearch (query "select:WebSearch,WebFetch"). JBIS often returns 403: use netkeiba or Japanese Wikipedia. Budget: about 6 page loads per horse.`,
  { label: `find:${g}`, phase: 'Find', schema: SCHEMA, model: 'opus', agentType: 'general-purpose' },
)))
const horses = results.filter(Boolean).flatMap((r) => r.horses || [])
log(`${horses.filter((h) => h.matched).length} of ${horses.length} horses matched to a race`)
return { groupsDone: results.filter(Boolean).length, horses }
