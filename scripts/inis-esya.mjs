// What stands along the way down from the fork and in the garden beside the ramp, after the photos:
// the walls below the tea, mandarins and a lemon tree, poles that lean on the hedge, the swing below
// the old tree, beds with cabbages and dry stalks of corn. The yards have their own file,
// scripts/inis-avlu.mjs. Their places stand in src/inis.ts.
import { onRoad } from '../src/koy.ts'
import { cross, paint, unit } from './avlu-sekil.mjs'
import { duvar, stick, under } from './ince-esya.mjs'
import { GREY, lean, strip } from './ince-ortak.mjs'
import { YARD } from './inis-avlu.mjs'
import { CELLS } from './koy-doku.mjs'
import { four, pot } from './koy-ev.mjs'
import { IRON, LIT, dye, shade } from './koy-sekil.mjs'
import { THINGS as VALLEY } from './vadi-esya.mjs'
import { curtain, heap } from './yamac-esya.mjs'
import { CONCRETE } from './yamac-ortak.mjs'

const BARK = paint(138, 118, 98),
  GRAY = paint(146, 136, 122),
  LEAF = [128, 148, 88],
  TEA = [104, 124, 78],
  STRAW = paint(196, 172, 128),
  MOSS = paint(92, 104, 58)

// A card of leaves that looks along `n`, its foot at p when `foot` is set, else its middle.
export function card(k, p, n, [wide, high], cell, tint, { turn = 0, foot = false } = {}) {
  const part = k.shape.part('Yaprak'),
    a = unit(cross(Math.abs(n[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1], n)),
    b = cross(n, a),
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    x = a.map((v, i) => v * c + b[i] * s),
    y = b.map((v, i) => v * c - a[i] * s),
    low = foot ? 0 : -0.5,
    ids = [
      [-0.5, low, 0, 1],
      [0.5, low, 1, 1],
      [0.5, low + 1, 1, 0],
      [-0.5, low + 1, 0, 0],
    ].map(([i, j, u, v]) =>
      k.point(
        part,
        p.map((q, m) => q + x[m] * i * wide + y[m] * j * high),
        [cell[0] + 0.003 + u * 0.244, cell[1] + 0.003 + v * 0.244],
        tint,
      ),
    )
  part.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3])
}
// A round crown: cards all around an egg, darker inside and below. `holes` leaves it ragged.
export function round(k, [u, v, w], [r, h], n, size, cells, tint) {
  for (let j = 0; j < n; j++) {
    const z = 1 - (2 * (j + 0.5)) / n,
      q = j * 2.39996 + 0.5 * k.rand(),
      flat = Math.sqrt(1 - z * z),
      d = unit([flat * Math.cos(q), flat * Math.sin(q), z * 0.8 + 0.1]),
      f = 0.5 + 0.62 * k.rand() ** 0.8,
      s = size * (0.8 + 0.5 * k.rand())
    card(
      k,
      [u + r * f * flat * Math.cos(q), v + r * f * flat * Math.sin(q), w + h * f * z],
      unit([d[0] + 0.7 * (k.rand() - 0.5), d[1] + 0.7 * (k.rand() - 0.5), d[2]]),
      [s, s],
      cells[j % cells.length],
      shade(tint, (0.5 + 0.5 * f) * (0.72 + 0.34 * (z * 0.5 + 0.5)) * (0.86 + 0.28 * k.rand())),
      { turn: 6.3 * k.rand() * (cells.length > 1 ? 1 : 0.16) },
    )
  }
}
// The side of a wall on which the road lies.
const toRoad = (k) =>
  onRoad(...k.world([0, -60, 0]).slice(0, 2)) < onRoad(...k.world([0, 60, 0]).slice(0, 2)) ? -1 : 1
const ball = (k, at, r, tint) =>
  k.turn(
    'Renk',
    at,
    [
      [0, -r],
      [r, 0],
      [0, r],
    ],
    tint,
    { around: 6, fade: 1 },
  )
const hex = (v) => paint((v >> 16) & 255, (v >> 8) & 255, v & 255)

