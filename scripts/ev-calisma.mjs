// The study left of the stairs: a lit desk from wall to wall with three screens and all that belongs
// to them, a seat in the dormer and a bar from wall to wall in the corner. The things on the desk are in scripts/ev-calisma-masa.mjs, the computer in ev-calisma-kasa.mjs, the
// chair in ev-calisma-koltuk.mjs, the bar in ev-calisma-bar.mjs. Sizes are plan centimetres, z
// counts from the floor.
import { paint, random } from './avlu-sekil.mjs'
import { circle } from './avlu-kati.mjs'
import { headset } from './ev-cocuk.mjs'
import { FLOOR, STUDY, lining } from './ev-cati-olcu.mjs'
import { MATT, OUT, UP, facingWall, plateOf } from './ev-ebeveyn-ortak.mjs'
import { slats } from './ev-esya.mjs'
import { herb } from './ev-mutfak.mjs'
import { block } from './ev-wc.mjs'
import { cover, rug, seat, wash, wood } from './ev-cati-esya.mjs'
import { amber, bar } from './ev-calisma-bar.mjs'
import { browser, editor, terminal } from './ev-calisma-ekran.mjs'
import { TOWER, tower } from './ev-calisma-kasa.mjs'
import { chair } from './ev-calisma-koltuk.mjs'
import {
  COAL,
  CYAN,
  GREY,
  HALF,
  PINK,
  SILVER,
  VIOLET,
  WHITE,
  blend,
  deck,
  glowing,
  hue,
  keyboard,
  lightBar,
  monitor,
  mouse,
  mug,
  pad,
  saltLamp,
  shine,
  slim,
  soundBar,
  speaker,
  tone,
} from './ev-calisma-masa.mjs'
import { type } from './ev-yazi.mjs'

const [X0, X1] = STUDY.x,
  [Y0, Y1] = STUDY.y,
  WALNUT = [92, 52, 27],
  DARK = [40, 25, 16],
  SLATE = paint(70, 76, 88),
  // Where one sits, and the top of the desk.
  MID = 160,
  TOP = 74,
  DEEP = 80
const solid = (kit, x, y, z) => block(kit, x, y, z),
  high = (x, y) => lining(x, y) - FLOOR
