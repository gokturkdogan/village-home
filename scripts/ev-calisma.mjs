// The study left of the stairs: a desk from wall to wall with three screens and all that belongs to
// them, shelves, a seat in the dormer and a corner for records. The things on the desk are in
// scripts/ev-calisma-masa.mjs. Sizes are plan centimetres, z counts from the floor.
import { paint, random } from './avlu-sekil.mjs'
import { circle } from './avlu-kati.mjs'
import { gamer, headset, sack } from './ev-cocuk.mjs'
import { FLOOR, STUDY, lining } from './ev-cati-olcu.mjs'
import { MATT, OUT, UP, facingWall, plateOf, print } from './ev-ebeveyn-ortak.mjs'
import { books, slats } from './ev-esya.mjs'
import { herb } from './ev-mutfak.mjs'
import { block } from './ev-wc.mjs'
import { cover, rug, seat, wash, wood } from './ev-cati-esya.mjs'
import { browser, editor, terminal } from './ev-calisma-ekran.mjs'
import {
  COAL,
  CYAN,
  GREY,
  PINK,
  SILVER,
  TOWER,
  VIOLET,
  WHITE,
  blend,
  deck,
  glowing,
  hue,
  keyboard,
  lightBar,
  macbook,
  microphone,
  monitor,
  mouse,
  mug,
  pad,
  shine,
  slim,
  soundBar,
  speaker,
  tone,
  tower,
} from './ev-calisma-masa.mjs'
import { flat, type } from './ev-yazi.mjs'

const [X0, X1] = STUDY.x,
  [Y0, Y1] = STUDY.y,
  WALNUT = [92, 52, 27],
  DARK = [40, 25, 16],
  SLATE = paint(70, 76, 88),
  // Where one sits, and the top of the desk.
  MID = 165,
  TOP = 74,
  DEEP = 80
const solid = (kit, x, y, z) => block(kit, x, y, z),
  high = (x, y) => lining(x, y) - FLOOR
