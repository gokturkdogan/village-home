// The white house at the crossing in İnce mevkii, after ten photos from all sides. Its entrance lies
// on a tiled terrace beside the road that climbs to our house (+u). Toward the crossing (+v) it steps
// down over three terraces, toward the main road (−u) stands a white wall with many windows, and at
// its back a small tower with the stairs. w 0 is the floor of the entrance.
import { mix, paint } from './avlu-sekil.mjs'
import { four, pot } from './koy-ev.mjs'
import { LIT, dye, shade } from './koy-sekil.mjs'
import {
  BOARD,
  BROWN,
  GREY,
  PALE,
  RAW,
  RUST,
  SLATE,
  blocks,
  cover,
  gables,
  gap,
  leaf,
  lean,
  pane,
  post,
  rail,
  skin,
} from './ince-ortak.mjs'

const PLASTER = paint(240, 241, 243),
  STONE = paint(138, 140, 144),
  LOWER = paint(84, 92, 104),
  TIMBER = paint(92, 48, 44),
  // Posts and boards below the highest roof.
  DUSK = paint(74, 50, 42),
  ROOF = paint(122, 34, 44),
  [HU, HV] = [550, 600],
  // Floors, by their height above the entrance.
  [F1, F2, TOP] = [280, 555, 830],
  // Half of the dark field between two sashes.
  MID = 19

// Pilasters, cornice and the dark field between two sashes, cut of foam and painted dark grey.
function trim(k, side, [s0, s1, w0, w1], pair) {
  const bar = (a, b, c, d, o, tint = SLATE) =>
    k.slat(side, [a, b], [c, d], [0, o], tint, 'Renk', { fade: 1 })
  for (const [a, b] of [
    [s0 - 17, s0],
    [s1, s1 + 17],
  ]) {
    bar(a, b, w0 - 10, w1, 6)
    for (const x of [a + 3.5, a + 7.5, a + 11.5]) bar(x, x + 2, w0 + 6, w1 - 6, 7.4, shade(SLATE, 0.72))
    bar(a - 2, b + 2, w0 - 17, w0 - 6, 9)
  }
  bar(s0 - 23, s1 + 23, w1, w1 + 9, 9)
  bar(s0 - 27, s1 + 27, w1 + 9, w1 + 18, 14)
  for (let s = s0 - 20; s < s1 + 18; s += 13) bar(s, s + 6, w1 + 1, w1 + 7, 11.5, shade(SLATE, 1.2))
  if (pair) bar((s0 + s1) / 2 - MID, (s0 + s1) / 2 + MID, w0, w1, 2)
}
// One opening with everything around it. A pair is two narrow sashes side by side.
function dressed(k, far, side, [mid, low, wide, high], pair) {
  const o = gap(mid, low, wide, high),
    look = { frame: BROWN, wall: PLASTER, halves: 1, cross: pair ? 2 : 0, lit: k.rand() < 0.16 }
  if (far) {
    k.slat(side, [o[0] - 17, o[1] + 17], [low - 8, low + high + 16], [0, 4], SLATE, 'Renk', { fade: 1 })
    return pane(k, far, side, o, look)
  }
  if (pair) {
    k.window(side, [o[0], mid - MID, low, low + high], look)
    k.window(side, [mid + MID, o[1], low, low + high], look)
  } else k.window(side, o, look)
  trim(k, side, o, pair)
}
// The dark moulding between two floors, on brackets.
function band(k, far, side, [s0, s1], w) {
  const bar = (a, b, c, d, o) => k.slat(side, [a, b], [c, d], [0, o], SLATE, 'Renk', { fade: 1 })
  bar(s0, s1, w - 12, w + 10, far ? 14 : 10)
  if (far) return
  bar(s0 - 2, s1 + 2, w - 3, w + 2, 16)
  bar(s0 - 2, s1 + 2, w + 2, w + 10, 20)
  for (let s = s0 + 70; s < s1 - 30; s += 150) {
    bar(s, s + 15, w - 34, w - 12, 9)
    bar(s + 2, s + 13, w - 26, w - 12, 15)
  }
}
// The corner of the house, painted dark from top to bottom.
const corner = (k, side, s, [w0, w1]) =>
  k.slat(side, [s, s + 20], [w0, w1], [0, 4], SLATE, 'Renk', { fade: 1 })

