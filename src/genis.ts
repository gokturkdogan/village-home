// The house grew by one metre on every side. This file says where each place of the old plan is
// now. scripts/ev-genis.mjs moves the model with it, src/nav-patches.ts the walk grid.
// All sizes are design centimetres. Old: X 0…1000, Y 0…850. Now: X -100…1100, Y -100…950.
export const MORE = 100
// Pairs of [old, new]. Between two pairs the plan is stretched, outside them it only moves.
export type Knots = [number, number][]
export const bend = (knots: Knots, v: number) => {
  const last = knots[knots.length - 1]
  if (v <= knots[0][0]) return v + knots[0][1] - knots[0][0]
  if (v >= last[0]) return v + last[1] - last[0]
  let k = 1
  while (v > knots[k][0]) k++
  const [[a, p], [b, q]] = [knots[k - 1], knots[k]]
  return p + ((v - a) * (q - p)) / (b - a)
}
const move = (d: number): Knots => [[0, d]]
// After that the lower stairs moved to the left, seen from inside, and the front door with its
// porch to the other side of them. scripts/ev-merdiven.mjs does it in the model. The stairs to the
// attic stay where they were.
export const STAIR = 215,
  ENTRY = -300
// The garden gate and the straight path behind it came along, so they stand in line with the door.
export const WAY = -296.5

// One storey is cut into rooms, listed by their old outline. Each keeps its own knots, so doors,
// windows and furniture keep their size and only free wall and floor grow.
export type Room = {
  name: string
  z: [number, number]
  x: [number, number]
  y: [number, number]
  X: Knots
  Y: Knots
}
const FAR = 1e5,
  UP: [number, number] = [220, 470],
  TOP: [number, number] = [470, 1200],
  LOW: [number, number] = [-20, 220]
// Neighbours along one wall share their knots across it, so the wall stays closed.
const BED: Knots = [
    [322, 222],
    [336, 366],
  ],
  HALL: Knots = [
    [484, 514],
    [498, 598],
  ],
  KID: Knots = [
    [150, 50],
    [250, 250],
  ],
  DRESS: Knots = [
    [773, 773],
    [780, 830],
    [919, 969],
    [928, 1028],
  ],
  BATH: Knots = [
    [66, -34],
    [97, 97],
  ]
// The stairs stay in their column and follow the front of the house.
const stairs = { x: [237, 452] as [number, number], X: move(0), Y: move(MORE) }
export const rooms: Room[] = [
  { name: 'Merdiven, giriş', z: LOW, y: [508, FAR], ...stairs },
  { name: 'Misafir WC', z: LOW, x: [784, FAR], y: [611, FAR], X: move(MORE), Y: move(MORE) },
  { name: 'Merdiven, üst kat', z: UP, y: [515, FAR], ...stairs },
  {
    name: 'Çocuk odası',
    z: UP,
    x: [-FAR, 451.5],
    y: [-FAR, 336],
    X: [
      [357, 257],
      [377, 377],
    ],
    Y: BED,
  },
  // Doors need the same place on both sides of their wall, so the floor in front has own knots.
  { name: 'Çocuk odası, kapı önü', z: UP, x: [-FAR, 451.5], y: [336, 359.5], X: KID, Y: BED },
  {
    name: 'Ebeveyn odası',
    z: UP,
    x: [451.5, FAR],
    y: [-FAR, 336],
    X: [
      [800, 800],
      [815, 915],
    ],
    Y: BED,
  },
  { name: 'Ebeveyn odası, kapı önü', z: UP, x: [451.5, FAR], y: [336, 359.5], X: DRESS, Y: BED },
  {
    name: 'Üst kat holü',
    z: UP,
    x: [-FAR, 709.5],
    y: [359.5, 500],
    X: [
      [118, 18],
      [132, 132],
    ],
    Y: HALL,
  },
  { name: 'Üst kat holü, banyo önü', z: UP, x: [-FAR, 709.5], y: [500, 515], X: BATH, Y: HALL },
  { name: 'Üst kat holü, ön', z: UP, x: [452, 709.5], y: [515, FAR], X: move(0), Y: move(MORE) },
  { name: 'Ortak banyo', z: UP, x: [-FAR, 237], y: [515, FAR], X: BATH, Y: move(MORE) },
  { name: 'Giyinme odası', z: UP, x: [709.5, FAR], y: [359.5, 574.5], X: DRESS, Y: move(30) },
  {
    name: 'Ebeveyn banyosu',
    z: UP,
    x: [709.5, FAR],
    y: [574.5, FAR],
    X: [
      [773, 773],
      [786, 836],
      [913, 963],
      [928, 1028],
    ],
    Y: [
      [739.6, 769.6],
      [740.8, 840.8],
    ],
  },
  { name: 'Çatı merdiveni', z: TOP, y: [519, FAR], ...stairs },
  {
    name: 'Çalışma odası',
    z: TOP,
    x: [-FAR, 377],
    y: [-FAR, FAR],
    X: [
      [76, -24],
      [82, 32],
      [350, 300],
      [366, 366],
    ],
    Y: [
      [226, 126],
      [240, 340],
    ],
  },
  {
    name: 'Çatı sahanlığı',
    z: TOP,
    x: [377, 606],
    y: [-FAR, 519],
    X: move(0),
    Y: [
      [206, 106],
      [240, 340],
    ],
  },
  { name: 'Sinema odası, arka köşe', z: TOP, x: [377, 606], y: [519, FAR], X: move(0), Y: move(MORE) },
  {
    name: 'Sinema odası',
    z: TOP,
    x: [606, FAR],
    y: [-FAR, FAR],
    X: [
      [736.5, 736.5],
      [741.5, 791.5],
      [854.5, 904.5],
      [858, 958],
    ],
    Y: [
      [146, 46],
      [184, 284],
    ],
  },
]

// Outside, every thing moves with the side of the house it belongs to. Between the two halves of
// the garden only grass, paths and walls grow.
export const front: Knots = [
  [300, 200],
  [340, 340],
  [738, 738],
  [760, 860],
]
export const rear: Knots = [
  [300, 200],
  [340, 340],
  [690, 690],
  [730, 830],
]
// Left of the garage the kitchen garden goes with the garage, the sauna with the back garden.
export const left: Knots = [
    [-500, -600],
    [-100, 0],
  ],
  // Beside the right wall the pavilion goes with the back, the wood store with the front.
  right: Knots = [
    [110, 10],
    [480, 580],
  ],
  middle: Knots = [
    [60, -40],
    [455, 555],
  ]
const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v))
  return t * t * (3 - 2 * t)
}
export const outdoorX = (x: number, y: number) => bend(y < 425 ? rear : front, x)
export function outdoorY(x: number, y: number) {
  if (x >= 1000) return bend(right, y)
  const between = bend(middle, y)
  if (x >= 0) return between
  // Below the garage the two sides blend, so the grass shows no seam.
  const k = ease((x + 640) / 640)
  return bend(left, y) * (1 - k) + between * k
}
export const outdoors = (x: number, y: number): [number, number] => [outdoorX(x, y), outdoorY(x, y)]
// The garage keeps its size, its front stays in line with the front of the house.
export const garage: [number, number] = [-MORE, MORE]
export const roomAt = (x: number, y: number, z: number) =>
  rooms.find((r) => z >= r.z[0] && z < r.z[1] && x >= r.x[0] && x < r.x[1] && y >= r.y[0] && y < r.y[1])
