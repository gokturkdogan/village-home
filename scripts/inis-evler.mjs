// The houses on the way down from the fork, after the photos: on the right behind the bend the long
// one with the balcony under its gable and the hut of blocks beside it. The last house has its own
// file, scripts/inis-evler-2.mjs. Sides nobody photographed are kept plain. Places and heights:
// src/inis.ts.
import { paint } from './avlu-sekil.mjs'
import { blocks, leaf, pane, post, skin, solar, strip } from './ince-ortak.mjs'
import {
  GREEN,
  NIGHT,
  PALE,
  PINE,
  bars,
  framed,
  glazed,
  hooded,
  lace,
  pitch,
  surround,
} from './inis-ortak.mjs'
import { MORE } from './inis-evler-2.mjs'
import { four, pot } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { CONCRETE, pipe, slab, sloped } from './yamac-ortak.mjs'

const LILAC = paint(198, 203, 218),
  DUSK = paint(98, 94, 114),
  LACE = paint(78, 92, 118),
  BRICK = paint(188, 96, 72)

// Two floors and an attic, the upper one on the level of the road. `back` is the front toward the
// yard: u runs from the road to the valley.
function uzunEv(k, house, ground, far) {
  const [U, V] = house.half,
    ATTIC = 470, // Where the attic ends and the roof slopes down to the valley.
    all = four(k, [-U, U, -V, V]),
    yard = all.back,
    at = (s) => 1554.5 - s, // Along the yard: the photos were measured from the road.
    o = (s0, s1, w0, w1) => [at(s1), at(s0), w0, w1],
    none = (list) => (far ? [] : list),
    wall = { ground, wear: 0.05, splash: 0.4 },
    // Roofs: over both long sides, over the attic, over the end at the valley.
    side = (v) => 545 + (465 - Math.abs(v)) * 0.41,
    top = (v) => 690 + (340 - Math.abs(v)) * 0.309,
    end = (u) => 592 - (u - ATTIC) * 0.372
  // The ground floor. Each room has its own door to the yard, a window beside it in the same frame.
  const big = o(1085, 1290, 70, 212),
    rooms = [
      [o(890, 971, 0, 212), o(787, 880, 84, 212)],
      [o(600, 685, 0, 212), o(499, 590, 84, 212)],
    ],
    corner = o(275, 352, 0, 208),
    low = [big, ...rooms.flat(), corner]
  skin(k, far, yard, [-420, 247], 'Köy sıvası', LILAC, { open: none(low), ...wall })
  framed(k, far, yard, big, { halves: 3, cross: 1, lit: false })
  for (const [door, window] of rooms) {
    glazed(k, far, yard, door, { cross: 1 })
    framed(k, far, yard, window, { halves: 2, cross: 1, wide: 0 })
    if (!far) surround(k, yard, [door[0], door[1], 0, 212], 9)
    if (!far) surround(k, yard, window, 9)
  }
  glazed(k, far, yard, corner)
  for (const name of ['left', 'right', 'front']) {
    const s = all[name],
      open =
        name === 'front'
          ? [0.18, 0.5, 0.82].map((t) => [s.long * t - 60, s.long * t + 60, 90, 215])
          : []
    skin(k, far, s, [-420, name === 'left' ? 526 : 247], 'Köy sıvası', LILAC, {
      open: none(name === 'left' ? [[335, 425, 296, 500]] : open),
      ...wall,
    })
    for (const q of open) framed(k, far, s, q, { halves: 2 })
  }
  // The upper floor: its middle stands out over the doors.
  const flush = [
      [ATTIC, U],
      [246.5, ATTIC],
      [-U, -442.5],
    ],
    piece = (u0, u1, v) => k.side([u1, v], [u0, v], [0, -1]),
    windows = [
      [1060, 1190],
      [800, 930],
      [475, 625],
      [150, 275],
    ].map(([a, b]) => [751 - at(a), 751 - at(b)]),
    upper = (s, u0, u1, w1) => {
      const open = windows
        .filter(([a, b]) => b > u0 && a < u1)
        .map(([a, b]) => [u1 - b, u1 - a, 347, 498])
      skin(k, far, s, [247, w1], 'Köy sıvası', LILAC, { open: none(open), wear: 0.05 })
      for (const q of open) framed(k, far, s, q, { halves: 2 })
    }
  for (const [u0, u1] of flush.slice(1)) {
    const s = piece(u0, u1, -V)
    upper(s, u0, u1, 556)
    strip(k, s, [0, s.long], [524, 556], 5, DUSK)
  }
  const out = piece(-442.5, 246.5, -V - 25)
  upper(out, -442.5, 246.5, 548)
  for (const u of [-442.5, 246.5])
    k.face(
      'Köy sıvası',
      [
        [u, -V, 247],
        [u, -V - 25, 247],
        [u, -V - 25, 548],
        [u, -V, 548],
      ],
      dye('Köy sıvası', LILAC),
      { out: [u, 0, 0], fade: 1 },
    )
  k.face(
    'Köy sıvası',
    [
      [-442.5, -V, 247],
      [246.5, -V, 247],
      [246.5, -V - 25, 247],
      [-442.5, -V - 25, 247],
    ],
    dye('Köy sıvası', PALE),
    { out: [0, 0, -1], dim: 1.5, fade: 1 },
  )
  // Glass closes the balcony at the corner toward the valley, its roof slopes down with the house.
  const loggia = k.side([U, -V], [ATTIC, -V], [0, -1]),
    roofline = (s) => end(U - s) - 10
  sloped(k, loggia, 247, roofline, 'Köy sıvası', LILAC, { open: none([[22, 262, 336, 438]]) })
  const brown = paint(70, 52, 44)
  if (far) pane(k, far, loggia, [22, 262, 336, 500], { frame: brown })
  else {
    k.window(loggia, [22, 262, 336, 438], { frame: PALE, halves: 4, sill: false, deep: 9, wall: PALE })
    const g = (s, w) => [loggia.at(s, w, 1), 0.1 + s / 400, (w - 330) / 250]
    k.glass(
      [g(30, 444), g(256, 444), g(256, roofline(256) - 12), g(30, roofline(30) - 12)],
      3,
      false,
      0.8,
    )
    for (const s of [30, 128, 256]) strip(k, loggia, [s - 4, s + 4], [438, roofline(s) - 10], 3, PALE)
    strip(k, loggia, [20, 264], [434, 444], 4, PALE)
    strip(k, loggia, [20, 264], [326, 336], 7, PALE)
    strip(k, loggia, [10, 118], [256, 326], 3, DUSK)
  }
  // The end at the valley with its veranda of brown wood, and the long side nobody photographed.
  const valley = all.right
  skin(k, far, valley, [247, end(U) - 10], 'Köy sıvası', LILAC, {})
  const box = [U, U + 140, -230, 230],
    ends = four(k, box)
  for (const [name, s] of Object.entries(ends)) {
    if (name === 'left') continue
    const small = name === 'back' ? [[40, 92, 96, 196]] : []
    skin(k, far, s, [-460, 318], 'Köy sıvası', PALE, {
      open: none(small),
      ground,
      splash: 0.4,
      wear: 0.05,
    })
    for (const q of small) framed(k, far, s, q, { halves: 1, wide: 6 })
    pane(k, far, s, [0, s.long, 318, 430], {
      frame: brown,
      wall: brown,
      halves: Math.round(s.long / 70),
      deep: 1,
      sill: false,
    })
  }
  slab(k, [box[0], box[1] + 14, box[2] - 14, box[3] + 14], [300, 318], PALE, 0.1)
  pitch(
    k,
    far,
    [
      [U + 176, -262, 426],
      [U + 176, 262, 426],
      [U - 6, 262, 478],
      [U - 6, -262, 478],
    ],
    {},
  )
  const back = all.front
  skin(k, far, back, [247, 548], 'Köy sıvası', LILAC, {
    open: none([0.2, 0.42, 0.64].map((t) => [back.long * t, back.long * t + 130, 347, 498])),
  })
  for (const t of [0.2, 0.42, 0.64])
    framed(k, far, back, [back.long * t, back.long * t + 130, 347, 498], { halves: 2 })
  // The attic between two roofs, a row of low windows on each side.
  for (const way of [-1, 1]) {
    const wallOf =
        way < 0 ? k.side([ATTIC, -270], [-U, -270], [0, -1]) : k.side([-U, 270], [ATTIC, 270], [0, 1]),
      open = [322, 512, 702, 892].map((q) => {
        const u = 751 - at(q)
        return way < 0 ? [ATTIC - u - 80, ATTIC - u, 636, 677] : [u + U, u + U + 80, 636, 677]
      })
    skin(k, far, wallOf, [596, 706], 'Köy sıvası', LILAC, { open: none(open), wear: 0.05 })
    for (const q of open) framed(k, far, wallOf, q, { halves: 2, wide: 8 })
  }
  const roof = (u0, u1, v0, v1, w0, w1, options) =>
    pitch(
      k,
      far,
      [
        [u0, v0, w0],
        [u1, v0, w0],
        [u1, v1, w1],
        [u0, v1, w1],
      ],
      options,
    )
  roof(246.5, ATTIC + 24, -465, -270, 545, 625)
  roof(-442.5, 246.5, -494, -270, 533, 625)
  roof(-U - 190, -442.5, -465, -270, 545, 625)
  roof(-U - 190, ATTIC + 24, 465, 270, 545, 625)
  roof(-U - 234, ATTIC + 50, -340, 0, 690, 795)
  roof(-U - 234, ATTIC + 50, 340, 0, 690, 795)
  pitch(k, far, [
    [U + 46, -470, end(U + 46)],
    [U + 46, 470, end(U + 46)],
    [ATTIC, 470, 592],
    [ATTIC, -470, 592],
  ])
  k.bar([-U - 234, 0, 797], [ATTIC + 50, 0, 797], [11, 4], shade(GREEN, 0.8), 'Renk', { fade: 1 })
  // Gutters and the pipes that lead down from them.
  for (const [u0, u1, v, w] of [
    [246.5, ATTIC, -468, 538],
    [-442.5, 246.5, -497, 526],
    [-U - 190, -442.5, -468, 538],
  ])
    k.bar([u0, v, w], [u1, v, w], [5, 5], shade(GREEN, 0.5), 'Renk', { fade: 1 })
  pipe(k, yard, at(1040), [10, 530], PALE)
  pipe(k, yard, at(1000), [0, 247], PALE)
  if (!far) {
    strip(k, yard, [at(440), at(400)], [180, 230], 16, PALE)
    for (const s of [412, 427]) strip(k, yard, [at(s) - 5, at(s) + 5], [204, 219], 17, NIGHT)
    for (const s of [455, 765]) post(k, [751 - at(s), -V - 18], [0, 247], 3, PALE)
  }

  // Toward the road: wall and door on its level, above them the balcony under the gable.
  const front = k.side([-U - 180, -V], [-U - 180, V], [-1, 0]),
    road = all.left,
    BROWN = paint(76, 48, 40)
  leaf(k, far, road, [335, 425, 296, 500], BROWN, shade(BROWN, 0.8))
  if (!far) k.slat(road, [325, 435], [290, 510], [-2, 2], shade(BROWN, 0.7), 'Renk', { fade: 1 })
  k.box('Köy sıvası', [-U - 36, -U], [118, 156], [200, 526], dye('Köy sıvası', LILAC), {
    skip: 'bef',
    fade: 1,
    dirt: 0.1,
  })
  slab(k, [-U - 180, -U, -V, V], [518, 530], PALE, 0.05)
  sloped(k, front, 530, (s) => side(Math.max(270, Math.abs(s - V))) - 9, 'Köy sıvası', DUSK, {
    bends: [V - 270, V + 270],
  })
  k.box('Köy sıvası', [-U - 182, -U - 166], [-271, 271], [530, 651], dye('Köy sıvası', DUSK), {
    skip: 'f',
    fade: 1,
  })
  for (const v of [-V, V])
    k.face(
      'Köy sıvası',
      [
        [-U, v, 530],
        [-U - 180, v, 530],
        [-U - 180, v, side(v) - 9],
        [-U, v, side(v) - 9],
      ],
      dye('Köy sıvası', DUSK),
      { out: [0, v, 0], fade: 1 },
    )
  k.box('Renk', [-U - 186, -U - 168], [-270, 270], [650, 656], PALE, { fade: 1 })
  const gable = k.side([-U, -270], [-U, 270], [-1, 0]),
    attic = (s) => top(s - 270) - 9,
    balcony = [[52, 132, 566, 700]]
  sloped(k, gable, 540, attic, 'Köy sıvası', LILAC, { bends: [270], open: none(balcony) })
  glazed(k, far, gable, balcony[0], { tint: paint(122, 122, 128), sill: 20 })
  if (!far) surround(k, gable, balcony[0], 10, PALE)
  slab(k, [-U - 176, -U, -270, 270], [545, 560], paint(150, 146, 142), 0.3)
  for (const [v, u0] of [
    [-270, -U - 165],
    [270, -U - 165],
  ])
    k.box('Köy sıvası', [u0, -U], [v - 8, v + 8], [600, 708], dye('Köy sıvası', LILAC), {
      skip: 'e',
      fade: 1,
    })
  k.box('Köy sıvası', [-U - 180, -U - 164], [186, 262], [656, 714], dye('Köy sıvası', LILAC), {
    skip: 'e',
    fade: 1,
  })
  k.box('Köy tahtası', [-U - 180, -U - 168], [66, 78], [656, 768], dye('Köy tahtası', PINE), {
    skip: 'ef',
    fade: 1,
  })
  // The gable of the other end stands over the roof toward the valley.
  sloped(k, k.side([ATTIC, 270], [ATTIC, -270], [1, 0]), 580, attic, 'Köy sıvası', LILAC, {
    bends: [270],
  })
  for (const way of [-1, 1]) {
    const [a, b] = [
      [-U - 236, way * 340, 686],
      [-U - 236, 0, 791],
    ]
    lace(k, far, way < 0 ? a : b, way < 0 ? b : a, LACE)
    const [c, d] = [
      [-U - 192, way * 465, 541],
      [-U - 192, way * 270, 621],
    ]
    lace(k, far, way < 0 ? c : d, way < 0 ? d : c, LACE)
  }
  // The flag on the parapet: a white moon and star on red, its cloth in soft folds.
  if (!far) flag(k, front, [244, 314], [552, 634])
  hooded(k, far, [416, -345], [560, 700], 27, PALE)
  hooded(k, far, [-653, 20], [760, 822], 25, paint(196, 190, 184))
  solar(k, far, [-425, -165, 752], { tanks: 2, tubes: true, wide: 210, lift: 1.3 })
  if (!far)
    for (const [u, v] of [
      [-520, -240],
      [-330, -240],
      [-520, -90],
      [-330, -90],
    ])
      k.bar([u, v, 715], [u, v, 775], 2, paint(176, 150, 138), 'Renk', { fade: 1 })
}
// Cloth with a moon and a star.
function flag(k, side, [s0, s1], [w0, w1]) {
  const RED = paint(184, 52, 58),
    [W, H] = [s1 - s0, w1 - w0],
    wave = (t) => 5.5 + 2.2 * Math.sin(t * 7)
  for (let n = 0; n < 6; n++) {
    const [a, b] = [n / 6, (n + 1) / 6]
    k.face(
      'Renk',
      [
        side.at(s0 + W * a, w0 - 5 * a, wave(a)),
        side.at(s0 + W * b, w0 - 5 * b, wave(b)),
        side.at(s0 + W * b, w1 - 7 * b, wave(b)),
        side.at(s0 + W * a, w1 - 7 * a, wave(a)),
      ],
      RED,
      { out: side.n, fade: 1, dim: 0.9 + 0.14 * Math.cos(a * 7) },
    )
  }
  const spot = (s, w, r, tint, o, n = 14, star) => {
    const pts = Array.from({ length: n }, (_, j) => {
      const q = (j / n) * 2 * Math.PI,
        f = star && j % 2 ? 0.4 : 1
      return side.at(s + r * f * Math.sin(q), w + r * f * Math.cos(q), o)
    })
    for (let j = 1; j < (star ? n : n - 1); j++)
      k.face(
        'Renk',
        star ? [side.at(s, w, o), pts[j - 1], pts[j]] : [pts[0], pts[j], pts[j + 1]],
        tint,
        { out: side.n, fade: 1 },
      )
    if (star) k.face('Renk', [side.at(s, w, o), pts[n - 1], pts[0]], tint, { out: side.n, fade: 1 })
  }
  const [m, h] = [s0 + W * 0.4, w0 + H * 0.48]
  spot(m, h, H * 0.25, PALE, 8.5)
  spot(m + H * 0.07, h, H * 0.2, RED, 9.2)
  spot(m + H * 0.3, h, H * 0.11, PALE, 9.2, 10, true)
}

