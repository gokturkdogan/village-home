// The four houses on the lane north of the crossing in İnce, as the photos show them from the lane: the brick one
// with its outer stairs and terrace, the low grey one beside it, the one with the gable and the blue
// lean-to, and the tall one in grey and pink. Nobody photographed their rear sides, those are kept
// plain. Frames as in scripts/koy-ev.mjs, +v leads along the lane. Places and heights: src/sirt.ts.
import { paint, unit } from './avlu-sekil.mjs'
import {
  BOARD,
  PALE,
  RUST,
  cover,
  gables,
  gap,
  joints,
  lean,
  leaf,
  pane,
  post,
  rail,
  row,
  skin,
  stack,
  strip,
} from './ince-ortak.mjs'
import { surround } from './inis-ortak.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'

const RED = paint(150, 30, 46),
  CONCRETE = paint(168, 164, 154),
  BRICKS = paint(206, 106, 66),
  ZINC = paint(150, 156, 158),
  STEEL = paint(198, 202, 206),
  DARK = paint(44, 44, 48),
  AGED = paint(150, 138, 122)

// A thin board on a wall without the edges nobody sees. With `end` one shows the end it points to.
function board(k, side, [s0, s1], [w0, w1], o, tint, end = 0) {
  const put = (points, out) => k.face('Renk', points, tint, { out, fade: 1 }),
    s = end > 0 ? s1 : s0
  put([side.at(s0, w0, o), side.at(s1, w0, o), side.at(s1, w1, o), side.at(s0, w1, o)], side.n)
  if (end)
    put(
      [side.at(s, w0, 0), side.at(s, w0, o), side.at(s, w1, o), side.at(s, w1, 0)],
      shade(side.way, end),
    )
}
// The white board below the edge of a roof over [u0, u1] × [v0, v1], with the dark irons that hold its
// gutter.
function trim(k, far, [u0, u1, v0, v1], w, { high = 15, every = 34, sides = 'abcd' } = {}) {
  const c = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ]
  for (let n = 0; n < 4; n++) {
    if (!sides.includes('abcd'[n])) continue
    const [p, q] = [c[n], c[(n + 1) % 4]],
      side = k.side(
        p,
        q,
        [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ][n],
      )
    strip(k, side, [0, side.long], [w - high, w + 2], 3, PALE)
    if (!far)
      for (let s = every / 2; s < side.long; s += every)
        board(k, side, [s - 1.6, s + 1.6], [w - high, w + 3], 5, DARK)
  }
}
// A white pipe that comes from the gutter, bends back to the wall and runs down.
function pipe(k, far, side, s, [w0, w1], out = 48) {
  k.bar(side.at(s, w0, 7), side.at(s, w1 - 46, 7), 4, PALE, 'Renk', { fade: 1 })
  if (!far) k.bar(side.at(s, w1 - 46, 7), side.at(s, w1 - 6, out), 4, PALE, 'Renk', { fade: 1 })
}
// A tank of steel on legs, tubes or a dark panel below it that looks the way `look` points, in degrees
// of the plan. The small tank behind feeds it.
function heater(
  k,
  far,
  [u, v, w],
  look,
  { wide = 200, tall = 150, long = 170, tubes = true, black = false } = {},
) {
  const q = (look * Math.PI) / 180,
    [x, y] = [Math.cos(q), Math.sin(q)],
    // From the plan into the frame of the house.
    [fu, fv] = [x * k.cos + y * k.sin, y * k.cos - x * k.sin],
    at = (a, d, h) => [u - fv * a + fu * d, v + fu * a + fv * d, w + h],
    p = (a, t) => at(a, long * (0.5 - t), 12 + tall * t),
    half = wide / 2,
    out = unit([fu, fv, 1]),
    glass = paint(30, 36, 54),
    tank = black ? paint(58, 60, 66) : STEEL
  k.face('Renk', [p(-half, 0), p(half, 0), p(half, 1), p(-half, 1)], glass, { out, fade: 1 })
  k.face(
    'Renk',
    [p(-half, 0), p(half, 0), p(half, 1), p(-half, 1)].map((c) => c.map((v, i) => v - out[i] * 4)),
    STEEL,
    {
      out: out.map((v) => -v),
      fade: 1,
    },
  )
  const drum = (c, r, l, tint) =>
    k.turn(
      'Renk',
      c,
      [
        [0, 0],
        [r * 0.8, 0],
        [r, 5],
        [r, l - 5],
        [r * 0.8, l],
        [0, l],
      ],
      tint,
      {
        axis: [-fv, fu, 0],
        around: far ? 7 : 14,
      },
    )
  drum(at(-half - 8, -long * 0.5 - 12, tall + 20), 26, wide + 16, tank)
  drum(at(half * 0.28, -long * 0.5 - 30, tall + 70), 21, 78, shade(tank, 0.8))
  if (far) return
  const lift = (c, h) => c.map((v, i) => v + out[i] * h)
  if (tubes)
    for (let a = -half + 7; a < half; a += 10)
      k.bar(lift(p(a, 0.03), 3), lift(p(a, 0.97), 3), 2.9, paint(46, 52, 74), 'Renk', { fade: 1 })
  for (const t of [0, 1])
    k.bar(lift(p(-half, t), 3), lift(p(half, t), 3), 3, STEEL, 'Renk', { fade: 1 })
  for (const a of [-half, 0, half])
    k.bar(lift(p(a, 0), 2), lift(p(a, 1), 2), 2.2, STEEL, 'Renk', { fade: 1 })
  for (const a of [-half + 8, half - 8]) {
    k.bar(at(a, -long * 0.5 - 12, -40), at(a, -long * 0.5 - 12, tall + 10), 2.4, STEEL, 'Renk', {
      fade: 1,
    })
    k.bar(at(a, long * 0.5, -30), at(a, long * 0.5, 14), 2.2, STEEL, 'Renk', { fade: 1 })
    k.bar(at(a, -long * 0.5 - 12, 10), at(-a, -long * 0.5 - 12, tall * 0.7), 1.6, STEEL, 'Renk', {
      fade: 1,
    })
  }
}
// A dish on its arm.
function dish(k, [u, v, w], [du, dv], r, tint) {
  const axis = unit([du, dv, 0.35])
  k.turn(
    'Renk',
    [u, v, w],
    [
      [0, 0],
      [r * 0.6, 4],
      [r, 13],
      [r * 0.96, 15],
      [r * 0.55, 7],
      [0, 4],
    ],
    tint,
    {
      axis,
      around: 16,
    },
  )
  k.bar([u, v, w - r * 0.7], [u + axis[0] * r * 0.9, v + axis[1] * r * 0.9, w - 2], 1.2, ZINC, 'Renk', {
    fade: 1,
  })
}
// The box of an air conditioner on a wall.
function cooler(k, side, [s, w]) {
  k.slat(side, [s, s + 78], [w, w + 54], [6, 34], paint(226, 226, 222), 'Renk', { fade: 1 })
  k.slat(side, [s + 8, s + 50], [w + 6, w + 48], [34, 35], paint(96, 98, 100), 'Renk', { fade: 1 })
}
// Corner stones that take turns, long and short.
function quoins(k, far, side, s, [w0, w1], tint = PALE, turn = 1) {
  if (far) return strip(k, side, turn > 0 ? [s, s + 22] : [s - 22, s], [w0, w1], 4, tint)
  for (let w = w0, n = 0; w < w1 - 4; w += 26, n++) {
    const long = n % 2 ? 19 : 29
    board(
      k,
      side,
      turn > 0 ? [s, s + long] : [s - long, s],
      [w, Math.min(w1, w + 24)],
      4,
      shade(tint, n % 2 ? 0.96 : 1),
      turn,
    )
  }
}

