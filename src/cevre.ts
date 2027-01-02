// The ground around the garden walls: how far one walks, how high it lies and what stands in the
// way. scripts/avlu-cevre.mjs builds the same ground into the model, src/world.ts walks on it. The
// slope is that of Aktaş köyü, src/aktas.ts, what stands on it is written down in src/koy.ts. All
// sizes are design centimetres, see docs/HARITA.md.
import { AREA, RAISE, border, clamp, slope } from './aktas.ts'
import {
  DRIVE,
  GROVE,
  MASTS,
  PADS,
  YARD,
  fromHouses,
  houses,
  into,
  minaret,
  nearestOn,
  onMound,
  onTop,
  onPiece,
  outsideBox,
  piecesNear,
  planted,
  poles,
  roads,
  rows,
  stands,
  stretch,
  things,
  turned,
  type Piece,
  type Point,
} from './koy.ts'
import * as briket from './briket.ts'
import { APRONS } from './ince.ts'
import * as inis from './inis.ts'
import * as kubbe from './kubbe.ts'
import * as sirt from './sirt.ts'
import * as tepe from './tepe.ts'
import * as vadi from './vadi.ts'
import * as yamac from './yamac.ts'
const BANKS = [...yamac.BANKS, ...vadi.BANKS, ...inis.BANKS, ...sirt.BANKS, ...tepe.BANKS],
  RISES = [
    ...yamac.RISES,
    ...vadi.RISES,
    ...inis.RISES,
    ...sirt.RISES,
    ...briket.RISES,
    ...kubbe.RISES,
    ...tepe.RISES,
  ]
const NONE = -1e6,
  FLAT = -49,
  // The level the map has for our garden. The land of the village runs toward it, our hill rises there.
  BASE = FLAT - RAISE
// The middle line of the garden walls, and the level ground around them on top of the hill.
export const WALLS = { x: [-1564, 1944], y: [-1842, 1720] } as const,
  LAWN = { x: [-2100, 2500], y: [-2500, 3000] } as const
type Frame = { x: readonly [number, number]; y: readonly [number, number] }
const past = ([a, b]: readonly [number, number], v: number) => Math.max(a - v, 0, v - b)
export const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v))
  return t * t * (3 - 2 * t)
}
const frameOf = (line: Point[]): Frame => ({
  x: [Math.min(...line.map((p) => p[0])), Math.max(...line.map((p) => p[0]))],
  y: [Math.min(...line.map((p) => p[1])), Math.max(...line.map((p) => p[1]))],
})
// Distance to a frame from outside, 0 within.
const away = (frame: Frame, x: number, y: number) => Math.hypot(past(frame.x, x), past(frame.y, y))
export const fromWalls = (x: number, y: number) => away(WALLS, x, y)
export const outside = (x: number, y: number) => past(WALLS.x, x) > 0 || past(WALLS.y, y) > 0
// One may walk all over the measured land, up to 60 m before its end. Positive beyond.
const EDGE = 6000
export const beyond = (x: number, y: number) =>
  Math.max(AREA.x[0] + EDGE - x, x - AREA.x[1] + EDGE, AREA.y[0] + EDGE - y, y - AREA.y[1] + EDGE)
// Signed distance to the border of the village, positive within.
const inVillage = (x: number, y: number) => {
  let odd = false
  for (let k = 0; k < border.length; k++) {
    const [ax, ay] = border[k],
      [bx, by] = border[(k + 1) % border.length]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd
  }
  return nearestOn(border, x, y)[0] * (odd ? 1 : -1)
}

// Photos tell how some roads climb. By how much the slope has to be higher there than the map says, as
// [x, y, more, reach]. Around the road the land rises or sinks with it, 60 m away all is as before.
// Where the road around the valley begins a smaller change ends sooner, İnce keeps its ground.
const lifts: [x: number, y: number, more: number, reach: number][] = [],
  LIFT = 6000,
  climbs = RISES.map((line) => ({
    line,
    ...stretch([line[0][0], line[0][1]], [line.at(-1)![0], line.at(-1)![1]]),
  }))
