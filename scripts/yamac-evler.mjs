// The houses on the slope between Soğuksu and the fork of İnce, each after the photos that show it.
// The first half of them, down to the place for tea; the other half is in scripts/yamac-evler-2.mjs.
// Nobody photographed their rear sides, those are kept plain. Places and heights: src/yamac.ts.
import { paint } from './avlu-sekil.mjs'
import {
  BOARD,
  GREY,
  PALE,
  RAW,
  SLATE,
  blocks,
  cover,
  gables,
  gap,
  hollow,
  lean,
  pane,
  post,
  rail,
  row,
  skin,
  stack,
  storey,
  strip,
} from './ince-ortak.mjs'
import { four } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { HOMES as MORE } from './yamac-evler-2.mjs'
import { CONCRETE, column, pipe as tube, slab } from './yamac-ortak.mjs'

const CREAM = paint(226, 220, 206),
  WHITE = paint(228, 227, 222),
  BRICK = paint(202, 124, 92),
  MAROON = paint(70, 40, 56)
const pipe = (k, side, s, w, tint = PALE) => tube(k, side, s, w, tint)

// Right at the road: a garage behind dark sheet metal, brick beside it, and cream plaster above that
// hangs out over both. Its rear half has raw brick under a roof of its own.
function garajli(k, house, ground, far) {
  const [U, V] = house.half,
    low = four(k, [-40, U, -V, V]),
    back = four(k, [-U, -40, -V, V - 90]),
    BAND = [232, 318],
    TOP = 668,
    gate = [34, 2 * V - 34, -30, 232]
  // The garage front: a dark opening closed with upright sheets, blocks over it, concrete beside it.
  skin(k, far, low.right, [-90, BAND[0]], 'Köy sıvası', CONCRETE, { ground, wear: 0.35, open: [gate] })
  strip(k, low.right, gate.slice(0, 2), gate.slice(2), 3, paint(46, 47, 50), 'Köy sacı', { dirt: 0.2 })
  if (!far) {
    for (let s = gate[0] + 12; s < gate[1]; s += 24)
      strip(k, low.right, [s, s + 5], [gate[2], gate[3] - 3], 6, paint(58, 59, 62))
    strip(k, low.right, [250, 257], [gate[2], gate[3]], 8, paint(20, 20, 22))
    strip(k, low.right, [262, 268], [86, 104], 11, paint(150, 150, 146))
  }
  blocks(k, far, low.right, [0, low.right.long], BAND, paint(168, 168, 164))
  // Toward the road: brick between two columns, a white window, grey plaster at the foot.
  const win = gap(185, 92, 96, 150)
  skin(k, far, low.front, [-90, 46], 'Köy sıvası', CONCRETE, { ground, wear: 0.5 })
  skin(k, far, low.front, [46, BAND[1]], 'Köy tuğlası', BRICK, { open: [win], wear: 0.1 })
  pane(k, far, low.front, win, { frame: PALE, wall: BRICK, lit: false, cross: 1 })
  for (const s of [
    [low.front.long - 46, low.front.long],
    [0, 26],
  ])
    strip(k, low.front, s, [-90, BAND[1]], 3, CONCRETE, 'Köy sıvası', { dirt: 0.5 })
  if (!far) {
    // The shelf of two boards and a meter under the floor above.
    strip(k, low.front, [300, 308], [0, BAND[1]], 7, paint(70, 68, 64))
    strip(k, low.front, [326, 350], [150, 190], 12, paint(206, 206, 200))
  }
  for (const side of [low.back, back.back, back.left])
    skin(k, far, side, [-120, BAND[1]], 'Köy sıvası', CONCRETE, { ground, wear: 0.4 })
  skin(k, far, back.front, [-120, BAND[1]], 'Köy sıvası', CONCRETE, { ground, wear: 0.5 })
  // The floor above, its underside and its windows.
  const near = [-40, U + 12, -V, V + 34],
    rear = [-U - 46, -40, -V, V + 58],
    a = four(k, near),
    b = four(k, rear),
    WALL = CREAM,
    big = gap(low.front.long * 0.52, 408, 190, 152),
    side = gap(290, 408, 200, 160),
    tall = [gap(118, 372, 84, 205), gap(262, 396, 88, 158)]
  for (const box of [near, rear])
    k.face(
      'Köy sıvası',
      [
        [box[0], box[2], BAND[1]],
        [box[1], box[2], BAND[1]],
        [box[1], box[3], BAND[1]],
        [box[0], box[3], BAND[1]],
      ],
      dye('Köy sıvası', shade(WALL, 0.9)),
      { out: [0, 0, -1], dim: 1.5, fade: 1 },
    )
  skin(k, far, a.front, [BAND[1], TOP], 'Köy sıvası', WALL, { open: [big], wear: 0.2 })
  skin(k, far, a.right, [BAND[1], TOP], 'Köy sıvası', WALL, { open: [side], wear: 0.2 })
  skin(k, far, a.back, [BAND[1], TOP], 'Köy sıvası', WALL)
  pane(k, far, a.front, big, { frame: PALE, wall: WALL, halves: 3, lit: false })
  pane(k, far, a.right, side, { frame: PALE, wall: WALL, halves: 2, lit: false })
  skin(k, far, b.front, [BAND[1], TOP - 42], 'Köy sıvası', WALL, { open: tall, wear: 0.3 })
  skin(k, far, b.left, [BAND[1], TOP - 42], 'Köy sıvası', WALL, { wear: 0.3 })
  skin(k, far, b.back, [BAND[1], TOP - 42], 'Köy sıvası', WALL)
  for (const o of tall) pane(k, far, b.front, o, { frame: PALE, wall: WALL, halves: 1, lit: false })
  strip(k, b.right, [0, 24], [BAND[1], TOP - 42], 1, WALL, 'Köy sıvası')
  if (!far) {
    // A crack with old plaster, a hook, the cable that comes in.
    for (const [s, w] of [
      [96, 590],
      [99, 583],
      [97, 577],
    ])
      strip(k, a.right, [s, s + 5], [w, w + 9], 2, paint(140, 130, 116))
    pipe(k, a.front, 8, [BAND[1] + 4, TOP - 6], paint(206, 204, 198))
  }
  // A flat roof of grey sheets on old beams, with a white gutter over the garage.
  const end = k.side([U + 58, V + 92], [U + 58, -V - 40], [1, 0])
  lean(
    k,
    far,
    k.side([-52, V + 92], [-52, -V - 40], [1, 0]),
    [0, end.long],
    [0, U + 110],
    [738, TOP + 8],
    {
      tint: paint(96, 96, 98),
      wood: paint(112, 96, 78),
      trim: paint(122, 108, 90),
      thick: 20,
    },
  )
  strip(k, end, [0, end.long], [TOP - 14, TOP + 12], 14, paint(206, 206, 204))
  k.face(
    'Köy tuğlası',
    [
      [-40, V + 34, TOP],
      [U + 12, V + 34, TOP],
      [-40, V + 34, 722],
    ],
    dye('Köy tuğlası', BRICK),
    { out: [0, 1, 0], fade: 1 },
  )
  const ridge = [rear[0] - 40, rear[1] + 10]
  cover(k, far, ridge, [-V - 50, V + 104], TOP - 48, 0.66, {
    tint: paint(104, 38, 52),
    hip: false,
    across: true,
    gutter: undefined,
    wood: paint(150, 124, 96),
  })
  gables(k, far, [rear[0], rear[1]], [-V, V + 58], TOP - 46, 0.66, 'Köy tuğlası', BRICK, {
    across: true,
  })
  if (far) return
  const loft = b.front
  strip(k, loft, [150, 232], [TOP - 2, TOP + 84], 2, paint(36, 34, 34))
  strip(k, loft, [186, 194], [TOP - 2, TOP + 84], 4, BOARD)
  // Iron that waits for another floor, and a small antenna.
  for (const [u, v] of [
    [300, 200],
    [300, -180],
    [230, 210],
    [120, -190],
  ])
    for (let n = 0; n < 4; n++)
      k.bar(
        [u + 8 * (n % 2), v + 8 * (n >> 1), 690],
        [u + 8 * (n % 2), v + 8 * (n >> 1), 810 + 40 * k.rand()],
        0.9,
        paint(96, 70, 56),
        'Renk',
      )
  k.bar([330, 60, 690], [330, 60, 900], 1.6, paint(150, 152, 156), 'Renk')
  for (const w of [860, 880, 894]) k.bar([300, 60, w], [360, 60, w], 0.8, paint(150, 152, 156), 'Renk')
}

