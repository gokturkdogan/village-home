// The garden store: a small serender, the Black Sea store house on posts. The open ground floor
// keeps tools and seed, the room above dries maize. Built as the old ones are: cushion stones,
// a sill, braced posts with a round stone against mice, notched boards and a shingled roof
// that meets in one point.
import {
  Shape,
  GROUND,
  SCALE,
  OAK,
  STONE,
  add,
  mix,
  paint,
  random,
  unit,
  cross,
} from './avlu-sekil.mjs'
import { lantern } from './avlu-lamba.mjs'
import { KERNEL, along, leaf, pod, vary } from './avlu-bostan.mjs'

const CHESTNUT = OAK.map((v, k) => v * [0.6, 0.56, 0.54][k]),
  HANDLE = paint(176, 134, 84),
  IRON = paint(74, 76, 80),
  EDGE = paint(150, 154, 158),
  TURN = 2 * Math.PI

// Its middle. It stands at the front wall and its open side faces the drive.
export const SERENDER = [-1222, 1338]
const SIZE = 1.2

export function serender(shade) {
  const s = new Shape(),
    rand = random(41),
    // Built around the origin with its open side toward +Y, then turned and moved into place.
    [cx, cy] = [0, 0]
  const at = (u, v, z) => [cx + u, cy + v, z]
  const box = (material, [u0, u1], [v0, v1], z, tint, options) =>
    s.box(material, [cx + u0, cx + u1], [cy + v0, cy + v1], z, tint, options)
  const wood = (u, v, z, k = 1, grain = 'z') => box('Meşe', u, v, z, vary(CHESTNUT, k), { grain })
  const tone = () => 0.84 + rand() * 0.3
  // A square bar between two points.
  const beam = (p, q, half, tint, material = 'Meşe') => {
    const way = unit(add(q, p, -1)),
      side = unit(cross(way, Math.abs(way[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])),
      up = cross(way, side),
      middle = add(
        add(p, q).map((v) => v / 2),
        [0, 0, 0],
      )
    const [a, b] = [p, q].map((end, k) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => {
        const h = Array.isArray(half) ? half[k] : half
        return add(add(end, side, i * h), up, j * h)
      }),
    )
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4
      s.flat(material, [a[k], a[m], b[m], b[k]], tint, { inside: middle, grain: way })
    }
    for (const [end, other] of [
      [a, q],
      [b, p],
    ])
      s.flat(material, end, tint, { inside: other, grain: side })
  }

  // The floor, the stones and the frame. The front stays open between its two posts.
  const FLOOR = GROUND + 3,
    HEAD = 156
  box('Avlu yolu', [-162, 162], [-126, 128], [-54, FLOOR], [158, 152, 146])
  for (const u of [-135, 135])
    for (const v of [-105, 105])
      box('Kaba taş', [u - 17, u + 17], [v - 17, v + 17], [FLOOR - 4, FLOOR + 9], STONE)
  const sill = FLOOR + 9
  for (const u of [-135, 135]) wood([u - 7, u + 7], [-116, 116], [sill, sill + 12], 0.85, 'y')
  wood([-146, 146], [-112, -98], [sill, sill + 12], 0.82, 'x')
  for (const u of [-135, 135])
    for (const v of [-105, 105]) {
      beam(at(u, v, sill + 11), at(u, v, HEAD), [10, 7.5], vary(CHESTNUT, 0.95))
      // The round stone keeps mice out of the store.
      s.lathe(
        'Renk',
        [cx + u, cy + v],
        [
          [9, HEAD - 1],
          [26, HEAD + 1],
          [27, HEAD + 4],
          [14, HEAD + 15],
          [0, HEAD + 15.5],
        ],
        {
          tint: (a, b) => vary(paint(136, 128, 118), a === 1 ? 0.7 : 0.9 + ((b * 7) % 5) * 0.04),
          around: 22,
        },
      )
      // Braces along both sides.
      const w = -Math.sign(v)
      beam(at(u, v + w * 5, 92), at(u, v + w * 52, 172), 4.5, vary(CHESTNUT, 0.86))
    }
  for (const u of [-135, 135]) wood([u - 8, u + 8], [-152, 152], [HEAD + 14, HEAD + 31], 0.92, 'y')
  const joist = HEAD + 31,
    deck = joist + 14
  for (const v of [-124, -74, -25, 25, 74, 124])
    wood([-176, 176], [v - 5, v + 5], [joist, deck], 0.8 + rand() * 0.15, 'x')
  for (let k = 0; k < 12; k++) {
    const u = -172 + k * 28.7
    box('Meşe', [u, u + 27.9], [-137, 137], [deck, deck + 4], vary(CHESTNUT, 0.72 * tone()), {
      grain: 'y',
    })
  }

  // The store room: boards notched at the corners, so every other board runs past the corner.
  const base = deck + 4,
    board = 25,
    walls = 5,
    [hu, hv] = [158, 124]
  for (let k = 0; k < walls; k++) {
    const z = [base + k * board + 0.6, base + (k + 1) * board - 0.6]
    for (const v of [-1, 1])
      box(
        'Meşe',
        k % 2 ? [-hu, hu] : [-hu - 13, hu + 13],
        [v * hv - 2.7, v * hv + 2.7],
        z,
        vary(CHESTNUT, tone()),
        {
          grain: 'x',
        },
      )
    for (const u of [-1, 1])
      box(
        'Meşe',
        [u * hu - 2.7, u * hu + 2.7],
        k % 2 ? [-hv - 13, hv + 13] : [-hv, hv],
        z,
        vary(CHESTNUT, tone()),
        {
          grain: 'y',
        },
      )
  }
  const eave = base + walls * board
  // Pierced air holes and a carved wheel on the front.
  const face = hv + 2.9,
    dark = [5, 3, 2],
    front = (points, tint, out = 0) =>
      s.flat(
        'Renk',
        points.map(([u, z]) => at(u, face + out, z)),
        tint,
        { inside: at(0, 0, base + 60) },
      )
  for (const u of [-128, -108, -88, -68, -48, 48, 68, 88, 108, 128])
    for (const z of [base + 38, base + 88])
      front(
        [
          [u, z - 6.5],
          [u + 4.5, z],
          [u, z + 6.5],
          [u - 4.5, z],
        ],
        dark,
      )
  const hub = [0, base + 63],
    ring = (r, n, a0 = 0) =>
      Array.from({ length: n }, (_, k) => {
        const a = a0 + (k / n) * TURN
        return [hub[0] + r * Math.cos(a), hub[1] + r * Math.sin(a)]
      })
  front(ring(27, 28), vary(CHESTNUT, 1.5), 0.3)
  front(ring(23.5, 28), vary(CHESTNUT, 0.5), 0.6)
  for (let k = 0; k < 8; k++) {
    const p = (r, a) => [hub[0] + r * Math.cos(a), hub[1] + r * Math.sin(a)],
      a = (k / 8) * TURN
    front(
      [p(3, a), p(13, a + 0.12), p(22, a + 0.42), p(20, a + 0.72), p(10, a + 0.62)],
      vary(CHESTNUT, 1.7),
      0.9,
    )
  }
  front(ring(4, 12), vary(CHESTNUT, 1.9), 1.1)

  // The door is on the side of the garage, with a ladder that can be taken away.
  const side = hu + 3
  for (let k = 0; k < 4; k++)
    box(
      'Meşe',
      [side, side + 3],
      [-31 + k * 15.5, -16 + k * 15.5],
      [base + 4, base + 104],
      vary(CHESTNUT, 1.35 * tone()),
    )
  for (const z of [base + 20, base + 80]) {
    box('Meşe', [side + 3, side + 5], [-31, 31], [z, z + 9], vary(CHESTNUT, 1.1), { grain: 'y' })
    box('Renk', [side + 5, side + 5.8], [-30, 16], [z + 3, z + 6], IRON)
  }
  for (const v of [-37, 31]) wood([side, side + 4.5], [v, v + 6], [base, base + 110], 0.8)
  wood([side, side + 4.5], [-41, 41], [base + 104, base + 112], 0.8, 'y')
  s.tube(
    'Renk',
    [
      at(side + 5.5, 22, base + 50),
      at(side + 9, 22, base + 54),
      at(side + 9, 22, base + 62),
      at(side + 5.5, 22, base + 66),
    ],
    0.9,
    IRON,
    { around: 6 },
  )
  const foot = [side + 84, FLOOR - 2],
    top = [side + 5, base + 10]
  for (const v of [-22, 22])
    beam(at(foot[0], v, foot[1]), at(top[0], v, top[1] + 12), 3, vary(HANDLE, 0.72))
  for (let k = 1; k <= 8; k++) {
    const t = k / 9
    beam(
      at(foot[0] + (top[0] - foot[0]) * t, -22, foot[1] + (top[1] - foot[1]) * t),
      at(foot[0] + (top[0] - foot[0]) * t, 22, foot[1] + (top[1] - foot[1]) * t),
      1.9,
      vary(HANDLE, 0.85),
    )
  }

  // The shingled roof. Each course laps over the one below.
  const [eu, ev] = [hu + 62, hv + 62],
    low = eave - 12,
    peak = eave + 104,
    tip = at(0, 0, peak),
    under = at(0, 0, low - 60)
  const corners = [
    [-eu, ev],
    [eu, ev],
    [eu, -ev],
    [-eu, -ev],
  ].map(([u, v]) => at(u, v, low))
  for (let q = 0; q < 4; q++) {
    const [a, b] = [corners[q], corners[(q + 1) % 4]],
      rows = 11,
      up = unit(
        add(
          tip,
          add(a, b).map((v) => v / 2),
          -1,
        ),
      ),
      out = unit(cross(add(b, a, -1), up)),
      face = out[2] < 0 ? vary(out, -1) : out
    s.flat('Meşe', [a, b, tip], vary(CHESTNUT, 0.55), { inside: at(0, 0, peak + 90), dim: 1.6 })
    for (let k = 0; k < rows; k++) {
      const [t0, t1] = [k / rows - (k ? 0.012 : 0.02), Math.min(1, (k + 1) / rows + 0.02)],
        lower = [mix(a, tip, t0), mix(b, tip, t0)],
        upper = [mix(a, tip, t1), mix(b, tip, t1)],
        count = Math.max(1, Math.round(Math.hypot(...add(lower[1], lower[0], -1)) / 17))
      for (let n = 0; n < count; n++) {
        const shift = k % 2 && count > 2 ? 0.5 : 0,
          f = [n, n + 1].map((v) =>
            Math.min(1, Math.max(0, (v - shift * (v > 0 && v < count)) / count)),
          ),
          drop = (rand() - 0.5) * 2.4
        const [p, r] = f.map((v) => add(add(mix(lower[0], lower[1], v), face, 3), up, drop)),
          [w, x] = f.map((v) => add(mix(upper[0], upper[1], v), face, 0.8)),
          tint = vary(mix([126, 104, 88], [92, 88, 84], rand()), 0.72 + rand() * 0.4)
        s.flat('Meşe', [p, r, x, w], tint, { inside: under, grain: up })
        s.flat('Meşe', [p, r, add(r, face, -2.2), add(p, face, -2.2)], vary(tint, 0.5), {
          inside: tip,
          grain: face,
        })
      }
    }
    // The hip and the eave board.
    beam(add(a, [0, 0, 4]), add(tip, [0, 0, 5]), 3.4, vary([112, 96, 84], 0.8))
    beam(add(a, [0, 0, -2]), add(b, [0, 0, -2]), 3.6, vary(CHESTNUT, 0.9))
  }
  s.lathe(
    'Renk',
    [cx, cy],
    [
      [5, peak + 2],
      [6, peak + 7],
      [2, peak + 11],
      [3.4, peak + 16],
      [0, peak + 21],
    ],
    {
      tint: vary(CHESTNUT, 0.9),
      around: 10,
    },
  )
  // Rafters show under the eaves.
  for (const v of [-1, 1])
    for (let u = -150; u <= 150; u += 50)
      beam(at(u, v * (hv - 4), eave - 2), at(u * 1.14, v * (ev - 5), low + 1), 3, vary(CHESTNUT, 0.7))
  for (const u of [-1, 1])
    for (let v = -100; v <= 100; v += 50)
      beam(at(u * (hu - 4), v, eave - 2), at(u * (eu - 5), v * 1.2, low + 1), 3, vary(CHESTNUT, 0.7))

  // Maize drying under the eaves, tied by its husks.
  const husk = paint(214, 196, 146)
  const cobs = (u, v, z) => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TURN + u,
        from = [cx + u + 2.6 * Math.cos(a), cy + v + 2.6 * Math.sin(a), z - 6 - k * 1.5],
        gold = vary(KERNEL, 0.8 + rand() * 0.25)
      pod(
        s,
        along(from, a, -1.42, 18, 4),
        [2.3, 2.7, 2.3, 0.8],
        (i, j) => vary(gold, (i + j) % 2 ? 1 : 0.78),
        7,
      )
      leaf(s, add(from, [0, 0, -1]), a, {
        rise: 1.2,
        bend: 0.3,
        long: 12,
        wide: 2.2,
        steps: 2,
        tint: husk,
      })
      leaf(s, from, a + 2, {
        rise: -0.6,
        bend: -0.6,
        long: 9,
        wide: 1.8,
        steps: 2,
        tint: vary(husk, 0.85),
      })
    }
  }
  for (const v of [hv + 34]) {
    beam(at(-hu - 20, v, eave - 14), at(hu + 20, v, eave - 14), 1.7, vary(HANDLE, 0.8))
    for (let u = -hu + 4; u <= hu; u += 26) cobs(u, v, eave - 15)
  }
  beam(at(hu + 34, -hv, eave - 14), at(hu + 34, hv, eave - 14), 1.7, vary(HANDLE, 0.8))
  for (const v of [-108, -82, -56, 56, 82, 108]) cobs(hu + 34, v, eave - 15)

  // The tool wall at the back and the plank wall on the left. On the right a low one.
  const planks = (axis, fixed, from, to, z) => {
    const count = Math.round((to - from) / 17),
      wide = (to - from) / count
    for (let k = 0; k < count; k++) {
      const span = [from + k * wide + 0.05, from + (k + 1) * wide - 0.05],
        tint = vary(CHESTNUT, 1.05 * tone())
      if (axis === 'u') box('Meşe', span, [fixed - 1.5, fixed + 1.5], z, tint)
      else box('Meşe', [fixed - 1.5, fixed + 1.5], span, z, tint)
    }
  }
  const wallFoot = sill + 12
  planks('u', -105, -126, 126, [wallFoot, HEAD + 12])
  planks('v', -135, -94, 95, [wallFoot, HEAD + 12])
  planks('v', 135, -94, 95, [wallFoot, 34])
  wood([129, 141], [-95, 95], [34, 38], 1.1, 'y')

  // Tools hang from pegs on one rail.
  const rail = 116,
    back = -103
  box('Meşe', [-120, 122], [back, back + 3], [rail - 4, rail + 5], vary(CHESTNUT, 1.5), { grain: 'x' })
  const peg = (u) =>
    s.tube('Renk', [at(u, back + 2, rail), at(u, back + 9, rail + 2)], 1, HANDLE, { around: 6 })
  const stick = (u, z0, z1, r = 1.6) =>
    s.tube(
      'Renk',
      [at(u, back + 7, z0), at(u, back + 7, (z0 + z1) / 2), at(u, back + 7, z1)],
      r,
      (a, b) => vary(HANDLE, 0.86 + ((a + b) % 3) * 0.07),
      {
        around: 7,
      },
    )
  const plate = (points, tint = EDGE) =>
    s.flat(
      'Renk',
      points.map(([u, v, z]) => at(u, back + v, z)),
      tint,
      { inside: at(points[0][0], back - 40, points[0][2]) },
    )
  // Shovel, blade down.
  stick(-104, 0, 122)
  peg(-108)
  s.skin(
    'Renk',
    [
      [9, 2, 4],
      [10.5, -8, 3],
      [9.5, -20, 4],
      [2, -30, 6],
    ].map(([w, z, v]) => [-1, -0.5, 0, 0.5, 1].map((q) => at(-104 + q * w, back + v + 3.5 * q * q, z))),
    { tint: (a) => mix(EDGE, IRON, a ? 0.35 : 0.8), out: () => [0, 1, 0] },
  )
  s.tube('Renk', [at(-104, back + 7, 0), at(-104, back + 6, 12)], 2.2, IRON, { around: 7 })
  // Hoe (çapa), head up.
  stick(-74, -24, 126)
  peg(-78)
  box('Renk', [-77, -71], [back + 5, back + 10], [121, 129], IRON)
  plate([
    [-83, 11, 125],
    [-65, 11, 125],
    [-67, 22, 101],
    [-81, 22, 101],
  ])
  // Pickaxe (kazma), head up: one end pointed, the other flat.
  stick(-38, -24, 128, 2)
  peg(-44)
  pod(
    s,
    [at(-38, back + 8, 127), at(-52, back + 8, 125), at(-66, back + 8, 117)],
    [3, 2.2, 0.4],
    IRON,
    6,
  )
  pod(
    s,
    [at(-38, back + 8, 127), at(-26, back + 8, 126), at(-12, back + 8, 119)],
    [3, 2.6, 2.2],
    IRON,
    6,
  )
  plate([
    [-14, 5, 122],
    [-14, 12, 122],
    [-6, 12, 113],
    [-6, 5, 113],
  ])
  // Rake (tırmık), head up.
  stick(10, -24, 126)
  peg(6)
  box('Renk', [-10, 30], [back + 6, back + 9], [125, 128], IRON)
  for (let k = 0; k < 11; k++)
    beam(at(-9 + k * 3.8, back + 8, 126), at(-9 + k * 3.8, back + 16, 121), 0.5, IRON, 'Renk')
  // Digging fork (bel), tines down.
  stick(48, 4, 118)
  peg(44)
  box('Renk', [42, 54], [back + 6, back + 9], [116, 119], HANDLE)
  box('Renk', [38, 58], [back + 6, back + 8.5], [2, 5], IRON)
  for (const u of [39, 45, 51, 57])
    pod(s, [at(u, back + 7, 3), at(u, back + 6, -12), at(u, back + 8, -27)], [1, 0.9, 0.3], EDGE, 5)
  // Sickle (orak), trowel and hand hoe.
  peg(76)
  s.tube('Renk', [at(76, back + 7, 112), at(76, back + 7, 98)], 1.6, HANDLE, { around: 7 })
  const sickle = Array.from({ length: 9 }, (_, k) => {
    const a = -1.5 + k * 0.36,
      w = 2.8 * Math.sin(Math.PI * (0.25 + 0.7 * (k / 8)))
    return [0, 1].map((q) =>
      at(
        76 + 15 * (1 + Math.sin(a)) * 0.98 - q * w * Math.sin(a),
        back + 7,
        84 - 15 * Math.cos(a) * -1 - 15 + q * w * Math.cos(a),
      ),
    )
  })
  s.skin('Renk', sickle, { tint: (_, b) => (b ? IRON : EDGE), out: () => [0, 1, 0] })
  for (const [u, w, tipZ] of [
    [102, 3.6, 78],
    [116, 5, 86],
  ]) {
    peg(u)
    s.tube(
      'Renk',
      [at(u, back + 6, 112), at(u, back + 6, 99)],
      1.4,
      u > 110 ? paint(168, 62, 44) : HANDLE,
      { around: 7 },
    )
    plate([
      [u - w * 0.4, 6, 99],
      [u + w * 0.4, 6, 99],
      [u + w, 6, 92],
      [u + w * 0.7, 6, tipZ + 4],
      [u, 6, tipZ],
      [u - w * 0.7, 6, tipZ + 4],
      [u - w, 6, 92],
    ])
  }

  // Seed: jars and paper bags on the shelves of the left wall, open sacks below.
  const shelves = [22, 62, 102]
  for (const z of shelves) {
    box('Meşe', [-133, -106], [-92, 88], [z, z + 3], vary(CHESTNUT, 1.5), { grain: 'y' })
    for (const v of [-80, 0, 78]) beam(at(-132, v, z - 14), at(-110, v, z), 1.6, vary(CHESTNUT, 1.1))
  }
  const seeds = [
    KERNEL,
    paint(238, 230, 212),
    paint(122, 44, 36),
    paint(204, 176, 120),
    paint(60, 48, 40),
    paint(150, 170, 96),
    paint(196, 120, 60),
  ]
  const jar = (v, z, r, h, seed) => {
    const spot = [cx - 119, cy + v],
      glass = paint(196, 214, 208)
    s.lathe(
      'Renk',
      spot,
      [
        [r * 0.94, z],
        [r, z + 1],
        [r, z + h * 0.68],
        [r, z + h * 0.68],
        [r, z + h * 0.84],
        [r * 0.8, z + h * 0.92],
      ],
      {
        around: 12,
        tint: (a, b) =>
          a < 3 ? vary(seed, 0.8 + (((a * 5 + b * 3) % 4) / 4) * 0.35) : mix(glass, seed, 0.15),
      },
    )
    s.lathe(
      'Renk',
      spot,
      [
        [r * 0.86, z + h * 0.9],
        [r * 0.88, z + h],
        [0, z + h],
      ],
      { around: 12, tint: paint(172, 134, 62) },
    )
  }
  for (let k = 0; k < 9; k++) jar(-80 + k * 19, 105, 6 + (k % 3) * 0.8, 17 + (k % 2) * 5, seeds[k % 7])
  for (let k = 0; k < 5; k++) jar(8 + k * 18, 65, 7, 20, seeds[(k + 3) % 7])
  // Seed packets lean in a row, each with the colour of its plant.
  const plants = [
    paint(206, 42, 28),
    paint(72, 126, 52),
    KERNEL,
    paint(226, 120, 40),
    paint(108, 60, 120),
    paint(120, 168, 58),
  ]
  for (let k = 0; k < 10; k++) {
    const v = -86 + k * 8.4,
      paper = vary(paint(226, 212, 180), 0.86 + rand() * 0.2)
    const card = (u0, z0, z1, w, tint) =>
      s.flat(
        'Renk',
        [
          at(u0, v - w, z0),
          at(u0, v + w, z0),
          at(u0 - (z1 - z0) * 0.22, v + w, z1),
          at(u0 - (z1 - z0) * 0.22, v - w, z1),
        ],
        tint,
        {
          inside: at(-160, v, 60),
        },
      )
    card(-110, 65, 81, 3.7, paper)
    card(-110.6, 69, 77, 2.6, plants[k % 6])
  }
  for (let k = 0; k < 4; k++) {
    const v = -74 + k * 24
    s.lathe(
      'Renk',
      [cx - 119, cy + v],
      [
        [8.5, 25],
        [9.5, 27],
        [9, 38],
        [7, 41],
        [7.8, 45],
        [0, 43],
      ],
      {
        around: 10,
        bulge: (a, b) => (b % 2 ? 0.5 : -0.3),
        tint: vary(paint(196, 164, 112), 0.85 + rand() * 0.25),
      },
    )
  }
  const sack = (u, v, r, h, fill) => {
    const spot = [cx + u, cy + v],
      cloth = paint(186, 154, 106)
    s.lathe(
      'Renk',
      spot,
      [
        [r * 0.9, FLOOR],
        [r * 1.04, FLOOR + h * 0.3],
        [r, FLOOR + h * 0.75],
        [r * 0.93, FLOOR + h],
        [r * 1.06, FLOOR + h - 1],
        [r * 1.02, FLOOR + h - 6],
      ],
      {
        around: 18,
        bulge: (a, b) => 0.9 * Math.sin(b * 2.1 + a),
        tint: (a, b) => vary(cloth, (a > 3 ? 1.12 : 0.9) * (b % 2 ? 1 : 0.93)),
        fade: 40,
      },
    )
    s.lathe(
      'Renk',
      spot,
      [
        [r * 0.95, FLOOR + h - 4],
        [r * 0.6, FLOOR + h],
        [r * 0.25, FLOOR + h + 2],
        [0, FLOOR + h + 2.5],
      ],
      {
        around: 18,
        bulge: (a, b) => (rand() - 0.5) * 1.6,
        tint: (a, b) => vary(fill, 0.72 + (((a * 7 + b * 5) % 6) / 6) * 0.45),
        fade: 20,
      },
    )
  }
  sack(-103, -72, 17, 38, KERNEL)
  sack(-101, -34, 16, 33, paint(232, 224, 206))
  sack(-104, 4, 15, 36, paint(128, 46, 38))

  // Crates with the day's harvest along the back wall.
  const crate = (u, v, z, fill) => {
    const [a, b, h] = [25, 17, 20],
      slat = (p, q, r) =>
        box('Meşe', p, q, r, vary(OAK, 0.95 * tone()), { grain: p[1] - p[0] > q[1] - q[0] ? 'x' : 'y' })
    slat([u - a, u + a], [v - b, v + b], [z, z + 1.5])
    for (const k of [0, 1, 2]) {
      const w = [z + 1.5 + k * 6.6, z + 6.6 + k * 6.6]
      for (const q of [-1, 1]) {
        slat([u - a, u + a], [v + q * b - 0.8, v + q * b + 0.8], w)
        slat([u + q * a - 0.8, u + q * a + 0.8], [v - b, v + b], w)
      }
    }
    for (const p of [-1, 1])
      for (const q of [-1, 1])
        wood(
          [u + p * (a - 2.5) - 1.6, u + p * (a - 2.5) + 1.6],
          [v + q * (b - 2.5) - 1.6, v + q * (b - 2.5) + 1.6],
          [z, z + h + 1],
          1.5,
        )
    if (fill === 'domates')
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3; j++) {
          const r = 4.4 + rand() * 0.5,
            c = z + h - 3 + rand() * 2.5
          s.lathe(
            'Renk',
            [cx + u - 18 + i * 9, cy + v - 9.5 + j * 9.5],
            [
              [r * 0.8, c - r * 0.6],
              [r, c],
              [r * 0.75, c + r * 0.7],
              [0, c + r * 0.86],
            ],
            {
              around: 9,
              tint: vary(paint(204, 40, 28), 0.85 + rand() * 0.3),
            },
          )
        }
    else
      for (let i = 0; i < 9; i++) {
        const w = u - 20 + i * 5
        pod(
          s,
          along(
            at(w, v - 12 + rand() * 3, z + h - 2 + rand() * 3),
            Math.PI / 2 + (rand() - 0.5) * 0.3,
            0.03,
            22,
            5,
          ),
          [0.8, 2.2, 2.6, 2.3, 0.8],
          (a, j) => vary(paint(74, 124, 50), j % 2 ? 1 : 0.8),
          7,
        )
      }
  }
  crate(-52, -78, FLOOR, 'salatalık')
  crate(4, -78, FLOOR, 'domates')
  crate(-24, -78, FLOOR + 22, 'domates')

  // Watering can.
  const zinc = paint(128, 142, 138),
    can = [cx + 100, cy + 66]
  s.lathe(
    'Renk',
    can,
    [
      [12, FLOOR],
      [12.5, FLOOR + 1],
      [11.6, FLOOR + 14],
      [12.2, FLOOR + 15],
      [11, FLOOR + 27],
      [10, FLOOR + 27.5],
    ],
    { around: 18, tint: zinc, fade: 30 },
  )
  s.lathe(
    'Renk',
    can,
    [
      [10, FLOOR + 24],
      [0, FLOOR + 24],
    ],
    { around: 18, tint: paint(50, 70, 76) },
  )
  const spout = [
    add([...can, FLOOR + 7], [0, 11, 0]),
    add([...can, FLOOR + 20], [0, 24, 0]),
    add([...can, FLOOR + 34], [0, 34, 0]),
  ]
  pod(s, spout, [2.4, 1.9, 1.5], zinc, 8)
  pod(s, [spout[2], add(spout[2], [0, 4, 3])], [1.6, 4.6], vary(zinc, 0.9), 10)
  s.tube(
    'Renk',
    Array.from({ length: 7 }, (_, k) =>
      add([...can, FLOOR + 26], [0, -11 + k * 3.4, 13 * Math.sin((k / 6) * Math.PI)]),
    ),
    1,
    vary(zinc, 0.8),
    { around: 6 },
  )

  // Onion braids and strings of red pepper hang from the front beam.
  for (const u of [-98, 98]) {
    s.tube('Renk', [at(u, 112, joist), at(u, 112, joist - 62)], 0.6, HANDLE, { around: 4 })
    for (let k = 0; k < 13; k++) {
      const a = k * 2.3,
        z = joist - 12 - k * 4.2,
        spot = [cx + u + 3.4 * Math.cos(a), cy + 112 + 3.4 * Math.sin(a)]
      if (u < 0)
        s.lathe(
          'Renk',
          spot,
          [
            [0, z - 4],
            [3.4, z - 2],
            [3.8, z + 0.5],
            [2, z + 3],
            [0.5, z + 6],
          ],
          {
            around: 9,
            tint: (_, b) => vary(paint(196, 126, 62), b % 2 ? 1 : 0.86),
          },
        )
      else
        pod(
          s,
          along([...spot, z + 3], a, -0.95, 12, 4, -0.3),
          [0.7, 1.5, 1.1, 0.2],
          vary(paint(170, 26, 20), 0.8 + rand() * 0.4),
          5,
        )
    }
  }

  // Little light reaches the back of the open ground floor or the boards above it.
  const gloom = (u, v, z) => {
    if (Math.abs(u) > 137 || v < -107 || v > 108 || z > deck + 1 || z < FLOOR - 0.5) return 1
    const deep = Math.min(1, Math.max(0, (112 - v) / 190)),
      far = Math.min(1, Math.max(0, (150 - u) / 260)),
      high = Math.max(0, (z - 90) / 110)
    return 1 - 0.34 * deep - 0.12 * far - 0.16 * high
  }
  // The floor gets a finer top, so its shade can fade.
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 7; b++) {
      const [u0, u1, v0, v1] = [
        -162 + a * 36,
        -126 + a * 36,
        -126 + (b * 254) / 7,
        -126 + ((b + 1) * 254) / 7,
      ]
      s.face(
        'Avlu yolu',
        [
          at(u0, v1, FLOOR + 0.2),
          at(u1, v1, FLOOR + 0.2),
          at(u1, v0, FLOOR + 0.2),
          at(u0, v0, FLOOR + 0.2),
        ],
        ([x, y]) => [x * SCALE['Avlu yolu'], y * SCALE['Avlu yolu']],
        () => [158, 152, 146],
      )
    }
  for (const { p, c } of s.parts.values())
    for (let n = 0; n < p.length / 3; n++) {
      const k = gloom(p[n * 3] - cx, p[n * 3 + 1] - cy, p[n * 3 + 2])
      if (k < 1) for (let q = 0; q < 3; q++) c[n * 4 + q] = Math.round(c[n * 4 + q] * k)
    }

  // Turn, enlarge and place it. The ground keeps its height.
  for (const { p } of s.parts.values())
    for (let n = 0; n < p.length; n += 3) {
      const [u, v, z] = p.slice(n, n + 3)
      p[n] = SERENDER[0] + SIZE * v
      p[n + 1] = SERENDER[1] - SIZE * u
      p[n + 2] = GROUND + SIZE * (z - GROUND)
    }

  // A lantern on a chain lights the ground floor.
  const [lx, ly] = [SERENDER[0] + 24 * SIZE, SERENDER[1]],
    hook = GROUND + SIZE * (joist - GROUND)
  lantern(s, [lx, ly], hook - 74, 1)
  // Every other link stands crosswise.
  for (let z = hook - 37, n = 0; z < hook; z += 3.4, n++) {
    const [a, b] = n % 2 ? [1.5, 0.5] : [0.5, 1.5]
    s.box('Renk', [lx - a, lx + a], [ly - b, ly + b], [z, z + 4], IRON)
  }

  // The wheelbarrow waits by the beds with a load of soil.
  const [bx, by, turn] = [-800, 1050, 0.45]
  const cart = (f, w, z) => [
    bx + f * Math.cos(turn) - w * Math.sin(turn),
    by + f * Math.sin(turn) + w * Math.cos(turn),
    GROUND + z,
  ]
  const green = paint(66, 104, 74),
    bottom = [cart(-24, -15, 26), cart(26, -13, 22), cart(26, 13, 22), cart(-24, 15, 26)],
    brim = [cart(-34, -27, 50), cart(42, -23, 46), cart(42, 23, 46), cart(-34, 27, 50)],
    heart = cart(0, 0, 40)
  s.flat('Renk', bottom, green, { inside: heart, fade: 40 })
  for (let k = 0; k < 4; k++) {
    const m = (k + 1) % 4
    s.flat('Renk', [bottom[k], bottom[m], brim[m], brim[k]], green, { inside: heart, fade: 40 })
    s.flat(
      'Renk',
      [bottom[k], bottom[m], brim[m], brim[k]].map((p) => mix(p, heart, 0.03)),
      vary(green, 0.6),
      { inside: cart(0, 0, -60) },
    )
    beam(brim[k], brim[m], 1, vary(green, 1.3), 'Renk')
  }
  const heap = Array.from({ length: 5 }, (_, a) =>
    Array.from({ length: 7 }, (_, b) => {
      const [f, w] = [-30 + b * 11.2, (-1 + a / 2) * (24 - b * 0.5)]
      return cart(
        f,
        w,
        45 + 11 * Math.cos(((a - 2) / 2) * 1.45) * Math.cos(((b - 3) / 3) * 1.4) + rand() * 1.6,
      )
    }),
  )
  s.skin('Renk', heap, {
    tint: () => vary(paint(84, 58, 40), 0.75 + rand() * 0.5),
    out: () => [0, 0, 1],
    fade: 1,
  })
  for (const w of [-1, 1]) {
    s.tube(
      'Renk',
      [cart(58, w * 5, 18), cart(20, w * 13, 23), cart(-40, w * 21, 33), cart(-84, w * 25, 52)],
      1.7,
      IRON,
      { around: 6, fade: 40 },
    )
    s.tube('Renk', [cart(-72, w * 24, 47), cart(-90, w * 25.5, 55)], 2.3, paint(40, 38, 38), {
      around: 7,
    })
    s.tube('Renk', [cart(-26, w * 18, 28), cart(-32, w * 18, 3)], 1.6, IRON, { around: 6, fade: 40 })
  }
  const wheel = (r, half, tint, z = 18) => {
    const rows = [-half, -half * 0.6, half * 0.6, half].map((w, k) =>
      Array.from({ length: 21 }, (_, b) => {
        const a = ((b % 20) / 20) * TURN,
          q = k % 3 ? r : r - 2.6
        return cart(58 + q * Math.cos(a), w, z + q * Math.sin(a))
      }),
    )
    s.skin('Renk', rows, {
      ring: true,
      tint: () => tint,
      out: (p) => add(p, cart(58, 0, z), -1),
      fade: 30,
    })
    for (const w of [-half, half])
      s.flat('Renk', rows[w < 0 ? 0 : 3].slice(1), w ? vary(tint, 1) : tint, {
        inside: cart(58, 0, z),
        fade: 30,
      })
  }
  wheel(18, 4, paint(38, 36, 36))
  wheel(11, 4.6, paint(176, 60, 42))

  // Stepping stones lead here from the drive and through the garden.
  const steps = [
    ...Array.from({ length: 22 }, (_, k) => [-1047, -30 + k * 61]),
    ...Array.from({ length: 7 }, (_, k) => [-660 - k * 61, SERENDER[1]]),
  ]
  for (const [x, y] of steps.map((q) => q.map((v) => v + (rand() - 0.5) * 8))) {
    const rim = Array.from({ length: 9 }, (_, n) => {
        const a = (n / 9) * TURN,
          r = 23 + rand() * 6
        return [x + r * 1.12 * Math.cos(a), y + r * Math.sin(a)]
      }),
      tint = vary([168, 160, 152], 0.85 + rand() * 0.25)
    s.face(
      'Avlu yolu',
      rim.map((p) => [...p, GROUND + 1.6]),
      ([u, v]) => [u * SCALE['Avlu yolu'], v * SCALE['Avlu yolu']],
      () => tint.map(Math.round),
    )
    rim.forEach((p, n) => {
      const q = rim[(n + 1) % 9]
      s.flat(
        'Renk',
        [
          [...p, GROUND + 1.6],
          [...q, GROUND + 1.6],
          [...q, GROUND - 1],
          [...p, GROUND - 1],
        ],
        paint(92, 86, 80),
        {
          inside: [x, y, GROUND],
        },
      )
    })
  }

  shade(SERENDER, [200, 232], 0.5, true)
  shade([bx, by], [86, 66], 0.45)
  return s
}
