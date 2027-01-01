// The houses at the end of the road around the valley, after the photos: the long one whose roof
// begins right below the yard, the two under it and the white one above the ramp. Places and heights:
// src/vadi.ts.
import { paint } from './avlu-sekil.mjs'
import {
  PALE,
  cover,
  gap,
  hollow,
  leaf,
  pane,
  post,
  rail,
  row,
  skin,
  solar,
  stack,
  strip,
} from './ince-ortak.mjs'
import { four } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { CONCRETE, pipe, slab, sloped } from './yamac-ortak.mjs'

const MAROON = paint(140, 52, 74)

// Points of sheet metal that hang below the eaves, one beside the other.
function lace(k, p, q, out, w) {
  const edge = k.side(p, q, out),
    n = Math.round(edge.long / 16)
  for (let j = 0; j < n; j++) {
    const a = (edge.long * j) / n
    k.face(
      'Renk',
      [edge.at(a, w, 2), edge.at(a + 15, w, 2), edge.at(a + 12, w - 12, 2), edge.at(a + 3, w - 12, 2)],
      j % 2 ? paint(214, 196, 198) : shade(MAROON, 0.9),
      { out: edge.n, fade: 1 },
    )
  }
}
// A white window with a frame that stands out and a board below it.
const white = (k, far, side, o, options = {}) => {
  pane(k, far, side, o, { frame: PALE, wall: PALE, lit: false, ...options })
  if (far) return
  const [a, b, c, d] = o
  for (const q of [
    [a - 7, a],
    [b, b + 7],
  ])
    strip(k, side, q, [c - 5, d + 7], 4, PALE)
  strip(k, side, [a, b], [d, d + 7], 4, PALE)
}

