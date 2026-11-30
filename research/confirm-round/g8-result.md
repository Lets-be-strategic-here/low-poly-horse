# g8 (locations) — browser confirmation result

Sources: OSM (API 0.6 map, Overpass, Nominatim), GSI seamlessphoto aerial tiles, JRA course pages (profile charts read pixel by pixel), ja.wikipedia (API), Commons photos (median colours sampled on canvas), Kanazawa official site. ~60 loads.

Bearing conventions the agent used (from data/locations.js header, index.html bearingAt/sunDirOf, agent docs). F = stand's true facing.
- landmark bearingDeg: 0 = straight across the infield, + = the way the horses run. Left-handed: true − F. Right-handed: F − true.
- sunAzimDeg: 0 = behind the camera, + toward +X. Left-handed: F + 180 − true. Right-handed: true − F − 180.

Stand facings F from OSM (home straight ways; stand side from GSI aerial):
Tokyo 177.5 (straight 266.8–267.8°, stand N) | Nakayama 105 (14.8–15.5°, W) | Kyoto 143–144 (52.7°, NW) | Hanshin 17.2 (287.2°, S) | Chukyo 143.5 (233.5°, NW) | Kawasaki 176.2 (266.0–266.3°, N) | Funabashi ≈177 (266.8–267.7°, N) | Urawa 38.2 (128.1–128.3°, SW) | Kanazawa 87.8 (357.6–357.9°, W) | Saga 122.5 (grandstand way 850680074 edge 32.5°, NW) | Morioka 135 (225°, NW). Sun: NOAA algorithm.

