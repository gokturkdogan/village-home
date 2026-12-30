// The wood-fired hot tub on its stone terrace in front of the hot room: staves and hoops, lit
// water with a bench below it, round steps toward the house, the stove on the garden side.
// It shares the plan, the lamps and the shadows of the sauna. Inside this file x and y count
// from the middle of the tub.
import { GROUND, SCALE, add, mix, paint, unit } from './avlu-sekil.mjs'
import { clamp, dot, lerp, rounded, smooth } from './avlu-kati.mjs'
import { AMBER, FIRE } from './avlu-sauna-isik.mjs'
import { AWAY, ASIDE, BLACK, LED } from './avlu-sauna.mjs'
import { coal } from './avlu-sauna-ic.mjs'
import { stack } from './avlu-sauna-odun.mjs'

// The middle of the tub in the garden. src/nav-patches.ts closes this ground.
export const TUB = [-570, -1418]
const R = 112, // outer radius
  INNER = 103,
  STONE = GROUND + 4, // the paving
  RIM = 49.6, // upper side of the rim boards
  LEVEL = 38, // the water
  SEAT = LEVEL - 42,
  BED = LEVEL - 76
// Three round steps: outer radius and height.
const STEPS = [
    { r: [178, 210], z: STONE + 21 },
    { r: [146, 178], z: STONE + 42 },
    { r: [113, 146], z: STONE + 63 },
  ],
  HALF = Math.PI / 6, // they reach this far to both sides
  FRONT = Math.PI / 2 // toward the house
const TURN = 2 * Math.PI,
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  PALE = [184, 112, 54],
  SLATE = paint(74, 74, 78),
  CHROME = paint(176, 180, 184),
  COPPER = paint(196, 118, 76),
  AQUA = [0.5, 0.95, 1],
  EMBERS = [
    [26, 2, 1],
    [255, 62, 5],
  ]
const polar = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z]

