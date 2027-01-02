// The road through İnce mevkii as it is: 30 photos, taken on foot from the fork below the tea hill up
// to the crossing of four roads and on toward our house. Where src/aktas-veri.ts only knows a roof or
// a line from above, this file says what really stands there. src/koy.ts puts it into the plan,
// scripts/ince*.mjs draw it. Sizes are design centimetres, heights those of the land, see
// docs/HARITA.md.
import type { Point } from './aktas.ts'

// The four ways of the compass on the plan, for reading the places below:
// north (−0.98, 0.17), east (−0.17, −0.98), south (0.98, −0.17), west (0.17, 0.98).

// Pieces of road that are wider than the map says, or concrete where it says earth.
export const WIDER: { from: Point; to: Point; half: number }[] = [
  { from: [-35404, -43019], to: [-27990, -30131], half: 195 },
  // As far as the big laurels, src/tepe.ts goes on from there.
  { from: [-28290, -33130], to: [-20757, -24200], half: 190 },
]
// Open concrete: before the graves at the fork, and the crossing of the four roads.
export const OPEN: { half: number; line: Point[] }[] = [
  {
    half: 230,
    line: [
      [-32380, -44390],
      [-31500, -44430],
      [-30780, -44440],
    ],
  },
  {
    half: 180,
    line: [
      [-32170, -44480],
      [-32100, -44760],
    ],
  },
  // The yard before the brick house in the tea.
  {
    half: 250,
    line: [
      [-22980, -40330],
      [-23360, -40620],
    ],
  },
  {
    half: 340,
    line: [
      [-28110, -33620],
      [-27960, -33320],
    ],
  },
]
// Concrete beside the road and level with it: before the old house it reaches up to the open hall.
export const APRONS: { half: number; line: Point[] }[] = [
  {
    half: 110,
    line: [
      [-25000, -31550],
      [-25280, -31575],
      [-25530, -31605],
    ],
  },
  {
    half: 170,
    line: [
      [-25680, -31600],
      [-25900, -31580],
      [-26060, -31590],
    ],
  },
]
// Level ground that was filled up or dug out: its height, and how steep the bank around it is.
// `cut` takes away what lies higher and leaves the rest.
// `wall` marks ground that a wall holds right beside a road, the road itself keeps its height.
// `tilt` is how much it rises along its first side, per centimetre from its middle.
export type Pad = {
  at: Point
  a: number
  half: Point
  level: number
  bank: number
  cut?: true
  wall?: true
  tilt?: number
}
export const PADS: Pad[] = [
  // The brick house on top of the tea hill.
  { at: [-23970, -40900], a: 212, half: [470, 640], level: -6745, bank: 0.66 },
  // The graves at the fork.
  { at: [-32360, -45070], a: 8, half: [300, 170], level: -8692, bank: 0.9 },
  // The garden behind the white house. It falls gently to the road.
  { at: [-25385, -32844], a: 119, half: [350, 330], level: -5030, bank: 0.3 },
  // The yard of that house, as deep as its lowest floor.
  { at: [-27232, -33679], a: 119, half: [705, 460], level: -5630, bank: 1.2 },
  // Its entrance lies lower than the road beside it. A wall holds the garden back.
  { at: [-26873, -33186], a: 119, half: [503, 467], level: -5352, bank: 1.2, cut: true },
  { at: [-26231, -32906], a: 119, half: [435, 230], level: -5352, bank: 1.2, cut: true },
  { at: [-25914, -32600], a: 81.4, half: [200, 100], level: -5300, bank: 5, cut: true },
  // Where a car stands before the old wooden house.
  { at: [-25880, -31610], a: 14, half: [250, 130], level: -5140, bank: 0.5 },
  // The corner of its stone base stands lower than the road.
  { at: [-26130, -31335], a: 180, half: [150, 145], level: -5150, bank: 0.34, cut: true },
  // The land at its left end, higher than the floor of the house. A wall holds it at the road.
  { at: [-24550, -30745], a: 180, half: [190, 305], level: -4753, bank: 0.55 },
  { at: [-24665, -31140], a: 180, half: [55, 90], level: -4753, bank: 2.4, wall: true },
]

