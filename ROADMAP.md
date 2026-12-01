# Roadmap

> **Status (4 Oct 2026).** The roster is complete: **all 153 horses** are built (Almond Eye, Curren Bouquetd'or and
> Loves Only You joined in batch 18; Win Marilyn joined the official page in October 2026 and was added in
> November), and **Oi on Tokyo Daishoten day** is the fifth seasonal variant
> (23 locations). The build and running-style controls, `data/quirks.js` (318 verified quirks on 122 horses) and the
> anatomy review were merged into `main` on 3 Oct (PR #1). **Next is the owner's call:** tick fix options in
> [research/anatomy-review/ANATOMY-TODO.md](research/anatomy-review/ANATOMY-TODO.md) (124 verified items: 13 high,
> 45 medium, 66 low severity, plus 1 disputed); only the ticked fixes get implemented.

Where the low-poly horse goes next, in build order. Each **batch** adds the next horses in generation
order, a location or two, and one engine item. Horses come from the official character list at
<https://umamusume.jp/character/>; every entry models the **real racehorse** behind a character.

## Status after batch 19 (October 2026)

| Area | Done |
|---|---|
| Build and running style (B18–19) | **16 build controls** (`conf`): the earlier neck, crest, head, profile and ears (ear size now 0.7–1.4), plus **ear set** (close/wide) and **ear tilt** (pricked … lop), **chest depth** and **chest width** (the forelegs stand wider on a broad chest), **barrel**, **hindquarters** (wider quarters, thicker thighs, hind legs set wider), **withers**, **tuck-up**, **bone** (cannons and fetlocks), **hooves** (bigger feet grow back from the toe, so the IK still pins the toe) and **tail set**. The barrel's cross-sections are built once per horse and shared with the saddle, rug and rider, so tack follows the body. **9 running-style controls** (`run`): **head carriage** (very low and stretched like Oguri Cap … high-headed), **neck action**, **stride** (pitch ピッチ走法 … stride ストライド走法: a longer stride at the same speed and the same stance length, so it is extra airtime and the hooves stay planted), **knee action**, **hind drive**, **low posture**, **roll**, **ears** and **tail at speed**. The style shows a little at the walk and fully at racing speed. Measured: stance slip 0.00 mm at walk, trot, canter, gallop and race with every control at its extremes. Researched quirks live in `data/quirks.js` (build default < quirks < the horse's own `conf` / `run` < the panel) and show on the horse card as **Known for**. |
| Anatomy review (B18–19) | Eight critic agents (proportions, head and neck, trunk, forelimb, hindlimb, slow gaits, fast gaits, secondary motion and rider) reviewed the model from near-orthographic contact sheets and joint measurements; two skeptics checked every finding (is it true of real horses? is it really in the model?) and gap critics looked for what the first round missed. 265 agents in all. The result is a to-do list with fix options for the owner to choose from: **[research/anatomy-review/ANATOMY-TODO.md](research/anatomy-review/ANATOMY-TODO.md)**: 124 verified items (13 high, 45 medium, 66 low severity) and 1 disputed; the skeptics refuted none outright. Nothing in it has been fixed yet. |
| Engine | Horse profiles drive the whole model: coat, markings, size and hair length. A gait table holds the gallop (left or right lead), a new **walk** and a standing **graze** pose. Stride counts are recomputed for each horse and location, so the loop stays seamless and planted hooves have 0.00 mm slip (measured). Includes a location system, background horses, the side panel and the URL hash. |
| Hood patterns (B17) | A hood can carry a **pattern** over the crown in a second colour (`hoodColors.pattern`, `accent`): `stripes` running poll to nose, `hoops` round the head, `checks` (市松), a `centre` stripe, a `band` across the brow with bars round the eye holes, or an `x` across the face. Painted per face on the hood's own rows, like the silks. Eleven horses use one: Nice Nature, Durandal and Win Variation (stripes), Wonder Acute (stripes), Hishi Miracle (hoops), Furioso (checks), Kawakami Princess (centre), Air Messiah and Hokko Tarumae (band), Believe and Verxina (x). The fourth seasonal variant is **Nakayama for the Satsuki Sho** (`nakayama-satsuki`): a pale, hazy mid-April sky, fresh overseeded turf, cherries already in leaf, the classics' cloth with yellow numbers and a 0.8 crowd. Silks: hoops on the body now carry on round the sleeves when the notation names no sleeves (Kitasan Black's 「黒、茶三本輪」). |
| Race-day crowds (B16) | Racecourses now have their **crowd** (`crowd` 0..1, 0.4 by default): people pressed two deep against the outer rail, scattered across the apron, and two rows to every terrace step of the stand, all along its length. Each figure is a jacket in one of a few clothing colours over dark trousers, and a head, about 32 triangles, drawn as two instanced meshes. Derby day is the full crowd (`crowd: 1`); the wet Takarazuka Kinen a thin one. A **tail ribbon** (`gear.tailRibbon`), the red bow tied in the top of a kicker's tail, is drawn for Gold Ship. The third seasonal variant is **Kyoto for the Tenno Sho (Spring)** (`kyoto-tenno-spring`): a high Golden Week sun, the overseeded turf at its freshest, new-leaf trees round the lake (no blossom, no autumn colour) and a 0.6 crowd. |
| Reins and a quieter rider (B15) | **Reins** run from the bit rings to the jockey's hands (`gear.reins` colour, else the bridle's). Each end rides on its own node, a marker on the head and one at the rider's hands, and the strap between is skinned to both with the weight sliding along it, so it stays taut between them however the head nods (one extra draw call per ridden horse). The **rider now hangs from a pivot at the irons** and turns against about 70% of the back's pitch, so the upper body stays quieter over a horse that rocks under it. Each **arm** is its own node: the hands give and take along the rein as the head nods out and back (up to 6 cm about a slow running mean, so the rein keeps its length within about 3 cm at racing speed), and in race mode the riders **push** in the home straight, the hands pumping once a stride until past the post. **Puddles** (`wet.puddles`) lie on the dirt course and the apron of a soaked racecourse: flat glossy patches the colour of the grey sky. The second seasonal variant is **Tokyo on Derby day** (`tokyo-derby`): a bright, hazy early-summer afternoon with a higher, whiter sun, the overseeded turf at its greenest, trees in fresh leaf, Fuji faint with snow only near the top, and the Derby's white saddle cloths with black text and gold edging. Changing location now rebuilds the hero whenever its tack changes (a Derby cloth to a G1 cloth, not only cloth to no cloth). |
| Rain and seasonal variants (B14) | **Location variants:** `variantOf: 'hanshin'` takes an existing entry and merges the variant's fields over it (objects key by key; arrays, colours and `null` replace), so a season or a race day reuses the course, stand and backdrop and changes only the light, colours and weather. **Rain** (`rain` { intensity, slantDeg }): fine streaks in a box that rides with the horse, a whole number of box lengths per scenery period and box heights per loop, so the loop stays seamless. Each streak is the path its drop sweeps in a 35 ms exposure as seen from the camera, so it falls nearly straight at a walk and rakes back past the horse at racing speed; wind slants it across the course. On a soaked course the hooves throw dark clods instead of dust. The first variant is **Hanshin for the Takarazuka Kinen in the rainy season** (梅雨): a flat grey overcast with soft, almost shadowless light, fog that swallows the Rokko hills, deep-green summer noshiba, dark wet dirt and the standard G1 cloth. Silks: hoops named after the sleeves now run across the sleeves too (「青、赤袖、白三本輪」). |
| Race mode (B13) | On a racecourse the **Field** button runs a race: the hero against the **roster racehorses foaled closest to it**, each in its own coat, gear, silks and cap, numbered round the hero's own number. The field is the course's full gate (`facts.maxRunners`: 18 on JRA turf, 16 at Oi, 14 at Kawasaki, Funabashi and Saga, 12 at Kanazawa; 18 where it is not known), with as many stalls in the gate and the bracket colours of a field that size; a hero whose signature number is higher than the course has wears the course's highest. A race is a ~52 s story told in metres behind a virtual leader. The field breaks from an 18-stall **starting gate** (it stays on the ground and slides away behind), settles into **running-style order** (逃げ in front, 先行, 差し, 追込 at the back, with a 30% chance of a horse's secondary style) in lanes off the inner rail, then fans out across the course off the home turn while the finishing order is decided (front-runners fade, closers kick; seeded per race). The leader passes the **winning post** (ゴール板) and the next race starts. The story is only where each runner wants to be: the **runners are solid** (an ellipse 3.5 m by 0.9 m each; the model is 3.46 m by 0.70 m), so the race is played step by step with bodies that cannot pass through each other. A runner steers for its story spot at a limited speed, brakes before it touches another, gives way to one alongside (easing back to cross behind it, or going on to cross in front) and pulls out to pass one in its way; the lanes keep the order the field left the gate in and the fan keeps the order of the lanes, so nobody is asked to cross a runner it is alongside. `research/race-check.js` measures it and fails if it breaks: over 447 races (every roster horse as the hero, three races each) no two bodies overlap (before: about 0.14 overlapping pairs in every frame, up to a full body width deep), the hero is never off its story spot for more than about 3 s, and nobody runs abreast outside it in the back straight. Every runner's gait phase follows the ground it covers, so hooves stay planted while it gains or drops back, and it turns along its path. The camera side is kept clear: the hero sits just outside its row, runners from stalls outside the hero's keep clear of that row (in front of it or behind), and the hero comes wide in the straight (a front-runner keeps its line). The race clock waits while the field is away (another gait). A line under the hint shows the hero's place and the leader, then the result. The field shows at the race and gallop gaits (the story slows with the gait); the hash stores it as `race=1`. The gate is JRA's JSS40 as photographed: white posts, grey padded stalls, a green truss with yellow number plates (stall 1 on the inner rail) and the course's name on a white sign band, in two sections of 10 and 8. 18 horses with riders draw in about 115 calls. |
| Limb ranges (B13) | The **front legs** looked wrong at speed: the swing path was a cubic Hermite carrying the ground's speed at both ends, which overshoots by 0.1 × the stride, so at racing speed the forefoot was flung half a metre past its landing spot and the IK pushed the elbow out in front of the chest (humerus +49° forward) or up level with the point of shoulder. The swing now spends the ground's speed in short windows at each end (`flick` after lift-off, `retract` before landing, per gait), and in the swing the **humerus keeps to −76°…+2°** and the **femur to 0°…76°**: past a limit the bone stops and the knee or hock bends to reach instead (the same pose at the limit, so nothing jumps). The race gait's fore lift is a little lower (forearm at most 65° forward). Stance slip is unchanged at 0.00 mm. |
| Jockey (B12) | A low-poly **jockey in the owner's silks** rides on racecourses: crouched over the withers in short irons, hands at the crest, white breeches and black boots, goggles and a cap in the colour of the gate bracket (枠; an 18-runner field is assumed). The silks are **parsed from the JRA notation** in `silks.desc` (「黄、青一本輪、袖青」): the body colour, the body pattern (hoops 一本輪/二本輪/三本輪, band 一文字, chevrons 山形, sash 襷, cross-sash 十字襷, stripes 縦縞, checks 元禄/格子, sawtooth yoke 鋸歯形, spots 玉霰/銭形, stars 星散 (B13), diamonds 菱, ring 蛇目) and the sleeves (X袖, 袖X一本輪, 袖X縦縞, 段). Colour words snap to the researched `silks.colors`. Patterns are painted per face on a subdivided torso, so they need no texture. On the training hill a work rider in a dark vest and a blue jockey's helmet rides the hero and the work partner. The rider is carried by the spine bone and merged into the horse's single skinned mesh. A **Rider** toggle in the panel. |
| Snow (B11) | `builder: 'snow'`: a trampled track through fetlock-deep snow with sunlit and blue-shaded drifts, mud and hay where the horses dig, half-buried board fences, bare birches (twig crowns), firs with snow on their tiers, barns with snow on the roofs (`buildings`), and snow caps on the far ranges above `snowline`. **Winter rugs** (`rug`, 馬着): a draped blanket with a binding and belly straps, on the hero and the turned-out horses. **Breath** (`breath`): a puff from the nostrils at each exhale, once per stride at a canter or gallop (locomotor-respiratory coupling) and about every 2.5 s at a walk. **Falling snow** (`snow.falling`) is supported but the researched morning is clear. Cloths (rug, saddle cloth) are now **draped**: each cross-section of the barrel is clipped to the cloth's band and resampled, so hems run straight instead of zig-zagging across faces. |
| Slopes (B10) | **Sloped straights**: a height along the direction of travel. `slope` (a training hill) is a climb that never ends: each period of the strip rises by the same amount, the copies are drawn one rise higher each and the world sinks as it scrolls, with the real course's sections squeezed into one period. A racecourse's `facts.straightProfile` becomes a closed bump: the home straight's profile over 70% of the period, easing back down over the rest, so Tokyo, Nakayama, Hanshin, Chukyo and Morioka now have their final hills. The grade is smoothed so the pitch never jumps; the horse (and any companion) pitches with the ground, and the hooves stay on it (toes 1–3 mm above the slope, about 5 mm of slip on a 4.5% grade). **Training hill** builder: a wood-chip course between rails, churned lanes, verges, banks and woods, timing posts, light poles and an observation tower; training saddle cloths carry the horse's name and no number (`saddleCloth.numbered: false`). |
| Rigid-skin merge (B10, ahead of B11) | Each horse is now one SkinnedMesh for everything but its eyes and saddle cloth: every rigid part (limbs, hooves, head, ears, mane blades, tail, gear) is baked in and weighted 100% to its own node, and the nodes keep animating as before. About 60 draw calls per horse became 3; the paddock's 18 horses draw in about 100 calls for the whole scene. |
| Hooves (B10) | Fore hooves are rounder and wider than the hind ones; racehorses carry aluminium racing plates, a silver U on the sole that shows when the foot flips up. |
| Beach (B9) | `builder: 'beach'`: the sea on one side of the horse (`sea.waterlineZ`), a foam line, a band of wet sand, dry sand with wind ripples rising to grassy dunes and a black-pine windbreak; driftwood, rocks and tetrapods as props. The surf moves: three waves a loop rush up the wet sand as foam sheets with bright ragged lips and drain back, and breaker lines roll in further out, a whole number of times per loop so it stays seamless. The biggest waves wash round the hooves. **Kick-up variants** per hoof and surface: dust off dry sand, small dark clods off wet sand, white splashes when the swash is under the hoof. **Hoof prints** (`prints: true`): each hoof's last 14 touchdowns, carried back with the ground and fading, water-filled so they catch the sky. |
| Path mode (B8) | `path` { straightM, radiusM, laneWidthM, dir }: the horse walks a closed stadium-shaped ring instead of a straight. The location is still authored as a straight strip (x along the path, z across it) and bent round the ring at build time: ground rows, rails, terraces and trees follow the curve, boards stretch on the outside of the bends, and items flagged `world` stand in ring coordinates (the centre lawn, the screen, buildings). The hero stays at the origin while the ring turns under it, with the sky, far scenery and sun turning too. Planted hooves stay fixed in the ring through the bends: the stance toe is carried through the path frame at touchdown, and the limb tilts sideways so the toe, not just the fetlock, lands on its spot (worst slip on the paddock's 11.4 m bends: 6 mm at the walk, 2 mm at the canter; 0.00 mm on the straights). The rest of the field walks the ring in number order (馬番順) with the location's saddle cloth and their own numbers. |
| Conformation (B6–B7) | Per-horse `conf` { neck, crest, head, profile, ears }: the neck stretches along its own axis (bones, mane, poll and head follow), the crest rises in the middle of the neck, the head scales about the poll with everything mounted on it. **B7:** `profile` bends the top line of the face from dished (−1, the Arabian face: Darley Arabian) through straight to Roman (+1, the Barb's ram head: Godolphin Barb), and the hood and bridle follow it; `ears` scales the ears. A gentle default comes from `size.build`. Every horse's neck is 10% longer (`NECK_BASE`), closer to a real Thoroughbred's. Neck, Crest, Head, Profile and Ears sliders in the panel. |
| Race tack (B5) | On racecourses: a **saddle cloth** (ゼッケン) in the colours of the location's signature race (`saddleCloth`: JRA G1 紫紺 with white text, the classics with yellow text, NAR graded races as at Oi) with the horse's katakana name and its number in its signature win (`saddleNumber`), over a black racing saddle on a dark pad, a cream girth and black overgirth, irons run up. Cloth and saddle are skinned to the body's own skeleton, so they stay glued to the back. |
| Trot and canter (B5, ahead of B6) | A two-beat diagonal **trot** (2.6 m strides at 0.72 s, diagonal pairs landing together, a steady head) and a three-beat **canter** with a lead (3.0 m at 0.6 s, the diagonal pair together, a rocking pitch). Both measured at 0.00 mm stance slip. |
| Grazing (B5) | The grazing pose now reaches the grass (muzzle ~8 cm off the ground, measured) and the mane falls to one side. |
| Gear (B4) | Drawn from each horse's `gear`: a **hood (メンコ)** shell with eye holes, coloured trim and ear covers that move with the ears (`hoodColors`; `ears: false` for a hood with bare ears; since B7 its lower edge and trim follow the head's own rows, so they run straight down the cheek), **blinker** cups, a sheepskin **shadow roll**, the **bit-lifter (ハミ吊り)**, a **bridle** (headpiece, browband, noseband, cheekpieces, bit rings; `bridle`, `browband`, `noseband` colours), a **poll pompom** and **leg bandages**. All head gear is merged into one mesh. A Gear toggle in the panel. |
| Night racing (B4) | `time.night`: floodlights become the key and fill light (`floodlights` colour, intensity), a dark sky, lit windows in the skyline, glowing screen and stand glass, floodlight masts with glowing lamp banks on both sides, light HUD text. `dirtOnly`: one dirt course with the infield inside its rail. |
| Race gallop (B3) | A **race** gait at racing speed (~16 m/s): 7 m strides at 0.43 s, duty factor 0.2, a long suspension with all four legs gathered under the body. The body runs lower with more bound and lumbosacral flexion, 18° of scapular swing, and the hock opens up to 40° past rest at push-off (`hockPush`) so the hoof stays planted far behind the hip. Racecourses use it by default; the bar has Walk / Gallop / Race. Stance slip is still 0.00 mm for every horse size. |
| Forelimbs (B2) | Deeper, broader brisket so the elbow and forearm tuck into the chest instead of hanging off a rounded barrel; a broad flat shoulder blade, a triceps mass and a muscular forearm top; at the gallop the forefoot flips up into a hook behind the knee (deeper fetlock curl, higher fore lift). |
| Colour | All 8 JBIS registry coats (鹿毛 … 白毛), pickers for coat, mane/tail and lower legs, 10 face markings, white height per leg, and Reset. **Greys (B2):** greyness slider with a slow-greying curve, **dapples** (cellular noise painted on 16× subdivided coplanar faces, strongest at mid grey, with their own slider), lighter faces and dark lower legs on young greys, and a separate `coat.tail` colour. |
| Parts | Mane and tail length, height (uniform scale) and weight (bulk of trunk, neck and upper limbs). |
| Horses | **153 of 153**, the whole roster, from Byerley Turk (c.1680) to Forever Young (2021), with Win Marilyn (2017) added in November 2026. 135 carry their verified number (馬番) in their signature win (Haru Urara's is from her famous 2004 race with Yutaka Take). |
| Locations | **Hidaka stud farm** (walk, with a companion and grazing horses), **Countryside trail** (the original scene), and the JRA G1 courses **Tokyo**, **Nakayama**, **Kyoto** (infield lake), **Hanshin** (cherry blossom: `blossom` colours flowering broadleaf trees only) and **Chukyo** (B3); the NAR tracks **Oi** (B4), **Kawasaki** and **Funabashi** (B5) at night, **Urawa** at twilight and **Morioka** at night with the turf course inside the dirt (`innerTurf`, B6), **Kanazawa** in low November sun and **Saga** at night (B7); the **Tokyo Racecourse paddock** on Derby day, walked in path mode with the rest of the field (B8); a **beach at dawn** modelled on Kujukuri, the sun rising out of the Pacific behind the horse (B9); the **Ritto hill gallop** (坂路), an endless climb up the wood chips (B10); a **snowy Hidaka farm** on a clear February morning (B11); **Hanshin in the rain** for the Takarazuka Kinen, the first seasonal variant (B14). |
| Research | Two reusable agent templates in `.claude/agents/`, run for every horse and track since batch 2 (8–10 agents in parallel, about 3–9 minutes each). |

## Order of work

Each batch runs in this order:
1. Research (agents in parallel).
2. Engine item.
3. Data entry.
4. Visual check.
5. Commit.

Engine items are placed before the first horse that needs them.

| Batch | Horses (roster #, generation) | Locations | Engine item |
|---|---|---|---|
| ✅ 1 | #1–11 · c.1680–1982 · Byerley Turk, Darley Arabian, Godolphin Barb, Saint Lite, Speed Symboli, Haiseiko, Maruzensky, Katsuragi Ace, Mr. C.B., Symboli Rudolf, Sirius Symboli | Hidaka, Countryside, Tokyo, Nakayama | Profiles, gaits, locations, UI |
| ✅ 2 | #12–19 · 1983–85 · Mejiro Ramonu, Gold City, Inari One, Tamamo Cross, Bamboo Memory, Mejiro Ardan, Oguri Cap, Sakura Chiyono O | Kyoto (big infield pond + Benten island), Hanshin (cherry trees, Rokko mountains) | **Grey coats**: dapple pattern, darker heads and legs on young greys (Oguri Cap, Tamamo Cross); forelimb and chest rework |
| ✅ 3 | #20–27 · 1985–87 · Super Creek, Yaeno Muteki, Daiichi Ruby, Daitaku Helios, Ikuno Dictus, Ines Fujin, Mejiro McQueen, Mejiro Palmer | Chukyo (Pegasus and Twin Hat stands) | **Race-speed gallop** (see Anatomy 1) |
| ✅ 4 | #28–35 · 1987–89 · Mejiro Ryan, K.S.Miracle, Nice Nature, Tokai Teio, Twin Turbo, Yamanin Zephyr, Matikanetannhauser, Mihono Bourbon | Oi (night racing: floodlights, white sand, dirt-only layout) | **Gear rendering** from `gear`: hood/メンコ, blinkers, bit-lifter, bridle (reins wait for the jockey, B12) |
| ✅ 5 | #36–43 · 1989–90 · Nishino Flower, Rice Shower, Sakura Bakushin O, Biwa Hayahide, Narita Taishin, North Flight, Royce and Royce, Sakura Chitose O | Kawasaki (72 m screen), Funabashi (both at night) | Saddle and saddle cloth (the shadow roll came with B4's gear) |
| ✅ 6 | #44–51 · 1990–92 · Winning Ticket, Yukino Bijin, Biko Pegasus, Hishi Amazon, Narita Brian, Sakura Laurel, Samson Big, Fuji Kiseki | Urawa, Morioka (Mt Iwate, NAR's only turf course) | Trot and canter gaits (done in B5); conformation started early |
| ✅ 7 | #52–59 · 1992–94 · Genuine, Hishi Akebono, Marvelous Sunday, Mayano Top Gun, Air Groove, Bubble Gum Fellow, Shinko Windy, Matikanefukukitaru | Kanazawa (tiled-roof screen), Saga (both JpnI only in JBC years) | Head profile and ear size (conformation); cleaner hood edges |
| ✅ 8 | #60–67 · 1994–95 · Mejiro Bright, Mejiro Dober, Seeking the Pearl, Silence Suzuka, Stay Gold, Taiki Shuttle, El Condor Pasa, Grass Wonder | Tokyo Racecourse paddock (walking the parade ring) | Path mode (curved walking paths) |
| ✅ 9 | #68–75 · 1995–96 · King Halo, Phalaenopsis, Seiun Sky, Special Week, Tsurumaru Tsuyoshi, Admire Vega, Haru Urara, Meisho Doto | Beach at dawn (Kujukuri) | Sand builder, surf, splash / clods / dust variants, hoof prints |
| ✅ 10 | #76–83 · 1996–98 · Narita Top Road, T.M. Opera O, Agnes Digital, Air Shakur, Tap Dance City, Agnes Tachyon, Believe, Calstone Light O | Ritto hill gallop (坂路) | Sloped straights (and the racecourses' final hills); fore/hind hoof shapes and racing plates |
| ✅ 11 | #84–91 · 1998–99 · Dantsu Flame, Jungle Pocket, Manhattan Cafe, Durandal, Fine Motion, Hishi Miracle, No Reason, Symboli Kris S | Snowy Hokkaido field | Snow builder, winter rugs, breath, draped cloths (rigid-skin merge done early in B10) |
| ✅ 12 | #92–99 · 1999–2002 · Tanino Gimlet, Admire Groove, Neo Universe, Still in Love, Zenno Rob Roy, Sweep Tosho, Air Messiah, Cesario | — | Jockey in the owner's silks (勝負服, parsed from `silks.desc`) |
| ✅ 13 | #100–107 · 2002–04 · Daring Heart, Rhein Kraft, Fusaichi Pandora, Kawakami Princess, Aston Machan, Daiwa Scarlet, Dream Journey, Furioso | — | **Race mode** (a field of roster horses by running style, gate start, winning post); limb ranges in the swing |
| ✅ 14 | #108–115 · 2004–06 · Vodka, Casino Drive, Espoir City, Smart Falcon, Buena Vista, Nakayama Festa, Red Desire, Tosen Jordan | Hanshin in the rain (Takarazuka Kinen, 梅雨) | Location variants (`variantOf`); rain; clods off a wet course |
| ✅ 15 | #116–123 · 2006–08 · Transcend, Wonder Acute, Curren Chan, Eishin Flash, Rose Kingdom, Rulership, Victoire Pisa, Orfevre | Tokyo on Derby day | Reins; the rider steadied at the irons |
| ✅ 16 | #124–131 · 2008–10 · Win Variation, Fenomeno, Gentildonna, Gold Ship, Hokko Tarumae, Verxina, Copano Rickey, Epiphaneia | Kyoto for the Tenno Sho (Spring) | Race-day crowds on the apron and the stand; tail ribbons |
| ✅ 17 | #132–139 · 2010–13 · Logotype, Sounds of Earth, Cheval Grand, Duramente, Kitasan Black, Satono Crown, Satono Diamond, Vivlos | Nakayama for the Satsuki Sho | Hood patterns (stripes, hoops, checks, centre, band, x) |
| ✅ 18 | #140–147 · 2014–16 · Kiseki, Almond Eye, Blast Onepiece, Lucky Lilac, Chrono Genesis, Curren Bouquetd'or, Gran Alegria, Loves Only You | Oi on Tokyo Daishoten day (a low winter sun in daylight; the last races under the lights) | Smooth gait changes; **build and running-style controls**; **anatomy review** (to-do list, no fixes yet) |
| ✅ 19 | #148–152 · 2016–21 · Marche Lorraine, Daring Tact, Efforia, Titleholder, Forever Young | — | **Quirk research** over the whole roster (`data/quirks.js`) |
| ✅ 20 | #150 · 2017 · Win Marilyn (on the official page since 24 Oct 2026) | — | **Solid runners** in race mode (no more running through each other); the **browser-confirm round** (every research uncertainty re-checked in a real browser) and **gap research** (withers heights, bridle colours, quirks) |
| 21 | Re-check the official list for new characters | — | Fixes chosen by the owner from ANATOMY-TODO.md |

Before every batch, re-read the official list. New characters are added over time, and they slot into the roster by foaling year.

## Locations

### JRA G1 courses (5): build all
| Venue | Hand | Straight (turf/dirt) | Signature | Status |
|---|---|---|---|---|
| Tokyo 東京 | L | 525.9 / 501.6 m | Fuji View Stand, Mt Fuji, 66 m Turf Vision | ✅ |
| Nakayama 中山 | R | 310 / 308 m | 2.2 m final hill, steeplechase hedge and brush jumps | ✅ |
| Kyoto 京都 | R | 403.7 (outer) / 329.1 m | Infield lake with Benten island, 淀の坂 at the 3rd corner | ✅ |
| Hanshin 阪神 | R | 473.6 (outer) / 352.7 m | Cherry blossom for the Oka Sho, final hill, Rokko mountains | ✅ |
| Chukyo 中京 | L | 412.5 / 410.7 m | Pegasus and Twin Hat stands, hill at the start of the straight | ✅ |

### NAR JpnI venues (7)
- Run JpnI races every year:
  - ✅ Oi 大井: night "Twinkle" racing on white sand (B4).
  - ✅ Kawasaki 川崎 (B5, at night)
  - ✅ Funabashi 船橋 (B5, at night)
  - ✅ Urawa 浦和: JpnI since the 2024 dirt reform (B6, at twilight).
  - ✅ Morioka 盛岡 (B6, at night): the dirt course is outside the turf course (`innerTurf`).
- JpnI only in JBC host years: ✅ Kanazawa 金沢 (B7, November afternoon) and ✅ Saga 佐賀 (B7, at night).
- The track builder needs a **dirt-only layout** and night lighting before Oi.

### Strolling and generic locations
| Location | Status |
|---|---|
| Hidaka stud farm | ✅ |
| Countryside trail | ✅ |
| Racecourse paddock (Tokyo, B8) | ✅ |
| Beach at dawn (Kujukuri, B9) | ✅ |
| Training-centre hill (Ritto 坂路, B10) | ✅ |
| Snowy field (Hidaka in February, B11) | ✅ |

Each strolling location gets 1–3 **background horses**: generic coats, either walking beside the hero or grazing in a field.

### Seasonal variants (from B14)
| Variant | Status |
|---|---|
| Hanshin in the rainy season, Takarazuka Kinen (B14) | ✅ |
| Tokyo on Derby day (B15) | ✅ |
| Kyoto in spring, Tenno Sho (Spring) (B16) | ✅ |
| Nakayama in spring, Satsuki Sho (B17) | ✅ |

## Anatomical accuracy (ordered by visual payoff)
**The full, verified list is now [research/anatomy-review/ANATOMY-TODO.md](research/anatomy-review/ANATOMY-TODO.md)**: every
finding with what the model does, what a real horse does (with references), where it lives in the code and 1–3 fix
options to choose from. The reference material it was made from (contact sheets of every gait, joint measurements)
is in `research/anatomy-review/`; re-render it after any anatomy change and run the review again. The older list below
is kept for history.

1. ✅ **Race-speed gallop** (B3; the old gallop stays as the "Gallop" button). The old gallop has 2.6 m strides at 0.42 s, about 6 m/s, which is a canter pace. A racing Thoroughbred runs about 16–17 m/s:
   - stride 6.5–7.5 m, about 2.3 strides/s;
   - duty factor about 0.2–0.25 per limb;
   - longer suspension;
   - more scapular swing and more lumbosacral flexion.

   The legs need more reach (lower body, about 18° scapular swing). Race tracks switch to this gait.
2. **Lead changes.** The lead is already set per location (the outside lead on the home straight). Animate flying changes in race mode.
3. ~~Trot and canter~~ (done in B5); blended transitions between gaits are still to do.
4. **Conformation parameters** per horse (neck length, crest and head size done in B6; head profile and ear size in B7; the rest to do):
   - neck length and crest (Godolphin's high crest);
   - head profile (straight, dished, Roman);
   - ear size;
   - croup slope;
   - pastern angle.
5. ~~**Hooves.** Front hooves rounder and larger than hind; aluminium racing plates.~~ (done in B10)
6. **Muscle landmarks**: shoulder, forearm, gaskin, point of hip, point of buttock. Use the girth and cannon measurements when the data has them (Haiseiko: 188 cm chest, 21.5 cm cannon).
7. **Breathing locked to the stride** at the gallop (1:1 nostril flare and flank). The breath puffs in cold air follow it since B11; the flare and flank movement are still to do.
8. **Neck skinning.** Add a neck bone or spread the weights; the grazing pose pinches the throat.
9. Eye detail (brow, sclera); chestnuts and ergots.

**Validation:**
- Compare frames side by side with Muybridge's photo sequences.
- Proportion checks: body length ≈ height at the withers, leg length ≈ body depth.
- The slip and reach test below.

## Colour customization (next)
- ~~Dapples~~ (done in B2); roan and flea-bitten (age-greying) patterns.
- Flaxen mane toggle (today: a `coat.mane` hex, as on Gold City).
- Lighter muzzle and flank (soft-tan) for 青鹿毛.
- Share a customized horse through the URL hash; today the hash stores the horse, location and gait, not the overrides.
- `recolor()` without rebuilding the geometry.

## Part customization
**Done in B18–19:** ear set and tilt, chest depth and width, barrel, hindquarters, withers, tuck-up, bone, hooves, tail
set, and the nine running-style controls (see the status table). **Next**, in order:
- Body and leg length (`bodyLength`, `legLength`): they move the leg roots, so the gait's stance centres must move
  with them.
- Croup slope and pastern angle (the IK reads the pastern angle, so it has to be per horse).
- Quirks that fit no control yet: they are listed in `research/quirks/` under "candidates for new parameters"
  (for example running with the tongue out, head tossing, drifting off a straight line).
- Mane styles (pulled, long, braided) and forelock.

The earlier plan, for history:
1. ~~Gear~~ (done in B4). It was recorded in the data as:
   - hood (メンコ): Haiseiko, Katsuragi Ace;
   - shadow roll: Narita Brian, B6;
   - blinkers;
   - bit-lifter (ハミ吊り): Mr. C.B.;
   - pompom: Maruzensky.
2. Bridle, reins, saddle, saddle cloth with a race number, leg bandages.
3. Mane styles (pulled, long, braided), forelock, tail set.
4. Jockey wearing the owner's silks (勝負服).

## Race mode
- ~~A field of horses whose positions follow their real running styles (逃げ 先行 差し 追込, already in the data).~~ Done in B13 (the Field button).
- ~~Gate start.~~ Done in B13; the gate stays on the ground as the field breaks.
- ~~Runners that pass through each other out of the gate and off the home turn.~~ Fixed (November 2026): the runners are solid and the race is played with collisions; check it with `node research/race-check.js .`.
- ~~Elevation from `facts.straightProfile`.~~ The final hills came in B10; the field rides them too.
- Real course geometry: the turns (path mode on a racecourse, with the stands only on the home straight).
- Lead changes: a flying change off the home turn, for the hero and the field.
- The race is told on one long straight; the clock is a story, not the real race distance.
- Prerequisite: the rigid-skin merge (done in B10).

## Performance
- ~~**Rigid-skin merge.**~~ Done in B10: each horse is one skinned mesh plus its eyes and saddle cloth (3 draw calls, was about 60). Grazer copies could still share one skeleton.
- Props are already static instanced strips that only slide each frame, so they cost no per-frame CPU.

## Research workflow (one agent per horse / per location)
- **No personal information in requests.** Agents must never put the user's email (or anything personal) in a request, URL or header; a client that needs a User-Agent uses a generic one (`low-poly-horse-research/1.0`). Both templates say so since B15.
- **Run the agents without Playwright.** The browser is shared, so parallel agents navigate each other's pages; they read photos by calling WebFetch on the image URL instead.
- **Agent templates:**
  - `.claude/agents/horse-researcher.md` returns one `HORSES` entry.
  - `.claude/agents/location-researcher.md` returns one `LOCATIONS` entry.
  - Both run on Sonnet. In the smoke tests a horse took about 1 minute and a track about 35 seconds.
- **Quirks** (since B19): the horse-researcher template now also returns documented build and running-style quirks as
  `conf`, `run` and `knownFor` (every value with a source). For the whole roster at once, the **quirk-research
  workflow** splits the 153 horses into 12 groups, one researcher each, then a skeptic re-reads every cited page; what
  survives is written to `data/quirks.js`, with the evidence in `research/quirks/`.
- **Per batch:**
  1. Read the official list again and take the next 8 names from `data/roster.js`.
  2. Start 8 horse-researcher agents and 1–2 location-researcher agents **in one message**. The prompt is just the subject:
     - `Mejiro Ramonu / メジロラモーヌ / 1983`
     - `track: Kyoto Racecourse / 京都競馬場`
  3. Review each result's `uncertain` list, then paste the entries into `data/horses.js` / `data/locations.js`.
  4. Take a screenshot of each new entry and run the checks below.
- If a session doesn't list the custom agent types (they load at start-up), use a general-purpose agent with `Read .claude/agents/<name>.md and follow it. <subject>`.
- **Blender is not part of this pipeline;** the scene is procedural Three.js. If Blender is ever used (for example, reference renders), configure it for **GPU only**: Cycles device = GPU (OptiX/CUDA/HIP) with the CPU devices unticked.

## Checks for every batch
- **No slip and no IK clamping.** In the console, for each leg `id`, step `__horse.setPhase(p)` through the loop. During stance, `__horse.toeWorld(id).x + p * W` must stay constant (measured 0.00 mm at walk and gallop for scale 0.93–1.05) and `toeWorld(id).y` must stay ≈ 0.
- **Seamless loop.** `__horse.strides` is a whole number for every horse, gait and location.
- **Console** is clean.
- **Phone width.** At 375 px there's no horizontal scroll.
- **Visual.** A side and a 3/4 screenshot of each new horse and location.

## To-do: open research uncertainties
Every item below is flagged in an entry's `uncertain` list in `data/horses.js` or `data/locations.js`.
When a primary source settles a value, fix it, remove it from `uncertain` and tick the box. Primary sources:
JBIS, a JRA 顕彰馬 page, a netkeiba or keibabook race table, or a dated photo.

In the browser-confirm round of October–November 2026 the research items below were re-checked: browser agents looked at photos and registry pages, and a skeptic, a blind reader and a tie-breaker then checked every proposed change before it reached the data.
Ticked items say what settled them; a "Settled:" line under an open item lists the points that are done.

### Horses (batch 1)
- [ ] **Byerley Turk.**
  - Foaling year: c.1679 or c.1680?
  - Height and size are not documented anywhere.
  - Unverified: the 1690 Down Royal "Silver Bell" win.
- [ ] **Darley Arabian.**
  - How high the white goes on LF, LH and RH. The 1703 letter says only "white upon them". Check the Wootton portrait at Aldby.
  - Blaze width: one secondary source says narrow. The data uses the letter's "something of the largest".
- [ ] **Godolphin Barb.**
  - Foaling year: c.1724, ±1–2 years.
  - Face: none recorded, but not checked against the Wootton and Morier portraits.
  - The size of the tiny white patch inside the LH hoof.
- [ ] **Saint Lite.**
  - 500 kg is an estimate; no race weights exist from 1941.
  - Owner 加藤雄策's silks (青、黄袖、赤二本輪) come only from secondary summaries.
  - Settled: the small star and the clean legs, from the JRA hall-of-fame portrait and a Commons photo.
- [ ] **Speed Symboli.**
  - Face: none, or a tiny star? One check saw a small star in the JRA hall-of-fame photos.
  - LF height: coronet, or pastern as one check read.
  - The peak weight in the mid-460s is weakly sourced.
  - Did 和田共弘's silks have the red sleeve hoop?
  - Settled: both hinds are white to the pastern, from the JRA hall-of-fame portrait and race photos and a JRA-VAN colour photo.
- [ ] **Haiseiko.**
  - Race-day weights: only "500 kg+" at his debut and an unverified 516 kg.
  - The official registry wording of the silks (white, purple sleeves).
- [ ] **Maruzensky.**
  - Race weights come only from the Japanese Wikipedia table; keibabook and netkeiba have no weights for 1976–77.
  - Race-day bandaging. Front bandages are confirmed only at the retirement gallop.
- [ ] **Katsuragi Ace.**
  - The 1984 Arima menko pattern matching the silks is marked 要出典 (citation needed).
  - Settled: neither hind is white either, so he has no leg white (netkeiba photos).
- [ ] **Mr. C.B.** Which hind leg is white. The re-check moved the white from LH to RH (pastern), read from two right-side photos with low-medium confidence; no text names the side.
- [ ] **Symboli Rudolf.**
  - Which way the crescent (三日月) star points.
  - Settled: the LH white reaches the fetlock (JRA hall-of-fame portrait and a 1985 head-on photo; all three re-checks read fetlock).
- [x] **Sirius Symboli.** Settled: the white hind is the RH (pastern) and the star is a plain star (netkeiba photos); the owner is 和田共弘 (JBIS) and the silks are 緑、白襷 with plain green sleeves, no red hoop (Commons silks image).
- [ ] **Withers height (体高)** is undocumented for all of them except Saint Lite (166 cm) and Haiseiko (171 cm). The engine uses its default for the rest.

### Horses (batch 2)
JBIS returned 403 for every batch-2 horse, so the registry colours come from netkeiba and Japanese Wikipedia. In the browser-confirm round JBIS opened in a real browser and confirmed Gold City's 栗毛.
- [x] **Mejiro Ramonu.** Settled: a star and stripe, and white only on LF (pastern) and LH (sock), from the JRA hall-of-fame portrait and a Commons photo.
- [ ] **Gold City.** Face width: the re-check made the stripe a blaze, about a third of the face wide, from one unhooded 1989 photo. LH height: fetlock, or pastern as one check read. The sides of the four whites are medium confidence. Hood trim: one check saw pale blue-grey edging round the eye cups of the white hood.
  - Settled: the whites are not all fetlock-high: LF stocking, RF pastern, RH sock, from several netkeiba photos.
- [x] **Inari One.** Settled: the LH coronet is his only leg white and there is no face marking (netkeiba photos); the hood's eye openings are flat, so no blinker cups (a netkeiba race photo).
- [ ] **Tamamo Cross.** Mane and tail colours from photos; is there a face marking under the hood?
  - Settled: greyness about 0.35 in spring 1988 and 0.5 by the Arima, from netkeiba and JRA hall-of-fame photos.
- [ ] **Bamboo Memory.** RF height: sock, or stocking as one check read.
  - Settled: the blaze (a netkeiba stud photo), socks on all four legs (netkeiba photos from both sides and the front), and the silks wording (a netkeiba paddock photo).
- [x] **Mejiro Ardan.** Settled: a small star, both hinds white to the pastern and clean forelegs, from several netkeiba photos.
- [x] **Oguri Cap.** Settled: no face or leg white and a charcoal mane (JRA hall-of-fame photos); three re-checks put the 1988–89 greyness at 0.3 (it was 0.35).
- [x] **Sakura Chiyono O.** Settled: no face or leg white (netkeiba photos); the white noseband is a flat leather one, not a shadow roll (a netkeiba photo).

### Horses (batch 3)
- [x] **Super Creek.** Settled: a small star with a small snip (Commons and uma-furusato stud photos); the only leg white is the LH pastern (a JRA-VAN race photo and stud photos); the silks match the JRA-VAN registry image.
- [x] **Yaeno Muteki.** Settled: the star-stripe-snip and four socks, the hinds a little higher, from the JRA-VAN memorial photo and uma-furusato stud photos.
- [ ] **Daiichi Ruby.** Face: no white seen, but not confirmed.
  - Settled: no leg white (netkeiba photos); the owner is 辻本春雄 (JBIS); the silks match the JRA-VAN registry image.
- [ ] **Daitaku Helios.** Silks: the JRA-VAN silks image draws the yellow band across the sleeves too, but the data has plain blue sleeves (青、黄一文字).
  - Settled: no leg white, and the hood has no blinker cups, from the JRA-VAN photo of the 1992 Mile CS.
- [x] **Ikuno Dictus.** Settled: the LF coronet is his only leg white, and the stripe does end in a snip (star-stripe-snip), from an uma-furusato stud photo of his head.
- [ ] **Ines Fujin.** The star (en.wikipedia only) was always under his hood; the LF coronet comes from photo angles.
- [ ] **Mejiro McQueen.** Greyness, dapple strength, and mane and tail colours from photos (greying from near black in 1990 to a dappled mid-dark grey by 1993).
- [ ] **Mejiro Palmer.** The RH (no white) rests on one small old photo.
  - Settled: the star-stripe, the LF coronet and the LH pastern, from uma-furusato stud photos.

### Horses (batch 4)
- [ ] **Mejiro Ryan.** The leg whites come from one side-on photo (left and right may be swapped); one check read both fores to the fetlock and both hinds as socks.
  - Settled: the face is a star-stripe-snip, from an uma-furusato stud photo of his head.
- [ ] **K.S.Miracle.** Face hidden by his hood; gear from two photos of one race.
  - Settled: the silks match the registry silks image on netkeiba.
- [x] **Nice Nature.** Settled: he raced in it; a netkeiba photo shows it in the 1995 Japan Cup post parade.
- [x] **Tokai Teio.** Settled: a star-stripe with no snip, and the RF pastern is right (the LF is clean), from uma-furusato stud photos.
- [ ] **Twin Turbo.** Face hidden by the hood; blinkers in 1994–96 unchecked; the hood was white in 1991, blue in 1993 (the data uses blue).
- [ ] **Yamanin Zephyr.** Bandages are from the 1993 Yasuda Kinen only.
  - Settled: the white fore foot is the RF (pastern), from an uma-furusato stud photo.
- [x] **Matikanetannhauser.** Settled: the RH (a sock), from uma-furusato stud photos.
- [x] **Mihono Bourbon.** Settled: the RH white reaches the fetlock, from an uma-furusato stud photo.

### Horses (batch 5)
- [x] **Nishino Flower.** Settled: no face or leg white, from uma-furusato stud photos.
- [ ] **Rice Shower.** Gear changed race by race (the 1993 set is used).
  - Settled: he raced in blue, brown sash, red sleeves (a JRA-VAN photo of the 1992 Kikuka Sho and a dated 1993 Commons photo); the registry image has the red sash and brown sleeves.
- [ ] **Sakura Bakushin O.** Which hind is white: the re-check moved it from LH to RH (a coronet), but the photos only lean RH. LF height: coronet, or pastern as one check read. Face: one check saw a snip as well as the star, in a head-on stud photo.
  - Settled: the white fore is the LF, from uma-furusato stud photos from the front and both sides.
- [ ] **Biwa Hayahide.** Leg whites from near-side photos (sides inferred); the JRA wording of his 1993–94 silks is inferred from photos.
  - Settled: the coat values (greyness, dapples, head lightness) hold up in photos; the 1993–94 silks are black with a pink sawtooth yoke (a JRA-VAN photo of the 1993 Kikuka Sho and the Commons owner silks image), and the white, red-diamond image is the later registry silks.
- [ ] **Narita Taishin.** Face: one check saw a snip in stud photos. LF: one check saw a white coronet.
  - Settled: the white hind is the LH (pastern), not the RH, from uma-furusato stud photos of both sides.
- [x] **North Flight.** Settled: えんじ、水色一本輪、えんじ袖, matching the JRA-VAN registry silks image and the owner on JBIS.
- [ ] **Royce and Royce.** Face hidden by his hood.
  - Settled: the silks (yellow, two blue hoops, red sleeves) match the netkeiba registry image and race photos.
- [x] **Sakura Chitose O.** Settled: 黒鹿毛, from JBIS.

### Horses (batch 6)
- [x] **Winning Ticket.** Settled: no face or leg white, from Commons and netkeiba stud photos.
- [x] **Yukino Bijin.** Settled: the blaze and socks on RF, LH and RH (LF clean), from netkeiba photos; number 9 matches netkeiba's 1993 Oaks race table.
- [x] **Biko Pegasus.** Settled: no face or leg white and a tan bridle, from netkeiba and Commons photos.
- [x] **Hishi Amazon.** Settled: a royal blue (#1f40a0), from a netkeiba race photo.
- [x] **Narita Brian.** Settled: a small star and, separately, a narrow white patch on the lower bridge down between the nostrils, from a JRA hall-of-fame head-on photo of the 1994 Arima Kinen.
- [x] **Sakura Laurel.** Settled: both hinds are white to the fetlock, from a large Commons stud photo.
- [ ] **Samson Big.** No photo of the Kisaragi Sho itself; gear inferred from 1993–94 paddock shots.
- [x] **Fuji Kiseki.** Settled: the RH pastern, from netkeiba stud and 1995 Yayoi Sho paddock photos.
- [ ] **Saint Lite.** His 1941 Derby number is not recorded anywhere (netkeiba shows 0), so his cloth shows only his name.

### Horses (batch 7)
- [x] **Genuine.** Settled: the snip and bare legs (netkeiba photos); the lavender hood was paddock-only, and he raced bare-headed.
- [ ] **Hishi Akebono.** Leg whites from photos: the white hind is now the LH pastern (side medium-low) and the RF is now clean (low); conf from photos.
  - Settled: the star (netkeiba photos) and his number 8 in the 1995 Sprinters S (netkeiba race table).
- [x] **Marvelous Sunday.** Settled: an irregular star (netkeiba head-on photos without the hood), LH sock and RH fetlock, and a dark brown mane, from netkeiba photos.
- [ ] **Mayano Top Gun.** No face type for a stripe that runs over both lips, so `blaze`.
  - Settled: the leg heights (LF stocking, RF pastern, LH sock, RH clean), from a dated 1996 Commons photo.
- [ ] **Air Groove.** Legs always wrapped; her yellow and blue mane bobbles have no engine field yet.
  - Settled: the blaze, from netkeiba photos.
- [ ] **Bubble Gum Fellow.** Gear from photos; the blue shadow roll is certain only for 1995 to early 1996.
  - Settled: the star-stripe and no leg white, from netkeiba photos.
- [x] **Shinko Windy.** Settled: the black blinker hood with bare ears (a netkeiba photo of the 1997 February S finish) and the star (netkeiba photos).
- [ ] **Matikanefukukitaru.** Fore legs bandaged in every photo.
  - Settled: the white hind is the RH (pastern), not the LH, from a Commons paddock photo of the 1999 Tenno Sho (Spring).
- [ ] **Darley Arabian / Godolphin Barb.** `conf.profile` follows the breed type (Arabian dish, Barb convex face); the portraits differ.

### Horses (batch 8)
- [ ] **Mejiro Bright.** One hind is white to the pastern; it is put on RH from right-side photos only, and the other hind may have a small white coronet.
  - Settled: the star (netkeiba photos) and the 1998 Takarazuka weight, 470 kg (netkeiba race table).
- [ ] **Mejiro Dober.** RH white height (pastern; low-medium confidence).
  - Settled: clean forelegs and white hind pasterns, from netkeiba photos; on race days she wore white wraps with green stripes (netkeiba G1 paddock photos).
- [x] **Seeking the Pearl.** Settled: no face white, from a netkeiba photo; the netkeiba photos do show her (one carries her 1999 Yasuda Kinen cloth); the 1997 silks (red, light-blue stars and sleeves) are confirmed and kept, with the later change noted in the data.
- [ ] **Silence Suzuka.** The hood covers the upper face.
  - Settled: the white hind is the RH, a sock of real hair (irregular top, pale hoof), not a bandage; the LH is dark (netkeiba paddock photos).
- [ ] **Stay Gold.** His blinker was on the left eye only (drawn as a pair).
  - Settled: the star-stripe, LF pastern and RF coronet (netkeiba photos); Hong Kong Vase photos (Getty, HKJC) show the dark navy hood with the left blinker cup.
- [x] **Taiki Shuttle.** Settled: the LH white (to the fetlock), in netkeiba race photos and a dated 1998 Commons photo.
- [x] **El Condor Pasa.** Settled: yellow, blue and red, from netkeiba photos of the 1998 NHK Mile Cup paddock (the linked blue-and-white image belongs to another owner); no hood in 1997–98.
- [ ] **Grass Wonder.** Gear from the 1999 Arima only.
  - Settled: a white RH coronet and a clean LH, from netkeiba stud photos.

### Horses (batch 9)
- [ ] **King Halo.** LH height: pastern or fetlock (the checks split 2-2); the white polka dots on his hood are not drawn.
  - Settled: no face white (an uma-furusato stud close-up); both hinds are white hair, not bandages, the RH to the fetlock (an uma-furusato stud photo).
- [x] **Phalaenopsis.** Settled: 黒鹿毛 (JBIS), and no face white in uma-furusato stud photos.
- [ ] **Seiun Sky.** The silks' hoop colour (teal in photos, blue or purple in the sources).
  - Settled: greyness 0.3 for 1998, from a JRA-VAN photo of the Satsuki Sho and a Commons photo.
- [x] **Special Week.** Settled: a star-stripe-snip (an uma-furusato stud close-up); the white hind pastern is the RH, as three re-checks of stud and race photos agreed.
- [x] **Tsurumaru Tsuyoshi.** Settled: a small star under the forelock, from an uma-furusato head close-up.
- [ ] **Admire Vega.** One leg photo (retirement ceremony): the white hind's side is a best guess; the pompom and fore bandages seen there are left off.
- [ ] **Haru Urara.** The hood's printed pattern is drawn plain; jockey silks, not an owner's.
  - Settled: no face or leg white, from a 2021 Commons photo.
- [x] **Meisho Doto.** Settled: LF coronet, both hinds pastern and a clean RF, from uma-furusato stud photos.
- [ ] **netkeiba photo pages.** For most horses since batch 8 the show_photo pages show a different horse; agents now check the coat first.

### Horses (batch 10)
- [x] **Narita Top Road.** Settled: the stripe ends below the noseband and the muzzle is dark; LF pastern and RF coronet; from uma-furusato stud photos.
- [ ] **T.M. Opera O.** The coat's tone rests on one quote.
  - Settled: the white fore is the RF (fetlock), from two right-side uma-furusato stud photos.
- [ ] **Agnes Digital.** The hind heights (LH sock, RH fetlock) are medium confidence; the white hood is paddock-only.
  - Settled: the leg whites were mirrored; they are RF sock, LH sock, RH fetlock and a clean LF, from uma-furusato stud photos of both sides.
- [ ] **Air Shakur.** Bandaged above the pasterns in every photo; the white hind may be RH.
- [ ] **Tap Dance City.** Coat tone from photos; silks hexes sampled from race photos.
- [ ] **Agnes Tachyon.** A tiny star may hide under the forelock.
  - Settled: both hinds are white to the fetlock, from uma-furusato stud photos.
- [ ] **Believe.** The hood's red X strap is drawn as plain trim; the hood is not confirmed for the 2002 Sprinters S.
- [ ] **Calstone Light O.** RH height: stocking (three later checks) or sock (the first check).
  - Settled: the hinds show in uma-furusato stud photos (the RH white high up the cannon, a small LH coronet), and the fore sides stand.

### Horses (batch 11)
- [ ] **Dantsu Flame.** Both hinds white, one to the fetlock and one to mid-cannon; which is which is still open (four checks split 2-2, so the data keeps LH fetlock, RH sock); the hood hides the top of the blaze.
- [x] **Jungle Pocket.** Settled: no leg white, from a large Commons photo of the 2001 Derby.
- [ ] **Manhattan Cafe.** Bandaged in every race; the bandages' black stripes and his tail-root tuft are not drawn.
- [ ] **Durandal.** RF height (pastern or fetlock) and LH height (fetlock or sock): the checks split; the black stripes on his yellow hood are drawn poll to nose, but their number and width are by eye.
  - Settled: the leg sides were mirrored; the white is on RF and LH, not LF and RH (front views in uma-furusato and netkeiba stud photos).
- [ ] **Fine Motion.** Silks from the netkeiba graphic; the fore heights (pastern, or fetlock as one check read); face: one check saw a stripe joining the star and the snip.
  - Settled: the white hind is the LH (fetlock) and the RH is clean, from uma-furusato stud photos of both sides.
- [ ] **Hishi Miracle.** The white hind pastern placed as LH.
  - Settled: greyness 0.25, from dated 2004 Commons photos.
- [ ] **No Reason.** Only two photos of his legs.
  - Settled: no star; the specks in uma-furusato stud photos are scars.
- [x] **Symboli Kris S.** Settled: a very dark, almost black tone, from uma-furusato stud photos.

### Horses (batch 12)
- [ ] **Tanino Gimlet.** Leg whites from one 2026 photo partly hidden by plants; which hind is which is a guess.
- [ ] **Admire Groove.** A white RF coronet over a pale hoof (low-medium); the hind heights (both read as fetlock, one check read RH pastern); the "RK" monogram on her hood is not drawn.
  - Settled: the face is a star-stripe-snip (unhooded 2007 uma-furusato photos), and the hind whites are real hair, not bandages.
- [x] **Neo Universe.** Settled: the star and both hinds white to the fetlock (fores dark), from several netkeiba photos.
- [x] **Still in Love.** Settled: the star and the darker mane, from netkeiba photos.
- [x] **Zenno Rob Roy.** Settled: the LH white reaches the pastern; the re-check of netkeiba stud photos kept pastern over a proposed coronet.
- [ ] **Sweep Tosho.** Her JRA silks wording is reconstructed from photos; one check saw the stripe end in a snip.
  - Settled: a star-stripe, not a blaze, from netkeiba photos of the 2004 Oaks paddock and the farm.
- [x] **Air Messiah.** Settled: a star with a short stripe, from unhooded 2007 uma-furusato stud photos.
- [ ] **Cesario.** Both hinds are white; which is taller is not settled (the data has LH fetlock, RH pastern).
  - Settled: white on both hinds and dark fores, from 2008 uma-furusato stud photos.

### Horses (batch 13)
- [ ] **Daring Heart.** Bandages vary by race.
  - Settled: a star narrowing into a stripe that ends above the nostrils, so the nose line is a marking, not trim (an unhooded 2008 uma-furusato photo); no leg white.
- [x] **Rhein Kraft.** Settled: the white hind is the RH (fetlock), from a right-side 2006 Victoria Mile paddock photo and a Commons photo; a star-stripe shows in unhooded netkeiba photos.
- [x] **Fusaichi Pandora.** Settled: the star-stripe, from netkeiba photos.
- [ ] **Kawakami Princess.** By 2007 the hood had turquoise ear covers.
  - Settled: no face or leg white, from a netkeiba photo.
- [ ] **Aston Machan.** A white RF coronet is possible (a pale striped hoof in bandaged photos).
  - Settled: the star-stripe-snip, and both hinds white to the fetlock, from netkeiba photos of the 2007 Sprinters S with bare hinds.
- [ ] **Daiwa Scarlet.** RH height: sock (two checks) or fetlock (one).
  - Settled: the star-stripe, and white on both hinds with dark fores, from uma-furusato and netkeiba photos.
- [x] **Dream Journey.** Settled: the small star, from several netkeiba photos.
- [ ] **Furioso.** His checkerboard (市松) hood is drawn with checks now, but its colours are still open (blue and white in 2007–08; light blue, then purple, with white later).
  - Settled: 戸崎圭太's NAR silks are 青、赤星散 (ja.wikipedia and a 2008 Commons photo).

### Horses (batch 14)
- [ ] **Vodka.** Raced bandaged in every photo; the white coronets on LF and LH come from the JRA Hall of Fame oil portrait and pale hooves; the near-black tone is from photos.
- [ ] **Casino Drive.** His silks in the US races are not checked.
  - Settled: the blaze, LF sock and RH fetlock (netkeiba photos), and number 1 in the 2008 Peter Pan (a New York Times race photo).
- [x] **Espoir City.** Settled: a star-stripe-snip (a head-on netkeiba stud photo), and senko from his netkeiba corner positions (first at the first call in 14 races, second or third in 17).
- [ ] **Smart Falcon.** Face: the stripe is faint and broken; one check read star-snip (the data has star-stripe-snip).
  - Settled: 桃、黒元禄 with plain pink sleeves (a netkeiba photo of the 2010 Tokyo Daishoten), and no leg white (netkeiba photos).
- [ ] **Buena Vista.** The white hind pastern shows only in left-side photos (LH inferred); her paddock hood is not drawn.
- [x] **Nakayama Festa.** Settled: the star, from several netkeiba photos; a netkeiba photo of the 2009 St Lite Kinen confirms the earlier 和泉信子 silks.
- [ ] **Red Desire.** Legs from the 2009 Shuka Sho photos only (bandaged).
  - Settled: a star, from netkeiba photos of the 2009 Oka Sho and her debut.
- [x] **Tosen Jordan.** Settled: the white hind is the RH (pastern), and both fores are white to the fetlock, from netkeiba photos.

### Horses (batch 15)
- [x] **Transcend.** Settled: the star-stripe and the RF pastern (JBIS photos); the silks 水色、赤十字襷、赤袖水色一本輪 (ja.wikipedia's page on the owner); number 16 in the 2011 JCD (netkeiba race table).
- [ ] **Wonder Acute.** RH: one check saw a white pastern in a stud photo; the ear covers were bare in the 2012 JBC Classic but white in other photos; the red stripe on his white hood is not drawn.
  - Settled: a star-stripe-snip (uma-furusato stud photos); the white striped hood with open eye holes, no blinkers (JBIS and netkeiba race photos); 「桃、白菱山形」, confirmed in JBIS photos and an owners' database.
- [ ] **Curren Chan.** A small star may not show on a grey.
  - Settled: greyness 0.3 and the silvery tail (JBIS and Commons photos); she ran her signature 2011 Sprinters S bare-headed, so the black-and-gold hood (2011 Hanshin Himba S, 2012 Takamatsunomiya Kinen) stays off.
- [x] **Eishin Flash.** Settled: no face or leg white (JBIS and stud photos), and no hood in his races.
- [x] **Rose Kingdom.** Settled: the Sunday Racing silks 黒、赤十字襷、袖黄縦縞 (JBIS); JBIS photos leave the black hood as paddock-only.
- [x] **Rulership.** Settled: the star-stripe and no leg white, from JBIS photos.
- [ ] **Victoire Pisa.** His Dubai World Cup number (6) is not used.
  - Settled: the white hind is the LH (pastern), from an uma-furusato photo of the near side; the silks colours check out in JBIS photos.
- [ ] **Orfevre.** The paler golden ends of his tail are not drawn; he may have raced hooded in the 2012 Tenno Sho (Spring).
  - Settled: the white hind is the LH (sock), from a JBIS stud photo of the near side.

### Horses (batch 16)
- [ ] **Win Variation.** The small star is from one stallion photo and may be scar hair; the black stripes on his red hood are drawn as trim.
  - Settled: the white hind is the RH (fetlock), from an uma-furusato front view; with no G1 win, his number 4 from the 2011 Aoba Sho (GII) matches the netkeiba race table.
- [x] **Fenomeno.** Settled: the RH coronet (uma-furusato stud photos) and the Sunday Racing silks (JBIS).
- [ ] **Gentildonna.** The yellow mark on her hood is not drawn.
  - Settled: the star (a JBIS photo of the 2012 Shinzan Kinen) and the RH pastern (a JBIS photo of the 2012 Oaks).
- [ ] **Gold Ship.** The "Gold Ship" lettering on his hood is not drawn.
  - Settled: greyness 0.6 for 2014 and the snip, from JBIS photos; he raced bare-faced before December 2013.
- [ ] **Hokko Tarumae.** The turquoise stripes on his orange hood are drawn as trim.
  - Settled: a star plus a separate stripe ending in a snip, and LF, LH and RH white to the fetlock, from uma-furusato stud photos (December 2022).
- [ ] **Verxina.** Always hooded, so a star can't be ruled out; the blue X on her hood is drawn as trim only; 「水色、青鋸歯形、白袖青二本輪」 is read from the silks image, not an official text.
- [ ] **Copano Rickey.** He raced hooded (perhaps with blinkers) from 2016.
  - Settled: the LH pastern (a netkeiba conformation photo of the near side), and 「黄、赤一本輪、黄袖」 (ja.wikipedia's page on the owner).
- [ ] **Epiphaneia.** The tongue tie is not drawn.
  - Settled: a plain star, from a JBIS photo.

### Horses (batch 17)
- [ ] **Logotype.** The badge and "T" patch on his hood are not drawn.
  - Settled: no star, from uma-furusato stud photos.
- [ ] **Sounds of Earth.** The height of the white on both hinds is unseen (above the ankle boots); his later black hood (2017-18) is not drawn.
  - Settled: the small star and white on both hinds (JBIS photos); number 9 in the 2015 Arima Kinen (netkeiba race table); Durandal's entry now uses the same wording, 「黄、黒縦縞、赤袖」 (ja.wikipedia).
- [ ] **Cheval Grand.** His paddock hood with the X is left off.
  - Settled: a blaze (a JBIS photo of the 2017 Japan Cup); JBIS lists him as 牡 (entire).
- [ ] **Duramente.** LH height: one check read pastern in the 2015 Derby winner's photo (the data has a coronet).
  - Settled: the brown hood with brown ear covers (four JBIS race photos from 2015), and a small star under it (a 2019 netkeiba stud photo).
- [ ] **Kitasan Black.** Girth (190 cm) was measured at two, before he raced; the white hind is put on LH from two photos.
  - Settled: an adult withers height of 172 cm (JRHA Stallions in Japan 2026) replaces the 170 cm measured at two.
- [ ] **Satono Crown.** The sheepskin tufts on his noseband are not drawn.
  - Settled: no star; the pale flecks are only flecks in uma-furusato stud photos.
- [x] **Satono Diamond.** Settled: a star only, no stripe, from uma-furusato stud photos.
- [ ] **Vivlos.** The coronet/pastern split between the hinds is read from which leg overlaps the other; the white label on her hood is not drawn.

### Horses (batch 18)
- [ ] **Kiseki** (キセキ): size.build, silks.desc, silks.colors.
  - Settled: coat.reg 黒鹿毛 (JBIS), coat.tone, face.type (star), legs (no white), style.secondary, gear.bridle, gear.bitLifter (none) and gear.bandages (white with two green bands), from netkeiba and Commons Japan Cup paddock photos. Also size.withersCm, size.girthCm and size.cannonCm (164, 183 and 21 cm), from the Breeders' Stallion Station profile.
- [ ] **Blast Onepiece** (ブラストワンピース): conf.head (magnitude), size.build, size.withersCm, size.girthCm, size.cannonCm, silks.colors (light blue sampled #38c8ee to #5ec4e8 across six photos; the hazy Arima light washes it out).
  - Settled: coat.reg 鹿毛 (JBIS), coat.tone, face.type (none), legs (no white), style.secondary, gear.shadowRoll (green), gear.bridle and gear.bitLifter (none), from Commons photos and netkeiba.
- [ ] **Lucky Lilac** (ラッキーライラック): face.type, size.build, size.withersCm, size.girthCm, size.cannonCm, gear.hoodColors, silks.colors.
  - Settled: coat.tone, legs (no white), style.secondary, gear.bridle (black) and gear.bitLifter (none), from Commons photos and netkeiba.
- [ ] **Chrono Genesis** (クロノジェネシス): coat.tail, size.build, size.withersCm, size.girthCm, size.cannonCm, silks.colors.
  - Settled: coat.reg 芦毛 (JBIS), coat.greyness, face.type (star), legs (no white), style.secondary, gear.bridle, gear.reins (orange) and gear.bitLifter (none), from Commons photos and netkeiba.
- [ ] **Gran Alegria** (グランアレグリア): size.build, size.withersCm, size.girthCm, size.cannonCm, gear.bitLifter, silks.colors.
  - Settled: coat.tone, face.type (star), legs (LH and RH coronets, from a JRA photo of the 2020 Yasuda Kinen), style.secondary, gear.bridle, and saddleNumber 11 for the 2020 Yasuda Kinen (netkeiba).
- [x] **Almond Eye** (アーモンドアイ): Settled: a star with a snip (Commons retirement-ceremony photos); 先行 with 差し as the second style, from netkeiba corner positions; an all-black hood and a black bridle (Commons paddock photos); 鹿毛 (JBIS).
- [ ] **Curren Bouquetd'or** (カレンブーケドール): face unknown (hooded in almost every photo; one check saw a star and stripe in two unhooded race photos); LH height (pastern or fetlock; the checks split).
  - Settled: the white hind is the LH, not the RH, and the LF is white to the pastern (Commons and netkeiba photos of the 2019 Shuka Sho and 2020 Arima Kinen); she wore the black hood in the 2019 Oaks too (netkeiba photos).
- [ ] **Loves Only You** (ラヴズオンリーユー): LH height (sock or fetlock); RH (one check saw a white coronet); the red-and-white bridle is drawn red, the breastplate not at all.
  - Settled: a star joined to a narrow stripe (a netkeiba photo from the 2019 Oaks presentation); the white legs are LF and LH; she ran the 2019 Oaks bare-headed, as her menko came off before the start (netkeiba photos).
- [ ] **Oi on Tokyo Daishoten day**: the base Oi entry's sun bearing (-161) does not fit the course (about -20 in the OSM frame; cosmetic, as the base is lit by floodlights); whether the floodlights are on at 15:40; leafless winter trees need a new kit; the race title printed on the saddle cloth is not drawn.

### Horses (batch 19)
- [ ] **Marche Lorraine** (マルシュロレーヌ): coat.tone, face.type, style.secondary, size.build, size.withersCm, size.girthCm, size.cannonCm, gear.hoodColors.ears (left ear cover white, right red; one colour drawn), gear.bitLifter, silks.colors.
  - Settled: coat.reg 鹿毛 (JBIS), legs (no white), the white hood with red trim, a red bridle, no blinkers and no bandages at Del Mar, from JRA photos of the 2021 Breeders' Cup Distaff.
- [ ] **Daring Tact** (デアリングタクト): coat.tone, legs.LH, legs.RH, size.build, size.withersCm, size.girthCm, size.cannonCm, gear.bitLifter, silks.colors.
  - Settled: coat.reg 青鹿毛 (JBIS), a tiny star and clean forelegs (netkeiba photos), style.secondary, a black bridle.
- [ ] **Efforia** (エフフォーリア): coat.tone, size.build, size.girthCm (only a yearling figure, 176.5), size.cannonCm (only a yearling figure, 20.8), gear.reins, silks.colors.
  - Settled: coat.reg 鹿毛 (JBIS), face.type (none), the white hind is the LH (pastern), not the RH (Commons photos of the 2021 Derby paddock), style.secondary, gear.shadowRoll, gear.bridle and gear.bitLifter (none). Also size.withersCm (an adult 165 cm), from the Shadai Stallion Station profile.
- [ ] **Titleholder** (タイトルホルダー): coat.tone, legs.LF, legs.RF (the RF may have a small white coronet), legs.LH / legs.RH (the white hind coronet is put on RH from one head-on stud photo), size.build, size.girthCm, size.cannonCm, gear.shadowRoll (a white sheepskin pad on a crossed noseband, not a shadow roll; not drawn), gear.bitLifter, silks.desc (word order), silks.colors.
  - Settled: coat.reg 鹿毛 (JBIS), face.type (star-stripe-snip, from a Commons close-up in the 2021 Derby paddock), style.secondary, gear.hoodColors.ears, gear.blinkers (none) and gear.bridle. Also size.withersCm (163 cm), from the Rex Stud profile.
- [ ] **Forever Young** (フォーエバーヤング): coat.tone, size.typicalKg (prep-race weight; not weighed abroad), size.build, size.withersCm, size.girthCm, size.cannonCm, gear.bitLifter, silks.colors.
  - Settled: coat.reg 鹿毛 (JBIS), no face or leg white (JRA photos of the 2025 Breeders' Cup Classic), the red hood with a white centre panel (Commons), a red bridle with white piping, no bandages.

### Horses (batch 20)
- [ ] **Win Marilyn** (ウインマリリン): hoodColors (shades from photos), silks.colors (hex from the netkeiba icon and photos), legs.RH height (pastern; one of three checks read fetlock).
  - Settled: three independent readers agree on her small star, her single white hind (the RH) and her navy hood, from a netkeiba farm photo, Commons race and paddock photos and photos of the 2022 Hong Kong Vase.

### Hood patterns
- [ ] Not drawn: lettering (Ines Fujin's "AF", Nice Nature, Gold Ship, Copano Rickey), King Halo's polka dots, Haru Urara's Hello Kitty face, emblems (Dantsu Flame, Gentildonna, Curren Chan), Admire Groove's "RK" monogram, Twin Turbo's ringed ear covers, Wonder Acute's second (red) stripe colour. Paddock-only patterned hoods (Air Groove's band, Sweep Tosho's checks, Still in Love's cross) stay off because those horses raced bare-headed.

### Race-day crowds
- [ ] Crowd sizes per location are guesses (0.4 by default; Derby day 1, the wet Takarazuka 0.25); the figures don't move, cheer or hold umbrellas, and there are none in the paddock's stand or at the farm.

### Race mode
- [ ] The gate (JRA's JSS40: green truss, yellow number plates, white posts, grey padded stalls, two sections of 10 + 8) is drawn from Commons photos; no source gives its sizes, so the ~1.15 m stalls, ~2.9 m depth and ~4.3 m truss are read off photos against the tractor. The tractor and the starter's stand are not drawn.
- [ ] The winning post uses Tokyo's style (white pylons, the dark mirror box of the photo-finish camera, a sky-blue badge) at every course; Kyoto, Nakayama and the NAR tracks have their own frames.
- [ ] The field is the hero's contemporaries, not a real race card.
  - Settled: the field size is the course's full gate now (`facts.maxRunners`, from the JRA programme rules and the NAR courses' own pages), with the bracket colours of a field that size.
  - Urawa's full gate was not found on an official page; the engine uses 18 there.
- [ ] No turns, no flying lead changes, no whips or riders urging in the straight.

### Jockey
- [ ] The cap colour assumes an 18-runner field; a horse's real bracket (枠) in its signature race is often in the research notes and could be stored (`saddleBracket`).
- [ ] Patterns not drawn yet: the "ダイヤモンド" variants, two-colour sleeves split down the middle, and names written on the silks. Silks described only in English fall back to the first two colours.
- [ ] The rider turns against the back's pitch at the irons and the hands follow the mouth (B15), but the body still rises and falls with the back; a jockey's knees take up the bounce too. The arms slide as rigid pieces (no elbow). Reins and pushing are in (B15); the whip, rein covers and a rider for the paddock (mounting at 「とまれ」) are still to do.

### Locations
- [ ] **Tokyo.** The stand's roof and seat colours are not re-sampled; the screen and tree positions are measured from the stand centre, a few degrees off the finish post; the backdrop ranges and skyline heights are by eye; the elevated Chuo Expressway along the far side of the course, about 460 m across, is missing.
  - Settled: the stand's body and glass colours (2022 Commons photos); Mt Fuji's bearing (+66 in the scene frame, from OSM); there is no infield pond (the garden pond is behind the stands, per ja.wikipedia and the GSI aerial), so it is gone.
- [ ] **Nakayama.** Seat colours (mostly blue with red, green and orange blocks) are not sampled; the backdrop's ranges and skyline are by eye; the screen may really stand inside the dirt course near the 1st corner (not moved).
  - Settled: the stand's body, roof and glass colours (a 2026 Commons photo) and its length, ~320 m (OSM).
- [ ] **Kyoto.** Stand colours (the glass looks darker in shade, about #263d4b) and floors (6 or 7); the big screen really stands on the lake's near shore, ~78 m out, but is drawn at 300 m because the backdrop does not scroll; needs kits for Benten island, fountains, 淀の坂 and the poplar wall.
  - Settled: the lake's size (510 × 120 m) and distance (near shore ~85 m from the turf inner rail), from OSM.
- [ ] **Hanshin.** Stand colours and size; the straight's profile (±0.2 m); needs a cherry-tree row along the outer rail.
- [ ] **Kawasaki / Funabashi.** Funabashi's floodlights and screen are from photos; the stand orientation of both is read from aerials; Kawasaki's masts stand only along the back straight and the turns (OSM), but the engine draws them on both sides, and its screen really stands ~190 m out.
  - Settled: Kawasaki's 36 floodlight masts and its ~74 m screen are mapped in OSM; the NAR saddle cloths are checked per track (ja.wikipedia's ゼッケン page): Kawasaki 紫紺 with yellow text, Funabashi 深緑 with yellow text.
- [ ] **Oi.** Floodlight count, height and colour (no published spec); the screen's real size and position; skyline bearings; needs kits for the lit Tokyo Monorail, the L-WING roof and the left-handed course.
- [ ] **Chukyo.** Stand size and colours; only the 2.0 m climb 340–240 m out is sourced in the straight's profile; needs kits for the Pegasus membrane-fin roof and Twin Hat.
  - Settled: the course widths, from JRA (turf A 28–30 m, B 25–27 m; dirt 25 m).
- [ ] **Urawa.** The sun is raised from 1.5° to 8° for readable shading; floodlights and stand size from photos; skyline bearings; needs kits for the topiary and the dark slab stand roof.
- [ ] **Kanazawa.** JBC Classic cloth text colour: yellow, from 2013 Commons photos (medium confidence; the Sprint and Ladies' used white); the screen and board really stand ~30 m inside the rail; needs kits for the kawara tiled roofs, topiary and the inner training track.
  - Settled: the 16:25 post time (the Kanazawa racecourse's race page) and Hakusan's bearing (OSM).
- [ ] **Saga.** Floodlight count and height from a photo; stand floors and colours from photos; needs kits for the red-brick stand, the infield playground and pergola.
- [ ] **Ritto hill gallop.** The course's four grade sections are squeezed into one 300 m loop; the time (22 Oct, 07:00) is chosen within the sourced hours; hedge heights, utility-pole spacing and the 200 m board spacing are read from photos and the aerial; the G1-winner training cloth's stars are not drawn; needs kits for riders in coloured helmets and vests and the 坂路 stand at the top.
- [ ] **Snowy field.** Snow depth is a compromise between the coast (15–28 cm) and the valleys; colours sampled from a Biei photo; the one Urakawa winter photo shows weathered grey fences and an unrugged horse; rug colours, buildings and trees are not sourced; larch windbreaks need a kit.
- [ ] **Beach.** The sun's position is computed; sand and sea colours are sampled from photos exposed for the sky; dune distance, pines and driftwood are guesses; needs a sun-glitter path on the sea and wet sand.
  - Settled: the shoreline bearing (~34°) comes from OSM coastline ways, not ±10° from photo GPS tags.
- [ ] **Tokyo paddock.** The ring is a stadium fitted to a 0.49 m/px aerial (the real ends are flatter); the lane width varies (2.4 m on the straights, 4–5 m at the ends); the walking direction is read from two photos; terrace rows, screen size and the stand behind are estimates; the hero keeps the number of its own signature win on the Derby cloth; needs kits for the stand's deck balconies, the lawn numbers and lettering, the Tokinominoru statue, jockeys and handlers.
- [ ] **Hanshin in the rain.** The light, sky, fog and rain strength are look values for a tsuyu overcast, not measured; turf, lawn and clod colours are read off June 2026 photos; umbrellas in the crowd are not drawn and the puddles (B15) are scattered at random.
  - Settled: the entry now has the inner course's own 356.5 m straight and its profile, from the JRA course chart (±0.2 m).
- [ ] **Tokyo on Derby day.** Light and colours are look values from Derby-day photos; the C-course rail 6 m out is not drawn.
  - Settled: the Tokyo bearings are re-derived from OSM: the Derby sun at +85 and Fuji at +66 in the scene frame, and the base entry's Japan Cup sun at +121.
- [ ] **Kyoto in spring.** Light and colours are look values from 2023–2025 photos; the crowd size is a guess; the flower beds by the winning post, the C-course rail and the tall hedge along the dirt course need kits.
  - Settled: the sun bearing (−59) is recomputed from the stand facing measured in OSM (143–144°).
- [ ] **Nakayama in spring.** The elevation is the real 31° while the base raises its December sun; light and colours are look values from 2022–2025 photos; the crowd size is a guess; the magenta azalea bank inside the dirt course and the paddock flower beds need kits.
  - Settled: the sun bearing (−24) is recomputed from the stand facing measured in OSM (105°).
- [ ] **Morioka.** Mt Iwate really stands behind the stand and is moved across the infield as artistic licence; floodlight count, height and colour are not published; the screen's size and the pond are read from the aerial; needs kits for the V-shaped glass atrium, the pale inner ring and the forest behind the back straight.
  - Settled: Mt Iwate's real bearing (+179 in the scene frame, 25.8 km away), from OSM.

### Source access (affects every batch)
- JBIS (jbis.or.jp) returns 403 to WebFetch. Read it through Playwright.
- netkeiba and JRA-VAN come back garbled through WebFetch (Shift_JIS / EUC-JP). Read them through Playwright.
- netkeiba hides 馬体重 for older races. keibabook race pages show it from 1982 onward.
