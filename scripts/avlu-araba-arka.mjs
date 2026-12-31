// The tail of the car: lamps with a bright hook of light, the black bar between them, reflectors,
// air slits and the lower part with the exhausts. See avlu-araba.mjs.
import { cross, paint, unit } from './avlu-sekil.mjs'
import { rounded, smooth } from './avlu-kati.mjs'
import {
  CHROME,
  GREY,
  PAINT,
  PIANO,
  SATIN,
  band,
  inset,
  mirrored,
  outline,
  path,
  show,
  wall,
} from './avlu-araba-sekil.mjs'
import { acrossTail, behind, tailCorner } from './avlu-araba-govde.mjs'

const BLACK = [2.5, 2.5, 3]
export const LAMP = rounded(
    [
      [27, 90.8, 0.5],
      [54, 91.6, 1],
      [58, 95.6, 2],
      [72, 97.8, 6],
      [89, 96, 2],
      [92.4, 93, 1.5],
      [84, 84.6, 4],
      [70, 82.2, 5],
      [53, 83, 3],
      [30, 88.2, 2],
    ],
    1,
    5,
  ),
  SPLIT = 53.6 // where the lid ends, on the line across the tail
const lampAt = outline(LAMP),
  reflector = outline(
    rounded(
      [
        [42, 52.4],
        [62.6, 54.4],
        [63.4, 56.8],
        [42.6, 54.8],
      ],
      0.6,
      3,
    ),
  ),
  slit = outline(
    rounded(
      [
        [80.4, 59.4, 0.8],
        [83, 59.6, 0.8],
        [81.6, 49, 2],
        [78.4, 42.6, 1],
        [77.4, 45, 1],
        [79, 52, 2],
      ],
      0.8,
      4,
    ),
  ),
  bent = (f) => (p) => (p[0] > 385 ? f(acrossTail(p), p[2]) : 99)
// Both exhausts end in flat openings of the lower part.
const PIPE = rounded(
    [
      [40.6, 26.4],
      [44.4, 34.6],
      [60.4, 35.4],
      [63.6, 31.4],
      [60.6, 26],
    ],
    1.6,
    4,
  ),
  pipe = outline(PIPE)
const skirt = (y) => 33.4 + 6.6 * smooth(75, 63, y) - 2.2 * smooth(34, 24, y)

export function cutTail(skin) {
  skin.region(bent(lampAt), 'stop', ['boya'])
  skin.region((p) => (p[0] > 385 ? Math.max(91.4 - p[2], p[2] - 94.4, p[1] - 52.6) : 99), 'serit', [
    'boya',
  ])
  skin.region(bent(reflector), 'kedi', ['boya'])
  skin.region(bent(slit), 'yarik', ['boya'])
  skin.region((p) => (p[0] > 388 ? p[2] - skirt(p[1]) : 99), 'etek', ['boya'])
  skin.region((p) => (p[0] > 400 ? pipe(p[1], p[2]) : 99), 'egzoz', ['etek'])
}

