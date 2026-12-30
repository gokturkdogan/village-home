// The parents' bath behind the dressing room: warm stone on all sides, a free standing tub below
// the window, two basins below a wide lit mirror and the toilet behind a screen of oak.
// No shower. Sizes are plan centimetres, z counts from the floor.
import { paint, random } from './avlu-sekil.mjs'
import { circle, smooth } from './avlu-kati.mjs'
import { strip } from './ev-esya.mjs'
import { basket, coat, hook } from './ev-giris.mjs'
import { herb } from './ev-mutfak.mjs'
import { drape, greenery, paper, slabs, soap, toilet, upright } from './ev-wc.mjs'
import {
  CARAMEL,
  CHALK,
  LED,
  MATT,
  MOSS,
  NATURAL,
  OUT,
  SAND,
  SHINE,
  SMOKED,
  UP,
  facingWall,
  mirror,
  plateOf,
  print,
  ribs,
  spot,
} from './ev-ebeveyn-ortak.mjs'

const X = [673, 1086],
  Y = [645, 935],
  FLOOR = 306,
  ROOF = 284,
  // The lowered ceiling ends short of the wall behind the tub. Light falls through the gap.
  PANEL = 274,
  GAP = 921,
  // Inner edges of the window as seen from inside: local x on that wall, and z.
  WINDOW = [103, 210, 171, 239],
  WARM = paint(200, 184, 160),
  DEEP = paint(178, 160, 134),
  GROUND = paint(150, 138, 120),
  WHITE = [196, 190, 180],
  COAL = paint(56, 57, 61),
  BRASS = [118, 78, 30],
  slim = { shade: false, gloss: 0.05 }

function shell(kit, lamps) {
  const wall = (side, at, u, v, joints, seed, rest = {}) =>
    facingWall(kit, side, at, () =>
      slabs(kit, u, v, upright, [0, 1, 0], WARM, { joints, seed, cell: 9, ...rest }),
    )
  slabs(kit, X, Y, (x, y, d) => [x, y, 1.1 + d], [0, 0, 1], GROUND, {
    joints: [
      [776, 880, 983],
      [741.6, 838.3],
    ],
    seed: 9,
    cell: 8,
  })
  // Three walls in tall slabs, the one with the window in lying ones.
  wall('west', [X[0], Y[1]], [0, 290], [0, PANEL], [[97, 194], []], 11)
  wall('east', [X[1], Y[0]], [0, 290], [0, PANEL], [[97, 194], []], 21)
  wall('rear', [X[0], Y[0]], [0, 413], [0, PANEL], [[72, 172, 292], []], 31, {
    holes: [[71, 173, -1, 225.5]],
  })
  wall(
    'front',
    [X[1], Y[1]],
    [0, 413],
    [0, ROOF],
    [
      [103, 210, 322],
      [100, 187],
    ],
    41,
    { holes: [WINDOW] },
  )
  // A slim black lining around the window.
  facingWall(kit, 'front', [X[1], Y[1]], () => {
    const [a, b, c, d] = WINDOW
    for (const x of [
      [a - 1.4, a + 1],
      [b - 1, b + 1.4],
    ])
      kit.box('Renk', x, [0, 2], [c - 1.4, d + 1.4], MATT, slim)
    for (const z of [
      [c - 1.4, c + 1],
      [d - 1, d + 1.4],
    ])
      kit.box('Renk', [a + 1, b - 1], [0, 2], z, MATT, slim)
  })
  kit.box('Renk', X, [Y[0], GAP], [PANEL, PANEL + 1], paint(214, 206, 194), { cell: 26 })
  kit.box('Renk', X, [GAP - 1.6, GAP], [PANEL - 0.8, ROOF], MATT, { shade: false })
  strip(kit, [X[0] + 2, X[1] - 2], GAP + 2, ROOF - 1, lamps, { power: 0.32, step: 52, beam: 0.6 })
  for (const [x, y, power] of [
    [795, 700, 1],
    [795, 790, 1],
    [930, 700, 1],
    [930, 850, 1.1],
    [1040, 700, 0.6],
    [1040, 780, 0.6],
    [718, 760, 0.8],
    [724, 878, 0.9],
  ])
    spot(kit, [x, y], PANEL, lamps, { power })
}

