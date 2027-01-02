// The way from the crossing of İnce to the hill on which our house stands, as 43 photos taken from a
// car show it. Concrete climbs past a wall with graves, gravel goes on through tea, around a wet
// hollow and up through a wood to a wide place at the foot of the hill. Straight on a track leads far
// below the house around that foot and meets the old way down behind our garden, to the right the
// village road winds around the hill. From that one our own drive, which no photo shows, climbs onto
// the hill. Written like src/inis.ts: src/koy.ts puts it into the plan, src/cevre.ts lays the
// ground, scripts/tepe-esya.mjs draws the things. Sizes are design centimetres, heights those of the
// land before RAISE is taken off, see docs/HARITA.md.
import { ways, type Point } from './aktas.ts'
import type { Mast, Own, Pad, Piece, TreeSpot } from './ince.ts'
import { curve } from './inis.ts'

// A line one walks along: places by the metres from its start and the centimetres beside it, positive
// on the right, and the way one looks there in degrees.
const walk = (line: Point[]) => {
  const run = [0]
  for (let k = 1; k < line.length; k++)
    run.push(run[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]))
  const on = (m: number): Point => {
      const s = Math.max(0, Math.min(run.at(-1)!, m * 100)),
        k = Math.max(
          1,
          run.findIndex((v) => v >= s),
        ),
        t = (s - run[k - 1]) / (run[k] - run[k - 1])
      const [a, b] = [line[k - 1], line[k]]
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    },
    // The mean of 5 m, so tight bends of the line do not throw things around.
    way = (m: number) => {
      const [a, b] = [on(m - 2.5), on(m + 2.5)]
      return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
    },
    spot = (m: number, off = 0): Point => {
      const q = (way(m) * Math.PI) / 180,
        [x, y] = on(m)
      return [Math.round(x - Math.sin(q) * off), Math.round(y + Math.cos(q) * off)]
    }
  return { long: run.at(-1)! / 100, spot, way }
}
// Number 13 leads from İnce to the tight bend below the tea hill, number 32 on to the foot of our
// hill. There it meets number 22: toward its start goes the straight arm, toward its end the village
// road. The metres of `up` are counted from the crossing of İnce, those of the arms from the fork.
const [A, B, MAP] = [13, 32, 22].map((n) => ways[n].line),
  FORK = 298,
  // On the map the straight arm runs over the hill right behind our garden. Between these points of
  // it the track goes around the foot instead, and keeps its number of points.
  [MEETS, TURNS] = [203, 286],
  // From here on that one lies where the map has it.
  BELOW = 182
const around = walk(
    curve([
      MAP[MEETS],
      [6330, -5780],
      [6380, -5300],
      [6180, -4880],
      [5800, -4590],
      [5200, -4400],
      [4500, -4320],
      [3700, -4310],
      [2800, -4320],
      [1800, -4340],
      [800, -4350],
      [-200, -4340],
      [-1100, -4290],
      [-1800, -4190],
      [-2380, -4010],
      [-2860, -3710],
      [-3180, -3290],
      [-3350, -2780],
      [-3400, -2220],
      [-3410, -1660],
      [-3460, -1130],
      [-3590, -620],
      [-3800, -130],
      MAP[TURNS],
    ]),
  ),
  C = [
    ...MAP.slice(0, MEETS + 1),
    ...Array.from({ length: TURNS - MEETS - 1 }, (_, k) =>
      around.spot((around.long * (k + 1)) / (TURNS - MEETS)),
    ),
    ...MAP.slice(TURNS),
  ]
// What src/koy.ts draws instead of the lines of the map.
export const COURSE: Record<number, Point[]> = { 22: C }
export const UP = walk([...A, ...B.slice(1)]),
  AHEAD = walk(C.slice(0, FORK + 1).reverse()),
  RIGHT = walk(C.slice(FORK))
const up = UP.spot,
  ahead = AHEAD.spot,
  right = RIGHT.spot
// Where number 32 begins, where the straight arm meets the old way down, where our drive leaves the
// village road, and from where on that one stays as it was.
export const BEND = walk(A).long,
  END = walk(C.slice(MEETS, FORK + 1)).long,
  DOWN = walk(C.slice(BELOW, FORK + 1)).long,
  LEAVES_AT = 54,
  OLD = walk(C.slice(FORK, 350)).long

// Our drive leaves the village road to the left, swings over the shoulder of the hill and comes up
// before the gates.
export const DRIVE: Point[] = curve([
  right(LEAVES_AT, -300),
  [-420, 5560],
  [60, 5240],
  [280, 4780],
  [230, 4300],
  [-60, 3930],
  [-450, 3640],
  [-740, 3310],
  [-840, 2960],
  [-790, 2620],
  [-620, 2380],
  [-380, 2275],
  [0, 2260],
  [900, 2260],
])

