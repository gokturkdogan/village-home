// The two places at the road between Soğuksu and İnce where tea was bought: walls of blocks laid with
// gaps, a flat lid of concrete with weeds on it. The first stands on pillars in the sharp bend, the
// second follows the corner at the brook with two wings. Places: src/yamac.ts.
import { RAISE } from '../src/aktas.ts'
import { paint } from './avlu-sekil.mjs'
import { GREY, PALE, blocks, hollow, strip } from './ince-ortak.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { letters } from './koy-yapi.mjs'
import { column, perforated, slab } from './yamac-ortak.mjs'

const WHITED = paint(196, 196, 194),
  RUSTY = paint(112, 62, 46),
  MOSS = [150, 160, 96]
// Weeds and dry grass along the edge of a lid.
const weeds = (k, [u0, u1], v, w, every = 46, hang = false) => {
  for (let u = u0 + 12; u < u1; u += every * (0.6 + 0.8 * k.rand())) {
    const dry = k.rand() < 0.45
    k.tuft(
      [u, v - 10 + 16 * k.rand(), w - (hang ? 20 : 3)],
      50 + 34 * k.rand(),
      26 + 30 * k.rand(),
      k.rand() < 0.3 ? CELLS.eğrelti : CELLS.ot,
      dry ? [196, 160, 96] : MOSS,
      2,
    )
  }
}
// A gate of upright bars with a sheet of iron below.
const gate = (k, side, [s0, s1, w0, w1]) => {
  hollow(k, false, side, [s0, s1, w0, w1], GREY)
  strip(k, side, [s0, s1], [w0, w0 + 72], 3, shade(RUSTY, 0.9), 'Köy sacı', { dirt: 0.4 })
  for (let s = s0 + 3; s < s1; s += 13) strip(k, side, [s, s + 2.6], [w0 + 72, w1 - 2], 5, RUSTY)
  for (const w of [w0 + 70, w0 + 148, w1 - 8]) strip(k, side, [s0, s1], [w, w + 5], 6, RUSTY)
}
const plate = (k, side, [s0, s1, w0, w1], tint, text, ink = paint(40, 44, 48), size = 9) => {
  strip(k, side, [s0, s1], [w0, w1], 4, tint)
  text.forEach((line, n) =>
    letters(k, line, size, size * 0.15, ink, (x, y) =>
      side.at((s0 + s1) / 2 + x, w1 - 8 - size - n * size * 1.7 + y, 4.8),
    ),
  )
}

