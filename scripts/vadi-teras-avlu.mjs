// What stands around the house above the bend with the pillar, after five photos taken on foot: the
// wall of blocks under its cap of concrete and the wall of river stones that goes on from it, the
// pavilion on the corner, the pillar with the animal, boulders, the garden above the drive with its
// canes and its net, and every plant one can tell apart on the photos. Their places stand in
// src/vadi.ts, the house itself is drawn by scripts/vadi-teras.mjs.
import { mix, paint, unit } from './avlu-sekil.mjs'
import { stick, under } from './ince-esya.mjs'
import { PALE, blocks, strip } from './ince-ortak.mjs'
// The two files of the lane below need each other, this one has to come first.
import { round } from './inis-esya.mjs'
import { spruce } from './inis-avlu.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { clamp, dye, shade } from './koy-sekil.mjs'
import { river } from './vadi-tas.mjs'
import { curtain } from './yamac-esya.mjs'
import { CONCRETE, slab } from './yamac-ortak.mjs'

const MOSS = paint(104, 116, 62),
  DRY = [168, 140, 98],
  LEAF = [128, 148, 88],
  TWIG = paint(92, 78, 66),
  // Wood that stood in the rain for years, and the same wood under a roof.
  GREYED = paint(156, 152, 146),
  BROWN = paint(132, 96, 70),
  low = (g, U, V) => Math.min(...[-1, 0, 1].flatMap((a) => [-1, 1].map((b) => g(a * U, b * V)))) - 24

// Bark takes the colour of a branch. The mean of its picture as linear light.
const bark = (tint) => {
  const c = tint.map((v, i) => v / [0.313, 0.27, 0.209][i])
  return shade(c, Math.min(1, 255 / Math.max(...c)))
}
// A thin twig: three sides are enough for it, nobody sees its ends.
function twig(k, p, q, r, tint, material = 'Renk') {
  const way = unit(q.map((v, i) => v - p[i])),
    a = unit(Math.abs(way[2]) > 0.9 ? [way[2], 0, -way[0]] : [-way[1], way[0], 0]),
    b = [way[1] * a[2] - way[2] * a[1], way[2] * a[0] - way[0] * a[2], way[0] * a[1] - way[1] * a[0]],
    ray = (n) =>
      a.map((v, i) => v * Math.cos((n * 2 * Math.PI) / 3) + b[i] * Math.sin((n * 2 * Math.PI) / 3)),
    at = (c, n) => c.map((v, i) => v + 1.3 * r * ray(n)[i])
  for (let n = 0; n < 3; n++)
    k.face(material, [at(p, n), at(p, n + 1), at(q, n + 1), at(q, n)], tint, {
      out: ray(n + 0.5),
      grain: way,
      fade: 1,
    })
}
// A crooked branch through several places, thinner from one to the next. What hangs over a path is of
// `Kabuk`: twigs of bark give way to whoever walks there.
function limb(k, points, [r0, r1], tint, material = 'Renk') {
  const n = points.length - 1
  for (let j = 0; j < n; j++) {
    const r = r0 + ((r1 - r0) * (j + 0.5)) / n,
      way = unit(points[j + 1].map((v, i) => v - points[j][i])),
      to = points[j + 1].map((v, i) => v + way[i] * r * 0.5)
    if (r <= 2.2) twig(k, points[j], to, r * 0.86, tint, material)
    else if (material === 'Renk') stick(k, points[j], to, r, tint)
    else
      k.turn(
        material,
        points[j],
        [
          [r, 0],
          [r * 0.9, Math.hypot(...to.map((v, i) => v - points[j][i]))],
        ],
        tint,
        { axis: way, around: 6, fade: 1 },
      )
  }
}
// Wire netting: thin upright and level strips.
function mesh(k, side, [s0, s1], [w0, w1], [across, up], tint, thin = 0.5) {
  const put = (a, b, c, d) =>
    k.face('Renk', [side.at(a, c), side.at(b, c), side.at(b, d), side.at(a, d)], tint, {
      out: side.n,
      fade: 1,
    })
  for (let s = s0; s <= s1 + 0.1; s += across) put(s - thin, s + thin, w0, w1)
  for (let w = w0; w <= w1 + 0.1; w += up) put(s0, s1, w - thin, w + thin)
}
// Grass and weeds along the foot of a wall, on the side `v`.
function weeds(k, g, U, v, out, n) {
  for (let j = 0; j < n; j++) {
    const u = U * (2 * k.rand() - 1),
      o = v + out * (4 + 18 * k.rand())
    k.tuft(
      [u, o, g(u, o) - 3],
      40 + 24 * k.rand(),
      18 + 22 * k.rand() ** 2,
      [CELLS.ot, CELLS.yaban, CELLS.eğrelti][Math.floor(3 * k.rand())],
      shade(k.rand() < 0.35 ? DRY : LEAF, 0.72 + 0.4 * k.rand()),
      2,
    )
  }
}
// Rain washes the top of the concrete and runs down from it in dark streaks.
function cap(k, side, [s0, s1], [lowest, highest], tint, o = 0) {
  const n = Math.max(2, Math.round((s1 - s0) / 32)),
    at = (j) => s0 + ((s1 - s0) * j) / n
  for (let j = 0; j < n; j++) {
    const [a, b] = [at(j), at(j + 1)],
      own = 0.8 + 0.3 * k.rand()
    k.face(
      'Köy sıvası',
      [
        side.at(a, lowest(a), o),
        side.at(b, lowest(b), o),
        side.at(b, highest(b), o),
        side.at(a, highest(a), o),
      ],
      dye('Köy sıvası', tint),
      {
        out: side.n,
        grain: side.way,
        fade: 1,
        dim: (p) => own * (p[2] > (lowest(a) + highest(a)) / 2 ? 0.8 : 1.04),
        dirt: (p) => (p[2] > (lowest(a) + highest(a)) / 2 ? 0.85 : 0.45),
      },
    )
  }
}

