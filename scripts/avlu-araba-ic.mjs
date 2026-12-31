// The inside of the car: sport seats with seams, the dashboard with both screens, wheel, console,
// door panels and the bench. The driver sits on the left. See avlu-araba.mjs.
import { paint, unit } from './avlu-sekil.mjs'
import { rounded, sub } from './avlu-kati.mjs'
import { ALLOY, AXES, CHROME, GREY, HIDE, MATTE, PIANO, mirrored, path } from './avlu-araba-sekil.mjs'
import { beside, sides } from './avlu-araba-govde.mjs'

const LEATHER = paint(66, 66, 70),
  SIDE = paint(48, 48, 52),
  SOFT = paint(44, 44, 47),
  PLASTIC = paint(34, 34, 37),
  CARPET = paint(28, 28, 30),
  THREAD = paint(104, 106, 114),
  BLACK = [2.5, 2.5, 3],
  SILVER = paint(176, 180, 186),
  AMBER = [230, 96, 24]

// A soft body through cross sections: { c: middle, a, b: half axes, k: how square }.
function pad(kit, sections, tint, { around = 20, gloss = HIDE } = {}) {
  const rows = sections.map(({ c, a, b, k = 3 }) =>
    Array.from({ length: around + 1 }, (_, q) => {
      const t = ((q % around) / around) * 2 * Math.PI,
        [x, y] = [Math.cos(t), Math.sin(t)],
        r = (Math.abs(x) ** k + Math.abs(y) ** k) ** (-1 / k)
      return c.map((v, i) => v + r * (x * a[i] + y * b[i]))
    }),
  )
  kit.skin('Renk', rows, tint, { ring: true, out: (p, a) => sub(p, sections[a].c), gloss })
  for (const [end, way] of [
    [0, 1],
    [rows.length - 1, -1],
  ])
    kit.face(
      'Renk',
      rows[end].slice(1),
      unit(sub(sections[end].c, sections[end + way].c)),
      typeof tint === 'function' ? tint(end, 0) : tint,
      { gloss },
    )
}
const seam = (kit, points, r = 0.11) =>
  kit.tube('Renk', path(points, 3), r, THREAD, { around: 4, gloss: MATTE })

