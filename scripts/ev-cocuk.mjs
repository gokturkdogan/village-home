// The children's room between hall and back garden: sage green, light oak and cream. Desk and
// computer for playing stand in the corner beside the door, a wall of books beside the window.
// Teddy bears, toy train, forest picture and blind come from the old room. Sizes are plan
// centimetres, z counts from the floor.
import { paint, random } from './avlu-sekil.mjs'
import { circle, smooth } from './avlu-kati.mjs'
import { books, pile, put, strip, take } from './ev-esya.mjs'
import { basket, coat, hook, shoes } from './ev-giris.mjs'
import { blanket, lean, soft } from './ev-koltuk.mjs'
import { herb } from './ev-mutfak.mjs'
import { block } from './ev-wc.mjs'
import { cover, leaning } from './ev-ebeveyn-oda.mjs'
import { LED, MATT, OUT, SHINE, UP, cushion, facingWall, plateOf, spot } from './ev-ebeveyn-ortak.mjs'

const X = [-87, 262],
  Y = [-86, 383],
  ROOF = 284,
  RAIL = 98,
  RUG = [101, 181],
  SAGE = paint(136, 148, 118),
  DEEP = paint(92, 105, 82),
  CREAM = paint(214, 206, 190),
  WHITE = paint(226, 221, 210),
  OAK = [142, 96, 56],
  LINEN = [178, 166, 146],
  HONEY = [128, 82, 24],
  TERRA = [126, 62, 34],
  GRAPHITE = paint(66, 69, 74),
  SMOKE = paint(40, 42, 46),
  // The only colour of light on the desk.
  ICE = paint(150, 226, 232),
  COOL = [0.45, 0.9, 1],
  slim = { shade: false, gloss: 0.04 },
  plain = { cell: 24, shade: false }

// A flat picture on a wall frame: `cut` is the used part of it as u0, u1, v0, v1.
function picture(kit, material, [x0, x1], [z0, z1], y, [u0, u1, v0, v1], tint, gloss = 0) {
  const [rows, cols] = [8, 12]
  kit.skin(
    material,
    Array.from({ length: rows + 1 }, (_, a) =>
      Array.from({ length: cols + 1 }, (_, b) => [
        x0 + ((x1 - x0) * b) / cols,
        y,
        z0 + ((z1 - z0) * a) / rows,
      ]),
    ),
    tint,
    {
      gloss,
      out: () => [0, 1, 0],
      uv: (_, a, b) => [u0 + ((u1 - u0) * b) / cols, v1 + ((v0 - v1) * a) / rows],
    },
  )
}
// Four slim bars around a picture.
function rim(kit, material, [x0, x1], [z0, z1], [y0, y1], tint, w = 1.4) {
  const o = { ...plain, grain: 'x', soft: 0.2, scale: 0.0034 }
  for (const z of [
    [z0 - w, z0],
    [z1, z1 + w],
  ])
    kit.box(material, [x0 - w, x1 + w], [y0, y1], z, tint, o)
  for (const x of [
    [x0 - w, x0],
    [x1, x1 + w],
  ])
    kit.box(material, x, [y0, y1], [z0, z1], tint, { ...o, grain: 'z' })
}
const ball = (kit, material, at, r, tint, options = {}) =>
  kit.at(at, UP, () =>
    kit.lathe(
      material,
      Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * Math.PI
        return [r * Math.sin(a), -r * Math.cos(a)]
      }),
      tint,
      { around: 24, gloss: 0.03, ...options },
    ),
  )

// Green panels to the height of the headboard, with a ledge of oak and light below it.
function panels(kit, lamps) {
  const run = (side, at, long, count, light) =>
    facingWall(kit, side, at, () => {
      const w = long / count
      for (let k = 0; k < count; k++)
        kit.box('Renk', [k * w + 0.15, (k + 1) * w - 0.15], [0, 2], [0, RAIL], SAGE, {
          cell: 16,
          soft: 0.25,
          shade: false,
          skip: '-y-z',
        })
      kit.box('Renk', [0, long], [0, 1.7], [0, RAIL], DEEP, { ...plain, skip: '-y-z' })
      kit.box('Meşe', [0, long], [0, 6.4], [RAIL, RAIL + 2.2], OAK, {
        grain: 'x',
        cell: 26,
        soft: 0.3,
        gloss: 0.02,
      })
      if (light)
        strip(kit, [2, long - 2], 3.6, RAIL - 0.1, lamps, { power: 0.075, step: 66, beam: 0.7 })
    })
  run('west', [X[0], Y[1]], Y[1] - Y[0], 7, true)
  run('front', [126, Y[1]], 126 - X[0], 3, true)
  run('rear', [X[0], Y[0]], 100, 2, false)
}
function forest(kit) {
  facingWall(kit, 'west', [X[0], Y[1]], () => {
    const [x, z] = [
      [166, 430],
      [124, 246],
    ]
    kit.box('Renk', x, [0, 1.4], z, MATT, { ...plain, skip: '-y' })
    // The lower end of the picture shows a lamp. It stays outside.
    picture(kit, 'Orman', x, z, 1.6, [0.01, 0.99, 0.02, 0.7], [205, 196, 178])
    rim(kit, 'Meşe', x, z, [0, 2.6], OAK)
  })
}

