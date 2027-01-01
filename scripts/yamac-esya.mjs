// What stands along the road from Soğuksu down and up to the fork of İnce, after the photos: the high
// leaning wall, bundles of sticks, sacks, mirrors, the graves over the valley, the guardrail, the
// fountain stone, sand under tarpaulins, a hoist for tea. Their places stand in src/yamac.ts.
import { mix, paint, unit } from './avlu-sekil.mjs'
import { THINGS as INCE, crown, duvar, plant, stick, under } from './ince-esya.mjs'
import { BOARD, GREY, PALE, blocks, hollow, lean, rail, skin, strip } from './ince-ortak.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { dye, evening, shade } from './koy-sekil.mjs'
import { letters } from './koy-yapi.mjs'
import { alim, kanat, kose, rampa } from './yamac-alim.mjs'
import { slab } from './yamac-ortak.mjs'

const BARK = paint(138, 118, 98),
  DRY = [164, 134, 92],
  LEAF = [128, 148, 88]
// A hanging or lying card of leaves against a wall: `out` is where the wall looks.
export const curtain = (k, [u, v, w], [x, y], wide, high, cell, tint) => {
  const part = k.shape.part('Yaprak'),
    [a, b] = [cell[0] + 0.003, cell[1] + 0.003],
    turn = k.rand() < 0.5 ? 1 : -1,
    bulge = 6 + 12 * k.rand(),
    ids = [
      [[u - (y * wide) / 2, v + (x * wide) / 2, w], turn > 0 ? 0 : 1, 1, 0.66],
      [[u + (y * wide) / 2, v - (x * wide) / 2, w], turn > 0 ? 1 : 0, 1, 0.66],
      [
        [u + (y * wide) / 2 + x * bulge, v - (x * wide) / 2 + y * bulge, w + high],
        turn > 0 ? 1 : 0,
        0,
        1,
      ],
      [
        [u - (y * wide) / 2 + x * bulge, v + (x * wide) / 2 + y * bulge, w + high],
        turn > 0 ? 0 : 1,
        0,
        1,
      ],
    ].map(([p, s, t, l]) => k.point(part, p, [a + s * 0.244, b + t * 0.244], shade(tint, l)))
  part.i.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2])
}
// A dry stone wall on which dead and living vines hang. Most of them on the side of the road.
function sarmasikli(k, thing) {
  duvar(k, thing)
  if (!thing.ivy) return
  const {
      half: [U, V],
      high,
    } = thing,
    g = under(k)
  for (let n = 0; n < (2 * U * thing.ivy) / 15; n++) {
    const u = -U + 2 * U * k.rand(),
      side = k.rand() < 0.85 ? -1 : 1,
      dry = k.rand() < 0.5,
      top = g(u, 0) + high + 12
    curtain(
      k,
      [u, side * (V + 2 + 7 * k.rand()), top - 74 - (high - 70) * k.rand() ** 1.3],
      [0, side],
      62 + 40 * k.rand(),
      84 + 26 * k.rand(),
      CELLS.sarmaşık,
      shade(dry ? DRY : LEAF, 0.74 + 0.4 * k.rand()),
    )
  }
  for (let n = 0; n < (2 * U * thing.ivy) / 30; n++) {
    const u = -U + 2 * U * k.rand()
    k.tuft(
      [u, (k.rand() - 0.3) * V * 1.6, g(u, 0) + high - 14],
      84,
      52 + 30 * k.rand(),
      k.rand() < 0.5 ? CELLS.sarmaşık : CELLS.ot,
      shade(k.rand() < 0.4 ? DRY : LEAF, 0.8 + 0.3 * k.rand()),
      2,
    )
  }
}
const defne = (k, { high }) => {
  const small = high < 400
  plant(
    k,
    crown(
      Math.round(high) % 23,
      high,
      high * (small ? 0.36 : 0.3),
      high * 0.16,
      small ? 78 : 92,
      small ? 15 : 24,
    ),
    k.rand() * 6,
    [0.66, 0.7, 0.52],
  )
}

