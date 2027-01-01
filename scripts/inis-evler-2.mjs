// The last house on the way down from the fork and what stands around it, after the photos: two
// floors under a green saddle roof, stairs of concrete up to the door of the upper one, a long porch
// toward the yard, a gallery over the valley. Then the barn of planks behind its yard and the house
// with the arcade at the end of the straight arm. Places and heights: src/inis.ts.
import { paint } from './avlu-sekil.mjs'
import { hollow, leaf, lean, rail, skin, solar, strip } from './ince-ortak.mjs'
import { GREEN, PALE, framed, glazed, hooded, pitch } from './inis-ortak.mjs'
import { four, pot } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { CONCRETE, pipe, saddle, slab, sloped } from './yamac-ortak.mjs'

const WHITE = paint(222, 226, 236),
  OAK = paint(104, 62, 40),
  TAR = paint(74, 38, 32),
  IRON = paint(38, 36, 38),
  HAND = paint(122, 58, 48),
  BARK = paint(150, 118, 88)

// Double doors and windows behind upright bars of black iron.
function grille(k, far, side, [s0, s1, w0, w1], sheet = false) {
  hollow(k, far, side, [s0, s1, w0, w1], sheet ? IRON : paint(70, 70, 76))
  if (far) return
  for (let s = s0 + 5, n = 0; s < s1; s += 11, n++)
    strip(k, side, [s - 1.2, s + 1.2], [w0 + 2, w1 - 2], 3, IRON)
  for (const t of [0.02, 0.5, 0.98])
    strip(k, side, [s0, s1], [w0 + (w1 - w0) * t - 3, w0 + (w1 - w0) * t + 3], 4, IRON)
  if (sheet)
    k.face(
      'Renk',
      [
        side.at(s0 + 2, w0 + 2, 1),
        side.at(s1 - 2, w0 + 2, 1),
        side.at(s1 - 2, w0 + 74, 1),
        side.at(s0 + 2, w0 + 74, 1),
      ],
      paint(58, 52, 50),
      { out: side.n, fade: 1 },
    )
}
// The rail of the stairs and balconies: thin upright bars, a broad hand rail of red wood.
function banister(k, far, p, q, high = 92, tint = IRON) {
  const at = (t, h) => [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t + (i === 2 ? h : 0)),
    long = Math.hypot(q[0] - p[0], q[1] - p[1]),
    n = far ? 0 : Math.round(long / 15),
    [x, y] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long]
  k.bar(at(0, high), at(1, high), [4.5, 2.5], HAND, 'Renk', { fade: 1 })
  if (!far) k.bar(at(0, 10), at(1, 10), 1.6, tint, 'Renk', { fade: 1 })
  for (let j = 1; j < n; j++) {
    const [a, b] = [(x + y) * 1.1, (y - x) * 1.1],
      [u, v, w] = at(j / n, 0)
    k.face(
      'Renk',
      [
        [u - a, v - b, w + 10],
        [u + a, v + b, w + 10],
        [u + a, v + b, w + high],
        [u - a, v - b, w + high],
      ],
      tint,
      { out: [b, -a, 0], fade: 1 },
    )
  }
  for (const t of [0, 1]) k.bar(at(t, 0), at(t, high), 3, tint, 'Renk', { fade: 1 })
}
// Split wood in a pile, its ends toward `side`.
export function logs(k, side, [s0, s1], [w0, top], deep = 40) {
  const high = typeof top === 'function' ? top : () => top
  for (let w = w0 + 7, row = 0; row < 14; w += 13, row++)
    for (let s = s0 + 7 + (row % 2) * 7; s < s1 - 4; s += 14.5) {
      if (w + 5 > high(s)) continue
      const r = 5.2 + 2 * k.rand(),
        turn = k.rand() * 2,
        o = 2 + 5 * k.rand(),
        m = 3 + Math.floor(k.rand() * 3),
        pts = Array.from({ length: m + 1 }, (_, j) => {
          const q = turn + (j / (m + 1)) * 2 * Math.PI
          return side.at(s + r * 1.15 * Math.cos(q), w + r * Math.sin(q), o)
        })
      k.face('Renk', pts, shade(k.rand() < 0.3 ? BARK : paint(196, 160, 118), 0.72 + 0.4 * k.rand()), {
        out: side.n,
        fade: 1,
      })
    }
  // Darkness between them.
  const n = 5
  for (let j = 0; j < n; j++) {
    const [a, b] = [s0 + ((s1 - s0) * j) / n, s0 + ((s1 - s0) * (j + 1)) / n]
    k.face(
      'Renk',
      [side.at(a, w0), side.at(b, w0), side.at(b, high(b) - 3), side.at(a, high(a) - 3)],
      paint(66, 50, 38),
      { out: side.n, fade: 1 },
    )
    k.face(
      'Renk',
      [
        side.at(a, high(a) - 3),
        side.at(b, high(b) - 3),
        side.at(b, high(b) - 8, -deep),
        side.at(a, high(a) - 8, -deep),
      ],
      shade(BARK, 0.8),
      { out: [0, 0, 1], fade: 1 },
    )
  }
}

