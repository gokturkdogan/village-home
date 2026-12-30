// The sauna behind the garage. It stands square to the rear face of the house, its long glazed
// side looks over the garden and its far window at the mountains. From the house outward: the
// log bay, the changing room with stove and shower, the hot room. Its furniture is in
// avlu-sauna-ic.mjs, the wood in avlu-sauna-odun.mjs, the light in avlu-sauna-isik.mjs.
// Sizes are design centimetres: x right, y toward the road, z up. The building is drawn on a
// plan of its own and then set ASIDE centimetres toward the left wall, so that one person can
// pass behind it, and AWAY centimetres from the house, near the rear fence. The hot tub in
// avlu-havuz.mjs shares its lamps, its shadows and the grass around both.
import { GROUND, SCALE, STEEL, add, paint, random } from './avlu-sekil.mjs'
import { Kit, smooth, write } from './avlu-kati.mjs'
import { AMBER, CANDLE, Glow, bake } from './avlu-sauna-isik.mjs'
import { changing, hot, shower, stove } from './avlu-sauna-ic.mjs'
import { logBay } from './avlu-sauna-odun.mjs'
import { hottub } from './avlu-havuz.mjs'

export const AWAY = 400,
  ASIDE = 264
const SET = [ASIDE, AWAY, 0]
export const FLOOR = -33,
  CEILING = 199
export const BODY = { x: [-1100, -680], y: [-1190, -430] },
  ROOM = { x: [-1086, -694], y: [-1176, -444] },
  SPLIT = [-850, -840], // the wall between both rooms
  STOVE = { y: [-582, -462], fire: [-552, -492], z: [3, 55] },
  ROOF = { x: [-1124, -562], y: [-1214, -262], z: 205 }
// Hinges. src/gates.ts turns the leaves.
export const DOORS = {
  front: { node: 'kapi-sauna', at: [-687, -609, 0], length: 90 },
  inner: { node: 'kapi-sicak-oda', at: [-712, -845, 0], length: 86 },
}
export const CLAD = [138, 74, 30],
  LINING = [172, 104, 50],
  BLACK = [12, 12, 13],
  GLASS = [92, 112, 124],
  LED = [233, 204, 83] // the light strips of the old sauna
const HEAD = 175, // upper edge of doors and glass
  GAP = [40, 20, 8]

