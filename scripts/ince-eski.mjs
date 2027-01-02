// The old house across the road from the white one, measured on two photos: one from the road before
// it, one from the slope at its left end. Planks burnt by the sun on a wall of cut stone, an open hall
// behind a slab, a white room added to it, and a roof that is half tiles and half sheets. w 0 is the
// floor of the hall, the land behind the left end lies more than two metres higher.
import { mix, paint } from './avlu-sekil.mjs'
import { CELLS } from './koy-doku.mjs'
import { clamp, dye, plus, shade } from './koy-sekil.mjs'
import { PALE, blocks, hollow, joints, pane, skin } from './ince-ortak.mjs'
import { four, pot } from './koy-ev.mjs'

const // The boards: warm where the eaves keep them dry, black below the roof, bleached at their foot.
  WARM = paint(122, 76, 48),
  DARK = paint(58, 44, 37),
  BURNT = paint(32, 27, 26),
  BLEACHED = paint(136, 122, 106),
  LIGHT = paint(140, 94, 58),
  CREAM = paint(252, 248, 232),
  STONE = paint(186, 172, 146),
  MOSSY = paint(84, 80, 72),
  BLOCK = paint(184, 172, 150),
  CONCRETE = paint(150, 146, 132),
  TILES = paint(142, 78, 60),
  SHEETS = paint(124, 97, 86),
  MAROON = paint(94, 44, 44),
  CAP = paint(172, 86, 58),
  PLY = paint(190, 172, 140),
  // Front wall and eaves, the left and the right end, the highest line.
  [WALL, EAVE, LEFT, RIGHT, LOW, TOP] = [430, 515, -655, 700, 305, 590],
  // The land at the left end, and where the hall begins and ends.
  [YARD, H0, H1, BACK] = [232, -275, 155, 244],
  // The white room.
  [R0, R1, ROOM, LID] = [-520, -183, 551, 226],
  SIZE = 1 / 325,
  plain = { fade: 1 },
  // The height of the roof above a place.
  high = (v) => TOP - ((TOP - LOW) * Math.abs(v)) / EAVE

// A wall of boards 25 cm wide, each with a colour of its own. They follow the boards of the picture.
function planks(k, far, side, [s0, s1], [w0, w1], colour, { o = 0, long = 118 } = {}) {
  const top = typeof w1 === 'function' ? w1 : () => w1,
    most = Math.max(top(s0), top(s1))
  if (far)
    return k.face(
      'Köy tahtası',
      [side.at(s0, w0, o), side.at(s1, w0, o), side.at(s1, top(s1), o), side.at(s0, top(s0), o)],
      dye('Köy tahtası', colour((s0 + s1) / 2, (w0 + most) / 2)),
      { out: side.n, grain: side.way, fade: 1 },
    )
  const seam = (n) => (k.shift - 0.0366 + n / 13) / SIZE,
    first = Math.floor((w0 * SIZE - k.shift + 0.0366) * 13)
  for (let n = first; seam(n) < most; n++) {
    const a = Math.max(w0, seam(n)),
      from = s0 - 40 * k.rand()
    for (let s = from; s < s1; s += long) {
      const [x, y] = [Math.max(s0, s), Math.min(s1, s + long)]
      if (y - x < 1) continue
      const b = (s) => Math.max(a, Math.min(top(s), seam(n + 1))),
        own = 0.82 + 0.36 * k.rand()
      if (b(x) - a < 0.5 && b(y) - a < 0.5) continue
      k.face(
        'Köy tahtası',
        [side.at(x, a, o), side.at(y, a, o), side.at(y, b(y), o), side.at(x, b(x), o)],
        dye('Köy tahtası', shade(colour((x + y) / 2, (a + b(x)) / 2), own)),
        { out: side.n, grain: side.way, size: SIZE, fade: 1 },
      )
    }
  }
}
const board = (k, side, s, w, o, tint, rest = {}) =>
    k.slat(side, s, w, Array.isArray(o) ? o : [0, o], dye('Köy tahtası', tint), 'Köy tahtası', {
      ...plain,
      ...rest,
    }),
  bar = (k, side, s, w, o, tint) =>
    k.slat(side, s, w, Array.isArray(o) ? o : [0, o], tint, 'Renk', plain),
  // Upright boards side by side.
  upright = (k, side, [s0, s1], [w0, w1], o, tint, n) => {
    for (let j = 0; j < n; j++) {
      const [a, b] = [s0 + ((s1 - s0) * j) / n, s0 + ((s1 - s0) * (j + 1)) / n]
      board(k, side, [a + 0.5, b - 0.5], [w0, w1], o, shade(tint, 0.8 + 0.4 * k.rand()))
    }
  }

export function eski(k, house, ground, far) {
  const at = four(k, [-house.half[0], house.half[0], -WALL, WALL]),
    // A place on the front by its u.
    F = (u) => u + house.half[0]
  front(k, far, at.front, F, ground)
  hall(k, far, ground)
  room(k, far, ground)
  ends(k, far, at, ground)
  roof(k, far)
  shelter(k, far, at.left, ground)
  if (!far) yard(k, ground)
}