// The wall along the road: white and grey blocks, moss at their foot, half a metre of poured concrete
// on top. At the corner with the pavilion two more courses stand on it, painted white: `high`.
function teras(k, { half: [U, V], top, high: more = 0 }) {
  const g = under(k),
    foot = low(g, U, V),
    w = top - k.z,
    CAP = more ? 66 : 48,
    sides = four(k, [-U, U, -V, V]),
    front = sides.front,
    old = paint(122, 116, 104)
  for (const [name, side] of Object.entries(sides)) {
    if (name !== 'front') {
      blocks(k, false, side, [0, side.long], [foot, w], paint(176, 178, 172))
      if (more) blocks(k, false, side, [0, side.long], [w, w + more], paint(214, 214, 208))
      continue
    }
    // Some blocks are white, others grey, and the mortar between them is dark.
    strip(k, side, [0, side.long], [foot, w - CAP], 0, paint(112, 110, 104))
    const course = (from, to, tone) => {
      for (let row = 0, h = from; h - 19 > to; row++, h -= 20)
        for (let c = row % 2 ? -20 : 0; c < side.long; c += 40.4) {
          const [a, b] = [Math.max(0, c), Math.min(side.long, c + 38.8)]
          if (b - a < 4) continue
          k.face(
            'Köy sıvası',
            [
              side.at(a, h - 18.6, 1.4),
              side.at(b, h - 18.6, 1.4),
              side.at(b, h, 1.4),
              side.at(a, h, 1.4),
            ],
            dye('Köy sıvası', tone(row, h)),
            { out: side.n, grain: side.way, fade: 1, dirt: 0.15 + 0.4 * k.rand() },
          )
        }
    }
    course(w - CAP - 1, foot + 10, (row, h) => {
      const t = k.rand(),
        // Earth and moss climb up from the foot, rain runs down from the cap.
        wet = Math.max(0, 1 - (h - foot - 34) / 62),
        dark = row < 4 ? 0.34 - 0.07 * row : 0,
        plain =
          t < 0.5
            ? paint(222, 224, 222)
            : t < 0.84
              ? paint(190, 192, 190)
              : t < 0.95
                ? paint(160, 162, 160)
                : paint(206, 200, 176)
      return mix(
        mix(plain, paint(112, 110, 104), dark * (0.5 + 0.9 * k.rand())),
        mix(MOSS, paint(112, 100, 84), k.rand()),
        clamp(wet * (0.55 + 0.5 * k.rand()), 0, 0.85),
      )
    })
    cap(k, side, [0, side.long], [() => w - CAP, () => w], old, 1.2)
    if (!more) continue
    strip(k, side, [0, side.long], [w, w + more], 0, paint(188, 186, 178))
    course(w + more - 1, w - 2, () => shade(paint(234, 232, 224), 0.9 + 0.12 * k.rand()))
  }
  slab(
    k,
    [-U, U, -V, V + 2],
    [w + more - 3, w + more],
    more ? paint(206, 204, 196) : shade(old, 1.1),
    0.6,
  )
  // Water ran down from the joints and the cap.
  for (let n = 0; n < 8; n++) {
    const s = 2 * U * k.rand(),
      a = w - CAP - 20 * k.rand()
    k.face(
      'Renk',
      [
        front.at(s, a, 1.8),
        front.at(s + 5 + 8 * k.rand(), a, 1.8),
        front.at(s + 4, a - 50 - 90 * k.rand(), 1.8),
      ],
      paint(138, 138, 130),
      { out: front.n, fade: 1 },
    )
  }
  // Every few metres a blue pipe lets the water out.
  for (const s of [U * 0.7 + 60 * k.rand()]) {
    const [u, v] = front.at(s, 0, 2),
      h = g(u, v) + 34 + 12 * k.rand()
    k.turn(
      'Renk',
      [u, v - 4, h],
      [
        [6.5, 0],
        [6.5, 7],
        [5.2, 7],
        [4.6, 1],
        [0, 1],
      ],
      (ring) => (ring < 3 ? paint(34, 66, 168) : paint(18, 22, 44)),
      { axis: [0, 1, 0], around: 10, fade: 1 },
    )
  }
  weeds(k, g, U, V, 1, 9)
  for (let n = 0; n < 7; n++) {
    const u = U * (2 * k.rand() - 1)
    curtain(
      k,
      [u, V + 3, g(u, V) + 2 + 12 * k.rand() ** 2],
      [0, 1],
      40 + 22 * k.rand(),
      30 + 26 * k.rand(),
      k.rand() < 0.4 ? CELLS.sarmaşık : CELLS.eğrelti,
      shade(k.rand() < 0.3 ? DRY : LEAF, 0.7 + 0.35 * k.rand()),
    )
  }
}
// River stones along the road below a cap of concrete. A dense shrub with small leaves and red
// berries grows over it, `ivy` says how much of the piece it hides.
function yol(k, { half: [U, V], top: [from, to], ivy = 0 }) {
  const g = under(k),
    side = k.side([-U, V], [U, V], [0, 1]),
    level = (u) => from + ((to - from) * (u + U)) / (2 * U) - k.z,
    of = (s) => level(s - U),
    CAP = 46,
    old = paint(132, 124, 110),
    foot = (s) => g(s - U, V) - 22
  river(k, false, side, [0, 2 * U], foot, (s) => of(s) - CAP, {
    size: 30,
    tall: 1.16,
    mortar: paint(184, 178, 162),
    moss: 0.16,
  })
  cap(k, side, [0, 2 * U], [(s) => of(s) - CAP, of], old, 1.5)
  const box = (pts, out) =>
    k.face('Köy sıvası', pts, dye('Köy sıvası', old), { out, fade: 1, dirt: 0.8, dim: 0.9 })
  box(
    [
      [-U, V + 1.5, level(-U)],
      [U, V + 1.5, level(U)],
      [U, -V, level(U)],
      [-U, -V, level(-U)],
    ],
    [0, 0, 1],
  )
  for (const s of [-1, 1])
    box(
      [
        [s * U, -V, g(s * U, -V) - 20],
        [s * U, V, g(s * U, V) - 20],
        [s * U, V, level(s * U)],
        [s * U, -V, level(s * U)],
      ],
      [s, 0, 0],
    )
  box(
    [
      [-U, -V, g(-U, -V) - 20],
      [U, -V, g(U, -V) - 20],
      [U, -V, level(U)],
      [-U, -V, level(-U)],
    ],
    [0, -1, 0],
  )
  weeds(k, g, U, V, 1, Math.round(U / 14))
  // It starts behind the wall, leans over the cap and hangs down nearly to the road.
  const from2 = U - 2 * U * ivy
  for (let n = 0; n < (2 * U * ivy) / 1.5; n++) {
    const u = from2 + (U - from2) * k.rand(),
      thick = clamp((u - from2) / 60 + 0.3, 0.3, 1),
      t = k.rand(),
      drop = Math.max(40, level(u) - g(u, V)),
      w = level(u) + 26 * thick - t * (drop + 6),
      out = V + 4 + 46 * thick * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) * (0.6 + 0.5 * k.rand())
    curtain(
      k,
      [u, out - 12, w - 30],
      [0, 1],
      44 + 26 * k.rand(),
      42 + 24 * k.rand(),
      k.rand() < 0.66 ? CELLS.sarmaşık : CELLS['çay yan'],
      shade(
        k.rand() < 0.16 ? [132, 104, 74] : [92, 106, 66],
        (0.95 - 0.42 * t) * (0.8 + 0.4 * k.rand()),
      ),
    )
    if (n % 3 === 0)
      k.tuft(
        [u, V * (1 - 2.2 * k.rand()), level(u) - 12],
        58,
        30 + 30 * thick * k.rand(),
        k.rand() < 0.5 ? CELLS.sarmaşık : CELLS.çay,
        shade([104, 116, 70], 0.74 + 0.4 * k.rand()),
        2,
      )
    if (n % 5 < 2) {
      const [x, y] = [u + 14 * (k.rand() - 0.5), out + 7 + 5 * k.rand()]
      k.face(
        'Kabuk',
        [
          [x - 1.4, y, w - 1.4],
          [x + 1.4, y, w - 1.4],
          [x + 1.4, y, w + 1.4],
          [x - 1.4, y, w + 1.4],
        ],
        bark(k.rand() < 0.6 ? paint(196, 82, 46) : paint(150, 60, 44)),
        { out: [0, 1, 0], fade: 1 },
      )
    }
  }
}
// The wall above the drive: the same stones without a cap, grass and moss hang down over its edge.
function rampa(k, { half: [U, V], top: [from, to] }) {
  const g = under(k),
    level = (u) => from + ((to - from) * (u + U)) / (2 * U) - k.z,
    foot = (v) => (s) => Math.min(g(s - U, v), g(s - U, v + Math.sign(v) * 30)) - 24,
    side = k.side([-U, V], [U, V], [0, 1]),
    dark = dye('Köy sıvası', paint(118, 114, 104))
  river(k, false, side, [0, 2 * U], foot(V), (s) => level(s - U) - 3, {
    size: 35,
    tall: 1.1,
    moss: 0.34,
  })
  for (const s of [-1, 1])
    k.face(
      'Köy sıvası',
      [
        [s * U, -V, foot(-V)(s * U + U)],
        [s * U, V, foot(V)(s * U + U)],
        [s * U, V, level(s * U)],
        [s * U, -V, level(s * U)],
      ],
      dark,
      { out: [s, 0, 0], fade: 1, dirt: 0.7 },
    )
  k.patches(
    'Köy sıvası',
    [
      [-U, V, level(-U)],
      [U, V, level(U)],
      [U, -V, level(U) + 3],
      [-U, -V, level(-U) + 3],
    ],
    dye('Köy sıvası', MOSS),
    { out: [0, 0, 1], fade: 1, dirt: 0.9 },
    160,
  )
  for (let n = 0; n < U / 2.6; n++) {
    const u = U * (2 * k.rand() - 1),
      over = k.rand() < 0.42,
      tint = mix([118, 138, 66], [168, 146, 92], k.rand() ** 1.6)
    if (over)
      curtain(
        k,
        [u, V + 1, level(u) - 26 - 20 * k.rand()],
        [0, 1],
        38 + 24 * k.rand(),
        32 + 22 * k.rand(),
        k.rand() < 0.5 ? CELLS.ot : CELLS.sarmaşık,
        shade(tint, 0.7 + 0.3 * k.rand()),
      )
    else
      k.tuft(
        [u, V * (1 - 1.9 * k.rand()), level(u) - 3],
        42 + 20 * k.rand(),
        13 + 17 * k.rand(),
        k.rand() < 0.8 ? CELLS.ot : CELLS.yaban,
        shade(tint, 0.84 + 0.26 * k.rand()),
        2,
      )
  }
  weeds(k, g, U, V, 1, Math.round(U / 9))
}
// A few courses of old blocks hold the bed before the house, each row ends a little farther back.
function set(k, { half: [U, V], top: [from, to] }) {
  const g = under(k),
    foot = low(g, U, V),
    top = (u) => from + (to - from) * clamp(Math.floor((u + U) / 80) / 5, 0, 1) - k.z,
    tint = paint(150, 146, 134)
  for (const side of Object.values(four(k, [-U, U, -V, V])))
    for (let s = 0; s < side.long - 1; s += side.long > 50 ? 80 : 50) {
      const end = Math.min(side.long, s + (side.long > 50 ? 80 : 50))
      blocks(k, false, side, [s, end], [foot, top(side.at((s + end) / 2, 0, -1)[0])], tint, {
        dirt: 0.75,
      })
    }
  for (let u = -U; u < U - 1; u += 80)
    k.box(
      'Köy sıvası',
      [u, Math.min(U, u + 80)],
      [-V, V],
      [foot, top(u + 2) + 1],
      dye('Köy sıvası', tint),
      {
        skip: 'cde',
        fade: 1,
        dirt: 0.9,
      },
    )
  for (let n = 0; n < 20; n++) {
    const u = U * (2 * k.rand() - 1)
    k.tuft(
      [u, V * (2 * k.rand() - 1), top(u) - 3],
      44,
      16 + 16 * k.rand(),
      k.rand() < 0.5 ? CELLS.ot : CELLS.yaban,
      mix([120, 138, 72], DRY, k.rand()),
      2,
    )
  }
}

