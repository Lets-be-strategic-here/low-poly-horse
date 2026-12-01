export const meta = {
  name: 'code-review-index',
  description: 'Review index.html (the whole engine) for functional defects in six areas, then two skeptics try to refute every finding (all agents on Opus)',
  phases: [
    { title: 'Find', detail: 'six reviewers, one area each', model: 'opus' },
    { title: 'Verify', detail: 'two skeptics per finding: reproduce it or refute it', model: 'opus' },
  ],
}

const M = 'opus'
const REPO = 'C:/Users/Aaron/Documents/GitHub/low-poly-horse/low-poly-horse'
const CONTEXT = `Project: low-poly-horse, a single-page Three.js study of real racehorses with no build step. The whole engine is ${REPO}/index.html (about 4,300 lines: CSS and HTML at the top, then one <script type="module">). Data files are classic scripts that set globals: ${REPO}/data/horses.js (window.HORSES, 153 entries), data/quirks.js (window.QUIRKS), data/locations.js (window.LOCATIONS, 23 entries), data/roster.js. README.md and ROADMAP.md describe the features. A debug handle window.__horse exposes setHorse, setLocation, setGait, setPhase, raceT and more. Node is installed: you may write and run throw-away scripts, but ONLY in a new folder under the system temp directory, never inside the repo. Do NOT edit, create or delete anything in the repo, do not run git commands that change anything, and do not spawn other agents.`
const SCOPE = `In scope: functional defects with a concrete failing scenario: crashes and exceptions, wrong results (a value read from the data but used wrongly, ignored, or mis-parsed), state that goes stale when the horse / location / gait / race mode changes, resource leaks (geometries, materials, textures, listeners not disposed), per-frame waste that would show as stutter, broken URL-hash round trips, and things that break at phone width or without a mouse.
Out of scope (do not report): the horse's anatomy, proportions or how the motion looks (the owner decides those from a separate review), visual taste, code style, missing features that the ROADMAP already lists as not done, and anything you cannot tie to a specific line and a specific failing input.`

const FINDINGS = {
  type: 'object',
  properties: {
    findings: { type: 'array', maxItems: 8, items: { type: 'object', properties: {
      title: { type: 'string' },
      line: { type: 'integer', description: 'the line in index.html (or in the named data file) the defect is at' },
      file: { type: 'string' },
      severity: { type: 'string', enum: ['bug', 'risk', 'nit'] },
      what: { type: 'string', description: 'what is wrong, quoting the code' },
      scenario: { type: 'string', description: 'concrete inputs or steps -> the wrong result or crash; say whether you reproduced it and how' },
      fix: { type: 'string', description: 'the smallest change that fixes it' },
    }, required: ['title', 'line', 'file', 'severity', 'what', 'scenario', 'fix'] } },
    covered: { type: 'string', description: 'what you read and ran' },
  },
  required: ['findings', 'covered'],
}
const VERDICT = {
  type: 'object',
  properties: {
    real: { type: 'boolean', description: 'true only if you confirmed the defect yourself from the code (and by running something where possible)' },
    severity: { type: 'string', enum: ['bug', 'risk', 'nit'] },
    reason: { type: 'string', description: 'what you checked and what you saw' },
    fix: { type: 'string', description: 'if real: the smallest correct fix, as exact old text -> new text where you can' },
  },
  required: ['real', 'severity', 'reason', 'fix'],
}

