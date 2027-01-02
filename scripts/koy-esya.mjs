// Smaller things of the village: fountain, signs, tables, benches, firewood, beehives, poles with wires
// and lamps. Their places stand in src/koy.ts, the cars in scripts/koy-arac.mjs.
import { RAISE } from '../src/aktas.ts'
import { land } from '../src/cevre.ts'
import { Shape, mix, paint } from './avlu-sekil.mjs'
import { AGED, HONEY, pot } from './koy-ev.mjs'
import { DARK, IRON, LIT, WHITE, Yapi, clamp, dye, shade } from './koy-sekil.mjs'
import { letters, table } from './koy-yapi.mjs'
import { THINGS as BRICK } from './briket-esya.mjs'
import { THINGS } from './sirt-esya.mjs'
import { YARD } from './vadi-teras-avlu.mjs'

const SILVER = paint(196, 198, 202)

function fountain(k) {
  const stone = dye('Köy taşı', paint(178, 170, 154)),
    pale = (r, g, b) => dye('Köy sıvası', paint(r, g, b))
  k.box('Köy taşı', [-150, 150], [-95, -45], [-40, 190], stone, { skip: 'e', grain: 'u', dirt: 0.5 })
  k.box('Köy sıvası', [-160, 160], [-102, -38], [190, 204], pale(206, 198, 184))
  k.face(
    'Köy taşı',
    [
      [-150, -45, 204],
      [150, -45, 204],
      [0, -45, 262],
    ],
    stone,
    { out: [0, 1, 0] },
  )
  k.face(
    'Köy taşı',
    [
      [-150, -95, 204],
      [150, -95, 204],
      [0, -95, 262],
    ],
    stone,
    { out: [0, -1, 0] },
  )
  for (const s of [-1, 1])
    k.patches(
      'Köy kiremidi',
      [
        [s * 172, -110, 198],
        [s * 172, -30, 198],
        [0, -30, 272],
        [0, -110, 272],
      ],
      dye('Köy kiremidi', paint(188, 92, 62)),
      { out: [s, 0, 1], grain: [0, 1, 0] },
    )
  // A niche with the tap, and the trough below it.
  const front = k.side([-150, -45], [150, -45], [0, 1])
  k.slat(front, [92, 208], [62, 150], [0, 4], pale(222, 214, 200), 'Köy sıvası')
  k.slat(front, [102, 198], [70, 142], [4, 6], pale(176, 206, 214), 'Köy sıvası')
  k.bar([0, -39, 108], [0, -14, 108], 3, SILVER, 'Renk')
  k.bar([0, -16, 108], [0, -14, 96], 2.4, SILVER, 'Renk')
  k.face(
    'Renk',
    [
      [-2, -14, 95],
      [2, -14, 95],
      [2.6, -8, 44],
      [-2.6, -8, 44],
    ],
    paint(214, 232, 240),
    { out: [0, 1, 0] },
  )
  k.box('Köy taşı', [-120, 120], [-45, 40], [-30, 12], shade(stone, 0.9), {
    skip: 'e',
    grain: 'u',
    dirt: 0.5,
  })
  for (const [u, v] of [
    [
      [-120, 120],
      [28, 40],
    ],
    [
      [-120, 120],
      [-45, -36],
    ],
    [
      [-120, -108],
      [-36, 28],
    ],
    [
      [108, 120],
      [-36, 28],
    ],
  ])
    k.box('Köy taşı', u, v, [12, 52], stone, { skip: 'e', grain: 'u', dirt: 0.5 })
  k.face(
    'Renk',
    [
      [-108, -36, 43],
      [108, -36, 43],
      [108, 28, 43],
      [-108, 28, 43],
    ],
    (p) => mix(paint(96, 134, 150), paint(188, 210, 224), clamp((p[1] + 36) / 64, 0, 1)),
    { out: [0, 0, 1] },
  )
  k.box('Köy taşı', [-150, 150], [40, 95], [-30, 5], shade(stone, 0.86), {
    skip: 'e',
    grain: 'u',
    dirt: 0.5,
  })
  pot(k, [-134, 66, 5], undefined, 1.1)
  pot(k, [134, 66, 5], paint(200, 190, 255), 1.1)
}
function bench(k) {
  const wood = HONEY
  for (const u of [-74, 74]) {
    k.box('Renk', [u - 3, u + 3], [-20, 22], [38, 42], IRON)
    for (const v of [-18, 18])
      k.box('Renk', [u - 3, u + 3], [v - 2.5, v + 2.5], [-10, 40], IRON, { skip: 'e' })
    k.bar([u, -20, 40], [u, -30, 88], 2.6, IRON, 'Renk')
  }
  for (const v of [-14, -1, 12])
    k.box('Meşe', [-92, 92], [v - 5.6, v + 5.6], [42, 46], wood, { grain: 'u' })
  for (const w of [58, 76])
    k.box('Meşe', [-92, 92], [-27 - (w - 58) * 0.2, -24 - (w - 58) * 0.2], [w - 6, w + 6], wood, {
      grain: 'u',
    })
}

