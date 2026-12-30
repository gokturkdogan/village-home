// Things that stand in the front garden: the chopping corner, the dog house and two planters.
// Positions are design centimetres. src/nav-patches.ts blocks the same places for walking.
import { Shape, GROUND, OAK, STEEL, add, cross, mix, paint, random, unit } from './avlu-sekil.mjs'

const BARK = [38, 21, 12],
  SPLIT = [196, 128, 66],
  SOIL = paint(66, 46, 34),
  CREAM = paint(238, 228, 205)
const turn = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]

// A quarter of a round log: two pale split faces, bark outside. `lift` is its lowest point.
export function billet(
  s,
  [x, y],
  lift,
  { length = 34, r = 10, yaw = 0, roll = 0, tilt = 0, tone = 1 },
) {
  const cut = [[0, 0]]
  for (let k = 0; k <= 5; k++) {
    const a = -Math.PI / 4 + (k / 5) * (Math.PI / 2)
    cut.push([r * Math.cos(a), r * Math.sin(a)])
  }
  const middle = [r * 0.55, 0]
  const place = ([u, v], along) => {
    const [a, b] = turn([u - middle[0], v - middle[1]], roll),
      far = along * Math.cos(tilt) - b * Math.sin(tilt),
      high = along * Math.sin(tilt) + b * Math.cos(tilt),
      [dx, dy] = turn([far, a], yaw)
    return [x + dx, y + dy, high]
  }
  const ends = [-length / 2, length / 2].map((along) => cut.map((q) => place(q, along)))
  const low = Math.min(...ends.flat().map((p) => p[2]))
  for (const p of ends.flat()) p[2] += lift - low
  const core = ends.flat().reduce((sum, p) => add(sum, p, 1 / 14), [0, 0, 0]),
    grain = unit(add(ends[1][0], ends[0][0], -1)),
    pale = SPLIT.map((v) => v * tone)
  for (let k = 0; k < cut.length; k++) {
    const n = (k + 1) % cut.length,
      split = k === 0 || n === 0
    s.flat('Meşe', [ends[0][k], ends[0][n], ends[1][n], ends[1][k]], split ? pale : BARK, {
      inside: core,
      grain,
      fade: 40,
    })
  }
  for (const end of ends)
    s.flat('Meşe', end, mix(pale, BARK, 0.12), { inside: core, grain: [0.3, 0.2, 1], fade: 40 })
}

