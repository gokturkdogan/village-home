// What stands around the brick house: the walls of field stones opposite, branches and a hose on the
// bank, a crate and a bucket before the front, the heaps of stone, the graves in the tea with the poles
// for the beans behind them. Their places stand in src/briket.ts.
import { paint } from './avlu-sekil.mjs'
import { hung, picture, ribbon } from './briket-ev.mjs'
import { stick, under } from './ince-esya.mjs'
import { GREY, lean, strip } from './ince-ortak.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { IRON, dye, shade } from './koy-sekil.mjs'
import { heap } from './yamac-esya.mjs'

const CONCRETE = paint(188, 182, 168),
  MARBLE = paint(92, 98, 108),
  STRAW = [
    [255, 150, 190],
    [255, 128, 170],
    [226, 138, 140],
  ]
// The picture shows 800 cm of the wall, its stones run on mirrored on both sides of them.
const STONES = (along, below) => {
  const t = ((along % 1600) + 1600) % 1600
  return [1 + (t > 800 ? 1600 - t : t) * 1.597, 570 + Math.min(218, Math.max(0, below) * 1.42)]
}
// Dry stalks that lean over an edge.
const straw = (k, at, wide, high) =>
  k.tuft(
    at,
    wide * (0.8 + 0.5 * k.rand()),
    high * (0.7 + 0.6 * k.rand()),
    k.rand() < 0.4 ? CELLS.başak : CELLS.ot,
    STRAW[Math.floor(k.rand() * 3)],
    2,
  )

