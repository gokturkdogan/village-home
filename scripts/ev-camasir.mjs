// The laundry at the end of the hall upstairs: washer and dryer side by side below a stone top,
// shelves with cleaning things and towels above them, all between two tall cupboards that open.
// Sizes are plan centimetres, z counts from the floor.
import { paint, random } from './avlu-sekil.mjs'
import { smooth, write } from './avlu-kati.mjs'
import { board, strip } from './ev-esya.mjs'
import { basket } from './ev-giris.mjs'
import { roll } from './ev-ebeveyn-banyo.mjs'
import { bottle, plank, tiles } from './ev-ortak-banyo.mjs'
import { CHALK, LED, MATT, OUT, SAND, UP, facingWall, plateOf } from './ev-ebeveyn-ortak.mjs'

// Local x runs from the wall of the bath to that of the children, y from the outer wall into the
// hall. The front lies on plan x −5.
const WALL = [-87, 608],
  WIDE = 212,
  DEEP = 82,
  SIDE = 2.4,
  // The open middle and the two cupboards beside it.
  BAY = [40, 172],
  TOP = 94,
  SHELVES = [137, 184],
  OPEN = 232,
  ROOF = 284,
  OAK = [146, 78, 30],
  STONE = paint(222, 215, 202),
  SHELL = [196, 194, 190],
  STEEL = [120, 122, 124],
  COAL = paint(56, 57, 61),
  SAGE = paint(142, 160, 130),
  CLAY = paint(178, 104, 72),
  SKY = paint(120, 156, 182),
  SUN = paint(238, 196, 84),
  WHITE = [200, 198, 192],
  slim = { shade: false, gloss: 0.05 }

const ring = (r, around = 56) =>
  Array.from({ length: around }, (_, k) => {
    const a = (k / around) * 2 * Math.PI
    return [r * Math.cos(a), r * Math.sin(a)]
  })
