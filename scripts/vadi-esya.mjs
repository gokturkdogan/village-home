// What stands along the road from the crossing at İnce around the valley, after the photos: the wall
// of the terrace with its pavilion, the pillar with the animal, small graves, fences of branches, and
// what people left at the edge. The yard at the end has its own file, scripts/vadi-avlu.mjs. Their
// places stand in src/vadi.ts.
import { mix, paint } from './avlu-sekil.mjs'
import { crown, plant, stick, under } from './ince-esya.mjs'
import { BOARD, GREY, PALE, blocks, cover, strip } from './ince-ortak.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { clamp, dye, shade } from './koy-sekil.mjs'
import { YARD } from './vadi-avlu.mjs'
import { menfez } from './vadi-dere.mjs'
import { curtain, heap, THINGS as SLOPE } from './yamac-esya.mjs'
import { CONCRETE, slab } from './yamac-ortak.mjs'

const BARK = paint(138, 118, 98),
  PLANK = paint(150, 124, 100),
  MARBLE = paint(226, 222, 212),
  DRY = [168, 140, 98],
  LEAF = [128, 148, 88],
  low = (g, U, V) => Math.min(...[-1, 0, 1].flatMap((a) => [-1, 1].map((b) => g(a * U, b * V)))) - 24

// A thin skin on the land: earth that slid down, a cloth. Its edge dips into the ground.
function skinOn(k, [U, V], lift, tint, { ring = 8, around = 22, rough = 0.25 } = {}) {
  const g = under(k),
    wave = Array.from({ length: around }, () => 1 - rough * k.rand()),
    at = (i, n) => {
      const r = i / ring,
        q = (n / around) * 2 * Math.PI,
        [u, v] = [U * r * Math.cos(q) * wave[n % around], V * r * Math.sin(q) * wave[n % around]]
      return [u, v, g(u, v) + (i === ring ? -8 : lift * (0.7 + 0.6 * k.rand()))]
    },
    net = Array.from({ length: ring + 1 }, (_, i) =>
      Array.from({ length: i ? around : 1 }, (_, n) => at(i, n)),
    )
  for (let i = 0; i < ring; i++)
    for (let n = 0; n < around; n++) {
      const m = (n + 1) % around,
        pts = i
          ? [net[i][n], net[i + 1][n], net[i + 1][m], net[i][m]]
          : [net[0][0], net[1][n], net[1][m]]
      k.face('Renk', pts, tint((i + 0.5) / ring), {
        out: [0, 0, 1],
        fade: 1,
        dim: 0.84 + 0.28 * k.rand(),
      })
    }
}

// A wooden pole nobody set up again leans out of the bushes.
const egik = (k, { high }) =>
  stick(k, [0, 0, under(k)(0, 0) - 30], [high * 0.52, 0, under(k)(0, 0) + high * 0.84], 9, BARK)