// u points to the yard, v from the road to the valley. Along the long walls the photos were measured
// from the gable at the road, `d` centimetres away from it.
function yesilCati(k, house, ground, far) {
  const [U, V] = house.half,
    ROAD = -765,
    STEP = 105, // Where the part at the road ends and the stairs begin.
    FLOOR = 250,
    LOFT = 290, // The ground floor ends here, columns carry what lies above.
    none = (list) => (far ? [] : list),
    top = (u) => 690 - Math.abs(u) * 0.396 - 10,
    near = (u) => 664 - Math.abs(u + 75) * 0.396 - 10,
    wall = { ground, wear: 0.03, splash: 0.35 },
    plain = { wear: 0.03 },
    brown = { frame: OAK, wall: WHITE, halves: 2, wide: 0 }
  // The gable at the road: below it a wide black door, above it one window.
  const gable = k.side([STEP, ROAD], [-U, ROAD], [0, -1]),
    door = [150, 270, 0, 205]
  skin(k, far, gable, [-120, 215], 'Köy sıvası', WHITE, { open: none([door]), ...wall })
  grille(k, far, gable, door, true)
  const head = k.side([STEP, ROAD - 12], [-U - 12, ROAD - 12], [0, -1]),
    pane1 = [14, 170, 300, 455]
  sloped(k, head, 215, (s) => near(STEP - s), 'Köy sıvası', WHITE, {
    open: none([pane1]),
    bends: [STEP + 75],
    dirt: 0.03,
  })
  framed(k, far, head, pane1, { ...brown, room: 6 })
  k.face(
    'Köy sıvası',
    [
      [STEP, ROAD, 215],
      [-U - 12, ROAD, 215],
      [-U - 12, ROAD - 12, 215],
      [STEP, ROAD - 12, 215],
    ],
    dye('Köy sıvası', WHITE),
    { out: [0, 0, -1], dim: 1.6, fade: 1 },
  )
  pipe(k, gable, 6, [0, 215], PALE)
  pipe(k, head, 6, [215, 545], PALE)
  // The long wall along the path behind the house.
  const path = k.side([-U, ROAD], [-U, LOFT], [-1, 0]),
    low = [
      [451, 504, 150, 205],
      [553, 612, 95, 205],
      [737, 871, 80, 205],
    ]
  skin(k, far, path, [-260, 215], 'Köy sıvası', WHITE, { open: none(low), ...wall })
  framed(k, far, path, low[0], { halves: 1, wide: 0 })
  framed(k, far, path, low[1], { halves: 1, wide: 0 })
  framed(k, far, path, low[2], { halves: 3, cross: 1, wide: 0 })
  if (!far) for (const s of [150, 275]) strip(k, path, [s, s + 25], [0, 215], 20, WHITE, 'Köy sıvası')
  const over = k.side([-U - 12, ROAD - 12], [-U - 12, V], [-1, 0]),
    high = [
      [197, 257, 448, 478],
      [302, 362, 448, 478],
      [468, 642, 335, 462],
      [788, 962, 335, 462],
      [1039, 1202, 335, 462],
    ]
  skin(k, far, over, [215, 486], 'Köy sıvası', WHITE, { open: none(high), ...plain })
  high.forEach((o, n) => framed(k, far, over, o, n < 2 ? { ...brown, halves: 1 } : brown))
  // The end over the valley: a gallery below, rooms above it, a balcony at the corner of the yard.
  const end = k.side([-U, LOFT], [U, LOFT], [0, 1]),
    BALCONY = [130, 215]
  skin(k, far, end, [-260, 250], 'Köy sıvası', WHITE, {
    open: none([
      [120, 205, 0, 205],
      [320, 470, 80, 205],
    ]),
    ...wall,
  })
  glazed(k, far, end, [120, 205, 0, 205])
  framed(k, far, end, [320, 470, 80, 205], { halves: 2, wide: 0 })
  const sky = k.side([-U - 12, V], [BALCONY[0], V], [0, 1]),
    loft = [
      [110, 250, 335, 462],
      [400, 540, 335, 462],
    ]
  sloped(k, sky, 215, (s) => top(s - U - 12), 'Köy sıvası', WHITE, {
    open: none(loft),
    bends: [U + 12],
    dirt: 0.03,
  })
  for (const o of loft) framed(k, far, sky, o, brown)
  slab(k, [-U, U, LOFT - 4, V], [215, FLOOR], WHITE, 0.05)
  slab(k, [-U, U, LOFT, V + 6], [-20, 4], CONCRETE, 0.4)
  slab(k, [BALCONY[0], U + 4, BALCONY[1], V + 4], [FLOOR - 14, FLOOR], PALE, 0.15)
  for (const u of [-490, 0, 490])
    k.box('Köy sıvası', [u - 17, u + 17], [V - 32, V + 2], [-260, 216], dye('Köy sıvası', WHITE), {
      skip: 'ef',
      fade: 1,
      dirt: 0.1,
    })
  // The balcony: two walls inside, a column, a beam below the roof, glass that leans over the side.
  sloped(
    k,
    k.side([BALCONY[0], BALCONY[1]], [U, BALCONY[1]], [0, 1]),
    FLOOR,
    (s) => top(BALCONY[0] + s),
    'Köy sıvası',
    WHITE,
    { open: none([[40, 125, FLOOR, 455]]), dirt: 0.05 },
  )
  glazed(k, far, k.side([BALCONY[0], BALCONY[1]], [U, BALCONY[1]], [0, 1]), [40, 125, FLOOR, 455], {
    tint: OAK,
    sill: 30,
  })
  sloped(
    k,
    k.side([BALCONY[0], V], [BALCONY[0], BALCONY[1]], [1, 0]),
    FLOOR,
    () => top(BALCONY[0]),
    'Köy sıvası',
    WHITE,
    { dirt: 0.05 },
  )
  k.box('Köy sıvası', [U - 26, U], [V - 26, V], [FLOOR, 486], dye('Köy sıvası', WHITE), {
    skip: 'ef',
    fade: 1,
  })
  k.box('Köy sıvası', [U - 22, U], [BALCONY[1], V], [440, 488], dye('Köy sıvası', WHITE), {
    skip: 'f',
    fade: 1,
  })
  banister(k, far, [U - 8, BALCONY[1], FLOOR], [U - 8, V - 26, FLOOR], 88)
  banister(k, far, [U - 26, V - 8, FLOOR], [BALCONY[0], V - 8, FLOOR], 88)
  if (!far) {
    const edge = k.side([BALCONY[0], V - 6], [U, V - 6], [0, 1]),
      beam = (s) => 585 - s * 0.55
    k.bar(edge.at(0, beam(0), 0), edge.at(330, beam(330), 0), [6, 9], WHITE, 'Renk', { fade: 1 })
    k.glass(
      [
        [edge.at(8, 395, -3), 0, 0],
        [edge.at(150, 395, -3), 0.6, 0],
        [edge.at(150, beam(150), -3), 0.6, 0.6],
        [edge.at(8, beam(8), -3), 0, 1],
      ],
      2,
      false,
      0.9,
    )
    for (const s of [6, 78, 152]) strip(k, edge, [s - 3, s + 3], [390, beam(s)], 2, IRON)
  }
  // The wall toward the yard. In each pair a door and a window share one frame.
  const front = k.side([U, LOFT], [U, -V], [1, 0]),
    f = (d0, d1, w0, w1) => [LOFT - ROAD - d1, LOFT - ROAD - d0, w0, w1],
    iron = [f(360, 436, 0, 205), f(286, 355, 80, 205)],
    doors = [f(610, 661, 0, 205), f(810, 860, 0, 205)],
    panes = [f(534, 605, 88, 205), f(740, 805, 88, 205)],
    big = f(935, 1054, 60, 205)
  skin(k, far, front, [-60, 250], 'Köy sıvası', WHITE, {
    open: none([...iron, ...doors, ...panes, big]),
    ...wall,
  })
  for (const o of iron) grille(k, far, front, o)
  for (const o of doors) glazed(k, far, front, o)
  for (const o of panes) framed(k, far, front, o, { halves: 2, cross: 1, wide: 0 })
  framed(k, far, front, big, { halves: 3, cross: 1, wide: 0 })
  pipe(k, front, LOFT - ROAD - 925, [0, 240], PALE)
  const upper = k.side([U, BALCONY[1]], [U, -V], [1, 0]),
    g = (d0, d1) => [BALCONY[1] - ROAD - d1, BALCONY[1] - ROAD - d0, 335, 462],
    row = [g(340, 436), g(534, 656), g(779, 904)]
  skin(k, far, upper, [250, 490], 'Köy sıvası', WHITE, { open: none(row), ...plain })
  for (const o of row) framed(k, far, upper, o, { ...brown, halves: 3 })
  // The wall beside the stairs, with a small window behind bars.
  const beside = k.side([U, -V], [STEP, -V], [0, -1]),
    hatch = [150, 235, 128, 206]
  sloped(k, beside, -60, (s) => top(U - s), 'Köy sıvası', WHITE, { open: none([hatch]), dirt: 0.06 })
  grille(k, far, beside, hatch)
  pipe(k, beside, 10, [0, 470], PALE)
  // Fourteen steps of concrete, firewood below them, a rail on the open side.
  const [S0, S1] = [-640, -V],
    n = 14
  for (let j = 0; j < (far ? 4 : n); j++) {
    const m = far ? 4 : n,
      [a, b] = [U - ((U - STEP) * (j + 1)) / m, U - ((U - STEP) * j) / m],
      w = (FLOOR * (j + 1)) / m
    k.box('Köy sıvası', [a, b], [S0, S1], [Math.max(w - 42, -10), w], dye('Köy sıvası', CONCRETE), {
      skip: 'ae',
      fade: 1,
      dirt: 0.45,
    })
  }
  k.face(
    'Köy sıvası',
    [
      [U - 40, S0, 0],
      [STEP, S0, FLOOR - 40],
      [STEP, S1, FLOOR - 40],
      [U - 40, S1, 0],
    ],
    dye('Köy sıvası', CONCRETE),
    { out: [0, 0, -1], dim: 1.4, fade: 1 },
  )
  banister(k, far, [U - 4, S0 - 3, 14], [STEP + 4, S0 - 3, FLOOR], 92)
  if (!far) {
    logs(
      k,
      k.side([STEP + 8, S0 + 12], [U - 70, S0 + 12], [0, -1]),
      [0, U - STEP - 78],
      [-4, (s) => Math.min(190, 205 - s * 0.62)],
      60,
    )
    for (const u of [STEP + 70, STEP + 150, STEP + 235])
      k.box(
        'Köy tahtası',
        [u - 6, u + 6],
        [S0 + 2, S0 + 9],
        [-6, FLOOR - 50 - (u - STEP) * 0.62],
        dye('Köy tahtası', BARK),
        { skip: 'ef', fade: 1 },
      )
  }
  // The landing at their top lies in the house: a dark door, a column at the corner.
  const IN = -20,
    dim = shade(WHITE, 0.8)
  skin(k, far, k.side([STEP, -V], [STEP, ROAD], [1, 0]), [-60, FLOOR], 'Köy sıvası', WHITE, wall)
  k.box('Köy sıvası', [IN, STEP], [ROAD + 30, -V], [FLOOR - 10, FLOOR], dye('Köy sıvası', CONCRETE), {
    skip: 'e',
    fade: 1,
    dirt: 0.3,
  })
  const inner = k.side([IN, -V], [IN, ROAD + 30], [1, 0])
  skin(k, far, inner, [FLOOR, 628], 'Köy sıvası', dim, plain)
  leaf(k, far, inner, [40, 130, FLOOR, 455], paint(52, 34, 30), OAK)
  sloped(
    k,
    k.side([IN, ROAD + 30], [STEP, ROAD + 30], [0, 1]),
    FLOOR,
    (s) => near(IN + s),
    'Köy sıvası',
    dim,
    {},
  )
  sloped(k, k.side([IN, -V], [STEP, -V], [0, -1]), FLOOR, (s) => near(IN + s), 'Köy sıvası', dim, {})
  k.box(
    'Köy sıvası',
    [STEP - 30, STEP],
    [ROAD - 12, ROAD + 30],
    [FLOOR, near(STEP)],
    dye('Köy sıvası', WHITE),
    { skip: 'ef', fade: 1 },
  )
  const lintel = k.side([STEP, -V], [STEP, ROAD], [1, 0])
  strip(k, lintel, [0, 212], [512, near(STEP)], 1, WHITE, 'Köy sıvası')
  // Walls between both roofs, where the part at the road is the lower one.
  sloped(k, k.side([U, -V], [-U, -V], [0, -1]), 480, (s) => top(U - s), 'Köy sıvası', WHITE, {
    bends: [U],
  })
  const roof = { tint: GREEN, wood: paint(150, 96, 62), thick: 16, trim: paint(38, 62, 50), dirt: 0.12 }
  saddle(k, far, [-585, 462], [0, 694], [585, 462], [-600, 610], roof)
  saddle(k, far, [-585, 462], [-75, 664], [205, 553], [-850, -600], roof)
  for (const [u, v0, v1, w] of [
    [-592, -850, 610, 452],
    [592, -600, 610, 452],
    [212, -850, -600, 543],
  ])
    k.bar([u, v0, w], [u, v1, w], [6, 6], paint(38, 62, 50), 'Renk', { fade: 1 })
  hooded(k, far, [70, -560], [630, 752], 27, paint(206, 196, 180), paint(66, 60, 56))
  hooded(k, far, [-60, 330], [640, 752], 24, PALE, paint(190, 188, 182))
  solar(k, far, [-120, -360, 655], { tanks: 2, tubes: true, wide: 190 })

  // The porch: a floor of concrete a step above the yard, posts and rafters of dark red wood.
  const yard = k.side([U, V], [U, -V], [1, 0]),
    d = (q) => V - ROAD - q,
    porch = { tint: GREEN, wood: TAR, trim: paint(38, 62, 50), thick: 8 }
  slab(k, [U, U + 338, -515, -125], [-20, 1], CONCRETE, 0.4)
  slab(k, [U, U + 372, -125, V + 10], [-20, 1], CONCRETE, 0.4)
  lean(k, far, yard, [d(640), d(250)], [0, 345], [262, 218], porch)
  lean(k, far, yard, [d(1300), d(640)], [0, 378], [264, 216], porch)
  for (const [u, v0, v1, w] of [
    [U + 325, -512, -125, 207],
    [U + 358, -125, V + 8, 205],
  ])
    k.bar([u, v0, w - 8], [u, v1, w - 8], [5, 8], TAR, 'Renk', { fade: 1 })
  for (const [u, v] of [
    [U + 325, -502],
    [U + 358, -110],
    [U + 358, 195],
    [U + 358, V - 4],
  ])
    k.box(
      'Köy tahtası',
      [u - 7, u + 7],
      [v - 7, v + 7],
      [-10, 200],
      dye('Köy tahtası', v === -502 ? paint(128, 112, 98) : TAR),
      { skip: 'ef', fade: 1 },
    )
  for (const [u, v] of [
    [U + 342, -508],
    [U + 375, -118],
    [U + 375, V - 2],
  ])
    k.bar([u, v, -10], [u, v, 212], 5, PALE, 'Renk', { fade: 1 })
  banister(k, far, [U + 358, V + 4, 0], [U + 20, V + 4, 0], 92, HAND)
  // The terrace over the valley, closed by a wall of blocks.
  slab(k, [-560, U, V, 860], [-22, 0], CONCRETE, 0.5)
  for (const [u0, u1, v0, v1] of [
    [-560, U, 846, 860],
    [-560, -546, V, 860],
    [U - 14, U, V + 12, 860],
  ])
    k.box('Köy sıvası', [u0, u1], [v0, v1], [-22, 92], dye('Köy sıvası', paint(168, 162, 150)), {
      skip: 'e',
      fade: 1,
      dirt: 0.5,
    })
  for (const u of [-540, -190, 160, 480])
    k.box('Köy sıvası', [u - 15, u + 15], [820, 850], [-520, -20], dye('Köy sıvası', CONCRETE), {
      skip: 'ef',
      fade: 1,
      dirt: 0.5,
    })
  if (far) return
  // Lamps on the wall, an outdoor unit, a desk, chairs and pots below the porch.
  for (const s of [d(330), d(700), d(880)]) {
    k.slat(yard, [s - 5, s + 5], [206, 228], [2, 14], PALE, 'Renk', { fade: 1 })
    k.slat(yard, [s - 7, s + 7], [190, 206], [6, 20], IRON, 'Renk', { fade: 1 })
  }
  k.slat(yard, [d(975), d(915)], [318, 372], [0, 30], PALE, 'Renk', { fade: 1 })
  k.turn(
    'Renk',
    yard.at(d(950), 345, 31),
    [
      [20, 0],
      [0, 0.5],
    ],
    paint(70, 74, 80),
    { axis: yard.n, around: 14, fade: 1 },
  )
  const [x] = [U + 30]
  k.box('Renk', [x - 16, x + 34], [330, 440], [0, 76], paint(40, 34, 34), { skip: 'e', fade: 1 })
  k.box('Renk', [x - 20, x + 38], [324, 446], [76, 81], paint(122, 34, 36), { fade: 1 })
  for (const [v, tint, turn] of [
    [60, paint(126, 190, 58), 0.3],
    [0, paint(58, 126, 190), -0.2],
    [216, paint(206, 74, 54), 0.5],
  ])
    chair(k, [U + 96, v], turn, tint)
  for (const [u, v, size] of [
    [U + 330, 470, 1.5],
    [U + 290, 500, 1.2],
    [U + 40, 486, 1.3],
    [U + 84, 498, 1],
    [U + 26, 300, 1],
  ])
    pot(k, [u, v, 1], [120, 156, 92], size)
}
// A chair of bent plastic.
function chair(k, [u, v], turn, tint) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    p = (a, b, w) => [u + a * c - b * s, v + a * s + b * c, w],
    quad = (...pts) => k.face('Renk', pts, tint, { fade: 1, out: [0.5, 0, 1] })
  for (const a of [-19, 19])
    for (const b of [-19, 19])
      k.bar(p(a * 1.15, b * 1.1, 1), p(a, b, 43), 1.7, tint, 'Renk', { fade: 1 })
  quad(p(-21, -21, 44), p(21, -21, 44), p(21, 21, 44), p(-21, 21, 44))
  for (const w of [56, 68, 80])
    k.bar(p(-22 - w / 20, -20, w), p(-22 - w / 20, 20, w), [1, 4.5], tint, 'Renk', { fade: 1 })
  for (const b of [-20, 20]) k.bar(p(-20, b, 43), p(-27, b, 86), 1.8, tint, 'Renk', { fade: 1 })
}

