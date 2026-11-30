# Brief: confirm uncertain research data with a real browser

The low-poly-horse project models the real racehorses behind the Uma Musume roster (152 horses) and real Japanese
racecourses. Earlier research used plain page fetching, which failed on several sites: JBIS returned 403, netkeiba
came back garbled, and photos could not be viewed. Your job: take the open items in your group file and try to
**confirm or correct** each one with a real browser, looking at the pages and photos yourself.

Read-only data for context (do NOT edit any file):
- `C:/Users/Aaron/Documents/GitHub/low-poly-horse/low-poly-horse/.claude/worktrees/anatomy-review-customization/data/horses.js`
  (one entry per horse: `coat`, `face`, `legs` {LF, RF, LH, RH}, `style`, `size`, `gear`, `silks`, `saddleNumber`, `uncertain`)
- `.../data/locations.js` (same folder) for the location items.
Grep the horse's id or Japanese name to see its current values before you check them.

## Sources (use the browser; check every page is about the right horse)
- **JBIS** (official registry): https://www.jbis.or.jp/ (search the Japanese name; the horse page gives 毛色 and other basics).
- **netkeiba**: https://db.netkeiba.com/horse/<id>/ and https://db.netkeiba.com/horse/result/<id>/ (the results table has
  馬番 (horse number), 馬体重 (race weight), 通過 (corner positions) per race). Find the id with a search in the browser.
- **JRA**: the hall-of-fame pages https://www.jra.go.jp/gallery/dendo/ and 名馬の肖像 / JRA-VAN memorial pages (photos).
- **Wikimedia Commons** and **Japanese / English Wikipedia** (infobox photos, race photos, owner pages with the
  registered silks 勝負服).
- A web search in the browser (Bing or DuckDuckGo) to find pages. Do not log in anywhere; do not submit any form except
  a site's own search box. Never put personal information (emails, usernames) in any request.

## Reading photos
- Open the image at full size and take a screenshot so you can see it.
- Markings: face white (star 星, stripe 流星, blaze, snip) and which legs have white, and how high (coronet / pastern /
  fetlock / sock / stocking).
- **Left and right are the horse's own.** In a photo of the horse's left side, LF and LH are nearest the camera.
- Distinguish **white bandages or boots** from white hair: bandages have a flat, wrapped edge and often stripes.
- A hooded horse hides its face markings: look for paddock, winner's-circle, stud or retirement photos without the hood.
- Say what you actually saw. If it is too small or unclear, the verdict is "unconfirmed".

## Rules
- Never fill a value from memory. Every confirmed or corrected value needs a URL you opened and what you saw there.
- Skip items that are about the engine drawing something ("not drawn", "needs a kit", lettering on hoods). Mark them
  `skip (engine)`.
- Budget: about 60 page loads. Do the items that change what the model looks like first (markings, coat, gear and
  silks colours), then numbers (馬番, 馬体重, 通過).

## Output (return as text; this is your whole final answer)
1. A table: `horse | field (data path, e.g. legs.LH) | verdict (confirmed / corrected / unconfirmed / skip) | value to use
   (in data/horses.js terms) | evidence (URL + what you saw) | confidence (high / medium / low)`.
2. A **Data patches** list with only confirmed or corrected values, one per line, e.g.
   `almond-eye: face.type = 'star-snip'` or `oguri-cap: legs.RH = 'none'`, and which `uncertain` entries can be removed.
3. One line on anything else you noticed that looked wrong.
