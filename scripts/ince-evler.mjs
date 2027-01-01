// The houses along the road through İnce, each after the photos that show it: what it is built of,
// which wall has which windows, what was added later. Nobody photographed their rear sides, those are
// kept plain. The white one at the crossing has its own file. Places and heights: src/ince.ts.
import { mix, paint } from './avlu-sekil.mjs'
import { beyaz } from './ince-beyaz.mjs'
import {
  BOARD,
  BROWN,
  GREY,
  PALE,
  RAW,
  SLATE,
  blocks,
  cover,
  gables,
  gap,
  hollow,
  joints,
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
import { dye, shade } from './koy-sekil.mjs'

const CONCRETE = paint(166, 162, 152),
  // Brick that waits for its plaster, and the fields of sheet metal nailed over its windows.
  BRICKS = paint(196, 104, 70),
  TIN = paint(150, 154, 156),
  // A window someone closed with corrugated sheet metal.
  tin = (k, far, side, [s0, s1, w0, w1], tint = TIN) => {
    strip(k, side, [s0, s1], [w0, w1], 4, tint, 'Köy sacı', { dirt: 0.3 })
    if (!far)
      strip(k, side, [s0 - 4, s1 + 4], [w0 + (w1 - w0) * 0.5, w0 + (w1 - w0) * 0.5 + 7], 7, BOARD)
  },
  pipe = (k, side, s, [w0, w1], tint = PALE) => strip(k, side, [s - 4, s + 4], [w0, w1], 9, tint)

// White boards, dark frames, a terrace under a wooden roof, and a wall along the road.
function kapli(k, house, ground, far) {
  const [U, B, F, E] = [360, -600, 300, 272],
    TOP = 548,
    WALL = paint(232, 232, 234),
    STONE = paint(150, 146, 136),
    WOOD = paint(146, 92, 58),
    body = four(k, [-U, U, B, F]),
    frame = (side, o, options = {}) => {
      const [a, b, c, d] = o
      strip(k, side, [a - 16, a], [c - 14, d + 16], 5, SLATE)
      strip(k, side, [b, b + 16], [c - 14, d + 16], 5, SLATE)
      strip(k, side, [a, b], [d, d + 16], 5, SLATE)
      pane(k, far, side, o, { frame: BROWN, wall: WALL, ...options })
    },
    sides = {
      right: [
        [gap(297, E + 78, 142, 142)],
        [gap(523, E + 64, 70, 160), { halves: 1 }],
        [gap(220, 4, 150, 212), { sill: false }],
      ],
      front: [
        [gap(160, E + 60, 130, 160)],
        [gap(470, E + 40, 260, 180), { halves: 4 }],
        [gap(180, 4, 150, 212), { sill: false }],
        [gap(520, 60, 150, 150)],
      ],
      left: [[gap(250, E + 78, 140, 140)], [gap(620, E + 78, 140, 140)], [gap(460, 80, 140, 130)]],
      back: [[gap(200, E + 78, 140, 140)], [gap(520, E + 90, 70, 110), { halves: 1 }]],
    }
  for (const [name, side] of Object.entries(body)) {
    const list = sides[name]
    skin(k, far, side, [-20, TOP], 'Köy sıvası', WALL, { open: list.map(([o]) => o), wear: 0 })
    for (const [o, options] of list) frame(side, o, options)
    if (far) continue
    // The joints of the boards, and the dark boards on the corners.
    joints(
      k,
      side,
      [14, TOP],
      list.map(([o]) => o),
      shade(WALL, 0.68),
    )
    strip(k, side, [0, 20], [-20, TOP], 4, SLATE)
    strip(k, side, [side.long - 20, side.long], [-20, TOP], 4, SLATE)
  }
  pipe(k, body.right, 42, [290, TOP])
  cover(k, far, [-U - 70, U + 70], [B - 70, F + 70], TOP, 0.2, {
    tint: paint(112, 40, 44),
    wood: paint(104, 50, 40),
    gutter: PALE,
  })
  solar(k, far, [60, -130, TOP + 74], { tanks: 2, tubes: true })
  stack(k, far, [-210, 40], [TOP + 20, TOP + 130], 20, SLATE, 'Köy sıvası')

  // The yard on its wall, and the terrace with its floor of stone.
  const [low, yard] = [-460, -20],
    fill = four(k, [-400, 850, -820, 690])
  for (const name of ['front', 'left', 'back'])
    skin(k, far, fill[name], [low, yard], 'Kuru taş', paint(150, 146, 136), { ground })
  k.face(
    'Köy sıvası',
    [
      [-400, -820, yard],
      [1000, -820, yard],
      [865, 690, yard],
      [-400, 690, yard],
    ],
    dye('Köy sıvası', shade(CONCRETE, 0.9)),
    { out: [0, 0, 1], fade: 1, dirt: 0.6 },
  )
  k.box('Köy taşı', [-U, 560], [F, 622], [yard, 0], dye('Köy taşı', STONE), { skip: 'e', fade: 1 })
  k.box('Köy taşı', [U, 560], [-80, F], [yard, 0], dye('Köy taşı', STONE), { skip: 'e', fade: 1 })
  // Its roof runs around the corner.
  const [hi, lo, out, side] = [286, 236, 592, 654],
    apron = (pts, way, grain) => {
      const put = far ? k.face.bind(k) : k.patches.bind(k)
      put('Köy sacı', pts, dye('Köy sacı', paint(112, 40, 44)), { out: way, grain, fade: 1, dirt: 0.1 })
      k.face(
        'Köy tahtası',
        pts.map(([x, y, z]) => [x, y, z - 8]),
        dye('Köy tahtası', WOOD),
        { out: [0, 0, -1], grain, dim: 2, fade: 1 },
      )
    }
  apron(
    [
      [U, -90, hi],
      [U, F, hi],
      [out, side, lo],
      [out, -90, lo],
    ],
    [0.1, 0, 1],
    [0, 1, 0],
  )
  apron(
    [
      [U, F, hi],
      [-U - 20, F, hi],
      [-U - 20, side, lo],
      [out, side, lo],
    ],
    [0, 0.1, 1],
    [1, 0, 0],
  )
  const edge = (p, q) => k.bar(p, q, [7, 6], PALE, 'Renk', { fade: 1 })
  edge([out + 3, -90, lo - 4], [out + 3, side + 3, lo - 4])
  edge([out + 3, side + 3, lo - 4], [-U - 20, side + 3, lo - 4])
  const poles = [
    [545, 608],
    [545, 400],
    [545, 190],
    [545, -40],
    [200, 608],
    [-130, 608],
    [-345, 608],
  ]
  for (const p of poles) post(k, p, [0, lo - 10], 6, shade(WOOD, 1.02))
  if (!far) {
    const X = (p, q) =>
      k.railing(p, q, [6, 92], shade(WOOD, 1.05), { cross: true, material: 'Renk', half: 2 })
    X(poles[0], poles[1])
    X(poles[1], poles[2])
    X(poles[2], poles[3])
    X(poles[4], poles[0])
    X(poles[5], poles[4])
    X(poles[6], poles[5])
  }
  // The stone entrance with its own small roof.
  const box = [U, 560, -350, -80],
    hall = four(k, box),
    mid = (box[2] + box[3]) / 2,
    door = gap(128, 0, 104, 218)
  for (const name of ['front', 'right', 'back'])
    skin(k, far, hall[name], [yard, 262], 'Köy taşı', STONE, { wear: 0.05 })
  for (const s of [0, hall.right.long - 20]) strip(k, hall.right, [s, s + 20], [0, 262], 4, SLATE)
  strip(k, hall.front, [hall.front.long - 20, hall.front.long], [0, 262], 4, SLATE)
  leaf(k, far, hall.right, [door[0] - 18, door[1] + 18, 0, 236], SLATE, SLATE)
  leaf(k, far, hall.right, [door[0], door[1], 2, 218], paint(74, 48, 42), paint(44, 34, 34))
  cover(k, far, [U - 30, 640], [mid - 190, mid + 190], 262, 0.4, {
    tint: paint(112, 40, 44),
    hip: false,
    across: false,
    wood: paint(92, 48, 42),
    gutter: undefined,
  })
  gables(k, far, [U, 600], [mid - 176, mid + 176], 254, 0.4, 'Köy tahtası', paint(92, 48, 42))
  if (!far) {
    // Iron scrolls before the glass of the door, a wooden box for letters beside it.
    for (let n = 0; n < 5; n++)
      strip(
        k,
        hall.right,
        [door[0] + 16 + n * 17, door[0] + 18 + n * 17],
        [96, 204],
        7,
        paint(24, 24, 26),
      )
    strip(k, hall.right, [204, 244], [150, 190], 9, paint(206, 150, 92))
  }
  // The white wall along the road. Its plaster comes off, its top goes up in steps.
  const line = k.side([866, 700], [1010, -900], [1, 0]),
    gate = [1160, 1270],
    top = (s) =>
      s < 130
        ? -70 + 26 * (s / 130) ** 2
        : s < 560
          ? -44
          : s < 700
            ? 6
            : s < 900
              ? 22 + (s % 90 > 45 ? 12 : 0)
              : 44,
    white = paint(226, 224, 232),
    n = far ? 8 : 40
  for (let j = 0; j < n; j++) {
    const [a, b] = [(line.long * j) / n, (line.long * (j + 1)) / n],
      m = (a + b) / 2
    if (m > gate[0] && m < gate[1]) continue
    const h = m > gate[1] ? 30 : top(m),
      foot = Math.min(-60, ground(...line.at(m, 0, 0).slice(0, 2)) - 40)
    k.slat(line, [a, b], [foot, h], [-16, 0], dye('Köy sıvası', white), 'Köy sıvası', {
      fade: 1,
      dirt: (p) => (p[2] < h - 60 ? 0.35 : 0.12),
    })
    if (far || j < 12) continue
    // Where the plaster fell off one sees the grey below.
    for (let q = 0; q < 4; q++) {
      const [s, w, r] = [a + (b - a) * k.rand(), h - 10 - 84 * k.rand(), 2 + 9 * k.rand() ** 2],
        turn = k.rand() * 6
      if (w < foot + 60) continue
      k.face(
        'Renk',
        Array.from({ length: 7 }, (_, i) => {
          const c = turn + (i / 7) * 2 * Math.PI,
            d = r * (0.6 + 0.6 * k.rand())
          return line.at(s + 1.5 * d * Math.cos(c), Math.min(h - 1, w + d * Math.sin(c)), 0.6)
        }),
        shade(paint(168, 160, 146), 0.85 + 0.25 * k.rand()),
        { out: line.n, fade: 1 },
      )
    }
  }
  for (const s of [gate[0] - 24, gate[1]])
    k.slat(line, [s, s + 24], [-160, 82], [-20, 4], dye('Köy sıvası', white), 'Köy sıvası', { fade: 1 })
  if (far) return
  // An iron gate below a bow with dry vine on it.
  const black = paint(34, 44, 56),
    [g0, g1] = gate,
    bow = (t) => [g0 + (g1 - g0) * t, 176 + 52 * Math.sin(Math.PI * t)]
  for (const s of [g0 + 3, g1 - 3]) k.bar(line.at(s, -80, -6), line.at(s, 178, -6), 2.6, black, 'Renk')
  for (let j = 0; j < 8; j++) {
    const [a, b] = [bow(j / 8), bow((j + 1) / 8)]
    for (const o of [-16, 8]) k.bar(line.at(...a, o), line.at(...b, o), 1.8, black, 'Renk')
    k.bar(line.at(...a, -16), line.at(...a, 8), 1.4, black, 'Renk')
  }
  for (const w of [-50, 20, 76])
    k.bar(line.at(g0 + 4, w, -6), line.at(g1 - 4, w, -6), 1.8, black, 'Renk')
  for (let s = g0 + 12; s < g1 - 6; s += 11)
    k.bar(
      line.at(s, -62, -6),
      line.at(s, 84 + 34 * Math.sin((Math.PI * (s - g0)) / (g1 - g0)), -6),
      1,
      black,
      'Renk',
    )
  const dry = paint(104, 84, 66)
  for (let j = 0; j < 70; j++) {
    const t = k.rand(),
      [s, w] = bow(t),
      q = k.rand() * 6.3,
      long = 24 + 50 * k.rand()
    k.bar(
      line.at(s, w, -4),
      line.at(
        s + long * Math.cos(q),
        w + 0.7 * long * Math.abs(Math.sin(q)),
        -4 + long * 0.7 * Math.sin(q * 2),
      ),
      0.7,
      dry,
      'Renk',
    )
  }
  for (const s of [g0 - 8, g1 + 10])
    for (let j = 0; j < 3; j++)
      k.bar(line.at(s + 5 * j, -110, 8), line.at(s + 12 * (k.rand() - 0.5), 190, 2), 1.4, dry, 'Renk')
}

// The old house: timber gone grey and brown on a low wall, and a white room added in front.
function eski(k, house, ground, far) {
  const [U, V] = house.half,
    TOP = 470,
    OLD = paint(136, 134, 134),
    EARTH = paint(112, 78, 54),
    LOW = paint(150, 148, 144),
    sides = four(k, [-U, U, -V, V])
  // The side toward the crossing: grey boards, four white windows and a row of small ones above.
  const wins = [
      ...[112, 300, 486, 672].map((s) => gap(s, 176, 96, 138)),
      ...[112, 300, 486, 672].map((s) => gap(s, 378, 112, 44)),
    ],
    white = { frame: PALE, wall: OLD, lit: false }
  skin(k, far, sides.right, [-330, 118], 'Köy sıvası', LOW, { ground, wear: 0.5 })
  skin(k, far, sides.right, [118, TOP], 'Köy tahtası', OLD, { open: wins, wear: 0.3 })
  wins.forEach((o, n) => pane(k, far, sides.right, o, { ...white, cross: n < 4 ? 1 : 0 }))
  // Upright boards someone nailed over the door to the stable.
  for (let s = 440, n = 0; s < 590; s += 15, n++)
    strip(
      k,
      sides.right,
      [s, s + 14],
      [-120, 168 + 12 * k.rand()],
      4,
      shade(paint(176, 164, 144), 0.82 + 0.3 * k.rand()),
    )
  const stable = gap(190, -70, 92, 84)
  hollow(k, far, sides.right, stable, LOW)
  // The long side with the brown corner, the open hall in the middle and the white room.
  const f = sides.front,
    [hall, brown] = [
      [462, 640],
      [640, 2 * U],
    ],
    shutters = [gap(742, 150, 92, 168), gap(930, 150, 92, 168)]
  skin(k, far, f, [-330, 6], 'Kuru taş', paint(128, 124, 116), { ground })
  const part = k.side(f.at(brown[0], 0).slice(0, 2), f.at(brown[1], 0).slice(0, 2), [0, 1])
  skin(k, far, part, [6, 372], 'Köy tahtası', EARTH, { wear: 0.2 })
  skin(k, far, f, [372, TOP], 'Köy tahtası', shade(EARTH, 0.72), { wear: 0.4 })
  for (const o of shutters) {
    strip(k, f, [o[0] - 7, o[1] + 7], [o[2] - 7, o[3] + 7], 4, shade(EARTH, 0.7))
    strip(k, f, [o[0], (o[0] + o[1]) / 2 - 1], [o[2], o[3]], 7, shade(EARTH, 1.25), 'Köy tahtası')
    strip(k, f, [(o[0] + o[1]) / 2 + 1, o[1]], [o[2], o[3]], 7, shade(EARTH, 1.15), 'Köy tahtası')
  }
  hollow(k, far, f, [hall[0], hall[1], 6, 372], shade(EARTH, 0.8))
  if (!far) {
    k.bar(
      f.at(hall[0] - 20, 330, 14),
      f.at(hall[1] + 30, 366, 14),
      [8, 11],
      shade(OLD, 0.75),
      'Köy tahtası',
    )
    leaf(k, far, { ...f, at: (s, w, o) => f.at(s, w, o - 23) }, gap(560, 6, 92, 200), paint(96, 46, 34))
    for (const s of [0, 210, brown[0], 2 * U - 14])
      strip(k, f, [s, s + 14], [s < hall[0] ? 262 : 6, TOP], 6, shade(EARTH, 0.55))
  }
  for (const name of ['left', 'back']) {
    skin(k, far, sides[name], [-330, 40], 'Kuru taş', paint(128, 124, 116), { ground })
    const open = [0.25, 0.7].map((s) => gap(sides[name].long * s, 170, 96, 130))
    skin(k, far, sides[name], [40, TOP], 'Köy tahtası', shade(OLD, 0.9), { open, wear: 0.4 })
    for (const o of open) pane(k, far, sides[name], o, { ...white, cross: 1 })
  }
  // The white room with its flat slab.
  const room = four(k, [-U, -62, V, 540]),
    CREAM = paint(236, 232, 218),
    o = gap(150, 62, 172, 136)
  skin(k, far, room.front, [-320, 246], 'Köy sıvası', CREAM, { ground, open: [o], wear: 0.05 })
  pane(k, far, room.front, o, {
    frame: paint(64, 48, 42),
    wall: CREAM,
    halves: 2,
    cross: 1,
    lit: false,
  })
  const way = gap(74, 0, 86, 204)
  for (const name of ['left', 'right'])
    skin(k, far, room[name], [-320, 246], 'Köy sıvası', CREAM, { ground, wear: 0.1 })
  leaf(k, far, room.right, way, paint(70, 46, 38))
  k.box('Köy sıvası', [-U - 24, -40], [V, 584], [246, 260], dye('Köy sıvası', CREAM), { fade: 1 })
  strip(k, room.front, [395, 407], [176, 190], 1.5, paint(44, 82, 160))
  // Low and wide lies the roof of dark tiles over all of it.
  cover(k, far, [-U - 120, U + 110], [-V - 100, V + 118], TOP, 0.2, {
    tiles: 'Köy kiremidi',
    tint: paint(92, 84, 80),
    wood: paint(150, 142, 130),
    gutter: paint(226, 222, 212),
    moss: 0.5,
  })
  stack(k, far, [-120, -40], [TOP + 40, TOP + 150], 18, SLATE, 'Köy sıvası')
  k.dish([-U + 8, V + 150, 236], 1.2)
}

// Red brick on two levels, and stairs of concrete outside that lead up to the door.
function tugla(k, house, ground, far) {
  const near = [-400, 595, -890, -300],
    wide = [-595, 595, -300, 890],
    TOP = 274,
    ROOF = paint(170, 30, 42),
    wall = (side, span, tint = BRICKS, open = []) =>
      skin(k, far, side, span, 'Köy tuğlası', tint, { ground, open, wear: 0.05, splash: 0.3 }),
    band = (side, s = [0, side.long]) => strip(k, side, s, [-34, -4], 3, CONCRETE, 'Köy sıvası')
  const a = four(k, near),
    b = four(k, wide)
  const grey = { frame: paint(196, 196, 192), wall: BRICKS },
    lone = gap(200, 70, 130, 130)
  // What looks at the crossing: one big window closed with sheet metal.
  for (const side of [a.back, a.left, a.right]) {
    wall(side, [-900, TOP], BRICKS, side === a.right ? [lone] : [])
    band(side)
    strip(k, side, [0, side.long], [TOP - 24, TOP], 3, CONCRETE, 'Köy sıvası')
  }
  tin(k, far, a.back, gap(470, 62, 300, 168))
  tin(k, far, a.left, gap(220, 66, 110, 160), paint(128, 136, 136))
  pane(k, far, a.right, lone, grey)
  const rows = row(wide[3] - wide[2], 4, 70, 130, 130, [0.28, 1]),
    lower = row(wide[3] - wide[2], 4, -236, 120, 120, [0.24, 1])
  wall(b.left, [-900, -4], BRICKS, lower)
  wall(b.left, [-4, TOP], BRICKS, [[24, 290, 96, 250], ...rows])
  for (const o of rows) pane(k, far, b.left, o, { ...grey, frame: PALE })
  for (const o of lower) pane(k, far, b.left, o, { ...grey, lit: false })
  band(b.left)
  // The landing behind red panels, closed with old boards toward the back.
  hollow(k, far, b.left, [24, 290, 96, 250], BRICKS)
  strip(k, b.left, [-4, 300], [0, 96], 9, paint(190, 34, 42))
  if (!far) {
    for (const s of [96, 196]) strip(k, b.left, [s, s + 4], [2, 94], 10, shade(paint(190, 34, 42), 0.7))
    strip(k, b.left, [24, 110], [96, 250], 4, paint(126, 110, 92), 'Köy tahtası')
  }
  for (const side of [b.front, b.right]) {
    const o = row(side.long, 4, 70, 130, 130)
    wall(side, [-1000, TOP], BRICKS, o)
    for (const w of o) pane(k, far, side, w, grey)
    band(side)
  }
  // Between the two parts the door stands at the end of the stairs.
  const step = k.side([-400, -300], [-595, -300], [0, -1])
  wall(step, [-900, TOP])
  leaf(k, far, step, gap(112, 0, 96, 210), paint(140, 62, 44), paint(92, 44, 34))
  const n = far ? 3 : 13,
    foot = ground(-500, -800),
    high = 0 - foot
  for (let j = 0; j < n; j++) {
    const v0 = -790 + (390 * j) / n
    k.box(
      'Köy sıvası',
      [-588, -462],
      [v0, -300],
      [foot + (high * j) / n - (j ? 0 : 60), foot + (high * (j + 1)) / n],
      dye('Köy sıvası', shade(CONCRETE, 0.92)),
      {
        skip: 'e',
        fade: 1,
        dirt: 0.5,
      },
    )
  }
  for (const side of [a.back, b.left]) for (const s of [6, side.long - 6]) pipe(k, side, s, [-300, TOP])
  cover(k, far, [-660, 660], [-380, 955], TOP, 0.3, { tint: ROOF, gutter: PALE, wood: PALE })
  cover(k, far, [-466, 660], [-956, 60], TOP, 0.3, { tint: ROOF, gutter: PALE, wood: PALE })
  solar(k, far, [110, -560, TOP + 142], { lift: 1.15 })
  stack(k, far, [-380, -20], [TOP + 40, TOP + 190], 17, PALE, 'Köy sıvası')
  if (!far) {
    // Poles and sticks lean in the corner beside the stairs.
    for (let j = 0; j < 12; j++)
      k.bar(
        [-412 - 30 * k.rand(), -610 + 22 * j, foot - 10],
        [-404, -600 + 20 * j, foot + 120 + 90 * k.rand()],
        2,
        shade(BOARD, 0.55 + 0.4 * k.rand()),
        'Renk',
      )
  }
}

// White, low, with its gable toward the crossing, and a blue shed on the side of the road.
function alcak(k, house, ground, far) {
  const [U, V] = house.half,
    WALL = paint(236, 236, 234),
    main = [-U + 250, U, -V, V],
    TOP = 486,
    o = { frame: paint(232, 232, 228) }
  storey(
    k,
    far,
    main,
    [-420, TOP],
    'Köy sıvası',
    WALL,
    {
      back: {
        windows: [
          [gap(300, 330, 110, 90), o],
          [gap(620, 330, 110, 90), o],
        ],
      },
      left: { windows: row(2 * V, 4, 320, 120, 120).map((w) => [w, o]) },
      front: {
        windows: [...row(U * 2 - 250, 3, 300, 130, 130), ...row(U * 2 - 250, 3, -60, 130, 130)].map(
          (w) => [w, o],
        ),
      },
      right: { windows: row(2 * V, 4, 300, 120, 120).map((w) => [w, o]) },
    },
    { ground, wear: 0.05 },
  )
  cover(k, far, [main[0] - 60, U + 60], [-V - 60, V + 60], TOP, 0.46, {
    tint: paint(168, 34, 44),
    hip: false,
    across: true,
    gutter: PALE,
    wood: PALE,
  })
  gables(k, far, [main[0], U], [-V, V], TOP, 0.46, 'Köy sıvası', WALL, { across: true })
  const BLUE = paint(52, 104, 160),
    shed = four(k, [-U, main[0], -V + 60, 260])
  for (const name of ['left', 'front', 'back'])
    skin(k, far, shed[name], [-300, 380], 'Köy sıvası', BLUE, { ground, wear: 0.15 })
  leaf(k, far, shed.left, gap(560, 120, 110, 200), paint(214, 214, 210))
  lean(k, far, k.side([main[0], -V + 30], [main[0], 290], [-1, 0]), [0, 940], [0, 300], [470, 372], {
    tint: paint(168, 34, 44),
  })
}

// Two floors in grey and dusty pink between white corner stones, below a red roof.
function pembe(k, house, ground, far) {
  const [U, V] = house.half,
    PINK = paint(196, 176, 170),
    ASH = paint(160, 158, 158),
    [E, TOP] = [284, 566],
    side = { frame: PALE },
    quoin = (s, at) => {
      if (far) return strip(k, s, [at, at + 22], [0, TOP], 4, PALE)
      for (let w = 0, n = 0; w < TOP - 4; w += 25, n++)
        strip(k, s, [at - (n % 2 ? 0 : 4), at + 22 + (n % 2 ? 0 : 4)], [w, w + 23], 4, PALE)
    }
  // The middle of the side toward the crossing stands out a little.
  const all = storey(
    k,
    far,
    [-U, U, -V + 70, V],
    [-620, TOP],
    'Köy sıvası',
    ASH,
    {
      back: { skip: false },
      left: {
        windows: [...row(2 * V - 70, 3, 92, 130, 130), ...row(2 * V - 70, 3, E + 86, 130, 130)].map(
          (w) => [w, side],
        ),
      },
      right: {
        windows: [...row(2 * V - 70, 3, 92, 130, 130), ...row(2 * V - 70, 3, E + 86, 130, 130)].map(
          (w) => [w, side],
        ),
      },
      front: {
        windows: [...row(2 * U, 4, 92, 130, 130), ...row(2 * U, 4, E + 86, 130, 130)].map((w) => [
          w,
          side,
        ]),
      },
    },
    { ground },
  )
  const mid = four(k, [-90, 300, -V, -V + 70]),
    glass = gap(150, 20, 190, 190)
  for (const name of ['back', 'left', 'right'])
    skin(k, far, mid[name], [-300, TOP], 'Köy sıvası', PINK, {
      ground,
      open: name === 'back' ? [glass, gap(100, E + 130, 76, 84)] : [],
    })
  pane(k, far, mid.back, glass, { ...side, halves: 4, wall: PINK, sill: false })
  pane(k, far, mid.back, gap(100, E + 130, 76, 84), { ...side, halves: 1, wall: PINK })
  for (const s of [0, mid.back.long - 22]) quoin(mid.back, s)
  for (const name of ['back', 'left', 'right', 'front'])
    for (const s of [0, all[name].long - 22]) quoin(all[name], s)
  strip(k, mid.back, [0, mid.back.long], [E - 12, E + 8], 5, PALE)
  cover(k, far, [-U - 70, U + 70], [-V - 10, V + 70], TOP, 0.42, {
    tint: paint(172, 34, 46),
    gutter: PALE,
    wood: PALE,
  })
  solar(k, far, [110, -V + 250, TOP + 96], { wide: 230, lift: 1.1 })
  stack(k, far, [U - 90, 60], [TOP + 40, TOP + 250], 20, SLATE, 'Köy sıvası')
  stack(k, far, [-U + 60, -60], [TOP + 20, TOP + 200], 18, SLATE, 'Köy sıvası')
  // The red shed beside it.
  const shed = [-960, -640, -560, -260],
    low = Math.min(ground(-800, -560), ground(-800, -260)) - 40,
    top = low + 300
  for (const s of Object.values(four(k, shed)))
    skin(k, far, s, [low, top], 'Köy sacı', paint(160, 34, 44), { wear: 0.1 })
  cover(k, far, [-990, -610], [-590, -230], top, 0.5, {
    tint: paint(168, 34, 46),
    hip: false,
    across: false,
  })
  gables(k, far, [-960, -640], [-560, -260], top, 0.5, 'Köy sacı', paint(160, 34, 44))
}

// The small brick house in the tea: a flat slab for a roof, and a shed under red sheets beside it.
function caylik(k, house, ground, far) {
  const [U, V] = house.half,
    DUSK = paint(176, 100, 70),
    SLAB = paint(122, 116, 104),
    o = { frame: PALE, wall: DUSK },
    sides = four(k, [-U, U, -V, V]),
    wins = {
      front: [gap(330, 92, 180, 128)],
      left: [],
      right: [gap(240, 92, 150, 120), gap(560, 92, 150, 120)],
      back: [],
    }
  for (const [name, side] of Object.entries(sides)) {
    skin(k, far, side, [-90, 250], 'Köy tuğlası', DUSK, { ground, open: wins[name], wear: 0.1 })
    for (const w of wins[name]) pane(k, far, side, w, { ...o, halves: 2, cross: 1, lit: false })
  }
  leaf(k, far, sides.left, gap(70, -4, 96, 204), paint(44, 40, 38), paint(150, 142, 128))
  // The slab hangs far out, with moss on its edge.
  k.box('Köy sıvası', [-U - 92, U + 70], [-V - 30, V + 92], [250, 276], dye('Köy sıvası', SLAB), {
    fade: 1,
    dirt: 0.85,
  })
  if (!far)
    for (const [u, v] of [
      [-U - 70, V + 60],
      [-U - 40, V + 70],
    ])
      k.box('Köy tuğlası', [u - 30, u + 30], [v - 12, v + 12], [276, 288], dye('Köy tuğlası', RAW), {
        skip: 'e',
        fade: 1,
        dirt: 0.6,
      })
  stack(k, far, [-U + 130, -V + 130], [276, 400], 24, RAW)
  // The shed: a red roof that falls toward the road, blue sheets for walls.
  const [s0, s1] = [-800, -V],
    BLUE = paint(38, 112, 176),
    shed = four(k, [-U, 260, s0, s1])
  for (const name of ['left', 'back', 'right']) {
    const side = shed[name]
    skin(k, far, side, [-90, 176], 'Köy sıvası', BLUE, { ground, wear: 0.1 })
    if (far) continue
    // Folds of the sheet, and the slats that hold it.
    for (let s = 12; s < side.long - 8; s += 26 + 22 * k.rand())
      strip(k, side, [s, s + 3], [6, 172], 2.4, shade(BLUE, k.rand() < 0.5 ? 0.66 : 1.25))
    for (const w of [70, 168]) strip(k, side, [0, side.long], [w, w + 6], 4, shade(BOARD, 0.7))
    for (const s of [0, side.long - 9]) strip(k, side, [s, s + 9], [-20, 200], 4, paint(206, 204, 196))
  }
  const [lo, hi] = [186, 262],
    roof = [
      [-U - 78, s0 - 50, lo],
      [-U - 78, s1 + 4, lo],
      [300, s1 + 4, hi],
      [300, s0 - 50, hi],
    ],
    put = far ? k.face.bind(k) : k.patches.bind(k)
  put('Köy sacı', roof, dye('Köy sacı', paint(206, 54, 50)), {
    out: [-0.1, 0, 1],
    grain: [0, 1, 0],
    fade: 1,
    dirt: 0.15,
  })
  k.face(
    'Renk',
    roof.map(([x, y, z]) => [x, y, z - 5]),
    shade(BOARD, 0.5),
    { out: [0, 0, -1], fade: 1 },
  )
  if (far) return
  for (let v = s0 - 40; v < s1; v += 92)
    k.bar([-U - 74, v, lo - 10], [296, v, hi - 10], [3, 4], shade(BOARD, 0.8), 'Renk', { fade: 1 })
  // Branches for the stove lie before the wall.
  for (let n = 0; n < 34; n++) {
    const [u, v, q] = [-U + 60 + 150 * k.rand(), V + 14 + 46 * k.rand(), k.rand() * 0.9 - 0.45],
      w = ground(u, v) + 4 + 26 * k.rand()
    k.bar(
      [u - 50 * Math.cos(q), v - 50 * Math.sin(q), w],
      [u + 50 * Math.cos(q), v + 50 * Math.sin(q), w + 6 * k.rand()],
      1.5,
      shade(BOARD, 0.5 + 0.4 * k.rand()),
      'Renk',
    )
  }
}

// Cream stone under a red roof, white columns before the door, where the road reaches the top.
function tasli(k, house, ground, far) {
  const [U, V] = house.half,
    STONE = paint(236, 222, 190),
    TOP = 296,
    sides = four(k, [-U, U, -V, V]),
    o = { frame: PALE, wall: STONE, lit: false },
    wins = {
      left: [gap(110, 86, 120, 130), gap(790, 86, 140, 130)],
      back: row(2 * U, 4, 86, 130, 130),
      right: row(2 * V, 3, 86, 130, 130),
      front: row(2 * U, 4, 86, 130, 130),
    },
    porch = [230, 660, 0, 226]
  for (const [name, side] of Object.entries(sides)) {
    skin(k, far, side, [-330, 0], 'Kuru taş', paint(158, 150, 136), { ground })
    const open = [...wins[name], ...(name === 'left' ? [porch] : [])]
    skin(k, far, side, [0, TOP], 'Köy sıvası', STONE, { open, wear: 0.1, splash: 0.2 })
    if (!far) joints(k, side, [24, TOP], open, shade(STONE, 0.74), { edge: 2, wide: 52 })
    for (const w of wins[name]) pane(k, far, side, w, o)
    strip(k, side, [0, side.long], [-4, 6], 5, PALE)
    strip(k, side, [0, side.long], [236, 250], 5, PALE)
  }
  // The porch is a niche with a white door and columns.
  const left = sides.left,
    deep = { ...left, at: (s, w, q) => left.at(s, w, q - 23) }
  hollow(k, far, left, porch, PALE)
  if (!far) {
    strip(k, deep, [porch[0], porch[1]], [0, 226], 1.5, paint(214, 214, 210))
    leaf(k, far, deep, gap(430, 0, 110, 208), PALE, paint(190, 190, 186))
    pane(k, true, deep, gap(600, 80, 70, 110), o)
    for (const s of [porch[0] + 4, 352, 508, porch[1] - 16]) {
      strip(k, left, [s, s + 14], [0, 226], 9, PALE)
      strip(k, left, [s - 3, s + 17], [214, 226], 12, PALE)
      strip(k, left, [s - 3, s + 17], [0, 10], 12, PALE)
    }
  }
  cover(k, far, [-U - 84, U + 70], [-V - 76, V + 70], TOP, 0.3, {
    tint: paint(170, 34, 46),
    gutter: PALE,
    wood: PALE,
  })
}

// Three floors that wait for windows: brick, brick, and a pale one on top. Nobody lives there yet.
function kaba(k, house, ground, far) {
  const [U, V] = house.half,
    LINES = [-700, 36, 312, 566],
    CHALK = paint(224, 214, 192),
    at = [0.105, 0.29, 0.5, 0.74],
    plastic = [paint(178, 182, 184), paint(150, 142, 128), paint(206, 206, 200)],
    all = four(k, [-U, U, -V, V])
  for (const [name, side] of Object.entries(all)) {
    const faces = name === 'left' || name === 'right',
      long = side.long,
      spots = faces ? at : [0.18, 0.5, 0.82],
      end = name === 'left' ? [[long * 0.87, long - 14, 0, 0]] : []
    for (const f of [1, 2, 3]) {
      const [w0, w1] = [LINES[f - 1], LINES[f]],
        floor = f === 1 ? 36 - 262 : w0,
        holes = spots.map((s, n) =>
          f === 1
            ? gap(
                long * s,
                floor + 78 - (n === 1 && faces ? 50 : 0),
                n === 1 && faces ? 250 : 116,
                n === 1 && faces ? 160 : 116,
              )
            : gap(long * s, floor + 92, 124, f === 3 ? 104 : 118),
        ),
        bay = f === 1 ? [] : end.map(([a, b]) => [a, b, floor + 20, w1 - 24])
      skin(
        k,
        far,
        side,
        [w0, w1],
        f === 3 ? 'Köy sıvası' : 'Köy tuğlası',
        f === 3 ? CHALK : paint(208, 118, 82),
        { open: [...holes, ...bay], ground, wear: 0.05, splash: 0.35 },
      )
      for (const o of holes)
        if (f === 1) {
          strip(k, side, [o[0], o[1]], [o[2], o[3]], 1, plastic[Math.floor(k.rand() * 3)])
          if (!far)
            for (const t of [0, 0.5, 1])
              strip(
                k,
                side,
                [o[0] + (o[1] - o[0]) * t - 4, o[0] + (o[1] - o[0]) * t + 4],
                [o[2], o[3]],
                3,
                shade(BOARD, 0.8),
              )
        } else hollow(k, far, side, o, f === 3 ? CHALK : BRICKS)
      for (const o of bay) {
        hollow(k, far, side, o, CONCRETE)
        if (!far)
          rail(
            k,
            far,
            side.at(o[0] + 4, 0, 1).slice(0, 2),
            side.at(o[1] - 4, 0, 1).slice(0, 2),
            [o[2], o[2] + 88],
            paint(70, 70, 74),
          )
      }
      // The floors of concrete show between the bricks, and the columns on the corners.
      strip(k, side, [0, long], [w1 - 20, w1], 2, shade(CONCRETE, 1.1), 'Köy sıvası')
      if (!far)
        for (const s of [0, long * 0.4, long * 0.62, long * 0.86, long - 26])
          strip(
            k,
            side,
            [s, s + 26],
            [Math.max(w0, -420), w1],
            1.6,
            f === 3 ? CHALK : shade(CONCRETE, 1.05),
            'Köy sıvası',
          )
    }
  }
  cover(k, far, [-U - 60, U + 60], [-V - 60, V + 60], 566, 0.1, {
    tint: paint(112, 44, 62),
    wood: shade(CONCRETE, 0.9),
    gutter: undefined,
  })
  solar(k, far, [-180, -60, 566 + 40], { tanks: 2, wide: 170 })
  stack(k, far, [-60, 330], [566, 690], 20, RAW)
}

// Grey plaster, a gable with a strip of windows in it, a red roof.
function gri(k, house, ground, far) {
  const [U, V] = house.half,
    ASH = paint(158, 166, 172),
    TOP = 812,
    o = { frame: PALE, wall: ASH },
    left = [
      ...[-180, 96, 370, 640].flatMap((w) => [gap(1120, w + 20, 130, 130), gap(820, w + 40, 76, 76)]),
      gap(700, TOP + 70, 250, 92),
    ],
    sides = {
      left: { windows: left.slice(0, -1).map((w) => [w, { ...o, halves: w[1] - w[0] > 100 ? 2 : 1 }]) },
      right: {
        windows: [96, 370, 640].flatMap((w) => row(2 * V, 4, w + 20, 130, 130)).map((w) => [w, o]),
      },
      back: {
        windows: [96, 370, 640].flatMap((w) => row(2 * U, 4, w + 20, 130, 130)).map((w) => [w, o]),
      },
      front: {
        windows: [-180, 96, 370, 640]
          .flatMap((w) => row(2 * U, 4, w + 20, 130, 130))
          .map((w) => [w, o]),
      },
    },
    all = storey(k, far, [-U, U, -V, V], [-700, TOP], 'Köy sıvası', ASH, sides, { ground, wear: 0.08 })
  cover(k, far, [-U - 60, U + 60], [-V - 60, V + 60], TOP, 0.36, {
    tint: paint(166, 34, 46),
    hip: false,
    across: false,
    gutter: PALE,
    wood: PALE,
  })
  gables(k, far, [-U, U], [-V, V], TOP, 0.36, 'Köy sıvası', ASH)
  const strip2 = left.at(-1)
  strip(k, all.left, [strip2[0] - 7, strip2[1] + 7], [strip2[2] - 7, strip2[3] + 7], 2, PALE)
  pane(k, true, all.left, strip2, o)
  // Balconies in their niches at both ends, one end of brick.
  for (const w of [96, 370, 640]) {
    const a = [30, 250, w, w + 236],
      b = [2 * V - 200, 2 * V - 30, w, w + 236]
    hollow(k, far, all.left, a, ASH)
    hollow(k, far, all.left, b, BRICKS)
    for (const n of [a, b])
      strip(k, all.left, [n[0], n[1]], [w, w + 88], 2, n === a ? shade(ASH, 0.8) : paint(176, 62, 44))
  }
  k.dish([-U - 20, V - 250, 560], 4.2)
}

// A broad gable toward the crossing with blue glass high up in it, above a balcony.
function camli(k, house, ground, far) {
  const [U, V] = house.half,
    ASH = paint(196, 196, 192),
    [E, TOP, pitch] = [140, 430, 0.44],
    o = { frame: PALE, wall: ASH, lit: false },
    bay = [320, 680],
    all = four(k, [-U, U, -V, V]),
    f = all.front,
    niche = [bay[0], bay[1], E + 20, E + 210],
    wins = {
      front: [
        gap(170, E + 90, 120, 130),
        gap(830, E + 90, 120, 130),
        gap(330, -110, 200, 160),
        gap(650, -110, 200, 160),
        niche,
      ],
      left: [gap(220, E + 90, 110, 130), gap(560, E + 90, 110, 130), gap(390, -90, 110, 120)],
      right: [gap(220, E + 90, 110, 130), gap(560, E + 90, 110, 130)],
      back: row(2 * U, 3, E + 90, 120, 130),
    }
  for (const [name, side] of Object.entries(all)) {
    skin(k, far, side, [-420, TOP], 'Köy sıvası', ASH, { ground, open: wins[name], wear: 0.2 })
    for (const w of wins[name]) if (w !== niche) pane(k, far, side, w, o)
    strip(k, side, [0, side.long], [E - 14, E], 4, shade(ASH, 0.8), 'Köy sıvası')
  }
  hollow(k, far, f, niche, ASH)
  strip(k, f, [niche[0] - 6, niche[1] + 6], [E + 4, E + 96], 6, ASH, 'Köy sıvası')
  pane(k, true, { ...f, at: (s, w, q) => f.at(s, w, q - 27) }, gap(430, E + 60, 130, 140), o)
  const peak = (u) => TOP + (U - Math.abs(u)) * pitch
  gables(k, far, [-U, U], [-V, V], TOP, pitch, 'Köy sıvası', ASH, { across: true })
  cover(k, far, [-U - 90, U + 90], [-V - 70, V + 110], TOP - 90 * pitch, pitch, {
    tiles: 'Köy kiremidi',
    tint: paint(150, 134, 110),
    hip: false,
    across: true,
    wood: shade(CONCRETE, 0.95),
    gutter: undefined,
  })
  // The glass follows the slope of the roof.
  const glass = [
    [bay[0] + 8, E + 228],
    [bay[1] - 8, E + 228],
    [bay[1] - 8, peak(bay[1] - 8 - U) - 26],
    [(bay[0] + bay[1]) / 2, peak(0) - 26],
    [bay[0] + 8, peak(bay[0] + 8 - U) - 26],
  ]
  strip(k, f, [bay[0], bay[1]], [E + 214, E + 228], 6, SLATE)
  k.face(
    'Renk',
    glass.map(([s, w]) => f.at(s, w, 3)),
    mix(paint(70, 100, 150), paint(40, 56, 88), 0.35),
    { out: f.n, fade: 1 },
  )
  for (let n = 1; n < 6; n++) {
    const s = bay[0] + 8 + ((bay[1] - bay[0] - 16) * n) / 6
    strip(k, f, [s - 3, s + 3], [E + 228, peak(s - U) - 28], 6, paint(210, 212, 214))
  }
  for (const s of [150, 850])
    pane(k, far, { ...f, at: (a, w, q) => f.at(a, w, q + 1) }, gap(s, TOP - 34, 120, 84), {
      ...o,
      deep: 1,
    })
  // A box of sheet metal on the roof, with the tank in it.
  const box = four(k, [-60, 160, -60, 120])
  for (const side of Object.values(box))
    skin(k, far, side, [TOP + 120, TOP + 320], 'Köy sacı', paint(192, 192, 188), { wear: 0.3 })
  k.box('Köy sacı', [-74, 174], [-74, 134], [TOP + 320, TOP + 330], dye('Köy sacı', GREY), { fade: 1 })
}

// Concrete, brick and glazed balconies on three floors, far back above the tea.
function kose(k, house, ground, far) {
  const [U, V] = house.half,
    ASH = paint(188, 182, 170),
    LINES = [-420, 150, 424, 690],
    o = { frame: PALE, wall: ASH, lit: false },
    all = four(k, [-U, U, -V, V]),
    tints = [ASH, ASH, BRICKS]
  for (const [name, side] of Object.entries(all))
    for (const f of [0, 1, 2]) {
      const w0 = LINES[f],
        floor = f ? w0 : 150 - 270,
        balcony =
          name === 'front' && f
            ? [[side.long * 0.5, side.long - 20, floor + 92, LINES[f + 1] - 26]]
            : [],
        wins = row(
          side.long,
          name === 'front' ? 2 : 3,
          floor + 92,
          110,
          128,
          balcony.length ? [0, 0.46] : [0, 1],
        )
      skin(k, far, side, [w0, LINES[f + 1]], f === 2 ? 'Köy tuğlası' : 'Köy sıvası', tints[f], {
        ground,
        open: [...wins, ...balcony],
        wear: 0.25,
      })
      for (const w of wins) pane(k, far, side, w, o)
      for (const b of balcony)
        if (f === 1) pane(k, far, side, b, { ...o, halves: 4 })
        else hollow(k, far, side, b, BRICKS)
      strip(k, side, [0, side.long], [LINES[f + 1] - 18, LINES[f + 1]], 3, CONCRETE, 'Köy sıvası')
    }
  cover(k, far, [-U - 60, U + 60], [-V - 60, V + 60], 690, 0.34, {
    tint: paint(176, 38, 50),
    gutter: PALE,
    wood: PALE,
  })
  // The hut with a flat roof beside it.
  stack(k, far, [-120, 60], [740, 880], 20, RAW)
}

// By the `look` in src/ince.ts.
// A low stable of blocks, its sheet metal lies nearly flat.
function ahir(k, house, ground, far) {
  const [U, V] = house.half,
    TOP = 168,
    tin = paint(118, 134, 148)
  for (const side of Object.values(four(k, [-U, U, -V, V]))) {
    const low =
      Math.min(...[0, 0.5, 1].map((t) => ground(...side.at(side.long * t, 0, 0).slice(0, 2)))) - 40
    blocks(k, far, side, [0, side.long], [low, TOP], GREY, { dirt: 0.5 })
  }
  const order = ['left', 'right', 'back', 'front'],
    side = four(k, [-U, U, -V, V])[order[house.door]]
  strip(k, side, [side.long / 2 - 48, side.long / 2 + 48], [6, 156], 4, TIN, 'Köy sacı')
  cover(k, far, [-U - 30, U + 30], [-V - 30, V + 30], TOP, 0.12, { tint: tin, hip: false })
  gables(k, far, [-U, U], [-V, V], TOP, 0.12, 'Köy sıvası', GREY)
}

export const HOMES = {
  'beyaz ev': beyaz,
  'kaplamalı ev': kapli,
  'eski ev': eski,
  'tuğla ev': tugla,
  'beyaz alçak ev': alcak,
  'pembe ev': pembe,
  'çaylık evi': caylik,
  'kaba inşaat': kaba,
  'gri ev': gri,
  'camlı ev': camli,
  'tuğla köşe evi': kose,
  'taş duvarlı ev': tasli,
  'briket ahır': ahir,
}
