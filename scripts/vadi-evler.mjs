// The houses along the road from the crossing at İnce around the valley, after the photos: the brick
// one nobody has finished and the grey flats behind it. Those at the end of the road have their own
// file, scripts/vadi-evler-2.mjs. Nobody photographed their rear sides, those are kept plain. Places
// and heights: src/vadi.ts.
import { paint } from './avlu-sekil.mjs'
import {
  BOARD,
  PALE,
  blocks,
  gap,
  hollow,
  leaf,
  pane,
  post,
  rail,
  skin,
  solar,
  stack,
  strip,
} from './ince-ortak.mjs'
import { four } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { MORE } from './vadi-evler-2.mjs'
import { CONCRETE, pipe, saddle, slab, sloped } from './yamac-ortak.mjs'

const BRICKS = paint(206, 106, 74),
  CHALK = paint(214, 210, 198),
  NIGHT = paint(46, 40, 38)

// A room without its outer wall: one looks at its floor, its ceiling and three walls of brick.
function room(k, far, side, [s0, s1, w0, w1], deep, wall = BRICKS) {
  const p = (s, w, o) => side.at(s, w, o),
    put = (material, pts, out, tint, dim) =>
      k.face(material, pts, dye(material, tint), { out, fade: 1, dirt: 0.3, dim }),
    back = [side.n[0], side.n[1], 0]
  if (far) return hollow(k, far, side, [s0, s1, w0, w1], NIGHT)
  put(
    'Köy tuğlası',
    [p(s0, w0, -deep), p(s1, w0, -deep), p(s1, w1, -deep), p(s0, w1, -deep)],
    back,
    wall,
    0.42,
  )
  for (const [s, way] of [
    [s0, 1],
    [s1, -1],
  ])
    put(
      'Köy tuğlası',
      [p(s, w0, 0), p(s, w0, -deep), p(s, w1, -deep), p(s, w1, 0)],
      shade(side.way, way),
      wall,
      0.5,
    )
  put(
    'Köy sıvası',
    [p(s0, w0, 0), p(s1, w0, 0), p(s1, w0, -deep), p(s0, w0, -deep)],
    [0, 0, 1],
    CONCRETE,
    0.62,
  )
  put(
    'Köy sıvası',
    [p(s0, w1, 0), p(s1, w1, 0), p(s1, w1, -deep), p(s0, w1, -deep)],
    [0, 0, -1],
    CONCRETE,
    0.7,
  )
}