// The boards of the front on their wall of cut stone.
function front(k, far, f, F, ground) {
  const [a, b] = [F(H1), F(625)],
    tone = (s, w) => {
      const up = clamp((w - 175) / 90 + 0.5 * (k.rand() - 0.5), 0, 0.85),
        low = clamp((62 - w) / 62 + 0.3 * (k.rand() - 0.5), 0, 0.7)
      return mix(mix(mix(WARM, DARK, 0.2 + 0.75 * k.rand()), BURNT, up), BLEACHED, low * 0.55)
    },
    black = (s) => mix(BURNT, DARK, (s > F(330) ? 0.55 : 0.25) * k.rand()),
    top = (s) => 306 + (22 * clamp(s - F(-100), 0, 700)) / 700
  planks(k, far, f, [a, b], [12, 250], tone)
  planks(k, far, f, [F(H0), b], [250, top], black)
  // The wall of blocks over the white room.
  blocks(k, far, f, [0, F(H0)], [LID, 306], BLOCK, { dirt: 0.15 })
  // Below it a base of pale stones, each course 25 cm high.
  const base = k.side(f.at(F(190), 0).slice(0, 2), f.at(b, 0).slice(0, 2), [0, 1])
  skin(k, far, base, [-300, 0], 'Köy sıvası', STONE, { ground, wear: 0.1, splash: 0.4 })
  if (far) {
    k.slat(f, [F(H0), b], [232, 262], [0, 8], DARK, 'Renk', plain)
    for (const u of [271, 482])
      k.slat(f, [F(u - 36), F(u + 36)], [86, 217], [0, 6], LIGHT, 'Renk', plain)
    return
  }
  joints(k, base, [-300, 0], [], shade(STONE, 0.62), { every: 25, edge: 0, wide: 40 })
  for (let n = 0; n < 34; n++) {
    const row = Math.floor(k.rand() * 8),
      s = k.rand() * (base.long - 44),
      w = -25 * (row + 1)
    if (w > -12 - 0.38 * s)
      k.slat(
        base,
        [s, s + 26 + 16 * k.rand()],
        [w + 1, w + 24],
        [0, 1.2 + 1.6 * k.rand()],
        dye('Köy sıvası', shade(STONE, 0.84 + 0.28 * k.rand())),
        'Köy sıvası',
        { ...plain, dirt: 0.25 },
      )
  }

  // The sill, the thin beam over the boards and the thick one over the hall.
  board(k, f, [F(165), b + 6], [-4, 15], 7, shade(DARK, 0.95))
  board(k, f, [F(165), b + 2], [240, 251], 6, mix(DARK, WARM, 0.4))
  board(k, f, [F(165), b + 2], [251, 263], 3, mix(DARK, WARM, 0.6))
  board(k, f, [F(H0), F(165)], [229, 262], [-10, 9], mix(BLEACHED, WARM, 0.45))
  // Posts: two that frame the shutters, those of the corners, short ones under the eaves.
  for (const u of [308, 433]) board(k, f, [F(u), F(u + 13)], [14, 241], 5, mix(WARM, DARK, 0.25))
  board(k, f, [F(416), F(430)], [170, 237], 5, LIGHT)
  board(k, f, [F(154), F(171)], [-4, 318], 9, mix(DARK, BLEACHED, 0.25))
  board(k, f, [F(606), b + 7], [-10, 326], 8, mix(DARK, WARM, 0.2))
  board(k, f, [b - 2, b + 8], [16, 250], 10, mix(BLEACHED, DARK, 0.3))
  for (const u of [-170, -94, -11, 54, 238, 323, 384, 444, 512])
    board(k, f, [F(u - 3.5), F(u + 3.5)], [256, 312], 5, mix(BURNT, DARK, 0.6))
  // Small shutters between them, black from the sun but for one.
  for (const [u0, u1, tint] of [
    [-270, -174, mix(BURNT, BLEACHED, 0.12)],
    [-7, 50, mix(BURNT, BLEACHED, 0.16)],
    [242, 319, mix(BURNT, DARK, 0.4)],
    [448, 508, mix(DARK, BLEACHED, 0.1)],
  ])
    upright(k, f, [F(u0), F(u1)], [264, 306], 2.5, tint, 5)
  // The two big shutters in their frames, on hinges of iron.
  for (const [u0, u1] of [
    [236, 307],
    [446, 520],
  ]) {
    const [s0, s1, w0, w1] = [F(u0), F(u1), 86, 217],
      half = (s0 + s1) / 2,
      frame = mix(LIGHT, DARK, 0.45)
    for (const s of [s0 - 1, s1 - 5]) board(k, f, [s, s + 6], [w0 - 6, w1 + 7], 6, frame)
    board(k, f, [s0, s1], [w1, w1 + 7], 6, frame)
    board(k, f, [s0 - 3, s1 + 3], [w0 - 7, w0], 7, frame)
    for (const [x, y] of [
      [s0 + 5, half - 0.6],
      [half + 0.6, s1 - 5],
    ]) {
      upright(k, f, [x, y], [w0, w1], 4.5, mix(mix(LIGHT, BLEACHED, 0.25), DARK, 0.25), 4)
      for (const w of [w0 + 18, w1 - 26])
        bar(k, f, x === s0 + 5 ? [x - 4, x + 17] : [y - 17, y + 4], [w, w + 3], 6, paint(104, 84, 72))
    }
  }
  // The mains arrive at four white insulators on the post and run on to a box at the corner.
  const white = paint(226, 224, 216)
  for (const [u, w] of [
    [146, 246],
    [158, 238],
    [158, 252],
    [170, 247],
  ])
    k.turn(
      'Renk',
      f.at(F(u), w, 15),
      [
        [0, -5],
        [4.4, -4],
        [3, 0],
        [4.4, 3],
        [0, 5],
      ],
      white,
      { around: 7 },
    )
  k.bar(f.at(F(166), 246, 12), f.at(F(612), 250, 12), 0.7, paint(60, 58, 58), 'Renk', plain)
  k.bar(f.at(F(150), 250, 10), f.at(F(446), 120, 9), 0.5, paint(44, 42, 42), 'Renk', plain)
  for (const [p, q] of [
    [
      [172, 245],
      [184, 214],
    ],
    [
      [184, 214],
      [176, 176],
    ],
    [
      [176, 176],
      [188, 168],
    ],
  ])
    k.bar(f.at(F(p[0]), p[1], 11), f.at(F(q[0]), q[1], 8), 0.8, paint(38, 36, 36), 'Renk', plain)
  bar(k, f, [F(606), F(616)], [238, 256], 14, paint(206, 206, 200))
  bar(k, f, [F(168), F(180)], [140, 156], 12, paint(196, 196, 190))
}

