// Numeric check of the race-mode field: do runners' bodies overlap, and how smoothly do they move?
// Extracts the race code straight from index.html, so it always tests what the page runs.
// usage: node research/race-check.js . [--heroes N] [--races N] [--width M] [--verbose]
//   --heroes N: how many roster horses to try as the hero (default: all); --races N: races per hero (default 2);
//   --width M: the course width, rail to rail (default 30); --runners N: the field size (default 18);
//   --verbose: list runners far from their story spot at t = 21 s
const fs = require('fs'), path = require('path')
const dir = process.argv[2]
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? Number(process.argv[i + 1]) : d }
const VERBOSE = process.argv.includes('--verbose')
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
const a = html.indexOf('const RACE = {'), b = html.indexOf('function spawnField() {')
if (a < 0 || b < 0) throw new Error('race block not found')
const block = html.slice(a, b)
const stall = /const stallOut = [^\n]+/.exec(html)[0]
const w = {}
Function('window', fs.readFileSync(path.join(dir, 'data', 'horses.js'), 'utf8'))(w)
const ROSTER = w.HORSES.filter((h) => h && h.id && h.coat).sort((x, y) => (x.born ?? 9999) - (y.born ?? 9999) || x.en.localeCompare(y.en))
const stubs = `
const TAU = Math.PI * 2;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x)), lerp = (p, q, t) => (1 - t) * p + t * q; // as THREE.MathUtils
const smooth01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const smoothstep = (p, q, x) => smooth01((x - p) / (q - p));
function mulberry32(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const V = () => ({}); const state = { race: true, loc: { builder: 'track' }, gait: 'race' };
`
const api = new Function('ROSTER', 'WIDTH', stubs + stall + '\n' + block +
  '\nreturn { RACE, planRace, raceSpot, raceLayout, raceField, setPlan: (p) => { racePlan = p }, hasWidth: typeof raceWidth !== "undefined" ? (m) => { raceWidth = m } : null, setRunners: typeof setField !== "undefined" ? setField : null }')(ROSTER, arg('width', 30))
const { RACE } = api
if (api.hasWidth) api.hasWidth(arg('width', 30))
const RUNNERS = arg('runners', 18)
if (api.setRunners) api.setRunners(RUNNERS)

// body outline used for the check (independent of whatever shape the page's solver uses): the convex hull of a
// runner with its jockey seen from above, measured from the model above 0.9 m (El Condor Pasa in the race gallop):
// nose at +1.7 m, widest 0.70 m at the rider's knees, rump at -1.0 m. The thin streaming tail (to -1.8 m) is left out.
const HALF = [[1.7, 0.06], [0.5, 0.35], [0.3, 0.35], [-0.7, 0.25], [-1.0, 0.10]]
const OUTLINE = [...HALF, ...HALF.slice().reverse().map(([x, z]) => [x, -z])]
function poly(x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); return OUTLINE.map(([px, pz]) => [x + px * c - pz * s, z + px * s + pz * c]) }
function obbDepth(ax, az, ayaw, bx, bz, byaw) {
  // separating-axis test for two convex outlines; returns the penetration depth (m) or 0
  const A = poly(ax, az, ayaw), B = poly(bx, bz, byaw)
  let min = 1e9
  for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
    const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % P.length], L = Math.hypot(x1 - x0, z1 - z0)
    const ux = (z1 - z0) / L, uz = -(x1 - x0) / L
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9
    for (const [x, z] of A) { const d = x * ux + z * uz; a0 = Math.min(a0, d); a1 = Math.max(a1, d) }
    for (const [x, z] of B) { const d = x * ux + z * uz; b0 = Math.min(b0, d); b1 = Math.max(b1, d) }
    const d = Math.min(a1, b1) - Math.max(a0, b0)
    if (d <= 0) return 0
    min = Math.min(min, d)
  }
  return min
}
const PHASES = [['gate 0-8', 0, 8], ['settle 8-14', 8, 14], ['back 14-22', 14, 22], ['turn 22-33', 22, 33], ['straight 33-45', 33, 45], ['after 45-52', 45, 52]]
const tot = { races: 0, frames: 0, pairFrames: 0, overlapPF: 0, deepPF: 0, maxDepth: 0, worst: null, byPhase: PHASES.map(() => ({ pf: 0, max: 0 })),
  maxLatAcc: 0, maxLatAccHero: 0, maxYawRate: 0, maxYaw: 0, minOut: 1e9, maxOut: -1e9, orderMismatch: 0, racesWithOverlap: 0, maxLatSpeed: 0, maxRelSpeed: 0, heroOutside: 0, maxDev: 0 }
