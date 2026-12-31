// What the whole village shares: the mosque with its minaret, the coffee house on the square and the
// store houses on posts. Frames and sizes as in scripts/koy-ev.mjs.
import { STONE, paint } from './avlu-sekil.mjs'
import { write } from './avlu-kati.mjs'
import { CELLS } from './koy-doku.mjs'
import { AGED, CHESTNUT, HONEY, corners, four, hole, pot, steps } from './koy-ev.mjs'
import { DARK, GLASS, LIT, WHITE, shade } from './koy-sekil.mjs'

// Letters on a flat sign. `at(x, y)` is the place of a point of the text.
export function letters(k, text, size, stroke, tint, at) {
  write(
    {
      part: (name) => k.shape.part(name),
      point: (part, [x, y]) => k.point(part, at(x, y), [0, 0], tint),
    },
    text,
    size,
    stroke,
    tint,
  )
}
// A tall window with a round head.
function arched(k, side, mid, low, wide, high, lit) {
  const top = low + high - wide / 2,
    arc = (r, o, w = top) =>
      Array.from({ length: 11 }, (_, n) => {
        const q = Math.PI - (n / 10) * Math.PI
        return side.at(mid + r * Math.cos(q), w + r * Math.sin(q), o)
      }),
    [a, b] = [wide / 2, wide / 2 + 11],
    [bright, deep] = lit ? LIT : GLASS
  k.face(
    'Renk',
    [side.at(mid - a, low, 1.5), ...arc(a, 1.5), side.at(mid + a, low, 1.5)],
    (p) => (p[2] > top ? bright : deep),
    { glow: true },
  )
  // The stone frame stands out from the wall.
  const [inner, outer] = [arc(a, 7), arc(b, 7)],
    wall = arc(b, 0),
    glass = arc(a, 1.5),
    stone = paint(206, 198, 184)
  for (let n = 1; n < inner.length; n++) {
    k.face('Sıva', [inner[n - 1], outer[n - 1], outer[n], inner[n]], stone, { out: side.n })
    k.face('Sıva', [outer[n - 1], wall[n - 1], wall[n], outer[n]], stone, { out: [0, 0, 1] })
    k.face('Sıva', [inner[n - 1], glass[n - 1], glass[n], inner[n]], stone, {
      out: [0, 0, -1],
      dim: 2.4,
    })
  }
  for (const [s0, s1] of [
    [mid - b, mid - a],
    [mid + a, mid + b],
  ])
    k.slat(side, [s0, s1], [low, top], [0, 7], stone, 'Sıva')
  k.slat(side, [mid - b - 4, mid + b + 4], [low - 9, low], [0, 11], stone, 'Sıva')
  k.slat(side, [mid - 1.8, mid + 1.8], [low, top + a], [1.5, 4], shade(WHITE, 0.8), 'Renk')
  for (const w of [low + (top - low) * 0.36, low + (top - low) * 0.72, top])
    k.slat(side, [mid - a, mid + a], [w - 1.8, w + 1.8], [1.5, 3.6], shade(WHITE, 0.8), 'Renk')
}
const GOLD = paint(214, 170, 74)
const finial = (k, u, v, w, size = 1) => {
  k.turn(
    'Renk',
    [u, v, w],
    [
      [3 * size, 0],
      [2 * size, 18 * size],
      [7 * size, 24 * size],
      [2 * size, 31 * size],
      [5 * size, 36 * size],
      [1.6 * size, 42 * size],
      [1.2 * size, 54 * size],
    ],
    GOLD,
    { around: 8 },
  )
  // The crescent.
  const ring = Array.from(
      { length: 13 },
      (_, n) => -0.75 * Math.PI + (n / 12) * 1.5 * Math.PI + Math.PI * 1.5,
    ),
    at = (q, r, up) => [u + r * Math.cos(q) * size, v, w + (65 + up + r * Math.sin(q)) * size]
  for (let n = 1; n < ring.length; n++) {
    const [a, b] = [ring[n - 1], ring[n]]
    k.face('Renk', [at(a, 12, 0), at(b, 12, 0), at(b, 9.4, 1.8), at(a, 9.4, 1.8)], GOLD, {
      out: [0, 1, 0],
    })
  }
}

