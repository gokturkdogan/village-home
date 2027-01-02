// The yards on the way down from the fork, after the photos: the spruce before the long house, the
// giant one before the last house, its rail over the valley, tyres and tables beside the road,
// firewood under plastic, the logs and the shelter before the barn. Their places stand in
// src/inis.ts.
import { paint, unit } from './avlu-sekil.mjs'
import { stick, under } from './ince-esya.mjs'
import { logs } from './inis-evler-2.mjs'
import { card } from './inis-esya.mjs'
import { CELLS } from './koy-doku.mjs'
import { IRON, dye, shade } from './koy-sekil.mjs'
import { heap } from './yamac-esya.mjs'

const BARK = paint(138, 118, 98),
  GRAY = paint(146, 136, 122),
  PLANK = paint(176, 158, 134),
  HAND = paint(122, 58, 48),
  BLUE = paint(28, 92, 196)

// A spruce by its branches: each a card from the trunk outward, the lower ones hang.
export function spruce(k, { high, from, wide, n, tint, trunk, foot = [0, 0], form = 0.72 }) {
  const BROWN = paint(112, 96, 84)
  k.turn(
    'Renk',
    [...foot, 0],
    [
      [trunk, -30],
      [trunk * 0.9, high * 0.1],
      [trunk * 0.5, high * 0.6],
      [2, high * 0.97],
    ],
    BROWN,
    { around: 8, fade: 1 },
  )
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n,
      // More branches below, where the tree is wide.
      h = 1 - Math.sqrt(1 - t * 0.985),
      w = from + (high - from) * h,
      reach = wide * (1 - h) ** form * (0.66 + 0.5 * k.rand()) * Math.min(1, 0.72 + 5 * h),
      q = j * 2.39996 + 0.5 * k.rand(),
      long = reach + high * 0.035,
      dip = -0.12 - 0.3 * (1 - h) + 0.9 * h ** 3,
      way = unit([Math.cos(q), Math.sin(q), dip]),
      // The flat side looks up and a little to the side.
      side = unit([-Math.sin(q), Math.cos(q), 0]),
      roll = (k.rand() - 0.5) * 1.7,
      up = [0, 1, 2].map(
        (i) =>
          [
            way[1] * side[2] - way[2] * side[1],
            way[2] * side[0] - way[0] * side[2],
            way[0] * side[1] - way[1] * side[0],
          ][i],
      ),
      across = side.map((v, i) => v * Math.cos(roll) + up[i] * Math.sin(roll)),
      part = k.shape.part('Yaprak'),
      cell = j % 2 ? CELLS.ladin : CELLS['ladin yan'],
      half = long * 0.4,
      light = (0.66 + 0.4 * h) * (0.8 + 0.34 * k.rand()),
      ids = [
        [-1, 0, 0, 1, 0.5],
        [1, 0, 1, 1, 0.5],
        [1, 1, 1, 0, 1.08],
        [-1, 1, 0, 0, 1.08],
      ].map(([a, b, x, y, l]) =>
        k.point(
          part,
          [0, 1, 2].map((i) => (i < 2 ? foot[i] : w) + across[i] * a * half + way[i] * b * long),
          [cell[0] + 0.003 + x * 0.244, cell[1] + 0.003 + y * 0.244],
          shade(tint, light * l),
        ),
      )
    part.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3])
  }
  card(k, [...foot, high * 0.95], [1, 0, 0], [high * 0.05, high * 0.08], CELLS.ladin, tint)
  card(k, [...foot, high * 0.95], [0, 1, 0], [high * 0.05, high * 0.08], CELLS.ladin, tint)
}
const avluLadini = (k, { high }) => {
  spruce(k, {
    high,
    from: high * 0.28,
    wide: high * 0.27,
    n: 200,
    tint: [84, 104, 100],
    trunk: 11,
    form: 1.05,
  })
  // Stumps of the branches that were cut off.
  for (let n = 0; n < 16; n++) {
    const [q, w] = [k.rand() * 6.3, 40 + high * 0.24 * (n / 16)]
    k.bar(
      [8 * Math.cos(q), 8 * Math.sin(q), w],
      [19 * Math.cos(q), 19 * Math.sin(q), w + 3],
      1.6,
      paint(122, 108, 96),
      'Renk',
      { fade: 1 },
    )
  }
}
// Seven storeys high: its trunk forks above one's head, the evening sun lies on it.
const dev = (k, { high }) => {
  stick(k, [-20, 0, -60], [-34, 0, high * 0.26], 30, paint(112, 96, 84))
  spruce(k, {
    high: high * 0.94,
    from: high * 0.25,
    wide: high * 0.15,
    n: 210,
    tint: [255, 214, 118],
    trunk: 26,
    foot: [-34, 6],
  })
  spruce(k, {
    high,
    from: high * 0.24,
    wide: high * 0.16,
    n: 250,
    tint: [250, 206, 112],
    trunk: 30,
    foot: [26, 0],
  })
}