// The open hall: boards on three sides, a window, a door with a curtain and a second leaf of planks.
function hall(k, far, ground) {
  const wall = k.side([H0, BACK], [H1, BACK], [0, 1]),
    near = k.side([H0, WALL], [H0, BACK], [1, 0]),
    away = k.side([H1, BACK], [H1, WALL], [-1, 0]),
    S = (u) => u - H0,
    tone = (s, w) =>
      mix(
        mix(DARK, WARM, 0.5 * k.rand()),
        BURNT,
        clamp((w - 130) / 120 + 0.3 * (k.rand() - 0.5), 0.1, 0.9),
      ),
    [WIN, DOOR, LEAF] = [
      [S(-91), S(-19), 122, 220],
      [S(1), S(62), 0, 195],
      [S(66), S(136), 8, 192],
    ]
  for (const side of [wall, near, away])
    planks(k, far, side, [0, side.long], [0, 245], tone, { long: 230 })
  k.face(
    'Köy tahtası',
    [
      [H0, BACK],
      [H1, BACK],
      [H1, WALL],
      [H0, WALL],
    ].map((p) => [...p, 240]),
    dye('Köy tahtası', BURNT),
    { out: [0, 0, -1], dim: 1.4, ...plain },
  )
  // Its floor is a slab that juts out before the white room, on old black stones.
  const FRONT = 615,
    slab = (u, v) =>
      k.box('Köy sıvası', u, v, [-9, 0], dye('Köy sıvası', CONCRETE), {
        skip: 'e',
        dirt: 0.45,
        ...plain,
      })
  slab([H0, H1 + 20], [BACK, WALL])
  slab([R0 + 20, 190], [WALL, FRONT])
  const edge = k.side([R0 + 20, FRONT - 3], [190, FRONT - 3], [0, 1]),
    end = k.side([190, FRONT - 3], [190, WALL], [1, 0])
  for (const side of [edge, end])
    skin(k, far, side, [-190, -8], 'Kuru taş', MOSSY, { ground, wear: 0.35 })
  const glass = { frame: paint(74, 50, 38), wall: DARK, sill: false, lit: false, room: 0, deep: -5 }
  pane(k, far, wall, WIN, { ...glass, cross: 1 })
  if (far) return k.slat(wall, [DOOR[0], LEAF[1]], [0, 195], [0, 3], WARM, 'Renk', plain)
  board(k, wall, [WIN[0] - 9, WIN[0]], [40, 232], 4, DARK)
  board(k, wall, [WIN[1], WIN[1] + 9], [0, 232], 4, DARK)
  board(k, wall, [WIN[0] - 9, WIN[1] + 9], [WIN[3], WIN[3] + 9], 4, DARK)
  planks(k, far, wall, [WIN[0], WIN[1]], [44, WIN[2]], () => mix(WARM, LIGHT, 0.35), { o: 1.5 })

  const WOOD = paint(168, 104, 60)
  board(k, wall, [DOOR[0], DOOR[1]], [0, 196], 3, shade(WOOD, 0.62))
  board(k, wall, [DOOR[0] + 6, DOOR[1] - 5], [4, 100], 5, WOOD)
  board(k, wall, [DOOR[0] + 6, DOOR[1] - 5], [100, 104], 7, shade(WOOD, 1.1))
  k.window(wall, [DOOR[0] + 7, DOOR[1] - 6, 104, 189], {
    frame: WOOD,
    wall: WOOD,
    halves: 1,
    lit: false,
    room: 0,
    sill: false,
    deep: -7,
  })
  upright(k, wall, [LEAF[0], LEAF[1]], [LEAF[2], LEAF[3]], 4, mix(WARM, LIGHT, 0.5), 4)
  for (const w of [56, 118, 180])
    board(k, wall, [LEAF[0], LEAF[1]], [w, w + 9], 7, mix(LIGHT, BLEACHED, 0.4))
  board(k, wall, [LEAF[1], LEAF[1] + 8], [0, 232], 6, DARK)

  // What stands and hangs there: a cap, a jacket, a hose, a bench, a stove, two chairs and a table.
  const metal = paint(176, 172, 164),
    black = paint(30, 30, 32),
    leg = (p, q, tint = metal, half = 0.9) => k.bar(p, q, half, tint, 'Renk', plain)
  k.turn(
    'Renk',
    wall.at(S(-238), 168, 5),
    [
      [0, 11],
      [6, 9],
      [8, 2],
      [7, 0],
    ],
    paint(224, 216, 198),
    { around: 8 },
  )
  for (const [s, w, d, tint] of [
    [[-222, -198], [112, 164], 9, paint(36, 42, 62)],
    [[-218, -202], [162, 176], 7, paint(44, 50, 72)],
    [[-226, -219], [122, 158], 7, paint(30, 36, 54)],
  ])
    bar(k, wall, s.map(S), w, [1, d], tint)
  bar(k, wall, [S(-192), S(-189)], [150, 178], 3, paint(206, 120, 52))
  const SLAT = paint(176, 112, 62)
  for (const v of [284, 296, 308])
    k.box('Köy tahtası', [-162, -8], [v - 5, v + 5], [41, 44], dye('Köy tahtası', SLAT), plain)
  for (const w of [56, 67, 78])
    k.box('Köy tahtası', [-160, -10], [266, 269], [w - 4, w + 4], dye('Köy tahtası', SLAT), plain)
  for (const u of [-150, -20]) {
    leg([u, 306, 0], [u, 306, 41], black, 2)
    leg([u, 268, 0], [u, 266, 82], black, 2)
    leg([u, 268, 41], [u, 310, 41], black, 1.6)
  }
  k.box('Renk', [-206, -172], [296, 326], [4, 52], black, plain)
  k.box('Renk', [-202, -184], [326, 327.5], [30, 50], paint(206, 222, 214), plain)
  k.turn(
    'Renk',
    [-188, 334, 2],
    [
      [10, 0],
      [11, 3],
      [9, 22],
      [4, 28],
      [0, 30],
    ],
    paint(214, 220, 212),
    { around: 8 },
  )
  for (const u of [-210, -168]) leg([u, 300, 0], [u + 3, 300, 84], black, 1.1)
  // A sack before the door of the white room, a basket, a white box.
  k.turn(
    'Renk',
    [-176, 400, 0],
    [
      [22, 0],
      [25, 8],
      [18, 20],
      [7, 25],
      [0, 26],
    ],
    paint(196, 192, 182),
    { around: 9 },
  )
  k.turn(
    'Renk',
    [-122, 332, 0],
    [
      [13, 0],
      [20, 11],
      [21, 13],
      [17, 11],
      [0, 9],
    ],
    paint(196, 158, 104),
    { around: 10 },
  )
  for (let n = 0; n < 5; n++)
    k.turn(
      'Renk',
      [-130 + 4 * n, 330 + 6 * (n % 2), 9],
      [
        [4, 0],
        [5, 4],
        [0, 9],
      ],
      paint(176, 120, 66),
      { around: 5 },
    )
  k.box('Renk', [-6, 44], [292, 322], [3, 46], paint(232, 226, 220), plain)
  k.box('Renk', [-8, 46], [290, 324], [46, 49], paint(200, 190, 178), plain)
  const chair = (u, v, turn, tint) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)],
      P = (x, y, w) => [u + x * c - y * s, v + x * s + y * c, w]
    for (const [x, y] of [
      [-17, -17],
      [17, -17],
      [-17, 17],
      [17, 17],
    ])
      leg(P(x * 1.15, y * 1.15, 0), P(x * 0.8, y * 0.8, 44), metal, 1)
    k.turn(
      'Renk',
      P(0, 0, 42),
      [
        [17, 0],
        [20, 2],
        [20, 4],
        [0, 5],
      ],
      tint,
      { around: 10 },
    )
    for (const x of [-9, 9]) leg(P(x, -17, 44), P(x, -21, 62), metal, 1)
    // The back is a round shell.
    const ring = Array.from({ length: 12 }, (_, n) => {
      const q = (n * Math.PI) / 6
      return P(20 * Math.cos(q), -22 - 3 * Math.sin(q), 72 + 17 * Math.sin(q))
    })
    for (const out of [-1, 1])
      k.face('Renk', ring, shade(tint, out < 0 ? 0.85 : 1), {
        out: P(0, out, 0).map((q, i) => q - P(0, 0, 0)[i]),
        ...plain,
      })
  }
  chair(66, 440, 2.9, paint(74, 42, 44))
  chair(146, 404, 1.9, paint(146, 88, 66))
  k.box('Renk', [86, 134], [372, 420], [66, 69], paint(92, 74, 62), plain)
  for (const [u, v] of [
    [90, 376],
    [130, 376],
    [90, 416],
    [130, 416],
  ])
    leg([u, v, 0], [u, v, 66], metal, 1.1)
  // A dark red cloth over the rail at the end of the slab, a flower pot and a bucket beside it.
  const folds = 9
  leg([158, 520, 62], [214, 520, 62], paint(90, 70, 60), 1.6)
  for (const u of [160, 212]) leg([u, 520, 0], [u, 520, 62], paint(90, 70, 60), 1.6)
  for (let n = 0; n < folds; n++)
    for (const out of [-1, 1]) {
      const [a, b] = [158 + (56 * n) / folds, 158 + (56 * (n + 1)) / folds],
        v = 520 + 4 * out,
        bulge = n % 2 ? 5 : -1
      k.face(
        'Renk',
        [
          [a, v, 64],
          [b, v, 64],
          [b, v + out * (4 + bulge), 6 + 5 * k.rand()],
          [a, v + out * (4 - bulge), 6 + 5 * k.rand()],
        ],
        shade(paint(92, 36, 42), n % 2 ? 1.1 : 0.8),
        { out: [n % 2 ? 0.4 : -0.4, out, 0], ...plain },
      )
    }
  k.box('Renk', [156, 216], [515, 525], [62, 66], paint(92, 36, 42), plain)
  k.turn(
    'Renk',
    [184, 594, 0],
    [
      [8, 0],
      [11, 16],
      [12, 18],
      [0, 16],
    ],
    paint(214, 138, 138),
    { around: 9 },
  )
  leg([184, 594, 14], [183, 592, 62], paint(210, 190, 176), 1)
  pot(k, [40, 596, 0], [190, 200, 120], 0.55)
}