// The barn: walls of pale slats with gaps, an open middle, a gable of dark planks. u points away
// from its yard.
function ardiye(k, house, ground, far) {
  const [U, V] = house.half,
    EAVE = 236,
    RIDGE = 430,
    MAROON = paint(112, 48, 50),
    SLAT = paint(192, 176, 152),
    DARK = paint(84, 66, 54),
    all = four(k, [-U, U, -V, V]),
    front = all.left
  for (const name of ['front', 'back', 'right']) {
    const s = all[name]
    skin(k, far, s, [-120, EAVE], 'Köy tahtası', shade(DARK, 1.2), { ground, wear: 0.3 })
  }
  sloped(
    k,
    all.right,
    EAVE,
    (s) => EAVE + (V - Math.abs(s - V)) * ((RIDGE - EAVE) / V),
    'Köy tahtası',
    DARK,
    { bends: [V] },
  )
  // The front: two fields of slats beside the dark entrance.
  const LEFT = [0, 150],
    RIGHT = [262, 2 * V]
  hollow(k, far, front, [0, 2 * V, -20, EAVE], DARK)
  for (const [a, b] of [LEFT, RIGHT]) {
    for (let w = 6, n = 0; w < 196; w += 23, n++)
      strip(
        k,
        front,
        [a + 2, b - 2],
        [w, w + 14],
        4 + (n % 2),
        shade(SLAT, 0.8 + 0.3 * k.rand()),
        'Köy tahtası',
      )
    for (const s of [a + 4, (a + b) / 2, b - 14])
      strip(k, front, [s, s + 10], [-20, EAVE], 8, shade(SLAT, 0.8), 'Köy tahtası')
  }
  if (!far) {
    // A ladder leans in the dark, a wheel lies before the slats.
    for (const s of [184, 216])
      k.bar(front.at(s, 0, -14), front.at(s, 190, -20), 2.6, BARK, 'Renk', { fade: 1 })
    for (let w = 24; w < 190; w += 28)
      k.bar(front.at(184, w, -16), front.at(216, w, -16), 1.8, BARK, 'Renk', { fade: 1 })
  }
  sloped(
    k,
    front,
    EAVE - 6,
    (s) => EAVE + (V - Math.abs(s - V)) * ((RIDGE - EAVE) / V),
    'Köy tahtası',
    DARK,
    { bends: [V] },
  )
  if (!far) {
    strip(k, front, [60, 150], [262, 290], 3, paint(96, 116, 130))
    strip(k, front, [158, 232], [258, 322], 2, paint(60, 88, 112))
    strip(k, front, [286, 352], [268, 300], 3, PALE)
    for (const s of [V - 4, 90, 320])
      strip(k, front, [s, s + 7], [EAVE, EAVE + (V - Math.abs(s - V)) * 0.9], 4, BARK)
  }
  for (const way of [-1, 1])
    pitch(
      k,
      far,
      [
        [-U - 70, way * (V + 46), EAVE - 40],
        [U + 30, way * (V + 46), EAVE - 40],
        [U + 30, 0, RIDGE + 12],
        [-U - 70, 0, RIDGE + 12],
      ],
      { tint: paint(96, 52, 48), wood: DARK, trim: BARK, dirt: 0.5 },
    )
  lean(k, far, front, [-24, 2 * V + 24], [0, 96], [EAVE + 22, EAVE - 14], {
    tint: MAROON,
    wood: BARK,
    trim: shade(MAROON, 0.8),
  })
  for (const s of [6, 2 * V - 60])
    k.bar(front.at(s, -20, 88), front.at(s, EAVE - 18, 88), 5, s > 90 ? PALE : BARK, 'Renk', {
      fade: 1,
    })
}