// Bare hollow bricks between belts of concrete. Stairs lead to a door at the head of a terrace that
// stands over the lower rooms, closed with boards and red sheets on the one half, posts on the other.
function tugla(k, house, ground, far) {
  const [U, V] = house.half,
    // The terrace stands out by this much and reaches so deep into the house.
    [OUT, IN, EDGE, OPEN] = [-695, -415, -95, 95],
    TOP = 233,
    LOW = -900,
    wall = (side, span, open = [], tint = BRICKS) =>
      skin(k, far, side, span, 'Köy tuğlası', tint, { ground, open, wear: 0.06, splash: 0.34 }),
    belt = (side, w = [-34, 0], o = 2) =>
      strip(k, side, [0, side.long], w, o, CONCRETE, 'Köy sıvası', { dirt: 0.25 }),
    beam = (side) =>
      strip(k, side, [0, side.long], [TOP - 40, TOP], 2, paint(112, 106, 100), 'Köy sıvası'),
    sheet = (side, [s0, s1, w0, w1], tint, ribs = 0) => {
      strip(k, side, [s0, s1], [w0, w1], 4, tint, 'Köy sacı', { dirt: 0.25 })
      if (!far)
        for (let s = s0 + ribs / 2; ribs && s < s1; s += ribs)
          strip(k, side, [s, s + ribs * 0.42], [w0, w1], 6.5, shade(tint, 0.66 + 0.14 * k.rand()))
    },
    dark = { frame: paint(120, 116, 112), wall: BRICKS, sill: false },
    main = four(k, [-U, U, -V, V])

  // Toward the crossing: the big window behind corrugated sheets, two more beside it.
  const wing = [gap(672, 72, 128, 120), gap(262, 72, 130, 124)]
  wall(main.back, [LOW, TOP], wing)
  for (const o of wing) pane(k, far, main.back, o, dark)
  sheet(main.back, [872, 1046, 66, 196], ZINC, 13)
  // Toward the lane, as far as the door, with a flat sheet over the window and plaster around it.
  const short = k.side([-U, -V], [-U, EDGE], [-1, 0])
  wall(short, [LOW, TOP])
  strip(k, short, [150, 362], [28, TOP - 40], 1.5, paint(196, 190, 176), 'Köy sıvası', { dirt: 0.3 })
  sheet(short, [184, 340, 44, 186], paint(138, 146, 148))
  for (const side of [main.back, short]) {
    belt(side)
    beam(side)
  }
  // Pipes of the stoves that are not there yet.
  if (!far)
    for (const [side, s, w] of [
      [main.back, 1146, 158],
      [main.back, 1180, 22],
      [short, 128, 96],
    ])
      k.turn(
        'Renk',
        side.at(s, w, -2),
        [
          [9, 0],
          [9, 5],
          [7, 5],
          [7, 1],
          [0, 1],
        ],
        paint(70, 62, 58),
        {
          axis: side.n,
          around: 10,
        },
      )
  pipe(k, far, main.back, main.back.long - 9, [ground(-U, -V) - 4, TOP - 4])
  // The rear and the side toward the next house.
  for (const side of [main.right, k.side([U, V], [IN, V], [0, 1])]) {
    const open = row(side.long, 3, 70, 120, 124)
    wall(side, [LOW, TOP], open)
    for (const o of open) pane(k, far, side, o, dark)
    belt(side)
    beam(side)
  }

  // The lower rooms: a pillar, bricks, a dark door below its awning, a white one and a pillar again.
  const low = k.side([OUT, EDGE], [OUT, V], [-1, 0]),
    end = k.side([OUT, V], [IN, V], [0, 1]),
    step = k.side([-U, EDGE], [OUT, EDGE], [0, -1]),
    [cellar, white] = [gap(347, -262, 112, 206), gap(484, -198, 96, 132)]
  wall(low, [LOW, -34], far ? [] : [cellar, white], paint(200, 116, 80))
  wall(end, [LOW, -34])
  wall(step, [LOW, 0])
  leaf(k, far, low, cellar, paint(64, 60, 58), paint(104, 98, 90))
  pane(k, far, low, white, { frame: PALE, wall: PALE, halves: 1, lit: false })
  strip(k, low, [white[1] + 4, 600], [LOW, -34], 1.5, paint(198, 192, 180), 'Köy sıvası', { dirt: 0.4 })
  for (const s of [4, 568])
    strip(k, low, [s, s + 30], [LOW, -34], 5, CONCRETE, 'Köy sıvası', { dirt: 0.4 })
  lean(k, far, low, [286, 552], [0, 44], [-42, -57], {
    tint: paint(112, 80, 66),
    wood: BOARD,
    thick: 5,
  })
  // A slab and bricks with a cap of concrete before the terrace.
  for (const side of [low, end]) {
    belt(side, [-34, -15], 6)
    wall(side, [-15, 36])
    belt(side, [36, 47], 5)
  }
  const floor = (box, w, tint = CONCRETE) =>
    k.box('Köy sıvası', box.slice(0, 2), box.slice(2), [w - 18, w], dye('Köy sıvası', tint), {
      fade: 1,
      dirt: 0.3,
    })
  floor([OUT, IN, EDGE, V], 0)
  // The bricks have an inner side too.
  k.box('Köy tuğlası', [OUT, OUT + 14], [OPEN, V], [0, 40], dye('Köy tuğlası', BRICKS), {
    skip: 'ae',
    fade: 1,
  })
  k.box('Köy tuğlası', [OUT, IN], [V - 14, V], [0, 40], dye('Köy tuğlası', BRICKS), {
    skip: 'de',
    fade: 1,
  })
  const inner = k.side([IN, OPEN], [IN, V], [-1, 0]),
    cross = k.side([IN, OPEN], [OUT, OPEN], [0, 1]),
    room = gap(270, 70, 120, 120)
  wall(inner, [0, TOP], [room])
  pane(k, far, inner, room, { ...dark, frame: PALE })
  leaf(k, far, inner, gap(110, 0, 88, 200), paint(150, 132, 112))
  strip(k, cross, [0, cross.long], [0, TOP], 0.5, AGED, 'Köy tahtası', { dirt: 0.4 })
  // The closed half: old boards, each of another grey, over them red sheets that were left from the roof.
  const shut = k.side([OUT, EDGE], [OUT, OPEN], [-1, 0])
  strip(k, shut, [0, shut.long], [47, TOP], 1, shade(AGED, 0.8), 'Köy tahtası')
  if (!far)
    for (let s = 0; s < 184; s += 23)
      strip(
        k,
        shut,
        [s + 1, s + 21.5],
        [44 + 8 * k.rand(), TOP],
        3 + 2 * k.rand(),
        shade(AGED, 0.72 + 0.5 * k.rand()),
        'Köy tahtası',
        { dirt: 0.3 },
      )
  strip(k, shut, [2, 112], [-22, 76], 9, RED, 'Köy sacı')
  strip(k, shut, [6, 190], [70, 120], 11, shade(RED, 1.12), 'Köy sacı')
  if (!far) for (const w of [22, 74]) strip(k, shut, [2, 112], [w, w + 2], 11, shade(RED, 0.6))
  // The door at the head of the stairs, light boards above it.
  strip(k, step, [0, 80], [196, TOP], 3, paint(186, 156, 118), 'Köy tahtası')
  leaf(k, far, step, [3, 77, 0, 196], paint(112, 58, 48), paint(62, 46, 42))
  if (!far)
    for (let w = 104; w < 184; w += 11) strip(k, step, [14, 66], [w, w + 6], 7, paint(92, 88, 86))
  // Black posts carry the roof, a net hangs between them.
  for (const v of [OPEN + 180, V - 8]) post(k, [OUT + 9, v], [47, TOP], 4.5, DARK)
  post(k, [IN - 12, V - 8], [47, TOP], 4.5, DARK)
  if (!far) {
    for (let n = 0; n < 34; n++) {
      const t = n / 33,
        v = OPEN + 200 + 190 * t,
        sag = 26 * Math.sin(Math.PI * t) + 10 * k.rand()
      k.bar(
        [OUT + 12, v, TOP - 6 - sag * 0.3],
        [OUT + 12 + 5 * k.rand(), v - 30 + 24 * k.rand(), 52],
        0.5,
        shade(paint(176, 116, 100), 0.7 + 0.4 * k.rand()),
        'Renk',
        { fade: 1 },
      )
    }
    for (let w = 78; w < TOP - 20; w += 26)
      k.bar(
        [OUT + 13, OPEN + 196, w + 6],
        [OUT + 13, V - 12, w - 5],
        0.5,
        paint(150, 100, 88),
        'Renk',
        { fade: 1 },
      )
  }

  // Ten steps between two strings, bricks below them.
  const n = far ? 3 : 10,
    [s0, s1] = [-345, EDGE],
    foot = Math.min(ground(-655, s0), ground(-655, s0 - 20)),
    run = (s1 - s0) / n
  for (let j = 0; j < n; j++)
    k.box(
      'Köy sıvası',
      [OUT - 6, -U - 2],
      [s0 + run * j, s1],
      [foot + (-foot * j) / n - (j ? 0 : 40), foot + (-foot * (j + 1)) / n],
      dye('Köy sıvası', shade(CONCRETE, 0.84 + 0.1 * (j % 2))),
      { skip: 'e', fade: 1, dirt: 0.6 },
    )
  // Three hips at one height of the eaves.
  const roof = { tint: RED, gutter: PALE, wood: PALE, thick: 10 }
  cover(k, far, [-U - 50, 225], [-V - 50, 435], TOP, 0.25, { ...roof, across: true })
  cover(k, far, [-U + 30, U + 50], [-V + 40, 372], TOP, 0.24, { ...roof, across: false })
  cover(k, far, [-745, -100], [-145, V + 55], TOP, 0.285, { ...roof, across: false })
  trim(k, far, [-U - 50, U + 50, -V - 50, V + 55], TOP, { sides: 'a' })
  trim(k, far, [-745, U + 50, -145, V + 55], TOP, { sides: 'cd' })
  trim(k, far, [-U - 50, U, -V - 50, -145], TOP, { sides: 'd' })
  // It warms its water on the ridge, turned to the south-east.
  heater(k, far, [-205, -30, TOP + 92], -52, { tall: 132, long: 190 })
  stack(k, far, [-533, 145], [TOP + 30, TOP + 118], 13, PALE, 'Köy sıvası')

  if (far) return
  // Poles and brushwood lean in the corner beside the stairs, a trough with herbs stands below them.
  for (let j = 0; j < 22; j++) {
    const v = -372 + 74 * k.rand() * (j % 3 ? 1 : 0.4),
      g = ground(-650, v)
    k.bar(
      [-638 - 26 * k.rand(), v - 30 * k.rand(), g - 4],
      [-622, v + 46 * k.rand() - 8, g + 90 + 110 * k.rand()],
      1.1 + 1.5 * k.rand(),
      shade(paint(116, 86, 66), 0.6 + 0.6 * k.rand()),
      'Renk',
    )
  }
  const g = ground(-660, -430)
  k.box('Renk', [-690, -630], [-462, -404], [g - 6, g + 24], paint(222, 224, 224), { fade: 1 })
  k.tuft([-660, -434, g + 20], 62, 40, CELLS.ot, [150, 168, 110], 3)
  // The grate of the drain lies in the lane.
  for (let j = 0; j < 9; j++) {
    const [u, v] = [-838 + 9 * j, -316],
      w = Math.max(ground(u, v - 22), ground(u, v + 22)) + 1.2
    k.box('Renk', [u, u + 4], [v - 22, v + 22], [w - 1, w], paint(52, 50, 48), { skip: 'e', fade: 1 })
  }
}