// A wall of dark stones in pale mortar with a cap of concrete, its front looks at the lane.
function duvar(k, { half: [U, V], top: [from, to], at: [x] }) {
  const g = under(k),
    level = (u) => from + ((to - from) * (u + U)) / (2 * U) - k.z,
    foot = (u, v) => g(u, v) - 30,
    // Where it slopes its courses stay level: they belong to the wall it leads up to.
    steep = Math.abs(to - from) > 60,
    crown = Math.max(level(-U), level(U)),
    first = steep ? 2 * U : x > -23000 && U < 250 ? 330 : U < 350 ? -800 : 0,
    n = Math.max(1, Math.round((2 * U) / 100)),
    mortar = dye('Köy sıvası', CONCRETE)
  for (let j = 0; j < n; j++) {
    const [a, b] = [j, j + 1].map((m) => -U + (2 * U * m) / n),
      spot = (u, w) => STONES(steep ? first - (u + U) : u + U + first, (steep ? crown : level(u)) - w),
      [p, q] = [foot(a, V), foot(b, V)]
    picture(
      k,
      [
        [a, V, p],
        [b, V, q],
        [b, V, level(b)],
        [a, V, level(a)],
      ],
      [spot(a, p), spot(b, q), spot(b, level(b)), spot(a, level(a))],
      [0, 1, 0],
      { dim: 1.1 },
    )
    k.face(
      'Köy sıvası',
      [
        [a, -V, foot(a, -V)],
        [b, -V, foot(b, -V)],
        [b, -V, level(b)],
        [a, -V, level(a)],
      ],
      mortar,
      { out: [0, -1, 0], fade: 1, dirt: 0.6 },
    )
    // The ground behind it: the net of squares is too wide to reach up to the wall.
    if (!steep)
      k.face(
        'Çayır',
        [
          [a, -V - 74, Math.max(level(a) - 22, g(a, -V - 74) + 4)],
          [b, -V - 74, Math.max(level(b) - 22, g(b, -V - 74) + 4)],
          [b, -V, level(b) - 7],
          [a, -V, level(a) - 7],
        ],
        [255, 110, 210],
        { out: [0, 0, 1], fade: 1, size: 1 / 260, dim: 1.05 },
      )
    // The cap, a hand's breadth over the face.
    const cap = [
      [a, -V - 2, level(a) + 3],
      [b, -V - 2, level(b) + 3],
      [b, V + 3, level(b) + 2],
      [a, V + 3, level(a) + 2],
    ]
    k.face('Köy sıvası', cap, mortar, { out: [0, 0, 1], fade: 1, dirt: steep ? 0.15 : 0.45 })
    k.face('Köy sıvası', [cap[3], cap[2], [b, V + 2, level(b) - 5], [a, V + 2, level(a) - 5]], mortar, {
      out: [0, 1, 0],
      fade: 1,
      dirt: 0.4,
    })
  }
  for (const s of [-1, 1])
    k.face(
      'Köy sıvası',
      [
        [s * U, -V, foot(s * U, -V)],
        [s * U, V, foot(s * U, V)],
        [s * U, V, level(s * U) + 2],
        [s * U, -V, level(s * U) + 2],
      ],
      mortar,
      { out: [s, 0, 0], fade: 1, dirt: 0.5 },
    )
  // Dry grass on the ground behind it hangs over the cap, more of it at the foot.
  if (!steep)
    for (let u = -U + 20; u < U - 10; u += 44) {
      const e = u + 26 * k.rand(),
        back = k.rand() < 0.5 ? 0 : 46 * k.rand()
      straw(k, [e, -V - 8 - back + 14 * k.rand(), level(e) - 7 - back * 0.2], 58, 34)
    }
  for (let u = -U + 30; u < U; u += 74) {
    const e = u + 40 * k.rand(),
      v = V + 10 + 12 * k.rand()
    k.tuft(
      [e, v, g(e, v) - 4],
      50,
      20 + 16 * k.rand(),
      CELLS.ot,
      k.rand() < 0.5 ? STRAW[1] : [104, 122, 66],
      2,
    )
  }
}
// Its short side toward the main road: plaster smeared over the stones, as on the side of the porch.
function uc(k, { half: [U, V], top: [from, to] }) {
  const g = under(k),
    level = (u) => from + ((to - from) * (u + U)) / (2 * U) - k.z,
    low = Math.min(g(-U, V), g(U, V), g(-U, -V), g(U, -V)) - 30,
    sides = four(k, [-U, U, -V, V]),
    dot = (s, w) => [304 + Math.min(172, s * 1.8), 462 - Math.min(296, (w - low) * 1.9)]
  for (const side of Object.values(sides)) {
    const [a, b] = [0, side.long].map((s) => level(side.at(s, 0, 0)[0]))
    picture(
      k,
      [side.at(0, low, 0), side.at(side.long, low, 0), side.at(side.long, b, 0), side.at(0, a, 0)],
      [dot(0, low), dot(side.long, low), dot(side.long, b), dot(0, a)],
      side.n,
      { dim: 1.05, tint: [226, 218, 200] },
    )
  }
  k.face(
    'Köy sıvası',
    [
      [-U, -V, level(-U)],
      [U, -V, level(U)],
      [U, V, level(U)],
      [-U, V, level(-U)],
    ],
    dye('Köy sıvası', paint(176, 168, 150)),
    { out: [0, 0, 1], fade: 1, dirt: 0.5 },
  )
}
// Short branches, roots and stones thrown on the corner of the wall, an orange board among them. They
// lie where the wall falls off toward the main road.
function dallar(k, { half: [U, V], top }) {
  const w = top - k.z,
    bark = [paint(150, 126, 102), paint(112, 92, 74), paint(176, 160, 140)],
    skin = (u, v) => w + 34 * (1 - Math.min(1, Math.hypot(u / U, v / V)) ** 2) - 14
  for (let n = 0; n < 7; n++) {
    const q = n * 2.4,
      [u, v] = [U * 0.62 * Math.sqrt(n / 7) * Math.cos(q), V * 0.62 * Math.sqrt(n / 7) * Math.sin(q)],
      r = 8 + 9 * k.rand()
    k.box(
      'Köy sıvası',
      [u - r, u + r],
      [v - r * 0.8, v + r * 0.8],
      [skin(u, v) - 14, skin(u, v) + r * 0.4],
      dye('Köy sıvası', shade(CONCRETE, 0.66 + 0.3 * k.rand())),
      { skip: 'e', fade: 1, dirt: 0.6 },
    )
  }
  for (let n = 0; n < 15; n++) {
    const q = k.rand() * 3.14,
      long = 11 + 20 * k.rand(),
      [u, v] = [U * 0.7 * (2 * k.rand() - 1), V * 0.7 * (2 * k.rand() - 1)],
      h = skin(u, v) + 3 + 9 * k.rand(),
      up = 16 * (k.rand() - 0.4)
    k.bar(
      [u - long * Math.cos(q), v - long * Math.sin(q), h - up],
      [u + long * Math.cos(q), v + long * Math.sin(q), h + up],
      1.3 + 2.3 * k.rand() ** 2,
      shade(bark[n % 3], 0.72 + 0.5 * k.rand()),
      'Renk',
      { fade: 1 },
    )
  }
  for (let n = 0; n < 8; n++) {
    const [u, v] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1)]
    straw(k, [u, v, skin(u, v) - 4], 50, 30)
  }
  k.box('Renk', [-8, 64], [V - 8, V + 1], [w + 26, w + 28.5], paint(206, 92, 42), { fade: 1 })
}
// A black hose that comes out of the bank in an arch, its blue joints, a yellow pole.
function kemer(k) {
  const g = under(k),
    BLUE = paint(36, 82, 176),
    BLACK = paint(30, 32, 34),
    arch = (n) => {
      const t = n / 9,
        u = -95 + 175 * t
      return [u, 6 * t, g(u, 0) + 8 + 92 * Math.sin(Math.PI * Math.min(1, 0.06 + 0.9 * t)) ** 0.8]
    }
  for (let n = 0; n < 9; n++) k.bar(arch(n), arch(n + 1), 3.1, BLACK, 'Renk', { fade: 1 })
  const end = arch(9)
  k.bar(end, [end[0] + 3, 6, g(end[0], 6) - 6], 3.1, BLACK, 'Renk', { fade: 1 })
  for (const h of [-4, -26])
    k.turn(
      'Renk',
      [end[0] + 2, 6, end[2] + h],
      [
        [5.4, -7],
        [5.4, 7],
      ],
      BLUE,
      { around: 7, fade: 1 },
    )
  k.bar([end[0] + 2, 6, g(...end) + 16], [end[0] + 30, 22, g(...end) + 26], 1.6, BLUE, 'Renk', {
    fade: 1,
  })
  k.bar([-74, 14, g(-74, 14) - 20], [-76, 14, g(-74, 14) + 158], 2.2, paint(222, 178, 40), 'Renk', {
    fade: 1,
  })
  // The taps of the water line on top of it.
  k.bar([-92, 14, g(-74, 14) + 148], [-62, 14, g(-74, 14) + 150], 1.4, BLACK, 'Renk', { fade: 1 })
  // Stones and dry vines around its foot.
  for (let n = 0; n < 6; n++) {
    const [u, v] = [60 + 34 * (k.rand() - 0.5), 10 + 34 * (k.rand() - 0.5)],
      r = 7 + 7 * k.rand()
    k.box(
      'Köy sıvası',
      [u - r, u + r],
      [v - r * 0.7, v + r * 0.7],
      [g(u, v) - 3, g(u, v) + r],
      dye('Köy sıvası', CONCRETE),
      {
        skip: 'e',
        fade: 1,
        dirt: 0.6,
      },
    )
  }
  for (let n = 0; n < 9; n++) {
    const [u, v] = [150 * (k.rand() - 0.5), 26 + 40 * (k.rand() - 0.5)]
    straw(k, [u, v, g(u, v) - 4], 56, 36)
  }
}