// White plaster on grey blocks, a belt of brick above it, corrugated metal on top. The room at the
// corner hangs out over the door.
function oluklu(k, house, ground, far) {
  const [U, V] = house.half,
    FLOOR = 196,
    BELT = [642, 686],
    TOP = 806,
    lower = four(k, [-U + 140, U, -V, V]),
    upper = four(k, [-U, U, -V, V]),
    GROUND = paint(112, 112, 106)
  skin(k, far, lower.front, [-420, FLOOR], 'Köy sıvası', WHITE, { ground, wear: 0.3 })
  blocks(
    k,
    far,
    { ...lower.front, at: (s, w, o) => lower.front.at(s + 150, w, o + 2) },
    [0, 2 * U - 290],
    [-420, FLOOR],
    GROUND,
    { dirt: 0.8 },
  )
  for (const name of ['left', 'right', 'back'])
    skin(k, far, lower[name], [-420, FLOOR], 'Köy sıvası', name === 'left' ? WHITE : GROUND, {
      ground,
      wear: 0.5,
    })
  const door = gap(250, -36, 96, 210),
    small = gap(520, 60, 80, 110)
  strip(k, lower.left, [door[0], door[1]], [door[2], door[3]], 4, paint(170, 150, 128))
  pane(k, far, lower.left, small, { frame: PALE, wall: WHITE, lit: false, sill: false })
  k.face(
    'Köy sıvası',
    [
      [-U, -V, FLOOR],
      [-U + 140, -V, FLOOR],
      [-U + 140, V, FLOOR],
      [-U, V, FLOOR],
    ],
    dye('Köy sıvası', WHITE),
    { out: [0, 0, -1], dim: 1.7, fade: 1 },
  )
  const wins = {
    front: [gap(2 * U * 0.41, 404, 150, 166)],
    left: [gap(150, 404, 120, 160), gap(470, 404, 120, 160)],
    right: [gap(380, 404, 140, 150)],
    back: [],
  }
  for (const [name, side] of Object.entries(upper)) {
    skin(k, far, side, [FLOOR, BELT[0]], 'Köy sıvası', WHITE, { open: wins[name], wear: 0.14 })
    for (const o of wins[name]) pane(k, far, side, o, { frame: PALE, wall: WHITE, room: 2, lit: false })
    strip(k, side, [-4, side.long + 4], BELT, 10, paint(206, 204, 198), 'Köy sıvası', { dirt: 0.5 })
    skin(k, far, side, [BELT[1], TOP], 'Köy tuğlası', paint(176, 108, 82), { wear: 0.35 })
  }
  // Roof: blue grey waves that fall toward the valley, a dark board below their edge.
  lean(
    k,
    far,
    k.side([-U - 46, -V - 30], [U + 40, -V - 30], [0, 1]),
    [0, 2 * U + 86],
    [0, 2 * V + 90],
    [TOP + 128, TOP + 16],
    {
      tint: paint(118, 132, 150),
      wood: paint(74, 78, 74),
      trim: paint(52, 62, 62),
      thick: 24,
    },
  )
  for (const u of [-U, U])
    k.face(
      'Köy tuğlası',
      [
        [u, -V, TOP],
        [u, V, TOP],
        [u, -V, TOP + 112],
      ],
      dye('Köy tuğlası', paint(176, 108, 82)),
      { out: [Math.sign(u), 0, 0], fade: 1 },
    )
  if (far) return
  k.dish([-U - 12, V - 60, 640], 0.6)
  // A flag on its stick at the corner, and the cable that hangs along the wall.
  k.face(
    'Renk',
    [
      [-U - 8, V - 6, 800],
      [-U - 8, V + 46, 792],
      [-U - 8, V + 40, 690],
      [-U - 8, V - 8, 700],
    ],
    paint(190, 40, 46),
    { out: [-1, 0, 0], fade: 1 },
  )
  let last = upper.front.at(4, 560, 3)
  for (const [s, w] of [
    [60, 470],
    [150, 380],
    [240, 300],
    [340, 226],
    [400, 200],
  ]) {
    const next = upper.front.at(s, w, 3)
    k.bar(last, next, 0.9, paint(40, 40, 42), 'Renk')
    last = next
  }
}

