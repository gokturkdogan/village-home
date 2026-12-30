// The kitchen and the dining corner of the wide house. The tall cupboards, the hob and the sink
// stand in an L along the walls, the island with its stools in front of them, the oval table by
// the terrace door. Sizes are plan centimetres.
import { random } from './avlu-sekil.mjs'
import { circle, rounded } from './avlu-kati.mjs'
import {
  BLACK,
  BOOKS,
  CLAY,
  CREAM,
  FRONT,
  IRON,
  LEAF,
  MARBLE,
  OAK,
  STEEL,
  WALNUT,
  against,
  board,
  candle,
  put,
  slats,
  strip,
  take,
  vase,
} from './ev-esya.mjs'
import { LINE, WARM } from './ev-isik.mjs'

const UP = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  WHITE = [186, 168, 142],
  GLASS = [3.4, 3.2, 3.4],
  TOP = 90,
  ISLAND = { x: [74, 150], y: [70, 370], top: [66, 184, 62, 378] },
  TABLE = { at: [365, 150], half: [52, 105], z: 76 }

const cup = (kit, [x, y, z], r, h, tint) =>
  kit.at([x, y, z], UP, () =>
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [r * 0.72, 0],
        [r, h * 0.4],
        [r, h],
        [r * 0.88, h],
        [r * 0.85, h * 0.4],
        [0, h * 0.2],
      ],
      tint,
      { around: 14, gloss: 0.06 },
    ),
  )
const plate = (kit, [x, y, z], r, tint) =>
  kit.at([x, y, z], UP, () =>
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [r * 0.6, 0],
        [r, 1.5],
        [r, 1.9],
        [r * 0.66, 0.7],
        [0, 0.6],
      ],
      tint,
      { around: 22, gloss: 0.05 },
    ),
  )
const jar = (kit, [x, y, z], r, h, tint, lid = OAK) =>
  kit.at([x, y, z], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [r, 0],
        [r, h],
        [r * 0.94, h],
      ],
      tint,
      { around: 14, gloss: 0.08 },
    )
    kit.lathe(
      'Renk',
      [
        [r * 1.04, h],
        [r * 1.04, h + 1.8],
        [r * 0.9, h + 2.2],
        [0, h + 2.2],
      ],
      lid,
      { around: 14 },
    )
  })
const bottle = (kit, [x, y, z], r, h, tint) =>
  kit.at([x, y, z], UP, () =>
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [r, 0],
        [r, h * 0.58],
        [r * 0.72, h * 0.7],
        [r * 0.32, h * 0.78],
        [r * 0.32, h * 0.94],
        [r * 0.4, h * 0.95],
        [r * 0.4, h],
        [0, h],
      ],
      tint,
      {
        around: 12,
        gloss: 0.16,
      },
    ),
  )
// A shelf plant or herb: a pot with many small leaves.
export function herb(kit, [x, y, z], r, h, seed, tint = LEAF, pot = CLAY) {
  const q = random(seed)
  kit.at([x, y, z], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [r * 0.72, 0],
        [r, h * 0.42],
        [r * 1.06, h * 0.42],
        [r * 1.06, h * 0.5],
        [r * 0.9, h * 0.5],
        [r * 0.86, h * 0.44],
        [0, h * 0.44],
      ],
      pot,
      { around: 16 },
    )
    for (let k = 0; k < 34; k++) {
      const a = q() * 6.28,
        out = r * (0.3 + 1.1 * q()),
        up = h * (0.55 + 0.62 * q()),
        s = r * (0.3 + 0.22 * q()),
        c = [Math.cos(a), Math.sin(a)],
        shade = 0.7 + 1.1 * q()
      kit.face(
        'Renk',
        [
          [c[0] * out * 0.6, c[1] * out * 0.6, up * 0.86],
          [c[0] * out - c[1] * s * 0.5, c[1] * out + c[0] * s * 0.5, up],
          [c[0] * (out + s), c[1] * (out + s), up * 0.98],
          [c[0] * out + c[1] * s * 0.5, c[1] * out - c[0] * s * 0.5, up],
        ],
        [c[0] * 0.3, c[1] * 0.3, 0.9],
        tint.map((v) => v * shade),
      )
    }
  })
}