export function drawTail(kit, skin) {
  // Lamps: clear red over a dark tray, a bright hook, a lower bar and the pale reversing light.
  const lamp = skin.take('stop'),
    red = (p) => {
      const s = acrossTail(p)
      if (Math.abs(s - SPLIT) < 0.35 || lampAt(s, p[2]) > -0.5) return [16, 1, 2]
      return s < SPLIT ? [58, 2, 4] : [74, 2, 4]
    }
  show(kit, skin, lamp, red, { gloss: PIANO })
  mirrored(kit, () => {
    const line = (points, r, tint, lift = 0.05, flat = 0.4) => {
      const spots = path(points, 1.6).map(([s, z]) => tailCorner(s, z, lift))
      kit.tube(
        'Renk',
        spots.map((q) => q.p),
        r,
        tint,
        { around: 8, gloss: PIANO, flat },
      )
    }
    const BRIGHT = [214, 8, 9],
      SOFT = [138, 4, 6]
    // The hook of the outer half.
    line(
      [
        [56.4, 85.4],
        [63, 84.6],
        [70, 84.4],
        [76, 85.6],
        [80.4, 88.4],
        [84.4, 92],
      ],
      0.85,
      BRIGHT,
    )
    line(
      [
        [59.6, 93.8],
        [66, 95],
        [73, 95.6],
        [80, 95.2],
        [87, 94.2],
      ],
      0.6,
      BRIGHT,
    )
    for (const [d, r] of [
      [0, 0.42],
      [2, 0.42],
      [4, 0.42],
    ])
      line(
        [
          [57.6, 87.6 + d],
          [64, 87.2 + d * 0.95],
          [71, 87.6 + d * 0.85],
          [77.4 + d * 0.4, 89.4 + d * 0.8],
        ],
        r,
        SOFT,
      )
    // The half on the lid.
    line(
      [
        [51, 85],
        [44, 86.6],
        [36, 88.3],
        [31, 89.4],
      ],
      0.6,
      BRIGHT,
    )
    line(
      [
        [51, 90.2],
        [44, 90.2],
        [37, 90.1],
      ],
      0.4,
      SOFT,
    )
    line(
      [
        [50.4, 87.6],
        [45.4, 88.2],
        [39.6, 88.9],
      ],
      0.75,
      paint(214, 206, 206),
      0.02,
    )
    band(
      kit,
      [...LAMP, LAMP[0]].map(([s, z]) => tailCorner(s, z)),
      0.5,
      BLACK,
      SATIN,
      0.04,
    )
    band(
      kit,
      [83.2, 85, 87, 89, 91.4].map((z) => tailCorner(SPLIT, z)),
      0.5,
      BLACK,
      0,
      0.05,
    )
  })
  show(kit, skin, skin.take('serit'), [4, 4, 5], { gloss: PIANO, lift: 0.12 })
  show(kit, skin, skin.take('kedi'), [128, 3, 5], { gloss: PIANO, lift: 0.1 })
  const gap = skin.take('yarik'),
    deep = (p, n) => p.map((v, k) => v - 2.6 * n[k])
  show(kit, skin, gap, BLACK, { move: deep })
  wall(kit, skin, gap, deep, [5, 5, 6], PIANO)
  const hollow = skin.take('egzoz'),
    away = (p) => [p[0] - 7, p[1], p[2]]
  show(kit, skin, hollow, BLACK, { move: away })
  wall(kit, skin, hollow, away, paint(52, 50, 48), GREY)
  show(kit, skin, skin.take('etek'), [4.5, 4.5, 5.5], { gloss: PIANO })

  mirrored(kit, () => {
    // Fins of the lower part, the frames of the exhausts and the sensors.
    for (const y of [7, 18, 29]) {
      const spots = [25.5, 28, 31, 34].map((z) => behind(y, z).p)
      for (const s of [-1, 1])
        kit.skin(
          'Renk',
          spots.map((p, k) => [
            [p[0] - 3, y + s * 0.45, p[2]],
            [p[0] + 1.6 - 0.45 * k, y + s * 0.3, p[2]],
          ]),
          [6, 6, 7],
          { out: () => [0, s, 0], gloss: PIANO },
        )
      kit.skin(
        'Renk',
        spots.map((p, k) => [-0.3, 0.3].map((d) => [p[0] + 1.6 - 0.45 * k, y + d, p[2]])),
        [6, 6, 7],
        { out: () => [1, 0, 0], gloss: PIANO },
      )
    }
    const ring = [PIPE, inset(PIPE, 0.35), inset(PIPE, 0.9), inset(PIPE, 1.1)],
      lifts = [0, 0.5, 0.45, -3.4]
    kit.skin(
      'Renk',
      ring.map((l, a) => {
        const row = l.map(([y, z]) => behind(y, z, lifts[a]).p)
        return [...row, row[0]]
      }),
      paint(150, 152, 156),
      {
        ring: true,
        gloss: CHROME,
        out: (p, a) =>
          a === 3 ? [0.2, 52 - p[1], 29.6 - p[2]] : [1, (p[1] - 52) * 0.02, (p[2] - 29.6) * 0.04],
      },
    )
    for (const [s, z] of [
      [24, 49],
      [71, 50.6],
      [97, 56],
    ]) {
      const { p, n } = tailCorner(s, z, 0.07),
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
          { around: 18, gloss: PAINT },
        )
      })
    }
  })
}