// A white house with its long side to the valley. A gable of brick stands over the middle of it, in a
// wide frame of pale boards, old tiles to both sides.
function alinlikli(k, house, ground, far) {
  const [U, V] = house.half,
    TOP = 292,
    WALL = paint(214, 214, 212),
    sides = four(k, [-U, U, -V, V]),
    wins = [gap(150, 74, 190, 118), gap(478, 118, 82, 76), gap(720, 66, 150, 130)]
  skin(k, far, sides.front, [-330, TOP], 'Köy sıvası', WALL, { open: wins, ground, wear: 0.42 })
  wins.forEach((o, n) =>
    pane(k, far, sides.front, o, {
      frame: n ? PALE : paint(150, 146, 138),
      wall: WALL,
      halves: n ? 2 : 4,
      cross: n ? 0 : 1,
      lit: n === 2,
    }),
  )
  for (const name of ['left', 'right', 'back']) {
    const open = name === 'back' ? [] : row(sides[name].long, 2, 84, 110, 110)
    skin(k, far, sides[name], [-330, TOP], 'Köy sıvası', WALL, { open, ground, wear: 0.4 })
    for (const o of open) pane(k, far, sides[name], o, { frame: PALE, wall: WALL })
  }
  const tiles = {
    tiles: 'Köy kiremidi',
    tint: paint(104, 74, 62),
    moss: 0.5,
    gutter: undefined,
    wood: paint(150, 136, 116),
  }
  cover(k, far, [-U - 56, U + 50], [-V - 50, V + 56], TOP, 0.4, { ...tiles, across: false })
  // The gable in the middle: brick, an open window in three parts, its roof in front of the other.
  const [g0, g1] = [-330, 400],
    mid = (g0 + g1) / 2,
    p = 0.46
  gables(k, far, [g0 + 20, g1 - 20], [V - 40, V + 1], TOP - 2, p, 'Köy tuğlası', paint(192, 118, 90), {
    across: true,
  })
  cover(k, far, [g0 - 30, g1 + 30], [-40, V + 74], TOP - 12, p, {
    ...tiles,
    hip: false,
    across: true,
    thick: 26,
    wood: paint(190, 180, 158),
  })
  if (!far) {
    const front = k.side([g0, V + 1], [g1, V + 1], [0, 1])
    hollow(
      k,
      far,
      { ...front, at: (s, w, o) => front.at(s, w, o + 26) },
      [mid - g0 - 86, mid - g0 + 86, TOP + 20, TOP + 118],
      RAW,
    )
    for (const s of [-88, -30, 26, 82])
      strip(k, front, [mid - g0 + s, mid - g0 + s + 7], [TOP + 18, TOP + 120], 27, paint(214, 208, 196))
    strip(k, front, [mid - g0 - 90, mid - g0 + 90], [TOP + 116, TOP + 124], 27, paint(214, 208, 196))
    // Poles that lean on the wall, a tub and the trellis of a vine.
    for (let n = 0; n < 7; n++)
      k.bar(
        [-U + 20 + 26 * n, V + 90 + 12 * k.rand(), -90],
        [-U + 30 + 30 * n, V + 6, 210 + 50 * k.rand()],
        1.8,
        shade(BOARD, 0.8 + 0.3 * k.rand()),
        'Renk',
      )
  }
  stack(k, far, [-120, -60], [TOP + 120, TOP + 268], 20, paint(150, 92, 72))
  if (!far) k.bar([-120, -60, TOP + 268], [-120, -60, TOP + 330], 7, paint(120, 122, 124), 'Renk')
}

