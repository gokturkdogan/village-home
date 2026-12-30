// The wood stove of the living room with its stone wall, hearth, flue, tools and firewood.
// It is drawn facing its own -y and turned into the room. Sizes are centimetres.
import { random } from './avlu-sekil.mjs'
import { tongue } from './avlu-ates.mjs'
import { rounded } from './avlu-kati.mjs'
import { BLACK, IRON } from './ev-esya.mjs'

export const STOVE = { at: [1026, 24], turn: -112, base: 7 }
const CAST = [7, 6.6, 6.4],
  EDGE = [13, 12, 11.6],
  BRIGHT = [84, 74, 62],
  COPPER = [86, 24, 7],
  BARK = [38, 24, 14],
  WOOD = [176, 116, 62],
  BASALT = [62, 54, 47]

// A log between two points: rough bark and pale ends with rings. `split` cuts it to a wedge.
export function log(kit, a, b, r, seed, { split = false, bark = BARK, wood = WOOD, glow = 0 } = {}) {
  const q = random(seed),
    count = split ? 7 : 11,
    turn = q() * 6.28,
    form = Array.from({ length: count }, (_, k) => {
      if (!split) return [turn + (k / count) * 6.283, r * (0.9 + 0.2 * q())]
      // A third or a quarter of a trunk: bark outside, two flat sides inside.
      if (k === 0) return [turn + Math.PI, r * 0.55]
      return [turn - 0.95 + ((k - 1) / (count - 2)) * 1.9, r * (1.16 + 0.1 * q())]
    }),
    d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    c = d.map((v) => v / l),
    up = Math.abs(c[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0],
    cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    s0 = cross(c, up),
    n = Math.hypot(...s0),
    side = s0.map((v) => v / n),
    other = cross(c, side)
  const tone = 0.8 + 0.4 * q()
  kit.at(a, [side, other, c], () => {
    const ring = (z, k = 1) =>
      [...form, form[0]].map(([w, e]) => [Math.cos(w) * e * k, Math.sin(w) * e * k, z])
    const rows = [0, 0.33, 0.66, 1].map((t, i) => ring(l * t, i % 3 ? 0.97 + 0.07 * q() : 1))
    kit.skin(
      'Renk',
      rows,
      (_, k) =>
        (split && (k <= 1 || k === count) ? wood : bark).map(
          (v) => v * tone * (0.8 + (0.4 * ((k * 7) % 5)) / 4),
        ),
      { out: (p) => [p[0], p[1], 0], gloss: glow ? -1 : 0 },
    )
    for (const [z, way] of [
      [0, -1],
      [l, 1],
    ]) {
      const cut = (k, tint) =>
        kit.face('Renk', ring(z + way * (0.02 + (1 - k) * 0.12), k).slice(1), [0, 0, way], tint, {
          gloss: glow ? -1 : 0,
        })
      cut(1, bark)
      cut(
        0.92,
        wood.map((v) => v * tone),
      )
      if (!split)
        for (const [k, m] of [
          [0.7, 0.86],
          [0.64, 1.04],
          [0.42, 0.84],
          [0.35, 1.02],
          [0.12, 0.7],
        ])
          cut(
            k,
            wood.map((v) => v * m * tone),
          )
      else
        cut(
          0.6,
          wood.map((v) => v * 0.92 * tone),
        )
    }
  })
}

function fire(kit) {
  // The box behind the glass: warm bricks, brightest beside the flames.
  const heat = (x, z) => Math.exp(-((x / 21) ** 2) - ((z - 58) / 27) ** 2),
    brick = (x, z, k = 1) => [
      18 + 150 * heat(x, z) * k,
      6 + 50 * heat(x, z) * k,
      2 + 9 * heat(x, z) * k,
    ]
  // The picture of the fire, cropped inside its own frame.
  const back = 9
  kit.face(
    'Alev',
    [
      [-23.5, back, 45],
      [23.5, back, 45],
      [23.5, back, 93],
      [-23.5, back, 93],
    ],
    [0, -1, 0],
    [255, 255, 255],
    { gloss: -1, uv: ([x, , z]) => [0.5 + (x / 47) * 0.74, 0.08 + ((93 - z) / 48) * 0.8] },
  )
  for (const way of [-1, 1])
    for (let k = 0; k < 6; k++)
      for (let d = 0; d < 3; d++) {
        const z = 45 + k * 8,
          y = -18 + d * 9 + (k % 2 ? 1.5 : 0)
        kit.box(
          'Renk',
          way < 0 ? [-24.5, -23.5] : [23.5, 24.5],
          [y, Math.min(back, y + 8.7)],
          [z, z + 7.7],
          brick(way * 19, z, 0.5 + 0.22 * d),
          {
            gloss: -1,
            shade: false,
            skip: way < 0 ? '-x' : '+x',
          },
        )
      }
  // Ash, grate and a bed of embers.
  kit.box('Renk', [-24, 24], [-18, back], [43, 44.6], [26, 13, 7], { gloss: -1, shade: false })
  for (let x = -21; x <= 21; x += 3.5)
    kit.box('Renk', [x, x + 1.3], [-17, -9], [44.6, 46.4], [30, 11, 4], { gloss: -1, shade: false })
  const r = random(41)
  for (let k = 0; k < 90; k++) {
    const x = (r() - 0.5) * 42,
      y = -14 + r() * 19,
      s = 1 + r() * 1.7,
      hot = r()
    kit.at(
      [x, y, 45.6 + r() * 1.6],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      () =>
        kit.lathe(
          'Renk',
          [
            [0, -s * 0.5],
            [s, 0],
            [s * 0.6, s * 0.7],
            [0, s * 0.85],
          ],
          hot > 0.45 ? [255, 70 + 90 * r(), 10 + 24 * r()] : [60 + 90 * r(), 16, 4],
          {
            around: 5,
            gloss: -1,
          },
        ),
    )
  }
  // Charred logs lie across, their undersides glow.
  const burnt = { bark: [22, 8, 4], wood: [255, 96, 18], glow: 1 }
  log(kit, [-20, -6, 49.5], [19, -9, 49], 3.6, 3, burnt)
  log(kit, [-17, 1, 50], [20, 3, 50.5], 4, 5, burnt)
  log(kit, [-14, -11, 54.5], [15, 5, 56], 3.2, 8, burnt)
  for (const [x, y, r, h, heat] of [
    [-13, -5, 3.6, 21, 0.06],
    [-6, 1, 4.8, 31, 0.16],
    [1, -5, 4.4, 26, 0.1],
    [7, 2, 5, 34, 0.18],
    [13, -4, 3.6, 20, 0.05],
    [-1, -10, 2.8, 14, 0.02],
    [17, 2, 2.6, 15, 0],
  ])
    kit.at(
      [x, y, 0],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      () => tongue(kit, [0, 0, 49], r, h, x + 20, heat),
    )
  for (let k = 0; k < 26; k++) {
    const x = -17 + 34 * r(),
      y = -12 + 3 * r()
    kit.box(
      'Renk',
      [x, x + 1 + 3 * r()],
      [y, y + 0.4],
      [46.4 + 5 * r(), 47 + 5.6 * r()],
      [255, 110 + 80 * r(), 20],
      { gloss: -1, shade: false },
    )
  }
}

function body(kit) {
  // Log store below, on a set-back foot.
  kit.box('Renk', [-28, 28], [-19, 21], [0, 4], BLACK, { shade: false })
  kit.box('Renk', [-33, 33], [-24, 24], [4, 7], CAST, { soft: 0.8, gloss: 0.02 })
  for (const x of [
    [-33, -30],
    [30, 33],
  ])
    kit.box('Renk', x, [-24, 24], [7, 36], CAST, { soft: 0.6, gloss: 0.02 })
  kit.box('Renk', [-30, 30], [20, 24], [7, 36], BLACK)
  // Firebox: sides, back, and the front around the door.
  kit.box('Renk', [-33, 33], [-24, 24], [36, 41], CAST, { soft: 0.8, gloss: 0.02 })
  for (const x of [
    [-33, -25],
    [25, 33],
  ])
    kit.box('Renk', x, [-23, 24], [41, 101], CAST, { soft: 0.8, gloss: 0.02, cell: 20 })
  kit.box('Renk', [-25, 25], [10, 24], [41, 101], CAST)
  kit.box('Renk', [-25, 25], [-23, 24], [95, 101], CAST)
  // Cooling fins on both sides.
  for (const way of [-1, 1])
    for (let k = 0; k < 7; k++) {
      const y = -15 + k * 5
      kit.box('Renk', way < 0 ? [-34.4, -33] : [33, 34.4], [y, y + 1.6], [46, 96], EDGE, {
        shade: false,
        soft: 0.4,
      })
    }
  // Cast top with a raised rim and a cooking plate.
  kit.box('Renk', [-36, 36], [-27, 27], [101, 104.5], CAST, { soft: 1.2, gloss: 0.03, cell: 18 })
  kit.box('Renk', [-34, 34], [-25, 25], [104.5, 105.5], EDGE, { soft: 0.4, gloss: 0.03, shade: false })
  kit.at(
    [-14, -6, 105.5],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    () =>
      kit.lathe(
        'Renk',
        [
          [0, 0.5],
          [10.5, 0.5],
          [10.8, 0.2],
          [11.6, 0.2],
          [11.9, 0],
        ],
        IRON,
        { around: 30, gloss: 0.04 },
      ),
  )
}

function door(kit) {
  // A heavy frame with a stepped inner edge around the glass.
  const outer = rounded(
      [
        [-29, 42],
        [29, 42],
        [29, 97],
        [-29, 97],
      ],
      3,
      4,
    ),
    hole = rounded(
      [
        [-22.5, 48],
        [22.5, 48],
        [22.5, 91.5],
        [-22.5, 91.5],
      ],
      2.4,
      4,
    ),
    lip = rounded(
      [
        [-24.5, 46],
        [24.5, 46],
        [24.5, 93.5],
        [-24.5, 93.5],
      ],
      3,
      4,
    ),
    upright = [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ]
  kit.at([0, -23, 0], upright, () => {
    kit.prism('Renk', outer, [0, 3.4], EDGE, { holes: [lip], gloss: 0.03 })
    kit.prism('Renk', lip, [0, 2.2], CAST, { holes: [hole], gloss: 0.02 })
  })
  // Hinges on the left, a wound spring handle on the right.
  for (const z of [52, 86]) {
    kit.rod('Renk', [-30.6, -25.4, z - 3.4], [-30.6, -25.4, z + 3.4], 1.5, BRIGHT, { gloss: 0.1 })
    kit.rod('Renk', [-30.6, -25.4, z - 4.2], [-30.6, -25.4, z + 4.2], 0.7, CAST)
    kit.box('Renk', [-30, -25.5], [-27, -26.2], [z - 1.6, z + 1.6], CAST, { shade: false, soft: 0.2 })
  }
  const spring = []
  for (let k = 0; k <= 150; k++) {
    const a = (k / 150) * 15 * 2 * Math.PI
    spring.push([27 + 1.45 * Math.cos(a), -31.4 + 1.45 * Math.sin(a), 62 + (k / 150) * 15])
  }
  kit.tube('Renk', spring, 0.34, BRIGHT, { around: 5, gloss: 0.14 })
  kit.rod('Renk', [27, -31.4, 60], [27, -31.4, 79], 0.8, CAST)
  kit.tube(
    'Renk',
    [
      [27, -31.4, 78.6],
      [27, -30.6, 80],
      [26.8, -28, 80.6],
      [26.6, -26, 80.6],
    ],
    0.8,
    CAST,
    { around: 7 },
  )
  kit.box('Renk', [24.6, 28.6], [-27.2, -26.2], [78.4, 82.8], CAST, { shade: false, soft: 0.3 })
  // Air slide and ash drawer below.
  kit.box('Renk', [-17, 17], [-25.2, -24], [37.2, 40], EDGE, { shade: false, soft: 0.4 })
  for (let x = -14; x <= 14; x += 4)
    kit.box('Renk', [x - 1.1, x + 1.1], [-25.4, -25.1], [38, 39.2], [1, 0.8, 0.8], { shade: false })
  kit.tube(
    'Renk',
    [
      [8, -25, 38.6],
      [8, -28, 38.6],
    ],
    0.45,
    BRIGHT,
    { around: 6, gloss: 0.1 },
  )
  kit.at(
    [8, -28.4, 38.6],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ],
    () =>
      kit.lathe(
        'Renk',
        [
          [0, -0.8],
          [1.1, -0.6],
          [1.4, 0.3],
          [0.9, 1.2],
          [0, 1.4],
        ],
        BRIGHT,
        { around: 10, gloss: 0.14 },
      ),
  )
}

