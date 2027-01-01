// The second half of the houses on the slope between Soğuksu and the fork of İnce, from the bend at
// the fountain up to the last climb: the blue one, the yellow one, the old place for tea on its
// pillars, the pink one with the porch and the one whose brick gable stands right at the road.
import { paint } from './avlu-sekil.mjs'
import {
  BOARD,
  GREY,
  PALE,
  blocks,
  cover,
  gap,
  hollow,
  leaf,
  lean,
  pane,
  post,
  rail,
  row,
  skin,
  solar,
  stack,
  storey,
  strip,
} from './ince-ortak.mjs'
import { four } from './koy-ev.mjs'
import { CELLS } from './koy-doku.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { CONCRETE, column, perforated, pipe, saddle, slab, sloped } from './yamac-ortak.mjs'

// White blocks on a corner, a long one above a short one.
const quoins = (k, side, s, way, [w0, w1]) => {
  for (let w = w0, n = 0; w < w1 - 4; w += 34, n++) {
    const wide = n % 2 ? 20 : 28
    strip(k, side, way > 0 ? [s, s + wide] : [s - wide, s], [w + 1.5, Math.min(w + 33, w1)], 5, PALE)
  }
}

// Petrol blue with white frames around windows that have no glass yet.
function mavi(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(66, 108, 132),
    LOW = -230,
    RIDGE = [-110, 538],
    EAVES = [418, 208],
    s = four(k, [-U, U, -V, V]),
    turn = U - RIDGE[0],
    top = (x) =>
      x < turn
        ? EAVES[0] + ((RIDGE[1] - EAVES[0]) * x) / turn
        : RIDGE[1] - ((RIDGE[1] - EAVES[1]) * (x - turn)) / (2 * U - turn),
    framed = (side, o, wide = 13) => {
      const [a, b, c, d] = o
      hollow(k, far, side, o, paint(196, 196, 190))
      for (const q of [
        [a - wide, a],
        [b, b + wide],
      ])
        strip(k, side, q, [c - wide, d + wide], 7, PALE)
      for (const q of [
        [c - wide, c],
        [d, d + wide],
      ])
        strip(k, side, [a, b], q, 7, PALE)
    },
    // The gable toward the bend, then the one nobody saw.
    gable = [
      [136, 254, 262, 434],
      [600, 656, 380, 456],
      [862, 916, 216, 290],
      [196, 280, 34, 178],
      [556, 690, -18, 122],
      [862, 914, -24, 72],
    ],
    other = [
      [240, 360, 262, 400],
      [660, 790, 240, 380],
      [300, 440, 20, 160],
      [700, 830, 20, 160],
    ]
  sloped(k, s.back, LOW, top, 'Köy sıvası', shade(WALL, 1.32), {
    open: far ? [] : gable,
    bends: [turn],
    dirt: 0.1,
  })
  sloped(k, s.front, LOW, (x) => top(2 * U - x), 'Köy sıvası', WALL, {
    open: far ? [] : other,
    bends: [2 * U - turn],
    dirt: 0.1,
  })
  for (const o of gable) framed(s.back, o)
  for (const o of other) framed(s.front, o)
  // The long side: the balcony part stands out on the left, a white porch below it.
  const P = 374,
    long = [
      [491, 684, 304, 396],
      [420, 672, 30, 180],
    ]
  skin(k, far, s.right, [LOW, EAVES[0]], 'Köy sıvası', WALL, { open: long, ground, wear: 0.06 })
  for (const o of long) framed(s.right, o)
  const room = [70, 330, 36, 186]
  strip(k, s.right, [0, P], [0, 216], 1, paint(232, 232, 230), 'Köy sıvası')
  strip(k, s.right, [room[0], room[1]], [room[2], room[3]], 2, paint(38, 40, 44))
  strip(k, s.right, [room[0] - 8, room[1] + 8], [room[2] - 9, room[2]], 9, PALE)
  for (const q of [
    [room[0] - 6, room[0]],
    [196, 203],
    [room[1], room[1] + 6],
  ])
    strip(k, s.right, q, [room[2], room[3]], 5, paint(90, 92, 96))
  const box = [U, U + 150, V - P, V + 6],
    o = four(k, box)
  for (const name of ['front', 'right', 'back'])
    skin(k, far, o[name], [216, EAVES[0] + 2], 'Köy sıvası', WALL, {
      wear: 0.08,
      open: name === 'right' ? [[110, 270, 292, 392]] : [],
    })
  framed(o.right, [110, 270, 292, 392])
  k.face(
    'Köy sıvası',
    [
      [box[0], box[2], 216],
      [box[1], box[2], 216],
      [box[1], box[3], 216],
      [box[0], box[3], 216],
    ],
    dye('Köy sıvası', paint(232, 232, 230)),
    { out: [0, 0, -1], dim: 1.7, fade: 1 },
  )
  slab(k, [U, U + 150, V - P, V + 6], [-16, 0], paint(206, 204, 198))
  for (const name of ['front', 'right', 'back'])
    skin(k, far, o[name], [LOW, -14], 'Köy sıvası', WALL, { ground, wear: 0.15 })
  post(k, [box[1] - 10, box[2] + 10], [0, 216], 6, paint(92, 36, 34))
  post(k, [box[1] - 10, box[3] - 10], [0, 216], 6, paint(92, 36, 34))
  if (!far) {
    quoins(k, o.right, o.right.long, -1, [218, EAVES[0]])
    quoins(k, o.back, 0, 1, [218, EAVES[0]])
    quoins(k, s.right, P, 1, [0, 214])
    quoins(k, s.right, 2 * V, -1, [LOW + 90, EAVES[0]])
    quoins(k, s.back, 0, 1, [LOW + 90, EAVES[0]])
    quoins(k, s.back, 2 * U, -1, [LOW + 20, EAVES[1]])
    quoins(k, s.left, 0, 1, [LOW + 20, EAVES[1]])
  }
  skin(k, far, s.left, [LOW, EAVES[1]], 'Köy sıvası', WALL, {
    ground,
    open: far ? [] : row(2 * V, 3, 20, 120, 130),
    wear: 0.1,
  })
  for (const q of row(2 * V, 3, 20, 120, 130)) framed(s.left, q)
  // Dark metal: a flat side to the yard, a long steep one to the valley. Brown boards under it.
  const METAL = paint(62, 66, 74)
  saddle(
    k,
    far,
    [-U - 62, EAVES[1] - 34],
    [RIDGE[0], RIDGE[1] + 14],
    [U + 46, EAVES[0] + 6],
    [-V - 48, V + 52],
    { tint: METAL, wood: paint(178, 112, 58), trim: paint(40, 42, 48), thick: 16 },
  )
  lean(
    k,
    far,
    k.side([U + 30, V + 52], [U + 30, V - P - 30], [1, 0]),
    [0, P + 82],
    [0, 160],
    [EAVES[0] + 6, EAVES[0] - 14],
    { tint: METAL, wood: paint(178, 112, 58), trim: paint(40, 42, 48), thick: 14 },
  )
  stack(k, far, [-20, 150], [RIDGE[1] - 20, RIDGE[1] + 66], 30, GREY, 'Köy sıvası')
  solar(k, far, [330, -250, 452], { tanks: 2, tubes: true, wide: 210 })
  if (far) return
  // A box as a hat on the chimney, the lace of metal below the gutters, pipes down the recess.
  k.box('Renk', [-62, 22], [108, 192], [RIDGE[1] + 90, RIDGE[1] + 98], paint(34, 36, 40), { fade: 1 })
  const lace = (p, q, out) => {
    const edge = k.side(p, q, out),
      n = Math.round(edge.long / 15)
    k.slat(edge, [0, edge.long], [EAVES[0] - 12, EAVES[0] + 4], [-2, 12], paint(36, 38, 44), 'Renk', {
      fade: 1,
    })
    for (let j = 0; j < n; j++) {
      const a = (edge.long * j) / n
      k.face(
        'Renk',
        [
          edge.at(a, EAVES[0] - 12, 8),
          edge.at(a + 14, EAVES[0] - 12, 8),
          edge.at(a + 11, EAVES[0] - 23, 8),
          edge.at(a + 3, EAVES[0] - 23, 8),
        ],
        paint(52, 54, 60),
        { out: edge.n, fade: 1 },
      )
    }
  }
  lace([U + 46, V - P - 30], [U + 46, -V - 48], [1, 0])
  lace([U + 190, V + 52], [U + 190, V - P - 30], [1, 0])
  pipe(k, s.right, P + 22, [LOW + 80, EAVES[0] - 20], paint(54, 94, 116))
  k.bar(
    [U + 46, V - P - 24, EAVES[0] - 20],
    [U + 12, V - P - 24, EAVES[0] - 90],
    5,
    paint(54, 94, 116),
    'Renk',
  )
  strip(k, s.right, [P, 2 * V], [-16, 0], 7, PALE)
}