// How the roads climb, [x, y, height]. The map thinks the wood is ground and lets the road run over
// hills as steep as stairs. On the photos it climbs all the way, steeper through the tea and up
// through the wood, less where the trucks turn and toward the fork.
const marks = (spot: typeof up, all: [m: number, z: number][]) =>
  all.map(([m, z]): [number, number, number] => [...spot(m), z])
export const RISES: [x: number, y: number, z: number][][] = [
  marks(up, [
    [104, -4337],
    [130, -4175],
    [150, -4045],
    [170, -3940],
    [185, -3845],
    [200, -3685],
    [225, -3385],
    [250, -3070],
    [275, -2755],
    [300, -2445],
    [325, -2130],
    [345, -1885],
    [360, -1735],
    [375, -1640],
    [388, -1570],
    [BEND, -1510],
  ]),
  marks(up, [
    [BEND, -1510],
    [BEND + 8, -1425],
    [BEND + 16, -1330],
    [BEND + 26, -1215],
    [BEND + 36, -1115],
    [BEND + 44, -1040],
    [BEND + 50, -975],
    [BEND + 60, -855],
    [BEND + 75, -660],
    [BEND + 90, -460],
    [BEND + 105, -260],
    [BEND + 117, -110],
    [BEND + 126, -15],
    [BEND + 135, 60],
    [BEND + 155, 180],
    [BEND + 180, 285],
    [UP.long - 6, 350],
    [UP.long, 343],
  ]),
  [
    ...marks(ahead, [
      // All the way down around the foot of the hill, evenly to where the old way takes over.
      [DOWN, -700],
      [END, -525],
      [150, -420],
      [135, -330],
      [120, -240],
      [105, -150],
      [90, -62],
      [75, 24],
      [60, 106],
      [46, 178],
      [34, 242],
      [22, 300],
      [10, 336],
    ]),
    ...marks(right, [
      [0, 350],
      [10, 410],
      [20, 500],
      [30, 605],
      [40, 715],
      [LEAVES_AT, 865],
      [70, 1030],
      [80, 1130],
      [OLD, 1283],
    ]),
  ],
]
// As far as here the land beside both arms follows them, farther up it stays as it was.
export const AROUND: { from: Point; to: Point } = { from: ahead(DOWN), to: right(OLD - 4) }
// The hill our house stands on: along its edge [x, y, height, how steep it falls from there]. Above
// both arms a bank 4 or 5 m high, as on the photos. From there the ground climbs on to our lawn.
// Toward the village road it ends where the drive leaves, toward the mountain it is a ridge, and
// behind our garden a wooded slope.
export const HILL: [x: number, y: number, z: number, steep: number][] = [
  [...ahead(26, 430), 660, 2.2],
  [...ahead(20, 415), 730, 2.5],
  [...ahead(12, 420), 755, 2.5],
  [...ahead(6, 470), 765, 2.5],
  [...ahead(1, 545), 770, 2.5],
  [...right(5, -560), 785, 2.5],
  [...right(9, -460), 805, 2.5],
  [...right(14, -405), 840, 2.5],
  [...right(20, -380), 890, 2.5],
  [...right(26, -375), 940, 2.5],
  [...right(33, -385), 985, 2.3],
  [...right(40, -410), 1010, 1.6],
  [...right(46, -480), 965, 0.9],
  [...right(52, -700), 960, 0.6],
  [...right(60, -520), 985, 0.6],
  [...right(68, -560), 1060, 0.6],
  [...right(76, -760), 1120, 0.5],
  [1500, 5900, 1160, 0.5],
  [2900, 5100, 1180, 0.5],
  [4200, 4100, 1210, 0.5],
  [5200, 2600, 1220, 0.5],
  [5800, 800, 1210, 0.5],
  [5600, -800, 1080, 0.6],
  [5300, -1900, 900, 0.6],
  [4650, -2900, 740, 0.7],
  // Above the track around its foot, low banks and a long slope up to the garden.
  [...ahead(130, 430), 20, 1.2],
  [...ahead(120, 430), 40, 1.3],
  [...ahead(105, 430), 120, 1.4],
  [...ahead(90, 430), 200, 1.4],
  [...ahead(75, 430), 280, 1.4],
  [...ahead(60, 430), 360, 1.5],
  [...ahead(50, 430), 430, 1.5],
  [...ahead(42, 430), 505, 1.5],
  [...ahead(34, 430), 585, 1.7],
]

