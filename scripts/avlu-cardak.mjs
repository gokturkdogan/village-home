// The garden pavilion at the corner of the house: a stone floor one step above the lawn, oak
// posts and beams, a tiled hip roof lined with warm boards, and its lamps. The kitchen with the
// barbecue is in avlu-cardak-mutfak.mjs, the dining corner in avlu-cardak-sofra.mjs, the light
// in avlu-sauna-isik.mjs. Sizes are design centimetres: x right, y toward the road. In here z
// counts from the stone floor.
import { GROUND, SCALE, add, cross, paint, unit } from './avlu-sekil.mjs'
import { Kit, lerp, smooth, sub } from './avlu-kati.mjs'
import { AMBER, CANDLE, Glow, bake } from './avlu-sauna-isik.mjs'
import { BLACK, LED, LINING } from './avlu-sauna.mjs'
import { Place } from './avlu-ates.mjs'
import { kitchen } from './avlu-cardak-mutfak.mjs'
import { dining } from './avlu-cardak-sofra.mjs'

// The floor keeps the height and the outline of the old one. A wing carries the kitchen on to the
// corner of the house. Its passage leads to the front garden.
export const FLOOR = -31,
  DECK = { x: [1270, 1791], y: [-281, 81] },
  WING = { x: [1000, 1270], y: [-112, 81] },
  POSTS = { x: [1297, 1764], y: [-262, 63] },
  BEAM = [214, 236] // lower and upper side of the ring on the posts
const EAVE = { x: [1257, 1804], y: [-302, 103], z: 219.5 },
  HALF = (EAVE.y[1] - EAVE.y[0]) / 2, // the ridge lies this far inside
  LAWN = GROUND - FLOOR,
  BEAMS = [150, 86, 37],
  TILE = [96, 50, 48],
  GRAIN = 0.011,
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  JOINT = [40, 34, 28],
  SLATE = paint(86, 84, 86),
  STONES = [
    paint(168, 158, 146),
    paint(154, 145, 135),
    paint(181, 169, 153),
    paint(140, 134, 128),
    paint(163, 147, 130),
  ]

// A squared timber from one point to another, `wide` across and `high` upright.
export function bar(t, a, b, wide, high, tint, options = {}) {
  const c = unit(sub(b, a)),
    side = unit(Math.abs(c[2]) > 0.98 ? [1, 0, 0] : cross(c, [0, 0, 1])),
    long = Math.hypot(...sub(b, a))
  t.kit.at(a, [side, cross(side, c), c], () =>
    t.board([-wide / 2, wide / 2], [-high / 2, high / 2], [0, long], tint, 'z', {
      cell: 36,
      shade: false,
      spread: 0.2,
      ...options,
    }),
  )
}
// Small lamps in a row. They shine toward `dir`.
export function row(t, from, to, dir, step, power, tone = AMBER) {
  const count = Math.max(1, Math.round(Math.hypot(...sub(to, from)) / step))
  for (let k = 0; k < count; k++) t.lamp(lerp(from, to, (k + 0.5) / count), dir, tone, power)
}