// The high wall leans on the slope: brown stone in shotcrete, iron rails on top, dry vine.
function istinat(k, { half: [U, V], top: [from, to] }) {
  const g = under(k),
    level = (u) => from + ((to - from) * (u + U)) / (2 * U) - k.z,
    tint = dye('Kuru taş', paint(166, 142, 112)),
    nu = Math.max(2, Math.round((2 * U) / 78)),
    nw = 6,
    knots = Array.from({ length: nu + 1 }, (_, i) =>
      Array.from({ length: nw + 1 }, (_, j) => {
        const u = -U + (2 * U * i) / nu,
          t = j / nw,
          low = g(u, -V) - 30,
          edge = i === 0 || i === nu || j === nw ? 0 : 1
        return [u, -V + (V + 30) * t ** 0.9 + edge * 13 * (k.rand() - 0.5), low + (level(u) - low) * t]
      }),
    )
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nw; j++)
      k.face(
        'Kuru taş',
        [knots[i][j], knots[i + 1][j], knots[i + 1][j + 1], knots[i][j + 1]],
        shade(tint, (j > 3 ? 1.08 : 0.94) * (0.9 + 0.2 * k.rand())),
        {
          out: [0, -1, 0.1],
          grain: [1, 0, 0],
          fade: 1,
          dirt: j < 1 ? 0.7 : 0.3,
        },
      )
  // The lid of the wall, and its ends.
  k.face(
    'Köy sıvası',
    [
      [-U, 30, level(-U)],
      [U, 30, level(U)],
      [U, V + 60, level(U) + 3],
      [-U, V + 60, level(-U) + 3],
    ],
    dye('Köy sıvası', paint(150, 138, 116)),
    { out: [0, 0, 1], fade: 1, dirt: 0.8 },
  )
  for (const i of [0, nu]) {
    const line = knots[i],
      u = line[0][0]
    k.face('Kuru taş', [...line, [u, V + 60, level(u) + 3], [u, V + 60, line[0][2]]], tint, {
      out: [i ? 1 : -1, 0, 0],
      fade: 1,
      dirt: 0.4,
    })
  }
  // Holes that let the water out.
  for (let n = 0; n < U / 60; n++) {
    const u = -U + 30 + (2 * U - 60) * k.rand(),
      t = 0.2 + 0.5 * k.rand(),
      low = g(u, -V) - 30,
      p = [u, -V + (V + 30) * t ** 0.9 - 8, low + (level(u) - low) * t]
    k.face(
      'Renk',
      [
        [-5, -5],
        [5, -5],
        [5, 5],
        [-5, 5],
      ].map(([a, b]) => [p[0] + a, p[1], p[2] + b]),
      paint(38, 32, 28),
      { out: [0, -1, 0], fade: 1 },
    )
  }
  const iron = paint(58, 50, 46)
  rail(k, false, [-U, 46, level(-U)], [U, 46, level(U)], [0, 104], iron, 12)
  k.bar([-U, 46, level(-U) + 104], [U, 46, level(U) + 104], 2.6, iron, 'Renk')
  for (let n = 0; n < U / 9; n++) {
    const u = -U + 2 * U * k.rand(),
      w = level(u) - 40 - 190 * k.rand() ** 2,
      t = (w - g(u, -V) + 30) / (level(u) - g(u, -V) + 30)
    curtain(
      k,
      [u, -V + (V + 30) * Math.max(0, t) ** 0.9 - 9, w],
      [0, -1],
      70 + 50 * k.rand(),
      80 + 50 * k.rand(),
      k.rand() < 0.7 ? CELLS.sarmaşık : CELLS.yaban,
      shade(k.rand() < 0.62 ? DRY : [150, 160, 86], 0.8 + 0.3 * k.rand()),
    )
  }
  for (let n = 0; n < U / 16; n++) {
    const u = -U + 2 * U * k.rand()
    k.tuft(
      [u, -V - 12 - 20 * k.rand(), g(u, -V - 20) - 4],
      60,
      34 + 26 * k.rand(),
      k.rand() < 0.5 ? CELLS.ot : CELLS.yaban,
      [150, 166, 92],
      2,
    )
  }
}
// Long hazel rods for the beans lean on it in bundles, and a white drain that came loose.
function demet(k) {
  const g = under(k)
  for (let n = 0; n < 58; n++) {
    const u = -84 + 190 * k.rand() ** 0.8,
      tall = 250 + 190 * k.rand()
    stick(
      k,
      [u - 24 + 20 * k.rand(), -32 + 34 * k.rand(), g(u, -20) - 4],
      [u + 34 * k.rand() + 10, 46 + 22 * (tall / 440), g(u, 0) + tall],
      1.5 + 1.5 * k.rand(),
      shade(BARK, 0.62 + 0.62 * k.rand()),
    )
  }
  k.turn(
    'Renk',
    [-150, -2, g(-150, 0)],
    [
      [0, 0],
      [7, 0],
      [7, 470],
      [0, 470],
    ],
    PALE,
    { axis: unit([0.16, 0.17, 1]), around: 8, fade: 1 },
  )
  k.turn(
    'Renk',
    [-76, 78, g(-150, 0) + 452],
    [
      [0, 0],
      [9, 0],
      [9, 30],
      [0, 30],
    ],
    paint(196, 120, 46),
    { axis: unit([0.3, 0.1, 1]), around: 8, fade: 1 },
  )
}
// Cut branches, thrown on a heap.
function dal(k, { half: [U, V] }, high = 110, base = 0) {
  const g = under(k),
    // No twig reaches so far out that one could walk through it.
    held = (v, most) => Math.max(-most, Math.min(most, v))
  for (let n = 0; n < U * 0.8; n++) {
    const q = k.rand() * 6.3,
      r = Math.sqrt(k.rand()),
      [u, v] = [r * U * 0.8 * Math.cos(q), r * V * 0.8 * Math.sin(q)],
      w = (base || g(u, v)) + 6 + (1 - r * r) * high * (0.25 + 0.75 * k.rand()),
      a = (k.rand() - 0.5) * 1.5 + (n % 5 ? 0 : 1.4),
      long = 46 + 90 * k.rand(),
      rise = (k.rand() - 0.35) * 40
    stick(
      k,
      [held(u - long * Math.cos(a), U + 18), held(v - long * Math.sin(a) * 0.6, V + 18), w - rise],
      [held(u + long * Math.cos(a), U + 18), held(v + long * Math.sin(a) * 0.6, V + 18), w + rise],
      1 + 2.2 * k.rand() ** 2,
      shade(BARK, 0.6 + 0.7 * k.rand()),
    )
  }
  for (let n = 0; n < U / 12; n++)
    k.tuft(
      [
        (k.rand() - 0.5) * 1.4 * U,
        (k.rand() - 0.5) * 1.4 * V,
        (base || g(0, 0)) + high * 0.3 * k.rand(),
      ],
      90,
      60,
      CELLS.yaban,
      shade(DRY, 0.7 + 0.3 * k.rand()),
      2,
    )
}
function romork(k, { half: [U, V] }) {
  const RUST = paint(96, 82, 74)
  k.box('Renk', [-U + 8, U - 8], [-V + 20, V - 20], [52, 58], shade(RUST, 0.8), { fade: 1 })
  for (const u of [-U + 8, U - 8])
    for (const w of [74, 98]) k.bar([u, -V + 20, w], [u, V - 20, w], [1.6, 4], RUST, 'Renk')
  for (const u of [-U + 8, U - 8])
    for (const v of [-V + 22, 0, V - 22]) k.bar([u, v, 40], [u, v, 104], 2, RUST, 'Renk')
  for (const s of [-1, 1])
    k.turn(
      'Renk',
      [s * (U - 4) - 7, 20, 34],
      [
        [0, 0],
        [33, 0],
        [34, 4],
        [34, 10],
        [33, 14],
        [0, 14],
      ],
      paint(38, 38, 40),
      { axis: [1, 0, 0], around: 14, fade: 1 },
    )
  k.bar([0, -V + 20, 52], [0, -V - 60, 40], 3, RUST, 'Renk')
  dal(k, { half: [U - 4, V - 24] }, 92, 56)
}

