// The brick house between the graves and the road from İnce, and the lane that leads past it, as 4
// photos taken on foot show them: a low house of pumice blocks with a porch and a red roof, two walls
// of field stones opposite, the tea on top of the bank behind them. Written like src/inis.ts:
// src/koy.ts puts it into the plan, scripts/briket-*.mjs draw it. The photos were measured against each
// other, so places are centimetres in the frame of the house, see `yard`. Heights are those of the land
// before RAISE, see docs/HARITA.md.
import type { Point } from './aktas.ts'
import type { Mast, Own, Pad, Piece, TreeSpot } from './ince.ts'

// The house and the height of its floor.
const AT: Point = [-23766, -28853],
  TURN = 110,
  HALF: Point = [530, 480]
export const FLOOR = -4670
const [c, s] = [Math.cos((TURN * Math.PI) / 180), Math.sin((TURN * Math.PI) / 180)]
// A place around it: `along` its front from the corner at the lane toward the valley, `deep` from the
// front into the house.
export const yard = (along: number, deep: number): Point => {
  const [u, v] = [deep - HALF[0], along - HALF[1]]
  return [Math.round(AT[0] + u * c - v * s), Math.round(AT[1] + u * s + v * c)]
}
const line = (...marks: Point[]): Point[] => marks.map((p) => yard(...p))
const angle = ([ax, ay]: Point, [bx, by]: Point) => (Math.atan2(by - ay, bx - ax) * 180) / Math.PI

export const HOMES: Record<number, Own> = {
  67: {
    look: 'briket ev',
    at: AT,
    a: TURN,
    half: HALF,
    z: FLOOR,
    roof: 'sac',
    // The posts of the balcony, its rail stands high above the yard. The trough below the tap.
    more: [
      [-466, -454, 743, 755],
      [-466, -454, 490, 505],
      [-307, -295, 746, 758],
      [203, 215, 746, 758],
      [203, 215, 490, 505],
      [-582, -530, -480, -430],
    ],
  },
}

// The lane keeps level past the house and climbs behind it, the map only knows an even slope.
// Its line there runs the other way.
export const LANE: [along: number, deep: number, high: number][] = [
  [-278, -679, -25],
  [-229, 404, -22],
  [-188, 958, -22],
  [-138, 1343, -25],
  [-74, 1680, -32],
  [4, 1970, -38],
  [82, 2232, -42],
  [161, 2466, -34],
  [239, 2674, -10],
  [317, 2854, 20],
  [393, 3016, 52],
  [466, 3161, 84],
  [538, 3289, 112],
  [607, 3399, 134],
  [685, 3513, 152],
  [773, 3630, 163],
  [870, 3751, 165],
]
export const RISES: [x: number, y: number, z: number][][] = [
  LANE.map(([p, q, high]): [number, number, number] => [...yard(p, q), FLOOR + high]).reverse(),
]
export const SEEN: [Point, Point][] = [[yard(-278, -679), yard(82, 2232)]]
// Concrete from the wall of the house to the walls opposite, gravel all over the yard before its front.
export const OPEN: { kind?: 'beton' | 'toprak'; half: number; line: Point[] }[] = [
  { half: 190, line: line([-205, -560], [-205, -150], [-205, 300], [-205, 820], [-175, 1340]) },
  { half: 165, line: line([-60, -620], [110, -430], [150, -150]) },
  { kind: 'toprak', half: 215, line: line([380, -640], [700, -620], [960, -600]) },
]