// The white room with its broken slab of concrete.
function room(k, far, ground) {
  const all = four(k, [R0, R1, WALL, ROOM]),
    S = (u) => u - R0,
    o = [S(-430), S(-279), 70, 194],
    door = [16, 102, 0, 190],
    { front: f, right, left } = all
  skin(k, far, f, [-120, LID], 'Köy sıvası', CREAM, { ground, open: [o], wear: 0, splash: 0.25 })
  skin(k, far, left, [-120, LID], 'Köy sıvası', CREAM, { ground, wear: 0.1 })
  skin(k, far, right, [-10, LID], 'Köy sıvası', CREAM, { open: [door], wear: 0.06 })
  const frame = paint(82, 50, 44)
  pane(k, far, f, o, { frame, wall: CREAM, halves: 1, lit: false, room: 0 })
  hollow(k, far, right, door, CREAM)
  // The slab juts out to the left, where the wall of the terrace carries it.
  const edge = shade(CREAM, 0.97)
  k.box('Köy sıvası', [-585, -208], [WALL, 588], [LID, LID + 19], dye('Köy sıvası', edge), {
    ...plain,
    dirt: 0.12,
  })
  // Where the slab is broken off, its top is lower and rough.
  k.face(
    'Köy sıvası',
    [
      [-208, WALL, LID + 19],
      [-208, 588, LID + 19],
      [-184, 556, LID],
      [-184, WALL, LID],
    ],
    dye('Köy sıvası', shade(edge, 0.9)),
    { out: [1, 0, 1], ...plain },
  )
  if (far) return
  // Two posts and one bar part the window in six panes, the middle ones are the widest.
  const thin = (s, w) => k.slat(f, s, w, [-13, -8], frame, 'Renk', plain)
  for (const s of [o[0] + 40, o[1] - 42]) thin([s - 3, s + 3], [o[2] + 7, o[3] - 7])
  thin([o[0] + 7, o[1] - 7], [149, 153])
  // The leaf of its door stands open in the dark.
  bar(k, right, [20, 24], [2, 186], [-22, -4], paint(74, 48, 40))
  bar(k, f, [S(-206), S(-196)], [172, 184], 1.5, paint(60, 88, 180))
  bar(k, f, [S(-203), S(-199)], [174, 182], 1.9, paint(226, 228, 232))
  for (let n = 0; n < 15; n++) {
    const u = -545 + 24 * n + 8 * k.rand(),
      r = 5 + 7 * k.rand()
    k.box(
      'Köy sıvası',
      [u - r, u + r],
      [560 + 12 * k.rand(), 584],
      [LID + 18, LID + 21 + 5 * k.rand()],
      dye('Köy sıvası', n % 4 ? paint(206, 190, 166) : paint(190, 112, 84)),
      plain,
    )
  }
}

