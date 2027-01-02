// The lane that leaves the crossing in İnce (dört yol) to the north and ends on the nose of the ridge, as four
// photos taken on foot show it: a brick house and a low grey one side by side on its left, a house with
// a gable and a blue lean-to behind them, a tall one in grey and pink on the right, tea all along. It
// falls beside the first house and runs nearly level from there on, between the last two houses as far
// as both reach. Just before the tall one a place to park opens on its right. Written like src/inis.ts:
// src/koy.ts puts it into the plan, src/cevre.ts lays the ground, scripts/sirt*.mjs draw it. Sizes are
// design centimetres, heights those of the land, see docs/HARITA.md.
import type { Point } from './aktas.ts'
import type { Mast, Own, Pad, Piece, TreeSpot } from './ince.ts'
import { curve } from './inis.ts'

// All places were measured from the photos in metres along the lane, from the middle of the crossing,
// and metres to its right. Left is negative.
const FROM: Point = [-28200, -33690],
  ALONG: Point = [-0.9159, -0.4014]
export const spot = (along: number, right: number): Point => [
  Math.round(FROM[0] + 100 * (ALONG[0] * along - ALONG[1] * right)),
  Math.round(FROM[1] + 100 * (ALONG[1] * along + ALONG[0] * right)),
]
// Which way a thing looks whose own u runs along the lane.
export const TURN = 203.67
// Heights were measured against the horizon, in metres above the lane where it leaves the crossing.
const high = (metres: number) => Math.round(-5660 + 100 * metres)
const level = ([along, right, up]: [number, number, number]): [number, number, number] => [
  ...(spot(along, right) as [number, number]),
  high(up),
]

// It swings to the right around the corner of the first house.
const WAY: [along: number, right: number][] = [
  [0, 0],
  [4, 0.1],
  [8, 0.2],
  [12, 0.25],
  [16, 0.45],
  [20, 0.95],
  [24, 1.35],
  [28, 1.65],
  [32, 1.85],
  [36, 1.68],
  [40, 1.45],
  [46, 1.05],
  [52, 0.9],
  [57, 1],
  [62, 1.25],
  [66, 1.45],
  [70, 1.55],
]
export const COURSE: Record<number, Point[]> = { 12: curve(WAY.map((p) => spot(...p))) }
// Steep beside the brick house, 15 in a hundred, nearly level behind it, 5 in a hundred.
export const RISES: [x: number, y: number, z: number][][] = [
  (
    [
      [4.5, 0.1, 0],
      [8, 0.2, -0.48],
      [12, 0.25, -1.14],
      [16, 0.45, -1.82],
      [19.5, 0.9, -2.34],
      [22.5, 1.2, -2.66],
      [25, 1.4, -2.85],
      [28, 1.65, -3],
      [32, 1.85, -3.14],
      [36, 1.68, -3.3],
      [42, 1.3, -3.6],
      [47, 1, -3.86],
      [52, 0.9, -4.12],
      [57, 1, -4.36],
      [63, 1.3, -4.62],
      [70, 1.55, -4.95],
    ] as [number, number, number][]
  ).map(level),
]
export const SEEN: [Point, Point][] = [[spot(2, 0), spot(70, 1.55)]]
// Grass and turned earth rise on the right of its first metres, the tea begins behind them.
export const BANKS: { from: Point; to: Point; high: number }[] = [
  { from: spot(4, 0.1), to: spot(13, 0.3), high: 46 },
]
export const WIDER: { from: Point; to: Point; half: number }[] = [
  { from: spot(2, 0), to: spot(22, 1.1), half: 185 },
  { from: spot(23, 1.2), to: spot(70, 1.55), half: 152 },
]
export const BAY = { half: 215, line: [spot(48, 1), spot(48, 3), spot(48, 5.5)] }
export const OPEN: { kind?: 'beton' | 'toprak'; half: number; line: Point[] }[] = [
  // The concrete goes on to the stairs and to the two doors of the ground floor.
  { half: 110, line: [spot(18, 0.3), spot(21, 0.35), spot(24, 0.5), spot(28, 0.7)] },
  // A way between the grey house and the one with the gable.
  { half: 75, line: [spot(37.6, 0.7), spot(40.6, -1.4), spot(42.6, -3.2)] },
  // Room for two cars, 5 m deep, between the tea and the bush before the tall house.
  BAY,
]