function tall(kit) {
  // Local x 0 is the end toward the stairs.
  against(kit, 'west', 514, () => {
    const D = 60
    kit.box(
      'Meşe',
      [-2.4, 0],
      [0, D + 3],
      [0, 266],
      WALNUT.map((v) => v * 1.25),
      { soft: 0.3, offset: [0.2, 0.4] },
    )
    kit.box('Renk', [0, 300], [0, D - 6], [0, 9], BLACK, { skip: '-y' })
    kit.box(
      'Meşe',
      [0, 300],
      [0, D],
      [9, 266],
      FRONT.map((v) => v * 0.4),
      { cell: 60, skip: '-y' },
    )
    const pair = (x0, x1, z, pulls, seed) => {
      const m = (x0 + x1) / 2
      board(kit, [x0, m], D, z, { pull: pulls && { x: m - 5, z: pulls[0], long: pulls[1] }, seed })
      board(kit, [m, x1], D, z, {
        pull: pulls && { x: m + 5, z: pulls[0], long: pulls[1] },
        seed: seed + 1,
      })
    }
    pair(0, 116, [9, 205], [110, 46], 1)
    pair(0, 116, [206, 266], null, 3)
    pair(116, 236, [206, 266], null, 5)
    board(kit, [236, 300], D, [206, 266], { seed: 7 })
    board(kit, [236, 300], D, [168, 205], { seed: 8, pull: { x: 268, z: 172, long: 22, flat: true } })
    board(kit, [236, 300], D, [9, 57], { seed: 9, pull: { x: 268, z: 51, long: 22, flat: true } })
    // The fridge: two doors over two drawers, in brushed steel.
    const steel = (x, z) => {
      kit.box(
        'Renk',
        x,
        [D, D + 4.6],
        z,
        STEEL.map((v) => v * 0.66),
        { cell: 16, soft: 0.7, skip: '-y', gloss: 0.12, shade: false },
      )
    }
    kit.box('Renk', [116.4, 235.6], [D, D + 1], [9, 205], BLACK, { skip: '-y', shade: false })
    steel([117.6, 175.6], [73, 204])
    steel([176.4, 234.4], [73, 204])
    steel([117.6, 234.4], [42, 72])
    steel([117.6, 234.4], [10.6, 41])
    const bar = (a, b) => {
      kit.rod('Renk', a, b, 1, IRON, { around: 10, gloss: 0.1 })
      for (const [p, q] of [
        [a, b],
        [b, a],
      ]) {
        const w = p.map((v, k) => v + (q[k] - v) * 0.07)
        kit.rod('Renk', w, [w[0], D + 4, w[2]], 0.7, IRON, { around: 8 })
      }
    }
    bar([171, D + 9, 88], [171, D + 9, 182])
    bar([181, D + 9, 88], [181, D + 9, 182])
    bar([136, D + 9, 65], [216, D + 9, 65])
    bar([136, D + 9, 34], [216, D + 9, 34])
    // Water and ice in the left door.
    kit.box('Renk', [134, 156], [D + 4.6, D + 5], [120, 158], GLASS, {
      shade: false,
      soft: 0.15,
      gloss: 0.05,
      skip: '-y',
    })
    kit.box('Renk', [137, 153], [D + 5, D + 5.1], [122, 143], [1, 1, 1], { shade: false, skip: '-y' })
    for (const x of [140, 145, 150])
      kit.box('Renk', [x - 1, x + 1], [D + 5, D + 5.2], [150, 151.2], [90, 150, 190], {
        gloss: -1,
        shade: false,
        skip: '-y',
      })
    // Two ovens. The lower one is on, its lamp shines through the glass.
    for (const [z0, z1, lit] of [
      [59, 118, true],
      [119.5, 166, false],
    ]) {
      kit.box('Renk', [237, 299], [D, D + 2.6], [z0, z1], [7, 6.8, 7], {
        cell: 20,
        soft: 0.4,
        skip: '-y',
        gloss: 0.05,
        shade: false,
      })
      const face = D + 2.7
      kit.box('Renk', [238.4, 297.6], [face, face + 0.3], [z1 - 9.5, z1 - 1.5], GLASS, {
        skip: '-y',
        shade: false,
        gloss: 0.07,
      })
      kit.box('Renk', [262, 274], [face + 0.3, face + 0.4], [z1 - 7, z1 - 4], [10, 14, 18], {
        skip: '-y',
        shade: false,
      })
      for (const x of [264.4, 266.6, 269.6, 271.8])
        kit.box(
          'Renk',
          [x - 0.6, x + 0.6],
          [face + 0.4, face + 0.5],
          [z1 - 6.6, z1 - 4.5],
          [120, 210, 255],
          { gloss: -1, shade: false, skip: '-y' },
        )
      for (const x of [245, 291])
        kit.at(
          [x, face + 0.3, z1 - 5.5],
          [
            [1, 0, 0],
            [0, 0, 1],
            [0, 1, 0],
          ],
          () =>
            kit.lathe(
              'Renk',
              [
                [2.3, 0],
                [2.3, 1.8],
                [2, 2.2],
                [0, 2.2],
              ],
              STEEL,
              { around: 16, gloss: 0.12 },
            ),
        )
      const glass = [z0 + 6, z1 - 16]
      kit.box('Renk', [244, 292], [face, face + 0.3], glass, lit ? [38, 16, 4] : [2.4, 2.2, 2.4], {
        cell: 9,
        skip: '-y',
        shade: false,
        gloss: lit ? -1 : 0.05,
      })
      if (lit) {
        for (const z of [77, 87])
          kit.box('Renk', [245, 291], [face + 0.3, face + 0.4], [z, z + 0.5], [92, 44, 14], {
            gloss: -1,
            shade: false,
            skip: '-y',
          })
        kit.box('Renk', [254, 282], [face + 0.3, face + 0.45], [77.5, 83], [116, 52, 14], {
          gloss: -1,
          shade: false,
          skip: '-y',
        })
        kit.box('Renk', [252, 284], [face + 0.3, face + 0.42], [96, 98.6], [190, 104, 36], {
          gloss: -1,
          shade: false,
          skip: '-y',
        })
      }
      bar([243, face + 4.2, z1 - 12.6], [293, face + 4.2, z1 - 12.6])
    }
  })
}