// A green fence of steel wire on three posts.
function cit(k, { half: [U] }) {
  const green = paint(44, 84, 66),
    g = under(k)(0, 0)
  for (const way of [1, -1])
    mesh(k, k.side([-U, 0], [U, 0], [0, way]), [0, 2 * U], [g + 4, g + 128], [6, 20], green, 0.9)
  for (const u of [-U + 3, 0, U - 3])
    k.box('Renk', [u - 3, u + 3], [-3, 3], [g - 30, g + 136], paint(36, 70, 56), { skip: 'e', fade: 1 })
}

// The pavilion on its corner: square posts gone grey, braces, double beams, rafters and laths under
// corrugated sheet metal, a flag that somebody hung between the pegs of a washing line.
function cardak(k, { half: [U, V] }) {
  const EAVE = 250,
    PITCH = 0.42,
    [X, Y] = [U - 10, V - 10],
    [EU, EV] = [U + 55, V + 55],
    TOP = EAVE + 16,
    beam = (p, q, half, tint) => k.bar(p, q, half, tint, 'Renk', { fade: 1 }),
    posts = [-X, 0, X].flatMap((u) => [-Y, Y].map((v) => [u, v]))
  slab(k, [-U, U, -V, V], [-90, 6], CONCRETE, 0.4)
  for (const [u, v] of posts) {
    beam([u, v, 0], [u, v, EAVE - 8], 7, shade(GREYED, 0.9 + 0.2 * k.rand()))
    for (const way of u ? [-Math.sign(u)] : [-1, 1])
      beam([u, v, EAVE - 78], [u + way * 66, v, EAVE - 8], [3, 5], shade(GREYED, 0.86))
    if (u) beam([u, v, EAVE - 78], [u, v - Math.sign(v) * 66, EAVE - 8], [3, 5], shade(GREYED, 0.82))
  }
  for (const v of [-Y, Y]) {
    beam([-EU + 12, v, EAVE - 2], [EU - 12, v, EAVE - 2], [5, 7], shade(BROWN, 1.14))
    beam([-X, v, EAVE - 17], [X, v, EAVE - 17], [3, 6], GREYED)
  }
  for (const u of [-X, 0, X])
    beam([u, -EV + 12, EAVE + 9], [u, EV - 12, EAVE + 9], [5, 5], shade(BROWN, u ? 1.1 : 0.9))
  // Rafters from all four sides run up to the hips, laths across them carry the sheets.
  const rise = (d) => TOP - 7 + d * PITCH
  for (let t = -4; t <= 4; t++) {
    const [u, v] = [t * 58, t * 56]
    for (const s of [-1, 1]) {
      const d = Math.min(EV, EU - Math.abs(u)),
        e = EV - Math.abs(v)
      if (d > 20) beam([u, s * (EV - 4), rise(0) - 6], [u, s * (EV - d), rise(d) - 6], [3, 5], BROWN)
      if (e > 20)
        beam([s * (EU - 4), v, rise(0) - 6], [s * (EU - e), v, rise(e) - 6], [3, 5], shade(BROWN, 0.92))
    }
  }
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      beam(
        [a * (EU - 4), b * (EV - 4), rise(0) - 9],
        [a * (EU - EV), 0, rise(EV) - 9],
        [3.4, 6],
        shade(BROWN, 0.86),
      )
  for (let d = 12; d < EV - 10; d += 46) {
    const [u, v, w] = [EU - d, EV - d, rise(d) + 1]
    for (const s of [-1, 1]) {
      beam([-u, s * v, w], [u, s * v, w], [3.6, 1.4], shade(BROWN, 1.16))
      beam([s * u, -v, w], [s * u, v, w], [3.6, 1.4], shade(BROWN, 1.08))
    }
  }
  beam([0, 0, EAVE + 12], [0, 0, rise(EV) - 12], 5, BROWN)
  const GREEN = paint(118, 146, 128),
    roof = (tint, lift, out, dim) => {
      const at = (u, v, w) => [u, v, w + lift],
        r = EU - EV,
        high = TOP + EV * PITCH
      for (const s of [-1, 1]) {
        k.patches(
          'Köy sacı',
          [at(-EU, s * EV, TOP), at(EU, s * EV, TOP), at(r, 0, high), at(-r, 0, high)],
          dye('Köy sacı', tint),
          { out: [0, s * out, 2 * out], grain: [1, 0, 0], fade: 1, dirt: 0.2, dim },
          300,
        )
        k.patches(
          'Köy sacı',
          [at(s * EU, -EV, TOP), at(s * EU, EV, TOP), at(s * r, 0, high)],
          dye('Köy sacı', tint),
          { out: [s * out, 0, 2 * out], grain: [0, 1, 0], fade: 1, dirt: 0.2, dim },
          300,
        )
      }
    }
  roof(GREEN, 2, 1, 1)
  // From below the sheets look pale, light falls through them.
  roof(paint(186, 190, 184), 0, -1, 1.25)
  const corner = [
    [-EU, -EV],
    [EU, -EV],
    [EU, EV],
    [-EU, EV],
  ]
  corner.forEach((a, n) => {
    const b = corner[(n + 1) % 4],
      side = k.side(a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
    // The edge of the corrugated metal: one sees its waves against the sky.
    for (let s = 0; s < side.long - 4; s += 15)
      k.face(
        'Renk',
        [
          side.at(s, TOP - 3, 2),
          side.at(Math.min(side.long, s + 15), TOP - 3, 2),
          side.at(Math.min(side.long, s + 11), TOP + 5, 2),
          side.at(s + 4, TOP + 5, 2),
        ],
        shade(GREEN, 0.62),
        { out: side.n, fade: 1 },
      )
  })
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      beam(
        [s * EU, t * EV, TOP + 4],
        [s * (EU - EV), 0, TOP + EV * PITCH + 4],
        [6, 2],
        shade(GREEN, 0.9),
      )
  // Toward the last houses: a rail, netting, the flag and the line with its pegs.
  const away = k.side([-X, -Y], [-X, Y], [-1, 0]),
    road = k.side([-X, Y], [X, Y], [0, 1]),
    drive = k.side([X, -Y], [X, Y], [1, 0]),
    yard = k.side([-X, -Y], [X, -Y], [0, -1]),
    wire = paint(70, 96, 82)
  for (const side of [away, road]) {
    k.slat(side, [0, side.long], [98, 117], [5, 9], GREYED, 'Renk', { fade: 1 })
    mesh(k, side, [0, side.long], [70, 152], [10, 20], wire, 0.4)
  }
  flag(k, away, [2 * Y - 100, 2 * Y - 60], [150, 234])
  for (let n = 0; n < 9; n++) {
    const s = 2 * Y - 108 - 21 * n
    k.slat(away, [s, s + 2.4], [196 - 3 * n, 204 - 3 * n], [0, 2], paint(40, 96, 180), 'Renk', {
      fade: 1,
    })
  }
  k.bar(away.at(0, 176, 1), away.at(2 * Y, 206, 1), 0.4, paint(60, 60, 60), 'Renk', { fade: 1 })
  // A small floodlight on the post at the corner.
  k.slat(away, [2 * Y + 6, 2 * Y + 18], [112, 122], [4, 14], paint(70, 74, 78), 'Renk', { fade: 1 })
  // Toward the drive a cream sheet with red edges keeps the wind out, grey boards below it.
  const cream = paint(234, 208, 148)
  for (const [side, [a, b], [c, d]] of [
    [drive, [64, 2 * Y - 8], [62, 226]],
    [road, [X + 8, 2 * X - 8], [118, 226]],
  ]) {
    const n = Math.round((b - a) / 42)
    for (let j = 0; j < n; j++)
      for (const o of [1, -1])
        k.face(
          'Renk',
          [
            side.at(a + ((b - a) * j) / n, c, o * 0.5),
            side.at(a + ((b - a) * (j + 1)) / n, c, o * 0.5),
            side.at(a + ((b - a) * (j + 1)) / n, d, o * 0.5),
            side.at(a + ((b - a) * j) / n, d, o * 0.5),
          ],
          cream,
          { out: shade(side.n, o), fade: 1, dim: 0.92 + 0.1 * (j % 2) },
        )
    for (const o of [1, -1])
      for (const w of [c, d])
        k.face(
          'Renk',
          [side.at(a, w - 2, o), side.at(b, w - 2, o), side.at(b, w + 2, o), side.at(a, w + 2, o)],
          paint(188, 58, 44),
          { out: shade(side.n, o), fade: 1 },
        )
  }
  for (let w = 8; w < 62; w += 18)
    k.slat(
      drive,
      [0, 2 * Y],
      [w, w + 17],
      [-2, 1],
      dye('Köy tahtası', shade(GREYED, 1.05)),
      'Köy tahtası',
      {
        fade: 1,
      },
    )
  k.slat(yard, [X + 20, 2 * X], [6, 70], [-2, 1], dye('Köy sıvası', PALE), 'Köy sıvası', { fade: 1 })
  // A table with two benches.
  const plank = dye('Köy tahtası', paint(150, 124, 100))
  k.box('Köy tahtası', [-70, 50], [-34, 34], [78, 83], plank, { fade: 1 })
  for (const v of [-62, 62])
    k.box('Köy tahtası', [-70, 50], [v - 14, v + 14], [44, 48], plank, { fade: 1 })
  for (const u of [-56, 36]) {
    for (const v of [-24, 24]) k.bar([u, v, 4], [u, v, 78], 3, BROWN, 'Renk')
    for (const v of [-62, 62]) k.bar([u, v, 4], [u, v, 44], 3, BROWN, 'Renk')
  }
}
// Red cloth with crescent and star, hung upright.
function flag(k, side, [s0, s1], [w0, w1]) {
  const red = paint(206, 24, 34),
    white = paint(240, 238, 236),
    wide = s1 - s0,
    at = (s, w, o) => side.at(s, w, o + 5 * Math.sin(((s - s0) / wide) * 5)),
    n = 5
  for (let j = 0; j < n; j++) {
    const [a, b] = [s0 + (wide * j) / n, s0 + (wide * (j + 1)) / n]
    for (const s of [1, -1])
      k.face(
        'Renk',
        [at(a, w0, s * 0.4), at(b, w0, s * 0.4), at(b, w1, s * 0.4), at(a, w1, s * 0.4)],
        red,
        {
          out: side.n.map((v) => v * s),
          fade: 1,
          dim: 0.9 + 0.16 * (j % 2),
        },
      )
  }
  const mid = [(s0 + s1) / 2, w1 - (w1 - w0) * 0.38],
    r = wide * 0.25,
    ring = Array.from({ length: 17 }, (_, j) => 0.55 + (j / 16) * (2 * Math.PI - 1.1)),
    outer = (q) => [mid[0] + r * Math.sin(q), mid[1] + r * Math.cos(q)],
    inner = (q) => [mid[0] + r * 0.8 * Math.sin(q), mid[1] + r * 0.22 + r * 0.8 * Math.cos(q)]
  for (let j = 1; j < ring.length; j++) {
    const [a, b] = [ring[j - 1], ring[j]].map((q) => q)
    k.face(
      'Renk',
      [outer(a), outer(b), inner(b), inner(a)].map(([s, w]) => at(s, w, 1.4)),
      white,
      { out: side.n, fade: 1 },
    )
  }
  const star = Array.from({ length: 10 }, (_, j) => {
    const q = (j / 10) * 2 * Math.PI,
      d = r * (j % 2 ? 0.16 : 0.4)
    return [mid[0] + d * Math.sin(q), mid[1] + r * 0.72 + d * Math.cos(q)]
  })
  for (let j = 0; j < 10; j += 2)
    k.face(
      'Renk',
      [[mid[0], mid[1] + r * 0.72], star[(j + 9) % 10], star[j], star[j + 1]].map(([s, w]) =>
        at(s, w, 1.4),
      ),
      white,
      { out: side.n, fade: 1 },
    )
}
// The pillar of a gate that was never hung, one still sees the boards it was poured in. An animal of
// red clay sits on it and looks down the road, rain has worn it away.
function heykelli(k, { half: [U] }) {
  const g = under(k)(0, 0),
    TOP = g + 160,
    CLAY = paint(126, 74, 58),
    tint = paint(150, 138, 124)
  for (const side of Object.values(four(k, [-U, U, -U, U]))) {
    const n = 4
    for (let j = 0; j < n; j++) {
      const [a, b] = [(side.long * j) / n, (side.long * (j + 1)) / n]
      k.face(
        'Köy sıvası',
        [side.at(a, g - 60), side.at(b, g - 60), side.at(b, TOP), side.at(a, TOP)],
        dye('Köy sıvası', tint),
        {
          out: side.n,
          grain: [0, 0, 1],
          fade: 1,
          dim: 0.86 + 0.24 * k.rand(),
          dirt: (p) => clamp(0.85 - (p[2] - g) / 300, 0.3, 0.85),
        },
      )
      if (j) strip(k, side, [a - 0.6, a + 0.6], [g, TOP], 0.5, shade(tint, 0.6))
    }
  }
  k.box('Köy sıvası', [-U, U], [-U, U], [TOP - 1, TOP], dye('Köy sıvası', shade(tint, 0.9)), {
    skip: 'abcde',
    fade: 1,
    dirt: 0.7,
  })
  // Haunches, chest, head, ears and paws, all of them round and rough.
  const lump = (at, rings, axis, around = 9) =>
    k.turn(
      'Renk',
      at,
      rings.map(([r, w]) => [r * 0.84, w * 0.72]),
      () => shade(CLAY, 0.6 + 0.62 * k.rand()),
      { axis, around, fade: 1 },
    )
  lump(
    [3, 4, TOP],
    [
      [17, 0],
      [21, 10],
      [19, 24],
      [14, 38],
      [9, 46],
      [0, 50],
    ],
    [0, 0, 1],
  )
  lump(
    [1, -4, TOP + 31],
    [
      [0, -12],
      [10, -8],
      [13, 0],
      [12, 8],
      [7, 16],
      [5, 22],
      [0, 24],
    ],
    [0.3, 0.9, 0.3],
  )
  for (const s of [-1, 1]) {
    lump(
      [s * 6, 2, TOP + 38],
      [
        [4, 0],
        [3, 6],
        [0, 11],
      ],
      [s * 0.3, 0, 0.95],
      5,
    )
    lump(
      [s * 8, 12, TOP],
      [
        [6, 0],
        [5, 14],
        [6, 30],
        [0, 34],
      ],
      [0, -0.2, 0.98],
      6,
    )
  }
}
// A boulder: a rough ball with flat sides, each in its own light.
function rock(k, [u, v, w], [a, b, c], tint) {
  const rings = [
      [0, 1],
      [0.62, 0.74],
      [1, 0.1],
      [0.84, -0.6],
    ],
    n = 7,
    turn = 6.3 * k.rand(),
    net = rings.map(([r, h]) =>
      Array.from({ length: n }, (_, j) => {
        const q = turn + (j / n) * 2 * Math.PI + 0.3 * (k.rand() - 0.5),
          f = r * (0.84 + 0.3 * k.rand())
        return [u + a * f * Math.cos(q), v + b * f * Math.sin(q), w + c * h * (0.9 + 0.2 * k.rand())]
      }),
    )
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < n; j++) {
      const m = (j + 1) % n,
        pts =
          i === 1
            ? [net[0][0], net[1][j], net[1][m]]
            : [net[i - 1][j], net[i][j], net[i][m], net[i - 1][m]],
        mid = pts.reduce((s, p) => s.map((x, z) => x + p[z] / pts.length), [0, 0, 0])
      k.face('Renk', pts, tint, {
        out: [(mid[0] - u) / a, (mid[1] - v) / b, (mid[2] - w) / c],
        fade: 30,
        dim: 0.8 + 0.34 * k.rand(),
      })
    }
}
// Boulders in a row from the pillar down to the road, flat slabs on top of them.
function taslar(k, { half: [U, V] }) {
  const g = under(k),
    grey = [paint(132, 134, 142), paint(150, 142, 128), paint(120, 124, 132), paint(160, 150, 130)]
  for (let n = 0; n < 9; n++) {
    const t = (n + 0.5) / 9,
      u = -U + 2 * U * t,
      v = V * 0.5 * Math.sin(n * 2.3),
      size = 26 + 17 * (n % 3 === 2 ? 1 : 0.5) * (0.7 + 0.6 * k.rand())
    rock(k, [u, v, g(u, v) + size * 0.3], [size, size * 0.8, size * 0.72], grey[n % 4])
    if (n % 2)
      rock(
        k,
        [u + 8, v - 6, g(u, v) + size * 1.02],
        [size * 0.78, size * 0.6, size * 0.22],
        grey[(n + 1) % 4],
      )
  }
  weeds(k, g, U, -V * 0.6, -1, 14)
  weeds(k, g, U, V * 0.6, 1, 12)
}
// A shrub whose young leaves are yellow: upright sprays, the lower ones green.
function altuni(k, { high }) {
  const g = under(k)(0, 0),
    r = high * 0.34
  for (let n = 0; n < 9; n++) {
    const q = n * 2.4
    limb(
      k,
      [
        [3 * Math.cos(q), 3 * Math.sin(q), g - 6],
        [r * 0.4 * Math.cos(q), r * 0.4 * Math.sin(q), g + high * 0.5],
        [r * 0.8 * Math.cos(q), r * 0.8 * Math.sin(q), g + high * (0.74 + 0.2 * k.rand())],
      ],
      [1.8, 0.8],
      TWIG,
    )
  }
  const leaves = [CELLS.çay, CELLS['çay yan']]
  round(k, [0, 0, g + high * 0.34], [r * 1.15, high * 0.3], 46, 38, leaves, [128, 142, 66])
  for (let n = 0; n < 7; n++) {
    const q = n * 2.4,
      far = n ? r * 0.66 : 0
    round(
      k,
      [far * Math.cos(q), far * Math.sin(q), g + high * (n ? 0.6 + 0.16 * k.rand() : 0.84)],
      [r * 0.42, high * 0.17],
      15,
      32,
      leaves,
      [250, 222, 92],
    )
  }
}