// Four floors of bare brick and pale blocks under a dark roof of sheet metal, whose ridge lies far
// off the middle. Only the ground floor got a white wall and a door, plastic hangs in some windows.
function dortKatli(k, house, ground, far) {
  const [U, V] = house.half,
    // The floors of concrete: ground, first, second, attic, eaves.
    FLOOR = [0, 240, 480, 716],
    EAVES = 940,
    RIDGE = [225, 1136],
    all = four(k, [-U, U, -V, V]),
    at = [0.105, 0.29, 0.5, 0.74],
    gable = (u) =>
      u < RIDGE[0]
        ? EAVES + ((RIDGE[1] - EAVES) * (u + U)) / (RIDGE[0] + U)
        : EAVES + ((RIDGE[1] - EAVES) * (U - u)) / (U - RIDGE[0]),
    long = 2 * V,
    spots = (w, high, wide = 118) => at.map((t) => gap(long * t, w, wide, high)),
    sheets = [paint(186, 190, 192), paint(150, 142, 128), paint(212, 212, 206)],
    plastic = (side, o, n) => {
      strip(k, side, [o[0], o[1]], [o[2], o[3]], 1, sheets[n % 3])
      if (far) return
      for (const t of [0, 0.5, 1])
        strip(
          k,
          side,
          [o[0] + (o[1] - o[0]) * t - 4, o[0] + (o[1] - o[0]) * t + 4],
          [o[2], o[3]],
          3,
          shade(BOARD, 0.8),
        )
    },
    openings = {
      left: {
        // A loggia right behind the corner, then windows closed with plastic.
        first: [
          [300, 560, FLOOR[1] + 24, FLOOR[2] - 20],
          ...[0.5, 0.67, 0.86].map((t) => gap(long * t, FLOOR[1] + 84, 110, 122)),
        ],
        second: spots(FLOOR[2] + 74, 126),
        attic: spots(FLOOR[3] + 84, 110),
      },
      right: {
        first: [0.2, 0.5, 0.8].map((t) => gap(long * t, FLOOR[1] + 84, 124, 122)),
        second: [0.2, 0.5, 0.8].map((t) => gap(long * t, FLOOR[2] + 84, 124, 118)),
        attic: [0.3, 0.7].map((t) => gap(long * t, FLOOR[3] + 84, 124, 104)),
      },
      // The side toward the drive. A wide room stands open, boards stick out of the slit above it.
      back: {
        first: [[348, 965, FLOOR[1] + 64, FLOOR[2] - 20]],
        second: [[305, 390, FLOOR[2] + 40, FLOOR[3] - 30]],
        attic: [[276, 316, FLOOR[3] + 40, EAVES - 20]],
      },
      front: {
        first: [[150, 900, FLOOR[1] + 24, FLOOR[2] - 20]],
        second: [0.2, 0.5, 0.8].map((t) => gap(2 * U * t, FLOOR[2] + 24, 140, 190)),
        attic: [0.3, 0.7].map((t) => gap(2 * U * t, FLOOR[3] + 24, 140, 190)),
      },
    }
  for (const [name, side] of Object.entries(all)) {
    const { first, second, attic } = openings[name],
      none = far ? [] : undefined,
      end = name === 'back' || name === 'front',
      low =
        name === 'back'
          ? []
          : name === 'front'
            ? [0.22, 0.5, 0.78].map((t) => gap(side.long * t, 60, 130, 120))
            : [0.34, 0.52, 0.74, 0.9].map((t) => gap(side.long * t, 76, 104, 122)),
      // Where the slope falls away one sees another row of openings below the entrance.
      cellar = name === 'back' ? [] : [0.55, 0.8].map((t) => gap(side.long * t, -190, 130, 116))
    skin(k, far, side, [-760, -240], 'Köy sıvası', CONCRETE, { ground, wear: 0.3 })
    skin(k, far, side, [-240, 0], 'Köy tuğlası', BRICKS, {
      open: none ?? cellar,
      ground,
      wear: 0.15,
      splash: 0.35,
    })
    skin(k, far, side, [0, FLOOR[1]], 'Köy tuğlası', BRICKS, {
      open: none ?? low,
      ground,
      wear: 0.05,
      splash: 0.35,
    })
    skin(k, far, side, [FLOOR[1], FLOOR[2]], 'Köy tuğlası', BRICKS, { open: none ?? first, wear: 0.05 })
    skin(k, far, side, [FLOOR[2], FLOOR[3]], 'Köy tuğlası', BRICKS, {
      open: none ?? second,
      wear: 0.05,
    })
    for (const o of cellar) hollow(k, far, side, o, BRICKS)
    low.forEach((o, n) => {
      hollow(k, far, side, o, BRICKS)
      plastic(side, [o[0], o[1], o[2] + (n % 2 ? 0 : 20), o[3]], n)
    })
    first.forEach((o, n) => {
      if (o[1] - o[0] > 200) return room(k, far, side, o, name === 'back' ? 260 : 170)
      hollow(k, far, side, o, BRICKS)
      if (name === 'left') plastic(side, [o[0], o[1], o[2] + (n === 1 ? 46 : 8), o[3]], n)
    })
    for (const o of second) hollow(k, far, side, o, BRICKS)
    // The attic is built of pale blocks. Brick fills what was left open below the roof.
    const top = end ? (s) => gable(name === 'back' ? U - s : s - U) : () => EAVES
    sloped(k, side, FLOOR[3], (s) => Math.min(top(s), EAVES), 'Köy sıvası', CHALK, {
      open: none ?? attic,
      dirt: 0.2,
    })
    for (const o of attic) hollow(k, far, side, o, CHALK)
    if (end)
      sloped(k, side, EAVES, top, 'Köy tuğlası', BRICKS, {
        bends: [name === 'back' ? U - RIDGE[0] : U + RIDGE[0]],
        dirt: 0.05,
      })
    // Concrete shows between the bricks: floors, and columns from the ground up.
    for (const w of [0, ...FLOOR.slice(1)])
      strip(
        k,
        side,
        [0, side.long],
        [w - 22, w],
        w > 300 && name !== 'right' ? 12 : 3,
        CONCRETE,
        'Köy sıvası',
      )
    if (far) continue
    const posts = end
      ? [0, side.long * 0.14, side.long - 26]
      : [0, side.long * 0.4, side.long * 0.62, side.long - 26]
    for (const s of posts)
      strip(k, side, [s, s + 26], [-420, FLOOR[2] - 22], 2, shade(CONCRETE, 1.06), 'Köy sıvası')
    // Joints of the blocks in the attic.
    for (let w = FLOOR[3] + 22; w < EAVES - 4; w += 24)
      for (const [a, b] of parts(side.long, attic, w))
        strip(k, side, [a, b], [w - 0.7, w + 0.7], 0.6, shade(CHALK, 0.7))
  }
  // The side toward the drive once more: an upright strip of brick parts the blocks, a pale field sits
  // in the brick of the gable, a white room with its door fills the ground floor.
  const b = all.back
  if (!far) {
    for (let w = FLOOR[3] + 4, n = 0; w < EAVES - 20; w += 24, n++)
      strip(k, b, [352, 392 + 16 * (n % 2)], [w, w + 22], 1.6, BRICKS, 'Köy tuğlası')
    strip(k, b, [392, 660], [EAVES + 10, EAVES + 66], 1.6, CHALK, 'Köy sıvası')
    strip(k, b, [392, 560], [EAVES + 66, EAVES + 104], 1.6, CHALK, 'Köy sıvası')
    for (const s of [344, 700])
      strip(k, b, [s, s + 7], [FLOOR[3] + 4, EAVES + 60], 2.4, paint(92, 84, 78))
    strip(k, b, [330, 690], [0, FLOOR[1] - 22], 2.6, paint(228, 226, 220), 'Köy sıvası')
    strip(k, b, [436, 520], [4, 204], 4, paint(34, 30, 32))
    strip(k, b, [530, 560], [30, 200], 4, paint(44, 40, 40))
    for (const s of [426, 520, 562]) strip(k, b, [s, s + 9], [0, 210], 7, shade(BOARD, 0.9))
    // The open room: a white column in the middle, a door and a board leaning inside.
    const put = (s0, s1, w0, w1, o0, o1, tint) =>
      k.slat(b, [s0, s1], [w0, w1], [o0, o1], tint, 'Renk', { fade: 1 })
    put(600, 640, FLOOR[1] + 64, FLOOR[2] - 20, -36, -4, shade(PALE, 0.92))
    put(520, 590, FLOOR[1] + 4, FLOOR[1] + 206, -254, -248, shade(PALE, 0.72))
    put(704, 800, FLOOR[1] + 10, FLOOR[1] + 168, -70, -64, PALE)
    put(420, 428, FLOOR[1] + 4, FLOOR[2] - 20, -140, -132, paint(52, 48, 46))
    // Boards out of the slit, a rag below them.
    for (const [s, w, t, o] of [
      [372, FLOOR[2] + 30, 300, 40],
      [384, FLOOR[2] + 22, 316, 34],
      [360, FLOOR[2] + 50, 322, 26],
    ])
      k.bar(b.at(s, w, -10), b.at(t, FLOOR[3] + 26, o), [7, 2.5], paint(126, 112, 100), 'Köy tahtası', {
        fade: 1,
      })
    strip(k, b, [306, 326], [FLOOR[2] + 6, FLOOR[2] + 44], 7, paint(74, 84, 150))
    // Rubble and boards at the door.
    for (let n = 0; n < 14; n++) {
      const s = 560 + 120 * k.rand(),
        o = 20 + 90 * k.rand(),
        [u, v] = b.at(s, 0, o),
        q = k.rand() * 3,
        r = 16 + 40 * k.rand()
      k.bar(
        [u - r * Math.cos(q), v - r * Math.sin(q), ground(u, v) + 4],
        [u + r * Math.cos(q), v + r * Math.sin(q), ground(u, v) + 10 + 20 * k.rand()],
        [5, 2],
        shade(paint(172, 140, 106), 0.7 + 0.5 * k.rand()),
        'Köy tahtası',
        { fade: 1 },
      )
    }
    // Inside the loggia behind the corner lies what the builders left.
    const l = all.left
    strip(k, l, [196, 284], [FLOOR[1] + 6, FLOOR[1] + 196], 3, paint(206, 198, 186))
    k.slat(l, [330, 372], [FLOOR[1] + 24, FLOOR[2] - 22], [-90, -60], CONCRETE, 'Köy sıvası', {
      fade: 1,
    })
    for (let n = 0; n < 7; n++)
      k.bar(
        l.at(400 + 20 * n, FLOOR[1] + 34 + 9 * (n % 4), -20),
        l.at(540 - 9 * n, FLOOR[1] + 40 + 9 * (n % 3), -60),
        [6, 2],
        shade(BOARD, 0.7 + 0.4 * k.rand()),
        'Renk',
        { fade: 1 },
      )
  }
  pipe(k, all.back, 8, [-20, EAVES], PALE)
  // A narrow balcony at the far end, steel posts carry the roof over it.
  for (const w of [FLOOR[2], FLOOR[3]]) slab(k, [-U, U, V, V + 130], [w - 16, w], shade(CONCRETE, 1.1))
  for (const u of [-U + 10, 0, U - 10])
    for (const [a, z] of [
      [FLOOR[2], FLOOR[3] - 16],
      [FLOOR[3], EAVES + 10],
    ])
      post(k, [u, V + 120], [a, z], 5, paint(142, 158, 168))
  if (!far) {
    const iron = paint(96, 106, 114)
    for (const w of [FLOOR[2], FLOOR[3]])
      rail(k, far, [-U + 6, V + 122], [U - 6, V + 122], [w, w + 92], iron, 26)
    for (const u of [-U + 10, U - 10])
      k.bar([u, V + 120, FLOOR[3] + 60], [u, V + 6, EAVES - 10], 3, paint(142, 158, 168), 'Renk')
  }
  saddle(
    k,
    far,
    [-U - 62, EAVES + 2],
    [RIDGE[0], RIDGE[1] + 22],
    [U + 62, EAVES - 18],
    [-V - 56, V + 150],
    {
      tint: paint(66, 54, 62),
      wood: paint(120, 96, 78),
      trim: paint(48, 44, 48),
      thick: 14,
      dirt: 0.3,
    },
  )
  solar(k, far, [60, -250, RIDGE[1] - 50], { tanks: 2, wide: 170 })
  stack(k, far, [60, 330], [EAVES + 60, RIDGE[1] + 90], 20, BRICKS)
}
// What stays of [0, long] at the height `w` beside the openings.
function parts(long, open, w) {
  const out = []
  let from = 0
  for (const [a, b] of open.filter((o) => o[2] < w && o[3] > w).sort((p, q) => p[0] - q[0])) {
    if (a - from > 6) out.push([from, a])
    from = b
  }
  if (long - from > 6) out.push([from, long])
  return out
}