// Draws on the plan of the sauna with the middle of the tub as origin.
class Spot {
  constructor(site) {
    this.site = site
    this.kit = site.kit
    this.rand = site.rand
    this.origin = [TUB[0] + ASIDE, TUB[1] + AWAY, 0]
  }
  lamp(at, dir, tone, power) {
    this.site.lamp(add(at, this.origin), dir, tone, power)
  }
  // Local x along the ring, y outward, z up.
  around(a, r, z, draw) {
    this.kit.at(
      polar(r, a, z),
      [
        [-Math.sin(a), Math.cos(a), 0],
        [Math.cos(a), Math.sin(a), 0],
        [0, 0, 1],
      ],
      draw,
    )
  }
  // A curved board or band: `profile` runs up the outside, over the top and down the inside.
  arc(material, profile, tint, [a0, a1], cuts, { grain = 'arc', ...options } = {}) {
    const s = SCALE[material] ?? 0.005,
      [u, v] = [this.rand(), this.rand()],
      run = [0],
      middle = profile.reduce((sum, [r]) => sum + r, 0) / profile.length
    for (let k = 1; k < profile.length; k++)
      run.push(
        run[k - 1] + Math.hypot(profile[k][0] - profile[k - 1][0], profile[k][1] - profile[k - 1][1]),
      )
    this.kit.lathe(material, profile, tint, {
      around: cuts,
      from: a0,
      to: a1,
      uv: (_, a, b) => {
        const along = ((a1 - a0) * middle * b) / cuts
        return grain === 'arc' ? [u + along * s, v + run[a] * s] : [u + run[a] * s, v + along * s]
      },
      ...options,
    })
  }
  // Both throw a shadow and are never drawn.
  block(x, y, z) {
    this.site.solid(x, y, z)
  }
  solid([r0, r1], [a0, a1], [z0, z1], count) {
    for (let k = 0; k < count; k++) {
      const [p, q] = [k, k + 1].map((n) => a0 + ((a1 - a0) * n) / count),
        corner = (i) => polar(i & 1 ? r1 : r0, i & 2 ? q : p, i & 4 ? z1 : z0)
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
  }
}
// The cross-section of a board with broken edges.
const board = (r0, r1, z0, z1, e = 0.9) => [
  [r1, z0],
  [r1, z1 - e],
  [r1, z1 - e],
  [r1 - e, z1],
  [r1 - e, z1],
  [(r0 + r1) / 2, z1],
  [r0 + e, z1],
  [r0 + e, z1],
  [r0, z1 - e],
  [r0, z1 - e],
  [r0, z0],
  [r0, z0],
  [r1, z0],
]

// Paving between the deck of the sauna and the lawn, with rounded corners and a dark edge.
const YARD = { x: [-239, 236], y: [-158, 254] }
function paving(t) {
  const { kit } = t,
    { x, y } = YARD,
    corner = 58,
    right = (b) => {
      const d = Math.max(0, corner - (b - y[0]), corner - (y[1] - b))
      return x[1] - corner + Math.sqrt(Math.max(0, corner ** 2 - d ** 2))
    },
    ease = (k) => (1 - Math.cos(Math.PI * k)) / 2,
    // Rows lie closer together near the round corners.
    deep = Array.from({ length: 35 }, (_, j) => y[0] + ((y[1] - y[0]) * (j / 34 + ease(j / 34))) / 2),
    wide = Array.from({ length: 37 }, (_, i) => i / 18 - 1),
    rows = deep.map((b) => wide.map((q) => [q < 0 ? -q * x[0] : q * right(b), b, STONE])),
    size = 424
  // One picture covers the whole depth. It is mirrored on the axis of the steps, where the line
  // runs through the middle of a stone, so the paving shows no seam.
  kit.skin('Avlu yolu', rows, [150, 136, 124], {
    out: () => [0, 0, 1],
    uv: (p) => [0.57 - Math.abs(p[0]) / size, (p[1] - y[0] + 6) / size],
  })
  const edge = [
    ...rounded(
      [
        [x[0], y[0], 0],
        [x[1], y[0], corner],
        [x[1], y[1], corner],
        [x[0], y[1], 0],
      ],
      corner,
      10,
    ),
  ]
  kit.skin(
    'Renk',
    [-6, 0.8, 0.8, 0.8].map((h, k) =>
      edge.map(([a, b]) => {
        const out = unit([
          Math.max(0, a - x[1] + corner),
          b > y[1] - corner ? b - y[1] + corner : Math.min(0, b - y[0] - corner),
          0,
        ])
        return add([a, b, STONE + h], out, k < 2 ? 2.4 : 0)
      }),
    ),
    [16, 16, 18],
    { out: (_, a) => [0, 0, a < 1 ? 0 : 1], gloss: 0.03 },
  )
}

// The tub: 44 round staves, three hoops, a rim of wide boards with a light line below it.
function barrel(t, small) {
  const { kit } = t,
    count = 44,
    step = TURN / count,
    s = SCALE.Meşe,
    heights = [STONE + 1.5, -36, -24, -8, 10, 24, 34, 40, 45.4]
  for (let k = 0; k < count; k++) {
    const tint = t.site.tone([146, 80, 34], 0.34),
      [u, v] = [0.36 + t.rand() * 0.28, t.rand()]
    kit.skin(
      'Meşe',
      heights.map((z) =>
        [0.012, 0.09, 0.3, 0.5, 0.7, 0.91, 0.988].map((q) =>
          polar(R - 1.6 + 2.2 * Math.sin(Math.PI * q) ** 0.7, (k + q) * step, z),
        ),
      ),
      (a, b) => tint.map((c) => c * (b === 0 || b === 6 ? 0.45 : 1)),
      { out: (p) => [p[0], p[1], 0], uv: (p, a, b) => [u + p[2] * s, v + b * 2.6 * s] },
    )
  }
  kit.lathe(
    'Renk',
    [
      [R - 1.9, STONE],
      [R - 1.9, 45.4],
    ],
    [16, 8, 4],
    { around: 88 },
  )
  // A dark plinth lifts the staves off the stone.
  t.solid([R - 6, R - 1.4], [0, TURN], [STONE, 45], 26)
  t.solid([0, R - 6], [0, TURN], [STONE, LEVEL - 1], 26)
  for (const z of [-35, -2, 31]) {
    t.arc(
      'Renk',
      [
        [R + 0.2, z],
        [R + 1.7, z + 0.4],
        [R + 1.7, z + 0.4],
        [R + 1.7, z + 4.4],
        [R + 1.7, z + 4.4],
        [R + 0.2, z + 4.8],
      ],
      [15, 15, 17],
      [0, TURN],
      96,
      { gloss: 0.06 },
    )
    // Tension bolts: two lugs, the rod between them and its nuts.
    for (const a of [-0.62, 2.62])
      small.around(a, R + 1.7, z + 2.4, () => {
        for (const x of [-7, 7]) {
          small.kit.box('Renk', [x - 1.1, x + 1.1], [0, 4.4], [-2.4, 2.4], BLACK, {
            soft: 0.4,
            shade: false,
          })
          small.kit.rod(
            'Renk',
            [x + Math.sign(x) * 1.1, 2.6, 0],
            [x + Math.sign(x) * 3, 2.6, 0],
            1.5,
            CHROME,
            { around: 6, gloss: 0.2 },
          )
        }
        small.kit.rod('Renk', [-11, 2.6, 0], [11, 2.6, 0], 0.7, CHROME, { around: 8, gloss: 0.2 })
      })
  }
  // The rim.
  const boards = 22
  for (let k = 0; k < boards; k++)
    t.arc(
      'Meşe',
      board(INNER - 5, R + 7, 45.4, RIM, 1),
      t.site.tone(PALE, 0.22),
      [((k + 0.012) / boards) * TURN, ((k + 0.988) / boards) * TURN],
      5,
    )
  kit.lathe(
    'Renk',
    [
      [R + 6, 45.5],
      [R + 6, RIM - 0.6],
      [INNER - 4, RIM - 0.6],
      [INNER - 4, 45.5],
    ],
    [24, 12, 6],
    { around: 66 },
  )
  // Light below the rim, all the way around.
  kit.lathe(
    'Renk',
    [
      [R + 2.6, 45.2],
      [R + 2.6, 43.6],
      [R + 4.4, 43.6],
      [R + 4.4, 45.2],
    ],
    LED,
    { around: 88, gloss: -1 },
  )
  for (let k = 0; k < 34; k++) {
    const a = ((k + 0.5) / 34) * TURN
    t.lamp(polar(R + 6, a, 42), unit(polar(0.3, a, -0.95)), AMBER, 175)
  }
}

// Everything below the water carries its own light: six lamps in the wall, the evening sky
// from above and the net of bright lines that moving water throws on the wood.
const POOL = Array.from({ length: 6 }, (_, k) => polar(INNER - 3, ((k + 0.5) / 6) * TURN, LEVEL - 25))
const net = (x, y) => {
  const wave = (p, q, o) => Math.sin(x * p + y * q + o + 1.7 * Math.sin(x * q * 0.7 - y * p * 0.6 + o)),
    a = 1 - Math.abs(wave(0.115, 0.043, 0.4)),
    b = 1 - Math.abs(wave(-0.052, 0.121, 2.1)),
    c = 1 - Math.abs(wave(0.083, -0.094, 4.4))
  return Math.max(a, b, c) ** 9 * 0.75 + (a * b * c) ** 2 * 0.8
}
function wet(wood, p, n) {
  const deep = Math.max(0, LEVEL - p[2]),
    fade = [0.021, 0.0052, 0.0042],
    sky = 0.34 + 0.26 * Math.max(0, n[2]),
    lit = [0, 1, 2].map((k) => sky * Math.exp(-deep * fade[k]))
  for (const from of POOL) {
    const way = add(from, p, -1),
      d = Math.hypot(...way),
      facing = 0.3 + 0.7 * Math.max(0, dot(way, n) / (d || 1)),
      power = (1150 * facing * Math.exp(-d / 120)) / (d * d + 420)
    for (let k = 0; k < 3; k++) lit[k] += power * AQUA[k]
  }
  const lines =
      0.78 + 0.85 * net(p[0] + n[0] * 30, p[1] + p[2] * 0.6) * (0.35 + 0.65 * Math.max(0, n[2])),
    haze = 1 - Math.exp(-deep / 95)
  return wood.map((v, k) => clamp(v * lit[k] * lines + [3, 38, 44][k] * haze, 0, 255))
}
function pool(t, small) {
  const { kit } = t,
    self = { gloss: -1 },
    s = SCALE.Meşe,
    count = 44,
    wood = [196, 138, 84]
  // The wall inside, stave by stave, above and below the water.
  for (let k = 0; k < count; k++) {
    const tint = t.site.tone(wood, 0.24),
      [a0, a1] = [((k + 0.015) / count) * TURN, ((k + 0.985) / count) * TURN],
      [u, v] = [0.4 + t.rand() * 0.2, t.rand()],
      uv = (p, a, b) => [u + p[2] * s, v + b * 5 * s]
    kit.lathe(
      'Meşe',
      [LEVEL, 26, 14, 4, SEAT].map((z) => [INNER, z]),
      (a, b, p) => wet(tint, p, unit([-p[0], -p[1], 0])),
      { around: 3, from: a0, to: a1, uv, ...self },
    )
    kit.lathe(
      'Meşe',
      [
        [INNER, 45.4],
        [INNER, LEVEL],
      ],
      tint.map((c) => c * 0.62),
      { around: 3, from: a0, to: a1, uv },
    )
  }
  kit.lathe(
    'Renk',
    [
      [INNER + 0.6, 45.4],
      [INNER + 0.6, SEAT],
    ],
    [2, 10, 12],
    { around: 88, ...self },
  )
  // The bench: wedge boards on a slatted front.
  const seats = 34,
    edge = 66
  for (let k = 0; k < seats; k++) {
    const tint = t.site.tone(wood, 0.26),
      [a0, a1] = [((k + 0.02) / seats) * TURN, ((k + 0.98) / seats) * TURN],
      [u, v] = [t.rand() * 0.6, t.rand()]
    kit.lathe(
      'Meşe',
      [102.6, 98, 93, 88, 83, 78, 73, 69, edge].map((r) => [r, SEAT]),
      (a, b, p) => wet(tint, p, [0, 0, 1]),
      { around: 5, from: a0, to: a1, uv: (p, a, b) => [u + a * 4.6 * s, v + b * 3.4 * s], ...self },
    )
    kit.lathe(
      'Meşe',
      [SEAT, SEAT - 3.6].map((z) => [edge, z]),
      (a, b, p) => wet(tint, p, unit([-p[0], -p[1], 0.5])).map((c) => c * 1.15),
      { around: 5, from: a0, to: a1, uv: (p, a, b) => [u + b * 3 * s, v + a * 3 * s], ...self },
    )
    kit.lathe(
      'Meşe',
      [SEAT - 3.6, SEAT - 14, SEAT - 24, BED].map((z) => [edge + 3, z]),
      (a, b, p) => wet(tint, p, unit([-p[0], -p[1], 0])).map((c) => c * (a ? 0.8 : 0.4)),
      { around: 3, from: a0, to: a1, uv: (p, a, b) => [u + p[2] * s, v + b * 4 * s], ...self },
    )
  }
  kit.lathe(
    'Renk',
    [
      [INNER, SEAT - 0.7],
      [edge + 0.4, SEAT - 0.7],
      [edge + 3.8, SEAT - 4],
      [edge + 3.8, BED],
    ],
    [2, 14, 17],
    { around: 68, ...self },
  )
  // The floor: straight boards.
  const wide = 11.6
  for (let k = -6; k < 6; k++) {
    const tint = t.site.tone(wood, 0.24),
      [b0, b1] = [k * wide + 0.3, (k + 1) * wide - 0.3],
      reach = (b) => Math.sqrt(Math.max(0, 70 ** 2 - b * b)),
      [u, v] = [0.5, t.rand()]
    kit.skin(
      'Meşe',
      Array.from({ length: 25 }, (_, i) =>
        [0, 1 / 3, 2 / 3, 1].map((q) => {
          const b = b0 + (b1 - b0) * q
          return [reach(b) * (i / 12 - 1), b, BED]
        }),
      ),
      (a, b, p) => wet(tint, p, [0, 0, 1]),
      { out: () => [0, 0, 1], uv: (p) => [u + p[0] * s * 0.65, v + p[1] * s], ...self },
    )
  }
  // Lamps and jets in the wall.
  for (const [k, p] of POOL.entries()) {
    const a = ((k + 0.5) / 6) * TURN,
      disc = (r, d, tint) =>
        kit.at(
          polar(INNER - d, a, p[2]),
          [
            [-Math.sin(a), Math.cos(a), 0],
            [0, 0, 1],
            [-Math.cos(a), -Math.sin(a), 0],
          ],
          () =>
            kit.lathe(
              'Renk',
              [
                [r, 0],
                [r * 0.55, 0.3],
                [0, 0.4],
              ],
              tint,
              { around: 20, ...self },
            ),
        )
    disc(13, 0.3, (i) => (i ? [92, 196, 204] : [20, 92, 98]))
    disc(6.2, 0.7, [120, 150, 152])
    disc(
      5,
      1.2,
      (i) =>
        [
          [170, 236, 240],
          [236, 255, 255],
          [255, 255, 255],
        ][i],
    )
  }
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TURN + 0.13
    for (const [r, d, tint] of [
      [2.6, 0.5, [70, 104, 108]],
      [1.3, 0.9, [8, 24, 28]],
    ])
      kit.at(
        polar(INNER - d, a, LEVEL - 16),
        [
          [-Math.sin(a), Math.cos(a), 0],
          [0, 0, 1],
          [-Math.cos(a), -Math.sin(a), 0],
        ],
        () =>
          kit.lathe(
            'Renk',
            [
              [r, 0],
              [0, 0.2],
            ],
            tint,
            { around: 12, ...self },
          ),
      )
  }
  // The surface: thin sheets of glass. The strength of a point is how much sky it mirrors.
  const swell = (x, y) =>
      0.5 +
      0.22 * Math.sin(x * 0.12 + 1.3 * Math.sin(y * 0.07)) +
      0.18 * Math.sin(y * 0.16 - x * 0.05 + 1.9 * Math.sin(x * 0.045 + 1)) +
      0.1 * Math.sin((x + y) * 0.27 + 2),
    rings = 30,
    parts = 84
  for (const [drop, low, high] of [
    [0, 0.4, 0.62],
    [0.35, 0.3, 0.72],
    [0.7, 0.52, 0.7],
  ]) {
    const at = (a, b) => polar((INNER * a) / rings, (b / parts) * TURN, LEVEL - drop)
    kit.skin(
      'Cam',
      Array.from({ length: rings + 1 }, (_, a) =>
        Array.from({ length: parts + 1 }, (_, b) => at(a, b)),
      ),
      (a, b, [x, y]) => mix([116, 150, 232], [255, 204, 196], smooth(0.3, 0.8, swell(y, x))),
      {
        ring: true,
        out: () => [0, 0, 1],
        gloss: (a, b) => {
          const [x, y] = at(a, b)
          return -Math.max(0.02, smooth(low, high, swell(x + drop * 40, y)))
        },
      },
    )
  }
  // Where the water meets the wood.
  kit.lathe(
    'Renk',
    [
      [INNER - 0.2, LEVEL + 0.5],
      [INNER - 0.9, LEVEL + 0.1],
    ],
    [120, 176, 180],
    { around: 88, ...self },
  )
  // A thermometer floats in the corner.
  small.kit.at([-58, 30, LEVEL - 1.4], AXES, () => {
    small.kit.lathe(
      'Meşe',
      [
        [5, 0],
        [5.4, 1],
        [5.4, 3.4],
        [4.6, 4.4],
        [0, 4.4],
      ],
      PALE,
      { around: 18 },
    )
    small.kit.lathe(
      'Renk',
      [
        [3.4, 4.5],
        [0, 4.6],
      ],
      paint(240, 238, 230),
      { around: 18 },
    )
    small.kit.box('Renk', [-0.3, 0.3], [-0.4, 2.6], [4.6, 4.9], paint(196, 40, 30), { shade: false })
  })
}

