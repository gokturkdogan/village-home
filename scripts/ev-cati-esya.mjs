// What the rooms of the attic share: the seat in a dormer, rugs, sleeves of records and light along
// a line. Sizes are centimetres, z counts from the floor.
import { paint } from './avlu-sekil.mjs'
import { circle } from './avlu-kati.mjs'
import { MATT, OUT, cushion } from './ev-ebeveyn-ortak.mjs'
import { block } from './ev-wc.mjs'
import { PINK, VIOLET, WHITE, blend, glowing, slim, tone } from './ev-calisma-masa.mjs'

export const wood = (kit, x, y, z, tint, options) =>
  kit.box('Meşe', x, y, z, tint, {
    cell: 26,
    soft: 0.4,
    shade: false,
    gloss: 0.015,
    grain: 'x',
    ...options,
  })
// Colours that a row of lamps along a line throws on what is near.
export const wash = (kit, lamps, from, to, count, power, tint = blend, more = {}) => {
  for (let k = 0; k < count; k++) {
    const q = (k + 0.5) / count
    lamps.push({
      at: kit.place(from.map((v, n) => v + (to[n] - v) * q)),
      tone: tone(tint(q)),
      power,
      ...more,
    })
  }
}

// A seat `long` from wall to wall: drawers below, a thick cushion and pillows above.
export function seat(
  kit,
  cloth,
  lamps,
  { long = 190, deep, front, body, cover, pillows, glow = blend, book = [108, 20] },
) {
  const d = deep,
    count = Math.round(long / 63),
    w = (long - 1) / count
  kit.box('Renk', [0, long], [0, d - 7], [0, 6], MATT, { cell: 60, shade: false })
  wood(kit, [0, long], [0, d - 2], [6, 36], body, { cell: 30 })
  block(kit, [0, long], [0, d - 2], [0, 44])
  for (let k = 0; k < count; k++) {
    wood(kit, [1 + k * w, (k + 1) * w], [d - 2, d - 0.4], [7, 35], front, {
      offset: [k * 0.31, k * 0.2],
    })
    kit.box('Renk', [24 + k * w, 40 + k * w], [d - 0.4, d + 0.2], [31, 31.8], MATT, slim)
  }
  glowing(
    kit,
    [
      [2, d - 6, 5.6],
      [long - 2, d - 6, 5.6],
    ],
    1.4,
    glow,
    [0, 1, 0],
    24,
  )
  wash(kit, lamps, [0, d + 3, 4], [long, d + 3, 4], 4, 0.05, glow)
  cushion(cloth, 'Döşemelik', [1, long - 1], [1, d - 1], [36, 47], cover, {
    r: 3.4,
    puff: [0, 0, [0, 1.4]],
    seams: '+z',
    fold: 0.2,
    cell: 8,
    scale: 0.03,
    seed: 2,
  })
  for (const [x, tint, seed, turn] of pillows)
    cloth.turn([x, 13, 62], turn, () =>
      cloth.at(
        [0, 0, 0],
        [
          [1, 0, 0],
          [0, 0.95, 0.31],
          [0, -0.31, 0.95],
        ],
        () =>
          cushion(cloth, 'Yün', [-20, 20], [-6, 6], [-17, 17], tint, {
            r: 4,
            puff: [0, 4, 0],
            pinch: 0.1,
            fold: 0.3,
            cell: 5,
            scale: 0.02,
            seed,
          }),
      ),
    )
  // A book left open.
  if (book)
    kit.turn([book[0], d - 23, 48.4], book[1], () => {
      for (const s of [-1, 1])
        kit.box('Renk', s < 0 ? [-11, 0] : [0, 11], [-8, 8], [0, 1.2], [196, 184, 162], {
          shade: false,
          soft: 0.3,
        })
      for (let k = 0; k < 7; k++)
        for (const s of [-6, 5.4])
          kit.box('Renk', [s - 3.6, s + 3.6], [-6 + k * 2, -5.7 + k * 2], [1.2, 1.24], [70, 66, 62], {
            shade: false,
            skip: '-z',
          })
    })
}

