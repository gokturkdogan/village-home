// The way down from the fork beside the graves, as 21 photos taken on foot show it. It leaves the main
// road on the right of the hut of blocks and runs down to a bend. There one arm goes straight on for a
// few metres and ends at a house, the other turns left and leads past a ramp and a garden to the last
// house, its yard and a barn. Written like src/vadi.ts: src/koy.ts puts it into the plan,
// scripts/inis*.mjs draw it. Sizes are design centimetres, heights those of the land, see
// docs/HARITA.md.
import type { Point } from './aktas.ts'
import type { Mast, Own, Pad, Piece, TreeSpot } from './ince.ts'

// A smooth line through some places, with a point every 1.5 m.
export const curve = (marks: Point[]): Point[] => {
  const at = (k: number) => marks[Math.max(0, Math.min(marks.length - 1, k))],
    out: Point[] = []
  for (let k = 0; k < marks.length - 1; k++) {
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)],
      n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 150))
    for (let j = 0; j < n; j++) {
      const t = j / n,
        of = (i: 0 | 1) =>
          0.5 *
          (2 * b[i] +
            (c[i] - a[i]) * t +
            (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t +
            (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3)
      out.push([Math.round(of(0)), Math.round(of(1))])
    }
  }
  return [...out, marks.at(-1)!]
}
// The way down and its straight arm, then the arm to the left. On the map both met far up in the tea.
const DOWN = curve([
    [-30700, -44310],
    [-30520, -44600],
    [-30040, -45000],
    [-29760, -45500],
    [-29480, -46000],
    [-29190, -46500],
    [-28860, -47000],
    [-28430, -47500],
    [-28230, -48000],
    [-28130, -48500],
    [-28030, -48950],
    [-27950, -49500],
    [-27820, -50000],
    [-27690, -50450],
    [-27620, -50820],
  ]),
  LEFT = curve([
    [-28160, -48380],
    [-28480, -48500],
    [-29000, -48480],
    [-29500, -48425],
    [-30000, -48335],
    [-30500, -48235],
    [-31000, -48145],
    [-31500, -48045],
    [-32000, -47945],
    [-32400, -47850],
    [-32800, -47725],
    [-33200, -47560],
    [-33600, -47330],
  ])
export const COURSE: Record<number, Point[]> = { 14: DOWN, 41: LEFT }