// The floor lies at a fixed height, the pillars go down to where the ground is.
const FLOOR = -7028 - RAISE
export function alim(k, { half: [U, V] }, ground) {
  const z = FLOOR - k.z,
    TOP = z + 256,
    s = four(k, [-U, U, -V, V]),
    at = (u) => u + U,
    door = [at(-286), at(-136), z, z + 236],
    way = [at(499), at(U - 8), z, z + 232]
  const walls = [
    [0, door[0]],
    [door[1], way[0]],
  ]
  for (const [a, b] of walls) blocks(k, false, s.front, [a, b], [z, TOP], WHITED, { dirt: 0.35 })
  blocks(k, false, s.front, [door[0], door[1]], [z + 236, TOP], WHITED, { dirt: 0.5 })
  blocks(k, false, s.front, [way[0], 2 * U], [z + 232, TOP], WHITED, { dirt: 0.5 })
  for (const name of ['left', 'right', 'back'])
    blocks(
      k,
      false,
      s[name],
      [0, s[name].long],
      [z, TOP],
      name === 'back' ? shade(GREY, 0.7) : shade(WHITED, 0.86),
      { dirt: 0.7 },
    )
  const holes = { wall: false, step: 46, hole: [13, 18] }
  perforated(k, false, s.front, [26, 330], [z + 92, z + 212], WHITED, holes)
  perforated(k, false, s.front, [door[1] + 70, door[1] + 330], [z + 92, z + 212], WHITED, holes)
  perforated(k, false, s.front, [door[1] + 440, way[0] - 66], [z + 92, z + 212], WHITED, holes)
  perforated(k, false, s.right, [60, 2 * V - 60], [z + 92, z + 212], WHITED, holes)
  perforated(k, false, s.left, [60, 2 * V - 60], [z + 92, z + 212], WHITED, holes)
  hollow(k, false, s.front, door, GREY)
  // Dry roots hang down in the open door, a grid above it.
  for (let n = 0; n < 26; n++) {
    const a = door[0] + 30 + 84 * k.rand(),
      long = 50 + 110 * k.rand()
    k.bar(
      s.front.at(a, z + 222, -6),
      s.front.at(a + 16 * (k.rand() - 0.5), z + 222 - long, -4),
      0.8,
      shade(paint(150, 124, 78), 0.6 + 0.5 * k.rand()),
      'Renk',
    )
  }
  for (let a = door[0] + 8; a < door[1]; a += 13)
    strip(k, s.front, [a, a + 2], [z + 196, z + 236], 2, RUSTY)
  for (const q of [
    [door[0] - 14, door[0]],
    [door[1], door[1] + 14],
    [way[0] - 14, way[0]],
    [2 * U - 16, 2 * U],
  ])
    strip(k, s.front, q, [z, TOP], 3, shade(GREY, 0.9), 'Köy sıvası', { dirt: 0.5 })
  gate(k, s.front, way)
  plate(
    k,
    s.front,
    [way[0] - 62, way[0] - 20, z + 136, z + 192],
    paint(236, 234, 226),
    ['ÇAY', 'ALIM'],
    paint(186, 40, 36),
    12,
  )
  plate(
    k,
    { ...s.front, at: (a, w, o) => s.front.at(a, w, o + 6) },
    [way[0] + 66, way[0] + 112, z + 96, z + 142],
    paint(236, 234, 226),
    ['GİRİLMEZ'],
    paint(40, 60, 120),
    6,
  )
  // The lid, its canopy over the door, the slab before it, the beam below the floor.
  slab(k, [-U - 30, U + 24, -V - 20, V + 34], [TOP, TOP + 15], paint(128, 124, 108), 0.9)
  slab(k, [-340, -96, V + 30, V + 92], [TOP - 2, TOP + 11], paint(112, 108, 94), 0.95)
  slab(k, [-372, -72, V - 4, V + 86], [z - 13, z], paint(126, 120, 108), 0.9)
  slab(k, [-U - 4, U + 4, -V - 4, V + 4], [z - 20, z + 1], paint(170, 168, 160), 0.6)
  for (let n = 0; n < 6; n++) {
    const u = -U + 20 + ((2 * U - 60) * n) / 5
    for (const v of [V - 20, -V + 30]) {
      const g = ground(u, v)
      if (g < z - 40)
        column(
          k,
          [u, v],
          [g - 60, z - 20],
          15,
          v > 0 ? paint(188, 184, 174) : paint(140, 136, 126),
          0.45,
        )
    }
  }
  const back = four(k, [-U, U, -V, -V + 40])
  blocks(
    k,
    false,
    back.front,
    [0, 2 * U],
    [Math.min(ground(-U, -V), ground(U, -V)) - 60, z - 18],
    paint(96, 96, 88),
    { dirt: 0.95 },
  )
  weeds(k, [-U - 24, U + 20], V + 30, TOP + 15, 34, true)
  weeds(k, [-U, U], V - 90, TOP + 15, 60)
}
// From the road to its gate: concrete under leaves, low walls to both sides, a rusty rail.
export function rampa(k, { half: [U, V] }, ground) {
  const z = FLOOR - k.z + 1,
    end = ground(0, V) + 4,
    top = (v) => z + ((end - z) * (v + V)) / (2 * V),
    n = 6
  for (let j = 0; j < n; j++) {
    const [a, b] = [j, j + 1].map((m) => -V + (2 * V * m) / n)
    k.face(
      'Köy sıvası',
      [
        [-U, a, top(a)],
        [U, a, top(a)],
        [U, b, top(b)],
        [-U, b, top(b)],
      ],
      dye('Köy sıvası', paint(138, 126, 106)),
      { out: [0, 0, 1], fade: 1, dirt: 0.8 },
    )
    for (const s of [-1, 1]) {
      const low = Math.min(ground(s * U, a), ground(s * U, b)) - 40
      k.face(
        'Köy sıvası',
        [
          [s * U, a, low],
          [s * U, b, low],
          [s * U, b, top(b) + 16],
          [s * U, a, top(a) + 16],
        ],
        dye('Köy sıvası', paint(150, 142, 122)),
        { out: [s, 0, 0], fade: 1, dirt: 0.7 },
      )
      k.face(
        'Köy sıvası',
        [
          [s * U, a, top(a) + 16],
          [s * (U - 12), a, top(a) + 16],
          [s * (U - 12), b, top(b) + 16],
          [s * U, b, top(b) + 16],
        ],
        dye('Köy sıvası', paint(166, 156, 130)),
        { out: [0, 0, 1], fade: 1, dirt: 0.8 },
      )
      k.face(
        'Köy sıvası',
        [
          [s * (U - 12), a, top(a)],
          [s * (U - 12), b, top(b)],
          [s * (U - 12), b, top(b) + 16],
          [s * (U - 12), a, top(a) + 16],
        ],
        dye('Köy sıvası', paint(140, 130, 108)),
        { out: [-s, 0, 0], fade: 1, dirt: 0.8 },
      )
    }
  }
  // Fallen leaves, brown and red.
  for (let j = 0; j < 190; j++) {
    const [u, v, q, r] = [
        (U - 16) * (2 * k.rand() - 1),
        V * (2 * k.rand() - 1),
        6.3 * k.rand(),
        5 + 5 * k.rand(),
      ],
      p = (x, y, h) => [
        u + x * Math.cos(q) - y * Math.sin(q),
        v + x * Math.sin(q) + y * Math.cos(q),
        top(v) + h,
      ]
    k.face(
      'Renk',
      [p(-r, 0, 1), p(0, -0.6 * r, 2.4), p(r, 0, 1.2), p(0, 0.6 * r, 3)],
      shade([paint(150, 94, 52), paint(122, 74, 46), paint(176, 122, 66)][j % 3], 0.7 + 0.5 * k.rand()),
      { out: [0, 0, 1], fade: 1 },
    )
  }
  const rust = paint(132, 76, 52)
  for (const t of [0.04, 0.34, 0.66])
    k.bar(
      [-U + 5, -V + 2 * V * t, top(-V + 2 * V * t)],
      [-U + 5, -V + 2 * V * t, top(-V + 2 * V * t) + 96],
      2,
      rust,
      'Renk',
    )
  for (const h of [52, 94])
    k.bar(
      [-U + 5, -V + 0.08 * V, top(-V) + h],
      [-U + 5, -V + 1.32 * V, top(0.32 * V) + h],
      1.7,
      rust,
      'Renk',
    )
}