// Sacks: short rolls with pinched ends, white and yellow.
function cuvallar(k, { half: [U, V] }) {
  const g = under(k),
    n = Math.round((U * V) / 420)
  for (let j = 0; j < n; j++) {
    const [u, v, q] = [(U - 30) * (2 * k.rand() - 1), (V - 14) * (2 * k.rand() - 1), 6.3 * k.rand()],
      up = j > n * 0.62,
      r = 17 + 7 * k.rand(),
      long = 52 + 26 * k.rand(),
      tint = [paint(226, 224, 214), paint(206, 202, 188), paint(232, 196, 70), paint(214, 216, 220)][
        (j * 7) % 4
      ],
      way = unit([Math.cos(q), Math.sin(q), up ? 0.18 : 0.04])
    k.turn(
      'Köy sıvası',
      [u - (way[0] * long) / 2, v - (way[1] * long) / 2, g(u, v) + r * (up ? 2.3 : 0.86)],
      [
        [0, 0],
        [r * 0.5, 3],
        [r * 0.96, long * 0.22],
        [r, long * 0.55],
        [r * 0.8, long * 0.86],
        [r * 0.3, long * 0.97],
        [r * 0.5, long + 7],
      ],
      dye('Köy sıvası', shade(tint, 0.86 + 0.2 * k.rand())),
      { axis: way, around: 9, oval: 1, fade: 1, dirt: 0.25 },
    )
  }
}
const blok = (k, { half: [U, V], high = 62 }) => {
  const g = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => under(k)(a * U, b * V)))) - 20
  k.box('Köy sıvası', [-U, U], [-V, V], [g, high], dye('Köy sıvası', paint(158, 158, 152)), {
    skip: 'e',
    fade: 1,
    dirt: 0.5,
  })
  k.box(
    'Köy sıvası',
    [-U + 5, U - 5],
    [-V + 5, V - 5],
    [high, high + 4],
    dye('Köy sıvası', paint(170, 168, 160)),
    { skip: 'e', fade: 1, dirt: 0.6 },
  )
}
// A heap with a wavy skin: sand, or a tarpaulin over something. `tint(a, r)` colours it.
export function heap(
  k,
  [U, V],
  high,
  tint,
  { ring = 7, around = 18, rough = 0.2, material = 'Renk', mid = [0, 0] } = {},
) {
  const g = under(k),
    wave = Array.from({ length: around }, () => 1 - rough + 2 * rough * k.rand()),
    at = (i, n) => {
      const r = i / ring,
        q = (n / around) * 2 * Math.PI,
        f = wave[n % around],
        [u, v] = [U * r * Math.cos(q) * (0.8 + 0.2 * f), V * r * Math.sin(q) * (0.8 + 0.2 * f)],
        h = high * (1 - r * r) ** 0.85 * (r ? 0.72 + 0.28 * f * (1 + 0.5 * Math.sin(5 * q + 3 * r)) : 1)
      return [
        u + mid[0],
        v + mid[1],
        g(u + mid[0], v + mid[1]) * r + g(...mid) * (1 - r) + h - (i === ring ? 12 : 0),
      ]
    }
  for (let i = 0; i < ring; i++)
    for (let n = 0; n < around; n++) {
      const pts = i
          ? [at(i, n), at(i + 1, n), at(i + 1, n + 1), at(i, n + 1)]
          : [at(0, 0), at(1, n), at(1, n + 1)],
        c = pts.reduce((s, p) => s.map((v, j) => v + p[j] / pts.length), [0, 0, 0]),
        colour = tint(((n + 0.5) / around) * 2 * Math.PI, (i + 0.5) / ring)
      k.face(material, pts, material === 'Renk' ? colour : dye(material, colour), {
        out: [c[0] - mid[0], c[1] - mid[1], U * 0.9],
        fade: 1,
        dim: 0.86 + 0.22 * k.rand(),
      })
    }
}
const hex = (v) => paint((v >> 16) & 255, (v >> 8) & 255, v & 255)
const ortulu = (k, { half, paint: colour = 0x2f6fb5 }) => {
  heap(k, half, 74, () => hex(colour), { rough: 0.3, ring: 5, around: 14 })
  for (let n = 0; n < 5; n++) {
    const q = k.rand() * 6.3
    k.box(
      'Köy taşı',
      [half[0] * 0.9 * Math.cos(q) - 9, half[0] * 0.9 * Math.cos(q) + 9],
      [half[1] * 0.9 * Math.sin(q) - 7, half[1] * 0.9 * Math.sin(q) + 7],
      [-4, 14],
      dye('Köy taşı', GREY),
      { fade: 1 },
    )
  }
}
// Water boils over a fire of branches, in a black pan for twenty people.
function kazan(k) {
  const SOOT = paint(38, 36, 36)
  for (let n = 0; n < 3; n++)
    k.box(
      'Köy taşı',
      [34 * Math.cos(n * 2.1) - 10, 34 * Math.cos(n * 2.1) + 10],
      [34 * Math.sin(n * 2.1) - 10, 34 * Math.sin(n * 2.1) + 10],
      [-6, 26],
      dye('Köy taşı', GREY),
      { fade: 1, dirt: 0.5 },
    )
  k.turn(
    'Renk',
    [0, 0, 24],
    [
      [0, 0],
      [34, 4],
      [44, 18],
      [46, 36],
      [49, 38],
      [43, 37],
      [0, 31],
    ],
    (r) => (r > 5 ? paint(112, 84, 52) : SOOT),
    { around: 16, fade: 1 },
  )
  for (let n = 0; n < 9; n++) {
    const q = n * 0.7
    stick(
      k,
      [66 * Math.cos(q), 66 * Math.sin(q), 2],
      [8 * Math.cos(q + 0.4), 8 * Math.sin(q + 0.4), 12],
      2.4,
      shade(BARK, 0.5 + 0.3 * k.rand()),
    )
  }
  for (let n = 0; n < 7; n++) {
    const q = n * 0.9,
      [u, v, h] = [18 * Math.cos(q), 18 * Math.sin(q), 14 + 9 * k.rand()]
    k.face(
      'Renk',
      [
        [u - 5, v, 2],
        [u + 5, v, 2],
        [u, v, 2 + h],
      ],
      n % 2 ? [255, 170, 60] : [255, 120, 40],
      { out: [0, 1, 0], glow: true },
    )
  }
}
// A convex mirror for the blind bend, under a small orange roof.
function ayna(k, { high }) {
  const steel = paint(150, 154, 158),
    c = [0, 9, high - 42],
    R = 40
  k.turn(
    'Renk',
    [0, 0, -20],
    [
      [3.4, 0],
      [3.4, high + 12],
      [0, high + 13],
    ],
    steel,
    { around: 8, fade: 1 },
  )
  k.turn(
    'Renk',
    [0, 3, c[2]],
    [
      [0, 0],
      [R, 0],
      [R + 2, 3],
      [R + 1, 6],
    ],
    shade(steel, 0.7),
    { axis: [0, 1, 0], around: 24, fade: 1 },
  )
  // Its roof, bent over the upper half.
  for (let n = 1; n < 11; n++) {
    const [p, q] = [n, n + 1].map((m) => (m / 12) * Math.PI),
      at = (a, v, r) => [r * Math.cos(a), v, c[2] + r * Math.sin(a)]
    for (const [r, tint] of [
      [R + 5, 1],
      [R + 3.5, 0.6],
    ])
      k.face(
        'Renk',
        [at(p, 3, r), at(q, 3, r), at(q, 27, r), at(p, 27, r)],
        shade(paint(226, 92, 36), tint),
        {
          out: [Math.cos((p + q) / 2) * (tint - 0.8), 0, Math.sin((p + q) / 2) * (tint - 0.8)],
          fade: 1,
        },
      )
  }
  // What it shows: sky above, the slope and the road below.
  const seen = (ring, n) => {
    const q = (n / 24) * 2 * Math.PI,
      r = [0, 0.4, 0.75, 1][ring],
      up = r * Math.sin(q)
    return up > 0.16 ? paint(168, 196, 226) : up > -0.25 ? paint(92, 108, 74) : paint(150, 146, 136)
  }
  const disc = (ring, n) => {
    const q = (n / 24) * 2 * Math.PI,
      r = R * [0, 0.4, 0.75, 1][ring]
    return [r * Math.cos(q), c[1] + 8 * (1 - (r / R) ** 2), c[2] + r * Math.sin(q)]
  }
  for (let i = 0; i < 3; i++)
    for (let n = 0; n < 24; n++)
      k.face(
        'Renk',
        i
          ? [disc(i, n), disc(i + 1, n), disc(i + 1, n + 1), disc(i, n + 1)]
          : [disc(0, 0), disc(1, n), disc(1, n + 1)],
        seen(i + (i === 0 ? 1 : 0), n + 0.5),
        { out: [0, 1, 0], glow: true },
      )
  for (let n = 1; n < 11; n++) {
    const p = (m, v) => [
      (R + 7) * Math.cos((m / 24) * 2 * Math.PI),
      v,
      c[2] + (R + 7) * Math.sin((m / 24) * 2 * Math.PI),
    ]
    k.face('Renk', [p(n, 2), p(n + 1, 2), p(n + 1, 30), p(n, 30)], paint(226, 96, 40), {
      out: [Math.cos(((n + 0.5) / 24) * 6.28), 0, 1],
      fade: 1,
    })
  }
}

