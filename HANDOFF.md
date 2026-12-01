# Handoff (1 December 2026, 04:00)

Where the work stands and how to pick it up. Say "resume" in a new session started in this folder; this file,
`ROADMAP.md` and `git log` are the context. Everything below is merged to `main` unless it says otherwise.

## What happened on 30 November and overnight

| What | State |
|---|---|
| Race mode: runners no longer pass through each other (PR #3) | Done. `node research/race-check.js .` prints `PASS` (447 races, 0 overlaps). |
| The stopped verification run, batches 1-2 and 9-11 (PR #4) | Done. Votes in `research/confirm-round/decisions-g1g4.json`. |
| New horses on the official page | One: **Win Marilyn** (the 153rd horse, #150 in generation order; the page had 175 characters = 153 real horses on 30 Nov). Read by three independent readers. |
| Quirks | 152 of 153 horses have at least one sourced quirk (three passes; only the Byerley Turk has none). |
| Withers heights | 41 horses (was 11), from the JRHA catalogue and stallion stations. |
| Text audit of all 150 modern horses | 22 corrected (mostly owner silks in official notation), 87 `uncertain` flags cleared. 702 flags remain (867 at the start). |
| Owner silks renderer | Reads 148 of 150 (the other two are plain). `node research/silks-check.js .` checks it. Kitasan Black's brown hoops are back. |
| Location facts audit | Full-gate field sizes for 13 courses, four JBC distances, Urawa's width. |
| Race field size | The field is the course's full gate (18 on JRA turf, 16 at Nakayama's Arima Kinen, Oi and Morioka, 14 at Kawasaki, Funabashi and Saga, 12 at Kanazawa and Urawa), with that many stalls. |
| Cap colour | 49 horses carry `saddleBracket` / `saddleRace`: alone on a course the hero wears the bracket colour of its signature race. |
| Paddock parade | The led horses have bridles. |
| ROADMAP | To-dos ticked through the gap research; status block says 153. **Not yet** updated for the overnight audits (silks, field sizes, brackets). |
| Housekeeping | Old worktree and three merged branches removed. |

## Cut short by the usage limit at about midnight (the plan was to run until 3am)

1. **Photo audit of markings and gear (the big one). Barely started: 4 of 150 horses read, all four confirmed.**
   A blind reader per horse reads face, legs, hood, blinkers, shadow roll, bandages and bridle from photos; a second
   blind reader is called wherever the first differs from the data; the vote is in code. This is the check that
   found Durandal's mirrored legs. Script: `research/workflows/horse-photo-audit.js`. Its inputs are one small JSON
   file per horse; `research/night-round/photo-audit-order.json` holds them all in priority order (flagged legs and
   faces first), and the `cur` argument is each horse's current values in that order. Results go through
   `research/tools/build_photo_patches.js <repo> <dir with photo-args.json> <out.json> <journal.jsonl ...>`.
   It needs the browser (about 0.6 GB of Chrome per reader), so run it when the machine is free.
2. **Signature-race brackets: 49 of about 148 horses done.** 24 of 50 groups finished; the rest hit the limit
   (their rows say "NOT CHECKED"). Re-run `research/workflows/signature-race-brackets.js` for groups 24-49, then
   `research/tools/build_bracket_patches.js`. One known exception to the bracket rule: fields over 18 (Symboli
   Rudolf's 21-runner Derby, entered by hand).
3. **Code review of `index.html`: one of six areas finished** (gear, tack and jockey; its findings are fixed except
   the two below). The other five (gait engine, world builders, race mode, page shell, data against engine) never
   ran. Script: `research/workflows/code-review-index.js`. Its reviewers run Node scripts and load the CPU.
   - Not fixed, by choice: a horse with no `saddleNumber` (Saint Lite) races with a blank cloth while the field
     numbers it as 1. Showing "1" would invent a number.
   - Not fixed: `fieldSize` ignores `loc.runners` in the paddock (harmless while the one paddock has 18).
4. **Share a customised horse through the URL: written, not verified.** Branch `share-links-wip` (pushed) has the
   code, README and ROADMAP lines. Its browser round trip (change overrides, reload the link, hostile values of
   `c`) was never run. Do that before merging; it was branched from `main` before the overnight work, so merge
   `main` into it first.
5. **ROADMAP pass for the overnight work.** Not done: tick the silks bullets the text audit settled (Seiun Sky,
   Sweep Tosho, Rice Shower, Smart Falcon and others), the jockey bullets ("ダイヤモンド" is drawn now; English-only
   silks no longer fall back; `saddleBracket` exists for 49 horses), and add the audits to the batch 20 row.

## Still unknown after searching (not skipped)

- Bridle colour: Inari One, Mejiro Ardan, Royce and Royce (two readers disagreed), Saint Lite (black-and-white only).
- Withers height: about 70 stallions and every mare (no published figure found).
- Urawa's full gate (12 is from ja.wikipedia; the official page gives none). Urawa's home-straight width (21.5 m is
  the top of the official 16-21.5 m range).
- Disputed after a vote: Dantsu Flame (which hind is higher), Mr. C.B. (RH), Kyoto stand floors (6 or 7).
- `saddleNumber` is the number in the race the entry treats as its signature race, which is not always the first
  win in the career line (12 horses: Speed Symboli, Super Creek, Yaeno Muteki, Ikuno Dictus, Yukino Bijin, Sakura
  Laurel, Hishi Miracle, Symboli Kris S, Daring Heart, Gold Ship, Curren Bouquetd'or, Titleholder). `saddleRace`
  names the race where it is filled in.

## Waiting for you

- **Anatomy fixes:** `research/anatomy-review/ANATOMY-TODO.md` lists them with options. Nothing there is
  implemented until you choose.
- **Agent models.** On 30 Nov you asked for no Fable subagents, Opus at most. Every agent and workflow call passed
  `model: 'opus'`. Say so again, or lift it, when you resume.
- **Machine load.** Text-fetching agents are light. What loads the machine: browser readers (memory, and GPU when
  the page itself is open) and reviewers running Node scripts (CPU hit 100% with six at once). Schedule those for
  when you are away.
- This folder is a clone nested inside another clone of the same repo (`Documents\GitHub\low-poly-horse`); one can go.

## How each step is repeated

- **Check a proposed data change:** `research/workflows/verify-horse-data-changes.js`; `research/tools/decide.js`
  recomputes the vote from a run's `journal.jsonl`.
- **Apply changes without reformatting the data:** `node research/tools/apply.js data/horses.js <patches.json> [--dry]`
  (also works on `data/locations.js`). Patch files: `research/confirm-round`, `research/gap-round`, `research/night-round`.
- **Audits:** `research/workflows/horse-text-audit.js` (+ `tools/build_text_patches.js`),
  `location-facts-audit.js`, `horse-photo-audit.js` (+ `tools/build_photo_patches.js`), `quirks-third-pass.js` and
  `horse-gap-research.js` (+ `tools/add_quirks.js`, `tools/build_gap_patches.js`, `tools/build_size_extras.js`).
- **Withers heights:** `research/tools/jrha_sweep.py` and `jrha_pdf_sweep.py`.
- **A new horse:** the `horse-researcher` agent (`.claude/agents/horse-researcher.md`), paste the entry into
  `data/horses.js` in generation order, add the line to `data/roster.js`, then two blind readers.
- **Lost working files:** `research/tools/recover.py` rebuilds files from a session transcript.

## Checks before merging anything

```
node research/race-check.js .          # PASS (add --runners 12 --width 20 for the small courses)
node research/silks-check.js .         # 148 of 150 read, nothing unused or dropped
node -e "const w={};for(const f of ['roster.js','horses.js','quirks.js','locations.js'])Function('window',require('fs').readFileSync('data/'+f,'utf8'))(w);console.log(w.HORSES.length,w.ROSTER.length,Object.keys(w.QUIRKS).length,w.LOCATIONS.length)"   # 153 153 152 23
python -m http.server 8765              # then open http://127.0.0.1:8765/ and look at the console
```