// A crate of old boards on four legs, its lid hangs down at one side. `u` runs into the house.
function sandik(k, { half: [D, S] }) {
  const g = under(k),
    low = g(0, 0),
    old = (t = 1) => dye('Köy tahtası', shade(paint(128, 120, 110), t * (0.78 + 0.4 * k.rand()))),
    wood = (a, b, c, t, grain = 'v') => k.box('Köy tahtası', a, b, c, old(t), { grain, fade: 1 })
  for (const u of [-D + 4, D - 4])
    for (const v of [-S + 5, S - 5])
      wood([u - 3, u + 3], [v - 3, v + 3], [low - 12, low + 62], 0.8, 'w')
  for (let n = 0; n < 4; n++) {
    const w = low + 14 + n * 12
    wood([-D, -D + 2.5], [-S + 10, S], [w, w + 11], n ? 1 : 0.6)
    wood([D - 2.5, D], [-S + 10, S], [w, w + 11], 0.9)
    wood([-D, D], [S - 2.5, S], [w, w + 11], 0.8, 'u')
    wood([-D, D], [-S + 10, -S + 12.5], [w, w + 11], 0.5, 'u')
  }
  wood([-D - 4, D + 4], [-S + 34, S + 6], [low + 64, low + 68], 1)
  // The board that leans on it toward the lane.
  const lid = [
    [-D - 2, -S - 34, low + 26],
    [D + 2, -S - 34, low + 26],
    [D + 2, -S + 34, low + 72],
    [-D - 2, -S + 34, low + 72],
  ]
  for (const [lift, out] of [
    [0, [0, -1, 1.4]],
    [-4, [0, 1, -1.4]],
  ])
    k.face(
      'Köy tahtası',
      lid.map(([u, v, w]) => [u, v, w + lift]),
      old(1.1),
      { out, grain: [0, 1, 0.68], fade: 1 },
    )
  k.face(
    'Köy tahtası',
    [lid[0], lid[3], [lid[3][0], lid[3][1], lid[3][2] - 4], [lid[0][0], lid[0][1], lid[0][2] - 4]],
    old(0.9),
    { out: [-1, 0, 0], fade: 1 },
  )
  wood([-D, D], [-S - 30, -S + 10], [low + 12, low + 26], 0.9)
  // A dark bin stands behind it by the pole.
  k.box('Renk', [-6, 24], [S + 8, S + 38], [low - 4, low + 66], paint(54, 56, 60), {
    skip: 'e',
    fade: 1,
  })
}
// A bucket of paint, now it holds a plant.
function kova(k) {
  const g = under(k)(0, 0)
  k.turn(
    'Renk',
    [0, 0, g],
    [
      [14.5, -2],
      [18, 27],
      [19.5, 28],
      [19.5, 32],
      [17, 32],
      [16, 27],
      [0, 27],
    ],
    (ring) => (ring < 2 ? paint(150, 188, 204) : ring < 5 ? paint(206, 220, 222) : paint(70, 56, 44)),
    { around: 14, fade: 1 },
  )
  k.tuft([0, 0, g + 25], 36, 24, CELLS.yaban, [96, 136, 62], 3)
  ribbon(k, hung([-19, 2, g + 29], [-4, 19, g + 29], 17, 6), 0.7, IRON, [-1, 0.6, 0])
  for (let n = 0; n < 7; n++) {
    const [u, v] = [56 * (k.rand() - 0.3), 110 * (k.rand() - 0.5)]
    k.tuft(
      [u, v, under(k)(u, v) - 3],
      44,
      22 + 16 * k.rand(),
      CELLS.yaban,
      k.rand() < 0.6 ? STRAW[1] : [110, 128, 70],
      2,
    )
  }
}