const frame = { x: [Infinity, -Infinity], y: [Infinity, -Infinity] }
function lift(x: number, y: number) {
  if (x < frame.x[0] || x > frame.x[1] || y < frame.y[0] || y > frame.y[1]) return 0
  let near = Infinity,
    sum = 0,
    all = 0
  for (const [px, py, more, reach] of lifts) {
    const d = (px - x) ** 2 + (py - y) ** 2,
      w = 1 / (d + 250000) ** 2
    near = Math.min(near, d / reach ** 2)
    sum += more * w
    all += w
  }
  return (sum / all) * (1 - ease(Math.sqrt(near)))
}
const sinks = stretch(tepe.AROUND.from, tepe.AROUND.to)
// Takes over the heights of the photos for the stretch of a road, evened out over 24 m.
function climb(line: Point[], run: number[], out: Float64Array, n: number) {
  for (const one of climbs) {
    const { line: marks, road, first, last } = one
    if (road !== n) continue
    const plan = marks.map(([x, y]) => [x, y] as Point),
      // The marks by their way along the road.
      way = marks.map(([x, y, z]) => {
        const t = nearestOn(line, x, y)[3],
          k = Math.min(line.length - 2, Math.floor(t))
        return [run[k] + (run[k + 1] - run[k]) * (t - k), z - RAISE]
      }),
      level = (s: number) => {
        const k = Math.max(
            1,
            way.findIndex(([at], n) => n > 0 && (at >= s || n === way.length - 1)),
          ),
          [[a, from], [b, to]] = [way[k - 1], way[k]]
        return from + (to - from) * clamp((s - a) / (b - a || 1), 0, 1)
      }
    // Where the old village road goes on.
    const end = Math.min(line.length - 1, Math.ceil(last))
    let past = -Infinity
    for (let k = Math.ceil(first); k <= Math.floor(last); k++) {
      let [sum, all] = [0, 0]
      for (let q = -5; q <= 5; q++) {
        // Less far toward the ends, so both keep their height.
        const reach = Math.min(1200, run[k] - way[0][0], way.at(-1)![0] - run[k]),
          w = 6 - Math.abs(q)
        sum += level(run[k] + (Math.max(0, reach) * q) / 5) * w
        all += w
      }
      const want = sum / all
      // The lane beside the brick house is cut into a slope that stays as it is, at its end too.
      if (run[k] - past > 350 && !briket.RISES.includes(marks) && !kubbe.RISES.includes(marks)) {
        past = run[k]
        if (tepe.RISES.includes(marks)) {
          // Around our hill the land goes up and down with the road, but not beyond the places from
          // where on both old roads stay as they were, nor at the wall with the graves.
          const more = want - lawned(...line[k], 0),
            reach =
              road === sinks.road
                ? k > sinks.first &&
                  k < sinks.last &&
                  Math.min(3600, 0.8 * (run[end] - run[k]), 0.8 * (run[k] - way[0][0]))
                : road === climbs[climbs.length - tepe.RISES.length].road
                  ? Math.min(LIFT, 0.8 * (run[k] - way[0][0]))
                  : LIFT
          if (reach && reach > 300) lifts.push([line[k][0], line[k][1], more, reach])
        } else {
          const more = want - out[k],
            // Where the road around the valley leaves İnce.
            begins = one === climbs[yamac.RISES.length] && run[k] - way[0][0] < 10000,
            reach = begins
              ? clamp(Math.abs(more) * 15, 2500, LIFT)
              : // The ridge below the lane to the north is narrow, beside it the tea falls steeply.
                sirt.RISES.includes(marks)
                ? clamp(2000 + Math.abs(more) * 2.5, 2400, 4200)
                : LIFT
          lifts.push([line[k][0], line[k][1], more, reach])
        }
      }
      out[k] = want
    }
    for (const axis of ['x', 'y'] as const) {
      const all = plan.map((p) => p[axis === 'x' ? 0 : 1])
      frame[axis][0] = Math.min(frame[axis][0], ...all.map((v) => v - LIFT))
      frame[axis][1] = Math.max(frame[axis][1], ...all.map((v) => v + LIFT))
    }
  }
}

// The tea hill above the road around the valley, −Infinity far from it. The map of heights levels it
// out. From its ridge it falls to both sides, the steeper the farther, until the land there is higher.
// It ends at the road around the valley.
const RIDGE = kubbe.CREST.map(([x, y]): Point => [x, y]),
  TEA = frameOf(RIDGE),
  AROUND = (({ road, first, last }) => roads[road].line.slice(Math.floor(first), Math.ceil(last) + 1))(
    stretch(...kubbe.FOOT),
  ),
  BENDS = frameOf(AROUND),
  // How far along that road each of its points lies.
  ALONG = AROUND.reduce<number[]>(
    (all, [x, y], k) => [
      ...all,
      k ? all[k - 1] + Math.hypot(x - AROUND[k - 1][0], y - AROUND[k - 1][1]) : 0,
    ],
    [],
  )
// Whether a place lies above that road, not in its valley: 0 to 1, growing over 25 m from both ends.
function above(x: number, y: number) {
  if (away(BENDS, x, y) > 7000) return 0
  const [, , , at] = nearestOn(AROUND, x, y),
    k = Math.min(AROUND.length - 2, Math.floor(at)),
    [p, q] = [AROUND[k], AROUND[k + 1]],
    on = ALONG[k] + (ALONG[k + 1] - ALONG[k]) * (at - k)
  return (q[0] - p[0]) * (y - p[1]) > (q[1] - p[1]) * (x - p[0])
    ? 0
    : ease(Math.min(on, ALONG.at(-1)! - on) / 2500)
}
function dome(x: number, y: number) {
  if (away(TEA, x, y) > 6000 || !above(x, y)) return -Infinity
  const [d, px, py, t] = nearestOn(RIDGE, x, y),
    k = Math.min(RIDGE.length - 2, Math.floor(t)),
    [a, b] = [kubbe.CREST[k], kubbe.CREST[k + 1]],
    [, , top, round, road, back] = a.map((v, n) => v + (b[n] - v) * (t - k)),
    // 1 straight toward the valley, −1 to the other side. Around both ends one runs into the other.
    side =
      ((b[0] - a[0]) * (y - py) - (b[1] - a[1]) * (x - px)) /
      (Math.hypot(b[0] - a[0], b[1] - a[1]) * d || 1)
  return top - RAISE - (back + (road - back) * ease((side + 1) / 2)) * (Math.hypot(d, round) - round)
}
// Two slopes meet without an edge.
const higher = (a: number, b: number) => {
  const off = Math.abs(a - b)
  return Math.max(a, b) + (off < 400 ? 60 * Math.log1p(Math.exp(-off / 60)) : 0)
}