// A closed outline between circle and box.
const oval = (a, b, around = 56, power = 0.78) =>
  Array.from({ length: around + 1 }, (_, k) => {
    const q = ((k % around) / around) * 2 * Math.PI,
      [c, s] = [Math.cos(q), Math.sin(q)]
    return [a * Math.sign(c) * Math.abs(c) ** power, b * Math.sign(s) * Math.abs(s) ** power]
  })
// Rows [half length, half width, z, side]: `side` 1 looks out, −1 in.
function hull(kit, rows, tint, options = {}) {
  kit.skin(
    'Renk',
    rows.map(([a, b, z]) => oval(a, b).map(([x, y]) => [x, y, z])),
    tint,
    {
      ring: true,
      gloss: 0.05,
      out: ([x, y], n) => {
        const [a, b, , side, up = 0] = rows[n],
          h = Math.hypot(x / a, y / b) || 1
        return [(side * x) / a / h, (side * y) / b / h, up]
      },
      ...options,
    },
  )
}
function tub(kit, lamps) {
  const [x, y] = [930, 876]
  kit.at([x, y, 1.1], UP, () => {
    // A hair of shadow below, then the outer wall swings out to a slim rim.
    kit.prism('Renk', oval(66, 25).slice(0, -1), [0, 1.4], MATT, { backs: false })
    const wall = Array.from({ length: 13 }, (_, k) => {
      const u = k / 12,
        s = Math.sin((u * Math.PI) / 2) ** 0.85
      return [68 + 19 * s, 27 + 12.4 * s, 1.4 + 55.6 * u, 1]
    })
    hull(kit, [[64, 23.4, 1.2, 1, -1], ...wall], WHITE)
    hull(
      kit,
      [
        [87, 39.4, 57, 1, 1],
        [86.8, 39.2, 57.9, 1, 2],
        [86, 38.4, 58.3, 1, 9],
        [84.4, 36.8, 58.3, -1, 9],
        [83.6, 36, 57.8, -1, 2],
        [83.2, 35.6, 57, -1, 1],
      ],
      WHITE,
    )
    hull(
      kit,
      Array.from({ length: 13 }, (_, k) => {
        const u = k / 12
        return [
          83.2 - 23 * u ** 1.7 - (u > 0.9 ? 5 : 0),
          35.6 - 11 * u ** 1.9 - (u > 0.9 ? 4 : 0),
          57 - 44 * u ** 0.94,
          -1,
          0.15 + u,
        ]
      }),
      WHITE,
    )
    kit.prism('Renk', oval(55.2, 20.6).slice(0, -1), [12.9, 13], WHITE, { backs: false, gloss: 0.05 })
    // Water, clear at the rim and deeper in the middle.
    for (const [z, a, b, tint, gloss] of [
      [22, 70.5, 28.6, [70, 128, 130], -1],
      [32, 75.5, 31, [84, 142, 142], -1],
      [41.6, 79.6, 33.4, [120, 172, 170], -0.9],
    ])
      kit.prism('Cam', oval(a, b).slice(0, -1), [z, z], tint, { gloss, backs: false, side: tint })
    for (const [r, at] of [
      [9, [52, 3]],
      [16, [52, 3]],
      [24, [50, 2]],
    ])
      kit.lathe(
        'Cam',
        [
          [r, 41.8],
          [r + 0.8, 41.8],
        ],
        [236, 244, 240],
        { around: 40, gloss: -0.8 },
      )
    // Its shadow: a shell in the middle of the wall of the tub, and its bottom.
    const shell = [
      [62, 22, 5],
      [72, 28, 18],
      [80, 33, 35],
      [85, 37.6, 56],
    ].map(([a, b, z]) => oval(a, b, 16).map(([p, q]) => kit.place([p, q, z])))
    for (let n = 1; n < shell.length; n++)
      for (let k = 1; k < shell[0].length; k++) {
        const [p, q, s, t] = [shell[n - 1][k - 1], shell[n - 1][k], shell[n][k], shell[n][k - 1]]
        kit.solids.push(p, q, s, p, s, t)
      }
    for (let k = 2; k < shell[0].length; k++) kit.solids.push(shell[0][0], shell[0][k - 1], shell[0][k])
    // An oak board lies across the rim.
    kit.box('Meşe', [-36, -10], [-43, 43], [58.4, 60.6], NATURAL, {
      grain: 'y',
      cell: 14,
      soft: 0.5,
      gloss: 0.03,
    })
    kit.at([-23, 22, 60.6], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [4.2, 0],
          [4.4, 7.4],
          [3.9, 7.4],
          [3.8, 6],
          [0, 6],
        ],
        [120, 84, 52],
        { around: 24, gloss: 0.05 },
      )
      kit.rod('Renk', [0, 0, 6], [0, 0, 7], 0.2, MATT, { around: 6 })
      kit.lathe(
        'Alev',
        [
          [0, 6.8],
          [0.62, 7.8],
          [0.4, 9.2],
          [0, 10.4],
        ],
        [255, 190, 90],
        { around: 10, gloss: -1 },
      )
    })
    lamps.push({ at: kit.place([-23, 22, 71]), tone: [1, 0.6, 0.25], power: 0.05 })
    kit.turn([-23, -20, 60.6], 14, () => {
      kit.box('Renk', [-7.4, 0], [-10, 10], [0, 1.2], [196, 184, 162], { soft: 0.3, shade: false })
      kit.box('Renk', [0, 7.4], [-10, 10], [0, 1], [190, 178, 156], { soft: 0.3, shade: false })
    })
    kit.at([-23, 1, 60.6], UP, () => {
      kit.lathe(
        'Cam',
        [
          [3.2, 0.1],
          [0.5, 0.5],
          [0.4, 7],
          [3.4, 10],
          [3.8, 13],
          [3, 17],
        ],
        [210, 216, 214],
        { around: 22, gloss: -1 },
      )
    })
    // A folded towel hangs over the rim.
    kit.at(
      [25, -37.5, 0],
      [
        [-1, 0, 0],
        [0, -1, 0],
        [0, 0, 1],
      ],
      () =>
        kit.skin(
          'Döşemelik',
          [
            [-3.4, 40],
            [-3.2, 50],
            [-2.6, 57],
            [-1, 59.2],
            [1, 59.6],
            [2.6, 58.4],
            [3, 52],
            [2.4, 40],
            [1.4, 26],
            [0.6, 18],
          ].map(([py, z], a) =>
            Array.from({ length: 13 }, (_, b) => [
              (b / 12 - 0.5) * 34,
              py + 0.8 + (a > 5 ? 0.5 * Math.sin(b * 1.1) : 0),
              z,
            ]),
          ),
          SAND,
          {
            out: (_, a) => [0, a < 3 ? -1 : a > 5 ? 1 : 0, a > 2 && a < 6 ? 1 : 0.02],
            uv: (p, a, b) => [b * 0.12, a * 0.3],
          },
        ),
    )
  })
  // Black mixer on the floor: a pillar, a long flat spout, a lever and a hand shower.
  kit.at([1040, 872, 1.1], UP, () => {
    const metal = { around: 18, gloss: 0.09 }
    kit.prism('Renk', circle(6, 32), [0, 1], MATT, { gloss: 0.09 })
    kit.rod('Renk', [0, 0, 1], [0, 0, 97], 1.7, MATT, metal)
    kit.box('Renk', [-34, 2.2], [-2.2, 2.2], [94, 96.6], MATT, { ...slim, soft: 0.5, gloss: 0.09 })
    kit.rod('Renk', [-31.6, 0, 92.4], [-31.6, 0, 94], 1.5, MATT, metal)
    kit.rod('Renk', [0, -5.4, 80], [0, 5.4, 80], 2.3, MATT, metal)
    kit.rod('Renk', [0, -5.4, 80], [-6, -5.4, 84], 0.6, MATT, metal)
    kit.rod('Renk', [0, 5.4, 80], [0, 9, 80], 0.9, MATT, metal)
    kit.rod('Renk', [-1, 9.4, 78], [1.6, 9.4, 101], 1, MATT, { ...metal, end: 1.3 })
    kit.rod('Renk', [-0.4, 9.4, 101], [2.4, 9.4, 100.4], 3.6, MATT, metal)
    kit.tube(
      'Renk',
      [
        [-1, 9.4, 78],
        [-2.4, 10.6, 62],
        [1, 13, 40],
        [4, 10, 28],
        [3, 4, 34],
        [1.2, 1.4, 52],
      ],
      0.62,
      [16, 16, 17],
      { around: 8, gloss: 0.08 },
    )
  })
}