// Small, beige, one floor above its cellar, a hipped roof of dark maroon metal.
function bej(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(206, 186, 142),
    TOP = 372
  const all = storey(
    k,
    far,
    [-U, U, -V, V],
    [-380, TOP],
    'Köy sıvası',
    WALL,
    {
      right: { windows: [[gap(300, 196, 96, 92)], [gap(620, 196, 96, 92)]] },
      front: { windows: row(2 * U, 3, 176, 120, 130).map((o) => [o]), doors: [] },
      left: { windows: row(2 * V, 2, 176, 110, 130).map((o) => [o]) },
    },
    { ground },
  )
  cover(k, far, [-U - 74, U + 74], [-V - 74, V + 74], TOP, 0.42, {
    tint: paint(66, 32, 46),
    gutter: paint(226, 222, 212),
  })
  if (far) return
  // A blue sheet over a stack of wood beside the corner.
  const s = all.right
  k.box(
    'Renk',
    [U + 6, U + 92],
    [V - 300, V - 120],
    [ground(U + 50, V - 200) - 20, ground(U + 50, V - 200) + 96],
    paint(56, 96, 170),
    { fade: 1 },
  )
  strip(k, s, [40, 48], [0, TOP - 20], 8, PALE)
}

// Three floors of dark grey with white bands between them, a glazed corner over the road.
function bantli(k, house, ground, far) {
  const [U, V] = house.half,
    GREYS = paint(74, 80, 88),
    BAND = paint(222, 222, 220),
    [A, B, TOP] = [186, 494, 838],
    low = four(k, [-U + 46, U, -V, V - 24]),
    up = four(k, [-U, U, -V, V]),
    frame = (side, o, options = {}) => {
      const [a, b, c, d] = o
      if (!far) {
        for (const s of [
          [a - 20, a],
          [b, b + 20],
        ])
          strip(k, side, s, [c - 20, d + 20], 7, BAND, 'Köy sıvası')
        for (const w of [
          [c - 20, c],
          [d, d + 20],
        ])
          strip(k, side, [a, b], w, 7, BAND, 'Köy sıvası')
      }
      pane(k, far, side, o, { frame: PALE, wall: BAND, ...options })
    }
  const plans = {
    front: [
      [gap(160, A + 66, 214, 146), { halves: 2, cross: 1 }],
      [gap(564, A + 66, 170, 146), { halves: 2, cross: 1 }],
      [gap(752, A + 66, 120, 146)],
    ],
    right: [[gap(200, A + 66, 150, 146)], [gap(560, A + 66, 150, 146)]],
    left: [[gap(200, A + 66, 150, 146)], [gap(560, A + 66, 150, 146)]],
    back: [[gap(300, A + 80, 90, 90)], [gap(700, A + 80, 90, 90)]],
  }
  const above = {
    front: [[gap(590, B + 96, 160, 176)], [gap(785, B + 96, 130, 176)]],
    right: [[gap(200, B + 84, 150, 156)], [gap(560, B + 84, 150, 156)]],
    left: [[gap(320, B + 84, 150, 156)]],
    back: [[gap(300, B + 96, 90, 90)], [gap(700, B + 96, 90, 90)]],
  }
  for (const [name, side] of Object.entries(low)) {
    skin(k, far, side, [-330, A], 'Köy sıvası', shade(GREYS, 0.92), { ground, wear: 0.35 })
    const list = plans[name].map(([o, options]) => [[o[0], o[1], o[2], o[3]], options])
    skin(k, far, side, [A, B], 'Köy sıvası', GREYS, { open: list.map(([o]) => o), wear: 0.05 })
    for (const [o, options] of list) frame(side, o, options)
    strip(k, side, [-4, side.long + 4], [A - 22, A + 10], 8, BAND, 'Köy sıvası')
    if (!far)
      for (const s of [0, side.long - 24]) strip(k, side, [s, s + 24], [A, B], 7, BAND, 'Köy sıvası')
  }
  slab(k, [-U, U, -V, V], [B - 16, B + 16], BAND)
  for (const [name, side] of Object.entries(up)) {
    const list = above[name]
    skin(k, far, side, [B + 16, TOP], 'Köy sıvası', GREYS, { open: list.map(([o]) => o), wear: 0.05 })
    for (const [o, options] of list) frame(side, o, options)
    strip(k, side, [-4, side.long + 4], [TOP - 20, TOP + 2], 8, shade(GREYS, 0.8), 'Köy sıvası')
    if (!far)
      for (const s of [0, side.long - 24]) strip(k, side, [s, s + 24], [B, TOP], 7, BAND, 'Köy sıvası')
  }
  // The upright band beside the staircase and the glass around the corner balcony.
  for (const side of [low.front, up.front])
    strip(k, side, [440, 466], side === up.front ? [B, TOP] : [A, B], 9, BAND, 'Köy sıvası')
  const glaze = (side, [s0, s1]) => {
    strip(k, side, [s0 - 14, s1 + 14], [B + 52, B + 262], 9, BAND, 'Köy sıvası')
    strip(k, side, [s0, s1], [B + 66, B + 250], 10, paint(40, 56, 84), 'Renk')
    if (far) return
    for (let s = s0; s <= s1 + 1; s += (s1 - s0) / 4)
      strip(k, side, [s - 2, s + 2], [B + 66, B + 250], 13, paint(28, 32, 40))
    strip(k, side, [s0, s1], [B + 104, B + 109], 14, paint(28, 32, 40))
  }
  glaze(up.front, [26, 262])
  glaze(up.left, [2 * V - 250, 2 * V - 20])
  cover(k, far, [-U - 78, U + 78], [-V - 78, V + 78], TOP, 0.3, {
    tint: MAROON,
    gutter: paint(70, 52, 62),
    wood: paint(84, 62, 66),
  })
  if (far) return
  // A white balcony rail on the floor below the glass.
  const at = ground(-U, V)
  rail(k, far, [-U - 90, V - 30], [-U - 90, V - 330], [A + 2, A + 96], PALE)
  slab(k, [-U - 100, -U + 46, V - 340, V - 20], [A - 16, A + 2], BAND)
  column(k, [-U - 84, V - 40], [at - 60, A - 16], 14, BAND)
}

