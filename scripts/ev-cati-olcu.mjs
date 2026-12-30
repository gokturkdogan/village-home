// The shape of the roof and of the rooms below it: a hip roof with one dormer on each side. Outside
// scripts/ev-cati.mjs draws it, inside scripts/ev-cati-ic.mjs. Sizes are plan centimetres.
export const HOUSE = { x: [-100, 1100], y: [-100, 950] },
  FLOOR = 612,
  // The rooms end below the ridge in a flat ceiling.
  FLAT = 884,
  // Tiles over the outer face of the walls, and the boards inside below them.
  TILES = 640,
  LINING = 616,
  // The long sides are less steep than the hips, so the rooms keep more of their floor.
  LONG = 0.7,
  HIP = 0.9,
  // How far the eaves reach out. Both sides end at the same height.
  OUT = { [LONG]: 45, [HIP]: 35 },
  EAVE = TILES - LONG * 45
// How far a place lies inside each outer wall, and the slope above that wall.
const sides = (x, y) => [
  [x - HOUSE.x[0], HIP],
  [HOUSE.x[1] - x, HIP],
  [y - HOUSE.y[0], LONG],
  [HOUSE.y[1] - y, LONG],
]
const slope = (from) => (x, y) => from + Math.min(...sides(x, y).map(([d, k]) => d * k))
export const tiles = slope(TILES),
  lining = (x, y) => Math.min(FLAT, slope(LINING)(x, y))

// Each side in its own plan: s runs along the wall, d inward from its outer face.
export const SIDES = {
  west: { k: HIP, span: HOUSE.y, at: [HOUSE.x[0], 0], a: [0, 1, 0], b: [1, 0, 0] },
  east: { k: HIP, span: HOUSE.y, at: [HOUSE.x[1], 0], a: [0, 1, 0], b: [-1, 0, 0] },
  rear: { k: LONG, span: HOUSE.x, at: [0, HOUSE.y[0]], a: [1, 0, 0], b: [0, 1, 0] },
  front: { k: LONG, span: HOUSE.x, at: [0, HOUSE.y[1]], a: [1, 0, 0], b: [0, -1, 0] },
}
export const onSide = (kit, side, s, draw) => {
  const { at, a, b } = SIDES[side]
  kit.at([at[0] + a[0] * s, at[1] + a[1] * s, 0], [a, b, [0, 0, 1]], draw)
}
// The dormers, seen from their middle. `half` is half the width inside. One stands over the stairs,
// there it begins above the sloping ceiling. In the rooms it opens the low wall down to the floor.
const PITCH = 0.8,
  CHEEK = 762,
  FOOT = 684
export const DORMERS = [
  { name: 'Çalışma odası', side: 'west', mid: 425, half: 95 },
  { name: 'Sinema odası', side: 'east', mid: 425, half: 95 },
  { name: 'Çatı sahanlığı', side: 'rear', mid: 472, half: 95 },
  { name: 'Çatı merdiveni', side: 'front', mid: 345, half: 100, stairs: true },
].map((dormer) => {
  const { k } = SIDES[dormer.side],
    { half } = dormer,
    outer = half + 9,
    front = (FOOT - TILES) / k,
    top = (o) => CHEEK + (half - Math.abs(o)) * PITCH + 14
  return {
    ...dormer,
    k,
    pitch: PITCH,
    cheek: CHEEK,
    foot: FOOT,
    outer,
    eave: outer + 14,
    // Its front, outside and inside.
    front,
    inner: front + 10,
    // Its own tiles and its own ceiling, `o` from the middle, and where they meet the main ones.
    top,
    under: (o) => CHEEK + (half - Math.abs(o)) * PITCH,
    meets: (o) => (top(o) - TILES) / k,
    ends: (o) => (CHEEK + (half - Math.abs(o)) * PITCH - LINING) / k,
    glass: { half: 62, z: [702, 764] },
  }
})
// The ceiling over a place in the rooms, with the dormers.
export function ceiling(x, y) {
  let high = lining(x, y)
  for (const { side, mid, half, inner, under } of DORMERS) {
    const { at, a, b } = SIDES[side],
      o = (a[0] ? x : y) - mid,
      d = b[0] ? (x - at[0]) * b[0] : (y - at[1]) * b[1]
    if (Math.abs(o) < half && d > inner) high = Math.max(high, Math.min(under(o), FLAT))
  }
  return high
}
// The rooms from face to face. The low walls stand where the slope is about 110 cm high.
export const STUDY = { x: [18, 332], y: [150, 603], corner: { x: [18, 232], y: [603, 760] } },
  LANDING = { x: [344, 600], y: [51, 615] },
  WELL = { x: [245, 445], y: [615, 934] },
  CINEMA = { x: [612, 982], y: [170, 720] },
  // Both doors of the landing face each other. The frame stands in this opening.
  DOOR = { y: [428, 532], high: 224 }
