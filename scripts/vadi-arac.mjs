// Two vans on the road around the valley: the long white one on the drive to the brick house and the
// small grey one with windows all around on the wide edge before the last houses. They stand in the
// model and get their paint like the cars of scripts/koy-arac.mjs, sizes and colours as there.
import { paint } from './avlu-sekil.mjs'
import { Arac, along } from './koy-arac.mjs'
import { ROOMS, clamp, shade } from './koy-sekil.mjs'

const BLACK = paint(20, 20, 23),
  TRIM = paint(46, 48, 52),
  CHROME = paint(208, 210, 214),
  LAMP = paint(244, 246, 248),
  AMBER = paint(238, 138, 40),
  REAR = paint(178, 20, 18),
  COAT = [255, 255, 255]

// `deck` is the upper line of the body from the tail to the foot of the bonnet, `nose` how far the
// front reaches at each height, `glass` the windows of one side: [lower from, to, upper from, to].
const TYPES = {
  'panelvan uzun': {
    long: 272,
    wide: 101,
    sill: 30,
    belt: 138,
    lean: 0.13,
    axles: [176, -158],
    tyre: 35,
    round: 17,
    deck: [
      [-272, 226],
      [-262, 240],
      [-180, 248],
      [40, 250],
      [92, 242],
      [118, 228],
      [198, 142],
      [239, 118],
    ],
    screen: [198, 118],
    nose: [
      [30, 262],
      [42, 272],
      [74, 274],
      [80, 268],
      [102, 265],
      [118, 256],
    ],
    plastic: 78,
    window: [142, 212],
    glass: [
      [72, 176, 72, 118],
      [-30, 58, -30, 58],
      [-132, -42, -132, -42],
      [-250, -144, -250, -144],
    ],
    doors: [180, 65, -36],
    face: longFace,
  },
  'panelvan kısa': {
    long: 200,
    wide: 82,
    sill: 27,
    belt: 98,
    lean: 0.15,
    axles: [126, -130],
    tyre: 30,
    round: 21,
    deck: [
      [-200, 158],
      [-192, 174],
      [-120, 182],
      [10, 181],
      [34, 176],
      [52, 166],
      [112, 104],
      [172, 86],
    ],
    screen: [112, 52],
    nose: [
      [27, 190],
      [40, 200],
      [56, 201],
      [66, 196],
      [78, 197],
      [86, 193],
    ],
    plastic: 62,
    window: [102, 158],
    glass: [
      [16, 88, 16, 48],
      [-74, 6, -74, 6],
      [-178, -86, -172, -86],
    ],
    doors: [92, 11, -80],
    rails: true,
    face: shortFace,
  },
}