function hobWall(kit, lamps) {
  // Local x 0 is the edge of the tall cupboards, 300 the rear wall.
  against(kit, 'west', 214, () => {
    const D = 58
    kit.box('Renk', [0, 242], [0, D - 6], [0, 9], BLACK, { skip: '-y' })
    kit.box(
      'Meşe',
      [0, 242],
      [0, D],
      [9, 86],
      FRONT.map((v) => v * 0.4),
      { cell: 60, skip: '-y+z' },
    )
    const drawers = (x0, x1, rows, seed) =>
      rows.forEach(([a, b], k) =>
        board(kit, [x0, x1], D, [a, b], {
          seed: seed + k,
          grain: 'x',
          pull: { x: (x0 + x1) / 2, z: b - 5, long: Math.min(40, (x1 - x0) * 0.42), flat: true },
        }),
      )
    drawers(
      0,
      60,
      [
        [9, 36],
        [36, 62],
        [62, 86],
      ],
      11,
    )
    drawers(
      60,
      150,
      [
        [9, 48],
        [48, 86],
      ],
      15,
    )
    board(kit, [150, 194], D, [9, 86], { seed: 18, pull: { x: 189, z: 72, long: 18 } })
    board(kit, [194, 238], D, [9, 86], { seed: 19, pull: { x: 199, z: 72, long: 18 } })
    // Marble on the counter and up the wall.
    kit.box('Taş', [0, 300], [0, 62], [86, TOP], MARBLE, {
      soft: 0.5,
      cell: 18,
      skip: '-y',
      gloss: 0.03,
    })
    kit.box(
      'Taş',
      [0, 300],
      [0, 1.4],
      [TOP, 147],
      MARBLE.map((v) => v * 0.94),
      { cell: 12, skip: '-y-z', shade: false, offset: [0.3, 0.1], gloss: 0.02 },
    )
    // Wall cupboards with the hood between them.
    kit.box(
      'Meşe',
      [0, 300],
      [0, 34],
      [148, 266],
      FRONT.map((v) => v * 0.55),
      { cell: 30, skip: '-y' },
    )
    for (const [a, b, k] of [
      [0, 60, 21],
      [150, 200, 22],
      [200, 250, 23],
      [250, 300, 24],
    ])
      board(kit, [a, b], 34, [147, 266], { seed: k })
    board(kit, [60, 105], 34, [166, 266], { seed: 25 })
    board(kit, [105, 150], 34, [166, 266], { seed: 26 })
    kit.box('Renk', [60.4, 149.6], [0, 44], [150, 165.6], [9, 8.8, 9], {
      soft: 0.6,
      skip: '-y',
      gloss: 0.05,
      cell: 20,
    })
    kit.box(
      'Renk',
      [66, 144],
      [6, 38],
      [149.7, 150],
      STEEL.map((v) => v * 0.5),
      { shade: false },
    )
    for (const x of [84, 126])
      kit.box('Renk', [x - 5, x + 5], [32, 35], [149.4, 149.7], [255, 236, 196], {
        gloss: -1,
        shade: false,
      })
    for (const [k, x] of [99, 105, 111].entries())
      kit.box('Renk', [x - 1.2, x + 1.2], [44, 44.3], [157, 158], k ? [70, 66, 62] : [255, 190, 90], {
        gloss: -1,
        shade: false,
      })
    strip(kit, [2, 59], 26, 147.6, lamps, { power: 0.16, tone: LINE, step: 30 })
    strip(kit, [151, 298], 26, 147.6, lamps, { power: 0.16, tone: LINE, step: 30 })
    lamps.push({ at: kit.place([105, 26, 148]), tone: WARM, power: 0.35, dir: [0, 0, -1], beam: 1 })
    // Induction hob with a pot and a pan.
    kit.box('Renk', [64, 146], [6, 57], [TOP, TOP + 0.6], GLASS, {
      soft: 0.25,
      gloss: 0.05,
      shade: false,
      cell: 20,
    })
    for (const [x, y, r] of [
      [83, 20, 8.4],
      [83, 41, 10.4],
      [126, 20, 10.4],
      [126, 42, 8.4],
    ])
      kit.at([x, y, TOP + 0.62], UP, () =>
        kit.lathe(
          'Renk',
          [
            [r, 0],
            [r - 0.35, 0.02],
          ],
          [96, 88, 80],
          { around: 34, gloss: -1 },
        ),
      )
    for (let k = 0; k < 7; k++)
      kit.box(
        'Renk',
        [93 + k * 4, 94 + k * 4],
        [53.4, 54.2],
        [TOP + 0.6, TOP + 0.64],
        k === 3 ? [255, 60, 30] : [150, 140, 130],
        { gloss: -1, shade: false },
      )
    kit.at([126, 20, TOP + 0.6], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [11, 0],
          [11.6, 1],
          [11.6, 13],
          [12, 13.4],
        ],
        CREAM.map((v) => v * 1.1),
        { around: 26, gloss: 0.1 },
      )
      kit.lathe(
        'Renk',
        [
          [12.2, 13.4],
          [11.4, 14.6],
          [6, 16.4],
          [1.4, 17],
          [1.2, 18.2],
          [2.2, 19.4],
          [1.6, 20.4],
          [0, 20.6],
        ],
        CREAM.map((v) => v * 1.15),
        { around: 26, gloss: 0.1 },
      )
      for (const s of [-1, 1])
        kit.tube(
          'Renk',
          [
            [s * 11.4, -3.4, 10.6],
            [s * 14.6, -3, 11],
            [s * 14.6, 3, 11],
            [s * 11.4, 3.4, 10.6],
          ],
          0.8,
          CREAM,
          { around: 7 },
        )
    })
    kit.at([83, 41, TOP + 0.6], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [10, 0],
          [12.4, 4],
          [12.7, 4],
          [10.2, 0.5],
          [0, 0.4],
        ],
        IRON,
        { around: 26, gloss: 0.04 },
      )
      kit.tube(
        'Renk',
        [
          [-8.4, 8.4, 3.4],
          [-14, 14, 5],
          [-21, 21, 6],
        ],
        0.95,
        OAK,
        { around: 8 },
      )
    })
    // On the counter: knives, spoons, boards, oils and a kettle.
    kit.turn([20, 14, TOP], 8, () => {
      kit.box('Meşe', [-7, 7], [-5, 5], [0, 21], WALNUT, { soft: 0.6 })
      for (let k = 0; k < 5; k++)
        kit.box(
          'Renk',
          [-5.6 + k * 2.6, -4.2 + k * 2.6],
          [-1 + (k % 2) * 2.4, 1 + (k % 2) * 2.4],
          [21, 29 - (k % 3)],
          BLACK,
          { soft: 0.3, shade: false, gloss: 0.05 },
        )
    })
    kit.at([44, 15, TOP], UP, () => {
      vase(kit, 6.4, 15, CLAY, { neck: 0.86 })
      for (const [k, [a, b]] of [
        [-3, 1],
        [2, -2],
        [3.4, 2.4],
        [-1, 3],
      ].entries()) {
        kit.rod('Meşe', [a * 0.4, b * 0.4, 6], [a * 1.7, b * 0.7, 27 + k], 0.5, OAK, { around: 6 })
        kit.at([a * 1.75, b * 0.72, 28 + k], UP, () =>
          kit.lathe(
            'Meşe',
            [
              [0, -2],
              [1.7, 0],
              [1.9, 2.4],
              [0.8, 4.6],
              [0, 5],
            ],
            OAK,
            { around: 8 },
          ),
        )
      }
    })
    for (const [x, w, h, tint] of [
      [166, 26, 38, OAK],
      [176, 20, 30, WALNUT],
    ])
      kit.at(
        [x, 3 + (x - 166) * 0.32, TOP],
        [
          [1, 0, 0],
          [0, 0.985, -0.17],
          [0, 0.17, 0.985],
        ].map((v, k) => (k === 1 ? [0, 0.985, 0.17] : k === 2 ? [0, -0.17, 0.985] : v)),
        () => {
          kit.at(
            [0, 0, 0],
            [
              [1, 0, 0],
              [0, 0, 1],
              [0, 1, 0],
            ],
            () =>
              kit.prism(
                'Meşe',
                rounded(
                  [
                    [-w / 2, 0],
                    [w / 2, 0],
                    [w / 2, h],
                    [-w / 2, h],
                  ],
                  4,
                  4,
                ),
                [5, 7.2],
                tint,
                { holes: [circle(1.6, 12, [0, h - 5])] },
              ),
          )
        },
      )
    bottle(kit, [204, 13, TOP], 3.6, 30, [22, 30, 6])
    bottle(kit, [213, 17, TOP], 3.2, 26, [84, 36, 6])
    jar(kit, [224, 12, TOP], 4.4, 11, WHITE)
    jar(kit, [234, 15, TOP], 4, 8.4, [120, 60, 22])
    kit.at([262, 26, TOP], UP, () => {
      // A black kettle with an oak handle.
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [10, 0],
          [10.6, 1],
          [9.6, 11],
          [6.4, 17],
          [5.8, 17.6],
        ],
        [6, 5.8, 5.8],
        { around: 24, gloss: 0.08 },
      )
      kit.lathe(
        'Renk',
        [
          [6, 17.6],
          [4.6, 18.8],
          [1, 19.2],
          [1.3, 21],
          [0, 21.4],
        ],
        [6, 5.8, 5.8],
        { around: 20, gloss: 0.08 },
      )
      kit.tube(
        'Renk',
        [
          [8.6, 0, 9],
          [13, 0, 12.4],
          [15.6, 0, 16.4],
          [17.4, 0, 16.8],
        ],
        (k) => [2, 1.4, 1.1, 1][k],
        [6, 5.8, 5.8],
        { around: 9, gloss: 0.08 },
      )
      kit.tube(
        'Meşe',
        [
          [-6, 0, 16.6],
          [-8, 0, 22],
          [-2, 0, 26],
          [4, 0, 23],
          [5.6, 0, 18],
        ],
        0.9,
        OAK,
        { around: 8 },
      )
    })
  })
}

