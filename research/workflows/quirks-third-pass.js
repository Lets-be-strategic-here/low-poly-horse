export const meta = {
  name: 'quirks-third-pass',
  description: 'A third, deeper search for sourced quirks of the six roster horses that still have none; a skeptic re-reads every cited page (all agents on Opus)',
  phases: [
    { title: 'Research', detail: 'one researcher per horse', model: 'opus' },
    { title: 'Verify', detail: 'a skeptic per horse with claims', model: 'opus' },
  ],
}
const M = 'opus'
const HORSES = [
  { id: 'bubble-gum-fellow', en: 'Bubble Gum Fellow', jp: 'バブルガムフェロー', born: 1993, hint: '1995 Asahi Hai Sansai Stakes, 1996 Tenno Sho (Autumn) as a three-year-old; trained by Kazuo Fujisawa, ridden by Yukio Okabe and Masayoshi Ebina; a Sunday Silence colt who stood at Shadai and later Breeders Stallion Station' },
  { id: 'tsurumaru-tsuyoshi', en: 'Tsurumaru Tsuyoshi', jp: 'ツルマルツヨシ', born: 1995, hint: '1999 Kyoto Daishoten and Asahi Challenge Cup; a Symboli Rudolf colt with leg trouble; later a lead pony at Kyoto Racecourse' },
  { id: 'fusaichi-pandora', en: 'Fusaichi Pandora', jp: 'フサイチパンドラ', born: 2003, hint: '2006 Queen Elizabeth II Cup (promoted winner), 2007 Sapporo Kinen; dam of Almond Eye; owner Fusao Sekiguchi' },
  { id: 'curren-chan', en: 'Curren Chan', jp: 'カレンチャン', born: 2007, hint: '2011 Sprinters Stakes, 2012 Takamatsunomiya Kinen; a grey Kurofune mare trained by Takayuki Yasuda, ridden by Kenichi Ikezoe; stablemate of Lord Kanaloa' },
  { id: 'rose-kingdom', en: 'Rose Kingdom', jp: 'ローズキングダム', born: 2007, hint: '2009 Asahi Hai Futurity Stakes, 2010 Japan Cup (promoted winner); a small King Kamehameha colt from the Rosebud family (薔薇一族), trained by Kojiro Hashiguchi' },
  { id: 'marche-lorraine', en: 'Marche Lorraine', jp: 'マルシュロレーヌ', born: 2016, hint: '2021 Breeders\' Cup Distaff; an Orfevre mare trained by Yoshito Yahagi who switched from turf to dirt' },
]
const PARAMS = `PARAMETER VOCABULARY (map each documented quirk to at most one of these; 1 or 0 = an average Thoroughbred):
conf (build): ears 0.8..1.25 | earSet -1..+1 | earTilt -1..+1 | head 0.88..1.15 | profile -1 dished..+1 Roman | neck 0.85..1.2 | crest 0.6..1.6 | chestDepth 0.9..1.12 | chestWidth 0.9..1.15 | barrel 0.9..1.1 | hindquarters 0.9..1.15 | withers -1..+1 | tuckUp 0..1 | bone 0.9..1.15 (管囲 ~20 cm = 1.0) | hoof 0.9..1.1 | tailSet -1..+1
run (at speed): headCarriage -1 very low..+1 high-headed | neckPump 0.5..1.5 | stride 0.9 pitch (ピッチ走法)..1.1 long stride (大跳び) | kneeAction 0.7..1.3 | hindDrive 0.8..1.2 | bodyLow 0..1 | roll 0.5..1.5 | earsAtSpeed -1 pricked..+1 pinned | tailCarriage -1..+1
A documented quirk that fits none of these (temperament at the gate, a habit, a look) is still wanted, with param null.`
const RULES = 'Rules: research the REAL racehorse (not the Uma Musume game character). Check each page is about the right horse (same Japanese name and foaling year). Never fill anything from memory: every quirk needs a URL you actually opened and an exact supporting quote. Do not infer a trait from race results or from a photo. An empty list is a fine answer. Never put personal information in any web request. Do not create or modify any file, do not run scripts, do not spawn other agents. Tools: load the web tools first with ToolSearch (query "select:WebSearch,WebFetch").'
const QUIRKS = { type: 'object', properties: { id: { type: 'string' }, quirks: { type: 'array', items: { type: 'object', properties: {
  description: { type: 'string', description: 'what the source says, in English, with the original Japanese phrase in brackets' },
  param: { type: ['object', 'null'], properties: { group: { type: 'string', enum: ['conf', 'run'] }, key: { type: 'string' }, value: { type: 'number' } }, required: ['group', 'key', 'value'] },
  quote: { type: 'string' }, sources: { type: 'array', items: { type: 'string' }, minItems: 1 }, confidence: { type: 'number' },
}, required: ['description', 'param', 'quote', 'sources', 'confidence'] } }, searched: { type: 'array', items: { type: 'string' } } }, required: ['id', 'quirks', 'searched'] }
const CHECK = { type: 'object', properties: { id: { type: 'string' }, quirks: { type: 'array', items: { type: 'object', properties: {
  description: { type: 'string' },
  param: { type: ['object', 'null'], properties: { group: { type: 'string' }, key: { type: 'string' }, value: { type: 'number' } }, required: ['group', 'key', 'value'] },
  quote: { type: 'string' }, sources: { type: 'array', items: { type: 'string' } },
  verdict: { type: 'string', enum: ['verified', 'adjusted', 'unsupported'] }, note: { type: 'string' },
}, required: ['description', 'param', 'quote', 'sources', 'verdict', 'note'] } } }, required: ['id', 'quirks'] }