export function choppingBlock(s, [x, y]) {
  const rand = random(3),
    around = 30,
    top = GROUND + 40
  const ridge = Array.from({ length: around }, () => rand() * 2.2 - 0.6)
  s.lathe(
    'Meşe',
    [x, y],
    [
      [27, GROUND - 2],
      [25, GROUND + 5],
      [23.5, GROUND + 18],
      [23.5, GROUND + 32],
      [24, top - 1],
      [23, top],
    ],
    {
      around,
      bulge: (_, b) => ridge[b],
      tint: (_, b) => BARK.map((v) => v * (0.75 + ridge[b] * 0.2)),
      uv: (a, b) => [a * 9, b * 5],
      fade: 45,
    },
  )
  // Growth rings on the worn top.
  const rings = [23, 21.5, 18, 14.5, 11, 7.5, 4, 0]
  s.lathe(
    'Meşe',
    [x, y],
    rings.map((r) => [r, top]),
    {
      around,
      bulge: (a, b) => (a < 2 ? ridge[b] : 0),
      tint: (a) => (a === 0 ? BARK : SPLIT.map((v) => v * (a % 2 ? 0.98 : 0.74))),
      uv: (a, b) => [
        rings[a] * Math.cos((b / around) * 6.283),
        rings[a] * Math.sin((b / around) * 6.283),
      ],
    },
  )
  axe(s, [x + 1, y - 1, top], Math.atan2(0.75, -0.66), 0.5)
}
// The bit is sunk in the wood. The handle rises toward `yaw`.
function axe(s, [x, y, z], yaw, rise) {
  const h = [Math.cos(yaw) * Math.cos(rise), Math.sin(yaw) * Math.cos(rise), Math.sin(rise)],
    d = [Math.cos(yaw) * Math.sin(rise), Math.sin(yaw) * Math.sin(rise), -Math.cos(rise)],
    n = unit(cross(h, d)),
    eye = add([x, y, z - 4], d, -13)
  const at = (along, down, side) => add(add(add(eye, h, along), d, down), n, side)
  // Stations from the poll to the cutting edge: [down, half height, half thickness].
  const stations = [
    [-5, 3.1, 1.9],
    [3, 3, 1.8],
    [8, 4.4, 1.1],
    [11, 5.6, 0.6],
    [13, 6.4, 0.08],
  ]
  const core = at(0, 2, 0),
    red = paint(168, 44, 34),
    edge = paint(205, 210, 214)
  for (let k = 1; k < stations.length; k++) {
    const [a, b] = [stations[k - 1], stations[k]],
      tint = k < 3 ? red : edge
    for (const side of [1, -1]) {
      s.flat(
        'Renk',
        [
          at(-a[1], a[0], side * a[2]),
          at(a[1], a[0], side * a[2]),
          at(b[1], b[0], side * b[2]),
          at(-b[1], b[0], side * b[2]),
        ],
        tint,
        { inside: core },
      )
      s.flat(
        'Renk',
        [
          at(side * a[1], a[0], -a[2]),
          at(side * a[1], a[0], a[2]),
          at(side * b[1], b[0], b[2]),
          at(side * b[1], b[0], -b[2]),
        ],
        tint,
        { inside: core, dim: 0.85 },
      )
    }
  }
  const [poll, half, thick] = stations[0]
  s.flat(
    'Renk',
    [at(-half, poll, -thick), at(half, poll, -thick), at(half, poll, thick), at(-half, poll, thick)],
    edge,
    {
      inside: core,
      dim: 0.8,
    },
  )
  const path = Array.from({ length: 10 }, (_, k) => {
    const t = k / 9
    return at(-4.5 + 70 * t, 1.6 * Math.sin(t * 5.6) * t, 0)
  })
  s.tube('Meşe', path, (k) => [1.7, 1.6, 1.5, 1.4, 1.4, 1.4, 1.45, 1.5, 1.7, 2][k], [178, 112, 56], {
    uv: (a, b) => [a * 8, b * 1.4],
  })
}

