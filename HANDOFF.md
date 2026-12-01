# Handoff (30 November 2026)

Where the work stands and how to pick it up. Say "resume" in a new session started in this folder; this file,
`ROADMAP.md` and `git log` are the context.

## Done this session

| What | Where | State |
|---|---|---|
| Race mode: runners no longer pass through each other | PR #3, merged to `main` | Done. `node research/race-check.js .` must print `PASS` (447 races, 0 overlaps). |
| The stopped verification run (batches 1-2 and 9-11) | PR #4, merged to `main` | Done. Votes in `research/confirm-round/decisions-g1g4.json`, applied to `data/horses.js`. |
| New horses on the official page | `data/roster.js`, `data/horses.js` | One: **Win Marilyn** (the 153rd horse, #150 in generation order; added 24 Oct 2026; the page had 175 characters = 153 real horses on 30 Nov). Checked by three independent readers. |
| Missing research data | `data/horses.js`, `data/quirks.js` | 58 more quirks (146 of 153 horses have one), adult withers heights for 30 more stallions (41 have one), bridle colours for 14 early entries. |
| ROADMAP research to-dos | `ROADMAP.md`, last section | First pass done: 57 ticked, 85 partly settled. |
| Everything above | PR #3 and PR #4 | Both merged to `main` on 30 Nov 2026. |
| Page check | — | All 153 horses build, whole strides, console clean (30 Nov). |

## Open, in the order to do it

1. **ROADMAP second pass (not done).** It was started and then stopped before it changed anything, so the tree is
   clean. Still to do in the to-do section of `ROADMAP.md`: tick or note the items today's data settles (the 30 new
   withers heights, the 14 bridle colours), add a `### Horses (batch 20)` bullet for Win Marilyn from her
   `uncertain` list, reword two stale bullets (Durandal's hood stripes and Furioso's 市松 hood are drawn now), and
   add bullets for `uncertain` entries that have none (Daitaku Helios silks, Narita Taishin, Sakura Bakushin O,
   Smart Falcon, Duramente LH, Gold City hood trim, Tokyo's landmarks and expressway). Also six `notes` strings in
   `data/horses.js` contradict their own settled values and need rewording only: Inari One and Stay Gold (hood /
   blinkers), El Condor Pasa (photos), Mejiro Ryan, Narita Top Road and Eishin Flash (face notes).
2. **Counts in the docs.** `ROADMAP.md` still says 152 horses in its status block (lines 3, 44, 79, 208); it needs a
   batch 20 row (Win Marilyn, solid runners, gap research). `data/horses.js` has no "Batch 20" comment above Win
   Marilyn's entry.
3. **Still unknown after this round** (nothing found, not skipped):
   - Bridle colour: Inari One, Mejiro Ardan, Royce and Royce (the two readers disagreed), Saint Lite (black-and-white photos only).
   - Quirks: Bubble Gum Fellow, Tsurumaru Tsuyoshi, Fusaichi Pandora, Curren Chan, Rose Kingdom, Marche Lorraine.
   - Withers height: about 70 stallions and every mare. The JRHA "Stallions in Japan" catalogue (2026 pages and the
     2019-2024 sheets) and the stallion stations' own pages are exhausted; older catalogues are not online.
   - Disputed after the vote: Dantsu Flame (which hind is higher), Mr. C.B. (RH), Kyoto stand floors (6 or 7).
4. **Anatomy fixes** wait for you: `research/anatomy-review/ANATOMY-TODO.md` lists them with options. Nothing there
   is implemented until you choose.
5. **Small known issues, unchanged:** at Kanazawa (20 m wide) gate stalls 17 and 18 sit outside the outer rail.
6. **Housekeeping, not done:** the old worktree `.claude/worktrees/horse-roster-locations` and the branches
   `batch18-finish`, `worktree-anatomy-review-customization`, `worktree-horse-roster-locations` (check they are
   merged, then delete). This folder is a clone nested inside another clone of the same repo
   (`Documents\GitHub\low-poly-horse`); one of them can go.

## How the research was done (to repeat it)

- **Agents on Opus at most.** On 30 Nov you asked for no Fable subagents. Every agent and workflow call this session
  passed `model: 'opus'`; say so again, or lift it, when you resume.
- **Check a proposed data change:** `research/workflows/verify-horse-data-changes.js` (a skeptic, a blind reader and a
  tie-breaker per horse; the vote is taken in code). `research/tools/decide.js` recomputes the vote from a run's
  `journal.jsonl`.
- **Apply changes without reformatting the data file:** `node research/tools/apply.js data/horses.js <patches.json> [--dry]`.
  Patch files from this round are in `research/confirm-round/` and `research/gap-round/`.
- **Fill gaps:** `research/workflows/horse-gap-research.js` (quirks, measurements, bridles, a blind check of a new
  horse), then `research/tools/build_gap_patches.js`, `build_size_extras.js` and `add_quirks.js`.
- **Withers heights:** `research/tools/jrha_sweep.py` (current catalogue pages) and `jrha_pdf_sweep.py` (2019-2024 sheets).
- **A new horse:** run the `horse-researcher` agent (`.claude/agents/horse-researcher.md`) with
  `English / Japanese / foaling year`, paste the entry into `data/horses.js` in generation order, add the line to
  `data/roster.js`, then have two blind readers check the markings.
- **Lost working files:** if a temp folder is gone, `research/tools/recover.py` rebuilds files from a session
  transcript (`~/.claude/projects/<project>/<session>.jsonl`).

## Checks before merging anything

```
node research/race-check.js .          # PASS
node -e "const w={};for(const f of ['roster.js','horses.js','quirks.js','locations.js'])Function('window',require('fs').readFileSync('data/'+f,'utf8'))(w);console.log(w.HORSES.length,w.ROSTER.length,Object.keys(w.QUIRKS).length,w.LOCATIONS.length)"   # 153 153 146 23
python -m http.server 8765              # then open http://127.0.0.1:8765/ and look at the console
```
