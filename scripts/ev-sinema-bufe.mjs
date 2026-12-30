// The snack bar in the dormer, below its window: a counter from cheek to cheek with a small machine
// for popcorn, a small fridge full of drinks and an open shelf. Seen from the front: x runs to
// the right, y comes out of the wall, z counts from the floor. Sizes are centimetres.
import { SCALE, paint, random } from './avlu-sekil.mjs'
import { circle, write } from './avlu-kati.mjs'
import { MATT, OUT, UP, ribs } from './ev-ebeveyn-ortak.mjs'
import { COAL, GREY, SILVER, glowing, slim } from './ev-calisma-masa.mjs'
import { wash, wood } from './ev-cati-esya.mjs'
import { flat, type } from './ev-yazi.mjs'
import { block } from './ev-wc.mjs'
import { heap, kernel, loft } from './ev-sinema-sekil.mjs'
import { RED, bucket, can } from './ev-sinema-puf.mjs'

const WALNUT = [58, 32, 17],
  DARK = [44, 24, 13],
  GOLD = paint(222, 172, 84),
  WARM = [255, 206, 138],
  AMBER = [1, 0.7, 0.4],
  COLD = [0.8, 0.92, 1],
  STONE = [30, 29, 33]
export const BAR = { long: 188, deep: 50, high: 74 }

export function buffet(kit, lamps) {
  const { long, deep, high } = BAR,
    board = { cell: 22, soft: 0.25 },
    // The niche of the fridge.
    [a, b] = [66, 122]
  kit.box('Renk', [0, long], [0, deep - 6], [0, 6.4], MATT, { cell: 60, shade: false })
  wood(kit, [0, long], [0, deep - 1.4], [6.4, 8.6], WALNUT, { ...board, scale: 0.98 / long })
  for (const x of [0, a - 2.2, b, long - 2.2])
    wood(kit, [x, x + 2.2], [0, deep - 1.4], [8.6, high - 3], WALNUT, { ...board, grain: 'z' })
  kit.box('Renk', [2, long - 2], [0, 1.2], [8.6, high - 3], [6, 5, 5], { cell: 30 })
  // A top of dark stone with a warm line of light below its front edge.
  kit.box('Taş', [0, long], [0, deep], [high - 3, high], STONE, {
    cell: 14,
    soft: 0.3,
    gloss: 0.04,
    shade: false,
    scale: SCALE.Meşe * 0.6,
  })
  block(kit, [0, long], [0, deep], [high - 3, high])
  const warm = () => WARM
  glowing(
    kit,
    [
      [2, deep - 0.9, high - 3.08],
      [long - 2, deep - 0.9, high - 3.08],
    ],
    0.9,
    warm,
    [0, 0, -1],
    12,
  )
  wash(kit, lamps, [4, deep + 1.6, high - 6], [long - 4, deep + 1.6, high - 6], 9, 0.022, () =>
    AMBER.map((v) => v * 255),
  )
  // Two wide drawers with ribs on the left.
  for (const z of [
    [9.2, 38.6],
    [40.2, high - 4.6],
  ]) {
    kit.box('Meşe', [2.6, a - 2.6], [deep - 4, deep - 2.4], z, DARK, { shade: false, cell: 30 })
    ribs(kit, [2.8, a - 2.8], deep - 2.4, z, { wide: 3, deep: 1.5, tint: DARK })
  }
  block(kit, [2.4, a - 2.4], [4, deep - 2], [9, high - 4])
  kit.at([(a + b) / 2, 25, 8.6], UP, () => fridge(kit, lamps))
  shelves(kit, lamps, [b + 2.2, long - 2.2], [8.6, high - 3], deep)
  kit.at([20, 25, high], UP, () => machine(kit, lamps))
  // Beside the machine: full buckets and a jar of corn. Under the window it stays low.
  kit.at([45.5, 31, high], UP, () => bucket(kit, 6, 11, 26, 5))
  kit.at([58, 22, high], UP, () => bucket(kit, 6, 11, 26, 8))
  kit.at([57.5, 38, high], UP, () => jar(kit))
  tray(kit, [138, 28, high])
}

