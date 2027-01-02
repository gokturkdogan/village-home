// What stands along the way from İnce to our hill, after the photos: the wall of dark field stones
// with the graves behind it, the old ropeway and the mast of the new one, a box clad with marble, the
// shack with the meters, bare alders, logs, bundles of sticks, and the rhododendrons that hang over
// the banks. Their places stand in src/tepe.ts.
import { onRoad } from '../src/koy.ts'
import { cross, paint, unit } from './avlu-sekil.mjs'
import { stick, under } from './ince-esya.mjs'
import { GREY, blocks, hollow, strip } from './ince-ortak.mjs'
import { THINGS as DESCENT, card, round } from './inis-esya.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { IRON, dye, evening, shade } from './koy-sekil.mjs'
import { curtain, heap } from './yamac-esya.mjs'
import { CONCRETE } from './yamac-ortak.mjs'

const BARK = paint(126, 112, 98),
  WOOD = paint(150, 128, 104),
  RUST = paint(104, 66, 48),
  GREEN = paint(38, 84, 62),
  MOSS = paint(104, 116, 62),
  LAUREL = [104, 124, 84],
  // Basalt from the river, the mortar around it nearly white.
  STONES = [
    [86, 94, 100],
    [104, 108, 108],
    [72, 80, 86],
    [118, 110, 98],
    [94, 100, 96],
  ].map((c) => paint(...c)),
  MORTAR = paint(178, 173, 158)
// The side of a wall on which the road lies.
const toRoad = (k) =>
  onRoad(...k.world([0, -70, 0]).slice(0, 2)) < onRoad(...k.world([0, 70, 0]).slice(0, 2)) ? -1 : 1

function mozaik(k, { half: [U, V], top: [from, to], look }) {
  const g = under(k),
    level = (u) => from + ((to - from) * (u + U)) / (2 * U) - k.z,
    foot = (u) => Math.min(g(u, -V), g(u, V)) - 24,
    tint = dye('Köy sıvası', MORTAR),
    n = Math.max(1, Math.round((2 * U) / 90)),
    way = toRoad(k)
  for (let j = 0; j < n; j++) {
    const [a, b] = [j, j + 1].map((m) => -U + (2 * U * m) / n)
    for (const s of [-1, 1])
      k.face(
        'Köy sıvası',
        [
          [a, s * V, foot(a)],
          [b, s * V, foot(b)],
          [b, s * V, level(b)],
          [a, s * V, level(a)],
        ],
        tint,
        { out: [0, s, 0], fade: 1, dirt: (p) => (p[2] > level(p[0]) - 30 ? 0.35 : 0.5), dim: 0.94 },
      )
    k.face(
      'Köy sıvası',
      [
        [a, -V - 3, level(a)],
        [b, -V - 3, level(b)],
        [b, V + 3, level(b)],
        [a, V + 3, level(a)],
      ],
      shade(tint, 0.9),
      { out: [0, 0, 1], fade: 1, dirt: 0.75 },
    )
  }
  for (const s of [-1, 1])
    k.face(
      'Köy sıvası',
      [
        [s * U, -V, foot(s * U)],
        [s * U, V, foot(s * U)],
        [s * U, V, level(s * U)],
        [s * U, -V, level(s * U)],
      ],
      tint,
      { out: [s, 0, 0], fade: 1, dirt: 0.5 },
    )
  // Stones of all sizes, each a little nearer to the eye than its mortar, lighter on top.
  const stone = (u, w, rx, ry) => {
    const turn = k.rand() * 0.8 - 0.4,
      corners = 6 + Math.floor(3 * k.rand()),
      // The short arm beside the brick house is of pale stones.
      colour = look ? paint(196, 184, 162) : STONES[Math.floor(k.rand() * STONES.length)],
      k0 = 0.78 + 0.42 * k.rand()
    k.face(
      'Renk',
      Array.from({ length: corners }, (_, j) => {
        const q = ((j + 0.5 * k.rand()) / corners) * 2 * Math.PI,
          r = 0.84 + 0.2 * k.rand(),
          [x, y] = [rx * r * Math.cos(q), ry * r * Math.sin(q)]
        return [
          u + x * Math.cos(turn) - y * Math.sin(turn),
          way * (V + 2.5),
          w + x * Math.sin(turn) + y * Math.cos(turn),
        ]
      }),
      colour,
      { out: [0, way, 0], fade: 1, dim: (p) => k0 * (0.86 + (0.22 * (p[2] - w)) / ry) },
    )
  }
  for (let row = 0; row < 11; row++)
    for (let u = -U + 17 + (row % 2) * 14; u < U - 12; u += 30) {
      const x = u + 7 * (k.rand() - 0.5),
        w = level(x) - 15 - row * 23.5 + 5 * (k.rand() - 0.5)
      if (w > g(x, way * V) - 6) stone(x, w, 13 + 3 * k.rand(), 9.8 + 2.2 * k.rand())
    }
  // Brown grass at its foot.
  for (let u = -U + 20; u < U; u += 46)
    k.tuft(
      [u + 20 * k.rand(), way * (V + 16), g(u, way * (V + 16)) - 4],
      52,
      24 + 16 * k.rand(),
      k.rand() < 0.5 ? CELLS.ot : CELLS.yaban,
      k.rand() < 0.5 ? [176, 140, 96] : [132, 146, 88],
      2,
    )
}
// A grave between blocks: soil and dry grass in it, a stone at its head, one with a plate of marble.
function mezar(k, { half: [U, V], paint: marble }) {
  const g = under(k),
    low = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => g(a * U, b * V)))) - 20,
    top = Math.max(g(-U, 0), g(U, 0)) + 42,
    tint = marble ? paint(182, 192, 200) : paint(168, 168, 160),
    box = (a, b, c, colour) =>
      k.box('Köy sıvası', a, b, c, dye('Köy sıvası', colour), { skip: 'e', fade: 1, dirt: 0.45 })
  for (const s of [-1, 1]) {
    box([-U, U], [s * V - 9, s * V + 9], [low, top], tint)
    box([s * U - 9, s * U + 9], [-V + 9, V - 9], [low, top], tint)
  }
  if (marble) box([-U + 9, U - 9], [-V + 9, V - 9], [low, top - 6], paint(150, 166, 178))
  else
    for (let j = 0; j < 9; j++)
      k.tuft(
        [(U - 26) * (2 * k.rand() - 1), (V - 24) * (2 * k.rand() - 1), top - 34],
        64,
        40 + 24 * k.rand(),
        CELLS.başak,
        [176, 142, 96],
        2,
      )
  box([U - 24, U - 12], [-30, 30], [top, top + 66], marble ? paint(96, 104, 112) : paint(190, 190, 184))
  if (marble) return
  // A rail of white pipes on the side of the road.
  for (const u of [-U, -U / 3, U / 3, U])
    k.bar([u, -V, top], [u, -V, top + 62], 2, paint(214, 214, 208), 'Renk', { fade: 1 })
  for (const w of [32, 62])
    k.bar([-U, -V, top + w], [U, -V, top + w], 2, paint(214, 214, 208), 'Renk', { fade: 1 })
}

