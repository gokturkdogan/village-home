// What stands on the desk of the study: three screens, keyboard and mouse on their lit pad,
// speakers, a lamp of salt and small things. The computer is in scripts/ev-calisma-kasa.mjs. Each is
// drawn around its own middle: x to the right, y toward the one who sits there, z up. Sizes are
// centimetres.
import { paint, random } from './avlu-sekil.mjs'
import { circle } from './avlu-kati.mjs'
import { MATT, OUT, UP, plateOf } from './ev-ebeveyn-ortak.mjs'
import { flat, type } from './ev-yazi.mjs'
import { block } from './ev-wc.mjs'

export const COAL = [7, 7.4, 8.4],
  GREY = paint(74, 78, 86),
  SILVER = paint(168, 172, 180),
  WHITE = paint(232, 234, 238),
  CYAN = paint(70, 226, 246),
  VIOLET = paint(150, 92, 255),
  PINK = paint(255, 74, 184),
  slim = { shade: false, gloss: 0.05 },
  shine = { shade: false, gloss: -1 }
const mix = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k)
// The colours of the room, from cyan over violet to pink.
export const blend = (k) => (k < 0.5 ? mix(CYAN, VIOLET, k * 2) : mix(VIOLET, PINK, k * 2 - 1))
// Every colour in turn, for keys, fans and the edge of the pad.
export const hue = (h) =>
  paint(
    ...[0, 2, 4].map((n) => {
      const k = (((h * 6 + n) % 6) + 6) % 6,
        v = k < 1 || k > 5 ? 1 : k > 2 && k < 4 ? 0 : k <= 2 ? 2 - k : k - 4
      return 255 * (0.16 + 0.84 * v)
    }),
  )
// Light of these colours for the lamps of scripts/ev-isik.mjs.
export const tone = (tint) => tint.map((v) => v / 255)

// A line of light along points, its colour given by the way along it, 0 to 1.
export function glowing(kit, points, wide, tint, up = [0, 0, 1], parts = 1) {
  const all = points.length - 1
  for (let k = 0; k < all; k++)
    for (let q = 0; q < parts; q++) {
      const [a, b] = [q / parts, (q + 1) / parts].map((v) => mix(points[k], points[k + 1], v)),
        way = b.map((v, n) => v - a[n]),
        n = [
          way[1] * up[2] - way[2] * up[1],
          way[2] * up[0] - way[0] * up[2],
          way[0] * up[1] - way[1] * up[0],
        ],
        l = Math.hypot(...n) || 1,
        s = n.map((v) => (v / l) * (wide / 2))
      kit.face(
        'Renk',
        [
          a.map((v, i) => v - s[i]),
          b.map((v, i) => v - s[i]),
          b.map((v, i) => v + s[i]),
          a.map((v, i) => v + s[i]),
        ],
        up,
        tint((k + (q + 0.5) / parts) / all),
        { gloss: -1 },
      )
    }
}

// A screen of 32 inches with a slim frame, seen from the front. `draw` fills it as if it had 27, so
// everything on it grows with it.
export const HALF = [35.6, 20]
const PICTURE = [29.9, 16.8]
export function monitor(kit, draw) {
  const [w, h] = HALF,
    body = { ...slim, cell: 20 }
  kit.box('Renk', [-w - 0.7, w + 0.7], [-1.2, 0], [-h - 1.3, h + 0.7], MATT, { ...body, soft: 0.3 })
  kit.box('Renk', [-w + 6, w - 6], [-4.2, -1.2], [-h + 4, h - 4], COAL, { ...body, soft: 1 })
  kit.at(
    [0, 0.02, 0],
    OUT.map((v) => v.map((c) => (c * w) / PICTURE[0])),
    () => draw(kit, PICTURE),
  )
  block(kit, [-w, w], [-3, -0.2], [-h, h])
  // Its name and a small lamp in the lower edge.
  kit.box('Renk', [w - 3, w - 1.6], [0, 0.05], [-h - 0.85, -h - 0.55], CYAN, shine)
  // A ring of light on the back.
  kit.at([0, -4.3, 0], OUT, () => {
    const ring = circle(7.4, 24).map(([x, y]) => [x, y, 0])
    glowing(kit, [...ring, ring[0]], 0.9, blend, [0, 0, 1])
  })
}
// A bar of light over a screen, and the camera on it.
export function lightBar(kit) {
  kit.rod('Renk', [-22, 1, 1.4], [22, 1, 1.4], 1.3, COAL, { around: 12, gloss: 0.08 })
  kit.box('Renk', [-20, 20], [0.4, 1.7], [0, 0.2], [255, 236, 200], shine)
  kit.box('Renk', [-3.4, 3.4], [-3.4, 0], [-3, 1.6], COAL, { ...slim, soft: 0.4 })
  kit.box('Renk', [-4.6, 4.6], [-1.4, 2], [2.9, 5.7], COAL, { ...slim, soft: 1 })
  kit.at([0, 2, 4.3], OUT, () => {
    kit.lathe(
      'Renk',
      [
        [1.1, 0],
        [1.1, 0.4],
        [0.75, 0.45],
        [0, 0.2],
      ],
      [10, 14, 22],
      { around: 18, gloss: 0.22 },
    )
    kit.prism('Renk', circle(0.22, 8, [2.8, 0.4]), [0, 0.05], paint(110, 255, 140), {
      gloss: -1,
      backs: false,
    })
  })
}