function flue(kit, height) {
  const up = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    pipe = (from, to) => {
      kit.at([0, 8, 0], up, () =>
        kit.lathe(
          'Renk',
          [
            [7.5, from],
            [7.5, (from + to) / 2],
            [7.5, to],
          ],
          CAST,
          { around: 28, gloss: 0.03 },
        ),
      )
    },
    joint = (z) =>
      kit.at([0, 8, z], up, () =>
        kit.lathe(
          'Renk',
          [
            [7.5, -2.2],
            [8, -1.8],
            [8, -0.4],
            [8.25, 0],
            [8, 0.4],
            [8, 1.8],
            [7.5, 2.2],
          ],
          EDGE,
          { around: 28, gloss: 0.04 },
        ),
      )
  kit.at([0, 8, 105], up, () =>
    kit.lathe(
      'Renk',
      [
        [11, 0],
        [11, 1.2],
        [9.4, 1.8],
        [8.6, 5],
        [8.6, 8],
        [7.5, 8.4],
      ],
      EDGE,
      { around: 28, gloss: 0.03 },
    ),
  )
  pipe(112, height)
  joint(152)
  joint(218)
  // Damper key and thermometer.
  kit.rod('Renk', [0, 0.8, 134], [0, -4.4, 134], 0.4, BRIGHT)
  kit.box('Renk', [-3.4, 3.4], [-5.2, -4.2], [133.3, 134.7], BRIGHT, {
    soft: 0.3,
    shade: false,
    gloss: 0.1,
  })
  kit.at(
    [0, 0.6, 166],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, -1, 0],
    ],
    () => {
      kit.lathe(
        'Renk',
        [
          [3, 0],
          [3, 0.9],
          [2.6, 1],
          [0, 1],
        ],
        [172, 160, 140],
        { around: 20 },
      )
      kit.box('Renk', [-0.12, 0.12], [0, 2.1], [1, 1.12], [120, 6, 4], { shade: false })
    },
  )
  kit.at([0, 8, height], up, () =>
    kit.lathe(
      'Renk',
      [
        [7.5, -5],
        [8.2, -4.6],
        [9.4, -1.6],
        [15, -0.9],
        [15.4, 0],
      ],
      EDGE,
      { around: 30, gloss: 0.03 },
    ),
  )
}