// Houses by their number in src/aktas.ts. `z` is the height of the entrance floor, `more` are the
// parts beside the walls that stand on the ground: [u0, u1, v0, v1] in the frame of the house.
export type Own = {
  look: string
  at?: Point
  a?: number
  half?: Point
  z?: number
  more?: [number, number, number, number][]
  roof?: 'kiremit' | 'sac' | 'teras'
}
export const HOMES: Record<number, Own> = {
  // The white house at the crossing. From above its terraces looked like a second house, number 84.
  83: {
    look: 'beyaz ev',
    at: [-26306, -33359],
    a: 119,
    half: [530, 625],
    z: -5330,
    more: [
      // The tiled terrace with its rail and the bed of plants before it, the lower terraces, the
      // veranda, the planks beside it, the room at the back with the slab before its door, a
      // thick post and the young tree.
      [530, 925, -211, 870],
      [680, 805, -455, -205],
      [-540, 530, 625, 870],
      [-540, 366, 870, 1254],
      [366, 515, 870, 1010],
      [-108, 186, -1190, -625],
      [366, 394, 1242, 1272],
      [256, 332, -1083, -1007],
    ],
  },
  // Behind it, with white cladding, a terrace under a wooden roof and a white wall along the road.
  68: {
    look: 'kaplamalı ev',
    at: [-23540, -32600],
    a: 120,
    half: [360, 600],
    z: -4815,
    more: [
      [-400, 905, -820, 690],
      [905, 970, -820, -120],
    ],
  },
  // The old one across the road, timber on stone, with a white room added to it.
  161: {
    look: 'eski ev',
    at: [-25380, -30860],
    a: 180,
    half: [625, 430],
    z: -4985,
    more: [
      // The white room, the slab before the open hall, the wall of the terrace, the sheets, and the
      // eave at the back that hangs low over the land.
      [-520, -183, 430, 551],
      [-500, 190, 430, 615],
      [-744, -520, 406, 536],
      [-930, -625, -620, 92],
      [-660, -540, -530, -430],
    ],
  },
  169: {
    look: 'çaylık evi',
    at: [-23900, -41010],
    a: 212,
    half: [400, 380],
    z: -6735,
    more: [[-450, 260, -830, -380]],
  },
  159: { look: 'kaba inşaat', half: [525, 700], roof: 'sac' },
  158: { look: 'gri ev', roof: 'sac' },
  160: { look: 'camlı ev' },
  66: { look: 'tuğla köşe evi' },
  67: { look: 'taş duvarlı ev', z: -4560 },
}
export const GONE = [84]

