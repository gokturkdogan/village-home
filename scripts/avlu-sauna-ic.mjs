// What stands inside the sauna: the stove in the wall, the shower, the changing bench with its
// robes, the lit benches and the hot stones with the water beside them. The rooms themselves are
// in avlu-sauna.mjs. `s` draws large faces with their own light, `small` shares measurements.
import { add, mix, paint, unit } from './avlu-sekil.mjs'
import { Kit, circle, lerp } from './avlu-kati.mjs'
import { AMBER, CANDLE, FIRE } from './avlu-sauna-isik.mjs'
import { BLACK, CEILING, FLOOR, LED, LINING, ROOM, SPLIT, STOVE } from './avlu-sauna.mjs'
import { stack } from './avlu-sauna-odun.mjs'

const BRASS = paint(196, 150, 78),
  CHROME = paint(176, 180, 184),
  BENCH = [190, 118, 58],
  LINEN = paint(236, 229, 214),
  SLATE = paint(92, 92, 94),
  WATER = paint(150, 194, 198),
  TURN = 2 * Math.PI
// Frames for things on a wall: local x along the wall, y out of it, z up.
const OUT = {
  '+x': [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ],
  '+y': [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  '-y': [
    [1, 0, 0],
    [0, -1, 0],
    [0, 0, 1],
  ],
}
// Local z out of the wall, for dials and discs.
const FACE = {
  '+x': [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
  '+y': [
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
}

// A pebble: a ball of 80 triangles, dented and turned at random.
const T = (1 + Math.sqrt(5)) / 2,
  BALL = (() => {
    const points = [
        [-1, T, 0],
        [1, T, 0],
        [-1, -T, 0],
        [1, -T, 0],
        [0, -1, T],
        [0, 1, T],
        [0, -1, -T],
        [0, 1, -T],
        [T, 0, -1],
        [T, 0, 1],
        [-T, 0, -1],
        [-T, 0, 1],
      ].map(unit),
      faces = []
    const middle = new Map(),
      half = (a, b) => {
        const key = Math.min(a, b) + '-' + Math.max(a, b)
        if (!middle.has(key)) middle.set(key, points.push(unit(add(points[a], points[b]))) - 1)
        return middle.get(key)
      }
    for (const [a, b, c] of [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1],
    ]) {
      const [p, q, r] = [half(a, b), half(b, c), half(c, a)]
      faces.push([a, p, r], [b, q, p], [c, r, q], [p, q, r])
    }
    return { points, faces }
  })()
export function pebble(kit, [x, y, z], r, rand, tint, heat = 0) {
  const part = kit.part('Renk'),
    a = rand() * TURN,
    [cos, sin] = [Math.cos(a), Math.sin(a)],
    size = [r * (0.95 + rand() * 0.35), r * (0.85 + rand() * 0.25), r * (0.72 + rand() * 0.25)]
  const ids = BALL.points.map((p) => {
    const k = 0.9 + rand() * 0.2,
      [u, v, w] = p.map((c, n) => c * size[n] * k),
      n = unit(p.map((c, k) => c / size[k])),
      // The lower side glows from the heat below.
      glow = heat * Math.max(0, 0.35 - p[2])
    return kit.point(
      part,
      [x + u * cos - v * sin, y + u * sin + v * cos, z + w],
      [n[0] * cos - n[1] * sin, n[0] * sin + n[1] * cos, n[2]],
      [0, 0],
      lerp(tint, [255, 70, 12], Math.min(1, glow)).map((c) => c * (0.88 + rand() * 0.24)),
      0,
    )
  })
  for (const f of BALL.faces) part.i.push(...f.map((k) => ids[k]))
}

// The stove stands in the front wall. Wood goes in from the room, the fire shows on both sides.
export function stove(s, small) {
  const { kit } = s,
    { y, fire, z } = STOVE,
    middle = (fire[0] + fire[1]) / 2,
    wall = [-704, -668],
    stone = [128, 116, 106]
  // A stone pillar with a hole for the firebox.
  for (const [b, h] of [
    [y, [-54, z[0]]],
    [y, [z[1], 205]],
    [[y[0], fire[0]], z],
    [[fire[1], y[1]], z],
  ]) {
    kit.box('Kaba taş', wall, b, h, stone, { cell: 14, shade: false, skip: h === z ? '-z+z' : '' })
    s.solid(wall, b, h)
  }
  // The steel body on its stone hearth.
  const body = [-756, wall[0]],
    side = [middle - 41, middle + 41],
    tall = [FLOOR + 16, FLOOR + 110]
  kit.box('Taş', [-796, wall[0]], [middle - 62, middle + 62], [FLOOR, FLOOR + 5], SLATE, {
    cell: 16,
    shade: false,
    soft: 0.6,
  })
  kit.box('Kaba taş', [-750, wall[0]], [middle - 34, middle + 34], [FLOOR + 5, tall[0]], stone, {
    cell: 20,
    shade: false,
  })
  for (const [b, h] of [
    [side, [tall[0], z[0]]],
    [side, [z[1], tall[1]]],
    [[side[0], fire[0]], z],
    [[fire[1], side[1]], z],
  ]) {
    kit.box('Renk', body, b, h, BLACK, { cell: 14, shade: false, gloss: 0.06 })
    s.solid(body, b, h)
  }
  kit.box('Renk', [body[0] - 2, body[1]], [side[0] - 2, side[1] + 2], [tall[1], tall[1] + 3], BLACK, {
    cell: 20,
    soft: 0.8,
    gloss: 0.08,
    shade: false,
  })
  // The firebox: hot stone all around, brightest at the bottom.
  const deep = [body[0], wall[1]],
    hot = (h) => lerp([176, 52, 8], [20, 6, 3], Math.min(1, (h - z[0]) / 40))
  const around = [
      [fire[0] + 0.5, z[0] + 0.5],
      [fire[1] - 0.5, z[0] + 0.5],
      [fire[1] - 0.5, z[1] - 0.5],
      [fire[0] + 0.5, z[1] - 0.5],
      [fire[0] + 0.5, z[0] + 0.5],
    ],
    lines = around.flatMap(([b, h], k) =>
      k === 4
        ? [[b, h]]
        : Array.from({ length: 5 }, (_, i) => [
            b + ((around[k + 1][0] - b) * i) / 5,
            h + ((around[k + 1][1] - h) * i) / 5,
          ]),
    )
  kit.skin(
    'Renk',
    lines.map(([b, h]) => [deep[0], (deep[0] + deep[1]) / 2, deep[1]].map((x) => [x, b, h])),
    (a, b, at) => hot(at[2]).map((v) => v * (b === 1 ? 1 : 0.6)),
    { out: () => [0, 0, 1], gloss: -1 },
  )
  // The flames stand in the middle of the box and are seen from both rooms.
  const core = (deep[0] + deep[1]) / 2,
    [u0, u1, v0, v1] = [0.12, 0.84, 0.1, 0.86]
  for (const [x, flip] of [
    [core - 5, false],
    [core + 5, true],
  ]) {
    const [l, r] = flip ? [u1, u0] : [u0, u1]
    kit.face(
      'Alev',
      [
        [x, fire[0], z[0]],
        [x, fire[1], z[0]],
        [x, fire[1], z[1]],
        [x, fire[0], z[1]],
      ],
      [1, 0, 0],
      [255, 255, 255],
      { gloss: -1, uv: ([, b, h]) => [b === fire[0] ? l : r, h === z[0] ? v1 : v0] },
    )
  }
  // Two more stand across them, so the fire has depth when it is seen from the side.
  for (const [b, way] of [
    [middle - 9, 1],
    [middle + 9, -1],
  ]) {
    const ends = [core - 24, core + 24]
    kit.face(
      'Alev',
      [
        [ends[0], b, z[0]],
        [ends[1], b, z[0]],
        [ends[1], b, z[1]],
        [ends[0], b, z[1]],
      ],
      [0, way, 0],
      [255, 255, 255],
      { gloss: -1, uv: ([x, , h]) => [x === ends[0] ? u0 : u1, h === z[0] ? v1 : v0] },
    )
  }
  // Glowing coals and logs in front of the flames, on both sides.
  for (const way of [-1, 1]) {
    for (let k = 0; k < 16; k++) {
      const at = [core + way * (9 + s.rand() * 26), fire[0] + 5 + s.rand() * 50, z[0] + 1.6]
      coal(kit, at, 1.8 + s.rand() * 1.8, s.rand)
    }
    for (const [d, b, turn, h] of [
      [14, -4, 0.12, 5],
      [25, 5, -0.2, 4.6],
      [19, 0, 0.3, 11.5],
    ]) {
      const c = [core + way * d, middle + b, z[0] + h],
        along = [Math.sin(turn) * 18, Math.cos(turn) * 18, 0]
      kit.tube(
        'Renk',
        [-1, -0.4, 0.3, 1].map((t) => add(c, along, t)),
        (k) => [3.6, 4.1, 3.9, 3.4][k],
        (a, q) => (q % 3 === a % 3 ? [226, 74, 12] : q % 2 ? [38, 14, 7] : [20, 9, 6]),
        { around: 8, gloss: -1 },
      )
    }
  }
  // Outside: a black frame flush with the stone and one fixed pane.
  const frame = (x, w) => {
    for (const [b, h] of [
      [
        [fire[0] - w, fire[1] + w],
        [z[0] - w, z[0]],
      ],
      [
        [fire[0] - w, fire[1] + w],
        [z[1], z[1] + w],
      ],
      [[fire[0] - w, fire[0]], z],
      [[fire[1], fire[1] + w], z],
    ])
      kit.box('Renk', x, b, h, BLACK, { cell: 30, soft: 0.4, gloss: 0.05, shade: false })
  }
  frame([wall[1] - 2, wall[1] + 2.4], 5)
  const pane = (x) =>
    s.pane([
      [x, fire[0], z[0]],
      [x, fire[1], z[0]],
      [x, fire[1], z[1]],
      [x, fire[0], z[1]],
    ])
  pane(wall[1] + 0.4)
  // Inside: the loading door with its hinges, a coiled handle and the air slide below.
  frame([body[0] - 3.4, body[0]], 5.5)
  pane(body[0] - 1.6)
  for (const h of [z[0] + 6, z[1] - 14])
    kit.rod('Renk', [body[0] - 3, fire[1] + 7, h], [body[0] - 3, fire[1] + 7, h + 8], 1.4, BLACK, {
      around: 8,
    })
  const grip = [body[0] - 7, fire[0] - 3, (z[0] + z[1]) / 2]
  kit.rod('Renk', add(grip, [4, 0, 0]), add(grip, [-1, 0, 0]), 0.9, CHROME, { around: 8 })
  kit.tube(
    'Renk',
    Array.from({ length: 41 }, (_, k) => {
      const a = (k / 40) * TURN * 7
      return add(grip, [-1 + Math.cos(a) * 1.5, Math.sin(a) * 1.5, 7 - (k / 40) * 16])
    }),
    0.45,
    CHROME,
    { around: 5, gloss: 0.3 },
  )
  kit.box(
    'Renk',
    [body[0] - 1.6, body[0]],
    [middle - 17, middle + 17],
    [z[0] - 13, z[0] - 8.6],
    [30, 30, 32],
    {
      soft: 0.4,
      shade: false,
    },
  )
  for (let k = -2; k <= 2; k++)
    kit.box(
      'Renk',
      [body[0] - 2, body[0] - 1.4],
      [middle + k * 6 - 1.6, middle + k * 6 + 1.6],
      [z[0] - 12, z[0] - 9.6],
      [255, 110, 24],
      {
        gloss: -1,
        shade: false,
      },
    )
  // The flue leaves through the roof.
  const [fx, fy] = [-731, middle]
  kit.rod('Renk', [fx, fy, tall[1] + 3], [fx, fy, CEILING], 7.5, BLACK, { around: 18, gloss: 0.08 })
  for (const [h, r] of [
    [tall[1] + 3, 9],
    [CEILING - 2, 13],
    [130, 8.4],
  ])
    kit.rod('Renk', [fx, fy, h], [fx, fy, h + 2], r, BLACK, { around: 18 })
  kit.rod('Renk', [fx, fy, 214], [fx, fy, 296], 10.5, BLACK, { around: 18 })
  kit.rod('Renk', [fx, fy, 218], [fx, fy, 222], 15, BLACK, { around: 18 })
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TURN + 0.4,
      foot = [fx + 9 * Math.cos(a), fy + 9 * Math.sin(a), 294]
    kit.rod('Renk', foot, add(foot, [0, 0, 12]), 0.8, BLACK, { around: 5 })
  }
  kit.rod('Renk', [fx, fy, 305], [fx, fy, 312], 16, BLACK, { around: 18, end: 3 })
  // Fire light to both sides, and up from the coals.
  for (const b of [-18, 0, 18]) {
    s.lamp([body[0] - 5, middle + b, z[0] + 18], [-1, 0, 0], FIRE, 1300)
    s.lamp([wall[1] + 4, middle + b, z[0] + 18], [1, 0, 0], FIRE, 1300)
  }

  // Wood for the next hours, right beside the stove.
  const rack = { x: [-884, -794], y: [-479, -445], z: [FLOOR, FLOOR + 122] },
    steel = (x, b, h) => s.steel(x, b, h, { cell: 30 })
  for (const x of rack.x.map((v, k) => (k ? [v - 2.4, v] : [v, v + 2.4]))) {
    for (const b of [
      [rack.y[0], rack.y[0] + 2.4],
      [rack.y[1] - 2.4, rack.y[1]],
    ])
      steel(x, b, rack.z)
    for (const h of [6, 119]) steel(x, rack.y, [FLOOR + h, FLOOR + h + 2.4])
  }
  for (const h of [6, 119])
    for (const b of [
      [rack.y[0], rack.y[0] + 2.4],
      [rack.y[1] - 2.4, rack.y[1]],
    ])
      steel(rack.x, b, [FLOOR + h, FLOOR + h + 2.4])
  s.solid(rack.x, rack.y, [FLOOR + 6, FLOOR + 110])
  small.kit.at(
    [rack.x[0] + 3, rack.y[0] + 2, FLOOR + 8.6],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    () => stack(small, 84, 30, 104, 0),
  )
  // Poker, shovel and brush on a small stand at the edge of the hearth.
  const stand = [-778, middle + 52]
  small.kit.rod('Renk', [...stand, FLOOR + 5], [...stand, FLOOR + 6.4], 8, BLACK, { around: 16 })
  small.kit.rod('Renk', [...stand, FLOOR + 6], [...stand, FLOOR + 66], 0.8, BLACK, { around: 6 })
  ;[0, 1, 2].forEach((k) => {
    const a = k * 2.1 + 0.5,
      top = [stand[0] + 5 * Math.cos(a), stand[1] + 5 * Math.sin(a), FLOOR + 62],
      low = add(top, [0, 0, -48])
    small.kit.rod('Renk', add(top, [0, 0, 1]), [...stand, FLOOR + 63], 0.5, BLACK, { around: 5 })
    small.kit.rod('Renk', low, add(top, [0, 0, 3]), 0.6, CHROME, { around: 6 })
    small.kit.rod('Meşe', add(top, [0, 0, 3]), add(top, [0, 0, 12]), 1.3, BENCH, { around: 8 })
    if (k === 0) small.kit.rod('Renk', low, add(low, [3.4, 0, 1.6]), 0.6, CHROME, { around: 5 })
    if (k === 1)
      small.kit.box(
        'Renk',
        [low[0] - 4, low[0] + 4],
        [low[1] - 0.4, low[1] + 0.4],
        [low[2] - 9, low[2]],
        [46, 46, 50],
        { shade: false },
      )
    if (k === 2) small.kit.rod('Renk', add(low, [0, 0, -8]), low, 2.8, [30, 20, 12], { around: 10 })
  })
}
const GLOWING = [
  [92, 12, 3],
  [255, 128, 28],
]
export function coal(kit, at, r, rand, tones = GLOWING) {
  const part = new Kit()
  pebble(part, at, r, rand, [0, 0, 0])
  const from = part.part('Renk'),
    to = kit.part('Renk'),
    first = to.g.length
  from.g.forEach((_, k) => {
    const lit = 0.35 + 0.65 * Math.max(0, from.n[k * 3 + 2])
    to.p.push(...from.p.slice(k * 3, k * 3 + 3))
    to.n.push(...from.n.slice(k * 3, k * 3 + 3))
    to.t.push(0, 0)
    to.c.push(...lerp(...tones, lit * (0.6 + rand() * 0.4)))
    to.g.push(-1)
  })
  for (const k of from.i) to.i.push(k + first)
}

// The shower corner: stone walls, a rain head, a rail with a hand shower and a lit niche.
export function shower(s, small) {
  const { kit } = s,
    x = [ROOM.x[0], -960],
    y = [SPLIT[1], -715],
    wall = paint(196, 184, 168),
    [cx, cy] = [-1026, -778]
  const sheet = (axis, at, range, skip) =>
    kit.box('Karo', ...[...'xyz'].map((n) => (n === axis ? at : range[n])), wall, {
      cell: 14,
      shade: false,
      skip,
      scale: 0.0083,
    })
  // The back wall has a niche for bottles.
  const niche = { y: [-812, -752], z: [66, 96] }
  for (const [b, h] of [
    [
      [y[0], niche.y[0]],
      [FLOOR, CEILING],
    ],
    [
      [niche.y[1], y[1]],
      [FLOOR, CEILING],
    ],
    [niche.y, [FLOOR, niche.z[0]]],
    [niche.y, [niche.z[1], CEILING]],
  ])
    sheet('x', [x[0], x[0] + 9], { y: b, z: h }, '-x')
  s.solid([x[0], x[0] + 9], y, [FLOOR, CEILING])
  kit.box('Renk', [x[0] + 0.4, x[0] + 1], niche.y, niche.z, paint(150, 138, 122), {
    cell: 15,
    shade: false,
  })
  sheet('y', [y[0], y[0] + 3], { x: [x[0], -953], z: [FLOOR, CEILING] }, '-y')
  s.strip([x[0] + 7, x[0] + 8.4], niche.y, [niche.z[1] - 1.4, niche.z[1]], 'y', [-0.3, 0, -0.95], {
    power: 5,
    tone: CANDLE,
  })
  s.strip(
    [x[0] + 9, x[0] + 11],
    [y[0] + 4, y[1] - 4],
    [CEILING - 2, CEILING - 0.4],
    'y',
    [0.35, 0, -0.94],
    { power: 9, tone: CANDLE, tint: [255, 214, 128] },
  )
  // Slate floor with a drain and an oak grid to stand on.
  kit.box('Taş', x, y, [FLOOR, FLOOR + 1.2], SLATE, { cell: 14, shade: false, skip: '-z' })
  s.steel([x[0] + 14, x[0] + 19], [y[0] + 12, y[1] - 12], [FLOOR + 1.2, FLOOR + 1.6])
  for (let k = 0; k < 11; k++)
    s.board(
      [cx - 36 + k * 7.6, cx - 30.6 + k * 7.6],
      [cy - 42, cy + 42],
      [FLOOR + 2, FLOOR + 3.4],
      [150, 92, 46],
      'y',
      {
        cell: 16,
        shade: false,
      },
    )
  for (const b of [-34, 30])
    s.board([cx - 36, cx + 45], [cy + b, cy + b + 5], [FLOOR + 1.2, FLOOR + 2], [112, 66, 32], 'x', {
      cell: 40,
      shade: false,
    })
  // Glass toward the room and a short pane beside the way in.
  const tall = 172
  s.steel([x[1] - 1.4, x[1] + 1.4], y, [FLOOR, FLOOR + 2.4])
  s.steel([x[1] - 1.4, x[1] + 1.4], y, [tall, tall + 2.6])
  s.steel([x[1] - 1.4, x[1] + 1.4], [y[1] - 2.6, y[1]], [FLOOR, tall])
  s.steel([x[1] - 1.4, x[1] + 1.4], [-779, -777], [FLOOR, tall])
  s.steel([x[0], x[1]], [y[1] - 2, y[1]], [tall, tall + 2.6])
  s.steel([-1050, -1047.6], [y[1] - 2, y[1]], [FLOOR, tall])
  s.pane([
    [x[1], y[0] + 3, FLOOR + 2],
    [x[1], y[1], FLOOR + 2],
    [x[1], y[1], tall],
    [x[1], y[0] + 3, tall],
  ])
  s.pane([
    [x[0] + 9, y[1] - 1, FLOOR + 2],
    [-1049, y[1] - 1, FLOOR + 2],
    [-1049, y[1] - 1, tall],
    [x[0] + 9, y[1] - 1, tall],
  ])
  // Black fittings.
  const k = small.kit,
    face = x[0] + 9,
    fit = (a, b, r, o) => k.rod('Renk', a, b, r, BLACK, { around: 12, gloss: 0.14, ...o })
  fit([face, cy, 60], [face + 5, cy, 60], 3.2)
  k.box('Renk', [face + 4, face + 9], [cy - 15, cy + 15], [57.4, 62.6], BLACK, {
    soft: 1,
    gloss: 0.14,
    shade: false,
  })
  for (const b of [-1, 1]) fit([face + 6.5, cy + b * 15, 60], [face + 6.5, cy + b * 21, 60], 2.7)
  fit([face + 5, cy, 62], [face + 5, cy, 181], 1.1)
  k.tube(
    'Renk',
    [0, 1, 2, 3, 4].map((n) => {
      const a = (n / 4) * (Math.PI / 2)
      return [face + 5 + 8 * (1 - Math.cos(a)), cy, 181 + 8 * Math.sin(a)]
    }),
    1.1,
    BLACK,
    { around: 8 },
  )
  fit([face + 13, cy, 189], [cx + 4, cy, 189], 1.1)
  fit([cx + 4, cy, 189], [cx + 4, cy, 181], 1.6)
  k.at([cx + 4, cy, 178.5], AXES, () =>
    k.lathe(
      'Renk',
      [
        [0, 0],
        [15, 0],
        [15, 0],
        [15, 1.6],
        [15, 1.6],
        [3, 3.4],
        [0, 3.4],
      ],
      (a) => (a < 2 ? [60, 60, 62] : BLACK),
      { around: 28, gloss: 0.1 },
    ),
  )
  // Nozzles under the rain head, and fine threads of water.
  for (let q = 1; q < 40; q++) {
    const r = Math.sqrt(q / 40) * 13.4,
      a = q * 2.399963,
      at = [cx + 4 + r * Math.cos(a), cy + r * Math.sin(a)]
    k.rod('Renk', [...at, 178], [...at, 178.6], 0.45, CHROME, { around: 5 })
  }
  // The hand shower on its slide, with a hanging hose.
  fit([face + 3, cy + 28, 76], [face + 3, cy + 28, 146], 0.9)
  for (const h of [78, 143]) fit([face, cy + 28, h], [face + 3, cy + 28, h], 1.4)
  fit([face + 3, cy + 28, 131], [face + 8, cy + 28, 133], 1.3)
  fit([face + 8, cy + 28, 122], [face + 10, cy + 28, 142], 1.2)
  k.rod('Renk', [face + 9.6, cy + 28, 143], [face + 13, cy + 28, 142], 5, BLACK, { around: 18 })
  k.tube(
    'Renk',
    Array.from({ length: 13 }, (_, n) => {
      const t = n / 12
      return [
        face + 8 + 4 * Math.sin(t * Math.PI),
        cy + 28 - 20 * t,
        122 - 62 * t - 42 * Math.sin(t * Math.PI),
      ]
    }),
    0.7,
    [70, 72, 76],
    { around: 6 },
  )
  // Bottles in the niche.
  ;[
    [-803, 3, 17, paint(96, 60, 32)],
    [-794, 3, 15, paint(226, 220, 206)],
    [-784, 3.4, 12, paint(70, 92, 74)],
  ].forEach(([b, r, h, tint]) => {
    k.rod('Renk', [x[0] + 5, b, niche.z[0]], [x[0] + 5, b, niche.z[0] + h], r, tint, { around: 14 })
    k.rod('Renk', [x[0] + 5, b, niche.z[0] + h], [x[0] + 5, b, niche.z[0] + h + 3.4], 1, BLACK, {
      around: 8,
    })
    k.box(
      'Renk',
      [x[0] + 4.4, x[0] + 8.6],
      [b - 0.7, b + 0.7],
      [niche.z[0] + h + 3, niche.z[0] + h + 4],
      BLACK,
      { shade: false },
    )
  })
  k.box(
    'Yün',
    [x[0] + 3, x[0] + 8],
    [-772, -762],
    [niche.z[0], niche.z[0] + 3.4],
    paint(232, 214, 176),
    { soft: 1, shade: false },
  )
  // A woollen mat and a towel at hand.
  small.kit.box('Yün', [-1046, -966], [-708, -660], [FLOOR, FLOOR + 1.6], paint(214, 204, 186), {
    soft: 0.7,
    cell: 16,
    shade: false,
  })
  k.at([x[1] + 1.6, -745, 118], OUT['+x'], () => cloth(k, 40, 62, paint(222, 214, 198), 1))
  fit([x[1] + 1.4, -768, 118.6], [x[1] + 5.4, -768, 118.6], 0.9)
  fit([x[1] + 1.4, -722, 118.6], [x[1] + 5.4, -722, 118.6], 0.9)
  fit([x[1] + 5, -770, 118.6], [x[1] + 5, -720, 118.6], 0.9)
}
const AXES = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

// A towel over a bar. Local x runs along the bar, y out of the wall.
function cloth(kit, wide, long, tint, seed, stripe = 0.82) {
  const over = [
      [-long * 0.8, 1.4],
      [-long * 0.4, 1.5],
      [-1, 1.6],
      [1.2, 3.4],
      [-1, 5.4],
      [-long * 0.12, 5.7],
      [-long * 0.5, 6.1],
      [-long * 0.84, 6.4],
      [-long * 0.88, 6.45],
      [-long * 0.93, 6.5],
      [-long, 6.6],
    ],
    n = 12
  kit.skin(
    'Yün',
    over.map(([h, d]) =>
      Array.from({ length: n + 1 }, (_, k) => [
        -wide / 2 + (wide * k) / n,
        d + Math.max(0, -h / long) * 1.1 * Math.sin(k * 1.35 + seed),
        h + (h < -long * 0.7 ? 0.5 * Math.sin(k * 0.9 + seed) : 0),
      ]),
    ),
    (a) => tint.map((v) => v * (a === 8 ? stripe : 1)),
    {
      out: (at, a) => (a < 3 ? [0, -1, 0.1] : a === 3 ? [0, 0, 1] : [0, 1, 0.05]),
      uv: (p) => [p[0] * 0.012, p[2] * 0.012],
    },
  )
}
// A bathrobe on a peg. Local x runs along the wall, y out of it, z = 0 is the peg.
function robe(kit, tint, seed, long = 112) {
  const n = 28,
    light = mix(tint, [255, 255, 255], 0.22),
    dark = tint.map((v) => v * 0.45)
  // [height, half width, half depth, depth of the folds]
  const cut = [
    [-1, 2.6, 2, 0],
    [-4, 5.6, 3.4, 0],
    [-8, 11, 4.6, 0.1],
    [-13, 15.6, 5.8, 0.25],
    [-22, 16.4, 6.8, 0.4],
    [-40, 15.2, 7, 0.6],
    [-54, 13.6, 6.4, 0.7],
    [-60, 13.4, 6.2, 0.7],
    [-70, 14.8, 7, 1],
    [-88, 16.6, 7.8, 1.4],
    [-long + 3, 18.2, 8.4, 1.8],
    [-long, 18, 8.2, 1.8],
    [-long, 14, 5.6, 1.4],
  ]
  const at = ([h, w, d, fold], b) => {
    const a = (b / n) * TURN,
      out = 1 + (fold * Math.sin(a * 7 + seed * 1.7 + h * 0.02)) / w
    return [w * Math.cos(a) * out, 9 + d * Math.sin(a) * out, h]
  }
  const wool = (p) => [p[0] * 0.012, p[2] * 0.012]
  kit.skin(
    'Yün',
    cut.map((row) => Array.from({ length: n + 1 }, (_, b) => at(row, b % n))),
    (a) => (a === 12 ? dark : tint),
    { ring: true, out: (p, a) => (a === 12 ? [0, 0, -1] : [p[0], (p[1] - 9) * 2, 0.3]), uv: wool },
  )
  // Sleeves hang at the sides, with turned-up cuffs.
  for (const way of [-1, 1]) {
    const arm = [
      [12, 9, -11],
      [17, 9.6, -20],
      [19.6, 10.4, -36],
      [20.6, 11, -52],
      [21, 11.2, -61],
      [21, 11.2, -61],
      [21.1, 11.3, -70],
    ].map(([x, y, z]) => [x * way, y, z])
    kit.tube(
      'Yün',
      arm,
      (k) => [4.4, 5.4, 5.6, 5.8, 6, 6.7, 6.9][k],
      (a) => (a > 4 ? light : tint),
      { around: 12, flat: 0.72 },
    )
  }
  // The shawl collar runs from the neck to the belt, one side over the other.
  for (const way of [-1, 1]) {
    const line = [
      [4.4, 3, -3],
      [6.6, 4.8, -12],
      [5, 6.9, -28],
      [2, 7.4, -44],
      [-1.6, 7, -57],
    ].map(([x, d, z]) => [x * way, 9 + d + (way > 0 ? 1.1 : 0.6), z])
    kit.skin(
      'Yün',
      line.map(([x, y, z], k) =>
        [-1, 0, 1].map((e) => [x + e * way * [2.6, 3.6, 3.6, 3, 2.2][k], y + (e ? -0.6 : 0.5), z]),
      ),
      light,
      { out: () => [0, 1, 0.1], uv: wool },
    )
  }
  // The open edge below the belt, the belt and its two ends.
  const edge = cut.slice(7, 12).map(([h, , d]) => [1.6, 9 + d + 0.7, h])
  kit.tube('Yün', edge, 0.8, light, { around: 5 })
  kit.skin(
    'Yün',
    [-54.4, -56, -59.6, -61.2].map((h, k) =>
      Array.from({ length: n + 1 }, (_, b) => {
        const a = ((b % n) / n) * TURN,
          g = k === 0 || k === 3 ? 0 : 1.1
        return [(14.4 + g) * Math.cos(a), 9 + (7 + g) * Math.sin(a), h]
      }),
    ),
    light,
    { ring: true, out: (p) => [p[0], p[1] - 9, 0], uv: wool },
  )
  for (const [x, z, k] of [
    [3, -86, 0.4],
    [5.6, -80, -0.5],
  ])
    kit.skin(
      'Yün',
      [0, 0.35, 0.7, 1].map((t) =>
        [-1.7, 1.7].map((e) => [
          2.6 + (x - 2.6) * t + e,
          17.4 + k * Math.sin(t * 3),
          -58 + (z + 58) * t,
        ]),
      ),
      light,
      { out: () => [0, 1, 0], uv: wool },
    )
  // The loop on the peg.
  kit.tube(
    'Yün',
    [
      [-2.4, 8, -2],
      [-1.6, 6, 0.8],
      [1.6, 6, 0.8],
      [2.4, 8, -2],
    ],
    0.5,
    light,
    { around: 5 },
  )
}
// A rolled towel lying along local y, its spiral end toward the viewer.
function roll(kit, at, axes, r, long, tint) {
  kit.at(at, axes, () => {
    const rings = [0, 0.18, 0.2, 0.42, 0.44, 0.66, 0.68, 0.9, 1]
    kit.lathe(
      'Yün',
      [...rings.map((k) => [k * r, k === 1 ? 0.8 : 0]), [r, 0.8], [r * 1.02, long / 2], [r, long]],
      (a) => tint.map((v) => v * (a < 9 && a % 2 ? 0.62 : 1)),
      { around: 18, uv: (p) => [p[0] * 0.02, p[2] * 0.02] },
    )
  })
}

// Bench, pegs, robes and towels along the back wall and beside it.
export function changing(s, small) {
  const wall = ROOM.x[0],
    side = ROOM.y[1],
    k = small.kit,
    y = [-704, side - 2],
    seat = FLOOR + 45
  // The bench: three thick boards on black steel, with a light line below the edge.
  for (let n = 0; n < 4; n++)
    for (const b of [
      [y[0], (y[0] + y[1]) / 2 - 0.3],
      [(y[0] + y[1]) / 2 + 0.3, y[1]],
    ])
      s.board([wall + 2 + n * 11.2, wall + 12.4 + n * 11.2], b, [seat - 4.4, seat], BENCH, 'y', {
        cell: 16,
        soft: 0.7,
        shade: false,
      })
  s.solid([wall + 2, wall + 46], y, [seat - 4, seat - 0.5])
  for (const b of [y[0] + 8, (y[0] + y[1]) / 2, y[1] - 8]) {
    s.steel([wall + 1, wall + 44], [b - 2, b + 2], [seat - 8.4, seat - 4.4])
    s.steel([wall + 40, wall + 44], [b - 2, b + 2], [FLOOR, seat - 8.4], { cell: 20 })
  }
  s.strip(
    [wall + 42, wall + 44.4],
    [y[0] + 1, y[1] - 1],
    [seat - 7.2, seat - 5],
    'y',
    [0.35, 0, -0.94],
    { power: 10, away: 6 },
  )
  // Peg rail with a light line over it.
  const rail = FLOOR + 178
  s.board([wall, wall + 2.6], [y[0] + 4, y[1] - 4], [rail - 6, rail + 6], [150, 88, 42], 'y', {
    cell: 20,
    soft: 0.5,
    shade: false,
  })
  s.board([wall, wall + 9], [y[0] + 4, y[1] - 4], [rail + 14, rail + 16.6], [150, 88, 42], 'y', {
    cell: 20,
    shade: false,
  })
  s.strip([wall + 6, wall + 8], [y[0] + 6, y[1] - 6], [rail + 12.8, rail + 14], 'y', [0.45, 0, -0.9], {
    power: 12,
    away: 8,
    tone: CANDLE,
    tint: [255, 214, 128],
  })
  const pegs = Array.from({ length: 7 }, (_, n) => y[0] + 24 + n * 34.5)
  for (const b of pegs) {
    k.rod('Renk', [wall + 2, b, rail], [wall + 9, b, rail + 1], 1.1, BLACK, { around: 10 })
    k.rod('Renk', [wall + 9, b, rail + 1], [wall + 10.4, b, rail + 1.2], 2, BLACK, { around: 12 })
  }
  const robes = [paint(240, 234, 222), paint(196, 170, 138), paint(240, 234, 222), paint(104, 122, 112)]
  robes.forEach((tint, n) =>
    k.at([wall + 1, pegs[[0, 1, 3, 4][n]], rail + 1], OUT['+x'], () =>
      robe(k, tint, n + 1, n === 1 ? 104 : 112),
    ),
  )
  const hung = (b, tint, seed) =>
    k.at([wall + 4, b, rail - 1], OUT['+x'], () => cloth(k, 25, 74, tint, seed))
  hung(pegs[2], paint(150, 82, 62), 2)
  hung(pegs[5], paint(240, 234, 222), 4)
  // A felt sauna hat on the last peg.
  k.at([wall + 10, pegs[6], rail - 14], AXES, () =>
    k.lathe(
      'Yün',
      [
        [13, 0],
        [12.4, 1],
        [9, 3.4],
        [8.4, 8],
        [6.6, 14],
        [2, 18],
        [0, 18.4],
      ],
      (a) => paint(128, 124, 116).map((v) => v * (a === 3 ? 0.6 : 1)),
      { around: 20, uv: (p) => [p[0] * 0.02, p[1] * 0.02] },
    ),
  )
  // Slippers wait below, folded towels lie on the bench.
  for (const [n, b] of [-690, -640, -606, -540].entries())
    for (const e of [0, 11])
      slipper(
        k,
        [wall + 37 + (n % 2) * 3, b + e, FLOOR],
        n % 2 ? paint(222, 214, 198) : paint(150, 82, 62),
      )
  ;[LINEN, paint(196, 170, 138), LINEN].forEach((tint, n) =>
    k.box(
      'Yün',
      [wall + 10 + n, wall + 40 - n],
      [y[1] - 34 + n, y[1] - 8 - n],
      [seat + n * 5, seat + 4.8 + n * 5],
      tint,
      { soft: 1.6, cell: 20, shade: false },
    ),
  )
  // Shelves with rolled towels and jars on the wall toward the house.
  const shelf = [-1034, -904]
  ;[FLOOR + 116, FLOOR + 152].forEach((h, row) => {
    s.board(shelf, [side - 27, side], [h - 3, h], BENCH, 'x', { cell: 16, soft: 0.5, shade: false })
    s.solid(shelf, [side - 27, side], [h - 3, h])
    for (const x of [shelf[0] + 12, shelf[1] - 12]) {
      s.steel([x - 1, x + 1], [side - 25, side], [h - 5, h - 3])
      s.steel([x - 1, x + 1], [side - 2, side], [h - 18, h - 5])
    }
    s.strip(
      [shelf[0] + 2, shelf[1] - 2],
      [side - 5, side - 3.4],
      [h - 4.4, h - 3],
      'x',
      [0, -0.5, -0.86],
      { power: 4.5, tone: CANDLE },
    )
    const tints = [LINEN, paint(196, 170, 138), paint(150, 82, 62), LINEN, paint(104, 122, 112)]
    const axes = [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ]
    if (!row)
      for (let n = 0; n < 7; n++)
        roll(k, [shelf[0] + 9 + n * 15, side - 25, h + 7], axes, 7, 23, tints[n % 5])
    if (!row)
      for (let n = 0; n < 6; n++)
        roll(k, [shelf[0] + 16.5 + n * 15, side - 25, h + 19.4], axes, 7, 23, tints[(n + 2) % 5])
    if (row) {
      for (const [n, x] of [0, 13, 26].entries()) {
        k.rod(
          'Renk',
          [shelf[0] + 12 + x, side - 13, h],
          [shelf[0] + 12 + x, side - 13, h + 14 - n * 2],
          5,
          paint(188, 196, 186),
          { around: 16, gloss: 0.12 },
        )
        k.rod(
          'Meşe',
          [shelf[0] + 12 + x, side - 13, h + 14 - n * 2],
          [shelf[0] + 12 + x, side - 13, h + 16.4 - n * 2],
          5.2,
          BENCH,
          { around: 16 },
        )
      }
      candle(small, [shelf[1] - 52, side - 13, h], 9)
      candle(small, [shelf[1] - 40, side - 15, h], 6)
      fern(small, [shelf[1] - 16, side - 14, h])
    }
  })
  // The room itself is lit softly from the joint over the bench.
  for (const [a, b] of [
    [-7, -7],
    [7, -7],
    [7, 7],
    [-7, 7],
  ])
    s.lamp([-880 + a, -600 + b, CEILING - 4], [0, 0, -1], CANDLE, 1150)
  s.kit.at([-880, -600, CEILING - 3.4], AXES, () =>
    s.kit.lathe(
      'Renk',
      [
        [0, 0],
        [9, 0],
        [9, 0],
        [10, 0.4],
        [10, 3.4],
      ],
      (a) => (a < 2 ? [255, 224, 158] : BLACK),
      { around: 24, gloss: -1 },
    ),
  )
}
function slipper(kit, [x, y, z], tint) {
  const sole = [
    [-13, -3.6, 2],
    [-13, 3.6, 2],
    [2, 4, 3],
    [13, 4.4, 4],
    [13, -4.4, 4],
    [2, -4, 3],
  ]
  kit.at([x, y, z], AXES, () => {
    kit.prism(
      'Yün',
      sole.map(([a, b]) => [a, b]),
      [0, 1.8],
      tint.map((v) => v * 0.8),
      { side: [60, 46, 34] },
    )
    kit.skin(
      'Yün',
      [0, 0.5, 1].map((t) =>
        Array.from({ length: 7 }, (_, k) => {
          const a = (k / 6) * Math.PI
          return [1 + t * 11.4, 4.4 * Math.cos(a), 1.6 + (5.4 - t * 2.6) * Math.sin(a)]
        }),
      ),
      tint,
      { out: (p) => [0, p[1], p[2]], uv: (p) => [p[0] * 0.02, p[1] * 0.02] },
    )
  })
}
function candle(s, [x, y, z], h) {
  s.kit.rod('Renk', [x, y, z], [x, y, z + h], 3.4, paint(244, 232, 206), { around: 14 })
  s.kit.at([x, y, z + h], AXES, () =>
    s.kit.lathe(
      'Renk',
      [
        [0.3, 0.2],
        [0.9, 1.4],
        [0.5, 3],
        [0, 4.4],
      ],
      (a) =>
        [
          [255, 120, 20],
          [255, 206, 92],
          [255, 230, 150],
          [255, 190, 70],
        ][a],
      { around: 8, gloss: -1 },
    ),
  )
  s.lamp([x, y, z + h + 4], null, FIRE, 90)
}
function fern(s, [x, y, z]) {
  const { kit, rand } = s
  kit.at([x, y, z], AXES, () =>
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [4.6, 0],
        [4.6, 0],
        [6, 9],
        [5.4, 9],
        [5, 8],
        [0, 8],
      ],
      (a) => (a > 5 ? [22, 12, 7] : paint(168, 150, 130)),
      { around: 16 },
    ),
  )
  for (let n = 0; n < 16; n++) {
    const a = rand() * TURN,
      long = 9 + rand() * 7,
      tint = paint(62 + rand() * 40, 110 + rand() * 40, 58)
    const spine = [0, 0.35, 0.7, 1].map((t) => [
      x + Math.cos(a) * long * t * 0.8,
      y + Math.max(-14, Math.min(9, Math.sin(a) * long * t * 0.8)),
      z + 8 + Math.sin(t * 2.3) * long * 0.7,
    ])
    kit.skin(
      'Renk',
      spine.map((p, k) =>
        [-1, 1].map((e) => add(p, [-Math.sin(a) * e, Math.cos(a) * e, 0], [0.5, 1.8, 1.4, 0.05][k])),
      ),
      tint,
      { out: () => [0, 0, 1] },
    )
  }
}