// Two white stones that end in a bow, one grave beside the other, above the valley.
function aile(k, { half: [U, V] }) {
  const g = under(k),
    marble = paint(222, 222, 216),
    w = g(0, 0) + 6,
    box = (a, b, c, tint = marble) =>
      k.box('Köy sıvası', a, b, c, dye('Köy sıvası', tint), { skip: 'e', fade: 1, dirt: 0.25 })
  for (const [n, u] of [-62, 62].entries()) {
    box([u - 50, u + 50], [-V + 20, V - 20], [w - 40, w + 24], paint(196, 194, 186))
    k.box('Renk', [u - 40, u + 40], [-V + 30, V - 30], [w + 20, w + 25], paint(82, 74, 50), {
      skip: 'e',
      fade: 1,
    })
    // The stone stands at the far end and looks to the road.
    const v = -V + 24,
      ring = Array.from({ length: 13 }, (_, j) => {
        const q = (j / 12) * Math.PI
        return [
          u + 46 * Math.cos(q),
          w + 112 + 20 * Math.sin(q) + (j === 6 ? 7 : j === 5 || j === 7 ? 2 : 0),
        ]
      }),
      outline = [[u + 46, w + 20], ...ring, [u - 46, w + 20]]
    for (const s of [-1, 1])
      k.face(
        'Köy sıvası',
        outline.map(([a, h]) => [a, v + s * 5, h]),
        dye('Köy sıvası', marble),
        { out: [0, s, 0], fade: 1, dirt: 0.2 },
      )
    outline.forEach(([a, h], j) => {
      const [b, m] = outline[(j + 1) % outline.length]
      k.face(
        'Köy sıvası',
        [
          [a, v - 5, h],
          [b, v - 5, m],
          [b, v + 5, m],
          [a, v + 5, h],
        ],
        dye('Köy sıvası', marble),
        { out: [a + b - 2 * u, 0, h + m - 2 * w - 130], fade: 1, dirt: 0.3 },
      )
    })
    // Lines of writing no one can read from the road.
    for (let j = 0; j < 6; j++) {
      const wide = [20, 32, 28, 34, 24, 16][(j + n) % 6]
      k.face(
        'Renk',
        [
          [u - wide, v + 5.6, w + 104 - j * 12],
          [u + wide, v + 5.6, w + 104 - j * 12],
          [u + wide, v + 5.6, w + 99 - j * 12],
          [u - wide, v + 5.6, w + 99 - j * 12],
        ],
        paint(108, 108, 106),
        { out: [0, 1, 0], fade: 1 },
      )
    }
    for (let j = 0; j < 7; j++)
      k.tuft(
        [u - 30 + 60 * k.rand(), -V + 50 + (2 * V - 100) * k.rand(), w + 22],
        40,
        26 + 24 * k.rand(),
        j % 3 ? CELLS.ot : CELLS.çiçek,
        j % 3 ? [170, 184, 110] : [226, 150, 160],
        2,
      )
  }
  const iron = paint(92, 96, 98)
  const edge = [
    [-U, -V],
    [U, -V],
    [U, V],
    [-U, V],
    [-U, -V],
  ]
  for (let n = 0; n < 4; n++) {
    const [p, q] = [edge[n], edge[n + 1]]
    for (const h of [26, 54]) k.bar([...p, w + h], [...q, w + h], 1.6, iron, 'Renk')
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]),
      m = Math.round(long / 110)
    for (let j = 0; j < m; j++)
      k.bar(
        [p[0] + ((q[0] - p[0]) * j) / m, p[1] + ((q[1] - p[1]) * j) / m, w - 30],
        [p[0] + ((q[0] - p[0]) * j) / m, p[1] + ((q[1] - p[1]) * j) / m, w + 58],
        2,
        iron,
        'Renk',
      )
  }
}
// Guardrail of zinc: two waves of sheet metal on short posts. The road lies toward +v.
function bariyer(k, { half: [U] }) {
  const g = under(k),
    zinc = paint(176, 180, 182),
    form = [
      [0, 76],
      [7, 72],
      [7, 66],
      [1, 61],
      [7, 56],
      [7, 50],
      [0, 46],
    ],
    a = g(-U, 0),
    b = g(U, 0)
  for (let n = 1; n < form.length; n++) {
    const [[v0, w0], [v1, w1]] = [form[n - 1], form[n]]
    for (const back of [0, -1.4])
      k.face(
        'Renk',
        [
          [-U - 4, v0 + back, a + w0],
          [U + 4, v0 + back, b + w0],
          [U + 4, v1 + back, b + w1],
          [-U - 4, v1 + back, a + w1],
        ],
        shade(zinc, back ? 0.6 : 1),
        { out: [0, back ? -1 : 1, (v1 - v0) * 0.4], fade: 1 },
      )
  }
  for (const t of [-0.5, 0.5])
    k.box(
      'Renk',
      [t * 2 * U * 0.5 - 4, t * 2 * U * 0.5 + 4],
      [-10, -3],
      [g(t * U, -6) - 30, g(t * U, -6) + 74],
      shade(zinc, 0.82),
      { skip: 'e', fade: 1 },
    )
}
// The name of the street on white, and the way to the house by the valley on dark wood.
function tabela(k, { half: [U], text }) {
  const post = paint(178, 182, 184)
  k.turn(
    'Renk',
    [0, 0, -20],
    [
      [3, 0],
      [3, 222],
      [0, 223],
    ],
    post,
    { axis: unit([0.07, 0, 1]), around: 8, fade: 1 },
  )
  const side = k.side([-U + 14, 4], [U + 14, 4], [0, 1]),
    sign = (w0, w1, tint, ink, line, size) => {
      k.slat(side, [0, side.long], [w0, w1], [0, 3], tint, 'Renk', { fade: 1 })
      const words = line.split(' '),
        rows =
          words.length > 1 && line.length > 9 ? [words.slice(0, -1).join(' '), words.at(-1)] : [line]
      rows.forEach((row, n) =>
        letters(k, row, size, size * 0.15, ink, (x, y) =>
          side.at(
            side.long / 2 + x,
            (w0 + w1) / 2 + (rows.length - 1) * size * 0.72 - n * size * 1.44 - size / 2 + y,
            3.6,
          ),
        ),
      )
    }
  sign(160, 198, paint(232, 234, 234), paint(36, 60, 120), text[0], 9)
  sign(116, 154, paint(48, 42, 40), paint(226, 220, 204), text[1], 9.5)
}
// A white stone with a cap and an old inscription: somebody had the spring built for the others.
function kitabe(k, { half: [U, V] }) {
  const g = under(k)(0, 0),
    stone = paint(206, 198, 180),
    box = (a, b, c, tint = stone, dirt = 0.45) =>
      k.box('Köy sıvası', [-a, a], [-b, b], c, dye('Köy sıvası', tint), { fade: 1, dirt })
  box(U, V, [g - 40, g + 16])
  box(U - 4, V - 2, [g + 16, g + 122])
  box(U + 1, V + 2, [g + 122, g + 132], shade(stone, 1.06))
  box(U - 7, V - 3, [g + 132, g + 168], shade(stone, 0.98))
  box(U - 2, V, [g + 168, g + 176], shade(stone, 1.06))
  const at = (a, w, o) => [a, V - 2 + o, g + w]
  // The sunken field with a pipe that no longer runs, the worn letters above.
  k.face(
    'Köy sıvası',
    [at(-20, 24, 0.5), at(20, 24, 0.5), at(20, 112, 0.5), at(-20, 112, 0.5)],
    dye('Köy sıvası', shade(stone, 0.72)),
    { out: [0, 1, 0], fade: 1, dirt: 0.7 },
  )
  k.turn(
    'Renk',
    [0, V - 2, g + 64],
    [
      [2.4, 0],
      [2.4, 9],
      [1.4, 9],
    ],
    paint(110, 90, 66),
    { axis: [0, 1, 0], around: 8 },
  )
  for (let n = 0; n < 4; n++) {
    const wide = [20, 23, 18, 14][n]
    k.face(
      'Renk',
      [
        at(-wide, 161 - n * 7, -0.4),
        at(wide, 161 - n * 7, -0.4),
        at(wide, 158 - n * 7, -0.4),
        at(-wide, 158 - n * 7, -0.4),
      ],
      paint(122, 112, 98),
      { out: [0, 1, 0], fade: 1 },
    )
  }
  for (let n = 0; n < 12; n++)
    curtain(
      k,
      [(n % 2 ? 1 : -1) * (U + 4 + 14 * k.rand()), V - 24 + 26 * k.rand(), g - 10 + 120 * k.rand()],
      [0, 1],
      60,
      74,
      CELLS.sarmaşık,
      shade(LEAF, 0.8 + 0.4 * k.rand()),
    )
}