// The long house: a gable toward the yard, the far end sloped, a glazed veranda under it.
function uzun(k, house, ground, far) {
  const [U, V] = house.half,
    LIME = paint(204, 204, 206),
    TOP = 268,
    LOW = -290,
    [EAVE, OVER, PITCH] = [252, 58, 0.598],
    RIDGE = EAVE + (U + OVER) * PITCH,
    all = four(k, [-U, U, -V, V]),
    L = 2 * V,
    // The veranda fills the corner at the far end.
    BAY = [1610, 1812],
    upper = [gap(590, 92, 166, 130), gap(826, 128, 64, 88)],
    slit = [330, 388, 118, 226],
    lower = gap(1166, -196, 132, 118),
    dark = [744, 890, -116, -24],
    sides = {
      left: { windows: [...upper, lower], holes: [slit, dark], bay: [...BAY, 92, 240] },
      right: {
        windows: [...row(L, 6, 88, 120, 130, [0.05, 0.95]), ...row(L, 5, -200, 120, 120, [0.1, 0.9])],
        holes: [],
      },
      back: { windows: [], holes: [gap(260, 20, 96, 190)] },
      front: { windows: [gap(330, -200, 130, 120), gap(640, -200, 130, 120)], holes: [] },
    }
  for (const [name, side] of Object.entries(all)) {
    const { windows, holes, bay } = sides[name],
      cut = name === 'left' ? [[BAY[0], L, 0, TOP]] : name === 'front' ? [[0, 210, 0, TOP]] : []
    // The corner of the veranda has no wall: glass stands there, and behind it a balcony.
    const s = name === 'front' ? all.front : side
    skin(k, far, s, [LOW - 260, TOP], 'Köy sıvası', LIME, {
      open: far ? [] : [...windows, ...holes, ...cut],
      ground,
      wear: 0.22,
      splash: 0.4,
    })
    windows.forEach((o, n) =>
      white(k, far, side, o, { halves: name === 'left' && n === 0 ? 3 : o[1] - o[0] > 80 ? 2 : 1 }),
    )
    for (const o of holes) hollow(k, far, side, o, LIME)
    if (bay && far) pane(k, far, side, bay, { frame: PALE })
  }
  // The wall of the lower floor lies darker under a seam of concrete.
  for (const side of Object.values(all))
    strip(k, side, [0, side.long], [-14, 2], 3, shade(LIME, 0.84), 'Köy sıvası')
  const l = all.left
  if (!far) {
    // The veranda: a wall up to the sill, panes between white posts, each with a bar near its top.
    const [B0, B1] = BAY,
      wall = (s0, s1) =>
        k.slat(l, [s0, s1], [0, 92], [-14, 0], dye('Köy sıvası', LIME), 'Köy sıvası', { fade: 1 })
    wall(B0, B1)
    const n = 4,
      wide = (B1 - B0) / n
    for (let j = 0; j < n; j++)
      pane(k, far, l, [B0 + wide * j, B0 + wide * (j + 1), 92, 250], {
        frame: PALE,
        wall: PALE,
        halves: 1,
        cross: 0,
        sill: false,
        deep: 8,
        room: 3 + (j % 3),
      })
    strip(k, l, [B0, B1], [206, 213], 4, PALE)
    strip(k, l, [B0 - 8, B1 + 4], [84, 92], 10, PALE)
    for (let j = 0; j <= n; j++) strip(k, l, [B0 + wide * j - 5, B0 + wide * j + 5], [92, 254], 5, PALE)
    // Behind the last pane the balcony at the corner: floor, back walls, a rail of pipes.
    const inner = [-U + 210, V - (L - B1)],
      face = (pts, out, k2 = 1) =>
        k.face('Köy sıvası', pts, dye('Köy sıvası', shade(LIME, k2)), { out, fade: 1, dirt: 0.15 })
    face(
      [
        [-U, inner[1], 0],
        [inner[0], inner[1], 0],
        [inner[0], inner[1], TOP],
        [-U, inner[1], TOP],
      ],
      [0, 1, 0],
      0.8,
    )
    face(
      [
        [inner[0], inner[1], 0],
        [inner[0], V, 0],
        [inner[0], V, TOP],
        [inner[0], inner[1], TOP],
      ],
      [-1, 0, 0],
      0.8,
    )
    const bars = (p, q) => {
      for (const w of [34, 62, 90]) k.bar([...p, w], [...q, w], 2.2, PALE, 'Renk', { fade: 1 })
    }
    bars([-U + 5, inner[1]], [-U + 5, V - 5])
    bars([-U + 5, V - 5], [inner[0], V - 5])
    for (const [u, v] of [
      [-U + 5, V - 5],
      [-U + 105, V - 5],
      [inner[0] - 4, V - 5],
    ])
      post(k, [u, v], [0, EAVE], 3.5, PALE)
  }
  // Its floor stands out over the walls below.
  slab(k, [-U - 26, -U + 220, V - L + BAY[0] - 20, V + 34], [-34, -1], shade(LIME, 1.02), 0.3)
  sloped(k, all.back, TOP, (s) => EAVE + 14 + PITCH * (U - Math.abs(s - U)), 'Köy sıvası', LIME, {
    bends: [U],
    dirt: 0.2,
  })
  // The roof: three planes, the one at the far end a triangle.
  const put = far ? k.face.bind(k) : k.patches.bind(k),
    [A, B] = [-V - 46, V + OVER],
    tip = B - (U + OVER),
    tint = dye('Köy sacı', MAROON),
    plane = (pts, out, grain) => {
      put('Köy sacı', pts, tint, { out, grain, fade: 1, dirt: 0.04 }, 420)
      k.face(
        'Köy tahtası',
        pts.map(([u, v, w]) => [u, v, w - 14]),
        dye('Köy tahtası', paint(150, 120, 96)),
        { out: [-out[0], -out[1], -1], dim: 1.6, fade: 1 },
      )
    },
    E = U + OVER
  for (const a of [-1, 1]) {
    plane(
      [
        [a * E, A, EAVE],
        [a * E, B, EAVE],
        [0, tip, RIDGE],
        [0, A, RIDGE],
      ],
      [a * 0.5, 0, 1],
      [0, 1, 0],
    )
    k.bar([a * E, A, EAVE - 5], [a * E, B, EAVE - 5], [4, 10], shade(MAROON, 0.72), 'Renk', { fade: 1 })
    k.bar([a * E, A - 2, EAVE - 6], [0, A - 2, RIDGE - 6], [3, 9], shade(MAROON, 0.72), 'Renk', {
      fade: 1,
    })
    k.bar([a * E, B, EAVE + 1], [0, tip, RIDGE + 1], [9, 3.5], shade(MAROON, 0.84), 'Renk', { fade: 1 })
  }
  plane(
    [
      [-E, B, EAVE],
      [E, B, EAVE],
      [0, tip, RIDGE],
    ],
    [0, 0.5, 1],
    [1, 0, 0],
  )
  k.bar([-E, B, EAVE - 5], [E, B, EAVE - 5], [4, 10], shade(MAROON, 0.72), 'Renk', { fade: 1 })
  k.bar([0, A, RIDGE + 2], [0, tip, RIDGE + 2], [10, 4], shade(MAROON, 0.84), 'Renk', { fade: 1 })
  // The chimney of brick in its foil, and the glass pipes near the far end.
  const on = (u) => RIDGE - Math.abs(u) * PITCH
  stack(k, far, [-120, -60], [on(-120) - 20, RIDGE + 78], 19, paint(170, 92, 64))
  solar(k, far, [-130, 380, on(-130) + 6], { tanks: 2, tubes: true, wide: 200 })
  // The satellite dishes at the pipes and the wires along the wall.
  k.dish([-U - 26, V - L + 1408, 24], -1.9)
  k.dish([-U - 26, V - L + 1496, 20], -1.5)
  if (far) return
  k.box('Renk', [-141, -99], [-81, -39], [on(-120) - 10, on(-120) + 64], paint(214, 208, 214), {
    skip: 'e',
    fade: 1,
  })
  // Bars that hold the snow, in two rows with gaps.
  for (const a of [-1, 1])
    for (const [u, from] of [
      [150, 0],
      [360, 130],
    ])
      for (let v = A + 30 + from; v < tip + (a * 0 + E - u) - 240; v += 312)
        k.bar(
          [a * u, v, on(u) + 5],
          [a * u, v + 250, on(u) + 5],
          [2.4, 5],
          shade(MAROON, 0.8),
          'Renk',
          { fade: 1 },
        )
  lace(k, [-E - 3, A], [-E - 3, B], [-1, 0], EAVE - 14)
  lace(k, [-E, B + 3], [E, B + 3], [0, 1], EAVE - 14)
  // White pipes: down from the gutter, and two that run across the wall with a bend.
  const P = 1332,
    tube = (pts, r = 4) => {
      for (let n = 1; n < pts.length; n++)
        k.bar(l.at(...pts[n - 1], 9), l.at(...pts[n], 9), r, PALE, 'Renk', { fade: 1 })
    }
  pipe(k, l, P, [-330, EAVE - 24], PALE)
  tube([
    [P, EAVE - 24],
    [P + 14, EAVE - 8],
  ])
  tube(
    [
      [862, 8],
      [880, -6],
      [1090, -30],
      [P, -46],
    ],
    5,
  )
  tube(
    [
      [P, -46],
      [1620, -10],
      [L - 20, 30],
    ],
    5,
  )
  tube(
    [
      [P + 26, -300],
      [P + 26, 88],
    ],
    7,
  )
  // A lean-to of planks below the dishes, dark inside.
  strip(k, l, [1352, 1440], [-280, -70], 5, paint(66, 54, 50))
  strip(k, l, [1346, 1448], [-76, -62], 46, paint(150, 148, 146), 'Köy sacı')
}