function slab(t, x, y, tint, drop = 1.3) {
  const cut = ([a, b]) => {
      const n = Math.max(2, Math.round((b - a) / 25))
      return [
        a,
        a + 1.1,
        ...Array.from({ length: n - 1 }, (_, k) => a + ((b - a) * (k + 1)) / n),
        b - 1.1,
        b,
      ]
    },
    [xs, ys] = [cut(x), cut(y)],
    [u, v] = [t.rand() * 9, t.rand() * 9],
    lift = -0.1 + t.rand() * 0.25,
    rim = (k, all) => k === 0 || k === all.length - 1
  t.kit.skin(
    'Keten',
    ys.map((b, j) => xs.map((a, i) => [a, b, lift - (rim(i, xs) || rim(j, ys) ? drop : 0)])),
    tint,
    { out: () => [0, 0, 1], uv: ([a, b]) => [a * GRAIN + u, b * GRAIN + v] },
  )
}
function floor(t) {
  const { kit, rand } = t,
    edge = 20,
    [x0, x1] = DECK.x,
    [y0, y1] = DECK.y,
    step = WING.y[0]
  // Rows of long slabs with staggered joints, then a dark border along every open side.
  for (const [x, y, rows] of [
    [[x0 + edge, x1 - edge], [y0 + edge, step + edge], 4],
    [[WING.x[0], x1 - edge], [step + edge, y1], 4],
  ])
    for (let n = 0; n < rows; n++) {
      const b = [n, n + 1].map((k) => y[0] + ((y[1] - y[0]) * k) / rows)
      for (let a = x[0]; a < x[1] - 1; ) {
        let end = a + (a === x[0] ? 34 + rand() * 44 : 62 + rand() * 34)
        if (end > x[1] - 34) end = x[1]
        slab(
          t,
          [a + 0.45, end - 0.45],
          [b[0] + 0.45, b[1] - 0.45],
          t.tone(STONES[Math.floor(rand() * STONES.length)], 0.12),
        )
        a = end
      }
    }
  const border = (x, y) => {
    const along = x[1] - x[0] > y[1] - y[0] ? x : y,
      count = Math.round((along[1] - along[0]) / 40)
    for (let k = 0; k < count; k++) {
      const part = [k, k + 1].map((n) => along[0] + ((along[1] - along[0]) * n) / count),
        cut = [part[0] + 0.45, part[1] - 0.45]
      slab(t, along === x ? cut : x, along === x ? y : cut, t.tone(SLATE, 0.2), 1.6)
    }
  }
  border(DECK.x, [y0, y0 + edge])
  border([x0, x0 + edge], [y0 + edge, step])
  border([WING.x[0], x0 + edge], [step, step + edge])
  border([x1 - edge, x1], [y0 + edge, y1])
  // Sand in the joints, the thick rim, and below it the riser that stands back in the shade.
  for (const [x, y] of [
    [DECK.x, DECK.y],
    [WING.x, WING.y],
  ]) {
    kit.box('Renk', x, y, [-4.6, -0.9], JOINT, { cell: 60, shade: false, skip: '-x+x-y+y' })
    kit.box('Keten', [x[0] + 0.2, x[1] - 0.2], [y[0] + 0.2, y[1] - 0.2], [-5, -1.2], SLATE, {
      cell: 40,
      shade: false,
      skip: x === DECK.x ? '-z+z' : '-z+z+x',
      scale: GRAIN,
    })
    kit.box('Kaba taş', [x[0] + 5, x[1] - 5], [y[0] + 5, y[1] - 5], [LAWN - 5, -4.8], [120, 108, 98], {
      cell: 30,
      shade: false,
      skip: '-z+z',
    })
    t.block(x, y, [LAWN - 4, -0.5])
  }
  // Light below the rim.
  const line = (from, to, out) => {
    const low = (p) => [p[0] - out[0] * 3, p[1] - out[1] * 3, -6.4]
    const [a, b] = [low(from), low(to)],
      span = [0, 1].map((k) => [Math.min(a[k], b[k]) - 0.8, Math.max(a[k], b[k]) + 0.8])
    kit.box('Renk', ...span, [-6.8, -5.2], LED, { cell: 400, gloss: -1, shade: false })
    row(t, add(a, out, 5), add(b, out, 5), unit([out[0] * 0.5, out[1] * 0.5, -0.8]), 24, 120)
  }
  line([x0, y0, 0], [x1, y0, 0], [0, -1, 0])
  line([x0, y0, 0], [x0, step, 0], [-1, 0, 0])
  line([WING.x[0], step, 0], [x0, step, 0], [0, -1, 0])
  line([x1, y0, 0], [x1, y1, 0], [1, 0, 0])
  line([1010, y1, 0], [x1, y1, 0], [0, 1, 0])
}