// A small citrus tree: thin stems, a dense dark crown, fruit at its outside and some on the ground.
function turuncgil(k, { high, paint: colour }) {
  const g = under(k),
    low = high * 0.32,
    wide = high * 0.36,
    mid = [0, 0, low + (high - low) * 0.5]
  for (let n = 0; n < 4; n++) {
    const q = n * 1.57 + k.rand(),
      foot = [4 * Math.cos(q), 4 * Math.sin(q), -14],
      fork = [14 * Math.cos(q), 14 * Math.sin(q), low * 0.9],
      [x, y] = [wide * 0.6 * Math.cos(q), wide * 0.6 * Math.sin(q)]
    stick(k, foot, fork, 4.4, GRAY)
    stick(k, fork, [x, y, Math.max(high * 0.78, g(x, y) + 180)], 2.6, GRAY)
  }
  round(
    k,
    mid,
    [wide, (high - low) * 0.52],
    96,
    high * 0.33,
    [CELLS.meyve, CELLS.çay, CELLS.meyve],
    [118, 138, 92],
  )
  for (let n = 0; n < 40; n++) {
    // Whoever passes below bumps into no fruit.
    const q = k.rand() * 6.3,
      rim = g(wide * Math.cos(q), wide * Math.sin(q)) + 204,
      z = Math.max(1.5 * k.rand() - 0.75, (rim - mid[2]) / ((high - low) * 0.54))
    if (z > 0.95) continue
    const r = Math.sqrt(1 - z * z) * wide * (0.94 + 0.14 * k.rand())
    ball(
      k,
      [r * Math.cos(q), r * Math.sin(q), mid[2] + z * (high - low) * 0.54],
      4 + k.rand(),
      shade(hex(colour), 0.8 + 0.3 * k.rand()),
    )
  }
  for (let n = 0; n < 4; n++) {
    const [q, r] = [k.rand() * 6.3, 40 + 90 * k.rand()],
      [x, y] = [r * Math.cos(q), r * Math.sin(q)]
    ball(k, [x, y, g(x, y) + 3], 4, hex(colour))
  }
}
// A laurel beside the road: dark down to the ground.
function calidefne(k, { half: [U], high }) {
  for (let n = 0; n < 5; n++) {
    const q = n * 1.3
    stick(
      k,
      [5 * Math.cos(q), 5 * Math.sin(q), -12],
      [U * 0.8 * Math.cos(q), U * 0.8 * Math.sin(q), high * 0.7],
      3,
      GRAY,
    )
  }
  round(
    k,
    [0, 0, high * 0.55],
    [Math.max(70, high * 0.34), high * 0.46],
    Math.round(56 + high / 8),
    high * 0.24 + 30,
    [CELLS.çay, CELLS.çay, CELLS.meyve],
    [100, 122, 84],
  )
}

// A hut of rusty sheets at the edge of the main road.
function pasli(k, { half }) {
  // The roof reaches 20 cm over the walls.
  const [U, V] = half.map((v) => v - 20),
    all = four(k, [-U, U, -V, V]),
    RUST = dye('Köy sacı', paint(134, 92, 72))
  for (const side of Object.values(all)) {
    k.wall('Köy sacı', side, [-40, 168], RUST, { fade: 1, dirt: 0.8 })
    for (const s of [0, side.long - 7]) strip(k, side, [s, s + 7], [-20, 168], 3, GRAY)
  }
  strip(k, all.front, [70, 142], [0, 158], 2, paint(86, 66, 56), 'Köy tahtası')
  lean(
    k,
    false,
    k.side([-U - 20, -V - 14], [U + 20, -V - 14], [0, 1]),
    [0, 2 * U + 40],
    [0, 2 * V + 34],
    [196, 168],
    { tint: paint(122, 84, 66), wood: BARK },
  )
}
const direk = (k, { high }) =>
  k.box('Köy sıvası', [-8, 8], [-8, 8], [-30, high], dye('Köy sıvası', paint(206, 202, 192)), {
    skip: 'e',
    fade: 1,
    dirt: 0.5,
  })