// The old ropeway for tea: a pillar that leans, a rusty frame on it, and the hut of its winch.
function varangel(k, { half: [U] }) {
  const g = under(k),
    BLOCK = paint(132, 130, 122),
    box = [-30, U - 12, -78, 82],
    all = four(k, box),
    low = Math.min(g(box[0], 82), g(box[1], 82), g(box[0], -78)) - 24,
    top = g(80, 82) + 186,
    wall = (side, span, [w0, w1]) => blocks(k, false, side, span, [w0, w1], BLOCK, { dirt: 0.8 })
  for (const side of [all.back, all.left, all.right]) wall(side, [0, side.long], [low, top])
  const open = [44, all.front.long - 30, g(80, 82) - 4, top - 24]
  wall(all.front, [0, open[0]], [low, top])
  wall(all.front, [open[1], all.front.long], [low, top])
  wall(all.front, [open[0], open[1]], [open[3], top])
  hollow(k, false, all.front, open, BLOCK)
  // The roof: a slab black with rain, bent sheets and stones on top of it.
  k.box(
    'Köy sıvası',
    [box[0] - 16, box[1] + 16],
    [-94, 98],
    [top, top + 12],
    dye('Köy sıvası', paint(118, 116, 106)),
    {
      fade: 1,
      dirt: 1,
    },
  )
  k.box(
    'Köy sacı',
    [box[0] + 30, box[1] + 24],
    [-60, 104],
    [top + 13, top + 16],
    dye('Köy sacı', paint(96, 126, 158)),
    {
      fade: 1,
      dirt: 0.5,
    },
  )
  // The blue winch before its dark inside.
  const BLUE = paint(34, 92, 178),
    [s0, s1] = [box[0] + open[0] + 12, box[0] + open[1] - 12],
    floor = open[2] + 6
  for (const u of [s0, s1])
    for (const v of [66, 90]) k.bar([u, v, floor], [u, v, floor + 74], 3.2, BLUE, 'Renk', { fade: 1 })
  for (const v of [66, 90])
    for (const w of [24, 72])
      k.bar([s0, v, floor + w], [s1, v, floor + w], 3.2, BLUE, 'Renk', { fade: 1 })
  k.bar([s0, 78, floor + 50], [s1, 78, floor + 50], 9, IRON, 'Renk', { fade: 1 })
  // Its pillar and the frame for the wheel.
  const P = -U + 52,
    base = g(P, 0) - 30,
    lean1 = (w) => 0.13 * (w - base),
    ring = (w, r) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => [P + i * r - lean1(w), j * r, w]),
    [a, b] = [ring(base, 36), ring(base + 186, 30)]
  for (let j = 0; j < 4; j++) {
    const m = (j + 1) % 4
    k.face('Köy sıvası', [a[j], a[m], b[m], b[j]], dye('Köy sıvası', paint(146, 142, 130)), {
      out: [a[j][0] + a[m][0] - 2 * P, a[j][1] + a[m][1], 0],
      fade: 1,
      dirt: 0.85,
    })
  }
  k.face('Köy sıvası', b, dye('Köy sıvası', CONCRETE), { out: [0, 0, 1], fade: 1, dirt: 1 })
  const [c, d] = [ring(base + 184, 29), ring(base + 282, 29)]
  for (let j = 0; j < 4; j++) {
    const m = (j + 1) % 4
    k.bar(c[j], d[j], 3, RUST, 'Renk', { fade: 1 })
    k.bar(d[j], d[m], 3, RUST, 'Renk', { fade: 1 })
    k.bar(c[j], d[m], 1.8, RUST, 'Renk', { fade: 1 })
  }
  // A post behind it and loose cable from one to the other.
  stick(k, [-58, -52, g(-58, -52) - 20], [-66, -56, g(-58, -52) + 330], 9, WOOD)
  const sag = (p, q, n = 6) => {
    for (let j = 0, last = p; j < n; j++) {
      const t = (j + 1) / n,
        next = p.map((v, i) => v + (q[i] - v) * t - (i === 2 ? 110 * t * (1 - t) : 0))
      k.bar(last, next, 1.1, paint(70, 66, 62), 'Renk', { fade: 1 })
      last = next
    }
  }
  sag(d[0], [-64, -55, base + 310])
  sag([-64, -55, base + 310], [box[1] - 10, -70, top + 20])
  for (let j = 0; j < 7; j++)
    curtain(
      k,
      [P + 60 * (k.rand() - 0.5), 34, g(P, 30) - 4 + 46 * k.rand()],
      [0, 1],
      60,
      62,
      CELLS.sarmaşık,
      shade([104, 124, 72], 0.7 + 0.4 * k.rand()),
    )
}
// A chest of sheet metal with a sloping lid, painted pink.
function pembe(k, { half: [U, V] }) {
  const g = under(k)(0, 0),
    tint = paint(196, 74, 104),
    [lo, hi] = [g + 62, g + 86]
  for (const u of [-U + 8, U - 8])
    for (const v of [-V + 8, V - 8]) k.bar([u, v, g - 20], [u, v, g + 30], 3, IRON, 'Renk', { fade: 1 })
  k.box('Renk', [-U, U], [-V, V], [g + 26, lo], tint, { fade: 1 })
  k.face(
    'Renk',
    [
      [-U, V, lo],
      [U, V, lo],
      [U, -V, hi],
      [-U, -V, hi],
    ],
    shade(tint, 1.15),
    { out: [0, 1, 1], fade: 1 },
  )
  k.face(
    'Renk',
    [
      [-U, -V, lo],
      [U, -V, lo],
      [U, -V, hi],
      [-U, -V, hi],
    ],
    tint,
    { out: [0, -1, 0], fade: 1 },
  )
  for (const s of [-1, 1])
    k.face(
      'Renk',
      [
        [s * U, V, lo],
        [s * U, -V, lo],
        [s * U, -V, hi],
      ],
      tint,
      { out: [s, 0, 0], fade: 1 },
    )
}
// Laurel cut to a hedge above a low wall green with moss.
function taflanDuvari(k, { half: [U, V], high }) {
  const g = under(k),
    n = Math.round(U / 50),
    way = toRoad(k)
  for (let j = 0; j < n; j++) {
    const [a, b] = [-U + (2 * U * j) / n, -U + (2 * U * (j + 1)) / n],
      tint = dye('Kuru taş', j % 3 ? MOSS : paint(138, 134, 92))
    k.face(
      'Kuru taş',
      [
        [a, way * V, g(a, way * V) - 20],
        [b, way * V, g(b, way * V) - 20],
        [b, way * (V - 6), g(b, 0) + high],
        [a, way * (V - 6), g(a, 0) + high],
      ],
      tint,
      { out: [0, way, 0.1], fade: 1, dirt: 0.9 },
    )
    k.face(
      'Kuru taş',
      [
        [a, -V, g(a, 0) + high],
        [b, -V, g(b, 0) + high],
        [b, way * (V - 6), g(b, 0) + high],
        [a, way * (V - 6), g(a, 0) + high],
      ],
      tint,
      { out: [0, 0, 1], fade: 1, dirt: 1 },
    )
  }
  for (let u = -U + 30; u < U; u += 62)
    round(
      k,
      [u, -way * 4, g(u, 0) + high + 78 + 14 * k.rand()],
      [58, 72],
      20,
      86,
      [CELLS.çay, CELLS.çay, CELLS.sarmaşık],
      k.rand() < 0.14 ? [150, 92, 72] : LAUREL,
    )
}
// A blue hose comes out of the bank and goes back into it.
function hortum(k, { half: [U] }) {
  const g = under(k)
  let last
  for (let j = 0; j <= 10; j++) {
    const u = -U + (2 * U * j) / 10,
      next = [u, 6 * Math.sin(j), g(u, 0) + 46 * Math.sin((j / 10) * Math.PI) - 4]
    if (last) k.bar(last, next, 2.1, paint(70, 150, 196), 'Renk', { fade: 1 })
    last = next
  }
}
// Gravel tipped from a truck, blue grey, single stones around it.
function cakil(k, { half, high }) {
  const tint = (_, r) => shade(paint(124, 127, 132), 0.78 + 0.16 * r + 0.3 * k.rand())
  heap(k, half, high, tint, { ring: 9, around: 24, rough: 0.24, material: 'Çakıl' })
  const g = under(k)
  for (let j = 0; j < 46; j++) {
    const [q, r] = [6.3 * k.rand(), 0.62 + 0.46 * k.rand()],
      [u, v] = [half[0] * r * Math.cos(q), half[1] * r * Math.sin(q)],
      s = 3 + 4 * k.rand()
    k.box(
      'Renk',
      [u - s, u + s],
      [v - s, v + s * 0.7],
      [g(u, v) - 2, g(u, v) + s + Math.max(0, high * (1 - r * r) * 0.8)],
      tint(0, 1),
      {
        skip: 'e',
        fade: 1,
      },
    )
  }
}