// Where the photos show tea up to the edge of the road. These fields end in the middle of a road,
// src/koy.ts keeps the concrete free.
export const GARDENS: Point[][] = [
  // The hill the road winds around, up to the brick house and along the road above it.
  [
    [-29503, -43824],
    [-28856, -43771],
    [-26752, -44324],
    [-25069, -44712],
    [-24044, -44703],
    [-23022, -44423],
    [-21852, -43772],
    [-20167, -42397],
    [-19690, -41813],
    [-19672, -41397],
    [-20710, -41037],
    [-21966, -40807],
    // No tea between the brick house and the road.
    [-22350, -40740],
    [-22850, -41300],
    [-23800, -40450],
    [-23700, -39600],
    [-24110, -39199],
    [-25940, -36957],
    [-27242, -35280],
    // The turned earth beside the lane to the north, see src/sirt.ts.
    [-28073, -34726],
    [-29055, -35102],
    [-29468, -34409],
    [-31550, -35290],
    // Around the place to park before the tall house.
    [-32319, -35626],
    [-32038, -36267],
    [-32581, -36549],
    [-32452, -37191],
    [-32400, -38300],
    [-31000, -41800],
  ],
  // Above the road, left of whoever climbs toward the crossing.
  [
    [-19300, -41100],
    [-19910, -41195],
    [-20710, -41037],
    [-21966, -40807],
    [-23127, -40125],
    [-24110, -39199],
    [-25940, -36957],
    [-27242, -35280],
    [-27880, -34100],
    [-27150, -34350],
    [-26500, -34150],
    [-25600, -33800],
    [-24900, -33400],
    [-22200, -33400],
    [-19500, -36000],
    [-18200, -39000],
  ],
  // Between the road to our house and the main road.
  [
    [-27900, -32950],
    [-27111, -32530],
    [-26637, -32270],
    [-26250, -32125],
    [-26250, -30300],
    [-27992, -30299],
    [-28205, -32446],
  ],
  // Below the road, left of the way up through the tea.
  [
    [-28856, -43771],
    [-26752, -44324],
    [-25400, -44640],
    [-25200, -44950],
    [-25600, -46200],
    [-28300, -45500],
  ],
  // Between the last alders and the bend.
  [
    [-21150, -43200],
    [-20167, -42397],
    [-19690, -41813],
    [-19200, -42300],
    [-20500, -44000],
  ],
  // A low hedge on the left where our house comes into reach.
  [
    [-22874, -30062],
    [-21739, -28318],
    [-21430, -27801],
    [-20300, -28500],
    [-21900, -31300],
  ],
]
// Banks and hollows with alders, brambles and ferns, where no tea is planted.
export const WILD: Point[][] = [
  // Above and below the road that leads down from the fork.
  [
    [-31300, -43900],
    [-32819, -44071],
    [-34081, -43604],
    [-36400, -42657],
    [-36400, -41200],
    [-33500, -41700],
    [-31400, -42900],
  ],
  [
    [-31050, -44500],
    [-31661, -44316],
    [-32819, -44071],
    [-34081, -43604],
    [-36400, -42657],
    [-36400, -46500],
    [-31000, -47000],
  ],
  // The alder wood with the shed.
  [
    [-25300, -44900],
    [-24044, -44703],
    [-23022, -44423],
    [-21852, -43772],
    [-21200, -43350],
    [-20800, -44600],
    [-23000, -46000],
    [-25500, -46200],
  ],
]
// No wild tree stands nearer to these lines than the number before them. What grows there is listed.
export const BARE: [reach: number, line: Point[]][] = [
  [
    900,
    [
      [-32300, -44300],
      [-30000, -44000],
      [-28500, -43850],
      [-25000, -44700],
      [-23000, -44400],
      [-19700, -41500],
      [-23000, -40200],
      [-28000, -34000],
      [-28000, -29500],
    ],
  ],
  [
    1100,
    [
      [-28000, -33300],
      [-25500, -31900],
      [-23600, -30900],
      [-21300, -27500],
    ],
  ],
  [
    900,
    [
      [-28200, -33690],
      [-33060, -35820],
    ],
  ],
  // The view from the fork over the graves into the valley.
  [
    1100,
    [
      [-30600, -45300],
      [-29400, -49000],
    ],
  ],
  // Down to the sea on the other side of it.
  [
    1300,
    [
      [-31600, -45300],
      [-36500, -47000],
    ],
  ],
  // From the crossing to the unfinished house.
  [
    1000,
    [
      [-28400, -33200],
      [-31300, -29300],
      [-33300, -28700],
    ],
  ],
  // The tea hill itself.
  [
    1700,
    [
      [-22300, -42400],
      [-26500, -41500],
      [-27500, -38500],
    ],
  ],
]
// A bare alder, a laurel and a rhododendron are the last three.
export type Kind =
  | 'gürgen'
  | 'ceviz'
  | 'ladin'
  | 'çınar'
  | 'meyve'
  | 'fındık'
  | 'çıplak'
  | 'defne'
  | 'gül'