// A low wall of ribbed stone behind the tub, with candles and green on it.
function ledge(kit, lamps) {
  facingWall(kit, 'front', [X[1], Y[1]], () => {
    const [x0, x1] = [0, 321],
      top = 100
    ribs(kit, [x0 + 1, x1], 12.2, [1.1, top], {
      wide: 4.6,
      deep: 2,
      tint: DEEP,
      material: 'Taş',
      cell: 14,
      scale: 0.0024,
    })
    kit.box('Taş', [x0, x1], [0, 15.6], [top, top + 3], WARM, {
      cell: 14,
      soft: 0.4,
      gloss: 0.05,
      scale: 0.0024,
    })
    kit.box('Taş', [x1 - 0.4, x1], [0, 14.4], [1, top], DEEP, { cell: 14, scale: 0.0024 })
    strip(kit, [x0 + 3, x1 - 3], 1.4, top + 3.4, lamps, { dir: [0, 0.3, 0.95], power: 0.1, step: 54 })
    kit.at([30, 8.4, top + 3], UP, () => greenery(kit))
    for (const [x, r, h] of [
      [58, 3.8, 14],
      [67, 3.6, 9],
      [75, 3.2, 6],
    ])
      kit.at([x, 8.6, top + 3], UP, () => {
        kit.lathe(
          'Renk',
          [
            [0, 0],
            [r, 0],
            [r, h],
            [r * 0.9, h + 0.3],
            [r * 0.6, h - 0.4],
            [0, h - 0.6],
          ],
          [206, 190, 160],
          { around: 24, gloss: 0.02 },
        )
        kit.lathe(
          'Alev',
          [
            [0, h],
            [0.6, h + 1.1],
            [0.4, h + 2.4],
            [0, h + 3.6],
          ],
          [255, 190, 90],
          { around: 10, gloss: -1 },
        )
      })
    lamps.push({ at: kit.place([66, 12, top + 24]), tone: [1, 0.6, 0.25], power: 0.08 })
    herb(kit, [238, 8, top + 3], 6.4, 26, 44, paint(38, 60, 34), COAL)
    kit.turn([272, 8.2, top + 3], 0, () => soap(kit))
    // A stack of small towels.
    for (const [k, tint] of [CHALK, SAND, CHALK].entries())
      kit.box(
        'Döşemelik',
        [294 - 10, 294 + 10 - k * 0.6],
        [2, 14 - k * 0.4],
        [top + 3 + k * 3.4, top + 6.3 + k * 3.4],
        tint,
        { soft: 1.2, cell: 6, scale: 0.045 },
      )
  })
}