// The corner at the brook. `wing` is the grey one nearer to the junction, the other is whitewashed.
const BASE = -9440 - RAISE,
  HIGH = 250
const lid = (k, [U, V], top) => {
  slab(k, [-U - 20, U + 20, -V - 30, V + 24], [top, top + 13], paint(96, 92, 80), 0.9)
  weeds(k, [-U, U], V + 8, top + 13, 30)
  weeds(k, [-U, U], V - 120, top + 13, 44)
  for (let n = 0; n < 9; n++)
    k.tuft(
      [-U + 2 * U * k.rand(), V - 20 - 60 * k.rand(), top + 10],
      46,
      40 + 24 * k.rand(),
      CELLS.yaban,
      k.rand() < 0.5 ? [220, 110, 90] : [210, 190, 110],
      2,
    )
}
export function kose(k, { half: [U, V] }, ground) {
  const z = BASE - k.z,
    top = z + HIGH,
    s = four(k, [-U, U, -V, V]),
    low = Math.min(ground(-U, V), ground(U, V)) - 50,
    way = [6, 108, z - 8, z + 214],
    from = 114,
    white = paint(206, 205, 200)
  blocks(k, false, s.front, [from, 2 * U], [z - 20, top], white, { dirt: 0.25 })
  skirt(k, s.front, [0, 2 * U], [low, z - 20])
  for (const name of ['left', 'right', 'back'])
    blocks(k, false, s[name], [0, s[name].long], [low, top], shade(GREY, 0.8), { dirt: 0.7 })
  gate(k, s.front, way)
  strip(k, s.front, [0, from], [way[3], top], 2, shade(GREY, 0.7), 'Köy sıvası', { dirt: 0.8 })
  perforated(k, false, s.front, [from + 16, 2 * U - 46], [z + 112, z + 198], white, {
    wall: false,
    step: 54,
    hole: [14, 18],
    broken: [[2 * U - 130, z + 124, 15]],
  })
  // The name somebody painted on a dark band, and a yellow plate.
  strip(k, s.front, [from + 84, 2 * U - 96], [z + 62, z + 92], 1, paint(66, 66, 68))
  letters(k, 'AKTAŞ-1', 17, 2.4, paint(222, 222, 216), (x, y) =>
    s.front.at(from + 190 + x, z + 69 + y, 1.9),
  )
  plate(
    k,
    s.front,
    [from + 132, from + 188, z + 196, z + 236],
    paint(226, 200, 76),
    ['ÇAY ALIM', 'YERİ'],
    paint(90, 70, 20),
    7,
  )
  lid(k, [U, V], top)
  // Ivy falls over the gate.
  for (let n = 0; n < 16; n++)
    k.tuft(
      [-U - 20 + 130 * k.rand(), V + 6 + 26 * k.rand(), top - 76 + 60 * k.rand()],
      90,
      84,
      CELLS.sarmaşık,
      [132, 150, 92],
      2,
    )
}
const skirt = (k, side, [a, b], [w0, w1]) =>
  w1 - w0 > 2 &&
  k.wall(
    'Köy sıvası',
    { ...side, long: b - a, at: (s, w, o) => side.at(s + a, w, o) },
    [w0, w1],
    dye('Köy sıvası', shade(GREY, 0.8)),
    { fade: 1, dirt: 0.8 },
  )