// The height of each road along its line, in the points of the line: the slope below it, evened out
// over 50 m and never too steep. Where a road meets an earlier one it takes the height of that.
const levels: Float64Array[] = [],
  YARDS = [yamac, vadi, inis, sirt, tepe, briket].reduce(
    (sum, { OPEN }) => sum + OPEN.length,
    APRONS.length,
  ),
  GRAVEL = tepe.OPEN.length + briket.OPEN.length + APRONS.length
{
  const onEarlier = (n: number, [x, y]: Point, far = 200) => {
    let best = [Infinity, 0]
    for (const p of piecesNear(x, y, 400 + far)) {
      if (p.road >= n) continue
      const [d, t] = onPiece(p, x, y)
      if (d < best[0]) best = [d, levels[p.road][p.k - 1] * (1 - t) + levels[p.road][p.k] * t]
    }
    return best[0] < roads[n].half + far ? best[1] : undefined
  }
  roads.forEach(({ line, kind, half }, n) => {
    const run = [0]
    for (let k = 1; k < line.length; k++)
      run.push(run[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]))
    const raw = line.map(([x, y]) => lawned(x, y)),
      out = new Float64Array(line.length),
      // Our drive and the slabs lie on the level lawn.
      flat = kind === 'taş' || away(LAWN, ...line[Math.floor(line.length / 2)]) === 0
    for (let k = 0; k < line.length; k++) {
      let sum = 0,
        all = 0
      for (let q = 0; q < line.length; q++) {
        const w = 1 - Math.abs(run[q] - run[k]) / 2500
        if (w <= 0) continue
        sum += raw[q] * w
        all += w
      }
      // What passes our hill keeps to the level ground the map has there.
      const lawn = 0.25 * Math.max(0, away(LAWN, ...line[k]) - 500)
      out[k] = flat ? FLAT : clamp(sum / all, BASE - lawn, BASE + lawn)
    }
    // No car climbs more than this. Halfway between the lowest line above the slope and the highest
    // one below it, cuts and banks stay alike.
    const most = kind === 'beton' ? 0.32 : 0.36,
      [top, foot] = [out.slice(), out.slice()]
    for (let k = 1; k < line.length; k++) {
      const rise = most * (run[k] - run[k - 1])
      top[k] = Math.min(top[k], top[k - 1] + rise)
      foot[k] = Math.max(foot[k], foot[k - 1] - rise)
    }
    for (let k = line.length - 2; k >= 0; k--) {
      const rise = most * (run[k + 1] - run[k])
      top[k] = Math.min(top[k], top[k + 1] + rise)
      foot[k] = Math.max(foot[k], foot[k + 1] - rise)
    }
    if (!flat) for (let k = 0; k < line.length; k++) out[k] = (top[k] + foot[k]) / 2
    // Both arms of a tight bend lie side by side at one height.
    const alone = out.slice()
    for (let k = 0; k < line.length; k++)
      for (let q = 0; q < line.length; q++) {
        if (Math.abs(run[q] - run[k]) < 1500) continue
        const d = Math.hypot(line[q][0] - line[k][0], line[q][1] - line[k][1]) - 2 * half,
          share = clamp(1 - d / 300, 0, 1) / 2
        if (share > 0) out[k] += (alone[q] - out[k]) * share * (1 - share)
      }
    if (kind !== 'taş') {
      const long = run.at(-1)!
      for (const [end, from] of [
        [0, (k: number) => run[k]],
        [line.length - 1, (k: number) => long - run[k]],
      ] as const) {
        const meets = onEarlier(n, line[end])
        if (meets === undefined) continue
        const off = meets - out[end],
          reach = Math.min(Math.max(4000, Math.abs(off) * 14), long)
        for (let k = 0; k < line.length; k++) out[k] += off * (1 - ease(from(k) / reach))
      }
    }
    // The yards along the photos lie level with the road they open onto and with the place they lead to.
    if (n >= roads.length - (kind === 'beton' ? YARDS : GRAVEL))
      line.forEach((at, k) => {
        const pad = PADS.find((p) => outsideBox(p.at, p.a, p.half, ...at) < 100)
        out[k] = onEarlier(n, at, 320) ?? pad?.level ?? out[k]
      })
    climb(line, run, out, n)
    // Our drive climbs evenly from the village road to the edge of the lawn.
    if (roads[n] === DRIVE) {
      const top = line.findIndex((at) => away(LAWN, ...at) === 0),
        foot = onEarlier(n, line[0], 320)!
      for (let k = 0; k < line.length; k++)
        out[k] = foot + (FLAT - foot) * clamp(run[k] / run[top], 0, 1)
    }
    levels.push(out)
  })
}
// The bare slope, level where the map has our garden: banks run up and down from its edge.
function lawned(x: number, y: number, more = lift(x, y)) {
  const d = away(LAWN, x, y)
  if (d === 0) return BASE
  const off = slope(x, y) + more - BASE,
    most = 0.62 * d
  return d > 9000 ? BASE + off : BASE + most * Math.tanh(off / most)
}
const yardLevel = lawned(...YARD.at)
// Beside some roads the slope was dug away: how high the steep bank on their upper side is, for each
// point of the line. It counts as positive on the right of the line and negative on its left.
const banks = new Map<number, Float64Array>()
for (const { from, to, high } of BANKS) {
  const { road, first, last } = stretch(from, to),
    { line } = roads[road],
    side = nearestOn(line, ...from)[3] < nearestOn(line, ...to)[3] ? 1 : -1
  if (!banks.has(road)) banks.set(road, new Float64Array(line.length))
  const all = banks.get(road)!
  // It begins and ends over 8 m.
  for (let k = Math.ceil(first); k <= last; k++) {
    const t = ease((Math.min(k - first, last - k) + 0.5) / 4) * high
    if (t > Math.abs(all[k])) all[k] = t * side
  }
}
// The bank rises beside the road, far enough away that no square of the net on its edge is lifted.
// Above it lies a terrace, 12 m behind it all is as before.
const bank = (e: number, high: number) =>
  high * ease((e - 95) / (40 + high * 0.5)) * (1 - ease((e - 950) / 650))