// A lean-to against the left wall of the wood store, half as high, for thin split wood.
function kindlingBay(s) {
  const x0 = 1654,
    x1 = 1782, // front and back
    y0 = 520,
    y1 = 661, // far end and the wall of the store
    foot = GROUND + 5,
    core = [(x0 + x1) / 2, (y0 + y1) / 2, foot + 25]
  const roof = (y) => GROUND + 74 + ((y - y0) / (y1 - y0)) * 20,
    board = (k) => OAK.map((v) => v * (0.8 + ((k * 5) % 4) * 0.05))
  s.box('Avlu yolu', [x0 - 6, x1 + 6], [y0 - 6, y1], [-53, foot], [112, 98, 88])
  // Upright boards at the back and at the far end.
  for (let k = 0; k < 10; k++) {
    const [a, b] = [y0 + ((y1 - y0) * k) / 10, y0 + ((y1 - y0) * (k + 1)) / 10]
    for (const [x, inside] of [
      [x1, core],
      [x1 - 5, [x1 + 50, core[1], core[2]]],
    ])
      s.flat(
        'Meşe',
        [
          [x, a, foot],
          [x, b, foot],
          [x, b, roof(b)],
          [x, a, roof(a)],
        ],
        board(k),
        { inside, dim: x === x1 ? 1 : 0.35 },
      )
  }
  for (let k = 0; k < 9; k++) {
    const [a, b] = [x0 + ((x1 - x0) * k) / 9, x0 + ((x1 - x0) * (k + 1)) / 9]
    for (const [y, inside] of [
      [y0, core],
      [y0 + 5, [core[0], y0 - 50, core[2]]],
    ])
      s.flat(
        'Meşe',
        [
          [a, y, foot],
          [b, y, foot],
          [b, y, roof(y)],
          [a, y, roof(y)],
        ],
        board(k + 3),
        { inside, dim: y === y0 ? 1 : 0.5 },
      )
  }
  const post = { origin: [0, 0, 2 - GROUND] }
  s.box('Meşe', [x0 - 1, x0 + 7], [y0 - 1, y0 + 8], [foot, roof(y0 + 3)], OAK, post)
  s.box('Meşe', [x0 - 1, x0 + 7], [y1 - 8, y1], [foot, roof(y1 - 4)], OAK, post)
  // The roof falls away from the store.
  const [a0, a1, b0, b1] = [x0 - 14, x1 + 12, y0 - 13, y1],
    rim = [118, 51, 19]
  const sheet = (up) => [
    [a0, b1, roof(b1) + up],
    [a1, b1, roof(b1) + up],
    [a1, b0, roof(b0) + up],
    [a0, b0, roof(b0) + up],
  ]
  const [top, under] = [sheet(9), sheet(0)]
  s.flat('Kiremit', sheet(9.4), [84, 44, 45], { inside: core, grain: [1, 0, 0] })
  s.flat('Meşe', under, rim, { inside: [core[0], core[1], 400], dim: 1.6 })
  for (const [i, j] of [
    [1, 2],
    [2, 3],
    [3, 0],
  ])
    s.flat('Meşe', [top[i], top[j], under[j], under[i]], rim, {
      inside: core,
      grain: i === 2 ? [1, 0, 0] : [0, 1, 0.14],
    })
  // Thin billets, ends to the front. Every other row sits half a step aside.
  const rand = random(29),
    pitch = 8.2,
    rise = 6.2
  for (let row = 0; foot + row * rise < roof(y1) - 14; row++)
    for (let y = y0 + 11 + (row % 2) * pitch * 0.5; y < y1 - 9; y += pitch) {
      const lift = foot + row * rise
      if (lift + 11 > roof(y)) continue
      billet(s, [x0 + 34 + rand() * 6, y + (rand() - 0.5) * 1.4], lift, {
        length: 58,
        r: 5.8 + rand() * 1.6,
        yaw: (rand() - 0.5) * 0.05,
        roll: rand() * 6.283,
        tone: 0.72 + rand() * 0.36,
      })
    }
}

// An oval wicker carrier with a tall handle, filled with split wood.
function basket(s, [x, y]) {
  const oval = [0.68, 1],
    around = 72,
    height = 26,
    rods = 9,
    straw = paint(188, 142, 88)
  const radius = (t) => 26 + 7 * t ** 0.8
  // Every rod passes over one stake and under the next. The row above does the opposite.
  const weave = Array.from({ length: rods * 3 }, (_, a) => {
    const t = (Math.floor(a / 3) + [0.08, 0.5, 0.92][a % 3]) / rods
    return [radius(t) - (a % 3 === 1 ? 0 : 0.9), GROUND + 0.5 + height * t]
  })
  const over = (a, b) => Math.cos((b / 4 + (Math.floor(a / 3) % 2) / 2) * 2 * Math.PI)
  s.lathe('Renk', [x, y], weave, {
    around,
    oval,
    bulge: (a, b) => over(a, b) * (a % 3 === 1 ? 1 : 0.5),
    tint: (a, b) => straw.map((v) => v * (a % 3 === 1 ? 0.8 + 0.25 * over(a, b) : 0.4)),
    fade: 40,
  })
  const inner = [0, 0.35, 0.7, 1].map((t) => [radius(t) - 2, GROUND + 0.5 + height * t])
  s.lathe('Renk', [x, y], inner.reverse(), { around, oval, tint: straw.map((v) => v * 0.4) })
  const loop = (r, z) =>
    Array.from({ length: around + 1 }, (_, b) => {
      const a = (b / around) * 2 * Math.PI
      return [x + r * oval[0] * Math.cos(a), y + r * oval[1] * Math.sin(a), z]
    })
  const twist = (a, b) => straw.map((v) => v * ((a + b) % 3 ? 1 : 0.62))
  s.tube('Renk', loop(32.6, GROUND + height + 0.5), 1.7, twist)
  s.tube('Renk', loop(26.2, GROUND + 1.6), 1.4, twist)
  const arch = Array.from({ length: 23 }, (_, k) => {
    const a = (k / 22) * Math.PI
    return [x + 22.4 * Math.cos(a), y, GROUND + height - 3 + 33 * Math.sin(a) ** 0.8]
  })
  s.tube('Renk', arch, 1.6, twist)
  // The lower layer stays inside the narrow foot of the basket.
  const wood = [
    [-8, 0, 19, 0.02, 1.6],
    [8, 1, 19, -0.02, 0.1],
    [-9, 0, 28, -0.04, 2.5],
    [7, 1, 28, 0.05, 0.8],
    [-1, -1, 38, -0.03, 2.3],
  ]
  wood.forEach(([dx, dy, lift, yaw, roll], k) =>
    billet(s, [x + dx, y + dy], GROUND + lift, {
      length: k < 2 ? 36 : 44 - (k % 3) * 2,
      r: k < 2 ? 9 : 10.5,
      yaw: Math.PI / 2 + yaw,
      roll,
      tone: 0.88 + (k % 3) * 0.08,
    }),
  )
}

