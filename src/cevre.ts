// The ground around the garden walls: how far one walks, how high it lies and what stands in the
// way. scripts/avlu-cevre.mjs builds the same ground into the model, src/world.ts walks on it. What
// stands in the village is written down in src/koy.ts. All sizes are design centimetres, see
// docs/HARITA.md.
import {
  bushes,
  fields,
  houses,
  inside,
  nearestOn,
  outline,
  poles,
  rails,
  roads,
  rocks,
  things,
  trees,
  turned,
  wholeOf,
  type Point,
} from './koy.ts'
const NONE = -2000,
  FLAT = -49
// The middle line of the garden walls, and the level ground around them.
export const WALLS = { x: [-1564, 1944], y: [-1842, 1720] } as const,
  LAWN = { x: [-2100, 2500], y: [-2500, 3000] } as const
type Frame = { x: readonly [number, number]; y: readonly [number, number] }
const past = ([a, b]: readonly [number, number], v: number) => Math.max(a - v, 0, v - b)
export const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v))
  return t * t * (3 - 2 * t)
}
// Distance to a frame from outside, 0 within.
const away = (frame: Frame, x: number, y: number) => Math.hypot(past(frame.x, x), past(frame.y, y))
export const fromWalls = (x: number, y: number) => away(WALLS, x, y)
export const outside = (x: number, y: number) => past(WALLS.x, x) > 0 || past(WALLS.y, y) > 0

// Positive behind the wooden fence at the edge of the forest.
export const behind = (x: number, y: number) => -inside(x, y)
// 1 on the side of the village, 0 behind the house.
export const uphill = (y: number) => ease((y + 2600) / 7600)

// How the ground leaves the lawn. Toward the mountains it falls, so they stay in sight from the
// garden. On the other side the village climbs a gentle slope, and the forest above it closes the
// view. The two sides stay almost level.
function hills(x: number, y: number) {
  const dx = past(LAWN.x, x),
    rear = Math.max(0, LAWN.y[0] - y),
    front = Math.max(0, y - LAWN.y[1]),
    d = Math.hypot(dx, rear, front)
  if (d === 0) return FLAT
  const knoll = (px: number, py: number, r: number, h: number) =>
      h * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (r * r)),
    waves = 46 * Math.sin(x / 1150 + 0.3) * Math.cos(y / 1300) + 20 * Math.sin(x / 520 + y / 640 + 1),
    e = Math.max(0, behind(x, y)),
    k = uphill(y),
    // The ridge above the village is not even.
    ridge = 0.3 + 0.07 * Math.sin(x / 2900 + 1) + 0.05 * Math.sin(x / 1250 + y / 2300)
  return (
    FLAT +
    (0.13 * front * front) / (front + 3000) -
    (0.07 * rear * rear) / (rear + 1200) +
    (waves +
      knoll(-9800, 10600, 3800, 420) +
      knoll(-1500, 14600, 3000, 200) -
      knoll(9200, 1500, 3600, 130) +
      knoll(-9000, 1800, 3000, 70)) *
      ease(d / 2200) +
    (k * ridge * e * e) / (e + 1100) -
    ((1 - k) * 0.42 * e * e) / (e + 700)
  )
}
// Roads and houses cut level places into the slope.
const boxes = roads.map(({ line, half }) => ({
  x: [Math.min(...line.map((p) => p[0])) - half - 600, Math.max(...line.map((p) => p[0])) + half + 600],
  y: [Math.min(...line.map((p) => p[1])) - half - 600, Math.max(...line.map((p) => p[1])) + half + 600],
}))
const pads = houses.map(({ at, a, type }) => {
  const [l, r, b, f] = wholeOf(type),
    middle = turned(at, a, (l + r) / 2, (b + f) / 2)
  // The front lies nearly level with the road before it, the back is cut into the slope.
  const z = 0.45 * hills(...turned(at, a, 0, f + 200)) + 0.55 * hills(...middle)
  return { at, a, size: [l - 110, r + 110, b - 110, f + 130] as const, middle, z }
})
export const into = (at: Point, a: number, x: number, y: number): Point => {
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)],
    [dx, dy] = [x - at[0], y - at[1]]
  return [dx * c + dy * s, dy * c - dx * s]
}
function slope(x: number, y: number) {
  let sum = 0,
    all = 0,
    most = 0
  const cut = (z: number, w: number) => {
    if (w <= 0) return
    sum += z * w * w
    all += w * w
    most = Math.max(most, w)
  }
  roads.forEach(({ line, half }, k) => {
    const { x: bx, y: by } = boxes[k]
    if (x < bx[0] || x > bx[1] || y < by[0] || y > by[1]) return
    const [d, px, py] = nearestOn(line, x, y)
    cut(hills(px, py), 1 - ease((d - half - 60) / 560))
  })
  for (const { at, a, size, middle, z } of pads) {
    if (Math.hypot(x - middle[0], y - middle[1]) > 1700) continue
    const [u, v] = into(at, a, x, y)
    cut(z, 1 - ease(away({ x: [size[0], size[1]], y: [size[2], size[3]] }, u, v) / 640))
  }
  const own = hills(x, y)
  return all ? own + (sum / all - own) * most : own
}