// Brick on pillars, a skirt of metal around it, white plaster with empty openings above.
function kolonlu(k, house, ground, far) {
  const FLOOR = [162, 196],
    SKIRT = [474, 414],
    [u0, u1, v0, v1] = [-690, 800, -480, 400],
    [p0, p1, q0, q1] = [-600, 730, -300, 352],
    TOP = 656,
    WARM = paint(146, 82, 64),
    HALL = paint(206, 206, 200)
  // The open ground floor.
  for (const u of [-650, -360, -70, 220, 510, 768])
    for (const v of [v1 - 32, -40, v0 + 32])
      column(k, [u, v], [Math.min(ground(u, v), 0) - 60, FLOOR[0]], 19, paint(150, 146, 134))
  slab(k, [u0 - 6, u1 + 6, v0 - 6, v1 + 6], FLOOR, paint(156, 152, 142))
  if (!far) {
    // Planks and sacks in the shade below.
    for (let n = 0; n < 9; n++)
      k.bar(
        [-300 + 60 * n, 120 - 14 * n, ground(-300 + 60 * n, 100) + 12 + 7 * (n % 3)],
        [-60 + 60 * n, -110, ground(-60 + 60 * n, -110) + 14 + 7 * (n % 3)],
        [9, 2.4],
        shade(BOARD, 0.7 + 0.3 * k.rand()),
        'Renk',
      )
    for (const [u, v] of [
      [300, 40],
      [350, 70],
      [330, 10],
    ])
      k.box(
        'Köy sıvası',
        [u - 34, u + 34],
        [v - 22, v + 22],
        [ground(u, v) - 6, ground(u, v) + 22],
        dye('Köy sıvası', paint(176, 172, 160)),
        { fade: 1, dirt: 0.5 },
      )
  }
  // Brick: a row of openings toward the road, one that lets the light through to the other side.
  const s1 = four(k, [u0, u1, v0, v1]),
    lowWins = {
      front: [
        gap(70, 236, 120, 160),
        gap(268, 236, 130, 160),
        gap(478, 236, 130, 160),
        gap(760, 318, 190, 74),
        gap(980, 196, 110, 206),
      ],
      right: [gap(318, 250, 170, 132), gap(650, 258, 110, 124)],
      left: [gap(220, 240, 120, 140), gap(600, 240, 120, 140)],
      back: row(u1 - u0, 5, 240, 120, 140),
    }
  for (const [name, side] of Object.entries(s1)) {
    skin(k, far, side, [FLOOR[1], SKIRT[1] + 6], 'Köy tuğlası', WARM, {
      open: lowWins[name],
      wear: 0.25,
    })
    for (const o of lowWins[name]) hollow(k, far, side, o, RAW)
    if (!far)
      for (const s of [0, side.long - 30])
        strip(k, side, [s, s + 30], [FLOOR[1], SKIRT[1]], 3, CONCRETE, 'Köy sıvası')
  }
  for (const [name, side] of Object.entries(s1)) {
    const wide = { front: v1 - q1, right: u1 - p1, left: p0 - u0, back: q0 - v0 }[name]
    lean(
      k,
      far,
      { ...side, at: (s, w, o) => side.at(s, w, o - wide) },
      [-58, side.long + 58],
      [0, wide + 62],
      [SKIRT[0], SKIRT[1]],
      {
        tint: paint(92, 96, 104),
        wood: paint(122, 104, 84),
        thick: 7,
      },
    )
  }
  // White plaster above, with doors nobody has hung yet, and a wide gap in the gable.
  const s2 = four(k, [p0, p1, q0, q1]),
    gapes = {
      front: [
        gap(184, 486, 92, 140),
        gap(430, 486, 100, 140),
        gap(742, 560, 92, 66),
        gap(1030, 474, 84, 162),
      ],
      right: [gap(308, 482, 150, 174), gap(472, 482, 150, 174)],
      left: [gap(200, 474, 96, 176), gap(460, 500, 110, 120)],
      back: row(p1 - p0, 4, 500, 110, 120),
    }
  for (const [name, side] of Object.entries(s2)) {
    skin(k, far, side, [SKIRT[0] - 6, TOP], 'Köy sıvası', HALL, { open: gapes[name], wear: 0.24 })
    for (const o of gapes[name]) hollow(k, far, side, o, HALL)
  }
  gables(k, far, [p0, p1], [q0, q1], TOP, 0.34, 'Köy sıvası', shade(HALL, 0.94))
  // The porch at the far end: a parapet of brick and posts below the same roof.
  const porch = four(k, [p0 - 180, p0, q0, q1])
  for (const name of ['front', 'left', 'back'])
    skin(k, far, porch[name], [SKIRT[0] - 30, SKIRT[0] + 84], 'Köy tuğlası', WARM, { wear: 0.2 })
  for (const v of [q0 + 16, q1 - 16]) column(k, [p0 - 164, v], [SKIRT[0], TOP], 14)
  cover(k, far, [p0 - 236, p1 + 66], [q0 - 62, q1 + 62], TOP, 0.34, {
    tint: paint(96, 98, 104),
    hip: false,
    across: false,
    gutter: undefined,
    wood: paint(118, 102, 84),
  })
  if (!far) {
    const end = s2.right
    strip(k, end, [384, 396], [TOP, TOP + 96], 3, CONCRETE, 'Köy sıvası')
    hollow(k, far, end, [250, 382, TOP - 2, TOP + 58], HALL)
    // Battens that hold the sheets.
    for (const t of [0.3, 0.62, 0.9])
      k.bar(
        [p0 - 230, q1 + 62 - 388 * t, TOP + 132 * t + 3],
        [p1 + 60, q1 + 62 - 388 * t, TOP + 132 * t + 3],
        [4, 2],
        paint(70, 72, 78),
        'Renk',
      )
  }
  stack(k, far, [300, -40], [TOP + 90, TOP + 236], 24, paint(170, 166, 156), 'Köy sıvası')
}