// Rows of a small keyboard: how wide each key is and what stands on it.
const KEYS = [
    [
      Array(16).fill(1),
      ['Esc', ...'123456789'.split('').map((n) => 'F' + n), 'Fx', 'Fy', 'Fz', '*', '-', '+'],
    ],
    [
      [...Array(13).fill(1), 2, 1],
      [...'`1234567890-=', '<', '^'],
    ],
    [
      [1.5, ...Array(12).fill(1), 1.5, 1],
      ['', ...'QWERTYUIOP[]', '\\', 'v'],
    ],
    [
      [1.75, ...Array(11).fill(1), 2.25, 1],
      ['', ...'ASDFGHJKL;', "'", '', ''],
    ],
    [
      [2.25, ...Array(10).fill(1), 1.75, 1, 1],
      ['', ...'ZXCVBNM,./', '', '^', ''],
    ],
    [
      [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
      ['', '', '', '', '', '', '', '<', 'v', '>'],
    ],
  ],
  UNIT = 1.9
export function keyboard(kit) {
  const [w, d] = [16.2, 6.7]
  kit.prism('Renk', plateOf(w, d, 1.2, 4), [0, 1.7], COAL, { gloss: 0.06 })
  // Light under its edge and below the keys.
  for (const y of [-d - 0.12, d + 0.12])
    glowing(
      kit,
      [
        [-w + 1, y, 0.5],
        [w - 1, y, 0.5],
      ],
      0.5,
      (k) => hue(k * 0.86),
      [0, Math.sign(y), 0],
      24,
    )
  KEYS.forEach(([row, signs], r) => {
    const y = -5.7 + (r + 0.5) * UNIT + (r ? 0.16 : -0.1)
    let x = -15.2
    row.forEach((units, k) => {
      const [a, b] = [x, x + units * UNIT],
        mid = (a + b) / 2,
        light = hue(((mid + 15.2) / 30.4) * 0.8 + r * 0.035)
      x = b
      flat3(kit, [a, b], [y - UNIT / 2, y + UNIT / 2], 1.72, light)
      cap(
        kit,
        [a + 0.12, b - 0.12],
        [y - 0.83, y + 0.83],
        [1.76, 2.7],
        r === 0 && k === 0 ? PINK.map((v) => v * 0.5) : COAL,
      )
      const sign = signs[k] ?? ''
      if (sign.length === 1)
        kit.at(
          [mid, y, 2.71],
          [
            [1, 0, 0],
            [0, -1, 0],
            [0, 0, 1],
          ],
          () => type(kit, sign, [-0.3, 0.42], 0.12, light, 0.01),
        )
      else if (units > 1 || sign)
        flat3(kit, [mid - 0.35, mid + 0.35], [y - 0.08, y + 0.08], 2.72, light)
    })
  })
  // The dial in the corner and the cable.
  kit.rod('Renk', [14.2, -5.75, 1.7], [14.2, -5.75, 3.4], 0.95, SILVER, { around: 18, gloss: 0.16 })
}
const flat3 = (kit, [x0, x1], [y0, y1], z, tint) =>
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
    { gloss: -1 },
  )
