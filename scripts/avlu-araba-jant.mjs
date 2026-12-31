// The wheels of the car: 18 inch double spokes with bright faces, tyres with grooves and writing,
// brakes, and the lined wheel arches. See avlu-araba.mjs.
import { paint } from './avlu-sekil.mjs'
import { circle, lerp, write } from './avlu-kati.mjs'
import { ALLOY, AXES, GREY, MATTE, PAINT, RUBBER, SATIN, mirrored, wall } from './avlu-araba-sekil.mjs'
import { ARCH, AXLES, HUB, WHEEL } from './avlu-araba-govde.mjs'

const BLACK = [2.5, 2.5, 3],
  TYRE = [6.4, 6.4, 7],
  BRIGHT = paint(206, 209, 214),
  SHADE = paint(52, 55, 60),
  IRON = paint(150, 150, 152)

function wheel(kit, badge) {
  // The tyre, from its inner bead over the tread to the outer bead.
  const tread = []
  for (const z of [-5.6, -1.9, 1.9, 5.6])
    tread.push(
      [WHEEL - 0.06 * Math.abs(z) * 0.4, z - 0.55],
      [WHEEL - 0.75, z - 0.42],
      [WHEEL - 0.75, z + 0.42],
      [WHEEL - 0.06 * Math.abs(z) * 0.4, z + 0.55],
    )
  kit.lathe(
    'Renk',
    [
      [23.6, -10],
      [27.4, -11.3],
      [30.2, -10.6],
      [31.5, -9.2],
      ...tread,
      [31.9, 8],
      [31.5, 9.2],
      [30.8, 10.2],
      [29.9, 10.8],
      [29.7, 10.72],
      [28.6, 11.15],
      [27, 11.3],
      [25.6, 11.1],
      [25.4, 11.35],
      [24.7, 11.3],
      [24.1, 10.4],
    ],
    TYRE,
    { around: 60, gloss: RUBBER },
  )
  // Cross cuts on both shoulders.
  for (let k = 0; k < 54; k++) {
    const a = (k / 54) * 2 * Math.PI,
      ring = (r, z, d) => [r * Math.cos(a + d), r * Math.sin(a + d), z]
    for (const s of [-1, 1])
      kit.skin(
        'Renk',
        [
          [32.02, 6.4, 0],
          [31.92, 8.1, 0.012],
          [31.52, 9.3, 0.02],
          [30.82, 10.28, 0.024],
        ].map(([r, z, d]) => [ring(r, s * z, d), ring(r, s * z, d + 0.011)]),
        [1.6, 1.6, 1.8],
        { out: (p) => [p[0], p[1], s * 8], gloss: MATTE },
      )
  }
  // The rim: bright flange, a step and the dark barrel behind the spokes.
  kit.lathe(
    'Renk',
    [
      [24.1, 9.2],
      [24.15, 10.1],
      [23.8, 10.5],
      [23.1, 10.3],
      [22.7, 9.5],
      [22.5, 8.6],
    ],
    BRIGHT,
    { around: 60, gloss: ALLOY },
  )
  kit.lathe(
    'Renk',
    [
      [22.5, 8.6],
      [21.7, 7.4],
      [21, 4],
      [20.8, -2],
      [21.6, -9.6],
      [23.6, -10],
    ],
    (a) => lerp(SHADE, BLACK, Math.min(1, a / 4)),
    { around: 48, gloss: GREY },
  )
  kit.lathe(
    'Renk',
    [
      [21.4, -8.4],
      [0, -8.4],
    ],
    BLACK,
    { around: 24 },
  )
  // Brake disc with its hat, and the caliper.
  kit.lathe(
    'Renk',
    [
      [15.2, -4],
      [15.2, -3.2],
      [15.2, -3.2],
      [8.8, -3.2],
      [8.8, -3.2],
      [8.2, 0.6],
      [7.6, 1.2],
      [4, 1.2],
    ],
    (a) => (a > 4 ? paint(96, 92, 88) : IRON),
    { around: 48, gloss: ALLOY },
  )
  for (let k = 0; k < 30; k++) {
    const a = (k / 30) * 2 * Math.PI,
      r = 10.4 + (k % 3) * 1.7
    kit.at([r * Math.cos(a), r * Math.sin(a), -3.18], AXES, () =>
      kit.prism('Renk', circle(0.32, 6), [0, 0.03], BLACK, { backs: false }),
    )
  }
  const arc = (r, a, b, n = 9) =>
    Array.from({ length: n }, (_, k) => {
      const t = ((a + ((b - a) * k) / (n - 1)) * Math.PI) / 180
      return [r * Math.cos(t), r * Math.sin(t)]
    })
  kit.prism('Renk', [...arc(17.4, 148, 212), ...arc(10.6, 212, 148)], [-6.6, 1.6], paint(70, 74, 82), {
    gloss: GREY,
  })
  kit.prism(
    'Renk',
    [...arc(16, 156, 204, 6), ...arc(12, 204, 156, 6)],
    [1.6, 2.2],
    paint(92, 96, 104),
    {
      gloss: GREY,
      backs: false,
    },
  )

  // Five pairs of spokes. Their faces are turned bright, the flanks stay dark.
  const line = [
    // radius, offset, half width, height
    [4.6, 1.75, 1.6, 6.9],
    [7.4, 1.8, 1.32, 7.4],
    [11, 2, 1.12, 8.1],
    [15, 2.4, 1.1, 8.8],
    [19, 3, 1.24, 9.35],
    [21.4, 3.5, 1.6, 9.5],
    [22.9, 3.9, 2.2, 9.45],
  ]
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * 2 * Math.PI + Math.PI / 2,
      [c, s] = [Math.cos(a), Math.sin(a)]
    kit.at(
      [0, 0, 0],
      [
        [c, s, 0],
        [-s, c, 0],
        [0, 0, 1],
      ],
      () => {
        for (const way of [1, -1]) {
          const rows = (f) => line.map((v, i) => f(...v, i).map(([x, y, z]) => [x, y * way, z]))
          // The face falls a little toward the gap of its pair.
          kit.skin(
            'Renk',
            rows((x, y, w, z) => [
              [x, y - w + 0.28, z - 0.3],
              [x, y + w - 0.28, z],
            ]),
            BRIGHT,
            { out: () => [0, 0, 1], gloss: ALLOY },
          )
          for (const [e, d] of [
            [-1, 0.3],
            [1, 0],
          ]) {
            kit.skin(
              'Renk',
              rows((x, y, w, z) => [
                [x, y + e * (w - 0.28), z - d],
                [x, y + e * w, z - d - 0.3],
              ]),
              BRIGHT,
              { out: () => [0, e * way, 1], gloss: ALLOY },
            )
            kit.skin(
              'Renk',
              rows((x, y, w, z, i) => [
                [x, y + e * w, z - d - 0.3],
                [x, y + e * (w + 0.15), z - 2.4],
                [x, y + e * w * 0.7, z - 4.6 - (i > 4 ? 1.5 : 0)],
              ]),
              SHADE,
              { out: () => [0, e * way, 0.1], gloss: GREY },
            )
          }
        }
      },
    )
  }
  // The hub with its bolts and the badge.
  kit.lathe(
    'Renk',
    [
      [7, 2],
      [7, 5.4],
      [6.5, 6.6],
      [6.2, 6.9],
      [3.8, 7],
      [3.6, 6.5],
    ],
    (a) => (a < 2 ? SHADE : BRIGHT),
    { around: 40, gloss: ALLOY },
  )
  for (let k = 0; k < 5; k++) {
    const a = ((k + 0.5) / 5) * 2 * Math.PI + Math.PI / 2
    kit.at([5.05 * Math.cos(a), 5.05 * Math.sin(a), 6.98], AXES, () => {
      kit.prism('Renk', circle(0.95, 14), [0, 0.03], BLACK, { backs: false })
      kit.prism('Renk', circle(0.62, 6), [0.03, 0.1], paint(120, 122, 126), { gloss: ALLOY })
    })
  }
  kit.at([0, 0, 6.5], AXES, () => badge(kit, 3.5))
  // The valve.
  kit.rod('Renk', [20.4, 0.4, 7.6], [19, 0.4, 9.6], 0.35, BLACK, { around: 6, gloss: RUBBER })
}
// Letters around the side of the tyre, raised by a hair.
function writing(kit, text, from, r = 27.9) {
  ;[...text].forEach((letter, k) => {
    const a = from - (k * 1.75) / r
    kit.at(
      [r * Math.cos(a), r * Math.sin(a), 11.26],
      [
        [Math.sin(a), -Math.cos(a), 0],
        [Math.cos(a), Math.sin(a), 0],
        [0, 0, 1],
      ],
      () => write(kit, letter, 1.35, 0.22, paint(62, 62, 64), 0.03, 0.62),
    )
  })
}