// How they fall: [x, y, height], after the heights of eaves and floors against the horizon.
export const RISES: [x: number, y: number, z: number][][] = [
  [
    [-30520, -44600, -8688],
    [-30040, -45000, -8775],
    [-29480, -46000, -8965],
    [-28860, -47000, -9180],
    [-28430, -47500, -9310],
    [-28230, -48000, -9405],
    [-28130, -48500, -9470],
    [-28030, -48950, -9525],
    [-27950, -49500, -9555],
    [-27820, -50000, -9572],
    [-27620, -50820, -9592],
  ],
  [
    [-28480, -48500, -9500],
    [-29000, -48480, -9572],
    [-29500, -48425, -9648],
    [-30000, -48335, -9722],
    [-30500, -48235, -9786],
    [-31000, -48145, -9854],
    [-31500, -48045, -9918],
    [-32000, -47945, -9944],
    [-32800, -47725, -9954],
    [-33600, -47330, -9966],
  ],
  // The ramp to the yard below.
  [
    [-30120, -48440, -9738],
    [-29900, -48760, -9760],
    [-29600, -49060, -9806],
    [-29290, -49330, -9851],
    [-29060, -49570, -9861],
  ],
  // The path behind the last house.
  [
    [-30930, -48310, -9850],
    [-31125, -48480, -9880],
    [-31321, -48965, -9932],
    [-31546, -49521, -9945],
  ],
]
export const SEEN: [Point, Point][] = [
  [
    [-30520, -44600],
    [-27620, -50820],
  ],
  [
    [-28160, -48380],
    [-33600, -47330],
  ],
  [
    [-30120, -48440],
    [-29060, -49570],
  ],
]
// The ramp lies below the road beside it, both keep their height up to their edges.
export const HELD: [Point, Point][] = [
  [
    [-30120, -48440],
    [-29060, -49570],
  ],
  [
    [-29520, -48640],
    [-28840, -48880],
  ],
]
// Banks dug out above the road, each on the right of its line: red earth beside the straight arm, lower
// ones along the way down and above the walls of the arm to the left.
export const BANKS: { from: Point; to: Point; high: number }[] = [
  { from: [-29700, -45600], to: [-28200, -48100], high: 270 },
  { from: [-28140, -48450], to: [-27640, -50700], high: 560 },
  { from: [-33560, -47350], to: [-31400, -48065], high: 360 },
  { from: [-31500, -48045], to: [-28480, -48500], high: 130 },
]
export const WIDER: { from: Point; to: Point; half: number }[] = [
  { from: [-28330, -47750], to: [-28060, -48800], half: 210 },
  { from: [-30520, -44600], to: [-27620, -50820], half: 168 },
  { from: [-31400, -48065], to: [-33100, -47600], half: 190 },
  { from: [-28160, -48380], to: [-33600, -47330], half: 168 },
]
// Open concrete: where both arms part, the ramp and the yard at its end, the edge before the gable and
// all around the last house. Earth lies before the barn.
export const OPEN: { kind?: 'beton' | 'toprak'; half: number; line: Point[] }[] = [
  {
    half: 190,
    line: [
      [-29520, -48640],
      [-29180, -48780],
      [-28840, -48880],
    ],
  },
  {
    half: 160,
    line: [
      [-30120, -48440],
      [-29900, -48760],
      [-29600, -49060],
      [-29290, -49330],
      [-29060, -49570],
    ],
  },
  {
    half: 230,
    line: [
      [-28880, -49380],
      [-28920, -49700],
      [-29190, -49960],
      [-29480, -50110],
    ],
  },
  {
    half: 130,
    line: [
      [-28210, -49150],
      [-28180, -49650],
      [-28060, -50150],
      [-27930, -50500],
    ],
  },
  {
    half: 170,
    line: [
      [-31080, -48290],
      [-31480, -48310],
      [-32060, -48110],
      [-32620, -48160],
    ],
  },
  // From before the porch to the rail above the valley.
  {
    half: 325,
    line: [
      [-32985, -47930],
      [-33265, -48620],
    ],
  },
  // Below its porch.
  {
    half: 190,
    line: [
      [-32590, -48170],
      [-32990, -49160],
    ],
  },
  // The inner side of the bend, up to the foot of the wall.
  {
    half: 120,
    line: [
      [-28440, -48010],
      [-28470, -48250],
      [-28640, -48400],
    ],
  },
  // Behind the house.
  {
    half: 270,
    line: [
      [-30930, -48310],
      [-31125, -48480],
      [-31321, -48965],
      [-31546, -49521],
    ],
  },
  // Around the corner of the hut of blocks.
  {
    half: 150,
    line: [
      [-28640, -48800],
      [-28200, -48820],
      [-28160, -49150],
    ],
  },
  // Before the arcade at the end of the straight arm.
  {
    half: 110,
    line: [
      [-27781, -50648],
      [-27626, -51006],
    ],
  },
  // Along the gable and the front of the long house, up to the walls.
  {
    half: 130,
    line: [
      [-28346, -49944],
      [-28031, -50570],
    ],
  },
  {
    half: 130,
    line: [
      [-28810, -49250],
      [-28790, -49890],
      [-29560, -50300],
    ],
  },
  {
    kind: 'toprak',
    half: 230,
    line: [
      [-33640, -47300],
      [-33960, -47040],
      [-34250, -46640],
    ],
  },
]
export const PADS: Pad[] = [
  // The yard of the long house, as deep as its ground floor.
  { at: [-29230, -49920], a: 206.7, half: [440, 340], level: -9861, bank: 1.1 },
  // The last house with its yard.
  { at: [-32603, -48705], a: 158, half: [1015, 700], level: -9945, bank: 0.9 },
  // The house with the porch, at the end of the straight arm.
  { at: [-28290, -51485], a: 203.4, half: [690, 565], level: -9612, bank: 0.8 },
]