// Everything drawn in one go shares its random numbers and its list of lamps.
export class Site {
  kit = new Kit()
  spots = []
  constructor(seed) {
    this.rand = random(seed)
  }
  tone(tint, spread = 0.16) {
    const k = 1 - spread / 2 + this.rand() * spread
    return tint.map((v) => v * k)
  }
  // One board. The oak picture is stretched when needed, so its edge never crosses the board.
  board(x, y, z, tint, grain, options = {}) {
    const [low, high] = { x, y, z }[grain],
      scale = Math.min(SCALE.Meşe, 0.96 / (high - low)),
      free = 0.96 - (high - low) * scale
    this.kit.box('Meşe', x, y, z, this.tone(tint, options.spread), {
      grain,
      scale,
      offset: [0.02 - low * scale + this.rand() * free, this.rand()],
      ...options,
    })
  }
  // Boards side by side over a flat face. `range` names the two directions of the face.
  lining(axis, at, way, range, grain, tint, options = {}) {
    const { pitch = 9.6, gap = 0.4, cell = 17, piece = 0, depth = 0, spread } = options,
      names = 'xyz',
      other = [...names].find((n) => n !== axis && n !== grain),
      [a, b] = range[other],
      [from, to] = range[grain],
      count = Math.max(1, Math.round((b - a) / pitch)),
      step = (b - a) / count,
      sign = way < 0 ? '-' : '+',
      ends = depth ? `-${grain}+${grain}` : `-${grain}+${grain}-${other}+${other}`,
      skip = (way < 0 ? '+' : '-') + axis + ends,
      deep = [at - way * depth, at].sort((p, q) => p - q)
    for (let k = 0; k < count; k++) {
      const cuts = [from]
      if (piece) for (let c = from + piece * (1 - (k % 3) / 3); c < to - 20; c += piece) cuts.push(c)
      cuts.push(to)
      for (let n = 1; n < cuts.length; n++) {
        const box = {
          [axis]: deep,
          [other]: [a + k * step + gap / 2, a + (k + 1) * step - gap / 2],
          [grain]: [cuts[n - 1] + (n > 1 ? 0.2 : 0), cuts[n]],
        }
        this.board(box.x, box.y, box.z, tint, grain, { cell, skip, shade: false, spread })
      }
    }
    // Dark behind the joints.
    const back = { ...range, [axis]: [at - way * (depth + 0.4), at - way * (depth + 0.4)] }
    this.kit.box('Renk', back.x, back.y, back.z, GAP, {
      cell: 400,
      shade: false,
      skip: [...'xyz'].map((n) => (n === axis ? (way < 0 ? '+' : '-') + n : `-${n}+${n}`)).join(''),
    })
    return sign
  }
  // Throws a shadow and is never drawn.
  solid(x, y, z) {
    const corner = (i) => [x[i & 1], y[(i >> 1) & 1], z[(i >> 2) & 1]]
    this.kit.solid(
      Array.from({ length: 8 }, (_, i) => corner(i)),
      [
        [0, 1, 3],
        [0, 3, 2],
        [4, 5, 7],
        [4, 7, 6],
        [0, 1, 5],
        [0, 5, 4],
        [2, 3, 7],
        [2, 7, 6],
        [0, 2, 6],
        [0, 6, 4],
        [1, 3, 7],
        [1, 7, 5],
      ],
    )
  }
  steel(x, y, z, options) {
    this.kit.box('Renk', x, y, z, STEEL, { cell: 60, shade: false, ...options })
  }
  pane(corners) {
    this.kit.face('Cam', corners, [1, 0, 0], GLASS, { gloss: -1 })
  }
  // A light strip along `axis` that shines toward `dir`. Its light starts `away` from it, so it
  // also reaches the board it sits on.
  strip(x, y, z, axis, dir, { power = 1, tone = AMBER, tint = LED, hidden = false, away = 1.6 } = {}) {
    if (!hidden) this.kit.box('Renk', x, y, z, tint, { cell: 400, gloss: -1, shade: false })
    const span = { x, y, z },
      k = 'xyz'.indexOf(axis),
      [a, b] = span[axis],
      count = Math.max(1, Math.round((b - a) / 16)),
      middle = [x, y, z].map(([p, q]) => (p + q) / 2)
    for (let i = 0; i < count; i++) {
      const at = [...middle]
      at[k] = a + ((b - a) * (i + 0.5)) / count
      this.spots.push({ at: add(at, dir, away), dir, tone, power: (power * (b - a)) / count })
    }
  }
  lamp(at, dir, tone, power) {
    this.spots.push({ at, dir, tone, power })
  }
}