// The hot room: three lit steps to sit on, the stones and the place to draw water.
export function hot(s, small) {
  const { kit } = s,
    wall = ROOM.x[0],
    y = [ROOM.y[0], SPLIT[0]],
    half = (y[0] + y[1]) / 2,
    steps = [
      { x: [-980, -936], z: FLOOR + 36 },
      { x: [-1024, -980], z: FLOOR + 72 },
      { x: [wall, -1024], z: FLOOR + 108 },
    ]
  steps.forEach(({ x: [from, to], z }, n) => {
    const below = n ? steps[n - 1].z : FLOOR,
      count = Math.round((to - from) / 11),
      pitch = (to - from + (n < 2 ? 0 : 0)) / count
    for (const b of [
      [y[0], half - 0.3],
      [half + 0.3, y[1]],
    ]) {
      for (let k = 0; k < count; k++)
        s.board(
          [from + k * pitch + 0.5, from + (k + 1) * pitch - 0.5 + (k === count - 1 ? 2.4 : 0)],
          b,
          [z - 3.6, z],
          BENCH,
          'y',
          {
            cell: 13,
            soft: 0.6,
            shade: false,
            spread: 0.12,
          },
        )
      // The riser, three boards high.
      const high = (z - 3.6 - below) / 3
      for (let k = 0; k < 3; k++)
        s.board(
          [to - 2, to],
          b,
          [below + k * high + 0.3, below + (k + 1) * high - 0.3],
          BENCH.map((v) => v * 0.94),
          'y',
          {
            cell: 9,
            shade: false,
            skip: '-x-y+y',
          },
        )
    }
    kit.box('Renk', [from, to - 2.2], y, [z - 4.4, z - 4], [8, 4, 2], {
      cell: 200,
      skip: '-x+x-y+y-z',
      shade: false,
    })
    s.solid([from, to - 0.5], y, [below, z - 0.3])
    // The light line below each edge, as in the old sauna.
    s.strip([to, to + 0.9], [y[0] + 3, y[1] - 3], [z - 7.4, z - 4.6], 'y', [0.62, 0, -0.78], {
      power: 15,
      away: 9,
    })
  })
  // A slatted back rest, lit from behind.
  const top = steps[2].z,
    rest = [top + 14, top + 62],
    slats = 30
  for (const h of [rest[0] + 6, rest[1] - 9])
    s.board([wall, wall + 3], [y[0] + 8, y[1] - 8], [h, h + 4], LINING, 'y', { cell: 24, shade: false })
  for (let k = 0; k < slats; k++) {
    const b = y[0] + 9 + ((y[1] - y[0] - 18) * k) / slats
    s.board([wall + 3, wall + 5.4], [b, b + 7.4], rest, [178, 108, 52], 'z', { cell: 12, shade: false })
  }
  s.strip(
    [wall + 1, wall + 2.4],
    [y[0] + 9, y[1] - 9],
    [rest[1] - 2, rest[1] - 0.6],
    'y',
    [0.3, 0, 0.95],
    { power: 17, away: 6, hidden: true },
  )
  s.strip(
    [wall + 1, wall + 2.4],
    [y[0] + 9, y[1] - 9],
    [rest[0] + 0.6, rest[0] + 2],
    'y',
    [0.3, 0, -0.95],
    { power: 9, away: 5, hidden: true },
  )
  // Head rest, towels and birch twigs on the benches.
  const k = small.kit
  for (const b of [-1130, -930]) headrest(s, [wall + 8, b, top])
  k.box('Yün', [-1022, -937], [-1010, -958], [0, 0.1], LINEN, { shade: false, skip: '-x+x-y+y-z+z' })
  spread(k, steps, [-1000, -954], LINEN)
  spread(k, steps, [-1120, -1080], paint(196, 170, 138))
  whisk(small, [-960, -890, steps[0].z])

  stones(s, small)
  water(s, small)
  gauges(small)
}
// A towel laid over the two upper seats.
function spread(kit, steps, [a, b], tint) {
  const [, mid, top] = steps,
    line = [
      [top.x[1] - 34, top.z + 0.7],
      [top.x[1] - 12, top.z + 0.8],
      [top.x[1] + 1.6, top.z + 0.8],
      [top.x[1] + 3.2, top.z - 0.6],
      [top.x[1] + 3.5, top.z - 9],
      [top.x[1] + 3.8, top.z - 17],
      [top.x[1] + 4, top.z - 18.6],
      [top.x[1] + 4.1, top.z - 21],
      [top.x[1] + 4.2, mid.z + 11],
    ]
  kit.skin(
    'Yün',
    line.map(([x, z], n) =>
      Array.from({ length: 11 }, (_, k) => [
        x + (n > 4 ? 0.5 * Math.sin(k * 1.4 + a) : 0),
        a + ((b - a) * k) / 10,
        z,
      ]),
    ),
    (n) => tint.map((v) => v * (n === 6 ? 0.7 : 1)),
    { out: (_, n) => (n < 3 ? [0, 0, 1] : [1, 0, 0.2]), uv: (p, n) => [p[1] * 0.012, n * 0.09] },
  )
}
function headrest(s, [x, y, z]) {
  for (let n = 0; n < 6; n++) {
    const t = n / 5
    s.board(
      [x + 1 + n * 5, x + 5 + n * 5],
      [y - 19, y + 19],
      [z + 11 - t * 9.4, z + 12.8 - t * 9.4],
      [196, 128, 66],
      'y',
      { cell: 20, shade: false },
    )
  }
  for (const b of [-14, 12])
    s.board([x + 1, x + 4], [y + b, y + b + 2], [z, z + 11], [160, 98, 46], 'z', { shade: false })
}
// Birch twigs tied to a whisk, for the old way to sweat.
function whisk(s, [x, y, z]) {
  const { kit, rand } = s
  for (let n = 0; n < 9; n++)
    kit.rod(
      'Renk',
      [x + 18 + rand() * 2, y + rand() * 3 - 1.5, z + 1.6 + rand() * 1.6],
      [x - 2, y + rand() * 5 - 2.5, z + 1.6 + rand() * 2],
      0.5,
      paint(140, 108, 78),
      { around: 5 },
    )
  kit.rod('Renk', [x + 6, y, z + 2.2], [x + 9, y, z + 2.2], 2.4, paint(206, 186, 146), { around: 10 })
  for (let n = 0; n < 90; n++) {
    const t = rand(),
      at = [x - t * 24, y + (rand() - 0.5) * (6 + t * 16), z + 0.8 + rand() * 5 * (1 - t * 0.4)],
      a = Math.PI + (rand() - 0.5) * 1.6,
      long = 3.4 + rand() * 2,
      way = [Math.cos(a), Math.sin(a), (rand() - 0.5) * 0.5],
      side = [-Math.sin(a) * 1.3, Math.cos(a) * 1.3, (rand() - 0.5) * 0.9]
    kit.face(
      'Renk',
      [
        at,
        add(add(at, way, long / 2), side),
        add(at, way, long),
        add(add(at, way, long / 2), side, -1),
      ],
      [0, 0, 1],
      paint(66 + rand() * 46, 104 + rand() * 36, 44),
    )
  }
}