// A copper teapot on its water kettle.
function kettle(kit) {
  const up = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    pot = (z, r, h) =>
      kit.at([0, 0, z], up, () => {
        kit.lathe(
          'Renk',
          [
            [0, 0],
            [r * 0.9, 0],
            [r, h * 0.14],
            [r * 0.98, h * 0.5],
            [r * 0.72, h * 0.86],
            [r * 0.66, h * 0.92],
            [r * 0.7, h * 0.95],
            [r * 0.7, h],
          ],
          COPPER,
          { around: 24, gloss: 0.12 },
        )
        kit.tube(
          'Renk',
          [
            [r * 0.9, 0, h * 0.42],
            [r * 1.35, 0, h * 0.6],
            [r * 1.6, 0, h * 0.94],
            [r * 1.75, 0, h * 0.97],
          ],
          (k) => [1.7, 1.15, 0.85, 0.75][k] * (r / 10),
          COPPER,
          { around: 8, gloss: 0.12 },
        )
        kit.tube(
          'Renk',
          [
            [-r * 0.72, 0, h * 0.84],
            [-r * 1.35, 0, h * 0.86],
            [-r * 1.55, 0, h * 0.62],
            [-r * 1.3, 0, h * 0.3],
          ],
          r * 0.085,
          CAST,
          { around: 7 },
        )
      })
  pot(0, 10.4, 15)
  pot(15, 7.4, 12)
  kit.at([0, 0, 27], up, () =>
    kit.lathe(
      'Renk',
      [
        [5.3, 0],
        [4.6, 1.3],
        [1.4, 2.1],
        [0.9, 2.6],
        [1.3, 3.4],
        [0.8, 4.3],
        [0, 4.4],
      ],
      COPPER,
      { around: 20, gloss: 0.12 },
    ),
  )
}