// Broken red stone for the road, tipped out beside the yard. The picture of its skin lies on it from
// above, mirrored from each square to the next, so the squares follow its edges.
function kirma(k, { half: [U, V], high }) {
  const g = under(k),
    [DU, DV] = [21, 25],
    [A, B] = [Math.ceil(U / DU) + 1, Math.ceil(V / DV) + 1],
    // It was tipped out in two loads, the one toward the front of the house is the lower.
    skin = (u, v) => {
      const q = Math.atan2(v / V, u / U),
        r = Math.hypot(u / U, v / V) / (0.9 + 0.07 * Math.sin(3 * q + 1) + 0.05 * Math.sin(7 * q)),
        load = 1 - 0.17 * Math.exp(-(((v + V * 0.44) / (V * 0.15)) ** 2))
      return r < 1 ? high * (1 - r * r) ** 0.85 * load : -46 * (r - 1) - 3
    },
    rough = Array.from({ length: 2 * A + 1 }, () =>
      Array.from({ length: 2 * B + 1 }, () => [0, 1, 2].map(() => k.rand() - 0.5)),
    ),
    at = (i, j) => {
      const [u, v] = [i * DU, j * DV],
        h = skin(u, v),
        [x, y, z] = rough[i + A][j + B]
      return [u + 9 * x, v + 9 * y, g(u, v) + h + (h > 6 ? 12 * z : 0)]
    },
    fold = (n, all) => {
      const t = ((n % (2 * all)) + 2 * all) % (2 * all)
      return t > all ? 2 * all - t : t
    },
    dot = (i, j) => [714 + (fold(j, 7) / 7) * 444, 806 + (fold(i, 3) / 3) * 200]
  for (let i = -A; i < A; i++)
    for (let j = -B; j < B; j++) {
      const all = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ]
      if (all.every(([a, b]) => skin(a * DU, b * DV) < -3)) continue
      const [p, q, r] = [at(i, j), at(i + 1, j), at(i, j + 1)],
        out = [-(q[2] - p[2]) / DU, -(r[2] - p[2]) / DV, 1]
      picture(
        k,
        all.map((s) => at(...s)),
        all.map((s) => dot(...s)),
        out,
        { dim: 1.12 + 0.2 * (k.rand() - 0.5), tint: [255, 236, 210] },
      )
    }
  const rock = [
      [184, 138, 116],
      [160, 104, 92],
      [204, 168, 142],
      [150, 138, 130],
      [214, 188, 158],
      [132, 86, 84],
    ],
    // A broken block: five points above its foot, no two alike.
    block = (u, v, w, r, tint) => {
      const turn = k.rand() * 6.3,
        flat = 0.45 + 0.4 * k.rand(),
        rim = Array.from({ length: 5 }, (_, j) => {
          const q = turn + (j / 5) * 6.283,
            e = r * (0.75 + 0.45 * k.rand())
          return [
            u + e * Math.cos(q),
            v + e * flat * 1.3 * Math.sin(q),
            w - r * 0.5 + 0.3 * r * k.rand(),
          ]
        }),
        tip = [
          u + r * 0.5 * (k.rand() - 0.5),
          v + r * 0.5 * (k.rand() - 0.5),
          w + r * (0.35 + 0.35 * k.rand()),
        ]
      for (let j = 0; j < 5; j++) {
        const [a, b] = [rim[j], rim[(j + 1) % 5]]
        k.face('Renk', [a, b, tip], shade(tint, 0.72 + 0.46 * k.rand()), {
          out: [(a[0] + b[0]) / 2 - u, (a[1] + b[1]) / 2 - v, r * 0.5],
          fade: 1,
        })
      }
    },
    on = (u, v) => g(u, v) + Math.max(0, skin(u, v))
  for (let n = 0; n < 60; n++) {
    // Most of the large ones rolled down to the foot and a little farther.
    const q = n * 2.39996,
      r = n % 3 ? 0.66 + 0.46 * k.rand() : Math.sqrt(k.rand()) * 0.8,
      [u, v] = [U * r * Math.cos(q), V * r * Math.sin(q)],
      size = 4 + 8 * k.rand() ** 2
    block(u, v, on(u, v) + size * 0.25, size, paint(...rock[n % 6]))
  }
  // The grey boulder on the way up and the sawn log beside it.
  block(-U * 0.24, -V * 0.47, on(-U * 0.24, -V * 0.47) + 8, 21, paint(150, 148, 142))
  const end = [-U * 0.42, -V * 0.3]
  stick(
    k,
    [end[0] - 6, end[1], on(...end) + 4],
    [end[0] + 8, end[1] + 96, on(end[0], end[1] + 96) + 8],
    9,
    paint(206, 138, 74),
  )
}

