// The wood of the sauna: the open log bay under its roof and the chopping place in front.
import { GROUND, SCALE, Shape, add, mix, paint } from './avlu-sekil.mjs'
import { lerp } from './avlu-kati.mjs'
import { billet, choppingBlock } from './avlu-esya.mjs'
import { BLACK, BODY, CLAD, FLOOR, ROOF } from './avlu-sauna.mjs'

const BARK = [44, 25, 15],
  SPLIT = [198, 132, 72],
  AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]

// One log along local y. `outline` holds [x, z, bark]: bark marks the edge that starts there.
// Only the end toward the viewer is closed.
function log(site, outline, long, near, tone) {
  const { kit, rand } = site,
    part = kit.part('Meşe'),
    pale = SPLIT.map((v) => v * tone),
    middle = outline.reduce(
      (m, [x, z]) => [m[0] + x / outline.length, m[1] + z / outline.length],
      [0, 0],
    ),
    s = SCALE.Meşe,
    [u, v] = [rand(), rand()],
    face = near ? 1 : -1,
    y = near ? long : 0
  const put = (p, n, uv, tint) => kit.point(part, p, n, uv, tint, 0)
  // Growth rings: the heart is a little darker, the rim keeps a line of bark.
  const heart = put(
      [middle[0], y, middle[1]],
      [0, face, 0],
      [u, v],
      pale.map((c) => c * 0.8),
    ),
    rim = outline.map(([x, z]) =>
      put([x, y, z], [0, face, 0], [u + (x - middle[0]) * s, v + (z - middle[1]) * s], pale),
    )
  outline.forEach(([x, z, bark], k) => {
    const [x1, z1] = outline[(k + 1) % outline.length],
      n = [z1 - z, 0, x - x1],
      size = Math.hypot(...n) || 1,
      out = (n[0] * (x - middle[0]) + n[2] * (z - middle[1]) < 0 ? -1 : 1) / size,
      normal = n.map((c) => c * out),
      tint = bark ? lerp(BARK, [92, 60, 40], rand() * 0.5) : pale.map((c) => c * 0.92)
    part.i.push(heart, rim[k], rim[(k + 1) % outline.length])
    const ids = [
      [x, 0, z, 0],
      [x1, 0, z1, 1],
      [x1, long, z1, 1],
      [x, long, z, 0],
    ].map(([a, b, c, q]) => put([a, b, c], normal, [u + b * s, v + q * 0.05], tint))
    part.i.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3])
  })
}
// Split wood in rows, `wide` by `high`. The ends face local +y when `near` is 1, else -y.
export function stack(site, wide, long, high, near) {
  const { kit, rand } = site
  for (let z = 0; z < high - 7; ) {
    const row = 9 + rand() * 2.6
    let x = 0,
      up = rand() < 0.5
    while (x < wide - 5) {
      const kind = rand(),
        w = Math.min(wide - x, kind < 0.18 ? row : 9 + rand() * 5),
        h = Math.min(row * (0.9 + rand() * 0.12), high - z),
        depth = (rand() - 0.5) * 3.4,
        tone = 0.74 + rand() * 0.36
      let outline
      if (kind < 0.18) {
        const r = w / 2
        outline = Array.from({ length: 9 }, (_, k) => {
          const a = (k / 9) * 2 * Math.PI
          return [x + r + r * 0.97 * Math.cos(a), z + r * 0.97 * (1 + Math.sin(a)), 1]
        })
      } else {
        // Quarters lie with their edge up and down in turn.
        const flat = up ? z + 0.2 : z + h,
          tip = up ? z + h : z + 0.2,
          bow = up ? -0.4 : 0.4
        outline = [
          [x + 0.2, flat, 1],
          [x + w * 0.33, flat + bow * 0.4, 1],
          [x + w * 0.67, flat + bow * 0.4, 1],
          [x + w - 0.2, flat, 0],
          [x + w * (0.62 + rand() * 0.14), tip, 0],
          [x + w * (0.26 + rand() * 0.14), tip, 0],
        ]
      }
      up = !up
      kit.at([0, depth, 0], AXES, () => log(site, outline, long, near, tone))
      x += w * (kind < 0.18 ? 1 : 0.84)
    }
    z += row
  }
}