const results = await pipeline(
  HORSES,
  (h) => agent(
    `You research documented PHYSICAL and RUNNING-STYLE quirks, and well-attested habits, of one famous Japanese racehorse so a 3D horse model and its info card can reproduce them.\n\nHorse: ${h.en} (${h.jp}), foaled ${h.born}; use id "${h.id}". Context to help you search (verify it yourself, do not cite it): ${h.hint}.\n\nTwo earlier passes found nothing they could source for this horse, so this is a deep search with one horse to yourself: spend it. Read the Japanese Wikipedia article in full, then go well beyond it: jockey and trainer interviews and retirement pieces (netkeiba columns and news, Sponichi, Sanspo, Nikkan Sports, Hochi, Daily, Number Web, 優駿, JRA-VAN 名馬メモリアル, JRA 名馬の肖像, Sportiva), pre-race conformation columns that describe the body in words (馬体診断, 達眼, フォトパドック), stud and broodmare-farm profiles and visits (競走馬のふるさと案内所 uma-furusato.com 馬産地コラム and 重賞ウイナーレポート, stallion-station pages), English reports (Racing Post, BloodHorse, TDN, Asian Racing Report) and books quoted in any of those. Search terms to combine with the Japanese name: 走法, フォーム, ストライド, ピッチ, 大跳び, 首, 頭, 耳, 胸, 馬体, 体型, トモ, 脚, 蹄, 管囲, 尻尾, 気性, 癖, 特徴, 馬体診断, 厩務員, 引退.\n\n${PARAMS}\n\n${RULES}\nBudget: about 25 page loads.`,
    { label: `research:${h.id}`, phase: 'Research', schema: QUIRKS, model: M, agentType: 'general-purpose' },
  ),
  (r, h) => {
    if (!r || !(r.quirks || []).length) return { id: h.id, quirks: [], searched: r ? r.searched : [] }
    return agent(
      `SKEPTIC. For each claimed quirk of the real racehorse ${h.en} (${h.jp}, foaled ${h.born}) below, re-open its cited source(s) and check: (1) the page is about this real horse (not the game character or another horse of the same name); (2) the quoted phrase is really there (or an equivalent statement); (3) the parameter value is a fair reading, not exaggerated (param null is right for anything that is not a body or running-form trait). Verdict per quirk: verified, adjusted (fix the description or value and say how) or unsupported. Keep every quirk in your output with its verdict; use id "${h.id}".\n\n${PARAMS}\n\n${RULES}\n\nCLAIMS:\n${JSON.stringify(r.quirks)}`,
      { label: `verify:${h.id}`, phase: 'Verify', schema: CHECK, model: M, agentType: 'general-purpose' },
    ).then((v) => (v ? { ...v, id: h.id, en: h.en, searched: r.searched } : null))
  },
)
const ok = results.filter(Boolean)
const kept = ok.flatMap((h) => (h.quirks || []).filter((q) => q.verdict && q.verdict !== 'unsupported').map((q) => ({ id: h.id, en: h.en, ...q })))
log(`${kept.length} quirks kept on ${new Set(kept.map((q) => q.id)).size} of ${HORSES.length} horses`)
return { kept, none: HORSES.filter((h) => !kept.some((q) => q.id === h.id)).map((h) => h.id) }