function hives(k) {
  const tints = [
    paint(92, 150, 196),
    paint(236, 196, 84),
    paint(230, 230, 222),
    paint(126, 172, 112),
    paint(212, 116, 92),
  ]
  for (let n = 0; n < 6; n++) {
    const u = -275 + n * 110 + 10 * (k.rand() - 0.5),
      tint = tints[n % 5],
      box = (a, b, w, colour, material = 'Köy tahtası') =>
        k.box(material, a, b, w, material === 'Köy tahtası' ? dye(material, colour) : colour, {
          grain: 'u',
          dirt: 0.35,
        })
    for (const a of [-20, 20])
      k.box('Meşe', [u + a - 3, u + a + 3], [-22, 22], [-20, 18], AGED, { skip: 'ef' })
    box([u - 27, u + 27], [-25, 25], [18, 58], tint)
    if (n % 2) box([u - 27, u + 27], [-25, 25], [59, 84], shade(tint, 0.92))
    const top = n % 2 ? 84 : 58
    // The lid of sheet metal, and a stone on it against the wind.
    k.box('Renk', [u - 31, u + 31], [-30, 30], [top, top + 5], SILVER)
    k.box('Renk', [u - 30, u + 30], [-29, 29], [top + 5, top + 6], shade(SILVER, 0.9))
    if (k.rand() < 0.7)
      k.turn(
        'Renk',
        [u + 14 * (k.rand() - 0.5), 8 * (k.rand() - 0.5), top + 6],
        [
          [9, 0],
          [11, 3],
          [8, 7],
          [0, 9],
        ],
        paint(136, 132, 124),
        { around: 7, oval: 1.4 },
      )
    k.box('Renk', [u - 13, u + 13], [25, 25.6], [21, 26], DARK)
    box([u - 16, u + 16], [25, 38], [17, 19.5], tint, 'Meşe')
    for (const s of [-1, 1])
      k.box('Renk', [u + s * 27, u + s * 28.4], [-6, 6], [44, 48], shade(DARK, 0.7))
  }
}
// Split wood in a stack under a small roof. Its ends show rings of bright wood and dark bark.
function logs(k) {
  k.box('Renk', [-186, 186], [-40, 40], [-10, 122], paint(58, 44, 34), { skip: 'e' })
  for (const out of [1, -1])
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 23 - (r % 2); c++) {
        const [u, w] = [-182 + c * 16.4 + (r % 2) * 8, 7 + r * 13.6],
          turn = k.rand() * 2,
          v = out * (41 + 7 * k.rand()),
          // Whole trunks, halves and quarters.
          cut = k.rand(),
          n = cut < 0.4 ? 7 : cut < 0.75 ? 5 : 4,
          ring = (size, o) =>
            Array.from({ length: n }, (_, q) => {
              const way = turn + (q / n) * 2 * Math.PI
              return [u + size * Math.cos(way), v + o, w + size * 0.94 * Math.sin(way)]
            }),
          tone = 0.72 + 0.42 * k.rand(),
          bark = ring(8.6, 0),
          wood = ring(7.2, out * 0.3)
        k.face('Renk', bark, paint(92, 72, 56), { out: [0, out, 0], dim: tone })
        k.face('Renk', wood, k.rand() < 0.5 ? paint(216, 178, 126) : paint(198, 150, 104), {
          out: [0, out, 0],
          dim: (p) => tone * (0.8 + 0.2 * Math.cos((p[0] - u) * 0.6 + turn)),
        })
        if (n > 4)
          k.face('Renk', ring(2.4, out * 0.6), paint(164, 116, 76), { out: [0, out, 0], dim: tone })
        for (let q = 0; q < n; q++) {
          const m = (q + 1) % n
          k.face(
            'Renk',
            [bark[q], bark[m], [bark[m][0], out * 40, bark[m][2]], [bark[q][0], out * 40, bark[q][2]]],
            paint(84, 66, 52),
            { out: [bark[q][0] - u, 0, bark[q][2] - w], dim: tone * 0.8 },
          )
        }
      }
  // The outermost logs show their whole length.
  for (const s of [-1, 1])
    for (let r = 0; r < 9; r++)
      k.turn(
        'Renk',
        [s * (179 + 3 * k.rand()), -40, 7 + r * 13.6],
        [
          [7.6, 0],
          [8.1, 38],
          [7.4, 80],
        ],
        paint(98, 78, 62),
        { axis: [0, 1, 0], around: 8, dim: 0.75 + 0.4 * k.rand() },
      )
  for (const u of [-194, 194])
    for (const v of [-40, 40])
      k.box('Meşe', [u - 5, u + 5], [v - 5, v + 5], [-30, v > 0 ? 158 : 146], AGED, { skip: 'e' })
  for (const v of [-46, 46])
    k.box('Meşe', [-204, 204], [v - 4, v + 4], [v > 0 ? 154 : 140, v > 0 ? 163 : 149], AGED, {
      grain: 'u',
    })
  k.patches(
    'Köy sacı',
    [
      [-214, -66, 150],
      [214, -66, 150],
      [214, 66, 170],
      [-214, 66, 170],
    ],
    dye('Köy sacı', paint(150, 104, 84)),
    { out: [0, 0, 1], grain: [1, 0, 0], dirt: 0.7 },
  )
}
// The village sign with the name of the part of the village that begins here.
function sign(k, { text }) {
  for (const u of [-78, 78])
    k.box('Renk', [u - 3.5, u + 3.5], [-3.5, 3.5], [-60, 262], shade(SILVER, 0.7), { skip: 'e' })
  k.box('Renk', [-104, 104], [3.5, 7.5], [186, 262], WHITE)
  k.box('Renk', [-99, 99], [7.5, 8.5], [191, 257], paint(28, 74, 150))
  letters(k, text[0], 25, 4.4, WHITE, (x, y) => [x, 9.4, 219 + y])
  letters(k, text[1], 11, 2, WHITE, (x, y) => [x, 9.4, 201 + y])
}