// Between these a wall stands, so each keeps its height up to its edge.
const held = new Set([...vadi.HELD, ...inis.HELD].map(([from, to]) => stretch(from, to).road))
// The valley below the road: the land there is never higher than its sides.
const DALE = vadi.DALE.line.map(([x, y]): Point => [x, y]),
  VALE = frameOf(DALE),
  LEGS = vadi.DALE.legs.map(({ from, to }) => {
    const { road, first, last } = stretch(from, to),
      [a, b] = [Math.ceil(first), Math.floor(last) + 1]
    return { line: roads[road].line.slice(a, b), level: levels[road].slice(a, b) }
  }),
  round = (d: number, by: number) => Math.hypot(d, by) - by
function dale(x: number, y: number) {
  if (away(VALE, x, y) > 4500) return Infinity
  const [d, , , t] = nearestOn(DALE, x, y),
    k = Math.min(DALE.length - 2, Math.floor(t)),
    [, , low, flat] = vadi.DALE.line[k],
    [, , next, steep] = vadi.DALE.line[k + 1]
  let h = low - RAISE + (next - low) * (t - k) + (flat + (steep - flat) * (t - k)) * round(d, 420)
  for (const { line, level } of LEGS) {
    const [d, , , t] = nearestOn(line, x, y),
      k = Math.min(line.length - 2, Math.floor(t))
    h = Math.max(
      h,
      level[k] +
        (level[k + 1] - level[k]) * (t - k) -
        vadi.DALE.fall * round(Math.max(0, d - 350), 160),
    )
  }
  return h
}
// The bed of the brook: how deep the ground lies where it runs, and how far its middle is.
const BROOK = vadi.BROOK.line.map(([x, y]): Point => [x, y]),
  GULLY = frameOf(BROOK)
export function brook(x: number, y: number): [far: number, bed: number] | undefined {
  if (away(GULLY, x, y) > 900) return
  const [d, , , t] = nearestOn(BROOK, x, y),
    k = Math.min(BROOK.length - 2, Math.floor(t)),
    [a, b] = [vadi.BROOK.line[k][2] - RAISE, vadi.BROOK.line[k + 1][2] - RAISE]
  return [d, a + (b - a) * (t - k)]
}
// The hill below our garden: how high the ground lies there at least, and at most. From the lawn it
// falls gently to the heights written down for its edge. Outside that run banks, above the roads
// steep and as ragged as earth is.
const EDGES = tepe.HILL.map(([x, y]): Point => [x, y]),
  RIM = [...EDGES, EDGES[0]],
  CREST = frameOf(RIM),
  // Where its edge is a steep bank.
  STEEP = EDGES.filter((_, k) => tepe.HILL[k][3] > 2),
  // The edge in steps of 1.5 m: place, height and how steep it falls from there.
  rim = tepe.HILL.flatMap((from, k) => {
    const to = tepe.HILL[(k + 1) % tepe.HILL.length],
      n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 150)
    return Array.from({ length: n }, (_, j) => from.map((v, i) => v + ((to[i] - v) * j) / n))
  })