export function cami(k) {
  const body = [-520, 520, -480, 480],
    [PLINTH, HIGH] = [40, 520],
    white = paint(240, 236, 224),
    wood = shade(CHESTNUT, 0.95),
    lead = paint(118, 128, 138),
    sides = four(k, body),
    entry = hole(520, 170, PLINTH, 250)
  for (const [name, side] of Object.entries(sides)) {
    k.wall('Kaba taş', side, [-120, PLINTH + 60], [168, 156, 144], {
      open: name === 'front' ? [entry] : [],
    })
    k.wall('Sıva', side, [PLINTH + 60, HIGH], white, {
      open: name === 'front' ? [entry] : [],
      eave: 80,
    })
    k.slat(side, [-5, side.long + 5], [PLINTH + 54, PLINTH + 64], [0, 6], paint(206, 198, 184), 'Sıva')
    k.slat(side, [-8, side.long + 8], [HIGH - 22, HIGH - 4], [0, 9], paint(206, 198, 184), 'Sıva')
    for (const s of name === 'front' ? [160, 880] : name === 'back' ? [200, 840] : [180, 480, 780]) {
      arched(k, side, s, 150, 104, 210, name !== 'back')
      if (name !== 'front') arched(k, side, s, 402, 58, 82, true)
    }
    // Corner stones.
    for (const s of [0, side.long])
      for (let w = PLINTH + 66; w < HIGH - 40; w += 46)
        k.slat(
          side,
          s ? [s - 34 - (w % 3) * 5, s + 3] : [-3, 34 + (w % 3) * 5],
          [w, w + 40],
          [0, 3.5],
          shade([176, 164, 150], 0.9 + 0.2 * k.rand()),
          'Kaba taş',
        )
  }
  k.door(sides.front, entry, shade(wood, 0.95), { leaves: 2, deep: 22 })
  // The low outer roof, the drum and the dome of lead.
  k.roof([-600, 600], [-560, 560], HIGH, 0.3, { tint: paint(188, 90, 60), wood })
  k.turn(
    'Sıva',
    [0, 0, 0],
    [
      [372, HIGH + 40],
      [372, HIGH + 196],
      [388, HIGH + 200],
      [388, HIGH + 214],
      [366, HIGH + 216],
    ],
    white,
    { around: 24 },
  )
  for (let n = 0; n < 12; n++) {
    const q = ((n + 0.5) / 12) * 2 * Math.PI,
      out = [Math.cos(q), Math.sin(q)],
      p = (s) => [out[0] * 366 - out[1] * s, out[1] * 366 + out[0] * s],
      side = k.side(p(-60), p(60), out)
    arched(k, { ...side, at: (s, w, o = 0) => side.at(s, w, o + 5) }, 60, HIGH + 92, 44, 86, true)
  }
  k.turn(
    'Renk',
    [0, 0, HIGH + 214],
    Array.from({ length: 11 }, (_, n) => [
      366 * Math.cos((n / 10) * Math.PI * 0.5),
      292 * Math.sin((n / 10) * Math.PI * 0.5),
    ]),
    (a, b) => shade(lead, 0.94 + 0.1 * (b % 2)),
    { around: 28 },
  )
  finial(k, 0, 0, HIGH + 504, 1.7)
  // The covered place before the door.
  k.box('Kaba taş', [-520, 520], [480, 720], [-120, PLINTH], shade(STONE, 1.14), { skip: 'e' })
  steps(k, [-130, 130], 790, 720, PLINTH)
  for (const u of [-520, 130])
    k.box('Kaba taş', [u, u + 390], [720, 742], [-120, PLINTH + 30], shade(STONE, 1.05), { skip: 'e' })
  for (const u of [-500, -300, -110, 110, 300, 500]) {
    k.box('Kaba taş', [u - 13, u + 13], [686, 712], [PLINTH, PLINTH + 16], STONE, { skip: 'e' })
    k.box('Meşe', [u - 9, u + 9], [690, 708], [PLINTH + 16, 322], wood, { skip: 'ef' })
    for (const s of [-1, 1])
      if (Math.abs(u + s * 60) < 520) k.bar([u, 699, 262], [u + s * 52, 699, 314], 5, wood)
  }
  k.box('Meşe', [-524, 524], [688, 710], [312, 334], shade(wood, 0.85), { grain: 'u' })
  k.patches(
    'Kiremit',
    [
      [-560, 482, 424],
      [560, 482, 424],
      [560, 752, 330],
      [-560, 752, 330],
    ],
    paint(188, 90, 60),
    { out: [0, 0.3, 1], grain: [1, 0, 0] },
  )
  k.face(
    'Meşe',
    [
      [-560, 482, 410],
      [560, 482, 410],
      [560, 752, 318],
      [-560, 752, 318],
    ],
    shade(wood, 0.8),
    { out: [0, 0, -1], dim: 3 },
  )
  k.box('Meşe', [-560, 560], [748, 755], [312, 332], shade(wood, 0.75), { grain: 'u' })
  for (const s of [-1, 1])
    k.face(
      'Meşe',
      [
        [s * 560, 482, 424],
        [s * 560, 752, 330],
        [s * 560, 752, 316],
        [s * 560, 482, 408],
      ],
      shade(wood, 0.75),
      { out: [s, 0, 0] },
    )
  k.lamp(sides.front, 405, 245)
  k.lamp(sides.front, 635, 245)
  // The minaret.
  const [u, v] = [660, 260],
    shaft = paint(232, 226, 212),
    part = (rings, tint = shaft, material = 'Sıva') =>
      k.turn(material, [u, v, 0], rings, tint, { around: 12 })
  k.box('Kaba taş', [u - 118, u + 118], [v - 118, v + 118], [-120, 330], [172, 160, 148], { skip: 'e' })
  k.box('Sıva', [u - 126, u + 126], [v - 126, v + 126], [330, 346], paint(206, 198, 184))
  part([
    [116, 346],
    [84, 450],
    [80, 456],
    [84, 462],
    [76, 470],
  ])
  part([
    [76, 470],
    [72, 900],
    [70, 1296],
  ])
  for (const w of [700, 1000])
    part(
      [
        [73, w],
        [78, w + 4],
        [78, w + 14],
        [73, w + 18],
      ],
      paint(206, 198, 184),
    )
  part(
    [
      [70, 1296],
      [80, 1312],
      [80, 1322],
      [92, 1336],
      [92, 1346],
      [106, 1360],
      [106, 1372],
      [0, 1373],
    ],
    paint(214, 206, 192),
  )
  part(
    [
      [106, 1372],
      [106, 1450],
      [109, 1452],
      [109, 1460],
      [99, 1460],
      [99, 1372],
    ],
    shade(shaft, 0.96),
  )
  part([
    [56, 1372],
    [54, 1660],
  ])
  k.box('Renk', [u - 20, u + 20], [v + 50, v + 58], [1373, 1540], DARK)
  part(
    [
      [54, 1660],
      [66, 1668],
      [66, 1680],
      [0, 1682],
    ],
    paint(206, 198, 184),
  )
  part(
    [
      [66, 1680],
      [34, 1850],
      [0, 2020],
    ],
    lead,
    'Renk',
  )
  finial(k, u, v, 2012, 1.1)
  for (let n = 0; n < 6; n++) {
    const q = (n / 6) * 2 * Math.PI
    k.turn(
      'Renk',
      [u + 109 * Math.cos(q), v + 109 * Math.sin(q), 1462],
      [
        [4, 0],
        [6, 5],
        [4, 11],
        [0, 13],
      ],
      LIT[0],
      { around: 6, glow: true },
    )
  }
}