// The wide place where trucks turn is as wide on the right of the road as on the left. Gravel and old
// tyres lie at its back.
const BAY: Point[] = [up(152.5, 120), up(160, 250), up(167, 110)]
// The mound beside it, where the concrete has just ended: as high as three cars on top of each other.
// It lies where it was drawn on the map. Toward the road and around the wide place stands a wall of
// earth. Behind its top it falls gently, full of tea, and becomes the foot of the tea hill of src/kubbe.ts
// at `foot`.
export const MOUND = {
  high: 450,
  wall: 3.4,
  bay: BAY,
  foot: [
    up(129.6, 185),
    up(129.2, 480),
    up(129.6, 900),
    up(130, 1400),
    up(131.5, 1950),
    up(135.5, 2450),
    up(142, 2850),
    up(150, 3050),
    up(158, 3000),
    up(165, 2700),
    up(170.5, 2250),
    up(174.5, 1750),
    up(177.5, 1250),
    up(179, 800),
    up(178.5, 450),
    up(176.6, 185),
  ],
  // The far edge of its top.
  back: [
    up(135.2, 700),
    up(137.2, 950),
    up(141, 1120),
    up(148, 1190),
    up(156, 1180),
    up(162, 1120),
    up(166, 1000),
    up(169.3, 830),
    up(171.3, 660),
  ],
}
// The edge of its top above that wall, by the metres from its lower end, positive toward the tea.
export const RIM = walk([
  up(133.5, 440),
  up(140, 440),
  up(146, 445),
  up(148, 540),
  up(150, 660),
  up(153, 722),
  up(156.5, 790),
  up(160, 850),
  up(163.5, 795),
  up(167, 712),
  up(169.2, 665),
  up(171, 555),
  up(172, 445),
])

type Line = { from: Point; to: Point }
const span = (spot: typeof up, a: number, b: number): Line => ({ from: spot(a), to: spot(b) })
// Along these the net of the ground is fine: moss and leaves on the concrete, water, mud and the fork.
export const SEEN: Line[] = [
  span(up, 104, 144),
  span(up, 168, 196),
  span(up, 244, 264),
  span(up, 346, BEND),
  span(up, BEND, BEND + 22),
  span(up, BEND + 38, BEND + 48),
  span(up, UP.long - 22, UP.long),
  { from: ahead(20), to: right(46) },
]
// Banks dug out on the right: red earth below the tea behind the graves, the high one where the
// ropeway is built, ivy in the bend, rhododendrons above the climb through the wood.
export const BANKS: (Line & { high: number })[] = [
  { ...span(up, 102, 141), high: 200 },
  { ...span(up, 224, 273), high: 440 },
  { ...span(up, BEND + 14, BEND + 38), high: 400 },
  { ...span(up, BEND + 66, BEND + 108), high: 330 },
  { ...span(up, BEND + 150, BEND + 178), high: 210 },
]
export const WIDER: (Line & { half: number; kind: 'toprak' })[] = [
  { ...span(up, 126, BEND), half: 172, kind: 'toprak' },
  { ...span(up, BEND, UP.long), half: 172, kind: 'toprak' },
  { from: ahead(DOWN), to: right(58), half: 180, kind: 'toprak' },
]
// Level places beside the road: where gravel and earth are stored, the clearing on top, the wide fork
// and the mouth of our drive. Concrete lies before our gates as before.
export const OPEN: { kind: 'beton' | 'toprak'; half: number; line: Point[] }[] = [
  { kind: 'toprak', half: 300, line: [up(153, -120), up(162, -150), up(170, -60)] },
  { kind: 'toprak', half: 330, line: BAY },
  { kind: 'toprak', half: 190, line: [up(248, -150), up(256, -180)] },
  { kind: 'toprak', half: 260, line: [up(BEND + 150, -130), up(BEND + 161, -160)] },
  { kind: 'toprak', half: 290, line: [up(UP.long - 14, 60), ahead(1), ahead(7, 30)] },
  { kind: 'toprak', half: 210, line: [right(LEAVES_AT - 3, -60), right(LEAVES_AT + 1, -190)] },
  {
    kind: 'beton',
    half: 175,
    line: [
      [-1350, 2290],
      [-950, 2275],
      [-600, 2262],
    ],
  },
]

// The wall of dark field stones in white mortar below the graves, from its corner on.
const WALL: [at: Point, top: number][] = [
  [[-22341, -28944], -4438],
  [[-21970, -28190], -4338],
  [[-21600, -27430], -4268],
]
// Where the graves lie, in steps behind the wall, and the gully below the bend in the wood.
export const PADS: Pad[] = [
  // The long house below the tea stands so deep that one looks onto its roof.
  { at: [-18550, -25800], a: 82, half: [650, 420], level: -4510, bank: 0.9 },
  ...WALL.slice(1).flatMap(([b, high], k): Pad[] => {
    const [a, low] = WALL[k],
      long = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [ux, uy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long]
    return [0.25, 0.75].map((t) => ({
      at: [
        Math.round(a[0] + ux * long * t - uy * 185),
        Math.round(a[1] + uy * long * t + ux * 185),
      ] as Point,
      a: (Math.atan2(uy, ux) * 180) / Math.PI,
      half: [Math.round(long / 4), 165] as Point,
      level: Math.round(low + (high - low) * t - 14),
      bank: 1.6,
      wall: true,
    }))
  }),
  { at: [-22370, -27660], a: 61, half: [470, 180], level: -4235, bank: 0.75 },
  {
    at: up(BEND + 45, -760),
    a: UP.way(BEND + 45),
    half: [210, 120],
    level: -1600,
    bank: 1,
    cut: true,
  },
]
// What the map calls a house is the graves behind the wall.
export const NONE = [162]
// The long house under rusty sheets, half hidden by the tea below the graves.
export const HOMES: Record<number, Own> = {
  179: { look: 'saç damlı ev', at: [-18550, -25800], a: 82, half: [560, 330], roof: 'sac' },
}

