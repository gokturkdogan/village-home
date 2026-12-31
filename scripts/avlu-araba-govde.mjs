// The body of the car as one mathematical surface. The side, the nose, the bonnet and the tail
// are calm curved sheets of their own, as designers draw them. Rounded joints of a known radius
// connect them, and the cabin grows out of the body the same way.
import { clamp, smooth } from './avlu-kati.mjs'
import { Skin, join, merge, spline } from './avlu-araba-sekil.mjs'

export const AXLES = [87.7, 354.7],
  WHEEL = 32, // tyre radius
  ARCH = 34.6,
  HUB = 32.2 // height of the arch centre

// Half the width along the car, and how far the flank stands back from it at each height.
const WIDTH = spline(
    [0, 25, 50, 87.7, 130, 180, 240, 290, 325, 354.7, 385, 415, 452],
    [77, 82.6, 87, 89.5, 88.5, 87.7, 87.6, 88.2, 89.4, 90, 88.6, 84.6, 76],
  ),
  DOOR = spline(
    [18, 24, 31, 38, 47, 57, 67, 76, 84, 92, 100],
    [2.6, 1.7, 2.1, 2.5, 1.9, 0.8, 0.1, 0.1, 1.2, 3.5, 7],
  ),
  WING = spline([18, 24, 32, 42, 52, 62, 71, 79, 87, 95], [3.4, 2, 1, 0.4, 0.1, 0, 0.7, 2.6, 6, 11]),
  QUARTER = spline([18, 26, 36, 46, 56, 66, 74, 82, 90, 98], [4, 2.2, 0.9, 0.3, 0, 0, 0.5, 2, 5, 9.4])
// The nose from the side, and how far it falls back toward the corners.
const NOSE = spline(
    [14, 19, 25, 32, 40, 48, 56, 62, 67, 71, 75, 79, 83],
    [11, 6.4, 3.4, 2, 1.2, 0.5, 0, 0.1, 0.9, 2.4, 5.4, 10.6, 19],
  ),
  NOSE_BACK = spline([0, 15, 30, 45, 58, 70, 80, 90], [0, 0.45, 2, 5.2, 10, 17, 25.4, 36])
const BONNET = spline(
    [0, 12, 24, 40, 60, 85, 110, 135, 200, 300, 385, 402, 420, 434, 446],
    [70, 77.4, 82, 85.8, 89.2, 92.8, 95.8, 98.3, 101, 104.6, 111.4, 110.6, 109.6, 109.7, 111],
  ),
  // The bonnet and the lid sag toward the sides, the shelf under the windows more.
  SAG = spline([0, 25, 45, 62, 74, 84, 92], [0, 0.4, 1.4, 3, 5, 7.8, 11]),
  SHELF = spline([110, 150, 200, 250, 300, 345, 385, 410], [0, 0.6, 0.9, 1, 0.9, 0.7, 0.35, 0.3])
const TAIL = spline(
    [14, 22, 30, 38, 46, 54, 62, 70, 78, 86, 94, 102, 110],
    [430, 436.5, 441.4, 444.4, 446.2, 446.6, 445.8, 444.4, 443.3, 442.8, 443, 444.2, 446.2],
  ),
  TAIL_BACK = spline([0, 20, 40, 55, 66, 76, 86], [0, 0.7, 3.4, 8, 13.4, 21, 32])
// The cabin: half its width at the window sill, how it leans in, and its line from the windscreen
// over the roof to the rear window.
const CABIN = spline(
    [100, 140, 180, 220, 260, 300, 340, 375, 410],
    [69, 75.8, 78.8, 80, 79.8, 78.2, 74.6, 69, 61],
  ),
  LEAN = spline([80, 95, 104, 112, 120, 128, 136, 146], [-3.4, 0, 3, 6.7, 11.4, 17.2, 24.4, 35]),
  SCREEN = spline([84, 98, 108, 118, 128, 136, 144], [90, 115.6, 134.4, 154, 175.4, 194.4, 216]),
  ROOF = spline(
    [150, 180, 200, 218, 236, 254, 274, 296, 318, 340, 362, 384, 406, 430],
    [128, 134.8, 138.2, 140.6, 141.8, 142, 141, 138.6, 135, 130.2, 124.2, 117.2, 109.4, 100.6],
  ),
  CROWN = spline([0, 25, 40, 52, 62, 74], [0, 0.8, 2.3, 4.4, 7.2, 12])