// Same side to the house as the wood store: the door looks toward -x.
function dogHouse(s, [x, y]) {
  const x0 = x - 56,
    x1 = x + 56,
    half = 48,
    floor = GROUND + 8,
    eaves = GROUND + 66,
    ridge = GROUND + 100,
    core = [x, y, floor + 30]
  s.box('Kaba taş', [x0 - 6, x1 + 6], [y - half - 6, y + half + 6], [-53, GROUND + 3], [150, 138, 128])
  s.box(
    'Meşe',
    [x0, x1],
    [y - half, y + half],
    [GROUND + 3, floor],
    OAK.map((v) => v * 0.8),
    { grain: 'x' },
  )
  const plank = (k) => OAK.map((v) => v * (0.86 + ((k * 5) % 4) * 0.045))
  const slope = (dy) => ridge - (Math.abs(dy) / half) * (ridge - eaves)
  for (const side of [1, -1])
    for (const [a, b] of [
      [x0 - 0.6, x0 + 5],
      [x1 - 5, x1 + 0.6],
    ])
      s.box('Meşe', [a, b], [y + side * half - 2.8, y + side * half + 2.8], [floor, eaves], plank(1), {
        origin: [0, 0, 2 - GROUND],
      })
  // Long walls: five overlapping boards each.
  for (const side of [1, -1])
    for (let k = 0; k < 5; k++) {
      const a = floor + ((eaves - floor) * k) / 5,
        b = floor + ((eaves - floor) * (k + 1)) / 5 + 1,
        low = y + side * (half + 2.2),
        high = y + side * (half + 0.6)
      s.flat(
        'Meşe',
        [
          [x0, low, a],
          [x1, low, a],
          [x1, high, b],
          [x0, high, b],
        ],
        plank(k),
        {
          inside: core,
          grain: [1, 0, 0],
        },
      )
      s.flat(
        'Meşe',
        [
          [x0, low, a],
          [x1, low, a],
          [x1, high, a],
          [x0, high, a],
        ],
        plank(k),
        {
          inside: [x, low, b],
          dim: 0.5,
        },
      )
    }
  // Gable ends of upright boards. The front leaves an arched door open.
  const door = 21,
    spring = floor + 27
  const lintel = (dy) => (Math.abs(dy) >= door ? floor : spring + Math.sqrt(door * door - dy * dy))
  for (const [end, front] of [
    [x0, true],
    [x1, false],
  ]) {
    const cuts = new Set([-door, door, 0])
    for (let k = -4; k <= 4; k++) cuts.add((k * half) / 4)
    if (front) for (let k = -7; k <= 7; k++) cuts.add(door * Math.sin((k / 7) * (Math.PI / 2)))
    const list = [...cuts].sort((a, b) => a - b).filter((v, k, all) => !k || v - all[k - 1] > 1e-6)
    for (let k = 1; k < list.length; k++) {
      const [a, b] = [list[k - 1], list[k]],
        open = front && Math.abs((a + b) / 2) < door,
        base = (v) => (open ? (Math.abs(v) >= door - 1e-6 ? spring : lintel(v)) : floor),
        board = Math.floor(((a + b) / 2 / half) * 4 + 8)
      s.flat(
        'Meşe',
        [
          [end, y + a, base(a)],
          [end, y + b, base(b)],
          [end, y + b, slope(b)],
          [end, y + a, slope(a)],
        ],
        plank(board),
        {
          inside: core,
        },
      )
    }
  }
  // Inside: dark walls and a cushion.
  const dark = OAK.map((v) => v * 0.16),
    room = (px, py, pz) => [px, y + py, pz]
  const shell = [
    [
      room(x1 - 1, -half + 1, floor),
      room(x1 - 1, half - 1, floor),
      room(x1 - 1, half - 1, eaves),
      room(x1 - 1, -half + 1, eaves),
    ],
    ...[1, -1].map((k) => [
      room(x0 + 1, k * (half - 1), floor),
      room(x1 - 1, k * (half - 1), floor),
      room(x1 - 1, k * (half - 1), eaves),
      room(x0 + 1, k * (half - 1), eaves),
    ]),
    ...[1, -1].map((k) => [
      room(x0 + 1, k * (half - 1), eaves - 1),
      room(x1 - 1, k * (half - 1), eaves - 1),
      room(x1 - 1, 0, ridge - 2),
      room(x0 + 1, 0, ridge - 2),
    ]),
  ]
  for (const wall of shell) s.flat('Meşe', wall, dark, { inside: [x * 2 - x0, y * 1, -400], dim: 1.2 })
  const cushion = paint(196, 92, 60)
  s.lathe(
    'Keten',
    [x - 6, y],
    [
      [36, floor],
      [39, floor + 4],
      [37, floor + 8],
      [30, floor + 9],
      [0, floor + 6],
    ],
    {
      oval: [1, 0.95],
      tint: (a) => cushion.map((v) => v * [0.3, 0.42, 0.55, 0.5, 0.34][a]),
      uv: (a, b) => [a * 12, b * 8],
    },
  )
  // Door trim, a little proud of the boards.
  const trim = [[-door - 2, floor]],
    steps = 12
  for (let k = 0; k <= steps; k++) {
    const a = Math.PI - (k / steps) * Math.PI
    trim.push([(door + 2) * Math.cos(a), spring + (door + 2) * Math.sin(a)])
  }
  trim.push([door + 2, floor])
  s.tube(
    'Renk',
    trim.map(([dy, z]) => [x0 - 0.8, y + dy, z]),
    2.3,
    CREAM,
  )
  // A bone above the door.
  for (const dy of [-6, 6])
    for (const dz of [-2, 2]) ball(s, [x0 - 1.6, y + dy, spring + door + 11 + dz], 2.6, CREAM)
  s.tube(
    'Renk',
    [-6, 0, 6].map((dy) => [x0 - 1.6, y + dy, spring + door + 11]),
    1.9,
    CREAM,
  )
  // Roof: two tiled sheets with a dark rim, like the wood store.
  const over = half + 11,
    drop = ridge - ((ridge - eaves) * over) / half,
    a0 = x0 - 11,
    a1 = x1 + 9,
    tile = [84, 44, 45]
  for (const k of [1, -1]) {
    const sheet = (up) => [
      [a0, y, ridge + up],
      [a1, y, ridge + up],
      [a1, y + k * over, drop + up],
      [a0, y + k * over, drop + up],
    ]
    s.flat('Kiremit', sheet(5), tile, { inside: core, grain: [1, 0, 0] })
    s.flat('Meşe', sheet(0.5), [118, 51, 19], { inside: [x, y, ridge + 400], dim: 1.6 })
    const [top, under] = [sheet(5), sheet(0.5)]
    for (const [i, j] of [
      [1, 2],
      [2, 3],
      [3, 0],
    ])
      s.flat('Meşe', [top[i], top[j], under[j], under[i]], [118, 51, 19], {
        inside: [x, y + k * 20, ridge - 12],
        grain: i === 2 ? [1, 0, 0] : [0, k, -0.7],
      })
  }
  s.tube(
    'Renk',
    [
      [a0 - 0.5, y, ridge + 5.5],
      [a1 + 0.5, y, ridge + 5.5],
    ],
    2.6,
    STEEL.map((v) => v * 1.8),
  )
}
function ball(s, [x, y, z], r, tint, rows = 8) {
  const profile = Array.from({ length: rows }, (_, k) => {
    const a = -Math.PI / 2 + (k / (rows - 1)) * Math.PI
    return [k % (rows - 1) ? r * Math.cos(a) : 0, z + r * Math.sin(a)]
  })
  s.lathe('Renk', [x, y], profile, { tint, around: rows * 2 - 2, fade: 30 })
}
function bowl(s, [x, y], paintwork, filling) {
  const z = GROUND + 0.5,
    r = 12
  s.lathe(
    'Renk',
    [x, y],
    [
      [r + 1.5, z],
      [r, z + 5],
      [r - 0.8, z + 8.5],
      [r - 0.2, z + 9.3],
      [r - 1.4, z + 9.3],
      [r - 2, z + 7],
    ],
    {
      around: 26,
      tint: (a) => (a < 3 ? paintwork : paint(208, 212, 214)),
      fade: 25,
    },
  )
  if (filling === 'su') {
    s.lathe(
      'Renk',
      [x, y],
      [
        [r - 1.7, z + 7.4],
        [r - 6, z + 7.4],
        [0, z + 7.4],
      ],
      {
        around: 26,
        tint: (a) => [paint(96, 150, 170), paint(140, 190, 206), paint(170, 210, 222)][a],
      },
    )
    return
  }
  s.lathe(
    'Renk',
    [x, y],
    [
      [r - 1.7, z + 6.8],
      [0, z + 8],
    ],
    { around: 26, tint: paint(92, 58, 34) },
  )
  const rand = random(11)
  for (let k = 0; k < 34; k++) {
    const a = rand() * 6.283,
      q = Math.sqrt(rand()) * (r - 3)
    ball(
      s,
      [x + q * Math.cos(a), y + q * Math.sin(a), z + 8.6 - q * 0.08 + rand() * 0.8],
      1.25,
      paint(150, 98, 56).map((v) => v * (0.7 + rand() * 0.5)),
      4,
    )
  }
}
function bone(s, [x, y], yaw) {
  const z = GROUND + 2.4,
    at = (u, v) => add([x, y, z], [...turn([u, v], yaw), 0])
  s.tube(
    'Renk',
    [-7, 0, 7].map((u) => at(u, 0)),
    1.7,
    CREAM,
    { fade: 20 },
  )
  for (const u of [-8, 8]) for (const v of [-2, 2]) ball(s, at(u, v), 2.5, CREAM)
}

