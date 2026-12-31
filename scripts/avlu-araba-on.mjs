// The front of the car: kidneys, lamps behind clear covers, the air intakes of the bumper with
// their honeycomb, the fog lamps and the lip. See avlu-araba.mjs.
import { cross, paint, unit } from './avlu-sekil.mjs'
import { circle, rounded, smooth } from './avlu-kati.mjs'
import {
  ALLOY,
  CHROME,
  COVER,
  GREY,
  PAINT,
  PIANO,
  SATIN,
  band,
  comb,
  inset,
  mirrored,
  outline,
  path,
  show,
  wall,
} from './avlu-araba-sekil.mjs'
import { KIDNEY, across, ahead, corner } from './avlu-araba-govde.mjs'

const BLACK = [2.5, 2.5, 3],
  DARK = paint(34, 36, 40),
  STEEL = paint(206, 209, 214),
  LIT = [236, 245, 255]
const kidney = rounded(KIDNEY, 3, 6),
  grille = outline(kidney)
export const LAMP = rounded(
  [
    [41.5, 69.4, 1.2],
    [46.5, 63.4, 1.6],
    [84, 64.6, 5],
    [98.5, 69.8, 4],
    [106.5, 78.6, 1.4],
    [95, 80, 5],
    [70, 76.4, 12],
  ],
  1,
  6,
)
const lampAt = outline(LAMP),
  // The wide middle intake and the frame of the outer ones.
  mouth = rounded(
    [
      [-60, 38.6, 0],
      [28, 38.6, 2],
      [33, 42.6, 2],
      [49, 43.4, 2],
      [51, 40, 2],
      [41, 26.4, 3],
      [-60, 24.8, 0],
    ],
    1,
    5,
  ),
  cheek = rounded(
    [
      [60.5, 25, 2.5],
      [66, 40.4, 4],
      [72, 44.4, 3],
      [89, 46.4, 3],
      [94, 40, 4],
      [91, 26.6, 4],
      [85, 23.6, 3],
    ],
    2,
    6,
  ),
  vent = rounded(
    [
      [64.6, 27, 2],
      [68.6, 35.6, 1.5],
      [84.6, 36.9, 1.5],
      [86.6, 30, 3],
      [82, 26, 2],
    ],
    1.5,
    5,
  )
const flat = (f) => (p) => (p[0] < 75 ? f(p[1], p[2]) : 99),
  bent = (f) => (p) => (p[0] < 78 ? f(across(p), p[2]) : 99),
  [mouthAt, cheekAt, ventAt] = [mouth, cheek, vent].map((l) => outline(l))
const blade = outline(
  rounded(
    [
      [31.5, 37.4],
      [35, 41.4],
      [48.4, 42.2],
      [49.4, 40],
      [41.6, 29],
      [36.4, 28.4],
    ],
    1.4,
    4,
  ),
)

export function cutNose(skin) {
  skin.region(flat(grille), 'bobrek', ['boya'])
  skin.region(bent(lampAt), 'far', ['boya'])
  skin.region(flat(mouthAt), 'agiz', ['boya'])
  skin.region(bent(cheekAt), 'yanak', ['boya'])
  skin.region(bent(ventAt), 'delik', ['yanak'])
  skin.region(
    (p) => (p[0] < 62 ? p[2] - 19.6 - 1.2 * smooth(34, 52, p[1]) + 3.4 * smooth(60, 76, p[1]) : 99),
    'dudak',
    ['boya'],
  )
}

