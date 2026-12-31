// The meadow around the garden walls: how far one walks, how high it lies and what stands in the
// way. scripts/avlu-cevre.mjs builds the same ground into the model, src/world.ts walks on it.
// All sizes are design centimetres, see docs/HARITA.md.
const NONE = -2000,
  FLAT = -49
// The middle line of the garden walls, and the edge of the flat lawn that lies around them.
export const WALLS = { x: [-1564, 1944], y: [-1842, 1720] } as const,
  LAWN = { x: [-2600, 2960], y: [-2500, 3500] } as const
type Frame = { x: readonly [number, number]; y: readonly [number, number] }
const past = ([a, b]: readonly [number, number], v: number) => Math.max(a - v, 0, v - b)
const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v))
  return t * t * (3 - 2 * t)
}
// Distance to a frame from outside, 0 within.
const away = (frame: Frame, x: number, y: number) => Math.hypot(past(frame.x, x), past(frame.y, y))
export const fromWalls = (x: number, y: number) => away(WALLS, x, y)
export const outside = (x: number, y: number) => past(WALLS.x, x) > 0 || past(WALLS.y, y) > 0

// The wooden fence at the edge of the forest runs about 60 m from the walls, with a slight sway.
export const MIDDLE = [190, -61] as const
export function reach(x: number, y: number) {
  const a = Math.atan2(y - MIDDLE[1], x - MIDDLE[0])
  return 6050 + 240 * Math.sin(2 * a + 0.7) + 170 * Math.sin(5 * a + 2)
}
// Positive behind the fence.
export const behind = (x: number, y: number) => fromWalls(x, y) - reach(x, y)

// How the ground leaves the lawn. Toward the mountains it falls, so they stay in sight from the
// garden. On the other sides it stays level or rises a little, so one looks over the wall at the
// whole house. Behind the fence it drops into the forest.
const FALL = { road: -0.02, rear: 0.07, side: -0.012 }
function slope(x: number, y: number) {
  const dx = past(LAWN.x, x),
    dy = y > LAWN.y[1] ? y - LAWN.y[1] : Math.min(0, y - LAWN.y[0]),
    d = Math.hypot(dx, dy)
  if (d === 0) return FLAT
  const fall = (FALL.side * dx * dx + (dy > 0 ? FALL.road : FALL.rear) * dy * dy) / (d * d),
    waves = 30 * Math.sin(x / 900 + 0.3) * Math.cos(y / 1100) + 14 * Math.sin(x / 410 + y / 530 + 1),
    e = Math.max(0, behind(x, y))
  return FLAT - (fall * d * d) / (d + 1200) + waves * ease(d / 1800) - (0.42 * e * e) / (e + 700)
}

// The ground is a net of triangles, 2 m wide. Model and walk read the same ones. Its lines run
// along the edge of the lawn, 28 × 30 meshes lie below it.
export const MESH = 200
const INNER = [28, 30]
const line = ([a, b]: readonly [number, number], n: number, k: number) =>
  k < 0 ? a + k * MESH : k > n ? b + (k - n) * MESH : a + ((b - a) * k) / n
const index = ([a, b]: readonly [number, number], n: number, v: number) =>
  v < a ? (v - a) / MESH : v > b ? n + (v - b) / MESH : ((v - a) * n) / (b - a)
export const knot = (i: number, j: number): [number, number] => [
  line(LAWN.x, INNER[0], i),
  line(LAWN.y, INNER[1], j),
]
export const inLawn = (i: number, j: number) => i >= 0 && i < INNER[0] && j >= 0 && j < INNER[1]
const heights = new Map<number, number>()
export function knotHeight(i: number, j: number) {
  const key = (i + 5000) * 10000 + j + 5000
  let h = heights.get(key)
  if (h === undefined) heights.set(key, (h = slope(...knot(i, j))))
  return h
}
// Each mesh is cut from its low corner to its high one.
export function land(x: number, y: number) {
  const u = index(LAWN.x, INNER[0], x),
    v = index(LAWN.y, INNER[1], y),
    i = Math.floor(u),
    j = Math.floor(v),
    [a, b] = [u - i, v - j],
    low = knotHeight(i, j),
    high = knotHeight(i + 1, j + 1)
  const turn = a > b ? knotHeight(i + 1, j) : knotHeight(i, j + 1)
  return a > b ? low + (turn - low) * a + (high - turn) * b : low + (turn - low) * b + (high - turn) * a
}

// Single spruces and rocks give the meadow a scale. They leave the straight views of the house
// free. `h` is the height of a tree. Its lowest branches hang at eye level, one walks around them.
export const spruces = [
  { at: [-2380, 5180], h: 880 },
  { at: [-2840, 4720], h: 640 },
  { at: [3420, 5760], h: 930 },
  { at: [4080, 4380], h: 700 },
  { at: [5180, -1780], h: 860 },
  { at: [6120, 2380], h: 820 },
  { at: [5560, 2900], h: 590 },
  { at: [-5240, 2160], h: 870 },
  { at: [-4680, -2380], h: 690 },
  { at: [-5200, -2820], h: 840 },
  { at: [-2720, -5480], h: 600 },
  { at: [3260, -5060], h: 560 },
  { at: [3740, -5520], h: 680 },
  { at: [-4620, 4480], h: 940 },
  { at: [5480, 4900], h: 790 },
  { at: [5060, -4420], h: 760 },
] as const
export const rocks = [
  { at: [-1240, 4560], r: 62 },
  { at: [-1130, 4650], r: 34 },
  { at: [2180, 5120], r: 48 },
  { at: [4420, 1180], r: 70 },
  { at: [4530, 1290], r: 36 },
  { at: [4860, -3120], r: 54 },
  { at: [1560, -4380], r: 58 },
  { at: [1660, -4300], r: 31 },
  { at: [-1080, -5120], r: 44 },
  { at: [-4120, -760], r: 66 },
  { at: [-4240, -660], r: 38 },
  { at: [-4060, 3340], r: 52 },
] as const
export const SKIRT = 0.2 // half the width of a spruce, by its height
const obstacles: { at: readonly [number, number]; r: number }[] = [
  ...spruces.map(({ at, h }) => ({ at, r: h * 0.25 })),
  ...rocks.map(({ at, r }) => ({ at, r: r + 24 })),
]

// Free space around someone out on the meadow, up to the nearest wall, fence, tree or rock.
export const space = (x: number, y: number) =>
  obstacles.reduce(
    (d, { at, r }) => Math.min(d, Math.hypot(x - at[0], y - at[1]) - r),
    Math.min(fromWalls(x, y), -behind(x, y)),
  )

// The height of the ground where one may stand, or −2000.
export function meadow(x: number, y: number) {
  // The gates cross the wall, the walk grid knows the ground between them.
  if (Math.max(past(WALLS.x, x), past(WALLS.y, y)) < 32 || behind(x, y) > -45) return NONE
  for (const { at, r } of obstacles) if (Math.hypot(x - at[0], y - at[1]) < r) return NONE
  return land(x, y)
}