// The houses by their number in src/aktas.ts.
export const HOMES: Record<number, Own> = {
  // On the right behind the bend: a long house of two floors with an attic, the hut of blocks that
  // stands on rooms of its own beside it, and a white house with a porch of wood behind both.
  166: {
    look: 'balkonlu uzun ev',
    at: [-28988, -50604],
    a: 206.7,
    half: [751, 400],
    z: -9861,
    roof: 'sac',
    more: [[751, 891, -230, 230]],
  },
  168: {
    look: 'briket ek',
    at: [-28500, -49245],
    a: 90,
    half: [295, 190],
    z: -9861,
    roof: 'sac',
    more: [[-790, -295, -100, 190]],
  },
  167: {
    look: 'sundurmalı ev',
    at: [-28340, -51370],
    a: 203.4,
    half: [690, 440],
    z: -9605,
    roof: 'sac',
    // The rail of its porch.
    more: [[-700, -270, 684, 684]],
  },
  // The last house under its green roof, stairs outside lead to the upper floor.
  165: {
    look: 'yeşil çatılı ev',
    at: [-32195, -49005],
    a: 158,
    half: [505, 525],
    z: -9939,
    roof: 'sac',
    more: [
      [-505, 105, -765, -525],
      [105, 525, -640, -525],
      [-560, 505, 525, 860],
      // The posts of the porch, below it a desk, three chairs and the rail above the valley.
      [830, 830, -502, -502],
      [863, 863, -110, -110],
      [863, 863, 195, 195],
      [505, 570, 330, 440],
      [594, 608, -6, 66],
      [596, 606, 210, 222],
      [525, 863, 526, 532],
    ],
  },
  // What the map calls houses behind it: the barn and a small white house below.
  64: {
    look: 'ardiye',
    at: [-34760, -45890],
    a: 138,
    half: [605, 205],
    z: -9982,
    roof: 'sac',
    // The bank reaches up to the edge of its roof at two corners.
    more: [
      [-700, -660, -250, -215],
      [-360, -330, 205, 250],
    ],
  },
  164: { look: 'küçük beyaz ev', roof: 'sac' },
}