function sinkWall(kit, lamps) {
  // Local x 0 is the corner with the hob wall.
  against(kit, 'rear', -81.5, () => {
    const D = 58,
      L = 400,
      paint = CREAM.map((v) => v * 1.12)
    kit.box('Renk', [60, L], [0, D - 6], [0, 9], BLACK, { skip: '-y' })
    kit.box(
      'Renk',
      [56, L],
      [0, D],
      [9, 86],
      paint.map((v) => v * 0.35),
      { cell: 60, skip: '-y+z' },
    )
    kit.box('Meşe', [L, L + 3], [0, 62], [0, 86], OAK, { soft: 0.3 })
    const front = (x, z, pull) =>
      board(kit, x, D, z, { material: 'Renk', tint: paint, pull, gloss: 0.02 })
    // Framed fronts, a little inset panel on each.
    const panel = ([x0, x1], [z0, z1]) => {
      for (const [a, b, c, d] of [
        [x0, x1, z0, z0 + 6],
        [x0, x1, z1 - 6, z1],
        [x0, x0 + 6, z0 + 6, z1 - 6],
        [x1 - 6, x1, z0 + 6, z1 - 6],
      ])
        kit.box(
          'Renk',
          [a + 0.4, b - 0.4],
          [D + 2, D + 2.7],
          [c + (c === z0 ? 0.4 : 0), d - (d === z1 ? 0.4 : 0)],
          paint,
          { shade: false, skip: '-y', cell: 30 },
        )
    }
    for (const [x, z, pull] of [
      [[62, 106], [9, 86], { x: 100, z: 72, long: 16 }],
      [[106, 150], [9, 86], { x: 112, z: 72, long: 16 }],
      [[150, 197], [9, 86], { x: 191, z: 72, long: 16 }],
      [[197, 244], [9, 86], { x: 203, z: 72, long: 16 }],
      [[244, 304], [9, 86], { x: 274, z: 78, long: 30, flat: true }],
      [[304, 400], [9, 47], { x: 352, z: 40, long: 34, flat: true }],
      [[304, 400], [47, 86], { x: 352, z: 79, long: 34, flat: true }],
    ]) {
      front(x, z, null)
      panel(x, z)
      const { long, flat } = pull
      const w = flat ? [pull.x - long / 2, pull.x + long / 2] : [pull.x - 0.6, pull.x + 0.6],
        h = flat ? [pull.z - 0.6, pull.z + 0.6] : [pull.z - long / 2, pull.z + long / 2]
      kit.box('Renk', w, [D + 4.6, D + 5.6], h, BLACK, { soft: 0.25, shade: false, gloss: 0.06 })
      for (const s of [-1, 1]) {
        const [a, b] = flat
          ? [pull.x + s * (long / 2 - 2), pull.z]
          : [pull.x, pull.z + s * (long / 2 - 2)]
        kit.box('Renk', [a - 0.4, a + 0.4], [D + 2, D + 4.7], [b - 0.4, b + 0.4], BLACK, {
          shade: false,
        })
      }
    }
    // Marble with a cut-out for the sink.
    const [s0, s1, t0, t1] = [160, 232, 13, 51]
    for (const [x, y] of [
      [
        [61.6, s0],
        [0, 62],
      ],
      [
        [s1, L + 4],
        [0, 62],
      ],
      [
        [s0, s1],
        [0, t0],
      ],
      [
        [s0, s1],
        [t1, 62],
      ],
    ])
      kit.box('Taş', x, y, [86, TOP], MARBLE, { cell: 16, skip: '-y', gloss: 0.03, shade: true })
    kit.box(
      'Taş',
      [0, 306],
      [0, 1.4],
      [TOP, 103],
      MARBLE.map((v) => v * 0.94),
      { cell: 16, skip: '-y-z', shade: false },
    )
    const sink = [9, 8.8, 9]
    kit.box('Renk', [s0, s1], [t0, t1], [68, 69], sink, { gloss: 0.05, cell: 18 })
    for (const [x, y] of [
      [
        [s0, s0 + 1],
        [t0, t1],
      ],
      [
        [s1 - 1, s1],
        [t0, t1],
      ],
      [
        [s0, s1],
        [t0, t0 + 1],
      ],
      [
        [s0, s1],
        [t1 - 1, t1],
      ],
    ])
      kit.box('Renk', x, y, [69, 89], sink, { gloss: 0.05, cell: 18 })
    kit.at([196, 32, 69], UP, () =>
      kit.lathe(
        'Renk',
        [
          [4.4, 0],
          [4.2, 0.4],
          [2.6, 0.1],
          [0, 0.1],
        ],
        STEEL,
        { around: 18, gloss: 0.1 },
      ),
    )
    // Black tap with a high bow.
    kit.at([196, 7, TOP], UP, () => {
      kit.lathe(
        'Renk',
        [
          [3, 0],
          [3, 1],
          [1.8, 1.6],
          [1.7, 9],
        ],
        BLACK,
        { around: 16, gloss: 0.07 },
      )
      const bow = [
        [0, 0, 8],
        [0, 0, 24],
        [0, 0, 31],
      ]
      for (let k = 1; k <= 10; k++) {
        const a = Math.PI - (k / 10) * Math.PI
        bow.push([0, 10 + 10 * Math.cos(a), 31 + 10 * Math.sin(a)])
      }
      bow.push([0, 20, 25])
      kit.tube('Renk', bow, 1.25, BLACK, { around: 10, gloss: 0.07 })
      kit.rod('Renk', [0, 20, 25.4], [0, 20, 21.6], 1.6, BLACK, { around: 12 })
      kit.rod('Renk', [1.6, 0, 6.4], [7, 0, 9], 0.55, BLACK, { around: 8 })
    })
    kit.at([216, 7, TOP], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [3.2, 0],
          [3.2, 12],
          [2.4, 13],
          [1, 13.4],
          [1, 16],
        ],
        CLAY,
        { around: 14, gloss: 0.05 },
      )
      kit.rod('Renk', [0, 0, 16], [0, 4.4, 16.4], 0.55, BLACK, { around: 7 })
    })
    kit.box('Yün', [240, 262], [40, 63.4], [TOP, TOP + 1.2], WHITE, {
      soft: 0.4,
      shade: false,
      cell: 12,
    })
    herb(kit, [128, 13, TOP], 6.6, 26, 3)
    herb(kit, [144, 12, TOP], 5.6, 20, 4, [30, 44, 12])
    // The coffee corner under two lit shelves.
    const [a, b] = [322, 445]
    for (const [k, z] of [148, 186].entries()) {
      kit.box('Meşe', [a, b], [0, 22], [z, z + 3.6], OAK, {
        grain: 'x',
        soft: 0.4,
        cell: 24,
        offset: [k * 0.4, 0.2],
      })
      strip(kit, [a + 3, b - 3], 2, z - 0.1, lamps, { power: 0.13, tone: LINE, step: 40 })
    }
    for (let k = 0; k < 4; k++)
      cup(kit, [332 + k * 9.6, 11, 151.6], 3.8, 8, k % 2 ? CLAY.map((v) => v * 1.5) : WHITE)
    for (let k = 0; k < 6; k++) plate(kit, [384, 11, 151.6 + k * 1.3], 9.6, k % 3 === 2 ? CREAM : WHITE)
    for (const [k, x] of [404, 414, 424].entries())
      jar(kit, [x, 10, 151.6], 4.2, 12 + (k % 2) * 3, [[60, 26, 8], WHITE, [130, 90, 40]][k])
    herb(kit, [434, 11, 151.6], 6.6, 24, 9)
    herb(kit, [334, 11, 189.6], 7, 24, 12, [22, 40, 12], WHITE)
    bottle(kit, [352, 11, 189.6], 3.8, 31, [30, 4, 3])
    bottle(kit, [362, 12, 189.6], 3.8, 30, [16, 24, 6])
    for (let k = 0; k < 5; k++) {
      const h = 20 + ((k * 7) % 5)
      kit.box(
        'Renk',
        [374 + k * 3.8, 377.4 + k * 3.8],
        [2, 18],
        [189.6, 189.6 + h],
        BOOKS[(k * 3 + 1) % BOOKS.length],
        { shade: false },
      )
    }
    kit.at([412, 11, 189.6], UP, () =>
      vase(
        kit,
        8,
        19,
        CLAY.map((v) => v * 1.6),
      ),
    )
    kit.at([431, 11, 189.6], UP, () => candle(kit, 4.4, 9))
    espresso(kit, [352, 26, TOP])
    kit.at([383, 20, TOP], UP, () => {
      // Grinder and a cup of coffee.
      kit.box('Renk', [-6, 6], [-7, 7], [0, 18], IRON, { soft: 1, gloss: 0.05 })
      kit.lathe(
        'Renk',
        [
          [4, 18],
          [6.6, 21],
          [6.8, 29],
          [6, 30],
          [0, 30.4],
        ],
        [42, 24, 12],
        { around: 18, gloss: 0.1 },
      )
    })
  })
}
function espresso(kit, at) {
  kit.at(at, UP, () => {
    const body = STEEL.map((v) => v * 0.9)
    kit.box('Renk', [-15, 15], [-16, 14], [0, 5], body, { soft: 0.8, gloss: 0.12 })
    kit.box('Renk', [-15, 15], [-16, -3], [5, 32], body, { soft: 0.8, gloss: 0.12 })
    kit.box('Renk', [-15, 15], [-16, 11], [28, 37], body, { soft: 0.9, gloss: 0.12 })
    kit.box('Renk', [-13, 13], [-2, 13], [5, 5.6], [12, 11.6, 11.4], { shade: false })
    for (let x = -12; x <= 12; x += 2)
      kit.box('Renk', [x - 0.4, x + 0.4], [-2, 13], [5.6, 6], STEEL, { shade: false })
    kit.at([0, 5, 22], UP, () => {
      kit.lathe(
        'Renk',
        [
          [4.2, 0],
          [4.2, 3.6],
          [3.8, 6],
        ],
        [14, 13, 13],
        { around: 18, gloss: 0.1 },
      )
      kit.rod('Renk', [0, 3, 2], [0, 15, 1], 1.2, WALNUT, { around: 9 })
    })
    for (const x of [-9, 0, 9])
      kit.at(
        [x, 11, 32.6],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        () =>
          kit.lathe(
            'Renk',
            [
              [2.4, 0],
              [2.4, 0.8],
              [2, 1.1],
              [0, 1.1],
            ],
            x ? BLACK : WHITE,
            { around: 16 },
          ),
      )
    kit.tube(
      'Renk',
      [
        [12, 8, 28],
        [12, 10, 20],
        [12.6, 11, 12],
      ],
      0.5,
      STEEL,
      { around: 7, gloss: 0.14 },
    )
    cup(kit, [0, 6, 6], 3.2, 6, WHITE)
    for (const [x, y] of [
      [-9, -9],
      [-1, -9],
      [7, -9],
      [-5, -2],
      [3, -2],
    ])
      cup(kit, [x, y, 37], 3.2, 6, WHITE)
  })
}

