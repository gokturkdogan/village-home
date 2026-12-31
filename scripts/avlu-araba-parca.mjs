// The fittings of the car: badges, plates, door mirrors, handles, the aerial fin, the fuel flap
// and the floor below. See avlu-araba.mjs.
import { cross, paint, unit } from './avlu-sekil.mjs'
import { rounded, write } from './avlu-kati.mjs'
import { ALLOY, AXES, CHROME, MATTE, PAINT, PIANO, SATIN, band, mirrored } from './avlu-araba-sekil.mjs'
import { HANDLES, ahead, behind, beside, roofline } from './avlu-araba-govde.mjs'

const PLATE = '53 LAZ 53',
  BLACK = [2.5, 2.5, 3],
  STEEL = paint(206, 209, 214),
  WHITE = paint(238, 238, 234)
// Text with a shine.
function script(kit, coat, ...rest) {
  const part = kit.part('Renk'),
    from = part.g.length
  write(kit, ...rest)
  part.g.fill(coat, from)
}
// Turns drawing to the surface: x to the right for someone who looks at it, y up.
export function facing(kit, { p, n }, draw) {
  const right = unit(cross(n, [0, 0, 1]))
  kit.at(p, [right, cross(right, n), n], draw)
}

export function badge(kit, r) {
  kit.lathe(
    'Renk',
    [
      [r * 1.05, 0],
      [r * 1.05, 0.08 * r],
      [r, 0.13 * r],
      [r * 0.95, 0.12 * r],
    ],
    STEEL,
    { around: 40, gloss: CHROME },
  )
  kit.lathe(
    'Renk',
    [
      [r * 0.95, 0.12 * r],
      [r * 0.65, 0.13 * r],
    ],
    [3, 3, 3.6],
    { around: 40, gloss: PIANO },
  )
  kit.lathe(
    'Renk',
    [
      [r * 0.67, 0.13 * r],
      [r * 0.65, 0.16 * r],
      [r * 0.61, 0.15 * r],
    ],
    STEEL,
    { around: 40, gloss: CHROME },
  )
  for (let k = 0; k < 4; k++) {
    const arc = Array.from({ length: 9 }, (_, i) => {
      const a = ((k + i / 8) * Math.PI) / 2
      return [r * 0.615 * Math.cos(a), r * 0.615 * Math.sin(a)]
    })
    kit.prism(
      'Renk',
      [[0, 0], ...arc],
      [0.1 * r, 0.145 * r],
      k % 2 ? paint(20, 118, 214) : paint(240, 242, 244),
      { backs: false, gloss: PIANO },
    )
  }
  ;[...'BMW'].forEach((letter, k) => {
    const a = Math.PI / 2 + (1 - k) * 0.72
    kit.at(
      [r * 0.7 * Math.cos(a), r * 0.7 * Math.sin(a), 0.13 * r],
      [
        [Math.sin(a), -Math.cos(a), 0],
        [Math.cos(a), Math.sin(a), 0],
        [0, 0, 1],
      ],
      () => script(kit, CHROME, letter, r * 0.19, r * 0.045, STEEL, 0.02 * r, 0.9),
    )
  })
}
function plate(kit, u, z, out) {
  const box = (w, h, r) =>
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
  kit.at(
    [u, 0, z],
    [
      [0, -out, 0],
      [0, 0, 1],
      [out, 0, 0],
    ],
    () => {
      kit.prism('Renk', box(26.9, 6.5, 0.9), [-2.4, 0], [5, 5, 6], { gloss: SATIN, soft: 0 })
      kit.prism('Renk', box(26, 5.6, 0.7), [0, 0.3], WHITE, { gloss: SATIN, backs: false })
      const rim = [...box(25.7, 5.3, 0.6), box(25.7, 5.3, 0.6)[0]].map(([x, y]) => ({
        p: [x, y, 0.3],
        n: [0, 0, 1],
      }))
      band(kit, rim, 0.28, BLACK, SATIN, 0.03)
      kit.prism(
        'Renk',
        [
          [-25.5, -5.1],
          [-21.4, -5.1],
          [-21.4, 5.1],
          [-25.5, 5.1],
        ],
        [0.3, 0.36],
        paint(20, 58, 150),
        { backs: false, gloss: SATIN },
      )
      kit.at([-23.45, -3.9, 0.36], AXES, () => write(kit, 'TR', 1.9, 0.36, WHITE, 0.03))
      kit.at([2.2, -3.7, 0.34], AXES, () => write(kit, PLATE, 7.2, 1.05, BLACK, 0.04, 0.44))
      for (const x of [-19.4, 24])
        kit.at([x, 0, 0.3], AXES, () =>
          kit.lathe(
            'Renk',
            [
              [0.55, 0],
              [0.5, 0.14],
              [0, 0.2],
            ],
            paint(200, 200, 196),
            { around: 10, gloss: ALLOY },
          ),
        )
    },
  )
}
function mirror(kit, colour) {
  // A foot on the door, an arm, then the housing. Its glass looks back.
  kit.tube(
    'Renk',
    [
      [150, 78, 95.2],
      [151, 83, 96.2],
      [152.5, 88, 98],
      [154, 92, 100.2],
    ],
    (a) => [3.4, 2.7, 2.1, 2.2][a],
    [5, 5, 6],
    { around: 12, gloss: PIANO, flat: 0.62 },
  )
  const wide = 32,
    steps = [0, 0.03, 0.1, 0.22, 0.4, 0.62, 0.84, 0.96, 1],
    ring = (k, shrink = 1) => {
      const swell = Math.min(1, Math.sin(Math.min(1, k * 1.25) * (Math.PI / 2)) ** 0.72) * shrink
      return Array.from({ length: wide + 1 }, (_, b) => {
        const a = ((b % wide) / wide) * 2 * Math.PI,
          [c, s] = [Math.cos(a), Math.sin(a)],
          q = (Math.abs(c) ** 2.8 + Math.abs(s) ** 2.8) ** (-1 / 2.8),
          // Taller on the outside, pointed toward the door.
          high = (s > 0 ? 7 : 5.9) * (1 + 0.14 * c)
        return [
          147.4 + 15.6 * k - 1.7 * c * k + 0.7 * s * k,
          94.4 + 10.3 * q * c * swell - 0.9 * (1 - k),
          105.6 + high * q * s * swell + 0.7 * c * swell,
        ]
      })
    },
    rows = steps.map((k) => ring(k)),
    low = (b) => b % wide > 17 && b % wide < 31
  kit.skin('Renk', rows, (a, b) => (low(b) ? [5, 5, 6] : colour), {
    ring: true,
    out: (p) => [p[0] - 163, p[1] - 94.4, p[2] - 105.6],
    gloss: (a, b) => (low(b) ? PIANO : PAINT),
  })
  // A dark joint between cap and frame, the frame and the glass set into it.
  const last = [
    ring(1),
    ring(1, 0.955).map(([u, y, z]) => [u + 0.7, y, z]),
    ring(1, 0.89).map(([u, y, z]) => [u - 0.3, y, z]),
  ]
  kit.skin('Renk', last, [5, 5, 6], { ring: true, out: () => [1, 0, 0], gloss: SATIN })
  kit.face('Renk', last[2].slice(1), [0.995, 0.08, 0.05], paint(196, 204, 212), { gloss: CHROME })
  // The indicator wraps around the outer edge.
  kit.tube(
    'Renk',
    [
      [151.4, 100.6, 104.2],
      [154, 103, 104.6],
      [157.4, 104.5, 105],
      [161, 104.7, 105.4],
    ],
    (a) => [0.15, 0.32, 0.36, 0.2][a],
    paint(224, 178, 132),
    { around: 6, gloss: PIANO },
  )
}
function handle(kit, [u, z], colour) {
  const wide = 14,
    row = (d) => {
      const k = Math.abs(d) / 9.8,
        // The surface dips behind it, so the bar bridges the bowl.
        flush = beside(u + Math.sign(d || 1) * 10.4, z + 0.35).p[1],
        y = flush + 1.75 * (1 - k ** 3.4) - 0.5 * k ** 6,
        [a, b] = [0.95 * (1 - 0.55 * k ** 5), 1.5 * (1 - 0.5 * k ** 4)]
      return Array.from({ length: wide + 1 }, (_, q) => {
        const t = ((q % wide) / wide) * 2 * Math.PI
        return [u + d, y + a * Math.cos(t), z + 0.35 + 0.02 * d + b * Math.sin(t)]
      })
    },
    rows = [-9.8, -9, -7.4, -5, -2, 2, 5, 7.4, 9, 9.8].map(row)
  kit.skin('Renk', rows, colour, {
    ring: true,
    gloss: PAINT,
    out: (p, a) => {
      const c = rows[a].slice(1).reduce((s, v) => s.map((w, k) => w + v[k] / wide), [0, 0, 0])
      return [0, p[1] - c[1], p[2] - c[2]]
    },
  })
}