// Where the photos show tea up to the edge of the road.
export const GARDENS: Point[][] = [
  // Between the way down and the arm to the left, up to the hut at the fork.
  [
    [-31900, -45500],
    [-31000, -45300],
    [-30500, -45150],
    [-30040, -45450],
    [-29480, -46250],
    [-28860, -47200],
    [-28430, -47700],
    [-28230, -48150],
    [-28480, -48500],
    [-29000, -48480],
    [-29500, -48425],
    [-30000, -48335],
    [-30500, -48235],
    [-31000, -48145],
    [-31500, -48045],
    [-32000, -47500],
    [-32700, -47100],
    [-32900, -46500],
    [-32500, -45800],
  ],
  // The hill above the way down and above the red bank.
  [
    [-30040, -44500],
    [-28860, -43790],
    [-26750, -44330],
    [-25400, -44640],
    [-25200, -46500],
    [-25600, -49500],
    [-26200, -51600],
    [-27150, -51500],
    [-27250, -50400],
    [-27480, -49400],
    [-27830, -48560],
    [-27960, -48150],
    [-28010, -47800],
    [-28180, -47330],
    [-28610, -46840],
    [-29230, -45840],
    [-29790, -44840],
  ],
  // Below the houses, down to the trees.
  [
    [-30350, -48750],
    [-30900, -48600],
    [-31200, -49200],
    [-31500, -50000],
    [-32000, -50700],
    [-33500, -51000],
    [-33300, -52800],
    [-30000, -53800],
    [-29700, -52200],
    [-30000, -51200],
    [-30200, -50300],
    [-29900, -49700],
    [-29950, -49150],
  ],
  // Above the barn.
  [
    [-34500, -45100],
    [-33800, -46400],
    [-33100, -46900],
    [-32950, -46300],
    [-33100, -45600],
    [-33900, -44800],
  ],
]
// Bare earth, red where the bank was cut.
export const SOIL: Point[][] = [
  [
    [-27990, -48700],
    [-27700, -48650],
    [-27440, -49500],
    [-27280, -50500],
    [-27420, -50780],
    [-27560, -50300],
    [-27740, -49650],
  ],
  // The beds of the garden beside the ramp.
  [
    [-29640, -48860],
    [-29120, -49060],
    [-28740, -49330],
    [-28740, -49560],
    [-29100, -49330],
    [-29500, -48960],
  ],
]
// Banks and hollows with brambles and ferns, where no tea is planted.
export const WILD: Point[][] = [
  // Below the hut and the graves.
  [
    [-32900, -45200],
    [-31900, -45350],
    [-31000, -45150],
    [-30600, -44900],
    [-30500, -45150],
    [-31000, -45300],
    [-31900, -45500],
    [-32900, -45800],
  ],
  // The bank above the block wall and around the barn.
  [
    [-33800, -47150],
    [-33300, -47350],
    [-32500, -47600],
    [-31500, -47880],
    [-31550, -47600],
    [-32500, -47200],
    [-33300, -46750],
    [-33900, -46300],
  ],
  // Below the yard, where the big spruce stands.
  [
    [-33700, -47900],
    [-34400, -47300],
    [-35600, -46700],
    [-36600, -47900],
    [-36000, -50300],
    [-33800, -51000],
    [-32500, -50600],
    [-33300, -49700],
    [-33700, -48700],
  ],
]
// No wild tree stands nearer to these lines than the number before them. What grows there is listed.
export const BARE: [reach: number, line: Point[]][] = [
  [1500, DOWN.filter((_, k) => k % 3 === 0)],
  [1500, LEFT.filter((_, k) => k % 3 === 0)],
  [
    1500,
    [
      [-32500, -48800],
      [-33800, -48000],
      [-35000, -46300],
    ],
  ],
  // The view over the houses to the sea.
  [
    1400,
    [
      [-29000, -50000],
      [-31000, -51500],
      [-34000, -51500],
    ],
  ],
]
export const TREES: TreeSpot[] = [
  // The two tall alders at the top of the way down, more on the ridge above the bend.
  ['gürgen', -29560, -44860, 1180],
  ['gürgen', -29320, -44990, 1260],
  ['gürgen', -26650, -46500, 980],
  ['gürgen', -26250, -47250, 1100],
  ['gürgen', -25950, -47750, 1050],
  ['gürgen', -26050, -48500, 1150],
  ['gürgen', -25800, -49050, 1020],
  // A persimmon on the hill above the bend.
  ['meyve', -27480, -47900, 430],
  // The old tree by the lamp, the mossy one beside the wooden hut.
  ['ceviz', -29860, -46420, 900],
  ['ceviz', -30080, -47480, 1080],
  // Spruces: on the tea hill, in the yard of the long house, and the giant before the last one.
  ['ladin', -32420, -46420, 1180],
  ['ladin', -31850, -46050, 560],
  ['ladin', -33750, -45050, 980],
  ['ladin', -34700, -48850, 900],
  // Alders in the valley below the last yard, an apple and a hazel beside the barn.
  ['gürgen', -34300, -48900, 940],
  ['gürgen', -34450, -49500, 1020],
  ['meyve', -33780, -47880, 460],
  ['fındık', -34390, -47770, 360],
  ['meyve', -34900, -47150, 460],
  ['gürgen', -35150, -45250, 900],
  ['ceviz', -35350, -44850, 860],
  // Fruit trees in the garden behind the last house.
  ['meyve', -31072, -49604, 420],
  ['meyve', -30700, -49150, 380],
  ['ladin', -32150, -50750, 620],
  ['gürgen', -29650, -52300, 960],
  ['gürgen', -27050, -51900, 1040],
]