// Everything on and around the desk. y comes out of the wall behind it.
function desk(kit, lamps) {
  facingWall(kit, 'rear', [0, Y0], () => {
    const [x0, x1] = [X0 + 6, X1 - 4]
    // A black top with a soft bevel. Light runs around it in every colour, let into the edge.
    kit.box('Renk', [x0, x1], [2, DEEP], [TOP - 3.6, TOP], [11, 11.6, 13.4], {
      shade: false,
      cell: 9,
      soft: 0.5,
      gloss: 0.06,
    })
    solid(kit, [x0, x1], [2, DEEP], [TOP - 3.6, TOP])
    const inlay = [
      [x0 + 2.4, 5, TOP + 0.04],
      [x0 + 2.4, DEEP - 5, TOP + 0.04],
      [x0 + 5, DEEP - 2.4, TOP + 0.04],
      [x1 - 5, DEEP - 2.4, TOP + 0.04],
      [x1 - 2.4, DEEP - 5, TOP + 0.04],
      [x1 - 2.4, 5, TOP + 0.04],
    ]
    const colour = (x, y) => hue((x - x0) / (x1 - x0) + (DEEP - y) / 260 + 0.5)
    inlay.slice(1).forEach((b, k) => {
      const a = inlay[k],
        at = (q, n) => a[n] + (b[n] - a[n]) * q
      glowing(
        kit,
        [a, b],
        0.9,
        (q) => colour(at(q, 0), at(q, 1)),
        [0, 0, 1],
        k === 2 ? 60 : k % 2 ? 2 : 14,
      )
    })
    // The front edge itself shines, and the wall behind.
    glowing(
      kit,
      [
        [x0 + 0.8, DEEP + 0.06, TOP - 1.8],
        [x1 - 0.8, DEEP + 0.06, TOP - 1.8],
      ],
      1.7,
      (k) => hue(k + 0.5),
      [0, 1, 0],
      60,
    )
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
        [x0 + 2, DEEP - 3, TOP - 3.7],
        [x1 - 2, DEEP - 3, TOP - 3.7],
      ],
      1.6,
      (k) => hue(k + 0.5),
      [0, 0, -1],
      40,
    )
    wash(kit, lamps, [x0, 5, TOP + 7], [x1, 5, TOP + 7], 7, 0.05)
    wash(kit, lamps, [x0, DEEP + 3, TOP - 9], [x1, DEEP + 3, TOP - 9], 8, 0.075, (k) => hue(k + 0.5))
    // Legs of black steel in the shape of a K, each with a line of light, a beam and a tray for the
    // cables.
    for (const x of [x0 + 10, 252]) {
      kit.box('Renk', [x, x + 6], [34, 42], [2, TOP - 3.6], MATT, { ...slim, soft: 0.6 })
      for (const [y, z] of [
        [DEEP - 8, 3],
        [DEEP - 8, TOP - 5],
        [8, 3],
        [8, TOP - 5],
      ])
        kit.rod('Renk', [x + 3, 38, 38], [x + 3, y, z], 2.6, MATT, { around: 8, gloss: 0.05 })
      kit.box('Renk', [x - 1, x + 7], [5, DEEP - 5], [0, 2.6], MATT, { ...slim, soft: 0.6 })
      for (const way of [-1, 1])
        glowing(
          kit,
          [
            [x + 3 + way * 3.1, DEEP - 9, 5],
            [x + 3 + way * 3.1, 42.6, 38],
            [x + 3 + way * 3.1, DEEP - 9, TOP - 7],
          ],
          1.1,
          (k) => hue(k * 0.6 + (x > 200 ? 0.1 : 0.5)),
          [way, 0, 0],
          10,
        )
      lamps.push({
        at: [x + 3, Y0 + DEEP + 8, FLOOR + 30],
        tone: tone(hue(x > 200 ? 0.3 : 0.7)),
        power: 0.06,
      })
    }
    kit.box('Renk', [x0 + 14, 254], [9, 12], [TOP - 9, TOP - 3.6], MATT, slim)
    kit.box('Renk', [90, 230], [14, 28], [TOP - 13, TOP - 12], MATT, slim)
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
    kit.turn([246, 66, TOP], 30, () => mug(kit, SLATE))
    kit.turn([40, 60, TOP], -16, () => saltLamp(kit, lamps))
    for (const [x, way] of [
      [45, -1],
      [275, 1],
    ])
      kit.turn([x, 17, TOP], way * 20, () => {
        kit.box('Renk', [-9, 9], [-9, 10], [0, 3], MATT, { ...slim, soft: 0.6 })
        kit.at([0, 0, 3], UP, () => speaker(kit, 0.94))
      })
    // The headphones on their stand.
    kit.turn([278, 68, TOP], 24, () => {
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
    kit.at([X1 - 8 - TOWER[0], 6, TOP], UP, () => tower(kit, lamps))
    herb(kit, [68, 70, TOP], 4.6, 13, 5, [20, 44, 14], [150, 146, 140])
    // A phone on its charger.
    kit.turn([229, 58, TOP], 14, () => {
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
  const z = TOP + 34,
    y = 25,
    a = 24,
    // Half a screen with its frame, and how far out the middle of the outer ones stands.
    half = HALF[0] + 0.8,
    [cos, sin] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)],
    lit = [0.62, 0.72, 1],
    out = half + 0.7 + half * cos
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
    kit.at([0, -0.6, HALF[1] + 0.7], UP, () => lightBar(kit))
    lamps.push({
      at: kit.place([0, 8, HALF[1]]),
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
    kit.turn([MID + way * out, y + half * sin, z], way * a, () => one(draw))
  // One post carries all three on its arms.
  const arm = { around: 12, gloss: 0.08 }
  kit.rod('Renk', [MID, 11, TOP], [MID, 11, z + 4], 1.7, COAL, arm)
  kit.box('Renk', [MID - 6, MID + 6], [4, 16], [TOP, TOP + 1.6], COAL, { ...slim, soft: 0.4 })
  kit.rod('Renk', [MID, 11, z], [MID, y - 4, z], 2.4, COAL, arm)
  for (const s of [-1, 1]) {
    kit.rod('Renk', [MID, 11, z], [MID + s * 44, 10, z], 1.4, COAL, arm)
    kit.rod('Renk', [MID + s * 44, 10, z - 3], [MID + s * 44, 10, z + 3], 2, GREY, arm)
    kit.rod(
      'Renk',
      [MID + s * 44, 10, z],
      [MID + s * out + s * 1.6, y + half * sin - 4, z],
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
    put(272, 149, [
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
      [at(94.8, 151), at(197.4, 282.9), [0.5, -0.4, -0.75], blend],
      [at(48.6, 759), at(197.4, 567.2), [0.5, 0.4, -0.75], amber],
    ]
  for (const [a, b, up, tint] of lines) {
    glowing(kit, [a, b], 1.8, tint, up, 24)
    wash(
      kit,
      lamps,
      a.map((v, n) => v + up[n] * 5),
      b.map((v, n) => v + up[n] * 5),
      5,
      0.05,
      tint,
    )
  }
}

// A rack with machines that run all night, on the wall beside the door.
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
  rack(kit, lamps)
  bar(kit, lamps)
  chest(kit, lamps)
  rug(cloth, [66, 268], [238, 392], paint(62, 66, 78), paint(122, 128, 146))
  chair(kit, cloth, lamps, [222, 284], -128)
}