export function fittings(kit, colour) {
  facing(kit, ahead(0, 77.4), () => badge(kit, 4.1))
  facing(kit, behind(0, 92.9, 0.1), () => badge(kit, 4.1))
  plate(kit, ahead(0, 43.8).p[0] - 1.6, 43.8, -1)
  plate(kit, behind(0, 76.6).p[0] + 1.3, 76.6, 1)
  const spot = behind(38, 98.6)
  facing(kit, { p: [spot.p[0], -spot.p[1], spot.p[2]], n: [spot.n[0], -spot.n[1], spot.n[2]] }, () =>
    kit.at([0, -1.3, 0], AXES, () => script(kit, CHROME, '218i', 2.8, 0.36, STEEL, 0.25, 0.8)),
  )
  mirrored(kit, () => {
    mirror(kit, colour)
    for (const at of HANDLES) handle(kit, at, colour)
  })
  // The three stripes and the letter on both wings.
  for (const way of [1, -1]) {
    const { p, n } = beside(126, 74)
    facing(kit, { p: [p[0], way * p[1], p[2]], n: [n[0], way * n[1], n[2]] }, () => {
      const slant = (x, w, tint) =>
        kit.prism(
          'Renk',
          [
            [x, -0.75],
            [x + w, -0.75],
            [x + w + 0.45, 0.75],
            [x + 0.45, 0.75],
          ],
          [0, 0.14],
          tint,
          { gloss: PIANO, backs: false },
        )
      slant(-2.4, 0.5, paint(88, 164, 222))
      slant(-1.8, 0.5, paint(24, 48, 120))
      slant(-1.2, 0.5, paint(206, 32, 40))
      kit.at([1, -0.75, 0.05], AXES, () => script(kit, CHROME, 'M', 1.5, 0.34, STEEL, 0.1, 0.95))
    })
  }
  // The fin on the roof.
  const from = 291,
    rows = [0, 0.12, 0.3, 0.55, 0.8, 0.94, 1].map((k) => {
      const [a, b] = [k * 12.5, 18.6 - 2.4 * k ** 2],
        half = 2.5 * (1 - k ** 1.6) + 0.2,
        top = 6.2 * k
      return Array.from({ length: 21 }, (_, q) => {
        const t = ((q % 20) / 20) * 2 * Math.PI,
          x = (a + b) / 2 - ((b - a) / 2) * Math.cos(t),
          y = half * Math.sin(t) * Math.min(1, 0.45 + (x - a) / (b - a)) * 1.05
        return [
          from + x,
          y,
          roofline(from + x) * (1 - k) + (roofline(from + 14) + 0.2) * k + top - 0.25,
        ]
      })
    })
  kit.skin('Renk', rows, colour, {
    ring: true,
    out: (p) => [p[0] - from - 10.4, p[1] * 3, 0.4],
    gloss: PAINT,
  })
  // The fuel flap, only on the right.
  const flap = rounded(
      [
        [372, 81.6],
        [389, 82.6],
        [388.4, 95.4],
        [371.6, 94.6],
      ],
      3.4,
      7,
    ),
    // Its long sides follow the bend of the metal.
    line = [...flap, flap[0]].flatMap((b, k, all) => {
      const a = all[k - 1] ?? b,
        n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5))
      return Array.from({ length: n }, (_, i) =>
        [0, 1].map((q) => a[q] + ((b[q] - a[q]) * (i + 1)) / n),
      )
    }),
    ring = line.map(([u, z]) => {
      const { p, n } = beside(u, z)
      return { p: [p[0], -p[1], p[2]], n: [n[0], -n[1], n[2]] }
    })
  band(kit, ring, 0.36, BLACK, MATTE, 0.09)
  // The floor pan with its wheel wells.
  const pan = [
    [20, 0],
    [27, 52],
    [46, 70],
    [50, 50],
    [126, 50],
    [128, 82],
    [314, 82],
    [317, 50],
    [392, 50],
    [396, 70],
    [404, 60],
    [412, 40],
    [414, 0],
  ]
  kit.prism(
    'Renk',
    [
      ...pan,
      ...pan
        .slice(1, -1)
        .reverse()
        .map(([u, y]) => [u, -y]),
    ],
    [19.4, 20.4],
    BLACK,
  )
}