// The walls of field stones: [from, to, height at both ends]. The first one holds the bank below the
// graves, the second one rises from the ground beside the path up to the tea.
const WALLS: [from: Point, to: Point, top: [number, number]][] = [
  [
    [-415, -268],
    [-588, 88],
    [96, 90],
  ],
  [
    [-605, 348],
    [-570, 539],
    [-10, 133],
  ],
  [
    [-570, 539],
    [-424, 1340],
    [133, 125],
  ],
  [
    [-424, 1340],
    [-458, 1980],
    [125, 118],
  ],
]
export const THICK = 20
// Ground behind a wall, from `off` behind its face on, `deep` from there.
const behind = (
  [from, to]: [Point, Point, ...unknown[]],
  level: number,
  off: number,
  deep: number,
  bank: number,
): Pad => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]),
    [x, y] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long],
    far = off + deep / 2
  // All of them stand on the left of the lane.
  return {
    at: yard((from[0] + to[0]) / 2 - y * far, (from[1] + to[1]) / 2 + x * far),
    a: angle(yard(...from), yard(...to)),
    half: [Math.round(long / 2), deep / 2],
    level: FLOOR + level,
    bank,
    wall: true,
  }
}
const before = (wall: [Point, Point, ...unknown[]], front = 125): Pad => {
  // It goes on behind the wall, else the wide squares of the net would rise before its face.
  const { wall: _, ...pad } = behind(wall, -24, -front, front + 75, 2)
  return { ...pad, cut: true }
}
// A way that climbs from one place to another.
const climb = (from: Point, to: Point, [low, high]: Point, half: number, bank: number): Pad => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1])
  return {
    at: yard((from[0] + to[0]) / 2, (from[1] + to[1]) / 2),
    a: angle(yard(...from), yard(...to)),
    half: [Math.round(long / 2), half],
    level: FLOOR + (low + high) / 2,
    bank,
    tilt: (high - low) / long,
    wall: true,
  }
}
export const PADS: Pad[] = [
  // The tea hill behind the bank, with the graves on top.
  { at: yard(-1380, 2800), a: TURN, half: [330, 260], level: FLOOR + 560, bank: 0.32, wall: true },
  // Before the front and below the porch: level as far as the door, then falling to the corner below the balcony.
  { at: yard(238, -95), a: 200, half: [248, 225], level: FLOOR - 24, bank: 0.5 },
  { at: yard(735, -160), a: 200, half: [285, 220], level: FLOOR - 90, bank: 0.5, tilt: -0.23 },
  // Below the balcony, and behind the house.
  { at: yard(1500, 260), a: 200, half: [560, 560], level: FLOOR - 190, bank: 0.55, tilt: -0.02 },
  { at: yard(470, 1450), a: 200, half: [500, 400], level: FLOOR - 50, bank: 0.7, tilt: -0.06 },
  // Beyond the yard the tea lies deep, one looks over it into the valley.
  { at: yard(2420, 580), a: TURN, half: [560, 620], level: FLOOR - 330, bank: 0.5 },
  // Where the dark gravel lies, in the bend of the lane.
  { at: yard(-215, 2330), a: TURN, half: [390, 265], level: FLOOR - 42, bank: 1.1 },
  // The ground before the walls, as level as the lane.
  before(WALLS[0]),
  before([WALLS[0][1], WALLS[1][0]]),
  before(WALLS[1]),
  before(WALLS[2]),
  before(WALLS[3], 250),
  // What lies above them, then the path between them.
  behind(WALLS[0], 84, 100, 60, 1.3),
  behind(WALLS[2], 116, 100, 40, 2.3),
  behind(WALLS[3], 108, 100, 40, 2.1),
  climb([-600, 215], [-745, 480], [-8, 92], 62, 2),
  climb([-745, 480], [-800, 930], [92, 250], 55, 2),
]

// Tea from the edge of the bank up to the graves on the hill, behind them a field cut back to its wood.
export const GARDENS: Point[][] = [
  line(
    [-850, 690],
    [-870, 920],
    [-775, 1040],
    [-760, 1400],
    [-780, 2000],
    [-800, 2500],
    [-560, 2850],
    [60, 2990],
    [140, 3900],
    [-250, 5200],
    [-1500, 5200],
    [-2050, 3000],
    [-1900, 1700],
    [-1500, 1180],
    [-1120, 860],
  ),
]
export const PRUNED: Point[][] = [
  line(
    [-1750, 1880],
    [-1010, 1900],
    [-1000, 2640],
    [-640, 3150],
    [-250, 5200],
    [-1500, 5200],
    [-2050, 3000],
  ),
]
// The bank behind the walls and the verge above the first one: red earth, dry grass, no tea.
export const WILD: Point[][] = [
  line(
    [-400, -290],
    [-840, -20],
    [-1280, 350],
    [-1190, 1000],
    [-870, 590],
    [-850, 900],
    [-775, 1040],
    [-760, 1400],
    [-780, 2000],
    [-800, 2500],
    [-460, 2600],
    [-470, 1980],
    [-440, 1340],
    [-590, 540],
    [-590, 90],
  ),
]
export const SOIL: Point[][] = [
  line([-640, 540], [-500, 1340], [-530, 2000], [-780, 2000], [-760, 1400], [-775, 1040], [-800, 600]),
  line([-560, -120], [-620, 90], [-820, 400], [-700, 60]),
]
// Trodden ground without grass: around the dark gravel, and the yard right before the front.
export const DUST: Point[][] = [
  line([-380, 2150], [60, 2150], [60, 2700], [-480, 2700]),
  line(
    [240, -430],
    [1050, -390],
    [1160, -60],
    [1460, 20],
    [1460, 760],
    [970, 760],
    [970, -60],
    [470, -110],
  ),
]
// Grass and bracken of last summer: between the main road and the yard, on the bank behind the walls.
export const DRY: Point[][] = [
  line(
    [-1250, -300],
    [-600, -700],
    [0, -1500],
    [700, -2300],
    [1500, -3000],
    [2300, -2700],
    [2100, -400],
    [1900, 700],
    [960, 1100],
    [960, 1900],
    [-40, 1900],
    [200, 2900],
    [-420, 3000],
    [-790, 2500],
    [-770, 1400],
    [-870, 920],
    [-1000, 940],
    [-1190, 1000],
    [-1290, 350],
  ),
]
export const BARE: [reach: number, line: Point[]][] = [
  [1300, line([-200, -900], [-200, 2400])],
  [1300, line([500, -700], [1700, -600], [2200, 300])],
  [1100, line([500, 300], [500, 1700])],
  [1000, line([-1300, 1500], [-1300, 4800])],
]
export const TREES: TreeSpot[] = [
  // The spruce between the graves, its branches begin above a pale trunk.
  ['ladin', ...yard(-1524, 3200), 775],
  // Bare trees beyond the balcony.
  ['çıplak', ...yard(1930, 560), 640],
  ['çıplak', ...yard(2420, 180), 560],
  // A low bush full of oranges, it hides the foot of the brown hut.
  ['meyve', ...yard(1490, -250), 165],
  // Dark evergreen bushes at the edge of the yard.
  ['defne', ...yard(1660, -170), 170],
  ['defne', ...yard(1290, -545), 150],
]
// The woods behind the tea have lost their leaves.
export const WINTER: [reach: number, line: Point[]][] = [
  [6500, line([-2500, 5600], [-1200, 9000], [1500, 12500])],
]
// The mast of the high voltage behind the house. −55 is the one in the valley it leads to.
export const MASTS: Mast[] = [{ kind: 'pilon', at: yard(-1180, 3540), h: 1250, lamp: false, to: [-55] }]

