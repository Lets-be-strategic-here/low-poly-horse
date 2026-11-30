# g1 (batches 1–2, Playwright) — browser confirmation result (saved verbatim-in-substance)

Evidence shorthand: JRA-n/k = https://www.jra.go.jp/gallery/dendo/horseNN/img/pic_gallery_k.jpg (1 = official portrait painting, 2/3 race photos);
NK id/no = https://cdnv2.netkeiba.com/img.en//db/show_photo.php?horse_id=<id>&no=<no>&tn=&tmp=no (galleries https://en.netkeiba.com/db/horse/horse_photo_list.html?id=<id>);
CS-<name> = https://commons.wikimedia.org/wiki/File:Owner_<name>.svg (silks reference).

## Corrections / changes (data patches)
- symboli-rudolf: legs.LH = 'sock' — JRA-14/1 near hind white coronet → ~1/3–1/2 cannon; commons Symboli_rudolf.jpg (1985 head-on) white hind on horse's left above fetlock. conf med-high
- speed-symboli: legs.LH = 'pastern', legs.RH = 'pastern' — JRA-17/1 both hinds white over whole pastern to fetlock; JRA-17/3 B&W left side agrees. conf medium. (legs.LF 'coronet' confirmed, RF dark; face 'none' confirmed)
- gold-city: legs LF 'sock', RF 'pastern', LH 'fetlock', RH 'sock' — NK 1984105823/6523 (right side, no boots), /6522 (left), /12203. conf medium
- gold-city: face.type = 'star-stripe-snip' — NK …/6523 white down front of nose over muzzle, pink skin between nostrils; /6522 narrow stripe higher. conf medium
- gold-city: gear.hoodColors = { main '#f0f0ec', trim '#f0f0ec', ears '#f0f0ec' } — NK …/6521 #2 in 友駿 silks = 1986 Hanshin 3yo S, white hood (also wore light blue #4, mustard #11, white #19). conf medium
- gold-city: coat.reg 栗毛 CONFIRMED by JBIS jbis.or.jp/horse/0000170831/ (owner (株)友駿ホースクラブ). high
- bamboo-memory: legs LF 'sock', RF 'sock', LH 'sock', RH 'fetlock' — NK 1985104122/470 (left), /471 (#6 paddock, right), /472 head-on: all four white above fetlock, one hind higher. conf med (fore) / low (hind sides)
- mejiro-ardan: gear.hood = true, hoodColors { main '#1f6b66' teal, trim '#f2f0ea', ears '#f2f0ea' } — NK 1985103406/14638 (#7 race) teal hood white ears; /10999 (#16 paddock) dark-teal mesh hood; /14616 (#5) red hood (varied). conf medium
- sirius-symboli: silks.owner = '和田共弘' (JBIS jbis.or.jp/horse/0000147332/ 馬主 和田 共弘); desc 緑、白襷 no sleeve hoop (CS-Wada_Tomohiro). conf medium
- mr-cb: legs.LH = 'none', legs.RH = 'pastern' — JRA-13/1 portrait layout; NK 1980107022/361 (right side grazing) white heel nearest camera; NK …/10315 (1983 Derby, right side) white coronet on near hind. conf low-medium

## Confirmed (no change; remove from uncertain)
- saint-lite: face 'star' (JRA-02/1), legs none (JRA-02/1, commons Yusaku_katou_and_stlite.jpg) → remove 'face.type', 'legs'
- speed-symboli → remove 'face.type', 'legs.LF', 'legs.LH', 'legs.RH'
- haiseiko: withersCm 171 (ja.wikipedia 体高171cm)
- katsuragi-ace: legs LH/RH none (NK 1980101425/5721), face 'star-snip' (NK …/13641, /7900) → remove 'legs.LH', 'legs.RH'
- mr-cb: face none, silks as data (NK …/15691, /15692; JRA-13/3; CS-Chigira_Farm)
- symboli-rudolf → remove 'legs.LH height'
- sirius-symboli: legs.RH 'pastern' (NK 1982103448/392), face 'star' (NK …/4608) → remove 'legs.RH (medium confidence)', 'face.type shape', 'silks.owner (ja vs en Wikipedia)', 'silks'
- mejiro-ramonu: face 'star-stripe' (pink snip at nostril), legs LF 'pastern', LH 'sock', RF/RH none (JRA-15/1; commons Mejiro_r.jpg) → remove 'face.type (photo)', 'legs (photos mostly show her left side)'
- gold-city → remove 'coat.reg (JBIS 403…)', 'gear'; change legs uncertainty to 'legs sides (medium)'
- inari-one: legs.LH 'coronet' RH none (NK 1984106229/447, /448), face none (/4876, /4276), blinkers false (/9210: pink hood, purple ears & brow panel, flat eye openings), silks as data (CS-Hotehama_Hiroki) → remove 'face.type', 'legs.LH', 'gear.blinkers', 'silks.colors'
- tamamo-cross: greyness ~0.35 (Apr 1988) to 0.5 (late 1988) (NK 1984101673/4484, /4486, JRA-21/2); hood blue with two red bands, red ears (NK …/12169, /12168) → remove 'coat.greyness'
- bamboo-memory: face 'blaze' (NK 1985104122/12264); silks as data (NK …/471) → remove 'face.type', 'silks.desc'
- mejiro-ardan: face 'star' small (NK 1985103406/9327); legs LH, RH 'pastern', fore none (NK …/8374, /10999) → remove 'face.type', 'legs', 'gear'
- oguri-cap: greyness ~0.25–0.3 (1988–89), mane charcoal, face none (JRA-21/2, JRA-21/3; white bridle & noseband) → remove 'coat.greyness', 'coat.mane', 'face.type', 'legs'
- sakura-chiyono-o: face none, legs none (NK 1985100743/453, /8217, /452); shadowRoll false (NK …/8058 flat leather noseband); silks as data (CS-Sakura_Commerce) → remove 'face.type', 'legs', 'gear.shadowRoll', 'silks.colors'

## Unconfirmed (keep as is)
Byerley Turk face/legs (portrait only); Darley Arabian leg heights; Godolphin face / LH; Saint Lite silks colours (B&W); Speed Symboli sleeve hoop; Maruzensky weights (JBIS paywall); Tamamo Cross mane/tail, face.

## Notes
- Haiseiko's sleeves look maroon/crimson, not violet, in JRA-11/2 and JRA-11/3 (colour photos) — candidate correction (low-medium).
- Sirius Symboli looks like a red bay in NK 1982103448/15675 — tone -0.5 may be too dark.
- Mr. C.B. wore a yellow pompom at the poll in 1983 (JRA-13/3, NK 1980107022/7926) — not in data.
- Gold City and Mejiro Ardan changed hood colours from race to race.
- Commons File:Symboli-Rudolf2010.jpg may not be Rudolf — don't use.