// Yellow, a balcony along the whole front under a wide violet roof, a small room added on the right.
function sari(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(232, 206, 130),
    F = V - 118,
    TOP = 560,
    s = four(k, [-U, U, -V, F])
  const low = [gap(250, 70, 96, 118), gap(520, 6, 92, 204), gap(840, 96, 124, 108)],
    up = [gap(210, 318, 190, 160), gap(540, 318, 190, 160), gap(870, 318, 190, 160)]
  skin(k, far, s.front, [-260, 270], 'Köy sıvası', WALL, { open: [low[0], low[2]], ground, wear: 0.16 })
  skin(k, far, s.front, [270, TOP], 'Köy sıvası', WALL, { open: up, wear: 0.08 })
  pane(k, far, s.front, low[0], { frame: paint(96, 64, 44), wall: WALL, lit: false })
  leaf(k, far, s.front, low[1], paint(96, 160, 196), paint(210, 220, 222))
  hollow(k, far, s.front, low[2], WALL)
  if (!far)
    for (let n = 0; n < 7; n++)
      strip(
        k,
        s.front,
        [low[2][0], low[2][1]],
        [low[2][2] + 4 + n * 15, low[2][2] + 9 + n * 15],
        4,
        paint(120, 64, 50),
      )
  up.forEach((o) =>
    pane(k, far, s.front, o, {
      frame: paint(196, 202, 206),
      wall: WALL,
      halves: 2,
      cross: 1,
      lit: true,
    }),
  )
  for (const name of ['left', 'right', 'back']) {
    const open = [
      ...row(s[name].long, name === 'right' ? 1 : 2, 70, 100, 110),
      ...row(s[name].long, 2, 330, 110, 130),
    ]
    skin(k, far, s[name], [-260, TOP], 'Köy sıvası', WALL, { open, ground, wear: 0.15 })
    for (const o of open) pane(k, far, s[name], o, { frame: PALE, wall: WALL })
  }
  // The balcony with its solid parapet and a dark iron rail above it.
  slab(k, [-U - 20, U + 10, F, V], [246, 262], WALL, 0.1)
  const edge = [
    k.side([-U - 20, V], [U + 10, V], [0, 1]),
    k.side([-U - 20, F], [-U - 20, V], [-1, 0]),
    k.side([U + 10, V], [U + 10, F], [1, 0]),
  ]
  for (const side of edge) {
    k.slat(side, [0, side.long], [222, 304], [-12, 0], dye('Köy sıvası', WALL), 'Köy sıvası', {
      fade: 1,
      dirt: 0.12,
    })
    k.slat(side, [0, side.long], [300, 306], [-14, 3], shade(PALE, 0.9), 'Renk', { fade: 1 })
  }
  const iron = paint(64, 60, 62)
  rail(k, far, [-U - 14, V - 6], [U + 4, V - 6], [300, 366], iron, 16)
  rail(k, far, [-U - 14, F], [-U - 14, V - 6], [300, 366], iron, 16)
  rail(k, far, [U + 4, F], [U + 4, V - 6], [300, 366], iron, 16)
  cover(k, far, [-U - 74, U + 60], [-V - 70, V + 62], TOP, 0.34, {
    tint: paint(92, 74, 116),
    gutter: paint(120, 66, 60),
    wood: paint(224, 214, 190),
    thick: 18,
  })
  // The room on the right with its red roof.
  storey(
    k,
    far,
    [U, U + 168, -260, 150],
    [-160, 486],
    'Köy sıvası',
    WALL,
    { left: { skip: true }, front: { windows: [[gap(84, 350, 62, 62)]] } },
    { ground },
  )
  cover(k, far, [U - 10, U + 212], [-300, 190], 486, 0.34, {
    tint: paint(140, 44, 56),
    gutter: undefined,
    wood: paint(214, 200, 176),
  })
  solar(k, far, [330, 60, TOP + 110], { tanks: 2, wide: 200 })
  if (far) return
  k.bar([150, -120, TOP + 150], [150, -120, TOP + 330], 2, paint(90, 92, 96), 'Renk')
  // A bench of boards and pots on the yard below.
  k.box(
    'Renk',
    [150, 330],
    [V + 40, V + 84],
    [ground(240, V + 60) + 38, ground(240, V + 60) + 43],
    BOARD,
    { fade: 1 },
  )
  for (const u of [170, 310])
    k.box(
      'Renk',
      [u - 4, u + 4],
      [V + 44, V + 80],
      [ground(u, V + 60) - 10, ground(u, V + 60) + 38],
      shade(BOARD, 0.7),
      { fade: 1 },
    )
}