// Low, grey plaster under a wide red roof, white frames around its windows.
function alcak(k, house, ground, far) {
  const [U, V] = house.half,
    TOP = 258,
    WALL = paint(196, 200, 206),
    BAND = paint(104, 108, 116),
    all = four(k, [-U, U, -V, V]),
    white = { frame: PALE, wall: PALE, sill: false },
    door = gap(180, 0, 96, 206)
  const open = {
    left: [gap(196, 92, 130, 124), gap(622, 92, 134, 124)],
    front: [gap(470, 92, 130, 124), gap(760, 92, 120, 124)],
    back: row(all.back.long, 3, 92, 120, 120),
    right: row(all.right.long, 3, 92, 120, 120),
  }
  for (const [name, side] of Object.entries(all)) {
    skin(k, far, side, [-420, TOP], 'Köy sıvası', WALL, {
      ground,
      open: open[name],
      wear: 0.08,
      splash: 0.4,
    })
    strip(k, side, [0, side.long], [TOP - 34, TOP], 1, BAND, 'Köy sıvası')
    for (const o of open[name]) {
      pane(k, far, side, o, { ...white, halves: 2, cross: 1, lit: k.rand() < 0.3 })
      if (!far) surround(k, side, o, 17)
    }
  }
  leaf(k, far, all.front, door, paint(120, 74, 50), paint(74, 48, 36))
  // A step before the door.
  const foot = Math.min(ground(-U + 180, V + 60), 0)
  for (const [n, out] of [150, 110, 70].entries())
    k.box(
      'Köy sıvası',
      [-U + 102, -U + 258],
      [V, V + out],
      [foot - 20, foot + ((n + 1) * -foot) / 3],
      dye('Köy sıvası', CONCRETE),
      { skip: 'e', fade: 1, dirt: 0.4 },
    )
  const box = [-U - 88, U + 75, -V - 62, V + 62]
  cover(k, far, box.slice(0, 2), box.slice(2), TOP + 2, 0.34, {
    tint: RED,
    gutter: PALE,
    wood: PALE,
    thick: 12,
  })
  trim(k, far, box, TOP + 2, { high: 20, every: 30 })
  pipe(k, far, all.back, 14, [-100, TOP], 60)
  stack(k, far, [160, 90], [TOP + 70, TOP + 205], 16, PALE, 'Köy sıvası')
}