function hill(x: number, y: number): [low: number, high: number] | undefined {
  if (away(CREST, x, y) > 3000) return
  let odd = false
  for (let k = 1; k < RIM.length; k++) {
    const [ax, ay] = RIM[k - 1],
      [bx, by] = RIM[k]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd
  }
  // What is nearest counts most.
  let [edge, steep, all] = [0, 0, 0]
  for (const [px, py, z, fall] of rim) {
    const w = 1 / ((px - x) ** 2 + (py - y) ** 2 + 400) ** 2
    edge += (z - RAISE) * w
    steep += fall * w
    all += w
  }
  edge /= all
  steep /= all
  const far = nearestOn(RIM, x, y)[0]
  if (odd) {
    const lawn = away(LAWN, x, y),
      t = far / (far + lawn),
      wave = 16 * Math.sin(x / 310 + Math.sin(y / 270)) * ease(lawn / 900) * ease(far / 600),
      h = edge + (FLAT - edge) * t * (1.35 - 0.35 * t) + wave
    return [h, h]
  }
  const ragged =
      (24 * Math.sin(x / 130 + 1.3 * Math.sin(y / 190)) + 14 * Math.sin((x - y) / 83)) *
      ease(steep - 1),
    d = Math.max(0, far + ragged)
  return [edge - d * steep, edge + d]
}
// The mound beside the gravel: how far the ground rises there above the road. Toward the road and the
// wide place, `e` from their edge, stands a wall of earth, washed out here and there. On all other sides
// it falls evenly from the edge of its top to its foot, so behind it the slope runs out into the fields.
const { foot: FOOT, high: HIGH, wall: WALL } = tepe.MOUND,
  ROUND = frameOf(tepe.ON_MOUND),
  BESIDE = stretch(tepe.UP.spot(130), tepe.UP.spot(174)).road,
  BAY = stretch(tepe.MOUND.bay[0], tepe.MOUND.bay.at(-1)!).road,
  SUMMIT = [...tepe.TOP, tepe.TOP[0]],
  FRONT = Array.from({ length: Math.floor(tepe.RIM.long) }, (_, k) => tepe.RIM.spot(k, -105)),
  softer = (a: number, b: number) => -26 * Math.log(Math.exp(-a / 26) + Math.exp(-b / 26))
function heap(x: number, y: number, e: number) {
  if (e < 75) return 0
  const washed = 22 + 15 * Math.sin(y / 97 + 1.4 * Math.sin(y / 61)) + 7 * Math.sin(y / 37),
    top =
      HIGH +
      14 * Math.sin(x / 210 + Math.sin(y / 260)) +
      13 * Math.sin(y / 118 + 1.2 * Math.sin(y / 205)),
    off = onTop(x, y) ? 0 : nearestOn(SUMMIT, x, y)[0],
    far = nearestOn(FOOT, x, y)[0]
  return Math.max(0, softer((e - 75 - washed) * WALL, top * ease(far / (far + off || 1))))
}
// How much higher than its middle a filled up place is here, where it slopes along its first side.
const padRise = ({ at, a, half, tilt = 0 }: (typeof PADS)[number], x: number, y: number) =>
  clamp(into(at, a, x, y)[0], -half[0], half[0]) * tilt