// The one farthest down: a low wall of brick and pale pink plaster under a wide maroon roof.
function asagidaki(k, house, ground, far) {
  const [U, V] = house.half,
    ROSE = paint(206, 158, 140),
    TOP = 262,
    all = four(k, [-U, U, -V, V]),
    W = 2 * U,
    list = {
      back: [gap(190, 84, 120, 116), gap(660, 84, 120, 116)],
      front: [gap(200, 84, 120, 116), gap(480, 84, 120, 116), gap(740, 84, 120, 116)],
      left: [gap(200, 84, 110, 116), gap(500, 84, 110, 116)],
      right: [gap(200, 84, 110, 116), gap(500, 84, 110, 116)],
    }
  for (const [name, side] of Object.entries(all)) {
    skin(k, far, side, [-520, 0], 'Köy sıvası', CONCRETE, { ground, wear: 0.3 })
    skin(k, far, side, [0, TOP], 'Köy sıvası', ROSE, {
      open: far ? [] : list[name],
      ground,
      wear: 0.2,
    })
    for (const o of list[name]) white(k, far, side, o)
  }
  // Toward the road the door lies deep under a small gable of its own.
  const b = all.back
  leaf(k, far, b, gap(W * 0.44, 0, 104, 206), paint(58, 40, 38))
  const mid = U - W * 0.52
  for (const u of [mid - 62, mid + 62]) post(k, [u, -V - 130], [-40, TOP - 30], 9, PALE)
  cover(k, far, [mid - 96, mid + 96], [-V - 176, -V + 210], TOP - 20, 0.56, {
    tint: MAROON,
    hip: false,
    across: true,
    gutter: undefined,
  })
  k.face(
    'Köy sıvası',
    [
      [mid - 84, -V - 150, TOP - 26],
      [mid + 84, -V - 150, TOP - 26],
      [mid, -V - 150, TOP + 30],
    ],
    dye('Köy sıvası', paint(232, 214, 200)),
    { out: [0, -1, 0], fade: 1 },
  )
  const top = cover(k, far, [-U - 64, U + 64], [-V - 64, V + 64], TOP, 0.44, {
    tint: paint(176, 48, 64),
    gutter: PALE,
  })
  stack(k, far, [U * 0.42, -30], [top - 80, top + 46], 17)
  if (far) return
  k.dish([-U * 0.55, -V - 40, TOP + 24], 3.4)
  for (const s of [60, W - 60]) pipe(k, b, s, [-60, TOP - 16], PALE)
}