// A small white house below the barn, nobody came near it.
function kucuk(k, house, ground, far) {
  const [U, V] = house.half,
    all = four(k, [-U, U, -V, V])
  for (const s of Object.values(all)) {
    const open = [[s.long * 0.3 - 45, s.long * 0.3 + 45, 90, 195]]
    skin(k, far, s, [-320, 250], 'Köy sıvası', PALE, { open: far ? [] : open, ground, wear: 0.15 })
    for (const o of open) framed(k, far, s, o, { frame: OAK, halves: 2, wide: 0 })
  }
  const across = V > U,
    [a, b] = across ? [V, U] : [U, V],
    p = (x, y, w) => (across ? [y, x, w] : [x, y, w])
  for (const way of [-1, 1])
    pitch(
      k,
      far,
      [
        p(-a - 50, way * (b + 50), 236),
        p(a + 50, way * (b + 50), 236),
        p(a + 50, 0, 236 + (b + 50) * 0.5),
        p(-a - 50, 0, 236 + (b + 50) * 0.5),
      ],
      { tint: paint(74, 66, 66), dirt: 0.5 },
    )
  for (const end of [-1, 1])
    k.face(
      'Köy sıvası',
      [p(end * a, -b, 250), p(end * a, b, 250), p(end * a, 0, 240 + b * 0.5)],
      dye('Köy sıvası', PALE),
      { out: p(end, 0, 0), fade: 1 },
    )
}