// Sand for the building site under rags of every colour, a tyre that holds them down.
function kum(k, { half: [U, V] }) {
  const g = under(k),
    SAND = dye('Köy sıvası', paint(176, 142, 102)),
    // Two heaps that run into each other, each [u, v, half width, half depth, height].
    heaps = [
      [-U * 0.26, V * 0.04, U * 0.7, V * 0.9, 152],
      [U * 0.42, -V * 0.18, U * 0.58, V * 0.74, 120],
    ],
    high = (u, v) =>
      Math.max(
        ...heaps.map(([a, b, x, y, top]) => {
          const r = Math.hypot((u - a) / x, (v - b) / y, 0.12)
          return top * (1.1 - r * (1 + 0.07 * Math.sin(u / 19 + 2 * Math.sin(v / 31))))
        }),
      ) +
      2.6 * Math.sin(u / 7 + 1.4 * Math.sin(v / 11)) * Math.sin(v / 8 + 1),
    sheet = (from, [n, m], lift, tint, material = 'Renk') => {
      const knots = Array.from({ length: n + 1 }, (_, i) =>
          Array.from({ length: m + 1 }, (_, j) => {
            const [u, v] = from(i / n, j / m),
              h = high(u, v)
            return [
              u,
              v,
              g(u, v) + (lift ? Math.max(h, 0) + lift(i / n, j / m) : Math.max(h, -6)),
              material === 'Renk' ? 1 : h,
            ]
          }),
        ),
        light = new Map()
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= m; j++) {
          // Each point has its own light, so sand and cloth look round.
          const at = (a, b) => knots[Math.min(n, Math.max(0, a))][Math.min(m, Math.max(0, b))],
            [a, b] = [
              [at(i - 1, j), at(i + 1, j)],
              [at(i, j - 1), at(i, j + 1)],
            ].map(([p, q]) => [0, 1, 2].map((c) => q[c] - p[c])),
            up = unit([
              a[1] * b[2] - a[2] * b[1],
              a[2] * b[0] - a[0] * b[2],
              a[0] * b[1] - a[1] * b[0],
            ]),
            [r, green, blue] = evening(k.way(up[2] < 0 ? up.map((c) => -c) : up), 90)
          light.set(
            knots[i][j],
            [r, green, blue].map((c, q) => c * (0.95 + 0.1 * k.rand()) * tint(i / n, j / m)[q]),
          )
        }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const face = [knots[i][j], knots[i + 1][j], knots[i + 1][j + 1], knots[i][j + 1]]
          if (face.every((p) => p[3] <= 0)) continue
          k.face(material, face, (p) => light.get(p), { out: [0, 0, 1], glow: true, dirt: 0.25 })
        }
    },
    // A cloth between four corners of the heap, its edges hang in waves.
    cloth = ([a, b, c, d], [n, m], lift, tint, wave = 7) =>
      sheet(
        (s, t) =>
          [0, 1].map(
            (q) =>
              (a[q] * (1 - s) + b[q] * s) * (1 - t) +
              (d[q] * (1 - s) + c[q] * s) * t +
              wave * Math.sin(9 * (q ? s : t) + q * 2 + a[0]) * (q ? 0.4 + 0.6 * t : 1),
          ),
        [n, m],
        lift,
        tint,
      ),
    plain = (tint) => () => tint
  sheet(
    (s, t) => [(2.1 * s - 1.05) * U, (2.1 * t - 1.05) * V],
    [36, 28],
    undefined,
    plain(SAND),
    'Köy sıvası',
  )
  const folds = (deep, many) => (s, t) =>
    3.5 + deep * (0.4 + 0.6 * t) * (1 + Math.sin(many * s + 2.4 * Math.sin(3 * t) + 1))
  // A blue sheet at the foot, a faded pink blanket over it, a pale one along the top.
  cloth(
    [
      [-U * 0.4, V * 0.3],
      [U * 0.02, V * 0.24],
      [U * 0.2, V * 0.95],
      [-U * 0.5, V * 0.96],
    ],
    [14, 12],
    folds(1.6, 19),
    plain(paint(38, 84, 152)),
  )
  cloth(
    [
      [-U * 0.5, -V * 0.12],
      [-U * 0.08, V * 0.02],
      [-U * 0.1, V * 0.86],
      [-U * 0.94, V * 0.52],
    ],
    [22, 18],
    (s, t) => 3 + folds(2.4, 24)(s, t),
    (s, t) =>
      mix(paint(206, 156, 140), paint(184, 160, 158), Math.min(1, t * 1.1 + 0.2 * Math.sin(5 * s))),
  )
  cloth(
    [
      [-U * 0.62, -V * 0.28],
      [-U * 0.36, -V * 0.22],
      [-U * 0.52, V * 0.02],
      [-U * 0.96, V * 0.22],
    ],
    [8, 8],
    folds(1.8, 11),
    plain(paint(190, 196, 220)),
  )
  cloth(
    [
      [-U * 0.38, -V * 0.1],
      [-U * 0.1, -V * 0.18],
      [-U * 0.04, V * 0.02],
      [-U * 0.24, V * 0.1],
    ],
    [8, 6],
    (s, t) => 5 + folds(1.6, 9)(s, t),
    plain(paint(214, 104, 76)),
  )
  // The long roll of light blue cloth that runs from the top down to the road.
  sheet(
    (s, t) => [
      U * (-0.38 + 0.84 * s) + (t - 0.5) * 16 + 7 * Math.sin(8 * s),
      V * (-0.06 + 0.74 * s ** 1.7) + (t - 0.5) * 34,
    ],
    [22, 7],
    (s, t) => 3 + 13 * Math.sin(Math.PI * t) + 2.5 * Math.sin(26 * s + 7 * t),
    (s, t) => shade(paint(122, 160, 184), 0.84 + 0.2 * Math.sin(17 * t + 4 * s) ** 2),
  )
  // Clear foil over the second heap, a green net beside it.
  cloth(
    [
      [U * 0.5, -V * 0.62],
      [U * 0.92, -V * 0.5],
      [U * 0.98, V * 0.14],
      [U * 0.56, V * 0.02],
    ],
    [12, 12],
    (s, t) =>
      10 +
      34 * Math.sin(Math.PI * s) * Math.sin(Math.PI * Math.min(1, t * 1.2)) ** 0.7 +
      folds(2, 13)(s, t),
    plain(paint(206, 212, 214)),
    9,
  )
  cloth(
    [
      [U * 0.78, V * 0.02],
      [U * 1.02, -V * 0.04],
      [U * 1.06, V * 0.42],
      [U * 0.74, V * 0.38],
    ],
    [9, 9],
    (s, t) =>
      3 + 36 * (Math.sin(Math.PI * s) * Math.sin(Math.PI * t) ** 0.8) ** 1.4 + folds(1.6, 11)(s, t),
    plain(paint(64, 158, 112)),
  )
  k.turn(
    'Renk',
    [-U * 0.6, V * 0.72, g(-U * 0.6, V * 0.72) + 40],
    [
      [24, 0],
      [44, 2],
      [48, 8],
      [48, 20],
      [44, 26],
      [24, 28],
      [20, 14],
      [24, 0],
    ],
    paint(40, 40, 42),
    { axis: unit([-0.22, 0.62, 0.74]), around: 18, fade: 1 },
  )
  for (let n = 0; n < 5; n++) {
    const [u, v] = [U * 0.34 + 15 * n, -V * 0.3 + 4 * n]
    k.bar(
      [u, v, g(u, v) + Math.max(0, high(u, v)) - 8],
      [u - 30 + 12 * n, v - 16, g(u, v) + Math.max(0, high(u, v)) + 62 - 7 * n],
      [8, 2],
      shade(BOARD, 0.6 + 0.25 * k.rand()),
      'Renk',
    )
  }
  // Crumbs and a broken brick lie before it.
  for (let n = 0; n < 16; n++) {
    const [u, v, r] = [U * (1.1 * k.rand() - 0.1), V * (0.9 + 0.22 * k.rand()), 2 + 3.5 * k.rand()],
      tint = n % 5 ? shade(paint(120, 104, 86), 0.8 + 0.4 * k.rand()) : paint(158, 74, 52)
    k.box('Renk', [u - r * 1.4, u + r * 1.4], [v - r, v + r], [g(u, v) - 1, g(u, v) + r], tint, {
      fade: 1,
    })
  }
  for (const [u, v, tint] of [
    [-U - 26, V * 0.1, 0xe8e4d8],
    [-U - 40, V * 0.5, 0xe0c23c],
    [-U + 20, V + 24, 0xe0c23c],
    [-U - 60, -V * 0.3, 0xdcdad0],
  ])
    k.turn(
      'Köy sıvası',
      [u - 20, v, g(u, v) + 16],
      [
        [0, 0],
        [14, 4],
        [20, 20],
        [18, 40],
        [6, 54],
        [9, 60],
      ],
      dye('Köy sıvası', hex(tint)),
      { axis: unit([0.9, 0.5 * (k.rand() - 0.5), 0.05]), around: 12, fade: 1 },
    )
}