const DEV_T = [6, 10, 14, 18, 21, 30, 34, 38, 44], devs = DEV_T.map(() => ({ lat: [], lon: [] }))
const lanes = [], heroLanes = []
const heroes = ROSTER.filter((h) => h.silks)
const NH = arg('heroes', heroes.length), NR = arg('races', 2), DT = 1 / 30
const t0 = Date.now()
for (let hi = 0; hi < NH; hi++) {
  const hero = heroes[Math.floor((hi * heroes.length) / NH)]
  for (let rn = 0; rn < NR; rn++) {
    const entries = [{ h: hero, number: Math.min(RUNNERS, Math.max(1, hero.saddleNumber ?? 1)), hero: true }, ...api.raceField(hero).map((e) => ({ ...e }))]
    const plan = api.planRace(entries, 101 + rn)
    api.setPlan(plan)
    tot.races++
    lanes.push(Math.max(...plan.filter((e) => !e.hero).map((e) => e.lane))); heroLanes.push(plan[0].lane)
    let raceOverlap = false, prev = null, prev2 = null, prevYaw = null, off = 0, offMax = 0, offAny = 0, offAnyMax = 0, blocked = false
    const offRun = plan.map(() => 0)
    for (let t = 0; t < RACE.secs - 0.06; t += DT) {
      const now = api.raceLayout(t), NEWH = html.includes('was = raceLayout(t - 0.1)'), soon = api.raceLayout(t + (NEWH ? 0.1 : 0.05)), was = NEWH ? api.raceLayout(t - 0.1) : now, win = NEWH ? 0.2 : 0.05
      const n = plan.length
      const yaw = now.xs.map((_, i) => Math.atan2(soon.outs[i] - was.outs[i], RACE.speed * win + soon.xs[i] - was.xs[i]))
      tot.frames++
      const ph = PHASES.findIndex(([, p, q]) => t >= p && t < q)
      for (let i = 0; i < n; i++) {
        tot.minOut = Math.min(tot.minOut, now.outs[i]); tot.maxOut = Math.max(tot.maxOut, now.outs[i])
        tot.maxYaw = Math.max(tot.maxYaw, Math.abs(yaw[i]))
        for (let j = i + 1; j < n; j++) {
          tot.pairFrames++
          if (Math.abs(now.xs[i] - now.xs[j]) > 3.6 || Math.abs(now.outs[i] - now.outs[j]) > 3.6) continue
          const d = obbDepth(now.xs[i], now.outs[i], yaw[i], now.xs[j], now.outs[j], yaw[j])
          if (d > 0.03) {
            tot.overlapPF++; raceOverlap = true
            tot.byPhase[ph].pf++; tot.byPhase[ph].max = Math.max(tot.byPhase[ph].max, d)
            if (d > 0.15) tot.deepPF++
            if (d > tot.maxDepth) { tot.maxDepth = d; tot.worst = `${hero.id} race ${rn} t=${t.toFixed(2)} ${plan[i].h.id} x ${plan[j].h.id} dx=${(now.xs[i] - now.xs[j]).toFixed(2)} dz=${(now.outs[i] - now.outs[j]).toFixed(2)}` }
          }
        }
      }
      if (prev && prev2) for (let i = 0; i < n; i++) {
        const acc = (now.outs[i] - 2 * prev.outs[i] + prev2.outs[i]) / (DT * DT)
        if (Math.abs(acc) > tot.maxLatAcc) tot.accAt = `${hero.id} race ${rn} t=${t.toFixed(2)} ${plan[i].h.id}${plan[i].hero ? ' (HERO)' : ''}`
        if (Math.abs(acc) > 6) tot.accSpikes = (tot.accSpikes || 0) + 1
        tot.maxLatAcc = Math.max(tot.maxLatAcc, Math.abs(acc))
        if (i === 0) tot.maxLatAccHero = Math.max(tot.maxLatAccHero, Math.abs(acc))
        tot.maxLatSpeed = Math.max(tot.maxLatSpeed, Math.abs(now.outs[i] - prev.outs[i]) / DT)
        tot.maxRelSpeed = Math.max(tot.maxRelSpeed, Math.abs((now.xs[i] - prev.xs[i]) / DT))
        tot.maxYawRate = Math.max(tot.maxYawRate, Math.abs(yaw[i] - prevYaw[i]) / DT)
      }
      // how far each runner is from where the story wants it (after the field has settled)
      if (t > 16 && t < 22) plan.forEach((e, i) => { const [, o] = api.raceSpot(e, t); tot.maxDev = Math.max(tot.maxDev, Math.abs(o - now.outs[i])) })
      // a runner abreast and outside the hero blocks the stand-side camera: counted in the settled back straight
      if (t > 16 && t < 22) for (let i = 1; i < n; i++) if (Math.abs(now.xs[i]) < 2.2 && now.outs[i] > now.outs[0] + 0.2) { tot.heroOutside++; blocked = true; break }
      // how long each runner stays away from its story spot (over 1 m sideways or 3 m along), longest spell
      { const g0 = api.raceSpot(plan[0], t)[0]
        plan.forEach((e, i) => { const [g, o] = api.raceSpot(e, t); const away = Math.abs(o - now.outs[i]) > 1 || Math.abs((i ? g0 - g : 0) - now.xs[i]) > 3 || (i === 0 && false)
          offRun[i] = away ? offRun[i] + DT : 0
          if (i === 0) offMax = Math.max(offMax, offRun[0]); else offAnyMax = Math.max(offAnyMax, offRun[i]) }) }
      prev2 = prev; prev = now; prevYaw = yaw
    }
    DEV_T.forEach((T, q) => { const L = api.raceLayout(T), g0 = api.raceSpot(plan[0], T)[0]; plan.forEach((e, i) => { const [g, o] = api.raceSpot(e, T); devs[q].lat.push(Math.abs(o - L.outs[i])); devs[q].lon.push(Math.abs((g0 - g) - L.xs[i])) }) })
    if (VERBOSE) for (const T of [21]) { const L = api.raceLayout(T), g0 = api.raceSpot(plan[0], T)[0]; plan.forEach((e, i) => { const [g, o] = api.raceSpot(e, T); const dl = o - L.outs[i], da = (g0 - g) - L.xs[i]; if (Math.abs(dl) > 1 || Math.abs(da) > 3) { console.log(`STUCK ${hero.id} race ${rn} t=${T}: ${e.h.id}${e.hero ? ' (HERO)' : ''} style ${e.style} story gap ${g.toFixed(1)} out ${o.toFixed(2)} lane ${e.lane} | actual x ${L.xs[i].toFixed(1)} (story ${(g0 - g).toFixed(1)}) out ${L.outs[i].toFixed(2)}`); const near = plan.map((f, j) => [f, j]).filter(([f, j]) => j !== i && Math.abs(L.xs[j] - L.xs[i]) < 7 && Math.abs(L.outs[j] - L.outs[i]) < 4).map(([f, j]) => `${f.h.id}${f.hero ? '(H)' : ''} dx ${(L.xs[j] - L.xs[i]).toFixed(1)} dz ${(L.outs[j] - L.outs[i]).toFixed(2)} lane ${f.lane}`); console.log('   near: ' + near.join(' ; ')) } }) }
    tot.heroOff = Math.max(tot.heroOff || 0, offMax); tot.anyOff = Math.max(tot.anyOff || 0, offAnyMax)
    if (offMax > 10) { tot.heroStuck = (tot.heroStuck || 0) + 1; tot.heroStuckAt = `${hero.id} race ${rn}` }
    if (offAnyMax > 10) tot.anyStuck = (tot.anyStuck || 0) + 1
    if (blocked) tot.blockedRaces = (tot.blockedRaces || 0) + 1
    if (raceOverlap) tot.racesWithOverlap++
    // finishing order at the post: does the order on the track match the planned places?
    const fin = api.raceLayout(RACE.post + 0.5)
    const order = plan.map((e, i) => [fin.xs[i], e.place]).sort((p, q) => q[0] - p[0]).map((x) => x[1])
    if (order.some((p, i) => p !== i + 1)) tot.orderMismatch++
  }
}
const pct = (x) => (100 * x).toFixed(3) + '%'
console.log(`races ${tot.races}, frames ${tot.frames}, ${((Date.now() - t0) / 1000).toFixed(1)} s`)
console.log(`body overlaps (>3 cm): ${tot.overlapPF} pair-frames = ${(tot.overlapPF / tot.frames).toFixed(3)} per frame; deep (>15 cm): ${tot.deepPF}; races with any: ${tot.racesWithOverlap}/${tot.races}`)
console.log(`max depth ${tot.maxDepth.toFixed(3)} m at ${tot.worst}`)
console.log('by phase: ' + PHASES.map(([nm], i) => `${nm}: ${tot.byPhase[i].pf} (max ${tot.byPhase[i].max.toFixed(2)})`).join(' | '))
console.log(`out from rail: min ${tot.minOut.toFixed(2)} max ${tot.maxOut.toFixed(2)} | max lateral speed ${tot.maxLatSpeed.toFixed(2)} m/s, lateral accel ${tot.maxLatAcc.toFixed(1)} (hero ${tot.maxLatAccHero.toFixed(1)}) m/s2 | max rel speed ${tot.maxRelSpeed.toFixed(1)} m/s`)
console.log(`max yaw ${(tot.maxYaw * 57.3).toFixed(1)} deg, max yaw rate ${(tot.maxYawRate * 57.3).toFixed(0)} deg/s | finishing order differs from plan in ${tot.orderMismatch}/${tot.races} races | max lateral distance from the story lane (t 16-22): ${tot.maxDev.toFixed(2)} m`)
console.log(`hero: longest spell away from its story spot ${(tot.heroOff || 0).toFixed(1)} s; races with a spell over 10 s: ${tot.heroStuck || 0}${tot.heroStuckAt ? ' (last: ' + tot.heroStuckAt + ')' : ''}; races with a runner abreast outside it in the back straight (t 16-22): ${tot.blockedRaces || 0} | other runners: longest spell ${(tot.anyOff || 0).toFixed(1)} s, races with one over 10 s: ${tot.anyStuck || 0}`)