// The side toward the crossing with its white windows, the back, and the left end below the roof.
function ends(k, far, at, ground) {
  const ASH = paint(136, 128, 120),
    wins = [
      ...[120, 322, 522, 722].map((s) => [s - 48, s + 48, 58, 196]),
      ...[120, 322, 522, 722].map((s) => [s - 54, s + 54, 252, 292]),
    ],
    white = { frame: PALE, wall: ASH, lit: false },
    ashen = { ground, wear: 0.3, splash: 0.3 }
  skin(k, far, at.right, [-330, 0], 'Köy sıvası', STONE, { ground, wear: 0.15 })
  skin(k, far, at.right, [0, 318], 'Köy tahtası', ASH, { ...ashen, open: wins })
  wins.forEach((o, n) => pane(k, far, at.right, o, { ...white, cross: n < 4 ? 1 : 0 }))
  hollow(k, far, at.right, [196, 288, -118, -34], STONE)
  const back = [0.2, 0.48].map((q) => [at.back.long * q - 45, at.back.long * q + 45, 92, 196])
  skin(k, far, at.back, [-330, 0], 'Kuru taş', paint(128, 124, 116), { ground })
  skin(k, far, at.back, [0, 306], 'Köy tahtası', shade(ASH, 0.86), { ...ashen, open: back })
  for (const o of back) pane(k, far, at.back, o, { ...white, cross: 1 })
  if (!far) {
    joints(k, at.right, [-330, 0], [[196, 288, -118, -34]], shade(STONE, 0.62), {
      every: 25,
      edge: 2,
      wide: 40,
    })
    board(k, at.right, [0, at.right.long], [-4, 14], 6, DARK)
    for (const s of [0, 420, at.right.long - 14])
      board(k, at.right, [s, s + 14], [0, 310], 6, shade(ASH, 0.7))
    // Upright boards someone nailed over the door to the stable.
    upright(k, at.right, [446, 596], [-170, 44], 7, paint(176, 164, 144), 10)
  }

  // The left end: a post of concrete in the middle, on its right blocks and above them brick, on its
  // left an old door and the dark below the sheets.
  const g = at.left,
    S = (v) => v + WALL,
    line = (s) => high(s - WALL) - 14,
    slope = (material, [a, b], w0, tint, o = 0, dirt = 0.1) => {
      const mid = a < WALL && b > WALL ? [WALL] : []
      const points = [[a, w0], [b, w0], [b, line(b)], ...mid.map((s) => [s, line(s)]), [a, line(a)]]
      k.face(
        material,
        points.map(([s, w]) => g.at(s, w, o)),
        dye(material, tint),
        { out: g.n, grain: g.way, dirt, ...plain },
      )
    }
  blocks(k, far, g, [S(130), S(WALL)], [YARD - 60, 300], BLOCK, { dirt: 0.2 })
  slope('Köy tuğlası', [S(130), S(WALL)], 300, paint(190, 96, 66))
  slope('Köy tahtası', [0, S(130)], YARD - 60, BURNT)
  if (far) return
  k.slat(
    g,
    [S(146), S(WALL)],
    [298, 305],
    [0, 2],
    dye('Köy sıvası', paint(206, 198, 184)),
    'Köy sıvası',
    plain,
  )
  k.box(
    'Köy sıvası',
    [-650, -622],
    [113, 146],
    [YARD - 40, high(130) - 18],
    dye('Köy sıvası', paint(182, 176, 160)),
    { ...plain, skip: 'e', dirt: 0.3 },
  )
  upright(k, g, [S(19), S(108)], [YARD - 2, 438], 5, paint(160, 148, 130), 5)
  board(k, g, [S(22), S(106)], [300, 309], 8, paint(150, 138, 120))
  bar(k, g, [S(30), S(36)], [338, 350], 8, paint(40, 38, 38))
  // A piece of sheet metal hangs on the brick, a cable loops below it.
  k.slat(g, [S(172), S(236)], [398, 462], [3, 7], dye('Köy sacı', MAROON), 'Köy sacı', {
    ...plain,
    grain: g.way,
  })
  const loop = [
    [205, 400],
    [196, 352],
    [214, 326],
    [232, 350],
    [224, 398],
  ]
  for (let n = 1; n < loop.length; n++)
    k.bar(
      g.at(S(loop[n - 1][0]), loop[n - 1][1], 4),
      g.at(S(loop[n][0]), loop[n][1], 4),
      0.8,
      paint(42, 40, 40),
      'Renk',
      plain,
    )
  // Boards and a green hose lean on the post.
  for (const [v, top, tint] of [
    [150, 372, paint(196, 176, 138)],
    [163, 356, paint(170, 142, 106)],
    [176, 330, paint(184, 164, 130)],
  ])
    k.bar(g.at(S(v), YARD, 24), g.at(S(v + 8), top, 5), [5, 1.6], tint, 'Renk', plain)
  for (let n = 0; n < 10; n++) {
    const p = (q) => g.at(S(152 + 11 * Math.cos(q)), 372 + 25 * Math.sin(q), 10)
    k.bar(p((n * Math.PI) / 5), p(((n + 1) * Math.PI) / 5), 1.6, paint(126, 148, 96), 'Renk', plain)
  }
}

