// The tea hill above the road around the valley, as four videos and a photo of all seasons show it:
// from the house of bricks on the ridge it climbs to a round top, falls to a saddle where the gravel to
// our house comes close, and climbs again beyond it. Toward the road it is one slope of tea from the
// ridge down to the bank. The first video was filmed on the road at EYE and sweeps over all of it, so
// every height here is an angle read from there. Written like src/tepe.ts: src/koy.ts puts it into the
// plan, src/cevre.ts lays the ground. Sizes are design centimetres, heights those of the land before
// RAISE is taken off, see docs/HARITA.md.
import type { Point } from './aktas.ts'
import type { Pad, TreeSpot } from './ince.ts'

// Where the first video was filmed.
export const EYE: Point = [-29479, -11255]
// The road around its foot, the valley lies on its right.
export const FOOT: [Point, Point] = [
  [-31050, -19500],
  [-31900, -11100],
]
// What its skyline shows from there: [yaw in degrees, degrees above the horizon]. Trees are left out.
export const SKYLINE: [yaw: number, up: number][] = [
  [4, 4.3],
  [6, 5.1],
  [8.8, 6.2],
  [11.1, 6.8],
  [14.5, 7.5],
  [17.3, 8],
  [20.2, 8.6],
  [23, 9.2],
  [25.9, 9.7],
  [28.7, 10.2],
  [31.6, 10.3],
  [34.4, 10],
  [37.2, 10.1],
  [40.1, 10.1],
  [42.3, 9.8],
  [44.6, 9.4],
  [47.2, 8.6],
  [50, 7.8],
  [52.9, 6.8],
  [56.5, 6.2],
  [60.5, 6.5],
  [65.3, 8.4],
  [70.7, 10],
  [75.8, 11.5],
  [82.7, 13.3],
  [89.7, 14.2],
]
// The ridge: [x, y, height, how round it is, how steep it falls toward the road and to the other side].
// Behind the top it runs out gently into the mound beside the gravel, see MOUND in src/tepe.ts.
export const CREST: [x: number, y: number, z: number, round: number, road: number, back: number][] = [
  [-29420, -24080, -3745, 500, 0.62, 0.45],
  [-28950, -22900, -3770, 500, 0.6, 0.42],
  [-28350, -21950, -3645, 600, 0.56, 0.4],
  [-27515, -21250, -3380, 800, 0.5, 0.38],
  [-26950, -20900, -3290, 900, 0.48, 0.36],
  [-26130, -20330, -3160, 1000, 0.47, 0.3],
  [-25373, -19690, -2995, 1000, 0.47, 0.25],
  [-24640, -19060, -2945, 1100, 0.47, 0.24],
  [-24000, -18380, -3005, 1100, 0.47, 0.25],
  [-23500, -17700, -3070, 1000, 0.47, 0.3],
  [-23020, -17080, -3295, 900, 0.45, 0.4],
  [-22420, -16500, -3600, 800, 0.38, 0.5],
  [-22050, -15900, -3680, 700, 0.33, 0.6],
  [-21950, -14900, -3560, 600, 0.35, 0.8],
  [-21920, -13700, -3200, 600, 0.4, 0.9],
  [-21900, -12600, -2890, 600, 0.45, 0.9],
  [-21900, -11300, -2720, 600, 0.47, 0.9],
]

// The brick house at the end of the ridge stands on a level place.
export const PADS: Pad[] = [{ at: [-29330, -24100], a: 124, half: [520, 520], level: -3840, bank: 0.9 }]
// The lane beside it ends there, so it climbs up to the yard.
export const RISES: [x: number, y: number, z: number][][] = [
  [
    [-28420, -24520, -3870],
    [-27734, -24846, -4010],
    [-26974, -25187, -4220],
    [-26194, -25512, -4440],
    [-25856, -25656, -4529],
  ],
]