// Poles. −1 is the first one of İnce, the others count from here.
export const MASTS: Mast[] = [
  { kind: 'ahşap', at: [-29370, -46640], h: 760, lamp: true, to: [-1, 1] },
  { kind: 'kafes', at: [-28500, -48720], h: 900, lamp: false, to: [2, 6] },
  { kind: 'eski', at: [-29110, -49040], h: 500, lamp: true, to: [3] },
  { kind: 'eski', at: [-30370, -48490], h: 640, lamp: true, to: [4] },
  { kind: 'kafes', at: [-31110, -47490], h: 950, lamp: false, to: [5] },
  { kind: 'kafes', at: [-32960, -47290], h: 900, lamp: true, to: [] },
  { kind: 'eski', at: [-27390, -51180], h: 700, lamp: true, to: [] },
]
// No generated pole stands here and the concrete is as grey as in the photos.
export const ours = (x: number, y: number) => x > -36900 && x < -26400 && y > -52800 && y < -44000

// A wall or a fence from one place to another.
const between = (
  name: string,
  from: Point,
  to: Point,
  size: Partial<Piece> = {},
  thick = 10,
): Piece => ({
  name,
  at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2],
  a: (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI,
  half: [Math.hypot(to[0] - from[0], to[1] - from[1]) / 2, thick],
  ...size,
})
// The same along a whole line.
const along = (name: string, line: Point[], size: Partial<Piece>, thick = 10) =>
  line.slice(1).map((to, k) => between(name, line[k], to, size, thick))
// A place in the yard of the last house: `u` from the wall beside the path behind it toward the yard,
// `v` from its gable at the road toward the valley.
const yard = (u: number, v: number): Point => [
  -31440 - 0.9272 * u - 0.3746 * v,
  -48485 + 0.3746 * u - 0.9272 * v,
]
const ORANGE = 0xf08a24,
  LEMON = 0xe8c832