// A bare frame of concrete, two floors open to the wind, rooms of brick only on the top.
function iskelet(k, house, ground, far) {
  const [U, V] = house.half,
    FLOORS = [212, 462, 716],
    TOP = 962,
    FRAME = paint(168, 168, 162),
    us = [-U + 20, -U * 0.52, 0, U * 0.52, U - 20],
    vs = [V - 20, 0, -V + 20]
  for (const u of us)
    for (const v of vs) column(k, [u, v], [Math.min(0, ground(u, v)) - 90, FLOORS[2]], 18, FRAME)
  for (const w of FLOORS) {
    slab(k, [-U, U, -V, V], [w - 16, w], FRAME)
    if (!far)
      for (const v of [V - 14, -V + 14])
        k.box('Köy sıvası', [-U, U], [v - 14, v + 14], [w - 46, w - 16], dye('Köy sıvası', FRAME), {
          fade: 1,
          dirt: 0.3,
          skip: 'f',
        })
  }
  const body = four(k, [-U + 8, U - 8, -V + 8, V - 8]),
    BR = paint(166, 100, 80),
    wins = {
      front: row(body.front.long, 4, 790, 128, 126),
      right: row(body.right.long, 2, 790, 128, 126),
      left: [gap(330, 790, 120, 120)],
      back: [],
    }
  for (const [name, side] of Object.entries(body)) {
    skin(k, far, side, [FLOORS[2], TOP], 'Köy tuğlası', BR, { open: wins[name], wear: 0.15 })
    for (const o of wins[name]) pane(k, far, side, o, { frame: PALE, wall: BR, lit: false })
  }
  for (const u of us)
    strip(
      k,
      body.front,
      [clampTo(u + U - 26, body.front.long), clampTo(u + U - 26, body.front.long) + 36],
      [FLOORS[2], TOP],
      5,
      FRAME,
      'Köy sıvası',
    )
  strip(k, body.front, [0, body.front.long], [TOP - 20, TOP], 5, FRAME, 'Köy sıvası')
  // A panel of blocks on the lower floors, a wall of brick behind them, and what is stored there.
  const inner = four(k, [-U + 20, U - 20, -V + 20, V - 300])
  skin(k, far, inner.front, [FLOORS[0], FLOORS[1] - 16], 'Köy tuğlası', shade(BR, 0.8), { wear: 0.4 })
  skin(k, far, inner.front, [FLOORS[1], FLOORS[2] - 16], 'Köy tuğlası', shade(BR, 0.86), { wear: 0.3 })
  cover(k, far, [-U - 60, U + 60], [-V - 60, V + 60], TOP, 0.16, {
    tint: paint(176, 92, 104),
    gutter: paint(198, 176, 176),
    wood: paint(150, 110, 100),
  })
  if (far) return
  const store = (v0, v1, w, n, tints) => {
    for (let j = 0; j < n; j++) {
      const u = -U + 90 + (2 * U - 180) * k.rand(),
        v = v0 + (v1 - v0) * k.rand(),
        [a, b, h] = [24 + 40 * k.rand(), 16 + 20 * k.rand(), 20 + 60 * k.rand()]
      k.box(
        'Renk',
        [u - a, u + a],
        [v - b, v + b],
        [w, w + h],
        shade(tints[j % tints.length], 0.7 + 0.4 * k.rand()),
        { fade: 1 },
      )
    }
  }
  store(V - 220, V - 70, FLOORS[0], 12, [BOARD, paint(150, 150, 146), paint(112, 92, 74)])
  store(V - 220, V - 60, FLOORS[1], 9, [paint(206, 200, 186), BOARD, paint(90, 110, 130)])
  for (let n = 0; n < 7; n++)
    k.bar(
      [-120 + 10 * n, V - 90 - 20 * n, FLOORS[0] + 8 + 6 * n],
      [210, V - 110 - 18 * n, FLOORS[0] + 10 + 6 * n],
      [11, 2.4],
      shade(BOARD, 0.8 + 0.3 * k.rand()),
      'Renk',
    )
  rail(k, far, [us[2], V - 6], [us[4], V - 6], [FLOORS[1], FLOORS[1] + 88], paint(120, 122, 124), 60)
  k.face(
    'Renk',
    [
      [-170, V + 2, FLOORS[1] + 40],
      [-60, V + 2, FLOORS[1] + 52],
      [-64, V + 2, FLOORS[1] + 140],
      [-172, V + 2, FLOORS[1] + 132],
    ],
    paint(222, 196, 150),
    { out: [0, 1, 0], fade: 1 },
  )
}
const clampTo = (s, long) => Math.max(0, Math.min(long - 36, s))