// Glass between brown posts, as the terraces are closed against the wind.
function glazing(k, far, side, [s0, s1], [w0, w1], n) {
  const at = (s, w) => side.at(s, w, 0)
  k.glass(
    [
      [at(s0, w0), 0.9, 0.05],
      [at(s1, w0), 0.96, 0.05],
      [at(s1, w1), 0.96, 0.2],
      [at(s0, w1), 0.9, 0.2],
    ],
    5,
    false,
    0.8,
  )
  if (far) return
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n
    k.slat(side, [s - 3.5, s + 3.5], [w0, w1], [-3, 4], BROWN, 'Renk', { fade: 1 })
  }
  for (const w of [w0, w1 - 6, w1 - 48])
    k.slat(side, [s0, s1], [w, w + 6], [-3, 3.6], BROWN, 'Renk', { fade: 1 })
}
// A breast wall clad with stone, with a pale slab on it.
function breast(k, far, [u0, u1], [v0, v1], [w0, w1]) {
  k.box('Köy taşı', [u0, u1], [v0, v1], [w0, w1], dye('Köy taşı', STONE), { fade: 1, skip: 'e' })
  if (!far)
    k.box('Renk', [u0 - 3, u1 + 3], [v0 - 3, v1 + 3], [w1, w1 + 4], paint(206, 206, 202), { fade: 1 })
}

export function beyaz(k, house, ground, far = false) {
  const wall = (side, span, material, tint, open = [], wear = 0) =>
      skin(k, far, side, span, material, tint, { open, ground, wear, splash: 0.12 }),
    both = (mid, low, wide, high) => [
      [mid - wide / 2, mid - MID, low, low + high],
      [mid + MID, mid + wide / 2, low, low + high],
    ]
  // Each row: [middle, height above the floor, width, height, two sashes?], seen from outside.
  const SIDES = {
    right: {
      long: 2 * HV,
      0: [
        [292, 62, 146, 158, true],
        [802, 128, 60, 56],
        [927, 128, 60, 56],
        [1075, 128, 60, 56],
      ],
      1: [
        [292, 78, 146, 140, true],
        [640, 78, 146, 140, true],
        [927, 140, 60, 56],
        [1075, 140, 60, 56],
      ],
      2: [
        [640, 70, 146, 146, true],
        [927, 128, 60, 56],
        [1075, 128, 60, 56],
      ],
    },
    left: {
      long: 2 * HV,
      0: [
        [520, 76, 150, 138, true],
        [700, 76, 150, 138, true],
        [900, 76, 150, 138, true],
      ],
      1: [
        [130, 76, 72, 138],
        [285, 76, 160, 138, true],
        [490, 76, 150, 138, true],
        [700, 76, 150, 138, true],
        [900, 76, 150, 138, true],
      ],
      2: [
        [170, 76, 160, 138, true],
        [350, 76, 120, 138, true],
        [550, 76, 150, 138, true],
        [750, 76, 150, 138, true],
      ],
    },
    back: {
      long: 2 * HU,
      0: [],
      1: [[920, 90, 120, 120, true]],
      2: [
        [170, 90, 62, 90],
        [930, 80, 140, 130, true],
      ],
    },
  }
  // The body: the floor of the entrance and the next one reach farther out than the highest.
  const depth = [600, 450, 340]
  for (const f of [0, 1, 2]) {
    const [w0, w1] = [
        [-460, F1],
        [F1, F2],
        [F2, TOP],
      ][f],
      all = four(k, [-HU, HU, -HV, depth[f]])
    for (const [name, rows] of Object.entries(SIDES)) {
      const side = all[name],
        // Everything is counted from the front corner of the lowest floor.
        off = name === 'right' ? HV - depth[f] : 0,
        list = rows[f].map(([s, low, ...rest]) => [s - off, low + [0, F1, F2][f], ...rest]),
        open = list.flatMap(([s, low, wide, high, pair]) =>
          pair ? both(s, low, wide, high) : [gap(s, low, wide, high)],
        ),
        door = name === 'right' && !f ? [gap(640, 2, 118, 222)] : []
      wall(side, [w0, w1], 'Köy sıvası', PLASTER, [...open, ...door])
      for (const [s, low, wide, high, pair] of list) dressed(k, far, side, [s, low, wide, high], pair)
      if (!far) for (const s of [0, side.long - 20]) corner(k, side, s, [f ? w0 : 0, w1])
      if (f === 2 || name === 'back') if (f) band(k, far, side, [0, side.long], F2)
      if (f === 1 && name !== 'back') band(k, far, side, [0, side.long], F2)
    }
  }
  clad(k, far)
  front(k, far, wall, ground)
  entrance(k, far, wall)
  tower(k, far, wall)

  // The roof of dark red sheet metal reaches over the upper terrace. A smaller storey looks out of it.
  cover(k, far, [-HU - 62, HU + 62], [-HV - 62, 845], TOP, 0.17, {
    tint: ROOF,
    gutter: shade(SLATE, 0.9),
    wood: shade(DUSK, 1.1),
  })
  const loft = [-380, 190, -260, 150],
    sides = four(k, loft)
  for (const [name, side] of Object.entries(sides)) {
    const o = name === 'left' ? [230, TOP + 92, 150, 96] : [side.long / 2, TOP + 100, 110, 84],
      open = gap(...o)
    wall(side, [TOP - 10, TOP + 245], 'Köy sıvası', PLASTER, [open])
    pane(k, far, side, open, { frame: BROWN, wall: PLASTER, lit: false })
  }
  cover(k, far, [-440, 250], [-320, 210], TOP + 245, 0.24, { tint: ROOF, gutter: shade(SLATE, 0.9) })
  if (far) return
  for (const [u, v] of [
    [-420, 330],
    [-330, 420],
    [-240, 420],
  ]) {
    k.box('Köy sıvası', [u - 16, u + 16], [v - 16, v + 16], [TOP, TOP + 128], dye('Köy sıvası', GREY), {
      skip: 'e',
    })
    k.box('Renk', [u - 20, u + 20], [v - 20, v + 20], [TOP + 128, TOP + 146], RAW)
  }
}
// The strip of stone beside the upper terrace.
function clad(k, far) {
  const side = four(k, [-HU, HU, -HV, 340]).right
  k.slat(side, [140, 250], [F2 + 12, TOP - 4], [0, 5], dye('Köy taşı', STONE), 'Köy taşı', { fade: 1 })
  if (far) return
  for (const s of [124, 250])
    k.slat(side, [s, s + 16], [F2 + 12, TOP - 4], [0, 8], SLATE, 'Renk', { fade: 1 })
}