const CREASE = (u) => 40 + 0.036 * (u - 140)
const FOLD = (u) => 80.4 + 0.021 * (u - 150)
// Lines the net has to follow, as the metal turns sharply there.
export const EDGES = [-0.8, 1.6, 4.4].map(
  (low) =>
    ([u, y, z]) =>
      y > 70 && u > 126 && u < 328 ? z - CREASE(u) + low : 9,
)
EDGES.push(
  ...[-0.8, 0.8].map(
    (off) =>
      ([u, y, z]) =>
        y > 62 && u > 110 && u < 436 && z < 96 ? z - FOLD(u) + off : 9,
  ),
  ...[2.4, 4.4].map(
    (r) =>
      ([u, y, z]) =>
        y > 60 ? Math.min(...AXLES.map((a) => Math.hypot(u - a, z - HUB))) - ARCH - r : 9,
  ),
  ([u, y, z]) => (u > 385 && z < 70 && z > 50 ? z - 59.6 + 1.6 * smooth(20, 55, y) : 9),
  ([u, y, z]) => (u > 385 && z < 70 && z > 50 ? z - 63.4 + 1.6 * smooth(20, 55, y) : 9),
)
export const HANDLES = [
  [226, 84.4],
  [318, 87],
]
function flank(u, z) {
  const front = 1 - smooth(104, 158, u),
    rear = smooth(292, 346, u)
  let y = WIDTH(u) - WING(z) * front - QUARTER(z) * rear - DOOR(z) * (1 - front - rear)
  // Above the fold along the handles the side leans in.
  const over = z - FOLD(u),
    t = clamp(over / 1.6 + 0.5, 0, 1)
  y -= 0.25 * (over > 0.8 ? over : 1.6 * t * t * 0.5) * smooth(96, 190, u) * (1 - smooth(396, 440, u))
  // A crease low on the doors. Below it the metal tucks in and comes back at the sill.
  const d = CREASE(u) - z,
    edge = smooth(-0.8, 4.4, d) * Math.exp(-Math.max(0, d) / 9)
  y -= 3 * edge * smooth(128, 172, u) * (1 - smooth(286, 326, u))
  // The arches stand out a little around the wheels.
  for (const a of AXLES) {
    const r = Math.hypot(u - a, z - HUB)
    if (r < ARCH + 7) y += 0.75 * (1 - smooth(ARCH + 2.4, ARCH + 4.4, r))
  }
  // Room for the fingers behind the handles.
  for (const [hu, hz] of HANDLES) {
    const r = Math.hypot((u - hu) / 9.4, (z - hz) / 3.5)
    if (r < 1) y -= 1.9 * (1 - r * r) ** 1.6
  }
  return y
}
// Outline of a kidney, from the front.
export const KIDNEY = [
  [1.7, 69.6, 3],
  [9, 72.6, 5],
  [32.6, 72.2, 5],
  [42.2, 63, 3.2],
  [32.6, 52.2, 5],
  [7, 51.2, 5],
  [1.7, 54.6, 3],
]
function nose(y, z) {
  let u = NOSE(z) + NOSE_BACK(y) * (1 + 0.1 * smooth(60, 80, z))
  // The kidneys push the metal around them forward.
  const k = Math.hypot(Math.max(0, y - 33) / 15, (z - 62) / 17)
  u -= 1.5 * (1 - smooth(0.55, 1.15, k))
  // Below the lamps the bumper steps back and comes out again as a blade at the corner.
  const cheek = Math.exp(-(((y - 57) / 11) ** 2) - ((z - 53) / 7) ** 2)
  u += 1.9 * cheek
  return u - 2.2 * smooth(27, 20, z) * smooth(46, 60, y) * (1 - smooth(76, 88, y))
}
function tail(y, z) {
  const side = smooth(50, 76, y)
  let u = TAIL(z) - TAIL_BACK(y) * (1 - 0.14 * (1 - smooth(50, 66, z)))
  // The bumper reaches further back than the lid and carries a shelf.
  u += 6.2 * (1 - smooth(59.6, 63.4, z + 1.6 * smooth(20, 55, y))) * (1 - 0.72 * side)
  // The plate lies in a shallow bowl of the lid.
  const bowl = Math.max(Math.abs(y) - 31 - 0.35 * (z - 66), Math.abs(z - 76.4) - 9.6)
  u -= 1.5 * (1 - smooth(-2.6, 1.2, bowl))
  // The lid ends in a sharp lip.
  return u + 1.3 * smooth(101, 110, z) * (1 - smooth(40, 66, y))
}
function deck(u, y) {
  const front = u < 200
  let z = BONNET(u) - SAG(y) * (front ? 1 : 0.86) - 1.6 * SHELF(u) * (y / 80) ** 2
  if (front) {
    // Two folds run from the kidneys to the pillars and lift the middle.
    const d = y - (25 + 0.29 * (u - 20))
    z += 0.8 * (1 - smooth(-3, 17, d)) * smooth(6, 92, u) * (1 - smooth(134, 175, u))
  } else z += 0.9 * smooth(426, 440, u) * (1 - smooth(44, 66, y))
  return z
}
const TOP = spline(
  [0, 30, 60, 100, 135, 160, 320, 350, 385, 425, 436, 452],
  [8, 13, 20, 20, 13, 9, 9, 17, 25, 15, 5, 4],
)
const lower = (u) =>
  18.4 + 2.2 * smooth(300, 400, u) + 5 * smooth(396, 440, u) - 1.4 * (1 - smooth(20, 60, u))