const thing = (name: string, at: Point, half: Point, rest: Partial<Piece> = {}): Piece => ({
  name,
  at: yard(...at),
  a: TURN,
  half,
  ...rest,
})
// Its front looks at the lane, its first end is that of the line. The stones of the next one go on
// where those of the last one end.
const wall = ([from, to, [low, high]]: (typeof WALLS)[number]): Piece => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]),
    [x, y] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long]
  return {
    name: 'fotoğraflı duvar',
    at: yard((from[0] + to[0]) / 2 - y * THICK, (from[1] + to[1]) / 2 + x * THICK),
    a: angle(yard(...from), yard(...to)),
    half: [long / 2, THICK],
    top: [FLOOR + low, FLOOR + high],
  }
}
export const PIECES: Piece[] = [
  ...WALLS.map(wall),
  // The short side of the first wall toward the main road, branches stacked on its corner.
  {
    ...wall([
      [-512, -318],
      [-428, -276],
      [52, 90],
    ]),
    name: 'sıvalı duvar ucu',
  },
  thing('duvar dalları', [-470, -298], [48, 40], { top: FLOOR + 62 }),
  thing('hortum kemeri', [-545, -215], [60, 16]),
  // Before the front: a crate of old boards behind the pole, a bucket with a plant.
  thing('tahta sandık', [340, -110], [36, 50]),
  thing('saksı kovası', [417, -112], [19, 19]),
  // The heap of broken red stone beside the yard, the dark one in the bend of the lane.
  thing('kırma taş', [1300, -915], [170, 325], { high: 135 }),
  thing('koyu çakıl', [-330, 2575], [110, 150], { high: 95 }),
  // The graves in the tea, poles for beans behind them, a hut of blocks beside the mast.
  thing('mermer mezar', [-1480, 2780], [110, 50]),
  thing('mermer mezar', [-1150, 2560], [110, 50]),
  thing('fasulye sırıkları', [-1850, 2700], [330, 150]),
  thing('sağır baraka', [-1330, 3640], [125, 95]),
]
// Dry grass hangs over the edges of the bank.
export const COVER: { line: Point[]; up: number; what: 'kuru ot' }[] = [
  { line: line([-690, 600], [-560, 1340], [-580, 1980]), up: 190, what: 'kuru ot' },
  { line: line([-500, -200], [-640, 80], [-770, 330]), up: 130, what: 'kuru ot' },
  { line: line([-520, 2080], [-560, 2420], [-420, 2720]), up: 210, what: 'kuru ot' },
]
// Leaves and grass at the foot of the walls, mud on the concrete, a trace of water along the lane.
export const LEAVES: [half: number, line: Point[]][] = [
  [48, line([-410, -60], [-520, 120], [-530, 420], [-500, 620], [-390, 1300], [-420, 1960])],
]
export const MUD: [half: number, line: Point[]][] = [
  [130, line([-170, 330], [-165, 900], [-120, 1330])],
  [90, line([-330, -420], [-300, -120])],
]
export const WET: [half: number, line: Point[]][] = [
  [26, line([-330, 560], [-290, 900], [-250, 1300], [-200, 1700])],
]