// Soft steam: upright sheets of thin glass that fade out toward every edge.
function steam(t) {
  for (const [x, y, wide, tall, turn, seed] of [
    [-34, 26, 64, 74, 0.5, 1],
    [30, -30, 70, 92, 1.7, 2],
    [8, 44, 58, 66, 2.7, 3],
    [-46, -38, 56, 80, 0.1, 4],
    [52, 22, 50, 70, 1.1, 5],
  ])
    for (const more of [0, 1.35]) {
      const a = turn + more,
        n = 14,
        m = 10
      t.kit.skin(
        'Cam',
        Array.from({ length: n + 1 }, (_, i) =>
          Array.from({ length: m + 1 }, (_, k) => {
            const h = i / n,
              q = (k / m - 0.5) * wide * (0.6 + 0.6 * h),
              drift = 7 * Math.sin(h * 4 + seed * 1.7) + 12 * h
            return [
              x + Math.cos(a) * q + drift,
              y + Math.sin(a) * q + 5 * Math.sin(h * 5 + seed),
              LEVEL + 1 + h * tall,
            ]
          }),
        ),
        [236, 238, 246],
        {
          out: () => [Math.sin(a), -Math.cos(a), 0],
          gloss: (i, k) => {
            const h = i / n,
              q = Math.abs(k / m - 0.5) * 2,
              curl = 0.62 + 0.38 * Math.sin(h * 9 + q * 3 + seed * 2.1)
            return -Math.max(
              0.004,
              0.62 * smooth(0, 0.16, h) * (1 - smooth(0.3, 1, h)) * (1 - smooth(0.2, 1, q)) * curl,
            )
          },
        },
      )
    }
}