## Corrections
- tokyo landmarks[0].bearingDeg (Fuji) 22 → 67: OSM Fuji node 714354378 (35.36284, 138.73077) true 244.1°, 76 km → 244.1 − 177.5. Commons 東京競馬場スタンド20260201-P1079370.jpg shows Fuji on the horizon looking W along the apron. high
- tokyo time.sunAzimDeg (Japan Cup) −35 → 121: 30 Nov 2025 15:40 elev 7.8°, azim 236.2° → 357.5 − 236.2 (sun across the track: backlit). high
- tokyo infield[0] (pond) → remove: ja.wikipedia 東京競馬場 「パドック北側に日本庭園があり、池には鯉…」 (behind the stands; OSM water way 1426167545, 117×30 m). GSI z17/z18 infield aerial shows no water; infield = buildings at W end, playground garden, 2022 international stables with a 292 m oval (OSM way 1369416052). high
- tokyo stand.colors: body #e4dbd2 (confirmed, slightly warmer), glass #3e4d62 (darker); lower open terraces #cac8c9; roof underside light grey with dark steel ribs & skylight bands (Commons 東京競馬場.jpg 27 Nov 2022, 2007 Fuji View Stand photo). medium
- tokyo-derby time.sunAzimDeg → 85: 31 May 2026 15:40 elev 36.4°, azim 272.4° → 357.5 − 272.4. high
- tokyo-derby landmarks[0].bearingDeg → 67. high
- nakayama stand.lengthM 300 → ~320: OSM stand ways 145659834 / 145659837 each 323–325 m; front block ~43 m deep. medium
- nakayama stand.colors: body #eef2f4, glass #00446b (deep teal-blue band), roof top/fascia #9ea2a4, underside dark warm brown #39291c; seats mostly blue with red/green/orange blocks (Commons 中山競馬場スタンド20260124-P1079041.jpg). medium
- nakayama time.sunAzimDeg → −52 (28 Dec 2025 15:40 azim 233.2° − 285). med-high (minor)
- nakayama-satsuki sunAzimDeg −22 confirmed (−24 computed). med-high
- kyoto stand.floors → 6: ja.wikipedia 京都競馬場 「改築後は地上6階建て…『ゴールサイド』」. high
- kyoto infield[0] sizeM [510,120], distM 83: OSM pond way 318977201 508 m long, 60,519 m² (mean ~119 m, max 131 m); near shore 83 m, far shore 214 m from turf inner rail. high
- kyoto screen on the lake's near shore ~80–90 m out, ~+6° from Goal Side stand centre; 64.0×10.8 m (GSI z17; ja.wikipedia 縦10.8m×横64.0m). high (confirmed)
- kyoto stand.colors: white slabs/seats confirmed; glass #263d4b (shade); roof underside warm brown wood-look #584f4a (Commons Kyoto Racecourse 2023 3.jpg). medium
- kyoto-tenno-spring sunAzimDeg −61 confirmed (−59 computed).
- hanshin facts.straightProfile → [[473.6,0],[190,-1.4],[65,0.4],[0,0.4]] (JRA 芝コース高低断面図（右・外回り） pixel read; JRA text 「高低差1.8m…勾配は1.5%」). high
- hanshin sunAzimDeg 60 confirmed (59). hanshin stand colours roughly confirmed (glass grey-green #374e54–#3c5156; light grey concrete; thin flat roof; low-med). Stand ~300 m front from aerial (low).
- hanshin-takarazuka inner straight 356.5 m; profile [[356.5,0],[192,-0.43],[72,1.38],[0,1.38]] (JRA course table, 内回り chart). sunAzimDeg 77 → 75 (272.0 − 197.2). med-high
- chukyo widths confirmed by JRA (turf A 28–30 m, B 25–27; dirt 25 m). high
- chukyo facts.straightProfile → [[412.5,0],[345,-0.35],[235,1.7],[0,2.0]] (JRA 芝 chart; dips to −2.35 m at ~345 m out, climbs ~2.05 m to ~235 m out — JRA 「約2%…約2メートル」 — then +0.3 m to the post). high
- chukyo stand size/colours unconfirmed (aerial: finned grandstand ~130–140 m, ~220–230 m with SW block; low)
- kawasaki stand on N side, F 176 confirmed; screen ~74 m wide, 188–193 m from home inner rail (just outside back straight) OSM man_made=video_wall way 1465458882 (high). Floodlights: ≈12 masts per 400 m along the back straight's inner rail (~34 m spacing) + clusters at both turns; none along the home straight (roof lamps); 36 masts total (OSM man_made=mast tower:type=lighting). medium. saddleCloth 紫紺 #3a2a96 / yellow confirmed (ja.wikipedia ゼッケン (競馬): 川崎 重賞 = 紫紺/黄; Commons Pyromancer-20251217-kawasakirc.jpg yellow "4"). high
- funabashi saddleCloth → cloth #006633 (深緑), ink #f5c800 (ja.wikipedia ゼッケン: かしわ記念 = 深緑/黄). high
- funabashi stand N side F≈177; OSM 5-storey building 182651985 is 209×47 m (data 140×35). med-low
- oi: frame F 150 re-checked (OSM straights 59.3–59.6°); floodlights/screen unconfirmed (dusk Commons photo "Tokyo Daishoten Day at Oi racecourse (31989857125)" tall masts with rectangular lamp banks across the infield; low)
- urawa sunAzimDeg −71 → −80: OSM straights 128.1–128.3°, stand SW side → F 38.2; 25 Jun 2025 18:50 elev 1.2°, azim 298.3°. med-high
- kanazawa time.post 16:25 confirmed (kanazawakeiba.com/race/info-37700, JBCクラシック 9R 16時25分). high. JBC Classic cloth ink yellow #f5c800 confirmed (Commons 2013 Kanazawa JBC Classic photos: Hokko Tarumae "1", Hatano Vainqueur "9" yellow on 紫紺). medium
- kanazawa Hakusan bearingDeg −81 → −83 (OSM peak node 1821390107 true 170.8°, 54.2 km; F 87.8). high
- kanazawa sunAzimDeg −23 → −21 (247.2 − 267.8). minor
- kanazawa screen/board ~30 m inside the rail: a thin roofed structure ~17 m long ~30 m inside the 16 m training-track rail (~48 m inside the race rail), opposite the stand's S half (GSI z18). low
- saga stand lengthM 180, depthM 40 (OSM grandstand way 850680074 182×41 m). medium
- morioka Mt Iwate behind the stand confirmed: true 313.6°, 25.8 km → scene +179 (artistic −28 stays) (OSM node 5214573299; stand NW in GSI). high. Infield: pale ~165×75 m egg shape with round centre; water vs grass unclear (low).
- beach shoreline 40 → 34°; sunAzimDeg −144 → −150; real sun elevation 4.9° (OSM coastline way 130931900 chord 2.3 km at 33.9°, Kujukuri-machi; 23 Sep 2025 05:55 azim 93.6°). med-high

## Uncertain removals suggested
tokyo: "backdrop.landmarks[0].bearingDeg", "infield[0] position"; tokyo-derby: sunAzimDeg note, bearing part of landmarks[0] note; kyoto: "stand.floors", "infield[0] size and distance", "backdrop.landmarks[0]" (on the shore ~80 m; engine draws it at 300), kyoto-tenno-spring sunAzimDeg note; hanshin: "facts.straightProfile (±0.2 m…)"; chukyo: "turf / dirt widths (secondary source)", "facts.straightProfile"; kawasaki: "assumed as at Oi" cloth note, "backdrop.landmarks[0]"; kanazawa: post-time, JBC Classic yellow-ink, "Hakusan … recalled, not fetched"; morioka: the "real bearing ~178" part.

## Other things that looked wrong
- Tokyo base entry's other landmarks were set in the old frame: with the stand facing S (F 177.5), central Fuchu lies behind the stand, so the skyline at 70..115 is wrong; the 大ケヤキ at the 3rd–4th corner should be at the E end (negative bearing); Turf Vision bearing needs re-deriving.
- Urawa saddle cloth: ja.wikipedia ゼッケン says the Sakitama Hai used 紫紺/yellow 2017–2025, white only from 2026, but the entry cites the 2025 race.
- Funabashi: the 2025 JBC Ladies' Classic cloths had pink names.