// Grey flats with white frames. The attic stands out on all sides under two roofs that cross.
function griApartman(k, house, ground, far) {
  const [U, V] = house.half,
    ASH = paint(150, 160, 168),
    TOP = 812,
    EAVES = 966,
    OUT = 30,
    LEVELS = [-180, 96, 370, 640],
    o = { frame: paint(58, 62, 68), wall: ASH, sill: false },
    all = four(k, [-U, U, -V, V]),
    box = four(k, [-U - OUT, U + OUT, -V - OUT, V + OUT]),
    // A window with its broad white frame, and a rail before those that reach down to the floor.
    framed = (side, w, { french = false, halves = 2 } = {}) => {
      const [a, b, c, d] = w
      pane(k, far, side, w, { ...o, halves, lit: !far && k.rand() < 0.1 })
      if (far) return
      for (const q of [
        [a - 13, a],
        [b, b + 13],
      ])
        strip(k, side, q, [c - 13, d + 13], 6, PALE)
      for (const q of [
        [c - 13, c],
        [d, d + 13],
      ])
        strip(k, side, [a, b], q, 6, PALE)
      if (!french) return
      const iron = paint(52, 54, 60),
        [p, q] = [side.at(a - 2, 0, 9), side.at(b + 2, 0, 9)]
      rail(k, far, p.slice(0, 2), q.slice(0, 2), [c + 2, c + 74], iron, 12)
    },
    L = 2 * V,
    W = 2 * U,
    sides = {
      // Toward the road: two narrow doors with rails and a window on every floor.
      right: LEVELS.flatMap((w) => [
        [gap(L * 0.16, w + 12, 104, 152), { french: true }],
        [gap(L * 0.357, w + 12, 104, 152), { french: true }],
        [gap(L * 0.717, w + 42, 130, 126)],
      ]),
      // Small ones near the corner, then nothing but wall.
      back: LEVELS.flatMap((w) => [
        [gap(W * 0.41, w + 70, 62, 72), { halves: 1 }],
        [gap(W * 0.82, w + 42, 120, 126)],
      ]),
      left: LEVELS.flatMap((w) => [
        [gap(L * 0.8, w + 32, 130, 130)],
        [gap(L * 0.585, w + 52, 76, 76), { halves: 1 }],
      ]),
      front: LEVELS.flatMap((w) => [0.14, 0.38, 0.62, 0.86].map((t) => [gap(W * t, w + 32, 130, 130)])),
    },
    attic = {
      right: [
        [gap(L * 0.42, TOP + 62, 66, 92), { halves: 1 }],
        [gap(L * 0.57, TOP + 62, 78, 92), { halves: 1 }],
      ],
      back: [
        [gap(W * 0.41, TOP + 120, 58, 70), { halves: 1 }],
        [gap(W * 0.61, TOP + 92, 74, 108), { halves: 1 }],
      ],
      left: [[gap(L * 0.5, TOP + 70, 250, 92), { halves: 4 }]],
      front: [[gap(W * 0.5, TOP + 80, 200, 110), { halves: 3 }]],
    },
    // Two roofs: the high one runs from front to back, the lower one across it.
    [EU, EV] = [U + OUT + 34, V + OUT + 34],
    [HIGH, LESS] = [336, 214],
    main = (u) => EAVES + HIGH * (1 - Math.abs(u) / EU),
    over = (v) => EAVES + LESS * (1 - Math.abs(v) / EV)
  for (const [name, side] of Object.entries(all)) {
    const list = sides[name]
    skin(k, far, side, [-720, TOP], 'Köy sıvası', ASH, {
      open: far ? [] : list.map(([w]) => w),
      ground,
      wear: 0.06,
      splash: 0.35,
    })
    for (const [w, options] of list) framed(side, w, options)
    const end = name === 'back' || name === 'front',
      half = end ? U + OUT : V + OUT,
      top = (s) => (end ? main(s - half) : over(s - half)) - 10
    sloped(k, box[name], TOP, top, 'Köy sıvası', ASH, {
      open: far ? [] : attic[name].map(([w]) => w),
      bends: [half],
      dirt: 0.06,
    })
    for (const [w, options] of attic[name]) framed(box[name], w, options)
  }
  slab(k, [-U - OUT, U + OUT, -V - OUT, V + OUT], [TOP - 12, TOP + 1], shade(ASH, 0.9), 0.1)
  // Balconies in their niches on the side toward the crossing, one end of brick.
  for (const w of LEVELS.slice(1)) {
    const a = [30, 250, w, w + 166],
      b = [L - 200, L - 30, w, w + 166]
    hollow(k, far, all.left, a, ASH)
    hollow(k, far, all.left, b, BRICKS)
    for (const n of [a, b])
      strip(k, all.left, [n[0], n[1]], [w, w + 88], 2, n === a ? shade(ASH, 0.8) : paint(176, 62, 44))
  }
  // The corners: white pipes from the valley between the roofs.
  for (const [side, s] of [
    [all.right, L - 12],
    [all.right, 12],
    [all.left, L - 12],
  ])
    strip(k, side, [s - 9, s + 9], [-700, TOP - 12], 12, PALE)
  strip(k, box.right, [2 * (V + OUT) - 26, 2 * (V + OUT) - 8], [TOP, EAVES - 4], 10, PALE)
  const MAROON = paint(146, 40, 58),
    put = far ? k.face.bind(k) : k.patches.bind(k),
    meet = EU * (1 - LESS / HIGH)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const corner = [a * EU, b * EV, EAVES],
        cross = [a * meet, 0, EAVES + LESS],
        plane = (pts, out, grain) =>
          put('Köy sacı', pts, dye('Köy sacı', MAROON), { out, grain, fade: 1, dirt: 0.08 }, 420)
      plane(
        [corner, [0, b * EV, EAVES + HIGH], [0, 0, EAVES + HIGH], cross],
        [a * 0.4, 0, 1],
        [0, 1, 0],
      )
      plane([corner, cross, [a * EU, 0, EAVES + LESS]], [0, b * 0.4, 1], [1, 0, 0])
      // Edges over the gables, and bars that hold the snow.
      for (const [p, q] of [
        [corner, [0, b * EV, EAVES + HIGH]],
        [corner, [a * EU, 0, EAVES + LESS]],
      ])
        k.bar([p[0], p[1], p[2] - 6], [q[0], q[1], q[2] - 6], [3, 8], paint(70, 52, 58), 'Renk', {
          fade: 1,
        })
      if (far) continue
      k.bar(corner, cross, [9, 3], shade(MAROON, 0.66), 'Renk', { fade: 1 })
      for (const t of [0.34, 0.68]) {
        const w = EAVES + LESS * t
        k.bar(
          [a * (EU - 20), b * EV * (1 - t), w + 5],
          [a * (meet + (EU - meet) * (1 - t) + 26), b * EV * (1 - t), w + 5],
          [3, 5],
          shade(MAROON, 0.72),
          'Renk',
          { fade: 1 },
        )
      }
    }
  if (!far) {
    k.bar([0, -EV, EAVES + HIGH + 2], [0, EV, EAVES + HIGH + 2], [9, 4], shade(MAROON, 0.8), 'Renk', {
      fade: 1,
    })
    k.bar(
      [-EU, 0, EAVES + LESS + 2],
      [-meet, 0, EAVES + LESS + 2],
      [9, 4],
      shade(MAROON, 0.8),
      'Renk',
      { fade: 1 },
    )
    k.bar([meet, 0, EAVES + LESS + 2], [EU, 0, EAVES + LESS + 2], [9, 4], shade(MAROON, 0.8), 'Renk', {
      fade: 1,
    })
  }
  // The flat panel of the sun near the crossing of the roofs.
  solar(k, far, [EU * 0.5, -EV * 0.42, main(EU * 0.5) + 6], { wide: 180, lift: 0.5 })
  k.dish([-U - 20, V - 250, 560], 4.2)
}