// The hut of blocks: a white storey toward the yard, on the level of the road a bare room and a
// terrace under the same green roof. u points up the road, v to the yard.
function ekYapi(k, house, ground, far) {
  const [U, V] = house.half,
    T = 290,
    END = -790,
    BLOCK = paint(172, 170, 164),
    low = k.side([END, V], [U, V], [0, 1]),
    s = (u) => u - END,
    none = (list) => (far ? [] : list),
    big = [s(-751), s(-550), 85, 225],
    holes = [big, [s(-504), s(-424), 60, 192], [s(-300), s(-172), 112, 205]]
  // The storey below.
  skin(k, far, low, [-60, 250], 'Köy sıvası', LILAC, { open: none(holes), ground, splash: 0.4 })
  framed(k, far, low, big, { halves: 4, cross: 1, wide: 8 })
  framed(k, far, low, holes[1], { halves: 1, wide: 8 })
  framed(k, far, low, holes[2], { halves: 2, wide: 8, frame: PALE })
  for (const side of [
    k.side([U, V], [U, -V], [1, 0]),
    k.side([END, -V], [END, V], [-1, 0]),
    k.side([U, -V], [END, -V], [0, -1]),
  ])
    skin(k, far, side, [-60, 250], 'Köy sıvası', LILAC, { ground, splash: 0.4 })
  pipe(k, low, s(-525), [0, 250], PALE)
  // A floor of concrete whose edge crumbles, a course of bricks on it.
  slab(k, [END, U, -V, V + 14], [250, 277], CONCRETE, 0.5)
  k.box('Köy tuğlası', [END, -U], [V - 8, V + 11], [277, T], dye('Köy tuğlası', BRICK), {
    skip: 'e',
    fade: 1,
    dirt: 0.3,
  })
  slab(k, [END, U, -V, V - 8], [277, T - 3], CONCRETE, 0.5)
  // The bare room.
  const room = four(k, [-U, U, -V, V]),
    window = [U - 140, U - 11, 408, 532]
  for (const [name, side] of Object.entries(room)) {
    const open = name === 'front' ? window : null
    if (!open)
      blocks(k, far || name === 'left', side, [0, side.long], [T - 24, 566], BLOCK, { dirt: 0.25 })
    else
      for (const [a, b, c, d] of [
        [0, open[0], T - 24, 566],
        [open[1], side.long, T - 24, 566],
        [open[0], open[1], T - 24, open[2]],
        [open[0], open[1], open[3], 566],
      ])
        blocks(k, far, side, [a, b], [c, d], BLOCK, { dirt: 0.25 })
    if (open) framed(k, far, side, open, { halves: 2, wide: 6 })
    if (name === 'back' && !far) strip(k, side, [430, 470], [440, 520], 1, NIGHT)
  }
  leaf(k, far, room.left, [180, 268, T, 495], paint(112, 84, 62))
  // The roof: four slopes of sheet, scallops below its eaves, boards over the terrace.
  const [u0, u1, v0, v1, w, rise] = [-668, 342, -232, 248, 562, 158],
    // The ridge lies nearer to the yard, the slope toward the road is the longer one.
    m = 84,
    ridge = [
      [u0 + 240, m, w + rise],
      [u1 - 250, m, w + rise],
    ],
    corner = [
      [u0, v0, w],
      [u1, v0, w],
      [u1, v1, w],
      [u0, v1, w],
    ],
    TEAL = paint(78, 104, 104),
    roof = { tint: TEAL, wood: paint(168, 118, 78), edges: 'a', trim: shade(TEAL, 0.45) }
  pitch(k, far, [corner[0], corner[1], ridge[1], ridge[0]], roof)
  pitch(k, far, [corner[2], corner[3], ridge[0], ridge[1]], roof)
  pitch(k, far, [corner[1], corner[2], ridge[1], ridge[1]], roof)
  pitch(k, far, [corner[3], corner[0], ridge[0], ridge[0]], roof)
  for (const [n, r] of [
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 0],
  ])
    k.bar(
      corner[n].map((q, i) => q + (i === 2 ? 2 : 0)),
      ridge[r],
      [13, 2],
      shade(TEAL, 1.15),
      'Renk',
      { fade: 1 },
    )
  k.bar(ridge[0], ridge[1], [13, 2], shade(TEAL, 1.15), 'Renk', { fade: 1 })
  const below = corner.map(([a, b]) => [a + (a < 0 ? 8 : -8), b + (b < 0 ? 8 : -8), w - 9])
  for (let n = 0; n < 4; n++) lace(k, far, below[n], below[(n + 1) % 4], LACE, { every: 16, drop: 15 })
  hooded(k, far, [165, 138], [600, 712], 27, paint(168, 160, 148))
  hooded(k, far, [-455, -70], [630, 742], 24, paint(176, 168, 158))
  // The terrace: black posts and a rail of level bars, a table full of pots, a dish on its own pole.
  const IRON = paint(36, 36, 40)
  for (const [u, v] of [
    [-603, V - 4],
    [-373, V - 4],
    [-380, -160],
  ])
    k.bar([u, v, T - 20], [u, v, w - 8], 3.6, IRON, 'Renk', { fade: 1 })
  k.bar([-336, -214, T - 20], [-336, -214, w - 8], 4.5, paint(190, 192, 196), 'Renk', { fade: 1 })
  bars(k, far, [END + 4, V - 2], [-U, V - 2], [T, T + 95], IRON)
  bars(k, far, [END + 4, 40], [END + 4, V - 2], [T, T + 95], IRON)
  if (far) return
  const WOOD = paint(112, 82, 60)
  k.box('Köy tahtası', [-590, -400], [60, 130], [T + 66, T + 72], dye('Köy tahtası', WOOD), { fade: 1 })
  for (const u of [-575, -415])
    k.box('Köy tahtası', [u - 4, u + 4], [66, 124], [T, T + 66], dye('Köy tahtası', WOOD), {
      skip: 'ef',
      fade: 1,
    })
  k.box('Köy tahtası', [-590, -400], [146, 170], [T + 38, T + 43], dye('Köy tahtası', WOOD), {
    fade: 1,
  })
  for (const [u, v, h, size] of [
    [-560, 90, 72, 0.9],
    [-500, 100, 72, 1],
    [-440, 88, 72, 0.9],
    [-520, 158, 43, 0.7],
    [-455, 160, 43, 0.7],
    [-680, 160, 0, 1],
    [-330, 156, 0, 1.1],
  ])
    pot(k, [u, v, T + h], [110, 150, 96], size)
  k.bar([-669, V + 10, T - 30], [-669, V + 10, T + 232], 3, IRON, 'Renk', { fade: 1 })
  k.dish([-669, V + 22, T + 136], 0.5)
  // A blue sheet somebody threw over the rail.
  k.face(
    'Renk',
    [
      [-782, V + 3, T + 8],
      [-700, V + 20, T + 2],
      [-712, V + 4, T + 46],
      [-776, V, T + 40],
    ],
    paint(30, 96, 190),
    { out: [0, 1, 0.4], fade: 1 },
  )
}

export const HOMES = {
  'balkonlu uzun ev': uzunEv,
  'briket ek': ekYapi,
  ...MORE,
}