function shell(s) {
  const { kit } = s,
    { x, y } = BODY,
    [ix0, ix1] = ROOM.x,
    [iy0, iy1] = ROOM.y,
    low = FLOOR - 3,
    top = ROOF.z
  // Stone foot, a little behind the boards.
  for (const [a, b] of [
    [
      [x[0] + 3, x[0] + 5],
      [y[0] + 3, y[1] - 3],
    ],
    [
      [x[0] + 3, x[1] - 3],
      [y[0] + 3, y[0] + 5],
    ],
    [
      [x[0] + 3, x[1] - 3],
      [y[1] - 5, y[1] - 3],
    ],
  ])
    kit.box('Kaba taş', a, b, [-55, low + 1], [120, 108, 98], { cell: 40, shade: false })

  // Outside: upright thermowood boards with open joints. Corners are black steel.
  const up = [low, top]
  s.lining('x', x[0], -1, { y: [y[0] + 5, y[1] - 5], z: up }, 'z', CLAD, {
    depth: 2,
    gap: 1.1,
    cell: 40,
  })
  s.lining('y', y[1], 1, { x: [x[0] + 5, x[1] - 5], z: up }, 'z', CLAD, {
    depth: 2,
    gap: 1.1,
    cell: 30,
  })
  // The far wall has one wide window toward the mountains.
  const view = { x: [-1066, -888], z: [62, 160] }
  for (const [a, b] of [
    [[x[0] + 5, view.x[0]], up],
    [[view.x[1], x[1] - 5], up],
    [view.x, [low, view.z[0]]],
    [view.x, [view.z[1], top]],
  ])
    s.lining('y', y[0], -1, { x: a, z: b }, 'z', CLAD, { depth: 2, gap: 1.1, cell: 40 })
  for (const a of [
    [x[0], x[0] + 5],
    [x[1] - 5, x[1]],
  ])
    for (const b of [
      [y[0], y[0] + 5],
      [y[1] - 5, y[1]],
    ])
      s.steel(a, b, up, { cell: 40 })

  // Front, seen from the garden. Between the glass there is only the stove and a few boards.
  const open = [
    // from, to, lower edge
    { y: [-702, -606], door: true },
    { y: [-836, -706] },
    { y: [-1176, -854] },
  ]
  const closed = [
    [-462, -435],
    [-606, -582],
    [-854, -836],
  ]
  for (const b of closed) {
    s.lining('x', x[1], 1, { y: b, z: up }, 'z', CLAD, { depth: 2, gap: 1.1, cell: 24 })
    if (b[0] > SPLIT[1])
      s.lining('x', ix1, -1, { y: [b[0], Math.min(b[1], iy1)], z: [FLOOR, CEILING] }, 'z', LINING)
    s.solid([ix1, x[1]], b, up)
  }
  s.solid([ix1, x[1]], [y[0], y[0] + 14], up)
  s.steel([-693, -681], [-706, -702], [FLOOR, HEAD - 4], { cell: 30 })
  // The oak beam over all openings.
  for (const b of [
    [-836, -582],
    [-1185, -854],
  ]) {
    s.lining('x', x[1] + 1, 1, { y: b, z: [HEAD, top] }, 'y', [176, 104, 46], {
      depth: 3,
      pitch: 30,
      piece: 170,
      cell: 20,
    })
    s.lining('x', ix1, -1, { y: [Math.max(b[0], iy0), b[1]], z: [HEAD, CEILING] }, 'y', LINING, {
      pitch: 12,
      piece: 170,
    })
    s.solid([ix1, x[1]], b, [HEAD, top])
    s.steel([ix1, x[1]], b, [HEAD - 4, HEAD])
  }
  for (const { y: b, door } of open) {
    for (const c of [b[0], b[1] - 3]) s.steel([-692, -682], [c, c + 3], [FLOOR, HEAD - 4], { cell: 30 })
    if (door) {
      s.steel([-694, -680], b, [FLOOR - 3, FLOOR + 0.8])
      continue
    }
    s.steel([-692, -682], b, [FLOOR, FLOOR + 5])
    const count = Math.round((b[1] - b[0]) / 110)
    for (let k = 1; k < count; k++) {
      const c = b[0] + ((b[1] - b[0]) * k) / count
      s.steel([-691, -683], [c - 2, c + 2], [FLOOR + 5, HEAD - 4], { cell: 30 })
    }
    s.pane([
      [-687, b[0] + 3, FLOOR + 5],
      [-687, b[1] - 3, FLOOR + 5],
      [-687, b[1] - 3, HEAD - 4],
      [-687, b[0] + 3, HEAD - 4],
    ])
  }

  // Inside: upright lining boards, a warm stone floor and a boarded ceiling.
  const full = [FLOOR, CEILING]
  s.lining('x', ix0, 1, { y: [iy0, SPLIT[0]], z: full }, 'z', LINING, { cell: 13 })
  s.lining('x', ix0, 1, { y: [-715, iy1], z: full }, 'z', LINING, { cell: 14 })
  s.lining('y', iy1, -1, { x: [ix0, ix1], z: full }, 'z', LINING)
  for (const [a, b] of [
    [[ix0, view.x[0]], full],
    [[view.x[1], ix1], full],
    [view.x, [FLOOR, view.z[0]]],
    [view.x, [view.z[1], CEILING]],
  ])
    s.lining('y', iy0, 1, { x: a, z: b }, 'z', LINING, { cell: 14 })
  // The window: oak sides, a slim black frame.
  const [wx, wz] = [view.x, view.z]
  s.board(wx, [y[0], iy0 + 2], [wz[0] - 3, wz[0]], [186, 116, 58], 'x', { shade: false, cell: 24 })
  s.board(wx, [y[0], iy0 + 2], [wz[1], wz[1] + 3], [186, 116, 58], 'x', { shade: false, cell: 24 })
  for (const c of [wx[0] - 3, wx[1]])
    s.board([c, c + 3], [y[0], iy0 + 2], [wz[0] - 3, wz[1] + 3], [186, 116, 58], 'z', {
      shade: false,
      cell: 24,
    })
  for (const [a, b] of [
    [wx, [wz[0], wz[0] + 3]],
    [wx, [wz[1] - 3, wz[1]]],
    [[wx[0], wx[0] + 3], wz],
    [[wx[1] - 3, wx[1]], wz],
  ])
    s.steel(a, [-1186, -1181], b)
  s.pane([
    [wx[0], -1183, wz[0]],
    [wx[1], -1183, wz[0]],
    [wx[1], -1183, wz[1]],
    [wx[0], -1183, wz[1]],
  ])
  for (const [a, b] of [
    [[x[0], wx[0]], up],
    [[wx[1], x[1]], up],
    [wx, [low, wz[0]]],
    [wx, [wz[1], top]],
  ])
    s.solid(a, [y[0], iy0], b)
  s.solid([x[0], ix0], y, up)
  s.solid(x, [iy1, y[1]], up)

  for (const b of [
    [iy0, SPLIT[0]],
    [SPLIT[1], iy1],
  ]) {
    kit.box('Karo', ROOM.x, b, [FLOOR - 3, FLOOR], [150, 126, 104], {
      cell: 15,
      skip: '-x+x-y+y-z',
      shade: false,
    })
    s.lining(
      'z',
      CEILING,
      -1,
      { x: ROOM.x, y: b },
      'x',
      LINING.map((v) => v * 0.92),
      { piece: 196, cell: 18 },
    )
  }
  kit.box('Karo', [ix1, x[1]], [-702, -606], [FLOOR - 4, FLOOR], [150, 126, 104], {
    cell: 30,
    skip: '-z',
    shade: false,
  })
  s.solid(x, y, [FLOOR - 6, FLOOR - 0.5])

  // Between the rooms: tiles behind the shower, then glass and the door of the hot room.
  const [p0, p1] = SPLIT,
    inner = [-801, -709]
  s.lining('y', p0, -1, { x: [ix0, -954], z: full }, 'z', LINING, { cell: 13 })
  s.solid([ix0, -954], [p0 + 1, p1 - 1], full)
  s.lining('y', p0, -1, { x: [-954, ix1], z: [HEAD, CEILING] }, 'x', LINING, { pitch: 12, piece: 170 })
  s.lining('y', p1, 1, { x: [-954, ix1], z: [HEAD, CEILING] }, 'x', LINING, { pitch: 12, piece: 170 })
  s.solid([-954, ix1], [p0 + 1, p1 - 1], [HEAD, CEILING])
  s.lining('y', p0, -1, { x: [inner[1], ix1], z: [FLOOR, HEAD] }, 'z', LINING)
  s.lining('y', p1, 1, { x: [inner[1], ix1], z: [FLOOR, HEAD] }, 'z', LINING)
  for (const a of [
    [-957, -953],
    [inner[0] - 3, inner[0]],
    [inner[1], inner[1] + 3],
  ])
    s.steel(a, [p0 - 0.5, p1 + 0.5], [FLOOR, HEAD], { cell: 30 })
  s.steel([-957, inner[1] + 3], [p0 - 0.5, p1 + 0.5], [HEAD - 4, HEAD])
  s.steel([-953, inner[0] - 3], [p0 - 0.5, p1 + 0.5], [FLOOR, FLOOR + 5])
  s.steel(inner, [p0 - 0.5, p1 + 0.5], [FLOOR, FLOOR + 0.8])
  s.pane([
    [-953, -845, FLOOR + 5],
    [inner[0] - 3, -845, FLOOR + 5],
    [inner[0] - 3, -845, HEAD - 4],
    [-953, -845, HEAD - 4],
  ])
}