// Everything on and around the desk. y comes out of the wall behind it.
function desk(kit, lamps) {
  facingWall(kit, 'rear', [0, Y0], () => {
    const [x0, x1] = [X0 + 6, X1 - 4]
    wood(kit, [x0, x1], [2, DEEP], [TOP - 3.6, TOP], WALNUT, { cell: 14, scale: 0.0036 })
    solid(kit, [x0, x1], [2, DEEP], [TOP - 3.6, TOP])
    // Black steel below: two frames, a beam and a tray for the cables.
    for (const x of [x0 + 10, 252]) {
      for (const y of [8, DEEP - 12])
        kit.box('Renk', [x, x + 5], [y, y + 5], [2, TOP - 3.6], MATT, { ...slim, soft: 0.4 })
      kit.box('Renk', [x, x + 5], [6, DEEP - 6], [0, 2.4], MATT, { ...slim, soft: 0.4 })
    }
    kit.box('Renk', [x0 + 14, 254], [9, 12], [TOP - 9, TOP - 3.6], MATT, slim)
    kit.box('Renk', [90, 230], [14, 28], [TOP - 13, TOP - 12], MATT, slim)
    // Light behind the desk and under its front edge.
    glowing(
      kit,
      [
        [x0 + 2, 1.4, TOP - 0.4],
        [x1 - 2, 1.4, TOP - 0.4],
      ],
      1.4,
      blend,
      [0, 0, 1],
      40,
    )
    glowing(
      kit,
      [
        [x0 + 2, DEEP - 2, TOP - 3.7],
        [x1 - 2, DEEP - 2, TOP - 3.7],
      ],
      1.2,
      blend,
      [0, 0, -1],
      40,
    )
    wash(kit, lamps, [x0, 5, TOP + 7], [x1, 5, TOP + 7], 7, 0.05)
    wash(kit, lamps, [x0, DEEP + 1, TOP - 10], [x1, DEEP + 1, TOP - 10], 6, 0.06)
    drawers(kit, [262, 322])
    subwoofer(kit, [66, 26])
    screens(kit, lamps)
    // What the hands need.
    kit.at([MID + 14, 58, TOP], UP, () => {
      pad(kit, [45, 18], lamps)
      kit.at([-13, 1.5, 0.35], UP, () => keyboard(kit))
      kit.turn([23, 3, 0.35], -8, () => mouse(kit))
    })
    kit.turn([112, 58, TOP], -12, () => deck(kit))
    kit.at([98, 70, TOP], UP, () => microphone(kit))
    kit.turn([236, 66, TOP], 30, () => mug(kit, SLATE))
    kit.turn([44, 47, TOP], -16, () => macbook(kit, lamps))
    for (const [x, way] of [
      [71, -1],
      [259, 1],
    ])
      kit.turn([x, 17, TOP], way * 20, () => {
        kit.box('Renk', [-9, 9], [-9, 10], [0, 3], MATT, { ...slim, soft: 0.6 })
        kit.at([0, 0, 3], UP, () => speaker(kit, 0.94))
      })
    // The headphones on their stand.
    kit.turn([282, 62, TOP], 24, () => {
      kit.prism('Renk', circle(6.4, 28), [0, 1.2], COAL, { gloss: 0.08 })
      const ring = circle(6.45, 28).map(([x, y]) => [x, y, 1.24])
      glowing(kit, [...ring, ring[0]], 0.5, (k) => hue(k))
      kit.rod('Renk', [0, 0, 1.2], [0, 0, 26], 0.9, COAL, { around: 12, gloss: 0.08 })
      kit.box('Renk', [-3, 3], [-2, 2], [25.4, 26.6], COAL, { ...slim, soft: 0.4 })
      kit.at([0, 0, 28], UP, () => headset(kit, { shell: COAL, pad: GREY }))
      for (const s of [-1, 1])
        kit.at(
          [s * 10.1, 0, 13],
          [
            [0, 1, 0],
            [0, 0, 1],
            [s, 0, 0],
          ],
          () =>
            kit.lathe(
              'Renk',
              [
                [2.6, 0],
                [2.1, 0],
              ],
              (a, b) => hue(b / 24),
              { around: 24, gloss: -1 },
            ),
        )
    })
    kit.at([X1 - 7 - TOWER[0], 8, TOP], UP, () => tower(kit, lamps))
    herb(kit, [298, 68, TOP], 4.6, 13, 5, [20, 44, 14], [150, 146, 140])
    // An open notebook with a pen, and a phone on its charger.
    kit.turn([212, 26, TOP], 8, () => {
      kit.box('Renk', [-4, 4], [-4, 4], [0, 0.8], COAL, { ...slim, soft: 0.3 })
      kit.at(
        [0, -1.5, 1],
        [
          [1, 0, 0],
          [0, -0.34, 0.94],
          [0, 0.94, 0.34],
        ],
        () => {
          kit.prism(
            'Renk',
            plateOf(3.7, 7.6, 1).map(([x, y]) => [x, y + 7.6]),
            [-0.4, 0.4],
            MATT,
            { gloss: 0.1 },
          )
          kit.prism(
            'Renk',
            plateOf(3.4, 7.3, 0.8).map(([x, y]) => [x, y + 7.6]),
            [0.4, 0.42],
            VIOLET.map((v) => v * 0.3),
            {
              gloss: -1,
              backs: false,
            },
          )
          type(kit, '21:47', [-2.4, 12.6], 0.17, WHITE, 0.44)
        },
      )
    })
  })
}
function drawers(kit, [a, b]) {
  kit.box('Renk', [a, b], [8, DEEP - 10], [4, TOP - 5], COAL, { ...slim, cell: 20, soft: 0.4 })
  solid(kit, [a, b], [8, DEEP - 10], [4, TOP - 5])
  for (const [k, [z0, z1]] of [
    [4.6, 27.8],
    [28.4, 51.6],
    [52.2, 68.4],
  ].entries()) {
    wood(kit, [a + 0.4, b - 0.4], [DEEP - 10, DEEP - 8], [z0, z1], DARK, { offset: [k * 0.3, k * 0.4] })
    kit.box('Renk', [a + 20, b - 20], [DEEP - 8, DEEP - 7.4], [z1 - 2.6, z1 - 1.8], SILVER, slim)
  }
}
// A cube with a large cone.
function subwoofer(kit, [x, y]) {
  kit.at([x, y, 0], UP, () => {
    for (const s of [-1, 1])
      for (const t of [-1, 1]) kit.rod('Renk', [s * 14, t * 13, 0], [s * 14, t * 13, 3], 1.6, MATT)
    kit.box('Renk', [-18, 18], [-17, 17], [3, 41], COAL, { ...slim, soft: 1.2, cell: 12 })
    solid(kit, [-18, 18], [-17, 17], [3, 41])
    kit.at([0, 17, 22], OUT, () => {
      kit.lathe(
        'Renk',
        [
          [15.4, 0],
          [15.4, 0.7],
          [14.2, 0.9],
          [14.2, 0.9],
          [12.6, 1.6],
          [11.4, 0.8],
          [11.4, 0.8],
          [4.4, 0.2],
          [4.4, 0.2],
          [3.6, 0.9],
          [0, 1.3],
        ],
        (a) => (a < 3 ? GREY : a < 6 ? [6, 6, 7] : a < 8 ? [24, 25, 29] : [12, 12, 14]),
        { around: 36, gloss: 0.05 },
      )
      kit.lathe(
        'Renk',
        [
          [16.2, 0.05],
          [15.5, 0.05],
        ],
        (a, b) => blend(Math.abs(1 - (2 * b) / 36)),
        { around: 36, gloss: -1 },
      )
    })
  })
}
function screens(kit, lamps) {
  const z = TOP + 31,
    y = 25,
    a = 24,
    [cos, sin] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)],
    lit = [0.62, 0.72, 1]
  const one = (draw) => {
    monitor(kit, draw)
    lamps.push({
      at: kit.place([0, 9, 0]),
      tone: lit,
      power: 0.075,
      dir: kit.aim([0, 1, -0.3]),
      beam: 0.7,
    })
    lamps.push({ at: kit.place([0, -9, 0]), tone: tone(VIOLET), power: 0.05 })
  }
  kit.at([MID, y, z], UP, () => {
    one(editor)
    kit.at([0, -0.6, 17.5], UP, () => lightBar(kit))
    lamps.push({
      at: kit.place([0, 8, 17]),
      tone: [1, 0.9, 0.74],
      power: 0.16,
      dir: [0, 0.35, -0.94],
      beam: 2,
    })
  })
  for (const [way, draw] of [
    [-1, terminal],
    [1, browser],
  ])
    kit.turn([MID + way * (31.4 + 30.7 * cos), y + 30.7 * sin, z], way * a, () => one(draw))
  // One post carries all three on its arms.
  const arm = { around: 12, gloss: 0.08 }
  kit.rod('Renk', [MID, 11, TOP], [MID, 11, z + 4], 1.7, COAL, arm)
  kit.box('Renk', [MID - 6, MID + 6], [4, 16], [TOP, TOP + 1.6], COAL, { ...slim, soft: 0.4 })
  kit.rod('Renk', [MID, 11, z], [MID, y - 4, z], 2.4, COAL, arm)
  for (const s of [-1, 1]) {
    kit.rod('Renk', [MID, 11, z], [MID + s * 38, 10, z], 1.4, COAL, arm)
    kit.rod('Renk', [MID + s * 38, 10, z - 3], [MID + s * 38, 10, z + 3], 2, GREY, arm)
    kit.rod(
      'Renk',
      [MID + s * 38, 10, z],
      [MID + s * (31.4 + 30.7 * cos) + s * 1.6, y + 30.7 * sin - 4, z],
      1.4,
      COAL,
      arm,
    )
  }
  kit.at([MID, 31, TOP], UP, () => soundBar(kit))
}