function island(kit, made, old, lamps) {
  const { x, y, top } = ISLAND,
    [cx, cy] = [(top[0] + top[1]) / 2, (y[0] + y[1]) / 2]
  kit.box('Renk', [x[0] + 5, x[1] - 4], [y[0] + 5, y[1] - 5], [0, 8], BLACK)
  kit.box(
    'Meşe',
    x,
    y,
    [8, 86],
    FRONT.map((v) => v * 0.4),
    { cell: 60 },
  )
  // Slats toward the room and at both ends, drawers toward the hob.
  kit.at(
    [x[1], y[0], 0],
    [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    () => slats(kit, [0, y[1] - y[0]], 0.9, [8, 86]),
  )
  kit.at(
    [x[0], y[0], 0],
    [
      [1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ],
    () => slats(kit, [0, x[1] - x[0]], 0.9, [8, 86]),
  )
  kit.at(
    [x[0], y[1], 0],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    () => slats(kit, [0, x[1] - x[0]], 0.9, [8, 86]),
  )
  kit.at(
    [x[0], y[0], 0],
    [
      [0, 1, 0],
      [-1, 0, 0],
      [0, 0, 1],
    ],
    () => {
      let k = 40
      for (const a of [0, 75, 150, 225])
        for (const z of a === 150
          ? [[8, 86]]
          : [
              [8, 47],
              [47, 86],
            ])
          board(kit, [a, a + 75], 0, z, {
            seed: k++,
            grain: 'x',
            pull: { x: a + 37.5, z: z[1] - 6, long: 30, flat: true },
          })
    },
  )
  kit.box('Taş', [top[0], top[1]], [top[2], top[3]], [86, TOP], MARBLE, {
    soft: 0.6,
    cell: 16,
    gloss: 0.03,
  })
  // Waterfall edges carry the overhang.
  for (const a of [top[2], top[3] - 4])
    kit.box(
      'Taş',
      [x[1] + 4, top[1]],
      [a, a + 4],
      [0, 86],
      MARBLE.map((v) => v * 0.95),
      { cell: 16, skip: '-z+z' },
    )
  const stool = take(old, [258, 302, 227, 271], [280, 249, 0])
  for (const [k, s] of [106, 182, 258, 334].entries()) put(made, stool, [199, s, 0], { turn: k * 37 })
  const pendant = take(
    old,
    [192, 224, 233, 265, 100, 300],
    [208, 249, 284],
    (m, q) => m !== 'Renk' || q.low[2] < 180 || q.tris.length < 60,
  )
  for (const s of [128, 220, 306]) {
    put(made, pendant, [cx, s, 284])
    lamps.push({ at: [cx, s, 176], tone: WARM, power: 0.42, dir: [0, 0, -1], beam: 0.7 })
  }
  put(
    made,
    take(
      old,
      [168, 238, 206, 283, 84, 300],
      [203, 245, 94],
      (m, q) => q.low[2] > 180 && q.tris.length > 60,
    ),
    [cx - 14, y[1] - 34, TOP],
    { size: 0.92 },
  )
  put(made, take(old, [196, 228, 325, 357, 84, 130], [212, 341, 94]), [cx - 4, cy + 34, TOP])
  // A board with bread, an open cook book and two glasses.
  kit.turn([cx - 16, cy - 40, TOP], 74, () => {
    kit.prism(
      'Meşe',
      rounded(
        [
          [-22, -13],
          [22, -13],
          [22, 13],
          [-22, 13],
        ],
        4,
        4,
      ),
      [0, 2],
      OAK,
    )
    const crust = [96, 40, 10]
    kit.at(
      [-6, 0, 2],
      [
        [0, 0, 1],
        [0, 1, 0],
        [1, 0, 0],
      ],
      () =>
        kit.lathe(
          'Renk',
          [
            [0, -11],
            [4, -10.4],
            [6, -7],
            [6.6, 0],
            [6, 7],
            [4, 10.4],
            [0, 11],
          ],
          (a, b) => crust.map((v) => v * (0.8 + 0.4 * ((a * 3 + b) % 2))),
          { around: 16, from: -Math.PI / 2, to: Math.PI / 2 },
        ),
    )
    for (let k = 0; k < 3; k++)
      kit.box(
        'Renk',
        [8 + k * 3.4, 9.6 + k * 3.4],
        [-5.6, 5.6],
        [2 + k * 0.1, 7 - k * 1.4],
        [168, 118, 62],
        { soft: 0.6, shade: false },
      )
    kit.box('Renk', [-18, 12], [9, 11], [2, 2.3], STEEL, { shade: false, gloss: 0.16 })
    kit.box('Renk', [12, 22], [8.8, 11.2], [2, 3.4], BLACK, { shade: false, soft: 0.4 })
  })
  kit.turn([cx + 24, cy - 92, TOP], -82, () => {
    kit.box('Renk', [-15, 15], [-11, 11], [0, 1], BOOKS[1], { shade: false })
    for (const s of [-1, 1]) {
      kit.box('Renk', s < 0 ? [-14.4, -0.2] : [0.2, 14.4], [-10.4, 10.4], [1, 2.4], BOOKS[7], {
        shade: false,
        soft: 0.3,
      })
      for (let k = 0; k < 8; k++)
        kit.box(
          'Renk',
          s < 0 ? [-12.6, -2.4 - ((k * 5) % 4)] : [2, 12.4 - ((k * 3) % 5)],
          [-7.6 + k * 2, -7.1 + k * 2],
          [2.4, 2.44],
          [60, 54, 48],
          { shade: false },
        )
    }
  })
}

function dining(kit, made, old, lamps) {
  const { at, half, z } = TABLE,
    [cx, cy] = at,
    oval = (a, b, n = 48) =>
      Array.from({ length: n }, (_, k) => {
        const w = (k / n) * 2 * Math.PI,
          e = 0.78
        return [
          a * Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** e,
          b * Math.sign(Math.sin(w)) * Math.abs(Math.sin(w)) ** e,
        ]
      }),
    wood = [98, 36, 11]
  kit.at([cx, cy, 0], UP, () => {
    const uv = ([x, y, h]) => [y * 0.00719 + h * 0.004, x * 0.00719 + 0.3]
    kit.prism('Meşe', oval(half[0], half[1]), [z - 3, z], wood, { uv, gloss: 0.025 })
    kit.prism(
      'Meşe',
      oval(half[0] - 1.6, half[1] - 1.6),
      [z - 4.4, z - 3],
      wood.map((v) => v * 0.8),
      { uv },
    )
    // Two fluted feet.
    for (const y of [-52, 52]) {
      const flute = Array.from({ length: 73 }, (_, k) => {
        const w = (k / 72) * 2 * Math.PI,
          r = 1 + 0.045 * Math.cos(k * 1.5708)
        return [Math.cos(w) * 17 * r, y + Math.sin(w) * 22 * r]
      }).slice(0, -1)
      kit.prism(
        'Meşe',
        flute,
        [3, z - 4.4],
        wood.map((v) => v * 0.9),
        { uv: ([x, a, h]) => [h * 0.00719, (x + a) * 0.00719] },
      )
      kit.prism(
        'Meşe',
        oval(24, 29, 30).map(([a, b]) => [a, b + y]),
        [0, 3],
        wood,
        { uv },
      )
    }
    kit.solid(
      [
        [-50, -100, z - 4],
        [50, -100, z - 4],
        [50, 100, z - 4],
        [-50, 100, z - 4],
      ],
      [
        [0, 1, 2],
        [0, 2, 3],
      ],
    )
    for (const y of [-52, 52])
      kit.solid(
        [
          [-17, y - 20, 0],
          [17, y - 20, 0],
          [17, y + 20, 0],
          [-17, y + 20, 0],
          [-17, y - 20, z - 4],
          [17, y - 20, z - 4],
          [17, y + 20, z - 4],
          [-17, y + 20, z - 4],
        ],
        [
          [0, 1, 5],
          [0, 5, 4],
          [1, 2, 6],
          [1, 6, 5],
          [2, 3, 7],
          [2, 7, 6],
          [3, 0, 4],
          [3, 4, 7],
        ],
      )
    // A linen runner and six places.
    kit.box(
      'Keten',
      [-15, 15],
      [-98, 98],
      [z, z + 0.35],
      CREAM.map((v) => v * 1.15),
      { cell: 14, shade: false },
    )
    for (const [x, y, w] of [
      [-34, -38, 0],
      [-34, 38, 0],
      [34, -38, 180],
      [34, 38, 180],
      [0, -86, 90],
      [0, 86, -90],
    ])
      kit.turn([x, y, z + 0.3], w, () => {
        kit.lathe(
          'Keten',
          [
            [15, 0],
            [15, 0.4],
            [0, 0.4],
          ],
          [104, 72, 42],
          { around: 26, uv: (p) => [p[0] * 0.03, p[1] * 0.03] },
        )
        plate(kit, [0, 0, 0.4], 12.4, WHITE)
        plate(
          kit,
          [0, 0, 1.4],
          8.4,
          CLAY.map((v) => v * 1.25),
        )
        kit.box('Renk', [-6, 8], [-16.6, -15.8], [0, 0.35], STEEL, { shade: false, gloss: 0.16 })
        kit.box('Renk', [-6, 8], [15.8, 16.6], [0, 0.35], STEEL, { shade: false, gloss: 0.16 })
        cup(kit, [14, 13, 0], 3.4, 9.4, [128, 122, 112])
      })
    kit.at([0, -30, z + 0.4], UP, () => candle(kit, 4, 8))
    kit.at([0, 34, z + 0.4], UP, () => candle(kit, 3.4, 11))
  })
  put(made, take(old, [320, 372, 98, 152, 76, 135], [346, 125, 77]), [cx, cy, z + 0.4])
  const chair = take(
    old,
    [262, 329, 40, 109, -5, 100],
    [299, 77, 0],
    (m) => m === 'Renk' || m === 'Taş',
  )
  for (const [x, y, w] of [
    [cx - half[0] - 15, cy - 38, 0],
    [cx - half[0] - 15, cy + 38, 0],
    [cx + half[0] + 15, cy - 38, 180],
    [cx + half[0] + 15, cy + 38, 180],
    [cx, cy - half[1] - 14, 90],
    [cx, cy + half[1] + 14, -90],
  ])
    put(made, chair, [x, y, 0], { turn: w - 45 })
  const pendant = take(old, [318, 376, 96, 154, 140, 300], [347, 125, 284])
  for (const y of [cy - 45, cy + 45]) {
    put(made, pendant, [cx, y, 284])
    lamps.push({ at: [cx, y, 158], tone: WARM, power: 0.6, dir: [0, 0, -1], beam: 0.6 })
  }
}

export function kitchen(kit, made, before, lamps) {
  tall(kit)
  hobWall(kit, lamps)
  sinkWall(kit, lamps)
  island(kit, made, before.kitchen, lamps)
  dining(kit, made, before.kitchen, lamps)
}