// Fine dark gravel for the lane, tipped out in its bend.
function koyu(k, { half, high }) {
  heap(k, half, high, () => shade(paint(66, 68, 74), 0.84 + 0.3 * k.rand()), {
    ring: 7,
    around: 20,
    rough: 0.14,
    material: 'Çakıl',
  })
}

// A grave with a low frame of polished stone, soil and flowers in it, a stone with a round top.
function mermer(k, { half: [U, V] }) {
  const g = under(k),
    corners = [-1, 1].flatMap((a) => [-1, 1].map((b) => g(a * U, b * V))),
    low = Math.min(...corners) - 14,
    top = Math.min(Math.max(...corners) + 12, low + 52),
    box = (a, b, c, tint) => k.box('Renk', a, b, c, tint, { skip: 'e', fade: 1 })
  for (const s of [-1, 1]) {
    box([-U, U], [s * V - 6, s * V + 6], [low, top], MARBLE)
    box([s * U - 6, s * U + 6], [-V + 6, V - 6], [low, top], shade(MARBLE, 0.92))
  }
  k.face(
    'Çakıl',
    [
      [-U, -V, top - 8],
      [U, -V, top - 8],
      [U, V, top - 8],
      [-U, V, top - 8],
    ],
    dye('Çakıl', paint(112, 88, 62)),
    { out: [0, 0, 1], fade: 1 },
  )
  // The stone: no name is written on it here.
  const head = Array.from({ length: 9 }, (_, n) => {
    const q = (n / 8) * Math.PI
    return [26 * Math.cos(q), 14 * Math.sin(q)]
  })
  for (const s of [-1, 1])
    k.face(
      'Renk',
      [[26, -26], ...head, [-26, -26]].map(([v, w]) => [-U + 12 + 4 * s, v, top + 22 + w]),
      shade(paint(196, 200, 202), s > 0 ? 1 : 0.8),
      { out: [s, 0, 0], fade: 1 },
    )
  for (let n = 0; n < 4; n++)
    k.tuft(
      [-U + 40 + 45 * n, (V - 18) * (2 * k.rand() - 1), top - 10],
      30,
      24,
      CELLS.yaban,
      [112, 138, 78],
      2,
    )
}
// Poles the beans climb in summer, now they stand bare above the tea.
function siriklar(k, { half: [U, V] }) {
  const g = under(k)
  for (let n = 0; n < 34; n++) {
    const u = -U + (2 * U * (n + k.rand())) / 34,
      v = V * (2 * k.rand() - 1),
      w = g(u, v),
      high = 190 + 130 * k.rand(),
      [a, b] = [46 * (k.rand() - 0.5), 46 * (k.rand() - 0.5)],
      bend = [u + a * 0.3 + 9 * (k.rand() - 0.5), v + b * 0.3, w + high * 0.55],
      tint = shade(paint(182, 166, 148), 0.7 + 0.5 * k.rand())
    ribbon(k, [[u, v, w - 8], bend, [u + a, v + b, w + high]], 1.7, tint, [0, 1, 0])
    ribbon(k, [[u, v, w - 8], bend, [u + a, v + b, w + high]], 1.7, tint, [1, 0, 0])
  }
}
// A hut of plastered blocks without a window, its flat roof leans to the back.
function baraka(k, { half: [U, V] }) {
  const g = under(k),
    low = Math.min(...[-1, 1].flatMap((a) => [-1, 1].map((b) => g(a * U, b * V)))) - 20,
    top = g(0, 0) + 212
  for (const side of Object.values(four(k, [-U, U, -V, V])))
    k.wall('Köy sıvası', side, [low, top], dye('Köy sıvası', paint(176, 180, 186)), {
      fade: 1,
      dirt: 0.5,
      long: 1e5,
    })
  const { left } = four(k, [-U, U, -V, V])
  strip(k, left, [26, 104], [g(0, 0), g(0, 0) + 184], 4, paint(96, 102, 110))
  lean(
    k,
    false,
    { ...left, at: (s, w, o) => left.at(s, w, o - 2 * U) },
    [-12, left.long + 12],
    [-14, 2 * U + 14],
    [top + 4, top + 26],
    { tint: GREY, thick: 8 },
  )
}

export const THINGS = {
  'fotoğraflı duvar': duvar,
  'sıvalı duvar ucu': uc,
  'duvar dalları': dallar,
  'hortum kemeri': kemer,
  'tahta sandık': sandik,
  'saksı kovası': kova,
  'kırma taş': kirma,
  'koyu çakıl': koyu,
  'mermer mezar': mermer,
  'fasulye sırıkları': siriklar,
  'sağır baraka': baraka,
}