// Brick over a grey cellar, a wide dark roof, and a covered balcony at the corner over the valley.
function balkonlu(k, house, ground, far) {
  const [U, V] = house.half,
    FLOOR = 372,
    TOP = 628,
    BR = paint(172, 102, 78),
    LOW = paint(146, 152, 150),
    [b0, b1, c] = [-U, -240, V - 420],
    low = four(k, [-U + 84, U, -V, V - 60])
  for (const [name, side] of Object.entries(low)) {
    const open =
      name === 'front'
        ? [gap(118, 176, 130, 120), gap(560, 110, 110, 220)]
        : name === 'left'
          ? [gap(300, 170, 120, 110), gap(820, 170, 120, 110)]
          : []
    skin(k, far, side, [-420, FLOOR - 14], 'Köy sıvası', LOW, { ground, open, wear: 0.4 })
    open.forEach((o, n) =>
      name === 'front' && n
        ? hollow(k, far, side, o, LOW)
        : pane(k, far, side, o, { frame: PALE, wall: LOW, lit: false }),
    )
  }
  strip(k, low.front, [196, 300], [ground(0, V) - 20, FLOOR - 16], 3, BR, 'Köy tuğlası')
  slab(k, [-U, U, -V, V], [FLOOR - 16, FLOOR + 6])
  // The brick floor leaves out the corner of the balcony.
  const wall = (p, q, out, open = [], list = []) => {
    const side = k.side(p, q, out)
    skin(k, far, side, [FLOOR, TOP], 'Köy tuğlası', BR, {
      open: [...open.map(([o]) => o), ...list],
      wear: 0.14,
    })
    for (const [o, options] of open)
      pane(k, far, side, o, { frame: paint(84, 54, 40), wall: BR, lit: false, ...options })
    for (const o of list) hollow(k, far, side, o, BR)
    return side
  }
  const front = wall(
    [b1, V],
    [U, V],
    [0, 1],
    [
      [gap(206, FLOOR + 62, 158, 142), { halves: 2, cross: 1 }],
      [gap(556, FLOOR + 128, 62, 66), { halves: 1 }],
      [gap(674, FLOOR + 128, 62, 66), { halves: 1 }],
    ],
    [gap(440, FLOOR + 6, 118, 212)],
  )
  strip(k, front, [386, 494], [FLOOR + 6, FLOOR + 214], 2, paint(34, 48, 40))
  if (!far) {
    strip(k, front, [438, 442], [FLOOR + 6, FLOOR + 214], 5, paint(20, 26, 24))
    for (const s of [0, 740 - 26]) strip(k, front, [s, s + 26], [FLOOR, TOP], 2, CONCRETE, 'Köy sıvası')
  }
  wall([U, V], [U, -V], [1, 0], [[gap(360, FLOOR + 62, 130, 130)], [gap(880, FLOOR + 62, 130, 130)]])
  wall([U, -V], [-U, -V], [0, -1])
  wall([-U, -V], [-U, c], [-1, 0], [[gap(300, FLOOR + 62, 130, 130)]])
  wall([b0, c], [b1, c], [0, 1], [], [gap(130, FLOOR + 6, 110, 206)])
  wall([b1, c], [b1, V], [-1, 0], [[gap(210, FLOOR + 50, 130, 140)]])
  // Its parapet, the slim posts and someone's laundry on the line.
  for (const side of [k.side([b0, V], [b1, V], [0, 1]), k.side([b0, c], [b0, V], [-1, 0])]) {
    strip(k, side, [0, side.long], [FLOOR, FLOOR + 30], 0.5, BR, 'Köy tuğlası')
    if (!far) k.bar(side.at(0, FLOOR + 90, -6), side.at(side.long, FLOOR + 90, -6), 2, SLATE, 'Renk')
  }
  for (const [u, v] of [
    [b0 + 8, V - 8],
    [b0 + 96, V - 8],
    [b0 + 180, V - 8],
    [b0 + 8, V - 130],
    [b0 + 8, V - 270],
  ])
    post(k, [u, v], [FLOOR, TOP], 5, paint(52, 42, 38))
  cover(k, far, [-U - 74, U + 74], [-V - 74, V + 74], TOP, 0.46, {
    tint: paint(78, 34, 42),
    gutter: paint(88, 52, 50),
    wood: paint(104, 66, 52),
  })
  for (const [u, v, h] of [
    [-180, 120, 940],
    [250, 160, 860],
    [330, 60, 830],
  ])
    stack(k, far, [u, v], [TOP + 60, h], 16, paint(176, 166, 150), 'Köy sıvası')
}

export const HOMES = {
  'garajlı ev': garajli,
  'oluklu çatılı ev': oluklu,
  'alınlıklı ev': alinlikli,
  'bej ev': bej,
  'bantlı gri ev': bantli,
  'kolonlu ev': kolonlu,
  'iskelet ev': iskelet,
  'balkonlu tuğla ev': balkonlu,
  ...MORE,
}