// A flat weave with crossing lines.
export function rug(cloth, [x0, x1], [y0, y1], tint, line, count = 4) {
  const plain = { cell: 22, shade: false, skip: '-z', scale: 0.02 }
  cloth.box('Yün', [x0, x1], [y0, y1], [0.05, 1.1], tint, plain)
  const stripe = (u, v, w) => {
    const l = Math.hypot(v[0] - u[0], v[1] - u[1]),
      n = [(-(v[1] - u[1]) / l) * w, ((v[0] - u[0]) / l) * w]
    cloth.face(
      'Yün',
      [
        [u[0] + n[0], u[1] + n[1], 1.16],
        [v[0] + n[0], v[1] + n[1], 1.16],
        [v[0] - n[0], v[1] - n[1], 1.16],
        [u[0] - n[0], u[1] - n[1], 1.16],
      ],
      [0, 0, 1],
      line,
      { uv: ([x, y]) => [x * 0.02, y * 0.02] },
    )
  }
  const w = x1 - x0
  for (const e of [5, 8]) {
    const ring = [
      [x0 + e, y0 + e],
      [x1 - e, y0 + e],
      [x1 - e, y1 - e],
      [x0 + e, y1 - e],
    ]
    ring.forEach((p, k) => stripe(p, ring[(k + 1) % 4], e === 5 ? 0.7 : 0.25))
  }
  for (let k = 0; k < count; k++) {
    stripe(
      [x0 + 8 + ((w - 16) * k) / count, y0 + 8],
      [x0 + 8 + ((w - 16) * (k + 1)) / count, y1 - 8],
      0.35,
    )
    stripe(
      [x0 + 8 + ((w - 16) * (k + 1)) / count, y0 + 8],
      [x0 + 8 + ((w - 16) * k) / count, y1 - 8],
      0.35,
    )
  }
}
// The sleeve of a record, `size` wide: a few flat shapes, none like the other.
export function cover(kit, k, size = 30) {
  const h = size / 2,
    ground = [
      paint(24, 30, 62),
      paint(238, 224, 200),
      paint(150, 40, 70),
      paint(20, 90, 96),
      paint(236, 170, 70),
      paint(28, 26, 34),
    ][k % 6]
  kit.at([0, 0, h], OUT, () => {
    kit.box('Renk', [-h, h], [-h, h], [0, 0.6], ground, { shade: false, skip: '-z', cell: 14 })
    const disc = (r, x, y, tint, z) =>
        kit.prism('Renk', circle(r * size, 30, [x * size, y * size]), [0.6, z], tint, { backs: false }),
      bar = (x0, x1, y0, y1, tint, z = 0.7) =>
        flatBox(kit, [x0 * size, x1 * size], [y0 * size, y1 * size], tint, z)
    if (k % 6 === 0) {
      disc(0.24, 0, 0.1, PINK, 0.66)
      for (let n = 0; n < 5; n++) bar(-0.3, 0.3, -0.1 + n * 0.045, -0.085 + n * 0.045, ground, 0.72)
      bar(
        -0.5,
        0.5,
        -0.5,
        -0.14,
        VIOLET.map((v) => v * 0.4),
        0.7,
      )
    } else if (k % 6 === 1) {
      for (let n = 0; n < 5; n++)
        disc(
          0.4 - n * 0.075,
          0,
          0,
          n % 2 ? ground : [paint(206, 70, 50), 0, paint(40, 70, 110), 0, paint(230, 160, 60)][n],
          0.64 + n * 0.03,
        )
    } else if (k % 6 === 2) {
      for (let n = 0; n < 9; n++)
        bar(
          -0.4 + n * 0.09,
          -0.35 + n * 0.09,
          -0.06 - 0.2 * Math.abs(Math.sin(n * 1.3 + 0.5)),
          0.06 + 0.22 * Math.abs(Math.sin(n * 1.3 + 0.5)),
          WHITE,
        )
    } else if (k % 6 === 3) {
      for (let n = 0; n < 4; n++)
        kit.prism(
          'Renk',
          [
            [(-0.5 + n * 0.1) * size, -h],
            [(0.1 + n * 0.12) * size, (0.3 - n * 0.16) * size],
            [h, -h],
          ],
          [0.6, 0.66 + n * 0.03],
          blend(n / 4).map((v) => v * (0.3 + n * 0.12)),
          { backs: false },
        )
    } else if (k % 6 === 4) {
      bar(-0.5, 0, -0.5, 0, paint(30, 60, 90))
      bar(0, 0.5, 0, 0.5, paint(190, 60, 40))
      disc(0.2, 0.25, -0.25, paint(250, 236, 210), 0.68)
    } else
      for (let n = 0; n < 6; n++)
        disc(
          0.05 + 0.016 * n,
          -0.34 + n * 0.135,
          0.12 * Math.sin(n * 1.7),
          blend(n / 5),
          0.66 + n * 0.01,
        )
  })
}
const flatBox = (kit, [x0, x1], [y0, y1], tint, z) =>
  kit.face(
    'Renk',
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    [0, 0, 1],
    tint,
  )