// A field beside a road: from one metre to another, between two lines beside it.
const field = (spot: typeof up, a: number, b: number, near: number, far: number): Point[] => {
  const all: number[] = []
  for (let m = a; m < b; m += 6) all.push(m)
  all.push(b)
  return [...all.map((m) => spot(m, near)), ...all.reverse().map((m) => spot(m, far))]
}
const along = (from: number, to: number, off: number): Point[] =>
  Array.from({ length: 24 }, (_, k) => RIM.spot(from + ((to - from) * k) / 23, off))
// All of the mound, its foot closed along the road, its top, and the wall of earth in front of that.
const closed = [176, 168, 160, 152, 145, 137, 130].map((m) => up(m, 150))
export const ON_MOUND: Point[] = [...MOUND.foot, ...closed],
  TOP: Point[] = [...MOUND.back, ...along(RIM.long, 0, 0)],
  FACE: Point[] = [
    up(129.6, 185),
    up(131, 420),
    ...along(0, RIM.long, -45),
    up(174.5, 440),
    up(176.6, 185),
    ...closed,
  ]
// Where the photos show tea.
export const GARDENS: Point[][] = [
  // On the left below the road as far as the big laurels, on the right above the red bank.
  field(up, 95, 126, -300, -1700),
  field(up, 106, 143, 430, 1900),
  // All over the mound behind the bushes at its edge.
  [...along(0.5, RIM.long - 1, 105), ...MOUND.foot.slice(1, -2).reverse()],
  // Around the shack, on the slope above it and over the high bank.
  field(up, 186, 250, -230, -1300),
  field(up, 184, 224, 240, 3300),
  field(up, 224, 300, 800, 2900),
  // The hedge on the left up to the bend, the tea on the right of it.
  field(up, 280, 334, -215, -1200),
  field(up, 338, 388, -215, -1400),
  field(up, 300, 352, 250, 2100),
  // The hill in the bend, its terraces climb up to the wood.
  field(up, 380, BEND + 12, 240, 3800),
  field(up, BEND + 14, BEND + 40, -210, -560),
  // On top of our hill behind the rhododendrons, above the village road, and the terraces that one
  // sees from the straight arm below the garden.
  [
    ahead(26, 760),
    ahead(12, 800),
    right(8, -860),
    right(22, -760),
    [-2700, 3450],
    [-2640, 2700],
    [-2640, -600],
  ],
  [
    [-1650, 5560],
    [-1120, 6180],
    [-500, 7350],
    [-220, 8350],
    [1500, 8300],
    [2400, 5600],
    [1500, 4600],
    [-300, 4700],
  ],
  [
    ahead(26, 480),
    ahead(34, 340),
    ahead(42, 300),
    ahead(50, 300),
    ahead(58, 300),
    ahead(66, 300),
    ahead(78, 300),
    [-900, -3080],
    [-2250, -3060],
    [-2630, -2700],
    [-2640, -700],
  ],
]
// Banks and verges with ivy, bracken and brambles.
export const WILD: Point[][] = [
  field(up, 144, 183, 380, 1500),
  field(up, 340, 382, 480, 1100),
  field(up, BEND + 12, BEND + 62, 230, 1500),
  field(up, BEND + 42, UP.long - 8, -230, -1100),
  field(up, BEND + 62, UP.long - 22, 230, 1200),
  field(right, 2, 12, 185, 1300),
  field(right, 12, 62, 185, 3600),
  field(ahead, 2, 62, -185, -1300),
  // Leaves, dry bracken and ivy right beside the gravel. Behind them begins the tea.
  ...[-1, 1].flatMap((s) => [
    field(up, 126, BEND, s * 185, s * 360),
    field(up, BEND, UP.long - 20, s * 185, s * 360),
  ]),
  // The wooded slope around the hill behind our garden.
  [
    [-4600, -2200],
    [-3330, -2720],
    [-2830, -3560],
    [-1500, -3900],
    [-300, -3250],
    [1300, -3150],
    [3300, -3200],
    [4700, -2300],
    [6200, -2600],
    [4200, -6200],
    [0, -7200],
    [-3200, -5600],
  ],
  [
    ahead(30, 400),
    ahead(4, 400),
    right(10, -400),
    right(33, -380),
    right(33, -700),
    right(10, -800),
    ahead(4, 760),
    ahead(30, 700),
  ],
]
// Red earth: both sides of the place with the gravel, the bank at the ropeway, all around our hill.
export const SOIL: Point[][] = [
  field(up, 84, 104, -190, -330),
  field(up, 104, 140, 260, 420),
  field(up, 152, 176, 290, 900),
  field(up, 152, 168, -430, -760),
  field(up, 224, 272, 210, 700),
  field(up, 242, 262, -330, -720),
  field(up, BEND + 68, BEND + 106, 250, 520),
  field(ahead, 0, 28, 200, 570),
  field(right, 3, 43, -200, -560),
]
// No wild tree stands nearer to these lines than the number before them. What grows there is listed.
const every = (spot: typeof up, a: number, b: number, off = 0) => {
  const out: Point[] = []
  for (let m = a; m < b; m += 8) out.push(spot(m, off))
  return [...out, spot(b, off)]
}
export const BARE: [reach: number, line: Point[]][] = [
  [1500, every(up, 88, 300)],
  [1200, every(up, 300, BEND + 20)],
  [480, every(up, BEND + 20, BEND + 115)],
  [620, every(up, BEND + 115, UP.long)],
  // From the last straight piece one looks over the valley to the sea.
  [1500, [up(BEND + 178, -700), up(BEND + 196, -6500)]],
  // The tea hill in the bend.
  [1500, every(up, 384, BEND + 10, 2100)],
  // The hill and both arms around it, and the view from there over the valley.
  [1500, [ahead(28, 500), ahead(10, 700), right(12, -700), right(30, -700)]],
  [700, every(ahead, 0, 60)],
  [480, every(ahead, 60, END)],
  [620, every(right, 0, OLD - 20)],
  [1100, [up(UP.long - 12, -700), up(UP.long - 12, -2600)]],
  // Before our gates the land is open.
  [
    1500,
    [
      [-1400, 4300],
      [1200, 4300],
    ],
  ],
]
// Where the photos show a wood without leaves, laurels and rhododendrons below it: [how far, line].
export const WINTER: [reach: number, line: Point[]][] = [
  [4600, every(up, 96, UP.long)],
  [4200, every(right, 0, OLD - 10)],
  // The slope across the hollow, which one sees from the fork.
  [5600, [right(0, 3600), right(24, 3600)]],
  [2600, every(ahead, 0, 66)],
]
const T = (kind: TreeSpot[0], m: number, off: number, h: number): TreeSpot => [kind, ...up(m, off), h],
  // Some of a kind, scattered but always the same: metres of the first one and from one to the next,
  // how far beside the road and how much farther at most, height and how much more.
  some = (
    kind: TreeSpot[0],
    spot: typeof up,
    n: number,
    [m, step]: Point,
    [off, far]: Point,
    [h, more]: Point,
  ) =>
    Array.from({ length: n }, (_, k): TreeSpot => {
      const s = Math.sign(off)
      return [kind, ...spot(m + step * k, off + s * ((k * 370) % far)), h + ((k * 210) % more)]
    })