// Once the third place for tea. Blocks black with moss, on pillars over the edge of the road.
function alimEski(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(78, 79, 75),
    TOP = 286,
    s = four(k, [-U, U, -V, V]),
    DARK = paint(70, 72, 70)
  for (const side of Object.values(s))
    blocks(k, far, side, [0, side.long], [0, TOP], side === s.front ? WALL : shade(WALL, 0.8), {
      dirt: 0.95,
    })
  const door = [500, 612],
    fields = [
      [40, 300],
      [330, 460],
      [660, 940],
      [1010, 1290],
      [1350, 1580],
    ]
  for (const f of fields)
    perforated(k, far, s.front, f, [92, 232], WALL, {
      wall: false,
      broken: f[0] === 660 ? [[760, 190, 34]] : [],
    })
  perforated(k, far, s.right, [120, 420], [150, 232], WALL, { wall: false, step: 80 })
  hollow(k, far, s.front, [door[0], door[1], 4, 226], DARK)
  // The slab and its beam, thicker in the middle, and a lid of concrete with grass on it.
  slab(k, [-U - 8, U + 8, -V - 8, V + 10], [-34, 2], paint(120, 118, 108), 0.9)
  slab(k, [-U - 22, U + 22, -V - 22, V + 26], [TOP, TOP + 16], paint(84, 86, 78), 0.95)
  slab(k, [-U + 30, U - 30, V - 40, V - 6], [-62, -34], paint(104, 102, 94), 0.9)
  // Pillars, whitewashed once, and the wall behind them.
  for (let n = 0; n < 6; n++) {
    const u = -U + 60 + ((2 * U - 110) * n) / 5
    for (const v of [V - 30, 20]) {
      const g = ground(u, v)
      if (g < -44)
        column(k, [u, v], [g - 60, -34], 17, v > 100 ? paint(172, 168, 156) : paint(130, 128, 118), 0.7)
    }
  }
  const back = four(k, [-U + 20, U - 20, -V, -60])
  for (const name of ['front', 'right', 'left'])
    blocks(k, far, back[name], [0, back[name].long], [-620, -34], paint(104, 104, 98), { dirt: 0.95 })
  if (far) return
  // The landing before the door, its lamp, a rail at the far corner.
  const [d0, d1] = [-U + door[0] - 60, -U + door[1] + 60]
  slab(k, [d0, d1, V, V + 96], [-14, -4], paint(78, 78, 72), 0.9)
  for (const u of [d0 + 10, d1 - 10])
    k.bar([u, V + 84, -14], [u, V + 4, -96], 2, paint(70, 58, 50), 'Renk')
  k.box('Renk', [d1 - 84, d1 - 54], [V + 8, V + 26], [TOP - 12, TOP + 10], paint(206, 208, 206), {
    fade: 1,
  })
  rail(k, far, [U - 4, -40], [U - 4, V - 10], [TOP + 16, TOP + 90], paint(80, 70, 64), 40)
  for (const [u, v, w, h] of [
    [200, 80, 120, 60],
    [-300, -60, 150, 54],
    [520, 120, 90, 46],
    [-620, 160, 110, 40],
    [60, 200, 70, 34],
  ])
    k.tuft([u, v, TOP + 14], w, h, CELLS.ot, paint(150, 160, 90), 3)
}