// The roof: red tiles at the left end, sheets of brown felt on the rest, with one red piece in them.
function roof(k, far) {
  const R = 620,
    // Where tiles end and sheets begin, along the eaves and along the ridge.
    [E0, E1] = [-330, -20],
    corner = [
      [RIGHT, -EAVE, LOW],
      [RIGHT, EAVE, LOW],
    ],
    ridge = [R, 0, TOP],
    put = (material, points, tint, out, along, dirt = 0.15, size) =>
      (far ? k.face : k.patches).call(
        k,
        material,
        points,
        typeof tint === 'function' ? (p) => dye(material, tint(p)) : dye(material, tint),
        { out, grain: along, dirt, size, ...plain },
        typeof tint === 'function' ? 90 : 260,
      ),
    // Old tiles, new ones between them, moss toward the eaves.
    aged = ([u, v, w]) => {
      const spot =
        Math.sin(u * 0.041 + v * 0.017) * Math.sin(v * 0.052 - u * 0.013) +
        0.5 * Math.sin(u * 0.11 + v * 0.09)
      return mix(
        shade(TILES, 0.95 + 0.28 * spot),
        paint(74, 62, 50),
        clamp(0.5 - (w - LOW) / 260, 0, 0.5),
      )
    }
  for (const d of [1, -1]) {
    put(
      'Köy kiremidi',
      [
        [LEFT, d * EAVE, LOW],
        [E0, d * EAVE, LOW],
        [E1, 0, TOP],
        [LEFT, 0, TOP],
      ],
      far ? TILES : aged,
      [0, d, 1.8],
      [1, 0, 0],
      0.5,
      1 / 210,
    )
    put(
      'Köy sacı',
      [[E0, d * EAVE, LOW], [RIGHT, d * EAVE, LOW], ridge, [E1, 0, TOP]],
      SHEETS,
      [0, d, 1.8],
      [1, 0, 0],
      0.3,
      1 / 150,
    )
  }
  put('Köy sacı', [...corner, ridge], SHEETS, [1, 0, 1], [0, 1, 0], 0.3, 1 / 150)
  // Level boards under the eaves, pale from the sun on the left.
  const boards = (points, tint) =>
    k.face('Köy tahtası', points, dye('Köy tahtası', tint), {
      out: [0, 0, -1],
      dim: 2,
      size: 1 / 420,
      ...plain,
    })
  for (const d of [1, -1]) {
    boards(
      [
        [LEFT, d * EAVE, LOW - 5],
        [150, d * EAVE, LOW - 5],
        [150, d * (WALL - 2), LOW + 3],
        [LEFT, d * (WALL - 2), LOW + 1],
      ],
      PLY,
    )
    boards(
      [
        [150, d * EAVE, LOW - 5],
        [RIGHT, d * EAVE, LOW - 5],
        [RIGHT, d * (WALL - 2), LOW + 18],
        [150, d * (WALL - 2), LOW + 3],
      ],
      shade(PLY, 0.72),
    )
  }
  boards(
    [
      [RIGHT, -EAVE, LOW - 5],
      [RIGHT, EAVE, LOW - 5],
      [620, EAVE, LOW + 12],
      [620, -EAVE, LOW + 12],
    ],
    shade(PLY, 0.72),
  )
  // The edge: a thin board at the gable, a white gutter over the slab, ragged wood on the right.
  const thin = (p, q, half, tint) => k.bar(p, q, half, tint, 'Renk', plain)
  for (const d of [1, -1])
    thin([LEFT - 1, d * EAVE, LOW - 5], [LEFT - 1, 0, TOP - 5], [1.5, 5], paint(178, 168, 152))
  for (const d of [1, -1])
    k.face(
      'Renk',
      [
        [LEFT, d * EAVE, LOW - 6],
        [RIGHT, d * EAVE, LOW - 6],
        [RIGHT, d * EAVE, LOW],
        [LEFT, d * EAVE, LOW],
      ],
      shade(PLY, 0.5),
      { out: [0, d, 0], ...plain },
    )
  k.face(
    'Renk',
    [
      [RIGHT, -EAVE, LOW - 6],
      [RIGHT, EAVE, LOW - 6],
      [RIGHT, EAVE, LOW],
      [RIGHT, -EAVE, LOW],
    ],
    shade(PLY, 0.5),
    { out: [1, 0, 0], ...plain },
  )
  if (far) return
  for (const [u0, u1, w] of [
    [LEFT - 4, -380, -4],
    [-380, -150, -6],
    [-150, 132, -5],
    [140, 262, -13],
  ])
    k.slat(
      k.side([u0, EAVE], [u1, EAVE], [0, 1]),
      [0, u1 - u0 + 3],
      [LOW + w - 3.5, LOW + w + 3.5],
      [0, 9],
      paint(206, 202, 194),
      'Renk',
      plain,
    )

  // The sheets lie in rows over each other. Their lower edges bend up and throw a shadow. `on` leads
  // from the way along the eaves and the height, from 0 to 1, to a place on that side of the roof.
  const on = (u, t, lift = 0) => [u, EAVE * (1 - t), LOW + (TOP - LOW) * t + lift],
    begin = (t) => E0 + (E1 - E0) * t,
    close = (t) => RIGHT - (RIGHT - R) * t
  const lay = (at, from, to, rows, wide, out, grain, waves) => {
    for (let n = 0; n < rows; n++) {
      const [t0, t1] = [n / rows - (n ? 0.02 : 0.012), (n + 1) / rows]
      for (let u = from(t0) - 30 * waves * k.rand(); u < to(t1) - 8; u += wide) {
        const v = Math.min(u + wide + 3, to(t0) - 2),
          [a, b] = [Math.max(u, from(t1)), Math.min(v, to(t1))],
          lift = 2.5 + 4 * k.rand(),
          skew = 5 * (k.rand() - 0.5),
          // One red sheet lies over the door.
          colour =
            waves && !n && u > 0 && u < wide ? paint(122, 44, 48) : shade(SHEETS, 0.72 + 0.5 * k.rand())
        if (b - a < 4) continue
        k.face(
          'Köy sacı',
          [at(u, t0, lift), at(v, t0, lift + skew), at(b, t1, 1), at(a, t1, 1)],
          dye('Köy sacı', colour),
          { out, grain, size: 1 / 150, dirt: 0.25, ...plain },
        )
        k.face(
          'Renk',
          [at(u, t0, lift), at(v, t0, lift + skew), at(v, t0, -1), at(u, t0, -1)],
          shade(colour, 0.34),
          { out: [out[0], out[1], 0], ...plain },
        )
        // Deep waves run down each of them: a dark hollow beside a ridge the sun catches.
        for (let s = u + 3; waves && s < v - 8; s += 15.5) {
          const x = a + ((b - a) * (s - u)) / (v - u) + 7 * (k.rand() - 0.5),
            stripe = (c, d, tint, h) =>
              k.face(
                'Renk',
                [
                  at(s + c, t0, lift + h),
                  at(s + d, t0, lift + h),
                  at(x + d, t1, 1.5 + h),
                  at(x + c, t1, 1.5 + h),
                ],
                tint,
                { out, ...plain },
              )
          stripe(0, 5.4, shade(colour, 0.34), 0.6)
          stripe(5.4, 8.6, shade(colour, 1.16), 1)
          if (!n)
            k.face(
              'Renk',
              [at(s + 6, t0, lift), at(s + 13, t0, lift), at(s + 12, t0, -6), at(s + 7, t0, -6)].map(
                (p) => plus(p, [0, 1, 0], 1.5),
              ),
              shade(colour, 0.6),
              { out: [0, 1, 0], ...plain },
            )
        }
      }
    }
  }
  lay(on, begin, close, 5, 92, [0, 1, 1.8], [1, 0, 0], 1)
  lay(
    (u, t, lift) => on(u, t, lift).map((v, i) => (i === 1 ? -v : v)),
    begin,
    close,
    5,
    110,
    [0, -1, 1.8],
    [1, 0, 0],
    0,
  )
  lay(
    (v, t, lift) => [close(t) + 0.4 * lift, v, LOW + (TOP - LOW) * t + 0.4 * lift],
    (t) => -EAVE * (1 - t),
    (t) => EAVE * (1 - t),
    3,
    104,
    [1, 0, 0.4],
    [0, 1, 0],
    0,
  )
  // The last rows of tiles at the gable, short and askew, and the red caps along the ridge.
  for (let t = 0.02; t < 0.99; t += 0.055)
    k.bar(
      on(LEFT - 3, t, 5),
      on(LEFT + 26 + 9 * k.rand(), t + 0.008, 6),
      [7, 3.4],
      shade(TILES, 0.72 + 0.6 * k.rand()),
      'Renk',
      plain,
    )
  for (let u = LEFT; u < 250; u += 37)
    k.bar(
      [u, 0, TOP + 3 + 2 * k.rand()],
      [u + 39, 1, TOP + 5 + 2 * k.rand()],
      [8.5, 5],
      shade(CAP, 0.72 + 0.45 * k.rand()),
      'Renk',
      plain,
    )
  for (let u = 250; u < R - 10; u += 74)
    k.bar(
      [u, 0, TOP + 2],
      [Math.min(R, u + 76), 0, TOP + 3],
      [11, 3],
      shade(SHEETS, 0.7),
      'Renk',
      plain,
    )
  for (const d of [1, -1])
    k.bar(ridge, [RIGHT, d * EAVE, LOW + 2], [9, 3], shade(SHEETS, 0.72), 'Renk', plain)
  // Loose tiles lie across the line where the sheets begin.
  for (let n = 0; n < 13; n++) {
    const t = 0.1 + 0.068 * n
    k.bar(
      on(begin(t) - 18 - 30 * k.rand(), t, 7),
      on(begin(t) + 12, t + 0.035, 9),
      [7, 3],
      shade(CAP, 0.7 + 0.5 * k.rand()),
      'Renk',
      plain,
    )
  }
  // Stones hold the tiles where the wind comes from.
  for (let n = 0; n < 17; n++) {
    const t = n < 11 ? 0.06 + 0.082 * n : 0.2 + 0.6 * k.rand(),
      u = n < 11 ? LEFT + 22 + 34 * k.rand() : LEFT + 70 + 150 * k.rand(),
      r = 7 + 7 * k.rand()
    k.turn(
      'Köy sıvası',
      on(u, t, 1),
      [
        [r * 0.8, 0],
        [r, r * 0.35],
        [r * 0.6, r * 0.75],
        [0, r * 0.85],
      ],
      dye('Köy sıvası', shade(paint(146, 140, 128), 0.75 + 0.5 * k.rand())),
      { around: 6, oval: 0.7, fade: 1 },
    )
  }
  // The chimney: brick below, plaster above, a bent black sheet on top.
  const [cu, cv] = [-600, 165],
    foot = high(cv) - 6
  k.box(
    'Köy sıvası',
    [cu - 17, cu + 17],
    [cv - 17, cv + 17],
    [foot, foot + 24],
    dye('Köy sıvası', BLOCK),
    { ...plain, skip: 'e' },
  )
  k.box(
    'Köy tuğlası',
    [cu - 13, cu + 13],
    [cv - 13, cv + 13],
    [foot + 20, foot + 78],
    dye('Köy tuğlası', paint(188, 104, 74)),
    { ...plain, skip: 'e' },
  )
  k.box(
    'Köy sıvası',
    [cu - 11, cu + 14.5],
    [cv - 12, cv + 14.5],
    [foot + 24, foot + 70],
    dye('Köy sıvası', paint(184, 164, 124)),
    { ...plain, skip: 'e', dirt: 0.3 },
  )
  for (const s of [-1, 1])
    k.bar([cu + 9 * s, cv, foot + 78], [cu + 9 * s, cv, foot + 90], 1, paint(40, 38, 38), 'Renk', plain)
  k.face(
    'Renk',
    [
      [cu - 24, cv - 18, foot + 92],
      [cu + 24, cv - 20, foot + 87],
      [cu + 25, cv + 18, foot + 88],
      [cu - 23, cv + 20, foot + 95],
    ],
    paint(44, 40, 42),
    { out: [0, 0, 1], ...plain },
  )
  k.face(
    'Renk',
    [
      [cu - 24, cv - 18, foot + 91],
      [cu + 24, cv - 20, foot + 86],
      [cu + 25, cv + 18, foot + 87],
      [cu - 23, cv + 20, foot + 94],
    ],
    paint(30, 28, 30),
    { out: [0, 0, -1], ...plain },
  )
}