// Round steps like the rings of a tree, with light below every edge and a rail on both sides.
function stairs(t, small) {
  const { kit } = t,
    from = FRONT - HALF,
    to = FRONT + HALF
  STEPS.forEach(({ r: [r0, r1], z }, n) => {
    const below = n ? STEPS[n - 1].z : STONE,
      count = [15, 12, 9][n],
      turn = (to - from) / count
    for (let k = 0; k < count; k++)
      t.arc(
        'Meşe',
        board(r0 - 1, r1 + 1.6, z - 4.2, z, 0.8),
        t.site.tone(PALE, 0.24),
        [from + (k + 0.014) * turn, from + (k + 0.986) * turn],
        3,
        { grain: 'out' },
      )
    kit.lathe(
      'Renk',
      [
        [r1 + 1, z - 4],
        [r1 + 1, z - 0.8],
        [r0 - 1, z - 0.8],
      ],
      [22, 11, 5],
      { around: 24, from, to },
    )
    // The riser stands back: staves like those of the tub.
    const staves = [26, 22, 18][n]
    for (let k = 0; k < staves; k++) {
      const [a0, a1] = [0.02, 0.98].map((q) => from + ((k + q) / staves) * (to - from)),
        [u, v] = [0.3 + t.rand() * 0.4, t.rand()]
      kit.lathe(
        'Meşe',
        [below, below + 5, below + 11, z - 4.2].map((h) => [r1 - 4, h]),
        t.site.tone([132, 72, 31], 0.3),
        {
          around: 2,
          from: a0,
          to: a1,
          uv: (p, a, b) => [u + p[2] * SCALE.Meşe, v + b * 4 * SCALE.Meşe],
        },
      )
    }
    kit.lathe(
      'Renk',
      [
        [r1 - 4.4, below],
        [r1 - 4.4, z - 4],
      ],
      [14, 7, 4],
      { around: 24, from, to },
    )
    // A strip of light in the front edge of the tread.
    kit.lathe(
      'Renk',
      [
        [r1 + 1.4, z - 3],
        [r1 + 2.2, z - 3],
        [r1 + 2.2, z - 1.4],
        [r1 + 1.4, z - 1.4],
      ],
      LED,
      { around: 24, from: from + 0.01, to: to - 0.01, gloss: -1 },
    )
    const lamps = [11, 9, 7][n]
    for (let k = 0; k < lamps; k++) {
      const a = from + ((k + 0.5) / lamps) * (to - from)
      t.lamp(polar(r1 + 3, a, z - 5), unit(polar(0.3, a, -0.95)), AMBER, 150)
    }
    t.solid([r0 - 1, r1 - 4.6], [from, to], [STONE, z - 0.5], 6)
    t.solid([r1 - 4.6, r1 + 1], [from, to], [z - 4, z - 0.5], 6)
  })
  for (const way of [-1, 1]) {
    const a = FRONT - way * HALF,
      // Local x outward along the side of the steps, y away from them, z up.
      side = (site, draw) =>
        site.kit.at(
          [0, 0, 0],
          [
            [Math.cos(a), Math.sin(a), 0],
            [way * Math.sin(a), -way * Math.cos(a), 0],
            [0, 0, 1],
          ],
          draw,
        )
    side(t, () => {
      for (let r = 114; r < 206; r += 8.4) {
        const end = Math.min(r + 8, 206.4),
          { z } = STEPS.find((q) => (r + end) / 2 > q.r[0]) ?? STEPS[2]
        t.site.board([r, end], [-1.4, 0.5], [STONE + 0.6, z - 4.2], [132, 72, 31], 'z', {
          cell: 14,
          shade: false,
          spread: 0.3,
        })
      }
      // Tread ends.
      for (const { r, z } of STEPS)
        t.site.board([r[0], r[1] + 1.4], [-0.4, 1.4], [z - 4.4, z - 0.1], PALE, 'x', {
          cell: 16,
          soft: 0.4,
          shade: false,
        })
    })
    side(small, () => {
      const k = small.kit,
        y = 4.2,
        // The rail rises with the steps, runs level and comes down on the rim of the tub.
        rail = [
          [207, y, 22],
          [206, y, 33],
          [202, y, 40],
          [193, y, 46],
          [170, y, 61],
          [146, y, 77],
          [138, y, 81],
          [128, y, 83],
          [113, y, 83],
          [107, y, 80],
          [105, y, 73],
          [105, y, 62],
        ]
      k.tube('Meşe', rail, 2.3, [190, 118, 60], {
        around: 10,
      })
      for (const [r, foot, top] of [
        [207, STONE, 24],
        [146, STONE, 77],
      ])
        k.rod('Renk', [r, y, foot], [r, y, top], 1.5, BLACK, { around: 10, gloss: 0.06 })
      k.rod('Renk', [105, y, RIM], [105, y, 64], 1.5, BLACK, { around: 10, gloss: 0.06 })
      for (const [r, z] of [
        [207, STONE],
        [146, STONE],
        [105, RIM],
      ])
        k.rod('Renk', [r, y, z], [r, y, z + 1.2], 4, BLACK, { around: 14 })
      // Two slim bars follow it.
      for (const d of [18, 36])
        k.rod('Renk', [207, y, 24 - d + 7], [146, y, 77 - d], 0.6, BLACK, { around: 6 })
    })
  }
}