const GREY = { at: spot(33.05, -8.4), a: 116, half: [480, 415] as Point },
  GABLE = { at: spot(59.2, -8.85), a: 126, half: [610, 515] as Point },
  PINK = { at: spot(61.1, 11.2), a: 130, half: [470, 645] as Point }
export const PADS: Pad[] = [
  { at: GREY.at, a: GREY.a, half: [500, 430], level: high(-3.95), bank: 0.85 },
  { at: spot(61.2, -8.4), a: GABLE.a, half: [625, 740], level: high(-4.95), bank: 0.85 },
  // The tall house lies lower than the end of the lane, its shed beside it.
  { at: spot(60.9, 12.9), a: PINK.a, half: [660, 680], level: high(-5.95), bank: 0.8 },
]
// The houses by their number in src/aktas.ts. From above the first two looked like one.
export const HOMES: Record<number, Own> = {
  65: {
    look: 'merdivenli tuğla ev',
    at: spot(22.55, -7.4),
    a: 116.5,
    half: [615, 505],
    z: high(-0.6),
    roof: 'sac',
    // The terrace over the lower rooms, and the stairs before its door.
    more: [
      [-695, -615, -95, 505],
      [-708, -615, -345, -95],
      // The awning over the door of the cellar.
      [-742, -695, 184, 464],
    ],
  },
  62: {
    look: 'mavi sundurmalı ev',
    ...GABLE,
    z: high(-4.9),
    roof: 'sac',
    more: [[-674, 432, 515, 990]],
  },
  63: {
    look: 'gri pembe ev',
    ...PINK,
    z: high(-6),
    roof: 'sac',
    // What stands out toward the lane's beginning, the balcony and the red shed.
    more: [
      [-190, 184, -715, -645],
      [470, 620, -300, 300],
      [-905, -525, -160, 140],
    ],
  },
}
// Houses the map does not know, `n` goes on after the last of its roofs.
export const MORE: (Own & { n: number; at: Point; a: number; half: Point; z: number })[] = [
  {
    n: 1000,
    look: 'saçaklı gri ev',
    ...GREY,
    z: high(-3),
    roof: 'sac',
    more: [[-378, -222, 415, 565]],
  },
]

// Tea on the right of the lane as far as the tall house, over the edge and down the slope, and on its
// left behind the houses.
export const GARDENS: Point[][] = [
  [
    spot(14.5, 1.5),
    spot(20, 1),
    spot(36, 1.7),
    spot(45.5, 1.2),
    spot(45.5, 8.2),
    spot(51.6, 8.6),
    spot(53, 15),
    spot(56, 21),
    spot(64, 27),
    spot(62, 42),
    spot(40, 52),
    spot(15, 46),
    spot(4, 24),
    spot(4, 11),
    spot(13.5, 9.5),
  ],
  // A low hedge before the garden of the brick house.
  [spot(10.4, -1.9), spot(13.7, -2.1), spot(13.8, -6.6), spot(10, -6.4)],
  // On the hill across the valley, which has no wood.
  [
    [-27100, -76300],
    [-30150, -77050],
    [-33400, -81000],
    [-34200, -90000],
    [-33000, -98000],
    [-26500, -98000],
    [-24300, -91000],
    [-25300, -83500],
  ],
]
// Somebody turned the ground on the right of the first metres and set young trees.
export const SOIL: Point[][] = [
  [spot(8.6, 2.9), spot(13.6, 2.7), spot(14, 6), spot(11.5, 7.2), spot(8.4, 5.6)],
]
// Wild trees hide neither the lane nor what one sees from it: the sea ahead, and on the right the valley
// with the green roof.
export const BARE: [reach: number, line: Point[]][] = [
  [1700, [spot(4, 0), spot(70, 0), spot(62, 14)]],
  [1900, [spot(64, 2), spot(92, 4)]],
  [1500, [spot(20, 18), spot(36, 46)]],
  [1300, [spot(8, 14), spot(16, 60), spot(34, 118)]],
  [1500, [spot(14, 8), spot(42, 76), spot(56, 112)]],
  // No wood on the hill across.
  [
    4300,
    [
      [-30500, -81000],
      [-31000, -97500],
    ],
  ],
  [
    4000,
    [
      [-37000, -89500],
      [-38000, -97500],
    ],
  ],
  [
    3600,
    [
      [-23500, -89000],
      [-23500, -97500],
    ],
  ],
]
// Across the valley the wood has lost its leaves.
export const WINTER: [reach: number, line: Point[]][] = [
  [
    14000,
    [
      [-60000, -74000],
      [-30000, -70500],
      [-4000, -73000],
    ],
  ],
  [
    12000,
    [
      [-60000, -90000],
      [-4000, -90000],
    ],
  ],
]