// The bay continues the roof of the sauna toward the house.
export function logBay(s, small) {
  const { kit } = s,
    [x0, x1] = BODY.x,
    y = [BODY.y[1], ROOF.y[1] - 20],
    floor = GROUND + 4
  kit.box('Avlu yolu', [x0 - 2, x1 + 2], y, [-54, floor], [128, 116, 106], {
    cell: 20,
    skip: '-z-y',
    shade: false,
  })
  s.solid([x0, x1], y, [-54, floor - 0.5])
  for (const x of [
    [x0, x0 + 6],
    [x1 - 6, x1],
  ])
    s.steel(x, [y[1] - 8, y[1] - 2], [floor, ROOF.z], { cell: 30 })
  // Slats against the wind and the rain on the far side.
  for (let k = 0; k < 17; k++) {
    const z = [floor + 6 + k * 14, floor + 15 + k * 14]
    s.board([x0 + 1, x0 + 3.4], [y[0], y[1] - 4], z, CLAD, 'y', { cell: 40, shade: false })
    s.solid([x0 + 1, x0 + 3.4], [y[0], y[1] - 4], z)
  }
  // The rack along the wall of the changing room.
  const rack = { x: [x0 + 8, -806], y: [y[0] + 3, y[0] + 41], z: [floor, floor + 186] }
  for (const x of [rack.x[0], (rack.x[0] + rack.x[1]) / 2 - 1.5, rack.x[1] - 3]) {
    s.steel([x, x + 3], [rack.y[1] - 6, rack.y[1] - 3], rack.z, { cell: 30 })
    s.steel([x, x + 3], [rack.y[0], rack.y[0] + 3], rack.z, { cell: 60 })
    s.steel([x, x + 3], rack.y, [floor + 6, floor + 9])
  }
  for (const h of [6, 183])
    for (const b of [
      [rack.y[0], rack.y[0] + 3],
      [rack.y[1] - 6, rack.y[1] - 3],
    ])
      s.steel(rack.x, b, [floor + h, floor + h + 3])
  const half = (rack.x[1] - rack.x[0]) / 2
  s.solid(rack.x, rack.y, [floor + 9, floor + 168])
  for (const [n, high] of [166, 148].entries())
    small.kit.at([rack.x[0] + 3 + n * half, rack.y[0] + 2, floor + 9.4], AXES, () =>
      stack(small, half - 5, 35, high, 1),
    )

  // Tools on the wall between the rack and the front: a splitting axe, a bow saw, gloves.
  const wall = BODY.y[1] + 2,
    k = small.kit
  s.board([-794, -694], [wall, wall + 2.4], [92, 102], [150, 88, 42], 'x', {
    cell: 20,
    soft: 0.5,
    shade: false,
  })
  for (const x of [-780, -745, -708])
    k.rod('Renk', [x, wall + 2, 97], [x, wall + 8, 98.4], 0.9, BLACK, { around: 8 })
  const red = paint(168, 44, 34),
    edge = paint(205, 210, 214)
  k.at(
    [-780, wall + 5, 97],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    () => {
      k.prism(
        'Renk',
        [
          [-6, -4],
          [4, -4.6],
          [4, 2.4],
          [-6, 2],
        ],
        [-1.8, 1.8],
        red,
      )
      k.prism(
        'Renk',
        [
          [4, -4.6],
          [11, -7.4],
          [11, 5],
          [4, 2.4],
        ],
        [-0.8, 0.8],
        edge,
      )
      k.prism(
        'Meşe',
        [
          [-1.8, 5],
          [1.8, 5],
          [1.5, -40],
          [2.6, -68],
          [-1.6, -69],
          [-1.5, -40],
        ],
        [-1.2, 1.2],
        [178, 112, 56],
      )
    },
  )
  k.tube(
    'Renk',
    Array.from({ length: 13 }, (_, n) => {
      const t = n / 12
      return [-764 + 38 * t, wall + 5, 96 - 30 + 30 * Math.sin(Math.PI * t) ** 0.5]
    }),
    1.1,
    paint(214, 120, 34),
    { around: 7 },
  )
  k.box('Renk', [-764, -726], [wall + 4.6, wall + 5.4], [62.6, 66], edge, { cell: 20, shade: false })
  for (const x of [-713, -704])
    k.at([x, wall + 4, 88], AXES, () => {
      k.box('Yün', [-3.6, 3.6], [0, 3], [-13, 6], paint(178, 128, 66), { soft: 1.2, shade: false })
      k.box('Yün', [-4, 4], [-0.4, 3.4], [4, 9], paint(120, 62, 40), { soft: 0.8, shade: false })
    })
  // A crate of kindling below them.
  const crate = { x: [-778, -712], y: [wall + 4, wall + 38], z: [floor, floor + 34] }
  s.solid(crate.x, crate.y, [floor, floor + 26])
  for (let n = 0; n < 3; n++) {
    const z = [floor + 2 + n * 11, floor + 11 + n * 11]
    for (const b of [
      [crate.y[0], crate.y[0] + 1.6],
      [crate.y[1] - 1.6, crate.y[1]],
    ])
      s.board(crate.x, b, z, [166, 104, 54], 'x', { cell: 20, shade: false })
    for (const a of [
      [crate.x[0], crate.x[0] + 1.6],
      [crate.x[1] - 1.6, crate.x[1]],
    ])
      s.board(a, crate.y, z, [166, 104, 54], 'y', { cell: 20, shade: false })
  }
  kit.box(
    'Renk',
    [crate.x[0] + 1, crate.x[1] - 1],
    [crate.y[0] + 1, crate.y[1] - 1],
    [floor + 1, floor + 22],
    [26, 14, 8],
    { cell: 40, skip: '-z', shade: false },
  )
  for (let n = 0; n < 46; n++) {
    const at = [
        crate.x[0] + 6 + small.rand() * 54,
        crate.y[0] + 5 + small.rand() * 24,
        floor + 22 + small.rand() * 12,
      ],
      a = small.rand() < 0.75 ? (small.rand() - 0.5) * 0.5 : Math.PI / 2,
      long = Math.abs(Math.cos(a)) > 0.5 ? 15 : 12,
      way = [Math.cos(a) * long, Math.sin(a) * long, (small.rand() - 0.5) * 7],
      low = (v, k) =>
        Math.max(k ? crate.y[0] + 3 : crate.x[0] + 3, Math.min(k ? crate.y[1] - 3 : crate.x[1] - 3, v))
    const ends = [-1, 1].map((e) => add(at, way, e)).map(([p, q, r]) => [low(p, 0), low(q, 1), r])
    k.rod(
      'Meşe',
      ...ends,
      1 + small.rand() * 0.8,
      SPLIT.map((v) => v * (0.75 + small.rand() * 0.35)),
      { around: 4 },
    )
  }
}