// A shed of boards under blue grey metal behind the blue house.
function tahtaBaraka(k, { half: [U, V] }) {
  const g = under(k),
    low = Math.min(g(-U, -V), g(U, -V), g(-U, V), g(U, V)) - 20,
    top = Math.max(g(0, V), g(0, -V)) + 176,
    s = four(k, [-U + 20, U - 20, -V + 20, V - 20])
  for (const side of Object.values(s))
    k.wall('Köy tahtası', side, [low, top], dye('Köy tahtası', paint(146, 112, 84)), {
      fade: 1,
      dirt: 0.4,
    })
  strip(k, s.front, [60, 150], [low + 20, top - 10], 4, paint(104, 78, 58), 'Köy tahtası')
  lean(k, false, k.side([-U, -V], [U, -V], [0, 1]), [0, 2 * U], [0, 2 * V], [top + 74, top + 6], {
    tint: paint(88, 108, 142),
    wood: paint(168, 118, 72),
    thick: 12,
  })
  for (const u of [-U + 20, U - 20])
    k.face(
      'Köy tahtası',
      [
        [u, -V + 20, top],
        [u, V - 20, top],
        [u, -V + 20, top + 62],
      ],
      dye('Köy tahtası', paint(146, 112, 84)),
      { out: [Math.sign(u), 0, 0], fade: 1 },
    )
}
// A red rag on a pole keeps the boars away.
function bez(k) {
  const g = under(k)(0, 0),
    RAG = paint(226, 92, 34)
  stick(k, [26, -4, g - 10], [-8, 4, g + 226], 2.2, shade(BARK, 0.9))
  const top = [-8, 4, g + 222]
  for (let n = 0; n < 5; n++) {
    const [a, b] = [n, n + 1].map((m) => [
      top[0] - 2 + 7 * Math.sin(m * 1.7),
      top[1] + 4 * Math.cos(m * 2),
      top[2] - m * 25,
    ])
    k.face(
      'Renk',
      [a, [a[0] - 24 + 4 * n, a[1] + 9, a[2] - 4], [b[0] - 20 + 3 * n, b[1] + 10, b[2] - 3], b],
      shade(RAG, 0.8 + 0.3 * k.rand()),
      { out: [0, 1, 0], fade: 1 },
    )
  }
}
// The hoist that pulls sacks of tea up the slope on a wire: green iron, a wheel with an old tyre.
function varangel(k, { half: [U, V], high }) {
  const green = paint(46, 96, 66),
    g = under(k),
    low = Math.min(g(-U, 0), g(U, 0)) - 20
  for (const v of [-V + 6, V - 6]) {
    k.bar([-U * 0.5, v, low], [-9, v * 0.5, 176], 3.6, green, 'Renk')
    k.bar([U * 0.5, v, low], [9, v * 0.5, 176], 3.6, green, 'Renk')
  }
  for (const w of [46, 100, 142]) {
    const r = (1 - w / 190) * U * 0.5 + 6
    k.bar([-r, 0, w], [r, 0, w], 3, green, 'Renk')
    k.bar([0, -V + 8, w], [0, V - 8, w], 2.6, green, 'Renk')
  }
  k.turn(
    'Renk',
    [0, -9, 196],
    [
      [20, 0],
      [36, 1],
      [40, 7],
      [40, 13],
      [36, 18],
      [20, 19],
      [17, 9],
      [20, 0],
    ],
    paint(44, 44, 46),
    { axis: [0, 1, 0], around: 18, fade: 1 },
  )
  k.turn(
    'Renk',
    [0, -3, 196],
    [
      [0, 0],
      [20, 0],
      [20, 6],
      [0, 6],
    ],
    shade(green, 1.2),
    { axis: [0, 1, 0], around: 12, fade: 1 },
  )
  k.bar([0, -14, 196], [0, 14, 196], 3, paint(70, 70, 72), 'Renk')
  // The wire climbs over the tea to the upper wheel.
  if (!high) return
  const end = [420, 640, g(420, 640) + high]
  for (const o of [-30, 30])
    k.bar([o * 0.2, 0, 196 + o * 1.2], [end[0], end[1] + o, end[2]], 0.9, paint(160, 164, 166), 'Renk')
  for (const s of [-1, 1])
    k.bar(
      [end[0] + s * 70, end[1], g(end[0] + s * 70, end[1]) - 20],
      [end[0] + s * 70, end[1], end[2] + 20],
      3.4,
      green,
      'Renk',
    )
  k.bar([end[0] - 70, end[1], end[2] + 20], [end[0] + 70, end[1], end[2] + 20], 3.4, green, 'Renk')
}
// Steps through the tea, green with moss, and a bent pipe to hold on to.
function merdiven(k, { half: [U, V] }) {
  const g = under(k),
    n = Math.round((2 * V) / 31),
    at = (j) => -V + (2 * V * j) / n
  let last
  for (let j = 0; j < n; j++) {
    const w = g(0, at(j + 0.5)) + 12
    k.box(
      'Köy sıvası',
      [-U + 16, U - 16],
      [at(j), at(j + 1) + 6],
      [w - 46, w],
      dye('Köy sıvası', shade(paint(140, 138, 108), 0.9 + 0.2 * k.rand())),
      { skip: 'e', fade: 1, dirt: 0.95 },
    )
    if (j % 4 && j !== n - 1) continue
    const p = [U - 10, at(j + 0.5), w + 86]
    k.bar([p[0], p[1], w - 20], p, 2.2, paint(150, 164, 180), 'Renk')
    if (last) k.bar(last, p, 2.4, paint(150, 164, 180), 'Renk')
    last = p
  }
  if (last) k.bar(last, [last[0] - 46, last[1] + 30, last[2] + 40], 2.4, paint(150, 164, 180), 'Renk')
}