// The ground is a net of triangles, 1.7 m wide where one walks and wider in the forest. Model and
// walk read the same ones. Its lines run along the garden walls, no mesh lies between those.
export const MESH = 170
function lines(
  [a, b]: readonly [number, number],
  near: number,
  far: number,
  low: number,
  high: number,
) {
  const run = (from: number, to: number, end: number) => {
    const way = Math.sign(end - from),
      out: number[] = []
    let at = from,
      step = MESH
    while ((end - at) * way > 0) {
      if ((at - to) * way > 0) step = Math.min(700, step * 1.22)
      at += step * way
      out.push(at)
    }
    return out
  }
  const inner = Math.round((b - a) / MESH)
  return [
    ...run(a, near, low).reverse(),
    ...Array.from({ length: inner + 1 }, (_, k) => a + ((b - a) * k) / inner),
    ...run(b, far, high),
  ]
}
export const NET = {
  x: lines(WALLS.x, -13400, 13000, -22500, 22500),
  y: lines(WALLS.y, -8200, 16500, -12500, 25500),
}
const find = (row: number[], v: number) => {
  let low = 0,
    high = row.length - 2
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if (row[mid] <= v) low = mid
    else high = mid - 1
  }
  return low
}
export const inLawn = (i: number, j: number) =>
  NET.x[i] >= WALLS.x[0] - 1 &&
  NET.x[i] < WALLS.x[1] - 1 &&
  NET.y[j] >= WALLS.y[0] - 1 &&
  NET.y[j] < WALLS.y[1] - 1
const heights = new Map<number, number>()
export function knotHeight(i: number, j: number) {
  const key = i * 10000 + j
  let h = heights.get(key)
  if (h === undefined) heights.set(key, (h = slope(NET.x[i], NET.y[j])))
  return h
}
// Each mesh is cut from its low corner to its high one.
export function land(x: number, y: number) {
  const i = find(NET.x, x),
    j = find(NET.y, y),
    a = (x - NET.x[i]) / (NET.x[i + 1] - NET.x[i]),
    b = (y - NET.y[j]) / (NET.y[j + 1] - NET.y[j]),
    low = knotHeight(i, j),
    high = knotHeight(i + 1, j + 1)
  const turn = a > b ? knotHeight(i + 1, j) : knotHeight(i, j + 1)
  return a > b ? low + (turn - low) * a + (high - turn) * b : low + (turn - low) * b + (high - turn) * a
}

// All that stands in the way: turned boxes, `r` more around each.
type Block = { at: Point; a: number; size: readonly [number, number, number, number]; r: number }
const BODY = 24 // half the width of a visitor
const dot = (at: Point, r: number): Block => ({ at, a: 0, size: [0, 0, 0, 0], r })
export const blocks: Block[] = [
  ...trees.map(({ at, r }) => dot(at, r)),
  ...bushes.map(({ at, r }) => dot(at, r)),
  ...rocks.map(({ at, r }) => dot(at, r + BODY)),
  ...poles.map(({ at }) => dot(at, 16 + BODY)),
  ...houses.flatMap(({ at, a, type }) => {
    const { body, blocks, posts, r } = outline[type]
    return [
      ...[body, ...blocks].map((size): Block => ({ at, a, size, r: BODY })),
      ...posts.map(([u, v]) => dot(turned(at, a, u, v), r + BODY)),
    ]
  }),
  ...[...fields, ...things].map(
    ({ at, a, half: [u, v] }): Block => ({ at, a, size: [-u, u, -v, v], r: BODY }),
  ),
  ...rails.map(({ from, to, wall }): Block => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]),
      a = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
    return { at: from, a, size: [0, long, 0, 0], r: BODY + (wall ? 20 : 8) }
  }),
]
const gap = ({ at, a, size, r }: Block, x: number, y: number) => {
  const [u, v] = a ? into(at, a, x, y) : [x - at[0], y - at[1]]
  return away({ x: [size[0], size[1]], y: [size[2], size[3]] }, u, v) - r
}
// Which of them are near: a table of squares, 6 m wide, with all that reaches 3 m around them.
const CELL = 600,
  table = new Map<number, Block[]>()
const cell = (x: number, y: number) => Math.floor(x / CELL) * 4096 + Math.floor(y / CELL)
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
  for (let i = Math.floor((x0 - more) / CELL); i <= Math.floor((x1 + more) / CELL); i++)
    for (let j = Math.floor((y0 - more) / CELL); j <= Math.floor((y1 + more) / CELL); j++) {
      const key = i * 4096 + j
      if (gap(b, (i + 0.5) * CELL, (j + 0.5) * CELL) > CELL * 0.71 + 310) continue
      if (!table.has(key)) table.set(key, [])
      table.get(key)!.push(b)
    }
}
const nearby = (x: number, y: number) => table.get(cell(x, y)) ?? []

// Free space around someone outside the garden, up to the nearest wall, fence, tree or house.
// Only the first 3 m count.
export const space = (x: number, y: number) =>
  nearby(x, y).reduce((d, b) => Math.min(d, gap(b, x, y)), Math.min(fromWalls(x, y), -behind(x, y)))

// The height of the ground where one may stand, or −2000.
export function meadow(x: number, y: number) {
  // The gates cross the wall, the walk grid knows the ground between them.
  if (Math.max(past(WALLS.x, x), past(WALLS.y, y)) < 32) return NONE
  for (const b of nearby(x, y)) if (gap(b, x, y) < 0) return NONE
  return behind(x, y) > -45 ? NONE : land(x, y)
}