// Branches as the photo shows them. Places are pixels of it, seen from `from` on the plan: across to
// the right, then down, `scale` centimetres each, counted from the foot of the trunk.
function drawn(k, { from, foot, scale, material }, branches, tint) {
  const [dx, dy] = [k.at[0] - from[0], k.at[1] - from[1]],
    long = Math.hypot(dx, dy),
    g = under(k)(0, 0),
    // Right of whoever looks there, and away from them.
    [rx, ry, ax, ay] = [-dy / long, dx / long, dx / long, dy / long]
  for (const [points, [r0, r1], deep] of branches) {
    const places = points.map(([x, y], n) => {
      const s = (x - foot[0]) * scale,
        d = deep * (n / (points.length - 1)) ** 1.2
      return [rx * s + ax * d, ry * s + ay * d, g + (foot[1] - y) * scale - (y === foot[1] ? 24 : 0)]
    })
    limb(k, places, [r0, r1], tint, material)
    // Short spurs along it.
    for (let n = 1; n < places.length; n++)
      for (const t of [0.35, 0.8]) {
        const p = places[n - 1].map((v, i) => v + (places[n][i] - v) * t),
          q = 6.3 * k.rand(),
          far = 7 + 12 * k.rand()
        if (r0 < 5 || n > 2)
          twig(
            k,
            p,
            [p[0] + far * Math.cos(q), p[1] + far * Math.sin(q), p[2] + far * (0.3 + 0.8 * k.rand())],
            0.6,
            shade(tint, 0.9),
            material,
          )
      }
  }
}
const PHOTO = [-32427, -22686],
  // A persimmon that is cut back every winter, and an old vine that fell over its post.
  hurma = (k) =>
    drawn(
      k,
      { from: PHOTO, foot: [650, 870], scale: 0.65, material: 'Kabuk' },
      [
        [
          [
            [650, 870],
            [636, 700],
            [640, 655],
          ],
          [8, 7],
          0,
        ],
        [
          [
            [640, 655],
            [600, 560],
            [607, 430],
            [640, 300],
            [615, 240],
            [592, 165],
          ],
          [6, 1.2],
          -50,
        ],
        [
          [
            [640, 655],
            [690, 560],
            [740, 520],
            [790, 465],
            [870, 440],
            [925, 436],
            [975, 428],
          ],
          [5.4, 1],
          40,
        ],
        [
          [
            [690, 560],
            [650, 470],
            [660, 380],
            [720, 345],
            [738, 235],
          ],
          [3.6, 1],
          90,
        ],
        [
          [
            [600, 560],
            [560, 470],
            [520, 400],
            [480, 335],
          ],
          [3.4, 1],
          -90,
        ],
        [
          [
            [607, 430],
            [570, 330],
            [548, 240],
          ],
          [2.8, 0.9],
          60,
        ],
        [
          [
            [640, 300],
            [690, 250],
            [722, 200],
          ],
          [2.2, 0.8],
          -60,
        ],
        [
          [
            [790, 465],
            [815, 400],
            [808, 310],
          ],
          [2.4, 0.8],
          20,
        ],
        [
          [
            [870, 440],
            [900, 380],
            [915, 330],
          ],
          [2, 0.8],
          90,
        ],
        [
          [
            [636, 700],
            [690, 665],
            [750, 676],
          ],
          [3, 1],
          -40,
        ],
        [
          [
            [600, 560],
            [540, 530],
            [495, 505],
          ],
          [2.6, 0.8],
          50,
        ],
        [
          [
            [690, 560],
            [712, 590],
            [730, 612],
          ],
          [2.2, 0.8],
          -30,
        ],
        [
          [
            [650, 470],
            [590, 450],
            [536, 430],
          ],
          [2.2, 0.8],
          120,
        ],
        [
          [
            [740, 520],
            [790, 500],
            [820, 520],
          ],
          [2, 0.8],
          -80,
        ],
        [
          [
            [640, 655],
            [560, 640],
            [500, 575],
          ],
          [2.6, 0.8],
          -110,
        ],
      ],
      bark(paint(104, 88, 76)),
    ),
  asma = (k) =>
    drawn(
      k,
      { from: PHOTO, foot: [720, 885], scale: 0.75 },
      [
        [
          [
            [720, 885],
            [760, 790],
            [800, 700],
            [822, 672],
          ],
          [5, 3.4],
          0,
        ],
        [
          [
            [822, 672],
            [870, 730],
            [872, 800],
            [892, 880],
          ],
          [3, 1],
          30,
        ],
        [
          [
            [800, 700],
            [770, 690],
            [778, 652],
            [820, 640],
            [852, 660],
          ],
          [2.6, 0.9],
          -30,
        ],
        [
          [
            [760, 790],
            [800, 770],
            [860, 782],
            [884, 850],
          ],
          [2.6, 0.9],
          40,
        ],
        [
          [
            [740, 838],
            [720, 790],
            [700, 870],
          ],
          [2.4, 0.9],
          -40,
        ],
        [
          [
            [800, 700],
            [840, 742],
            [820, 800],
          ],
          [2, 0.8],
          60,
        ],
        [
          [
            [822, 672],
            [850, 640],
            [840, 628],
          ],
          [1.8, 0.8],
          -10,
        ],
      ],
      paint(70, 60, 56),
    )

