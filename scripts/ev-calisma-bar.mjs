// The bar in the corner of the study, from wall to wall: an old cupboard on the floor and two shelves
// of thick oak over it, with whisky, its glasses and amber light. Nothing else. The front wall is too
// low for shelves, so boards stand 58 cm before it, where the slope leaves room. Seen from the room
// x runs to the right, y comes toward the one who looks, z counts from the floor. Sizes are
// centimetres.
import { paint, random } from './avlu-sekil.mjs'
import { circle } from './avlu-kati.mjs'
import { FLOOR, STUDY, lining } from './ev-cati-olcu.mjs'
import { MATT, OUT, UP, facingWall } from './ev-ebeveyn-ortak.mjs'
import { block } from './ev-wc.mjs'
import { wash, wood } from './ev-cati-esya.mjs'
import { glowing, slim, tone } from './ev-calisma-masa.mjs'
import { type } from './ev-yazi.mjs'

const { x: CORNER_X, y: CORNER_Y } = STUDY.corner,
  // The boards behind it all, the cupboard, and the upper faces of the shelves.
  LONG = CORNER_X[1] - CORNER_X[0],
  BACK = 58,
  FRONT = BACK + 40,
  TOP = 79,
  SHELVES = [111, 147],
  THICK = 4
const OLD = [74, 41, 21],
  WORN = [98, 58, 30],
  SMOKED = [40, 25, 16],
  IRON = [15, 14, 13],
  BRASS = paint(176, 130, 66),
  CREAM = paint(226, 208, 168),
  NIGHT = [13, 12, 12],
  MOSS = paint(44, 66, 48),
  OXBLOOD = paint(104, 28, 26),
  INK = [20, 13, 8],
  CORK = paint(176, 128, 82),
  LIGHT = paint(255, 176, 70),
  // The same light on dark wood, which swallows its yellow.
  GLOW = paint(255, 204, 112),
  // What the slope leaves above the bar.
  high = (x, y) => lining(CORNER_X[1] - x, CORNER_Y[1] - y) - FLOOR,
  // How far to the right something `z` high goes until it meets the other slope.
  reach = (z) => {
    let x = LONG
    while (high(x, BACK + 10) < z) x -= 0.5
    return x
  },
  // Where the two slopes meet over the boards.
  KNEE = reach(high(0, BACK) - 0.3),
  // The iron under the shelves.
  STAYS = [14, 76, 138, 200]

// The light of this corner.
export const amber = () => LIGHT
// A turned shape. `square` 2 is round, more gives flat sides with round edges.
function vessel(
  kit,
  material,
  profile,
  tint,
  { around = 20, square = 2, gloss = 0, from = 0, to = 2 * Math.PI } = {},
) {
  const last = profile.length - 1
  kit.skin(
    material,
    profile.map(([r, z]) =>
      Array.from({ length: around + 1 }, (_, b) => {
        const q = from + ((to - from) * b) / around,
          [c, s] = [Math.cos(q), Math.sin(q)],
          k = r / (Math.abs(c) ** square + Math.abs(s) ** square) ** (1 / square)
        return [k * c, k * s, z]
      }),
    ),
    tint,
    { gloss, out: (p, a) => [p[0], p[1], a === 0 ? -1 : a === last ? 1 : 0.01] },
  )
}
// Clear glass: thin, with two bright streaks where the lamps show in it.
const clear = (strong = 0.16) => ({
  tint: (a, b) => (b % 10 === 3 || b % 10 === 7 ? [255, 250, 240] : [196, 208, 220]),
  gloss: (a, b) => -(b % 10 === 3 ? strong * 3.4 : b % 10 === 7 ? strong * 2.2 : strong),
})
const glassy = (kit, profile, { strong, ...more } = {}) => {
  const { tint, gloss } = clear(strong)
  vessel(kit, 'Cam', profile, tint, { gloss, ...more })
}