// Roads are cut into the slope and stand on banks above it, with a level verge 2 m wide on both
// sides: the squares of the net that cross the edge of a road lie level then. The net below follows this within half a
// metre, good enough for whatever is seen from far away.
export function shape(x: number, y: number, near = piecesNear(x, y, 1700)) {
  if (away(LAWN, x, y) === 0) return FLAT
  const mound = hill(x, y),
    sloping = lawned(x, y),
    sunk = Math.min(0, dale(x, y) - sloping),
    bare = higher(sloping + (sunk && sunk * (1 - above(x, y))), dome(x, y)),
    own = mound ? clamp(bare, ...mound) : bare
  let low = -Infinity,
    high = Infinity,
    sum = 0,
    all = 0,
    walled = false
  const cut = (level: number, d: number) => {
    const reach = Math.max(0, d - 200)
    if (reach > 1450) return
    low = Math.max(low, level - reach * 0.78)
    high = Math.min(high, level + reach * 0.95)
    const w = walled ? 1 / (Math.max(0, d) + 25) ** 3 : 1 / (Math.max(0, d) + 120) ** 2
    sum += level * w
    all += w
  }
  // What a wall holds up rises steeply, but only from the edge of the road on.
  let [most, least] = [Infinity, -Infinity]
  // Only the nearest place of each road counts, else its own bends pull at it.
  const best = new Map<number, [number, number]>(),
    dug = new Map<number, number>()
  for (const p of near) {
    const [d, t] = onPiece(p, x, y),
      e = d - p.half
    if (e > 1650 || (best.get(p.road)?.[0] ?? Infinity) <= e) continue
    const level = levels[p.road][p.k - 1] * (1 - t) + levels[p.road][p.k] * t,
      steep = banks.get(p.road)
    best.set(p.road, [e, level])
    if (held.has(p.road)) walled = true
    if (!steep) continue
    const high = steep[p.k - 1] * (1 - t) + steep[p.k] * t,
      right = (p.b[0] - p.a[0]) * (y - p.a[1]) - (p.b[1] - p.a[1]) * (x - p.a[0])
    dug.set(p.road, high * right > 0 ? level + bank(e, Math.abs(high)) : -Infinity)
  }
  for (const [e, level] of best.values()) {
    cut(level, e)
    const rise = Math.max(0, e - 40) * (walled ? 5 : 2.6)
    most = Math.min(most, level + rise)
    least = Math.max(least, level - rise)
  }
  const yard = outsideBox(YARD.at, YARD.a, YARD.half, x, y)
  if (yard < 1650) cut(yardLevel, yard)
  let h = !all ? own : low > high ? sum / all : clamp(own, low, high)
  // A bank never spills over onto a second road.
  for (const top of dug.values()) h = Math.max(h, Math.min(top, most))
  if (mound) h = Math.max(h, Math.min(mound[0], most))
  if (onMound(x, y)) {
    // Its back reaches farther than the roads are asked for.
    const { line, half } = roads[BESIDE],
      [d, , , t] = nearestOn(line, x, y),
      k = Math.min(line.length - 2, Math.floor(t)),
      level = levels[BESIDE][k] + (levels[BESIDE][k + 1] - levels[BESIDE][k]) * (t - k),
      e = Math.min(best.get(BESIDE)?.[0] ?? d - half, best.get(BAY)?.[0] ?? Infinity),
      rise = heap(x, y, e)
    h = Math.max(h, h + (level - h) * Math.min(1, rise / HIGH) + rise)
  }
  // Places that people filled up or dug out. The roads beside them keep their height.
  for (const pad of PADS) {
    if (Math.abs(x - pad.at[0]) > 2400 || Math.abs(y - pad.at[1]) > 2400) continue
    const d = Math.max(0, outsideBox(pad.at, pad.a, pad.half, x, y))
    if (d >= 1700) continue
    const level = pad.level + (pad.tilt ? padRise(pad, x, y) : 0)
    if (!pad.cut) h = Math.max(h, level - d * pad.bank)
    h = Math.min(h, level + d * pad.bank)
    if (pad.wall) h = Math.max(least, Math.min(most, h))
  }
  const water = brook(x, y)
  if (water) {
    // The road lies on a channel there, its two ends stand upright.
    let road = -Infinity
    for (const [e, level] of best.values()) road = Math.max(road, level - Math.max(0, e - 40) * 5)
    h = Math.min(h, Math.max(water[1] + Math.max(0, water[0] - vadi.BROOK.half) * 0.85, road))
  }
  return h
}