export const TREES: TreeSpot[] = [
  // Alders below the road where the ropeway ends, the laurels behind the hut.
  T('defne', 122.5, -2150, 860),
  T('çıplak', 108, -1900, 1020),
  T('çıplak', 104, -640, 920),
  T('defne', 129.5, -400, 640),
  T('defne', 133, -390, 780),
  T('defne', 136.5, -400, 620),
  // Around the place with the gravel, round laurels on the tea hill behind it.
  T('çıplak', 173, 760, 900),
  T('çıplak', 169, 980, 820),
  T('defne', 183, 620, 460),
  T('defne', 197, 900, 560),
  T('defne', 216, 1150, 680),
  T('defne', 197, -350, 760),
  // Above the high bank and behind the new ropeway.
  T('çıplak', 268, -700, 1080),
  T('çıplak', 262, 790, 860),
  T('çıplak', 271, 880, 980),
  T('çıplak', 250, 900, 760),
  T('çıplak', 262, 1250, 900),
  T('çıplak', 276, 1350, 980),
  T('defne', 273, -430, 520),
  T('gül', 232, 700, 260),
  T('gül', 241, 690, 300),
  T('gül', 249, 680, 250),
  T('gül', 257, 700, 270),
  T('gül', 266, 690, 310),
  T('gül', 272, 660, 280),
  // Toward the bend.
  T('çıplak', 306, 560, 900),
  T('çıplak', 318, -330, 840),
  T('fındık', 303, 900, 380),
  T('defne', 354, 430, 480),
  T('defne', 360, 500, 560),
  T('gül', 366, 420, 300),
  T('defne', 368, -330, 480),
  T('çıplak', 373, -380, 620),
  T('defne', 378, 400, 340),
  // The wet bend, the alders on its inner side, a pale tree before the tea hill.
  T('çıplak', 391, -310, 1020),
  T('çıplak', 396, 1500, 780),
  T('çıplak', BEND + 7, 900, 860),
  // The wood below the road: alders like masts, laurels at their feet.
  ...some('çıplak', up, 4, [BEND + 1, 3.3], [-380, 560], [900, 320]),
  ...some('çıplak', up, 9, [BEND + 14, 3.2], [-640, 700], [920, 360]),
  ...some('çıplak', up, 8, [BEND + 44, 2.6], [-900, 640], [940, 360]),
  T('çıplak', BEND + 38.5, -310, 700),
  T('defne', BEND + 23, -640, 560),
  ...some('defne', up, 6, [BEND + 47, 3.2], [-420, 360], [240, 160]),
  ...some('çıplak', up, 8, [BEND + 43, 2.8], [520, 620], [880, 320]),
  ...some('gül', up, 5, [BEND + 46, 4], [470, 160], [240, 90]),
  // Up through laurels and below rhododendrons.
  T('defne', BEND + 68, -370, 500),
  T('defne', BEND + 76, -400, 640),
  T('defne', BEND + 84, -380, 470),
  T('defne', BEND + 96, -410, 680),
  T('defne', BEND + 102, -430, 740),
  ...some('çıplak', up, 7, [BEND + 65, 6.4], [-780, 800], [900, 320]),
  ...some('gül', up, 11, [BEND + 66, 3.8], [540, 110], [290, 130]),
  ...some('çıplak', up, 6, [BEND + 68, 6.5], [820, 620], [760, 300]),
  // Shrubs without leaves around the clearing on top.
  T('defne', BEND + 145, -560, 300),
  ...some('çıplak', up, 5, [BEND + 149, 2.7], [-660, 240], [360, 160]),
  T('defne', BEND + 163.4, -520, 300),
  T('gül', BEND + 122, 430, 280),
  T('gül', BEND + 133, 480, 320),
  // Down to the fork: tall alders on the left, rhododendrons on the right.
  // Between them the view over the valley to the sea stays open.
  ...some('çıplak', up, 6, [BEND + 126, 3.4], [-460, 520], [900, 300]),
  ...some('çıplak', up, 5, [BEND + 165, 1.5], [-480, 420], [980, 340]),
  ...some('çıplak', up, 4, [BEND + 182.5, 1.9], [-440, 170], [900, 300]),
  T('defne', BEND + 170, -420, 380),
  T('defne', BEND + 182, -420, 560),
  T('gül', BEND + 179.4, -430, 250),
  T('defne', BEND + 194, -400, 600),
  ...some('gül', up, 8, [BEND + 150, 3.9], [460, 110], [290, 120]),
  ...some('çıplak', up, 5, [BEND + 148, 6], [760, 500], [760, 260]),
  // What closes the wide place at the fork: bare hazels and two laurels.
  ...some('çıplak', up, 7, [UP.long - 20, 2], [-480, 210], [340, 190]),
  T('defne', UP.long - 13, -500, 300),
  T('defne', UP.long - 5, -540, 260),
  // Our hill carries them all along its edge.
  ...some('gül', ahead, 11, [2, 2.1], [480, 110], [290, 150]),
  ...some('gül', right, 4, [3.5, 2.1], [-540, 110], [280, 130]),
  T('defne', UP.long - 7, 900, 420),
  // The straight arm: a few bare trees toward the valley.
  ['çıplak', ...ahead(6.4, -520), 900],
  ['çıplak', ...ahead(19, -620), 760],
  ['çıplak', ...ahead(29, -480), 820],
  ['çıplak', ...ahead(41, -520), 700],
  ['çıplak', ...ahead(52, -640), 840],
  ['defne', ...ahead(46, -430), 260],
  // Right below the edge of the garden, above the tea.
  ['gül', -2560, -1390, 260],
  ['gül', -2480, -1560, 230],
  ['gül', -2590, -1700, 300],
  ['defne', -2490, -1850, 260],
  ['gül', -2570, -2010, 240],
  ['gül', -2480, -2170, 280],
  ['defne', -2580, -2310, 250],
  ['gül', -2490, -2480, 260],
  // Below the village road a bare wood stands in the hollow and climbs the other side.
  ...some('çıplak', right, 3, [13.4, 2.2], [460, 120], [460, 180]),
  ...some('çıplak', right, 11, [19, 3.4], [640, 700], [480, 260]),
  ...some('çıplak', right, 9, [21, 2.2], [1350, 650], [700, 300]),
  ...some('çıplak', right, 14, [42, 1.6], [1400, 1700], [760, 320]),
  ['defne', ...right(21, 560), 260],
  ['defne', ...right(28, 520), 300],
  ['defne', ...right(34, 470), 250],
  ['gül', ...right(39, 460), 240],
  // Laurels and rhododendrons close the edge of the mound above the road, a few stand on its back.
  ...some('gül', RIM.spot, 11, [2, 4.1], [5, 60], [150, 80]),
  ...some('defne', RIM.spot, 10, [4, 4.2], [35, 60], [180, 110]),
  ['gül', ...up(143, 1420), 190],
  ['defne', ...up(154, 1650), 250],
  ['gül', ...up(161, 1480), 210],
]

