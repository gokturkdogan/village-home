// The dressing room between bedroom and bath: a cupboard with doors of smoked glass on the left,
// an open one on the right, shelves for shoes and bags, a table to sit at with a lit mirror and an
// island with a glass top for watches and jewellery. Sizes are plan centimetres, z counts from
// the floor.
import { circle } from './avlu-kati.mjs'
import { GLOW, strip } from './ev-esya.mjs'
import { basket, shoes } from './ev-giris.mjs'
import { block } from './ev-wc.mjs'
import {
  BOUCLE,
  CARAMEL,
  CHALK,
  INK,
  LED,
  LINEN,
  MATT,
  MOSS,
  NATURAL,
  OUT,
  SAND,
  SHINE,
  SMOKED,
  STONE,
  UP,
  facingWall,
  folded,
  foot,
  hang,
  mirror,
  plateOf,
  portal,
  ribs,
  spot,
} from './ev-ebeveyn-ortak.mjs'

const FLOOR = 306,
  ROOF = 284,
  // Cupboards end here, a plain board closes them up to the ceiling.
  TOP = 256,
  BRASS = [118, 78, 30],
  WHITE = [186, 178, 166],
  GREY = [92, 88, 84],
  BLUE = [40, 52, 72],
  WINE = [66, 18, 20],
  slim = { shade: false, gloss: 0.05 }

const shelf = (kit, [x0, x1], [y0, y1], z, tint = SMOKED) =>
  kit.box('Meşe', [x0, x1], [y0, y1], [z - 2, z], tint, { grain: 'x', cell: 20, soft: 0.2 })
// The body of a cupboard between the uprights `xs`.
function body(kit, xs, deep) {
  const [a, b] = [xs[0], xs.at(-1)],
    board = { cell: 34, scale: 0.0036 }
  kit.box('Renk', [a + 1, b - 1], [0, deep - 5], [0, 8], MATT, { cell: 60, shade: false })
  kit.box(
    'Meşe',
    [a, b],
    [0, 1.4],
    [8, TOP],
    SMOKED.map((v) => v * 0.9),
    { ...board, skip: '-y' },
  )
  kit.box('Meşe', [a, b], [0, deep], [8, 10.4], SMOKED, { grain: 'x', cell: 24 })
  kit.box('Meşe', [a, b], [0, deep], [TOP - 2.4, TOP], SMOKED, { grain: 'x', cell: 24 })
  kit.box('Meşe', [a, b], [0, deep], [TOP + 0.4, ROOF], SMOKED, { grain: 'x', cell: 40, skip: '+z' })
  kit.box('Renk', [a, b], [0, deep - 0.6], [TOP, TOP + 0.4], MATT, { shade: false })
  for (const x of xs) kit.box('Meşe', [x - 1.1, x + 1.1], [0, deep], [8, TOP], SMOKED, board)
}
// Light runs down both sides of a bay behind its uprights.
function lit(kit, [x0, x1], y, [z0, z1], lamps, power = 0.13) {
  for (const x of [
    [x0, x0 + 0.5],
    [x1 - 0.5, x1],
  ])
    kit.box('Renk', x, [y - 1.6, y - 0.4], [z0, z1], GLOW, { gloss: -1, shade: false })
  const n = Math.max(1, Math.round((z1 - z0) / 75))
  for (let k = 0; k < n; k++)
    lamps.push({
      at: kit.place([(x0 + x1) / 2, y + 2, z0 + ((k + 0.5) * (z1 - z0)) / n]),
      tone: LED,
      power,
      dir: kit.aim([0, -1, 0]),
      beam: 0.5,
    })
}
function drawers(kit, [x0, x1], [y0, y1], [z0, z1], count, tint = SMOKED) {
  const h = (z1 - z0) / count
  kit.box(
    'Meşe',
    [x0, x1],
    [y0, y1 - 2],
    [z0, z1],
    tint.map((v) => v * 0.8),
    { cell: 30, grain: 'x' },
  )
  for (let k = 0; k < count; k++) {
    const z = z0 + k * h
    kit.box(
      'Meşe',
      [x0 + 0.25, x1 - 0.25],
      [y1 - 2, y1],
      [z + 0.25, z + h - 0.25],
      tint.map((v) => v * (1.06 + 0.05 * (k % 2))),
      {
        grain: 'x',
        cell: 16,
        soft: 0.25,
        gloss: 0.02,
        shade: false,
      },
    )
    kit.box(
      'Renk',
      [(x0 + x1) / 2 - 8, (x0 + x1) / 2 + 8],
      [y1, y1 + 1.4],
      [z + h - 3, z + h - 2.1],
      BRASS,
      slim,
    )
  }
}