// Dark slats with a sign of light, and panels that glow above both ends of the desk.
function backdrop(kit, lamps) {
  facingWall(kit, 'rear', [0, Y0], () => {
    const [a, b] = [96, 252]
    slats(kit, [a, b], 0.9, [TOP + 1, 176], {
      wide: 2.6,
      gap: 1.7,
      deep: 1.8,
      tint: DARK,
      ground: DARK,
    })
    for (const [x, k] of [
      [a - 1.2, 0.05],
      [b + 1.2, 0.95],
    ]) {
      glowing(
        kit,
        [
          [x, 1, TOP + 2],
          [x, 1, 175],
        ],
        1.2,
        () => blend(k),
        [0, 1, 0],
        4,
      )
      wash(kit, lamps, [x, 5, 90], [x, 5, 170], 3, 0.03, () => blend(k))
    }
    // The sign.
    const tube = (points, tint) =>
      kit.tube(
        'Renk',
        points.map(([x, z]) => [MID + x, 6, 150 + z]),
        0.85,
        tint.map((v) => Math.min(255, v * 0.7 + 90)),
        {
          around: 8,
          gloss: -1,
        },
      )
    tube(
      [
        [-15, 11],
        [-29, 0],
        [-15, -11],
      ],
      CYAN,
    )
    tube(
      [
        [7, 14],
        [-7, -14],
      ],
      VIOLET,
    )
    tube(
      [
        [15, 11],
        [29, 0],
        [15, -11],
      ],
      PINK,
    )
    for (const [x, tint] of [
      [-22, CYAN],
      [0, VIOLET],
      [22, PINK],
    ]) {
      lamps.push({ at: [MID + x, Y0 + 8, FLOOR + 150], tone: tone(tint), power: 0.05 })
      for (const z of [141, 159])
        kit.rod('Renk', [MID + x, 1, z], [MID + x, 5.6, z], 0.3, MATT, { around: 6 })
    }
    // Six sided panels, each in its own shade.
    const r = 10.4,
      hex = (x, z, tint) =>
        kit.at([x, 1, z], OUT, () => {
          const ring = Array.from({ length: 6 }, (_, k) => [
            (r - 0.5) * Math.cos((k * Math.PI) / 3),
            (r - 0.5) * Math.sin((k * Math.PI) / 3),
          ])
          kit.prism('Renk', ring, [0, 1.6], [24, 25, 30], { backs: false })
          const mid = kit.part('Renk'),
            ids = [[0, 0], ...ring].map(([u, v], n) =>
              kit.point(
                mid,
                [u * 0.95, v * 0.95, 1.64],
                [0, 0, 1],
                [0, 0],
                n ? tint.map((c) => c * 0.62) : tint.map((c) => Math.min(255, c * 0.8 + 50)),
                -1,
              ),
            )
          for (let k = 1; k <= 6; k++) mid.i.push(ids[0], ids[k], ids[(k % 6) + 1])
          lamps.push({ at: kit.place([0, 0, 7]), tone: tone(tint), power: 0.022 })
        })
    const step = [r * 1.5, r * Math.sqrt(3)],
      put = (x, z, list) => {
        for (const [c, l, k] of list)
          hex(x + c * step[0], z + l * step[1] + ((c & 1) * step[1]) / 2, blend(k))
      }
    put(272, 137, [
      [0, 0, 0.55],
      [0, 1, 0.7],
      [1, 0, 0.8],
      [2, 0, 0.9],
      [2, 1, 1],
      [3, 0, 0.95],
    ])
  })
}
// Lines of light in the edges between the slopes.
function seams(kit, lamps) {
  const at = (x, y) => [x, y, high(x, y) - 0.5],
    lines = [
      [at(94.8, 151), at(197.4, 282.9), [0.5, -0.4, -0.75]],
      [at(48.6, 759), at(197.4, 567.2), [0.5, 0.4, -0.75]],
    ]
  for (const [a, b, up] of lines) {
    glowing(kit, [a, b], 1.8, blend, up, 24)
    wash(
      kit,
      lamps,
      a.map((v, n) => v + up[n] * 5),
      b.map((v, n) => v + up[n] * 5),
      5,
      0.05,
    )
  }
}