// One bottle. `body` is where the shoulder begins, `neck` its radius, `level` how full it is.
function bottle(kit, [x, y, z], spec) {
  const {
      r = 3.7,
      h = 29,
      body = 17,
      neck = 1.35,
      square = 2,
      level = 0.8,
      liquid,
      label = CREAM,
      ink = INK,
      band = BRASS,
      words = [],
      cap = CORK,
      turn = 0,
    } = spec,
    fill = body * level,
    // Light falls through the middle, the sides are deep.
    through = (a, b) => {
      const side = Math.abs(Math.sin((b / 20) * 2 * Math.PI)),
        k = (0.34 + 0.66 * side ** 1.6) * (a < 2 ? 1.12 : 1 - a * 0.05)
      return liquid.map((v) => Math.min(255, v * k))
    }
  kit.turn([x, y, z], turn, () => {
    vessel(
      kit,
      'Renk',
      [
        [0, 0.5],
        [r - 0.45, 0.5],
        [r - 0.3, fill * 0.35],
        [r - 0.3, fill * 0.7],
        [r - 0.3, fill],
        [0, fill],
      ],
      through,
      { square, gloss: -1 },
    )
    glassy(
      kit,
      [
        [r * 0.9, 0],
        [r, 0.7],
        [r, body],
        [r * 0.93, body + (h - body) * 0.12],
        [r * 0.62, body + (h - body) * 0.26],
        [neck * 1.15, body + (h - body) * 0.4],
        [neck, body + (h - body) * 0.52],
        [neck, h - 2],
      ],
      { square },
    )
    // Paper around the front, a line of gold at both ends, and what it says.
    const [z0, z1] = [body * 0.2, body * 0.76],
      wrap = (lo, hi, tint, lift, gloss = 0.01) =>
        vessel(
          kit,
          'Renk',
          [
            [r + lift, lo],
            [r + lift, hi],
          ],
          tint,
          { around: 10, square, from: 0.24 * Math.PI, to: 0.76 * Math.PI, gloss },
        )
    wrap(z0, z1, label, 0.06)
    for (const z of [z0 + 0.3, z1 - 0.55]) wrap(z, z + 0.25, band, 0.09, 0.1)
    // A small seal, the name and the years.
    const span = z1 - z0,
      // Letters follow the round of the glass, on square bottles they lie flat.
      around = (at, draw) =>
        square < 3
          ? kit.turn([0, 0, 0], (-at / r) * (180 / Math.PI), () => kit.at([0, r + 0.1, 0], OUT, draw))
          : kit.at([at, r + 0.1, 0], OUT, draw)
    around(0, () =>
      kit.prism('Renk', circle(span * 0.05, 14, [0, z1 - span * 0.15]), [0, 0.03], band, {
        backs: false,
      }),
    )
    words.forEach((word, k) => {
      const size = Math.min((k ? 0.026 : 0.0165) * span, (r * 1.05) / (word.length * 6 - 1))
      ;[...word].forEach((letter, n) =>
        around((n - (word.length - 1) / 2) * 6 * size, () =>
          type(kit, letter, [-2.5 * size, z1 - span * (k ? 0.46 : 0.27)], size, ink, 0.02),
        ),
      )
    })
    // Lines too fine to read.
    for (const [k, half] of [0.44, 0.36].entries())
      for (let n = -2; n < 2; n++)
        around(((n + 0.5) * r * half) / 2, () =>
          kit.box(
            'Renk',
            [(-r * half) / 4, (r * half) / 4],
            [z0 + span * (0.21 - k * 0.07), z0 + span * (0.21 - k * 0.07) + 0.12],
            [0, 0.03],
            ink,
            { shade: false, skip: '-z' },
          ),
        )
    // Foil on the neck and the stopper.
    vessel(
      kit,
      'Renk',
      [
        [neck + 0.1, h - 4.6],
        [neck + 0.1, h - 2],
        [neck + 0.32, h - 1.9],
        [neck + 0.32, h],
        [0, h],
      ],
      cap,
      { around: 14, gloss: 0.12 },
    )
  })
}
const rim = (kit, r, z) => {
  const ring = circle(r, 24).map(([x, y]) => [x, y, z])
  glowing(kit, [...ring, ring[0]], 0.13, () => [150, 122, 88])
}
// A heavy tumbler and a small glass with a belly, both empty.
function tumbler(kit, at) {
  kit.at(at, UP, () => {
    glassy(
      kit,
      [
        [0, 0],
        [3.5, 0],
        [3.6, 0.8],
        [4, 8.6],
        [3.8, 8.6],
        [3.4, 1.4],
        [0, 1.3],
      ],
      { strong: 0.34 },
    )
    rim(kit, 3.9, 8.62)
    rim(kit, 3.5, 0.9)
  })
}
function nosing(kit, at) {
  kit.at(at, UP, () => {
    glassy(
      kit,
      [
        [0, 0],
        [2.5, 0],
        [2.4, 0.7],
        [1, 1.6],
        [1.1, 2.4],
        [2.9, 4],
        [3.2, 5.6],
        [2.6, 8.6],
        [2.2, 11.4],
      ],
      { strong: 0.34 },
    )
    rim(kit, 2.2, 11.42)
    rim(kit, 2.45, 0.2)
  })
}
// Boards from the floor to the slopes, each cut from another plank. The light of the shelves falls on
// them: strips lie under both, on the upper one and along the slopes.
function boards(kit, lamps) {
  const count = Math.round(LONG / 11.6),
    w = LONG / count,
    [low, up] = SHELVES,
    [lowEnd, upEnd] = SHELVES.map((z) => reach(z - THICK)),
    fall = (d, far) => (d < 0 ? 0 : Math.exp(-d / far)),
    until = (x, end) => Math.max(0, Math.min(1, (end + 8 - x) / 12)),
    glow = (x, z) =>
      until(x, upEnd) * (0.62 * fall(up - THICK - z, 8) + 0.5 * fall(z - up, 8)) +
      until(x, lowEnd) * 0.62 * fall(low - THICK - z, 8) +
      0.34 * fall(high(x, BACK) - z, 6)
  for (let k = 0; k < count; k++) {
    const [a, b] = [k * w + 0.25, (k + 1) * w - 0.25],
      tone = 0.78 + 0.44 * (((k * 7) % 11) / 10)
    kit.skin(
      'Meşe',
      Array.from({ length: 48 }, (_, n) =>
        Array.from({ length: 5 }, (_, c) => {
          const x = a + ((b - a) * c) / 4,
            f = n / 47
          return [x, BACK, (high(x, BACK) + 0.4) * (f < 0.1 ? f * 4 : 0.4 + ((f - 0.1) * 0.6) / 0.9)]
        }),
      ),
      (_, __, [x, , z]) => {
        const g = glow(x, z)
        return SMOKED.map((v, n) => Math.min(255, v * tone * 0.7 + GLOW[n] * g))
      },
      {
        out: () => [0, 1, 0],
        uv: (p) => [p[2] * 0.0046 + k * 0.13, (p[0] - a) * 0.00719 + ((k * 0.37) % 1)],
      },
    )
  }
  // What the joints show.
  const dark = [
    [0, 0],
    [LONG, 0],
    [LONG, high(LONG, BACK)],
    [KNEE, high(KNEE, BACK)],
    [0, high(0, BACK)],
  ]
  kit.face(
    'Renk',
    dark.map(([x, z]) => [x, BACK - 0.6, z]),
    [0, 1, 0],
    MATT,
  )
  block(kit, [0, KNEE], [BACK - 4, BACK], [0, high(0, BACK)])
  block(kit, [KNEE, LONG], [BACK - 4, BACK], [0, high(LONG, BACK)])
  // Light along both slopes.
  const y = BACK + 1.2,
    line = [0.5, KNEE, LONG - 0.5].map((x) => [x, y, high(x, y) - 0.7])
  glowing(kit, line, 1.1, amber, [0, 0.7, -0.7])
  for (const [n, many] of [5, 4].entries())
    wash(
      kit,
      lamps,
      line[n].map((v, c) => v + [0, 9, -5][c]),
      line[n + 1].map((v, c) => v + [0, 9, -5][c]),
      many,
      0.026,
      amber,
    )
}
// A brass ring on its plate.
function pull(kit, x, z) {
  kit.at([x, FRONT + 1.3, z], OUT, () => {
    kit.prism('Renk', circle(1.7, 18), [0, 0.35], BRASS, { gloss: 0.12, backs: false })
    kit.prism('Renk', circle(0.6, 12), [0.35, 1.1], BRASS, { gloss: 0.16, backs: false })
    kit.tube(
      'Renk',
      circle(1.9, 20).map(([a, b]) => [a, b - 1.9, 0.9]),
      0.28,
      BRASS,
      { closed: true, around: 7, gloss: 0.16 },
    )
  })
}
// The cupboard: six doors with raised panels over a dark foot. Light falls on the floor below it and
// from the edge of its top on the doors.
function cupboard(kit, lamps) {
  const [z0, z1] = [9, TOP - 4],
    doors = 6,
    post = 4.6,
    wide = (LONG - (doors + 1) * post) / doors,
    fine = { cell: 9 },
    strip = (y, z) =>
      glowing(
        kit,
        [
          [0.5, y, z],
          [LONG - 0.5, y, z],
        ],
        1.2,
        amber,
        [0, 0, -1],
      )
  kit.box('Renk', [0, LONG], [BACK, FRONT - 7], [0, z0], [14, 9, 6], { shade: false, cell: 20 })
  wood(kit, [0, LONG], [BACK, FRONT], [z0, z1], OLD, fine)
  block(kit, [0, LONG], [BACK, FRONT], [z0, TOP - 5])
  wood(kit, [0, LONG], [BACK, FRONT + 1], [z0, z0 + 3], WORN, { ...fine, soft: 0.8 })
  // The top is worn round at its edge, a small moulding carries it.
  wood(kit, [0, LONG], [BACK, FRONT + 1.4], [z1 - 1.6, z1], WORN, { ...fine, soft: 0.7 })
  wood(kit, [0, LONG], [BACK, FRONT + 3.4], [z1, TOP], WORN, { ...fine, soft: 1.1 })
  strip(FRONT - 3.4, z0 - 0.05)
  wash(kit, lamps, [0, FRONT - 1, 4], [LONG, FRONT - 1, 4], 8, 0.045, amber)
  strip(FRONT + 2.4, z1 - 0.05)
  wash(kit, lamps, [0, FRONT + 6, z1 - 5], [LONG, FRONT + 6, z1 - 5], 9, 0.03, amber)
  for (let k = 0; k < doors; k++) {
    const a = post + k * (wide + post),
      b = a + wide,
      [lo, hi] = [z0 + 6, z1 - 4.6],
      stile = 5
    // The dark joint around the door, its frame, the panel sunk into it.
    kit.box('Renk', [a - 0.4, b + 0.4], [FRONT, FRONT + 0.1], [lo - 0.4, hi + 0.4], [9, 5, 3], {
      shade: false,
      skip: '-y',
    })
    for (const x of [a, b - stile])
      wood(kit, [x, x + stile], [FRONT, FRONT + 1.3], [lo, hi], WORN, {
        ...fine,
        grain: 'z',
        offset: [k * 0.21, x * 0.01],
      })
    for (const z of [lo, hi - stile])
      wood(kit, [a + stile, b - stile], [FRONT, FRONT + 1.3], [z, z + stile], WORN, {
        ...fine,
        offset: [k * 0.3, z * 0.01],
      })
    wood(kit, [a + stile, b - stile], [FRONT, FRONT + 0.3], [lo + stile, hi - stile], SMOKED, {
      ...fine,
      grain: 'z',
    })
    wood(
      kit,
      [a + stile + 1.6, b - stile - 1.6],
      [FRONT, FRONT + 1.2],
      [lo + stile + 1.6, hi - stile - 1.6],
      OLD,
      { ...fine, grain: 'z', soft: 1.1, offset: [k * 0.4, 0.3] },
    )
    // Doors open in pairs: hinges of black iron outside, a ring of brass in the middle.
    const left = k % 2 === 0
    for (const z of [lo + 6, hi - 9])
      kit.box(
        'Renk',
        left ? [a - 1.6, a + 4.2] : [b - 4.2, b + 1.6],
        [FRONT + 1.3, FRONT + 1.6],
        [z, z + 3],
        IRON,
        slim,
      )
    pull(kit, left ? b - stile / 2 : a + stile / 2, (lo + hi) / 2 + 6)
  }
}
// Two planks with a grown edge on iron brackets, light hidden behind them. Both end in the slope.
function shelves(kit, lamps) {
  for (const [n, z] of SHELVES.entries()) {
    const r = random(7 + n),
      deep = BACK + 20,
      under = z - THICK,
      end = Math.min(LONG, reach(under)),
      count = Math.round(end / 4),
      edge = Array.from({ length: count + 1 }, (_, k) => [
        end - (end * k) / count,
        deep + 0.7 * Math.sin(k * 0.7 + n * 2) + 0.6 * r(),
      ])
    kit.prism('Meşe', [[0, BACK], [end, BACK], ...edge], [under, z], WORN, { gloss: 0.015 })
    block(kit, [0, end], [BACK, deep], [under, z])
    for (const x of STAYS.filter((at) => at < end - 8)) {
      kit.box('Renk', [x - 1.3, x + 1.3], [BACK, BACK + 0.7], [under - 17, under], IRON, slim)
      kit.box('Renk', [x - 1.3, x + 1.3], [BACK, BACK + 18], [under - 0.7, under], IRON, slim)
      kit.tube(
        'Renk',
        Array.from({ length: 8 }, (_, k) => {
          const q = (k / 7) * (Math.PI / 2)
          return [x, BACK + 0.8 + 14.4 * (1 - Math.cos(q)), under - 15.4 + 14.4 * Math.sin(q)]
        }),
        0.65,
        IRON,
        { around: 8, gloss: 0.05 },
      )
      kit.at([x, BACK + 0.7, under - 14.6], OUT, () =>
        kit.prism('Renk', circle(0.7, 10), [0, 0.4], BRASS, { gloss: 0.1, backs: false }),
      )
    }
    const line = (y, h, up) =>
      glowing(
        kit,
        [
          [0.5, y, h],
          [end - 1, y, h],
        ],
        1.2,
        amber,
        up,
      )
    line(BACK + 1.4, under - 0.1, [0, 0, -1])
    // A second one behind the front edge lights labels and glasses.
    line(deep - 2.4, under - 0.1, [0, 0, -1])
    if (n) line(BACK + 1.4, z + 0.1, [0, 0, 1])
    const many = Math.round(end / 24)
    wash(kit, lamps, [0, BACK + 9, under - 3], [end, BACK + 9, under - 3], many, 0.028, amber)
    wash(kit, lamps, [0, deep + 4, under - 8], [end, deep + 4, under - 8], many, 0.022, amber)
  }
}