// The four slopes: `at(s, d)` is the point s along the eave and d inward from it.
const SLOPES = [
  [
    [EAVE.x[0], EAVE.y[0]],
    [1, 0],
    [0, 1],
  ],
  [
    [EAVE.x[1], EAVE.y[0]],
    [0, 1],
    [-1, 0],
  ],
  [
    [EAVE.x[1], EAVE.y[1]],
    [-1, 0],
    [0, -1],
  ],
  [
    [EAVE.x[0], EAVE.y[1]],
    [0, -1],
    [1, 0],
  ],
].map(([from, way, inward]) => ({
  long: way[0] ? EAVE.x[1] - EAVE.x[0] : EAVE.y[1] - EAVE.y[0],
  up: unit([-inward[0] * 0.5, -inward[1] * 0.5, 1]),
  at: (s, d, lift = 0) => [
    from[0] + way[0] * s + inward[0] * d,
    from[1] + way[1] * s + inward[1] * d,
    EAVE.z + d / 2 + lift,
  ],
}))
function roof(t) {
  const { kit, rand } = t,
    across = 15,
    courses = 14,
    down = (n) => n.map((v) => -v)
  for (const { long, up, at } of SLOPES) {
    const strip = (material, d0, d1, lift, tint, out, uv, cells = 24) => {
      const n = Math.max(1, Math.round((long - d0 - d1) / cells))
      kit.skin(
        material,
        [
          [d0, lift[0]],
          [d1, lift[1]],
        ].map(([d, h]) =>
          Array.from({ length: n + 1 }, (_, k) => at(d + ((long - 2 * d) * k) / n, d, h)),
        ),
        tint,
        { out: () => out, uv: (_, a, b) => uv(a, b / n) },
      )
    }
    // Boards inside, laid along the eaves, with dark joints behind them.
    for (let k = 0; k < across; k++) {
      const d = [k, k + 1].map((n) => (n * HALF) / across),
        [u, v] = [rand(), rand()],
        size = Math.min(SCALE.Meşe * (long - 2 * d[0]), 0.96)
      strip('Meşe', d[0] + 0.25, d[1] - 0.25, [0, 0], t.tone(LINING, 0.2), down(up), (a, q) => [
        u + q * size,
        v + a * 0.1,
      ])
    }
    kit.face(
      'Renk',
      [at(0, 0, 0.7), at(long, 0, 0.7), at(long - HALF, HALF, 0.7), at(HALF, HALF, 0.7)],
      down(up),
      [26, 13, 6],
      { gloss: -1 },
    )
    // Tiles outside. Every course laps over the one below.
    for (let k = 0; k < courses; k++) {
      const d = [k, k + 1].map((n) => (n * HALF) / courses),
        tint = t.tone(TILE, 0.12),
        wave = (q) => q * long * 0.0078,
        part = (k % 7) / 7
      strip(
        'Kiremit',
        d[0],
        d[1],
        [11.4, 9],
        tint,
        up,
        (a, q) => [wave(q), part + (a ? 0.01 : 0.135)],
        60,
      )
      strip(
        'Renk',
        d[0],
        d[0] + 0.1,
        [8.4, 11.4],
        tint.map((v) => v * 0.3),
        [up[0], up[1], 0.1],
        () => [0, 0],
        200,
      )
    }
    // Rafters below the boards.
    const count = Math.round(long / 68)
    for (let k = 0; k < count; k++) {
      const s = (long * (k + 0.5)) / count,
        end = Math.min(s, long - s, HALF)
      bar(t, at(s, 2, -5), at(s, end, -5), 6, 8.6, BEAMS)
    }
    bar(t, at(2, 2, -6), at(HALF, HALF, -6), 8, 11, BEAMS)
    // Round tiles over the hips.
    const cap = (a, b) => {
      const n = Math.round(Math.hypot(...sub(b, a)) / 32)
      for (let k = 0; k < n; k++)
        kit.rod(
          'Renk',
          lerp(a, b, (k - 0.06) / n),
          lerp(a, b, (k + 1) / n),
          7.4,
          t.tone(TILE, 0.2).map((v) => v * 0.8),
          {
            around: 9,
            end: 6,
          },
        )
    }
    cap(at(0, 0, 9), at(HALF, HALF, 9))
    if (long > 2 * HALF + 1 && up[1] < 0) {
      cap(at(HALF, HALF, 9), at(long - HALF, HALF, 9))
      bar(t, at(HALF, HALF, -7), at(long - HALF, HALF, -7), 9, 13, BEAMS)
    }
  }
  // The board around the eaves.
  const z = [EAVE.z - 7, EAVE.z + 12]
  for (const y of EAVE.y)
    t.board([EAVE.x[0] - 1.6, EAVE.x[1] + 1.6], [y - 1.6, y + 1.6], z, BEAMS, 'x', {
      cell: 40,
      shade: false,
    })
  for (const x of EAVE.x)
    t.board([x - 1.6, x + 1.6], [EAVE.y[0] + 1.6, EAVE.y[1] - 1.6], z, BEAMS, 'y', {
      cell: 40,
      shade: false,
    })
  // Its shadow.
  const [front, , rear] = SLOPES
  kit.solid(
    [
      front.at(0, 0),
      front.at(front.long, 0),
      rear.at(0, 0),
      rear.at(rear.long, 0),
      front.at(HALF, HALF),
      front.at(front.long - HALF, HALF),
    ],
    [
      [0, 1, 5],
      [0, 5, 4],
      [1, 2, 5],
      [2, 3, 4],
      [2, 4, 5],
      [3, 0, 4],
    ],
  )
}