// Shelves of dark wood in a black frame between desk and door.
function shelves(kit, lamps) {
  facingWall(kit, 'east', [X1, 246], () => {
    const [w, d] = [168, 33],
      levels = [58, 98, 138, 178, 214]
    for (const x of [0, 82.5, w - 2])
      for (const y of [1, d - 2])
        kit.box('Renk', [x, x + 2], [y, y + 2], [0, 214], MATT, { ...slim, cell: 60 })
    for (const [k, z] of levels.entries()) {
      wood(kit, [0, w], [1, d], [z, z + 2.4], WALNUT, { offset: [k * 0.27, k * 0.33] })
      solid(kit, [0, w], [1, d], [z, z + 2.4])
      if (!k) continue
      // Light below each board falls on the things of the next one.
      glowing(
        kit,
        [
          [3, 4, z - 0.1],
          [w - 3, 4, z - 0.1],
        ],
        1.1,
        k % 2 ? blend : (q) => blend(1 - q),
        [0, 0, -1],
        16,
      )
      wash(kit, lamps, [0, 9, z - 5], [w, 9, z - 5], 3, 0.035, k % 2 ? blend : (q) => blend(1 - q))
    }
    // Doors below.
    kit.box('Renk', [0, w], [2, d - 2], [4, 58], COAL, { ...slim, cell: 30 })
    solid(kit, [0, w], [2, d - 2], [4, 58])
    for (let k = 0; k < 4; k++) {
      const x = [k * 42 + 0.4, k * 42 + 41.6]
      wood(kit, x, [d - 2, d], [4.6, 57], DARK, { grain: 'z', offset: [k * 0.37, k * 0.2] })
      kit.box(
        'Renk',
        k % 2 ? [x[0] + 2, x[0] + 3] : [x[1] - 3, x[1] - 2],
        [d, d + 1.6],
        [38, 52],
        SILVER,
        slim,
      )
    }
    const row = (x, z, long, tall, seed) =>
      kit.at(
        [x, d - 3, z + 2.4],
        [
          [1, 0, 0],
          [0, -1, 0],
          [0, 0, 1],
        ],
        () => books(kit, long, tall, 22, seed),
      )
    row(5, 58, 58, 30, 11)
    row(90, 98, 46, 28, 12)
    row(5, 138, 44, 30, 13)
    row(112, 178, 50, 27, 14)
    row(6, 178, 34, 26, 15)
    // A game console with its pads, a camera, a helmet, a cube, a cup and plants.
    kit.at([100, 17, 60.4], UP, () => {
      kit.box('Renk', [-6, 6], [-11, 11], [0, 31], WHITE, { ...slim, soft: 1.6, cell: 10 })
      kit.box('Renk', [-3, 3], [-12, 11.6], [0.6, 31.6], COAL, { ...slim, soft: 0.8 })
      kit.box('Renk', [3, 3.2], [11.6, 11.8], [3, 29], CYAN, shine)
    })
    kit.at([134, 17, 60.4], UP, () => helmet(kit))
    herb(kit, [153, 18, 60.4], 6, 22, 6, [18, 42, 14], [60, 62, 68])
    kit.at([26, 18, 100.4], UP, () => rover(kit))
    cube(kit, [62, 20, 100.4])
    kit.at([148, 18, 100.4], UP, () => trophy(kit))
    herb(kit, [64, 17, 140.4], 6.4, 20, 8, [22, 48, 16], [130, 126, 120])
    for (const [k, [x, z]] of [
      [98, 140.4],
      [124, 140.4],
      [148, 140.4],
    ].entries())
      kit.at([x, 10, z], UP, () => cover(kit, k, 21))
    kit.at([58, 18, 180.4], UP, () => camera(kit))
    herb(kit, [96, 18, 180.4], 7, 24, 9, [18, 40, 14], [40, 42, 48])
    for (let k = 0; k < 4; k++)
      kit.box(
        'Renk',
        [10 + k * 34, 40 + k * 34],
        [4, 30],
        [216.4, 234 - (k % 2) * 4],
        [GREY, COAL, SLATE, COAL][k],
        { ...slim, soft: 0.6 },
      )
  })
}
function helmet(kit) {
  kit.lathe(
    'Renk',
    [
      [8, 0],
      [10.6, 3],
      [11.6, 9],
      [11, 15],
      [8.4, 20],
      [4.4, 22.8],
      [0, 23.6],
    ],
    (a, b) => (b % 8 === 0 ? CYAN.map((v) => v * 0.4) : SILVER),
    { around: 32, gloss: 0.14 },
  )
  // The visor.
  kit.lathe(
    'Renk',
    [
      [11.5, 5],
      [12.4, 9],
      [11.8, 15],
    ],
    [8, 10, 16],
    { around: 16, from: 0.35, to: Math.PI - 0.35, gloss: 0.2 },
  )
}
// A small rover with a mast, as on Mars.
function rover(kit) {
  kit.box('Renk', [-9, 9], [-6, 6], [6, 11], WHITE, { ...slim, soft: 0.6 })
  kit.box('Renk', [-8, 8], [-5.4, 5.4], [11, 11.6], [20, 30, 60], slim)
  for (const x of [-9, 0, 9])
    for (const s of [-1, 1]) {
      kit.rod('Renk', [x, s * 6.6, 3.4], [x, s * 9.4, 3.4], 3.4, COAL, { around: 16 })
      kit.rod('Renk', [x, s * 5, 7], [x, s * 7, 3.6], 0.5, SILVER, { around: 6 })
    }
  kit.rod('Renk', [6, 0, 11], [6, 0, 21], 0.7, SILVER, { around: 8, gloss: 0.12 })
  kit.box('Renk', [3, 9], [-1.6, 1.6], [20.4, 23.6], WHITE, { ...slim, soft: 0.5 })
  for (const x of [4.6, 7.4])
    kit.at([x, 1.6, 22], OUT, () =>
      kit.prism('Renk', circle(0.9, 14), [0, 0.2], [6, 10, 20], { backs: false, gloss: 0.2 }),
    )
}
function cube(kit, at) {
  const tints = [
      paint(230, 60, 60),
      paint(60, 190, 90),
      paint(60, 110, 230),
      paint(245, 210, 60),
      paint(245, 140, 40),
      WHITE,
    ],
    r = random(9)
  kit.turn(at, 28, () => {
    kit.box('Renk', [-4.4, 4.4], [-4.4, 4.4], [0, 8.8], MATT, { shade: false, soft: 0.2 })
    for (const [a, b, n] of [
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      [
        [0, 1, 0],
        [0, 0, 1],
        [-1, 0, 0],
      ],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
    ])
      kit.at([0, 0, 4.4], [a, b, n], () => {
        for (let i = -1; i < 2; i++)
          for (let j = -1; j < 2; j++)
            kit.face(
              'Renk',
              plateOf(1.25, 1.25, 0.2, 1).map(([x, y]) => [x + i * 2.86, y + j * 2.86, 4.46]),
              [0, 0, 1],
              tints[Math.floor(r() * 6)],
              { gloss: 0.03 },
            )
      })
  })
}
function trophy(kit) {
  const gold = paint(214, 170, 84)
  kit.box('Renk', [-4.6, 4.6], [-4.6, 4.6], [0, 5], MATT, { ...slim, soft: 0.4 })
  kit.lathe(
    'Renk',
    [
      [3, 5],
      [1, 7],
      [0.9, 11],
      [3.6, 14],
      [6, 19],
      [6.6, 25],
      [6.1, 25],
      [5, 19],
      [0, 15],
    ],
    gold,
    { around: 26, gloss: 0.18 },
  )
  for (const s of [-1, 1])
    kit.tube(
      'Renk',
      [
        [s * 6.2, 0, 23],
        [s * 9.4, 0, 22],
        [s * 8.8, 0, 17],
        [s * 4.6, 0, 16],
      ],
      0.5,
      gold,
      { around: 6, gloss: 0.16 },
    )
}
function camera(kit) {
  kit.box('Renk', [-7, 7], [-3, 3], [0, 8.6], COAL, { ...slim, soft: 0.7 })
  kit.box('Renk', [-2.6, 2.6], [-2.4, 2.4], [8.6, 11], COAL, { ...slim, soft: 0.6 })
  kit.at([0, 3, 4.4], OUT, () => {
    kit.lathe(
      'Renk',
      [
        [3.6, 0],
        [3.6, 6],
        [3.2, 6.4],
        [2.8, 6.4],
        [2.6, 5],
        [0, 4.4],
      ],
      (a) => (a > 3 ? [12, 14, 26] : [9, 9, 10]),
      { around: 24, gloss: 0.12 },
    )
    kit.lathe(
      'Renk',
      [
        [3.66, 3],
        [3.66, 3.5],
      ],
      PINK.map((v) => v * 0.6),
      { around: 24 },
    )
  })
}
// A rack with machines that run all night, below a print, on the wall beside the door.
function rack(kit, lamps) {
  facingWall(kit, 'front', [326, Y1], () => {
    const [w, d, h] = [58, 40, 78],
      r = random(21)
    kit.box('Renk', [0, w], [1, d], [2, h], COAL, { ...slim, cell: 24, soft: 0.5 })
    solid(kit, [0, w], [1, d], [0, h])
    for (const x of [4, w - 7]) kit.box('Renk', [x, x + 3], [4, d - 4], [0, 2], MATT, { shade: false })
    for (let k = 0; k < 7; k++) {
      const z = 6 + k * 9.6
      kit.box('Renk', [3, w - 3], [d, d + 0.5], [z, z + 8.6], [14, 15, 18], {
        shade: false,
        skip: '-y',
      })
      for (let n = 0; n < 12; n++) {
        const x = 6 + n * 2.6
        if (k % 3 === 2)
          kit.box('Renk', [x, x + 1.7], [d + 0.5, d + 0.56], [z + 3, z + 5.4], [2, 2, 3], {
            shade: false,
            skip: '-y',
          })
        else
          kit.box('Renk', [x, x + 2], [d + 0.5, d + 0.6], [z + 1.2, z + 7.4], [26, 28, 33], {
            shade: false,
            skip: '-y',
          })
        if (r() > 0.35)
          kit.box(
            'Renk',
            [x + 0.5, x + 1.1],
            [d + 0.6, d + 0.66],
            [z + 6.2, z + 6.8],
            r() > 0.25 ? paint(90, 255, 140) : [CYAN, PINK][k % 2],
            shine,
          )
      }
      kit.box('Renk', [42, 52], [d + 0.5, d + 0.56], [z + 2.4, z + 6.2], [3, 8, 12], {
        ...shine,
        skip: '-y',
      })
      kit.box('Renk', [43, 43 + 8 * r()], [d + 0.56, d + 0.6], [z + 3.8, z + 4.8], blend(k / 7), {
        ...shine,
        skip: '-y',
      })
    }
    kit.face(
      'Cam',
      [
        [1, d + 1.6, 3],
        [w - 1, d + 1.6, 3],
        [w - 1, d + 1.6, h - 1],
        [1, d + 1.6, h - 1],
      ],
      [0, 1, 0],
      [8, 9, 12],
      { gloss: -0.35 },
    )
    lamps.push({ at: kit.place([w / 2, d + 6, 40]), tone: [0.4, 1, 0.8], power: 0.03 })
    herb(kit, [44, 18, h], 8, 30, 12, [18, 42, 14], [120, 118, 114])
    kit.at([18, 20, h], UP, () => cover(kit, 5, 24))
    print(kit, [36, 156], [25, 34], ({ flat: put }) => {
      put(
        [
          [-22, -31],
          [22, -31],
          [22, 31],
          [-22, 31],
        ],
        [9, 10, 16],
      )
      for (const [k, [word, tint]] of [
        ['KAHVE', CYAN],
        ['KOD', VIOLET],
        ['UYKU', [90, 94, 110]],
        ['TEKRAR', PINK],
      ].entries())
        type(
          kit,
          word,
          [-18, 22 - k * 12.6],
          1,
          tint.map((v) => v * 0.8),
          3.2,
        )
    })
  })
}