const varil = (k) =>
  k.turn(
    'Renk',
    [0, 0, 0],
    [
      [29, -6],
      [29.5, 30],
      [30.6, 31],
      [29.5, 33],
      [29.5, 60],
      [30.6, 61],
      [29.5, 63],
      [30, 92],
      [27, 92],
      [26, 50],
      [0, 50],
    ],
    (r) => (r > 8 ? shade(BLUE, 0.45) : BLUE),
    { around: 16, fade: 1 },
  )
const torbalar = (k, { half: [U, V] }) => {
  const g = under(k)
  for (const [a, b, r, h, tint] of [
    [-0.6, 0.1, 24, 34, paint(226, 226, 222)],
    [0, 0.4, 22, 28, paint(44, 150, 104)],
    [0.45, -0.3, 20, 24, paint(172, 158, 206)],
    [0.6, 0.5, 24, 30, paint(226, 224, 218)],
    [0.1, -0.5, 15, 18, paint(222, 92, 60)],
  ])
    heap(k, [r, r * 0.86], h, () => shade(tint, 0.78 + 0.3 * k.rand()), {
      ring: 3,
      around: 8,
      rough: 0.3,
      mid: [U * a, V * b],
    })
  const p = (u, v, w) => [u, v, g(u, v) + w]
  for (const [a, b] of [
    [0, 26],
    [26, 48],
  ])
    k.face(
      'Renk',
      [p(a, -V - 4, 1), p(b, -V - 8, 3), p(b - 6, -V + 20, 40), p(a - 6, -V + 24, 34)],
      paint(96, 102, 112),
      { out: [0, -1, 0.6], fade: 1 },
    )
}
// Firewood along the wall with plastic thrown over it.
function istif(k, { half: [U, V] }) {
  const all = [k.side([-U, V - 8], [U, V - 8], [0, 1]), k.side([U, -V + 8], [-U, -V + 8], [0, -1])],
    top = (s) => 84 + 16 * Math.sin(s / 31) - 26 * Math.max(0, (s - 2 * U + 60) / 60)
  logs(k, all[0], [0, 2 * U], [-6, top], V)
  logs(k, all[1], [0, 2 * U], [-6, (s) => top(2 * U - s)], V - 16)
  const rows = 7
  for (let j = 0; j < rows; j++)
    for (const s of [-1, 1]) {
      const [a, b] = [j, j + 1].map((m) => -U * 0.9 + (1.8 * U * m) / rows),
        p = (u, v, w) => [u, v * (0.9 + 0.2 * k.rand()), w + 6 * k.rand()],
        h = (u) => top(u + U) + 5
      k.face(
        'Renk',
        [p(a, 0, h(a) + 10), p(b, 0, h(b) + 10), p(b, s * V, h(b) - 16), p(a, s * V, h(a) - 16)],
        shade(paint(206, 212, 220), 0.76 + 0.3 * k.rand()),
        { out: [0, s * 0.5, 1], fade: 1 },
      )
    }
}
// Logs to chop on, some split pieces beside them.
function kutukler(k, { half: [U, V] }) {
  for (let n = 0; n < 7; n++) {
    const [u, v] = [-U + 18 + (n * (2 * U - 36)) / 6, V * 0.5 * (k.rand() - 0.5)],
      [r, h] = [11 + 7 * k.rand(), 22 + 26 * k.rand()]
    k.turn(
      'Renk',
      [u, v, -4],
      [
        [r, 0],
        [r, h],
        [0, h + 0.5],
      ],
      (ring) => (ring === 2 ? paint(206, 172, 128) : shade(BARK, 0.7)),
      { around: 9, fade: 1 },
    )
  }
  for (let n = 0; n < 8; n++) {
    const [u, v, q] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1), 6 * k.rand()]
    k.bar(
      [u, v, 4],
      [u + 30 * Math.cos(q), v + 30 * Math.sin(q), 5],
      [5, 4],
      shade(PLANK, 0.8 + 0.3 * k.rand()),
      'Renk',
      { fade: 1 },
    )
  }
}
// Two posts with a beam, braces at its corners, poles that lean on them.
function kapi(k, { half: [U] }) {
  const DARK = shade(GRAY, 0.72)
  for (const s of [-1, 1]) {
    k.box(
      'Köy tahtası',
      [s * (U - 8) - 7, s * (U - 8) + 7],
      [-7, 7],
      [-30, 222],
      dye('Köy tahtası', DARK),
      { skip: 'e', fade: 1 },
    )
    k.bar([s * (U - 8), 0, 160], [s * (U - 62), 0, 222], 4, DARK, 'Renk', { fade: 1 })
  }
  k.box('Köy tahtası', [-U - 22, U + 22], [-7, 7], [222, 236], dye('Köy tahtası', DARK), { fade: 1 })
  for (let n = 0; n < 6; n++)
    stick(
      k,
      [-U - 90 + 22 * n, 20 + 14 * n, -6],
      [-U + 6 + 5 * n, 4, 190 + 12 * n],
      3.4,
      shade(BARK, 0.7 + 0.3 * k.rand()),
    )
}
// The rail over the valley: thin bars, a broad red hand rail.
function korkuluk(k, { half: [U] }) {
  const n = Math.round((2 * U) / 15),
    flat = under(k)(0, 0)
  k.bar([-U, 0, flat + 92], [U, 0, flat + 92], [5, 2.6], HAND, 'Renk', { fade: 1 })
  k.bar([-U, 0, flat + 10], [U, 0, flat + 10], 2, IRON, 'Renk', { fade: 1 })
  for (let j = 1; j < n; j++) {
    const u = -U + (2 * U * j) / n
    k.face(
      'Renk',
      [
        [u - 1, -0.8, flat + 10],
        [u + 1, 0.8, flat + 10],
        [u + 1, 0.8, flat + 90],
        [u - 1, -0.8, flat + 90],
      ],
      IRON,
      { out: [0, 1, 0], fade: 1 },
    )
  }
  const posts = Math.max(1, Math.round((2 * U) / 190))
  for (let j = 0; j <= posts; j++) {
    const u = -U + (2 * U * j) / posts
    k.box('Renk', [u - 4.5, u + 4.5], [-4.5, 4.5], [flat - 14, flat + 90], IRON, { skip: 'e', fade: 1 })
  }
}
// Old tyres in four stacks, one holds a board with a plant.
function lastikler(k, { half: [U, V] }) {
  const g = under(k),
    BLACK = paint(42, 43, 46)
  for (const [n, [a, b, count]] of [
    [-0.72, -0.2, 3],
    [-0.24, 0.25, 4],
    [0.24, -0.15, 3],
    [0.72, 0.2, 4],
  ].entries()) {
    const [u, v] = [U * a, V * b],
      rings = []
    for (let j = 0; j < count; j++) {
      const w = j * 21
      rings.push([27, w], [33, w + 3], [34, w + 11], [33, w + 19], [28, w + 21])
    }
    rings.push([20, count * 21 - 1], [19, count * 21 - 16], [0, count * 21 - 18])
    k.turn(
      'Renk',
      [u + 2 * n, v, g(u, v) - 2],
      rings,
      (r) => shade(BLACK, r % 5 === 0 || r % 5 === 4 ? 0.55 : 1),
      { around: 14, fade: 1 },
    )
  }
  const [u, v] = [U * 0.72, V * 0.2],
    w = g(u, v) + 84
  k.box('Köy tahtası', [u - 40, u + 44], [v - 14, v + 14], [w, w + 4], dye('Köy tahtası', PLANK), {
    fade: 1,
  })
  k.turn(
    'Renk',
    [u, v, w + 4],
    [
      [8, 0],
      [10, 17],
      [0, 15],
    ],
    paint(226, 228, 222),
    { around: 8, fade: 1 },
  )
  k.tuft([u, v, w + 18], 36, 30, CELLS.yaban, [128, 148, 88], 2)
}
// A table of iron tubes with a top of boards, a low bench of one board.
function masa(k, { half: [U, V] }) {
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      k.bar([a * (U - 6), b * (V - 6), -4], [a * (U - 6), b * (V - 6), 74], 2.6, IRON, 'Renk', {
        fade: 1,
      })
  for (const h of [20, 46, 72])
    for (const b of [-1, 1])
      k.bar([-U + 6, b * (V - 6), h], [U - 6, b * (V - 6), h], 2, IRON, 'Renk', { fade: 1 })
  for (const h of [46, 72])
    for (const a of [-1, 1])
      k.bar([a * (U - 6), -V + 6, h], [a * (U - 6), V - 6, h], 2, IRON, 'Renk', { fade: 1 })
  for (let n = 0; n < 4; n++)
    k.box(
      'Köy tahtası',
      [-U - 4, U * 0.4],
      [-V + n * 22, -V + n * 22 + 21],
      [75, 79],
      dye('Köy tahtası', shade(PLANK, 0.8 + 0.2 * k.rand())),
      { fade: 1 },
    )
  k.box('Köy tahtası', [-U, U], [V + 16, V + 46], [32, 37], dye('Köy tahtası', PLANK), { fade: 1 })
  for (const s of [-1, 1])
    k.box(
      'Köy tahtası',
      [s * (U - 14) - 4, s * (U - 14) + 4],
      [V + 18, V + 44],
      [-4, 32],
      dye('Köy tahtası', PLANK),
      { skip: 'ef', fade: 1 },
    )
}
function yuvarlak(k) {
  k.turn(
    'Renk',
    [0, 0, 70],
    [
      [0, 0],
      [42, 0],
      [43, 2],
      [42, 3.4],
      [0, 3.5],
    ],
    paint(196, 214, 226),
    { around: 18, fade: 1 },
  )
  for (let n = 0; n < 3; n++)
    k.bar(
      [26 * Math.cos(n * 2.1), 26 * Math.sin(n * 2.1), -4],
      [20 * Math.cos(n * 2.1), 20 * Math.sin(n * 2.1), 70],
      2,
      IRON,
      'Renk',
      { fade: 1 },
    )
  k.turn(
    'Renk',
    [-10, 6, 73],
    [
      [13, 0],
      [16, 12],
      [0, 11],
    ],
    paint(176, 180, 176),
    { around: 9, fade: 1 },
  )
  k.tuft([-10, 6, 84], 30, 18, CELLS.ot, [128, 148, 88], 2)
}
// Long logs stand against each other like the poles of a tent.
function catki(k, { half: [U, V] }) {
  for (let n = 0; n < 22; n++) {
    const q = n * 0.62 + 0.3 * k.rand(),
      r = 0.8 + 0.3 * k.rand(),
      tip = 8 + 16 * k.rand()
    stick(
      k,
      [U * r * 0.8 * Math.cos(q), V * r * Math.sin(q), -6],
      [-tip * Math.cos(q), -tip * Math.sin(q), 190 + 120 * k.rand()],
      5 + 5 * k.rand(),
      shade(n % 3 ? GRAY : BARK, 0.62 + 0.5 * k.rand()),
    )
  }
}
// A shelter of a red frame below pale corrugated sheet, blue plastic over the wood in it.
function golgelik(k, { half: [U, V] }) {
  const RED = paint(150, 48, 42),
    g = under(k)
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      k.bar(
        [a * (U - 6), b * (V - 6), g(a * U, b * V) - 20],
        [a * (U - 12), b * (V - 6), a > 0 ? 176 : 206],
        4.4,
        RED,
        'Renk',
        { fade: 1 },
      )
  for (const b of [-1, 1]) {
    k.bar([-U, b * (V - 6), 206], [U, b * (V - 6), 176], 4, RED, 'Renk', { fade: 1 })
    k.bar([-U + 8, b * (V - 6), 70], [U - 8, b * (V - 6), 70], 3, RED, 'Renk', { fade: 1 })
  }
  k.patches(
    'Köy sacı',
    [
      [-U - 12, -V - 10, 214],
      [U + 12, -V - 10, 180],
      [U + 12, V + 10, 180],
      [-U - 12, V + 10, 214],
    ],
    dye('Köy sacı', paint(196, 200, 204)),
    { out: [0.2, 0, 1], grain: [0, 1, 0], fade: 1, dirt: 0.3 },
    260,
  )
  k.face(
    'Renk',
    [
      [-U - 12, -V - 10, 211],
      [U + 12, -V - 10, 177],
      [U + 12, V + 10, 177],
      [-U - 12, V + 10, 211],
    ],
    paint(120, 116, 110),
    { out: [0, 0, -1], fade: 1 },
  )
  heap(k, [U * 0.84, V * 0.8], 66, () => shade(BLUE, 0.8 + 0.4 * k.rand()), {
    ring: 4,
    around: 12,
    rough: 0.3,
  })
}

export const YARD = {
  'avlu ladini': avluLadini,
  'yüksek ladin': dev,
  'mavi varil': varil,
  'çöp torbaları': torbalar,
  'örtülü istif': istif,
  kütükler: kutukler,
  'kiriş kapısı': kapi,
  'avlu korkuluğu': korkuluk,
  'lastik yığını': lastikler,
  'demir masa': masa,
  'yuvarlak masa': yuvarlak,
  'tomruk çatkısı': catki,
  'kırmızı gölgelik': golgelik,
}