function front(k, far, wall, ground) {
  const ALU = paint(70, 74, 80)
  // The dark grey lowest floor and the floor of the terrace on it.
  const low = four(k, [-HU, HU, HV, 840]),
    holes = [gap(155, 72 - 290, 120, 140), gap(700, 72 - 290, 130, 140)],
    DOOR = gap(420, -288, 104, 214)
  wall(low.front, [-560, -12], 'Köy sıvası', LOWER, holes, 0.2)
  for (const name of ['left', 'right'])
    wall(low[name], [-560, -12], 'Köy sıvası', name === 'left' ? PLASTER : LOWER, [], 0.2)
  for (const o of holes) pane(k, far, low.front, o, { frame: BROWN, wall: LOWER, lit: false })
  leaf(k, far, low.front, DOOR, paint(106, 34, 34))
  if (!far)
    for (const [a, b, c, d] of [...holes, DOOR]) {
      // White columns with a foot and a head beside doors and windows.
      const bar = (s0, s1, w0, w1, o) =>
        k.slat(low.front, [s0, s1], [w0, w1], [0, o], PALE, 'Renk', { fade: 1 })
      for (const s of [a - 19, b + 2]) {
        bar(s, s + 17, c - 6, d + 8, 6)
        bar(s - 2, s + 19, c - 14, c - 4, 10)
        bar(s - 2, s + 19, d + 2, d + 12, 10)
      }
      bar(a - 26, b + 26, d + 12, d + 22, 13)
    }
  k.box('Köy sıvası', [-HU, HU], [HV - 4, 846], [-14, 0], dye('Köy sıvası', GREY), { fade: 1 })
  // First terrace: stone breast, log posts, a wooden ceiling below red sheet metal, glass at the ends.
  breast(k, far, [-HU, HU], [824, 840], [0, 78])
  const house = four(k, [-HU, HU, -HV, HV]),
    doors = [gap(200, 4, 170, 210), gap(560, 4, 170, 210), gap(910, 4, 130, 210)]
  wall(house.front, [0, F1], 'Köy sıvası', PLASTER, doors)
  for (const o of doors) {
    pane(k, far, house.front, o, { frame: BROWN, wall: PLASTER, sill: false, lit: k.rand() < 0.4 })
    if (far) continue
    for (const s of [o[0] - 20, o[1] + 4])
      k.slat(house.front, [s, s + 16], [0, 226], [0, 6], PALE, 'Renk', { fade: 1 })
    k.lamp(house.front, o[1] + 44, 205)
  }
  if (!far)
    for (const [a, b] of [
      [310, 448],
      [668, 820],
      [998, 1090],
    ])
      k.slat(house.front, [a, b], [0, 262], [0, 4], dye('Köy taşı', STONE), 'Köy taşı', { fade: 1 })
  lean(k, far, house.front, [-45, 2 * HU + 45], [0, 285], [372, 262], { tint: ROOF })
  for (const u of [-HU + 9, -190, 180, HU - 9]) post(k, [u, 832], [78, 264], 7, shade(BOARD, 1.15))
  for (const name of ['left', 'right']) {
    const end = k.side(
      name === 'left' ? [-HU, HV] : [HU, 828],
      name === 'left' ? [-HU, 828] : [HU, HV],
      [name === 'left' ? -1 : 1, 0],
    )
    k.slat(end, [0, end.long], [0, 88], [-12, 0], dye('Köy sıvası', PLASTER), 'Köy sıvası', { fade: 1 })
    glazing(k, far, end, [6, end.long - 4], [88, 276], 4)
  }
  // The floor above stands back. Its wall looks out between two roofs.
  const second = four(k, [-HU, HU, -HV, 450]).front,
    three = [200, 560, 900].map((s) => [s, F1 + 82, 168, 128])
  wall(
    second,
    [F1, F2],
    'Köy sıvası',
    PLASTER,
    far
      ? []
      : three.flatMap(([s, w, a, h]) => [
          [s - a / 2, s - 24, w, w + h],
          [s + 24, s + a / 2, w, w + h],
        ]),
  )
  for (const o of three) dressed(k, far, second, o, true)
  k.box('Köy sıvası', [-HU, HU], [450, HV], [F1 - 14, F1], dye('Köy sıvası', GREY), { fade: 1 })
  // The upper terrace hangs over it on all its width, dark below a roof of wood.
  const slab = [F2 - 22, F2]
  k.box('Köy sıvası', [-HU - 8, HU + 8], [340, 786], slab, dye('Köy sıvası', PALE), {
    fade: 1,
    skip: 'ef',
  })
  k.face(
    'Köy sıvası',
    [
      [-HU - 8, 340, slab[0]],
      [HU + 8, 340, slab[0]],
      [HU + 8, 786, slab[0]],
      [-HU - 8, 786, slab[0]],
    ],
    dye('Köy sıvası', PALE),
    { out: [0, 0, -1], fade: 1, dim: 2 },
  )
  for (const side of [
    k.side([-HU - 8, 786], [HU + 8, 786], [0, 1]),
    k.side([-HU - 8, 450], [-HU - 8, 786], [-1, 0]),
    k.side([HU + 8, 786], [HU + 8, 450], [1, 0]),
  ]) {
    k.slat(side, [-3, side.long + 3], [F2 - 26, F2 + 4], [0, 7], ALU, 'Renk', { fade: 1 })
    if (!far) k.slat(side, [-6, side.long + 6], [F2 - 4, F2 + 10], [0, 12], ALU, 'Renk', { fade: 1 })
  }
  breast(k, far, [-HU - 8, HU + 8], [772, 786], [F2, F2 + 88])
  breast(k, far, [-HU - 8, -HU + 6], [340, 772], [F2, F2 + 88])
  breast(k, far, [HU - 6, HU + 8], [340, 772], [F2, F2 + 88])
  const upper = four(k, [-HU, HU, -HV, 340]).front
  wall(upper, [F2, TOP], 'Köy tahtası', shade(BROWN, 0.55), [], 0.1)
  for (const u of [-HU, -275, 0, 275, HU]) post(k, [u, 779], [F2 + 88, TOP - 8], 6, DUSK)
  for (const s of [-1, 1]) {
    const end = s < 0 ? k.side([-HU, 350], [-HU, 770], [-1, 0]) : k.side([HU, 770], [HU, 350], [1, 0])
    glazing(k, far, end, [s < 0 ? 0 : 190, s < 0 ? 300 : 420], [F2 + 92, TOP - 16], 4)
  }
  if (far) return
  // Round lights in the ceiling below it.
  for (const u of [-330, 0, 330])
    k.turn(
      'Renk',
      [u, 640, F2 - 25],
      [
        [11, 3],
        [12, 0],
        [0, 0],
      ],
      LIT[0],
      { around: 10, glow: true },
    )
  // The roof before the lowest door, on four raw trunks, with a cut edge. Firewood and an old bench.
  const door = low.front
  lean(k, far, door, [-20, 800], [0, 372], [-22, -92], { tint: ROOF, trim: shade(ROOF, 0.8) })
  for (let s = -20; s < 800; s += 14)
    k.face(
      'Renk',
      [
        door.at(s, -98, 372),
        door.at(s + 14, -98, 372),
        door.at(s + 11, -110, 372),
        door.at(s + 3, -110, 372),
      ],
      ROOF,
      { out: door.n, fade: 1 },
    )
  for (const s of [10, 270, 530, 790]) {
    const [u, v] = door.at(s, 0, 350)
    post(k, [u, v], [Math.min(-292, ground(u, v) - 20), -100], 7, shade(BOARD, 1.05))
  }
  k.box('Köy sıvası', [-HU, 260], [840, 1210], [-520, -292], dye('Köy sıvası', GREY), {
    fade: 1,
    skip: 'e',
    dirt: 0.5,
  })
  // A bed of concrete blocks before it.
  const bed = four(k, [-HU, 60, 1215, 1343])
  for (const name of ['front', 'left', 'right', 'back'])
    blocks(
      k,
      far,
      bed[name],
      [0, bed[name].long],
      [name === 'back' ? -292 : -420, -215],
      shade(GREY, 0.9),
    )
  for (const [u, v] of [
    [
      [-HU, 60],
      [1325, 1343],
    ],
    [
      [-HU, -532],
      [1215, 1325],
    ],
    [
      [42, 60],
      [1215, 1325],
    ],
  ])
    k.box('Köy sıvası', u, v, [-232, -214.5], dye('Köy sıvası', shade(GREY, 0.96)), {
      fade: 1,
      skip: 'e',
    })
  k.box('Renk', [-532, 42], [1215, 1325], [-400, -230], paint(74, 56, 42), { skip: 'e', fade: 1 })
  for (let u = -490; u < 30; u += 74)
    k.tuft([u, 1268, -234], 74, 66, [0.75, 0.5], shade([150, 176, 120], 0.9 + 0.3 * k.rand()), 3)
}