// One floor behind the wall of blocks: pale yellow plaster under a flat roof of concrete.
function terasEvi(k, house, ground, far) {
  const [U, V] = house.half,
    SAND = paint(214, 184, 138),
    TOP = 282,
    all = four(k, [-U, U, -V, V]),
    list = {
      front: [gap(330, 90, 150, 126), gap(1080, 90, 150, 126)],
      back: [gap(360, 100, 130, 110), gap(1000, 100, 130, 110)],
      left: [gap(300, 96, 120, 118), gap(760, 96, 120, 118)],
      right: [gap(300, 96, 120, 118), gap(760, 96, 120, 118)],
    }
  for (const [name, side] of Object.entries(all)) {
    skin(k, far, side, [-90, TOP], 'Köy sıvası', SAND, {
      open: far ? [] : list[name],
      ground,
      wear: 0.2,
    })
    for (const w of list[name]) pane(k, far, side, w, { frame: PALE, wall: SAND, lit: false })
  }
  leaf(k, far, all.front, gap(700, 2, 100, 206), paint(116, 70, 46))
  slab(k, [-U - 60, U + 60, -V - 60, V + 90], [TOP, TOP + 20], shade(CONCRETE, 1.04), 0.5)
  slab(k, [-U - 40, U + 40, -V - 40, V + 70], [TOP + 20, TOP + 21], shade(CONCRETE, 0.86), 0.8)
  for (const u of [-U + 20, -U / 3, U / 3, U - 20]) {
    if (far) continue
    // Iron sticks out where the next floor should have gone.
    for (const a of [-7, 7])
      for (const b of [-7, 7])
        k.bar(
          [u + a, V - 20 + b, TOP + 20],
          [u + a * 1.6, V - 20 + b, TOP + 84],
          0.9,
          paint(112, 66, 48),
          'Renk',
        )
    slab(k, [u - 15, u + 15, V - 35, V - 5], [TOP + 20, TOP + 42])
  }
  // Firewood along the wall, a low parapet of blocks at the back.
  const edge = k.side([U + 40, -V - 40], [-U - 40, -V - 40], [0, -1])
  blocks(k, far, edge, [0, edge.long], [TOP + 20, TOP + 60], shade(CONCRETE, 1.02))
  stack(k, far, [-U / 2, -40], [TOP + 20, TOP + 130], 22)
}

export const HOMES = {
  'dört katlı kaba inşaat': dortKatli,
  'gri apartman': griApartman,
  'teras evi': terasEvi,
  ...MORE,
}
