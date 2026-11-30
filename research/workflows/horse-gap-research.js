export const meta = {
  name: 'horse-gap-research',
  description: 'Fill gaps in the horse data (quirks for horses with none, published body measurements, bridle colours, a blind check of the new horse); every finding is re-checked by a second agent; all agents run on Opus',
  phases: [
    { title: 'Quirks', detail: '6 researchers, 5 horses each: a deeper second pass', model: 'opus' },
    { title: 'Verify quirks', detail: 'a skeptic re-reads every cited page', model: 'opus' },
    { title: 'Measurements', detail: '12 researchers, 12 horses each: withers, girth and cannon with a source', model: 'opus' },
    { title: 'Verify measurements', detail: 'a skeptic re-opens every cited page', model: 'opus' },
    { title: 'Photo reads', detail: 'two independent readers per group for bridle colours; two for the new horse', model: 'opus' },
  ],
}

const A = args
const M = 'opus'
const groupsOf = (n, size) => { const out = []; for (let i = 0; i < n; i += size) out.push([i, Math.min(n, i + size)]); return out }
const list = (key, [a, b]) => `Your horses: read the JSON file ${A.file} with the Read tool and take the entries of its \`${key}\` array at indexes ${a} to ${b - 1} inclusive (0-based). Each entry has id, en (English name), jp (Japanese name), born (foaling year), sex, and sometimes career and sources. Use each entry's id unchanged in your answer.`

const RULES = 'Rules: research the REAL racehorse (not the Uma Musume game character). Check each page is about the right horse (same Japanese name and foaling year; several of these names are shared by other horses). Never fill anything from memory: every value needs a URL you actually opened and an exact supporting quote from it. An empty result for a horse is a fine answer. Never put personal information (emails, usernames) in any web request; use a generic User-Agent if one is needed. Do not create or modify any file. Do not spawn other agents.'
const WEB = 'Tools: load the web tools first with ToolSearch (query "select:WebSearch,WebFetch"). If a site blocks WebFetch (JBIS often returns 403), try another source or a search-engine cache rather than giving up on the horse.'

const PARAMS = `PARAMETER VOCABULARY (map each documented quirk to at most one of these; 1 or 0 = an average Thoroughbred):
conf (build, static):
- ears: ear size 0.8 (very small) .. 1.25 (very large)
- earSet: -1 close-set/upright .. +1 wide-set/slanting outward
- earTilt: -1 pricked forward at rest .. +1 lop/drooping ears (垂れ耳)
- head: head size 0.88 (small, refined) .. 1.15 (very big head, 顔がデカい)
- profile: -1 dished .. 0 straight .. +1 Roman-nosed
- neck: neck length 0.85 .. 1.2
- crest: neck thickness/crest 0.6 (thin, ewe-necked) .. 1.6 (thick, heavy crest)
- chestDepth: 0.9 (shallow, 胸が浅い) .. 1.12 (very deep girth, 胸が深い)
- chestWidth: 0.9 (narrow breast) .. 1.15 (very broad chest, 胸前が広い)
- barrel: 0.9 (slab-sided) .. 1.1 (well-sprung, round ribcage)
- hindquarters: 0.9 (light behind) .. 1.15 (massive quarters, トモが発達)
- withers: -1 low/flat .. +1 high/prominent
- tuckUp: 0 .. 1 (belly tucked up toward the flank; lean, 腹が巻き上がる)
- bone: 0.9 (fine-boned) .. 1.15 (heavy bone; use 管囲 cannon circumference if known: ~20 cm = 1.0, 21.5 cm ≈ 1.07)
- hoof: 0.9 (small feet) .. 1.1 (big feet)
- tailSet: -1 low-set .. +1 high-set
run (running pattern, at speed):
- headCarriage: -1 very low, neck stretched forward and down (首を低く使う / 頭の低いフォーム) .. +1 high-headed (頭が高い)
- neckPump: 0.5 (still neck) .. 1.5 (big nodding/pumping neck action, 首を大きく使う)
- stride: 0.9 (pitch runner, short quick strides: ピッチ走法) .. 1.1 (stride runner, long reaching strides: ストライド走法 / 大跳び)
- kneeAction: 0.7 (low, daisy-cutting, 地を這うような) .. 1.3 (high knee action, 掻き込み / 前脚を高く上げる)
- hindDrive: 0.8 .. 1.2 (powerful hind push-off, トモの踏み込み)
- bodyLow: 0 .. 1 (runs with the whole body low to the ground / 沈み込むフォーム)
- roll: 0.5 (very straight, no sway) .. 1.5 (rolling, swaying action)
- earsAtSpeed: -1 ears pricked forward while racing .. +1 ears pinned flat back
- tailCarriage: -1 tail clamped down .. +1 tail held high / streaming
If a documented quirk fits none of these (tongue out, head-tossing, drifting, unusual action), keep it with param null: it becomes a candidate for a new parameter.`