function bed(kit, cloth, made, bears, lamps) {
  const [w, l] = [49, 109]
  // Local y runs from the foot to the head at the window.
  const lie = (k, draw) => k.turn([-35.5, 59, 0], 180, draw)
  lie(kit, () => {
    kit.box('Renk', [-w + 12, w - 12], [-l + 14, l], [0, 12], MATT, { cell: 60 })
    kit.box('Meşe', [-w, w], [-l, l], [12, 27], OAK, { grain: 'y', cell: 22, soft: 1.6, gloss: 0.02 })
    strip(kit, [-w + 6, w - 6], -l + 5, 11.9, lamps, { power: 0.08, step: 90, beam: 0.6 })
    kit.turn([-w + 5, l - 4, 0], -90, () =>
      strip(kit, [0, 2 * l - 10], 0, 11.9, lamps, { power: 0.08, step: 72, beam: 0.6 }),
    )
    kit.turn([w - 5, -l + 6, 0], 90, () =>
      kit.box('Renk', [0, 2 * l - 10], [0, 1.2], [11.5, 11.9], SHINE, { gloss: -1, shade: false }),
    )
  })
  lie(cloth, () => {
    cushion(cloth, 'Keten', [-w + 3, w - 3], [-l + 3, l - 4], [26.6, 44], LINEN, {
      r: 4.5,
      puff: [0, 0, [0, 1]],
      fold: 0.12,
      cell: 11,
      seams: '+z',
    })
    // The padded headboard.
    cushion(
      cloth,
      'Döşemelik',
      [-w - 1, w + 1],
      [l - 4, l + 7],
      [12, 92],
      SAGE.map((v) => v * 1.1),
      {
        r: 5,
        puff: [0, [1.6, 0], 0],
        fold: 0.15,
        cell: 8,
        scale: 0.03,
        seams: '-y',
      },
    )
    cover(cloth, { x: [-w + 0.4, w - 0.4], y: [-l + 1.6, 48], top: 50, low: 28 }, LINEN, 23)
    cover(cloth, { x: [-w, w], y: [32, 57], top: 52.4, low: 36, r: 6 }, WHITE, 24)
    const pillow = { r: 3, pinch: 0.05, fold: 0.5, cell: 4.6, low: 0.25 }
    cloth.at([0, 93, 68], leaning(24), () =>
      soft(cloth, 'Keten', [3.4, 34, 21], WHITE, { ...pillow, puff: [[3, 7], 0, 0], seed: 61 }),
    )
    cloth.at([20, 79, 60.5], leaning(34), () =>
      soft(cloth, 'Yün', [2.8, 17, 13], HONEY, {
        ...pillow,
        puff: [[3, 5], 0, 0],
        scale: 0.022,
        seed: 62,
      }),
    )
    cloth.turn([0, 0, 0], 90, () =>
      blanket(cloth, [-l + 18, -l + 62], [-w - 0.8, w + 0.8], [26, 51.4], HONEY),
    )
  })
  // Two bears lean at the pillow.
  put(made, bears, [-46, -2, 306 + 51.5], { size: 0.92, bright: 1.5 })
}
// A lamp like a moon over the pillow.
function moon(kit, lamps) {
  facingWall(kit, 'rear', [X[0], Y[0]], () =>
    kit.at([51, 0, 166], OUT, () => {
      kit.prism('Renk', circle(15, 48), [0, 2], MATT, { backs: false })
      kit.lathe(
        'Renk',
        [
          [17, 2],
          [17, 3.4],
          [16, 5],
          [11, 6.2],
          [0, 6.8],
        ],
        [246, 220, 168],
        { around: 48, gloss: -1 },
      )
      for (const [x, y, r, tint] of [
        [-6, 5, 3.4, [222, 190, 138]],
        [5, -3, 4.4, [226, 195, 143]],
        [-4, -8, 2.2, [220, 188, 136]],
        [8, 7, 2, [224, 192, 140]],
      ])
        kit.prism('Renk', circle(r, 24, [x, y]), [6, 6.95], tint, { gloss: -1, backs: false })
      lamps.push({ at: kit.place([0, 0, 16]), tone: LED, power: 0.16 })
      for (const [x, y] of [
        [-20, 0],
        [20, 0],
        [0, 20],
        [0, -20],
      ])
        lamps.push({ at: kit.place([x, y, 5]), tone: LED, power: 0.025 })
    }),
  )
}
// Drawers below the window with a long cushion.
function seat(kit, cloth) {
  facingWall(kit, 'rear', [22, Y[0]], () => {
    const long = X[1] - 22,
      count = 4
    kit.box('Renk', [4, long], [0, 46], [0, 6], MATT, plain)
    kit.box('Meşe', [0, long], [0, 50], [6, 40], OAK, { grain: 'x', cell: 26, skip: '-y-z' })
    for (let k = 0; k < count; k++)
      kit.box(
        'Renk',
        [(k * long) / count + 0.3, ((k + 1) * long) / count - 0.3],
        [50, 51.8],
        [6.3, 36],
        CREAM,
        { cell: 14, soft: 0.3, shade: false },
      )
    kit.box('Meşe', [-0.6, long], [0, 52.6], [38.4, 41.4], OAK, {
      grain: 'x',
      cell: 26,
      soft: 0.4,
      gloss: 0.02,
    })
  })
  const mid = (22 + X[1]) / 2
  for (const [k, x] of [
    [22.6, mid - 0.2],
    [mid + 0.2, X[1] - 0.4],
  ].entries())
    cushion(cloth, 'Keten', x, [Y[0] + 1, -34.4], [41.2, 51], LINEN, {
      r: 3.6,
      puff: [0.2, 0.3, [0, 1.2]],
      fold: 0.25,
      cell: 7,
      seams: '+z',
      seed: 31 + k,
    })
  // The cushions lean at the wall below the window sill and at the books.
  for (const [k, [x, turn, tint, half]] of [
    [46, 8, SAGE, 19],
    [222, -14, TERRA, 19],
    [190, 5, HONEY, 15],
  ].entries())
    cloth.turn([x, -66, 50], turn, () =>
      cloth.at(
        [0, 0, half * 0.95],
        [
          [0, Math.cos(0.32), Math.sin(0.32)],
          [1, 0, 0],
          [0, -Math.sin(0.32), Math.cos(0.32)],
        ],
        () =>
          soft(cloth, 'Yün', [3, half, half], tint, {
            r: 2.4,
            pinch: 0.05,
            fold: 0.4,
            cell: 4.4,
            scale: 0.022,
            puff: [[3.4, 6], 0, 0],
            seed: 41 + k,
          }),
      ),
    )
}