// The oldest house there: stone and blocks below, brick on top, half of its roof still on.
function tasEv(k, { half: [U, V] }) {
  const g = under(k),
    s = four(k, [-U, U, -V, V]),
    top = 262,
    win = [gapOf(150, 92, 78, 96), gapOf(470, 92, 78, 96)]
  for (const [name, side] of Object.entries(s)) {
    skin(k, false, side, [-260, 190], 'Köy taşı', paint(158, 150, 138), {
      open: name === 'front' ? win : [],
      ground: g,
      wear: 0.5,
    })
    skin(k, false, side, [190, top], 'Köy tuğlası', paint(166, 92, 66), { wear: 0.4 })
  }
  for (const o of win) hollow(k, false, s.front, o, GREY)
  k.roof([-U - 40, 40], [-V - 34, V + 34], top, 0.44, {
    tint: dye('Köy kiremidi', paint(112, 84, 70)),
    hip: false,
    across: true,
    wood: paint(104, 84, 66),
    moss: 0.7,
    tiles: 'Köy kiremidi',
  })
  skin(k, false, k.side([40, V], [U, V], [0, 1]), [top, top + 66], 'Köy tuğlası', paint(170, 90, 62), {
    wear: 0.3,
  })
  skin(k, false, k.side([U, V], [U, -V], [1, 0]), [top, top + 66], 'Köy tuğlası', paint(170, 90, 62), {
    wear: 0.3,
  })
  skin(
    k,
    false,
    k.side([40, -V], [40, V], [-1, 0]),
    [top, top + 66],
    'Köy tuğlası',
    paint(170, 90, 62),
    { wear: 0.3 },
  )
  slab(k, [30, U + 10, -V - 10, V + 10], [top + 64, top + 76], GREY, 0.6)
  for (let n = 0; n < 4; n++)
    k.bar(
      [70 + 70 * n, V - 20, top + 76],
      [130 + 50 * n, -V + 60, top + 190 - 20 * n],
      2.6,
      shade(BOARD, 0.7),
      'Renk',
    )
  k.dish([U + 16, V - 24, g(U + 16, V - 24) + 220], 0.4)
}
const gapOf = (mid, low, wide, high) => [mid - wide / 2, mid + wide / 2, low, low + high]
// A hut of grey blocks under maroon metal, its door toward the road.
function briket(k, { half: [U, V] }) {
  const g = under(k),
    low = Math.min(g(-U, -V), g(U, -V), g(-U, V), g(U, V)) - 30,
    top = Math.max(g(0, V), 0) + 214,
    s = four(k, [-U + 18, U - 18, -V + 18, V - 18])
  for (const side of Object.values(s))
    blocks(k, false, side, [0, side.long], [low, top], paint(188, 188, 182), { dirt: 0.3 })
  hollow(k, false, s.front, [40, 126, top - 204, top - 16], GREY)
  strip(k, s.front, [42, 124], [top - 202, top - 18], 3, paint(118, 92, 70), 'Köy tahtası')
  hollow(k, false, s.left, [90, 170, top - 130, top - 60], GREY)
  lean(
    k,
    false,
    k.side([-U - 14, -V - 6], [U + 14, -V - 6], [0, 1]),
    [0, 2 * U + 28],
    [0, 2 * V + 30],
    [top + 58, top + 12],
    { tint: paint(112, 40, 62), wood: paint(120, 88, 66), thick: 12 },
  )
  for (const u of [-U + 18, U - 18])
    k.face(
      'Köy sıvası',
      [
        [u, -V + 18, top],
        [u, V - 18, top],
        [u, -V + 18, top + 44],
      ],
      dye('Köy sıvası', paint(178, 178, 172)),
      { out: [Math.sign(u), 0, 0], fade: 1 },
    )
}
function cit(k, { half: [U] }) {
  const g = under(k)
  let last
  for (let j = 0; j <= 4; j++) {
    const u = -U + (U * j) / 2,
      w = g(u, 0)
    stick(
      k,
      [u, 0, w - 20],
      [u + 7 * (k.rand() - 0.5), 4 * (k.rand() - 0.5), w + 104],
      5,
      shade(BARK, 0.8 + 0.3 * k.rand()),
    )
    if (last)
      for (const h of [38, 82])
        k.bar(
          [last[0], -5, last[1] + h + 10 * (k.rand() - 0.5)],
          [u, -5, w + h + 10 * (k.rand() - 0.5)],
          [1.6, 6],
          shade(BARK, 0.84 + 0.3 * k.rand()),
          'Renk',
        )
    last = [u, w]
  }
}