// One key: narrower at the top.
function cap(kit, [x0, x1], [y0, y1], [z0, z1], tint) {
  const e = 0.2,
    low = [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    top = [
      [x0 + e, y0 + e * 0.7, z1],
      [x1 - e, y0 + e * 0.7, z1],
      [x1 - e, y1 - e, z1],
      [x0 + e, y1 - e, z1],
    ]
  kit.face(
    'Renk',
    top,
    [0, 0, 1],
    tint.map((v) => v * 1.5 + 2),
    { gloss: 0.03 },
  )
  ;[
    [0, -1, 0],
    [1, 0, 0],
    [0, 1, 0],
    [-1, 0, 0],
  ].forEach((n, k) => kit.face('Renk', [low[k], low[(k + 1) % 4], top[(k + 1) % 4], top[k]], n, tint))
}
// A large cloth pad with a line of light around it.
export function pad(kit, [w, d], lamps) {
  const edge = plateOf(w, d, 2.4, 4)
  kit.prism('Renk', edge, [0, 0.35], [6, 6.4, 7.6], { backs: false })
  const rim = plateOf(w - 0.1, d - 0.1, 2.4, 4).map(([x, y]) => [x, y, 0.42]),
    around = (k) => hue(k + 0.5)
  // Long sides need more points for the colours to run.
  const points = []
  rim.forEach((p, k) => {
    const q = rim[(k + 1) % rim.length],
      count = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3))
    for (let n = 0; n < count; n++) points.push(mix(p, q, n / count))
  })
  glowing(kit, [...points, points[0]], 0.75, around)
  // A quiet print: hills in lines.
  for (let n = 0; n < 5; n++)
    glowing(
      kit,
      Array.from({ length: 21 }, (_, k) => {
        const x = -w + 4 + ((2 * w - 8) * k) / 20
        return [
          x,
          d -
            4 -
            n * 2.2 -
            5 * Math.exp(-(((x - 12 + n * 5) / 14) ** 2)) -
            3 * Math.exp(-(((x + 22) / 9) ** 2)),
          0.37,
        ]
      }),
      0.16,
      (k) => blend(k).map((v) => v * 0.16),
    )
  for (const [x, y, k] of [
    [-w, 0, 0.1],
    [w, 0, 0.9],
    [-w / 2, d, 0.3],
    [w / 2, d, 0.7],
  ])
    lamps.push({ at: kit.place([x, y, 4]), tone: tone(hue(k)), power: 0.016 })
}
export function mouse(kit) {
  kit.skin(
    'Renk',
    Array.from({ length: 13 }, (_, a) => {
      const v = -1 + a / 6,
        s = Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 3.4))
      return Array.from({ length: 17 }, (_, b) => {
        const q = (b / 16) * Math.PI
        return [
          3.2 * s * Math.cos(q) * (1 - 0.1 * (1 - v * v)),
          6.1 * v,
          3.8 * s * Math.sin(q) ** 0.75 * (1 + 0.16 * v),
        ]
      })
    }),
    COAL,
    { out: (p) => [p[0], p[1] * 0.3, p[2] + 0.2], gloss: 0.08 },
  )
  kit.box('Renk', [-0.4, 0.4], [-4.2, -2.4], [2.5, 3.5], CYAN, { ...shine, soft: 0.2 })
  for (const s of [-1, 1])
    glowing(
      kit,
      Array.from({ length: 9 }, (_, k) => {
        const y = -4.6 + k * 1.15
        return [s * (3.05 * Math.sqrt(Math.max(0, 1 - Math.abs(y / 6.1) ** 3.4)) + 0.02), y, 0.6]
      }),
      0.4,
      (k) => hue(k * 0.7),
      [s, 0, 0],
    )
}