function van(name) {
  const k = new Arac(),
    t = TYPES[name],
    { long, wide, sill, axles, tyre, belt } = t,
    arch = tyre + 7,
    deck = along(t.deck),
    nose = along(t.nose),
    front = t.nose.at(-1),
    plan = along([
      [-long, 0.95],
      [-long + 12, 0.985],
      [-long + 60, 1],
      [long - 120, 1],
      [long - 50, 0.985],
      [long - 24, 0.95],
    ]),
    // Up to the windows the walls stand upright, above they lean in and round off below the roof.
    belly = (w) => {
      const up = clamp((w - belt) / (deck(0) - belt), 0, 1)
      return 0.95 + 0.05 * clamp((w - sill) / 22, 0, 1) - t.lean * up - 0.06 * up ** 8
    },
    u = (v, w) => wide * plan(v) * belly(w),
    lift = (v) =>
      Math.max(
        sill,
        ...axles.map((a) =>
          Math.abs(v - a) < arch ? tyre + Math.sqrt(arch * arch - (v - a) ** 2) : 0,
        ),
      ),
    worn = (p) => 0.62 + 0.38 * clamp((p[2] - sill) / 26, 0, 1),
    bow = (c, r) => r * (1 - Math.abs(c) ** 2.4),
    end = (w) => nose(w) - t.round,
    place = (s, v, w, o = 0) => [s * (u(v, w) + o), Math.min(v, end(w)), w],
    stops = [
      ...new Set([
        ...t.deck.map(([v]) => v),
        ...[6, 14, 40].map((d) => -long + d),
        ...[-100, -50, 0, 30, 60, 90, 140, 160].filter((v) => v < long - 30),
        ...axles.flatMap((a) =>
          Array.from({ length: 15 }, (_, n) => a + arch * Math.cos((n / 14) * Math.PI)),
        ),
        long,
      ]),
    ].sort((a, b) => a - b),
    ladder = [
      sill,
      sill + 8,
      sill + 22,
      t.plastic,
      belt,
      ...[0.25, 0.5, 0.7, 0.84, 0.94].map((h) => belt + (deck(0) - belt) * h),
    ]
  for (const s of [-1, 1]) {
    k.sheet(
      'Boya',
      stops.map((v) => {
        const [low, top] = [lift(v), deck(v)]
        return [...ladder.map((w) => clamp(w, low, Math.max(low, top))), Math.max(low, top)].map((w) =>
          place(s, v, w),
        )
      }),
      COAT,
      { out: [s, 0, 0.1], dim: worn },
    )
    for (const a of axles) {
      const ring = Array.from({ length: 13 }, (_, n) => {
        const q = (n / 12) * Math.PI
        return [a + arch * Math.cos(q), tyre + arch * Math.sin(q)]
      })
      k.sheet(
        'Parça',
        ring.map(([v, w]) => [
          [s * (u(v, w) - 0.4), v, w],
          [s * (wide - 32), v, w],
        ]),
        BLACK,
        { out: (p) => [0, a - p[1], tyre - p[2]], gloss: 0 },
      )
      k.face(
        'Parça',
        ring.map(([v, w]) => [s * (wide - 32), v, w]),
        BLACK,
        { out: [s, 0, 0], gloss: 0 },
      )
      for (let n = 1; n < ring.length; n++) {
        const lip = (at, o) => {
          const [v, w] = [a + (at[0] - a) * o, tyre + (at[1] - tyre) * o]
          return [s * (u(v, w) + 1), v, w]
        }
        k.face(
          'Parça',
          [lip(ring[n - 1], 1), lip(ring[n], 1), lip(ring[n], 1.1), lip(ring[n - 1], 1.1)],
          TRIM,
          { out: [s, 0, 0], gloss: 0.15 },
        )
      }
      k.wheel([s * (wide - 12), a, tyre], tyre, 19, s, { cap: true })
    }
    const strip = (v0, v1, w0, w1, o, tint, gloss) =>
      k.face(
        'Parça',
        [place(s, v0, w0, o), place(s, v1, w0, o), place(s, v1, w1, o), place(s, v0, w1, o)],
        tint,
        { out: [s, 0, 0], gloss },
      )
    // Windows, each with a rim of rubber.
    const [g0, g1] = t.window
    for (const [a, b, c, d] of t.glass) {
      const at = (x, y, o) => {
          const w = g0 + (g1 - g0) * y,
            low = a + (b - a) * x
          return place(s, low + (c + (d - c) * x - low) * y, w, o)
        },
        quad = (e, o) => [at(-e, -e, o), at(1 + e, -e, o), at(1 + e, 1 + e, o), at(-e, 1 + e, o)]
      k.face('Parça', quad(0.035, 0.5), BLACK, { out: [s, 0, 0.1], gloss: 0.1 })
      k.pane(
        quad(0, 1).map((p, n) => [p, (p[1] + long) / (2 * long), n > 1 ? 1 : 0]),
        ROOMS.araç,
      )
    }
    for (const v of t.doors)
      for (const [a, b] of [
        [Math.max(sill + 6, lift(v) + 1), belt],
        [belt, Math.min(g1 + 6, deck(v) - 4)],
      ])
        if (b > a) strip(v - 0.45, v + 0.45, a, b, 0.6, BLACK, 0)
    // A rail of plastic along the side, and the track on which the rear door slides.
    strip(axles[1] + arch + 2, axles[0] - arch - 2, sill + 24, sill + 32, 1.2, TRIM, 0.15)
    strip(-long + 16, t.doors.at(-1), belt - 8, belt - 5, 0.8, BLACK, 0.1)
    for (const v of t.doors.slice(1)) {
      const [x, w] = [u(v, belt - 16), belt - 16]
      k.box(
        'Parça',
        [Math.min(s * x, s * (x + 3)), Math.max(s * x, s * (x + 3))],
        [v + 5, v + 20],
        [w - 2, w + 2],
        TRIM,
        { gloss: 0.3 },
      )
    }
    // Tall mirrors on black arms.
    const m = t.glass[0][1] - 16,
      x = u(m, g0 + 8)
    k.bar([s * (x - 1), m, g0 + 2], [s * (x + 9), m + 3, g0 + 5], 2.4, TRIM, 'Parça')
    k.box(
      'Parça',
      [Math.min(s * (x + 6), s * (x + 21)), Math.max(s * (x + 6), s * (x + 21))],
      [m - 3, m + 9],
      [g0 - 2, g0 + (belt > 120 ? 34 : 20)],
      TRIM,
      { gloss: 0.3 },
    )
    if (t.rails) {
      const y = (v) => deck(v) + 7
      k.bar([s * (wide * 0.76), -150, y(-150)], [s * (wide * 0.76), 10, y(10)], 1.6, TRIM, 'Parça')
      for (const v of [-150, -70, 10])
        k.bar([s * (wide * 0.76), v, y(v) - 9], [s * (wide * 0.76), v, y(v)], 1.6, TRIM, 'Parça')
    }
  }
  k.face(
    'Parça',
    [
      [-wide + 6, -long + 4, sill + 2],
      [wide - 6, -long + 4, sill + 2],
      [wide - 6, long - 24, sill + 2],
      [-wide + 6, long - 24, sill + 2],
    ],
    BLACK,
    { out: [0, 0, -1], gloss: 0 },
  )
  // The roof, domed a little. Its front edge bends with the windscreen.
  const across = [-1, -0.94, -0.8, -0.5, -0.2, 0.2, 0.5, 0.8, 0.94, 1],
    [base, head] = t.screen,
    upper = stops.filter((v) => v <= head)
  k.sheet(
    'Boya',
    upper.map((v) =>
      across.map((c) => [
        c * u(v, deck(v)),
        v + (v === head ? bow(c, 8) : v === -long ? -bow(c, 3) : 0),
        deck(v) + 4 * (1 - c ** 4),
      ]),
    ),
    COAT,
    { out: [0, 0, 1] },
  )
  // Windscreen in a black frame.
  const pane = (c, h, o = 0) => {
      const v = base + (head - base) * h,
        w = deck(base) + (deck(head) - deck(base)) * h
      return [c * u(v, w), v + bow(c, 12 - 4 * h) + o * 0.7, w + 4 * h * (1 - c ** 4) + o * 0.7]
    },
    grid = (c0, c1, h0, h1, o, each) => {
      for (let n = 0; n < 8; n++) {
        const [a, b] = [n, n + 1].map((q) => c0 + ((c1 - c0) * q) / 8)
        each(
          [
            [a, h0],
            [b, h0],
            [b, h1],
            [a, h1],
          ].map(([c, h]) => [pane(c, h, o), c, h]),
        )
      }
    }
  grid(-1, 1, 0, 1, 0, (q) =>
    k.face(
      'Parça',
      q.map(([p]) => p),
      BLACK,
      { out: [0, 1, 0.5], gloss: 0.1 },
    ),
  )
  grid(-0.93, 0.93, 0.07, 0.93, 0.8, (q) =>
    k.pane(
      q.map(([p, c, h]) => [p, 0.5 - c * 0.5, h]),
      ROOMS['araç ön'],
    ),
  )
  for (const s of [-1, 1])
    k.sheet(
      'Boya',
      [0, 0.25, 0.5, 0.75, 1].map((h) => [pane(s * 1.004, h, 1), pane(s * 0.955, h, 1)]),
      COAT,
      { out: [s * 0.5, 1, 0.5] },
    )
  for (const c of [-0.72, 0])
    k.bar(pane(c, 0.02, 2), pane(c + 0.6, 0.1, 2), 0.8, BLACK, 'Parça', { gloss: 0.1 })
  // The bonnet falls from the windscreen to the front.
  const spot = (c, w, o = 0) => [c * u(long, w), end(w) + bow(c, t.round) + o, w]
  k.sheet(
    'Boya',
    [0, 0.25, 0.5, 0.75, 1].map((h) =>
      across.map((c) => {
        const [a, b] = [pane(c, 0), spot(c, front[0])]
        return a.map(
          (v, i) => v + (b[i] - v) * h + (i === 2 ? 14 * h * (1 - h) * (1 - c ** 4) + 0.3 : 0),
        )
      }),
    ),
    COAT,
    { out: [0, 0.3, 1] },
  )
  const heights = [...new Set([sill - 4, ...t.nose.map(([w]) => w)])].sort((a, b) => a - b),
    rows = (list, material, tint, rest) =>
      k.sheet(
        material,
        across.map((c) => list.map((w) => spot(c, w))),
        tint,
        { out: [0, 1, 0.1], ...rest },
      )
  rows(
    heights.filter((w) => w >= t.plastic - 6),
    'Boya',
    COAT,
    {},
  )
  rows(
    heights.filter((w) => w <= t.plastic),
    'Parça',
    TRIM,
    { gloss: 0.15 },
  )
  // `patch` lies on the front between the heights low(c) and high(c).
  const patch = ([c0, c1], low, high, o, tint, gloss) => {
    const n = Math.max(1, Math.round(Math.abs(c1 - c0) * 12)),
      of = (v, c) => (typeof v === 'function' ? v(c) : v)
    k.sheet(
      'Parça',
      Array.from({ length: n + 1 }, (_, q) => {
        const c = c0 + ((c1 - c0) * q) / n
        return [spot(c, of(low, c), o), spot(c, of(high, c), o)]
      }),
      tint,
      { out: [0, 1, 0], gloss },
    )
  }
  t.face(k, patch, spot)
  // The tail: two doors with windows, lamps down the corners, a bumper.
  const back = (c, w, o = 0) => [c * u(-long, w), -long - bow(c, 3) - o, w],
    tail = [sill - 2, sill + 22, belt, belt + (deck(-long) - belt) / 2, deck(-long)],
    field = ([c0, c1], [w0, w1], o, tint, gloss) =>
      k.face('Parça', [back(c0, w0, o), back(c1, w0, o), back(c1, w1, o), back(c0, w1, o)], tint, {
        out: [0, -1, 0],
        gloss,
      })
  k.sheet(
    'Boya',
    across.map((c) => tail.map((w) => back(c, w))),
    COAT,
    { out: [0, -1, 0], dim: worn },
  )
  k.box('Parça', [-wide + 3, wide - 3], [-long - 8, -long + 2], [sill, sill + 20], TRIM, {
    gloss: 0.15,
  })
  field([-0.006, 0.006], [sill + 22, deck(-long) - 4], 1, BLACK, 0)
  for (const s of [-1, 1]) {
    const q = (a, b) => (s > 0 ? [a, b] : [-b, -a])
    field(q(0.05, 0.82), [g(t, 0) - 3, g(t, 1) + 1], 0.8, BLACK, 0.1)
    const [a, b] = q(0.08, 0.79)
    k.pane(
      [
        [a, 0],
        [b, 0],
        [b, 1],
        [a, 1],
      ].map(([c, h]) => [back(c, g(t, h), 1.6), (c + 1) / 2, h]),
      ROOMS.araç,
    )
    field(q(0.87, 0.97), [sill + 34, belt + 6], 1, REAR, 0.6)
    field(q(0.87, 0.97), [sill + 46, sill + 58], 1.4, AMBER, 0.6)
    field(q(0.87, 0.97), [sill + 34, sill + 45], 1.4, LAMP, 0.5)
  }
  k.plate('53 AK 055', sill + 34, -long - 5, -1)
  return k.shape
}
const g = ({ window: [a, b] }, h) => a + (b - a) * h