// Blue-grey boards under a plain red roof with a gable toward the lane, a lean-to of blue tarpaulin
// behind it.
function sundurmali(k, house, ground, far) {
  const [U, V] = house.half,
    TOP = 262,
    PITCH = 0.415,
    WALL = paint(182, 192, 204),
    TAN = paint(206, 176, 134),
    all = four(k, [-U, U, -V, V]),
    wood = { frame: PALE, wall: TAN, sill: false },
    small = [gap(216, 152, 42, 44), gap(437, 152, 42, 44), gap(748, 66, 54, 108)]
  const open = {
    back: [gap(735, 80, 138, 118), gap(300, 80, 138, 118)],
    left: small,
    front: [],
    right: row(all.right.long, 3, 80, 120, 118),
  }
  for (const [name, side] of Object.entries(all)) {
    skin(k, far, side, [-420, TOP], 'Köy sıvası', WALL, {
      ground,
      open: open[name],
      wear: 0.05,
      splash: 0.3,
    })
    if (!far) {
      // The seams of the boards.
      for (let s = 46; s < side.long; s += 47)
        if (!open[name].some((o) => s > o[0] - 12 && s < o[1] + 12))
          board(k, side, [s, s + 1.1], [-40, TOP], 0.6, shade(WALL, 0.84))
      strip(k, side, [0, side.long], [-30, 2], 2, paint(214, 212, 204), 'Köy sıvası', { dirt: 0.5 })
    }
    for (const o of open[name]) {
      const big = o[1] - o[0] > 100
      pane(k, far, side, o, { ...wood, halves: big ? 2 : 1, lit: big && k.rand() < 0.4 })
      if (!far) surround(k, side, o, big ? 11 : 9, TAN)
    }
  }
  gables(k, far, [-U, U], [-V, V], TOP, PITCH, 'Köy sıvası', WALL)
  // Beside the corner toward the lane runs a strip of cut stone.
  quoins(k, far, all.back, all.back.long, [0, TOP - 6], TAN, -1)
  pipe(k, far, all.back, 850, [-20, TOP - 8], 40)
  cover(k, far, [-U - 56, U + 46], [-V - 50, V + 50], TOP - 20, PITCH, {
    tint: RED,
    hip: false,
    across: false,
    gutter: shade(RED, 0.8),
    wood: paint(176, 128, 92),
    thick: 9,
  })
  // White stove pipe under the gable, a rusty dish and the cooler below it.
  strip(k, all.left, [V - 9, V + 9], [326, TOP + V * PITCH - 16], 9, PALE)
  stack(k, far, [-60, -64], [TOP + 150, TOP + 246], 15, PALE, 'Köy sıvası')
  if (!far) {
    dish(k, all.left.at(590, 262, 30), all.left.n, 40, paint(206, 134, 84))
    k.bar(all.left.at(590, 224, 0), all.left.at(590, 236, 30), 2, ZINC, 'Renk', { fade: 1 })
    cooler(k, all.left, [552, 166])
  }
  // The lean-to: folds of tarpaulin between posts, its roof goes on from the gable roof.
  const [S0, S1, F0, F1] = [-U + 10, 420, V, V + 420],
    BLUE = paint(30, 92, 158),
    tarp = (side, top) => {
      const n = far ? 3 : Math.round(side.long / 24),
        depth = (j) => (far ? 0 : 3.4 * Math.sin(j * 1.9) + 2.4 * Math.sin(j * 0.73))
      for (let j = 0; j < n; j++) {
        const [a, b] = [(side.long * j) / n, (side.long * (j + 1)) / n],
          foot = (s) => ground(...side.at(s, 0, 4).slice(0, 2)) - 6
        k.face(
          'Renk',
          [
            side.at(a, foot(a), depth(j) * 1.7),
            side.at(b, foot(b), depth(j + 1) * 1.7),
            side.at(b, top(b), depth(j + 1) * 0.5),
            side.at(a, top(a), depth(j) * 0.5),
          ],
          shade(BLUE, 0.9 + 0.1 * Math.sin(j * 2.3)),
          { out: side.n, fade: 1, dim: (p) => 0.84 + 0.16 * Math.min(1, Math.max(0, p[2]) / 90) },
        )
      }
    },
    over = (v) => 232 - ((232 - 158) * (v - V)) / 470,
    shed = four(k, [S0, S1, F0, F1])
  tarp(shed.left, (s) => over(F0 + s))
  tarp(shed.front, () => over(F1))
  skin(k, far, shed.right, [-300, 150], 'Köy sıvası', WALL, { ground })
  for (const [u, v] of [
    [S0 - 4, F1 - 4],
    [S0 - 4, F0 + 8],
  ])
    post(k, [u, v], [ground(u, v) - 20, over(v)], 4.5, paint(214, 210, 202))
  lean(k, far, k.side([-U - 56, V], [S1 + 5, V], [0, 1]), [0, U + 56 + S1 + 5], [0, 470], [242, 166], {
    tint: RED,
    wood: BOARD,
    thick: 7,
  })
}