function frame(t) {
  const { kit } = t,
    [low, high] = BEAM,
    solid = { cell: 22, shade: false, soft: 0.9 }
  for (const x of POSTS.x)
    for (const y of POSTS.y) {
      t.board([x - 7, x + 7], [y - 7, y + 7], [4, low], BEAMS, 'z', solid)
      kit.box('Renk', [x - 8, x + 8], [y - 8, y + 8], [-0.4, 6], BLACK, { soft: 0.6, shade: false })
      t.block([x - 7, x + 7], [y - 7, y + 7], [0, low])
      // Two braces carry the ring.
      const [a, b] = [x < 1500 ? 1 : -1, y < 0 ? 1 : -1]
      bar(t, [x + a * 5, y, low - 50], [x + a * 54, y, low + 1], 7, 8, BEAMS)
      bar(t, [x, y + b * 5, low - 50], [x, y + b * 54, low + 1], 7, 8, BEAMS)
    }
  for (const y of POSTS.y) {
    t.board([POSTS.x[0] - 9, POSTS.x[1] + 9], [y - 7, y + 7], [low, high], BEAMS, 'x', solid)
    t.block([POSTS.x[0] - 7, POSTS.x[1] + 7], [y - 7, y + 7], [low, high])
  }
  for (const x of POSTS.x) {
    t.board([x - 6.6, x + 6.6], [POSTS.y[0] + 7, POSTS.y[1] - 7], [low + 0.4, high], BEAMS, 'y', solid)
    t.block([x - 7, x + 7], POSTS.y, [low, high])
  }
  for (const x of [1409, 1653])
    t.board([x - 5, x + 5], [POSTS.y[0] + 7, POSTS.y[1] - 7], [low + 3, high - 4], BEAMS, 'y', solid)
}

function lights(t, small) {
  const k = small.kit,
    [x0, x1] = POSTS.x,
    [y0, y1] = POSTS.y,
    top = BEAM[1] + 1.4
  // Hidden on the ring, light washes the boards of the roof.
  for (const [a, b, inward] of [
    [
      [x0 + 12, y0 + 9],
      [x1 - 12, y0 + 9],
      [0, 1],
    ],
    [
      [x0 + 12, y1 - 9],
      [x1 - 12, y1 - 9],
      [0, -1],
    ],
    [
      [x0 + 9, y0 + 12],
      [x0 + 9, y1 - 12],
      [1, 0],
    ],
    [
      [x1 - 9, y0 + 12],
      [x1 - 9, y1 - 12],
      [-1, 0],
    ],
  ]) {
    row(t, [...a, top], [...b, top], unit([...inward, 0.75]), 19, 560)
    // A slim line on the inner side of the beam shows where it comes from.
    const span = [0, 1].map((n) => [Math.min(a[n], b[n]) - 0.5, Math.max(a[n], b[n]) + 0.5])
    t.kit.box('Renk', ...span, [BEAM[1] - 1.4, BEAM[1] + 0.2], LED, {
      cell: 400,
      gloss: -1,
      shade: false,
    })
  }
  // Three woven shades over the table.
  for (const y of [-168, -105, -42]) shade(t, small, [1653, y, 156])
  // Little bulbs on a line below the beams of the open sides.
  const bulb = (p) =>
    k.at(p, AXES, () => {
      k.rod('Renk', [0, 0, -1], [0, 0, -4], 1.1, BLACK, { around: 6 })
      k.lathe(
        'Renk',
        [
          [1, -4],
          [2.3, -6.2],
          [2.5, -8],
          [1.6, -10],
          [0, -10.6],
        ],
        (a) => lerp([255, 226, 150], [255, 168, 62], a / 4),
        { around: 8, gloss: -1 },
      )
    })
  for (const [a, b, swags, out] of [
    [[x0, y0 - 9], [x1, y0 - 9], 4, [0, -1, 0]],
    [[x0 - 9, y0], [x0 - 9, y1], 3, [-1, 0, 0]],
    [[x1 + 9, y0], [x1 + 9, y1], 3, [1, 0, 0]],
  ])
    for (let n = 0; n < swags; n++) {
      const count = 5,
        at = (q) => [...lerp(a, b, (n + q) / swags), BEAM[0] + 3 - 15 * (1 - (2 * q - 1) ** 2)]
      k.tube(
        'Renk',
        Array.from({ length: 11 }, (_, q) => at(q / 10)),
        0.35,
        BLACK,
        { around: 4 },
      )
      for (let q = 0; q < count; q++) {
        const p = at((q + 0.5) / count)
        bulb(p)
        t.lamp(add(p, [0, 0, -7]), null, CANDLE, 170)
      }
      k.rod('Renk', at(0), add(at(0), out, -3), 0.5, BLACK, { around: 5 })
    }
}