// A wide dark grille in a bright frame, lamps that run up into the corners, a bumper of bare plastic.
function longFace(k, patch, spot) {
  const low = (c) => 70 + 10 * (Math.abs(c) / 0.57) ** 3,
    high = (c) => 113 - 9 * (Math.abs(c) / 0.57) ** 4
  patch(
    [-0.6, 0.6],
    (c) => low(c * 0.95) - 3.4,
    (c) => high(c * 0.95) + 2.6,
    0.5,
    CHROME,
    0.9,
  )
  patch([-0.565, 0.565], low, high, 1.2, BLACK, 0.1)
  for (const w of [80, 90.5, 101]) patch([-0.52, 0.52], w, w + 2.2, 2, CHROME, 0.9)
  patch([-0.11, 0.11], 87, 97, 2.6, CHROME, 0.9)
  patch([-0.095, 0.095], 88.4, 95.6, 3, paint(44, 52, 96), 0.6)
  for (const s of [-1, 1]) {
    const q = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
      up = (c) => 104 + 20 * clamp((Math.abs(c) - 0.62) / 0.2, 0, 1),
      down = (c) => 94 + 5 * clamp((Math.abs(c) - 0.62) / 0.3, 0, 1)
    patch(q(0.62, 0.985), down, up, 1, TRIM, 0.4)
    patch(
      q(0.65, 0.97),
      (c) => down(c) + 1.6,
      (c) => up(c) - 1.8,
      1.6,
      CHROME,
      1,
    )
    patch(
      q(0.72, 0.84),
      (c) => down(c) + 3,
      (c) => up(c) - 5,
      2.2,
      LAMP,
      0.9,
    )
    patch(
      q(0.87, 0.94),
      (c) => down(c) + 3,
      (c) => up(c) - 3,
      2.2,
      LAMP,
      0.7,
    )
    patch(q(0.68, 0.94), 52, 68, 0.8, BLACK, 0.1)
    patch(q(0.72, 0.9), 55, 65, 1.4, CHROME, 0.9)
    patch(q(0.76, 0.87), 57, 63, 1.9, LAMP, 0.7)
  }
  patch([-0.44, 0.44], 36, 48, 0.8, BLACK, 0.05)
  for (const w of [39, 43.5]) patch([-0.42, 0.42], w, w + 1, 1.3, TRIM, 0.2)
  k.plate('53 AK 055', 60, spot(0, 60)[1] + 1, 1)
}
// Round lamps drawn far back, a thin bright bar with the badge between them, grey plastic below.
function shortFace(k, patch, spot) {
  patch([-0.5, 0.5], 68, 78, 0.6, BLACK, 0.1)
  patch([-0.52, 0.52], 77.4, 80, 1.2, CHROME, 0.9)
  patch([-0.085, 0.085], 67, 83, 1.9, CHROME, 0.95)
  patch([-0.05, 0.05], 70.5, 79.5, 2.5, paint(70, 70, 76), 0.5)
  for (const s of [-1, 1]) {
    const q = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
      up = (c) => 78 + 8 * clamp((Math.abs(c) - 0.54) / 0.25, 0, 1),
      down = (c) => 69 - 4 * Math.sin(Math.PI * clamp((Math.abs(c) - 0.54) / 0.44, 0, 1))
    patch(q(0.54, 0.985), down, up, 1, TRIM, 0.4)
    patch(
      q(0.56, 0.975),
      (c) => down(c) + 1.2,
      (c) => up(c) - 1.2,
      1.6,
      CHROME,
      1,
    )
    patch(
      q(0.64, 0.79),
      (c) => down(c) + 2.4,
      (c) => up(c) - 2.6,
      2.2,
      LAMP,
      0.9,
    )
    patch(
      q(0.86, 0.96),
      (c) => down(c) + 2,
      (c) => up(c) - 2,
      2.2,
      AMBER,
      0.6,
    )
    patch(q(0.7, 0.88), 42, 53, 1, BLACK, 0.1)
    patch(q(0.74, 0.84), 44, 51, 1.6, LAMP, 0.8)
  }
  patch([-0.5, 0.5], 33, 44, 0.8, BLACK, 0.05)
  k.plate('53 AK 056', 52, spot(0, 52)[1] + 1, 1)
}