export type TreeSpot = [kind: Kind, x: number, y: number, h: number]
export const TREES: TreeSpot[] = [
  // Alders on both sides of the road that leads down from the fork, and on the edge above the sea.
  ['gürgen', -32150, -43800, 1250],
  ['gürgen', -32700, -43560, 1120],
  ['gürgen', -33500, -43330, 1300],
  ['gürgen', -34300, -42900, 1180],
  ['gürgen', -35200, -42600, 1260],
  ['gürgen', -33300, -44720, 1050],
  ['gürgen', -33150, -45050, 1180],
  ['gürgen', -33900, -44280, 1230],
  ['meyve', -33100, -43100, 480],
  // Two old trees with moss on their bark where the tea begins. Bare as the last photos show them, one
  // sees the long house through them from the lane of src/sirt.ts.
  ['çıplak', -28630, -44170, 1180],
  ['çıplak', -28270, -44260, 1260],
  // The lonely one above the low tea.
  ['ceviz', -25480, -45010, 1120],
  // The alder wood before and behind the shed.
  ...(
    [
      [-25050, -45350],
      [-24780, -45130],
      [-24520, -45420],
      [-24300, -45110],
      [-24080, -45330],
      [-23900, -45040],
      [-23700, -45290],
      [-23480, -45480],
      [-22640, -44740],
      [-22450, -44920],
      [-22300, -44560],
      [-22080, -44700],
      [-21950, -44330],
      [-21760, -44480],
      [-21630, -44120],
      [-21480, -44390],
      [-24650, -45750],
      [-23900, -45700],
      [-22900, -45300],
      [-22300, -45250],
    ] as const
  ).map(([x, y], n): TreeSpot => [n % 7 === 3 ? 'ceviz' : 'gürgen', x, y, 980 + ((n * 137) % 420)]),
  // On the tea hill: one on the ridge, a round one farther on.
  ['meyve', -25900, -41500, 430],
  ['ceviz', -22000, -42650, 760],
  ['ceviz', -24850, -42200, 820],
  // Above the road to the crossing: the tall one before the white house and two at its back.
  ['ceviz', -25350, -34750, 640],
  ['ceviz', -24300, -33850, 760],
  ['ceviz', -22900, -34300, 820],
  // The big one on the crossing, and the smaller one behind it.
  ['ceviz', -28560, -31150, 1240],
  ['meyve', -28480, -30250, 620],
  // Fruit trees along the road to our house.
  ['meyve', -26180, -31420, 420],
  ['meyve', -24650, -33550, 420],
  ['meyve', -28548, -34989, 330],
  // Forest edge where the road reaches the top.
  ['ladin', -21450, -24800, 1150],
  ['ladin', -21900, -26600, 980],
  ['ladin', -21560, -26720, 620],
  ['meyve', -21350, -29600, 520],
]

// Poles with one twisted cable. `lamp` turns it toward the road, 2 stands for a pair of them, `to` are
// the poles it reaches. A 'pilon' carries the three wires of the high voltage.
export type Mast = {
  kind: 'ahşap' | 'eski' | 'kafes' | 'beton' | 'verici' | 'pilon'
  at: Point
  h: number
  lamp: boolean | 2
  to: number[]
}
export const MASTS: Mast[] = [
  { kind: 'ahşap', at: [-29230, -44040], h: 820, lamp: false, to: [1] },
  { kind: 'ahşap', at: [-25840, -44870], h: 820, lamp: false, to: [2] },
  { kind: 'kafes', at: [-20130, -42730], h: 900, lamp: true, to: [3] },
  { kind: 'ahşap', at: [-21350, -41260], h: 820, lamp: false, to: [4] },
  { kind: 'kafes', at: [-24170, -39560], h: 930, lamp: true, to: [5] },
  { kind: 'ahşap', at: [-25880, -37470], h: 800, lamp: false, to: [6] },
  { kind: 'ahşap', at: [-26890, -36240], h: 800, lamp: false, to: [7] },
  { kind: 'beton', at: [-28440, -34180], h: 930, lamp: true, to: [8, 10, 11] },
  { kind: 'ahşap', at: [-25109, -32188], h: 860, lamp: true, to: [9] },
  { kind: 'kafes', at: [-22960, -30660], h: 930, lamp: true, to: [12, 14] },
  { kind: 'ahşap', at: [-28300, -30900], h: 820, lamp: false, to: [] },
  // In the tea beside the lane of src/sirt.ts, which leads its cable on.
  { kind: 'kafes', at: [-31425, -35486], h: 760, lamp: true, to: [] },
  { kind: 'ahşap', at: [-21300, -28060], h: 820, lamp: false, to: [13] },
  { kind: 'beton', at: [-20830, -27060], h: 800, lamp: true, to: [] },
  { kind: 'ahşap', at: [-23564, -29481], h: 800, lamp: false, to: [] },
  // The transmitters on the ridge above, 750 m from the road, where the photos from five places along
  // it meet.
  { kind: 'verici', at: [18300, 42780], h: 2900, lamp: false, to: [] },
  { kind: 'verici', at: [17700, 43130], h: 2700, lamp: false, to: [] },
  { kind: 'verici', at: [16050, 44080], h: 4000, lamp: false, to: [] },
  { kind: 'verici', at: [15500, 44400], h: 4800, lamp: false, to: [] },
]
// Whether a place belongs to this road. No generated pole stands here, no hydrangeas by the walls, and
// the concrete is as pale as in the photos.
export const ours = (x: number, y: number) => x > -36000 && x < -20400 && y > -45200 && y < -26000