function entrance(k, far, wall) {
  // The tiled terrace on its dark grey wall. Below its front end is a store with a door of sheets.
  const deck = four(k, [HU, 850, -420, 840]),
    tiles = mix(paint(196, 168, 146), paint(214, 196, 176), 0.5)
  for (const name of ['front', 'right', 'back'])
    wall(deck[name], [-560, -6], 'Köy sıvası', LOWER, [], 0.32)
  const floor = far ? 'Köy sıvası' : 'Avlu yolu'
  k.box(floor, [HU, 850], [-420, 840], [-6, 0], tiles, { skip: 'e', fade: 1 })
  if (far) return
  for (const [name, a, b] of [
    ['right', 0, 1260],
    ['front', 0, 300],
    ['back', 0, 300],
  ])
    k.slat(deck[name], [a - 4, b + 4], [-7, 1], [0, 5], paint(220, 220, 216), 'Renk', { fade: 1 })
  const sheet = (a, b, c, d, tint, o) =>
    k.slat(deck.front, [a, b], [c, d], [0, o], dye('Köy sacı', tint), 'Köy sacı', {
      fade: 1,
      dirt: 0.3,
    })
  k.slat(deck.front, [60, 158], [-262, -40], [0, 3], shade(BOARD, 0.5), 'Renk', { fade: 1 })
  sheet(66, 140, -258, -66, PALE, 5)
  sheet(142, 236, -250, -36, paint(206, 214, 222), 7)
  sheet(226, 268, -268, -40, paint(128, 40, 50), 5)
  const IRON2 = paint(118, 64, 58),
    line = [0, 92]
  // It ends beside the roof before the door, where one steps in from the road.
  rail(k, far, [844, 126], [844, 834], line, IRON2)
  rail(k, far, [HU + 120, 126], [844, 126], line, IRON2)
  rail(k, far, [556, 834], [844, 834], line, IRON2)
  // A thin sheet of moss runs over the tiles from the wall to the edge.
  k.box('Renk', [566, 848], [84, 100], [0, 0.6], paint(92, 96, 66), { skip: 'e', fade: 1 })

  // The door and the roof before it, on four posts of dark red wood.
  const side = four(k, [-HU, HU, -HV, HV]).right,
    mid = 640,
    [s0, s1, w0, w1] = gap(mid, 2, 118, 222)
  trim(k, side, [s0, s1, w0 + 12, w1], false)
  k.slat(side, [s0, s1], [w0, w1], [-3, 3], paint(92, 48, 40), 'Renk', { fade: 1 })
  k.slat(side, [s0 + 13, s1 - 13], [w0 + 4, w1 - 12], [3, 5], paint(52, 38, 38), 'Renk', { fade: 1 })
  for (let n = 0; n < 7; n++)
    for (const a of [0, 1])
      k.slat(
        side,
        [s0 + 24 + a * 36, s0 + 54 + a * 36],
        [w0 + 20 + n * 26, w0 + 40 + n * 26],
        [5, 5.8],
        paint(70, 54, 52),
        'Renk',
        { fade: 1 },
      )
  k.slat(side, [s0 + 18, s0 + 22], [w0 + 92, w0 + 116], [5, 11], paint(196, 188, 172), 'Renk', {
    fade: 1,
  })
  // The brass lamp, the meters in their box and the number of the house.
  k.slat(side, [mid - 15, mid + 15], [w1 + 24, w1 + 33], [0, 14], paint(196, 150, 62), 'Renk', {
    fade: 1,
  })
  k.slat(side, [mid - 11, mid + 11], [w1 + 21, w1 + 24], [2, 12], LIT[0], 'Renk', { glow: true })
  k.slat(side, [s0 - 92, s0 - 34], [158, 216], [0, 15], paint(228, 228, 224), 'Renk', { fade: 1 })
  for (const s of [-84, -68, -52])
    k.slat(side, [s0 + s, s0 + s + 11], [196, 208], [15, 15.6], paint(150, 138, 84), 'Renk', {
      fade: 1,
    })
  k.slat(side, [s1 + 24, s1 + 33], [158, 171], [0, 1.5], paint(44, 82, 160), 'Renk', { fade: 1 })
  const v = HV - mid,
    [a, b] = [v - 150, v + 150],
    [near, out, wide] = [HU + 10, HU + 108, 184],
    wood = (p, q, half) => k.bar(p, q, half, TIMBER, 'Renk', { fade: 1 })
  for (const [u, h] of [
    [near, 246],
    [out, 246],
  ])
    for (const y of [a, b]) {
      post(k, [u, y], [0, h], 7, TIMBER)
      const s = y === a ? 1 : -1
      wood([u, y, h - 62], [u, y + s * 52, h - 8], [4.5, 5])
    }
  for (const u of [near, out]) {
    wood([u, a - 10, 250], [u, b + 10, 250], [6, 8])
    wood([u, v, 254], [u, v, 340], [5.5, 5.5])
    for (const s of [-1, 1]) wood([u, v + s * 18, 258], [u, v + s * 70, 322], [4.5, 4.5])
  }
  for (const y of [a, b]) wood([HU, y, 250], [out + 40, y, 250], [6, 8])
  const top = (o) => 368 - 0.58 * Math.abs(o)
  for (const s of [-1, 1]) {
    const pts = [
      [HU, v, top(0)],
      [out + 50, v, top(0)],
      [out + 50, v + s * wide, top(wide)],
      [HU, v + s * wide, top(wide)],
    ]
    k.patches('Köy sacı', pts, dye('Köy sacı', SLATE), { out: [0, s, 1], grain: [1, 0, 0], fade: 1 })
    k.face(
      'Köy tahtası',
      pts.map(([x, y, z]) => [x, y, z - 7]),
      dye('Köy tahtası', shade(TIMBER, 1.3)),
      { out: [0, 0, -1], dim: 2, fade: 1 },
    )
    // The cut board along the gable.
    const n = 15
    for (let j = 0; j < n; j++) {
      const [p, q] = [(wide * j) / n, (wide * (j + 1)) / n]
      k.face(
        'Renk',
        [
          [out + 52, v + s * p, top(p) + 2],
          [out + 52, v + s * q, top(q) + 2],
          [out + 52, v + s * q, top(q) - 17],
          [out + 52, v + (s * (p + q)) / 2, top((p + q) / 2) - 23],
          [out + 52, v + s * p, top(p) - 17],
        ],
        TIMBER,
        { out: [1, 0, 0], fade: 1 },
      )
    }
    // The rain runs down beside the posts and away from the wall.
    k.bar([out + 26, v + s * 180, 254], [out + 26, v + s * 168, 232], 4, TIMBER, 'Renk', { fade: 1 })
    k.bar([out + 26, v + s * 168, 232], [out + 26, v + s * 168, 10], 4, TIMBER, 'Renk', { fade: 1 })
    k.bar([out + 26, v + s * 168, 10], [out + 44, v + s * 204, 5], 4, TIMBER, 'Renk', { fade: 1 })
  }
  for (const s of [118, 88, 60, 32]) pot(k, [HU + 26, v + 59 + s, 0], paint(150, 170, 120), 0.95)
  k.turn(
    'Renk',
    [HU + 240, v - 260, 0],
    [
      [15, 0],
      [19, 34],
      [20, 36],
      [0, 32],
    ],
    paint(206, 212, 218),
    { around: 10 },
  )
  k.tuft([HU + 240, v - 260, 31], 56, 46, [0.75, 0.5], [150, 176, 120], 3)
}