// One floor, pink, a red hipped roof with a white gutter, a porch on posts before the door.
function sacakli(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(208, 134, 128),
    TOP = 268,
    PORCH = [-120, U],
    F = V - 150,
    main = four(k, [-U, U, -V, F]),
    wing = four(k, [-U, PORCH[0], F, V]),
    white = { frame: PALE, wall: WALL, lit: true },
    low = [-240, TOP]
  const left = [gap(190, 76, 130, 150), gap(520, 76, 130, 150), gap(V + F - 110, 62, 180, 166)]
  const whole = k.side([-U, -V], [-U, V], [-1, 0])
  skin(k, far, whole, low, 'Köy sıvası', WALL, { open: left, ground, wear: 0.05 })
  for (const o of left) pane(k, far, whole, o, { ...white, halves: 2, cross: 0 })
  skin(k, far, wing.front, low, 'Köy sıvası', WALL, { ground, wear: 0.06 })
  skin(k, far, wing.right, low, 'Köy sıvası', WALL, { ground, wear: 0.06 })
  // Under the porch: the steel door with its ornament, a barred window on the far end.
  const face = k.side([PORCH[0], F], [U, F], [0, 1]),
    bars = gap(520, 78, 120, 130),
    door = gap(66, 2, 100, 212)
  skin(k, far, face, low, 'Köy sıvası', WALL, { open: [bars], ground, wear: 0.06 })
  pane(k, far, face, bars, { ...white })
  strip(k, face, [door[0] - 12, door[1] + 12], [0, door[3] + 12], 3, paint(222, 214, 196))
  leaf(k, far, face, door, paint(64, 52, 46), paint(44, 38, 36))
  if (!far) {
    for (let n = 0; n < 6; n++)
      strip(k, face, [door[0] + 18, door[1] - 18], [20 + 31 * n, 42 + 31 * n], 7, paint(92, 80, 70))
    strip(k, face, [door[0] + 26, door[1] - 26], [150, 190], 9, paint(140, 130, 116))
    for (let x = bars[0] + 12; x < bars[1]; x += 16)
      strip(k, face, [x, x + 2], [bars[2], bars[3]], 6, paint(50, 50, 54))
    strip(k, wing.front, [300, 312], [150, 166], 3, paint(160, 40, 40))
  }
  for (const name of ['right', 'back']) {
    const open = row(main[name].long, 2, 86, 120, 130)
    skin(k, far, main[name], low, 'Köy sıvası', WALL, { open, ground, wear: 0.06 })
    for (const o of open) pane(k, far, main[name], o, white)
  }
  slab(k, [PORCH[0], U, F, V + 30], [-16, 0], paint(186, 180, 168))
  skin(k, far, k.side([PORCH[0], V + 30], [U, V + 30], [0, 1]), [-240, -14], 'Köy sıvası', CONCRETE, {
    ground,
    wear: 0.4,
  })
  cover(k, far, [-U - 76, U + 76], [-V - 76, V + 70], TOP, 0.3, {
    tint: paint(164, 62, 62),
    gutter: paint(236, 236, 234),
    wood: paint(232, 226, 214),
    thick: 24,
  })
  // The eave of the porch reaches further out.
  const apron = k.side([PORCH[0] - 30, V + 60], [U + 90, V + 60], [0, 1])
  lean(k, far, apron, [0, apron.long], [0, 78], [TOP + 6, TOP - 14], {
    tint: paint(164, 62, 62),
    wood: paint(232, 226, 214),
    trim: paint(236, 236, 234),
    thick: 16,
  })
  const wood = paint(188, 140, 96)
  for (const u of [PORCH[0] + 40, 200, 340, U - 16]) post(k, [u, V + 16], [0, TOP - 4], 7, wood)
  if (far) return
  // White pipes at the corner and beside the door, a lintel of wood on the posts.
  k.bar([PORCH[0], V + 16, TOP - 8], [U, V + 16, TOP - 8], [7, 9], wood, 'Renk')
  k.bar([-U - 70, V + 64, TOP - 12], [-U - 4, V + 10, TOP - 66], 5.5, PALE, 'Renk')
  k.bar([-U + 4, V + 8, TOP - 66], [-U + 4, V + 8, -60], 5.5, PALE, 'Renk')
  k.bar([PORCH[0] + 52, V + 126, TOP - 20], [PORCH[0] + 52, V + 30, TOP - 74], 5.5, PALE, 'Renk')
  k.bar([PORCH[0] + 52, V + 30, TOP - 74], [PORCH[0] + 52, V + 30, -60], 5.5, PALE, 'Renk')
  // A low wall of blocks between the posts.
  for (const [a, b] of [
    [200, 340],
    [350, U],
  ])
    blocks(
      k,
      false,
      k.side([a, V + 30], [b, V + 30], [0, 1]),
      [0, b - a],
      [-16, 62],
      paint(176, 164, 130),
      { dirt: 0.5 },
    )
}