export function kanat(k, { half: [U, V] }, ground) {
  const z = BASE - k.z,
    top = z + HIGH - 2,
    s = four(k, [-U, U, -V, V]),
    low = Math.min(ground(-U, V), ground(U, V)) - 50,
    grey = paint(178, 174, 166),
    door = [410, 560, z + 42, z + 204]
  for (const [a, b] of [
    [0, door[0]],
    [door[1], 2 * U],
  ])
    blocks(k, false, s.front, [a, b], [z - 20, top], grey, { dirt: 0.4 })
  blocks(k, false, s.front, [door[0], door[1]], [z - 20, door[2]], grey, { dirt: 0.5 })
  blocks(k, false, s.front, [door[0], door[1]], [door[3], top], grey, { dirt: 0.5 })
  skirt(k, s.front, [0, 2 * U], [low, z - 20])
  for (const name of ['left', 'right', 'back'])
    blocks(k, false, s[name], [0, s[name].long], [low, top], shade(GREY, 0.8), { dirt: 0.7 })
  hollow(k, false, s.front, door, GREY)
  for (let a = door[0] + 6; a < door[1]; a += 17)
    strip(k, s.front, [a, a + 9], [door[2] + 2, door[3] - 4], -12, paint(52, 46, 44))
  for (const q of [
    [door[0] - 24, door[0]],
    [door[1], door[1] + 22],
  ])
    strip(k, s.front, q, [z - 20, top], 4, paint(186, 180, 168), 'Köy sıvası', { dirt: 0.5 })
  strip(
    k,
    s.front,
    [door[0] - 24, door[1] + 22],
    [door[3], door[3] + 20],
    5,
    paint(182, 176, 164),
    'Köy sıvası',
    { dirt: 0.5 },
  )
  strip(k, s.front, [door[0], door[1]], [door[2] - 9, door[2]], 6, paint(196, 190, 176), 'Köy sıvası', {
    dirt: 0.5,
  })
  perforated(k, false, s.front, [34, 350], [z + 104, z + 190], grey, {
    wall: false,
    step: 54,
    hole: [14, 18],
    broken: [
      [140, z + 148, 42],
      [296, z + 120, 18],
    ],
  })
  perforated(k, false, s.front, [door[1] + 34, 2 * U - 10], [z + 104, z + 190], grey, {
    wall: false,
    step: 54,
    hole: [14, 18],
  })
  // A crack runs down the plaster below the broken place.
  let last = s.front.at(360, z + 150, 1)
  for (const [a, w] of [
    [352, 118],
    [360, 84],
    [346, 60],
    [352, 26],
    [344, -6],
  ]) {
    const next = s.front.at(a, z + w, 1)
    k.bar(last, next, 0.8, paint(60, 56, 52), 'Renk')
    last = next
  }
  lid(k, [U, V], top)
  strip(k, s.right, [0, 20], [low, top], 2, PALE, 'Köy sıvası', { dirt: 0.8 })
}