const q = (a, f) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(f * b.length))] }
console.log('distance from the story spot (m), by story time: sideways median / 90% / max, share over 0.5 m | along (relative to the hero) 90% / max')
DEV_T.forEach((T, i) => { const d = devs[i]; console.log(`  t=${String(T).padStart(2)}: ${q(d.lat, 0.5).toFixed(2)} / ${q(d.lat, 0.9).toFixed(2)} / ${q(d.lat, 1).toFixed(2)}, ${(100 * d.lat.filter((x) => x > 0.5).length / d.lat.length).toFixed(1)}% | ${q(d.lon, 0.9).toFixed(2)} / ${q(d.lon, 1).toFixed(2)}`) })

const hist = (a) => { const m = {}; for (const x of a) m[x] = (m[x] || 0) + 1; return Object.keys(m).sort((x, y) => x - y).map((k) => `${k}:${m[k]}`).join(' ') }
console.log(`outermost lane of the field per race (0 = rail): ${hist(lanes)} | hero lane: ${hist(heroLanes)}`)
console.log(`worst sideways accel at ${tot.accAt}; samples over 6 m/s2: ${tot.accSpikes || 0}`)
const fails = []
if (tot.overlapPF) fails.push(`${tot.overlapPF} overlapping pair-frames`)
if (tot.orderMismatch) fails.push(`finishing order differs from the plan in ${tot.orderMismatch} races`)
if (tot.heroStuck) fails.push(`the hero is away from its story spot for over 10 s in ${tot.heroStuck} races`)
if (tot.blockedRaces) fails.push(`a runner is abreast outside the hero in the back straight in ${tot.blockedRaces} races`)
console.log(fails.length ? 'FAIL: ' + fails.join('; ') : 'PASS: no overlaps, the planned finishing order, the hero on its story and in view')
process.exitCode = fails.length ? 1 : 0