export const PIECES: Piece[] = [
  // Across the main road, at the top of the way down: a rusty shed at the end of a wall of blocks.
  { name: 'paslı baraka', at: [-30290, -43760], a: 200, half: [125, 100] },
  between('briket duvar', [-30430, -43800], [-31010, -43985], { high: 120 }),
  // The bank on the left of whoever comes up: a concrete post at its end, laurels, a clipped bush.
  { name: 'beton direk', at: [-29210, -46010], a: 0, half: [9, 9], high: 150 },
  { name: 'çalı defnesi', at: [-29010, -45960], a: 40, half: [40, 40], high: 480 },
  { name: 'çalı defnesi', at: [-27560, -48210], a: 80, half: [40, 40], high: 380 },
  { name: 'çalı defnesi', at: [-27480, -47560], a: 200, half: [36, 36], high: 300 },
  { name: 'çalı defnesi', at: [-27520, -46820], a: 300, half: [36, 36], high: 260 },
  between('bahçe çiti', [-27740, -48330], [-27560, -48950], {}),
  // The low wall around the corner, tea behind it, then four mandarins and a bed of more tea.
  ...along(
    'çay duvarı',
    [
      [-29010, -47085],
      [-28772, -47340],
      [-28592, -47572],
      [-28478, -47830],
      [-28470, -48075],
      [-28605, -48250],
      [-28860, -48300],
      [-29120, -48290],
      [-29400, -48255],
      [-29700, -48205],
      [-30000, -48150],
      [-30290, -48085],
    ],
    { high: 74, look: 'taş', ivy: 0.35 },
    11,
  ),
  { name: 'turunçgil', at: [-28655, -47915], a: 0, half: [30, 30], high: 340, paint: ORANGE },
  { name: 'turunçgil', at: [-28790, -47690], a: 60, half: [30, 30], high: 320, paint: ORANGE },
  { name: 'turunçgil', at: [-28990, -47480], a: 130, half: [30, 30], high: 330, paint: ORANGE },
  { name: 'turunçgil', at: [-28880, -48090], a: 210, half: [30, 30], high: 300, paint: ORANGE },
  // Along the wall: a young tree with a white trunk, a hut and a roof on posts below the old one, a
  // swing, long poles that lean on the hedge, a roof of vines.
  { name: 'ak gövdeli ağaç', at: [-29430, -48040], a: 20, half: [22, 22], high: 560 },
  { name: 'tahta baraka', at: [-30000, -47260], a: 8, half: [115, 95] },
  { name: 'direkli çatı', at: [-30330, -47430], a: 10, half: [95, 70] },
  { name: 'budanmış ağaç', at: [-30200, -47300], a: 0, half: [34, 34], high: 430 },
  { name: 'ip salıncak', at: [-30640, -47560], a: 12, half: [90, 14] },
  { name: 'yaslı sırıklar', at: [-30300, -48000], a: 190, half: [170, 50] },
  { name: 'çalı çırpı', at: [-30730, -47890], a: 191, half: [170, 60] },
  { name: 'çuvallar', at: [-31090, -47835], a: 190, half: [90, 40] },
  { name: 'asma çardağı', at: [-31720, -47290], a: 20, half: [170, 120] },
  // The wall of blocks opposite the last house, flowers on top.
  ...along(
    'çiçekli duvar',
    [
      [-31430, -47830],
      [-31900, -47735],
      [-32320, -47635],
      [-32760, -47500],
      [-33190, -47325],
    ],
    { high: 112 },
    10,
  ),
  // Where the arms part: the mound with the steel mast, blocks piled before the hut.
  { name: 'beton tümsek', at: [-28500, -48790], a: 4, half: [60, 36] },
  { name: 'briket yığını', at: [-28700, -48880], a: 4, half: [34, 26], high: 42 },
  { name: 'saksı sırası', at: [-28190, -49700], a: 62, half: [90, 28] },
  // The garden between the road and the ramp: a low wall, posts with wire, cabbages, stalks of corn.
  ...along(
    'yosunlu duvar',
    [
      [-29640, -48795],
      [-29365, -49065],
      [-29060, -49310],
    ],
    { high: 34 },
  ),
  { name: 'mısır sapları', at: [-29363, -48941], a: -23, half: [110, 26] },
  { name: 'mısır sapları', at: [-28960, -49090], a: -28, half: [140, 34] },
  { name: 'lahana tarhı', at: [-29175, -49140], a: -39, half: [150, 34] },
  between('bahçe çiti', [-29210, -49040], [-29070, -49152], {}),
  between('bahçe çiti', [-29054, -49166], [-28790, -49400], {}),
  // The other side of the ramp: another wall around a bed with a spruce, mandarins and a lemon tree.
  ...along(
    'yosunlu duvar',
    [
      [-30090, -48830],
      [-29790, -49190],
      [-29440, -49490],
    ],
    { high: 46 },
  ),
  { name: 'lahana tarhı', at: [-29680, -49369], a: -41, half: [190, 40] },
  between('bahçe çiti', [-29871, -49285], [-29567, -49545], {}),
  { name: 'avlu ladini', at: [-29560, -49700], a: 0, half: [30, 30], high: 860 },
  { name: 'saksı sırası', at: [-29450, -49640], a: -40, half: [130, 24] },
  { name: 'turunçgil', at: [-30080, -49130], a: 20, half: [30, 30], high: 300, paint: ORANGE },
  { name: 'turunçgil', at: [-29800, -48650], a: 170, half: [16, 16], high: 240, paint: LEMON },
  { name: 'avlu lambası', at: [-29130, -49440], a: 200, half: [8, 8], high: 260 },
  // On the right before the last house: a laurel, dry reeds, a pile of blocks, the blue barrel.
  { name: 'çalı defnesi', at: [-30310, -48650], a: 0, half: [60, 60], high: 250 },
  { name: 'kuru saz', at: [-30290, -48520], a: 10, half: [60, 36] },
  { name: 'briket yığını', at: [-30520, -48450], a: 12, half: [62, 34], high: 84 },
  { name: 'çöp torbaları', at: [-30660, -48425], a: 20, half: [56, 32] },
  { name: 'mavi varil', at: [-30760, -48380], a: 0, half: [30, 30] },
  // Behind it: firewood below plastic, blocks to chop on, a frame of beams, a lemon tree.
  { name: 'örtülü istif', at: yard(-52, 1000), a: 68, half: [150, 46], paint: 1 },
  { name: 'örtülü istif', at: yard(-52, 700), a: 68, half: [110, 40], paint: 1 },
  { name: 'kütükler', at: yard(-40, 330), a: 68, half: [110, 30] },
  { name: 'kiriş kapısı', at: yard(-655, 640), a: 75, half: [110, 18] },
  { name: 'turunçgil', at: yard(-640, 350), a: 30, half: [30, 30], high: 300, paint: LEMON },
  { name: 'saksı sırası', at: yard(-590, 510), a: 68, half: [90, 22] },
  // The front yard: its rail, tyres and a table beside the road, a round table, plants.
  ...along('avlu korkuluğu', [yard(1985, 330), yard(1985, 700), yard(1985, 1075)], {}, 8),
  ...along('avlu korkuluğu', [yard(1985, 1075), yard(1660, 1105), yard(1365, 1130)], {}, 8),
  { name: 'lastik yığını', at: yard(1610, 32), a: 158, half: [180, 62] },
  { name: 'demir masa', at: yard(1625, 168), a: 158, half: [70, 44] },
  { name: 'yuvarlak masa', at: yard(1890, 560), a: 0, half: [44, 44] },
  { name: 'saksı sırası', at: yard(1480, 1060), a: 160, half: [100, 20] },
  { name: 'yüksek ladin', at: yard(2350, 560), a: 0, half: [70, 70], high: 2050 },
  // Before the barn: logs set upright against a pole, a shelter with a red frame, more wood.
  { name: 'tomruk çatkısı', at: [-33960, -47350], a: 30, half: [120, 80] },
  { name: 'kırmızı gölgelik', at: [-34170, -47500], a: 48, half: [95, 80] },
  { name: 'çalı çırpı', at: [-33900, -46560], a: 130, half: [120, 60] },
]