// A front loader, 60 wide and 85 high. The door is glass: behind it lies the drum with laundry.
function machine(kit, x, { dryer = false, clothes, seed }) {
  const [back, front] = [12, 72],
    half = 30,
    high = 86,
    eye = 42
  kit.at([x, 0, 0], UP, () => {
    // Body without its front, which has a round opening.
    kit.box('Renk', [-half, half], [back, front - 2], [1.6, high], SHELL, {
      cell: 20,
      gloss: 0.03,
      skip: '+y',
    })
    for (const a of [-1, 1])
      kit.box('Renk', [a * 24 - 2, a * 24 + 2], [front - 8, front - 4], [0, 1.6], MATT, {
        shade: false,
      })
    kit.at([0, front - 2, eye], OUT, () => {
      const [low, up] = [1.6 - eye, high - eye]
      kit.prism(
        'Renk',
        [
          [-half, low],
          [half, low],
          [half, up],
          [-half, up],
        ],
        [0, 2],
        SHELL,
        { holes: [ring(20.4)], gloss: 0.04, backs: false },
      )
      // The drum: steel sides that get darker toward the back, with rows of holes.
      kit.lathe(
        'Renk',
        [
          [20.4, 2],
          [20.4, 2],
          [18.6, 0.4],
          [18.6, 0.4],
          [18.6, -12],
          [18.6, -24],
          [18.6, -24],
          [9, -25],
          [0, -25.4],
        ],
        (a) => STEEL.map((v) => v * [0.5, 0.5, 0.5, 0.9, 0.66, 0.42, 0.4, 0.46, 0.5][a]),
        { around: 44, gloss: 0.02 },
      )
      for (const r of [4, 8, 12, 16])
        for (const [a, b] of ring(r, Math.round(r * 1.5)))
          kit.box('Renk', [a - 0.35, a + 0.35], [b - 0.35, b + 0.35], [-24.9, -24], MATT, {
            shade: false,
            skip: '-z',
          })
      // Three paddles.
      for (let k = 0; k < 3; k++)
        kit.turn([0, 0, 0], 30 + k * 120, () =>
          kit.box('Renk', [15.4, 18.6], [-1.6, 1.6], [-23, -3], STEEL, { soft: 0.6, shade: false }),
        )
      const r = random(seed)
      for (const [n, tint] of clothes.entries()) {
        const a = -Math.PI / 2 + (n / (clothes.length - 1) - 0.5) * 2.1,
          far = 11.2 + 2 * r(),
          [cx, cy, cz] = [far * Math.cos(a), far * Math.sin(a) + 1, -8 - 7 * r()],
          size = [6.6 + 2 * r(), 5 + 1.6 * r(), 6 + 2 * r()],
          turn = r() * 6
        kit.skin(
          'Yün',
          Array.from({ length: 11 }, (_, i) => {
            const q = (i / 10) * Math.PI
            return Array.from({ length: 19 }, (_, k) => {
              const p = (k / 18) * 2 * Math.PI,
                fold = 1 + 0.12 * Math.sin(p * 5 + turn) * Math.sin(q)
              return [
                cx + size[0] * Math.sin(q) * Math.cos(p) * fold,
                cy + size[1] * Math.sin(q) * Math.sin(p) * fold,
                cz - size[2] * Math.cos(q),
              ]
            })
          }),
          (i, k) => tint.map((v) => v * (0.72 + 0.28 * Math.abs(Math.sin((k / 18) * 5 * Math.PI)))),
          {
            ring: true,
            out: (p) => [p[0] - cx, p[1] - cy, p[2] - cz + 1e-4],
            uv: (p) => [p[0] * 0.03, p[1] * 0.03],
          },
        )
      }
      // The door: a wide ring, a slim bright one and the bowl of glass.
      const frame = dryer ? [WHITE.map((v) => v * 0.94), STEEL] : [MATT.map((v) => v * 3), STEEL]
      kit.lathe(
        'Renk',
        [
          [24.6, 2],
          [24.8, 3.4],
          [24, 5],
          [21.6, 5.8],
          [19.2, 5.2],
          [18.2, 3.6],
          [18, 1.4],
        ],
        frame[0],
        { around: 56, gloss: 0.1 },
      )
      kit.lathe(
        'Renk',
        [
          [22.2, 5.72],
          [21.8, 6.2],
          [21.2, 6.2],
          [20.8, 5.72],
        ],
        frame[1],
        { around: 56, gloss: 0.3 },
      )
      for (const [z, s] of [
        [4.4, 1],
        [3.9, 0.98],
      ])
        kit.lathe(
          'Cam',
          [
            [18.4 * s, z],
            [14.6 * s, z - 0.5],
            [8 * s, z - 0.9],
            [0, z - 1],
          ],
          dryer ? [30, 34, 38] : [52, 66, 74],
          { around: 44, gloss: -1 },
        )
      // A soft reflection across the glass.
      kit.prism(
        'Cam',
        [
          [-12.6, 6.6],
          [-9, 11],
          [-1.6, 14.4],
          [-3.4, 12.4],
          [-8.6, 8.4],
          [-11.4, 4.2],
        ],
        [4.7, 4.72],
        [240, 246, 250],
        { gloss: -1, backs: false },
      )
      // The recess for the hand.
      kit.box(
        'Renk',
        [21.4, 24.6],
        [-5, 5],
        [5, 6.2],
        frame[1].map((v) => v * 0.7),
        {
          soft: 0.4,
          ...slim,
        },
      )
      // Panel: a dark band with the drawer, the dial and the display.
      kit.prism(
        'Renk',
        plateOf(half - 1.2, 5, 1.2, 4).map(([a, b]) => [a, b + 37]),
        [2, 2.5],
        dryer ? [150, 150, 148] : [160, 159, 156],
        { gloss: 0.05, backs: false },
      )
      const z = 2.5
      kit.at([0, 37, z], UP, () => {
        kit.prism(
          'Renk',
          plateOf(8.2, 3.7, 0.8, 4).map(([a, b]) => [a - 18.4, b]),
          [0, 0.7],
          SHELL,
          { gloss: 0.05, backs: false },
        )
        kit.box('Renk', [-24, -12.8], [-3.2, -2.4], [0.7, 0.8], MATT, slim)
        kit.lathe(
          'Renk',
          [
            [4, 0],
            [4, 0.4],
            [3.3, 0.7],
            [3.1, 3],
            [2.8, 3.4],
            [0, 3.4],
          ],
          STEEL,
          { around: 34, gloss: 0.2 },
        )
        kit.box('Renk', [-0.2, 0.2], [1.2, 2.9], [3.4, 3.5], MATT, slim)
        // Marks around the dial.
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * 2 * Math.PI
          kit.box(
            'Renk',
            [4.8 * Math.cos(a) - 0.16, 4.8 * Math.cos(a) + 0.16],
            [4.4 * Math.sin(a) - 0.16, 4.4 * Math.sin(a) + 0.16],
            [0, 0.06],
            MATT,
            slim,
          )
        }
        kit.prism(
          'Renk',
          plateOf(8.6, 3.2, 0.7, 4).map(([a, b]) => [a + 17.4, b]),
          [0, 0.3],
          [3, 3.4, 4],
          { gloss: 0.08, backs: false },
        )
        kit.at([14.6, -1.3, 0.34], UP, () =>
          write(kit, dryer ? '45' : '40', 2.6, 0.36, [210, 236, 255], 0),
        )
        for (let k = 0; k < 4; k++)
          kit.box(
            'Renk',
            [19.6 + k * 1.5, 20.4 + k * 1.5],
            [-0.4, 0.4],
            [0.3, 0.36],
            k === (dryer ? 1 : 0) ? [120, 220, 160] : [70, 76, 84],
            { gloss: -1, shade: false },
          )
      })
      // The filter flap, and the grille of the dryer.
      if (dryer)
        for (let k = 0; k < 5; k++)
          kit.box('Renk', [6, 25], [low + 3 + k * 1.7, low + 3.8 + k * 1.7], [2, 2.1], MATT, slim)
      else
        kit.prism(
          'Renk',
          plateOf(6.4, 3.6, 0.8, 4).map(([a, b]) => [a + 18, b + low + 6.4]),
          [2, 2.3],
          SHELL.map((v) => v * 0.9),
          { gloss: 0.04, backs: false },
        )
    })
  })
}