export function wheels(kit, skin, badge, colour) {
  for (const way of [1, -1])
    for (const u of AXLES)
      kit.at(
        [u, way * 77.4, WHEEL],
        [
          [way, 0, 0],
          [0, 0, 1],
          [0, way, 0],
        ],
        () => {
          kit.turn([0, 0, 0], u * 7 + way * 9, () => {
            wheel(kit, badge)
            writing(kit, 'DORUK SPORT', 2.2)
            writing(kit, '225 40 R18', -1)
          })
        },
      )
  // The arches: a rolled lip in the colour of the car, then the dark liner.
  const hole = skin.take('kemer'),
    pull = (r, y) => (p) => {
      const u = AXLES[p[0] < 220 ? 0 : 1]
      return [u + (p[0] - u) * r, y(p[1]), HUB + (p[2] - HUB) * r]
    },
    lip = pull(0.985, (y) => y - 0.9),
    fold = pull(0.99, (y) => y - 2.6)
  // Only along the cut, not along the lower edge of the body.
  const round = (p) => AXLES.some((u) => Math.abs(Math.hypot(p[0] - u, p[2] - HUB) - ARCH) < 0.1)
  wall(kit, skin, hole, lip, colour, PAINT, undefined, round)
  wall(kit, skin, hole, fold, colour, PAINT, lip, round)
  wall(
    kit,
    skin,
    hole,
    pull(1.05, () => 50),
    BLACK,
    MATTE,
    fold,
    round,
  )
  mirrored(kit, () => {
    for (const u of AXLES)
      kit.at(
        [u, 50, HUB],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        () => {
          // The back of the liner ends a hand's breadth above the floor.
          const back = circle(ARCH + 2.2, 28).map(([a, b]) => [a, Math.max(b, 14 - HUB)])
          kit.prism('Renk', back, [-0.5, 0], BLACK, { backs: false })
          // Axle and spring strut.
          kit.rod('Renk', [0, 0, 0], [0, 0, 18], 4, paint(40, 40, 42), { around: 10, gloss: GREY })
          kit.rod('Renk', [2, 6, 9], [4, 25, 6], 3, paint(30, 30, 32), { around: 10, gloss: SATIN })
        },
      )
  })
}