// Steps of broken brick up to the garden beside the first house, a tub of concrete with shrubs.
function basamak(k, { half: [U, V] }) {
  const g = under(k),
    brick = dye('Köy tuğlası', paint(184, 104, 74)),
    grey = dye('Köy sıvası', paint(168, 162, 150))
  for (let n = 0; n < 6; n++)
    k.box(
      'Köy sıvası',
      [-6, U - 10],
      [-V + 8 + 40 * n, -V + 50 + 40 * n],
      [g(20, -V + 30 + 40 * n) - 60, Math.max(18 + 19 * n, g(20, -V + 30 + 40 * n) + 8)],
      grey,
      { skip: 'e', fade: 1, dirt: 0.6 },
    )
  for (let n = 0; n < 5; n++)
    k.box(
      'Köy tuğlası',
      [U - 10, U + 12],
      [-V + 44 * n, -V + 44 * n + 43],
      [g(U, -V + 44 * n) - 30, g(U, -V + 44 * n) + 42 + 24 * k.rand() + 8 * n],
      brick,
      { skip: 'e', fade: 1, dirt: 0.4 },
    )
  const wall = four(k, [-U, -14, -V + 6, V])
  for (const side of Object.values(wall))
    blocks(
      k,
      false,
      side,
      [0, side.long],
      [Math.min(g(-U, -V), g(0, V)) - 40, 104],
      paint(172, 168, 156),
      { dirt: 0.6 },
    )
  k.box('Renk', [-U + 8, -22], [-V + 14, V - 8], [60, 92], paint(92, 74, 54), { skip: 'e', fade: 1 })
  for (let n = 0; n < 15; n++)
    k.tuft(
      [-U + 16 + (U - 44) * k.rand(), -V + 20 + (2 * V - 40) * k.rand(), 84],
      80 + 30 * k.rand(),
      70 + 60 * k.rand(),
      n % 4 ? CELLS.yaban : CELLS.çay,
      [150, 166, 92],
      2,
    )
  for (let n = 0; n < 9; n++)
    stick(
      k,
      [-U + 30 + 12 * n, V - 30, 84],
      [-U + 20 + 16 * n, V - 10 - 30 * k.rand(), 250 + 70 * k.rand()],
      1.3,
      shade(BARK, 0.8),
    )
}
// A garage dug into the bank: a roof of earth with grass on it, its mouth black.
function garaj(k, { half: [U, V] }) {
  const g = under(k),
    low = Math.min(g(-U, V), g(U, V)) - 30,
    top = Math.max(g(0, V) + 236, 190),
    s = four(k, [-U, U, -V, V]),
    stone = dye('Kuru taş', paint(128, 118, 100)),
    mouth = [50, 2 * U - 44, low, top - 20]
  for (const side of Object.values(s))
    k.wall('Kuru taş', side, [low, top], stone, {
      open: side === s.front ? [mouth] : [],
      fade: 1,
      dirt: 0.6,
    })
  hollow(k, false, s.front, mouth, paint(96, 88, 76))
  // Old shutters of boards, half of them gone.
  for (let n = 0; n < 9; n++)
    if (n % 4 !== 2)
      k.slat(
        s.front,
        [mouth[0], mouth[1]],
        [g(0, V) + 8 + 22 * n, g(0, V) + 18 + 22 * n],
        [-15, -12],
        shade(paint(74, 62, 54), 0.7 + 0.4 * k.rand()),
        'Renk',
        { fade: 1 },
      )
  k.box(
    'Köy tahtası',
    [-U - 24, U + 24],
    [V - 20, V + 30],
    [top - 20, top - 6],
    dye('Köy tahtası', paint(120, 96, 76)),
    { fade: 1, dirt: 0.5 },
  )
  k.box(
    'Köy sıvası',
    [-U - 24, U + 24],
    [-V, V + 26],
    [top - 6, top + 10],
    dye('Köy sıvası', paint(120, 112, 88)),
    { fade: 1, dirt: 0.95 },
  )
  for (let n = 0; n < 34; n++)
    k.tuft(
      [(2 * k.rand() - 1) * (U + 10), V + 20 - (2 * V - 20) * k.rand() ** 1.6, top + 6],
      74,
      34 + 40 * k.rand(),
      n % 3 ? CELLS.ot : CELLS.sarmaşık,
      shade(k.rand() < 0.5 ? DRY : LEAF, 0.9 + 0.3 * k.rand()),
      2,
    )
  for (let n = 0; n < 12; n++)
    curtain(
      k,
      [(2 * k.rand() - 1) * U, V + 30, top - 40 - 40 * k.rand()],
      [0, 1],
      60,
      70,
      CELLS.sarmaşık,
      shade(DRY, 0.8 + 0.4 * k.rand()),
    )
}
const direk = (k) => {
  const g = under(k)(0, 0)
  stick(k, [0, 0, g - 30], [26, -12, g + 330], 8, shade(BARK, 1.15))
}
const parapet = (k, { half: [U, V] }) => {
  const low = Math.min(under(k)(-U, 0), under(k)(U, 0)) - 30
  k.box(
    'Köy sıvası',
    [-U, U],
    [-V, V],
    [low, under(k)(0, 0) + 54],
    dye('Köy sıvası', paint(176, 172, 160)),
    { skip: 'e', fade: 1, dirt: 0.4 },
  )
}
const grounded = (draw) => (k, thing) => draw(k, thing, under(k))

export const THINGS = {
  ...INCE,
  duvar: sarmasikli,
  defne,
  'bahçe basamağı': basamak,
  'toprak damlı garaj': garaj,
  'dal yığını': (k, thing) => dal(k, thing),
  'dal römorku': romork,
  parapet,
  'istinat duvarı': istinat,
  'sırık demeti': demet,
  'eski direk': direk,
  çuvallar: cuvallar,
  'beton blok': blok,
  'örtülü yığın': ortulu,
  kazan,
  ayna,
  'alım yeri': grounded(alim),
  'alım rampası': grounded(rampa),
  'alım köşesi': grounded(kose),
  'alım kanadı': grounded(kanat),
  'aile mezarlığı': aile,
  bariyer,
  'yön tabelası': tabela,
  kitabe,
  'kum yığını': kum,
  'tahta baraka': tahtaBaraka,
  bez,
  varangel,
  'çay merdiveni': merdiven,
  'eski taş ev': tasEv,
  'briket baraka': briket,
  'tahta çit': cit,
}