const PALE = paint(248, 184, 78),
  HONEY = paint(236, 138, 38),
  DEEP = paint(176, 74, 24),
  BLACK = { label: NIGHT, ink: BRASS, band: BRASS }
const UPPER = [
    { liquid: HONEY, words: ['MALT', '12'] },
    { liquid: DEEP, square: 7, r: 3.9, h: 25.6, body: 18, words: ['BOURBON', '7'], ...BLACK },
    { liquid: PALE, r: 3.4, h: 29.4, body: 18, words: ['HIGHLAND', '16'], cap: OXBLOOD },
    { liquid: HONEY, r: 4.3, h: 23.6, body: 14, words: ['CASK', '21'] },
    { liquid: DEEP, r: 3.6, h: 29, body: 18, words: ['SHERRY', '18'], label: OXBLOOD, ink: CREAM },
    { liquid: HONEY, words: ['ISLAY', '10'], label: MOSS, ink: CREAM, cap: NIGHT },
    { liquid: PALE, square: 5, r: 3.7, h: 27.4, body: 19, words: ['RYE', '100'], level: 0.62 },
    { liquid: DEEP, r: 4.2, h: 25, body: 15, square: 3, words: ['RESERVE', '25'], ...BLACK },
    { liquid: HONEY, r: 3.5, h: 28.4, body: 17, words: ['LOWLAND', '8'], cap: OXBLOOD },
    { liquid: PALE, words: ['GRAIN', '30'], label: NIGHT, ink: CREAM, cap: BRASS, h: 27 },
  ],
  LOWER = [
    { liquid: HONEY, r: 3.6, h: 28.6, body: 18, words: ['DAG EVI', '61'], ...BLACK, cap: NIGHT },
    { liquid: PALE, r: 3.8, h: 27, body: 17, words: ['SPEYSIDE', '15'], level: 0.55 },
    { liquid: DEEP, r: 4.4, h: 23.4, body: 13.4, words: ['OAK', '14'], cap: OXBLOOD },
    {
      liquid: HONEY,
      square: 7,
      r: 3.8,
      h: 25,
      body: 17.6,
      words: ['BARREL', '9'],
      label: MOSS,
      ink: CREAM,
    },
    { liquid: DEEP, r: 3.7, h: 28, body: 17, words: ['PEAT', '20'] },
    { liquid: PALE, r: 4.2, h: 24, body: 14, words: ['HARVEST', '12'], ...BLACK, level: 0.66 },
    { liquid: HONEY, r: 3.5, h: 27, body: 17, words: ['COAST', '11'], label: OXBLOOD, ink: CREAM },
  ]