// A painted tyre lying flat, filled with soil and flowers.
function tyre(s, [x, y], colour, bloom, petal, size = 1) {
  const R = 33 * size,
    z = GROUND,
    around = 96,
    white = paint(240, 236, 226)
  // Two grooves run around the tread and every sixth step is cut across it.
  const tread = [
    [0, 4, 1],
    [0, 7, 1],
    [-1.3, 7.2, 0.45],
    [-1.3, 8.4, 0.45],
    [0, 8.6, 1],
    [0, 12.6, 1],
    [-1.3, 12.8, 0.45],
    [-1.3, 14, 0.45],
    [0, 14.2, 1],
    [0, 17, 1],
  ]
  s.lathe(
    'Renk',
    [x, y],
    [
      [R - 4 * size, z],
      [R - 1.2 * size, z + 2 * size],
      ...tread.map(([dr, h]) => [R + dr * size, z + h * size]),
      [R - 1.4 * size, z + 19 * size],
    ],
    {
      around,
      bulge: (a, b) => (a > 1 && a < 12 && b % 6 === 0 ? -1.3 * size : 0),
      tint: (a, b) => {
        const cut = a > 1 && a < 12 ? Math.min(tread[a - 2][2], b % 6 === 0 ? 0.45 : 1) : 0.9
        return colour.map((v) => v * cut)
      },
      fade: 30,
    },
  )
  // The side wall with its painted ring, down to the soil.
  const face = [
    [1.4, 19, colour],
    [4, 20.4, colour],
    [6, 20.8, colour],
    [6, 20.8, white],
    [8.6, 20.8, white],
    [8.6, 20.8, colour],
    [11.5, 19.6, colour],
    [13.5, 16, colour.map((v) => v * 0.7)],
    [14.5, 11, colour.map((v) => v * 0.4)],
  ]
  s.lathe(
    'Renk',
    [x, y],
    face.map(([dr, h]) => [R - dr * size, z + h * size]),
    { around: 48, tint: (a) => face[a][2], fade: 30 },
  )
  s.lathe(
    'Renk',
    [x, y],
    [
      [R - 13.8 * size, z + 14 * size],
      [R * 0.3, z + 16.5 * size],
      [0, z + 17 * size],
    ],
    { around: 24, tint: SOIL },
  )
  // Three bushes fill the ring. Each is turned, so they do not look like copies.
  for (let k = 0; k < 3; k++) {
    const a = 0.5 + (k / 3) * 2 * Math.PI,
      at = [x + R * 0.27 * Math.cos(a), y + R * 0.27 * Math.sin(a), z + 13 * size]
    bloom(at, 0.4 * size, (0.5 + k * 0.05) * size, petal, a * 1.7)
  }
}

