// The gaming chair of the study: the one of scripts/ev-cocuk.mjs in black, with a hard shell behind
// its back and lines of light in every colour. It looks along x. Sizes are centimetres.
import { circle } from './avlu-kati.mjs'
import { gamer } from './ev-cocuk.mjs'
import { MATT, cushion, plateOf } from './ev-ebeveyn-ortak.mjs'
import { COAL, CYAN, PINK, VIOLET, WHITE, blend, glowing, hue, slim, tone } from './ev-calisma-masa.mjs'
import { type } from './ev-yazi.mjs'

// A round line of light through points, its colours running from `from` to `to`.
const piping = (kit, path, radius, from, to) =>
  kit.tube('Renk', path, radius, (a) => hue(from + ((to - from) * a) / (path.length - 1)), {
    around: 7,
    gloss: -1,
  })
// The outline of the back, half of it: how far out and how high.
const EDGE = [
  [0, 78],
  [8, 77.8],
  [13.6, 76],
  [16.4, 71.5],
  [18.4, 65],
  [22.6, 60.5],
  [23.6, 54],
  [23.7, 34],
  [23, 14],
  [20.4, 8.4],
]
const round = [...EDGE.toReversed().map(([y, z]) => [-y, z]), ...EDGE.slice(1)]

// Everything on the leaning back. x comes out of it toward the one who sits.
function back(kit, cloth, lamps) {
  // The seam between front and wings, and the edge all around.
  piping(
    kit,
    round.map(([y, z]) => [5.4 - Math.abs(y) * 0.02, y, z]),
    0.75,
    0,
    1,
  )
  for (const s of [-1, 1])
    piping(
      kit,
      Array.from({ length: 9 }, (_, k) => [
        6.9,
        s * (14.6 + 0.8 * Math.sin((k / 8) * Math.PI)),
        12 + k * 6,
      ]),
      0.42,
      0.5,
      0.9,
    )
  // The shell with ribs, a line of light along its rim and a sign in the middle.
  const FACE = [
    [0, 1, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ]
  kit.at([-3.6, 0, 0], FACE, () => {
    const plate = round.map(([y, z]) => [y * 0.93, 40 + (z - 40) * 0.95])
    kit.prism('Renk', plate, [0, 2.6], [10, 10.6, 12.4], { gloss: 0.07, backs: false })
    const rim = round.map(([y, z]) => [y * 0.85, 40 + (z - 40) * 0.87, 2.66])
    glowing(kit, [...rim, rim[0]], 1.1, (k) => hue(k))
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++)
        kit.box(
          'Renk',
          s < 0 ? [-15 + k * 0.6, -6] : [6, 15 - k * 0.6],
          [16 + k * 4, 17.6 + k * 4],
          [2.6, 3.3],
          MATT,
          slim,
        )
    const hex = (r) =>
      Array.from({ length: 7 }, (_, k) => [
        r * Math.sin((k * Math.PI) / 3),
        48 + r * Math.cos((k * Math.PI) / 3),
        2.7,
      ])
    glowing(kit, hex(9), 0.9, (k) => blend(Math.abs(1 - 2 * k)), [0, 0, 1], 3)
    glowing(kit, hex(7.2), 0.24, () => VIOLET.map((v) => v * 0.6))
    // The sign of the wall again: brackets around a stroke.
    glowing(
      kit,
      [
        [-2.6, 51, 2.7],
        [-5.4, 48, 2.7],
        [-2.6, 45, 2.7],
      ],
      0.9,
      () => CYAN,
    )
    glowing(
      kit,
      [
        [1, 52, 2.7],
        [-1, 44, 2.7],
      ],
      0.9,
      () => WHITE,
    )
    glowing(
      kit,
      [
        [2.6, 51, 2.7],
        [5.4, 48, 2.7],
        [2.6, 45, 2.7],
      ],
      0.9,
      () => PINK,
    )
    type(kit, 'DAG EVI', [-8.2, 33.4], 0.4, WHITE, 2.7)
  })
  lamps.push({ at: kit.place([-12, 0, 44]), tone: tone(VIOLET), power: 0.07 })
  lamps.push({ at: kit.place([14, 0, 60]), tone: tone(CYAN), power: 0.03 })
  // A second pillow for the small of the back, held by two straps.
  cushion(cloth, 'Yün', [5.4, 10.6], [-13, 13], [13, 27], [64, 40, 110], {
    r: 2.6,
    puff: [[0, 1.6], 0, 0],
    fold: 0.25,
    cell: 5,
    scale: 0.022,
    seed: 14,
  })
  for (const s of [-1, 1])
    kit.box('Renk', [5.6, 6.8], s < 0 ? [-17, -12.6] : [12.6, 17], [18.4, 21], MATT, slim)
}
// Seat, arms and foot.
function frame(kit, lamps) {
  for (const s of [-1, 1]) {
    piping(
      kit,
      [
        [-20, s * 26, 46],
        [0, s * 26.7, 46.6],
        [18, s * 26.2, 46.6],
        [24.4, s * 23.4, 46.4],
        [26, s * 17, 45.6],
      ],
      0.7,
      0.1,
      0.75,
    )
    // Below the pads of the arms.
    kit.at(
      [2, s * 30, 62.9],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      () => {
        const pad = plateOf(12.1, 4.1, 3).map(([x, y]) => [x, y, 0])
        glowing(kit, [...pad, pad[0]], 0.7, (k) => hue(k + 0.4), [0, 0, -1])
      },
    )
    kit.box('Renk', [-3, 5], [s * 31.4 - 0.2, s * 31.4 + 0.2], [48, 58], COAL, { ...slim, soft: 0.2 })
  }
  // A ring around the post and a line along each arm of the star.
  const ring = circle(5.2, 24).map(([x, y]) => [x, y, 13])
  kit.rod('Renk', [0, 0, 11], [0, 0, 13], 5.6, COAL, { around: 24, gloss: 0.08 })
  glowing(kit, [...ring, ring[0]], 0.8, (k) => hue(k), [0, 0, 1])
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * 2 * Math.PI + 0.3,
      [c, s] = [Math.cos(a), Math.sin(a)]
    glowing(
      kit,
      [
        [c * 6, s * 6, 11.7],
        [c * 27.4, s * 27.4, 8.7],
      ],
      0.8,
      (q) => hue(k / 5 + q * 0.3),
      [0, 0, 1],
      8,
    )
  }
  lamps.push({ at: kit.place([0, 0, 22]), tone: tone(VIOLET), power: 0.04 })
  lamps.push({ at: kit.place([0, 0, 4]), tone: tone(CYAN), power: 0.03 })
}
export const chair = (kit, cloth, lamps, at, turn) =>
  gamer(kit, cloth, at, turn, {
    main: [15, 15.6, 18],
    side: [30, 27, 44],
    pad: [64, 40, 110],
    frame: () => frame(kit, lamps),
    back: () => back(kit, cloth, lamps),
  })