// The corner toward the road: records, an amplifier, two tall speakers and a sack to sink into.
function music(kit, cloth, lamps) {
  const { x, y } = STUDY.corner
  facingWall(kit, 'front', [x[1], y[1]], () => {
    const [a, b, d] = [38, 146, 42]
    wood(kit, [a, b], [2, d], [42, 45], WALNUT)
    wood(kit, [a, b], [2, d], [6, 9], WALNUT)
    for (const at of [a, 90.5, b - 3]) wood(kit, [at, at + 3], [2, d], [9, 42], WALNUT, { grain: 'z' })
    kit.box('Renk', [a, b], [2, 3], [9, 42], MATT, { shade: false })
    solid(kit, [a, b], [2, d], [6, 45])
    for (const at of [a + 6, b - 9])
      for (const q of [7, d - 9]) kit.box('Renk', [at, at + 3], [q, q + 3], [0, 6], MATT, slim)
    // Records on edge, one pulled out a little.
    const r = random(4)
    for (const [from, to] of [
      [a + 4, 88],
      [95, b - 5],
    ])
      for (let s = from; s < to; s += 0.62) {
        const out = r() > 0.95 ? 3 : r() * 0.7
        kit.box(
          'Renk',
          [s, s + 0.5],
          [d - 32 + out, d - 1.4 + out],
          [9, 40.4],
          [GREY, WHITE, SLATE, COAL, paint(170, 60, 50), paint(40, 110, 120), paint(214, 170, 84)][
            Math.floor(r() * 7)
          ],
          { shade: false, skip: '-z-y', cell: 40 },
        )
      }
    // The record player.
    kit.at([64, 21, 45], UP, () => {
      wood(kit, [-22, 22], [-17, 17], [2, 9], DARK)
      for (const s of [-18, 18])
        for (const t of [-13, 13]) kit.rod('Renk', [s, t, 0], [s, t, 2], 2, MATT)
      kit.at([-4, 0, 9], UP, () => {
        kit.lathe(
          'Renk',
          [
            [15.6, 0],
            [15.6, 1.6],
            [15.2, 1.8],
            [15, 1.8],
          ],
          SILVER,
          { around: 44, gloss: 0.16 },
        )
        kit.lathe(
          'Renk',
          [
            [15, 2],
            [13.6, 2.02],
            [12, 2],
            [10, 2.02],
            [8, 2],
            [5.2, 2.02],
          ],
          (n) => (n % 2 ? [9, 9, 10] : [4, 4, 5]),
          { around: 44, gloss: 0.12 },
        )
        kit.prism(
          'Renk',
          circle(5.2, 30),
          [1.8, 2.04],
          PINK.map((v) => v * 0.55),
          { backs: false },
        )
        kit.rod('Renk', [0, 0, 2], [0, 0, 3.2], 0.35, SILVER, { around: 8 })
      })
      kit.rod('Renk', [16.6, -11, 9], [16.6, -11, 14], 2, SILVER, { around: 16, gloss: 0.16 })
      kit.tube(
        'Renk',
        [
          [16.6, -13, 13.4],
          [16.4, -2, 13.4],
          [15, 6, 12.6],
          [9.4, 9, 11.8],
        ],
        0.45,
        SILVER,
        { around: 8, gloss: 0.16 },
      )
      kit.box('Renk', [7.6, 10.4], [7.8, 10.4], [11, 12.4], MATT, slim)
      kit.box('Renk', [18, 20], [9, 14], [9, 9.4], CYAN, shine)
    })
    // The amplifier with two needles and warm tubes.
    kit.at([118, 21, 45], UP, () => {
      kit.box('Renk', [-20, 20], [-15, 15], [1, 13], COAL, { ...slim, soft: 0.5 })
      kit.box('Renk', [-20, 20], [15, 15.7], [1, 13], SILVER, { ...slim, soft: 0.2 })
      kit.at([0, 15.7, 0], OUT, () => {
        for (const s of [-11, 0]) {
          flat(kit, [s - 4.6, s + 4.6], [5, 10.6], [255, 206, 120], 0.05)
          for (let n = 0; n < 9; n++)
            flat(kit, [s - 3.6 + n * 0.88, s - 3.45 + n * 0.88], [8.4, 9.6], [40, 20, 6], 0.08)
          kit.face(
            'Renk',
            [
              [s - 0.1, 5.4, 0.1],
              [s + 0.1, 5.4, 0.1],
              [s + 1.9, 9.4, 0.1],
              [s + 1.7, 9.4, 0.1],
            ],
            [0, 0, 1],
            [70, 10, 4],
            { gloss: -1 },
          )
        }
        kit.lathe(
          'Renk',
          [
            [3.2, 0],
            [3, 2.2],
            [0, 2.4],
          ],
          GREY,
          { around: 26, gloss: 0.14 },
        )
      })
      kit.at([12.6, 15.7, 7], OUT, () =>
        kit.lathe(
          'Renk',
          [
            [3.4, 0],
            [3.2, 2.4],
            [0, 2.6],
          ],
          GREY,
          { around: 26, gloss: 0.14 },
        ),
      )
      for (const s of [-12, -4, 4, 12])
        kit.at([s, -4, 13], UP, () =>
          kit.lathe(
            'Renk',
            [
              [2.3, 0],
              [2.3, 1],
              [2, 1.4],
              [2.3, 4],
              [2.1, 7.4],
              [0.8, 9.4],
              [0, 9.6],
            ],
            (n) => (n > 2 ? [255, 150, 60].map((v) => v * (n > 4 ? 0.35 : 0.8)) : [20, 18, 18]),
            { around: 14, gloss: -1 },
          ),
        )
      lamps.push({ at: kit.place([0, 4, 27]), tone: [1, 0.6, 0.25], power: 0.05 })
      lamps.push({ at: kit.place([-5, 22, 8]), tone: [1, 0.75, 0.4], power: 0.02 })
    })
    glowing(
      kit,
      [
        [a + 1, d - 3, 5.8],
        [b - 1, d - 3, 5.8],
      ],
      1.2,
      blend,
      [0, 0, -1],
      16,
    )
    wash(kit, lamps, [a, d + 2, 4], [b, d + 2, 4], 3, 0.05)
    for (const at of [20, 164]) tall(kit, [at, 20], lamps)
  })
  sack(cloth, [82, 636], 62, [44, 48, 58])
  // Sleeves on the wall beside it.
  guitar(kit, lamps)
  facingWall(kit, 'east', [x[1], 612], () => {
    for (let k = 0; k < 6; k++)
      kit.at([24 + (k % 3) * 36, 0.4, 78 + Math.floor(k / 3) * 36], UP, () => {
        if (k === 5) return
        kit.box('Renk', [-16.4, 16.4], [0, 1], [-1.4, 31.4], MATT, slim)
        kit.at([0, 1, 0], UP, () => cover(kit, k, 30))
      })
  })
}
// An electric guitar on its stand, and the small amplifier it is plugged into.
function guitar(kit, lamps) {
  facingWall(kit, 'west', [X0, 590], () => {
    kit.box('Renk', [44, 80], [4, 24], [1, 34], COAL, { ...slim, soft: 1, cell: 12 })
    solid(kit, [44, 80], [4, 24], [1, 34])
    kit.box('Renk', [46, 78], [24, 24.3], [3, 26], paint(120, 112, 98), { shade: false, cell: 10 })
    kit.box('Renk', [46, 78], [24, 24.4], [27.4, 32.4], SILVER, slim)
    for (let k = 0; k < 6; k++)
      kit.at([50 + k * 4.4, 24.4, 30], OUT, () => kit.rod('Renk', [0, 0, 0], [0, 0, 1.4], 1.1, MATT))
    kit.box('Renk', [76, 77], [24.4, 24.6], [29.4, 30.4], PINK, shine)
    kit.tube(
      'Renk',
      [
        [57, 14, 34],
        [57, 14, 37],
        [67, 14, 37],
        [67, 14, 34],
      ],
      0.7,
      MATT,
    )
    // The stand holds it at the foot and leans it back.
    for (const s of [-1, 1])
      kit.tube(
        'Renk',
        [
          [18 + s * 5, 14, 12],
          [18 + s * 9, 24, 9],
          [18 + s * 14, 30, 0.8],
        ],
        0.8,
        MATT,
      )
    kit.tube(
      'Renk',
      [
        [18, 14, 12],
        [18, 5, 0.8],
      ],
      0.8,
      MATT,
    )
    const a = 0.16
    kit.at(
      [18, 21, 12],
      [
        [1, 0, 0],
        [0, -Math.sin(a), Math.cos(a)],
        [0, Math.cos(a), Math.sin(a)],
      ],
      () => {
        const half = [
            [0, 0],
            [9, 0.6],
            [15.4, 5],
            [16.6, 12],
            [13.4, 19],
            [11.4, 24],
            [13.6, 30],
            [14.6, 36],
            [11.4, 39],
            [8, 36],
            [4.6, 31.4],
            [2.8, 31],
          ],
          body = [
            ...half,
            ...half
              .slice(1)
              .toReversed()
              .map(([x, y]) => [-x * 0.98, y > 28 ? y - 3 : y]),
          ]
        kit.prism('Renk', body, [0, 4], paint(36, 146, 168), { gloss: 0.12, side: paint(26, 104, 122) })
        kit.prism(
          'Renk',
          body.map(([x, y]) => [x * 0.6 - 2, y * 0.62 + 5]),
          [4, 4.2],
          WHITE,
          { backs: false, gloss: 0.05 },
        )
        for (const y of [9.6, 16, 22.4])
          kit.box('Renk', [-3.6, 3.6], [y - 1, y + 1], [4.2, 5], MATT, slim)
        kit.box('Renk', [-3, 3], [4.6, 6.4], [4, 5.4], SILVER, slim)
        kit.box('Renk', [-2.6, 2.6], [27, 82], [3, 5], [52, 30, 15], { ...slim, cell: 60 })
        for (let k = 0; k < 20; k++)
          kit.box(
            'Renk',
            [-2.6, 2.6],
            [30 + 50 * (1 - 0.944 ** k) * 1.45, 30.25 + 50 * (1 - 0.944 ** k) * 1.45],
            [5, 5.1],
            SILVER,
            { shade: false, skip: '-z' },
          )
        kit.prism(
          'Renk',
          [
            [-2.6, 82],
            [2.6, 82],
            [4.4, 86],
            [2.4, 98],
            [-1, 100],
            [-3.6, 96],
          ],
          [2.4, 4],
          [96, 62, 32],
          { gloss: 0.06 },
        )
        for (let k = 0; k < 6; k++) {
          kit.box(
            'Renk',
            [-2 + k * 0.8, -1.92 + k * 0.8],
            [5.6, 84 + k * 2],
            [5.4, 5.48],
            [200, 200, 204],
            { shade: false, cell: 200 },
          )
          kit.rod('Renk', [-3, 85 + k * 2.1, 3], [-5.4, 85 + k * 2.1, 3], 0.6, SILVER)
        }
      },
    )
    kit.tube(
      'Renk',
      [
        [24, 24, 17],
        [32, 28, 4],
        [38, 30, 0.8],
        [46, 34, 0.8],
        [56, 30, 0.8],
        [62, 25, 10],
        [60, 24.6, 29],
      ],
      0.4,
      MATT,
    )
    lamps.push({ at: kit.place([18, 40, 60]), tone: [1, 0.8, 0.6], power: 0.05 })
  })
}
// A tall speaker with three cones.
export function tall(kit, [x, y], lamps) {
  kit.at([x, y, 0], UP, () => {
    kit.box('Renk', [-13, 13], [-16, 16], [0, 2], MATT, slim)
    kit.box('Renk', [-11, 11], [-15, 14], [2, 98], COAL, { ...slim, soft: 1.2, cell: 16 })
    wood(kit, [-11.3, -10.9], [-14, 13], [3, 97], WALNUT, { grain: 'z', soft: 0 })
    wood(kit, [10.9, 11.3], [-14, 13], [3, 97], WALNUT, { grain: 'z', soft: 0 })
    solid(kit, [-11, 11], [-15, 14], [0, 98])
    for (const [z, r] of [
      [28, 8.6],
      [50, 8.6],
      [70, 6.4],
      [87, 3.4],
    ])
      kit.at([0, 14, z], OUT, () =>
        kit.lathe(
          'Renk',
          [
            [r + 1, 0],
            [r + 1, 0.6],
            [r, 0.8],
            [r, 0.8],
            [r * 0.86, 1.1],
            [r * 0.78, 0.6],
            [r * 0.78, 0.6],
            [r * 0.3, 0.15],
            [r * 0.3, 0.15],
            [r * 0.2, 0.7],
            [0, 0.9],
          ],
          (a) => (a < 3 ? SILVER : a < 6 ? [6, 6, 7] : a < 8 ? paint(214, 170, 84) : [12, 12, 14]),
          { around: 28, gloss: 0.07 },
        ),
      )
    glowing(
      kit,
      [
        [-10, 14.1, 4],
        [10, 14.1, 4],
      ],
      0.8,
      blend,
      [0, 1, 0],
      6,
    )
    lamps.push({ at: kit.place([0, 19, 5]), tone: tone(VIOLET), power: 0.02 })
  })
}
// A low chest under the slope beside the window seat.
function chest(kit, lamps) {
  facingWall(kit, 'west', [X0, 326], () => {
    const [w, d, h] = [88, 34, 46]
    wood(kit, [0, w], [1, d], [h - 3, h], WALNUT)
    kit.box('Renk', [1, w - 1], [1, d - 2], [4, h - 3], COAL, { ...slim, cell: 22 })
    solid(kit, [0, w], [1, d], [2, h])
    for (let k = 0; k < 2; k++)
      wood(kit, [1.4 + k * 43.4, 43.6 + k * 43.4], [d - 2, d - 0.4], [4.6, h - 3.6], DARK, {
        offset: [k * 0.4, 0.2],
      })
    herb(kit, [70, 17, h], 9, 34, 15, [20, 46, 15], [60, 62, 68])
    kit.at([18, 16, h], UP, () => {
      // A lamp like a small moon.
      kit.rod('Renk', [0, 0, 0], [0, 0, 1.4], 5.4, COAL, { around: 22, gloss: 0.08 })
      kit.lathe(
        'Renk',
        Array.from({ length: 9 }, (_, k) => [
          8 * Math.sin((k / 8) * Math.PI),
          9.4 - 8 * Math.cos((k / 8) * Math.PI),
        ]),
        (a, b) => [255, 222, 170].map((v) => v * (0.82 + 0.18 * Math.sin(b * 1.7 + a))),
        { around: 22, gloss: -1 },
      )
    })
    lamps.push({ at: kit.place([18, 20, h + 11]), tone: [1, 0.8, 0.55], power: 0.12 })
    kit.at([42, 14, h], UP, () => cover(kit, 1, 24))
  })
}

export function furnish(kit, cloth, lamps) {
  desk(kit, lamps)
  backdrop(kit, lamps)
  seams(kit, lamps)
  facingWall(cloth, 'west', [-41, 520], () =>
    facingWall(kit, 'west', [-41, 520], () =>
      seat(kit, cloth, lamps, {
        deep: 57,
        front: WALNUT,
        body: DARK,
        cover: SLATE,
        pillows: [
          [28, [30, 92, 104], 4, 6],
          [62, [146, 140, 132], 5, -5],
          [150, [104, 46, 92], 6, -8],
        ],
      }),
    ),
  )
  shelves(kit, lamps)
  rack(kit, lamps)
  music(kit, cloth, lamps)
  chest(kit, lamps)
  rug(cloth, [66, 268], [238, 392], paint(62, 66, 78), paint(122, 128, 146))
  gamer(kit, cloth, [226, 282], -128, {
    main: COAL.map((v) => v * 2),
    side: [38, 34, 60],
    pad: [30, 92, 104],
  })
}