// A bent sheet of white metal thrown on the slope.
function sac(k, { half: [U, V] }) {
  const g = under(k),
    tint = dye('Köy sacı', paint(226, 230, 234)),
    row = (v, h) => [-U, 0, U].map((u, n) => [u, v, g(u, v) + h + (n === 1 ? 9 : 0)]),
    rows = [row(-V, 4), row(0, 26), row(V, 10)]
  for (let i = 1; i < 3; i++)
    for (let n = 1; n < 3; n++)
      k.face('Köy sacı', [rows[i - 1][n - 1], rows[i - 1][n], rows[i][n], rows[i][n - 1]], tint, {
        out: [0, 0, 1],
        grain: [1, 0, 0],
        fade: 1,
        dirt: 0.2,
      })
}
// Red earth came down in the rain, stones and roots lie in it.
function gocuk(k, { half: [U, V] }) {
  const g = under(k)
  skinOn(k, [U, V], 13, (r) => mix(paint(150, 92, 62), paint(118, 84, 60), r), { ring: 10, around: 30 })
  for (let n = 0; n < 60; n++) {
    const q = k.rand() * 6.3,
      r = Math.sqrt(k.rand()) * 0.86,
      [u, v, s] = [U * r * Math.cos(q), V * r * Math.sin(q), 4 + 11 * k.rand() ** 2]
    k.turn(
      'Renk',
      [u, v, g(u, v) + 8],
      [
        [s * 0.8, 0],
        [s, s * 0.5],
        [0, s],
      ],
      shade(k.rand() < 0.5 ? paint(148, 128, 108) : paint(150, 92, 62), 0.7 + 0.4 * k.rand()),
      { around: 5, fade: 1 },
    )
  }
}
// Broken concrete, stones and what the rain washed out of the bank.
function moloz(k, { half: [U, V] }) {
  const g = under(k)
  for (let n = 0; n < (U * V) / 130; n++) {
    const [u, v, s] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1), 4 + 15 * k.rand() ** 2.4],
      tint = [paint(214, 210, 204), paint(160, 150, 136), paint(120, 108, 96), paint(176, 104, 78)][
        Math.floor(k.rand() * 4)
      ]
    k.turn(
      'Köy sıvası',
      [u, v, g(u, v) - 2],
      [
        [s * 0.9, 0],
        [s * (0.8 + 0.3 * k.rand()), s * 0.5],
        [s * 0.5, s * 0.8],
        [0, s * 0.84],
      ],
      dye('Köy sıvası', shade(tint, 0.7 + 0.4 * k.rand())),
      { around: 5, fade: 1, oval: 0.7 + 0.6 * k.rand(), dirt: 0.5 },
    )
  }
  for (let n = 0; n < U / 14; n++) {
    const [u, v] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1)]
    k.tuft([u, v, g(u, v) - 4], 44, 24 + 16 * k.rand(), k.rand() < 0.5 ? CELLS.ot : CELLS.yaban, DRY, 2)
  }
}
// A hut on stilts above the tea, patched with whatever there was.
function kulube(k) {
  const g = under(k),
    FLOOR = 128,
    [U, V] = [92, 76],
    all = four(k, [-U, U, -V, V])
  for (const u of [-U + 8, U - 8])
    for (const v of [-V + 8, V - 8])
      stick(k, [u * 1.12, v * 1.12, g(u, v) - 20], [u, v, FLOOR + 150], 6, BARK)
  k.bar([-U, -V + 6, 20], [U, -V + 6, FLOOR - 10], 3, BARK, 'Renk')
  k.bar([U, V - 6, 20], [-U, V - 6, FLOOR - 10], 3, BARK, 'Renk')
  k.box(
    'Köy tahtası',
    [-U - 24, U + 24],
    [-V - 20, V + 20],
    [FLOOR - 9, FLOOR],
    dye('Köy tahtası', PLANK),
    {
      fade: 1,
    },
  )
  for (const [n, side] of Object.values(all).entries()) {
    for (let s = 0, j = 0; s < side.long - 2; s += 21, j++) {
      const pale = (j * 5 + n * 3) % 7 < 2,
        from = (j + n) % 5 === 2 ? 70 : 0
      strip(
        k,
        side,
        [s, Math.min(side.long, s + 20)],
        [FLOOR + from, FLOOR + 126 + 8 * k.rand()],
        2 + 2 * k.rand(),
        shade(pale ? paint(206, 206, 200) : paint(112, 88, 72), 0.72 + 0.4 * k.rand()),
        'Köy tahtası',
        { dirt: 0.4 },
      )
    }
    k.slat(side, [0, side.long], [FLOOR, FLOOR + 120], [-4, -2], paint(32, 28, 26), 'Renk', { fade: 1 })
  }
  cover(k, false, [-U - 26, U + 26], [-V - 24, V + 24], FLOOR + 132, 0.16, {
    tint: paint(104, 96, 92),
    hip: false,
    across: false,
    gutter: undefined,
  })
  // Steps lead up on the side away from the road.
  for (let n = 1; n < 6; n++)
    k.bar([-30, -V - 34 + 5 * n, n * 21], [30, -V - 34 + 5 * n, n * 21], [2, 2.6], BARK, 'Renk')
  for (const u of [-30, 30]) k.bar([u, -V - 36, -20], [u, -V - 8, FLOOR], 2.8, BARK, 'Renk')
}
// Cut grass, thrown on a heap to dry.
function ot(k, { half: [U, V] }) {
  const g = under(k),
    tint = paint(188, 158, 122)
  heap(k, [U * 0.8, V * 0.8], 42, () => shade(tint, 0.66 + 0.3 * k.rand()), { rough: 0.3 })
  for (let n = 0; n < 90; n++) {
    const q = k.rand() * 6.3,
      r = Math.sqrt(k.rand()),
      [u, v] = [U * 0.74 * r * Math.cos(q), V * 0.74 * r * Math.sin(q)],
      w = g(u, v) + 42 * (1 - r * r) + 3,
      a = k.rand() * 6.3,
      long = 16 + 26 * k.rand()
    k.bar(
      [u, v, w],
      [u + long * Math.cos(a), v + long * Math.sin(a), w + 16 * (k.rand() - 0.5)],
      0.7,
      shade(tint, 0.7 + 0.5 * k.rand()),
      'Renk',
      { fade: 1 },
    )
  }
}
// Mandarins or lemons: a low round crown full of fruit, some of it already on the ground.
function meyve(k, { half: [U], high, paint: colour }) {
  const g = under(k),
    tint = paint((colour >> 16) & 255, (colour >> 8) & 255, colour & 255),
    wide = high * 0.4,
    foot = high * 0.2,
    ball = (at, r) =>
      k.turn(
        'Renk',
        at,
        [
          [0, -r],
          [r, -r * 0.3],
          [r * 0.9, r * 0.5],
          [0, r],
        ],
        shade(tint, 0.85 + 0.25 * k.rand()),
        { around: 5, fade: 1 },
      )
  plant(k, crown(Math.round(high) % 19, high, wide, foot, 88, 16), k.rand() * 6, [0.72, 0.86, 0.5])
  for (let n = 0; n < high / 4; n++) {
    const q = k.rand() * 6.3,
      t = k.rand() ** 0.8,
      r =
        wide *
        (0.62 + 0.52 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.8 * t))) *
        (0.82 + 0.2 * k.rand()),
      [x, y] = [r * Math.cos(q), r * Math.sin(q)],
      // Nobody runs his head against them.
      low = Math.max(foot + high * 0.05, g(x, y) + 182),
      at = [x, y, low + (high * 0.89 - low) * t]
    ball(at, 4.4 + 1.2 * k.rand())
    // Some hang in bunches.
    if (k.rand() < 0.3) ball([at[0] + 8, at[1] + 3, at[2] - 5], 4.6)
  }
  for (let n = 0; n < 9; n++) {
    const q = k.rand() * 6.3,
      r = U + wide * 0.7 * k.rand(),
      [u, v] = [r * Math.cos(q), r * Math.sin(q)]
    ball([u, v, g(u, v) + 4], 4.6)
  }
}
// Old steps of stone lead up between the trees.
function merdiven(k, { half: [U, V] }) {
  const g = under(k),
    tint = paint(112, 110, 96)
  for (let n = 0; n < 6; n++) {
    const [a, b] = [-U + (2 * U * n) / 6, U],
      w = Math.max(g(a, 0), g(-U, 0) + n * 20) + 6
    k.box(
      'Kuru taş',
      [a, b],
      [-V, V],
      [g(a, 0) - 40, w],
      dye('Kuru taş', shade(tint, 0.84 + 0.2 * k.rand())),
      { skip: 'e', fade: 1, grain: 'v', dirt: 0.8 },
    )
    for (let j = 0; j < 4; j++)
      k.tuft([a + 8, V * (2 * k.rand() - 1), w - 4], 40, 20 + 14 * k.rand(), CELLS.ot, LEAF, 2)
  }
}
// A grave behind a balustrade of white stone with balls on its posts.
function beyazMezar(k, { half: [U, V] }) {
  const g = under(k),
    foot = low(g, U, V),
    top = Math.max(g(-U, 0), g(U, 0), g(0, -V)) + 16,
    white = dye('Köy sıvası', MARBLE),
    box = (a, b, c, tint = white) =>
      k.box('Köy sıvası', a, b, c, tint, { skip: 'e', fade: 1, dirt: 0.15 }),
    sides = four(k, [-U + 12, U - 12, -V + 12, V - 12])
  box([-U, U], [-V, V], [foot, top], dye('Köy sıvası', shade(MARBLE, 0.9)))
  for (const side of Object.values(sides)) {
    const n = Math.round(side.long / 96)
    for (let j = 0; j <= n; j++) {
      const [u, v] = side.at((side.long * j) / n, 0, 0)
      box([u - 8, u + 8], [v - 8, v + 8], [top, top + 74])
      k.turn(
        'Köy sıvası',
        [u, v, top + 74],
        [
          [5, 0],
          [9, 5],
          [9.5, 10],
          [6, 16],
          [0, 18],
        ],
        white,
        { around: 9, fade: 1 },
      )
    }
    k.slat(side, [0, side.long], [top + 56, top + 66], [-6, 6], white, 'Köy sıvası', { fade: 1 })
    k.slat(side, [0, side.long], [top, top + 8], [-6, 6], white, 'Köy sıvası', { fade: 1 })
    for (let s = 14; s < side.long - 8; s += 16) {
      const [u, v] = side.at(s, 0, 0)
      k.turn(
        'Köy sıvası',
        [u, v, top + 8],
        [
          [3, 0],
          [4.6, 16],
          [2.6, 32],
          [3.6, 48],
        ],
        white,
        { around: 6, fade: 1 },
      )
    }
  }
  // The tomb: two steps, a lid and a stone with a round top, no name on it here.
  box([-96, 96], [-52, 52], [top, top + 34])
  box([-82, 82], [-40, 40], [top + 34, top + 52], dye('Köy sıvası', shade(MARBLE, 0.94)))
  const ring = Array.from({ length: 11 }, (_, j) => {
      const q = (j / 10) * Math.PI
      return [34 * Math.cos(q), top + 132 + 24 * Math.sin(q)]
    }),
    shape = [[34, top + 34], ...ring, [-34, top + 34]]
  for (const s of [-1, 1])
    k.face(
      'Köy sıvası',
      shape.map(([v, w]) => [-92 + s * 6, v, w]),
      white,
      { out: [s, 0, 0], fade: 1 },
    )
  shape.forEach(([v, w], j) => {
    const [b, m] = shape[(j + 1) % shape.length]
    k.face(
      'Köy sıvası',
      [
        [-98, v, w],
        [-98, b, m],
        [-86, b, m],
        [-86, v, w],
      ],
      white,
      { out: [0, v + b, w + m - 2 * top - 200], fade: 1 },
    )
  })
}
// The wall of the terrace: white and grey blocks under a cap of concrete, moss at its foot, posts of
// steel with a wooden rail on top.
function teras(k, { half: [U, V], top }) {
  const g = under(k),
    foot = low(g, U, V),
    w = top - k.z,
    sides = four(k, [-U, U, -V, V])
  for (const [name, side] of Object.entries(sides)) {
    if (name !== 'front') {
      blocks(k, false, side, [0, side.long], [foot, w - 16], paint(188, 190, 186))
      continue
    }
    // Some blocks are white, others grey, and the mortar between them is dark.
    strip(k, side, [0, side.long], [foot, w - 16], 0, paint(112, 110, 104))
    for (let row = 0, h = w - 17; h - 19 > foot + 10; row++, h -= 20)
      for (let c = row % 2 ? -20 : 0; c < side.long; c += 40.4) {
        const [a, b] = [Math.max(0, c), Math.min(side.long, c + 38.6)],
          t = k.rand(),
          // Earth splashes up at the foot, rain runs down from the cap.
          old = Math.max(0, 1 - (h - foot - 20) / 90) * 0.5 + (row < 2 ? 0.16 : 0)
        if (b - a < 4) continue
        k.face(
          'Köy sıvası',
          [
            side.at(a, h - 18.4, 1.4),
            side.at(b, h - 18.4, 1.4),
            side.at(b, h, 1.4),
            side.at(a, h, 1.4),
          ],
          dye(
            'Köy sıvası',
            mix(
              t < 0.45 ? paint(226, 228, 226) : t < 0.8 ? paint(192, 194, 192) : paint(166, 166, 162),
              paint(132, 112, 88),
              old * (0.6 + 0.6 * k.rand()),
            ),
          ),
          { out: side.n, grain: side.way, fade: 1, dirt: 0.2 + 0.4 * k.rand() },
        )
      }
  }
  slab(k, [-U, U, -V - 4, V + 8], [w - 16, w], shade(CONCRETE, 1.06), 0.4)
  const f = sides.front
  // Water ran down from the joints and the cap.
  for (let n = 0; n < 9; n++) {
    const s = 2 * U * k.rand(),
      a = w - 18 - 20 * k.rand()
    k.face(
      'Renk',
      [f.at(s, a, 0.8), f.at(s + 8 + 10 * k.rand(), a, 0.8), f.at(s + 5, a - 60 - 90 * k.rand(), 0.8)],
      paint(146, 146, 138),
      { out: f.n, fade: 1 },
    )
  }
  for (let n = 0; n < 14; n++) {
    const s = U * (2 * k.rand() - 1)
    curtain(
      k,
      [s, V + 5, g(s, V) + 2 + 14 * k.rand() ** 2],
      [0, 1],
      46 + 26 * k.rand(),
      38 + 26 * k.rand(),
      k.rand() < 0.5 ? CELLS.sarmaşık : CELLS.eğrelti,
      shade(k.rand() < 0.4 ? DRY : LEAF, 0.7 + 0.4 * k.rand()),
    )
  }
  const iron = paint(150, 154, 158)
  for (const u of [-U * 0.5, U * 0.5]) k.bar([u, V - 20, w], [u, V - 20, w + 98], 2.4, iron, 'Renk')
  for (const h of [50, 94])
    k.bar([-U, V - 20, w + h], [U, V - 20, w + h], [2.2, 5], shade(PLANK, h > 60 ? 1.15 : 0.95), 'Renk')
}
// The pavilion on its corner: round posts, braces, rafters under corrugated metal, a flag.
function cardak(k, { half: [U, V] }) {
  const WOOD = paint(128, 96, 74),
    EAVE = 232,
    [X, Y] = [U - 18, V - 18],
    posts = [-X, X].flatMap((u) => [-Y, Y].map((v) => [u, v]))
  slab(k, [-U, U, -V, V], [-60, 16], CONCRETE, 0.4)
  for (const [u, v] of posts) {
    stick(k, [u, v, 10], [u, v, EAVE], 7, shade(WOOD, 1.1))
    for (const [du, dv] of [
      [-Math.sign(u), 0],
      [0, -Math.sign(v)],
    ])
      k.bar([u, v, EAVE - 62], [u + du * 58, v + dv * 58, EAVE - 6], 3.4, WOOD, 'Renk', { fade: 1 })
  }
  for (const v of [-Y, Y])
    k.bar([-X - 24, v, EAVE], [X + 24, v, EAVE], [5, 7], WOOD, 'Renk', { fade: 1 })
  for (const u of [-X, 0, X])
    k.bar([u, -Y - 20, EAVE + 8], [u, Y + 20, EAVE + 8], [5, 6], WOOD, 'Renk', { fade: 1 })
  // Rafters run up to the ridge, one sees them from the road below.
  const RISE = 58,
    TOP = EAVE + RISE
  for (let v = -Y - 40; v <= Y + 41; v += (2 * Y + 80) / 7)
    for (const s of [-1, 1])
      k.bar([s * (X + 50), v, EAVE + 6], [0, v, TOP - 8], [3, 5], shade(WOOD, 0.86), 'Renk', {
        fade: 1,
      })
  k.bar([0, -Y - 40, TOP - 14], [0, Y + 40, TOP - 14], [5, 7], WOOD, 'Renk', { fade: 1 })
  for (const v of [-Y * 0.5, Y * 0.5])
    k.bar([0, v, EAVE + 8], [0, v, TOP - 14], 4, WOOD, 'Renk', { fade: 1 })
  cover(k, false, [-X - 60, X + 60], [-Y - 54, Y + 54], EAVE + 10, RISE / (X + 60), {
    tint: paint(112, 104, 98),
    hip: false,
    across: true,
    gutter: undefined,
    wood: paint(112, 92, 78),
    thick: 7,
  })
  // Rails on the open sides, a sheet of metal against the wind, a bench and a table.
  const rails = (p, q) => {
    for (const w of [62, 104])
      k.bar([...p, w], [...q, w], [2.4, 6], shade(PALE, 0.82), 'Renk', { fade: 1 })
  }
  rails([-X, Y], [X, Y])
  rails([-X, -Y], [-X, Y])
  const side = k.side([-X, -Y], [-X, Y], [-1, 0])
  strip(k, side, [0, 78], [112, EAVE - 8], 3, paint(206, 212, 216), 'Köy sacı')
  k.slat(
    side,
    [0, side.long],
    [16, 58],
    [-3, 0],
    dye('Köy tahtası', paint(206, 170, 118)),
    'Köy tahtası',
    {
      fade: 1,
    },
  )
  k.box('Köy tahtası', [X - 60, X - 18], [-Y + 10, Y - 10], [56, 62], dye('Köy tahtası', PLANK), {
    fade: 1,
  })
  k.box('Köy tahtası', [-60, 30], [-50, 50], [84, 90], dye('Köy tahtası', PLANK), { fade: 1 })
  for (const u of [-50, 20]) for (const v of [-40, 40]) k.bar([u, v, 16], [u, v, 84], 3, WOOD, 'Renk')
  flag(k, k.side([-X - 8, -Y], [-X - 8, Y], [-1, 0]), [2 * Y - 102, 2 * Y - 42], [112, EAVE - 14])
}
// Red cloth with crescent and star, hung upright.
function flag(k, side, [s0, s1], [w0, w1]) {
  const red = paint(206, 24, 34),
    white = paint(240, 238, 236),
    wide = s1 - s0,
    at = (s, w, o) => side.at(s, w, o + 5 * Math.sin(((s - s0) / wide) * 5)),
    n = 5
  for (let j = 0; j < n; j++) {
    const [a, b] = [s0 + (wide * j) / n, s0 + (wide * (j + 1)) / n]
    for (const s of [1, -1])
      k.face(
        'Renk',
        [at(a, w0, s * 0.4), at(b, w0, s * 0.4), at(b, w1, s * 0.4), at(a, w1, s * 0.4)],
        red,
        {
          out: side.n.map((v) => v * s),
          fade: 1,
          dim: 0.9 + 0.16 * (j % 2),
        },
      )
  }
  const mid = [(s0 + s1) / 2, w1 - (w1 - w0) * 0.38],
    r = wide * 0.25,
    ring = Array.from({ length: 17 }, (_, j) => 0.55 + (j / 16) * (2 * Math.PI - 1.1)),
    outer = (q) => [mid[0] + r * Math.sin(q), mid[1] + r * Math.cos(q)],
    inner = (q) => [mid[0] + r * 0.8 * Math.sin(q), mid[1] + r * 0.22 + r * 0.8 * Math.cos(q)]
  for (let j = 1; j < ring.length; j++) {
    const [a, b] = [ring[j - 1], ring[j]].map((q) => q)
    k.face(
      'Renk',
      [outer(a), outer(b), inner(b), inner(a)].map(([s, w]) => at(s, w, 1.4)),
      white,
      { out: side.n, fade: 1 },
    )
  }
  const star = Array.from({ length: 10 }, (_, j) => {
    const q = (j / 10) * 2 * Math.PI,
      d = r * (j % 2 ? 0.16 : 0.4)
    return [mid[0] + d * Math.sin(q), mid[1] + r * 0.72 + d * Math.cos(q)]
  })
  for (let j = 0; j < 10; j += 2)
    k.face(
      'Renk',
      [[mid[0], mid[1] + r * 0.72], star[(j + 9) % 10], star[j], star[j + 1]].map(([s, w]) =>
        at(s, w, 1.4),
      ),
      white,
      { out: side.n, fade: 1 },
    )
}
// The pillar of a gate that was never hung. An animal of brown clay sits on it and looks down the road.
function heykelli(k) {
  const g = under(k)(0, 0),
    TOP = g + 176,
    CLAY = paint(104, 78, 66)
  k.box(
    'Köy sıvası',
    [-32, 32],
    [-32, 32],
    [g - 60, g + 40],
    dye('Köy sıvası', shade(CONCRETE, 0.86)),
    {
      skip: 'e',
      fade: 1,
      dirt: 0.7,
    },
  )
  k.box('Köy sıvası', [-24, 24], [-24, 24], [g + 40, TOP], dye('Köy sıvası', CONCRETE), {
    skip: 'e',
    fade: 1,
    dirt: (p) => clamp(0.8 - (p[2] - g) / 260, 0.15, 0.8),
  })
  k.box('Köy sıvası', [-28, 28], [-28, 28], [TOP, TOP + 6], dye('Köy sıvası', shade(CONCRETE, 0.8)), {
    fade: 1,
  })
  // Haunches, chest, head, ears and paws, all of them round and rough.
  const lump = (at, rings, axis, around = 9) =>
    k.turn('Renk', at, rings, () => shade(CLAY, 0.72 + 0.5 * k.rand()), { axis, around, fade: 1 })
  lump(
    [6, 0, TOP + 6],
    [
      [17, 0],
      [20, 10],
      [18, 24],
      [13, 38],
      [8, 46],
      [0, 50],
    ],
    [0, 0, 1],
  )
  lump(
    [-6, 0, TOP + 42],
    [
      [0, -12],
      [9, -8],
      [12, 0],
      [11, 8],
      [7, 16],
      [5, 22],
      [0, 24],
    ],
    [-0.94, 0, 0.34],
  )
  for (const s of [-1, 1]) {
    lump(
      [2, s * 8, TOP + 52],
      [
        [4, 0],
        [3, 6],
        [0, 11],
      ],
      [0, s * 0.3, 0.95],
      5,
    )
    lump(
      [-11, s * 9, TOP + 6],
      [
        [6, 0],
        [5, 14],
        [6, 30],
        [0, 34],
      ],
      [0.2, 0, 0.98],
      6,
    )
  }
}
// Dark blocks hold the tea beside the drive. Toward the road the courses end one after the other.
function basamakli(k, { half: [U, V] }) {
  const g = under(k),
    foot = low(g, U, V),
    base = g(-U, 0),
    sides = four(k, [-U, U, -V, V]),
    step = (u) => base + Math.min(236, 76 + 20 * Math.floor((u + U) / 46)),
    DARK2 = paint(104, 106, 104)
  for (const [name, side] of Object.entries(sides)) {
    const of = (s) => side.at(s, 0, 0)[0]
    if (name === 'left' || name === 'right') {
      blocks(k, false, side, [0, side.long], [foot, step(name === 'left' ? -U : U - 1)], DARK2, {
        dirt: 0.8,
      })
      continue
    }
    for (let u = -U; u < U - 1; u += 46) {
      const to = Math.min(U, u + 46),
        [a, b] = name === 'front' ? [u + U, to + U] : [U - to, U - u]
      blocks(k, false, side, [a, b], [foot, step((of(a) + of(b)) / 2)], DARK2, { dirt: 0.8 })
    }
  }
  for (let u = -U; u < U - 1; u += 46) {
    const to = Math.min(U, u + 46),
      w = step(u + 2)
    k.box('Köy sıvası', [u, to], [-V, V], [w - 20, w + 1], dye('Köy sıvası', shade(DARK2, 1.15)), {
      skip: 'cde',
      fade: 1,
      dirt: 0.8,
    })
  }
}
const headstone = (k, [u, v, w], [wide, thick, high], tint = MARBLE) =>
  k.box(
    'Köy sıvası',
    [u - wide / 2, u + wide / 2],
    [v - thick / 2, v + thick / 2],
    [w, w + high],
    dye('Köy sıvası', tint),
    {
      skip: 'e',
      fade: 1,
      dirt: 0.25,
    },
  )