export function hull(u, y, z) {
  y = Math.abs(y)
  const ends = join(join(y - flank(u, z), (nose(y, z) - u) * 0.94, 30), (u - tail(y, z)) * 0.96, 24)
  return join(join(ends, z - deck(u, y), Math.max(3, TOP(u))), lower(u) - z, 5)
}
export function cabin(u, y, z) {
  y = Math.abs(y)
  const side = (y - CABIN(u) + LEAN(z)) * 0.86,
    screen = (SCREEN(z) + 0.0041 * y * y - u) * 0.46,
    roof = (z - ROOF(u) + CROWN(y)) * 0.96
  // It ends inside the body.
  return Math.max(join(join(screen, roof, 8), side, 9), 84 - z, u - 422)
}
// How far a point of the cabin lies outside the plain side, the screen and the roof. The windows
// keep a steady distance to these.
export const sides = (u, y, z) => (Math.abs(y) - CABIN(u) + LEAN(z)) * 0.86
export const roofline = (u) => ROOF(u)
export function body(u, y, z) {
  return merge(
    hull(u, y, z),
    cabin(u, y, z),
    2.4 + 15 * smooth(334, 372, u) * (1 - smooth(395, 420, u)),
  )
}
// The half of the body with y above 0, as a net spun around a line inside it.
export function net(step = 6) {
  const skin = new Skin(body),
    [from, to] = [66, 384],
    columns = [],
    turn = Math.round(150 / step)
  for (let k = 0; k <= turn; k++) {
    const a = (k / turn) * (Math.PI / 2)
    columns.push([from, [-Math.cos(a), Math.sin(a)]])
  }
  const middle = Math.round((to - from) / step)
  for (let k = 1; k < middle; k++) columns.push([from + ((to - from) * k) / middle, [0, 1]])
  for (let k = 0; k <= turn; k++) {
    const a = (k / turn) * (Math.PI / 2)
    columns.push([to, [Math.sin(a), Math.cos(a)]])
  }
  const count = Math.round(190 / step),
    rows = Array.from({ length: count + 1 }, () => [])
  for (const [u, [du, dy]] of columns) {
    const line = []
    for (let q = -46; q <= 90; q += 1) {
      const a = (q * Math.PI) / 180,
        c = q === 90 ? 0 : Math.cos(a)
      line.push(skin.shoot([u, 0, 62], [du * c, dy * c, Math.sin(a)]))
    }
    // It starts a hand's breadth under the car.
    const reach = (p) => Math.hypot(p[0] - u, p[1]),
      low = line.reduce((m, p, k) => (k < 45 && reach(p) > reach(line[m]) && p[2] < 25 ? k : m), 0)
    let first = low
    while (first > 0 && reach(line[low]) - reach(line[first]) < 7) first--
    const kept = line.slice(first),
      at = [0]
    kept.slice(1).forEach((p, k) => at.push(at[k] + Math.hypot(...p.map((v, i) => v - kept[k][i]))))
    for (let r = 0; r <= count; r++) {
      const s = (at.at(-1) * r) / count
      let k = 0
      while (k < kept.length - 2 && at[k + 1] < s) k++
      const t = clamp((s - at[k]) / (at[k + 1] - at[k] || 1), 0, 1),
        p = kept[k].map((v, i) => v + (kept[k + 1][i] - v) * t)
      if (dy === 0 || Math.abs(dy) < 1e-9) p[1] = 0
      if (r === count) p[1] = 0
      rows[r].push(skin.settle(p))
    }
  }
  skin.grid(rows, 'boya')
  return skin
}
// Single points on the surface, seen from the front, the side, above and behind. `lift` moves
// them outward.
const probe = new Skin(body)
function spot(from, way, lift) {
  const p = probe.settle(probe.shoot(from, way, 300)),
    g = probe.slope(p),
    l = Math.hypot(...g),
    n = g.map((v) => v / l)
  return { p: p.map((v, k) => v + n[k] * lift), n }
}
export const ahead = (y, z, lift = 0) => spot([70, y, z], [-1, 0, 0], lift)
export const behind = (y, z, lift = 0) => spot([385, y, z], [1, 0, 0], lift)
export const beside = (u, z, lift = 0) => spot([u, 20, z], [0, 1, 0], lift)
export const above = (u, y, lift = 0) => spot([u, y, 66], [0, 0, 1], lift)
// The same around the corners: `s` runs along the bumper, from 0 in its middle to about 110 at
// the side.
export const across = ([u, y]) => 0.8 * y + 0.6 * u
export const acrossTail = ([u, y]) => 0.8 * y + 0.6 * (452.6 - u)
export const corner = (s, z, lift = 0) => spot([0.6 * s + 12, 0.8 * s - 9, z], [-0.8, 0.6, 0], lift)
export const tailCorner = (s, z, lift = 0) =>
  spot([452.6 - 0.6 * s - 12, 0.8 * s - 9, z], [0.8, 0.6, 0], lift)