const QUIRKS = {
  type: 'object',
  properties: {
    horses: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, en: { type: 'string' },
      quirks: { type: 'array', items: { type: 'object', properties: {
        description: { type: 'string', description: 'what the source says, in English, with the original Japanese phrase in brackets' },
        param: { type: ['object', 'null'], properties: { group: { type: 'string', enum: ['conf', 'run'] }, key: { type: 'string' }, value: { type: 'number' } }, required: ['group', 'key', 'value'] },
        quote: { type: 'string', description: 'the exact supporting phrase from the source (Japanese is fine)' },
        sources: { type: 'array', items: { type: 'string' }, minItems: 1 },
        confidence: { type: 'number', minimum: 0, maximum: 1 },
      }, required: ['description', 'param', 'quote', 'sources', 'confidence'] } },
      searched: { type: 'array', items: { type: 'string' }, description: 'pages actually read for this horse' },
    }, required: ['id', 'en', 'quirks', 'searched'] } },
  },
  required: ['horses'],
}
const QCHECK = {
  type: 'object',
  properties: {
    horses: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, en: { type: 'string' },
      quirks: { type: 'array', items: { type: 'object', properties: {
        description: { type: 'string' },
        param: { type: ['object', 'null'], properties: { group: { type: 'string' }, key: { type: 'string' }, value: { type: 'number' } }, required: ['group', 'key', 'value'] },
        quote: { type: 'string' }, sources: { type: 'array', items: { type: 'string' } },
        verdict: { type: 'string', enum: ['verified', 'adjusted', 'unsupported'] },
        note: { type: 'string', description: 'why; for adjusted: what changed' },
      }, required: ['description', 'param', 'quote', 'sources', 'verdict', 'note'] } },
    }, required: ['id', 'en', 'quirks'] } },
  },
  required: ['horses'],
}
const SIZE = {
  type: 'object',
  properties: {
    horses: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, en: { type: 'string' },
      withersCm: { type: ['number', 'null'], description: '体高 in cm, or null if no page states it' },
      girthCm: { type: ['number', 'null'], description: '胸囲 in cm, or null' },
      cannonCm: { type: ['number', 'null'], description: '管囲 in cm, or null' },
      measured: { type: 'string', description: 'when and where it was measured (e.g. "at stud, 2008 catalogue" or "before the 2015 Derby"), or "" if unknown' },
      quote: { type: 'string', description: 'the exact text of the page that gives the numbers, or ""' },
      sources: { type: 'array', items: { type: 'string' } },
      searched: { type: 'array', items: { type: 'string' }, description: 'pages actually opened for this horse' },
    }, required: ['id', 'en', 'withersCm', 'girthCm', 'cannonCm', 'measured', 'quote', 'sources', 'searched'] } },
  },
  required: ['horses'],
}
const SCHECK = {
  type: 'object',
  properties: {
    horses: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, en: { type: 'string' },
      withersCm: { type: ['number', 'null'] }, girthCm: { type: ['number', 'null'] }, cannonCm: { type: ['number', 'null'] },
      measured: { type: 'string' }, quote: { type: 'string' }, sources: { type: 'array', items: { type: 'string' } },
      verdict: { type: 'string', enum: ['verified', 'adjusted', 'unsupported'] },
      note: { type: 'string', description: 'what you saw on the page; for adjusted: what changed' },
    }, required: ['id', 'en', 'withersCm', 'girthCm', 'cannonCm', 'measured', 'quote', 'sources', 'verdict', 'note'] } },
  },
  required: ['horses'],
}
const READ = {
  type: 'object',
  properties: {
    horses: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' },
      horseConfirmed: { type: 'boolean', description: 'true if every photo you relied on was checked to be this horse' },
      fields: { type: 'array', items: { type: 'object', properties: {
        path: { type: 'string' },
        reading: { type: 'string', description: 'your own value in data terms, or "unclear"' },
        confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
        evidence: { type: 'string', description: 'the URLs you opened and exactly what you saw' },
      }, required: ['path', 'reading', 'confidence', 'evidence'] } },
      notes: { type: 'string' },
    }, required: ['id', 'horseConfirmed', 'fields', 'notes'] } },
  },
  required: ['horses'],
}