// `bloom` places a small copy of an original flower bush. `shade` darkens the grass around things.
export function furnish(bloom, shade) {
  const s = new Shape()
  // In front of the wood store.
  choppingBlock(s, [1478, 800])
  shade([1478, 800], [46, 46], 0.5)
  for (const [x, y, yaw, roll, tone] of [
    [1446, 842, 0.5, 0.79, 1],
    [1430, 806, 2.1, 2.36, 0.9],
    [1462, 752, 2.7, 0.79, 0.95],
    [1508, 748, 0.3, -0.79, 0.86],
    [1524, 838, 1.2, 2.36, 1],
    [1490, 862, 2.9, -0.79, 0.92],
    [1412, 760, 1, 0.79, 0.88],
  ]) {
    billet(s, [x, y], GROUND - 0.3, { yaw, roll, tone })
    shade([x, y], [24, 24], 0.32)
  }
  basket(s, [1528, 918])
  shade([1528, 918], [38, 50], 0.5)
  kindlingBay(s)
  shade([1716, 588], [104, 116], 0.5, true)
  // Toward the front corner, where the trees stood.
  dogHouse(s, [1742, 1345])
  shade([1742, 1345], [92, 84], 0.55, true)
  bowl(s, [1650, 1269], paint(60, 110, 150), 'su')
  bowl(s, [1650, 1301], paint(184, 62, 48), 'mama')
  for (const y of [1269, 1301]) shade([1650, y], [20, 20], 0.4)
  bone(s, [1618, 1352], 0.7)
  ball(s, [1632, 1386, GROUND + 4.6], 5, paint(222, 176, 54))
  shade([1632, 1386], [11, 11], 0.4)
  // Two planters out on the lawn, before the path that runs along the house.
  for (const [at, colour, petal] of [
    [[568, 1250], paint(62, 158, 164), paint(236, 120, 150)],
    [[898, 1250], paint(214, 96, 78), paint(250, 206, 92)],
  ]) {
    tyre(s, at, colour, bloom, petal, 1.9)
    shade(at, [95, 95], 0.5)
  }
  return s
}