// A can with a handle, for detergent.
function can(kit, at, [w, d, h], tint, cap, label) {
  kit.at(at, UP, () => {
    kit.box('Renk', [-w, w], [-d, d], [0, h * 0.72], tint, { soft: 1.4, gloss: 0.05, cell: 12 })
    kit.box('Renk', [-w, -w * 0.1], [-d * 0.9, d * 0.9], [h * 0.7, h * 0.86], tint, {
      soft: 1.2,
      gloss: 0.05,
    })
    kit.tube(
      'Renk',
      [
        [-w * 0.2, 0, h * 0.8],
        [w * 0.3, 0, h * 0.9],
        [w * 0.82, 0, h * 0.86],
        [w * 0.86, 0, h * 0.66],
      ],
      1.1,
      tint,
      { around: 10, gloss: 0.05 },
    )
    kit.rod('Renk', [-w * 0.55, 0, h * 0.85], [-w * 0.55, 0, h], w * 0.34, cap, {
      around: 20,
      gloss: 0.05,
    })
    // A plain label with one leaf on it.
    kit.box('Renk', [-w * 0.74, w * 0.74], [d - 0.02, d + 0.06], [h * 0.14, h * 0.56], WHITE, slim)
    kit.at([0, d + 0.08, h * 0.35], OUT, () =>
      kit.prism('Renk', ring(h * 0.12, 24), [0, 0.03], label, { backs: false }),
    )
  })
}
// A trigger bottle.
function spray(kit, at, tint, h = 19) {
  kit.at(at, UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [3.6, 0],
        [3.7, 0.4],
        [3.7, h * 0.5],
        [2.6, h * 0.78],
        [1.4, h * 0.94],
        [1.4, h],
        [0, h],
      ],
      tint,
      { around: 20, gloss: 0.06 },
    )
    kit.rod('Renk', [0, 0, h], [0, 0, h + 1.8], 1.7, WHITE, { around: 16, gloss: 0.04 })
    kit.box('Renk', [-1.1, 1.1], [-2.2, 4.6], [h + 1.8, h + 4.6], WHITE, { soft: 0.6, ...slim })
    kit.box('Renk', [-0.5, 0.5], [4.6, 5.8], [h + 2.8, h + 3.8], COAL, slim)
    kit.tube(
      'Renk',
      [
        [0, 2.6, h + 2],
        [0, 3.6, h + 0.4],
        [0, 3.2, h - 1.8],
      ],
      0.5,
      COAL,
      { around: 6 },
    )
  })
}
// Folded towels, the round edge in front.
function stack(kit, [x, y, z], [w, d, h], tints) {
  for (const [k, tint] of tints.entries())
    kit.box(
      'Döşemelik',
      [x - w / 2 + (k % 2) * 0.4, x + w / 2 - (k % 3) * 0.3],
      [y, y + d - (k % 2) * 0.5],
      [z + k * h, z + (k + 1) * h - 0.15],
      tint,
      { soft: Math.min(1.9, h * 0.4), cell: 7, scale: 0.045 },
    )
}
// A cloth over the rim of a pail.
function cloth(kit, [x0, x1], y, [z0, z1], tint) {
  kit.skin(
    'Döşemelik',
    Array.from({ length: 8 }, (_, a) =>
      Array.from({ length: 9 }, (_, b) => {
        const v = a / 7,
          u = b / 8
        return [
          x0 + (x1 - x0) * u,
          y - 2.4 + 2.8 * smooth(0, 0.3, v) + 0.3 * Math.sin(u * 9),
          z1 - (z1 - z0) * v + (a === 0 ? 0.2 : 0),
        ]
      }),
    ),
    tint,
    { out: () => [0, 1, 0.2], uv: (p) => [p[0] * 0.045, p[2] * 0.045] },
  )
}