// Sheet metal of every colour leans from the back half of the gable down to the ground.
function shelter(k, far, g, ground) {
  const N = 8,
    COLOURS = [
      [1, MAROON],
      [1, shade(MAROON, 1.12)],
      [0, paint(66, 58, 58)],
      [0, paint(176, 180, 182)],
      [0, paint(82, 76, 74)],
      [0, paint(188, 190, 188)],
      [0, paint(96, 62, 58)],
      [1, shade(MAROON, 0.8)],
    ],
    top = (q) => [LEFT - 4, 92 - 590 * q, high(92 - 590 * q) + 5],
    foot = (q) => {
      const [u, v] = [-752 - 30 * Math.sin(Math.PI * q) - 40 * q, -12 - 590 * q]
      return [u, v, ground(u, v) - 4]
    }
  for (let n = 0; n < N; n++) {
    const [a, b] = [n / N, (n + 1.12) / N],
      lift = n % 2 ? 3 : 0,
      pts = [top(a), top(b), foot(b), foot(a)].map((p) => plus(p, [-0.9, 0, 0.5], lift)),
      tint = COLOURS[n][1],
      along = plus(foot(b), foot(a), -1)
    for (const out of [1, -1])
      (far ? k.face : k.patches).call(
        k,
        'Köy sacı',
        out > 0 ? pts : pts.map((p) => plus(p, [1, 0, -0.5], 1)),
        dye('Köy sacı', shade(tint, out > 0 ? 1 : 0.5)),
        { out: [-out, 0, 0.5 * out], grain: along, dirt: 0.3, ...plain },
        260,
      )
  }
  if (far) return
  // A shorter red sheet lies over the joint at the top, a strip of wood holds the edge.
  const [p, q, r, s] = [top(0), top(0.19), foot(0.19), foot(0)],
    way = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    lay = (pt) => plus(pt, [-0.9, 0, 0.5], 7)
  k.face(
    'Köy sacı',
    [p, q, way(q, r, 0.36), way(p, s, 0.3)].map(lay),
    dye('Köy sacı', shade(MAROON, 0.86)),
    { out: [-1, 0, 0.5], grain: plus(r, s, -1), dirt: 0.2, ...plain },
  )
  k.bar(plus(p, [0, 1, 0], 2), plus(s, [0, 1, 0], 2), [2, 3], paint(120, 100, 84), 'Renk', plain)
  // Firewood in the dark behind them.
  for (let row = 0; row < 4; row++)
    for (let v = -150 + 9 * row; v < 8 - 10 * row; v += 19 + 4 * k.rand())
      k.turn(
        'Köy tahtası',
        [-684 - 10 * k.rand(), v, YARD + 8 + 15 * row],
        [
          [0, 0],
          [8, 0],
          [8.5, 48],
          [0, 48],
        ],
        dye('Köy tahtası', shade(paint(150, 112, 82), 0.7 + 0.5 * k.rand())),
        { axis: [1, 0, 0], around: 7 },
      )
  // Branches are piled against the sheets, a sawn log and a red scrap lie before them.
  for (let n = 0; n < 40; n++) {
    const v = -80 - 11.5 * n - 26 * k.rand(),
      u = -842 - 95 * k.rand(),
      size = 1.3 + 2.9 * k.rand() ** 2,
      from = [u, v + 70 * (k.rand() - 0.5), ground(u, v) + 2 + 18 * k.rand()],
      to = [u + 70 + 50 * k.rand(), v + 130 * (k.rand() - 0.7), from[2] + 34 + 66 * k.rand()]
    k.bar(from, to, size, shade(paint(122, 100, 82), 0.6 + 0.6 * k.rand()), 'Renk', plain)
  }
  k.turn(
    'Renk',
    [-838, 34, ground(-838, 34) + 10],
    [
      [0, 0],
      [11, 0],
      [11, 52],
      [0, 52],
    ],
    (ring) => (ring % 3 ? paint(150, 120, 92) : paint(222, 196, 148)),
    { axis: [0.35, -0.94, 0], around: 9 },
  )
  k.face(
    'Köy sacı',
    [
      [-800, 18],
      [-760, 34],
      [-776, 74],
      [-812, 58],
    ].map(([u, v], n) => [u, v, ground(u, v) + 5 + 5 * (n % 2)]),
    dye('Köy sacı', paint(150, 32, 44)),
    { out: [0, 0, 1], ...plain },
  )
}