// Two bowls of stone on one long counter, taps out of the wall and a wide mirror with light all
// around.
function basins(kit, lamps) {
  facingWall(kit, 'east', [X[1], Y[0]], () => {
    const [x0, x1] = [8, 178],
      deep = 50,
      top = 84,
      bowls = [50, 136],
      mid = (x0 + x1) / 2
    kit.box('Meşe', [x0 + 1, x1 - 1], [0.9, deep - 3], [46, top - 4], SMOKED, {
      grain: 'x',
      cell: 20,
      soft: 0.3,
    })
    ribs(kit, [x0 + 1.4, x1 - 1.4], deep - 3, [46.4, top - 4.4], { wide: 3, deep: 1.4 })
    kit.box('Renk', [mid - 0.3, mid + 0.3], [deep - 4, deep - 1.4], [46, top - 4], MATT, {
      shade: false,
    })
    kit.box('Taş', [x0, x1], [0.9, deep], [top - 4, top], WARM, {
      cell: 9,
      soft: 0.4,
      gloss: 0.07,
      scale: 0.0024,
    })
    strip(kit, [x0 + 6, x1 - 6], 8, 45.9, lamps, { power: 0.12, step: 54, beam: 0.7 })
    // An open board below for baskets and towels.
    kit.box('Meşe', [x0 + 1, x1 - 1], [0.9, deep - 8], [16, 19], SMOKED, {
      grain: 'x',
      cell: 20,
      soft: 0.3,
    })
    for (const x of [x0 + 18, x1 - 18]) basket(kit, [x, 22, 19], 13, 18)
    for (const [k, x] of [mid - 26, mid, mid + 26].entries())
      for (let q = 0; q < 3; q++)
        kit.box(
          'Döşemelik',
          [x - 11.4, x + 11.4 - q * 0.5],
          [6, 38 - q * 0.6],
          [19 + q * 5.2, 24 + q * 5.2],
          [CHALK, SAND, CHALK][(k + q) % 3],
          {
            soft: 1.8,
            cell: 7,
            scale: 0.045,
          },
        )
    for (const x of bowls) {
      kit.at([x, 27, top], UP, () => {
        kit.lathe(
          'Renk',
          [
            [0, 0],
            [11, 0],
            [15.6, 2.6],
            [18.6, 7.4],
            [19.6, 12.6],
            [19.4, 13.2],
            [18.6, 13.2],
            [18, 12.2],
            [16.6, 7.8],
            [12, 3.6],
            [6, 2],
            [0, 1.7],
          ],
          WHITE,
          { around: 44, gloss: 0.05 },
        )
        kit.lathe(
          'Renk',
          [
            [2.4, 1.9],
            [2.4, 2.5],
            [0, 2.7],
          ],
          MATT,
          { around: 22, gloss: 0.1 },
        )
      })
      // Spout and lever.
      kit.at([x, 0.9, 112], OUT, () => {
        kit.prism('Renk', plateOf(3.1, 3.1, 0.7, 3), [0, 0.7], MATT, { gloss: 0.08 })
        kit.rod('Renk', [0, 0, 0.7], [0, 0, 20], 1.25, MATT, { around: 18, gloss: 0.1 })
        kit.rod('Renk', [0, 0.6, 18.8], [0, -2.4, 18.8], 1.1, MATT, { around: 16, gloss: 0.1 })
        kit.at([11, 0, 0], UP, () => {
          kit.prism('Renk', plateOf(3.1, 3.1, 0.7, 3), [0, 0.7], MATT, { gloss: 0.08 })
          kit.rod('Renk', [0, 0, 0.7], [0, 0, 5], 1.7, MATT, { around: 18, gloss: 0.1 })
          kit.rod('Renk', [0, 0, 4.2], [0, 6.4, 4.8], 0.5, MATT, { around: 10, gloss: 0.1 })
        })
      })
    }
    kit.at([mid, 15, top], UP, () => soap(kit))
    kit.at([mid - 1, 34, top], UP, () => {
      kit.prism('Renk', plateOf(9, 5, 1), [0, 1], NATURAL, { gloss: 0.02 })
      kit.lathe(
        'Renk',
        [
          [0, 1],
          [2.9, 1],
          [3.1, 9],
          [2.7, 9],
          [2.6, 2],
          [0, 2],
        ],
        COAL,
        { around: 22, gloss: 0.05 },
      )
      for (const [a, b, tint] of [
        [-1, 1, CHALK],
        [1.2, 0.4, MOSS],
      ])
        kit.rod('Renk', [a * 0.5, b * 0.5, 2], [a * 2.2, b * 2.2, 19], 0.42, tint, { around: 8 })
    })
    const [w, h] = [82, 40]
    kit.at([mid, 0.9, 162], OUT, () => {
      kit.prism('Renk', plateOf(w - 5, h - 5, 6), [0, 2.2], MATT, { backs: false })
      kit.prism('Renk', plateOf(w - 1.4, h - 1.4, 8), [1, 1.5], SHINE, { gloss: -1, backs: false })
      kit.prism('Renk', plateOf(w, h, 9), [2.2, 3.2], MATT, { gloss: 0.04 })
      mirror(kit, w - 0.7, h - 0.7, 8.4, [940, 742, FLOOR + 158], { z: 3.3 })
    })
    for (const dx of [-62, -20, 20, 62])
      for (const dz of [-34, 34])
        lamps.push({ at: kit.place([mid + dx, 12, 162 + dz]), tone: LED, power: 0.1 })
  })
}