const BROWSER = (label) => `Browser: use ONLY the chrome-devtools MCP tools. Load them with ToolSearch, e.g. "select:mcp__chrome-devtools__new_page,mcp__chrome-devtools__navigate_page,mcp__chrome-devtools__take_screenshot,mcp__chrome-devtools__take_snapshot,mcp__chrome-devtools__evaluate_script,mcp__chrome-devtools__close_page". Open your own page with new_page using isolatedContext "${label}", pass that pageId on every call, and close your page when you finish. Other agents share this browser: never use the Playwright MCP or claude-in-chrome tools, and never touch another agent's page.
- Do not log in. Submit no forms except a site's own search box. Never put personal information in any URL or request.
- Do not create, edit or write any file. Take screenshots inline only (no filePath).
- To see a photo properly, navigate to the image URL itself (list them on a gallery page with evaluate_script, e.g. [...document.images].map(i => i.src + ' ' + i.naturalWidth)) and screenshot it; zoom with evaluate_script when the detail is small.
- Check that each photo is this horse (page title, caption, saddle number, silks). netkeiba photo pages sometimes show a different horse.
Good sources: the netkeiba photo list https://en.netkeiba.com/db/horse/horse_photo_list.html?id=<netkeiba id> (the id is in the horse's db.netkeiba.com URL), the uma-furusato gallery https://uma-furusato.com/search_horse/<JBIS id>.html?gallery, the JRA hall-of-fame galleries https://www.jra.go.jp/gallery/dendo/, JRA race result photo pages, Wikimedia Commons, and JRA-VAN memorial pages.`

const READING = `How to read (use these data terms):
- Left and right are the HORSE's own. If the horse's head points to the left edge of the photo, you are looking at its LEFT side (LF and LH are the near legs); head to the right edge = its RIGHT side. In a head-on photo the horse's left is on YOUR right.
- The near leg: its hoof usually sits lower in the frame, it overlaps the far leg, and the far hind is often partly hidden. Prefer standing photos. Always say which side the photo shows and how you told near from far. Mirrored left/right readings are the most common mistake found so far.
- Bandages and boots are not markings: they have a flat, even top edge and fabric texture. White hair has an irregular edge.
- Leg white height: none | coronet (thin band at the hoof top) | pastern (up to, not over, the fetlock joint) | fetlock (covers the fetlock joint) | sock (to about mid-cannon) | stocking (to the knee or hock).
- Face: none | star | stripe | blaze | wide-blaze | bald | snip, and combinations such as star-stripe, star-snip, stripe-snip, star-stripe-snip.
- gear.hood: "true" or "false" (did it race in a hood, メンコ). gear.hoodColors: main / trim / ears as hex.
- gear.bridle: the colour of the bridle's leather or webbing straps (headpiece, cheekpieces, browband aside) IN RACES. Start the reading with one category word, then the hex: brown | black | white | red | blue | navy | green | yellow | orange | pink | purple | other, e.g. "brown #3a2a20". Old black-and-white photos cannot settle a colour: answer "unclear" unless a colour photo or a text source settles it.
- If you cannot see a field clearly enough, its reading is "unclear". Never fill a value from memory: every reading needs a page you opened.`