// One fan with a ring of every colour, seen from the front.
export function fan(kit, r, from = 0) {
  kit.prism('Renk', circle(r + 1, 32), [0, 0.3], [4, 4, 5], { backs: false })
  kit.lathe(
    'Renk',
    [
      [r + 0.1, 0.45],
      [r - 0.85, 0.45],
    ],
    (a, b) => hue(b / 48 + from),
    { around: 48, gloss: -1 },
  )
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * 2 * Math.PI,
      p = (q, s) => [s * Math.cos(a + q), s * Math.sin(a + q), 0.5]
    kit.face(
      'Renk',
      [p(0, 1.6), p(0.1, r - 1.2), p(0.52, r - 1.2), p(0.6, 1.6)],
      [0, 0, 1],
      hue(k / 9 + from).map((v) => 5 + v * 0.1),
      { gloss: -1 },
    )
  }
  kit.prism('Renk', circle(1.8, 20), [0.5, 0.85], [12, 12, 14], { backs: false, gloss: 0.08 })
}
// A studio speaker: a cone of kevlar, a dome above it and a slot for the bass below.
export function speaker(kit, s = 1) {
  const [w, d, h] = [9 * s, 11 * s, 28 * s]
  kit.box('Renk', [-w, w], [-d, d], [0, h], COAL, { ...slim, soft: 0.9 * s, cell: 12 })
  block(kit, [-w, w], [-d, d], [0, h])
  kit.at([0, d, 0], OUT, () => {
    const cone = paint(236, 190, 60)
    kit.at([0, 10.6 * s, 0], UP, () => {
      kit.lathe(
        'Renk',
        [
          [7.6, 0],
          [7.6, 0.5],
          [6.9, 0.7],
          [6.4, 0.7],
          [6.4, 0.7],
          [5.8, 0.9],
          [5.2, 0.5],
          [5.2, 0.5],
          [2.1, 0.1],
        ].map(([r, z]) => [r * s, z * s]),
        (a) => (a < 5 ? GREY : a < 7 ? [6, 6, 7] : cone),
        { around: 32, gloss: 0.05 },
      )
      kit.lathe(
        'Renk',
        [
          [2.2, 0.1],
          [1.9, 0.6],
          [1.1, 0.95],
          [0, 1.05],
        ].map(([r, z]) => [r * s, z * s]),
        [10, 10, 12],
        { around: 22, gloss: 0.1 },
      )
    })
    kit.at([0, 22 * s, 0], UP, () => {
      kit.prism('Renk', circle(3.7 * s, 28), [0, 0.35], GREY, { backs: false, gloss: 0.05 })
      kit.lathe(
        'Renk',
        [
          [2.4, 0.36],
          [1.5, 0.9],
          [0.7, 1.2],
          [0, 1.3],
        ].map(([r, z]) => [r * s, z]),
        cone,
        { around: 20, gloss: 0.08 },
      )
    })
    kit.box('Renk', [-5 * s, 5 * s], [1.1 * s, 2.3 * s], [0, 0.06], [1, 1, 1], { shade: false })
    kit.box('Renk', [6.6 * s, 7.4 * s], [1.3 * s, 2.1 * s], [0, 0.1], CYAN, shine)
  })
}
// A long bar with cloth in front, its display and a line of light at its foot.
export function soundBar(kit, half = 29) {
  kit.prism('Renk', plateOf(half, 4, 2, 5), [0.7, 7.4], COAL, { gloss: 0.05 })
  kit.prism('Renk', plateOf(half - 2, 3.2, 1.6, 3), [0, 0.7], MATT)
  // Fine ribs of cloth.
  for (let k = 0; k < half * 2 - 6; k++)
    kit.box('Renk', [-half + 3 + k + 0.1, -half + 3 + k + 0.62], [4, 4.12], [1.5, 6.6], [15, 16, 18], {
      shade: false,
      skip: '-y',
    })
  kit.at([0, 4.16, 0], OUT, () => {
    flat(kit, [-5, 5], [2.6, 5.6], [2, 2, 3], 0.01)
    type(kit, 'VOL 24', [-4.2, 5.2], 0.23, WHITE, 0.03)
  })
  glowing(
    kit,
    [
      [-half + 2, 4.05, 0.95],
      [half - 2, 4.05, 0.95],
    ],
    0.6,
    blend,
    [0, 1, 0],
    24,
  )
}
// Fifteen small keys with lit pictures on a slanted foot.
export function deck(kit) {
  const signs = '>#+*%@$&=?!^~:<',
    a = 0.5
  kit.at(
    [0, 0, 0.4],
    [
      [1, 0, 0],
      [0, -Math.cos(a), Math.sin(a)],
      [0, Math.sin(a), Math.cos(a)],
    ],
    () => {
      kit.prism(
        'Renk',
        plateOf(6, 4.1, 0.8, 4).map(([x, y]) => [x, y + 4.1]),
        [0, 1.8],
        COAL,
        { gloss: 0.06 },
      )
      for (let k = 0; k < 15; k++) {
        const [x, y] = [-4.5 + (k % 5) * 2.25, 6.3 - Math.floor(k / 5) * 2.25],
          tint = hue(k * 0.15 + 0.1)
        flat(
          kit,
          [x - 0.85, x + 0.85],
          [y - 0.85, y + 0.85],
          tint.map((v) => v * 0.3),
          1.82,
        )
        type(kit, signs[k], [x - 0.4, y + 0.62], 0.16, WHITE, 1.84)
      }
    },
  )
}
// A lump of salt from the mountains on a foot of wood. The bulb inside makes it glow.
export function saltLamp(kit, lamps) {
  kit.lathe(
    'Meşe',
    [
      [0, 0],
      [9.4, 0],
      [9.8, 0.8],
      [9.4, 2.6],
      [8.2, 3.2],
      [0, 3.2],
    ],
    [74, 42, 22],
    { around: 28, gloss: 0.03 },
  )
  const r = random(43),
    [rows, around] = [11, 15],
    // Broken faces: each corner of the net stands a little in or out.
    rough = Array.from({ length: rows + 1 }, () => Array.from({ length: around }, () => r())),
    at = (a, b) => {
      const v = a / rows,
        q = ((b + (a % 2) * 0.5) / around) * 2 * Math.PI,
        wide =
          8.8 * Math.sin(Math.PI * (0.2 + 0.8 * v) ** 0.82) ** 0.62 * (0.8 + 0.3 * rough[a][b % around])
      return [
        a === rows ? 0.6 : wide * Math.cos(q) + v * 0.9,
        a === rows ? 0.3 : wide * 0.88 * Math.sin(q),
        3 + 24 * v + (a && a < rows ? 1.5 * (rough[a][(b + 4) % around] - 0.5) : 0),
      ]
    },
    glow = (p, n, k) => {
      // Brightest low in the middle where the bulb sits, pale veins further out.
      const heat = Math.exp(-(((p[2] - 11) / 11) ** 2)),
        face = 0.72 + 0.28 * Math.max(0, n[1] * 0.7 + n[2] * 0.5 + n[0] * 0.2),
        v = Math.min(1, (0.62 + 0.38 * heat) * (0.62 + 0.38 * face) * (0.92 + 0.16 * k))
      return paint(255 * v, (104 + 78 * heat + 18 * k) * v, (52 + 48 * heat + 22 * k) * v)
    }
  for (let a = 0; a < rows; a++)
    for (let b = 0; b < around; b++)
      for (const [i, j, k] of a % 2
        ? [
            [at(a, b), at(a, b + 1), at(a + 1, b + 1)],
            [at(a, b), at(a + 1, b + 1), at(a + 1, b)],
          ]
        : [
            [at(a, b), at(a, b + 1), at(a + 1, b)],
            [at(a, b + 1), at(a + 1, b + 1), at(a + 1, b)],
          ]) {
        const [u, w] = [j, k].map((p) => p.map((c, n) => c - i[n])),
          n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
          l = Math.hypot(...n)
        if (l < 1e-6) continue
        kit.face(
          'Renk',
          [i, j, k],
          n.map((c) => c / l),
          glow(
            [0, 1, 2].map((c) => (i[c] + j[c] + k[c]) / 3),
            n.map((c) => c / l),
            rough[a][b],
          ),
          {
            gloss: -1,
          },
        )
      }
  block(kit, [-5, 5], [-5, 5], [3, 14])
  for (const [x, y, power] of [
    [0, 13, 0.1],
    [-13, 0, 0.05],
    [13, 0, 0.05],
  ])
    lamps.push({ at: kit.place([x, y, 15]), tone: [1, 0.5, 0.2], power })
  lamps.push({ at: kit.place([0, 0, 34]), tone: [1, 0.5, 0.2], power: 0.06 })
  // The cable with its dial.
  kit.tube(
    'Renk',
    [
      [0, -9, 0.6],
      [3, -13, 0.5],
      [2, -20, 0.5],
      [6, -30, 0.5],
    ],
    0.3,
    MATT,
    { around: 6 },
  )
}
export function mug(kit, tint) {
  kit.lathe(
    'Renk',
    [
      [0, 0],
      [3.7, 0],
      [4, 0.6],
      [4, 9.4],
      [3.6, 9.4],
      [3.5, 7.6],
      [3.5, 7.6],
      [0, 7.6],
    ],
    (a) => (a > 5 ? [22, 11, 5] : tint),
    { around: 26, gloss: 0.06 },
  )
  kit.tube(
    'Renk',
    [
      [3.8, 0, 7.6],
      [6.4, 0, 7.2],
      [6.8, 0, 4.6],
      [5.8, 0, 2.6],
      [3.8, 0, 2.2],
    ],
    0.55,
    tint,
    { around: 8, gloss: 0.06 },
  )
}