// Two floors, warm grey between white corner stones, the middle of the side toward the crossing stands
// out in pink stone below a hip of its own.
function pembe(k, house, ground, far) {
  const [U, V] = house.half,
    ASH = paint(164, 160, 152),
    PINK = paint(212, 180, 170),
    [E, TOP] = [283, 585],
    LOW = -700,
    [B0, B1] = [286, 660],
    OUT = 70,
    all = four(k, [-U, U, -V, V]),
    white = { frame: PALE, wall: PALE },
    two = (long, n) => [...row(long, n, 92, 130, 130), ...row(long, n, E + 88, 130, 130)],
    open = {
      back: [],
      left: two(2 * V, 4),
      front: two(2 * U, 3),
      right: [...row(2 * V, 4, 92, 130, 130), gap(460, E + 88, 120, 130), gap(1120, E + 88, 130, 130)],
    }
  for (const [name, side] of Object.entries(all)) {
    skin(k, far, side, [LOW, TOP], 'Köy sıvası', ASH, { ground, open: open[name], wear: 0.1 })
    for (const o of open[name]) pane(k, far, side, o, { ...white, lit: k.rand() < 0.16 })
    strip(k, side, [0, side.long], [E - 9, E + 3], 3, shade(ASH, 1.12), 'Köy sıvası')
    quoins(k, far, side, 0, [0, TOP - 4])
    quoins(k, far, side, side.long, [0, TOP - 4], PALE, -1)
  }
  // The middle. On the back the way along the wall runs from +u to −u.
  const mid = four(k, [U - B1, U - B0, -V - OUT, -V]),
    bath = gap(114, E + 206, 62, 62),
    glass = gap(182, 88, 156, 170)
  for (const name of ['back', 'left', 'right']) {
    const side = mid[name],
      holes = name === 'back' ? [bath, glass] : []
    skin(k, far, side, [LOW, TOP - 8], 'Köy sıvası', PINK, { ground, open: holes, wear: 0.05 })
    if (!far) joints(k, side, [0, TOP - 8], holes, shade(PINK, 0.8), { every: 13, edge: 3, wide: 30 })
    strip(k, side, [0, side.long], [E - 14, E + 6], 7, PALE)
  }
  pane(k, far, mid.back, bath, { ...white, halves: 1, lit: true, sill: false })
  pane(k, far, mid.back, glass, { ...white, halves: 3, sill: false })
  if (!far) {
    surround(k, mid.back, bath, 9)
    surround(k, mid.back, glass, 9)
    // The iron that once held an awning over the glass door.
    k.bar(mid.back.at(84, 224, 2), mid.back.at(150, 276, 62), 3.4, PALE, 'Renk', { fade: 1 })
    k.bar(mid.back.at(84, 224, 2), mid.back.at(84, 130, 2), 3.4, PALE, 'Renk', { fade: 1 })
    cooler(k, all.back, [792, 118])
    for (const [s, r] of [
      [60, 44],
      [150, 38],
    ])
      dish(
        k,
        all.left.at(all.left.long - 1290 + s, 404 - s * 0.3, 34),
        [-0.9, -0.5],
        r,
        paint(226, 226, 222),
      )
  }
  quoins(k, far, mid.back, 0, [0, TOP - 12])
  quoins(k, far, mid.back, mid.back.long, [0, TOP - 12], PALE, -1)
  pipe(k, far, mid.back, mid.back.long + 9, [E, TOP - 10], 46)
  pipe(k, far, all.back, 9, [0, TOP - 4], 56)
  // The balcony toward the lane, in the shade of a roof of its own.
  const yard = Math.min(ground(560, -290), ground(560, 290))
  k.box('Köy sıvası', [U, U + 142], [-300, 300], [E - 16, E], dye('Köy sıvası', CONCRETE), { fade: 1 })
  for (const v of [-288, 0, 288]) {
    post(k, [U + 130, v], [yard - 30, E - 16], 9, CONCRETE, 'Köy sıvası')
    post(k, [U + 132, v], [E, TOP - 96], 4, DARK)
  }
  const [p, q, r, t] = [
    [U, -296],
    [U + 138, -296],
    [U + 138, 296],
    [U, 296],
  ]
  for (const [a, b] of [
    [p, q],
    [q, r],
    [r, t],
  ])
    rail(k, far, a, b, [E, E + 92], DARK)
  lean(k, far, k.side([U, -330], [U, 330], [1, 0]), [0, 660], [0, 190], [TOP - 24, TOP - 92], {
    tint: RUST,
  })
  const box = [-U - 62, U + 62, -V - 62, V + 62],
    nose = [U - B1 - 48, U - B0 + 48, -V - OUT - 46, -V + 260]
  cover(k, far, box.slice(0, 2), box.slice(2), TOP, 0.38, {
    tint: RED,
    gutter: PALE,
    wood: PALE,
    thick: 12,
  })
  trim(k, far, box, TOP)
  cover(k, far, nose.slice(0, 2), nose.slice(2), TOP - 8, 0.36, {
    tint: RED,
    gutter: PALE,
    wood: PALE,
    across: true,
  })
  trim(k, far, nose, TOP - 8, { sides: 'abd' })
  // Over the middle the water tank, its tubes look at the crossing.
  heater(k, far, [-16, -V + 92, TOP + 62], 30, { wide: 210, tall: 118, long: 96, black: true })
  stack(k, far, [172, -40], [TOP + 90, TOP + 262], 21, paint(150, 132, 104), 'Köy sıvası')
  stack(k, far, [-U + 40, 150], [TOP + 20, TOP + 128], 15, paint(110, 104, 98), 'Köy sıvası')

  // The red shed beside it, its roof falls toward the tea.
  const shed = four(k, [-900, -530, -150, 130]),
    sill = Math.min(...[-900, -530].flatMap((u) => [-150, 130].map((v) => ground(u, v)))) - 30
  for (const [name, side] of Object.entries(shed))
    skin(
      k,
      far,
      side,
      [sill, name === 'back' ? 138 : name === 'front' ? 226 : 138],
      'Köy sacı',
      paint(136, 28, 42),
      { wear: 0.1 },
    )
  for (const u of [-900, -530])
    k.face(
      'Köy sacı',
      [
        [u, -150, 138],
        [u, 130, 138],
        [u, 130, 226],
      ],
      dye('Köy sacı', paint(136, 28, 42)),
      {
        out: [u < -700 ? -1 : 1, 0, 0],
        fade: 1,
      },
    )
  for (const u of [-896, -534]) post(k, [u, -156], [sill, 140], 9, CONCRETE, 'Köy sıvası')
  lean(k, far, k.side([-930, 160], [-500, 160], [0, -1]), [0, 430], [0, 350], [246, 136], {
    tint: RED,
    trim: PALE,
  })
}

export const HOMES = {
  'merdivenli tuğla ev': tugla,
  'saçaklı gri ev': alcak,
  'mavi sundurmalı ev': sundurmali,
  'gri pembe ev': pembe,
}