// Old posts of chestnut, each of another height, with three wires between them.
function cit(k, { half: [U] }) {
  const g = under(k),
    n = Math.max(2, Math.round((2 * U) / 175)),
    at = (j) => -U + (2 * U * j) / n,
    tops = []
  for (let j = 0; j <= n; j++) {
    const u = at(j),
      high = 118 + 62 * k.rand(),
      [a, b] = [10 * (k.rand() - 0.5), 12 * (k.rand() - 0.5)],
      r = 4 + 2.6 * k.rand()
    stick(k, [u, 0, g(u, 0) - 24], [u + a, b, g(u, 0) + high], r, shade(GRAY, 0.46 + 0.3 * k.rand()))
    tops.push([u + a * 0.6, b * 0.6, g(u, 0)])
  }
  for (const h of [38, 72, 104])
    for (let j = 1; j <= n; j++) {
      const [p, q] = [tops[j - 1], tops[j]]
      k.face(
        'Renk',
        [
          [p[0], p[1], p[2] + h],
          [q[0], q[1], q[2] + h],
          [q[0], q[1], q[2] + h + 0.9],
          [p[0], p[1], p[2] + h + 0.9],
        ],
        paint(92, 88, 84),
        { out: [0, 1, 0], fade: 1 },
      )
    }
}
// The wall below the tea: rough plaster, black and green from the rain, tea and ivy hang over it.
function cayDuvari(k, { half: [U, V], high }) {
  const g = under(k),
    n = Math.max(1, Math.round((2 * U) / 110)),
    at = (j) => -U + (2 * U * j) / n,
    top = (u) => g(u, 0) + high,
    tint = dye('Köy sıvası', paint(128, 126, 114))
  for (let j = 0; j < n; j++) {
    const [a, b] = [at(j), at(j + 1)]
    for (const s of [-1, 1])
      k.face(
        'Köy sıvası',
        [
          [a, s * V, g(a, s * V) - 24],
          [b, s * V, g(b, s * V) - 24],
          [b, s * V, top(b)],
          [a, s * V, top(a)],
        ],
        tint,
        {
          out: [0, s, 0],
          fade: 1,
          dirt: 0.95,
          dim: (p) => 0.62 + (0.38 * Math.max(0, p[2] - g(p[0], 0))) / high,
        },
      )
    k.face(
      'Köy sıvası',
      [
        [a, -V, top(a)],
        [b, -V, top(b)],
        [b, V, top(b)],
        [a, V, top(a)],
      ],
      shade(tint, 0.9),
      { out: [0, 0, 1], fade: 1, dirt: 1 },
    )
  }
  // The road lies on the side of −v or of +v, the tea on the other one.
  const way = toRoad(k)
  for (let u = -U + 14; u < U; u += 21) {
    const h = top(u)
    curtain(
      k,
      [u, way * (V - 4), h - 26 + 12 * k.rand()],
      [0, way],
      78 + 28 * k.rand(),
      76 + 30 * k.rand(),
      CELLS.çay,
      shade(TEA, 0.8 + 0.3 * k.rand()),
    )
    if (k.rand() < 0.5)
      curtain(
        k,
        [u, way * (V + 3), h - 62 - 14 * k.rand()],
        [0, way],
        54 + 30 * k.rand(),
        62 + 20 * k.rand(),
        k.rand() < 0.6 ? CELLS.sarmaşık : CELLS.çay,
        shade(TEA, 0.66 + 0.3 * k.rand()),
      )
  }
  for (let n2 = 0; n2 < U / 40; n2++) {
    const u = U * (2 * k.rand() - 1),
      v = way * (V + 8)
    k.tuft(
      [u, v, g(u, v) - 3],
      34,
      22 + 14 * k.rand(),
      k.rand() < 0.5 ? CELLS.ot : CELLS.yaban,
      LEAF,
      2,
    )
  }
}
// A young tree with a pale forked trunk.
function akgovde(k, { high }) {
  const WHITE = paint(198, 198, 190)
  for (const [q, lean2, share] of [
    [0.2, 0.3, 0.92],
    [2.6, 0.42, 0.8],
    [4.4, 0.22, 1],
  ]) {
    const dir = [Math.cos(q), Math.sin(q)],
      mid = [dir[0] * high * lean2 * 0.4, dir[1] * high * lean2 * 0.4, high * share * 0.45],
      top = [dir[0] * high * lean2 * 0.7, dir[1] * high * lean2 * 0.7, high * share]
    stick(k, [0, 0, -14], mid, 6.4, WHITE)
    stick(k, mid, top, 3.6, WHITE)
    for (let n = 0; n < 5; n++) {
      const t = 0.15 + 0.16 * n,
        a = q + 1.4 * (n % 2 ? 1 : -1) + k.rand(),
        from = mid.map((v, i) => v + (top[i] - v) * t),
        to = [from[0] + 74 * Math.cos(a), from[1] + 74 * Math.sin(a), from[2] + 66]
      stick(k, from, to, 1.7, WHITE)
      card(k, to, unit([Math.cos(a), Math.sin(a), 0.4]), [74, 74], CELLS.gürgen, [150, 168, 104], {
        turn: k.rand(),
      })
    }
  }
}
// A flat roof of boards on four thin trunks.
function catili(k, { half: [U, V] }) {
  const g = under(k)
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      stick(
        k,
        [a * (U - 8), b * (V - 8), g(a * U, b * V) - 20],
        [a * (U - 10), b * (V - 10), 196],
        4.5,
        GRAY,
      )
  for (const h of [92, 150])
    for (const b of [-1, 1]) stick(k, [-U + 4, b * (V - 8), h], [U - 4, b * (V - 8), h + 8], 3, GRAY)
  for (let v = -V - 8; v < V + 4; v += 23)
    k.box(
      'Köy tahtası',
      [-U - 14, U + 14],
      [v, v + 21],
      [196 + 3 * k.rand(), 203],
      dye('Köy tahtası', shade(GRAY, 0.8 + 0.3 * k.rand())),
      { fade: 1, dirt: 0.5 },
    )
}
// A thick trunk that is cut back every year, its knots carry new shoots.
function budanmis(k, { high }) {
  const DARK = paint(96, 82, 72)
  stick(k, [0, 0, -20], [6, 4, high * 0.66], 21, DARK)
  for (let n = 0; n < 7; n++) {
    const q = n * 0.9,
      to = [44 * Math.cos(q), 44 * Math.sin(q), high * (0.8 + 0.2 * k.rand())]
    stick(k, [6, 4, high * (0.5 + 0.03 * n)], to, 8, DARK)
    card(
      k,
      [to[0] * 1.2, to[1] * 1.2, to[2] + 24],
      unit([Math.cos(q), Math.sin(q), 0.3]),
      [86, 86],
      CELLS.kestane,
      [138, 152, 92],
      { turn: k.rand() },
    )
  }
}
// Two ropes and a board below a bar between two trunks.
function salincak(k, { half: [U] }) {
  const g = under(k)
  for (const s of [-1, 1])
    for (const b of [-1, 1])
      stick(k, [s * U, b * 46, g(s * U, b * 46) - 16], [s * (U - 8), 0, 236], 4.6, BARK)
  stick(k, [-U, 0, 232], [U, 0, 232], 5, BARK)
  for (const s of [-1, 1])
    k.bar([s * 24, 0, 54], [s * 24, 0, 230], 0.9, paint(206, 196, 170), 'Renk', { fade: 1 })
  k.box('Köy tahtası', [-32, 32], [-11, 11], [50, 54], dye('Köy tahtası', BARK), { fade: 1 })
}
// Long poles somebody laid against the hedge, their feet at the road.
function yasli(k, { half: [U, V] }) {
  const g = under(k)
  for (let n = 0; n < 17; n++) {
    const u = -U * 0.9 + 0.9 * U * (n / 17) + 12 * k.rand(),
      long = Math.min(U * (1.05 + 0.3 * k.rand()), 1.08 * U - u)
    stick(
      k,
      [u, V - 10 * k.rand(), g(u, V) - 2],
      [u + long, -V * (0.5 + 0.5 * k.rand()), g(u + long, -V) + 92 + 44 * k.rand()],
      3 + 1.8 * k.rand(),
      shade(n % 3 ? BARK : paint(176, 156, 132), 0.7 + 0.5 * k.rand()),
    )
  }
}
// A roof of vines on thin poles.
function asma(k, { half: [U, V] }) {
  const g = under(k)
  for (const a of [-1, 0, 1])
    for (const b of [-1, 1])
      stick(k, [a * U, b * V, g(a * U, b * V) - 20], [a * U, b * V, 214], 4, GRAY)
  for (const b of [-1, 0, 1]) stick(k, [-U - 10, b * V, 212], [U + 10, b * V, 216], 3, GRAY)
  for (const a of [-1, -0.5, 0, 0.5, 1])
    stick(k, [a * U, -V - 10, 220], [a * U, V + 10, 218], 2.4, GRAY)
  for (let n = 0; n < 44; n++)
    card(
      k,
      [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1), 220 + 14 * k.rand()],
      unit([0.5 * (k.rand() - 0.5), 0.5 * (k.rand() - 0.5), 1]),
      [96, 96],
      CELLS.sarmaşık,
      shade([148, 158, 88], 0.7 + 0.4 * k.rand()),
      { turn: 6 * k.rand() },
    )
}
// A wall of blocks whose top course is thick with flowers: chrysanthemums, hydrangeas, ferns.
function cicekli(k, thing) {
  const {
      half: [U, V],
      high,
    } = thing,
    g = under(k),
    n = Math.max(1, Math.round((2 * U) / 42)),
    at = (j) => -U + (2 * U * j) / n,
    way = toRoad(k)
  for (let j = 0; j < n; j++) {
    const [a, b] = [at(j), at(j + 1)],
      low = Math.min(g(a, way * V), g(b, way * V)) - 16
    for (let row = 0; low + row * 22 < g(a, 0) + high - 4; row++) {
      const w = low + row * 22,
        m = row % 2 ? 0 : 21,
        q = Math.min(w + 20.6, g(a, 0) + high)
      k.face(
        'Köy sıvası',
        [
          [a + m, way * V, w],
          [b + m - 1.4, way * V, w],
          [b + m - 1.4, way * V, q],
          [a + m, way * V, q],
        ],
        dye('Köy sıvası', shade(paint(166, 164, 156), 0.72 + 0.36 * k.rand())),
        { out: [0, way, 0], fade: 1, dirt: 0.85 },
      )
    }
    const top = (u) => g(u, 0) + high
    k.face(
      'Renk',
      [
        [a, way * (V - 1), low],
        [b, way * (V - 1), low],
        [b, way * (V - 1), top(b)],
        [a, way * (V - 1), top(a)],
      ],
      paint(92, 88, 80),
      { out: [0, way, 0], fade: 1 },
    )
    k.face(
      'Köy sıvası',
      [
        [a, -V, top(a)],
        [b, -V, top(b)],
        [b, V, top(b)],
        [a, V, top(a)],
      ],
      dye('Köy sıvası', GREY),
      { out: [0, 0, 1], fade: 1, dirt: 0.9 },
    )
  }
  for (let u = -U + 12; u < U; u += 30) {
    const t = k.rand(),
      w = g(u, 0) + high,
      [cell, tint] =
        t < 0.34
          ? [CELLS.çiçek, [255, 190, 150]]
          : t < 0.75
            ? [CELLS.yaban, LEAF]
            : [CELLS.ot, [150, 160, 100]]
    k.tuft([u, -way * (4 + 12 * k.rand()), w - 8], 62, 52 + 24 * k.rand(), cell, tint, 2)
    // Small heads of hydrangeas and chrysanthemums between the leaves.
    if (t > 0.55)
      for (let n2 = 0; n2 < 4; n2++)
        card(
          k,
          [u + 26 * (k.rand() - 0.5), way * (2 + 9 * k.rand()), w + 14 + 24 * k.rand()],
          [0, way, 0.3],
          [15, 14],
          CELLS.ortanca,
          t > 0.8 ? [214, 150, 186] : [230, 168, 120],
        )
    if (k.rand() < 0.35)
      curtain(
        k,
        [u, way * (V + 2), w - 58],
        [0, way],
        56,
        64,
        k.rand() < 0.5 ? CELLS.sarmaşık : CELLS.yaban,
        shade(LEAF, 0.8),
      )
  }
}
// The steel mast stands in a mound of concrete somebody poured over its foot.
function tumsek(k, { half: [U, V] }) {
  heap(k, [U * 1.5, V * 1.7], 34, () => shade(CONCRETE, 1.04), {
    material: 'Köy sıvası',
    ring: 4,
    around: 12,
    rough: 0.22,
  })
}
// Hollow blocks, piled up and forgotten.
function briketler(k, { half: [U, V], high }) {
  const g = under(k),
    low = Math.min(g(-U, -V), g(U, -V), g(-U, V), g(U, V)) - 4,
    across = Math.max(1, Math.round((2 * U) / 41)),
    deep = Math.max(1, Math.round((2 * V) / 32)),
    rows = Math.max(1, Math.round(high / 21))
  for (let r = 0; r < rows; r++)
    for (let a = 0; a < across; a++)
      for (let b = 0; b < deep; b++) {
        if (r === rows - 1 && k.rand() < 0.4) continue
        const [u, v] = [-U + 41 * a + 4 * k.rand(), -V + 32 * b + 5 * k.rand()],
          w = low + 21 * r + (r ? 0 : 0),
          tint = dye('Köy sıvası', shade(GREY, 0.84 + 0.2 * k.rand()))
        k.box('Köy sıvası', [u, u + 39], [v, v + 29], [w, w + 20], tint, {
          skip: r ? 'e' : 'e',
          fade: 1,
          dirt: 0.4,
        })
        for (const s of b === 0 ? [-1] : b === deep - 1 ? [1] : [])
          for (const o of [5, 16, 27])
            k.face(
              'Renk',
              [
                [u + o, v + (s < 0 ? -0.5 : 29.5), w + 5],
                [u + o + 8, v + (s < 0 ? -0.5 : 29.5), w + 5],
                [u + o + 8, v + (s < 0 ? -0.5 : 29.5), w + 15],
                [u + o, v + (s < 0 ? -0.5 : 29.5), w + 15],
              ],
              paint(44, 43, 42),
              { out: [0, s, 0], fade: 1 },
            )
      }
}
// Plants in whatever holds earth: clay pots, buckets for paint, a box of planks.
function saksilar(k, { half: [U, V] }) {
  const g = under(k),
    n = Math.round(U / 17)
  for (let j = 0; j < n; j++) {
    const u = -U + 14 + ((2 * U - 28) * j) / Math.max(1, n - 1),
      v = (V - 12) * (2 * k.rand() - 1),
      w = g(u, v) - 1,
      kind = j % 4
    if (kind === 0 || kind === 3) pot(k, [u, v, w], [126, 158, 96], 0.9 + 0.4 * k.rand())
    else {
      const tint = kind === 1 ? paint(222, 222, 218) : paint(40, 104, 92)
      k.turn(
        'Renk',
        [u, v, w],
        [
          [11, 0],
          [14, 26],
          [14.6, 28],
          [0, 25],
        ],
        tint,
        { around: 9, fade: 1 },
      )
      k.tuft([u, v, w + 22], 58, 52 + 22 * k.rand(), kind === 1 ? CELLS.yaban : CELLS.ot, LEAF, 3)
    }
  }
}
// A low edge of dark stones, moss on top, white joints between them.
function yosunlu(k, { half: [U, V], high }) {
  const g = under(k),
    n = Math.max(1, Math.round((2 * U) / 48))
  for (let j = 0; j < n; j++) {
    const [a, b] = [-U + (2 * U * j) / n, -U + (2 * U * (j + 1)) / n],
      w = g((a + b) / 2, 0),
      top = w + high + 4 * k.rand(),
      tint = shade(paint(118, 114, 102), 0.72 + 0.4 * k.rand())
    k.box('Köy taşı', [a + 1.5, b - 1.5], [-V, V], [w - 30, top], dye('Köy taşı', tint), {
      skip: 'e',
      fade: 1,
      dirt: 0.6,
    })
    k.box(
      'Köy sıvası',
      [b - 2.5, b + 2.5],
      [-V + 1, V - 1],
      [w - 30, top - 4],
      dye('Köy sıvası', paint(196, 192, 182)),
      { skip: 'eab', fade: 1, dirt: 0.5 },
    )
    if (k.rand() < 0.75)
      k.face(
        'Renk',
        [
          [a + 2, -V + 1, top + 1],
          [b - 3, -V + 1, top + 1],
          [b - 3, V - 1, top + 1],
          [a + 2, V - 1, top + 1],
        ],
        shade(MOSS, 0.8 + 0.4 * k.rand()),
        { out: [0, 0, 1], fade: 1 },
      )
  }
}
// One dry stalk: two thin strips that cross.
export function straw(k, p, q, r, tint) {
  const way = unit(q.map((v, i) => v - p[i])),
    a = unit(cross(way, [0, 0, 1])),
    b = cross(way, a)
  for (const n of [a, b])
    k.face(
      'Renk',
      [
        p.map((v, i) => v - n[i] * r),
        p.map((v, i) => v + n[i] * r),
        q.map((v, i) => v + n[i] * r),
        q.map((v, i) => v - n[i] * r),
      ],
      tint,
      { fade: 1, out: [0, 0, 1] },
    )
}
// Stalks of corn from last summer, thrown on a long heap.
function misir(k, { half: [U, V] }) {
  const g = under(k)
  heap(k, [U, V], 9, () => shade(paint(92, 80, 60), 0.9 + 0.3 * k.rand()), {
    ring: 3,
    around: 16,
    rough: 0.3,
  })
  for (let n = 0; n < U * 0.5; n++) {
    const [u, v, q] = [
        U * 0.82 * (2 * k.rand() - 1),
        V * 0.7 * (2 * k.rand() - 1),
        0.7 * (k.rand() - 0.5) + (k.rand() < 0.5 ? 0 : Math.PI),
      ],
      long = 60 + 60 * k.rand(),
      to = [u + long * Math.cos(q), v + long * Math.sin(q)]
    straw(
      k,
      [u, v, g(u, v) + 5 + 16 * k.rand()],
      [...to, g(...to) + 4 + 22 * k.rand()],
      1.5 + 0.9 * k.rand(),
      shade(STRAW, 0.62 + 0.5 * k.rand()),
    )
  }
}
// Brushwood: what was cut from the hedges lies crosswise.
function cirpi(k, { half: [U, V] }) {
  const g = under(k)
  heap(k, [U * 0.9, V * 0.9], 34, () => shade(paint(98, 82, 66), 0.8 + 0.4 * k.rand()), {
    ring: 3,
    around: 14,
    rough: 0.35,
  })
  for (let n = 0; n < U * 0.72; n++) {
    const q = k.rand() * 6.3,
      r = Math.sqrt(k.rand()),
      [u, v] = [U * 0.8 * r * Math.cos(q), V * 0.8 * r * Math.sin(q)],
      a = 0.9 * (k.rand() - 0.5) + (k.rand() < 0.5 ? 0 : Math.PI),
      long = 50 + 90 * k.rand(),
      w = g(u, v) + 34 * (1 - r) + 8
    straw(
      k,
      [u, v, w],
      [
        Math.max(-U - 14, Math.min(U + 14, u + long * Math.cos(a))),
        Math.max(-V - 14, Math.min(V + 14, v + long * Math.sin(a))),
        w + 46 * k.rand() - 4,
      ],
      1 + 1.3 * k.rand(),
      shade(n % 4 ? BARK : GRAY, 0.55 + 0.5 * k.rand()),
    )
  }
}
// Kale on high stalks the way it grows here, weeds between it.
function lahana(k, { half: [U, V] }) {
  const g = under(k),
    n = Math.round((U * V) / 560)
  for (let j = 0; j < n; j++) {
    const [u, v] = [
        (U - 16) * ((2 * j + 1) / n - 1),
        V * 0.7 * (j % 2 ? 1 : -1) * (0.4 + 0.6 * k.rand()),
      ],
      w = g(u, v),
      h = 24 + 34 * k.rand()
    k.bar([u, v, w - 6], [u + 3, v, w + h], 1.8, paint(146, 156, 116), 'Renk', { fade: 1 })
    for (let i = 0; i < 6; i++) {
      const q = i * 1.05 + k.rand(),
        up = 0.5 + 0.5 * k.rand()
      // A leaf: a stalk side and a tip that hangs down.
      const p = (r, a, z) => [u + 3 + r * Math.cos(q + a), v + r * Math.sin(q + a), w + h + z],
        tint = shade(paint(112, 146, 104), 0.7 + 0.5 * k.rand())
      k.face(
        'Renk',
        [p(2, 0, -4), p(20, -0.5, 14 * up), p(25, 0, 18 * up), p(20, 0.5, 14 * up)],
        tint,
        { out: [0, 0, 1], fade: 1 },
      )
      k.face(
        'Renk',
        [p(20, -0.5, 14 * up), p(38, -0.2, 6 * up), p(38, 0.2, 6 * up), p(20, 0.5, 14 * up)],
        shade(tint, 0.9),
        { out: [0, 0, 1], fade: 1 },
      )
    }
  }
  for (let j = 0; j < U / 11; j++) {
    const [u, v] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1)]
    k.tuft(
      [u, v, g(u, v) - 3],
      38,
      20 + 22 * k.rand(),
      k.rand() < 0.5 ? CELLS.ot : CELLS.yaban,
      LEAF,
      2,
    )
  }
}
// A lamp on a thin steel pole.
function lamba(k, { high }) {
  const ZINC = paint(178, 182, 186)
  k.bar([0, 0, -20], [0, 0, high], 3, ZINC, 'Renk', { fade: 1 })
  k.bar([0, 0, high - 6], [34, 0, high + 12], 2, ZINC, 'Renk', { fade: 1 })
  k.box('Renk', [28, 66], [-9, 9], [high + 10, high + 17], ZINC, { fade: 1 })
  k.box('Renk', [32, 62], [-7, 7], [high + 8, high + 10], LIT[0], { glow: true, skip: 'f' })
  k.box('Renk', [-6, 6], [-5, 5], [120, 146], IRON, { fade: 1 })
}
// Reeds of last year stand in a clump.
function saz(k, { half: [U, V] }) {
  const g = under(k)
  for (let n = 0; n < 46; n++) {
    const q = k.rand() * 6.3,
      r = Math.sqrt(k.rand()),
      [u, v] = [U * 0.6 * r * Math.cos(q), V * 0.6 * r * Math.sin(q)]
    straw(
      k,
      [u, v, g(u, v) - 5],
      [u * 1.9 + 8 * k.rand(), v * 1.9, g(u, v) + 56 + 66 * k.rand()],
      0.7 + 0.4 * k.rand(),
      shade(STRAW, 0.3 + 0.34 * k.rand()),
    )
  }
  for (let n = 0; n < 7; n++)
    k.tuft([U * (k.rand() - 0.5), V * (k.rand() - 0.5), -6], 90, 70, CELLS.başak, [168, 140, 92], 2)
}

export const THINGS = {
  ...VALLEY,
  'paslı baraka': pasli,
  'briket duvar': (k, thing) => duvar(k, { ...thing, look: 'briket' }),
  'beton direk': direk,
  turunçgil: turuncgil,
  'çalı defnesi': calidefne,
  'bahçe çiti': cit,
  'çay duvarı': cayDuvari,
  'ak gövdeli ağaç': akgovde,
  'direkli çatı': catili,
  'budanmış ağaç': budanmis,
  'ip salıncak': salincak,
  'yaslı sırıklar': yasli,
  'asma çardağı': asma,
  'çiçekli duvar': cicekli,
  'beton tümsek': tumsek,
  'briket yığını': briketler,
  'saksı sırası': saksilar,
  'yosunlu duvar': yosunlu,
  'mısır sapları': misir,
  'çalı çırpı': cirpi,
  'lahana tarhı': lahana,
  'avlu lambası': lamba,
  'kuru saz': saz,
  ...YARD,
}