export function drawNose(kit, skin) {
  const back = (d) => (p) => [p[0] + d, p[1], p[2]]
  // Kidneys: a deep dark box, blades with bright faces and a broad chrome frame.
  const open = skin.take('bobrek')
  show(kit, skin, open, BLACK, { move: back(7) })
  wall(kit, skin, open, back(7), BLACK, SATIN)
  mirrored(kit, () => {
    const ring = [kidney, kidney, inset(kidney, 0.35), inset(kidney, 1), inset(kidney, 1.2)],
      lifts = [-0.3, 0.3, 0.6, 0.35, -3]
    const rows = ring.map((l, a) => {
      const row = l.map(([y, z]) => ahead(Math.max(0.2, y), z, lifts[a]).p)
      return [...row, row[0]]
    })
    kit.skin('Renk', rows, (a) => (a === 4 ? DARK : STEEL), {
      ring: true,
      gloss: CHROME,
      out: (p, a, b) => {
        const n = ahead(Math.max(0.2, kidney[b % kidney.length][0]), kidney[b % kidney.length][1]).n,
          c = [p[0], p[1] - 22, p[2] - 62]
        return a < 2 ? [n[0], c[1] * 0.06, c[2] * 0.06] : a < 4 ? n : [-0.2, -c[1], -c[2]]
      },
    })
    const face = outline(inset(kidney, 0.9))
    for (let k = 0; k < 8; k++) {
      const y = 6.2 + k * 4.55,
        high = []
      for (let z = 48; z < 76; z += 0.25) if (face(y, z) < 0) high.push(z)
      const [a, b] = [high[0], high.at(-1)],
        steps = [0, 0.1, 0.28, 0.5, 0.72, 0.9, 1],
        // Broad at the top, drawn in at the waist, like a feather.
        wide = [0.95, 0.8, 0.5, 0.42, 0.55, 1, 1.15],
        lean = [0.6, 0.55, 0.35, 0, -0.35, -0.5, -0.5]
      const line = steps.map((t, i) => {
        const z = a + (b - a) * t,
          p = ahead(y, z).p
        return { u: p[0] + 1.5 - 0.5 * Math.sin(Math.PI * t), y: y + lean[i], z, w: wide[i] }
      })
      kit.skin(
        'Renk',
        line.map(({ u, y: at, z, w }) => [
          [u + 0.25, at - w, z],
          [u, at - w * 0.7, z],
          [u, at + w * 0.7, z],
          [u + 0.25, at + w, z],
        ]),
        STEEL,
        { out: () => [-1, 0, 0], gloss: ALLOY },
      )
      for (const s of [-1, 1])
        kit.skin(
          'Renk',
          line.map(({ u, y: at, z, w }) => [
            [u + 0.25, at + s * w, z],
            [u + 5.4, at + s * w * 0.6, z],
          ]),
          DARK,
          { out: () => [0, s, 0], gloss: SATIN },
        )
      // The small bright bar beside the waist.
      if (b - a > 13) {
        const [c, d] = [a + (b - a) * 0.3, a + (b - a) * 0.72]
        kit.skin(
          'Renk',
          [c, c + 0.6, d - 0.6, d].map((z, i) => {
            const u = ahead(y, z).p[0] + 1.7,
              w = i % 3 ? 0.34 : 0.05
            return [
              [u, y + 1.35 - w, z],
              [u, y + 1.35 + w, z],
            ]
          }),
          STEEL,
          { out: () => [-1, 0, 0], gloss: ALLOY },
        )
      }
    }
  })
  // The bridge between the kidneys.
  band(
    kit,
    [54.6, 58, 62, 66, 70.4].map((z) => ahead(0, z)),
    2.7,
    STEEL,
    CHROME,
    0.3,
  )

  // Lamps: a dark tray, the bright brow, two hooked light guides and two lenses per side.
  const glass = skin.take('far'),
    inward = (p, n) => [p[0] + 5.5 - 2.5 * n[1], p[1] - 4.6 * Math.max(0, n[1]), p[2] - 0.6 * n[2]]
  show(kit, skin, glass, (p) => (p[2] > 74 ? DARK : [5, 5, 6]), { move: inward, gloss: SATIN })
  wall(kit, skin, glass, inward, [6, 6, 7], SATIN)
  show(kit, skin, glass, [190, 200, 210], { material: 'Cam', gloss: COVER, lift: 0.05 })
  const rim = [...LAMP, LAMP[0]].map(([s, z]) => corner(s, z)),
    guide = (line, r, tint, gloss, lift = -1.8) =>
      kit.tube(
        'Renk',
        line.map(([s, z]) => corner(s, z, lift).p),
        r,
        tint,
        { around: 7, gloss },
      )
  mirrored(kit, () => {
    band(kit, rim, 0.55, BLACK, SATIN, 0.08)
    guide(
      path(
        [
          [48, 70],
          [58, 72.6],
          [72, 75],
          [86, 77.3],
          [98, 78.4],
        ],
        3,
      ),
      (a) => 0.35 + 0.4 * smooth(0, 6, a),
      STEEL,
      CHROME,
      -1.1,
    )
    for (const [s, z, k] of [
      [61, 68.8, 0.92],
      [81.5, 71, 1.06],
    ]) {
      const at = (a, b) => [s + a * k, z + b * k + 0.09 * a * k]
      guide([at(7.6, 3.1), at(-4.4, 3.1), at(-7.4, 0), at(-5, -3.4), at(1, -3.4)], 0.5, LIT, -1, -1.6)
      guide([at(7.9, 1.9), at(8.8, 0.2), at(6.6, -3.2), at(3.6, -3.4)], 0.34, STEEL, CHROME, -1.8)
      const { p, n } = corner(...at(1.4, -0.2), -3.6),
        a = unit(cross([0, 0, 1], n))
      kit.at(p, [a, cross(n, a), n], () => {
        kit.prism(
          'Renk',
          rounded(
            [
              [-4.9 * k, -2.4 * k],
              [4.3 * k, -2.4 * k],
              [5 * k, 2.3 * k],
              [-4.2 * k, 2.3 * k],
            ],
            0.8,
            3,
          ),
          [-1.6, 0.4],
          paint(58, 62, 70),
          { gloss: GREY },
        )
        for (const x of [-2.1 * k, 2.2 * k])
          kit.lathe(
            'Renk',
            [
              [1.75 * k, 0.4],
              [1.75 * k, 0.4],
              [1.6 * k, 1],
              [1.1 * k, 1.5],
              [0.5 * k, 1.75],
              [0, 1.8],
            ],
            (r) => (r < 2 ? DARK : paint(150, 170, 196)),
            { around: 16, gloss: CHROME },
          )
        for (const x of [-2.1 * k, 2.2 * k])
          kit.at(
            [x, 0, 0.3],
            [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ],
            () =>
              kit.lathe(
                'Renk',
                [
                  [1.7 * k, 0],
                  [1.55 * k, 0.7],
                  [1.1 * k, 1.2],
                  [0, 1.55],
                ],
                paint(168, 186, 208),
                { around: 16, gloss: CHROME },
              ),
          )
      })
    }
  })

  // The middle intake: dark, with a honeycomb, a radar cover and a blade at each end.
  const deep = skin.take('agiz')
  show(kit, skin, deep, BLACK, { move: back(8) })
  wall(kit, skin, deep, back(8), [4, 4, 5], SATIN)
  comb(
    kit,
    (y, z) => Math.max(mouthAt(y, z) + 0.8, -blade(Math.abs(y), z)),
    [-50, 50],
    [24, 43],
    3.5,
    (y, z) => {
      const { p, n } = ahead(Math.abs(y), z)
      return { p: [p[0] + 3.4, y, p[2]], n: [n[0], Math.sign(y) * n[1], n[2]] }
    },
    paint(44, 46, 50),
    SATIN,
  )
  const lying = (y, z, lift) => {
    const { p } = ahead(Math.abs(y), z, lift)
    return [p[0], y, p[2]]
  }
  kit.skin(
    'Renk',
    [28.6, 29.2, 35.4, 36].map((z, a) =>
      [-9, -8.4, 0, 8.4, 9].map((y, b) => lying(y, z, a % 3 && b % 4 ? -1.2 : -3)),
    ),
    [7, 7, 8],
    { out: () => [-1, 0, 0], gloss: PIANO },
  )
  mirrored(kit, () => {
    const l = rounded(
        [
          [31.5, 37.4],
          [35, 41.4],
          [48.4, 42.2],
          [49.4, 40],
          [41.6, 29],
          [36.4, 28.4],
        ],
        1.4,
        4,
      ),
      rings = [l, inset(l, 0.9), inset(l, 1.6)],
      lifts = [-0.6, -0.3, -2.6]
    kit.skin(
      'Renk',
      rings.map((r, a) => {
        const row = r.map(([y, z]) => ahead(y, z, lifts[a]).p)
        return [...row, row[0]]
      }),
      [9, 9, 10],
      { ring: true, out: () => [-1, 0, 0.1], gloss: PIANO },
    )
    const c = ahead(40, 36, -2.4).p
    kit.skin(
      'Renk',
      [
        [...rings[2], rings[2][0]].map(([y, z]) => ahead(y, z, -2.6).p),
        [...rings[2], rings[2][0]].map(() => [c[0] + 1.4, c[1], c[2]]),
      ],
      [6, 6, 7],
      { ring: true, out: () => [-1, 0, 0], gloss: SATIN },
    )
  })

  // Outer intakes: a glossy frame, the fog lamp at the top and a honeycomb below.
  show(kit, skin, skin.take('yanak'), [4, 4, 5], { gloss: PIANO, lift: -0.35 })
  wall(
    kit,
    skin,
    [...skin.take('yanak'), ...skin.take('delik')],
    (p, n) => p.map((v, k) => v - 0.35 * n[k]),
    [4, 4, 5],
  )
  const hole = skin.take('delik'),
    sink = (p, n) => [p[0] + 6, p[1] - 2.4 * Math.max(0, n[1]), p[2]],
    edge = (p, n) => p.map((v, k) => v - 0.35 * n[k])
  show(kit, skin, hole, BLACK, { move: sink })
  wall(kit, skin, hole, sink, [5, 5, 6], SATIN, edge)
  mirrored(kit, () => {
    comb(
      kit,
      (s, z) => ventAt(s, z) + 0.5,
      [62, 90],
      [25, 38],
      3.2,
      (s, z) => corner(s, z, -2.6),
      paint(44, 46, 50),
      SATIN,
    )
    const lens = [
      [70, 39.4],
      [73, 40],
      [77, 40.4],
      [81, 40.7],
      [84.6, 40.8],
    ]
    kit.skin(
      'Renk',
      [-1.55, -1.1, 0, 1.1, 1.55].map((d, a) =>
        [[69.4, 39.3], ...lens, [85.2, 40.8]].map(
          ([s, z], b) => corner(s, z + d * (b % 6 ? 1 : 0.7), a % 4 && b % 6 ? 0.75 : -0.4).p,
        ),
      ),
      (a, b) => (b % 2 ? paint(214, 220, 228) : paint(168, 176, 188)),
      { out: () => [-1, 0.5, 0], gloss: CHROME },
    )
  })
  show(kit, skin, skin.take('dudak'), [4, 4, 5], { gloss: PIANO })
  // Parking sensors and the cover of the towing eye.
  mirrored(kit, (way) => {
    for (const [s, z] of [
      [26, 45.6],
      [57, 51],
      [98, 53.4],
    ]) {
      const { p, n } = corner(s, z, 0.07),
        a = unit(cross([0, 0, 1], n))
      kit.at(p, [a, cross(n, a), n], () => {
        kit.lathe(
          'Renk',
          [
            [1.25, 0],
            [1.05, 0.02],
          ],
          BLACK,
          { around: 18 },
        )
        kit.lathe(
          'Renk',
          [
            [1.05, 0.03],
            [0.9, 0.08],
            [0, 0.1],
          ],
          [12.5, 29.5, 78],
          {
            around: 18,
            gloss: PAINT,
          },
        )
      })
    }
    if (way > 0) return
    const { p, n } = corner(47, 53, 0.07),
      a = unit(cross([0, 0, 1], n))
    const ring = circle(2.7, 28).map(([x, y]) => {
      const q = p.map((v, k) => v + a[k] * x + cross(n, a)[k] * y)
      return ahead(q[1], q[2])
    })
    band(kit, [...ring, ring[0]], 0.22, BLACK, 0, 0.04)
  })
}