// A dome of woven cane that glows from within.
function shade(t, small, [x, y, z]) {
  const k = small.kit,
    around = 24,
    profile = Array.from({ length: 13 }, (_, n) => {
      const q = n / 12
      return [19 * Math.cos(q * 1.34) ** 0.8, z + 21 * Math.sin(q * 1.34)]
    })
  k.at([x, y, 0], AXES, () => {
    k.lathe(
      'Yün',
      profile,
      (a, b) =>
        lerp([150, 84, 34], [255, 176, 84], (a + b) % 2 ? 0.75 - a * 0.03 : 0.12).map(
          (v) => v * (a === 0 ? 0.6 : 1),
        ),
      { around, gloss: -1, uv: (_, a, b) => [b * 0.11, a * 0.09] },
    )
    k.lathe(
      'Renk',
      profile.map(([r, h]) => [Math.max(0, r - 0.9), h - 0.5]),
      (a) => lerp([255, 214, 130], [236, 128, 38], a / 12),
      { around, gloss: -1 },
    )
    k.lathe(
      'Renk',
      [
        [0, z + 1],
        [3.4, z + 2.4],
        [4.6, z + 6],
        [3, z + 10],
        [1.4, z + 13],
      ],
      [255, 236, 176],
      { around: 14, gloss: -1 },
    )
    k.rod('Renk', [0, 0, z + 20.6], [0, 0, z + 24], 4.6, BLACK, { around: 14, end: 1.4 })
    k.rod('Renk', [0, 0, z + 23], [0, 0, BEAM[0] + 4], 0.45, BLACK, { around: 6 })
  })
  t.lamp([x, y, z - 1], [0, 0, -1], AMBER, 2500)
  t.lamp([x, y, z + 4], null, AMBER, 420)
}

// The lawn around it, with the shade of the roof and the light below the rim.
function grass(light, lawnAt) {
  const kit = new Kit(),
    x = [900, 1832],
    y = [-540, 340],
    [nx, ny] = [x, y].map(([a, b]) => Math.round((b - a) / 20)),
    up = [0, 0, 1],
    within = ([a, b], area, m) =>
      a > area.x[0] + m && a < area.x[1] - m && b > area.y[0] + m && b < area.y[1] - m,
    rows = Array.from({ length: ny + 1 }, (_, j) =>
      Array.from({ length: nx + 1 }, (_, i) => [
        x[0] + ((x[1] - x[0]) * i) / nx,
        y[0] + ((y[1] - y[0]) * j) / ny,
        GROUND + 0.35,
      ]),
    ),
    tints = rows.map((line) =>
      line.map((at) => {
        const old = lawnAt(at[0], at[1])
        if (within(at, DECK, 22) || within(at, WING, 22)) return old.map((v) => v * 0.3)
        const keep = 1 - smooth(0, 110, Math.min(at[0] - x[0], at[1] - y[0], y[1] - at[1])),
          point = add(at, up, 0.8),
          [free] = light.sky(point, up, 200),
          lamps = light.lamps(point, up)
        return old.map((v, k) => v * (keep + (1 - keep) * (0.34 + 0.66 * free + lamps[k])))
      }),
    )
  kit.skin('Çim', rows, (a, b) => tints[a][b], {
    out: () => up,
    gloss: -1,
    uv: (p) => [p[0] * SCALE.Çim, p[1] * SCALE.Çim],
  })
  return kit
}

export function pavilion(lawnAt) {
  const t = new Place(67),
    small = new Place(71),
    origin = [0, 0, FLOOR]
  small.spots = t.spots
  small.kit.solids = t.kit.solids
  t.kit.at(origin, AXES, () =>
    small.kit.at(origin, AXES, () => {
      floor(t)
      frame(t)
      roof(t)
      lights(t, small)
      kitchen(t, small)
      dining(t, small)
      // The house only throws its shadow here.
      t.block([880, 1000], [-6, 500], [LAWN, 600])
      t.block([990, 1006], [14, 500], [LAWN, 600])
    }),
  )
  const light = new Glow({
    solids: t.kit.solids,
    spots: t.spots,
    room: [
      [0, 0, 0],
      [-9, -9, -9],
    ],
  })
  return {
    house: bake(t.kit, light),
    goods: bake(small.kit, light, { small: true }),
    lawn: bake(grass(light, lawnAt), light),
  }
}