// The land around the left end: its wall, the dish on the corner, steps and dry grass down to the road,
// black stones along the foot of the base on the right.
function yard(k, ground) {
  const on = (u, v, h = 0) => [u, v, ground(u, v) + h],
    wall = k.side([-738, 526], [R0, 526], [0, 1]),
    end = k.side([-738, WALL], [-738, 526], [-1, 0]),
    EARTH = paint(74, 66, 58)
  for (const side of [wall, end])
    skin(k, false, side, [-120, 219], 'Kuru taş', EARTH, { ground, wear: 0.4 })
  k.box(
    'Köy sıvası',
    [-744, R0 - 2],
    [WALL - 24, 536],
    [217, YARD + 2],
    dye('Köy sıvası', shade(CONCRETE, 0.86)),
    { ...plain, skip: 'e', dirt: 0.5 },
  )
  for (let n = 0; n < 9; n++) {
    const u = -732 + 24 * n
    k.tuft(
      [u, 530, 120 + 80 * k.rand()],
      60,
      46,
      CELLS.sarmaşık,
      shade([92, 100, 64], 0.7 + 0.4 * k.rand()),
      1,
    )
  }
  // The dish looks over the road to the south, its arm stands before it.
  const hub = [-712, 453, 272],
    axis = [-0.9, 0.36, 0.25].map((v) => v / Math.hypot(0.9, 0.36, 0.25)),
    tip = plus(hub, axis, 52)
  k.turn(
    'Renk',
    hub,
    [
      [0, -2],
      [26, 1],
      [44, 8],
      [50, 12],
      [48, 11.4],
      [26, 3.5],
      [0, 0.6],
    ],
    (ring) => (ring < 4 ? paint(150, 148, 144) : paint(236, 234, 228)),
    { axis, around: 20 },
  )
  k.bar([-704, 449, YARD], [-704, 450, 268], 2.6, paint(110, 108, 106), 'Renk', plain)
  k.bar([-732, 461, 228], [tip[0], tip[1], tip[2] - 42], 1.4, paint(110, 108, 106), 'Renk', plain)
  k.turn(
    'Renk',
    [tip[0], tip[1], tip[2] - 50],
    [
      [0, 0],
      [5.5, 0],
      [6.5, 16],
      [4, 22],
      [0, 22],
    ],
    paint(66, 70, 76),
    { around: 8 },
  )
  // Laths on the grass.
  for (let n = 0; n < 9; n++) {
    const v = 205 + 11 * n
    k.bar(
      on(-742 + 24 * k.rand(), v, 3 + 2 * (n % 3)),
      on(-664 + 12 * k.rand(), v + 40 * (k.rand() - 0.4), 4 + 2 * (n % 3)),
      [3, 1],
      shade(paint(176, 156, 130), 0.75 + 0.5 * k.rand()),
      'Renk',
      plain,
    )
  }
  // Steps of stone between the grass.
  for (let n = 0; n < 5; n++) {
    const u = -806 - 34 * n,
      v = 372 + 21 * n + 14 * (k.rand() - 0.5),
      r = 20 + 9 * k.rand()
    k.turn(
      'Köy sıvası',
      on(u, v),
      [
        [r, -12],
        [r * 0.96, 3],
        [0, 4.5],
      ],
      dye('Köy sıvası', shade(paint(150, 144, 128), 0.75 + 0.4 * k.rand())),
      { around: 6, oval: 0.62, fade: 1, dirt: 0.3 },
    )
  }
  // Dry grass lies there in tussocks as red as straw, green weeds come up between them.
  const HAY = [paint(182, 122, 82), paint(160, 102, 68), paint(198, 144, 98), paint(146, 112, 70)]
  for (let n = 0; n < 300; n++) {
    const u = -822 - 400 * k.rand(),
      v = -330 + 850 * k.rand(),
      tint = shade(HAY[Math.floor(4 * k.rand())], 0.72 + 0.4 * k.rand())
    // The road runs along there, and the steps climb through it.
    if (v > 505 + 0.48 * (u + 800) || Math.abs(v - (372 - 0.58 * (u + 806))) < 36) continue
    if (n % 9 === 0) {
      k.tuft(
        on(u, v, -3),
        60 + 30 * k.rand(),
        32 + 30 * k.rand(),
        CELLS.yaban,
        shade([150, 158, 90], 0.7 + 0.4 * k.rand()),
        2,
      )
      continue
    }
    // Broad blades that lean out from one foot, short ones over them.
    const r = 24 + 22 * k.rand(),
      turn = 6.28 * k.rand()
    for (let j = 0; j < 7; j++) {
      const q = turn + j * 2.4,
        [c, s] = [Math.cos(q), Math.sin(q)],
        reach = r * (0.45 + 0.75 * k.rand()),
        half = 3 + 4 * k.rand(),
        root = on(u + 7 * c, v + 7 * s, -4),
        tip = on(u + c * reach, v + s * reach, (j < 4 ? 5 : 16) + 17 * k.rand())
      k.face(
        'Renk',
        [plus(root, [-s, c, 0], half), plus(root, [s, -c, 0], half), tip],
        shade(tint, 0.72 + 0.5 * k.rand()),
        { out: [-0.5 * c - 0.3, 0.4 - 0.5 * s, 1], ...plain },
      )
    }
  }
  // A laurel grows where the slope meets the wall.
  for (let n = 0; n < 22; n++) {
    const q = 6.28 * k.rand(),
      r = 48 * Math.sqrt(k.rand()),
      [u, v] = [-848 + r * Math.cos(q), 468 + 0.8 * r * Math.sin(q)]
    k.tuft(
      on(u, v, n < 9 ? -6 : 38 + 78 * k.rand() * (1 - r / 90)),
      74 + 30 * k.rand(),
      76 + 26 * k.rand(),
      n % 3 ? CELLS.fındık : CELLS.kestane,
      shade([126, 150, 104], 0.6 + 0.5 * k.rand()),
      2,
    )
  }
  // Moss, ferns and weeds on the black wall before the hall, and stones at the foot of the right end.
  for (let n = 0; n < 17; n++) {
    const u = -350 + 540 * k.rand(),
      w = ground(u, 626)
    k.tuft(
      [u, 618, w + (-10 - w) * k.rand() * 0.5 - 5],
      38 + 24 * k.rand(),
      20 + 14 * k.rand(),
      n % 3 ? CELLS.sarmaşık : CELLS.yaban,
      shade([120, 142, 78], 0.75 + 0.4 * k.rand()),
      2,
    )
  }
  for (let n = 0; n < 19; n++) {
    const u = 200 + 23 * n,
      v = 462 + 14 * k.rand(),
      r = 13 + 8 * k.rand()
    k.turn(
      'Kuru taş',
      on(u, v, -6),
      [
        [r, 0],
        [r * 1.05, r * 0.6],
        [r * 0.7, r * 1.05],
        [0, r * 1.15],
      ],
      dye('Kuru taş', shade(paint(64, 62, 58), 0.7 + 0.5 * k.rand())),
      { around: 6, oval: 0.75, fade: 1 },
    )
  }
}