export function kahve(k) {
  const body = [-620, 620, -340, 340],
    [FLOOR, HIGH] = [30, 318],
    wood = shade(CHESTNUT, 1.05),
    plaster = paint(240, 228, 200),
    tile = paint(190, 92, 60),
    sides = four(k, body),
    open = {
      front: [
        hole(190, 210, FLOOR + 72, 150),
        hole(450, 170, FLOOR + 72, 150),
        hole(1010, 230, FLOOR + 72, 150),
      ],
      back: [hole(280, 100, FLOOR + 90, 110), hole(960, 100, FLOOR + 90, 110)],
      left: [hole(340, 180, FLOOR + 78, 140)],
      right: [hole(340, 180, FLOOR + 78, 140)],
    },
    entry = hole(700, 160, FLOOR, 216)
  for (const [name, side] of Object.entries(sides)) {
    const holes = name === 'front' ? [...open.front, entry] : open[name]
    k.wall('Kaba taş', side, [-90, FLOOR + 50], STONE, { open: name === 'front' ? [entry] : [] })
    k.wall('Sıva', side, [FLOOR + 50, HIGH], plaster, { open: holes, eave: 50 })
    k.slat(side, [0, side.long], [FLOOR + 46, FLOOR + 56], [0, 5], wood)
    for (const o of open[name]) k.window(side, o, { frame: wood, lit: true, bars: [2, 1] })
  }
  corners(k, body, [FLOOR + 50, HIGH], shade(wood, 0.9), 8)
  k.door(sides.front, entry, wood, { glass: true, lit: true, leaves: 2 })
  k.lamp(sides.front, 602, 226)
  k.lamp(sides.front, 798, 226)
  // The veranda with tables and low stools.
  k.box('Avlu yolu', [-620, 620], [340, 600], [-90, FLOOR], paint(214, 206, 196), { skip: 'e' })
  k.box('Kaba taş', [-30, 190], [600, 640], [-60, 15], shade(STONE, 1.12), { skip: 'e' })
  for (const u of [-610, -330, -40, 200, 410, 610]) {
    k.box('Meşe', [u - 8, u + 8], [578, 594], [FLOOR, 284], wood, { skip: 'ef' })
    for (const s of [-1, 1])
      if (Math.abs(u + s * 60) < 620) k.bar([u, 586, 226], [u + s * 50, 586, 276], 4.5, wood)
  }
  k.box('Meşe', [-622, 622], [577, 595], [274, 294], shade(wood, 0.85), { grain: 'u' })
  for (const [a, b] of [
    [-602, -338],
    [-322, -48],
    [208, 402],
    [418, 602],
  ])
    k.railing([a, 586], [b, 586], [FLOOR, FLOOR + 80], wood, { cross: true })
  for (const u of [-612, 612]) k.railing([u, 580], [u, 346], [FLOOR, FLOOR + 80], wood, { cross: true })
  for (const u of [-470, -190, 330, 510]) table(k, [u, 462, FLOOR], 0.86)
  k.roof([-690, 690], [-410, 372], HIGH + 8, 0.52, { tint: tile, wood: shade(wood, 0.7) })
  k.patches(
    'Kiremit',
    [
      [-690, 366, HIGH + 12],
      [690, 366, HIGH + 12],
      [690, 650, 292],
      [-690, 650, 292],
    ],
    tile,
    { out: [0, 0.2, 1], grain: [1, 0, 0] },
  )
  k.face(
    'Meşe',
    [
      [-690, 340, HIGH],
      [690, 340, HIGH],
      [690, 650, 280],
      [-690, 650, 280],
    ],
    shade(wood, 0.7),
    { out: [0, 0, -1], dim: 3 },
  )
  k.box('Meşe', [-690, 690], [646, 653], [272, 294], shade(wood, 0.7), { grain: 'u' })
  k.chimney([-300, -80], [HIGH + 60, HIGH + 260], 30)
  k.chimney([360, -80], [HIGH + 60, HIGH + 240], 26)
  // The sign over the steps.
  k.box('Meşe', [-120, 280], [655, 662], [250, 304], shade(DARK, 1.2), { grain: 'u' })
  letters(k, 'KÖY KAHVESİ', 27, 4.6, paint(250, 226, 170), (x, y) => [80 + x, 663, 263 + y])
  pot(k, [-8, 560, FLOOR], undefined, 1.2)
  pot(k, [170, 560, FLOOR], paint(255, 214, 120), 1.2)
}
// A small square table with four stools and tea on it.
export function table(k, [u, v, w], size = 1) {
  const wood = shade(HONEY, 0.95),
    s = (n) => n * size
  k.box('Meşe', [u - s(38), u + s(38)], [v - s(38), v + s(38)], [w + s(70), w + s(74)], wood, {
    grain: 'u',
  })
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      k.box(
        'Meşe',
        [u + a * s(31) - 2.4, u + a * s(31) + 2.4],
        [v + b * s(31) - 2.4, v + b * s(31) + 2.4],
        [w, w + s(70)],
        shade(wood, 0.8),
        { skip: 'ef' },
      )
  for (const [a, b] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const [x, y] = [u + a * s(66), v + b * s(66)]
    k.box(
      'Meşe',
      [x - s(17), x + s(17)],
      [y - s(17), y + s(17)],
      [w + s(41), w + s(45)],
      shade(wood, 1.12),
      { grain: 'v' },
    )
    for (const p of [-1, 1])
      for (const q of [-1, 1])
        k.box(
          'Meşe',
          [x + p * s(14) - 1.8, x + p * s(14) + 1.8],
          [y + q * s(14) - 1.8, y + q * s(14) + 1.8],
          [w, w + s(41)],
          shade(wood, 0.8),
          { skip: 'ef' },
        )
  }
  for (const [a, b] of [
    [14, 16],
    [-17, -10],
  ]) {
    k.turn(
      'Renk',
      [u + s(a), v + s(b), w + s(74)],
      [
        [6.5, 0],
        [6.8, 1],
        [3, 1.4],
        [2.4, 4],
        [3.2, 8.6],
        [0, 8],
      ],
      (q) => (q < 3 ? WHITE : paint(170, 58, 22)),
      { around: 9 },
    )
  }
}