const HEATER = [-748, -1121]
function stones(s, small) {
  const { kit } = s,
    k = small.kit,
    [cx, cy] = HEATER,
    r = 28
  // Stone plinth and a stone shield on the wall behind.
  kit.box('Taş', [cx - 44, cx + 44], [ROOM.y[0], cy + 42], [FLOOR, FLOOR + 5], SLATE, {
    cell: 12,
    soft: 0.6,
    shade: false,
  })
  kit.box(
    'Kaba taş',
    [cx - 48, ROOM.x[1]],
    [ROOM.y[0], ROOM.y[0] + 5],
    [FLOOR + 5, FLOOR + 168],
    [128, 116, 106],
    { cell: 11, shade: false },
  )
  // The lower body: black steel with glowing slots on every side.
  const low = FLOOR + 9,
    rim = FLOOR + 58
  kit.box('Renk', [cx - r + 4, cx + r - 4], [cy - r + 4, cy + r - 4], [low, rim], [255, 74, 10], {
    cell: 12,
    gloss: -1,
    shade: false,
  })
  s.solid([cx - r, cx + r], [cy - r, cy + r], [low, rim + 28])
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      s.steel(
        [cx + a * r - 2.4, cx + a * r + 2.4],
        [cy + b * r - 2.4, cy + b * r + 2.4],
        [FLOOR + 5, rim + 40],
        { cell: 14 },
      )
    }
  for (let n = 0; n < 7; n++) {
    const d = -r + 3.4 + n * 7.4
    for (const e of [-1, 1]) {
      kit.box('Renk', [cx + d, cx + d + 6.2], [cy + e * r - 1, cy + e * r + 1], [low, rim], BLACK, {
        cell: 14,
        gloss: 0.05,
        shade: false,
      })
      kit.box('Renk', [cx + e * r - 1, cx + e * r + 1], [cy + d, cy + d + 6.2], [low, rim], BLACK, {
        cell: 14,
        gloss: 0.05,
        shade: false,
      })
    }
  }
  // The basket: open bars, and stones up to a heap.
  for (const h of [rim, rim + 14, rim + 27, rim + 38])
    for (const e of [-1, 1]) {
      kit.box(
        'Renk',
        [cx - r - 1.6, cx + r + 1.6],
        [cy + e * r - 1.4, cy + e * r + 1.4],
        [h, h + 2.4],
        BLACK,
        { cell: 14, shade: false },
      )
      kit.box(
        'Renk',
        [cx + e * r - 1.4, cx + e * r + 1.4],
        [cy - r - 1.6, cy + r + 1.6],
        [h, h + 2.4],
        BLACK,
        { cell: 14, shade: false },
      )
    }
  for (let n = 1; n < 6; n++)
    for (const e of [-1, 1]) {
      const d = -r + (n * 2 * r) / 6
      k.rod('Renk', [cx + d, cy + e * r, rim], [cx + d, cy + e * r, rim + 38], 0.6, BLACK, {
        around: 6,
      })
      k.rod('Renk', [cx + e * r, cy + d, rim], [cx + e * r, cy + d, rim + 38], 0.6, BLACK, {
        around: 6,
      })
    }
  const greys = [
    paint(104, 102, 104),
    paint(128, 122, 118),
    paint(84, 84, 90),
    paint(146, 134, 124),
    paint(112, 96, 88),
  ]
  const layers = [
    [5, 6, 1.5],
    [5, 15, 0.9],
    [5, 24, 0.5],
    [5, 33, 0.25],
    [4, 42, 0.1],
    [3, 49, 0],
    [2, 55, 0],
  ]
  for (const [n, h, heat] of layers) {
    const pitch = 9.8
    for (let a = 0; a < n; a++)
      for (let b = 0; b < n; b++) {
        const inner = a > 0 && b > 0 && a < n - 1 && b < n - 1
        if (inner && h < 30) continue
        const at = [a, b].map((v) => (v - (n - 1) / 2) * pitch + (small.rand() - 0.5) * 2.4)
        pebble(
          k,
          [cx + at[0], cy + at[1], rim + h + (small.rand() - 0.5) * 3],
          5.3 + small.rand() * 1.5,
          small.rand,
          greys[Math.floor(small.rand() * 5)],
          heat,
        )
      }
  }
  // The core glows through the gaps low in the heap.
  kit.box('Renk', [cx - 17, cx + 17], [cy - 17, cy + 17], [rim, rim + 24], [226, 54, 8], {
    cell: 40,
    gloss: -1,
    shade: false,
  })
  for (const [dx, dy] of [
    [-1, 0],
    [0, 1],
    [1, 0],
  ])
    s.lamp([cx + dx * (r + 5), cy + dy * (r + 5), rim - 14], [dx, dy, 0], FIRE, 1500)
  s.lamp([cx, cy, rim + 64], [0, 0, 1], FIRE, 900)
  // An oak guard keeps the visitor off.
  const [gx, gy] = [cx - 43, cy + 41]
  for (const h of [FLOOR + 34, FLOOR + 66]) {
    s.board([gx - 1.6, gx + 1.6], [ROOM.y[0] + 5, gy + 1.6], [h, h + 6], BENCH, 'y', {
      cell: 14,
      soft: 0.6,
      shade: false,
    })
    s.board([gx - 1.6, cx + 46], [gy - 1.6, gy + 1.6], [h, h + 6], BENCH, 'x', {
      cell: 14,
      soft: 0.6,
      shade: false,
    })
  }
  for (const at of [
    [gx, gy],
    [cx + 46, gy],
  ])
    s.board([at[0] - 2, at[0] + 2], [at[1] - 2, at[1] + 2], [FLOOR + 5, FLOOR + 74], BENCH, 'z', {
      cell: 14,
      soft: 0.6,
      shade: false,
    })
}
// A stone trough with a brass tap, the oak bucket and two ladles.
function water(s, small) {
  const { kit } = s,
    k = small.kit,
    back = ROOM.y[0],
    x = [-900, -808],
    y = [back, back + 42],
    top = FLOOR + 60,
    bowl = { x: [-892, -852], y: [back + 8, back + 35] },
    grey = paint(196, 190, 180)
  const block = (a, b, h, o) => kit.box('Taş', a, b, h, grey, { cell: 12, shade: false, ...o })
  block(x, y, [FLOOR, top - 14])
  for (const [a, b] of [
    [[x[0], bowl.x[0]], y],
    [[bowl.x[1], x[1]], y],
    [bowl.x, [y[0], bowl.y[0]]],
    [bowl.x, [bowl.y[1], y[1]]],
  ])
    block(a, b, [top - 14, top])
  s.solid(x, y, [FLOOR, top - 0.5])
  kit.box('Renk', bowl.x, bowl.y, [top - 14, top - 5], WATER, {
    cell: 8,
    skip: '-x+x-y+y-z',
    shade: false,
    gloss: 0.25,
  })
  for (const [a, b] of [
    [-880, 0.5],
    [-866, 0.62],
  ])
    k.tube(
      'Renk',
      Array.from({ length: 16 }, (_, n) => [
        a + 4 * Math.cos((n / 16) * TURN),
        back + 22 + 3.2 * Math.sin((n / 16) * TURN),
        top - 4.9,
      ]),
      0.22,
      mix(WATER, [255, 255, 255], b),
      { around: 4, closed: true },
    )
  // The tap, with a thin stream into the trough.
  const tap = [-872, back, top + 24]
  k.rod('Renk', tap, add(tap, [0, 1.4, 0]), 4.4, BRASS, { around: 18, gloss: 0.3 })
  k.tube(
    'Renk',
    [
      [0, 1, 0],
      [0, 10, 0],
      [0, 15, -0.6],
      [0, 18, -3.4],
      [0, 18.6, -7.4],
    ].map((v) => add(tap, v)),
    1.7,
    BRASS,
    { around: 10, gloss: 0.3 },
  )
  k.rod('Renk', add(tap, [0, 7, 0]), add(tap, [0, 7, 5]), 1.1, BRASS, { around: 8, gloss: 0.3 })
  k.rod('Renk', add(tap, [-4.6, 7, 5.4]), add(tap, [4.6, 7, 5.4]), 0.9, BRASS, {
    around: 8,
    gloss: 0.3,
  })
  k.rod(
    'Renk',
    add(tap, [0, 18.6, -7]),
    add(tap, [0, 18.6, -28.6]),
    0.5,
    mix(WATER, [255, 255, 255], 0.55),
    { around: 6, gloss: 0.3 },
  )
  // The bucket: staves, two hoops, a rope handle.
  const b = [-829, back + 21, top]
  k.at(b, AXES, () => {
    const n = 18
    k.lathe(
      'Meşe',
      [
        [10, 0],
        [10, 0],
        [12.6, 22],
        [12.6, 22],
        [11.4, 22],
        [11.4, 22],
        [10.8, 15],
      ],
      (_, q) => BENCH.map((v) => v * (q % 2 ? 0.8 : 1.02)),
      { around: n, uv: (p, _, q) => [p[2] * 0.012, q * 0.06] },
    )
    k.lathe(
      'Renk',
      [
        [11.2, 16],
        [0, 16],
      ],
      WATER,
      { around: n, gloss: 0.25 },
    )
    for (const [h, r] of [
      [4, 10.7],
      [16, 12.1],
    ])
      k.lathe(
        'Renk',
        [
          [r, h],
          [r + 0.5, h],
          [r + 0.5, h],
          [r + 0.8, h + 2.4],
          [r + 0.3, h + 2.4],
        ],
        BLACK,
        { around: n },
      )
    k.tube(
      'Renk',
      Array.from({ length: 9 }, (_, q) => {
        const a = (q / 8) * Math.PI
        return [0, 12.6 * Math.cos(a), 20 + 13 * Math.sin(a)]
      }),
      0.8,
      paint(206, 186, 146),
      { around: 6 },
    )
  })
  // One ladle leans in the bucket, a brass one hangs on the wall.
  ladle(k, add(b, [1, 0, 14]), unit([-0.62, 0.34, 0.72]), [172, 104, 50], 40)
  const hook = [-822, back + 1, FLOOR + 146]
  k.rod('Renk', hook, add(hook, [0, 4, 0.6]), 0.7, BLACK, { around: 6 })
  ladle(k, add(hook, [0, 3, -43]), [0, 0.02, 1], BRASS, 42)
  // Oils to drip into the water.
  for (const [n, a] of [-845, -808.5 - 6].entries()) {
    k.rod(
      'Renk',
      [a, back + 6, top],
      [a, back + 6, top + 8],
      2,
      n ? paint(70, 92, 74) : paint(110, 64, 28),
      { around: 12, gloss: 0.15 },
    )
    k.rod('Renk', [a, back + 6, top + 8], [a, back + 6, top + 11], 0.9, BLACK, { around: 8 })
  }
}
// A round cup at `at` with its handle running along `way`.
function ladle(kit, at, way, tint, long) {
  const wood = tint !== BRASS,
    name = wood ? 'Meşe' : 'Renk'
  kit.at(at, AXES, () =>
    kit.lathe(
      name,
      [
        [0, -4],
        [4, -3.4],
        [5.6, 0],
        [5.8, 3],
        [5, 3],
        [4.6, 0],
        [0, -2.6],
      ],
      (a) => tint.map((v) => v * (a > 3 ? 0.6 : 1)),
      { around: 16, gloss: wood ? 0 : 0.3 },
    ),
  )
  const from = add(add(at, [0, 0, 1.6]), way, 4.6)
  kit.rod(name, from, add(from, way, long), 0.9, tint, { around: 8, end: 1.2, gloss: wood ? 0 : 0.3 })
}
// Thermometer, hygrometer and an hourglass on the wall over the water.
function gauges(s) {
  const k = s.kit,
    wall = ROOM.y[0],
    z = FLOOR + 158
  k.box('Meşe', [-878, -834], [wall, wall + 2], [z - 11, z + 11], BENCH, {
    soft: 0.6,
    grain: 'x',
    cell: 12,
    shade: false,
  })
  for (const [x, tilt, red] of [
    [-867, 0.9, true],
    [-845, -0.5, false],
  ])
    k.at([x, wall + 2, z], FACE['+y'], () => {
      k.lathe(
        'Renk',
        [
          [0, 0.6],
          [7.4, 0.6],
          [7.4, 0.6],
          [8.4, 1.2],
          [8.6, 0],
        ],
        (a) => (a < 2 ? paint(244, 238, 224) : BRASS),
        { around: 26 },
      )
      for (let n = 0; n <= 10; n++) {
        const a = -0.7 + (n / 10) * (Math.PI + 1.4),
          [c, d] = [Math.cos(a), Math.sin(a)]
        k.rod(
          'Renk',
          [5.6 * c, 5.6 * d, 0.8],
          [6.8 * c, 6.8 * d, 0.8],
          0.16,
          red && n < 3 ? [190, 20, 12] : [20, 20, 20],
          { around: 4 },
        )
      }
      k.rod('Renk', [0, 0, 1], [6 * Math.sin(tilt), 6 * Math.cos(tilt), 1], 0.24, [170, 18, 10], {
        around: 4,
      })
      k.rod('Renk', [0, 0, 0.6], [0, 0, 1.6], 0.8, BRASS, { around: 8 })
    })
  // The hourglass turns on a small oak board.
  const at = [-812, wall, z + 4]
  k.box('Meşe', [at[0] - 6, at[0] + 6], [wall, wall + 1.8], [at[2] - 15, at[2] + 15], BENCH, {
    soft: 0.5,
    shade: false,
  })
  k.at([at[0], wall + 6, at[2]], AXES, () => {
    for (const e of [-1, 1]) {
      k.lathe(
        'Renk',
        [
          [0.5, 0],
          [3.4, e * 5],
          [3.6, e * 10],
        ],
        [150, 176, 180],
        { around: 12, gloss: 0.2 },
      )
      k.rod('Meşe', [0, 0, e * 10], [0, 0, e * 11.6], 4.4, BENCH, { around: 14 })
    }
    k.lathe(
      'Renk',
      [
        [3.62, -10],
        [3.3, -5.6],
        [0, -3.6],
      ],
      paint(214, 150, 112),
      { around: 12 },
    )
  })
  k.rod('Renk', [at[0], wall + 1, at[2]], [at[0], wall + 4, at[2]], 1, BRASS, { around: 8 })
}
export { BENCH, LED, AMBER }