// The chopping place stands in the open, on bark. It is drawn in plain daylight like the one in
// the front garden.
export const CHOP = { block: [-1006, -612], horse: [-1172, -614] }
export function chopping(lawnAt) {
  const s = new Shape(),
    [bx, by] = CHOP.block,
    [hx, hy] = CHOP.horse
  // Bark and chips that thin out into the lawn.
  const middle = [bx - 76, by],
    size = [186, 78],
    chips = s.part('Çim'),
    rings = 7,
    around = 40,
    // The grass picture is green, so this tint pulls it to the brown of bark.
    bark = [176, 70, 204]
  for (let a = 0; a <= rings; a++)
    for (let b = 0; b < around; b++) {
      const q = a / rings,
        t = (b / around) * 2 * Math.PI,
        r = q * (1 + 0.07 * Math.sin(t * 5 + 1) + 0.05 * Math.sin(t * 9)),
        [x, y] = [middle[0] + r * size[0] * Math.cos(t), middle[1] + r * size[1] * Math.sin(t)],
        lawn = lawnAt(x, y),
        k = a === rings ? 1 : Math.max(0, (q - 0.62) / 0.38)
      chips.p.push(x, y, GROUND + 0.8)
      chips.t.push(x * SCALE.Çim, y * SCALE.Çim)
      chips.c.push(...mix(bark, lawn, k).map((v) => Math.min(255, Math.round(v))), 255)
      if (!a) continue
      const first = chips.p.length / 3 - 1 - b,
        c = (b + 1) % around
      chips.i.push(
        first + b,
        first + c,
        first + b - around,
        first + c,
        first + c - around,
        first + b - around,
      )
    }
  choppingBlock(s, [bx, by])
  let n = 5
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647
  for (let k = 0; k < 110; k++) {
    const t = rand() * 6.283,
      r = 26 + rand() ** 1.5 * 74,
      [x, y] = [bx - 18 + r * Math.cos(t) * 1.2, by + r * Math.sin(t) * 0.68],
      a = rand() * 6.283,
      [l, w] = [2.4 + rand() * 4, 0.8 + rand() * 1.4],
      z = GROUND + 1.2 + rand() * 0.8
    s.flat(
      'Meşe',
      [
        [x - l * Math.cos(a), y - l * Math.sin(a), z],
        [x + w * Math.sin(a), y - w * Math.cos(a), z + 0.5],
        [x + l * Math.cos(a), y + l * Math.sin(a), z],
        [x - w * Math.sin(a), y + w * Math.cos(a), z + 0.3],
      ],
      SPLIT.map((v) => v * (0.8 + rand() * 0.3)),
      { inside: [x, y, z - 5], grain: [Math.cos(a), Math.sin(a), 0], fade: 10 },
    )
  }
  for (const [x, y, yaw, roll, tone] of [
    [-48, -644, 0.4, 0.2, 1],
    [-41, -576, -0.7, 2.6, 0.9],
    [-64, -604, 1.9, 1.1, 1.05],
    [42, -566, 2.5, 0.3, 0.94],
    [52, -654, -0.3, 2.2, 1],
    [-75, -568, 0.9, 0.5, 0.86],
  ])
    billet(s, [bx + x, y], GROUND + 0.9, { yaw, roll, tone })
  // A sawhorse with a birch trunk, half cut through.
  const leg = (from, to) =>
    s.tube('Meşe', [from, to], 3, [150, 90, 44], { around: 4, uv: (a, b) => [a * 90, b * 4] })
  for (const x of [hx - 32, hx + 32])
    for (const e of [-1, 1])
      leg([x + e * 1.6, hy - e * 27, GROUND], [x + e * 1.6, hy + e * 19, GROUND + 66])
  for (const y of [-15, 15])
    s.box(
      'Meşe',
      [hx - 34, hx + 34],
      [hy + y - 1.6, hy + y + 1.6],
      [GROUND + 14, GROUND + 20],
      [140, 84, 40],
      { grain: 'x' },
    )
  const trunk = Array.from({ length: 9 }, (_, k) => [
    hx - 62 + k * 15.5,
    hy + 0.8 * Math.sin(k),
    GROUND + 58 + 0.5 * Math.cos(k * 1.3),
  ])
  s.tube(
    'Renk',
    trunk,
    (a) => 9.4 - a * 0.16,
    (a, b) => ((a * 7 + b * 5) % 11 < 2 ? [40, 34, 30] : paint(224, 216, 202)),
    { around: 14 },
  )
  for (const [k, way] of [
    [0, -1],
    [8, 1],
  ])
    for (const [r, tint] of [
      [8.6, 1],
      [6, 0.82],
      [3.4, 0.98],
    ])
      s.flat(
        'Meşe',
        Array.from({ length: 14 }, (_, q) => {
          const t = (q / 14) * 6.283
          return [
            trunk[k][0] + way * (0.2 + (8.6 - r) * 0.04),
            trunk[k][1] + r * Math.cos(t),
            trunk[k][2] + r * Math.sin(t),
          ]
        }),
        SPLIT.map((v) => v * tint),
        { inside: trunk[4], grain: [0, 1, 0] },
      )
  s.box('Renk', [hx + 13, hx + 14], [hy - 9.8, hy + 9.8], [GROUND + 59, GROUND + 68.4], [16, 8, 4])
  return s
}