function globe(kit) {
  kit.lathe(
    'Meşe',
    [
      [0, 0],
      [7, 0],
      [7, 1.4],
      [1, 2],
      [1, 5],
      [0, 5],
    ],
    OAK,
    { around: 28 },
  )
  ball(kit, 'Renk', [0, 0, 14.6], 8.6, (a, b) =>
    // Seas with a few soft lands.
    Math.sin(b * 0.9 + a * 0.6) + Math.sin(a * 1.3 - b * 0.35) > 0.75
      ? paint(134, 148, 96)
      : paint(70, 116, 142),
  )
  kit.tube(
    'Renk',
    Array.from({ length: 15 }, (_, k) => {
      const a = -Math.PI / 2 + (k / 14) * Math.PI
      return [9.8 * Math.cos(a), 0, 14.6 + 9.8 * Math.sin(a)]
    }),
    0.45,
    [118, 78, 30],
    { around: 8, gloss: 0.12 },
  )
}
function basketball(kit, r = 11.8) {
  ball(kit, 'Renk', [0, 0, r], r, [150, 62, 20])
  for (const axes of [
    UP,
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    [
      [0, 1, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
  ])
    kit.at([0, 0, r], axes, () =>
      kit.tube(
        'Renk',
        circle(r, 40).map(([a, b]) => [a, b, 0]),
        0.26,
        MATT,
        { around: 5, closed: true },
      ),
    )
}
function rocket(kit, s = 1) {
  const at = (v) => v.map((k) => k * s)
  kit.lathe(
    'Renk',
    [
      [0, 6],
      [3, 6],
      [4.6, 12],
      [5, 18],
      [4.3, 25],
    ].map(at),
    WHITE,
    { around: 26, gloss: 0.05 },
  )
  kit.lathe(
    'Renk',
    [
      [4.3, 25],
      [2.8, 30.4],
      [0, 34],
    ].map(at),
    TERRA,
    { around: 26, gloss: 0.05 },
  )
  kit.lathe(
    'Renk',
    [
      [0, 3.4],
      [2.2, 3.4],
      [2.6, 6],
    ].map(at),
    SMOKE,
    { around: 20 },
  )
  kit.at([0, 4.9 * s, 19 * s], OUT, () =>
    kit.prism('Renk', circle(1.9 * s, 20), [0, 0.5], [44, 86, 110], { gloss: 0.12 }),
  )
  for (let k = 0; k < 3; k++)
    kit.turn([0, 0, 0], k * 120 + 30, () =>
      kit.at([0, 0.5 * s, 0], OUT, () =>
        kit.prism(
          'Renk',
          [
            [3.4, 13],
            [9.4, 4],
            [9.4, 0],
            [3, 6.4],
          ].map(at),
          [-0.9 * s, 0],
          TERRA,
        ),
      ),
    )
}
function robot(kit) {
  const o = { soft: 0.6, shade: false, gloss: 0.04 }
  for (const s of [-1, 1]) {
    kit.box('Renk', [s * 2.6 - 1.6, s * 2.6 + 1.6], [-2, 2.6], [0, 5], SMOKE, o)
    kit.box('Renk', [s * 6 - 1.1, s * 6 + 1.1], [-1.3, 1.3], [6, 13.4], SMOKE, o)
  }
  kit.box('Renk', [-4.8, 4.8], [-3, 3], [5, 14.6], SAGE, o)
  kit.box('Renk', [-2.6, 2.6], [3, 3.3], [8, 12], CREAM, { shade: false })
  kit.box('Renk', [-5.4, 5.4], [-3.4, 3.4], [15.4, 23], CREAM, { ...o, soft: 1.2 })
  kit.box('Renk', [-4, 4], [3.3, 3.7], [17, 21.4], MATT, { ...o, soft: 0.2 })
  for (const s of [-1.8, 1.8])
    kit.box('Renk', [s - 0.7, s + 0.7], [3.7, 3.85], [18.4, 20], ICE, { gloss: -1, shade: false })
  kit.rod('Renk', [0, 0, 23], [0, 0, 26], 0.3, SMOKE, { around: 6 })
  ball(kit, 'Renk', [0, 0, 26.6], 0.9, TERRA)
}
const box = (kit, [x, y, z], [w, d, h], tint) => {
  kit.box('Renk', [x - w / 2, x + w / 2], [y - d / 2, y + d / 2], [z, z + h], tint, {
    cell: 20,
    soft: 0.6,
    shade: false,
  })
  kit.box(
    'Renk',
    [x - 3, x + 3],
    [y + d / 2, y + d / 2 + 0.3],
    [z + h * 0.55, z + h * 0.55 + 2.6],
    WHITE,
    { shade: false },
  )
}
// Where the old desk stood: books and toys from the cushions to the wardrobe.
function library(kit, lamps) {
  facingWall(kit, 'east', [X[1], -34], () => {
    const long = 148,
      deep = 30,
      wall = 92,
      levels = [52, 91, 130, 169, 208],
      board = { cell: 24, soft: 0.2, shade: false }
    kit.box('Renk', [0, long], [0, deep - 4], [0, 7], MATT, plain)
    kit.box('Renk', [0, long], [0, 1.2], [7, 246], DEEP, { cell: 20, skip: '-y' })
    kit.box('Renk', [0, long], [0, deep], [246, ROOF], SAGE, { cell: 24, skip: '-y+z' })
    kit.box('Renk', [1, wall], [1, deep - 2], [7, 50], CREAM, { cell: 40 })
    kit.box('Renk', [wall, long - 1], [1, deep - 2], [7, 50], CREAM, { cell: 40 })
    for (const x of [1, wall, long - 1])
      kit.box('Renk', [x - 1, x + 1], [0, deep], [7, 246], CREAM, { ...board, shade: true })
    for (const [a, b] of [
      [2, 46.7],
      [47.1, wall - 1],
      [wall + 1.2, long - 2],
    ])
      kit.box('Renk', [a + 0.2, b - 0.2], [deep - 2, deep], [7.4, 49.4], SAGE, {
        cell: 14,
        soft: 0.3,
        shade: false,
      })
    for (const [k, z] of levels.entries())
      for (const [a, b] of [
        [2, wall - 1],
        [wall + 1, long - 2],
      ]) {
        kit.box('Meşe', [a, b], [1.2, deep - 0.4], [z - 2, z], OAK, { grain: 'x', cell: 18, soft: 0.2 })
        if (k) strip(kit, [a + 1, b - 1], 3, z - 2.05, lamps, { power: 0.075, step: 80, beam: 0.6 })
      }
    strip(kit, [3, wall - 2], 3, 245.9, lamps, { power: 0.075, step: 80, beam: 0.6 })
    strip(kit, [wall + 2, long - 3], 3, 245.9, lamps, { power: 0.075, step: 80, beam: 0.6 })
    // Spines of books() look toward its -y.
    const row = (x, z, w, h, seed) =>
      kit.at(
        [x + w, 25, z],
        [
          [-1, 0, 0],
          [0, -1, 0],
          [0, 0, 1],
        ],
        () => books(kit, w, h, 17, seed),
      )
    row(4, 52, 52, 27, 3)
    kit.at([72, 14, 52], UP, () => basketball(kit))
    box(kit, [114, 15, 52], [30, 22, 18], HONEY)
    box(kit, [136, 15, 52], [11, 20, 14], TERRA)
    kit.at([20, 15, 91], UP, () => rocket(kit, 0.98))
    row(40, 91, 48, 25, 5)
    kit.at([119, 15, 91], UP, () => globe(kit))
    row(4, 130, 34, 26, 7)
    kit.at([52, 16, 130], UP, () => robot(kit))
    herb(kit, [76, 15, 130], 6, 22, 12, paint(60, 88, 46), CREAM)
    row(95, 130, 44, 24, 9)
    box(kit, [22, 15, 169], [34, 24, 20], CREAM)
    // Coloured bricks, built up to a small tower.
    const r = random(5)
    for (const [k, [x, z, w]] of [
      [50, 0, 8],
      [59, 0, 8],
      [68, 0, 8],
      [77, 0, 8],
      [54, 5, 8],
      [63, 5, 8],
      [72, 5, 8],
      [59, 10, 8],
      [68, 10, 8],
      [63.5, 15, 8],
    ].entries())
      kit.box(
        'Renk',
        [x - w / 2 + 0.2, x + w / 2 - 0.2],
        [11, 19],
        [169 + z, 173.7 + z],
        [SAGE, TERRA, HONEY, CREAM, [52, 86, 106]][Math.floor(r() * 5 + k) % 5],
        { soft: 0.4, shade: false },
      )
    kit.at([118, 15, 169], UP, () => pile(kit, 4, 15))
    row(4, 208, 40, 26, 11)
    box(kit, [68, 15, 208], [36, 24, 22], SAGE)
    box(kit, [118, 15, 208], [38, 24, 22], CREAM)
  })
}
// Plain green fronts to the ceiling. One pulls them at the strips of oak between them.
function wardrobe(kit) {
  facingWall(kit, 'east', [X[1], 114.4], () => {
    const long = 142.6,
      deep = 58,
      w = long / 3
    kit.box('Renk', [0, long], [0, deep - 5], [0, 7], MATT, plain)
    kit.box('Renk', [0, long], [0, deep - 2.2], [7, ROOF], SAGE, { cell: 22, skip: '-y+z' })
    kit.box('Renk', [0.4, long - 0.4], [deep - 2.2, deep - 1.6], [7.4, ROOF], MATT, plain)
    for (let k = 0; k < 3; k++) {
      const [a, b] = [k * w, (k + 1) * w],
        // Two doors open to the sides, the third toward the wall of the hall.
        pull = k === 1 ? a : b
      for (const z of [
        [7.4, 245.6],
        [246.4, ROOF - 1],
      ]) {
        kit.box(
          'Renk',
          [a + (pull === a ? 2.8 : 0.2), b - (pull === b ? 2.8 : 0.2)],
          [deep - 1.6, deep + 0.4],
          z,
          SAGE,
          {
            cell: 20,
            soft: 0.3,
            shade: false,
          },
        )
        kit.box(
          'Meşe',
          pull === a ? [a + 0.2, a + 2.6] : [b - 2.6, b - 0.2],
          [deep - 1.6, deep - 0.4],
          z,
          OAK,
          {
            cell: 40,
            shade: false,
            scale: 0.0036,
          },
        )
      }
    }
  })
}

function backpack(kit, cloth, [x, z]) {
  cloth.at([x, 13, z - 22], UP, () => {
    soft(cloth, 'Döşemelik', [15, 8, 21], GRAPHITE, {
      r: 6,
      puff: [0.6, [0, 2], 0.6],
      fold: 0.3,
      cell: 5,
      scale: 0.04,
      seed: 3,
    })
    cloth.at([0, 8.4, -7], UP, () =>
      soft(cloth, 'Döşemelik', [11.4, 3.6, 10], SAGE, {
        r: 3,
        puff: [0.3, [0, 1.6], 0.3],
        fold: 0.25,
        cell: 4,
        scale: 0.04,
        seed: 4,
      }),
    )
  })
  kit.tube(
    'Renk',
    [
      [x - 4, 12, z - 2],
      [x - 3, 8, z + 3],
      [x + 3, 8, z + 3],
      [x + 4, 12, z - 2],
    ],
    0.8,
    SMOKE,
    { around: 8 },
  )
  kit.box('Renk', [x - 9, x + 9], [21, 21.8], [z - 13.4, z - 12.6], HONEY, { shade: false })
}
// The narrow place between wardrobe and door: hooks, a bench for shoes and a skateboard.
function arrive(kit, cloth, lamps) {
  const here = (draw) =>
    facingWall(kit, 'east', [X[1], 257], () => facingWall(cloth, 'east', [X[1], 257], draw))
  here(() => {
    kit.box('Renk', [0, 126], [0, 1.6], [0, 156], SAGE, { cell: 16, skip: '-y-z', shade: false })
    kit.box('Meşe', [0, 126], [0, 7], [156, 158.4], OAK, { grain: 'x', cell: 24, soft: 0.3 })
    strip(kit, [3, 123], 3.4, 155.9, lamps, { power: 0.09, step: 60, beam: 0.7 })
    for (const x of [18, 44, 70, 96]) hook(kit, x, 140, 1.6)
    backpack(kit, cloth, [18, 138])
    coat(kit, [70, 11, 138], 30, 62, HONEY, 12)
    kit.box('Meşe', [6, 98], [1.6, 30], [38, 41.4], OAK, {
      grain: 'x',
      cell: 20,
      soft: 0.5,
      gloss: 0.02,
    })
    for (const x of [6, 50.6, 95]) kit.box('Meşe', [x, x + 3], [1.6, 29], [0, 38], OAK, { cell: 24 })
    kit.box('Meşe', [9, 95], [1.6, 28], [15, 17], OAK, { grain: 'x', cell: 24 })
    for (const [x, z, tint] of [
      [22, 0, WHITE],
      [40, 0, GRAPHITE],
      [22, 17, TERRA],
      [66, 0, SAGE],
      [84, 0, SMOKE],
    ])
      shoes(kit, [x, 15, z], tint)
    basket(kit, [74, 15, 17], 11, 18)
    cloth.at([52, 15.8, 43.6], UP, () =>
      soft(cloth, 'Keten', [45.6, 13.6, 2.4], LINEN, {
        r: 2,
        puff: [0, 0, [0, 0.6]],
        fold: 0.15,
        cell: 7,
        scale: 0.02,
        seed: 8,
      }),
    )
    // The board stands on its tail.
    const a = 0.2
    kit.at(
      [112, 13.4, 40.6],
      [
        [1, 0, 0],
        [0, -Math.sin(a), Math.cos(a)],
        [0, Math.cos(a), Math.sin(a)],
      ],
      () => {
        kit.prism('Meşe', plateOf(10, 39, 9.8, 8), [0, 1.2], OAK, { gloss: 0.03 })
        kit.prism('Renk', circle(5.4, 28), [1.2, 1.26], TERRA, { backs: false })
        kit.prism('Renk', circle(3.2, 28), [1.26, 1.32], CREAM, { backs: false })
        for (const s of [-1, 1]) {
          kit.box('Renk', [-6.4, 6.4], [s * 24 - 1, s * 24 + 1], [1.2, 4], [90, 88, 86], slim)
          for (const t of [-1, 1])
            kit.rod('Renk', [t * 6.2, s * 24, 4], [t * 9, s * 24, 4], 2.6, WHITE, {
              around: 18,
              gloss: 0.03,
            })
        }
      },
    )
  })
}

// A ring of light with dark blades. Local z looks at the visitor.
function fan(kit, r) {
  kit.prism('Renk', circle(r + 0.9, 32), [0, 0.3], MATT, { backs: false })
  kit.lathe(
    'Renk',
    [
      [r, 0.4],
      [r - 0.75, 0.4],
    ],
    ICE,
    { around: 40, gloss: -1 },
  )
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * 2 * Math.PI,
      p = (q, s) => [s * Math.cos(a + q), s * Math.sin(a + q), 0.5]
    kit.face(
      'Renk',
      [p(0, 1.6), p(0.12, r - 1.1), p(0.62, r - 1.1), p(0.7, 1.6)],
      [0, 0, 1],
      [18, 20, 22],
    )
  }
  kit.prism('Renk', circle(1.7, 20), [0.5, 0.8], [26, 28, 30], { backs: false, gloss: 0.06 })
}
// A plain white tower with one pane of glass. Local x is the way from the pane, y its front.
function tower(kit, lamps) {
  const [w, d, h] = [21, 42, 44],
    wall = { shade: false, cell: 14, soft: 0.25, gloss: 0.03 }
  for (const y of [4, d - 6])
    for (const x of [1, w - 4])
      kit.box('Renk', [x, x + 3], [y, y + 3], [0, 1.4], MATT, { shade: false })
  kit.box('Renk', [0, w], [0, d], [1.4, 2.6], WHITE, wall)
  kit.box('Renk', [0, w], [0, d], [h - 1.2, h], WHITE, wall)
  kit.box('Renk', [w - 1.2, w], [0, d], [2.6, h - 1.2], WHITE, wall)
  kit.box('Renk', [0, w - 1.2], [0, 1.2], [2.6, h - 1.2], WHITE, wall)
  // The front: dark mesh with two quiet fans in a white frame.
  kit.box('Renk', [1.4, w - 1.4], [d - 2, d - 0.8], [2.6, h - 1.2], SMOKE, { shade: false })
  for (const x of [
    [0, 1.4],
    [w - 1.4, w],
  ])
    kit.box('Renk', x, [d - 2, d], [2.6, h - 1.2], WHITE, wall)
  for (const z of [13.4, 31]) kit.at([w / 2, d - 0.8, z], OUT, () => fan(kit, 7.4))
  for (let k = 0; k < 6; k++)
    kit.box('Renk', [w / 2 - 2.5 + k, w / 2 - 2.1 + k], [d, d + 0.1], [2, 2.3], MATT, { shade: false })
  // Inside: a dark board, the cooler, memory and the long graphics card.
  const inside = { shade: false, gloss: -1 }
  kit.box('Renk', [w - 1.6, w - 1.2], [1.2, d - 2], [2.6, h - 1.2], [13, 15, 17], inside)
  kit.box('Renk', [0.6, w - 1.2], [1.2, d - 2], [2.6, 11], [22, 24, 26], inside)
  kit.box('Renk', [w - 2.4, w - 1.6], [5, 30], [13, 40], [22, 27, 30], inside)
  kit.box('Renk', [4, w - 2.4], [3, 31], [18, 23], [34, 37, 40], inside)
  kit.box('Renk', [3.8, 4], [5, 29], [20.2, 20.8], ICE, inside)
  for (let k = 0; k < 4; k++) {
    const y = 24 + k * 1.5
    kit.box('Renk', [w - 6, w - 2.4], [y, y + 0.7], [27, 37], [40, 43, 46], inside)
    kit.box('Renk', [w - 6.5, w - 6], [y, y + 0.7], [27, 37], ICE, inside)
  }
  const seen = [
    [0, 1, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ]
  kit.at([w - 7, 16, 32], seen, () => fan(kit, 5.2))
  kit.at([w - 3, 6, 33], seen, () => fan(kit, 3.6))
  kit.face(
    'Cam',
    [
      [0.1, 0.6, 2.6],
      [0.1, d - 1.4, 2.6],
      [0.1, d - 1.4, h - 1.2],
      [0.1, 0.6, h - 1.2],
    ],
    [-1, 0, 0],
    [14, 18, 20],
    { gloss: -0.9 },
  )
  block(kit, [1, w - 1], [1, d - 1], [2, h - 1])
  lamps.push({ at: kit.place([-5, 20, 26]), tone: COOL, power: 0.03 })
  lamps.push({ at: kit.place([w / 2, d + 5, 22]), tone: COOL, power: 0.03 })
}
// A race at night: the picture with a map, a lap counter and the speed in front of it.
function screen(kit, [w, h]) {
  picture(kit, 'Perde', [-w, w], [-h, h], 0, [0.09, 0.905, 0.1, 0.96], [255, 255, 255], -1)
  const ui = { gloss: -1, backs: false },
    flat = (points, tint, z = 0.06) =>
      kit.at([0, 0, 0], OUT, () => kit.prism('Renk', points, [z - 0.02, z], tint, ui)),
    bar = (x0, x1, z0, z1, tint, z) =>
      flat(
        [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1],
        ],
        tint,
        z,
      ),
    line = (points, r, tint) => {
      for (let k = 1; k < points.length; k++) {
        const [a, b] = [points[k - 1], points[k]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          n = [(-(b[1] - a[1]) / l) * r, ((b[0] - a[0]) / l) * r]
        flat(
          [
            [a[0] + n[0], a[1] + n[1]],
            [b[0] + n[0], b[1] + n[1]],
            [b[0] - n[0], b[1] - n[1]],
            [a[0] - n[0], a[1] - n[1]],
          ],
          tint,
          0.12,
        )
      }
    },
    arc = (x, z, r, from, to, n = 24) =>
      Array.from({ length: n + 1 }, (_, k) => {
        const a = from + ((to - from) * k) / n
        return [x + r * Math.cos(a), z + r * Math.sin(a)]
      }),
    dark = [6, 9, 14]
  // The course at the lower left, a dot for the car.
  flat(arc(-w + 8, -h + 8, 6, 0, 2 * Math.PI).slice(0, -1), dark)
  line(
    Array.from({ length: 25 }, (_, k) => {
      const a = (k / 24) * 2 * Math.PI
      return [
        -w + 8 + (3.4 + 0.9 * Math.sin(3 * a)) * Math.cos(a),
        -h + 8 + (3.2 + 0.8 * Math.cos(2 * a)) * Math.sin(a),
      ]
    }),
    0.24,
    WHITE,
  )
  flat(circle(0.7, 14, [-w + 11, -h + 8.6]), ICE, 0.16)
  // The dial at the lower right.
  flat(arc(w - 8.4, -h + 8, 6.4, 0, 2 * Math.PI).slice(0, -1), dark)
  line(arc(w - 8.4, -h + 8, 5.4, -0.7, Math.PI + 0.7), 0.3, [70, 80, 90])
  line(arc(w - 8.4, -h + 8, 5.4, 0.9, Math.PI + 0.7), 0.34, ICE)
  line(
    [
      [w - 8.4, -h + 8],
      [w - 5.6, -h + 11.4],
    ],
    0.22,
    [255, 120, 70],
  )
  // Digits from bars, as on a clock.
  const digit = (x, z, s, n) => {
    const on = [
        'abcdef',
        'bc',
        'abged',
        'abgcd',
        'fgbc',
        'afgcd',
        'afgedc',
        'abc',
        'abcdefg',
        'abcdfg',
      ][n],
      at = {
        a: [0, 2, 1, 2],
        b: [1, 1, 1, 2],
        c: [1, 0, 1, 1],
        d: [0, 0, 1, 0],
        e: [0, 0, 0, 1],
        f: [0, 1, 0, 2],
        g: [0, 1, 1, 1],
      }
    for (const c of on) {
      const [a, b, d, e] = at[c]
      line(
        [
          [x + a * s, z + b * s],
          [x + d * s, z + e * s],
        ],
        s * 0.13,
        WHITE,
      )
    }
  }
  digit(w - 10.6, -h + 4, 1.1, 1)
  digit(w - 9, -h + 4, 1.1, 8)
  digit(w - 7.2, -h + 4, 1.1, 6)
  bar(-w + 2, -w + 13.4, h - 6.2, h - 1.8, dark)
  digit(-w + 3.4, h - 5.3, 1.3, 2)
  line(
    [
      [-w + 6.2, h - 5.4],
      [-w + 7.4, h - 2.5],
    ],
    0.16,
    WHITE,
  )
  digit(-w + 8.6, h - 5.3, 1.3, 3)
  for (const [k, tint] of [ICE, WHITE, [130, 134, 140]].entries())
    bar(w - 12, w - 2 - k * 2, h - 3 - k * 1.7, h - 2 - k * 1.7, tint)
}
function keyboard(kit) {
  const [w, d] = [21.6, 6.6]
  kit.prism('Renk', plateOf(w, d, 1, 3), [0, 1.4], WHITE, { gloss: 0.03 })
  kit.box(
    'Renk',
    [-w + 0.8, w - 0.8],
    [-d + 0.8, d - 0.8],
    [1.4, 1.5],
    ICE.map((v) => v * 0.55),
    { shade: false, gloss: -1 },
  )
  for (let r = 0; r < 5; r++) {
    const y = -d + 2 + r * 2.3
    let x = -w + 1
    for (let k = 0; x < w - 1.6; k++) {
      // The long bar lies nearest to the player.
      const wide = r === 4 && k === 3 ? 12.6 : k === 0 ? 2 + r * 0.45 : 2.3,
        end = Math.min(w - 1, x + wide)
      kit.box(
        'Renk',
        [x + 0.14, end - 0.14],
        [y - 1, y + 1],
        [1.5, 2.6],
        (r === 0 && k === 0) || end === w - 1 ? SAGE : CREAM,
        { shade: false, skip: '-z' },
      )
      x = end
    }
  }
}
// Two padded shells and a bow, hung up on its bow.
export function headset(kit, { shell = WHITE, pad = SMOKE } = {}) {
  kit.tube(
    'Renk',
    Array.from({ length: 17 }, (_, k) => {
      const a = (k / 16) * Math.PI
      return [8.4 * Math.cos(a), 0, 9 * Math.sin(a) - 9]
    }),
    1,
    shell,
    { around: 10, gloss: 0.04 },
  )
  for (const s of [-1, 1]) {
    kit.tube(
      'Renk',
      [
        [s * 8.4, 0, -9],
        [s * 8.8, 0, -14],
      ],
      0.8,
      shell,
      { around: 8 },
    )
    kit.rod('Renk', [s * 6, 0, -15], [s * 8, 0, -15], 4.6, pad, { around: 26 })
    kit.rod('Renk', [s * 8, 0, -15], [s * 10, 0, -15], 4.4, shell, {
      around: 26,
      end: 3.4,
      gloss: 0.05,
    })
  }
  kit.tube(
    'Renk',
    [
      [-8.4, 1, -17],
      [-7, 6, -20],
      [-3, 9, -21],
    ],
    0.35,
    pad,
    { around: 6 },
  )
  ball(kit, 'Renk', [-3, 9, -21], 0.9, pad)
}
function gamepad(kit) {
  kit.prism(
    'Renk',
    [
      [-4, 3.2],
      [4, 3.2],
      [7.4, 2.4],
      [9, -4.6],
      [7, -5.6],
      [4.4, -1.8],
      [-4.4, -1.8],
      [-7, -5.6],
      [-9, -4.6],
      [-7.4, 2.4],
    ],
    [0, 2.6],
    WHITE,
    { gloss: 0.04 },
  )
  for (const [x, y] of [
    [-5, 1],
    [2.4, -0.4],
  ])
    kit.rod('Renk', [x, y, 2.6], [x, y, 3.8], 1.1, SMOKE, { around: 14 })
  for (const [k, tint] of [ICE, TERRA, HONEY, SAGE].entries())
    kit.rod(
      'Renk',
      [5.4 + 1.1 * Math.cos((k * Math.PI) / 2), 1.2 + 1.1 * Math.sin((k * Math.PI) / 2), 2.6],
      [5.4 + 1.1 * Math.cos((k * Math.PI) / 2), 1.2 + 1.1 * Math.sin((k * Math.PI) / 2), 3],
      0.5,
      tint,
      { around: 10 },
    )
}
// The desk in the corner. Local x runs from the hall toward the bed, y comes out of the wall.
function play(kit, lamps) {
  facingWall(kit, 'west', [X[0], Y[1]], () => {
    const [x0, x1] = [4, 152],
      top = 74,
      deep = 68,
      mid = 72
    kit.at([(x0 + x1) / 2, (deep + 2) / 2, 0], UP, () =>
      kit.prism('Meşe', plateOf((x1 - x0) / 2, (deep - 2) / 2, 3, 5), [top - 3, top], OAK, {
        gloss: 0.02,
      }),
    )
    block(kit, [x0, x1], [2, deep], [top - 3, top])
    for (const x of [x0 + 5, x1 - 9]) {
      for (const y of [
        [6, 10],
        [deep - 10, deep - 6],
      ])
        kit.box('Renk', [x, x + 4], y, [0, top - 3], WHITE, { ...slim, soft: 0.3, cell: 24 })
      kit.box('Renk', [x, x + 4], [10, deep - 10], [0, 3], WHITE, { ...slim, soft: 0.3 })
    }
    kit.box('Renk', [x0 + 9, x1 - 9], [8, 11], [top - 12, top - 3], WHITE, { ...slim, cell: 24 })
    // Quiet light behind the desk and behind the screen.
    kit.box('Renk', [x0 + 2, x1 - 2], [2.1, 2.7], [top - 0.4, top + 0.4], ICE, {
      gloss: -1,
      shade: false,
    })
    for (const x of [30, 78, 126])
      lamps.push({ at: kit.place([x, 6, top + 5]), tone: COOL, power: 0.045 })
    kit.at([mid, 0, top], UP, () => {
      kit.prism(
        'Renk',
        plateOf(13, 8, 2).map(([a, b]) => [a, b + 17]),
        [0, 0.9],
        WHITE,
        { gloss: 0.04 },
      )
      kit.box('Renk', [-2.4, 2.4], [12, 14.4], [0.9, 30], WHITE, { ...slim, soft: 0.5 })
      const [w, h, z] = [36, 20.6, 34]
      kit.box('Renk', [-w, w], [14.4, 17], [z - h, z + h], SMOKE, { cell: 16, soft: 0.6, gloss: 0.03 })
      kit.box('Renk', [-w, w], [17, 17.7], [z - h, z + h], MATT, {
        shade: false,
        soft: 0.2,
        gloss: 0.05,
      })
      kit.at([0, 17.74, z], UP, () => screen(kit, [w - 0.8, h - 0.9]))
      for (const [x, dz] of [
        [-24, 0],
        [24, 0],
        [0, 18],
      ])
        lamps.push({ at: kit.place([x, 9, z + dz]), tone: COOL, power: 0.035 })
      lamps.push({
        at: kit.place([0, 26, z]),
        tone: [0.55, 0.65, 1],
        power: 0.09,
        dir: kit.aim([0, 1, -0.25]),
        beam: 0.6,
      })
    })
    kit.at([mid + 8, 47, top], UP, () => {
      kit.prism('Renk', plateOf(42, 15.4, 2), [0, 0.3], SMOKE, { backs: false })
      kit.at([-10, 1, 0.3], UP, () => keyboard(kit))
      kit.at([24, 1, 0.3], UP, () =>
        kit.skin(
          'Renk',
          Array.from({ length: 9 }, (_, a) => {
            const v = -1 + a / 4,
              s = Math.sqrt(Math.max(0, 1 - v ** 4))
            return Array.from({ length: 13 }, (_, b) => {
              const q = (b / 12) * Math.PI
              return [3.2 * s * Math.cos(q), 5.8 * v, 3.5 * s * Math.sin(q) ** 0.7 * (1 - 0.18 * v)]
            })
          }),
          WHITE,
          { out: (p) => [p[0], p[1] * 0.3, p[2] + 0.2], gloss: 0.05 },
        ),
      )
      kit.box('Renk', [23.7, 24.3], [3, 5], [3, 3.5], ICE, { gloss: -1, shade: false })
    })
    kit.at([124, 12, top], UP, () => tower(kit, lamps))
    // Small round speakers.
    for (const x of [24, 115])
      kit.at([x, 17, top], UP, () => {
        kit.box('Renk', [-4.4, 4.4], [-5, 5], [0, 14], WHITE, { soft: 1.4, shade: false, gloss: 0.03 })
        kit.at([0, 5, 7], OUT, () => {
          kit.prism('Renk', circle(3.3, 24), [0, 0.2], SMOKE, { backs: false })
          kit.prism('Renk', circle(1.2, 18), [0.2, 0.4], [40, 42, 45], { backs: false })
        })
      })
    kit.turn([20, 46, top], 24, () => gamepad(kit))
    kit.at([12, 24, top], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [3.6, 0],
          [3.8, 9.4],
          [3.3, 9.4],
          [3.2, 2],
          [0, 2],
        ],
        SAGE,
        { around: 22, gloss: 0.04 },
      )
      for (const [a, b, tint] of [
        [-1.2, 0.8, HONEY],
        [1.2, 0.4, TERRA],
        [0.2, -1.4, [52, 86, 106]],
      ])
        kit.rod('Renk', [a * 0.5, b * 0.5, 2], [a * 1.7, b * 1.7, 15], 0.4, tint, { around: 6 })
    })
    // Drawers on wheels below the tower.
    for (const x of [116, 140])
      for (const y of [14, 48])
        kit.rod('Renk', [x - 1, y, 2.4], [x + 1, y, 2.4], 2.4, SMOKE, { around: 14 })
    kit.box('Renk', [112, 142], [8, 54], [5, 60], CREAM, { cell: 20, soft: 0.5 })
    for (const [k, z] of [5.4, 23.6, 41.8].entries()) {
      kit.box('Renk', [112.4, 141.6], [54, 55.6], [z, z + 17.8], k === 1 ? SAGE : CREAM, {
        shade: false,
        soft: 0.3,
        cell: 12,
      })
      kit.box('Renk', [121, 133], [55.6, 55.8], [z + 15, z + 16], MATT, { shade: false })
    }
    // A board with holes for whatever wants to hang.
    const [b0, b1, z0, z1] = [20, 126, 146, 206]
    kit.box('Renk', [b0, b1], [1.4, 2.8], [z0, z1], CREAM, { cell: 14, soft: 0.3 })
    for (let a = 0; a < 17; a++)
      for (let b = 0; b < 9; b++) {
        const [x, z] = [b0 + 5 + a * 6, z0 + 6 + b * 6]
        kit.face(
          'Renk',
          [
            [x - 0.6, 2.86, z - 0.6],
            [x + 0.6, 2.86, z - 0.6],
            [x + 0.6, 2.86, z + 0.6],
            [x - 0.6, 2.86, z + 0.6],
          ],
          [0, 1, 0],
          [58, 52, 42],
        )
      }
    const peg = (x, z) => kit.rod('Meşe', [x, 2.8, z], [x, 11, z + 0.6], 0.8, OAK, { around: 12 })
    peg(37, 194)
    kit.at([37, 8.4, 194.8], UP, () => headset(kit))
    for (const x of [106, 114]) peg(x, 186)
    kit.at(
      [110, 10, 184.6],
      [
        [1, 0, 0],
        [0, 0.3, 0.954],
        [0, 0.954, -0.3],
      ],
      () => gamepad(kit),
    )
    kit.box('Meşe', [56, 96], [2.8, 15], [166, 168], OAK, { grain: 'x', cell: 16, soft: 0.3 })
    herb(kit, [64, 9, 168], 4.6, 17, 14, paint(60, 88, 46), WHITE)
    kit.at([79, 9, 168], UP, () => robot(kit))
    kit.at([90, 9, 168], UP, () => rocket(kit, 0.5))
  })
}
// A chair on wheels with a high back. The local x is its front.
// `frame` and `back` draw more on the chair and on its leaning back.
export function gamer(
  kit,
  cloth,
  at,
  turn,
  { main = SAGE, side = GRAPHITE, pad = CREAM, frame, back } = {},
) {
  kit.turn([...at, 0], turn, () => {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * 2 * Math.PI + 0.3,
        [c, s] = [Math.cos(a), Math.sin(a)]
      kit.rod('Renk', [0, 0, 9.6], [c * 29, s * 29, 6.6], 2.4, SMOKE, {
        around: 10,
        end: 1.7,
        gloss: 0.04,
      })
      for (const t of [-1.7, 1.7])
        kit.rod(
          'Renk',
          [c * 29 - s * (t - 0.9), s * 29 + c * (t - 0.9), 3],
          [c * 29 - s * (t + 0.9), s * 29 + c * (t + 0.9), 3],
          3,
          MATT,
          { around: 16 },
        )
    }
    kit.rod('Renk', [0, 0, 6], [0, 0, 26], 3.4, SMOKE, { around: 18, gloss: 0.05 })
    kit.rod('Renk', [0, 0, 26], [0, 0, 38], 1.8, [96, 94, 92], { around: 14, gloss: 0.14 })
    kit.box('Renk', [-15, 13], [-10, 10], [37, 41], SMOKE, { soft: 0.6 })
    for (const s of [-1, 1]) {
      kit.tube(
        'Renk',
        [
          [2, s * 12, 39],
          [2, s * 29, 40],
          [1, s * 30, 46],
          [0, s * 30, 63],
        ],
        1.5,
        SMOKE,
        { around: 10, gloss: 0.04 },
      )
      kit.at([2, s * 30, 64.6], UP, () =>
        kit.prism('Renk', plateOf(12, 4, 3), [-1.4, 1.4], MATT, { gloss: 0.02 }),
      )
    }
    kit.box('Renk', [-28, -14], [-4, 4], [38, 41], SMOKE, slim)
    frame?.()
  })
  if (back)
    kit.turn([...at, 0], turn, () =>
      cloth.turn([...at, 0], turn, () =>
        kit.at([-25, 0, 50], lean(13), () => cloth.at([-25, 0, 50], lean(13), back)),
      ),
    )
  cloth.turn([...at, 0], turn, () => {
    const firm = { r: 4, fold: 0.15, cell: 6, scale: 0.035 }
    cushion(
      cloth,
      'Döşemelik',
      [-22, 25],
      [-17, 17],
      [41, 51],
      main.map((v) => v * 1.05),
      { ...firm, puff: [0, 0, [0, 1.4]], seams: '+z', seed: 1 },
    )
    for (const s of [-1, 1])
      cushion(cloth, 'Döşemelik', [-22, 25], s < 0 ? [-26, -16.6] : [16.6, 26], [41, 54], side, {
        ...firm,
        puff: [0, 0, 0.6],
        seed: 3 + s,
      })
    cloth.at([-25, 0, 50], lean(13), () => {
      cloth.at([0, 0, 38], UP, () =>
        soft(
          cloth,
          'Döşemelik',
          [4.6, 15.4, 38],
          main.map((v) => v * 1.05),
          { ...firm, puff: [[0, 1.6], 0, 0], seams: '+x', seed: 6 },
        ),
      )
      for (const s of [-1, 1])
        cloth.at([2.4, s * 18, 35], UP, () =>
          soft(cloth, 'Döşemelik', [4.6, 5, 27], side, {
            ...firm,
            puff: [0.8, 0.6, 0],
            seed: 8 + s,
          }),
        )
      cloth.at([5.6, 0, 62], UP, () =>
        soft(cloth, 'Yün', [2.6, 13, 6.4], pad, {
          r: 2.4,
          puff: [[0, 2], 0, 0],
          fold: 0.3,
          cell: 4,
          scale: 0.022,
          seed: 11,
        }),
      )
    })
  })
}
// A sack full of beads: wide at the floor, a dent to sit in and a high back.
export function sack(cloth, [x, y], turn, tint) {
  const levels = [
      [0, 27, 0],
      [1.6, 34, 0],
      [8, 39.6, 0],
      [18, 41, -0.6],
      [28, 38.6, -2.6],
      [37, 33, -6],
      [45, 26, -10.6],
      [53, 20.6, -14.6],
      [60, 16.4, -17.4],
      [65, 12, -18.8],
      [68, 7, -19.4],
      [69, 0.1, -19.6],
    ],
    around = 40
  cloth.turn([x, y, 0], turn, () => {
    cloth.skin(
      'Döşemelik',
      levels.map(([z, r, back], a) =>
        Array.from({ length: around + 1 }, (_, b) => {
          const q = ((b % around) / around) * 2 * Math.PI,
            fold = 1 + 0.018 * Math.sin(q * 6 + a * 0.5) + 0.012 * Math.sin(q * 11 - a * 0.9),
            // The dent lies in front of the back.
            dent = 7 * smooth(14, 40, z) * Math.max(0, Math.cos(q)) ** 2
          return [
            back + (r * fold - dent * (r > 20 ? 1 : 0.4)) * Math.cos(q),
            r * fold * Math.sin(q),
            z,
          ]
        }),
      ),
      (a, b) => tint.map((v) => v * (b % 8 === 0 ? 0.82 : 1)),
      {
        ring: true,
        out: (p, a) => [p[0] - levels[a][2], p[1], a > 5 ? 6 : a < 2 ? -8 : 0.5],
        uv: (p, a, b) => [b * 6.2 * 0.03, a * 8 * 0.03],
      },
    )
    block(cloth, [-25, 17], [-23, 23], [2, 25])
    block(cloth, [-28, -16], [-11, 11], [25, 54])
  })
}
// On the wall of the hall: a shelf for treasures and a flight to Mars.
function treasures(kit, lamps) {
  facingWall(kit, 'front', [126, Y[1]], () => {
    const [x, z] = [
      [22, 74],
      [120, 188],
    ]
    kit.box('Renk', x, [0, 1.4], z, MATT, { ...plain, skip: '-y' })
    picture(kit, 'Poster', x, z, 1.6, [0.02, 0.97, 0.03, 0.98], [214, 208, 200])
    rim(kit, 'Meşe', x, z, [0, 2.6], OAK)
    for (const [a, b, h] of [
      [102, 198, 142],
      [102, 162, 178],
    ]) {
      kit.box('Meşe', [a, b], [0, 17], [h - 2.4, h], OAK, {
        grain: 'x',
        cell: 18,
        soft: 0.3,
        gloss: 0.02,
      })
      strip(kit, [a + 2, b - 2], 3, h - 2.5, lamps, { power: 0.075, step: 60 })
    }
    // A cup from the last race.
    kit.at([112, 9, 142], UP, () => {
      const gold = [140, 92, 30]
      kit.box('Renk', [-4, 4], [-4, 4], [0, 3], SMOKE, { shade: false, soft: 0.3 })
      kit.lathe(
        'Renk',
        [
          [0, 3],
          [2.8, 3],
          [1, 5],
          [0.9, 8],
          [3.4, 11],
          [4.8, 15],
          [5, 19],
          [4.4, 19],
          [3.8, 14],
          [0, 12],
        ],
        gold,
        { around: 26, gloss: 0.16 },
      )
      for (const s of [-1, 1])
        kit.tube(
          'Renk',
          [
            [s * 4.8, 0, 17.6],
            [s * 7.4, 0, 17],
            [s * 7, 0, 13],
            [s * 3.8, 0, 11.4],
          ],
          0.45,
          gold,
          { around: 8, gloss: 0.16 },
        )
    })
    kit.at(
      [150, 9, 142],
      [
        [-1, 0, 0],
        [0, -1, 0],
        [0, 0, 1],
      ],
      () => kit.at([-14, -7, 0], UP, () => books(kit, 28, 22, 14, 31)),
    )
    // A race car, about to start.
    kit.at([181, 9, 142], UP, () => {
      kit.box('Renk', [-10, 10], [-4, 4], [1.6, 4.8], TERRA, { soft: 1.2, shade: false, gloss: 0.08 })
      kit.box('Renk', [-4.6, 5], [-3.2, 3.2], [4.8, 7.8], SMOKE, {
        soft: 1.2,
        shade: false,
        gloss: 0.1,
      })
      kit.box('Renk', [8.4, 10.6], [-4.4, 4.4], [6.4, 7], SMOKE, { shade: false })
      for (const a of [-6, 6])
        for (const s of [-1, 1])
          kit.rod('Renk', [a, s * 3.4, 2.1], [a, s * 4.7, 2.1], 2.1, MATT, { around: 16 })
    })
    kit.at([120, 9, 178], UP, () => rocket(kit, 0.8))
    herb(kit, [146, 9, 178], 5.4, 20, 16, paint(60, 88, 46), SAGE)
  })
}
function floor(kit, made, toys) {
  kit.at([...RUG, 0], UP, () => {
    const uv = (p) => [p[0] * 0.02, p[1] * 0.02],
      ring = (r0, r1, tint) =>
        kit.lathe(
          'Yün',
          Array.from({ length: Math.max(2, Math.round((r1 - r0) / 14)) }, (_, k, all) => [
            r1 + ((r0 - r1) * k) / (Math.max(2, Math.round((r1 - r0) / 14)) - 1),
            1.3,
          ]),
          tint,
          { around: 64, uv },
        )
    kit.lathe(
      'Yün',
      [
        [84, 0],
        [84, 1],
        [83, 1.3],
      ],
      SAGE,
      { around: 64, uv },
    )
    ring(76, 83, SAGE)
    ring(0, 76, [166, 152, 128])
  })
  put(made, toys, [...RUG, 306 + 1.4], { bright: 2.2 })
}
function ceiling(kit, lamps) {
  // A flat disc of light over the rug.
  kit.at([...RUG, 0], UP, () => {
    kit.lathe(
      'Renk',
      [
        [30, 222],
        [32, 222],
        [32, 226.4],
        [31, 227.4],
        [0, 227.4],
      ],
      SAGE,
      { around: 64, gloss: 0.02 },
    )
    kit.lathe(
      'Renk',
      [
        [30, 222.4],
        [0, 222.4],
      ].toReversed(),
      SHINE,
      { around: 64, gloss: -1 },
    )
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * 2 * Math.PI
      kit.rod(
        'Renk',
        [27 * Math.cos(a), 27 * Math.sin(a), 227],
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
    for (const [a, b] of [
      [0, 0],
      [18, 0],
      [-18, 0],
      [0, 18],
      [0, -18],
    ])
      lamps.push({ at: kit.place([a, b, 219]), tone: LED, power: 0.2, dir: [0, 0, -1], beam: 0.7 })
  })
  for (const [x, y, power] of [
    [-34, 20, 0.9],
    [-34, 170, 0.9],
    [-34, 310, 0.7],
    [90, -20, 0.9],
    [176, 40, 1],
    [184, 310, 1.1],
    [80, 312, 0.9],
  ])
    spot(kit, [x, y], ROOF, lamps, { power })
}

// `old` is the node of the old room before anything in it moved. `made` gets what stays of it.
export function kids(kit, cloth, old, made, lamps) {
  const size = ({ low, high }) => Math.max(...high.map((v, k) => v - low[k])),
    bears = take(old, [-66, -4, -8, 30, 365, 415], [-35, 11, 372], (_, q) => size(q) > 34),
    toys = take(
      old,
      [145, 230, 135, 225, 307, 317],
      [186, 181, 307.6],
      (material) => material === 'Yün',
    ),
    blind = take(old, [90, 170, -90, -70, 500, 575], [0, 0, 0])
  panels(kit, lamps)
  forest(kit)
  bed(kit, cloth, made, bears, lamps)
  moon(kit, lamps)
  seat(kit, cloth)
  library(kit, lamps)
  wardrobe(kit)
  arrive(kit, cloth, lamps)
  play(kit, lamps)
  gamer(kit, cloth, [16, 312], 168)
  sack(cloth, [92, 334], -112, TERRA)
  treasures(kit, lamps)
  floor(kit, made, toys)
  ceiling(kit, lamps)
  put(made, blind, [0, 0, 0])
}