// A flat black roof that runs on over the terrace and the log bay.
function roof(s) {
  const { kit } = s,
    { x, y, z } = ROOF
  s.solid(x, y, [z, z + 12])
  kit.box('Renk', [x[0] + 2, x[1] - 2], [y[0] + 2, y[1] - 2], [z + 4, z + 14], [20, 20, 24], {
    cell: 80,
    skip: '-z',
    shade: false,
  })
  for (const [a, b] of [
    [x, [y[0], y[0] + 3]],
    [x, [y[1] - 3, y[1]]],
    [[x[0], x[0] + 3], y],
    [[x[1] - 3, x[1]], y],
  ])
    kit.box('Renk', a, b, [z - 3, z + 17], [13, 13, 15], { cell: 60, shade: false })
  for (let c = y[0] + 26; c < y[1] - 10; c += 42)
    kit.box('Renk', [x[0] + 3, x[1] - 3], [c, c + 3], [z + 14, z + 19], [24, 24, 29], {
      cell: 100,
      skip: '-z',
      shade: false,
    })
  // The boarded underside, with a light line all along the terrace.
  const under = { grain: 'y', tint: [160, 92, 40] },
    line = -628
  for (const [a, b] of [
    [
      [BODY.x[1], line - 2],
      [y[0] + 3, y[1] - 3],
    ],
    [
      [line + 2, x[1] - 3],
      [y[0] + 3, y[1] - 3],
    ],
    [
      [x[0] + 3, BODY.x[1]],
      [BODY.y[1], y[1] - 3],
    ],
    [
      [x[0] + 3, BODY.x[1]],
      [y[0] + 3, BODY.y[0]],
    ],
    [[x[0] + 3, BODY.x[0]], BODY.y],
  ])
    s.lining('z', z, -1, { x: a, y: b }, under.grain, under.tint, { piece: 230, cell: 24 })
  s.strip([line - 1.6, line + 1.6], [BODY.y[0] + 6, y[1] - 40], [z - 0.4, z + 1], 'y', [0, 0, -1], {
    power: 9,
    tone: CANDLE,
    tint: [255, 214, 128],
  })
}