// How much higher each row of tea stands than the one below it.
export const ROW = 55
// Tea from the top of the bank to the ridge and down its other side to the lane and the mound.
export const GARDENS: Point[][] = [
  [
    [-29600, -19060],
    [-29202, -18775],
    [-28500, -18230],
    [-27750, -17640],
    [-27300, -17330],
    [-26966, -17149],
    [-26576, -16611],
    [-26224, -15993],
    [-25987, -15328],
    [-25841, -14682],
    [-25747, -14036],
    [-25705, -13373],
    [-25805, -12572],
    [-26249, -11788],
    [-26836, -11288],
    [-28300, -10800],
    [-28400, -9000],
    [-27800, -7000],
    [-26800, -6000],
    [-25500, -6200],
    [-24000, -7500],
    [-21900, -9000],
    [-21900, -17900],
    [-22400, -18900],
    [-22014, -19432],
    [-22455, -19790],
    [-22908, -20136],
    [-23329, -20554],
    [-23622, -21077],
    [-23696, -21811],
    [-23529, -22604],
    [-23159, -23256],
    [-25400, -25450],
    [-26974, -24850],
    [-28700, -24250],
  ],
]
// No wood and no single tree there but those below.
export const BARE: [reach: number, line: Point[]][] = [
  [2700, CREST.slice(2).map(([x, y]): Point => [x, y])],
  [
    1500,
    [
      [-28400, -20500],
      [-27000, -19000],
      [-25300, -17000],
    ],
  ],
  [
    2600,
    [
      [-24600, -15800],
      [-23300, -10500],
    ],
  ],
  [
    1500,
    [
      [-27300, -9700],
      [-26800, -7600],
    ],
  ],
  [
    900,
    [
      [-28200, -10100],
      [-26200, -11000],
      [-25000, -11500],
    ],
  ],
  [
    1500,
    [
      [-25200, -9600],
      [-25000, -7900],
    ],
  ],
  [
    1800,
    [
      [-27500, -23800],
      [-25500, -23500],
      [-24500, -22300],
    ],
  ],
]
// Each one where its foot and its top show against the hill in the first video. Those on the ridge with
// two sights also stand in a photo of the road below, the two conifers were found from both.
export const TREES: TreeSpot[] = [
  // From left to right over the tea: a wide one, a small conifer, one like a column.
  ['ceviz', -27890, -19120, 610],
  ['ladin', -27300, -20710, 500],
  ['çıplak', -27100, -18980, 700],
  // On the ridge: a round bush, dark ones, a round tree, two small ones, dark bushes, a thin tall one.
  ['gül', -26450, -19890, 170],
  ['gül', -24940, -18800, 190],
  ['gül', -24800, -18600, 150],
  ['ceviz', -24620, -18030, 420],
  ['gül', -24350, -18100, 150],
  ['ceviz', -23893, -17636, 360],
  ['meyve', -23800, -17510, 320],
  ['gül', -23400, -17240, 150],
  ['gül', -23280, -17000, 130],
  ['çıplak', -23100, -16640, 710],
  ['defne', -22960, -16470, 280],
  // Behind the saddle.
  ['gürgen', -22770, -16310, 430],
  ['gürgen', -22520, -16230, 440],
  ['gürgen', -22400, -15980, 390],
  // Two round evergreens and the two conifers on the slope after it.
  ['defne', -23082, -14743, 470],
  ['defne', -23124, -14354, 210],
  ['ladin', -23655, -13421, 570],
  ['ladin', -23722, -13170, 560],
  // Alders in a row above the near side of the road, thin ones on the slope behind them. Most of them
  // are bare, so the next slope shows through.
  ['gürgen', -25700, -12790, 850],
  ['çıplak', -25720, -12640, 860],
  ['gürgen', -25760, -12480, 900],
  ['çıplak', -25770, -12250, 940],
  ['gürgen', -25860, -12120, 960],
  ['çıplak', -25890, -11960, 870],
  ['çıplak', -25510, -12030, 460],
  ['çıplak', -25760, -11840, 600],
  ['çıplak', -25890, -11590, 610],
  // Against the sky.
  ['çıplak', -21980, -12420, 490],
  ['çıplak', -21990, -12080, 510],
  ['çıplak', -22010, -11740, 500],
  ['çıplak', -22030, -11350, 460],
  ['çıplak', -21940, -10770, 400],
  // In the tea right above the bank: a thin one, one that spreads, low ones.
  ['çıplak', -26110, -16050, 630],
  ['meyve', -26110, -15760, 310],
  ['meyve', -26120, -14370, 270],
  ['meyve', -26050, -14170, 250],
  ['çıplak', -25980, -13560, 640],
  ['çıplak', -25940, -13380, 600],
  ['çıplak', -26061, -13134, 590],
  // Bushes where the rows end on the slope.
  ['gül', -25660, -16110, 140],
  ['gül', -25210, -15940, 180],
  ['gül', -26610, -16710, 140],
  // The first tall chestnuts of the wood above the near side, where its tea ends.
  ['ceviz', -28600, -6900, 1300],
  ['ceviz', -28050, -6300, 1450],
  ['ceviz', -27450, -5850, 1500],
  ['ceviz', -26900, -5450, 1600],
  ['ceviz', -26250, -5300, 1550],
  ['ceviz', -25600, -5550, 1450],
  ['ceviz', -25000, -5850, 1350],
  ['ceviz', -27250, -4850, 1600],
  ['ceviz', -26100, -4500, 1600],
  // A hedge that follows the slope below the wide tree.
  ...(
    [
      [-28790, -19120],
      [-28610, -18980],
      [-28430, -18840],
      [-28220, -18685],
      [-28010, -18530],
      [-27820, -18350],
      [-27630, -18170],
      [-27455, -17990],
      [-27280, -17810],
      [-27185, -17690],
      [-27090, -17580],
    ] as Point[]
  ).map(([x, y], n): TreeSpot => ['gül', x, y, 130 + 12 * ((n * 5) % 4)]),
]
