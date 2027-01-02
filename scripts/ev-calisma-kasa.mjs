// The computer of the study: a large black case with glass at the side (x = 0) and at the front,
// water cooled through hard tubes, with nine fans in every colour. y comes toward the one who sits
// at the desk. Sizes are centimetres. It can be switched off: what stands in the case and what shines
// there are nodes of their own, which src/bilgisayar-model.ts darkens. It also draws the blades of the
// fans and both small screens, src/bilgisayar.ts knows their places.
import { BLADE, FANS, PANELS, TOWER } from '../src/bilgisayar.ts'
import { Kit, circle } from './avlu-kati.mjs'
import { MATT, OUT, UP, plateOf } from './ev-ebeveyn-ortak.mjs'
import { block } from './ev-wc.mjs'
import {
  COAL,
  CYAN,
  GREY,
  PINK,
  SILVER,
  VIOLET,
  WHITE,
  blend,
  glowing,
  hue,
  tone,
} from './ev-calisma-masa.mjs'
import { flat, type } from './ev-yazi.mjs'

const [W, D, H] = TOWER.size,
  // The board stands on this plane, behind it run the cables.
  BOARD = W - 5,
  SHROUD = 14,
  inside = { shade: false, gloss: -1 },
  // Seen through the glass at the side: x toward the front, y up.
  SIDE = [
    [0, 1, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ]
// Steel in the dark of the case, what shines keeps its colour.
const dark = (tint) => (Math.max(...tint) < 90 ? tint.map((v) => v * 0.4) : tint)
const part = (kit, x, y, z, tint, more) => kit.box('Renk', x, y, z, dark(tint), { ...inside, ...more })
// Draws in the same turned frame of two kits: `goods` is what stands in the case, `light` what shines.
const both = ({ goods, light }, origin, axes, draw) =>
  goods.at(origin, axes, () => light.at(origin, axes, draw))

// One fan, seen from the front: its base, a ring of every colour and the cap in the middle. The blades
// between ring and cap turn.
function fan({ goods, light }, r, from) {
  goods.prism('Renk', circle(r + 1, 32), [0, 0.3], [4, 4, 5], { backs: false, gloss: -1 })
  light.lathe(
    'Renk',
    [
      [r + 0.1, 0.45],
      [r - 0.85, 0.45],
    ],
    (a, b) => hue(b / 48 + from),
    { around: 48, gloss: -1 },
  )
  goods.prism('Renk', circle(BLADE.from + 0.2, 20), [0.5, 0.85], [12, 12, 14], {
    backs: false,
    gloss: -1,
  })
}
// A fan in its frame, `deep` thick, with light around its edge.
function rotor(kits, r, from, deep = 2.4) {
  const { goods, light } = kits
  goods.prism('Renk', plateOf(r + 1.1, r + 1.1, 1.4, 3), [-deep, 0], [5, 5.4, 6.8], { gloss: -1 })
  light.lathe(
    'Renk',
    [
      [r + 1.12, -deep * 0.7],
      [r + 1.12, -deep * 0.3],
    ],
    (a, b) => hue(b / 32 + from),
    { around: 32, gloss: -1 },
  )
  fan(kits, r, from)
  // Screws in the corners.
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      goods.prism('Renk', circle(0.4, 8, [s * r * 0.92, t * r * 0.92]), [0, 0.2], [70, 74, 82], {
        gloss: -1,
        backs: false,
      })
}
// Steel, slots, ports and feet.
function shell(kit, light) {
  const wall = { shade: false, cell: 14, soft: 0.35, gloss: 0.07 }
  for (const y of [6, D - 10])
    for (const x of [2, W - 7]) kit.box('Renk', [x, x + 5], [y, y + 5], [0, 2], MATT, { shade: false })
  kit.box('Renk', [0, W], [0, D], [2, 4], COAL, wall)
  kit.box('Renk', [0, W], [0, D], [H - 2, H], COAL, wall)
  kit.box('Renk', [W - 1, W], [0, D], [4, H - 2], COAL, wall)
  kit.box('Renk', [0, W - 1], [0, 1], [4, H - 2], COAL, wall)
  for (const [x, y] of [
    [0, 0],
    [W - 1.4, D - 1.4],
  ])
    kit.box('Renk', [x, x + 1.4], [y, y + 1.4], [4, H - 2], COAL, wall)
  // Light along the edges of the glass: below, above and up the front corner.
  for (const z of [4.3, H - 2.3]) {
    glowing(
      light,
      [
        [-0.05, 1.6, z],
        [-0.05, D - 0.6, z],
      ],
      0.6,
      (k) => hue(k * 0.7 + 0.45),
      [-1, 0, 0],
      28,
    )
    glowing(
      light,
      [
        [0.6, D + 0.05, z],
        [W - 1.6, D + 0.05, z],
      ],
      0.6,
      (k) => hue(k * 0.3 + 0.15),
      [0, 1, 0],
      14,
    )
  }
  // The lid: a fine mesh over the radiator, the switch and its neighbours.
  for (let a = 0; a < 22; a++)
    for (let b = 0; b < 8; b++)
      kit.prism(
        'Renk',
        Array.from({ length: 6 }, (_, k) => [
          4 + b * 3.1 + (a & 1) * 1.5 + 0.72 * Math.cos((k * Math.PI) / 3),
          6 + a * 1.9 + 0.72 * Math.sin((k * Math.PI) / 3),
        ]),
        [H, H + 0.03],
        [1, 1, 1.2],
        { backs: false },
      )
  kit.rod('Renk', [W - 6, D - 5, H], [W - 6, D - 5, H + 0.5], 1.3, GREY, { around: 20, gloss: 0.14 })
  const ring = circle(1.6, 20, [W - 6, D - 5]).map(([x, y]) => [x, y, H + 0.06])
  glowing(light, [...ring, ring[0]], 0.4, () => CYAN)
  for (const x of [8, 11.4, 14.8])
    part(kit, [x, x + 1.7], [D - 5.6, D - 4.6], [H, H + 0.05], x > 14 ? [30, 70, 150] : [2, 2, 2], {
      skip: '-z',
    })
}
// Board with processor, memory, coolers and cables.
function board(kits) {
  const { goods: kit, light } = kits
  part(kit, [W - 1.6, W - 1], [1, D - 1.4], [4, H - 2], [9, 10, 13])
  part(kit, [BOARD, BOARD + 0.8], [4, 38], [SHROUD + 4, H - 9], [13, 16, 22])
  // Traces on the board.
  for (let k = 0; k < 9; k++)
    part(kit, [BOARD - 0.05, BOARD], [24 + k * 1.1, 24.3 + k * 1.1], [22, 34 + k * 0.7], [30, 44, 58])
  const steel = [40, 43, 51],
    x = (deep) => [BOARD - deep, BOARD]
  // Finned coolers around the processor, ports at the back.
  for (let k = 0; k < 7; k++) part(kit, x(3.4), [6, 11], [36 + k * 2.2, 37.6 + k * 2.2], steel)
  for (let k = 0; k < 6; k++) part(kit, x(3), [13 + k * 2.2, 14.6 + k * 2.2], [52.4, 56], steel)
  part(kit, x(4), [4, 6], [34, 55], [24, 26, 32])
  part(light, x(4.04), [4.8, 5.2], [38, 52], PINK)
  // Cooler of the chips, with the sign of the house: a roof and its door.
  part(kit, x(1.6), [24, 35], [19, 27], [32, 35, 42])
  light.at([BOARD - 1.66, 29.5, 23], SIDE, () => {
    glowing(
      light,
      [
        [-3.4, -0.4, 0],
        [0, 2.6, 0],
        [3.4, -0.4, 0],
      ],
      0.5,
      blend,
      [0, 0, 1],
      4,
    )
    glowing(
      light,
      [
        [-2.2, 0, 0],
        [-2.2, -2.6, 0],
        [2.2, -2.6, 0],
        [2.2, 0, 0],
      ],
      0.36,
      blend,
      [0, 0, 1],
      3,
    )
  })
  // Two drives below shields.
  for (const z of [30.4, 33]) part(kit, x(1.1), [12, 26], [z, z + 1.8], [46, 49, 58])
  // Four sticks of memory with light on their combs.
  for (let k = 0; k < 4; k++) {
    const y = 26.6 + k * 1.9
    part(kit, x(4.6), [y, y + 1], [36, 50], [22, 24, 30])
    for (let n = 0; n < 9; n++)
      part(
        light,
        [BOARD - 5.4, BOARD - 4.6],
        [y, y + 1],
        [36 + n * 1.555, 37.555 + n * 1.555],
        hue(k * 0.06 + n * 0.08),
      )
  }
  // The block on the processor. Its round screen shows how warm it is.
  both(kits, [BOARD, 18.6, 44], SIDE, () => {
    kit.prism('Renk', plateOf(5.4, 5.4, 1, 3), [0, 2.4], [7, 8, 10], { gloss: -1 })
    kit.prism('Renk', circle(4.7, 32), [2.4, 3.4], [3, 3.4, 5], { gloss: -1 })
    light.lathe(
      'Renk',
      [
        [4.7, 3.42],
        [4, 3.42],
      ],
      (a, b) => hue(b / 40),
      { around: 40, gloss: -1 },
    )
  })
  // Sleeved cables in combs.
  for (let n = 0; n < 9; n++)
    kit.tube(
      'Renk',
      [
        [BOARD - 1, 38.2, 46 - n * 1.05],
        [BOARD - 2.6, 39.8, 45.8 - n * 1.05],
        [BOARD - 1.6, 42, 45.4 - n * 1.05],
        [BOARD + 1.4, 43.4, 45 - n * 1.05],
      ],
      0.4,
      n % 3 === 1 ? VIOLET.map((v) => v * 0.7) : n % 3 ? [70, 74, 84] : [26, 28, 34],
      { around: 6, gloss: -1 },
    )
}
// The graphics card stands upright, its three fans toward the glass.
function card(kits) {
  const { goods: kit, light } = kits
  const [y0, y1, z0, z1] = [4, 40, SHROUD + 1, SHROUD + 14.6],
    x = 9
  part(kit, [x, x + 5.4], [y0, y1], [z0, z1], [20, 22, 28])
  for (let k = 0; k < 24; k++)
    part(
      kit,
      [x + 0.8, x + 4.8],
      [y0 + 1 + k * 1.44, y0 + 1.7 + k * 1.44],
      [z1, z1 + 0.5],
      [48, 52, 62],
    )
  both(kits, [x, 0, 0], SIDE, () => {
    // Slanted plates between the fans.
    for (const [a, b] of [
      [y0 + 11.6, 1],
      [y0 + 23.6, -1],
    ])
      kit.prism(
        'Renk',
        [
          [a - 1.6, z0 + 0.6],
          [a + 0.8, z0 + 0.6],
          [a + 1.6 + b, z1 - 0.6],
          [a - 0.8 + b, z1 - 0.6],
        ],
        [0, 0.7],
        dark([54, 58, 70]),
        { gloss: -1, backs: false },
      )
    for (const { at, r, hue } of FANS.filter(({ side }) => side))
      both(kits, [at[1], at[2], x - at[0]], UP, () => fan(kits, r, hue))
    glowing(
      light,
      [
        [y0 + 0.6, z1 - 0.35, 0.1],
        [y1 - 0.6, z1 - 0.35, 0.1],
      ],
      0.45,
      (k) => hue(k * 0.8),
      [0, 0, 1],
      28,
    )
    glowing(
      light,
      [
        [y0 + 0.6, z0 + 0.35, 0.1],
        [y1 - 0.6, z0 + 0.35, 0.1],
      ],
      0.45,
      (k) => hue(0.8 - k * 0.8),
      [0, 0, 1],
      28,
    )
  })
  // Its bracket and the cable into its top.
  part(kit, [x + 1, x + 4], [y1 - 3, y1 - 1.6], [SHROUD, z0], [60, 64, 74])
  for (let n = 0; n < 4; n++)
    kit.tube(
      'Renk',
      [
        [x + 1.4 + n * 0.9, 33, z1],
        [x + 2 + n * 0.9, 34, z1 + 4],
        [x + 6 + n * 0.9, 37, z1 + 5],
        [BOARD - 1, 40.4, z1 + 3 - n],
      ],
      0.36,
      n % 2 ? PINK.map((v) => v * 0.6) : [66, 70, 80],
      { around: 6, gloss: -1 },
    )
}
// Water in every colour: a tall glass with its pump, a radiator below the lid, hard tubes between.
function water(room, { goods: kit, light }) {
  const [x, y] = [16, 46.4],
    z = [SHROUD + 1, SHROUD + 34],
    liquid = (k) => blend(k).map((v) => Math.min(255, v * 0.86 + 26))
  kit.rod('Renk', [x, y, SHROUD], [x, y, z[0] + 4], 4, dark([24, 26, 32]), { around: 24, gloss: -1 })
  light.at([x, y, 0], UP, () =>
    light.lathe(
      'Renk',
      Array.from({ length: 9 }, (_, k) => [2.7, z[0] + 4 + ((z[1] - z[0] - 9) * k) / 8]),
      (a, b) => liquid(a / 8).map((v) => v * (0.62 + 0.38 * Math.abs(Math.sin(b * 0.39)))),
      { around: 24, gloss: -1 },
    ),
  )
  room.at([x, y, 0], UP, () =>
    room.lathe(
      'Cam',
      [
        [3.3, z[0] + 4],
        [3.3, z[1] - 3],
      ],
      [220, 232, 246],
      { around: 24, gloss: -0.16 },
    ),
  )
  kit.rod('Renk', [x, y, z[1] - 3], [x, y, z[1]], 3.7, dark([30, 33, 40]), { around: 24, gloss: -1 })
  const hose = (path, from, to) => {
    // Round the corners of the hard tubes.
    const points = []
    path.forEach((p, k) => {
      const [a, b] = [path[k - 1], path[k + 1]]
      if (!a || !b) return void points.push(p)
      const near = (q) => {
        const l = Math.hypot(...p.map((v, n) => q[n] - v))
        return p.map((v, n) => v + ((q[n] - v) / l) * Math.min(1.6, l / 2))
      }
      const [u, v] = [near(a), near(b)]
      for (const q of [0, 0.25, 0.5, 0.75, 1])
        points.push(p.map((c, n) => (1 - q) ** 2 * u[n] + 2 * q * (1 - q) * c + q * q * v[n]))
    })
    light.tube(
      'Renk',
      points,
      0.72,
      (a, b) =>
        liquid(from + ((to - from) * a) / (points.length - 1)).map(
          (v) => v * (0.6 + 0.4 * Math.abs(Math.sin(b * 0.785))),
        ),
      { around: 8, gloss: -1 },
    )
    for (const end of [path[0], path.at(-1)])
      kit.at(end, UP, () =>
        kit.box('Renk', [-1, 1], [-1, 1], [-1, 1], SILVER, { ...inside, soft: 0.4 }),
      )
  }
  const block = BOARD - 3
  hose(
    [
      [block, 16, 42],
      [block - 5, 16, 42],
      [block - 5, 16, 32],
      [14.6, 16, 32],
      [14.6, 16, 29.8],
    ],
    0.1,
    0.35,
  )
  hose(
    [
      [block, 21.4, 46],
      [block - 4, 21.4, 46],
      [block - 4, 21.4, H - 8],
    ],
    0.55,
    0.8,
  )
  hose(
    [
      [14.6, 30, 29.8],
      [14.6, 30, 33],
      [16, 46.4, 33],
    ],
    0.35,
    0.45,
  )
  hose(
    [
      [16, 46.4, z[1]],
      [16, 46.4, H - 8],
    ],
    0.9,
    1,
  )
  // The radiator and the edges of its three fans.
  part(kit, [4, W - 4], [5, 53], [H - 5.4, H - 2.4], [16, 17, 21])
  for (let k = 0; k < 30; k++)
    part(kit, [3.95, 4], [6 + k * 1.56, 6.7 + k * 1.56], [H - 5, H - 2.8], [54, 58, 68])
  for (let k = 0; k < 3; k++) {
    part(kit, [4, W - 4], [5.4 + k * 16, 20.6 + k * 16], [H - 8, H - 5.6], [12, 13, 16])
    glowing(
      light,
      [
        [3.9, 6 + k * 16, H - 6.8],
        [3.9, 20 + k * 16, H - 6.8],
      ],
      0.7,
      (q) => hue(q * 0.4 + k * 0.25),
      [-1, 0, 0],
      8,
    )
  }
}
// The cover of the power supply with a small screen that shows how the machine is doing.
function shroud({ goods: kit, light }) {
  part(kit, [1, W - 1], [1, D - 5], [4, SHROUD], [14, 15, 19])
  glowing(
    light,
    [
      [1.4, 1.6, SHROUD + 0.04],
      [1.4, D - 6, SHROUD + 0.04],
    ],
    0.5,
    (k) => hue(k * 0.6 + 0.4),
    [0, 0, 1],
    24,
  )
  const { x, y, z } = PANELS.cover
  kit.at([x, 0, 0], SIDE, () => flat(kit, y, z, [4, 5, 9], 0.01))
  light.at([x, 0, 0], SIDE, () => {
    type(light, 'DAG EVI', [4, 10.8], 0.36, WHITE, 0.03)
    glowing(
      light,
      [
        [4, 6.6, 0.03],
        [18.6, 6.6, 0.03],
      ],
      0.3,
      blend,
      [0, 0, 1],
      10,
    )
  })
}
// Returns what stands in the case and what shines there, two kits of their own.
export function tower(kit, lamps) {
  const kits = { goods: new Kit(), light: new Kit() }
  for (const one of Object.values(kits)) one.frame = kit.frame
  shell(kit, kits.light)
  board(kits)
  card(kits)
  water(kit, kits)
  shroud(kits)
  // Three large fans behind the front glass, one at the back.
  for (const { at, r, hue } of FANS.filter(({ side }) => !side))
    both(kits, at, OUT, () => rotor(kits, r, hue))
  const glass = (corners, n) => kit.face('Cam', corners, n, [10, 12, 16], { gloss: -0.2 })
  glass(
    [
      [0, 1.4, 4],
      [0, D, 4],
      [0, D, H - 2],
      [0, 1.4, H - 2],
    ],
    [-1, 0, 0],
  )
  glass(
    [
      [0, D, 4],
      [W - 1.4, D, 4],
      [W - 1.4, D, H - 2],
      [0, D, H - 2],
    ],
    [0, 1, 0],
  )
  block(kit, [1, W - 1], [1, D - 1], [2, H - 1])
  for (const [y, z, k] of [
    [12, 40, 0.55],
    [30, 26, 0.72],
    [48, 50, 0.86],
  ])
    lamps.push({ at: kit.place([-6, y, z]), tone: tone(hue(k)), power: 0.04 })
  lamps.push({ at: kit.place([W / 2, D + 6, 34]), tone: tone(hue(0.72)), power: 0.06 })
  return kits
}