// The same from afar: a body, its windows and the wheels in a few faces.
function plain(name) {
  const k = new Arac(),
    {
      long,
      wide,
      sill,
      axles,
      tyre,
      belt,
      deck: line,
      window: [g0, g1],
      screen,
      lean,
    } = TYPES[name],
    deck = along(line),
    half = (w) => wide * (1 - lean * clamp((w - belt) / (deck(0) - belt), 0, 1)),
    rows = [...line.map(([v]) => v), long - 2].map((v) => [
      [-wide * 0.96, v, sill],
      [-wide, v, Math.min(belt, deck(v))],
      [-half(deck(v)), v, deck(v)],
      [half(deck(v)), v, deck(v)],
      [wide, v, Math.min(belt, deck(v))],
      [wide * 0.96, v, sill],
    ])
  for (let n = 1; n < rows.length; n++)
    for (let q = 1; q < 6; q++)
      k.face('Boya', [rows[n - 1][q - 1], rows[n - 1][q], rows[n][q], rows[n][q - 1]], COAT, {
        out: [rows[n][q][0] + rows[n][q - 1][0], 0, q === 3 ? 90 : 4],
      })
  k.face('Boya', rows[0], COAT, { out: [0, -1, 0], dim: 0.8 })
  k.face('Parça', rows.at(-1), shade(TRIM, 1.2), { out: [0, 1, 0], gloss: 0.3 })
  const dark = { gloss: 0.6 },
    SEEN = paint(70, 80, 96)
  for (const s of [-1, 1])
    k.face(
      'Parça',
      [
        [s * (half(g0) + 1), -long + 20, g0],
        [s * (half(g0) + 1), screen[0] - 22, g0],
        [s * (half(g1) + 1), screen[1] - 4, g1],
        [s * (half(g1) + 1), -long + 20, g1],
      ],
      SEEN,
      { out: [s, 0, 0], ...dark },
    )
  const [a, b] = screen
  k.face(
    'Parça',
    [
      [-half(deck(a)) * 0.95, a + 2, deck(a) + 2],
      [half(deck(a)) * 0.95, a + 2, deck(a) + 2],
      [half(deck(b)) * 0.95, b + 2, deck(b) + 1],
      [-half(deck(b)) * 0.95, b + 2, deck(b) + 1],
    ],
    SEEN,
    { out: [0, 1, 0.6], ...dark },
  )
  for (const s of [-1, 1])
    for (const v of axles)
      k.turn(
        'Parça',
        [s * (wide - 18), v, tyre],
        [
          [tyre, 0],
          [tyre, 19.5],
          [0, 19.5],
        ],
        (n) => (n > 1 ? paint(120, 122, 126) : BLACK),
        { axis: [s, 0, 0], around: 10, gloss: 0.1 },
      )
  return k.shape
}

export const vans = () =>
  Object.fromEntries(
    Object.keys(TYPES).flatMap((name) => [
      [name, van(name)],
      [name + ' uzaktan', plain(name)],
    ]),
  )