function terrace(s) {
  const x = [BODY.x[1], -545],
    y = [BODY.y[0], -440]
  s.lining('z', FLOOR, 1, { x, y }, 'y', [146, 88, 44], {
    pitch: 13.5,
    gap: 0.9,
    piece: 245,
    depth: 2.6,
    cell: 20,
  })
  s.solid(x, y, [-45, FLOOR - 0.5])
  // The deck seems to float: its foot stands back in the dark over a light line.
  const { kit } = s
  kit.box('Renk', [x[0], x[1] - 9], y, [-54, FLOOR - 2.6], [10, 9, 8], {
    cell: 60,
    skip: '-z+z',
    shade: false,
  })
  for (const [a, b] of [
    [[x[1] - 1.5, x[1]], y],
    [x, [y[0], y[0] + 1.5]],
    [x, [y[1] - 1.5, y[1]]],
  ])
    s.board(a, b, [FLOOR - 9, FLOOR - 2.7], [118, 66, 30], a[1] - a[0] > 10 ? 'x' : 'y', {
      cell: 50,
      shade: false,
    })
  s.strip([x[1] - 6, x[1] - 4], [y[0] + 8, y[1] - 8], [FLOOR - 9, FLOOR - 7.6], 'y', [0.6, 0, -0.8], {
    power: 5,
  })
}

// Oak and black steel frames around glass. Each leaf hangs in its own node.
function leaf(kind) {
  const s = new Site(kind === 'front' ? 5 : 6),
    { at, length } = DOORS[kind],
    top = HEAD - 5,
    low = FLOOR + 1.4,
    front = kind === 'front'
  // `a` runs from the hinge along the closed leaf, `d` is its depth.
  const box = (a, d, z, draw) => {
    const along = [-a[1], -a[0]]
    draw(
      ...(front
        ? [d.map((v) => v + at[0]), along.map((v) => v + at[1])]
        : [along.map((v) => v + at[0]), d.map((v) => v + at[1])]),
      z,
    )
  }
  const frame = (a, d, z, grain) =>
    box(a, d, z, (x, y, h) =>
      front
        ? s.steel(x, y, h, { cell: 24 })
        : s.board(x, y, h, [186, 112, 54], grain === 'z' ? 'z' : 'x', { cell: 24, shade: false }),
    )
  const deep = [-2, 2],
    bar = front ? 5 : 8
  frame([0.5, bar], deep, [low, top], 'z')
  frame([length - bar, length - 0.5], deep, [low, top], 'z')
  frame([bar, length - bar], deep, [low, low + (front ? 7 : 16)], 'a')
  frame([bar, length - bar], deep, [top - bar, top], 'a')
  if (front) frame([bar, length - bar], [-1.4, 1.4], [62, 65], 'a')
  const mid = (a, z) => (front ? [at[0], at[1] - a, z] : [at[0] - a, at[1], z])
  s.pane([
    mid(bar, low + 7),
    mid(length - bar, low + 7),
    mid(length - bar, top - bar),
    mid(bar, top - bar),
  ])
  // A long wooden pull on both sides.
  for (const way of [-1, 1]) {
    const d = [way * 5, way * 8].sort((p, q) => p - q),
      post = [way * 2, way * 5].sort((p, q) => p - q),
      a = [length - bar - (front ? 1 : 4), length - bar + (front ? 2 : -1)]
    box(a, d, [30, 104], (x, y, z) =>
      s.board(x, y, z, [196, 126, 66], 'z', { cell: 24, soft: 0.6, shade: false }),
    )
    for (const z of [40, 92])
      box([a[0] + 0.8, a[1] - 0.8], post, [z, z + 2], (x, y, h) => s.steel(x, y, h))
  }
  // Hinges.
  for (const z of [-14, 70, 146])
    box([-0.6, 1.4], [-2.6, 2.6], [z, z + 9], (x, y, h) => s.steel(x, y, h))
  return s
}