// The ground is a net of squares, two triangles each: 1.7 m wide on a road, half of that along the
// photos and below a steep bank, and wider the farther away, up to 27 m. Model and walk read the same ones. A square is known by
// its low corner and its width, both in steps of 85 cm.
export const MESH = 85
const ROOT = 128
export const NET = {
  wide: 2 * Math.round((AREA.x[1] - AREA.x[0]) / MESH / 2),
  high: 2 * Math.round((AREA.y[1] - AREA.y[0]) / MESH / 2),
} as const
export const place = (i: number, j: number): Point => [AREA.x[0] + i * MESH, AREA.y[0] + j * MESH]
export type Leaf = { i: number; j: number; n: number }
type Cell = Leaf & { near: Piece[]; kids?: Cell[] | null }
const gravel = new Set(tepe.BANKS.map(({ from, to }) => stretch(from, to).road))
const seen = [
  ...[
    [yamac.RISES[0][0], yamac.RISES[0].at(-1)!],
    ...vadi.SEEN,
    ...inis.SEEN,
    ...sirt.SEEN,
    ...briket.SEEN,
  ].map(([a, b]) => stretch([a[0], a[1]], [b[0], b[1]])),
  ...tepe.SEEN.map(({ from, to }) => stretch(from, to)),
]
const wanted = (x: number, y: number, size: number, near: Piece[]) => {
  // How fine the ground must be here, for a square of this size around its middle.
  const r = size * 0.7072
  let fine = 2720
  const ask = (d: number, base: number) => {
    fine = Math.min(fine, Math.max(base, Math.max(0, d - r) * 0.55))
  }
  for (const p of near) {
    const { kind, half } = p,
      d = onPiece(p, x, y)[0] - half
    ask(d - 120, kind === 'toprak' && fromWalls(x, y) > 16000 ? 340 : 170)
    // Along the photos the concrete itself shows wet spots and joints.
    if (seen.some(({ road, first, last }) => p.road === road && p.k > first && p.k <= last))
      ask(d - 60, 85)
    const steep = banks.get(p.road)
    const dug = steep ? Math.max(Math.abs(steep[p.k]), Math.abs(steep[p.k - 1])) : 0
    // Behind the low banks on the way to our hill nothing needs it.
    if (dug) ask(d - (gravel.has(p.road) ? Math.min(480, 140 + dug) : 480), 85)
  }
  ask(outsideBox(YARD.at, YARD.a, YARD.half, x, y) - 120, 170)
  const water = brook(x, y)
  if (water) ask(water[0] - vadi.BROOK.half - 60, 85)
  for (const { at, a, half, wall } of PADS) ask(outsideBox(at, a, half, x, y) - 250, wall ? 85 : 170)
  if (away(CREST, x, y) < 1500) ask(nearestOn(STEEP, x, y)[0] - 330, 85)
  if (away(ROUND, x, y) < 1500) {
    ask(nearestOn(FRONT, x, y)[0] - 130, 85)
    if (onMound(x, y)) ask(0, 340)
  }
  // The tea hill is round against the sky, and no steps show in its rows.
  if (away(TEA, x, y) < 5000) ask(rows(x, y) ? 0 : nearestOn(RIDGE, x, y)[0] - 1800, 340)
  const lawn = away(LAWN, x, y)
  ask(lawn - 300, lawn === 0 && r < 340 ? 680 : 340)
  if (fromHouses(x, y) < 1500) ask(fromHouses(x, y), 680)
  if (inVillage(x, y) > -r) fine = Math.min(fine, 1360)
  return fine
}
const split = (cell: Cell) => {
  if (cell.kids !== undefined) return cell.kids
  const { i, j, n, near } = cell,
    size = n * MESH,
    [x, y] = place(i + n / 2, j + n / 2)
  if (n === 1 || size <= wanted(x, y, size, near)) return (cell.kids = null)
  const h = n / 2
  return (cell.kids = [
    [i, j],
    [i + h, j],
    [i, j + h],
    [i + h, j + h],
  ].map(([a, b]) => {
    const [px, py] = place(a + h / 2, b + h / 2),
      reach = h * MESH * 0.7072 + 5000
    return {
      i: a,
      j: b,
      n: h,
      near: near.filter((p) => onPiece(p, px, py)[0] - p.half < reach),
    }
  }))
}
const roots = new Map<number, Cell>()
const root = (i: number, j: number) => {
  const at = i * 4096 + j
  let cell = roots.get(at)
  if (!cell) {
    const [x, y] = place(i + ROOT / 2, j + ROOT / 2)
    roots.set(
      at,
      (cell = { i, j, n: ROOT, near: [...new Set(piecesNear(x, y, ROOT * MESH * 0.5 + 5000))] }),
    )
  }
  return cell
}
// The square at a place, given in steps of 85 cm.
export function leaf(p: number, q: number): Leaf {
  p = clamp(p, 0, NET.wide - 1e-6)
  q = clamp(q, 0, NET.high - 1e-6)
  let cell = root(Math.floor(p / ROOT) * ROOT, Math.floor(q / ROOT) * ROOT)
  for (let kids; (kids = split(cell)); )
    cell = kids[(p >= cell.i + cell.n / 2 ? 1 : 0) + (q >= cell.j + cell.n / 2 ? 2 : 0)]
  return cell
}
export function* leaves(): Generator<Leaf> {
  const walk = function* (cell: Cell): Generator<Leaf> {
    const kids = split(cell)
    if (kids) for (const kid of kids) yield* walk(kid)
    else yield cell
  }
  for (let j = 0; j < NET.high; j += ROOT)
    for (let i = 0; i < NET.wide; i += ROOT) yield* walk(root(i, j))
}
const heights = new Map<number, number>()
// The height of a knot. One on the side of a wider square lies on the line between its corners, so
// no gap opens between wide and narrow squares.
export function knot(i: number, j: number): number {
  const at = i * 8192 + j
  let h = heights.get(at)
  if (h !== undefined) return h
  let wide: Leaf | undefined
  for (const [a, b] of [
    [-0.5, -0.5],
    [0.5, -0.5],
    [-0.5, 0.5],
    [0.5, 0.5],
  ]) {
    if (i + a < 0 || j + b < 0 || i + a > NET.wide || j + b > NET.high) continue
    const c = leaf(i + a, j + b),
      corner = (i === c.i || i === c.i + c.n) && (j === c.j || j === c.j + c.n)
    if (!corner && (!wide || c.n > wide.n)) wide = c
  }
  if (!wide) h = shape(...place(i, j))
  else if (i === wide.i || i === wide.i + wide.n) {
    const t = (j - wide.j) / wide.n
    h = knot(i, wide.j) * (1 - t) + knot(i, wide.j + wide.n) * t
  } else {
    const t = (i - wide.i) / wide.n
    h = knot(wide.i, j) * (1 - t) + knot(wide.i + wide.n, j) * t
  }
  heights.set(at, h)
  return h
}
// Each square is cut from its low corner to its high one.
export function land(x: number, y: number) {
  const p = (x - AREA.x[0]) / MESH,
    q = (y - AREA.y[0]) / MESH,
    { i, j, n } = leaf(p, q),
    a = (p - i) / n,
    b = (q - j) / n,
    low = knot(i, j),
    high = knot(i + n, j + n),
    turn = a > b ? knot(i + n, j) : knot(i, j + n)
  return a > b ? low + (turn - low) * a + (high - turn) * b : low + (turn - low) * b + (high - turn) * a
}