// The stove stands outside the tub on the garden side, with a glass door toward the lawn.
function heater(t, small) {
  const { kit } = t,
    k = small.kit,
    x = [130, 186],
    y = [-28, 28],
    z = [-37, 36],
    hole = { x: 142, y: [-19, 19], z: [-20, 17] }
  // Slate below, four feet, the body with round corners.
  kit.box('Renk', [118, 214], [-46, 46], [STONE - 1, STONE + 1.6], SLATE, {
    cell: 12,
    soft: 0.5,
    shade: false,
  })
  for (const a of [136, 180])
    for (const b of [-22, 22])
      k.rod('Renk', [a, b, STONE + 1.6], [a, b, z[0]], 2.2, BLACK, { around: 10 })
  const shape = rounded(
    [
      [x[1], hole.y[1], 0],
      [x[1], y[1], 5],
      [x[0], y[1], 11],
      [x[0], y[0], 11],
      [x[1], y[0], 5],
      [x[1], hole.y[0], 0],
    ],
    0,
    5,
  )
  const middle = [(x[0] + x[1]) / 2, 0]
  kit.skin(
    'Renk',
    [z[0], -24, -10, 4, 18, z[1]].map((h) => shape.map(([a, b]) => [a, b, h])),
    [20, 20, 22],
    { out: (p) => [p[0] - middle[0], (p[1] - middle[1]) * 1.6, 0], gloss: 0.07 },
  )
  for (const [h, d] of [
    [[z[0], hole.z[0]], 0],
    [[hole.z[1], z[1]], 0],
  ])
    kit.box('Renk', [x[1] - 2, x[1] + d], hole.y, h, [20, 20, 22], {
      cell: 12,
      gloss: 0.07,
      shade: false,
      skip: '-x-y+y',
    })
  const lid = rounded(
    [
      [x[1] + 2.4, y[1] + 2, 6],
      [x[0] - 1, y[1] + 2, 12],
      [x[0] - 1, y[0] - 2, 12],
      [x[1] + 2.4, y[0] - 2, 6],
    ],
    0,
    5,
  )
  for (const h of [
    [z[1], z[1] + 2.6],
    [z[0] - 1.4, z[0]],
  ])
    kit.prism('Renk', lid, h, [26, 26, 28], { gloss: 0.08 })
  t.block([x[0] + 1, x[1] - 3], [y[0] + 1, y[1] - 1], z)
  // The firebox glows from below. Flames, logs and coals stand in it.
  const glow = (h) =>
      lerp([176, 52, 8], [22, 6, 3], clamp((h - hole.z[0]) / (hole.z[1] - hole.z[0]), 0, 1)),
    around = [
      [hole.y[0], hole.z[0]],
      [hole.y[1], hole.z[0]],
      [hole.y[1], hole.z[1]],
      [hole.y[0], hole.z[1]],
      [hole.y[0], hole.z[0]],
    ].flatMap((p, i, all) => (i === 4 ? [p] : [0, 1, 2, 3].map((q) => lerp(p, all[i + 1], q / 4))))
  kit.skin(
    'Renk',
    around.map(([b, h]) => [hole.x, 164, x[1]].map((a) => [a, b, h])),
    (a, b, p) => glow(p[2]).map((v) => v * [0.5, 1, 0.6][b]),
    { out: () => [0, 0, 1], gloss: -1 },
  )
  kit.face(
    'Renk',
    [
      [hole.x, hole.y[0], hole.z[0]],
      [hole.x, hole.y[1], hole.z[0]],
      [hole.x, hole.y[1], hole.z[1]],
      [hole.x, hole.y[0], hole.z[1]],
    ],
    [1, 0, 0],
    [40, 11, 4],
    { gloss: -1 },
  )
  const [u0, u1, v0, v1] = [0.12, 0.84, 0.1, 0.86],
    flame = (corners, out) =>
      kit.face('Alev', corners, out, [255, 255, 255], {
        gloss: -1,
        uv: (p) => {
          const n = corners.indexOf(p)
          return [n === 0 || n === 3 ? u0 : u1, n < 2 ? v1 : v0]
        },
      })
  const upright = (p, q) => [
    [...p, hole.z[0]],
    [...q, hole.z[0]],
    [...q, hole.z[1] - 1],
    [...p, hole.z[1] - 1],
  ]
  flame(upright([157, hole.y[0]], [157, hole.y[1]]), [1, 0, 0])
  for (let n = 0; n < 22; n++)
    coal(
      kit,
      add([162 + t.rand() * 21, -16 + t.rand() * 32, hole.z[0] + 1.4], t.origin),
      1.5 + t.rand() * 1.6,
      t.rand,
      EMBERS,
    )
  for (const [a, b, turn, h] of [
    [166, -2, 0.16, 4],
    [174, 3, -0.22, 3.8],
    [169, 0, 0.36, 9.8],
  ])
    kit.tube(
      'Renk',
      [-1, -0.4, 0.3, 1].map((q) =>
        add([a, b, hole.z[0] + h], [Math.sin(turn) * 14, Math.cos(turn) * 14, 0], q),
      ),
      (n) => [2.9, 3.3, 3.1, 2.7][n],
      (a, q) => (q % 3 === a % 3 ? [226, 74, 12] : q % 2 ? [38, 14, 7] : [20, 9, 6]),
      { around: 8, gloss: -1 },
    )
  // The door: a frame with broken edges, one pane, hinges and a coiled handle.
  const door = [x[1], x[1] + 3.6],
    w = 5
  for (const [b, h] of [
    [
      [hole.y[0] - w, hole.y[1] + w],
      [hole.z[0] - w, hole.z[0]],
    ],
    [
      [hole.y[0] - w, hole.y[1] + w],
      [hole.z[1], hole.z[1] + w],
    ],
    [[hole.y[0] - w, hole.y[0]], hole.z],
    [[hole.y[1], hole.y[1] + w], hole.z],
  ])
    kit.box('Renk', door, b, h, [30, 30, 33], { cell: 14, soft: 0.7, gloss: 0.09, shade: false })
  kit.face('Cam', upright([188, hole.y[0]], [188, hole.y[1]]), [1, 0, 0], [92, 112, 124], { gloss: -1 })
  for (const h of [hole.z[0] + 3, hole.z[1] - 11])
    k.rod('Renk', [188, hole.y[0] - 6, h], [188, hole.y[0] - 6, h + 8], 1.4, BLACK, { around: 8 })
  const grip = [194, hole.y[1] + 2.6, -1]
  k.rod('Renk', add(grip, [-5, 0, 0]), add(grip, [1, 0, 0]), 0.9, CHROME, { around: 8 })
  k.tube(
    'Renk',
    Array.from({ length: 41 }, (_, n) => {
      const a = (n / 40) * TURN * 7
      return add(grip, [1 + Math.cos(a) * 1.5, Math.sin(a) * 1.5, 6 - (n / 40) * 14])
    }),
    0.45,
    CHROME,
    { around: 5, gloss: 0.3 },
  )
  // The ash drawer with its air slots.
  kit.box('Renk', [186, 188.4], [-16, 16], [-35, -27], [32, 32, 35], { soft: 0.5, shade: false })
  k.rod('Renk', [188, 0, -31], [191, 0, -31], 1.3, CHROME, { around: 10, gloss: 0.2 })
  for (const n of [-3, -2, 2, 3])
    kit.box('Renk', [188.4, 188.7], [n * 4 - 1.2, n * 4 + 1.2], [-32.4, -29.6], [255, 110, 24], {
      gloss: -1,
      shade: false,
    })
  for (const b of [-13, 0, 13]) t.lamp([191, b, 2], unit([1, 0, -0.12]), FIRE, 1000)
  // Two copper pipes carry the water around.
  for (const h of [-22, 21]) {
    for (const b of [-13]) {
      k.rod('Renk', [R - 3, b, h], [x[0] + 2, b, h], 3.6, COPPER, { around: 16, gloss: 0.16 })
      k.rod('Renk', [R - 0.6, b, h], [R + 2, b, h], 7, CHROME, { around: 18, gloss: 0.2 })
      for (const a of [R + 6, x[0] - 4])
        k.rod('Renk', [a, b, h], [a + 2, b, h], 4.6, CHROME, { around: 16, gloss: 0.2 })
    }
  }
  // The flue with its guard, collar and cap.
  const flue = [146, 0],
    pipe = (z0, z1, r, tint = BLACK, options) =>
      kit.rod('Renk', [...flue, z0], [...flue, z1], r, tint, { around: 20, gloss: 0.08, ...options })
  for (let h = z[1] + 2.6; h < 188; h += 30) pipe(h, Math.min(h + 30, 192), 7.4)
  for (const h of [z[1] + 2.6, 108, 168]) pipe(h, h + 2.4, 8.8)
  pipe(192, 196, 8.4, [40, 40, 44])
  for (let n = 0; n < 4; n++) {
    const a = (n / 4) * TURN + 0.4,
      foot = [flue[0] + 6.6 * Math.cos(a), flue[1] + 6.6 * Math.sin(a), 194]
    k.rod('Renk', foot, add(foot, [0, 0, 9]), 0.7, BLACK, { around: 5 })
  }
  pipe(203, 210, 15, BLACK, { end: 2.4 })
  pipe(201.6, 203, 15)
  for (let n = 0; n < 16; n++) {
    const a = (n / 16) * TURN
    k.rod(
      'Renk',
      [flue[0] + 12 * Math.cos(a), 12 * Math.sin(a), 46],
      [flue[0] + 12 * Math.cos(a), 12 * Math.sin(a), 104],
      0.5,
      [30, 30, 33],
      { around: 5 },
    )
  }
  for (const h of [46, 75, 104])
    k.tube(
      'Renk',
      Array.from({ length: 24 }, (_, n) => [
        flue[0] + 12 * Math.cos((n / 24) * TURN),
        12 * Math.sin((n / 24) * TURN),
        h,
      ]),
      0.8,
      [30, 30, 33],
      { around: 5, closed: true },
    )
  kettle(small, [171, -9, z[1] + 2.6])
  // Wood for the evening, its ends toward the garden.
  const rack = { x: [140, 172], y: [-116, -54], z: [STONE, 24] },
    steel = (a, b, h) => k.box('Renk', a, b, h, BLACK, { cell: 40, shade: false })
  const bars = [
    [rack.x[0] + 2, rack.x[0] + 4],
    [rack.x[1] - 4, rack.x[1] - 2],
  ]
  for (const b of [
    [rack.y[0], rack.y[0] + 2],
    [rack.y[1] - 2, rack.y[1]],
  ]) {
    for (const a of bars) steel(a, b, rack.z)
    steel([rack.x[0] + 2, rack.x[1] - 2], b, [rack.z[1], rack.z[1] + 2])
  }
  for (const a of bars) steel(a, rack.y, [STONE + 5, STONE + 7])
  k.at(
    [rack.x[0] + 1, rack.y[0] + 2.4, STONE + 7.2],
    [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    () => stack(small, 57, 30, 60, 1),
  )
  t.block(rack.x, rack.y, [STONE + 7, 18])
}

// An enamel kettle keeps warm on the stove.
function kettle(small, at) {
  const k = small.kit,
    red = paint(150, 44, 34)
  k.at(at, AXES, () => {
    k.lathe(
      'Renk',
      [
        [8.4, 0],
        [9.4, 1],
        [9.8, 4],
        [8.6, 9],
        [5.6, 12],
        [5.6, 12],
        [5.2, 13],
        [1, 14.4],
        [0, 14.4],
      ],
      (a) => (a > 5 ? red.map((v) => v * 0.8) : red),
      { around: 24, gloss: 0.12 },
    )
    k.lathe(
      'Renk',
      [
        [0.7, 14],
        [1.6, 15.4],
        [1.2, 16.8],
        [0, 17],
      ],
      BLACK,
      { around: 10 },
    )
    k.tube(
      'Renk',
      [
        [7, 0, 4],
        [11.4, 0, 6],
        [13.4, 0, 9.6],
        [15.6, 0, 11.4],
      ],
      (n) => [2.4, 1.9, 1.4, 1.2][n],
      red,
      { around: 10, gloss: 0.12 },
    )
    k.tube(
      'Renk',
      Array.from({ length: 11 }, (_, n) => {
        const a = (n / 10) * Math.PI
        return [7.4 * Math.cos(a), 0, 9.6 + 12 * Math.sin(a)]
      }),
      0.6,
      BLACK,
      { around: 7 },
    )
  })
}

// A board across the rim with two glasses, a candle and a dish.
function tray(t, small) {
  const k = small.kit,
    a = (292 / 180) * Math.PI
  small.kit.at(
    polar(90, a, RIM),
    [
      [-Math.sin(a), Math.cos(a), 0],
      [Math.cos(a), Math.sin(a), 0],
      [0, 0, 1],
    ],
    () => {
      for (const b of [-8.2, 0.2])
        k.box('Meşe', [-50, 50], [b, b + 8], [0.1, 2.4], [196, 126, 66], {
          grain: 'x',
          cell: 14,
          soft: 0.6,
          scale: 0.0072,
          offset: [0.5, 0.2],
          shade: false,
        })
      for (const x of [-46, 46])
        k.box('Renk', [x - 1.4, x + 1.4], [-8.6, 8.6], [2.4, 3], BLACK, { shade: false })
      for (const x of [-22, -9])
        k.at([x, x < -20 ? -2 : 2, 2.4], AXES, () => {
          k.lathe(
            'Renk',
            [
              [0, 1],
              [2.9, 1],
              [3.2, 7],
              [0, 7],
            ],
            (n) =>
              [
                [150, 48, 10],
                [150, 48, 10],
                [226, 96, 22],
                [240, 120, 34],
              ][n],
            { around: 16, gloss: -1 },
          )
          k.lathe(
            'Cam',
            [
              [3.1, 0],
              [3.6, 11],
            ],
            [230, 238, 246],
            { around: 16, gloss: -1 },
          )
          k.lathe(
            'Renk',
            [
              [3.55, 10.8],
              [3.6, 11.1],
              [3.4, 11.1],
            ],
            [176, 190, 200],
            { around: 16, gloss: -1 },
          )
          // A slice of orange on the rim.
          k.rod('Renk', [3.4, -0.4, 10], [3.4, 0.4, 10], 2.6, paint(244, 158, 50), { around: 14 })
        })
      // The candle stands in a glass and lights the board.
      k.at([12, 0, 2.4], AXES, () => {
        k.rod('Renk', [0, 0, 0.4], [0, 0, 7], 3, paint(248, 236, 210), { around: 16 })
        k.lathe(
          'Renk',
          [
            [0.3, 7],
            [0.9, 8.4],
            [0.5, 10],
            [0, 11.4],
          ],
          (n) =>
            [
              [255, 120, 20],
              [255, 206, 92],
              [255, 230, 150],
              [255, 190, 70],
            ][n],
          { around: 8, gloss: -1 },
        )
        k.lathe(
          'Cam',
          [
            [4.4, 0],
            [4.8, 15],
          ],
          [255, 226, 180],
          { around: 16, gloss: -1 },
        )
        k.lathe(
          'Renk',
          [
            [4.75, 14.7],
            [4.9, 15.1],
            [4.6, 15.1],
          ],
          [220, 180, 110],
          { around: 16, gloss: -1 },
        )
      })
      k.at([30, 0, 2.4], AXES, () => {
        k.lathe(
          'Renk',
          [
            [3, 0],
            [7.4, 2.6],
            [7.4, 2.6],
            [6.8, 2.6],
            [0, 1],
          ],
          paint(226, 220, 208),
          { around: 20 },
        )
        for (let n = 0; n < 7; n++) {
          const b = (n / 6) * TURN,
            r = n === 6 ? 0 : 3.4
          k.at([r * Math.cos(b), r * Math.sin(b), n === 6 ? 3.4 : 1.2], AXES, () =>
            k.lathe(
              'Renk',
              [0, 0.5, 1, 1.5, 2].map((q) => [
                1.7 * Math.sin((q * Math.PI) / 2),
                1.7 * (1 - Math.cos((q * Math.PI) / 2)),
              ]),
              n % 2 ? paint(140, 30, 44) : paint(206, 92, 40),
              { around: 8 },
            ),
          )
        }
      })
    },
  )
  const p = add(polar(90, a, RIM + 13), [-Math.sin(a) * 12, Math.cos(a) * 12, 0])
  t.lamp(p, null, FIRE, 110)
}

export function hottub(large, small) {
  const t = new Spot(large),
    s = new Spot(small)
  large.kit.at(t.origin, AXES, () =>
    small.kit.at(s.origin, AXES, () => {
      paving(t)
      barrel(t, s)
      pool(t, s)
      heater(t, s)
      stairs(t, s)
      tray(t, s)
      steam(t)
    }),
  )
}