function bag(kit, [x, y, z], [w, d, h], tint, turn = 0) {
  kit.turn([x, y, z], turn, () => {
    const dark = tint.map((v) => v * 0.72)
    kit.box('Renk', [-w, w], [-d, d], [0.4, h], tint, { soft: 1.6, cell: 8, gloss: 0.04 })
    kit.box(
      'Renk',
      [-w - 0.2, w + 0.2],
      [-d - 0.2, d + 0.7],
      [h * 0.56, h + 0.5],
      tint.map((v) => v * 1.12),
      {
        soft: 1.2,
        cell: 8,
        gloss: 0.05,
        shade: false,
      },
    )
    kit.box('Renk', [-1.9, 1.9], [d + 0.6, d + 1.3], [h * 0.5, h * 0.64], BRASS, {
      ...slim,
      soft: 0.3,
      gloss: 0.16,
    })
    kit.tube(
      'Renk',
      Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * Math.PI
        return [w * 0.56 * Math.cos(a), 0, h - 0.4 + h * 0.62 * Math.sin(a)]
      }),
      0.62,
      dark,
      { around: 8, gloss: 0.05 },
    )
    for (const s of [-1, 1])
      kit.box('Renk', [s * w * 0.56 - 0.9, s * w * 0.56 + 0.9], [-0.9, 0.9], [h, h + 1.6], BRASS, {
        ...slim,
        gloss: 0.16,
      })
  })
}
function hat(kit, at, tint) {
  kit.at(at, UP, () => {
    kit.lathe(
      'Yün',
      [
        [0, 0.2],
        [14, 0],
        [16.4, 1.2],
        [16.4, 1.7],
        [14, 0.7],
        [8.8, 1.2],
        [8.4, 8],
        [7, 10.6],
        [3.6, 10.2],
        [0, 9],
      ],
      tint,
      { around: 36, uv: (p) => [p[0] * 0.02, p[1] * 0.02] },
    )
    kit.lathe(
      'Renk',
      [
        [9, 1.3],
        [8.8, 4],
      ],
      MATT,
      { around: 36 },
    )
  })
}
function boxes(kit, [x, y, z], sizes) {
  let at = z
  for (const [w, d, h, tint] of sizes) {
    kit.box('Renk', [x - w, x + w], [y - d, y + d], [at, at + h - 2.6], tint, { cell: 20, soft: 0.2 })
    kit.box(
      'Renk',
      [x - w - 0.3, x + w + 0.3],
      [y - d - 0.3, y + d + 0.3],
      [at + h - 2.6, at + h],
      tint.map((v) => v * 1.1),
      {
        cell: 20,
        soft: 0.2,
        shade: false,
      },
    )
    kit.box(
      'Renk',
      [x - 3, x + 3],
      [y + d + 0.2, y + d + 0.5],
      [at + h * 0.3, at + h * 0.3 + 2.6],
      CHALK,
      { shade: false },
    )
    at += h
  }
}
const KNITS = [CHALK, SAND, [70, 62, 52], MOSS.map((v) => v * 1.4), CARAMEL, LINEN]