export const TREES: TreeSpot[] = [
  // The persimmon in the garden before the brick house.
  ['çıplak', ...spot(14.3, -3.7), 520],
  // Behind the blue lean-to, and the round dark one where the lane ends.
  ['çıplak', ...spot(73.2, -1.7), 1080],
  ['defne', ...spot(73.6, 3.7), 660],
  // Before the tall house, and the bare one beside its shed with two laurels.
  ['çıplak', ...spot(51.3, 10.3), 580],
  ['çıplak', ...spot(53.6, 17.9), 1020],
  ['defne', ...spot(55.5, 21.5), 520],
  ['defne', ...spot(58.5, 24), 560],
  // Single ones on the hill across.
  ['çıplak', -23600, -87500, 620],
  ['çıplak', -22300, -92600, 760],
  ['defne', -26100, -92300, 420],
  ['çıplak', -28800, -95800, 680],
  ['defne', -30900, -94300, 380],
  ['çıplak', -33600, -94600, 720],
  ['defne', -35600, -88600, 460],
  ['çıplak', -37400, -92400, 640],
  ['defne', -38800, -96400, 420],
  ['defne', -33900, -84300, 360],
]
// The lattice pole that the cable from the crossing reaches, see src/ince.ts, hands it on to this one.
export const MASTS: Mast[] = [
  { kind: 'kafes', at: spot(72.6, 0.5), h: 1060, lamp: false, to: [-12, -8] },
]
// Single things. `a` turns their own u along the lane unless it says otherwise.
const thing = (
  name: string,
  along: number,
  right: number,
  half: Point,
  more: Partial<Piece> = {},
): Piece => ({ name, at: spot(along, right), a: TURN, half, ...more })
export const PIECES: Piece[] = [
  // The garden before the brick house: a big bush, an iron fence with two bicycles, a low hedge.
  thing('çalı defnesi', 16.6, -3.6, [60, 60], { high: 250 }),
  thing('çalı defnesi', 15.9, -6.9, [50, 50], { high: 200 }),
  thing('demir çit', 15.65, -3.1, [150, 6], { a: TURN + 92 }),
  thing('bisiklet', 15.25, -2.5, [88, 18], { a: TURN + 91 }),
  thing('bisiklet', 15.2, -4.6, [88, 18], { a: TURN + 94 }),
  // Before the grey house: a long planter, corn of last summer tied in sheaves, a bush of red rods and a
  // yucca in its bucket.
  thing('uzun saksı', 28.9, -0.45, [55, 17], { a: TURN + 84 }),
  thing('mısır demeti', 29.5, -1.15, [32, 32]),
  thing('mısır demeti', 30.5, -0.6, [30, 30]),
  thing('kızıl çalı', 32.4, -0.85, [78, 78], { high: 340 }),
  thing('yuka', 34.1, -0.65, [60, 60]),
  // The kitchen garden before the gable, behind a low rail.
  thing('lahana tarhı', 47.2, -3.4, [330, 120]),
  thing('sırık çiti', 46.6, -1.75, [360, 6]),
  // The bush before the tall house.
  thing('çalı defnesi', 52, 6.5, [45, 45], { high: 245 }),
  thing('çalı defnesi', 52.2, 7.5, [45, 45], { high: 225 }),
  // Posts in the tea.
  thing('çay kazığı', 24, 13, [5, 5]),
  thing('çay kazığı', 27.5, 21, [5, 5]),
  thing('çay kazığı', 20.5, 29, [5, 5]),
  // The white cable from the lattice pole to the house with the gable.
  thing('ev teli', 36.75, 3.5, [4, 4]),
  // The dark one at the edge of the tea, where one looks down to the green roof.
  thing('çalı defnesi', 11.5, 7.9, [60, 60], { high: 135 }),
  // Old stakes on the bank to the right in dry grass, the first one is in src/ince.ts.
  thing('kuru ot', 8.9, 3.7, [5, 5], { high: 165 }),
  thing('kuru ot', 11.7, 3.2, [5, 5], { high: 110 }),
  // Young trees in the turned earth, tied to their sticks.
  thing('fidan', 11.7, 4, [34, 34]),
  thing('sırık demeti', 12.4, 6.2, [45, 30]),
]