// The toilet hangs from a low box behind a screen.
function closet(kit) {
  facingWall(kit, 'west', [X[0], Y[1]], () => {
    kit.box('Taş', [0, 113], [0.9, 18], [1.1, 112], WARM, { cell: 11, scale: 0.0024, skip: '-y-z-x' })
    kit.box('Taş', [0, 113], [0.9, 19], [112, 114.6], DEEP, {
      cell: 11,
      soft: 0.3,
      scale: 0.0024,
      gloss: 0.05,
    })
    kit.at([0, 17.2, 0], UP, () => {
      toilet(kit, 57, 98)
      paper(kit, 20, 0.6, 60)
    })
    herb(kit, [92, 10, 114.6], 6, 24, 31, paint(44, 66, 38), COAL)
    print(kit, [57, 172], [23, 30], ({ flat, arc }) => {
      flat(arc(8, 0, 2 * Math.PI, [4, 10]).slice(0, -1), [150, 86, 44])
      flat(arc(13, Math.PI, 2 * Math.PI, [-1, -4]), [38, 44, 32])
      flat(
        [
          [-17, -19],
          [17, -19],
          [17, -18.2],
          [-17, -18.2],
        ],
        [30, 30, 32],
      )
    })
  })
  // Upright oak from floor to ceiling, open between the slats.
  const [x0, x1, y0, y1] = [X[0] + 0.9, 765, 811, 820],
    count = 12,
    step = (x1 - x0 - 3) / (count - 1)
  kit.box('Renk', [x0, x1], [y0 + 1.5, y1 - 1.5], [1.1, 2.3], MATT, slim)
  kit.box('Renk', [x0, x1], [y0 + 1.5, y1 - 1.5], [PANEL - 1.2, PANEL], MATT, slim)
  for (let k = 0; k < count; k++)
    kit.box(
      'Meşe',
      [x0 + k * step, x0 + k * step + 3],
      [y0, y1],
      [2.3, PANEL - 1.2],
      NATURAL.map((v) => v * (0.92 + 0.16 * (((k * 7) % 5) / 4))),
      { cell: 26, soft: 0.3, gloss: 0.02, scale: 0.0035, offset: [0, (k * 0.37) % 1] },
    )
}