// ---- quirks: research, then a skeptic ----
const quirkJob = pipeline(
  groupsOf(A.quirk, 5),
  (g, _, gi) => agent(
    `You research documented PHYSICAL and RUNNING-STYLE quirks of famous Japanese racehorses so a 3D horse model can reproduce them (for example Oguri Cap's famously low head carriage when racing, very small or very large ears, a big head, a deep chest, a pitch versus stride running action).\n\nThis is a SECOND, deeper pass: an earlier pass that mostly read each horse's Japanese Wikipedia article found nothing it could source for these horses. So go beyond Wikipedia: jockey and trainer interviews and race reviews (netkeiba columns and news, Sponichi, Sanspo, Nikkan Sports, Hochi, Daily, Number Web, 優駿, JRA-VAN 名馬メモリアル, JRA 名馬の肖像), pre-race conformation columns that describe the body in words (馬体診断, 達眼, フォトパドック), stud announcements and stallion-station profiles (馬体の特徴), 競走馬のふるさと案内所 profiles, and books quoted in those. Search terms to try with the Japanese name: 走法, フォーム, ストライド, ピッチ, 大跳び, 首, 頭, 耳, 胸, 馬体, 体型, トモ, 脚, 蹄, 管囲, 尻尾, 特徴, 馬体診断. Still read the Japanese Wikipedia article first (特徴 / 競走馬としての特徴 / エピソード sections).\n\n${PARAMS}\n\n${RULES}\n${WEB}\n\n${list('quirk', g)}\n\nReturn one entry per horse in your group, with its quirks (possibly none) and the pages you read. Only report notable traits a source actually states; do not infer a trait from race results or from a photo.`,
    { label: `quirks:${g[0]}-${g[1] - 1}`, phase: 'Quirks', schema: QUIRKS, model: M, agentType: 'general-purpose' },
  ),
  (r, g) => {
    const withQuirks = ((r && r.horses) || []).filter((h) => h.quirks && h.quirks.length)
    if (!withQuirks.length) return { horses: ((r && r.horses) || []).map((h) => ({ id: h.id, en: h.en, quirks: [] })), searched: ((r && r.horses) || []).map((h) => ({ id: h.id, searched: h.searched })) }
    return agent(
      `SKEPTIC. For each claimed horse quirk below, re-open its cited source(s) and check: (1) the page is about this real racehorse (not the game character or another horse of the same name); (2) the quoted phrase is really there (or an equivalent statement); (3) the parameter value is a fair reading, not exaggerated. Verdict per quirk: verified, adjusted (fix the description or value and say how) or unsupported (source missing, wrong horse, quote not found, or from memory). Keep every quirk in your output with its verdict.\n\n${PARAMS}\n\n${RULES}\n${WEB}\n\nCLAIMS:\n${JSON.stringify(withQuirks)}`,
      { label: `verify-quirks:${g[0]}-${g[1] - 1}`, phase: 'Verify quirks', schema: QCHECK, model: M, agentType: 'general-purpose' },
    ).then((v) => (v ? { ...v, searched: ((r && r.horses) || []).map((h) => ({ id: h.id, searched: h.searched })) } : null))
  },
)

// ---- measurements: research, then a skeptic ----
const sizeJob = pipeline(
  groupsOf(A.size, 12),
  (g) => agent(
    `You look up PUBLISHED body measurements of real Japanese racehorses, for a 3D model that scales each horse by its height: 体高 (height at the withers, cm), 胸囲 (girth, cm) and 管囲 (cannon circumference, cm). In Japanese these are often listed together as 測尺 or 馬体測定.\n\nWhere such numbers can appear (check what each page really says; many horses will have none): stallion profiles and catalogues (種牡馬 pages of stallion stations and breeders' associations, 競走馬のふるさと案内所 uma-furusato.com, JBIS 種牡馬情報, JBBA), newspaper tables of measurements taken before big races, the horse's Japanese Wikipedia article, JRA and JRA-VAN profile pages, magazine articles (優駿, Number), and sale catalogues. A search such as "<Japanese name> 体高 胸囲 管囲" or "<Japanese name> 測尺" is a good start; for stallions also "<Japanese name> 種牡馬 体高".\n\nFor each horse return the numbers a page explicitly gives for THIS horse, the exact quote, when and where they were measured (a horse measured as a yearling or at a sale is not the adult height: say so in "measured"), and the URLs. If several pages give different adult values, prefer the one measured nearest its racing years and mention the others in "measured". If no page gives a number, return nulls: do not estimate from weight, photos or "about 16 hands" style prose unless the source states a figure (convert hands or inches to cm and keep the original in the quote).\n\n${RULES}\n${WEB}\nBudget: about 6 page loads per horse; do not chase one horse forever.\n\n${list('size', g)}\n\nReturn one entry per horse in your group (all of them, including those with no numbers).`,
    { label: `size:${g[0]}-${g[1] - 1}`, phase: 'Measurements', schema: SIZE, model: M, agentType: 'general-purpose' },
  ),
  (r, g) => {
    const found = ((r && r.horses) || []).filter((h) => h.withersCm != null || h.girthCm != null || h.cannonCm != null)
    if (!found.length) return { horses: [] }
    return agent(
      `SKEPTIC. An earlier researcher reported published body measurements (体高 withers height, 胸囲 girth, 管囲 cannon circumference, in cm) for the real racehorses below. Re-open each cited source and check: (1) the page is about this horse (same Japanese name and foaling year: several names are shared with other horses, and Uma Musume game-character heights are NOT horse measurements); (2) the numbers are really on the page for this horse, with the right unit; (3) they are adult measurements, not a foal, yearling or sale measurement (if they are not adult, verdict unsupported and say why). Also sanity-check: an adult Thoroughbred is about 155-175 cm at the withers, 170-195 cm in girth and 18.5-22 cm in cannon; anything outside needs a second look at the page. Verdict per horse: verified, adjusted (give the corrected numbers and say what changed) or unsupported. Keep every horse in your output.\n\n${RULES}\n${WEB}\n\nCLAIMS:\n${JSON.stringify(found.map(({ searched, ...h }) => h))}`,
      { label: `verify-size:${g[0]}-${g[1] - 1}`, phase: 'Verify measurements', schema: SCHECK, model: M, agentType: 'general-purpose' },
    )
  },
)