// Behind smoked glass on the left: his side.
function closed(kit, lamps) {
  facingWall(kit, 'west', [673, 632], () => {
    const deep = 56,
      xs = [1.2, 59.6, 118, 176.4, 234.8],
      bay = (k) => [xs[k] + 1.1, xs[k + 1] - 1.1]
    body(kit, xs, deep)
    for (let k = 0; k < 4; k++) lit(kit, bay(k), deep - 1, [12, TOP - 4], lamps, 0.15)
    // Coats over shoes.
    hang(kit, bay(0), 28, 238, {
      long: 116,
      wide: 46,
      thick: 2.6,
      gap: 7.4,
      tints: [INK, CARAMEL, GREY, [28, 26, 24]],
      seed: 3,
    })
    shelf(kit, bay(0), [1.4, deep - 4], 46)
    for (const [k, tint] of [CARAMEL, MATT.map((v) => v * 3)].entries())
      shoes(kit, [18 + k * 25, 30, 10.4], tint)
    for (const [k, tint] of [[46, 22, 10], SAND].entries()) shoes(kit, [18 + k * 25, 30, 46], tint)
    // Shirts over trousers.
    hang(kit, bay(1), 28, 238, { long: 74, tints: [WHITE, [150, 160, 172], WHITE, BLUE], seed: 5 })
    shelf(kit, bay(1), [1.4, deep - 4], 140)
    hang(kit, bay(1), 28, 128, {
      long: 84,
      wide: 26,
      thick: 1.6,
      gap: 5,
      tints: [GREY, BLUE, [58, 48, 36], INK],
      seed: 6,
      flare: 0,
    })
    // Knitwear over drawers.
    for (const z of [82, 124, 166, 208]) shelf(kit, bay(2), [1.4, deep - 4], z)
    drawers(kit, bay(2), [1.4, deep - 3], [10.4, 80], 4)
    for (const [n, z] of [82, 124, 166].entries())
      for (const s of [-1, 1])
        folded(
          kit,
          [147.2 + s * 13.6, 28, z],
          4 + ((n + (s > 0 ? 1 : 0)) % 3),
          KNITS,
          3 * n + s + 2,
          [24, 32, 4.6],
        )
    hat(kit, [147, 28, 208], [58, 50, 42])
    // Jackets, a case below them.
    hang(kit, bay(3), 28, 238, {
      long: 82,
      wide: 47,
      thick: 3,
      gap: 8,
      tints: [INK, GREY, [44, 40, 34], BLUE],
      seed: 9,
      flare: 0.02,
    })
    shelf(kit, bay(3), [1.4, deep - 4], 124)
    drawers(kit, bay(3), [1.4, deep - 3], [10.4, 54], 2)
    bag(kit, [205.6, 28, 54], [22, 11, 32], CARAMEL)
    // One door for each bay: a frame like a line and a sheet of smoked glass.
    for (let k = 0; k < 4; k++) {
      const [a, b] = [xs[k] - (k ? 0 : 1.1) + 0.2, xs[k + 1] + (k === 3 ? 1.1 : 0) - 0.2]
      for (const x of [
        [a, a + 1.5],
        [b - 1.5, b],
      ])
        kit.box('Renk', x, [deep + 0.2, deep + 2], [8.4, TOP - 0.2], MATT, slim)
      for (const z of [
        [8.4, 9.9],
        [TOP - 1.7, TOP - 0.2],
      ])
        kit.box('Renk', [a + 1.5, b - 1.5], [deep + 0.2, deep + 2], z, MATT, slim)
      for (const y of [deep + 0.7, deep + 1.5])
        kit.face(
          'Cam',
          [
            [a + 1.5, y, 9.9],
            [b - 1.5, y, 9.9],
            [b - 1.5, y, TOP - 1.7],
            [a + 1.5, y, TOP - 1.7],
          ],
          [0, 1, 0],
          [16, 13, 11],
          { gloss: -1 },
        )
      const x = k % 2 ? a + 0.75 : b - 0.75
      kit.box('Renk', [x - 0.6, x + 0.6], [deep + 2, deep + 4], [96, 136], BRASS, {
        ...slim,
        gloss: 0.14,
      })
    }
  })
}
// Open on the right: her side.
function open(kit, lamps) {
  facingWall(kit, 'east', [1086, 313], () => {
    const deep = 56,
      xs = [35.2, 91.6, 148, 204.4, 260.8, 317.6],
      bay = (k) => [xs[k] + 1.1, xs[k + 1] - 1.1],
      middle = (k) => (xs[k] + xs[k + 1]) / 2
    // The corner behind the shelves of shoes.
    kit.box('Meşe', [0, 34], [0, deep], [0, ROOF], SMOKED, { cell: 60, scale: 0.0034, skip: '-y-z+z' })
    body(kit, xs, deep)
    for (let k = 0; k < 5; k++) lit(kit, bay(k), deep - 1, [12, TOP - 4], lamps, 0.12)
    // Long dresses.
    hang(kit, bay(0), 28, 238, {
      long: 146,
      wide: 38,
      thick: 2.2,
      gap: 6.4,
      flare: 0.2,
      tints: [MOSS.map((v) => v * 1.5), INK, WINE, [150, 122, 92], CHALK],
      seed: 21,
    })
    shelf(kit, bay(0), [1.4, deep - 2], 40)
    for (const [k, tint] of [[126, 84, 52], MATT.map((v) => v * 3)].entries())
      shoes(kit, [middle(0) - 12 + k * 24, 30, 10.4], tint)
    boxes(
      kit,
      [middle(0), 28, 40],
      [
        [20, 16, 13, SAND],
        [16, 14, 11, [150, 134, 112]],
      ],
    )
    // Blouses over skirts.
    hang(kit, bay(1), 28, 238, {
      long: 70,
      wide: 40,
      tints: [CHALK, [168, 132, 112], WHITE, SAND, INK],
      seed: 23,
    })
    shelf(kit, bay(1), [1.4, deep - 2], 146)
    hang(kit, bay(1), 28, 134, {
      long: 72,
      wide: 30,
      thick: 2,
      flare: 0.22,
      tints: [CARAMEL, GREY, MOSS.map((v) => v * 1.4), CHALK],
      seed: 24,
    })
    drawers(kit, bay(1), [1.4, deep - 2], [10.4, 44], 1)
    // Bags stand in the middle, each in its own light.
    for (const z of [88, 130, 172, 214]) shelf(kit, bay(2), [1.4, deep - 2], z)
    drawers(kit, bay(2), [1.4, deep - 2], [10.4, 86], 4)
    bag(kit, [middle(2) - 11, 30, 88], [11, 6, 17], CARAMEL, 6)
    bag(kit, [middle(2) + 14, 28, 88], [8, 5, 13], INK, -8)
    bag(kit, [middle(2), 28, 130], [16, 7, 21], [150, 130, 104], 3)
    bag(kit, [middle(2) - 12, 30, 172], [9.4, 5, 15], WINE, 8)
    bag(
      kit,
      [middle(2) + 12, 30, 172],
      [9.4, 5, 15],
      MOSS.map((v) => v * 1.3),
      -4,
    )
    hat(kit, [middle(2), 28, 214], [150, 122, 84])
    // Knitwear.
    for (const z of [52, 92, 132, 172, 212]) shelf(kit, bay(3), [1.4, deep - 2], z)
    for (const [n, z] of [52, 92, 132, 172].entries())
      for (const s of [-1, 1])
        folded(
          kit,
          [middle(3) + s * 13.4, 29, z],
          3 + ((2 * n + (s > 0 ? 1 : 0)) % 4),
          [CHALK, [150, 108, 92], LINEN, SAND, [104, 96, 88], WHITE],
          5 * n + s + 3,
          [24, 32, 4.4],
        )
    for (const s of [-1, 1]) basket(kit, [middle(3) + s * 13.4, 30, 10.4], 11.4, 24)
    boxes(
      kit,
      [middle(3), 28, 212],
      [
        [22, 16, 15, [92, 82, 70]],
        [18, 14, 11, SAND],
      ],
    )
    // Jackets and coats.
    hang(kit, bay(4), 28, 238, {
      long: 104,
      wide: 42,
      thick: 2.8,
      gap: 7.6,
      flare: 0.05,
      tints: [[150, 118, 84], CHALK, INK, CARAMEL, GREY],
      seed: 27,
    })
    shelf(kit, bay(4), [1.4, deep - 2], 92)
    drawers(kit, bay(4), [1.4, deep - 2], [10.4, 54], 2)
    bag(kit, [middle(4), 28, 54], [18, 9, 17], [70, 58, 46], 4)
  })
}
// Shoes and bags on lit shelves beside the door.
function display(kit, lamps) {
  facingWall(kit, 'rear', [716, 313], () => {
    const [x0, x1] = [147, 309],
      deep = 32,
      mid = (x0 + x1) / 2,
      levels = [10.4, 44, 78, 112, 146, 180, 214]
    body(kit, [x0 + 1.1, mid, x1 - 1.1], deep)
    for (const z of levels.slice(1))
      for (const [a, b] of [
        [x0 + 2.2, mid - 1.1],
        [mid + 1.1, x1 - 2.2],
      ]) {
        shelf(kit, [a, b], [1.4, deep - 1], z, NATURAL)
        strip(kit, [a + 1, b - 1], 3, z - 2.05, lamps, { power: 0.075, step: 80, beam: 0.6 })
      }
    const tints = [
      CARAMEL,
      INK,
      CHALK,
      WINE,
      [60, 40, 24],
      SAND,
      MATT.map((v) => v * 3),
      [128, 100, 72],
      MOSS,
    ]
    let n = 0
    for (const [k, z] of levels.entries())
      for (const [s, a] of [x0 + 2.2, mid + 1.1].entries()) {
        // Every now and then a bag instead of shoes.
        if ((k === 5 && s === 0) || (k === 3 && s === 1)) {
          bag(kit, [a + 21, 15, z], [13, 6, 15], tints[(n += 2) % 9], 4)
          bag(kit, [a + 56, 15, z], [11, 5.4, 13], tints[(n += 3) % 9], -5)
        } else if (k === 6) {
          if (s) hat(kit, [a + 22, 16, z], CHALK)
          else
            boxes(
              kit,
              [a + 24, 15, z],
              [
                [18, 12, 12, LINEN],
                [15, 11, 9, SAND],
              ],
            )
          boxes(kit, [a + 58, 15, z], [[14, 12, 18, [96, 84, 70]]])
        } else
          for (let q = 0; q < 3; q++)
            shoes(kit, [a + 13 + q * 26, 16, z], tints[(n = (n * 3 + 4 * q + 1) % 9)], 0)
      }
  })
}