// The attic stands level with the road: a gable of raw brick with a blue door, the eaves of the brown
// roof come down to the slab. The floor below it is set back under beams.
function catiKatli(k, house, ground, far) {
  const [U, V] = house.half,
    BR = paint(196, 142, 118),
    BLUE = paint(36, 56, 92),
    TOP = 368,
    LOW = [-300, -18],
    PALEGREEN = paint(176, 186, 176),
    s = four(k, [-U, U, -V, V]),
    top = (x) => 10 + (TOP - 14) * (1 - Math.abs(x - U) / U),
    mid = U + 20,
    door = [mid - 50, mid + 50, 4, 214],
    w1 = [mid - 226, mid - 138, 74, 194],
    w2 = [mid + 138, mid + 216, 50, 158]
  sloped(k, s.front, 0, top, 'Köy tuğlası', BR, { open: [door, w1, w2], bends: [U], dirt: 0.12 })
  sloped(k, s.back, 0, top, 'Köy tuğlası', BR, {
    open: [[U - 60, U + 60, 90, 210]],
    bends: [U],
    dirt: 0.2,
  })
  hollow(k, far, s.back, [U - 60, U + 60, 90, 210], BR)
  // Door and shutters of blue planks.
  for (const [n, o] of [door, w1, w2].entries()) {
    k.slat(s.front, [o[0], o[1]], [o[2], o[3]], [-9, -5], BLUE, 'Renk', { fade: 1 })
    if (far) continue
    for (let x = o[0]; x < o[1] - 2; x += 17)
      k.slat(
        s.front,
        [x + 1, Math.min(o[1], x + 16)],
        [o[2] + 1, o[3] - 1],
        [-5, -3],
        shade(BLUE, 0.9 + 0.35 * k.rand()),
        'Renk',
        { fade: 1 },
      )
    for (const w of [o[2] + 18, o[3] - 26])
      k.slat(s.front, [o[0] + 4, o[1] - 4], [w, w + 9], [-3, -1], shade(BLUE, 1.2), 'Renk', { fade: 1 })
    for (const q of [
      [o[0] - 7, o[0]],
      [o[1], o[1] + 7],
    ])
      strip(k, s.front, q, [o[2], o[3] + 7], 3, shade(BLUE, 0.9))
    strip(k, s.front, [o[0], o[1]], [o[3], o[3] + 7], 3, shade(BLUE, 0.9))
    if (n !== 2) continue
    // The flag in the right one.
    const red = paint(186, 34, 42)
    k.face(
      'Renk',
      [
        [o[0] + 12, o[2] + 20],
        [o[0] + 62, o[2] + 14],
        [o[0] + 58, o[3] - 6],
        [o[0] + 8, o[3] - 8],
      ].map(([x, w]) => s.front.at(x, w, 1)),
      red,
      { out: [0, 1, 0], fade: 1 },
    )
    const moon = (r, x0, w0, tint, at) =>
      k.face(
        'Renk',
        Array.from({ length: 12 }, (_, j) =>
          s.front.at(x0 + r * Math.cos((j * Math.PI) / 6), w0 + r * Math.sin((j * Math.PI) / 6), at),
        ),
        tint,
        { out: [0, 1, 0], fade: 1 },
      )
    moon(11, o[0] + 36, o[3] - 44, PALE, 1.5)
    moon(9, o[0] + 36, o[3] - 48, red, 2)
    k.face(
      'Renk',
      Array.from({ length: 10 }, (_, j) => {
        const r = j % 2 ? 2.4 : 6,
          q = (j * Math.PI) / 5
        return s.front.at(o[0] + 36 + r * Math.cos(q), o[3] - 62 + r * Math.sin(q), 2)
      }),
      PALE,
      { out: [0, 1, 0], fade: 1 },
    )
  }
  if (!far) {
    // Hollow bricks that stand on end let some air in, a dark cable hangs from the ridge.
    for (const [x, w] of [
      [U - 330, 40],
      [U - 350, 92],
      [U - 170, 26],
      [mid + 100, 30],
      [U + 300, 34],
    ]) {
      strip(k, s.front, [x, x + 19], [w, w + 19], 1, paint(96, 48, 34))
      for (let n = 0; n < 9; n++)
        strip(
          k,
          s.front,
          [x + 1 + 6 * (n % 3), x + 5.5 + 6 * (n % 3)],
          [w + 1 + 6 * Math.floor(n / 3), w + 5.5 + 6 * Math.floor(n / 3)],
          1.6,
          paint(46, 26, 22),
        )
    }
    let last = s.front.at(U - 10, TOP - 20, 4)
    for (const [x, w] of [
      [U - 50, TOP - 60],
      [U - 74, TOP - 110],
      [U - 60, 236],
      [U - 40, 218],
    ]) {
      const next = s.front.at(x, w, 4)
      k.bar(last, next, 1.1, paint(30, 30, 32), 'Renk')
      last = next
    }
  }
  // The slab with its rough edge, the beams below it.
  slab(k, [-U - 22, U + 22, -V - 10, V + 26], [-18, 2], paint(168, 158, 136), 0.5)
  const inner = four(k, [-U + 70, U - 70, -V + 20, V - 120])
  const lows = {
    front: [[420, 530, -150, -52]],
    left: row(2 * V - 140, 2, -170, 120, 110),
    back: [],
    right: row(2 * V - 140, 2, -170, 120, 110),
  }
  for (const [name, side] of Object.entries(inner)) {
    skin(k, far, side, LOW, 'Köy sıvası', PALEGREEN, { ground, open: lows[name], wear: 0.25 })
    for (const o of lows[name])
      name === 'front'
        ? hollow(k, far, side, o, PALEGREEN)
        : pane(k, far, side, o, { frame: PALE, wall: PALEGREEN })
  }
  for (const u of [-U + 60, -170, 130, 400])
    k.box(
      'Köy sıvası',
      [u - 22, u + 22],
      [V - 140, V + 14],
      [-58, -18],
      dye('Köy sıvası', paint(214, 200, 176)),
      { fade: 1, dirt: 0.3, skip: 'f' },
    )
  for (const u of [-U + 90, 130, U - 90])
    column(
      k,
      [u, V - 126],
      [Math.min(-60, ground(u, V - 126) - 40), -18],
      14,
      paint(206, 204, 192),
      0.3,
    )
  saddle(k, far, [-U - 52, -14], [0, TOP + 22], [U + 52, -14], [-V - 46, V + 48], {
    tint: paint(104, 80, 68),
    wood: paint(120, 84, 60),
    trim: paint(84, 60, 48),
    thick: 14,
    dirt: 0.5,
  })
  for (const [u, v, h] of [
    [-300, -60, 300],
    [-150, -330, 400],
  ])
    stack(k, far, [u, v], [60, h], 21, paint(168, 158, 142), 'Köy sıvası')
  if (far) return
  // A cable along the beams, the electric box, the barrel for hot water on the roof.
  for (let n = 0; n < 8; n++)
    k.bar(
      [-U + 40 + 124 * n, V - 112, -64 - 10 * Math.abs(Math.sin(n * 1.7))],
      [-U + 164 + 124 * n, V - 112, -64 - 10 * Math.abs(Math.sin((n + 1) * 1.7))],
      1.6,
      paint(54, 48, 44),
      'Renk',
    )
  strip(k, inner.front, [64, 100], [-150, -102], 12, paint(222, 220, 212))
  k.turn(
    'Renk',
    [150, 120, TOP - 60],
    [
      [0, 0],
      [24, 0],
      [24, 74],
      [0, 74],
    ],
    paint(206, 208, 210),
    { around: 12, fade: 1 },
  )
}

export const HOMES = {
  'mavi ev': mavi,
  'sarı ev': sari,
  'eski alım yeri': alimEski,
  'saçaklı pembe ev': sacakli,
  'çatı katlı ev': catiKatli,
}