// Two graves side by side in a low frame of concrete, each with a white stone.
function ikiz(k, { half: [U, V] }) {
  const g = under(k),
    foot = low(g, U, V),
    top = Math.max(g(-U, 0), g(U, 0)) + 46,
    wall = dye('Köy sıvası', paint(120, 118, 112)),
    edge = (a, b) => k.box('Köy sıvası', a, b, [foot, top], wall, { skip: 'e', fade: 1, dirt: 0.8 })
  edge([-U, U], [-V, -V + 14])
  edge([-U, U], [V - 14, V])
  edge([-U, -U + 14], [-V + 14, V - 14])
  edge([U - 14, U], [-V + 14, V - 14])
  k.box('Renk', [-U + 13, U - 13], [-V + 13, V - 13], [foot, top - 12], paint(92, 86, 54), {
    skip: 'e',
    fade: 1,
  })
  for (const u of [-U * 0.56, U * 0.56]) {
    headstone(k, [u, -V + 46, top - 14], [46, 9, 62])
    headstone(k, [u, V - 46, top - 14], [30, 8, 34])
    for (let n = 0; n < 7; n++)
      k.tuft(
        [u + 50 * (k.rand() - 0.5), 120 * (k.rand() - 0.5), top - 14],
        40,
        24 + 18 * k.rand(),
        CELLS.ot,
        LEAF,
        2,
      )
  }
}
// A small grave behind a painted fence of pickets.
function citli(k, { half: [U, V], paint: colour }) {
  const g = under(k),
    tint = paint((colour >> 16) & 255, (colour >> 8) & 255, colour & 255)
  for (const side of Object.values(four(k, [-U, U, -V, V]))) {
    const at = (s, h) => {
      const [u, v] = side.at(s, 0, 0)
      return [u, v, g(u, v) + h]
    }
    for (let s = 0; s <= side.long + 1; s += side.long / Math.round(side.long / 17)) {
      const big = s < 1 || s > side.long - 1
      k.bar(at(s, -14), at(s, big ? 96 : 78 + 5 * k.rand()), big ? 3.4 : [1.2, 3.2], tint, 'Renk', {
        fade: 1,
      })
    }
    for (const h of [24, 62])
      k.bar(at(0, h), at(side.long, h), [1.4, 2.6], shade(tint, 0.86), 'Renk', { fade: 1 })
  }
  const w = g(0, 0)
  headstone(k, [-U + 24, 0, w - 10], [9, 44, 76])
  headstone(k, [U - 26, 0, w - 10], [8, 30, 42])
  for (let n = 0; n < 9; n++)
    k.tuft(
      [(U - 30) * (2 * k.rand() - 1), (V - 22) * (2 * k.rand() - 1), w - 4],
      46,
      30 + 22 * k.rand(),
      k.rand() < 0.4 ? CELLS.çiçek : CELLS.ot,
      k.rand() < 0.4 ? [224, 160, 170] : LEAF,
      2,
    )
}
// A pole of concrete whose arm broke and hangs down.
function kirik(k) {
  const g = under(k)(0, 0),
    tint = paint(104, 98, 92)
  k.turn(
    'Renk',
    [0, 0, g - 30],
    [
      [13, 0],
      [10, 410],
      [0, 412],
    ],
    tint,
    { around: 8, fade: 1 },
  )
  k.bar([-10, 0, g + 350], [74, 0, g + 362], [4, 5], tint, 'Renk', { fade: 1 })
  k.bar([-12, 0, g + 352], [-46, 6, g + 288], [4, 5], shade(tint, 0.9), 'Renk', { fade: 1 })
  for (const u of [30, 66])
    k.turn(
      'Renk',
      [u, 0, g + 364],
      [
        [3, 0],
        [4, 6],
        [2, 13],
        [0, 14],
      ],
      paint(112, 74, 52),
      { around: 6 },
    )
}
// Sticks in a row: last summer the beans climbed on them.
function sirik(k, { half: [U, V] }) {
  const g = under(k)
  let last
  for (let u = -U; u <= U; u += 34 + 16 * k.rand()) {
    const v = (k.rand() - 0.5) * V,
      high = 96 + 78 * k.rand(),
      top = [u + 22 * (k.rand() - 0.5), v + 16 * (k.rand() - 0.5), g(u, v) + high]
    stick(k, [u, v, g(u, v) - 16], top, 1.7 + 1.5 * k.rand(), shade(BARK, 0.7 + 0.6 * k.rand()))
    if (last && k.rand() < 0.72) {
      const t = 0.5 + 0.4 * k.rand(),
        at = (p, q) => p.map((a, i) => a + (q[i] - a) * t)
      stick(k, at(last[0], last[1]), at([u, v, g(u, v)], top), 1.3, shade(BARK, 0.9))
    }
    last = [[u, v, g(u, v)], top]
  }
}
// The stump of a pole with a box of switches on it.
function kesik(k) {
  const g = under(k)(0, 0)
  stick(k, [0, 0, g - 30], [3, 2, g + 196], 10, shade(BARK, 1.05))
  k.box('Renk', [-15, 15], [-26, -9], [g + 112, g + 156], paint(168, 172, 174), { fade: 1 })
  k.box('Renk', [-11, 11], [-27, -26], [g + 118, g + 150], paint(140, 146, 150), { fade: 1 })
}
// Somebody hung an old red carpet over the bank.
function hali(k, { half: [U, V] }) {
  const g = under(k),
    n = 9,
    m = 6,
    at = (i, j) => {
      const u = -U * 0.74 + (1.48 * U * i) / n + 14 * (j / m),
        v = V - 6 - (V + 62) * (j / m),
        near = Math.max(g(u, v), g(u, v - 14))
      return [u, v, near + 9 + 7 * Math.sin(i * 1.9 + j) + (j === m ? 10 : 0)]
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      for (const s of [1, -1])
        k.face(
          'Renk',
          [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)].map(([a, b, c]) => [
            a,
            b,
            c + (s - 1) * 0.6,
          ]),
          shade(paint(124, 42, 50), (0.78 + 0.34 * ((i * 3 + j) % 4) * 0.33) * (s > 0 ? 1 : 0.6)),
          { out: [0, 0.6 * s, s], fade: 1 },
        )
}
// A fence of crooked branches: posts, a frame on top, thin rods between them.
function dalCit(k, { half: [U, V] }) {
  const g = under(k),
    p = (u, v, h) => [u, v, g(u, v) + h],
    wood = () => shade(paint(146, 122, 96), 0.72 + 0.5 * k.rand())
  let last
  for (let u = -U; u <= U + 1; u += (2 * U) / 6) {
    const high = 196 + 46 * k.rand(),
      v = 8 * (k.rand() - 0.5),
      top = p(u + 20 * (k.rand() - 0.5), v, high)
    stick(k, p(u, v, -24), top, 4.6 + 1.6 * k.rand(), wood())
    // A fork at the head of the post.
    stick(k, [top[0], top[1], top[2] - 30], [top[0] + 26, top[1] + 8, top[2] + 22], 2.6, wood())
    if (last) {
      stick(k, last, top, 3.6, wood())
      const t = 0.3 + 0.4 * k.rand()
      stick(k, p(last[0] + 12, 0, 96 + 20 * k.rand()), p(u - 10, 0, 104 + 30 * k.rand()), 2.4, wood())
      stick(k, p(last[0] + (u - last[0]) * t, 0, -10), p(u - 20 + 30 * k.rand(), 4, 176), 2.2, wood())
    }
    last = top
  }
  for (let u = -U + 10; u < U; u += 17 + 15 * k.rand()) {
    const v = (V - 8) * (2 * k.rand() - 1) * 0.5
    stick(
      k,
      p(u, v, -12),
      p(u + 26 * (k.rand() - 0.5), v * 0.4, 92 + 60 * k.rand()),
      1.2 + k.rand(),
      wood(),
    )
  }
  for (let n = 0; n < U / 16; n++) {
    const u = U * (2 * k.rand() - 1)
    k.tuft(
      p(u, 0, -4),
      64,
      40 + 34 * k.rand(),
      k.rand() < 0.5 ? CELLS.ot : CELLS.yaban,
      shade(DRY, 0.8 + 0.3 * k.rand()),
      2,
    )
  }
}
// Brushwood from the tea gardens, thrown behind a few stakes so it stays off the road.
function kazikli(k, thing) {
  const {
      half: [U, V],
    } = thing,
    g = under(k)
  SLOPE['dal yığını'](k, { half: [U * 0.94, V * 0.8] })
  for (const [u, high] of [
    [-U * 0.72, 120],
    [-U * 0.1, 138],
    [U * 0.52, 226],
    [U * 0.6, 172],
    [U * 0.7, 152],
    [U * 0.82, 126],
  ]) {
    const v = V * 0.84
    k.bar(
      [u, v, g(u, v) - 24],
      [u + 14 * (k.rand() - 0.5), v - 6, g(u, v) + high],
      [5, 3.4],
      shade(paint(176, 156, 130), 0.8 + 0.3 * k.rand()),
      'Köy tahtası',
      { fade: 1 },
    )
  }
  k.turn(
    'Renk',
    [-U * 0.3, -V * 0.2, g(-U * 0.3, 0) + 70],
    [
      [0, 0],
      [16, 4],
      [19, 14],
      [12, 24],
      [0, 27],
    ],
    paint(176, 196, 206),
    {
      around: 9,
      fade: 1,
    },
  )
}

// Laurels as in scripts/yamac-esya.mjs, with fewer and larger leaves: twenty of them stand here.
const defne = (k, { high }) =>
  plant(
    k,
    crown(
      Math.round(high) % 23,
      high,
      high * (high < 400 ? 0.36 : 0.3),
      high * 0.16,
      104,
      high < 400 ? 10 : 14,
    ),
    k.rand() * 6,
    [0.66, 0.7, 0.52],
  )

export const THINGS = {
  ...SLOPE,
  'yol defnesi': defne,
  'eğik direk': egik,
  'beyaz sac': sac,
  göçük: gocuk,
  moloz,
  'ayaklı kulübe': kulube,
  'ot yığını': ot,
  mandalina: meyve,
  'bahçe merdiveni': merdiven,
  'beyaz mezar': beyazMezar,
  'teras duvarı': teras,
  çardak: cardak,
  'heykelli direk': heykelli,
  'basamaklı duvar': basamakli,
  'ikiz mezar': ikiz,
  'çitli mezar': citli,
  'kırık direk': kirik,
  'sırık sırası': sirik,
  'kesik direk': kesik,
  menfez,
  halı: hali,
  'dal çit': dalCit,
  'kazıklı dal yığını': kazikli,
  ...YARD,
}