// A bottle of scent.
const scent = (kit, [x, y, z], [w, h], tint, round) =>
  kit.at([x, y, z], UP, () => {
    if (round)
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [w, 0],
          [w, 0],
          [w, h],
          [w * 0.8, h + 0.6],
          [0, h + 0.6],
        ],
        tint,
        { around: 20, gloss: 0.16 },
      )
    else kit.box('Renk', [-w, w], [-w * 0.6, w * 0.6], [0, h], tint, { soft: 0.5, gloss: 0.16 })
    kit.rod('Renk', [0, 0, h], [0, 0, h + 1.4], w * 0.3, BRASS, { around: 12, gloss: 0.16 })
    kit.rod('Renk', [0, 0, h + 1.2], [0, 0, h + 4], w * 0.46, MATT, { around: 14, gloss: 0.08 })
  })
// A place to sit before a lit mirror.
function vanity(kit, lamps) {
  facingWall(kit, 'front', [1086, 632], () => {
    const [x0, x1] = [82, 202],
      mid = (x0 + x1) / 2
    ribs(kit, [59, 239], 0.8, [0, ROOF], { tint: [92, 58, 32] })
    kit.box('Meşe', [x0, x1], [2, 40], [63, 75], SMOKED, { grain: 'x', cell: 20, soft: 0.3 })
    for (const [a, b] of [
      [x0, mid],
      [mid, x1],
    ])
      kit.box(
        'Meşe',
        [a + 0.3, b - 0.3],
        [40, 42],
        [63.3, 74.8],
        SMOKED.map((v) => v * 1.14),
        { grain: 'x', cell: 14, soft: 0.25, gloss: 0.02, shade: false },
      )
    kit.box('Renk', [mid - 13, mid + 13], [42, 43], [74, 75], BRASS, { ...slim, gloss: 0.14 })
    kit.box('Taş', [x0 - 1, x1 + 1], [2, 44], [75, 78], STONE, { cell: 12, soft: 0.4, gloss: 0.06 })
    strip(kit, [x0 + 5, x1 - 5], 6, 62.9, lamps, { power: 0.1, step: 56 })
    // Two slim legs in front.
    for (const x of [x0 + 2, x1 - 2]) kit.box('Renk', [x - 1, x + 1], [38, 40], [0, 63], MATT, slim)
    kit.at([mid, 3, 142], OUT, () => {
      const r = 41
      kit.prism('Renk', circle(r - 4, 56), [0, 2], MATT, { backs: false })
      kit.lathe(
        'Renk',
        [
          [r - 5, 1.8],
          [r - 1.4, 1.8],
        ],
        SHINE,
        { around: 64, gloss: -1 },
      )
      kit.prism('Renk', circle(r, 64), [2.2, 3.2], MATT, { gloss: 0.04 })
      // A round mirror: the corners of a square sheet are as round as it is wide.
      mirror(kit, r - 0.8, r - 0.8, r - 0.8, [935, 520, FLOOR + 146], { z: 3.3 })
    })
    for (const [dx, dz] of [
      [-34, 0],
      [34, 0],
      [0, 32],
      [0, -32],
    ])
      lamps.push({ at: kit.place([mid + dx, 13, 142 + dz]), tone: LED, power: 0.11 })
    // A tray with scents, brushes in a cup and a box for rings.
    kit.prism(
      'Renk',
      plateOf(14, 7.4, 2).map(([a, b]) => [mid + 38 + a, 21 + b]),
      [78, 78.8],
      BRASS,
      { gloss: 0.12 },
    )
    scent(kit, [mid + 29, 19, 78.8], [2.6, 8], [168, 110, 60])
    scent(kit, [mid + 36.4, 23, 78.8], [2.3, 6], [150, 150, 146], true)
    scent(kit, [mid + 42, 18, 78.8], [2.8, 9.4], [60, 72, 66])
    scent(kit, [mid + 48, 23, 78.8], [2, 5.6], [150, 96, 84], true)
    kit.at([mid - 44, 18, 78], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [3.6, 0],
          [3.8, 9],
          [3.3, 9],
          [3.2, 2],
          [0, 2],
        ],
        CHALK,
        { around: 22, gloss: 0.05 },
      )
      for (const [a, b, h, tint] of [
        [-1.4, 0.6, 17, CARAMEL],
        [1.2, 1.2, 19, MATT],
        [0.5, -1.5, 16, SAND],
      ]) {
        kit.rod('Renk', [a * 0.4, b * 0.4, 2], [a * 1.6, b * 1.6, h - 3], 0.32, BRASS, {
          around: 8,
          gloss: 0.12,
        })
        kit.rod('Yün', [a * 1.6, b * 1.6, h - 3], [a * 1.75, b * 1.75, h], 0.8, tint, {
          around: 10,
          end: 1.3,
        })
      }
    })
    kit.box('Renk', [mid - 34, mid - 20], [12, 22], [78, 84], WINE, { soft: 0.6, gloss: 0.03 })
    kit.box('Renk', [mid - 28.2, mid - 25.8], [21.8, 22.6], [80.6, 82.4], BRASS, slim)
    // A round stool with a deep cushion, half below the table.
    kit.at([mid, 60, 0], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [16, 0],
          [16, 3],
          [0, 3],
        ],
        MATT,
        { around: 32, gloss: 0.06 },
      )
      kit.lathe(
        'Döşemelik',
        [
          [0, 3],
          [18, 3],
          [19.4, 5],
          [19.8, 24],
          [20.4, 26],
          [21, 33],
          [20, 38],
          [16, 41],
          [8, 42.4],
          [0, 42.6],
        ],
        BOUCLE,
        { around: 36, uv: (p, a, b) => [b * 3.4 * 0.03, (p[2] + a) * 0.03] },
      )
      block(kit, [-14, 14], [-14, 14], [3, 41])
    })
  })
}