const AREAS = [
  { key: 'gait', brief: 'The gait engine and the rig: makeGait, buildHorse, the leg IK (solveLeg and friends), pose(), the gait blend when switching gaits, scale handling (size.withersCm / weight), and the conformation and running-style parameters (conf / run, including the QUIRKS precedence: build default < quirks < the horse\'s own conf / run < the viewer\'s sliders). Check the documented invariants: hooves do not slip in stance, `__horse.strides` is a whole number for every horse, gait and location.' },
  { key: 'world', brief: 'The world builders and locations: buildWorld, trackLayout, paddockLayout, path mode (placeOnPath), terrain (slopes), props wrapping (COPIES / W), surf, snow, rain, prints, crowds, floodlights and the per-location time-of-day settings. Check every one of the 23 LOCATIONS entries against what the builders read (a missing or misnamed key, a value out of the range the code assumes).' },
  { key: 'race', brief: 'Race mode and the background horses: spawnExtras / clearExtras / spawnField, planRace, runRace, raceAt / raceLayout, updateRace, the gate and post, raceHud, and the parade / companion / grazer extras. research/race-check.js is the existing numeric check (node research/race-check.js . --heroes 20 --races 2). Look for what it does not cover: switching horse, location or gait mid-race, the race clock, small fields, NAR courses, the camera-distance culling, disposal of the field.' },
  { key: 'tack', brief: 'Gear, tack and the jockey: hoods and their patterns, blinkers, shadow rolls, bridles and reins, bandages, saddle cloths (number and name textures), the jockey and the silks renderer that parses the JRA notation in silks.desc and snaps colour words to silks.colors, cap colours by bracket. Extract the silks parser and run it over ALL 153 horses\' silks.desc / silks.colors in Node: list every entry it mis-parses or silently falls back on, and every gear key present in the data that the engine never reads.' },
  { key: 'ui', brief: 'The page shell: the HTML and CSS at the top, the panel and its controls (pickers, sliders, the info card with "Known for" notes and "Unconfirmed" lists), state handling (setHorse, setLocation, setGait, tweak / currentLook / rebuildHorse), readHash / the URL hash round trip, localStorage use, keyboard and touch handling, resize, the main loop and renderNow. Check phone width (375 px), focus and keyboard reachability, and that every control\'s value survives a horse or location switch the way the code intends.' },
  { key: 'data', brief: 'The data against the engine: load data/horses.js, data/quirks.js and data/locations.js in Node and check every entry against what index.html actually reads and assumes: enum values outside the engine\'s lists (coat.key, face.type, legs, style, build, hood pattern names), hex strings that are not valid, numbers outside the clamps (conf / run ranges in CONF_CONTROLS / RUN_CONTROLS, greyness, tone), keys the engine never reads or reads under another name, QUIRKS ids that match no horse, saddle numbers outside 1-18, weightKg min > max, duplicate ids, and ROSTER lines without a horse. Report data errors with the entry id and the exact value.' },
]

const results = await pipeline(
  AREAS,
  (a) => agent(
    `You are reviewing one area of a codebase for real, functional defects.\n\n${CONTEXT}\n\nYour area: ${a.brief}\n\n${SCOPE}\n\nRead the relevant code closely (use Grep to find the functions, then Read the ranges), trace real inputs through it, and where a defect can be shown by running something, show it (extract the function into a temp script, or load the data files with Node: \`const w = {}; Function('window', fs.readFileSync(path, 'utf8'))(w)\`). Report at most 8 findings, the most severe first, each with a concrete failing scenario. Fewer, well-proven findings are worth more than many guesses; an empty list is acceptable if the area is clean.`,
    { label: `find:${a.key}`, phase: 'Find', schema: FINDINGS, model: M, agentType: 'general-purpose' },
  ),
  (r, a) => parallel(((r && r.findings) || []).map((f, k) => () =>
    parallel([0, 1].map((v) => () => agent(
      `SKEPTIC ${v + 1}. Another reviewer reported the defect below. Your job is to try to REFUTE it: read the code yourself, trace the scenario, and where you can, run it. Say real = true only if you confirmed it yourself; if you cannot confirm it, or it is out of scope, real = false.\n\n${CONTEXT}\n\n${SCOPE}\n\nREPORTED DEFECT (area: ${a.key}):\n${JSON.stringify(f, null, 1)}\n\nIf it is real, also give the smallest correct fix, as exact old text -> new text where you can, and say what else the fix could break.`,
      { label: `verify:${a.key}:${k}:${v}`, phase: 'Verify', schema: VERDICT, model: M, agentType: 'general-purpose' },
    ))).then((votes) => ({ ...f, area: a.key, votes: votes.filter(Boolean), confirmed: votes.filter(Boolean).filter((x) => x.real).length })),
  )),
)

const all = results.filter(Boolean).flat().filter(Boolean)
const confirmed = all.filter((f) => f.confirmed === 2), split = all.filter((f) => f.confirmed === 1), refuted = all.filter((f) => f.confirmed === 0)
log(`Findings: ${all.length}; confirmed by both skeptics ${confirmed.length}, by one ${split.length}, refuted ${refuted.length}`)
return { confirmed, split, refuted: refuted.map((f) => ({ area: f.area, title: f.title, why: f.votes.map((v) => v.reason.slice(0, 200)) })) }
