// The house above the bend with the pillar, on the way around the valley, after five photos taken on
// foot: two storeys of bare concrete and brick that nobody has finished, a roof of maroon sheet metal
// far out over the walls, a balcony with planks nailed over its parapet, windows closed with plastic.
// Before it lies a terrace on a wall of river stones with a rail of steel, and the drive with its two
// tracks of setts. Nobody photographed the sides away from the road, those are kept plain. Its place
// stands in src/vadi.ts, what stands around it is drawn by scripts/vadi-teras-avlu.mjs.
//
// Below, x is how far a place lies behind the front wall and y how far along it from the corner at the
// drive, both in centimetres. Heights count from the floor of the terrace.
import { mix, paint } from './avlu-sekil.mjs'
import { PALE, cover, hollow, joints, leaf, pane, skin, strip } from './ince-ortak.mjs'
import { bars } from './inis-ortak.mjs'
import { stick } from './ince-esya.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { river, setts } from './vadi-tas.mjs'
import { SETTS } from '../src/vadi.ts'

const BRICK = paint(190, 88, 66),
  SEAM = paint(120, 62, 50),
  CEMENT = paint(158, 156, 150),
  PLASTER = paint(146, 143, 136),
  SHEET = paint(128, 44, 56),
  ZINC = paint(190, 194, 196),
  STEEL = paint(214, 220, 230),
  FILM = paint(226, 230, 236),
  NIGHT = paint(36, 34, 36),
  // Ceiling of the ground floor, floor above it, lower edge of the beam, its upper edge.
  CEILING = 248,
  FLOOR = 310,
  BEAM = 554,
  TOP = 614,
  // The balcony: where it begins along the front, how far it stands out, how deep it reaches back.
  BALCONY = 602,
  OUT = 45,
  DEEP = 170

// A piece of a wall as a wall of its own.
const span = (side, a, b) => ({ ...side, long: b - a, at: (s, w, o) => side.at(s + a, w, o) })
// Bare brick with its joints, `open` are the holes in it.
function brick(k, far, side, [a, b], [w0, w1], open = []) {
  const part = span(side, a, b),
    holes = open.map(([s0, s1, ...w]) => [s0 - a, s1 - a, ...w])
  skin(k, far, part, [w0, w1], 'Köy tuğlası', BRICK, { open: far ? [] : holes, wear: 0.18 })
  if (!far) joints(k, part, [w0, w1], holes, SEAM, { every: 20, edge: 0.5, wide: 27 })
}
// Concrete as it came out of its boards: a thin line every 20 cm, each board a little different.
function cast(k, far, side, [a, b], [w0, w1], { tint = CEMENT, boards = 20, dirt = 0.35 } = {}) {
  if (far) return skin(k, far, span(side, a, b), [w0, w1], 'Köy sıvası', tint)
  const n = Math.max(1, Math.round((w1 - w0) / boards)),
    at = (j) => w0 + ((w1 - w0) * j) / n
  for (let j = 0; j < n; j++) {
    const cuts = Math.max(1, Math.round((b - a) / 260))
    for (let m = 0; m < cuts; m++) {
      const [p, q] = [a + ((b - a) * m) / cuts, a + ((b - a) * (m + 1)) / cuts]
      k.face(
        'Köy sıvası',
        [side.at(p, at(j)), side.at(q, at(j)), side.at(q, at(j + 1)), side.at(p, at(j + 1))],
        dye('Köy sıvası', tint),
        { out: side.n, grain: side.way, fade: 1, dirt, dim: 0.9 + 0.17 * k.rand() },
      )
    }
    if (j) strip(k, side, [a, b], [at(j) - 0.7, at(j) + 0.7], 0.6, shade(tint, 0.66))
  }
}
// A frame in the wall with a sheet of white plastic behind it. Wind has torn its lower edge.
function covered(k, far, side, o, { torn = 16, bar = 0 } = {}) {
  const [s0, s1, w0, w1] = o
  hollow(k, far, side, o, CEMENT)
  const n = far ? 1 : 7,
    at = (j) => s0 + ((s1 - s0) * j) / n,
    low = Array.from({ length: n + 1 }, (_, j) =>
      far ? w0 : w0 + torn * (0.25 + 0.75 * Math.abs(Math.sin(j * 1.9 + s0))),
    )
  for (let j = 0; j < n; j++)
    k.face(
      'Renk',
      [
        side.at(at(j), low[j], far ? 5 : -6),
        side.at(at(j + 1), low[j + 1], far ? 5 : -6),
        side.at(at(j + 1), w1, far ? 5 : -6),
        side.at(at(j), w1, far ? 5 : -6),
      ],
      FILM,
      { out: side.n, fade: 1, dim: (p) => 0.84 + 0.07 * (j % 3) + (p[2] > w1 - 5 ? -0.06 : 0) },
    )
  if (far) return
  // Creases, and the frame of grey wood around it.
  for (const t of [0.3, 0.52, 0.7, 0.84]) {
    const w = w1 - (w1 - w0) * t
    strip(k, span(side, s0 + 4, s1 - 4), [0, s1 - s0 - 8], [w, w + 1.2], -5, shade(FILM, 0.8))
  }
  const wood = paint(150, 150, 148)
  for (const [a, b, c, d] of [
    [s0 - 7, s0 + 2, w0 - 3, w1 + 5],
    [s1 - 2, s1 + 7, w0 - 3, w1 + 5],
    [s0, s1, w1 - 2, w1 + 5],
  ])
    k.slat(side, [a, b], [c, d], [-4, 2.5], wood, 'Renk', { fade: 1 })
  if (bar) strip(k, side, [s0, s1], [bar, bar + 7], 1, shade(FILM, 0.72))
}