// Drawers on both long sides and a case of glass on top.
function island(kit, lamps) {
  const [x0, x1, y0, y1] = [862, 942, 428, 538],
    [w, d] = [(x1 - x0) / 2, (y1 - y0) / 2]
  kit.at([(x0 + x1) / 2, (y0 + y1) / 2, 0], UP, () => {
    kit.box('Renk', [-w + 5, w - 5], [-d + 5, d - 5], [0, 7], MATT, { cell: 60 })
    kit.box('Meşe', [-w + 2, w - 2], [-d + 2, d - 2], [7, 82], SMOKED, { cell: 40, grain: 'x' })
    for (const turn of [90, -90])
      kit.turn([0, 0, 0], turn, () => {
        // Now x runs along the long side and y comes out of it.
        for (const [a, b] of [
          [-d + 2, -0.2],
          [0.2, d - 2],
        ])
          for (const [k, [p, q]] of [
            [7.2, 34],
            [34.4, 59],
            [59.4, 81.8],
          ].entries()) {
            kit.box(
              'Meşe',
              [a, b],
              [w - 2, w],
              [p, q],
              SMOKED.map((v) => v * (1.08 + 0.05 * (k % 2))),
              { grain: 'x', cell: 18, soft: 0.25, gloss: 0.02, shade: false },
            )
            kit.box(
              'Renk',
              [(a + b) / 2 - 9, (a + b) / 2 + 9],
              [w, w + 1.5],
              [q - 3.2, q - 2.2],
              BRASS,
              { ...slim, gloss: 0.14 },
            )
          }
      })
    for (const turn of [0, 180])
      kit.turn([0, 0, 0], turn, () => ribs(kit, [-w + 0.4, w - 0.4], d - 2, [7, 82], { wide: 3.3 }))
    strip(kit, [-w + 7, w - 7], -d + 4, 6.9, lamps, { power: 0.07, step: 80, beam: 0.6 })
    strip(kit, [-w + 7, w - 7], d - 5, 6.9, lamps, { power: 0.07, step: 80, beam: 0.6 })
    // The rim of stone around a tray of felt.
    const inner = [-w + 9, w - 9, -d + 12, d - 12]
    kit.prism('Taş', plateOf(w + 1, d + 1, 1.4, 3), [82, 92], STONE, {
      gloss: 0.06,
      holes: [
        [
          [inner[0], inner[2]],
          [inner[1], inner[2]],
          [inner[1], inner[3]],
          [inner[0], inner[3]],
        ],
      ],
    })
    block(kit, [-w, w], [-d, d], [82, 85])
    kit.box('Yün', [inner[0], inner[1]], [inner[2], inner[3]], [84, 85], [56, 50, 44], {
      cell: 12,
      shade: false,
      skip: '-z',
      scale: 0.03,
    })
    const wall = { shade: false }
    for (const y of [-14.4, 14.4])
      kit.box('Meşe', inner.slice(0, 2), [y - 0.5, y + 0.5], [85, 90], NATURAL, { ...wall, grain: 'x' })
    kit.box('Meşe', [-0.5, 0.5], inner.slice(2), [85, 89.9], NATURAL, { ...wall, grain: 'y' })
    // Watches on their cushions.
    const watch = (x, y, tint, band) =>
      kit.at([x, y, 85], UP, () => {
        kit.box('Renk', [-3.2, 3.2], [-4.4, 4.4], [0, 3.4], [104, 94, 82], { soft: 1.2, shade: false })
        kit.box('Renk', [-1.1, 1.1], [-4.8, 4.8], [0.4, 3.8], band, {
          soft: 0.9,
          shade: false,
          gloss: 0.03,
        })
        kit.prism('Renk', circle(2.1, 24), [3.4, 4.3], tint, { gloss: 0.18 })
        kit.prism('Renk', circle(1.7, 24), [4.3, 4.34], CHALK, { backs: false })
        kit.box('Renk', [-0.1, 0.1], [0, 1.3], [4.34, 4.4], MATT, { shade: false })
        kit.box('Renk', [0, 0.9], [-0.1, 0.1], [4.34, 4.4], MATT, { shade: false })
      })
    for (const [k, [tint, band]] of [
      [BRASS, CARAMEL],
      [[128, 126, 122], INK],
      [MATT, MATT],
      [BRASS, [46, 22, 10]],
      [
        [128, 126, 122],
        [128, 126, 122],
      ],
      [BRASS, MOSS],
    ].entries())
      watch(-24.4 + (k % 3) * 9.2, k < 3 ? 21.6 : 34, tint, band)
    // Rolled ties and belts.
    for (let k = 0; k < 8; k++)
      kit.at([-25.4 + (k % 4) * 6.8, k < 4 ? -7 : 7, 85], UP, () => {
        const tint = [INK, WINE, MOSS, CARAMEL, GREY, BLUE, SAND, [28, 26, 24]][k]
        for (const r of [2.8, 1.8, 0.8])
          kit.lathe(
            'Renk',
            [
              [r, 0],
              [r, 3.6],
              [r - 0.6, 3.6],
              [r - 0.6, 0],
            ],
            tint,
            { around: 18 },
          )
      })
    // Glasses.
    for (const y of [-21, -31])
      kit.at([-15, y, 85.6], UP, () => {
        for (const s of [-3.5, 3.5]) {
          kit.prism('Renk', circle(2.8, 20, [s, 0]), [0, 0.5], y < -25 ? [34, 18, 8] : MATT, {
            gloss: 0.16,
          })
          kit.rod('Renk', [s * 1.8, 0.8, 0.4], [s * 1.7, 5.6, 0.4], 0.24, y < -25 ? BRASS : MATT, {
            around: 6,
          })
        }
        kit.rod('Renk', [-1, 0.8, 0.4], [1, 0.8, 0.4], 0.24, MATT, { around: 6 })
      })
    // Chains and rings on the other side.
    for (const [k, y] of [-36, -28, -20].entries())
      kit.tube(
        'Renk',
        Array.from({ length: 20 }, (_, q) => {
          const a = (q / 20) * 2 * Math.PI
          return [16 + (9 - k) * Math.cos(a), y + 3 * Math.sin(a), 85.5]
        }),
        0.28,
        k === 1 ? [140, 138, 134] : BRASS,
        { around: 6, closed: true, gloss: 0.2 },
      )
    kit.box('Renk', [4, 28], [-10, 10], [85, 87], [96, 84, 72], { soft: 0.7, shade: false })
    for (let k = 0; k < 10; k++)
      kit.at([7 + (k % 5) * 4.6, k < 5 ? -4 : 5, 87.8], OUT, () =>
        kit.tube(
          'Renk',
          circle(1, 14).map(([a, b]) => [a, b, 0]),
          0.2,
          k % 3 ? BRASS : [140, 138, 134],
          { around: 6, closed: true, gloss: 0.2 },
        ),
      )
    kit.box('Renk', [6, 26], [19, 38], [85, 87.4], [60, 16, 18], { soft: 0.6, shade: false })
    kit.tube(
      'Renk',
      Array.from({ length: 28 }, (_, q) => {
        const a = (q / 28) * 2 * Math.PI
        return [16 + 6.6 * Math.cos(a), 28.5 + (6.4 + 1.4 * Math.sin(a)) * Math.sin(a), 88]
      }),
      0.7,
      CHALK,
      { around: 8, closed: true, gloss: 0.14 },
    )
    kit.face(
      'Cam',
      [
        [inner[0], inner[2], 91.7],
        [inner[1], inner[2], 91.7],
        [inner[1], inner[3], 91.7],
        [inner[0], inner[3], 91.7],
      ],
      [0, 0, 1],
      [190, 196, 196],
      { gloss: -0.45 },
    )
    lamps.push({ at: kit.place([0, 0, 90]), tone: LED, power: 0.03 })
    // A ring of light hangs above it.
    const ring = 38
    kit.lathe(
      'Renk',
      [
        [ring, 196],
        [ring + 2.4, 196],
        [ring + 2.4, 200.6],
        [ring, 200.6],
        [ring, 196],
      ],
      BRASS,
      { around: 72, gloss: 0.12 },
    )
    kit.lathe(
      'Renk',
      [
        [ring + 0.3, 195.8],
        [ring + 2.1, 195.8],
      ],
      SHINE,
      { around: 72, gloss: -1 },
    )
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * 2 * Math.PI + 0.5
      kit.rod(
        'Renk',
        [(ring + 1.2) * Math.cos(a), (ring + 1.2) * Math.sin(a), 200],
        [2 * Math.cos(a), 2 * Math.sin(a), ROOF - 1],
        0.16,
        MATT,
        { around: 5 },
      )
    }
    kit.lathe(
      'Renk',
      [
        [0, ROOF - 2.4],
        [6, ROOF - 2.4],
        [6, ROOF],
      ],
      MATT,
      { around: 28 },
    )
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 2 * Math.PI
      lamps.push({
        at: kit.place([ring * Math.cos(a), ring * Math.sin(a), 193]),
        tone: LED,
        power: 0.16,
        dir: [0, 0, -1],
        beam: 0.7,
      })
    }
  })
}
// A mirror from the floor to above the head, beside the way in.
function tall(kit, lamps) {
  facingWall(kit, 'west', [716, 396], () => {
    const mid = 41
    kit.at([mid, 0, 112], OUT, () => {
      const [w, h] = [32, 98]
      kit.prism('Renk', plateOf(w - 4, h - 4, 4), [0, 2.4], MATT, { backs: false })
      kit.prism('Renk', plateOf(w - 2, h - 2, 5), [1, 1.6], SHINE, { gloss: -1, backs: false })
      kit.prism('Renk', plateOf(w, h, 6), [2.4, 3.6], MATT, { gloss: 0.05 })
      mirror(kit, w - 0.9, h - 0.9, 5.2, [830, 352, FLOOR + 158], { z: 3.7 })
    })
    for (const z of [40, 112, 184])
      for (const s of [-1, 1])
        lamps.push({ at: kit.place([mid + s * 37, 5, z]), tone: LED, power: 0.05 })
  })
}