// 49 wide, 45 deep, 62 high, with a door of glass.
function fridge(kit, lamps) {
  const [w, d, h] = [24.4, 22.4, 61.6],
    IN = paint(168, 178, 190),
    [x, back, low, top] = [w - 3, -d + 4, 12, h - 4]
  // The housing around the open box.
  for (const s of [-1, 1])
    kit.box('Renk', s < 0 ? [-w, -x] : [x, w], [-d, d - 3], [0, h], COAL, { ...slim, cell: 20 })
  kit.box('Renk', [-x, x], [-d, d - 3], [top, h], COAL, { ...slim, cell: 20 })
  kit.box('Renk', [-x, x], [-d, d - 3], [0, low], COAL, { ...slim, cell: 20 })
  kit.box('Renk', [-x, x], [-d, back], [low, top], IN, { cell: 8, shade: false })
  for (const s of [-1, 1])
    kit.box('Renk', s < 0 ? [-x, -x + 0.2] : [x - 0.2, x], [back, d - 3], [low, top], IN, {
      cell: 8,
      shade: false,
    })
  kit.box('Renk', [-x, x], [back, d - 3], [low, low + 0.2], IN, { cell: 8, shade: false })
  block(kit, [-w, w], [-d, back], [0, h])
  block(kit, [-w, -x], [-d, d - 3], [0, h])
  block(kit, [x, w], [-d, d - 3], [0, h])
  block(kit, [-w, w], [-d, d - 3], [0, low])
  // Light in both front corners.
  for (const s of [-1, 1]) {
    kit.box(
      'Renk',
      [s * (x - 0.8) - 0.4, s * (x - 0.8) + 0.4],
      [d - 4.6, d - 3.8],
      [low + 1, top - 1],
      [226, 242, 255],
      { shade: false, gloss: -1 },
    )
    for (const z of [18, 32, 46, 55])
      lamps.push({ at: kit.place([s * (x - 3), d - 6, z]), tone: COLD, power: 0.022 })
  }
  // Two grates of steel, the drinks on them.
  const levels = [low + 0.2, 36.4, 48.4 - 0.4]
  for (const z of levels.slice(1)) {
    for (let k = 0; k < 15; k++)
      kit.box(
        'Renk',
        [-x + 1.2 + k * 2.9, -x + 1.5 + k * 2.9],
        [back, d - 6],
        [z - 0.4, z],
        SILVER,
        slim,
      )
    for (const y of [back + 2, 0, d - 6.4])
      kit.box('Renk', [-x + 0.2, x - 0.2], [y, y + 0.5], [z - 0.8, z - 0.3], SILVER, slim)
  }
  // Bottles below, cans above. The rows behind are seen between those in front.
  for (let k = 0; k < 6; k++)
    for (const y of [10.6, 2.6])
      kit.at([-17.4 + k * 7, y, levels[0]], UP, () =>
        bottle(kit, (k >> 1) + (y > 5 ? 0 : 1), y > 5 ? 18 : 10),
      )
  for (const [n, z] of levels.slice(1).entries())
    for (let k = 0; k < 6; k++)
      for (const y of [11, 3.8]) {
        // One has been taken out.
        if (n === 1 && k === 4 && y > 5) continue
        kit.at([-17.2 + k * 6.9, y, z], UP, () =>
          kit.at([0, 0, 0], shorter(n ? 0.76 : 0.92), () =>
            can(kit, n ? 3 + (k >> 1) : k >> 1, 0, y > 5 ? 18 : 10),
          ),
        )
      }
  // The door: a frame, the glass, the bar to pull it and a small display.
  const front = [d - 2.8, d]
  for (const s of [-1, 1])
    kit.box('Renk', s < 0 ? [-w, -w + 3] : [w - 3, w], front, [6.6, h], [6, 6, 7], {
      ...slim,
      soft: 0.3,
      cell: 20,
    })
  for (const z of [
    [6.6, 11.6],
    [h - 3.8, h],
  ])
    kit.box('Renk', [-w + 3, w - 3], front, z, [6, 6, 7], { ...slim, cell: 20 })
  kit.face(
    'Cam',
    [
      [-w + 3, d - 0.9, 11.6],
      [w - 3, d - 0.9, 11.6],
      [w - 3, d - 0.9, h - 3.8],
      [-w + 3, d - 0.9, h - 3.8],
    ],
    [0, 1, 0],
    [170, 205, 235],
    { gloss: -0.22 },
  )
  // Two streaks of light on it.
  for (const [p, q] of [
    [-12, 5],
    [-4.6, 2],
  ])
    kit.face(
      'Cam',
      [
        [p, d - 0.85, 12],
        [p + q, d - 0.85, 12],
        [p + q + 12, d - 0.85, h - 4],
        [p + 12, d - 0.85, h - 4],
      ],
      [0, 1, 0],
      [225, 235, 255],
      { gloss: -0.3 },
    )
  kit.rod('Renk', [-w + 1.7, d + 2.4, 20], [-w + 1.7, d + 2.4, 48], 0.75, SILVER, {
    around: 12,
    gloss: 0.12,
  })
  for (const z of [23, 45])
    kit.rod('Renk', [-w + 1.7, d, z], [-w + 1.7, d + 2.4, z], 0.5, SILVER, { around: 8, gloss: 0.1 })
  kit.at([0, d, h - 1.9], OUT, () => {
    flat(kit, [-3.4, 3.4], [-1.1, 1.1], [1, 1, 2], 0.03)
    type(kit, '4 C', [-1.7, 0.72], 0.2, paint(120, 214, 255), 0.06)
  })
  for (let k = 0; k < 16; k++)
    kit.box('Renk', [-18 + k * 2.3, -16.6 + k * 2.3], [d - 3, d - 2.6], [2, 5.4], [1, 1, 1.4], slim)
  lamps.push({ at: kit.place([0, d + 14, 30]), tone: COLD, power: 0.05 })
}
const shorter = (k) => [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, k],
]
const JUICE = [
  [paint(236, 134, 28), paint(250, 226, 170), paint(240, 240, 236)],
  [paint(120, 176, 214), paint(236, 244, 250), paint(40, 100, 190)],
  [paint(46, 18, 12), paint(196, 24, 32), paint(200, 24, 32)],
  [paint(60, 150, 70), paint(236, 240, 210), paint(230, 190, 50)],
]
function bottle(kit, kind, around) {
  const [drink, label, cap] = JUICE[kind % JUICE.length]
  kit.lathe(
    'Renk',
    [
      [0, 0],
      [2.7, 0],
      [3.1, 0.8],
      [3.1, 4.6],
      [3.16, 4.6],
      [3.16, 4.6],
      [3.16, 11.6],
      [3.16, 11.6],
      [3.1, 11.6],
      [2.9, 14],
      [1.6, 17.6],
      [1.3, 18.4],
      [1.3, 19.6],
      [1.5, 19.6],
      [1.5, 19.6],
      [1.5, 21.4],
      [1.4, 21.7],
      [0, 21.7],
    ],
    (a, b) =>
      (a > 12 ? cap : a > 4 && a < 7 ? label : drink).map(
        (v) => v * (0.62 + 0.5 * Math.cos((b / around) * 2 * Math.PI - 0.9) ** 2),
      ),
    { around, gloss: 0.08 },
  )
  kit.at([0, 3.2, 8.2], OUT, () => kit.prism('Renk', circle(1.5, 14), [0, 0.05], cap, { backs: false }))
}