// Single things. `half` is what keeps visitors away. A wall either follows the land, `high` above it,
// or ends at the level `top`, which may climb from its first end to the second.
export type Piece = {
  name: string
  at: Point
  a: number
  half: Point
  high?: number
  top?: number | [number, number]
  look?: 'briket' | 'taş' | 'kuru taş'
  // How much of it ivy covers, the paint of a car or a tarpaulin, and what a sign says.
  ivy?: number
  paint?: number
  text?: string[]
}
// A wall from one place to another.
const wall = (
  from: Point,
  to: Point,
  size: Pick<Piece, 'look' | 'high' | 'top'>,
  thick = 10,
): Piece => ({
  name: 'duvar',
  at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2],
  a: (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI,
  half: [Math.hypot(to[0] - from[0], to[1] - from[1]) / 2, thick],
  ...size,
})
export const PIECES: Piece[] = [
  // The fork: an old gate, its concrete pillar with firewood on top, three graves, the hut of blocks
  // below a laurel with bean poles. Right of them the way down begins, see src/inis.ts, behind it a
  // low wall stands before the tea.
  { name: 'bahçe kapısı', at: [-32850, -44770], a: 14, half: [85, 12] },
  { name: 'kapı ayağı', at: [-32550, -44820], a: 14, half: [66, 56] },
  { name: 'mezarlık', at: [-32340, -45090], a: 8, half: [250, 100] },
  { name: 'kulübe', at: [-31760, -44700], a: 2, half: [100, 86] },
  { name: 'taflan', at: [-31460, -44680], a: 0, half: [62, 62] },
  wall([-30060, -44500], [-29740, -44200], { look: 'kuru taş', high: 45 }, 14),
  { name: 'taflan', at: [-29080, -44110], a: 70, half: [34, 34] },
  // Along the road around the hill.
  { name: 'baraka', at: [-23120, -44880], a: 72, half: [135, 110] },
  { name: 'taflan', at: [-22750, -43350], a: 130, half: [34, 34] },
  { name: 'konteyner', at: [-21180, -43640], a: 43, half: [70, 54] },
  { name: 'taflan', at: [-19980, -42950], a: 30, half: [30, 30] },
  { name: 'taflan', at: [-21650, -41330], a: 250, half: [34, 34] },
  // The crossing and the way to our house. The stake stands on the bank where the lane of src/sirt.ts
  // begins, as far as `high` around it the grass is dry.
  { name: 'kuru ot', at: [-28568, -34321], a: 0, half: [5, 5], high: 210 },
  { name: 'palmiye', at: [-24950, -32650], a: 0, half: [34, 34] },
  wall([-25817, -32825], [-25754, -32413], { look: 'briket', top: [-5072, -5013] }),
  wall([-25754, -32413], [-25696, -32292], { look: 'briket', top: [-5024, -5100] }),
]