function carcass(kit, lamps) {
  const [a, b] = BAY
  for (const [x, y] of [
    [[-1, SIDE], DEEP],
    [[a - SIDE, a], DEEP - 2],
    [[b, b + SIDE], DEEP - 2],
    [[WIDE - SIDE, WIDE], DEEP],
  ])
    plank(kit, x, [0, y], [0, ROOF - 2], OAK, { grain: 'z', cell: 24, seed: y })
  // A dark gap below the ceiling and at the feet of the cupboards.
  kit.box('Renk', [0, WIDE], [0, DEEP - 3], [ROOF - 2, ROOF], MATT, { shade: false })
  for (const x of [
    [SIDE, a - SIDE],
    [b + SIDE, WIDE - SIDE],
  ]) {
    kit.box('Renk', x, [DEEP - 8, DEEP - 6], [0, 6], MATT, { shade: false })
    kit.box('Renk', x, [DEEP - 6, DEEP - 3], [OPEN + 2.4, ROOF - 2], MATT, { cell: 90 })
    // Its lining, seen when the door stands open.
    plank(kit, x, [0.2, 1.4], [8, OPEN], OAK, { grain: 'z', cell: 20, seed: 4 })
    plank(kit, x, [0.2, DEEP - 3], [6, 8], OAK, { grain: 'y', cell: 20, seed: 5 })
    plank(kit, x, [0.2, DEEP - 4], [OPEN, OPEN + 2.4], OAK, { grain: 'y', cell: 20, seed: 6 })
  }
  // Doors up to the ceiling over the whole width.
  plank(kit, [a, b], [0, DEEP - 4], [OPEN, OPEN + 2.4], OAK, { seed: 2 })
  kit.box('Renk', [a, b], [DEEP - 6, DEEP - 3], [OPEN + 2.4, ROOF - 2], MATT, { cell: 90 })
  const mid = (a + b) / 2
  for (const [k, x] of [
    [SIDE, a - SIDE],
    [a - SIDE, mid],
    [mid, b + SIDE],
    [b + SIDE, WIDE - SIDE],
  ].entries())
    board(kit, x, DEEP - 2.4, [OPEN + 0.2, ROOF - 2.4], { tint: OAK, seed: 3 + k })
  // The top over the machines, green tiles behind it and two shelves.
  kit.box('Taş', [a, b], [0.9, DEEP - 0.2], [TOP - 4, TOP], STONE, {
    cell: 9,
    soft: 0.4,
    gloss: 0.06,
    scale: 0.0024,
    shade: false,
  })
  // Its front edge covers the doors and must not darken the machines behind them.
  kit.box('Taş', [a, b], [0.9, 74], [TOP - 4, TOP], STONE, { skip: '-x+x-y+y-z+z' })
  kit.box('Renk', [a, b], [0, 0.4], [0, TOP - 4], [60, 58, 54], { cell: 30, skip: '-y' })
  kit.at([a, 0, 0], UP, () => tiles(kit, [0, b - a], [TOP, OPEN], { seed: 9 }))
  for (const z of SHELVES) plank(kit, [a, b], [0.9, 38], [z - 2.8, z], OAK, { cell: 12, seed: z })
  for (const z of [...SHELVES.map((v) => v - 2.9), OPEN - 0.1])
    strip(kit, [a + 3, b - 3], 34, z, lamps, {
      power: z > 200 ? 0.16 : 0.12,
      step: 32,
      tone: LED,
      beam: 0.6,
    })
  // A slim filler between the machines and beside them.
  for (const x of [
    [a, a + 3],
    [mid - 2, mid + 2],
    [b - 3, b],
  ])
    plank(kit, x, [60, 71], [0, TOP - 4], OAK, { grain: 'z', seed: 7 })
}