function seat(kit, u, y) {
  kit.at([u, y, 0], AXES, () => {
    // The cushion with raised sides.
    pad(
      kit,
      [
        [0, 15, 3.2, 51],
        [2, 18.4, 5, 51.4],
        [12, 19, 6, 51.6],
        [30, 18.6, 6, 50.4],
        [46, 17, 5.4, 48.6],
        [49, 15, 4, 48.6],
      ].map(([x, w, h, z]) => ({ c: [x, 0, z], a: [0, w, 0], b: [0, 0, h], k: 4 })),
      LEATHER,
    )
    for (const s of [-1, 1])
      pad(
        kit,
        [
          [1, 2.2, 3.4, 51],
          [4, 4, 5.4, 53],
          [18, 4.4, 6.8, 54.4],
          [36, 4.6, 7.4, 54.6],
          [50, 4, 6.6, 54],
          [55, 2.4, 4.4, 53],
        ].map(([x, w, h, z]) => ({ c: [x, s * 21.4, z], a: [0, w, 0], b: [0, 0, h], k: 2.6 })),
        SIDE,
      )
    // The back leans. It narrows toward the shoulders and ends in the head rest.
    const lean = [0.36, 0, 0.933],
      out = [-0.933, 0, 0.36],
      at = (h, d = 0, w = 0) => [47 + lean[0] * h + out[0] * d, w, 51 + lean[2] * h + out[2] * d]
    pad(
      kit,
      [
        [0, 16, 5],
        [4, 18, 6.4],
        [20, 17.6, 6.6],
        [38, 17, 6],
        [50, 15.4, 5.4],
        [58, 13, 4.6],
        [61, 10.6, 3.4],
      ].map(([h, w, d]) => ({ c: at(h), a: [0, w, 0], b: out.map((v) => v * d), k: 4 })),
      LEATHER,
    )
    for (const s of [-1, 1])
      pad(
        kit,
        [
          [2, 2.6, 5],
          [6, 4.4, 8.6],
          [18, 5, 10.2],
          [32, 4.8, 9.8],
          [44, 4.4, 7.6],
          [54, 3.4, 5.2],
          [58, 2, 3.4],
        ].map(([h, w, d], i) => ({
          c: at(h, 1.6, s * (20.6 - [0, 0, 0, 0.6, 1.8, 4, 5.6][i])),
          a: [0, w, 0],
          b: out.map((v) => v * d),
          k: 2.6,
        })),
        SIDE,
      )
    for (const s of [-4.6, 4.6])
      kit.rod('Renk', at(58, 0, s), at(66, 0, s), 0.7, SILVER, { around: 8, gloss: CHROME })
    pad(
      kit,
      [
        [63.4, 9.6, 3],
        [65, 12, 4.4],
        [71, 12.8, 5],
        [77, 12.4, 4.8],
        [80.4, 10.4, 3.4],
      ].map(([h, w, d]) => ({ c: at(h, 1), a: [0, w, 0], b: out.map((v) => v * d), k: 3 })),
      LEATHER,
    )
    // Pipes and seams.
    for (const x of [-6.2, 6.2]) {
      seam(kit, [at(4, 6.6, x), at(20, 6.8, x), at(38, 6.2, x), at(50, 5.6, x)])
      seam(kit, [
        [4, x, 56.6],
        [20, x, 57.6],
        [36, x, 56],
        [46, x, 54],
      ])
    }
    for (const h of [16, 34]) seam(kit, [at(h, 6.75, -14), at(h, 6.85, 0), at(h, 6.75, 14)])
    seam(kit, [
      [18, -15, 57.4],
      [18, 0, 57.75],
      [18, 15, 57.4],
    ])
    // The rail and the switches at the side.
    kit.box('Renk', [4, 48], [-17, 17], [28, 45], CARPET, { shade: false, soft: 2 })
    kit.box('Renk', [14, 34], y > 0 ? [23, 25.4] : [-25.4, -23], [42, 48], PLASTIC, {
      shade: false,
      soft: 1,
      gloss: HIDE,
    })
    // The buckle and its belt.
    const s = y > 0 ? -1 : 1
    kit.box('Renk', [44, 48], s > 0 ? [26, 28] : [-28, -26], [50, 58], BLACK, {
      shade: false,
      gloss: HIDE,
    })
    kit.box('Renk', [44.6, 47.4], s > 0 ? [25.8, 28.2] : [-28.2, -25.8], [57.4, 58.3], [150, 14, 12], {
      shade: false,
    })
  })
}
function bench(kit) {
  for (const y of [-36, 36]) {
    pad(
      kit,
      [
        [274, 26, 4, 50],
        [276, 29, 6.4, 50],
        [292, 30, 7.4, 50],
        [316, 29.6, 7, 48],
        [326, 28, 6, 47],
      ].map(([u, w, h, z]) => ({ c: [u, y, z], a: [0, w, 0], b: [0, 0, h], k: 5 })),
      LEATHER,
      { around: 24 },
    )
    const at = (h, d = 0, w = 0) => [323 + 0.47 * h - 0.88 * d, y + w, 52 + 0.88 * h + 0.47 * d]
    pad(
      kit,
      [
        [0, 27, 5],
        [4, 30, 7],
        [24, 30, 7],
        [40, 28, 6],
        [47, 25, 4.4],
      ].map(([h, w, d]) => ({ c: at(h), a: [0, w, 0], b: [-0.88 * d, 0, 0.47 * d], k: 5 })),
      LEATHER,
      { around: 24 },
    )
    pad(
      kit,
      [
        [46, 10, 3],
        [48, 12.6, 4.4],
        [56, 12.6, 4.4],
        [59, 10, 3],
      ].map(([h, w, d]) => ({ c: at(h), a: [0, w, 0], b: [-0.88 * d, 0, 0.47 * d], k: 3 })),
      SIDE,
    )
    for (const x of [-10, 10]) {
      seam(kit, [at(4, 7.2, x), at(24, 7.2, x), at(40, 6.2, x)])
      seam(kit, [
        [278, y + x, 57],
        [292, y + x, 57.6],
        [312, y + x, 55.4],
      ])
    }
  }
  // The arm rest in the middle and the shelf behind.
  kit.box('Renk', [328, 337], [-8, 8], [62, 92], SIDE, { shade: false, soft: 2.4, gloss: HIDE })
  kit.skin(
    'Renk',
    [
      [346, 95],
      [372, 98.4],
      [398, 101],
    ].map(([u, z]) => [-60, -30, 0, 30, 60].map((y) => [u, y * (1 - (u - 346) / 260), z])),
    SOFT,
    { out: () => [0, 0, 1] },
  )
}
function dashboard(kit) {
  // From the foot of the windscreen over the top to the knees. A hood rises before the driver.
  const line = [
      [118, 93],
      [128, 95],
      [140, 95.6],
      [150, 94.6],
      [156, 92],
      [158, 88.6],
      [157, 84],
    ],
    ys = [-74, -66, -52, -36, -18, 0, 14, 22, 30, 38, 46, 54, 62, 70, 74],
    hood = (y) => Math.exp(-(((y - 38) / 17) ** 4))
  kit.skin(
    'Renk',
    line.map(([u, z], a) =>
      ys.map((y) => [
        u + 0.0016 * y * y,
        y,
        z + (a > 1 && a < 5 ? [0, 0, 1.6, 3.2, 3][a] * hood(y) : 0) - 0.0007 * y * y,
      ]),
    ),
    SOFT,
    { out: (p) => [p[0] - 136, 0, p[2] - 84], gloss: HIDE },
  )
  seam(
    kit,
    [-70, -40, -16, 8].map((y) => [150 + 0.0016 * y * y, y, 95 - 0.0007 * y * y]),
  )
  // The bright strip, and the lower part.
  kit.skin(
    'Renk',
    [
      [157.4, 84.2],
      [158.8, 83.4],
      [158.8, 81.6],
      [157.2, 80.8],
    ].map(([u, z]) => [-74, -50, -25, 0, 17].map((y) => [u + 0.0016 * y * y, y, z])),
    SILVER,
    { out: () => [1, 0, 0.2], gloss: ALLOY },
  )
  kit.skin(
    'Renk',
    [
      [157, 84],
      [156.8, 80.6],
      [157.6, 72],
      [155, 62],
      [148, 52],
      [138, 44],
    ].map(([u, z]) => [-74, -50, -25, 0, 25, 50, 74].map((y) => [u + 0.0016 * y * y, y, z])),
    PLASTIC,
    { out: () => [1, 0, -0.2], gloss: HIDE },
  )
  const tilt = (origin, lean, draw) =>
    kit.at(
      origin,
      [
        [0, -1, 0],
        [lean, 0, Math.sqrt(1 - lean * lean)],
        [Math.sqrt(1 - lean * lean), 0, -lean],
      ],
      draw,
    )
  const slab = (w, h, r) =>
    rounded(
      [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ],
      r,
      4,
    )
  const lit = (outline, z, tint) =>
    kit.prism('Renk', outline, [z, z + 0.04], tint, { backs: false, gloss: -1 })
  // The screen in the middle with a map on it, and the one behind the wheel.
  tilt([157.6, 1, 92.6], -0.2, () => {
    kit.prism('Renk', slab(13.6, 5.9, 1), [-1.2, 0.5], [4, 4, 5], { gloss: PIANO })
    lit(slab(12.6, 5, 0.4), 0.5, [5, 13, 27])
    for (const [a, b, c, d, tint] of [
      [-12, -4.4, -9.6, 4.4, [10, 24, 46]],
      [-9, -4.4, 4.6, 4.4, [14, 34, 44]],
      [5, 0.4, 12, 4.4, [16, 40, 80]],
      [5, -4.4, 12, 0, [30, 24, 20]],
    ])
      lit(
        [
          [a, b],
          [c, b],
          [c, d],
          [a, d],
        ],
        0.55,
        tint,
      )
    for (const [x, y, w, h] of [
      [-6, -4.4, 0.5, 8.8],
      [-9, 1, 13.6, 0.4],
      [0.6, -4.4, 0.35, 5.4],
      [-9, -2.2, 9.6, 0.3],
    ])
      lit(
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        0.6,
        [120, 150, 170],
      )
    lit(
      slab(0.6, 0.6, 0.5).map(([x, y]) => [x - 2, y + 0.4]),
      0.66,
      [240, 120, 20],
    )
  })
  tilt([158.6, 38, 91], -0.24, () => {
    kit.prism('Renk', slab(14.6, 5.6, 2.4), [-1.4, 0.2], [4, 4, 5], { gloss: PIANO })
    for (const s of [-1, 1]) {
      const arc = (r) =>
        Array.from({ length: 13 }, (_, k) => {
          const a = Math.PI / 2 + s * (0.5 + (k / 12) * 2.1)
          return [s * -7.6 + r * Math.cos(a), r * Math.sin(a)]
        })
      const ring = [...arc(4.4), ...arc(4).reverse()]
      lit(ring, 0.24, [70, 120, 190])
      const hand = Math.PI / 2 + s * 1.9
      lit(
        [
          [s * -7.6, 0.2],
          [s * -7.6 + 3.8 * Math.cos(hand), 3.8 * Math.sin(hand)],
          [s * -7.6, -0.2],
        ],
        0.28,
        AMBER,
      )
    }
    lit(slab(2.6, 2.4, 0.3), 0.24, [18, 34, 60])
  })
  // Vents and the row of keys below them.
  for (const [y, w] of [
    [-61, 8.4],
    [-8.4, 7.2],
    [10.4, 7.2],
    [62.6, 6],
  ])
    tilt([157.8 + 0.0016 * y * y, y, 76.4], 0.04, () => {
      kit.prism('Renk', slab(w + 0.7, 3.2, 1), [-0.4, 0.5], SILVER, {
        gloss: ALLOY,
        holes: [slab(w, 2.6, 0.7)],
      })
      kit.prism('Renk', slab(w, 2.6, 0.7), [-0.4, 0], BLACK, { backs: false })
      for (const h of [-1.5, -0.5, 0.5, 1.5])
        kit.box('Renk', [-w + 0.3, w - 0.3], [h - 0.12, h + 0.12], [0, 0.6], PLASTIC, {
          shade: false,
          gloss: HIDE,
        })
      kit.box('Renk', [-0.9, 0.9], [-0.5, 0.5], [0.2, 1.1], SILVER, { shade: false, gloss: ALLOY })
    })
  tilt([157.6, 1, 70], 0.1, () => {
    kit.prism('Renk', slab(15, 1.5, 0.5), [-0.4, 0.4], [6, 6, 7], { gloss: PIANO })
    for (let k = -6; k < 7; k++)
      kit.box('Renk', [k * 2.1 - 0.85, k * 2.1 + 0.85], [-0.8, 0.8], [0.4, 0.7], PLASTIC, {
        shade: false,
        gloss: HIDE,
      })
    for (let k = -6; k < 7; k++)
      lit(
        [
          [k * 2.1 - 0.3, -0.1],
          [k * 2.1 + 0.3, -0.1],
          [k * 2.1 + 0.3, 0.1],
          [k * 2.1 - 0.3, 0.1],
        ],
        0.72,
        AMBER,
      )
  })
}
function steering(kit, badge) {
  const tilt = [
    [0, -1, 0],
    [0.42, 0, 0.907],
    [0.907, 0, -0.42],
  ]
  kit.rod('Renk', [150, 38, 74], [174, 38, 81], 3.4, PLASTIC, { around: 12, gloss: HIDE })
  for (const s of [-1, 1])
    kit.rod('Renk', [168, 38 + s * 4, 80.6], [165, 38 + s * 17, 82], 0.7, PLASTIC, {
      around: 6,
      gloss: HIDE,
    })
  kit.at([177, 38, 82.6], tilt, () => {
    const n = 40,
      ring = Array.from({ length: n }, (_, k) => {
        const a = (k / n) * 2 * Math.PI
        return [
          18.2 * Math.cos(a),
          18.2 * Math.sin(a) - (Math.sin(a) < -0.8 ? (Math.sin(a) + 0.8) * 5 : 0),
          0,
        ]
      })
    kit.tube('Renk', ring, 1.65, SOFT, { closed: true, around: 10, gloss: HIDE })
    kit.tube(
      'Renk',
      ring.map(([x, y]) => [x * 0.916, y * 0.916, 0.5]),
      0.13,
      THREAD,
      { closed: true, around: 4, gloss: MATTE },
    )
    pad(
      kit,
      [
        [-2.6, 5.4, 5],
        [-1, 6.6, 6],
        [1, 6.4, 5.8],
        [2.2, 5.2, 4.6],
        [2.5, 3, 2.6],
      ].map(([z, w, h]) => ({ c: [0, 0.6, z], a: [w, 0, 0], b: [0, h, 0], k: 2.6 })),
      SOFT,
      { around: 24 },
    )
    for (const s of [-1, 1]) {
      kit.prism(
        'Renk',
        rounded(
          [
            [s * 5.4, 3.6],
            [s * 16.6, 3.4],
            [s * 17, -1.2],
            [s * 6, -3.2],
          ],
          1,
          3,
        ),
        [-1.6, 0.5],
        SILVER,
        { gloss: ALLOY },
      )
      kit.prism(
        'Renk',
        rounded(
          [
            [s * 7.4, 2.6],
            [s * 14.6, 2.5],
            [s * 14.8, -0.6],
            [s * 7.8, -2],
          ],
          0.7,
          3,
        ),
        [0.5, 0.9],
        [6, 6, 7],
        { gloss: PIANO },
      )
      for (const x of [9.4, 12.4])
        kit.box('Renk', s > 0 ? [x, x + 1.6] : [-x - 1.6, -x], [0.4, 1.4], [0.9, 1.1], PLASTIC, {
          shade: false,
          gloss: HIDE,
        })
    }
    kit.prism(
      'Renk',
      [
        [-3.4, -4],
        [3.4, -4],
        [2.4, -17],
        [-2.4, -17],
      ],
      [-1.4, 0.3],
      SILVER,
      { gloss: ALLOY },
    )
    kit.prism(
      'Renk',
      [
        [-1.4, -5],
        [1.4, -5],
        [0.8, -15],
        [-0.8, -15],
      ],
      [0.3, 0.5],
      [6, 6, 7],
      { gloss: PIANO },
    )
    kit.at([0, 0.6, 2.4], AXES, () => badge(kit, 2.5))
  })
}
function console(kit) {
  // The tunnel, the panel with lever and dial, and the arm rest.
  pad(
    kit,
    [
      [146, 11, 13, 44],
      [156, 11.4, 14, 45],
      [176, 11, 14, 44],
      [206, 10.4, 14, 43],
      [252, 10, 13, 42],
      [262, 9, 11, 42],
    ].map(([u, w, h, z]) => ({ c: [u, 0, z], a: [0, w, 0], b: [0, 0, h], k: 7 })),
    PLASTIC,
  )
  kit.at([0, 0, 0], AXES, () => {
    kit.box('Renk', [163, 200], [-8.6, 8.6], [57.6, 58.6], [6, 6, 7], {
      shade: false,
      soft: 0.3,
      gloss: PIANO,
    })
    kit.box('Renk', [178, 198], [-7.4, 7.4], [58.6, 59], SILVER, { shade: false, gloss: ALLOY })
    pad(
      kit,
      [
        [59, 1.6, 1.8],
        [64, 1.5, 1.7],
        [67, 2.2, 2.6],
        [70.6, 2.4, 3],
        [72, 1.6, 2.2],
      ].map(([z, w, d]) => ({ c: [184 + (z - 59) * 0.12, 3, z], a: [0, w, 0], b: [d, 0, 0], k: 3 })),
      [7, 7, 8],
      { around: 14, gloss: PIANO },
    )
    kit.at([190, -3.4, 59], AXES, () =>
      kit.lathe(
        'Renk',
        [
          [2.9, 0],
          [2.9, 1.3],
          [2.6, 1.6],
          [2.4, 1.5],
          [0, 1.5],
        ],
        (a) => (a < 3 ? SILVER : [8, 8, 9]),
        { around: 24, gloss: ALLOY },
      ),
    )
    for (let k = 0; k < 4; k++)
      kit.box('Renk', [181 + k * 2.4, 183 + k * 2.4], [5.2, 6.8], [59, 59.3], PLASTIC, {
        shade: false,
        gloss: HIDE,
      })
    // Two cups and the wireless tray.
    for (const y of [-4.2, 4.2])
      kit.at([171, y, 58.6], AXES, () => {
        kit.lathe(
          'Renk',
          [
            [3.6, 0],
            [3.6, 0.2],
            [3.1, 0.25],
            [3, -5],
          ],
          SILVER,
          { around: 22, gloss: ALLOY },
        )
        kit.prism(
          'Renk',
          Array.from({ length: 16 }, (_, k) => [
            3 * Math.cos((k / 8) * Math.PI),
            3 * Math.sin((k / 8) * Math.PI),
          ]),
          [-0.2, 0.02],
          BLACK,
          { backs: false },
        )
      })
    pad(
      kit,
      [
        [206, 7, 3],
        [208, 8.4, 4.4],
        [232, 8.4, 4.6],
        [236, 7, 3],
      ].map(([u, w, h]) => ({ c: [u, 0, 60], a: [0, w, 0], b: [0, 0, h], k: 4 })),
      LEATHER,
    )
    seam(kit, [
      [209, 6.4, 63.4],
      [220, 6.6, 64],
      [232, 6.4, 63.8],
    ])
  })
}
// Door panels follow the skin of the car a hand's breadth inside.
function panels(kit) {
  const depth = (u, z) => beside(u, Math.min(z, 92)).p[1] - 6.4 - Math.max(0, z - 92) * 0.7
  mirrored(kit, () => {
    for (const [a, b] of [
      [140, 244],
      [250, 330],
    ]) {
      const us = Array.from({ length: 9 }, (_, k) => a + ((b - a) * k) / 8),
        zs = [26, 36, 48, 58, 62, 66, 78, 88, 94, 96]
      kit.skin(
        'Renk',
        zs.map((z, i) => us.map((u) => [u, depth(u, z) - (i === 4 ? 1.4 : 0) - (i === 9 ? -4 : 0), z])),
        (i) => (i > 3 && i < 7 ? SIDE : i > 7 ? SOFT : PLASTIC),
        { out: () => [0, -1, 0], gloss: HIDE },
      )
      const mid = (a + b) / 2,
        at = (u, z, d) => [u, depth(u, z) - d, z]
      // Arm rest, the bright trim, the opener and the speaker.
      pad(
        kit,
        [
          [a + 22, 2, 1.4],
          [a + 28, 4, 2.4],
          [mid + 8, 4.4, 2.6],
          [b - 14, 3.4, 2.2],
          [b - 9, 1.6, 1.2],
        ].map(([u, w, h]) => ({ c: at(u, 65, 3), a: [0, w, 0], b: [0, 0, h], k: 3 })),
        LEATHER,
        { around: 14 },
      )
      kit.tube(
        'Renk',
        path([at(a + 10, 80, 0.5), at(mid, 82.6, 0.6), at(b - 8, 84.4, 0.5)], 8),
        0.75,
        SILVER,
        { around: 8, gloss: ALLOY, flat: 0.5 },
      )
      kit.tube(
        'Renk',
        [at(a + 14, 75, 0.6), at(a + 17, 76.4, 2), at(a + 23, 76.6, 2), at(a + 26, 75.4, 0.6)],
        0.8,
        SILVER,
        { around: 8, gloss: CHROME },
      )
      const c = at(a + 20, 44, 0.2)
      kit.at(
        c,
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, -1, 0],
        ],
        () => {
          kit.lathe(
            'Renk',
            [
              [7.6, 0],
              [7.4, 0.5],
              [6.8, 0.6],
              [6.6, 0.3],
              [0, 0.5],
            ],
            (r) => (r < 3 ? SILVER : [9, 9, 10]),
            { around: 26, gloss: GREY },
          )
        },
      )
    }
    // The inside of the pillar between the doors, with the belt.
    kit.skin(
      'Renk',
      [36, 60, 84, 98, 112, 126].map((z) => {
        const y = z < 96 ? depth(247, z) + 1 : depth(247, 92) + 1
        const lean = z > 96 ? sides(247, 0, 97) - sides(247, 0, z) : 0
        return [241, 244, 250, 253].map((u, k) => [
          u + Math.max(0, z - 97) * 0.13,
          y + lean * 1.16 - (k % 3 ? 1.4 : 0),
          z,
        ])
      }),
      SOFT,
      { out: () => [0, -1, 0] },
    )
  })
}