// A branch with three sides: thin, so it needs no light of its own on each of them.
function twig(k, p, q, [r0, r1], tint) {
  const way = unit(q.map((v, i) => v - p[i])),
    side = unit(cross(way, Math.abs(way[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])),
    other = cross(way, side),
    part = k.shape.part('Renk'),
    sides = r0 < 1.3 ? 2 : 3,
    ids = [
      [p, r0],
      [q, r1],
    ].map(([at, r]) =>
      Array.from({ length: sides }, (_, n) => {
        const a = (n / sides) * 2 * Math.PI,
          ray = side.map((v, i) => v * Math.cos(a) + other[i] * Math.sin(a)),
          light = evening(k.way(ray), 200)
        return k.point(
          part,
          at.map((v, i) => v + ray[i] * r),
          [0, 0],
          tint.map((c, i) => c * light[i]),
        )
      }),
    )
  for (let n = 0; n < (sides === 2 ? 1 : 3); n++) {
    const m = (n + 1) % sides
    part.i.push(ids[0][n], ids[0][m], ids[1][m], ids[0][n], ids[1][m], ids[1][n])
  }
}
// An alder in winter: a straight trunk, limbs that rise all around it, fine rods at their ends. An
// old one is crooked and green with moss, a young one pale.
function ciplak(k, { high, look, paint: pale }) {
  const old = look === 'kuru taş',
    bark = pale ? paint(196, 192, 184) : old ? paint(96, 98, 62) : BARK,
    g = under(k)(0, 0),
    bend = (w) => (old ? 46 : 14) * Math.sin(w / (old ? 210 : 420)),
    at = (t) => [bend(t * high), 0.5 * bend(t * high + 90), g + t * high],
    thick = high / (old ? 48 : 74),
    steps = 6
  for (let j = 0; j < steps; j++) {
    const r = (t) => Math.max(1.4, thick * (1 - t) ** 0.8)
    twig(
      k,
      j ? at(j / steps) : [0, 0, g - 24],
      at((j + 1) / steps),
      [r(j / steps) * 1.1, r((j + 1) / steps)],
      bark,
    )
  }
  const limbs = Math.round(high / 62),
    low = old ? 0.3 : 0.34
  for (let j = 0; j < limbs; j++) {
    const t = low + ((1 - low) * (j + 0.4 * k.rand())) / limbs,
      q = j * 2.4 + 0.6 * k.rand(),
      long = high * (old ? 0.34 : 0.27) * (1.12 - t) * (0.8 + 0.4 * k.rand()),
      up = old ? 0.34 : 0.62 + 0.3 * t,
      from = at(t),
      dir = unit([Math.cos(q), Math.sin(q), up]),
      mid = from.map((v, i) => v + dir[i] * long * 0.55),
      tip = mid.map((v, i) => v + dir[i] * long * 0.5 + (i === 2 ? long * 0.12 : 0)),
      r = Math.max(1.5, thick * 0.42 * (1 - t) + 0.8)
    twig(k, from, mid, [r, r * 0.66], bark)
    twig(k, mid, tip, [r * 0.66, 0.9], bark)
    for (let m = 0; m < 6; m++) {
      const s = 0.25 + 0.14 * m,
        [a, b] = s < 0.55 ? [from, mid] : [mid, tip],
        f = s < 0.55 ? s / 0.55 : (s - 0.55) / 0.45,
        foot = a.map((v, i) => v + (b[i] - v) * Math.min(1, f)),
        p = q + (m % 2 ? 1 : -1) * (0.7 + 0.5 * k.rand()),
        far = long * (0.3 + 0.16 * k.rand()),
        end = [
          foot[0] + far * Math.cos(p),
          foot[1] + far * Math.sin(p),
          foot[2] + far * (0.35 + 0.6 * k.rand()),
        ]
      twig(k, foot, end, [1.2, 0.6], shade(bark, 0.94))
      for (const z of [-1, 1])
        twig(
          k,
          foot.map((v, i) => v + (end[i] - v) * 0.55),
          [
            end[0] + far * 0.4 * Math.cos(p + z),
            end[1] + far * 0.4 * Math.sin(p + z),
            end[2] + far * 0.2 * z,
          ],
          [0.9, 0.5],
          shade(bark, 0.9),
        )
    }
  }
}

// A rhododendron: crooked stems, dark stiff leaves in a dense crown that hangs down on one side.
function ormanGulu(k, { half: [U], high }) {
  const g = under(k)(0, 0)
  for (let n = 0; n < 5; n++) {
    const q = n * 1.26 + k.rand()
    twig(
      k,
      [6 * Math.cos(q), 6 * Math.sin(q), g - 14],
      [U * 1.1 * Math.cos(q), U * 1.1 * Math.sin(q), g + high * 0.62],
      [4.4, 2],
      BARK,
    )
  }
  round(
    k,
    [0, 0, g + high * 0.6],
    [Math.max(90, high * 0.46), high * 0.42],
    Math.round(40 + high / 12),
    high * 0.22 + 44,
    [CELLS.çay, CELLS.çay, CELLS.sarmaşık],
    k.rand() < 0.5 ? [92, 112, 78] : [112, 126, 86],
  )
}
// A box as high as a man, clad with white marble, a grey door in front, ivy climbs over it.
function mermer(k, { half: [U, V] }) {
  const g = under(k),
    low = Math.min(g(-U, -V), g(U, V)) - 20,
    top = g(0, V) + 138,
    WHITE = paint(206, 212, 218),
    all = four(k, [-U, U, -V, V])
  k.box('Köy sıvası', [-U, U], [-V, V], [low, top], dye('Köy sıvası', WHITE), {
    skip: 'e',
    fade: 1,
    dirt: 0.2,
  })
  k.box(
    'Köy sıvası',
    [-U - 5, U + 5],
    [-V - 5, V + 5],
    [top, top + 6],
    dye('Köy sıvası', shade(WHITE, 0.94)),
    { fade: 1, dirt: 0.5 },
  )
  strip(k, all.front, [18, 2 * U - 18], [top - 104, top - 16], 2.5, paint(122, 134, 146))
  strip(k, all.front, [2 * U - 30, 2 * U - 25], [top - 66, top - 52], 5, IRON)
  for (const side of [all.left, all.back])
    for (let j = 0; j < 12; j++) {
      const [u, v, w] = side.at(side.long * k.rand(), low + 20 + (top - low - 50) * k.rand(), 4)
      curtain(k, [u, v, w], side.n, 58, 62, CELLS.sarmaşık, shade([112, 136, 78], 0.7 + 0.4 * k.rand()))
    }
  for (let j = 0; j < 7; j++)
    card(
      k,
      [U * (2 * k.rand() - 1), V * (k.rand() - 1), top + 10],
      [0.2, 0.1, 1],
      [56, 56],
      CELLS.sarmaşık,
      shade([118, 140, 80], 0.9),
      { turn: 6 * k.rand() },
    )
}
// A shack of blue sheets with a grey meter on its front, half open, on a slope of trodden earth.
function mavi(k, { half: [U, V] }) {
  const g = under(k),
    [a, b] = [U - 10, V - 12],
    all = four(k, [-a, a, -b, b]),
    low = Math.min(...[-1, 1].flatMap((i) => [-1, 1].map((j) => g(i * a, j * b)))) - 16,
    top = g(0, b) + 172,
    BLUE = paint(112, 142, 170)
  for (const side of Object.values(all)) {
    k.wall('Köy sacı', side, [low, top], dye('Köy sacı', BLUE), { fade: 1, dirt: 0.45 })
    for (const s of [0, side.long - 6]) strip(k, side, [s, s + 6], [low, top], 3, shade(BLUE, 0.6))
  }
  strip(k, all.front, [22, 86], [top - 92, top - 34], 2, paint(34, 40, 46))
  strip(k, all.front, [18, 90], [top - 34, top - 28], 5, shade(BLUE, 1.3))
  strip(k, all.left, [20, 2 * b - 22], [top - 150, top - 40], 2, shade(BLUE, 1.2))
  k.box(
    'Köy sacı',
    [-a - 16, a + 18],
    [-b - 14, b + 24],
    [top, top + 5],
    dye('Köy sacı', paint(122, 96, 82)),
    { fade: 1, dirt: 0.8 },
  )
  // The meter on the side from which one comes.
  strip(k, all.right, [b - 20, b + 16], [top - 88, top - 38], 16, paint(196, 200, 200))
  strip(k, all.right, [b - 10, b + 6], [top - 66, top - 50], 18, paint(70, 84, 90))
  stick(k, [a + 30, b + 14, g(a, b) - 6], [a + 4, b - 6, top - 50], 3.4, WOOD)
}
// The mast of the new ropeway leans ready on its slab: two green beams with cross irons and rollers,
// sacks of cement, planks, a mound of red earth.
function teleferik(k, { half: [U, V] }) {
  const g = under(k),
    h = Math.max(g(-60, 0), g(60, 0)) + 26,
    low = Math.min(...[-1, 1].flatMap((i) => [-1, 1].map((j) => g(i * 90, j * 70)))) - 20
  k.box('Köy sıvası', [-92, 92], [-70, 70], [low, h], dye('Köy sıvası', paint(176, 176, 170)), {
    skip: 'e',
    fade: 1,
    dirt: 0.15,
  })
  const tip = (s, t) => [s * 11 + 74 * t, 6 + 26 * t, h + 430 * t]
  for (const s of [-1, 1]) k.bar(tip(s, 0), tip(s, 1), [5, 9], GREEN, 'Renk', { fade: 1 })
  for (let j = 1; j < 9; j++)
    k.bar(tip(-1, j / 9), tip(1, j / 9), [3, 2], shade(GREEN, 1.15), 'Renk', { fade: 1 })
  for (const t of [0.36, 0.46, 0.56]) {
    const [u, v, w] = tip(1, t)
    k.turn(
      'Renk',
      [u + 12, v - 10, w],
      [
        [0, 0],
        [9, 0],
        [6, 6],
        [6, 12],
        [9, 18],
        [0, 18],
      ],
      paint(32, 62, 52),
      { axis: [0, 1, 0], around: 10, fade: 1 },
    )
    k.bar([u, v, w], [u + 26, v, w - 4], 3, GREEN, 'Renk', { fade: 1 })
  }
  k.bar([-26, 40, h], tip(-1, 0.3), 4, paint(222, 190, 60), 'Renk', { fade: 1 })
  k.box('Köy tahtası', [10, 70], [36, 58], [h, h + 9], dye('Köy tahtası', WOOD), { fade: 1 })
  // Planks still stand around the slab.
  for (const s of [-1, 1])
    k.box(
      'Köy tahtası',
      [-98, 98],
      [s * 74 - 2, s * 74 + 2],
      [low + 6, h + 3],
      dye('Köy tahtası', WOOD),
      { fade: 1, dirt: 0.2 },
    )
  const sack = (u, v, w, q) => {
    const way = [Math.cos(q), Math.sin(q), 0.05]
    k.turn(
      'Köy sıvası',
      [u - 30 * way[0], v - 30 * way[1], w],
      [
        [0, 0],
        [13, 4],
        [20, 16],
        [21, 38],
        [15, 54],
        [0, 60],
      ],
      dye('Köy sıvası', shade(paint(186, 192, 204), 0.74 + 0.3 * k.rand())),
      { axis: unit(way), around: 9, fade: 1, dirt: 0.1 },
    )
  }
  for (let j = 0; j < 9; j++)
    sack(
      -70 + 17 * j * (j < 6 ? 1 : 0.5),
      -14 + 36 * (k.rand() - 0.5),
      h + (j < 6 ? 14 : 36),
      1.2 + k.rand(),
    )
  heap(k, [66, 42], 64, (_, r) => shade(paint(150, 84, 52), 0.8 + 0.3 * r), {
    ring: 6,
    around: 14,
    rough: 0.3,
    mid: [U - 72, -V + 46],
  })
}
// Sticks for the beans, tied to bundles and laid on the tea.
function demetler(k, { half: [U, V] }) {
  const g = under(k)
  for (let n = 0; n < 5; n++) {
    const mid = -U + (2 * U * (n + 0.5)) / 5
    for (let j = 0; j < 9; j++) {
      const long = (U / 5) * (1.05 + 0.5 * k.rand()),
        a = Math.max(-U, mid - long),
        b = Math.min(U, mid + long),
        v = (V - 12) * (2 * k.rand() - 1)
      twig(
        k,
        [a, v, g(a, v) + 50 + 24 * k.rand()],
        [b, v * 0.7, g(b, v) + 54 + 26 * k.rand()],
        [2.4, 1.3],
        shade(j % 3 ? paint(126, 104, 92) : BARK, 0.7 + 0.5 * k.rand()),
      )
    }
    for (const s of [-1, 1])
      twig(k, [mid, s * V * 0.7, g(mid, 0) - 4], [mid, s * V * 0.7, g(mid, 0) + 60], [2.4, 2.4], BARK)
  }
}
const musluk = (k) => {
  const g = under(k)(0, 0)
  k.turn(
    'Renk',
    [0, 0, g],
    [
      [6, -20],
      [6, 74],
      [8, 76],
      [8, 86],
      [0, 92],
    ],
    paint(46, 112, 168),
    { around: 10, fade: 1 },
  )
  k.bar([0, 4, g + 64], [0, 18, g + 60], 2, IRON, 'Renk', { fade: 1 })
}
const tyre = (k, at, axis) =>
  k.turn(
    'Renk',
    at,
    [
      [19, 0],
      [30, 1],
      [33, 6],
      [33, 13],
      [30, 18],
      [19, 19],
      [17, 9],
      [19, 0],
    ],
    paint(44, 44, 46),
    {
      axis,
      around: 16,
      fade: 1,
    },
  )
function lastikli(k) {
  const g = under(k)(0, 0)
  stick(k, [0, 0, g - 30], [7, 0, g + 130], 6, WOOD)
  tyre(k, [4, -10, g + 92], unit([0.1, 1, 0.1]))
}
// Long logs somebody laid side by side, their cut ends pale.
function tomruklar(k, { half: [U, V] }) {
  const g = under(k),
    high = (u, v) => Math.max(g(-U * 0.8, v), g(U * 0.8, v), g(u, v))
  for (let n = 0; n < 6; n++) {
    const up = n > 3,
      v = up ? (n - 4.5) * V * 0.7 : (n - 1.5) * V * 0.52,
      r = 10 + 5 * k.rand(),
      [a, b] = [-U * (0.72 + 0.26 * k.rand()), U * (0.72 + 0.26 * k.rand())],
      w = high(0, v) + r * 0.6 + (up ? 22 : 0)
    stick(
      k,
      [a, v, w],
      [b, v + 10 * (k.rand() - 0.5), w + 6 * (k.rand() - 0.5)],
      r,
      shade(BARK, 0.7 + 0.4 * k.rand()),
    )
  }
}
// A trunk that fell years ago with its roots, half rotten and green.
function devrik(k, { half: [U, V] }) {
  const g = under(k),
    w = Math.max(g(-U, 0), g(U, 0)) + 20
  stick(k, [-U + 24, 0, w + 16], [U - 6, 0, w - 2], 21, paint(74, 66, 50))
  for (let n = 0; n < 11; n++) {
    const q = n * 0.58
    twig(
      k,
      [-U + 30, 0, w + 14],
      [-U + 6 + 14 * k.rand(), (V - 4) * Math.cos(q), w + 16 + 44 * Math.sin(q)],
      [7, 2],
      paint(92, 70, 52),
    )
  }
  for (let n = 0; n < 8; n++)
    k.tuft([(U - 30) * (2 * k.rand() - 1), 0, w + 10], 40, 26, CELLS.eğrelti, [126, 142, 76], 2)
}

// The long low house below the tea: gray plaster, rusty sheets on the roof, a lighter row of them above
// the eaves, a clear one in the middle and a white cap on the ridge.
function sacDamli(k, { half: [U, V] }, ground, far) {
  const sides = four(k, [-U, U, -V, V]),
    low = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => ground(a * U, b * V)))) - 60,
    [high, top] = [214, 322],
    [A, B] = [U + 50, V + 55],
    GREY = paint(150, 148, 140),
    big = [34, 214, 62, 186],
    small = [268, 348, 92, 180],
    at = (v) => top - ((top - high) * Math.abs(v)) / B
  for (const [name, side] of Object.entries(sides))
    k.wall('Köy sıvası', side, [low, high + 12], dye('Köy sıvası', GREY), {
      open: name === 'front' ? [big, small] : [],
      fade: 1,
      steps: [70],
      dirt: (p) => (p[2] < 50 ? 0.8 : 0.35),
      long: far ? 1e5 : 420,
    })
  k.window(sides.front, big, { frame: paint(226, 226, 222), halves: 3, wall: GREY })
  k.window(sides.front, small, { frame: paint(226, 226, 222), halves: 1, wall: GREY })
  for (const s of [-1, 1])
    k.face(
      'Köy sıvası',
      [
        [s * U, -V, high],
        [s * U, V, high],
        [s * U, 0, top - 4],
      ],
      dye('Köy sıvası', GREY),
      {
        out: [s, 0, 0],
        fade: 1,
        dirt: 0.4,
      },
    )
  const sheet = (u0, u1, v0, v1, tint, dirt, up = 0) =>
    k.face(
      'Köy sacı',
      [
        [u0, v0, at(v0) + up],
        [u1, v0, at(v0) + up],
        [u1, v1, at(v1) + up],
        [u0, v1, at(v1) + up],
      ],
      dye('Köy sacı', tint),
      { out: [0, Math.sign(v0 + v1), 3], grain: [1, 0, 0], fade: 1, dirt },
    )
  const rust = [paint(112, 66, 52), paint(96, 58, 48), paint(122, 78, 60), paint(88, 56, 50)]
  for (let n = 0; n < 8; n++) {
    const [a, b] = [-A + (A * n) / 4, -A + (A * (n + 1)) / 4]
    sheet(a, b, 0, B * 0.64, n === 3 ? paint(206, 214, 220) : rust[n % 4], n === 3 ? 0.05 : 0.5)
    sheet(a, b, B * 0.62, B, shade(paint(150, 156, 160), 0.9 + 0.05 * (n % 3)), 0.3, 1.5)
    sheet(a, b, -B, 0, rust[(n + 2) % 4], 0.6)
  }
  k.box('Köy sacı', [-A, A], [-9, 9], [top - 2, top + 5], dye('Köy sacı', paint(214, 218, 222)), {
    fade: 1,
    dirt: 0.1,
  })
  if (!far)
    k.box(
      'Köy tuğlası',
      [U * 0.4, U * 0.4 + 34],
      [-60, -26],
      [high, top + 44],
      dye('Köy tuğlası', paint(150, 110, 92)),
      { fade: 1 },
    )
}
// By the `look` in src/tepe.ts.
export const HOMES = { 'saç damlı ev': sacDamli }

export const THINGS = {
  ...DESCENT,
  'mozaik duvar': mozaik,
  'briket mezar': mezar,
  'varangel kulübesi': varangel,
  'pembe kutu': pembe,
  'taflan duvarı': taflanDuvari,
  hortum,
  'çakıl yığını': cakil,
  'çıplak ağaç': ciplak,
  'orman gülü': ormanGulu,
  'mermer kutu': mermer,
  'mavi baraka': mavi,
  'teleferik direği': teleferik,
  'sopa demetleri': demetler,
  'mavi musluk': musluk,
  'lastikli kazık': lastikli,
  tomruklar,
  'devrik kütük': devrik,
}