// ---- photo reads: two independent readers per group ----
const bridleGroups = groupsOf(A.bridle, 6)
const bridleJob = parallel(bridleGroups.map((g, gi) => () => parallel(['a', 'b'].map((who) => () => agent(
  `You are reading racing gear from photos for the low-poly-horse project, which models real Japanese racehorses. For each horse in your group, read ONE field: gear.bridle (the bridle colour it raced in, in its signature race where you can find it).\n\n${list('bridle', g)}\nEach entry's \`sources\` are pages already known to show that horse: start there, and also use at least one photo from somewhere else.\n\nReturn one entry per horse with exactly one field, path "gear.bridle".\n\n${READING}\n\n${BROWSER(`bridle-${gi}-${who}`)}\n- Budget: about 8 page loads per horse.`,
  { label: `bridle:${g[0]}-${g[1] - 1}:${who}`, phase: 'Photo reads', schema: READ, model: M, agentType: 'general-purpose' },
)))))

const NH = A.newHorse
const NEW_PATHS = ['face.type', 'legs.LF', 'legs.RF', 'legs.LH', 'legs.RH', 'gear.hood', 'gear.hoodColors', 'gear.bridle']
const newJob = parallel(['a', 'b'].map((who) => () => agent(
  `You are reading one real racehorse's markings and gear from photos for the low-poly-horse project, which models real Japanese racehorses. You are deliberately NOT told the values already in the data: read them yourself.\n\nHorse: ${NH.en} (${NH.jp}), foaled ${NH.born}, ${NH.sex}, registered coat ${NH.coat}. Use id "${NH.id}".\nCareer: ${NH.career}\nSignature race: the 2022 Hong Kong Vase (saddle cloth number ${NH.saddleNumber}).\n\nFields to read (return exactly one entry per path, with the path exactly as written): ${NEW_PATHS.join(', ')}.\n\nPages known to show this horse (start here, but also use at least one photo from somewhere else, and photos of both sides where you can):\n${NH.sources.join('\n')}\n\n${READING}\n\n${BROWSER(`new-${NH.id}-${who}`)}\n- Budget: about 25 page loads.`,
  { label: `blind:${NH.id}:${who}`, phase: 'Photo reads', schema: READ, model: M, agentType: 'general-purpose' },
)))

const [quirkRes, sizeRes, bridleRes, newRes] = await Promise.all([quirkJob, sizeJob, bridleJob, newJob])

const qflat = quirkRes.filter(Boolean).flatMap((r) => r.horses || [])
const kept = qflat.flatMap((h) => (h.quirks || []).filter((q) => q.verdict !== 'unsupported').map((q) => ({ id: h.id, en: h.en, ...q })))
const dropped = qflat.flatMap((h) => (h.quirks || []).filter((q) => q.verdict === 'unsupported').map((q) => ({ id: h.id, en: h.en, description: q.description, note: q.note })))
const sizes = sizeRes.filter(Boolean).flatMap((r) => r.horses || [])
log(`quirks: ${kept.length} verified or adjusted on ${new Set(kept.map((q) => q.id)).size} horses, ${dropped.length} dropped; measurements: ${sizes.filter((h) => h.verdict !== 'unsupported').length} horses verified or adjusted, ${sizes.filter((h) => h.verdict === 'unsupported').length} unsupported`)
return {
  quirks: { kept, dropped, searched: quirkRes.filter(Boolean).flatMap((r) => r.searched || []), groupsDone: quirkRes.filter(Boolean).length, groupsTotal: groupsOf(A.quirk, 5).length },
  sizes: { horses: sizes, groupsDone: sizeRes.filter(Boolean).length, groupsTotal: groupsOf(A.size, 12).length },
  bridle: bridleRes.map((pair, gi) => ({ group: bridleGroups[gi], readers: (pair || []).map((r) => (r ? r.horses : null)) })),
  newHorse: (newRes || []).map((r) => (r ? r.horses : null)),
}