const MAKE = {
  çeşme: fountain,
  masa: (k) => table(k, [0, 0, 0]),
  bank: bench,
  tabela: sign,
  ...THINGS,
  ...BRICK,
  // Around the house with the terrace.
  ...YARD,
}
export function place(shape, thing, seed) {
  const { name, at, a } = thing
  // A wall of the photos knows the height of its upper edge, see RAISE.
  const top = [thing.top].flat().map((v) => v - RAISE)
  MAKE[name](new Yapi(shape, { at, a, z: land(...at), seed }), {
    ...thing,
    ...(thing.top === undefined ? {} : { top: top.length > 1 ? top : top[0] }),
  })
}
// What stands in many places the app sets down itself. Nobody knows here which side faces the sun.
export const stores = () =>
  Object.fromEntries(
    Object.entries({ odun: logs, kovanlar: hives }).map(([name, make]) => {
      const shape = new Shape(),
        k = new Yapi(shape, { at: [0, 0], z: 0, seed: 7 })
      k.even = true
      make(k)
      return [name, shape]
    }),
  )

// Poles along the road, three wires between them, a lamp over the asphalt.
export function lines(shape, poles) {
  const tops = poles.map(({ at, toRoad }) => {
    const a = (Math.atan2(toRoad[1], toRoad[0]) * 180) / Math.PI,
      k = new Yapi(shape, { at, a, z: land(...at) })
    k.turn(
      'Meşe',
      [0, 0, 0],
      [
        [14, -40],
        [13, 60],
        [9, 820],
        [0, 824],
      ],
      AGED,
      { around: 9 },
    )
    k.box('Meşe', [-6, 6], [-82, 82], [748, 760], shade(AGED, 0.9), { grain: 'v' })
    k.bar([0, 44, 750], [0, 4, 700], 2.5, shade(AGED, 0.8))
    k.bar([0, -44, 750], [0, -4, 700], 2.5, shade(AGED, 0.8))
    for (const v of [-74, 0, 74])
      k.turn(
        'Renk',
        [0, v, v ? 760 : 822],
        [
          [3, 0],
          [5, 3],
          [3, 7],
          [5, 10],
          [0, 14],
        ],
        paint(214, 208, 196),
        { around: 7 },
      )
    // The lamp hangs over the road.
    k.bar([6, 0, 610], [70, 0, 648], 2.4, IRON, 'Renk')
    k.bar([70, 0, 648], [128, 0, 650], 2.4, IRON, 'Renk')
    k.box('Renk', [104, 158], [-11, 11], [642, 652], shade(IRON, 1.5))
    k.box('Renk', [110, 154], [-8.5, 8.5], [637, 642], LIT[0], { glow: true, skip: 'f' })
    return [-74, 0, 74].map((v) => k.world([0, v, v ? 772 : 834]))
  })
  const part = shape.part('Renk'),
    tint = [14, 14, 15, 255]
  const wire = (p, q) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = 10,
      ids = []
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        [x, y, z] = [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t),
        sag = 4 * t * (1 - t) * d * 0.03
      for (const [i, j] of [
        [0, 1.5],
        [1.3, -0.9],
        [-1.3, -0.9],
      ]) {
        ids.push(part.p.length / 3)
        part.p.push(x + (i * (q[1] - p[1])) / d, y - (i * (q[0] - p[0])) / d, z - sag + j)
        part.t.push(0, 0)
        part.c.push(...tint)
      }
    }
    for (let k = 0; k < n; k++)
      for (let i = 0; i < 3; i++) {
        const [a, b, c, e] = [
          k * 3 + i,
          k * 3 + ((i + 1) % 3),
          (k + 1) * 3 + i,
          (k + 1) * 3 + ((i + 1) % 3),
        ].map((v) => ids[v])
        part.i.push(a, b, e, a, e, c)
      }
  }
  // Neighbours along a road hang together. The three wires keep their order on both sides.
  for (let k = 1; k < poles.length; k++) {
    const [a, b] = [k - 1, k]
    if (
      poles[a].line !== poles[b].line ||
      Math.hypot(poles[a].at[0] - poles[b].at[0], poles[a].at[1] - poles[b].at[1]) > 6500
    )
      continue
    const far = (x, y) => Math.hypot(tops[a][x][0] - tops[b][y][0], tops[a][x][1] - tops[b][y][1]),
      cross = far(0, 2) + far(2, 0) < far(0, 0) + far(2, 2)
    for (const n of [0, 1, 2]) wire(tops[a][n], tops[b][cross ? 2 - n : n])
  }
}