// Poles. −1 is the first one of İnce, −14 its last one on this way, −54 a mast of the high voltage in
// the valley. The others count from here: two of wood up to the place with the gravel, then the lattice
// mast on our hill and the one it leads to on the mountain.
export const MASTS: Mast[] = [
  { kind: 'ahşap', at: up(126, -310), h: 820, lamp: false, to: [-14, 1] },
  { kind: 'eski', at: up(151, -430), h: 840, lamp: false, to: [] },
  { kind: 'pilon', at: right(17, -900), h: 1180, lamp: false, to: [-54, 3] },
  { kind: 'pilon', at: [4300, 11700], h: 1300, lamp: false, to: [] },
]
// Brown earth on the gravel where trucks turn.
export const MUD: [half: number, line: Point[]][] = [
  [330, [up(153, -230), up(162, -260), up(170, -120)]],
  [330, [up(153, 190), up(160, 260), up(167, 150)]],
  [150, [up(246, -330), up(262, -330)]],
]
export const ours = (x: number, y: number) =>
  (x > -24500 && x < -18200 && y > -29500 && y < 2600) ||
  (x > -19500 && x < 3000 && y > -5200 && y < 9800 && (x < -2100 || y > 2000)) ||
  // The track around the foot of the hill.
  (x > -2200 && x < 7000 && y > -5600 && y < -3000) ||
  (x > 4800 && x < 7000 && y > -9900 && y <= -5600)