// A rolled towel along y.
export const roll = (kit, [x, y, z], r, long, tint) =>
  kit.at(
    [x, y, z + r],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    () => {
      kit.lathe(
        'Döşemelik',
        [
          [r * 0.9, 0],
          [r, 0.8],
          [r, long - 0.8],
          [r * 0.9, long],
        ],
        tint,
        {
          around: 24,
          uv: (p, a, b) => [b * r * 0.012, p[2] * 0.045],
        },
      )
      // The wound end.
      for (let k = 4; k > 0; k--)
        kit.lathe(
          'Renk',
          [
            [(r * 0.94 * k) / 4, long - 0.2],
            [(r * 0.94 * (k - 0.86)) / 4, long - 0.2],
          ],
          tint.map((v) => v * (k % 2 ? 0.94 : 0.84)),
          { around: 24 },
        )
    },
  )
// Shelves with rolled towels and a flat black warmer.
function linen(kit, lamps) {
  facingWall(kit, 'west', [X[0], Y[1]], () => {
    const [a, b] = [216, 284]
    for (const [n, z] of [58, 100, 142].entries()) {
      kit.box('Meşe', [a, b], [0.9, 30], [z - 4, z], SMOKED, {
        grain: 'x',
        cell: 16,
        soft: 0.4,
        gloss: 0.02,
      })
      strip(kit, [a + 3, b - 3], 4, z - 4.1, lamps, { power: 0.09, step: 70 })
      if (n < 2) {
        for (let k = 0; k < 4; k++)
          roll(
            kit,
            [a + 9.6 + k * 15.6, 3, z],
            7.2,
            25,
            [CHALK, SAND, CHALK, CARAMEL.map((v) => v * 1.3)][(k + n) % 4],
          )
        for (let k = 0; k < 3; k++)
          roll(kit, [a + 17.4 + k * 15.6, 3, z + 12.6], 7.2, 25, [SAND, CHALK, CHALK][(k + n) % 3])
      } else {
        kit.at([a + 16, 14, z], UP, () => greenery(kit))
        for (const [x, r, h, tint] of [
          [36, 4.4, 15, [126, 88, 50]],
          [47, 3.6, 11, COAL],
          [57, 4.2, 8, CHALK],
        ])
          kit.at([a + x, 14, z], UP, () => {
            kit.lathe(
              'Renk',
              [
                [0, 0],
                [r, 0],
                [r, h * 0.8],
                [r * 0.5, h],
                [r * 0.5, h + 2],
                [0, h + 2],
              ],
              tint,
              { around: 24, gloss: 0.07 },
            )
            kit.rod('Renk', [0, 0, h + 2], [0, 0, h + 4], r * 0.6, BRASS, { around: 16, gloss: 0.14 })
          })
      }
    }
    const [x0, x1] = [150, 200],
      flat = { shade: false, gloss: 0.04 }
    for (const x of [x0 + 1.6, x1 - 1.6]) {
      kit.box('Renk', [x - 1.6, x + 1.6], [5, 7.4], [48, 184], MATT, { ...flat, soft: 0.3 })
      for (const z of [62, 170])
        kit.box('Renk', [x - 0.8, x + 0.8], [0.9, 5], [z - 0.8, z + 0.8], MATT, flat)
    }
    for (let q = 0; q < 12; q++)
      if (q % 6 < 5)
        kit.box('Renk', [x0 + 3.2, x1 - 3.2], [5.6, 6.8], [54 + q * 10.8, 58 + q * 10.8], MATT, flat)
    drape(kit, [x0 + 4, x1 - 14], 6.2, 166, [56, 38], CHALK, 4, 1.4)
    drape(kit, [x0 + 14, x1 - 4], 6.2, 101.2, [32, 24], SAND, 8, 1.4)
  })
  // Two robes and a print on the right of the door, a basket for the laundry below.
  facingWall(kit, 'rear', [X[0], Y[0]], () => {
    kit.box('Meşe', [190, 262], [0.9, 3], [180, 188], SMOKED, { grain: 'x', cell: 20, soft: 0.3 })
    for (const x of [200, 226, 252]) hook(kit, x, 184, 3)
    coat(kit, [200, 10, 181], 34, 104, CHALK, 5)
    coat(kit, [228, 10, 181], 32, 98, [150, 132, 106], 8)
    basket(kit, [292, 24, 1.1], 18, 48)
    kit.at([292, 24, 49], UP, () => {
      kit.prism('Meşe', circle(20, 40), [0, 1.8], NATURAL, { gloss: 0.02 })
      kit.rod('Renk', [0, 0, 1.8], [0, 0, 4], 1.8, MATT, { around: 16 })
    })
    print(kit, [298, 142], [25, 33], ({ flat, arc }) => {
      flat([...arc(11, 0, Math.PI, [0, 4]), [-11, -21], [11, -21]], [138, 96, 58])
      flat([...arc(6, 0, Math.PI, [0, 0]), [-6, -21], [6, -21]], [36, 40, 42])
    })
  })
}

// A soft mat before the tub.
export function mat(kit, [x0, x1], [y0, y1], tint, seed) {
  const r = random(seed)
  const cols = 40,
    rows = 20
  kit.skin(
    'Yün',
    Array.from({ length: rows + 1 }, (_, a) =>
      Array.from({ length: cols + 1 }, (_, b) => {
        const [u, v] = [b / cols, a / rows],
          edge = smooth(0, 0.05, Math.min(u, 1 - u, v * 0.6, (1 - v) * 0.6))
        return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, 1.1 + edge * (1.7 + 0.5 * r())]
      }),
    ),
    tint,
    { out: () => [0, 0, 1], uv: (p) => [p[0] * 0.03, p[1] * 0.03] },
  )
}

export function bath(kit, lamps) {
  shell(kit, lamps)
  ledge(kit, lamps)
  tub(kit, lamps)
  basins(kit, lamps)
  closet(kit)
  linen(kit, lamps)
  mat(kit, [880, 970], [780, 826], CHALK, 4)
  mat(kit, [988, 1030], [670, 806], SAND, 6)
}