export function dressing(kit, lamps) {
  closed(kit, lamps)
  open(kit, lamps)
  display(kit, lamps)
  vanity(kit, lamps)
  island(kit, lamps)
  tall(kit, lamps)
  portal(kit, [745, 845], [632, 645], 224)
  const rug = { cell: 16, scale: 0.02, shade: false, skip: '-z' }
  kit.box('Yün', [752, 838], [345, 600], [0, 1.1], SAND, { ...rug, soft: 0.4 })
  kit.box('Yün', [757, 833], [350, 595], [1.1, 1.4], [150, 132, 106], rug)
  // Two lines of light in the ceiling, black spots before the cupboards.
  for (const x of [795, 986]) {
    kit.box('Renk', [x - 2.6, x + 2.6], [340, 606], [ROOF - 1, ROOF], MATT, {
      shade: false,
      skip: '+z',
    })
    kit.box('Renk', [x - 1.7, x + 1.7], [341, 605], [ROOF - 1.4, ROOF - 0.9], SHINE, {
      shade: false,
      gloss: -1,
    })
    for (let k = 0; k < 4; k++)
      lamps.push({
        at: kit.place([x, 374 + k * 66, ROOF - 4]),
        tone: LED,
        power: 0.62,
        dir: [0, 0, -1],
        beam: 0.8,
      })
  }
  for (const [x, y] of [
    [902, 372],
    [902, 580],
  ])
    spot(kit, [x, y], ROOF, lamps, { power: 0.8 })
  facingWall(kit, 'west', [716, 396], () => foot(kit, [0, 83]))
  facingWall(kit, 'rear', [716, 313], () => {
    foot(kit, [0, 26.8])
    foot(kit, [131.2, 147])
  })
  facingWall(kit, 'front', [1086, 632], () => foot(kit, [343.2, 355]))
}