function goods(kit) {
  const [a, b] = BAY,
    [one, two] = SHELVES
  // On the top: what each wash needs, and a basket for what comes out of the dryer.
  can(kit, [a + 14, 22, TOP], [9, 5.4, 28], SKY, WHITE, SKY)
  can(kit, [a + 35, 22, TOP], [9, 5.4, 26], SAGE, WHITE, SAGE)
  bottle(kit, [a + 51, 20, TOP], 4, 24, paint(206, 150, 168), { cap: WHITE })
  // Glass jars for tabs and powder.
  for (const [k, [x, tint]] of [
    [a + 62, [SKY, SUN]],
    [a + 74, [WHITE, WHITE]],
  ].entries())
    kit.at([x, 20, TOP], UP, () => {
      const r = random(5 + k)
      kit.lathe(
        'Cam',
        [
          [0, 0.2],
          [5, 0.2],
          [5.2, 0.6],
          [5.2, 13],
          [4.6, 14],
        ],
        [220, 232, 228],
        { around: 26, gloss: -0.9 },
      )
      if (k)
        kit.lathe(
          'Renk',
          [
            [0, 0.4],
            [4.8, 0.4],
            [4.9, 9],
            [0, 10],
          ],
          WHITE,
          { around: 22 },
        )
      else
        for (let n = 0; n < 26; n++) {
          const q = r() * 6.28,
            s = 3.4 * Math.sqrt(r())
          kit.turn([s * Math.cos(q), s * Math.sin(q), 0.6 + Math.floor(n / 5) * 1.9], r() * 90, () =>
            kit.box('Renk', [-1.5, 1.5], [-1.2, 1.2], [0, 1.6], tint[n % 2], { soft: 0.4, ...slim }),
          )
        }
      kit.rod('Meşe', [0, 0, 13.8], [0, 0, 16], 5, OAK, { around: 26 })
    })
  basket(kit, [b - 25, 34, TOP], 19, 21)
  for (const [k, [x, y, tint]] of [
    [-6, -5, CHALK],
    [6, 4, SAGE],
    [-4, 7, SAND],
  ].entries())
    kit.turn([b - 25 + x, 34 + y, TOP + 17 + k], 24 * k - 20, () =>
      kit.box('Döşemelik', [-10, 10], [-7, 7], [0, 6], tint, { soft: 2.4, cell: 5, scale: 0.045 }),
    )
  // First shelf: a pail with bottles and gloves, sprays in a row, sponges, then hand towels.
  kit.at([a + 17, 20, one], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [9.6, 0],
        [12.4, 19],
        [13.2, 19.4],
        [13.2, 20.4],
        [12, 20.4],
        [9.4, 1],
        [0, 1],
      ],
      SAGE,
      { around: 34, gloss: 0.05 },
    )
    kit.tube(
      'Renk',
      Array.from({ length: 13 }, (_, k) => {
        const q = (k / 12) * Math.PI
        return [12.9 * Math.cos(q), 5 * Math.sin(q), 18.6 + 5.4 * Math.sin(q)]
      }),
      0.4,
      STEEL,
      { around: 6, gloss: 0.1 },
    )
    cloth(kit, [-6, 5], 14, [7, 21], SUN)
  })
  spray(kit, [a + 14, 16, one + 6], CLAY, 17)
  spray(kit, [a + 22, 18, one + 6], SKY, 17)
  for (const [k, tint] of [SKY, SUN, paint(126, 178, 120)].entries())
    spray(kit, [a + 39 + k * 9.4, 22, one], tint)
  for (const [k, tint] of [SUN, paint(126, 178, 120), CLAY].entries())
    kit.box('Renk', [a + 66, a + 76], [16, 23.4], [one + k * 3.5, one + 3.3 + k * 3.5], tint, {
      soft: 0.7,
      cell: 5,
      shade: false,
    })
  for (let k = 0; k < 3; k++) roll(kit, [a + 87 + k * 15.2, 7, one], 7.1, 27, [CHALK, SAGE, SAND][k])
  for (let k = 0; k < 2; k++) roll(kit, [a + 94.6 + k * 15.2, 7, one + 12.6], 7.1, 27, [SAND, CHALK][k])
  // Second shelf: bath towels in piles and a basket with the small ones.
  for (const [x, tints] of [
    [a + 18, [CHALK, CHALK, SAGE, SAGE, CHALK, SAND]],
    [a + 50, [SAND, SAND, CHALK, CHALK, SAGE]],
    [a + 82, [SAGE, CHALK, CHALK, SAND, SAND, CHALK]],
  ])
    stack(kit, [x, 5, two], [28, 31, 5.8], tints)
  basket(kit, [b - 18, 20, two], 13.6, 21)
  for (const [k, tint] of [CHALK, SAGE, SAND].entries())
    roll(kit, [b - 25 + k * 7.4, 10, two + 17], 3.7, 20, tint)
}