// The bed along the house: dead canes stuck into the ground, poles laid across them, a laurel between
// them, and one long pole that leans far out over the drive.
function bahce(k, { half: [U, V] }) {
  const g = under(k),
    wood = [paint(168, 148, 126), paint(132, 112, 96), paint(108, 92, 80), paint(150, 128, 106)]
  for (let n = 0; n < 92; n++) {
    const u = U * (2 * k.rand() - 1),
      v = V * (2 * k.rand() - 1),
      high = 90 + 170 * k.rand(),
      foot = [u, v, g(u, v) - 10]
    twig(
      k,
      foot,
      [u + 44 * (k.rand() - 0.5), v + 30 * (k.rand() - 0.5), g(u, v) + high],
      0.7 + 0.8 * k.rand(),
      shade(wood[n % 4], 0.8 + 0.3 * k.rand()),
    )
  }
  for (const [a, b, h0, h1] of [
    [-U, U, 92, 128],
    [-U * 0.4, U, 60, 150],
    [-U * 0.2, U * 1.06, 42, 84],
  ])
    stick(k, [a, V + 6, g(a, V) + h0], [b, V + 8, g(b, V) + h1], 3, shade(wood[2], 0.9))
  stick(
    k,
    [-U - 10, V + 10, g(-U, V) + 78],
    [U * 0.66, V + 250, g(U * 0.66, V) + 420],
    2.6,
    paint(92, 80, 70),
  )
  // Leaves stand in tiers on two stems, as on a loquat.
  const leaves = [CELLS.defne ?? CELLS.fındık, CELLS.kestane]
  for (const [u, high] of [
    [-U * 0.56, 330],
    [-U * 0.18, 390],
  ]) {
    limb(
      k,
      [
        [u, 0, g(u, 0) - 10],
        [u + 9, 4, g(u, 0) + high * 0.5],
        [u + 4, 8, g(u, 0) + high * 0.95],
      ],
      [3.4, 1.6],
      TWIG,
    )
    for (let n = 0; n < 6; n++)
      round(
        k,
        [u + 30 * Math.cos(n * 2.4), 22 * Math.sin(n * 2.4), g(u, 0) + high * (0.4 + 0.11 * n)],
        [34 - 2.4 * n, 27],
        13,
        46,
        leaves,
        [84, 112, 66],
      )
  }
  // What is left of a green net.
  for (const [u, w] of [
    [-U * 0.12, 150],
    [U * 0.62, 318],
  ])
    k.face(
      'Renk',
      [
        [u, V + 12, g(u, V) + w],
        [u + 26, V + 13, g(u, V) + w + 9],
        [u + 15, V + 12, g(u, V) + w - 44],
        [u + 3, V + 14, g(u, V) + w - 60],
      ],
      paint(52, 128, 92),
      { out: [0, 1, 0], fade: 1 },
    )
  for (let n = 0; n < 18; n++) {
    const [u, v] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 0.6)]
    k.tuft(
      [u, v, g(u, v) - 4],
      60,
      34 + 34 * k.rand(),
      k.rand() < 0.5 ? CELLS.yaban : CELLS.çay,
      mix([116, 134, 74], DRY, 0.6 * k.rand()),
      2,
    )
  }
}
// Steel mesh as it is laid into concrete, set upright on posts for beans and kiwis.
function ag(k, { half: [U, V] }) {
  const g = under(k),
    side = k.side([U, V], [-U, V], [0, -1]),
    base = Math.min(g(-U, 0), g(U, 0)),
    rust = paint(150, 138, 126)
  mesh(k, side, [0, 2 * U], [base + 8, base + 380], [15, 30], rust, 0.5)
  for (const u of [-U, -U / 3, U / 3, U])
    stick(k, [u, 0, g(u, 0) - 20], [u + 8, 2, base + 392], 3.4, shade(rust, 0.9))
  for (let n = 0; n < 24; n++) {
    const u = U * (2 * k.rand() - 1),
      h = 300 * k.rand()
    limb(
      k,
      [
        [u, 3, base + h * 0.3],
        [u + 30 * (k.rand() - 0.5), 5, base + h * 0.7],
        [u + 60 * (k.rand() - 0.5), 4, base + h + 40],
      ],
      [1.2, 0.6],
      n % 3 ? paint(150, 130, 110) : TWIG,
    )
    if (n % 4 === 0)
      round(k, [u, 6, base + h + 30], [16, 18], 6, 22, [CELLS.çay, CELLS['çay yan']], [176, 190, 74])
  }
}
// A thin bare tree at the mouth of the drive, tied to a stick.
function fidan(k) {
  const g = under(k)(0, 0),
    bark = paint(142, 128, 116),
    at = [
      [4, 0, g - 14],
      [1, 2, g + 70],
      [-3, 1, g + 150],
      [-14, -3, g + 208],
      [-20, -4, g + 290],
      [-19, -2, g + 352],
    ]
  limb(k, at, [3, 1.5], bark)
  stick(k, [-22, -2, g + 196], [-20, 0, g + 372], 2.2, shade(bark, 0.72))
  for (const [j, t, u, v, w] of [
    [2, 0.9, 34, 12, 26],
    [1, 0.6, 26, -18, 30],
    [3, 0.5, -26, 16, 34],
    [4, 0.4, 20, 14, 28],
    [4, 0.8, -18, -12, 24],
    [3, 0.1, 30, -6, 12],
  ]) {
    const p = at[j].map((c, i) => c + (at[j + 1][i] - c) * t)
    limb(
      k,
      [p, [p[0] + u * 0.6, p[1] + v * 0.6, p[2] + w * 0.5], [p[0] + u, p[1] + v, p[2] + w]],
      [1, 0.5],
      bark,
    )
  }
  for (let n = 0; n < 9; n++) {
    const q = 2.4 * n
    k.tuft(
      [22 * Math.cos(q), 22 * Math.sin(q), under(k)(22 * Math.cos(q), 22 * Math.sin(q)) - 3],
      44,
      22 + 18 * k.rand(),
      n % 2 ? CELLS.ot : CELLS.yaban,
      shade(LEAF, 0.9 + 0.3 * k.rand()),
      2,
    )
  }
}
// A Japanese cedar above the bend: a bare straight trunk, its branches in heavy yellowish sprays.
const sugi = (k, { high }) =>
  spruce(k, {
    high,
    from: high * 0.16,
    wide: high * 0.27,
    n: 190,
    tint: [176, 172, 92],
    trunk: 14,
    form: 0.8,
  })

export const YARD = {
  'teras duvarı': teras,
  'yol duvarı': yol,
  'rampa duvarı': rampa,
  'briket set': set,
  'yeşil çit': cit,
  çardak: cardak,
  'heykelli direk': heykelli,
  'iri taşlar': taslar,
  'altuni çalı': altuni,
  'budanmış hurma': hurma,
  'kuru asma': asma,
  'bahçe sırıkları': bahce,
  'bahçe ağı': ag,
  'kazıklı fidan': fidan,
  sugi,
}