function tower(k, far, wall) {
  // The stairs climb in a tower that breaks through the roof. Its upper part still waits for plaster.
  const box = [-80, 240, -760, -HV],
    sides = four(k, box)
  for (const name of ['left', 'right', 'back']) {
    wall(sides[name], [-60, F2 + 10], 'Köy sıvası', PLASTER)
    wall(sides[name], [F2 + 10, TOP - 20], 'Köy taşı', paint(188, 180, 166), [], 0.1)
    wall(sides[name], [TOP - 20, TOP + 190], 'Köy sıvası', GREY, [], 0.5)
  }
  wall(sides.front, [TOP - 20, TOP + 190], 'Köy sıvası', GREY, [], 0.4)
  k.slat(sides.back, [112, 208], [TOP - 50, TOP + 200], [0, 5], dye('Köy sacı', RUST), 'Köy sacı', {
    fade: 1,
  })
  cover(k, far, [-118, 278], [-800, -560], TOP + 190, 0.42, {
    tint: ROOF,
    hip: false,
    across: true,
    gutter: shade(SLATE, 0.9),
  })
  gables(k, far, [-80, 240], [-760, -600], TOP + 190, 0.5, 'Köy sıvası', GREY, { across: true })
  // The small room before it with the door to the garden.
  const room = four(k, [-100, 280, -950, -760])
  const o = gap(95, 392, 62, 120)
  for (const name of ['left', 'right', 'back'])
    wall(room[name], [-60, F2 + 24], 'Köy sıvası', PLASTER, name === 'right' ? [o] : [], 0.1)
  gables(k, far, [-100, 280], [-950, -760], F2 + 24, 0.34, 'Köy sıvası', PLASTER, { across: true })
  cover(k, far, [-142, 322], [-992, -752], F2 + 24, 0.34, {
    tint: paint(120, 60, 54),
    hip: false,
    across: true,
    gutter: undefined,
  })
  const d = gap(190, 324, 116, 214)
  leaf(k, far, room.back, d, paint(40, 34, 36), paint(96, 46, 40))
  if (far) return
  trim(k, room.back, [d[0], d[1], d[2] + 14, d[3]], false)
  for (const s of [d[0] - 46, d[1] + 46])
    k.slat(room.back, [s - 5, s + 5], [d[3] - 46, d[3] - 22], [0, 8], shade(SLATE, 0.7), 'Renk', {
      fade: 1,
    })
  pane(k, far, room.right, o, { frame: BROWN, wall: PLASTER })
  trim(k, room.right, o, false)
}