// The tall cupboards. On the left what cleans the floor, on the right what irons.
const TALL = [
  [SIDE, BAY[0] - SIDE],
  [BAY[1] + SIDE, WIDE - SIDE],
]
// A shelf across a tall cupboard with a light below its front edge.
function rack(kit, [x0, x1], z, lamps, power) {
  plank(kit, [x0, x1], [1.4, 64], [z - 2.4, z], OAK, { cell: 12, seed: z })
  strip(kit, [x0 + 2, x1 - 2], 60, z - 2.5, lamps, { power, step: 32, tone: LED, beam: 0.6 })
}
function broom(kit, [x, y]) {
  kit.rod('Meşe', [x, y, 24], [x, y, 166], 1.2, [170, 122, 74], { around: 12 })
  kit.rod('Renk', [x, y, 160], [x, y, 172], 1.45, SAGE, { around: 12, gloss: 0.04 })
  kit.rod('Renk', [x, y, 20], [x, y, 30], 1.9, SAGE, { around: 14, gloss: 0.04 })
  kit.box('Renk', [x - 2.4, x + 2.4], [y - 13, y + 13], [17, 21], SAGE, { soft: 0.8, gloss: 0.04 })
  // Bristles spread toward the floor.
  for (let k = 0; k < 24; k++)
    for (const side of [-1, 0, 1]) {
      const at = y - 12 + (k + 0.5) * 1
      kit.rod(
        'Renk',
        [x + side * 1.4, at, 17.4],
        [x + side * 2.3, at + (at - y) * 0.12, 8.2],
        0.5,
        k % 2 ? CHALK : SAND,
        { around: 5 },
      )
    }
}
// A cordless one on its dock at the back of the cupboard.
function vacuum(kit, [x, y]) {
  const DARK = paint(74, 76, 82),
    PALE = paint(214, 212, 206)
  kit.box('Renk', [x - 10.5, x + 10.5], [y - 5, y + 6], [8, 12.4], DARK, { soft: 1.4, gloss: 0.06 })
  kit.box('Renk', [x - 10.2, x + 10.2], [y + 5.4, y + 6.3], [8.4, 10], CLAY, slim)
  kit.rod('Renk', [x, y, 11], [x, y, 19], 2.4, DARK, { around: 18, gloss: 0.06 })
  kit.rod('Renk', [x, y, 18], [x, y, 92], 1.7, CLAY, { around: 18, gloss: 0.12 })
  // Cup, motor and grip.
  kit.rod('Renk', [x, y, 90], [x, y, 97], 2.6, DARK, { around: 18, gloss: 0.06 })
  kit.at([x, y, 0], UP, () =>
    kit.lathe(
      'Renk',
      [
        [0, 96],
        [5.2, 96],
        [5.8, 97],
        [5.8, 112],
        [5.8, 112],
        [6.6, 113],
        [6.6, 121],
        [5.6, 124],
        [0, 124.6],
      ],
      (k) => (k < 4 ? PALE : DARK),
      { around: 30, gloss: 0.08 },
    ),
  )
  kit.tube(
    'Renk',
    [
      [x, y + 4, 121],
      [x, y + 12, 124],
      [x, y + 15, 117],
      [x, y + 12, 106],
      [x, y + 5, 103],
    ],
    1.6,
    DARK,
    { around: 12, gloss: 0.05 },
  )
}
function floors(kit, x, lamps) {
  const [x0] = x
  broom(kit, [x0 + 6, 50])
  vacuum(kit, [x0 + 22.5, 44])
  // Dustpan on a hook at the back.
  kit.at([x0 + 22, 2.4, 160], OUT, () => {
    kit.prism('Renk', plateOf(10, 8.5, 1.4, 4), [0, 1], SUN, { gloss: 0.04, backs: false })
    kit.box('Renk', [-1.6, 1.6], [8, 19], [0.2, 1.8], SUN, { soft: 0.5, ...slim })
  })
  rack(kit, x, 194, lamps, 0.14)
  // Paper rolls and the bags for the vacuum cleaner.
  for (let k = 0; k < 6; k++)
    kit.at([x0 + 7 + (k % 2) * 11.4, 42 + (k >> 2) * 11, 194 + ((k >> 1) % 2) * 10.2], UP, () =>
      kit.lathe(
        'Renk',
        [
          [1.9, 0.2],
          [5.3, 0.2],
          [5.5, 0.6],
          [5.5, 9.6],
          [5.3, 10],
          [1.9, 10],
          [1.9, 10],
          [1.9, 4],
        ],
        (n) => (n < 6 ? WHITE : [90, 72, 52]),
        { around: 24 },
      ),
    )
  kit.box('Renk', [x0 + 25, x0 + 33.6], [34, 56], [194, 210], SKY, { soft: 0.4, ...slim })
  kit.box('Renk', [x0 + 26.4, x0 + 32.2], [56, 56.1], [198, 206], WHITE, slim)
}
function iron(kit, at) {
  kit.at(at, UP, () => {
    // Seen from above: a flat iron with its point to the front.
    const sole = (k) => [
      ...Array.from({ length: 13 }, (_, n) => {
        const q = (n / 12) * Math.PI
        return [5.6 * k * Math.cos(q), 6 * k + 9.4 * k * Math.sin(q) ** 0.8]
      }),
      [-5.6 * k, -9 * k],
      [5.6 * k, -9 * k],
    ]
    kit.prism('Renk', sole(1), [0, 1], STEEL, { gloss: 0.2, backs: false })
    kit.prism('Renk', sole(0.95), [1, 4.4], WHITE, { gloss: 0.05, backs: false })
    kit.prism('Renk', sole(0.8), [4.4, 6.6], SAGE, { gloss: 0.05, backs: false })
    kit.tube(
      'Renk',
      [
        [0, 9.4, 6],
        [0, 8, 11.4],
        [0, 0, 12.6],
        [0, -5.6, 11.6],
        [0, -6.4, 6],
      ],
      1.5,
      COAL,
      { around: 12, gloss: 0.05 },
    )
  })
}
function ironing(kit, x, lamps) {
  const mid = (x[0] + x[1]) / 2
  // The board stands folded against the back, its legs behind it.
  kit.at([mid, 46, 8.2], OUT, () => {
    const half = 15.4,
      top = 128,
      nose = Array.from({ length: 21 }, (_, k) => {
        const q = (k / 20) * Math.PI
        return [half * Math.cos(q), top - 27 + 27 * Math.sin(q)]
      }),
      outline = [[-half, 9], [half, 9], ...nose]
    kit.prism('Renk', outline, [0, 1], STEEL, { backs: false })
    // The cover is drawn in rows, so the light of the shelf above falls off down the board.
    const width = (v) =>
      v < top - 27 ? half : half * Math.sqrt(Math.max(0, 1 - ((v - top + 27) / 27) ** 2))
    kit.skin(
      'Döşemelik',
      Array.from({ length: 40 }, (_, a) => {
        const v = 9 + ((top - 9) * a) / 39,
          w = width(v) + 0.3
        return Array.from({ length: 13 }, (_, b) => {
          const u = (b / 12) * 2 - 1
          return [w * u, v, 1 + 1.7 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 7))]
        })
      }),
      (a, b) => (b % 4 < 2 ? SAGE : CHALK),
      { out: () => [0, 0, 1], uv: (p) => [p[1] * 0.045, p[0] * 0.045] },
    )
    for (const s of [-1, 1])
      kit.rod('Renk', [s * 9, 0.6, -2], [s * 9, 100, -2], 1.1, STEEL, { around: 10, gloss: 0.1 })
    for (const s of [-1, 1])
      kit.rod('Renk', [s * 11, 0.4, -2], [s * 7, 0.4, -2], 1.6, COAL, { around: 10 })
  })
  rack(kit, x, 152, lamps, 0.14)
  iron(kit, [x[0] + 9, 40, 152])
  spray(kit, [x[0] + 22, 46, 152], SKY, 17)
  bottle(kit, [x[0] + 30, 44, 152], 3.2, 20, paint(206, 150, 168), { cap: WHITE })
  rack(kit, x, 194, lamps, 0.12)
  stack(kit, [mid, 20, 194], [31, 38, 5.6], [CHALK, SAND, SAGE, CHALK, SAND])
}
// Each door turns at its outer end and its handle is next to the middle. The hinge is the origin of
// a node of its own, given here in plan centimetres. src/gates.ts turns it. The doors of the
// machines carry their piece of the dark foot along.
const MIDDLE = (BAY[0] + BAY[1]) / 2
export const doors = [
  { name: 'kapi-dolap-sol', x: TALL[0], hinge: 3.6, pull: TALL[0][1] - 5 },
  { name: 'kapi-camasir', x: [BAY[0], MIDDLE], hinge: BAY[0] + 2.6, pull: MIDDLE - 5, low: true },
  { name: 'kapi-kurutma', x: [MIDDLE, BAY[1]], hinge: BAY[1] - 2.6, pull: MIDDLE + 5, low: true },
  { name: 'kapi-dolap-sag', x: TALL[1], hinge: WIDE - 3.6, pull: TALL[1][0] + 5 },
].map(({ name, x, hinge, pull, low }, k) => ({
  name,
  at: [WALL[0] + DEEP - 1.4, WALL[1] - hinge],
  draw: (kit) =>
    facingWall(kit, 'west', WALL, () => {
      const z1 = low ? TOP - 4.2 : OPEN - 0.2
      board(kit, x, DEEP - 2.4, [8, z1], {
        tint: OAK,
        // With these the picture of the oak ends on none of the four.
        seed: [1, 9, 3, 4][k],
        skip: low ? '-y' : '',
        pull: { x: pull, z: low ? 68 : 112, long: low ? 28 : 46 },
      })
      if (low) {
        // Closed, the machine stands right behind it, so its back would come out black.
        kit.box(
          'Meşe',
          [x[0] + 0.5, x[1] - 0.5],
          [DEEP - 2.4, DEEP - 2.3],
          [8.5, z1 - 0.5],
          OAK.map((v) => v * 0.8),
          { skip: '+y-x+x-z+z', shade: false, gloss: -1, offset: [0.1, (k - 1) * 0.3] },
        )
        kit.box('Renk', [x[0] + 0.4, x[1] - 0.4], [DEEP - 3.6, DEEP - 2.5], [0.8, 10], MATT, {
          shade: false,
        })
      }
      const side = hinge + (k < 2 ? 3 : -3)
      for (const z of low ? [20, 76] : [22, 120, 216])
        kit.box('Renk', [side - 2.4, side + 2.4], [DEEP - 2.8, DEEP - 2.1], [z - 2, z + 2], STEEL, slim)
    }),
}))

export function laundry(kit, lamps) {
  const [a, b] = BAY
  facingWall(kit, 'west', WALL, () => {
    carcass(kit, lamps)
    machine(kit, a + 34, { clothes: [SKY, CHALK, CLAY, SAGE, SUN], seed: 4 })
    machine(kit, b - 34, { dryer: true, clothes: [CHALK, SAND, SKY, CHALK], seed: 6 })
    goods(kit)
    floors(kit, TALL[0], lamps)
    ironing(kit, TALL[1], lamps)
  })
}