// What covers the banks: a line at their foot, how far up it reaches and what grows there.
export const COVER: { line: Point[]; up: number; what: 'sarmaşık' | 'eğrelti' | 'defne' | 'kuru' }[] = [
  // Ivy and tea hang over the red earth beside the straight arm.
  {
    line: [
      [-27650, -48700],
      [-27480, -49300],
      [-27350, -49900],
      [-27220, -50500],
    ],
    up: 300,
    what: 'sarmaşık',
  },
  {
    line: [
      [-27810, -49100],
      [-27700, -49800],
      [-27560, -50400],
    ],
    up: 70,
    what: 'kuru',
  },
  // Ferns and dry grass on the bank beside the way down.
  {
    line: [
      [-29400, -45720],
      [-29130, -46230],
      [-28840, -46690],
      [-28500, -47090],
      [-28150, -47520],
      [-27970, -47960],
    ],
    up: 190,
    what: 'eğrelti',
  },
  {
    line: [
      [-29290, -45700],
      [-28990, -46200],
      [-28690, -46640],
      [-28350, -47010],
      [-28060, -47420],
    ],
    up: 270,
    what: 'sarmaşık',
  },
  // Dead bracken above the wall of blocks.
  {
    line: [
      [-31500, -47760],
      [-32300, -47570],
      [-32900, -47380],
      [-33500, -47080],
    ],
    up: 420,
    what: 'kuru',
  },
  // Ivy on the hedge before the swing.
  {
    line: [
      [-30350, -48030],
      [-30900, -47930],
      [-31400, -47840],
    ],
    up: 150,
    what: 'sarmaşık',
  },
]
// Leaves lie along the feet of the banks and walls.
export const LEAVES: [half: number, line: Point[]][] = [
  [
    60,
    [
      [-29520, -45560],
      [-29010, -46390],
      [-28690, -46880],
      [-28230, -47420],
      [-28020, -47990],
      [-27920, -48480],
    ],
  ],
  [
    70,
    [
      [-27840, -48920],
      [-27770, -49500],
      [-27640, -50000],
      [-27510, -50450],
    ],
  ],
  [
    46,
    [
      [-29010, -47160],
      [-28600, -47650],
      [-28490, -47950],
    ],
  ],
  [
    46,
    [
      [-28640, -48310],
      [-29120, -48330],
      [-29700, -48250],
      [-30300, -48130],
      [-30900, -48010],
      [-31400, -47900],
    ],
  ],
]