// The grass around the building in its new light. It fades out into the lawn as it was.
function grass(light, lawnAt) {
  const kit = new Kit(),
    x = [-1330, 118],
    y = [-1390, -130],
    step = 21,
    [nx, ny] = [x, y].map(([a, b]) => Math.round((b - a) / step)),
    built = ([a, b]) => a > BODY.x[0] + 30 && a < -572 && b > BODY.y[0] + 30 && b < BODY.y[1] - 40
  const rows = Array.from({ length: ny + 1 }, (_, j) =>
    Array.from({ length: nx + 1 }, (_, i) => [
      x[0] + ((x[1] - x[0]) * i) / nx,
      y[0] + ((y[1] - y[0]) * j) / ny,
      GROUND + 0.35,
    ]),
  )
  const up = [0, 0, 1],
    tints = rows.map((row) =>
      row.map((at) => {
        const old = lawnAt(at[0] - ASIDE, at[1] - AWAY)
        if (built(at)) return old.map((v) => v * 0.2)
        const edge = Math.min(at[0] - x[0], x[1] - at[0], at[1] - y[0], y[1] - at[1]),
          keep = 1 - smooth(0, 110, edge),
          point = add(at, up, 0.8),
          [free] = light.sky(point, up, 200),
          lamps = light.lamps(point, up)
        return old.map((v, k) => v * (keep + (1 - keep) * (0.3 + 0.7 * free + lamps[k])))
      }),
    )
  kit.skin('Çim', rows, (a, b) => tints[a][b], {
    out: () => up,
    gloss: -1,
    uv: (p) => [(p[0] - ASIDE) * SCALE.Çim, (p[1] - AWAY) * SCALE.Çim],
  })
  return kit
}

export function sauna(lawnAt) {
  const s = new Site(29)
  shell(s)
  roof(s)
  terrace(s)
  // The name over the door, in lit letters.
  const ink = s.kit.part('Renk').g,
    before = ink.length
  s.kit.at(
    [BODY.x[1] + 1, -654, 183],
    [
      [0, -1, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
    () => write(s.kit, 'SAUNA', 11, 1.5, paint(255, 226, 160), 0.6),
  )
  ink.fill(-1, before)
  const small = new Site(31)
  small.spots = s.spots
  small.kit.solids = s.kit.solids
  stove(s, small)
  shower(s, small)
  changing(s, small)
  hot(s, small)
  logBay(s, small)
  const tub = new Site(37),
    extras = new Site(41)
  for (const part of [tub, extras]) {
    part.spots = s.spots
    part.kit.solids = s.kit.solids
  }
  hottub(tub, extras)
  const light = new Glow({
    solids: s.kit.solids,
    spots: s.spots,
    room: [
      [ROOM.x[0], ROOM.y[0], FLOOR],
      [ROOM.x[1], ROOM.y[1], CEILING],
    ],
  })
  const doors = Object.entries(DOORS).map(([kind, { node, at }]) => [
    node,
    bake(leaf(kind).kit, light, { origin: at }),
    [at[0] - ASIDE, at[1] - AWAY, at[2]],
  ])
  return {
    house: bake(s.kit, light, { origin: SET }),
    goods: bake(small.kit, light, { small: true, origin: SET }),
    lawn: bake(grass(light, lawnAt), light, { origin: SET }),
    tub: bake(tub.kit, light, { origin: SET }),
    extras: bake(extras.kit, light, { small: true, origin: SET }),
    doors,
  }
}
