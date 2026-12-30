// The living room of the wide house: the media wall with its sound system, the sofa group, the
// stove corner and the book wall. Sizes are plan centimetres.
import { random } from './avlu-sekil.mjs'
import { rounded } from './avlu-kati.mjs'
import {
  BLACK,
  BOOKS,
  BRASS,
  CLAY,
  CREAM,
  FRONT,
  IRON,
  OAK,
  SLAT,
  STEEL,
  WALNUT,
  WOOL,
  against,
  board,
  books,
  candle,
  pile,
  put,
  reeds,
  slats,
  strip,
  take,
  vase,
} from './ev-esya.mjs'
import { LINE, WARM } from './ev-isik.mjs'
import { armchair, sofa } from './ev-koltuk.mjs'
import { herb } from './ev-mutfak.mjs'
import { stove } from './ev-soba.mjs'

const UP = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  // Turns the axis of a lathe toward the room, inside a wall frame.
  OUT = [
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  WHITE = [186, 168, 142],
  CASE = [58, 20, 6],
  // How far the old table in front of the sofa moves.
  GROUP = [75, 85]

// A loudspeaker chassis: ring, soft edge, cone and cap. Local z points at the listener.
function driver(kit, [x, y, z], r, { cone = [12, 11.6, 11.4], cap = [4, 4, 4] } = {}) {
  kit.at([x, y, z], OUT, () => {
    kit.lathe(
      'Renk',
      [
        [r, 0],
        [r, 0.7],
        [r * 0.93, 0.9],
        [r * 0.9, 0.5],
      ],
      IRON,
      { around: 30, gloss: 0.1 },
    )
    kit.lathe(
      'Renk',
      [
        [r * 0.9, 0.5],
        [r * 0.85, 1],
        [r * 0.78, 0.4],
      ],
      [3, 3, 3],
      { around: 30, gloss: 0.03 },
    )
    kit.lathe(
      'Renk',
      [
        [r * 0.78, 0.4],
        [r * 0.5, -0.9],
        [r * 0.28, -1.6],
      ],
      cone,
      { around: 30, gloss: 0.02 },
    )
    kit.lathe(
      'Renk',
      [
        [r * 0.28, -1.6],
        [r * 0.24, -0.9],
        [r * 0.12, -0.4],
        [0, -0.3],
      ],
      cap,
      { around: 18, gloss: 0.12 },
    )
  })
}
// Floor standing loudspeaker on a plate with spikes, `x` its middle in the wall frame.
function tower(kit, x, near) {
  const [w, h] = [11.5, 109]
  kit.box('Renk', [x - 15, x + 15], [near - 2, near + 34], [1.4, 3.4], BLACK, {
    soft: 0.4,
    gloss: 0.06,
  })
  for (const a of [-12.6, 12.6])
    for (const b of [1, 31])
      kit.rod('Renk', [x + a, near + b, 0], [x + a, near + b, 5], 0.8, BRASS, {
        around: 8,
        gloss: 0.16,
        end: 1.1,
      })
  kit.box(
    'Meşe',
    [x - w, x + w],
    [near, near + 30],
    [3.4, h],
    CASE.map((v) => v * 1.3),
    { soft: 1, gloss: 0.05, cell: 20 },
  )
  const front = near + 30.1
  kit.at([x, front, 0], OUT, () =>
    kit.prism(
      'Renk',
      rounded(
        [
          [-10, 5],
          [10, 5],
          [10, h - 1.6],
          [-10, h - 1.6],
        ],
        2,
        4,
      ),
      [0, 1],
      [5, 4.8, 4.8],
      { gloss: 0.03 },
    ),
  )
  const face = front + 1.1
  driver(kit, [x, face, 92], 3.2, { cone: [30, 26, 20], cap: BRASS })
  driver(kit, [x, face, 78.6], 7.4, { cone: [96, 62, 20], cap: BLACK })
  driver(kit, [x, face, 58], 9, { cone: [96, 62, 20], cap: BLACK })
  driver(kit, [x, face, 37], 9, { cone: [96, 62, 20], cap: BLACK })
  kit.at([x, face, 18], OUT, () => {
    kit.lathe(
      'Renk',
      [
        [4.6, 0],
        [4.2, 0.4],
        [3.2, -0.4],
        [3, -5],
        [0, -5],
      ],
      [2, 2, 2],
      { around: 22 },
    )
  })
  kit.box('Renk', [x - 2.4, x + 2.4], [face, face + 0.12], [8.4, 9.2], BRASS, {
    shade: false,
    gloss: 0.14,
  })
}
function television(kit, x, z, lamps) {
  const [w, h] = [83.5, 47.4]
  // Bracket, body, thin rim and the picture. The set is on.
  kit.box('Renk', [x - 30, x + 30], [3, 6], [z - 22, z + 22], BLACK)
  kit.box('Renk', [x - w, x + w], [6, 8.6], [z - h, z + h], [3, 3, 3], { soft: 0.4, cell: 40 })
  kit.box('Renk', [x - w, x + w], [8.6, 9.3], [z - h, z + h], [6, 6, 6.4], {
    soft: 0.25,
    shade: false,
    gloss: 0.1,
    skip: '-y',
  })
  kit.face(
    'Ekran',
    [
      [x - w + 1, 9.36, z - h + 1.4],
      [x + w - 1, 9.36, z - h + 1.4],
      [x + w - 1, 9.36, z + h - 1],
      [x - w + 1, 9.36, z + h - 1],
    ],
    [0, 1, 0],
    [205, 205, 205],
    {
      gloss: -1,
      uv: ([a, , b]) => [0.01 + ((a - x + w) / (2 * w)) * 0.98, 0.2 + ((z + h - b) / (2 * h)) * 0.55],
    },
  )
  kit.box('Renk', [x - 1.6, x + 1.6], [9.3, 9.5], [z - h - 0.4, z - h + 0.3], [150, 140, 130], {
    shade: false,
  })
  // Light behind it washes over the slats.
  for (const [a, b] of [
    [-1, 0],
    [1, 0],
    [0, 1],
  ]) {
    const across = a !== 0
    kit.box(
      'Renk',
      across ? [x + a * (w - 5) - 0.6, x + a * (w - 5) + 0.6] : [x - w + 5, x + w - 5],
      [4.4, 5],
      across ? [z - h + 5, z + h - 5] : [z + h - 6.2, z + h - 5],
      [255, 206, 120],
      { gloss: -1, shade: false },
    )
    for (let k = 0; k < 4; k++) {
      const q = (k + 0.5) / 4 - 0.5
      lamps.push({
        at: kit.place(across ? [x + a * (w + 3), 9, z + q * 2 * h] : [x + q * 2 * w, 9, z + h + 3]),
        tone: LINE,
        power: 0.016,
      })
    }
  }
  lamps.push({
    at: kit.place([x, 14, z]),
    tone: [0.62, 0.7, 1],
    power: 0.3,
    dir: kit.aim([0, 1, 0]),
    beam: 1.4,
  })
}
function turntable(kit, at) {
  kit.at(at, UP, () => {
    for (const [x, y] of [
      [-17, -13],
      [17, -13],
      [-17, 13],
      [17, 13],
    ])
      kit.rod('Renk', [x, y, 0], [x, y, 2], 2, BLACK, { around: 12 })
    kit.box(
      'Meşe',
      [-21, 21],
      [-16.5, 16.5],
      [2, 8],
      WALNUT.map((v) => v * 0.95),
      { soft: 0.5, grain: 'x', gloss: 0.05 },
    )
    kit.at([-4, 0, 8], UP, () => {
      kit.lathe(
        'Renk',
        [
          [15, 0],
          [15, 1.6],
          [14.7, 1.8],
        ],
        STEEL,
        { around: 40, gloss: 0.16 },
      )
      // The record with its fine grooves and label.
      const rings = []
      for (let k = 0; k <= 9; k++) rings.push([14.7 - k * 1.05, 1.85 + (k % 2) * 0.03])
      kit.lathe('Renk', rings, (a) => (a % 2 ? [5, 5, 5] : [2.4, 2.4, 2.6]), {
        around: 40,
        gloss: 0.02,
      })
      kit.lathe(
        'Renk',
        [
          [5.2, 1.9],
          [0, 1.9],
        ],
        [150, 40, 14],
        { around: 26 },
      )
      kit.lathe(
        'Renk',
        [
          [0.4, 1.9],
          [0.4, 3],
          [0, 3.1],
        ],
        STEEL,
        { around: 8 },
      )
    })
    kit.at([16, -10, 8], UP, () =>
      kit.lathe(
        'Renk',
        [
          [3, 0],
          [3, 1.6],
          [1.6, 2],
          [1.6, 4.4],
          [0, 4.6],
        ],
        IRON,
        { around: 16, gloss: 0.1 },
      ),
    )
    kit.tube(
      'Renk',
      [
        [16, -14, 12],
        [16, -10, 12.2],
        [15.4, 2, 12],
        [12, 9, 11.4],
        [6.6, 10.6, 10.8],
      ],
      0.42,
      STEEL,
      { around: 8, gloss: 0.18 },
    )
    kit.box('Renk', [4.4, 7.4], [9.4, 11.8], [10, 11.2], BLACK, { soft: 0.2, shade: false })
    for (const x of [13, 17])
      kit.rod('Renk', [x, 13, 8], [x, 13, 9], 1.1, STEEL, { around: 10, gloss: 0.12 })
  })
}
function receiver(kit, [x0, x1], y, z) {
  const m = (x0 + x1) / 2
  kit.box('Renk', [x0, x1], [4, y], [z + 1.4, z + 15.4], [8, 7.8, 7.8], { soft: 0.4, gloss: 0.04 })
  for (const x of [x0 + 4, x1 - 4])
    kit.rod('Renk', [x, y - 4, z], [x, y - 4, z + 1.6], 1.6, BLACK, { around: 10 })
  kit.box('Renk', [x0 + 0.4, x1 - 0.4], [y, y + 0.8], [z + 2, z + 15], [16, 15, 14], {
    soft: 0.3,
    gloss: 0.08,
    shade: false,
  })
  // Two level meters with warm light, the volume knob and small keys.
  for (const s of [-1, 1]) {
    const x = m + s * 7
    kit.box('Renk', [x - 5.4, x + 5.4], [y + 0.8, y + 0.9], [z + 6.4, z + 13], [255, 186, 86], {
      gloss: -1,
      shade: false,
    })
    for (let k = 0; k < 7; k++)
      kit.box(
        'Renk',
        [x - 4.4 + k * 1.4, x - 4.1 + k * 1.4],
        [y + 0.9, y + 0.95],
        [z + 10.8 - Math.abs(k - 3) * 0.22, z + 12 - Math.abs(k - 3) * 0.22],
        [40, 14, 4],
        { gloss: -1, shade: false },
      )
    kit.tube(
      'Renk',
      [
        [x, y + 1, z + 6.8],
        [x + s * 1.6 + 1, y + 1, z + 11.6],
      ],
      0.14,
      [30, 8, 2],
      { around: 4, gloss: -1 },
    )
  }
  kit.at([x1 - 6, y + 0.8, z + 8.4], OUT, () =>
    kit.lathe(
      'Renk',
      [
        [3.4, 0],
        [3.4, 2],
        [3, 2.4],
        [0, 2.4],
      ],
      STEEL,
      { around: 24, gloss: 0.18 },
    ),
  )
  for (let k = 0; k < 4; k++)
    kit.at([x0 + 4 + k * 3, y + 0.8, z + 8.4], OUT, () =>
      kit.lathe(
        'Renk',
        [
          [1, 0],
          [1, 1.1],
          [0, 1.2],
        ],
        STEEL,
        { around: 12, gloss: 0.14 },
      ),
    )
  kit.box('Renk', [x0 + 3, x0 + 4], [y + 0.8, y + 0.9], [z + 12.6, z + 13.2], [255, 70, 30], {
    gloss: -1,
    shade: false,
  })
}

function mediaWall(kit, lamps) {
  // Local x is plan y - 160. The set hangs on x 215.
  against(kit, 'east', 160, () => {
    const M = 215
    // The quiet middle: slats from the floor to the light under the ceiling.
    slats(kit, [58, 372], 0.8, [0, 262], { tint: FRONT })
    kit.box(
      'Meşe',
      [-1, 431],
      [0, 40],
      [262, 267.6],
      WALNUT.map((v) => v * 0.9),
      { grain: 'x', soft: 0.4, cell: 30 },
    )
    strip(kit, [60, 370], 30, 261.8, lamps, {
      power: 0.2,
      tone: LINE,
      step: 40,
      dir: [0, -0.35, -0.94],
    })
    television(kit, M, 127, lamps)
    // Two tall shelves frame the wall.
    for (const [x0, x1, seed] of [
      [0, 58, 1],
      [372, 430, 2],
    ]) {
      const D = 38
      for (const x of [
        [x0, x0 + 2.6],
        [x1 - 2.6, x1],
      ])
        kit.box('Meşe', x, [0, D], [0, 262], FRONT, { cell: 26, soft: 0.3 })
      kit.box(
        'Meşe',
        [x0 + 2.6, x1 - 2.6],
        [0, 1.6],
        [0, 262],
        SLAT.map((v) => v * 0.8),
        { cell: 16, skip: '-y', shade: false },
      )
      kit.box('Renk', [x0 + 2.6, x1 - 2.6], [2, D - 5], [0, 7], BLACK, { skip: '-y' })
      const levels = [55, 104, 150, 196, 236]
      for (const z of [7, ...levels])
        kit.box('Meşe', [x0 + 2.6, x1 - 2.6], [1.6, D - 0.6], [z, z + 2.6], FRONT, {
          grain: 'x',
          cell: 18,
        })
      board(kit, [x0 + 2.6, x1 - 2.6], D - 2, [9.6, 55], {
        seed: 50 + seed,
        pull: { x: seed === 1 ? x1 - 9 : x0 + 9, z: 44, long: 14 },
      })
      for (const z of [104, 150, 196, 236, 262])
        strip(kit, [x0 + 4, x1 - 4], 3, z - 0.1, lamps, { power: 0.1, tone: LINE, step: 30 })
      const on = (z, draw, x = (x0 + x1) / 2, y = 20) => kit.at([x, y, z + 2.6], UP, draw)
      if (seed === 1) {
        kit.at([x0 + 4, 9, 57.6], UP, () => {
          // Records, seen from their thin side.
          const r = random(5)
          for (let k = 0; k < 40; k++)
            kit.box(
              'Renk',
              [k * 1.24, k * 1.24 + 1.02],
              [0, 26 + r()],
              [0, 31.4],
              BOOKS[Math.floor(r() * BOOKS.length)],
              { shade: false, skip: '-z-y', cell: 40 },
            )
        })
        on(
          104,
          () =>
            vase(
              kit,
              10,
              26,
              CLAY.map((v) => v * 1.5),
            ),
          x0 + 18,
        )
        on(104, () => candle(kit, 4.6, 9), x0 + 42, 22)
        kit.at([x0 + 5, 10, 152.6], UP, () => books(kit, 30, 27, 20, 71))
        on(150, () => herb(kit, [0, 0, 0], 7, 23, 31), x0 + 45)
        on(196, () => frame(kit, 'Orman', 30, 24), (x0 + x1) / 2, 14)
      } else {
        kit.at([x0 + 5, 10, 57.6], UP, () => books(kit, 48, 34, 22, 72))
        on(104, () => radio(kit), (x0 + x1) / 2, 18)
        on(150, () => frame(kit, 'Manzara', 26, 26), x0 + 20, 14)
        on(150, () => vase(kit, 6, 17, WHITE), x0 + 45)
        kit.at([x0 + 6, 10, 198.6], UP, () => books(kit, 26, 27, 20, 73))
        on(
          196,
          () => {
            const z = pile(kit, 3, 9)
            kit.at([0, 0, z], UP, () => candle(kit, 3.8, 7))
          },
          x0 + 43,
        )
      }
    }
    // The floating console: slatted doors and an open bay for the amplifier.
    const [a, b, z0, z1, D] = [106, 324, 19, 48, 45]
    kit.box('Meşe', [a, b], [2.4, D], [z1 - 2.6, z1], FRONT, {
      grain: 'x',
      soft: 0.3,
      cell: 18,
      gloss: 0.02,
    })
    kit.box('Meşe', [a, b], [2.4, D], [z0, z0 + 2.6], FRONT, { grain: 'x', soft: 0.3, cell: 30 })
    for (const x of [a, 172, 255.4, b - 2.6])
      kit.box('Meşe', [x, x + 2.6], [2.4, D - 0.4], [z0 + 2.6, z1 - 2.6], FRONT, { cell: 24 })
    kit.box('Renk', [a + 2, b - 2], [2.4, 3.4], [z0 + 2, z1 - 2], [16, 8, 4], { skip: '-y' })
    for (const x of [
      [a + 2.6, 172],
      [258, b - 2.6],
    ])
      slats(kit, x, D - 3, [z0 + 2.6, z1 - 2.6], { tint: OAK, deep: 2 })
    strip(kit, [a + 6, b - 6], 24, z0 - 0.1, lamps, { power: 0.2, tone: LINE, step: 34 })
    strip(kit, [176, 254], 5, z1 - 2.7, lamps, { power: 0.05, tone: LINE, step: 40 })
    receiver(kit, [178, 224], 36, z0 + 2.6)
    kit.box('Renk', [230, 250], [8, 34], [z0 + 2.6, z0 + 9], [12, 12, 13], { soft: 0.8, gloss: 0.08 })
    kit.box('Renk', [232, 248], [34, 34.2], [z0 + 5.4, z0 + 5.8], [90, 160, 255], {
      gloss: -1,
      shade: false,
    })
    kit.box('Renk', [231, 249], [9, 33], [z0 + 9.4, z0 + 13.4], [130, 124, 116], {
      soft: 0.8,
      gloss: 0.08,
    })
    // Sound bar below the set, record player to the left, records and a plant to the right.
    kit.box('Renk', [M - 58, M + 58], [22, 34], [z1 + 0.8, z1 + 8.4], [9, 8.8, 8.8], {
      soft: 1.6,
      gloss: 0.03,
      cell: 20,
    })
    for (let k = 0; k < 74; k++)
      kit.box(
        'Renk',
        [M - 55.6 + k * 1.52, M - 54.8 + k * 1.52],
        [34, 34.24],
        [z1 + 2.2, z1 + 7],
        [3, 3, 3],
        { shade: false, skip: '-y' },
      )
    kit.box('Renk', [M + 48, M + 49], [34.2, 34.4], [z1 + 7.2, z1 + 7.7], [120, 220, 255], {
      gloss: -1,
      shade: false,
    })
    turntable(kit, [131, 25, z1])
    kit.at([300, 26, z1], UP, () => {
      kit.box('Meşe', [-14, 14], [-16, -14.8], [0, 14], OAK, { grain: 'x', shade: false })
      kit.box('Meşe', [-14, 14], [12, 13.2], [0, 14], OAK, { grain: 'x', shade: false })
      for (const x of [
        [-14, -12.8],
        [12.8, 14],
      ])
        kit.box('Meşe', x, [-16, 13.2], [0, 14], OAK, { shade: false })
      const r = random(8)
      for (let k = 0; k < 13; k++)
        kit.box(
          'Renk',
          [-12.4, 12.4],
          [-13.6 + k * 1.9, -12.4 + k * 1.9],
          [0.4, 30 - r() * 1.4],
          BOOKS[(k * 4 + 1) % BOOKS.length],
          { shade: k % 4 === 0, cell: 40 },
        )
    })
    tower(kit, 82, 6)
    tower(kit, 348, 6)
    // Subwoofer beside the unit.
    kit.box('Renk', [437, 475], [5, 43], [2.4, 42], [8, 7.6, 7.6], { soft: 1.2, gloss: 0.05, cell: 20 })
    for (const x of [441, 471])
      for (const y of [9, 39]) kit.rod('Renk', [x, y, 0], [x, y, 2.6], 1.8, BLACK, { around: 10 })
    driver(kit, [456, 43.2, 22], 14.6)
  })
}
// A small framed picture that leans back a little.
function frame(kit, picture, w, h) {
  kit.box('Meşe', [-w / 2, w / 2], [0, 2], [0, h], WALNUT, { soft: 0.3, shade: false })
  kit.box('Renk', [-w / 2 + 1.6, w / 2 - 1.6], [2, 2.1], [1.6, h - 1.6], WHITE, {
    skip: '-y',
    shade: false,
  })
  kit.face(
    picture,
    [
      [-w / 2 + 4, 2.2, 4],
      [w / 2 - 4, 2.2, 4],
      [w / 2 - 4, 2.2, h - 4],
      [-w / 2 + 4, 2.2, h - 4],
    ],
    [0, 1, 0],
    [120, 104, 88],
    {
      uv: ([x, , z]) => [(x + w / 2 - 4) / (w - 8), (h - 4 - z) / (h - 8)],
    },
  )
}
function radio(kit) {
  kit.box(
    'Meşe',
    [-17, 17],
    [-8, 8],
    [1.4, 21],
    WALNUT.map((v) => v * 0.95),
    { soft: 1.4, grain: 'x', gloss: 0.05 },
  )
  for (const x of [-13, 13]) kit.box('Renk', [x - 2, x + 2], [-6, 6], [0, 1.6], BLACK, { shade: false })
  kit.box('Keten', [-15, 5], [8, 8.4], [3.4, 19], CREAM, { skip: '-y', shade: false, cell: 10 })
  kit.box('Renk', [6.4, 15], [8, 8.3], [12, 18.6], [255, 196, 104], {
    gloss: -1,
    shade: false,
    skip: '-y',
  })
  kit.box('Renk', [10.4, 10.7], [8.3, 8.4], [12.4, 18.2], [160, 20, 6], { gloss: -1, shade: false })
  for (const x of [8, 13.4])
    kit.at([x, 8, 6.6], OUT, () =>
      kit.lathe(
        'Renk',
        [
          [1.9, 0],
          [1.9, 1.5],
          [0, 1.7],
        ],
        BRASS,
        { around: 16, gloss: 0.16 },
      ),
    )
}

function bookWall(kit, lamps) {
  // Local x 0 is the outer wall, 197 the corner toward the hall.
  against(kit, 'wc', 1083, () => {
    const [L, D, H] = [196, 32, 262],
      cols = [0, 64.4, 128.8, 193.4]
    kit.box(
      'Meşe',
      [0, L],
      [0, 1.4],
      [0, H],
      SLAT.map((v) => v * 0.8),
      { cell: 20, skip: '-y', shade: false },
    )
    for (const x of cols) kit.box('Meşe', [x, x + 2.6], [0, D], [0, H], FRONT, { cell: 26, soft: 0.3 })
    kit.box(
      'Meşe',
      [-0.4, L + 0.4],
      [0, D + 1],
      [H, H + 5],
      WALNUT.map((v) => v * 0.9),
      { grain: 'x', soft: 0.4 },
    )
    kit.box('Renk', [2, L - 2], [2, D - 4], [0, 7], BLACK, { skip: '-y' })
    const rows = [58, 98, 138, 178, 218]
    cols.slice(0, 3).forEach((x, c) => {
      const [a, b] = [x + 2.6, x + 64.4]
      for (const z of [7, ...rows])
        kit.box('Meşe', [a, b], [1.4, D - 0.6], [z, z + 2.4], FRONT, { grain: 'x', cell: 20 })
      const m = (a + b) / 2
      board(kit, [a, m], D - 2, [9.4, 58], { seed: 60 + c, pull: { x: m - 4, z: 46, long: 13 } })
      board(kit, [m, b], D - 2, [9.4, 58], { seed: 64 + c, pull: { x: m + 4, z: 46, long: 13 } })
      for (const z of [...rows.slice(1), H])
        strip(kit, [a + 2, b - 2], 2.4, z - 0.1, lamps, { power: 0.07, tone: LINE, step: 32 })
    })
    const shelf = (c, row, x, draw, y = 17) => kit.at([cols[c] + 2.6 + x, y, rows[row] + 2.4], UP, draw)
    const line = (c, row, x, long, seed) => shelf(c, row, x, () => books(kit, long, 32, 21, seed), 9)
    line(0, 0, 1, 60, 81)
    line(0, 1, 1, 34, 82)
    shelf(0, 1, 49, () =>
      vase(
        kit,
        8,
        24,
        CLAY.map((v) => v * 1.4),
      ),
    )
    line(0, 2, 20, 41, 83)
    shelf(0, 2, 10, () => candle(kit, 4.6, 10))
    line(0, 3, 1, 60, 84)
    shelf(0, 4, 32, () => frame(kit, 'Manzara', 36, 27), 14)
    line(1, 0, 1, 38, 85)
    shelf(1, 0, 51, () => {
      const z = pile(kit, 4, 12)
      kit.at([0, 0, z], UP, () => vase(kit, 4.6, 11, WHITE))
    })
    shelf(1, 1, 31, () => frame(kit, 'Orman', 32, 30), 14)
    line(1, 2, 1, 60, 86)
    line(1, 3, 1, 30, 87)
    shelf(1, 3, 47, () => herb(kit, [0, 0, 0], 8, 27, 41))
    line(1, 4, 14, 46, 88)
    line(2, 0, 1, 60, 89)
    line(2, 1, 26, 35, 90)
    shelf(2, 1, 13, () => {
      vase(kit, 7, 18, WHITE)
      reeds(kit, 7, 17, [120, 84, 46], 6)
    })
    shelf(2, 2, 14, () => {
      const z = pile(kit, 3, 13)
      kit.at([0, 0, z], UP, () => candle(kit, 4, 8))
    })
    line(2, 2, 32, 28, 91)
    line(2, 3, 1, 44, 92)
    shelf(2, 4, 16, () => vase(kit, 9, 27, [40, 46, 34]))
    line(2, 4, 32, 28, 93)
  })
}

// A woven rug with stripes and a fringe at both short ends.
function rug(kit, [x0, x1], [y0, y1]) {
  kit.box('Yün', [x0, x1], [y0, y1], [0, 1.5], WOOL, {
    cell: 16,
    scale: 0.012,
    skip: '-z',
    shade: false,
  })
  const tint = [96, 58, 30],
    line = (x, y, k = 1) =>
      kit.box(
        'Yün',
        x,
        y,
        [1.5, 1.62],
        tint.map((v) => v * k),
        { cell: 30, scale: 0.012, skip: '-z', shade: false },
      )
  for (const [d, w] of [
    [10, 1.6],
    [14, 0.7],
  ]) {
    for (const y of [y0 + d, y1 - d - w]) line([x0 + d, x1 - d], [y, y + w])
    for (const x of [x0 + d, x1 - d - w]) line([x, x + w], [y0 + d, y1 - d])
  }
  // A thin lattice in the field.
  const part = 34
  for (let a = x0 + 20 - (y1 - y0); a < x1; a += part)
    for (const way of [1, -1]) {
      const pts = []
      for (let s = 0; s <= y1 - y0 - 40; s += 11) {
        const x = way > 0 ? a + s : x0 + x1 - a - s,
          y = y0 + 20 + s
        if (x > x0 + 20 && x < x1 - 20) pts.push([x, y])
      }
      for (let k = 1; k < pts.length; k++) {
        const [p, q] = [pts[k - 1], pts[k]]
        kit.face(
          'Yün',
          [
            [p[0] - 0.6, p[1], 1.56],
            [p[0] + 0.6, p[1], 1.56],
            [q[0] + 0.6, q[1], 1.56],
            [q[0] - 0.6, q[1], 1.56],
          ],
          [0, 0, 1],
          [112, 80, 48],
        )
      }
    }
  for (const [y, way] of [
    [y0, -1],
    [y1, 1],
  ])
    for (let x = x0 + 1.5; x < x1; x += 3.4)
      kit.box('Yün', [x, x + 1.1], way < 0 ? [y - 5, y] : [y, y + 5], [0.2, 0.9], WOOL, {
        shade: false,
        skip: '-z',
      })
}

function seats(kit, made, old, lamps) {
  const [dx, dy] = GROUP,
    // The table with what lies on it. Sofa and armchair are drawn in scripts/ev-koltuk.mjs.
    table = take(
      old,
      [750, 860, 90, 430, 1.8, 300],
      [0, 0, 0],
      (m, q) => m === 'Keten' || q.high[2] < 2,
    )
  put(made, table, [dx, dy, 0])
  rug(kit, [700, 1016], [150, 570])
  put(
    made,
    take(old, [740, 812, 20, 80, -1, 165], [0, 0, 0], (m, q) => m !== 'Renk'),
    [26, -72, 0],
  )
  lamps.push({ at: [823, -6, 126], tone: WARM, power: 0.4, dir: [0, 0, -1], beam: 0.8 })
  // A knitted pouf between table and stove, a side table with a cup by the armchair.
  kit.at([966, 212, 1.5], UP, () => {
    for (let k = 0; k < 9; k++) {
      const z = 3 + k * 4,
        r = 26 * Math.sin(Math.PI * (0.2 + (0.62 * (k + 0.5)) / 9)) ** 0.5
      kit.lathe(
        'Yün',
        [
          [r - 1.6, z - 2],
          [r + 0.6, z],
          [r - 1.6, z + 2],
        ],
        CLAY.map((v) => v * 1.7),
        { around: 30, uv: (p, a, b) => [b * 0.12, p[2] * 0.012] },
      )
    }
    kit.lathe(
      'Yün',
      [
        [22, 37],
        [12, 40],
        [0, 40.6],
      ],
      CLAY.map((v) => v * 1.7),
      { around: 30, uv: (p) => [p[0] * 0.02, p[1] * 0.02] },
    )
  })
  kit.solid(
    [
      [944, 190, 0],
      [988, 190, 0],
      [988, 234, 0],
      [944, 234, 0],
      [944, 190, 38],
      [988, 190, 38],
      [988, 234, 38],
      [944, 234, 38],
    ],
    [
      [4, 5, 6],
      [4, 6, 7],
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
  kit.at([800, 62, 0], UP, () => {
    kit.lathe(
      'Meşe',
      [
        [0, 0],
        [13, 0],
        [13, 2],
        [3, 3.4],
        [2.4, 5],
        [2.4, 46],
        [6, 48],
      ],
      WALNUT.map((v) => v * 0.9),
      { around: 24, uv: (p) => [p[2] * 0.00719, p[0] * 0.00719] },
    )
    kit.lathe(
      'Meşe',
      [
        [0, 48],
        [21, 48],
        [21, 50.4],
        [0, 50.4],
      ],
      WALNUT.map((v) => v * 0.9),
      { around: 32, uv: (p) => [p[0] * 0.00719, p[1] * 0.00719], gloss: 0.03 },
    )
    kit.at([-4, 4, 50.4], UP, () => pile(kit, 2, 21))
    kit.at([9, -8, 50.4], UP, () =>
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [3.4, 0],
          [4, 3],
          [4, 8],
          [3.6, 8],
          [3.5, 6.6],
          [0, 6.6],
        ],
        CLAY.map((v) => v * 1.6),
        { around: 16, gloss: 0.06 },
      ),
    )
  })
}
// Slim table behind the sofa, with a lamp, books and the rear loudspeakers.
function sofaTable(kit, lamps) {
  const [x, y, h] = [[628, 660], [214, 470], 74]
  kit.box(
    'Meşe',
    x,
    y,
    [h, h + 3.4],
    WALNUT.map((v) => v * 0.95),
    { grain: 'y', soft: 0.4, cell: 20, gloss: 0.03 },
  )
  kit.box(
    'Meşe',
    [x[0] + 3, x[1] - 3],
    [y[0] + 5, y[1] - 5],
    [18, 20.4],
    WALNUT.map((v) => v * 0.95),
    { grain: 'y', cell: 20 },
  )
  for (const b of [y[0] + 4, y[1] - 6])
    for (const a of [x[0] + 2, x[1] - 4])
      kit.box('Renk', [a, a + 2], [b, b + 2], [0, h], IRON, { gloss: 0.04 })
  const top = h + 3.4
  kit.at([644, 238, top], UP, () => {
    // Table lamp with a linen shade.
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [7, 0],
        [7.4, 1.4],
        [9.6, 8],
        [8.6, 16],
        [2.4, 21],
        [1.2, 22],
        [1.2, 30],
      ],
      CLAY.map((v) => v * 1.3),
      { around: 22, gloss: 0.06 },
    )
    kit.lathe(
      'Keten',
      [
        [15, 26],
        [11, 46],
      ],
      [255, 208, 138],
      { around: 28, gloss: -1, uv: (p, a, b) => [b * 0.14, p[2] * 0.03] },
    )
    kit.lathe(
      'Renk',
      [
        [14.8, 26],
        [15.1, 26],
        [15.1, 26.8],
      ],
      [120, 80, 40],
      { around: 28 },
    )
  })
  lamps.push({ at: [644, 238, top + 24], tone: WARM, power: 0.18 })
  lamps.push({ at: [644, 238, top + 48], tone: WARM, power: 0.22, dir: [0, 0, 1] })
  kit.at([645, 292, top], UP, () => pile(kit, 3, 30))
  kit.at([644, 338, top], UP, () => {
    vase(kit, 8, 24, WHITE)
    reeds(kit, 11, 40, [120, 84, 46], 17)
  })
  kit.at([645, 384, top], UP, () =>
    kit.lathe(
      'Meşe',
      [
        [0, 0],
        [7, 0],
        [13, 5],
        [14, 7],
        [13, 7],
        [7, 1.6],
        [0, 1.4],
      ],
      OAK,
      { around: 26, uv: (p) => [p[0] * 0.00719, p[1] * 0.00719] },
    ),
  )
  kit.at([644, 436, top], UP, () => candle(kit, 5, 11))
  kit.at([644, 452, top], UP, () => candle(kit, 4, 7))
  // Two baskets on the lower board.
  for (const b of [268, 416])
    kit.at([644, b, 20.4], UP, () => {
      for (let k = 0; k < 9; k++)
        kit.lathe(
          'Keten',
          [
            [13 + k * 0.16, k * 3],
            [14.2 + k * 0.16, k * 3 + 1.5],
            [13.1 + k * 0.16, k * 3 + 3],
          ],
          [104 - (k % 2) * 16, 66 - (k % 2) * 10, 34],
          { around: 26, uv: (p, a, c) => [c * 0.3, a] },
        )
      kit.lathe(
        'Renk',
        [
          [13, 24],
          [0, 24],
        ],
        [20, 11, 6],
        { around: 26 },
      )
    })
}

export function living(kit, seat, made, before, lamps) {
  mediaWall(kit, lamps)
  bookWall(kit, lamps)
  stove(kit, lamps)
  seats(kit, made, before.living, lamps)
  sofa(seat)
  armchair(seat, [872, 17], 114)
  sofaTable(kit, lamps)
  // The big plant now stands between the terrace door and the window.
  put(made, take(before.living, [868, 1018, 425, 575, -2, 260], [943, 500, 0]), [706, -26, 0], {
    size: 0.84,
    turn: 40,
  })
  // Loudspeakers in the ceiling above the sofa.
  for (const y of [250, 470])
    kit.at(
      [690, y, 284],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, -1],
      ],
      () => {
        kit.lathe(
          'Renk',
          [
            [10.4, 0],
            [10.4, 0.5],
            [9.6, 0.8],
            [9.6, 0.5],
          ],
          [180, 162, 138],
          { around: 28 },
        )
        kit.lathe(
          'Renk',
          [
            [9.6, 0.5],
            [6, 0.6],
            [3, 0.65],
            [0, 0.65],
          ],
          (a, b) => ((a + b) % 2 ? [70, 62, 52] : [104, 92, 78]),
          { around: 28 },
        )
      },
    )
}