export function inside(kit, badge) {
  // Carpet and the raised sills.
  kit.box('Renk', [128, 400], [-77, 77], [23, 25], CARPET, { shade: false })
  mirrored(kit, () => {
    kit.box('Renk', [134, 330], [70, 79], [25, 36], PLASTIC, { shade: false, gloss: HIDE })
    // Beside the bench the wheel wells reach in.
    kit.skin(
      'Renk',
      [30, 60, 84, 94, 100].map((z) =>
        [326, 340, 360, 380, 398].map((u) => [u, 74 - (u - 326) * 0.18 - (z > 90 ? 2 : 0), z]),
      ),
      SOFT,
      { out: () => [0, -1, 0] },
    )
  })
  panels(kit)
  dashboard(kit)
  steering(kit, badge)
  console(kit)
  seat(kit, 196, 38)
  seat(kit, 196, -38)
  bench(kit)
  // Pedals, the mirror below the roof with the camera behind it, and the sun visors.
  for (const [y, w, h] of [
    [45, 3.4, 5],
    [33, 2.4, 9],
  ])
    kit.at(
      [142, y, 36],
      [
        [0.6, 0, 0.8],
        [0, 1, 0],
        [-0.8, 0, 0.6],
      ],
      () => kit.box('Renk', [-h, h], [-w, w], [-0.4, 0.4], SILVER, { shade: false, gloss: ALLOY }),
    )
  pad(
    kit,
    [
      [-11.6, 1.6],
      [-11, 2.8],
      [0, 3.2],
      [11, 2.8],
      [11.6, 1.6],
    ].map(([y, h]) => ({ c: [193, y, 124.6], a: [1.2, 0, 0.3], b: [-0.2, 0, h], k: 3 })),
    [6, 6, 7],
    { gloss: PIANO },
  )
  kit.box('Renk', [194.3, 194.5], [-10.4, 10.4], [122.4, 127], paint(180, 190, 200), {
    shade: false,
    gloss: CHROME,
  })
  kit.box('Renk', [178, 192], [-4, 4], [127, 131.6], [7, 7, 8], { shade: false, soft: 1, gloss: HIDE })
  mirrored(kit, () =>
    kit.at(
      [199, 32, 133],
      [
        [0.96, 0, 0.28],
        [0, 1, 0],
        [-0.28, 0, 0.96],
      ],
      () =>
        kit.box('Renk', [0, 15], [-17, 17], [-0.8, 0.8], paint(84, 82, 80), {
          shade: false,
          soft: 0.6,
        }),
    ),
  )
}
