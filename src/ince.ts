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
  { from: [-28290, -33130], to: [-21343, -27574], half: 190 },
  { from: [-28200, -33690], to: [-33060, -35820], half: 168 },
]
// Open concrete: before the graves at the fork, and the crossing of the four roads.
export const OPEN: { half: number; line: Point[] }[] = [
  {
    half: 320,
    line: [
      [-30680, -44270],
      [-30300, -44400],
    ],
  },
  {
    half: 200,
    line: [
      [-30640, -44420],
      [-30620, -44640],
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
// Level ground that was filled up or dug out: its height, and how steep the bank around it is.
// `cut` takes away what lies higher and leaves the rest.
// `wall` marks ground that a wall holds right beside a road, the road itself keeps its height.
export type Pad = {
  at: Point
  a: number
  half: Point
  level: number
  bank: number
  cut?: true
  wall?: true
}
export const PADS: Pad[] = [
  // The brick house on top of the tea hill.
  { at: [-23970, -40900], a: 212, half: [470, 640], level: -6745, bank: 0.66 },
  // The graves at the fork.
  { at: [-30660, -44990], a: 8, half: [300, 170], level: -8692, bank: 0.9 },
  // The garden with the palm, behind the block wall.
  { at: [-25386, -32882], a: 119, half: [420, 340], level: -5010, bank: 1.1 },
  // The yard of the white house, as deep as its lowest floor.
  { at: [-27232, -33679], a: 119, half: [705, 460], level: -5618, bank: 1.2 },
  // Its entrance lies lower than the road beside it.
  { at: [-26651, -33088], a: 119, half: [480, 685], level: -5352, bank: 1.2, cut: true },
  // Where a car stands before the old wooden house.
  { at: [-25880, -31610], a: 14, half: [250, 130], level: -5085, bank: 0.7 },
  // The bank behind the stone wall, where the road reaches the top. It climbs with the road.
  { at: [-22522, -28726], a: 58, half: [125, 135], level: -4478, bank: 1.6 },
  { at: [-22368, -28480], a: 58, half: [165, 135], level: -4438, bank: 1.6 },
  { at: [-22193, -28200], a: 58, half: [165, 135], level: -4404, bank: 1.6 },
  // Behind it the bank goes on up to the tea.
  { at: [-22416, -28367], a: 58, half: [285, 65], level: -4345, bank: 0.8 },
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
    at: [-26322, -33340],
    a: 119,
    half: [550, 600],
    z: -5330,
    more: [
      [550, 850, -420, 840],
      [-550, 550, 600, 1215],
      [-550, 60, 1215, 1345],
      [-110, 290, -965, -600],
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
    at: [-25430, -30890],
    a: 180,
    half: [525, 400],
    z: -4915,
    more: [[-525, -60, 400, 540]],
  },
  65: { look: 'tuğla ev', a: 116, z: -5835 },
  62: { look: 'beyaz alçak ev', more: [[-610, -500, -695, 300]] },
  63: { look: 'pembe ev', more: [[-975, -630, -575, -260]] },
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
  // Seen over the bank at the top of the road: low walls of blocks under grey sheet metal.
  162: { look: 'briket ahır', roof: 'sac' },
  // Two long roofs of grey sheet metal below the graves.
  166: { look: '', roof: 'sac' },
  167: { look: '', roof: 'sac' },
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
    [-28000, -33900],
    [-29434, -34198],
    [-31024, -34903],
    [-33060, -35820],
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
type Kind = 'gürgen' | 'ceviz' | 'ladin' | 'çınar' | 'meyve' | 'fındık'
export type TreeSpot = [kind: Kind, x: number, y: number, h: number]
export const TREES: TreeSpot[] = [
  // Alders on both sides of the road that leads down from the fork, and on the edge above the sea.
  ['gürgen', -32150, -43800, 1250],
  ['gürgen', -32700, -43560, 1120],
  ['gürgen', -33500, -43330, 1300],
  ['gürgen', -34300, -42900, 1180],
  ['gürgen', -35200, -42600, 1260],
  ['gürgen', -32100, -44850, 1050],
  ['gürgen', -32800, -44640, 1180],
  ['gürgen', -33900, -44280, 1230],
  ['meyve', -33100, -43100, 480],
  // Two old trees with moss on their bark where the tea begins.
  ['ceviz', -28630, -44170, 1180],
  ['ceviz', -28270, -44260, 1260],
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
  ['meyve', -28900, -34700, 330],
  // Forest edge where the road reaches the top.
  ['ladin', -21450, -24800, 1150],
  ['ladin', -21900, -26600, 980],
  ['ladin', -21560, -26720, 620],
  ['meyve', -21350, -29600, 520],
]

// Poles with one twisted cable. `lamp` turns it toward the road, 2 stands for a pair of them, `to` are
// the poles it reaches. A 'pilon' carries the three wires of the high voltage.
export type Mast = {
  kind: 'ahşap' | 'kafes' | 'beton' | 'verici' | 'pilon'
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
  { kind: 'ahşap', at: [-25300, -32180], h: 860, lamp: true, to: [9] },
  { kind: 'kafes', at: [-22960, -30660], h: 930, lamp: true, to: [12, 14] },
  { kind: 'ahşap', at: [-28300, -30900], h: 820, lamp: false, to: [] },
  { kind: 'kafes', at: [-31090, -35160], h: 900, lamp: true, to: [] },
  { kind: 'ahşap', at: [-21300, -28060], h: 820, lamp: false, to: [13] },
  { kind: 'ahşap', at: [-20990, -25000], h: 820, lamp: true, to: [] },
  { kind: 'ahşap', at: [-23564, -29481], h: 800, lamp: false, to: [] },
  // The transmitters on the mountain, a thousand metres away, rise over the wood where the road ends.
  { kind: 'verici', at: [40400, 51650], h: 3400, lamp: false, to: [] },
  { kind: 'verici', at: [37330, 48980], h: 3200, lamp: false, to: [] },
  { kind: 'verici', at: [35630, 50250], h: 4900, lamp: false, to: [] },
  { kind: 'verici', at: [33330, 49140], h: 4500, lamp: false, to: [] },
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
  // below a laurel with bean poles, and a low wall before the tea.
  { name: 'bahçe kapısı', at: [-31150, -44690], a: 14, half: [85, 12] },
  { name: 'kapı ayağı', at: [-30850, -44740], a: 14, half: [66, 56] },
  { name: 'mezarlık', at: [-30640, -45010], a: 8, half: [250, 100] },
  { name: 'kulübe', at: [-30060, -44600], a: 2, half: [100, 86] },
  { name: 'taflan', at: [-29760, -44560], a: 0, half: [62, 62] },
  wall([-29640, -44430], [-29330, -44120], { look: 'kuru taş', high: 45 }, 14),
  { name: 'taflan', at: [-29080, -44110], a: 70, half: [34, 34] },
  // Along the road around the hill.
  { name: 'baraka', at: [-23120, -44880], a: 72, half: [135, 110] },
  { name: 'taflan', at: [-22750, -43350], a: 130, half: [34, 34] },
  { name: 'konteyner', at: [-21180, -43640], a: 43, half: [70, 54] },
  { name: 'taflan', at: [-19980, -42950], a: 30, half: [30, 30] },
  { name: 'taflan', at: [-21650, -41330], a: 250, half: [34, 34] },
  // The crossing and the way to our house.
  { name: 'minibüs', at: [-29330, -28665], a: 86, half: [102, 275] },
  { name: 'minibüs', at: [-32284, -35785], a: 114, half: [102, 275] },
  { name: 'palmiye', at: [-25362, -32430], a: 0, half: [34, 34] },
  wall([-26020, -32575], [-26098, -32418], { look: 'briket', top: -4985 }),
  wall([-26070, -32380], [-25660, -32235], { look: 'briket', top: -5000 }),
  wall([-22473, -28998], [-21970, -28190], { look: 'taş', top: [-4474, -4384] }, 16),
  wall([-22489, -28988], [-22753, -28823], { look: 'kuru taş', top: [-4472, -4500] }, 14),
]