// All that stands in the way: turned boxes, `r` more around each.
type Block = { at: Point; a: number; size: readonly [number, number, number, number]; r: number }
const BODY = 24 // half the width of a visitor
const dot = (at: Point, r: number): Block => ({ at, a: 0, size: [0, 0, 0, 0], r })
export const blocks: Block[] = [
  ...planted.map(({ at, r }) => dot(at, r)),
  ...poles.map(({ at }) => dot(at, 16 + BODY)),
  ...MASTS.map(({ at, kind }) =>
    dot(at, { kafes: 46, verici: 160, ahşap: 16, eski: 16, beton: 16, pilon: 70 }[kind] + BODY),
  ),
  ...houses.map(({ at, a, half: [u, v], type }): Block => {
    // The cabins of İndra stand on a wooden terrace. The mosque has a porch, and its eaves reach the
    // slope behind it, like those of the sheds.
    const cabin = type === 'indra' && u * v <= 160000,
      [side, front] = cabin ? [160, 385] : type === 'cami' ? [100, 285] : [type === 'ek' ? 30 : 0, 0]
    return { at, a, size: [-u - side, u + side, -v - side, v + Math.max(side, front)], r: BODY + 12 }
  }),
  ...houses.flatMap(({ at, a, more = [] }) =>
    more.map((size): Block => ({ at, a, size, r: BODY + 12 })),
  ),
  { ...minaret, size: [-120, 120, -120, 120], r: BODY },
  ...things.map(({ at, a, half: [u, v] }): Block => ({ at, a, size: [-u, u, -v, v], r: BODY })),
]
const gap = ({ at, a, size, r }: Block, x: number, y: number) => {
  const [u, v] = a ? into(at, a, x, y) : [x - at[0], y - at[1]]
  return away({ x: [size[0], size[1]], y: [size[2], size[3]] }, u, v) - r
}
// Which of them are near: a table of squares, 6.8 m wide, with all that reaches 3 m around them. The
// trees of the forest join in when somebody first comes by.
const table = new Map<number, Block[]>(),
  cell = (i: number, j: number) => i * 8192 + j,
  add = (key: number, b: Block) => {
    if (!table.has(key)) table.set(key, [])
    table.get(key)!.push(b)
  }
for (const b of blocks) {
  const { at, a, size } = b,
    corners = [
      [size[0], size[2]],
      [size[1], size[2]],
      [size[1], size[3]],
      [size[0], size[3]],
    ].map(([u, v]) => turned(at, a, u, v)),
    [x0, x1] = [Math.min(...corners.map((p) => p[0])), Math.max(...corners.map((p) => p[0]))],
    [y0, y1] = [Math.min(...corners.map((p) => p[1])), Math.max(...corners.map((p) => p[1]))],
    more = b.r + 310
  for (let i = Math.floor((x0 - more) / GROVE); i <= Math.floor((x1 + more) / GROVE); i++)
    for (let j = Math.floor((y0 - more) / GROVE); j <= Math.floor((y1 + more) / GROVE); j++)
      if (gap(b, (i + 0.5) * GROVE, (j + 0.5) * GROVE) <= GROVE * 0.71 + 310) add(cell(i, j), b)
}
const known = new Map<number, Block[]>()
function nearby(x: number, y: number) {
  const [i, j] = [Math.floor(x / GROVE), Math.floor(y / GROVE)],
    key = cell(i, j)
  let found = known.get(key)
  if (!found) {
    found = [...(table.get(key) ?? [])]
    for (let p = i - 1; p <= i + 1; p++)
      for (let q = j - 1; q <= j + 1; q++) {
        const tree = stands(p, q)
        if (tree) found.push(dot(tree.at, tree.r))
      }
    known.set(key, found)
  }
  return found
}

// Free space around someone outside the garden, up to the nearest wall, house or tree. Only the
// first 3 m count.
export const space = (x: number, y: number) =>
  nearby(x, y).reduce((d, b) => Math.min(d, gap(b, x, y)), Math.min(fromWalls(x, y), -beyond(x, y)))

// The height of the ground where one may stand, or −1 000 000.
export function meadow(x: number, y: number) {
  // The gates cross the wall, the walk grid knows the ground between them.
  if (Math.max(past(WALLS.x, x), past(WALLS.y, y)) < 32 || beyond(x, y) > 0) return NONE
  for (const b of nearby(x, y)) if (gap(b, x, y) < 0) return NONE
  return land(x, y)
}