// Where they stand: in groups between the brackets, glasses in the middle and at the low end.
const ROWS = [
  [UPPER, [9, 20.6, 32.2, 43.8, 55.4, 67, 84.4, 96, 107.6, 119.2], [135, 145, 155], []],
  [LOWER, [26, 37.6, 49.2, 60.8, 151, 162.6, 174.2], [87, 96, 105, 189], [115, 122.6, 130.2]],
]
export function bar(kit, lamps) {
  facingWall(kit, 'front', [CORNER_X[1], CORNER_Y[1]], () => {
    boards(kit, lamps)
    cupboard(kit, lamps)
    shelves(kit, lamps)
    const y = BACK + 10.6
    for (const [n, [row, bottles, tumblers, nosings]] of ROWS.entries()) {
      const z = SHELVES[1 - n]
      row.forEach((one, k) => bottle(kit, [bottles[k], y, z], { ...one, turn: ((k * 37) % 13) - 6 }))
      tumblers.forEach((x, k) => tumbler(kit, [x, y + (k % 2 ? -3 : 2.4), z]))
      nosings.forEach((x, k) => nosing(kit, [x, y + (k % 2 ? -3 : 2.4), z]))
    }
  })
  for (const x of [80, 180]) lamps.push({ at: [x, 616, FLOOR + 150], tone: tone(LIGHT), power: 0.05 })
}