// White walls, a maroon roof with four slopes and two white chimneys blackened by smoke.
function bacali(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(226, 228, 232),
    TOP = 312,
    all = four(k, [-U, U, -V, V]),
    list = {
      left: [gap(150, 104, 110, 130), gap(390, 104, 110, 130)],
      right: [gap(150, 104, 110, 130), gap(390, 104, 110, 130)],
      back: [gap(170, 110, 90, 120), gap(560, 110, 110, 120)],
      front: [gap(140, 104, 120, 130), gap(370, 104, 120, 130), gap(600, 104, 120, 130)],
    }
  for (const [name, side] of Object.entries(all)) {
    skin(k, far, side, [-420, TOP], 'Köy sıvası', WALL, {
      open: far ? [] : list[name],
      ground,
      wear: 0.12,
      splash: 0.4,
    })
    for (const o of list[name])
      pane(k, far, side, o, { frame: paint(92, 74, 66), wall: WALL, lit: false })
    strip(k, side, [0, side.long], [-12, 4], 4, shade(WALL, 0.9), 'Köy sıvası')
  }
  leaf(k, far, all.front, gap(486, -300, 96, 200), paint(104, 62, 44))
  const top = cover(k, far, [-U - 66, U + 66], [-V - 66, V + 66], TOP, 0.62, {
    tint: paint(160, 44, 74),
    gutter: paint(112, 34, 52),
    wood: PALE,
  })
  // The chimneys: plaster, soot toward the top, a lid on four small feet.
  for (const [u, v, h] of [
    [-34, 46, 96],
    [150, 40, 78],
  ]) {
    const w = top + h - Math.max(0, Math.abs(u) - (U - V)) * 0.62
    k.box('Köy sıvası', [u - 21, u + 21], [v - 21, v + 21], [top - 130, w], dye('Köy sıvası', PALE), {
      skip: 'e',
      fade: 1,
      dim: (p) => (p[2] > w - 4 ? 0.62 : 1),
      dirt: 0.3,
    })
    k.box('Renk', [u - 15, u + 15], [v - 15, v + 15], [w, w + 16], paint(40, 36, 36), { skip: 'e' })
    k.box(
      'Köy sıvası',
      [u - 29, u + 29],
      [v - 29, v + 29],
      [w + 16, w + 23],
      dye('Köy sıvası', CONCRETE),
      {
        fade: 1,
      },
    )
    if (!far)
      k.box('Renk', [u - 27, u + 27], [v - 27, v + 27], [top - 76, top - 44], paint(206, 210, 216), {
        skip: 'ef',
        fade: 1,
      })
  }
  if (far) return
  lace(k, [-U - 69, -V - 66], [-U - 69, V + 66], [-1, 0], TOP - 14)
  lace(k, [U + 69, -V - 66], [U + 69, V + 66], [1, 0], TOP - 14)
  lace(k, [-U - 66, -V - 69], [U + 66, -V - 69], [0, -1], TOP - 14)
  // Bars that hold the snow on the two long slopes.
  for (const b of [-1, 1])
    for (const t of [0.36, 0.68]) {
      const v = b * (V + 66) * (1 - t),
        w = TOP + (V + 66) * t * 0.62 + 5,
        reach = U + 66 - (V + 66) * t - 24
      k.bar([-reach, v, w], [reach, v, w], [2.4, 5], shade(MAROON, 0.8), 'Renk', { fade: 1 })
    }
}

// The white house above the ramp. One sees it only through the laurels before it.
function rampa(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(232, 232, 230),
    TOP = 560,
    all = four(k, [-U, U, -V, V])
  for (const [name, side] of Object.entries(all)) {
    const n = name === 'left' || name === 'right' ? 4 : 3,
      list = [...row(side.long, n, 84, 124, 132), ...row(side.long, n, 366, 124, 132)]
    skin(k, far, side, [-200, TOP], 'Köy sıvası', WALL, {
      open: far ? [] : list,
      ground,
      wear: 0.08,
    })
    for (const o of list) white(k, far, side, o)
    strip(k, side, [0, side.long], [272, 290], 5, shade(WALL, 0.9), 'Köy sıvası')
  }
  leaf(k, far, all.front, gap(U * 0.67, 0, 100, 210), paint(108, 64, 44))
  slab(k, [-U * 0.7, U * 0.7, V, V + 140], [272, 290], PALE, 0.1)
  rail(k, far, [-U * 0.7, V + 134], [U * 0.7, V + 134], [290, 382], paint(70, 72, 78), 15)
  const top = cover(k, far, [-U - 70, U + 70], [-V - 70, V + 70], TOP, 0.42, {
    tint: MAROON,
    gutter: PALE,
  })
  stack(k, far, [-130, 60], [top - 90, top + 70], 20, PALE, 'Köy sıvası')
  solar(k, far, [150, 120, top - 60], { tanks: 1, wide: 180 })
}

export const MORE = {
  'uzun çatılı ev': uzun,
  'aşağıdaki ev': asagidaki,
  'bacalı ev': bacali,
  'rampa üstü ev': rampa,
}