// Things beside the road, `v` of their frame looks at it.
const L = (name: string, m: number, off: number, half: Point, rest: Partial<Piece> = {}): Piece => ({
    name,
    at: up(m, -off),
    a: Math.round(UP.way(m)),
    half,
    ...rest,
  }),
  R = (name: string, m: number, off: number, half: Point, rest: Partial<Piece> = {}): Piece => ({
    name,
    at: up(m, off),
    a: Math.round(UP.way(m) + 180),
    half,
    ...rest,
  })
const wall = ([a, from]: [Point, number], [b, to]: [Point, number]): Piece => ({
  name: 'mozaik duvar',
  at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
  a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
  half: [Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, 17],
  top: [from, to],
})
// A grave behind the wall: how far along it and how far behind, in the frame of its first piece.
const grave = (name: string, u: number, v: number, half: Point, rest: Partial<Piece> = {}): Piece => ({
  name,
  at: [Math.round(-22473 + 0.5285 * u - 0.849 * v), Math.round(-28998 + 0.849 * u + 0.5285 * v)],
  a: 58.1,
  half,
  ...rest,
})
export const PIECES: Piece[] = [
  // The wall around the corner, above it graves with low frames of dark marble, see src/briket.ts.
  ...WALL.slice(1).map((b, k) => wall(WALL[k], b)),
  { ...wall([[-22341, -28944], -4438], [[-22487, -28885], -4490]), look: 'taş' },
  grave('mermer mezar', 560, 170, [130, 62]),
  grave('mermer mezar', 860, 180, [130, 62]),
  grave('mermer mezar', 1210, 190, [130, 62]),
  grave('mermer mezar', 1060, 590, [130, 62]),
  // On the left before the hut stands the trunk of an alder. Hut and pillar of the old ropeway and
  // its box.
  L('varangel kulübesi', 112.5, 460, [215, 95]),
  L('pembe kutu', 120.5, 330, [46, 34]),
  R('hortum', 118, 262, [80, 12]),
  R('briket mezar', 127, 1250, [150, 100], { paint: 1 }),
  // The place with the gravel.
  // At the back of the wide place, below the wall of the mound.
  R('çakıl yığını', 159.5, 462, [210, 160], { high: 118 }),
  L('çalı çırpı', 166, 640, [170, 80]),
  // The box clad with marble, the shack with the meters, its post.
  L('mermer kutu', 181, 340, [52, 42]),
  R('lastik yığını', 165.8, 385, [160, 56]),
  L('eğik direk', 205.2, 310, [52, 14], { high: 126 }),
  L('mavi baraka', 207.5, 430, [80, 64]),
  // The new ropeway: a mast lies ready on its slab, sacks, gravel, red earth and roots around it.
  L('çalı çırpı', 245.5, 560, [150, 80]),
  L('çakıl yığını', 250.5, 480, [110, 80], { high: 64 }),
  L('teleferik direği', 257, 530, [150, 110]),
  // Toward the bend: bare trees, an old one full of moss, bundles of sticks on the tea, laurels.
  L('çıplak ağaç', 337, 300, [30, 30], { high: 800, look: 'kuru taş' }),
  R('sopa demetleri', 341, 440, [180, 46]),
  R('sopa demetleri', 347, 470, [160, 46]),
  L('mavi musluk', 379, 420, [14, 14]),
  // The wet bend, the alder on its inner side, a pale tree before the tea hill.
  L('lastikli kazık', BEND + 4, 300, [34, 34]),
  // Logs across the gully where the road turns in the wood, a thin tree at its edge.
  { ...L('tomruklar', BEND + 42.5, 420, [300, 58]), a: Math.round(UP.way(BEND + 42) + 32) },
  // The clearing on top.
  L('çalı çırpı', BEND + 129.5, 430, [150, 60]),
  { name: 'devrik kütük', at: ahead(9, -420), a: AHEAD.way(9) + 14, half: [150, 40] },
  // The posts of an old fence where the bank ends.
  { name: 'bahçe çiti', at: right(64, -330), a: RIGHT.way(64), half: [260, 10] },
]