export function terasEvi(k, house, ground, far) {
  const [U, V] = house.half,
    place = (x, y, w = 0) => [U - y, V - x, w],
    sides = four(k, [-U, U, -V, V]),
    // Along the front wall a place y from the corner lies at s = 2U − y.
    f = (y) => 2 * U - y,
    quad = (material, pts, out, tint, dim = 1, rest = {}) =>
      k.face(material, pts, material === 'Renk' ? tint : dye(material, tint), {
        out,
        fade: 1,
        dim,
        ...rest,
      }),
    right = sides.right,
    LOW = -260

  // The side toward the mouth of the drive: plaster below, a belt of concrete, brick and columns above.
  const small = [284, 393, 123, 246]
  skin(k, far, right, [LOW, CEILING], 'Köy sıvası', PLASTER, {
    open: far ? [] : [small],
    ground,
    wear: 0.3,
  })
  cast(k, far, right, [0, 2 * V], [CEILING, FLOOR], { boards: 31 })
  const tall = [31, 107, 372, 553],
    second = [191, 268, 372, 553],
    third = [672, 780, 412, 540],
    fourth = [1010, 1112, 412, 540]
  brick(k, far, right, [0, 107], [FLOOR, BEAM], [tall])
  cast(k, far, right, [107, 191], [FLOOR, BEAM])
  brick(k, far, right, [191, 550], [FLOOR, BEAM], [second])
  cast(k, far, right, [550, 630], [FLOOR, BEAM])
  brick(k, far, right, [630, 1180], [FLOOR, BEAM], [third, fourth])
  cast(k, far, right, [1180, 2 * V], [FLOOR, BEAM])
  cast(k, far, right, [0, 2 * V], [BEAM, TOP], { boards: 30 })
  covered(k, far, right, tall, { torn: 20 })
  covered(k, far, right, second)
  covered(k, far, right, third, { torn: 4, bar: 442 })
  covered(k, far, right, fourth, { torn: 4, bar: 442 })
  pane(k, far, right, small, {
    frame: paint(112, 70, 46),
    wall: PLASTER,
    lit: false,
    cross: 1,
    room: 2,
  })
  // The column runs down into the belt, every second stone is missing at the corner.
  if (!far) {
    strip(k, right, [107, 191], [CEILING, FLOOR], 1, shade(CEMENT, 1.04), 'Köy sıvası')
    for (let w = FLOOR + 24; w < BEAM - 18; w += 40) {
      quad(
        'Renk',
        [
          right.at(4, w, 0.8),
          right.at(20, w, 0.8),
          right.at(20, w + 17, 0.8),
          right.at(4, w + 17, 0.8),
        ],
        right.n,
        paint(56, 30, 28),
      )
      strip(k, right, [4, 20], [w, w + 3], 1.2, shade(BRICK, 0.7))
    }
    // A hose hangs in a loop beside the window.
    for (let j = 0; j < 12; j++) {
      const at = (n) => {
        const q = (n / 12) * 2 * Math.PI
        return right.at(412 + 17 * Math.sin(q), 176 - 34 * Math.cos(q), 4)
      }
      k.bar(at(j), at(j + 1), 1.3, paint(64, 62, 60), 'Renk', { fade: 1 })
    }
  }
  // A wall of brick at the corner sticks out before the front and carries the belt.
  brick(k, far, k.side([U + 2, V + 42], [U + 2, V - 110], [1, 0]), [0, 152], [LOW / 2, CEILING - 2])
  brick(k, far, k.side([U - 20, V + 42], [U + 2, V + 42], [0, 1]), [0, 22], [-20, CEILING - 2])
  brick(k, far, k.side([U - 20, V - 110], [U - 20, V + 42], [-1, 0]), [0, 152], [-20, CEILING - 2])

  // The front. Above: two openings without windows, then the balcony.
  const front = sides.front,
    wide = [f(282), f(70), 371, 546],
    next = [f(554), f(336), 371, 546]
  cast(k, far, front, [f(BALCONY), 2 * U], [CEILING, FLOOR], { boards: 31 })
  brick(k, far, front, [f(BALCONY), 2 * U], [FLOOR, BEAM], [wide, next])
  cast(k, far, front, [f(BALCONY), 2 * U], [BEAM, TOP], { boards: 30 })
  if (far) for (const o of [wide, next]) hollow(k, far, front, o)
  else {
    // The room behind both of them: dark, nothing in it but boards and a pillar.
    const [near, back, y0, y1] = [22, 470, 24, BALCONY - 12],
      wood = paint(104, 82, 62)
    quad(
      'Köy tuğlası',
      [place(back, y0, FLOOR), place(back, y1, FLOOR), place(back, y1, BEAM), place(back, y0, BEAM)],
      [0, 1, 0],
      BRICK,
      0.24,
    )
    for (const [y, way] of [
      [y0, -1],
      [y1, 1],
    ])
      quad(
        'Köy tuğlası',
        [place(near, y, FLOOR), place(back, y, FLOOR), place(back, y, BEAM), place(near, y, BEAM)],
        [way, 0, 0],
        BRICK,
        0.3,
      )
    for (const [w, way, dim] of [
      [FLOOR + 2, 1, 0.34],
      [BEAM - 2, -1, 0.3],
    ])
      quad(
        'Köy sıvası',
        [place(0, y0, w), place(0, y1, w), place(back, y1, w), place(back, y0, w)],
        [0, 0, way],
        CEMENT,
        dim,
      )
    for (const o of [wide, next]) {
      const [s0, s1, w0, w1] = o,
        rim = (a, b, out, dim) =>
          quad('Köy tuğlası', [a, b, [b[0], b[1] - 22, b[2]], [a[0], a[1] - 22, a[2]]], out, BRICK, dim)
      rim(front.at(s0, w0), front.at(s0, w1), [1, 0, 0], 0.5)
      rim(front.at(s1, w0), front.at(s1, w1), [-1, 0, 0], 0.62)
      rim(front.at(s0, w0), front.at(s1, w0), [0, 0, 1], 0.9)
      rim(front.at(s0, w1), front.at(s1, w1), [0, 0, -1], 0.4)
      // Planks that held the concrete stand along the sides of the hole.
      k.bar(front.at(s0 + 8, w0, -26), front.at(s0 + 8, w1, -26), [7, 3], shade(wood, 0.66), 'Renk')
    }
    k.box(
      'Köy sıvası',
      [U - 410, U - 376],
      [V - 330, V - 296],
      [FLOOR, BEAM],
      dye('Köy sıvası', CEMENT),
      {
        skip: 'ef',
        fade: 1,
        dim: 0.62,
      },
    )
    for (const [x0, y, x1, w] of [
      [150, 120, 250, 190],
      [170, 190, 290, 176],
      [90, 440, 190, 204],
      [110, 486, 170, 188],
    ])
      k.bar(place(x0, y, FLOOR), place(x1, y + 46, FLOOR + w), [5, 2.4], shade(wood, 0.6), 'Renk')
    k.bar(place(160, 90, FLOOR + 96), place(210, 270, FLOOR + 158), 5, shade(wood, 0.55), 'Renk')
    // Mortar that somebody wiped over the joints.
    for (const [y, w, long, high] of [
      [110, 352, 44, 9],
      [142, 344, 36, 12],
      [180, 350, 52, 8],
      [226, 342, 40, 10],
      [262, 334, 34, 7],
      [204, 334, 26, 9],
    ]) {
      const m = f(y)
      quad(
        'Renk',
        [
          front.at(m - long / 2, w - 3, 0.9),
          front.at(m, w - high / 2, 0.9),
          front.at(m + long / 2, w + 4, 0.9),
          front.at(m + long / 4, w + high, 0.9),
          front.at(m - long / 3, w + high * 0.6, 0.9),
        ],
        front.n,
        paint(206, 200, 192),
      )
    }
    // Something red hangs from the beam, a bulb beside it.
    k.bar(place(-5, 232, BEAM + 10), place(-5, 232, BEAM - 16), 0.5, NIGHT, 'Renk', { fade: 1 })
    k.turn(
      'Renk',
      place(-6, 232, BEAM - 46),
      [
        [0, 0],
        [9, 3],
        [11, 12],
        [5, 24],
        [2, 32],
        [0, 33],
      ],
      paint(206, 52, 58),
      { around: 7, fade: 1 },
    )
  }

  // The balcony: poured in boards, planks nailed on top of it, open to the front and at its end.
  const v1 = V + OUT,
    end = 2 * U,
    balcony = k.side([-U, v1], [U - BALCONY, v1], [0, 1]),
    long = end - BALCONY,
    turn = k.side([U - BALCONY, v1], [U - BALCONY, V], [1, 0]),
    last = k.side([-U, V - DEEP], [-U, v1], [-1, 0]),
    tip = DEEP + OUT
  cast(k, far, balcony, [0, long], [CEILING - 8, 355], { boards: 39 })
  cast(k, far, turn, [0, OUT], [CEILING - 8, TOP], { boards: 366 })
  cast(k, far, last, [0, tip], [CEILING - 8, 355], { boards: 39 })
  cast(k, far, balcony, [0, long], [532, TOP], { boards: 41 })
  cast(k, far, last, [0, tip], [532, TOP], { boards: 41 })
  quad(
    'Köy sıvası',
    [
      [-U, V - DEEP, CEILING - 8],
      [U - BALCONY, V - DEEP, CEILING - 8],
      [U - BALCONY, v1, CEILING - 8],
      [-U, v1, CEILING - 8],
    ],
    [0, 0, -1],
    shade(CEMENT, 0.8),
    1,
  )
  for (const [w, way, dim] of [
    [FLOOR, 1, 0.8],
    [532, -1, 0.5],
  ])
    quad(
      'Köy sıvası',
      [
        [-U, V - DEEP, w],
        [U - BALCONY, V - DEEP, w],
        [U - BALCONY, v1, w],
        [-U, v1, w],
      ],
      [0, 0, way],
      CEMENT,
      dim,
    )
  // Its rear wall with the hole of a door, the wall beside it, and the brick strip next to the corner.
  const rear = k.side([-U, V - DEEP], [U - BALCONY, V - DEEP], [0, 1])
  skin(k, far, rear, [FLOOR, 532], 'Köy tuğlası', shade(BRICK, 0.55), {
    open: far ? [] : [[300, 396, FLOOR + 2, 520]],
  })
  if (!far) hollow(k, far, rear, [300, 396, FLOOR + 2, 520], NIGHT)
  skin(
    k,
    far,
    k.side([U - BALCONY, V - DEEP], [U - BALCONY, V], [-1, 0]),
    [FLOOR, 532],
    'Köy tuğlası',
    shade(BRICK, 0.6),
  )
  // Pillars at both ends of the opening and one behind the rail.
  const pillar = (u, v, half, [w0, w1]) =>
    k.box(
      'Köy sıvası',
      [u - half, u + half],
      [v - half, v + half],
      [w0, w1],
      dye('Köy sıvası', CEMENT),
      {
        skip: 'ef',
        fade: 1,
        dirt: 0.25,
      },
    )
  pillar(-U + 17, v1 - 17, 17, [355, 532])
  pillar(U - BALCONY - 17, v1 - 17, 17, [355, 532])
  if (!far) {
    pillar(-U + 22, V - 88, 9, [355, 532])
    const weathered = paint(168, 160, 150)
    for (const [side, to] of [
      [balcony, long - 34],
      [last, tip - 34],
    ]) {
      for (const [n, w] of [357, 378, 399].entries())
        k.slat(
          side,
          [side === balcony ? 30 : 4, to],
          [w, w + 19.5],
          [-7, -2.5],
          dye('Köy tahtası', shade(weathered, [0.92, 1.05, 0.98][n])),
          'Köy tahtası',
          { fade: 1 },
        )
      // Their inner side, seen from the yard through the open end.
      for (let s = 60; s < to; s += 130)
        strip(k, side, [s, s + 7], [350, 418], -7, shade(weathered, 0.7))
    }
    // A board leans in the opening, the end of a beam and torn wires stick out at the far corner.
    k.bar(
      [U - BALCONY - 44, v1 - 22, 418],
      [U - BALCONY - 30, v1 - 30, 528],
      [6, 2],
      shade(weathered, 1.1),
      'Renk',
      { fade: 1 },
    )
    k.bar([-U + 20, v1 - 24, 346], [-U - 66, v1 + 30, 350], [6, 4], paint(84, 70, 56), 'Renk', {
      fade: 1,
    })
    for (const [a, b, c] of [
      [-62, 26, -30],
      [-40, 12, 8],
      [-30, 8, 26],
    ])
      k.bar([-U + a, v1 + b, 344], [-U + c, v1 - 6, 236], 0.5, NIGHT, 'Renk', { fade: 1 })
    // The prop under the eaves stands on the sill of the second opening.
    k.bar(place(-70, 408, 606), place(-7, 345, 373), [5, 3.4], paint(178, 168, 148), 'Renk', {
      fade: 1,
    })
  }

  // The ground floor lies back below the floor above. Toward the far end there is only a porch.
  const IN = 130,
    PORCH = 760,
    BACK = 330,
    inner = k.side([U - PORCH, V - IN], [U, V - IN], [0, 1]),
    g = (y) => PORCH - y,
    wood = paint(112, 70, 46),
    glazed = [
      [g(290), g(176), 6, 212],
      [g(660), g(560), 6, 212],
    ]
  skin(k, far, inner, [-20, CEILING], 'Köy sıvası', shade(PLASTER, 0.82), { open: far ? [] : glazed })
  for (const o of glazed)
    pane(k, far, inner, o, { frame: PALE, wall: PLASTER, lit: false, sill: false, room: 11 })
  for (const o of [
    [g(430), g(334), 2, 206],
    [g(150), g(70), 2, 206],
  ])
    leaf(k, far, inner, o, wood)
  skin(
    k,
    far,
    k.side([U - PORCH, V - BACK], [U - PORCH, V - IN], [-1, 0]),
    [-20, CEILING],
    'Köy sıvası',
    PLASTER,
  )
  const porch = k.side([-U, V - BACK], [U - PORCH, V - BACK], [0, 1])
  skin(k, far, porch, [-60, CEILING], 'Köy sıvası', shade(PLASTER, 0.8), {
    open: far ? [] : [[120, 210, 2, 206]],
  })
  leaf(k, far, porch, [120, 210, 2, 206], wood)
  quad(
    'Köy sıvası',
    [
      [-U, V - BACK, CEILING - 1],
      [U, V - BACK, CEILING - 1],
      [U, V, CEILING - 1],
      [-U, V, CEILING - 1],
    ],
    [0, 0, -1],
    shade(CEMENT, 0.62),
  )
  for (const y of [210, 496, PORCH - 24])
    k.box(
      'Köy sıvası',
      [U - y - 17, U - y + 17],
      [V - 96, V - 62],
      [0, CEILING],
      dye('Köy sıvası', paint(206, 202, 190)),
      { skip: 'ef', fade: 1, dirt: 0.2 },
    )
  if (!far) {
    k.bar(place(44, 168, CEILING), place(44, 168, CEILING - 34), 0.5, PALE, 'Renk', { fade: 1 })
    k.turn(
      'Renk',
      place(44, 168, CEILING - 44),
      [
        [0, 0],
        [3.4, 3],
        [2, 9],
        [0, 11],
      ],
      PALE,
      { around: 7, fade: 1 },
    )
    // What is kept under the balcony: a table, a white chair, a coil of pipe.
    const [tu, tv] = [-U + 190, V - 130]
    k.box('Renk', [tu - 55, tu + 55], [tv - 36, tv + 36], [70, 74], PALE, { fade: 1 })
    for (const a of [-48, 48])
      for (const b of [-30, 30])
        k.bar([tu + a, tv + b, 0], [tu + a, tv + b, 70], 2, PALE, 'Renk', { fade: 1 })
    k.box('Renk', [-U + 62, -U + 104], [V - 60, V - 20], [42, 46], PALE, { fade: 1 })
    k.box('Renk', [-U + 62, -U + 104], [V - 64, V - 60], [42, 88], PALE, { fade: 1 })
    for (const a of [66, 100])
      for (const b of [-56, -24])
        k.bar([-U + a, V + b, 0], [-U + a, V + b, 42], 1.6, PALE, 'Renk', { fade: 1 })
  }

  // The two sides nobody saw: concrete between the floors, brick above.
  for (const [side, [a, b], deep] of [
    [sides.left, [0, 2 * V - BACK], 2 * V - DEEP],
    [sides.back, [0, 2 * U], 2 * U],
  ]) {
    const holes = [0.24, 0.62].map((t) => [side.long * t - 60, side.long * t + 60, 400, 540])
    skin(k, far, span(side, a, b), [LOW, CEILING], 'Köy sıvası', PLASTER, { ground, wear: 0.3 })
    cast(k, far, side, [0, deep], [CEILING, FLOOR], { boards: 62 })
    brick(k, far, side, [0, deep], [FLOOR, BEAM], holes)
    cast(k, far, side, [0, deep], [BEAM, TOP], { boards: 60 })
    for (const o of holes) covered(k, far, side, o, { torn: 6 })
  }

  // The roof: maroon sheet metal, its eaves far out, open from below.
  const EAVE = 632,
    PITCH = 0.52,
    [u0, u1, n0, n1] = [-U - 110, U + 66, -V - 40, V + 76]
  cover(k, far, [u0, u1], [n0, n1], EAVE, PITCH, {
    tint: SHEET,
    across: true,
    wood: paint(92, 84, 78),
    thick: 7,
    soffit: false,
    gutter: undefined,
  })
  const under = (pts, out, tint, dim) =>
    quad('Köy sacı', pts, out, tint, dim, { grain: [out[0], out[1], 0] })
  for (const [name, a, b, c, d, n] of [
    ['front', [u0, n1], [u1, n1], [U, V], [-U, V], [0, 1]],
    ['right', [u1, n1], [u1, n0], [U, -V], [U, V], [1, 0]],
    ['back', [u1, n0], [u0, n0], [-U, -V], [U, -V], [0, -1]],
    ['left', [u0, n0], [u0, n1], [-U, V], [-U, -V], [-1, 0]],
  ]) {
    const far2 =
        name === 'front' ? n1 - V : name === 'right' ? u1 - U : name === 'back' ? -V - n0 : -U - u0,
      high = EAVE - 9 + far2 * PITCH,
      low = EAVE - 9
    // Its underside up to the wall, then what closes the gap above the wall.
    under(
      [
        [...a, low],
        [...b, low],
        [...c, high],
        [...d, high],
      ],
      [n[0], n[1], -2],
      paint(150, 144, 138),
      0.9,
    )
    quad(
      'Renk',
      [
        [...c, TOP],
        [...d, TOP],
        [...d, high],
        [...c, high],
      ],
      [n[0], n[1], 0],
      paint(62, 54, 48),
    )
    // The gutter: a trough of zinc that hangs on dark irons.
    const side = k.side(a, b, n)
    k.slat(side, [-3, side.long + 3], [EAVE - 15, EAVE + 1], [0, 11], ZINC, 'Renk', { fade: 1 })
    if (far || name === 'back') continue
    for (let s = 30; s < side.long - 10; s += 72) {
      k.slat(side, [s, s + 3], [EAVE - 17, EAVE + 5], [0, 12.5], paint(70, 68, 70), 'Renk', { fade: 1 })
      // Rafters, with the sky shining through between them right above the wall.
      const at = (t, w) => {
        const p = side.at(s, 0, 0),
          q = [p[0] - n[0] * far2 * t, p[1] - n[1] * far2 * t]
        return [...q, w + far2 * t * PITCH]
      }
      k.bar(at(0.02, low - 7), at(1, low - 7), [4, 6], paint(84, 70, 58), 'Renk', { fade: 1 })
    }
    const wall = k.side(d, c, n)
    for (let s = 12; s < wall.long - 60; s += 72)
      k.face(
        'Renk',
        [
          wall.at(s, TOP + 3, 1),
          wall.at(s + 56, TOP + 3, 1),
          wall.at(s + 56, TOP + 11, 1),
          wall.at(s, TOP + 11, 1),
        ],
        k.rand() < 0.16 ? paint(90, 84, 78) : paint(232, 232, 224),
        { out: wall.n, glow: true },
      )
  }

  // The terrace: a slab with a dark edge on the wall of river stones, a rail of steel all around.
  const [e0, e1, w1] = [-U - 30, U + 80, V + 220],
    edge = paint(96, 94, 88)
  k.box('Köy sıvası', [e0, e1], [V - BACK, w1], [-15, 0], dye('Köy sıvası', edge), {
    fade: 1,
    dirt: 0.6,
  })
  quad(
    'Köy sıvası',
    [
      [e0, V - BACK, 0.6],
      [e1, V - BACK, 0.6],
      [e1, w1, 0.6],
      [e0, w1, 0.6],
    ],
    [0, 0, 1],
    shade(CEMENT, 0.86),
    1,
    { dirt: 0.55 },
  )
  const facing = k.side([e0 + 4, w1 - 6], [e1 - 4, w1 - 6], [0, 1]),
    corner = k.side([e1 - 4, w1 - 6], [e1 - 4, V - 20], [1, 0]),
    end2 = k.side([e0 + 4, V - BACK], [e0 + 4, w1 - 6], [-1, 0]),
    foot = (side) => (s) => {
      const [u, v] = side.at(s, 0, 12)
      return Math.min(-20, ground(u, v) - 24)
    }
  for (const side of [facing, corner, end2])
    river(k, far, side, [0, side.long], foot(side), () => -14, { size: 34, tall: 1.06 })
  const rim = w1 - 14
  bars(k, far, [e0 + 12, rim], [e1 - 26, rim], [0, 82], STEEL, { levels: 4, every: 102 })
  bars(k, far, [e1 - 12, rim - 14], [e1 - 12, V + 46], [0, 82], STEEL, { levels: 4, every: 80 })
  bars(k, far, [e0 + 12, rim], [e0 + 12, V - BACK + 30], [0, 82], STEEL, { levels: 4, every: 110 })
  if (!far) {
    // Rounded at the corner, where the two rails almost meet.
    k.bar([e1 - 26, rim, 82], [e1 - 21, rim, 76], 2.4, STEEL, 'Renk', { fade: 1 })
    k.bar([e1 - 21, rim, 76], [e1 - 21, rim, 0], 2.4, STEEL, 'Renk', { fade: 1 })
    // Two dead trunks lean before the far end of the rail, grass and moss hang over the corner.
    for (const [y, x, a, b, r] of [
      [690, -262, 24, 176, 5],
      [640, -270, -34, 142, 7],
    ])
      stick(
        k,
        [U - y, V - x, ground(U - y, V - x) - 20],
        [U - y + a, V - x - 16, b - 20],
        r,
        paint(74, 60, 50),
      )
    for (let n = 0; n < 26; n++) {
      const t = k.rand(),
        [u, v] = t < 0.35 ? [e1 - 70 * k.rand(), w1 - 8] : [e1 - 10, w1 - 180 * k.rand()]
      k.tuft(
        [u, v, -12 - 16 * k.rand()],
        46,
        18 + 16 * k.rand(),
        k.rand() < 0.6 ? CELLS.ot : CELLS.yaban,
        mix([126, 140, 78], [150, 132, 88], k.rand()),
        2,
      )
    }
  }

  // The drive below it. Grass grows between its tracks and along both sides.
  const line = SETTS.map(([x, y]) => {
    const [a, b] = [x - house.at[0], y - house.at[1]]
    return [a * k.cos + b * k.sin, -a * k.sin + b * k.cos]
  })
  setts(k, far, line, ground)
  if (far) return
  for (let n = 1; n < line.length; n++) {
    const [p, q] = [line[n - 1], line[n]],
      far2 = Math.hypot(q[0] - p[0], q[1] - p[1]),
      [x, y] = [(q[0] - p[0]) / far2, (q[1] - p[1]) / far2]
    for (let s = 0; s < far2; s += 13) {
      const where = k.rand(),
        off = where < 0.46 ? 62 * (k.rand() - 0.5) : (where < 0.73 ? -1 : 1) * (122 + 44 * k.rand()),
        [u, v] = [p[0] + x * s + y * off, p[1] + y * s - x * off]
      k.tuft(
        [u, v, ground(u, v) - 3],
        34 + 20 * k.rand(),
        (Math.abs(off) < 60 ? 8 : 13) + 9 * k.rand(),
        k.rand() < 0.8 ? CELLS.ot : CELLS.yaban,
        mix([118, 140, 66], [146, 142, 84], k.rand()),
        2,
      )
    }
  }
}