// The machine: a red foot and roof, glass between golden posts, the kettle and a heap of popcorn.
function machine(kit, lamps) {
  const [w, d] = [15, 12.6]
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      kit.rod('Renk', [a * 12.4, b * 10, 1.2], [a * 12.4, b * 10, 0], 1.3, COAL, { around: 12 })
  loft(kit, 'Renk', [w, d], [1.2, 10], RED, { r: 1.4, e: 0.5, gloss: 0.06 })
  loft(kit, 'Renk', [w + 0.5, d + 0.5], [10, 11.2], GOLD, { r: 1.4, e: 0.4, gloss: 0.08, solid: false })
  // The drawer for kernels that did not pop, a switch and its lamp.
  kit.at([0, d, 5.4], OUT, () => {
    kit.box(
      'Renk',
      [-7.4, 7.4],
      [-2.6, 2.6],
      [0, 0.4],
      RED.map((v) => v * 0.8),
      { ...slim, soft: 0.15 },
    )
    kit.box('Renk', [-2.4, 2.4], [-0.5, 0.5], [0.4, 1.3], GOLD, { ...slim, soft: 0.3 })
    kit.box('Renk', [10, 12], [-0.6, 2], [0, 0.6], COAL, slim)
    kit.prism('Renk', circle(0.5, 12, [11, -1.9]), [0, 0.3], paint(255, 170, 60), {
      gloss: -1,
      backs: false,
    })
  })
  const [low, top] = [11.2, 36]
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      kit.rod('Renk', [a * (w - 1), b * (d - 1), low], [a * (w - 1), b * (d - 1), top], 0.7, GOLD, {
        around: 10,
        gloss: 0.1,
      })
  for (const [p, q, n] of [
    [
      [-w + 1, d - 1],
      [w - 1, d - 1],
      [0, 1, 0],
    ],
    [
      [-w + 1, 1 - d],
      [w - 1, 1 - d],
      [0, -1, 0],
    ],
    [
      [w - 1, 1 - d],
      [w - 1, d - 1],
      [1, 0, 0],
    ],
    [
      [1 - w, 1 - d],
      [1 - w, d - 1],
      [-1, 0, 0],
    ],
  ])
    kit.face(
      'Cam',
      [
        [...p, low],
        [...q, low],
        [...q, top],
        [...p, top],
      ],
      n,
      [255, 232, 196],
      { gloss: -0.3 },
    )
  // A floor of steel, the heap higher on the left where it falls from the kettle.
  kit.box('Renk', [-w + 1, w - 1], [-d + 1, d - 1], [low, low + 0.3], SILVER, { cell: 8, shade: false })
  kit.at([0, 0, low + 0.3], UP, () =>
    heap(kit, [w - 1.8, d - 1.8], 8.4, 120, 21, { round: false, size: 1.2 }),
  )
  // The kettle hangs from the roof and is tipped. Its lid stands open.
  const steel = (a, b) =>
    SILVER.map((v) => v * (0.62 + 0.6 * Math.cos((b / 28) * 2 * Math.PI + 0.6) ** 4))
  kit.at(
    [1, 0, 25],
    [
      [0.97, 0, 0.24],
      [0, 1, 0],
      [-0.24, 0, 0.97],
    ],
    () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [4.6, 0],
          [5.6, 0.8],
          [6, 2],
          [6, 5.4],
          [6.4, 5.6],
          [6.4, 6],
          [5.8, 6],
          [5.6, 5.2],
          [0, 5],
        ],
        steel,
        { around: 28, gloss: 0.1 },
      )
      const r = random(4)
      for (let k = 0; k < 16; k++) {
        const q = k * 2.4,
          m = 5 * Math.sqrt((k + 0.5) / 16)
        kernel(kit, [m * Math.cos(q), m * Math.sin(q), 5.8 + r()], 1.1, r)
      }
      kit.rod('Renk', [0, 0, 5], [0, 0, 11.4], 0.45, SILVER, { around: 8, gloss: 0.1 })
      kit.rod('Renk', [6, 0, 3.4], [10.6, 0, 4.6], 0.5, SILVER, { around: 8, gloss: 0.1 })
      kit.rod('Renk', [10.4, 0, 4.5], [12.4, 0, 5], 0.8, COAL, { around: 10 })
    },
  )
  // Popcorn on its way down.
  const r = random(9)
  for (let k = 0; k < 7; k++) kernel(kit, [-6.4 - 2.6 * r(), (r() - 0.5) * 7, low + 11 + k * 1.5], 1, r)
  // The roof with its lamp, and the sign on it.
  kit.box('Renk', [-w + 2.4, w - 2.4], [-d + 2.4, d - 2.4], [top - 0.5, top], [255, 226, 168], {
    shade: false,
    gloss: -1,
  })
  loft(kit, 'Renk', [w + 0.7, d + 0.7], [top, top + 1.6], GOLD, { r: 1.6, e: 0.4, gloss: 0.08 })
  loft(kit, 'Renk', [w, d], [top + 1.6, top + 9.4], RED, { r: 1.4, e: 0.5, gloss: 0.06 })
  loft(kit, 'Renk', [w + 0.5, d + 0.5], [top + 9.4, top + 10.6], GOLD, { r: 1.5, e: 0.5, gloss: 0.08 })
  kit.at([0, d + 0.05, top + 5.5], OUT, () => {
    kit.box('Renk', [-w + 1.6, w - 1.6], [-2.9, 2.9], [0, 0.35], paint(250, 236, 206), {
      ...slim,
      soft: 0.1,
    })
    kit.at([0, -1.7, 0.36], UP, () => write(kit, 'POPCORN', 3.4, 0.62, RED, 0.05, 0.66))
  })
  // Bunting of red and white below the roof.
  kit.at([0, d + 0.1, top], OUT, () => {
    const s = w / 6
    for (let k = 0; k < 12; k++) {
      const x = -w + k * s
      kit.prism(
        'Renk',
        [
          [x, 0],
          [x + s, 0],
          [x + s, -1.6],
          [x + s / 2, -2.6],
          [x, -1.6],
        ],
        [0, 0.2],
        k % 2 ? RED : paint(246, 238, 220),
        { gloss: 0.01 },
      )
    }
  })
  for (const [x, y, z, power] of [
    [-7, 0, top - 4, 0.05],
    [7, 0, top - 4, 0.05],
    [0, d + 9, low + 12, 0.09],
    [-w - 8, 2, low + 14, 0.05],
    [w + 8, 2, low + 14, 0.05],
  ])
    lamps.push({ at: kit.place([x, y, z]), tone: AMBER, power })
}
function jar(kit) {
  const r = random(12)
  kit.lathe(
    'Renk',
    [
      [0, 0.3],
      [4, 0.3],
      [4, 9],
      [0, 9.4],
    ],
    () => paint(224, 150, 40).map((v) => v * (0.6 + 0.6 * r())),
    { around: 30, gloss: 0.03 },
  )
  kit.lathe(
    'Cam',
    [
      [4.4, 0],
      [4.4, 12],
      [3.9, 13],
    ],
    [240, 246, 255],
    { around: 24, gloss: -0.5 },
  )
  kit.lathe(
    'Renk',
    [
      [4.3, 13],
      [4.3, 14.8],
      [4, 15.2],
      [0, 15.2],
    ],
    GREY,
    { around: 26, gloss: 0.1 },
  )
}
// Glasses upside down on a tray, with a can beside them.
function tray(kit, at) {
  kit.at(at, UP, () => {
    loft(kit, 'Meşe', [22, 13], [0, 1.4], WALNUT, { r: 3, e: 0.4, gloss: 0.02, solid: false })
    for (const [x, y] of [
      [-14, -5],
      [-5, -5],
      [4, -5],
      [-9.6, 4.4],
      [-0.6, 4.4],
    ])
      kit.at([x, y, 1.4], UP, () => {
        kit.lathe(
          'Cam',
          [
            [3.4, 0],
            [3.5, 4],
            [2.9, 9.6],
            [2.9, 9.6],
            [0, 9.6],
          ],
          [225, 236, 255],
          { around: 20, gloss: -0.75 },
        )
        kit.lathe(
          'Renk',
          [
            [3.5, 0],
            [3.5, 0.25],
          ],
          paint(150, 165, 190),
          { around: 20, gloss: 0.1 },
        )
      })
    kit.at([14, 0, 1.4], UP, () => can(kit, 0, 14))
  })
}
// Open shelves on the right: paper buckets, snacks and films, lit from above.
function shelves(kit, lamps, [x0, x1], [z0, z1], deep) {
  const mid = (z0 + z1) / 2,
    r = random(31)
  wood(kit, [x0, x1], [1.2, deep - 4], [mid - 1, mid + 1], WALNUT, { cell: 20, soft: 0.25 })
  block(kit, [x0, x1], [1.2, deep - 4], [mid - 1, mid + 1])
  for (const z of [mid - 1, z1]) {
    kit.box('Renk', [x0 + 1, x1 - 1], [4, 5], [z - 0.6, z - 0.1], WARM, { shade: false, gloss: -1 })
    for (const x of [x0 + 12, (x0 + x1) / 2, x1 - 12])
      lamps.push({ at: kit.place([x, 10, z - 4]), tone: AMBER, power: 0.05 })
  }
  // Stacked paper buckets, still empty, and bowls.
  for (const [k, x] of [x0 + 10, x0 + 25].entries())
    for (let n = 0; n < 4 - k; n++)
      kit.at([x, 26, mid + 1 + n * 3], UP, () => bucket(kit, 6.4, 11.5, 0, 1))
  for (let n = 0; n < 4; n++)
    kit.at([x0 + 45, 25, mid + 1 + n * 2.2], UP, () =>
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [4, 0],
          [8, 4.4],
          [9.4, 8],
          [9.1, 8],
          [7.6, 4.8],
          [0, 0.8],
        ],
        [paint(40, 44, 58), paint(120, 60, 50), paint(200, 186, 160), paint(60, 84, 88)][n],
        { around: 28, gloss: 0.05 },
      ),
    )
  // Films, some leaning.
  let x = x0 + 2
  while (x < x1 - 8) {
    const tint = [
      paint(26, 40, 88),
      paint(18, 18, 22),
      paint(140, 30, 34),
      paint(30, 90, 96),
      paint(190, 140, 50),
      paint(90, 50, 120),
    ][Math.floor(r() * 6)]
    kit.box('Renk', [x, x + 1.4], [18, 31.6], [z0, z0 + 17.2], tint, slim)
    kit.box(
      'Renk',
      [x + 0.25, x + 1.15],
      [31.6, 31.66],
      [z0 + 4 + 3 * r(), z0 + 14],
      [200, 196, 186].map((v) => v * (0.3 + 0.6 * r())),
      slim,
    )
    x += r() > 0.93 ? 4 : 1.52
  }
}