// The house at the end of the straight arm: a white arcade below its gable, a porch of red beams at
// the corner. u points down the valley, its rooms below the road look out there.
function sundurmali(k, house, ground, far) {
  const [U, V] = house.half,
    EAVE = 246,
    PITCH = 0.36,
    CREAM = paint(228, 226, 222),
    RED = paint(186, 84, 46),
    IN = -U + 170,
    top = (v) => EAVE + (V - Math.abs(v)) * PITCH,
    none = (list) => (far ? [] : list),
    all = four(k, [IN, U, -V, V]),
    wall = { ground, wear: 0.06, splash: 0.3 },
    entry = all.left,
    door = [V - 55, V + 45, 0, 210],
    sides = [
      [110, 250, 85, 205],
      [2 * V - 250, 2 * V - 110, 85, 205],
    ]
  skin(k, far, entry, [-40, EAVE], 'Köy sıvası', CREAM, { open: none(sides), ...wall })
  leaf(k, far, entry, door, paint(96, 58, 40))
  for (const o of sides) framed(k, far, entry, o, { halves: 2, wide: 8 })
  for (const name of ['front', 'back', 'right']) {
    const s = all[name],
      open = [0.2, 0.5, 0.8].flatMap((t) => [
        [s.long * t - 65, s.long * t + 65, 85, 205],
        ...(name === 'right' ? [[s.long * t - 65, s.long * t + 65, -215, -95]] : []),
      ])
    skin(k, far, s, [-700, EAVE], 'Köy sıvası', CREAM, { open: none(open), ...wall })
    for (const o of open) framed(k, far, s, o, { halves: 2, wide: 8 })
  }
  // The arcade: columns on a floor of concrete, a wall over them.
  slab(k, [-U - 20, IN, -V, V], [-60, 4], CONCRETE, 0.3)
  const face = k.side([-U, -V], [-U, V], [-1, 0])
  sloped(k, face, 205, (s) => top(s - V), 'Köy sıvası', CREAM, { bends: [V] })
  for (const v of [-V + 18, -147, 147, V - 18])
    k.box('Köy sıvası', [-U - 2, -U + 32], [v - 18, v + 18], [-40, 206], dye('Köy sıvası', CREAM), {
      skip: 'ef',
      fade: 1,
    })
  for (const v of [-V, V]) {
    const s = k.side([-U, v], [IN, v], [0, v])
    strip(k, s, [0, s.long], [205, EAVE], 0.5, CREAM, 'Köy sıvası')
  }
  k.face(
    'Köy sıvası',
    [
      [-U, -V, 205],
      [IN, -V, 205],
      [IN, V, 205],
      [-U, V, 205],
    ],
    dye('Köy sıvası', CREAM),
    { out: [0, 0, -1], dim: 1.5, fade: 1 },
  )
  sloped(k, k.side([U, V], [U, -V], [1, 0]), EAVE - 2, (s) => top(V - s), 'Köy sıvası', CREAM, {
    bends: [V],
  })
  for (const way of [-1, 1])
    pitch(
      k,
      far,
      [
        [-U - 80, way * (V + 55), EAVE - 16],
        [U + 50, way * (V + 55), EAVE - 16],
        [U + 50, 0, EAVE + 8 + V * PITCH],
        [-U - 80, 0, EAVE + 8 + V * PITCH],
      ],
      { wood: RED, trim: paint(38, 62, 50) },
    )
  if (!far)
    for (const s of [18, V - 147, V + 147, 2 * V - 18]) {
      k.slat(face, [s - 5, s + 5], [150, 172], [6, 18], paint(60, 52, 50), 'Renk', { fade: 1 })
      k.slat(face, [s - 2, s + 2], [140, 178], [0, 7], IRON, 'Renk', { fade: 1 })
    }
  // The porch: red posts and rafters under sheets of their own.
  const beside = k.side([-U, V], [U, V], [0, 1])
  slab(k, [-U, -U + 420, V, V + 250], [-120, 4], CONCRETE, 0.3)
  lean(k, far, beside, [-70, 430], [0, 290], [238, 176], { tint: GREEN, wood: RED, trim: RED })
  for (const [u, v] of [
    [-U - 20, V + 240],
    [-U + 190, V + 240],
    [-U + 400, V + 240],
  ]) {
    k.box('Renk', [u - 7, u + 7], [v - 7, v + 7], [0, 178], RED, { skip: 'ef', fade: 1 })
    if (!far) k.bar([u, v, 120], [u + 46, v, 176], 4, RED, 'Renk', { fade: 1 })
  }
  rail(k, far, [-U + 420, V + 244], [-U - 10, V + 244], [4, 92], IRON)
}
export const MORE = {
  'yeşil çatılı ev': yesilCati,
  ardiye,
  'küçük beyaz ev': kucuk,
  'sundurmalı ev': sundurmali,
}