// What covers the banks: a line at their foot, how far up it reaches and what grows there.
const cover = (
  spot: typeof up,
  a: number,
  b: number,
  off: number,
  reach: number,
  what: 'sarmaşık' | 'eğrelti' | 'defne' | 'kuru',
) => ({ line: every(spot, a, b, off), up: reach, what })
export const COVER: { line: Point[]; up: number; what: 'sarmaşık' | 'eğrelti' | 'defne' | 'kuru' }[] = [
  // Dry vines hang over the red bank behind the graves, ivy around the hut and the marble box.
  cover(up, 106, 138, 330, 130, 'kuru'),
  cover(up, 177, 184, -270, 150, 'sarmaşık'),
  cover(up, 176, 196, 260, 120, 'kuru'),
  cover(up, 226, 270, 270, 70, 'kuru'),
  cover(up, 284, 330, -205, 50, 'kuru'),
  cover(up, 352, 380, 300, 170, 'sarmaşık'),
  cover(up, BEND + 2, BEND + 14, 260, 200, 'sarmaşık'),
  cover(up, BEND + 2, BEND + 12, -250, 70, 'kuru'),
  cover(up, BEND + 15, BEND + 38, 270, 380, 'sarmaşık'),
  cover(up, BEND + 40, BEND + 62, 260, 300, 'sarmaşık'),
  cover(up, BEND + 66, BEND + 106, 430, 120, 'defne'),
  cover(up, BEND + 62, BEND + 108, -420, 230, 'sarmaşık'),
  cover(up, BEND + 142, BEND + 182, -470, 270, 'kuru'),
  cover(up, BEND + 150, BEND + 176, -330, 120, 'eğrelti'),
  cover(up, BEND + 150, BEND + 178, 300, 150, 'defne'),
  // Our hill: dry stuff at the foot of its bank, laurels hang over the edge, ivy here and there.
  cover(ahead, 3, 26, 300, 60, 'kuru'),
  cover(ahead, 1, 9, 470, 130, 'defne'),
  cover(ahead, 16, 24, 450, 120, 'defne'),
  cover(right, 5, 14, -470, 120, 'defne'),
  cover(right, 17, 34, -300, 90, 'eğrelti'),
  // Bracken on the verge above the valley.
  cover(ahead, 4, 36, -430, 230, 'kuru'),
  cover(right, 6, 40, 430, 200, 'kuru'),
  cover(right, 12, 30, 560, 180, 'eğrelti'),
  // Laurels and dry vines hang over the edge of the mound, a few brambles cling to its wall.
  cover(RIM.spot, 1, RIM.long - 1, -65, 75, 'defne'),
  cover(RIM.spot, 5, 12, -105, 50, 'kuru'),
  cover(RIM.spot, 20, 25, -110, 60, 'sarmaşık'),
  cover(RIM.spot, 34, 39, -105, 50, 'kuru'),
]
// Leaves along the edges, [half, line]. Water stands in the tracks and runs beside the banks.
export const LEAVES: [half: number, line: Point[]][] = [
  // Between the wheels too, where the laurels shed them.
  [34, every(up, 127, 146, 0)],
  [75, every(up, 82, 104, -250)],
  [60, every(up, 104, 128, -235)],
  [55, every(up, 106, 140, 215)],
  [55, every(up, 130, 146, -215)],
  [80, every(up, 364, 386, -230)],
  [60, every(up, 366, 380, 230)],
  [95, every(up, BEND + 34, BEND + 58, -230)],
  [60, every(up, BEND + 36, BEND + 60, 225)],
  [60, every(up, BEND + 66, BEND + 106, 215)],
  [70, every(up, BEND + 176, UP.long - 12, -230)],
  [85, every(ahead, 0, 16, 300)],
  [85, every(right, 3, 14, -290)],
  [60, every(ahead, 2, 30, -230)],
]
export const WET: [half: number, line: Point[]][] = [
  [40, [up(176, -84), up(181, -80), up(186, -86), up(191, -80)]],
  [56, [up(351.5, 92), up(354, 96)]],
  [72, [up(371.5, -20), up(374, -14)]],
  [56, [up(376.5, 40), up(378.5, 44)]],
  [64, [up(392.5, -40), up(394, 30), up(395, 120)]],
  [56, [up(393.6, -150), up(394.4, -60)]],
  [54, every(up, BEND + 3, BEND + 19, 98)],
  [54, [up(BEND + 41, 60), up(BEND + 43, 66)]],
  [34, [right(7, -162), right(12, -164), right(17, -160)]],
  [
    40,
    [
      right(17, -120),
      right(19, -70),
      right(22, -40),
      right(26, -80),
      right(31, -20),
      right(36, 10),
      right(42, -30),
    ],
  ],
]