export function serender(k) {
  const wood = AGED,
    [FLOOR, HIGH] = [232, 440],
    half = [238, 192],
    body = [-half[0], half[0], -half[1], half[1]]
  // Six posts, each with a round board that no mouse gets past.
  for (const u of [-190, 0, 190])
    for (const v of [-150, 150]) {
      k.box('Kaba taş', [u - 21, u + 21], [v - 21, v + 21], [-60, 14], STONE, { skip: 'e' })
      k.box('Meşe', [u - 10, u + 10], [v - 10, v + 10], [14, 196], shade(wood, 0.9), { skip: 'ef' })
      k.turn(
        'Meşe',
        [u, v, 0],
        [
          [12, 180],
          [31, 186],
          [31, 193],
          [0, 194],
        ],
        shade(wood, 1.15),
        { around: 14 },
      )
      k.box('Meşe', [u - 10, u + 10], [v - 10, v + 10], [193, 212], shade(wood, 0.9), { skip: 'ef' })
    }
  for (const v of [-150, 150])
    k.box('Meşe', [-262, 262], [v - 10, v + 10], [204, 222], shade(wood, 0.85), { grain: 'u' })
  k.box('Meşe', [-262, 262], [-214, 262], [222, FLOOR], shade(wood, 1.05), { grain: 'v' })
  const entry = hole(238, 84, FLOOR, 168)
  for (const [name, side] of Object.entries(four(k, body))) {
    k.wall('Meşe', side, [FLOOR, HIGH - 48], wood, {
      boards: 24,
      open: name === 'front' ? [entry] : [],
    })
    // Air passes through the slats below the roof.
    k.wall(
      'Renk',
      { ...side, at: (s, w, o = 0) => side.at(s, w, o - 8) },
      [HIGH - 48, HIGH],
      paint(40, 32, 26),
      {},
    )
    for (let s = 6; s < side.long - 6; s += 15)
      k.slat(side, [s, s + 6], [HIGH - 48, HIGH], [-4, 0], shade(wood, 1.1))
    if (name === 'front') k.door(side, entry, shade(wood, 0.95))
  }
  corners(k, body, [FLOOR, HIGH], shade(wood, 0.8), 8)
  k.railing([-254, 254], [-60, 254], [FLOOR, FLOOR + 78], wood)
  k.railing([60, 254], [254, 254], [FLOOR, FLOOR + 78], wood)
  for (const u of [-254, 254])
    k.box('Meşe', [u - 6, u + 6], [246, 258], [FLOOR, HIGH - 14], wood, { skip: 'ef' })
  k.roof([-300, 300], [-256, 318], HIGH, 0.56, { tint: paint(160, 88, 66), wood: shade(wood, 0.7) })
  // The ladder, corn cobs that dry below the eaves, a basket between the posts.
  for (const u of [-24, 24]) k.bar([u, 322, 0], [u, 262, FLOOR + 6], [3, 4], shade(wood, 1.1))
  for (let n = 1; n < 9; n++) {
    const t = n / 9
    k.bar([-24, 322 - 60 * t, FLOOR * t], [24, 322 - 60 * t, FLOOR * t], 2.6, shade(wood, 1.2))
  }
  for (let u = -200; u <= 200; u += 16)
    if (Math.abs(u) > 56)
      k.turn(
        'Renk',
        [u, half[1] + 5, HIGH - 92 - 8 * ((u / 16) & 1)],
        [
          [0, 0],
          [4.4, 5],
          [4.6, 20],
          [2.4, 27],
          [0, 30],
        ],
        shade(paint(238, 176, 58), 0.85 + 0.3 * k.rand()),
        { around: 6 },
      )
  k.turn(
    'Renk',
    [0, 0, 0],
    [
      [17, 0],
      [24, 40],
      [25, 44],
      [21, 43],
      [0, 34],
    ],
    paint(158, 116, 72),
    { around: 12 },
  )
  k.tuft([0, 0, 30], 44, 34, CELLS.yaprak, paint(150, 160, 90), 2)
}