export function stove(kit, lamps, height = 284) {
  const { at, turn, base } = STOVE
  // Stone from floor to ceiling, one hand proud of the wall, and the hearth in front of it.
  kit.box('Kaba taş', [1073, 1086], [-86, 134], [0, height], [176, 154, 130], {
    soft: 0.7,
    cell: 18,
    skip: '+x-z+z',
  })
  const slab = rounded(
    [
      [1073, -84, 0],
      [1073, 126, 0],
      [984, 126, 40],
      [958, 24, 70],
      [984, -84, 40],
    ],
    0,
    10,
  )
  kit.prism('Taş', slab, [0, base - 1], BASALT, { uv: (p) => [p[0] * 0.006, p[1] * 0.006] })
  kit.prism(
    'Taş',
    slab.map(([x, y]) => [x + (x < 1070 ? 0.8 : 0), y + (y < 24 ? 0.6 : -0.6)]),
    [base - 1, base],
    BASALT.map((v) => v * 1.25),
    {
      uv: (p) => [p[0] * 0.006, p[1] * 0.006],
      backs: false,
    },
  )
  kit.solid(
    [
      [960, -84, 0],
      [1073, -84, 0],
      [1073, 126, 0],
      [960, 126, 0],
      [960, -84, base],
      [1073, -84, base],
      [1073, 126, base],
      [960, 126, base],
    ],
    [
      [4, 5, 6],
      [4, 6, 7],
      [0, 4, 7],
      [0, 7, 3],
    ],
  )
  kit.turn([...at, base], turn, () => {
    body(kit)
    fire(kit)
    door(kit)
    flue(kit, height - base)
    // The pane, with a soft streak of light on it.
    kit.face(
      'Cam',
      [
        [-22.5, -24.4, 48],
        [22.5, -24.4, 48],
        [22.5, -24.4, 91.5],
        [-22.5, -24.4, 91.5],
      ],
      [0, -1, 0],
      [120, 110, 100],
      { gloss: -0.55 },
    )
    kit.face(
      'Cam',
      [
        [4, -24.6, 48],
        [11, -24.6, 48],
        [20, -24.6, 91.5],
        [13, -24.6, 91.5],
      ],
      [0, -1, 0],
      [255, 240, 225],
      { gloss: -0.6 },
    )
    // Logs in the store, bark and split ends in turn.
    const r = random(17)
    let n = 60
    for (const [z, count] of [
      [11.6, 6],
      [20.4, 6],
      [28.8, 5],
    ])
      for (let k = 0; k < count; k++) {
        const x = -25 + (count === 5 ? 5 : 0) + k * 9.9 + (r() - 0.5)
        log(
          kit,
          [x, -20 + r() * 3, z + r()],
          [x + (r() - 0.5) * 2, 17, z + r()],
          4.1 + 0.6 * r(),
          n++,
          { split: r() > 0.45 },
        )
      }
    kit.at(
      [-14, -5, 106],
      [
        [0.8, -0.6, 0],
        [0.6, 0.8, 0],
        [0, 0, 1],
      ],
      () => kettle(kit),
    )
    lamps.push({
      at: kit.place([0, -30, 62]),
      tone: [1, 0.5, 0.16],
      power: 0.75,
      dir: kit.aim([0, -1, 0]),
      beam: 0.7,
    })
  })
  // Tools on their stand and a hoop with firewood, both on the hearth.
  kit.at(
    [1052, 104, base],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [10, 0],
          [10, 1.2],
          [9, 1.8],
          [0, 1.8],
        ],
        CAST,
        { around: 22 },
      )
      kit.rod('Renk', [0, 0, 1], [0, 0, 70], 0.8, CAST)
      kit.lathe(
        'Renk',
        [
          [0, 69],
          [1.5, 70],
          [1.8, 71.8],
          [1, 73.4],
          [0, 73.8],
        ],
        BRIGHT,
        { around: 12, gloss: 0.12 },
      )
      for (const [k, [x, y]] of [
        [-7, 0],
        [7, 0],
        [0, 7],
        [0, -7],
      ].entries()) {
        kit.rod('Renk', [0, 0, 62], [x, y, 62], 0.45, CAST)
        kit.rod('Renk', [x, y, 60], [x, y, k === 3 ? 12 : 18], 0.45, CAST)
        kit.rod('Renk', [x, y, 60], [x, y, 67], 0.95, BRIGHT, { gloss: 0.1 })
        if (k === 0)
          kit.box('Renk', [x - 3.6, x + 3.6], [y - 0.4, y + 0.4], [6, 18], CAST, {
            shade: false,
            soft: 0.2,
          })
        if (k === 1)
          kit.box('Renk', [x - 2.8, x + 2.8], [y - 1.6, y + 1.6], [6, 18], [44, 26, 12], {
            shade: false,
          })
        if (k === 2)
          kit.tube(
            'Renk',
            [
              [x, y, 18],
              [x, y, 9],
              [x + 1.6, y, 7],
              [x + 3, y, 9],
            ],
            0.45,
            CAST,
            { around: 6 },
          )
        if (k === 3) for (const w of [-1.4, 1.4]) kit.rod('Renk', [x, y, 20], [x + w, y, 7], 0.4, CAST)
      }
    },
  )
  kit.at(
    [1040, -58, base],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    () => {
      const hoop = Array.from({ length: 33 }, (_, k) => {
        const a = -Math.PI / 2 + (k / 32) * 2 * Math.PI
        return [21 * Math.cos(a), 0, 23 + 21 * Math.sin(a)]
      })
      for (const y of [-13, 13])
        kit.tube(
          'Renk',
          hoop.map(([x, , z]) => [x, y, z]),
          0.8,
          CAST,
          { around: 7 },
        )
      for (const [x, z] of [
        [-9, 4],
        [9, 4],
      ])
        kit.box('Renk', [x - 1, x + 1], [-14, 14], [0, z], CAST, { shade: false })
      let n = 90
      for (const [x, z, r] of [
        [-11, 11, 4.4],
        [-1.5, 7.6, 4.6],
        [8.5, 9.6, 4.6],
        [-6.4, 18.4, 4.7],
        [3.6, 16.8, 4.6],
        [13, 18.6, 4.3],
        [-13.5, 25, 4],
        [-2, 27, 4.7],
        [8.4, 26.6, 4.4],
        [-7.6, 34, 4],
        [3, 35.4, 4.1],
      ])
        log(kit, [x, -17, z], [x, 17, z + 0.4], r, n++, { split: n % 3 === 0 })
    },
  )
}
