// The sofa and the armchair of the living room. Every cushion is a soft body of its own: a rounded
// box that is fuller in the middle, with small folds and a sewn edge. Sizes are plan centimetres.
import { cross, random, unit } from './avlu-sekil.mjs'
import { clamp, dot, sub } from './avlu-kati.mjs'
import { IRON, WALNUT } from './ev-esya.mjs'

const UP = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
const LINEN = [146, 117, 84],
  RUST = [118, 40, 12],
  OLIVE = [44, 42, 14],
  LEATHER = [112, 38, 11],
  KNIT = [116, 84, 54]

// Smooth folds: a few slow waves that never repeat the same way on two cushions.
function folds(seed) {
  const r = random(seed),
    waves = Array.from({ length: 6 }, (_, k) => {
      const a = r() * 6.28,
        b = r() * 3.14,
        f = 0.09 + 0.05 * k * r() + 0.04 * k
      return [
        f * Math.cos(a) * Math.sin(b),
        f * Math.sin(a) * Math.sin(b),
        f * Math.cos(b),
        r() * 6.28,
        1 / (1 + 0.5 * k),
      ]
    })
  return ([x, y, z]) =>
    waves.reduce((sum, [a, b, c, d, s]) => sum + s * Math.sin(a * x + b * y + c * z + d), 0) / 3
}
// A cushion around the origin. `half` are its half sizes, `r` the round of its edges, `puff` how
// far each side swells, `pinch` draws the middle of its edges in as on a filled cover. `seams`
// names the sides with a sewn edge.
export function soft(
  kit,
  material,
  half,
  tint,
  {
    r = 4,
    puff = [0, 0, 0],
    pinch = 0,
    fold = 0.25,
    seams = '',
    cell = 6,
    scale = 0.014,
    seed = 1,
    low = 0,
  } = {},
) {
  const wave = folds(seed),
    inner = half.map((h) => Math.max(0.01, h - r)),
    // From the plain rounded box to the filled cushion.
    shape = (p, n) => {
      const u = p.map((v, k) => clamp(v / half[k], -1, 1)),
        full = (k) => [0, 1, 2].reduce((m, q) => (q === k ? m : m * (1 - Math.abs(u[q]) ** 2.6)), 1),
        out = p.map((v, k) => {
          const swell = Array.isArray(puff[k]) ? puff[k][n[k] < 0 ? 0 : 1] : puff[k]
          // `low` moves the filling toward the lower end.
          return v + n[k] * Math.abs(n[k]) * swell * full(k) * (k === 2 ? 1 : 1 - low * u[2])
        })
      if (pinch) {
        const [a, b] = [1, 2]
        out[a] *= 1 - pinch * (1 - u[b] ** 2)
        out[b] *= 1 - pinch * (1 - u[a] ** 2)
      }
      const w = wave(kit.place(p).map((v, k) => v * 0.6 + p[k])) * fold
      return out.map((v, k) => v + n[k] * w)
    }
  const lines = (k) => {
    const out = [],
      steps = 3,
      count = Math.max(1, Math.round((2 * inner[k]) / cell))
    for (let i = 0; i < steps; i++)
      out.push(-inner[k] - r * Math.tan(((steps - i) / steps) * (Math.PI / 4)))
    for (let i = 0; i <= count; i++) out.push(-inner[k] + (2 * inner[k] * i) / count)
    for (let i = 1; i <= steps; i++) out.push(inner[k] + r * Math.tan((i / steps) * (Math.PI / 4)))
    return out
  }
  const points = [],
    faces = [],
    sums = new Map(),
    key = (p) => p.map((v) => Math.round(v * 50)).join()
  for (let k = 0; k < 3; k++)
    for (const way of [-1, 1]) {
      const [a, b] = [(k + 1) % 3, (k + 2) % 3],
        [us, vs] = [lines(a), lines(b)],
        ids = us.map((u) =>
          vs.map((v) => {
            const box = [0, 0, 0]
            box[k] = way * half[k]
            box[a] = u
            box[b] = v
            const core = box.map((c, q) => clamp(c, -inner[q], inner[q])),
              n = unit(sub(box, core)),
              at = shape(
                core.map((c, q) => c + n[q] * r),
                n,
              )
            points.push({ at, n, uv: [box[a] * scale + seed * 0.31, box[b] * scale + seed * 0.17] })
            return points.length - 1
          }),
        )
      for (let i = 1; i < us.length; i++)
        for (let j = 1; j < vs.length; j++)
          faces.push(
            [ids[i - 1][j - 1], ids[i][j - 1], ids[i][j]],
            [ids[i - 1][j - 1], ids[i][j], ids[i - 1][j]],
          )
    }
  for (const f of faces) {
    const [a, b, c] = f.map((i) => points[i].at),
      n = cross(sub(b, a), sub(c, a)),
      way = dot(n, points[f[0]].n) < 0 ? -1 : 1
    for (const i of f) {
      const q = key(points[i].at),
        s = sums.get(q) ?? [0, 0, 0]
      sums.set(
        q,
        s.map((v, k) => v + n[k] * way),
      )
    }
  }
  const part = kit.part(material),
    ids = points.map(({ at, uv }) => {
      // Worn places are a little lighter, folds a little darker.
      const tone = 1 + 0.035 * wave(at.map((v) => v * 1.7))
      return kit.point(
        part,
        at,
        unit(sums.get(key(at))),
        uv,
        tint.map((v) => v * tone),
        0,
      )
    })
  for (const f of faces) {
    part.i.push(...f.map((i) => ids[i]))
    kit.solids.push(...f.map((i) => kit.place(points[i].at)))
  }
  // The sewn edge follows the round between two sides.
  for (const side of seams.match(/[+-][xyz]/g) ?? []) {
    const k = 'xyz'.indexOf(side[1]),
      way = side[0] === '-' ? -1 : 1,
      [a, b] = [(k + 1) % 3, (k + 2) % 3],
      path = [],
      put = (ca, cb, angle) => {
        const n = [0, 0, 0],
          c = [0, 0, 0]
        n[k] = way * Math.SQRT1_2
        n[a] = Math.cos(angle) * Math.SQRT1_2
        n[b] = Math.sin(angle) * Math.SQRT1_2
        c[k] = way * inner[k]
        c[a] = ca
        c[b] = cb
        path.push(
          shape(
            c.map((v, q) => v + n[q] * (r + 0.12)),
            n,
          ),
        )
      }
    for (let q = 0; q < 4; q++) {
      const [sa, sb] = [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ][q],
        start = (q * Math.PI) / 2
      for (let i = 0; i <= 3; i++) put(sa * inner[a], sb * inner[b], start + (i / 3) * (Math.PI / 2))
      const [ta, tb] = [
          [-1, 1],
          [-1, -1],
          [1, -1],
          [1, 1],
        ][q],
        long = q % 2 ? 2 * inner[b] : 2 * inner[a],
        count = Math.max(2, Math.round(long / cell))
      for (let i = 1; i < count; i++)
        put(
          inner[a] * (sa + ((ta - sa) * i) / count),
          inner[b] * (sb + ((tb - sb) * i) / count),
          start + Math.PI / 2,
        )
    }
    kit.tube(
      material,
      path,
      0.42,
      tint.map((v) => v * 0.86),
      { around: 5, closed: true },
    )
  }
}
// Leaning back by degrees: the local x stays the front of the cushion.
export const lean = (degrees) => {
  const a = (degrees * Math.PI) / 180
  return [
    [Math.cos(a), 0, Math.sin(a)],
    [0, 1, 0],
    [-Math.sin(a), 0, Math.cos(a)],
  ]
}
const spin = (axes, degrees) => {
  const a = (degrees * Math.PI) / 180,
    [c, s] = [Math.cos(a), Math.sin(a)]
  return axes.map(([x, y, z]) => [x * c - y * s, x * s + y * c, z])
}
// A block given by its outer sides.
const block = (kit, [x0, x1], [y0, y1], [z0, z1], tint, options) =>
  kit.at([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], UP, () =>
    soft(kit, 'Keten', [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], tint, options),
  )

// The corner sofa looks at the television. Its long seat lies at the side of the stove.
export function sofa(kit) {
  const back = 667,
    front = 767,
    long = 850,
    Y = [194, 212, 299, 393.5, 488, 506],
    dark = WALNUT.map((v) => v * 0.7)
  // A plinth set back below it, so the body floats over a line of shadow.
  kit.box('Meşe', [back + 7, front - 8], [Y[0] + 7, Y[5] - 7], [1.6, 8], dark, { grain: 'y', cell: 20 })
  kit.box('Meşe', [front - 8, long - 8], [Y[1] + 7, Y[2] - 7], [1.6, 8], dark, { grain: 'x', cell: 20 })
  const firm = { r: 3, fold: 0.1, cell: 9 }
  block(kit, [back + 2, front - 1], [Y[2] - 4, Y[4] + 2], [8, 27], LINEN, {
    ...firm,
    seed: 3,
    seams: '+z',
  })
  block(kit, [back + 2, long - 1], [Y[1] - 2, Y[2]], [8, 27], LINEN, { ...firm, seed: 4, seams: '+z' })
  // Back and arms are slim and upright.
  block(kit, [back, back + 17], [Y[0], Y[5]], [8, 70], LINEN, {
    r: 5,
    puff: [0.8, 0, 0.8],
    fold: 0.15,
    cell: 8,
    seed: 5,
    seams: '-x',
  })
  for (const [k, y] of [
    [0, [Y[0], Y[1]]],
    [1, [Y[4], Y[5]]],
  ])
    block(kit, [back + 10, front], y, [8, 58], LINEN, {
      r: 5,
      puff: [0.5, 0.7, 1],
      fold: 0.15,
      cell: 8,
      seed: 6 + k,
      seams: '+x',
    })
  // Three seats, the first one long enough to lie on.
  const seat = { r: 4.5, puff: [[0, 1], 0.4, [0, 2.6]], fold: 0.35, seams: '+z-z', cell: 5.5 }
  block(kit, [back + 16, long], [Y[1] + 0.4, Y[2] - 0.4], [26.6, 44], LINEN, { ...seat, seed: 11 })
  block(kit, [back + 16, front + 1], [Y[2] + 0.4, Y[3] - 0.4], [26.6, 44], LINEN, { ...seat, seed: 12 })
  block(kit, [back + 16, front + 1], [Y[3] + 0.4, Y[4] - 0.4], [26.6, 44], LINEN, { ...seat, seed: 13 })
  // One back cushion for each seat, soft and a little sunk.
  for (const [k, a, b] of [
    [0, Y[1], Y[2]],
    [1, Y[2], Y[3]],
    [2, Y[3], Y[4]],
  ])
    kit.at([back + 26.5, (a + b) / 2, 64.5 - k * 0.3], lean(11 + (k % 2)), () =>
      soft(kit, 'Keten', [8.6, (b - a) / 2 - 0.8, 21.5], LINEN, {
        r: 5.5,
        puff: [[0.6, 4.6], 0.5, 1.2],
        fold: 0.5,
        low: 0.35,
        cell: 5,
        seed: 21 + k,
        seams: '+x-x',
      }),
    )
  // Two loose cushions, no more: one in the far corner, one at the head of the long seat.
  const loose = { r: 2.2, pinch: 0.055, fold: 0.45, cell: 3.6, seams: '', scale: 0.022 }
  kit.at([714, 464, 64.6], spin(lean(17), -13), () =>
    soft(kit, 'Yün', [3.4, 21, 21], RUST, { ...loose, puff: [[4.5, 7], 0, 0], low: 0.3, seed: 31 }),
  )
  kit.at([713, 235, 61.8], spin(lean(19), 12), () =>
    soft(kit, 'Yün', [3.2, 18.5, 18.5], OLIVE, {
      ...loose,
      puff: [[4, 6.5], 0, 0],
      low: 0.3,
      seed: 32,
    }),
  )
  blanket(kit, [806, 838], [Y[1], Y[2]], [15, 46.4])
}
// A knitted blanket laid across the long seat. It hangs down on both sides.
export function blanket(kit, [x0, x1], [y0, y1], [low, top], tint = KNIT) {
  const wave = folds(77),
    r = 5,
    line = []
  for (let z = low; z < top - r; z += 4.2) line.push([y0 - 1, z, [0, -1, 0]])
  for (let k = 0; k <= 4; k++) {
    const a = (k / 4) * (Math.PI / 2)
    line.push([
      y0 - 1 + r * (1 - Math.cos(a)),
      top - r + r * Math.sin(a),
      [0, -Math.cos(a), Math.sin(a)],
    ])
  }
  const count = 14
  for (let k = 1; k < count; k++) {
    const u = k / count
    line.push([y0 - 1 + r + (y1 - y0 + 2 - 2 * r) * u, top + 1.5 * Math.sin(Math.PI * u), [0, 0, 1]])
  }
  const other = line
    .slice(0, line.length - count + 1)
    .toReversed()
    .map(([y, z, n]) => [y0 + y1 - y, z + (z < top - r ? 1.5 : 0), [0, -n[1], n[2]]])
  line.push(...other)
  const cols = 22,
    rows = line.map(([y, z, n], a) =>
      Array.from({ length: cols + 1 }, (_, b) => {
        const u = b / cols,
          // It hangs in soft pleats and lies in small ones.
          deep = (n[2] > 0.9 ? 0.5 : 1.1) * (1 + Math.sin(u * 19 + 0.05 * y + 1.3 * wave([y, z, 0])))
        return [
          x0 + (x1 - x0) * u + 1.6 * wave([y * 0.7, z * 0.7, 9]) * (0.4 + 0.6 * Math.abs(u - 0.5)),
          y + n[1] * (0.4 + deep),
          z + n[2] * (0.4 + deep),
        ]
      }),
    )
  kit.skin('Yün', rows, (a, b) => tint.map((v) => v * (b % 2 ? 1 : 0.86)), {
    out: (_, a) => line[a][2],
    uv: (_, a, b) => [b * 0.05, a * 0.06],
  })
  // Fringes on both ends.
  for (const a of [0, rows.length - 1])
    for (let b = 0; b <= cols; b += 1) {
      const [x, y, z] = rows[a][b]
      kit.tube(
        'Yün',
        [
          [x, y, z + 0.4],
          [x + 0.3 * Math.sin(b * 2.1), y, z - 2.2],
          [x + 0.7 * Math.sin(b * 1.7), y + 0.3 * Math.cos(b), z - 4.6],
        ],
        (k) => [0.34, 0.42, 0.2][k],
        tint,
        { around: 4 },
      )
    }
}

// A low armchair by the window: a walnut frame that carries two leather cushions.
export function armchair(kit, [x, y], turn) {
  const wood = WALNUT.map((v) => v * 1.05),
    bar = { around: 10, gloss: 0.02 },
    [w, d] = [34, 36]
  // Local x is the front.
  kit.turn([x, y, 0], turn, () => {
    for (const s of [-1, 1]) {
      const a = s * w
      kit.rod('Meşe', [d - 7, a, 53], [d - 3, a * 1.03, 0], 2.1, wood, { ...bar, end: 1.35 })
      kit.rod('Meşe', [-d + 9, a, 50], [-d - 3, a * 1.03, 0], 2.1, wood, { ...bar, end: 1.35 })
      // The arm: a board that is wide in front and runs out thin behind.
      const arm = [],
        n = 12
      for (let k = 0; k <= n; k++) {
        const u = k / n,
          wide = 3.7 - 1.9 * u ** 1.6,
          px = d + 1 - u * (2 * d + 3),
          z = 55.5 - 4.5 * u ** 1.3 + 0.9 * Math.sin(Math.PI * u)
        arm.push(
          Array.from({ length: 13 }, (_, q) => {
            const t = ((q % 12) / 12) * 2 * Math.PI,
              tip = k === 0 || k === n ? 0.55 : 1
            return [px, a + wide * tip * Math.cos(t), z + 1.35 * tip * Math.sin(t)]
          }),
        )
      }
      kit.skin('Meşe', arm, wood, {
        ring: true,
        gloss: 0.03,
        out: (p, k) =>
          sub(p, [p[0], a, 55.5 - 4.5 * (k / n) ** 1.3 + 0.9 * Math.sin((Math.PI * k) / n)]),
        uv: (p) => [p[0] * 0.00719, (p[1] + p[2]) * 0.00719],
      })
      for (const k of [0, n])
        kit.face('Meşe', arm[k].slice(1), [k ? -1 : 1, 0, 0], wood, {
          uv: (p) => [p[1] * 0.00719, p[2] * 0.00719],
        })
      kit.solids.push(
        ...[
          [d, a - 3, 55],
          [d, a + 3, 55],
          [-d, a - 2, 51],
          [d, a + 3, 55],
          [-d, a + 2, 51],
          [-d, a - 2, 51],
        ].map((p) => kit.place(p)),
      )
      // Side rail below the seat.
      kit.rod('Meşe', [d - 5.6, a, 29], [-d + 4, a, 24], 1.7, wood, bar)
    }
    kit.rod('Meşe', [d - 5.4, -w, 28.4], [d - 5.4, w, 28.4], 1.7, wood, bar)
    kit.rod('Meşe', [-d + 3.4, -w, 24], [-d + 3.4, w, 24], 1.7, wood, bar)
    // The open back: two rails with upright rods.
    const top = [-d - 11, 80],
      foot = [-d + 5.5, 30]
    for (const s of [-1, 1])
      kit.rod('Meşe', [foot[0], s * (w - 3), foot[1] - 6], [top[0], s * (w - 5), top[1]], 1.7, wood, {
        ...bar,
        end: 1.3,
      })
    for (const u of [0.24, 0.97]) {
      const p = [foot[0] + (top[0] - foot[0]) * u, foot[1] + (top[1] - foot[1]) * u]
      kit.rod('Meşe', [p[0], -w + 3.6, p[1]], [p[0], w - 3.6, p[1]], 1.6, wood, bar)
    }
    for (let k = -3; k <= 3; k++)
      kit.rod(
        'Meşe',
        [foot[0] + (top[0] - foot[0]) * 0.24, k * 7.6, foot[1] + (top[1] - foot[1]) * 0.24],
        [foot[0] + (top[0] - foot[0]) * 0.97, k * 7.2, foot[1] + (top[1] - foot[1]) * 0.97],
        0.8,
        wood,
        { around: 8 },
      )
    for (let k = 0; k < 6; k++)
      kit.box('Renk', [-d + 5, d - 6], [-27 + k * 10, -23 + k * 10], [28.6, 29.2], IRON, {
        shade: false,
      })
    const hide = { r: 3.6, fold: 0.42, seams: '+z-z', cell: 4.5 }
    const t = (4 * Math.PI) / 180
    kit.at(
      [1.5, 0, 37.2],
      [
        [Math.cos(t), 0, Math.sin(t)],
        [0, 1, 0],
        [-Math.sin(t), 0, Math.cos(t)],
      ],
      () =>
        soft(kit, 'Yün', [34, 30.5, 7], LEATHER, { ...hide, puff: [[0, 1], 0.4, [0, 2.4]], seed: 41 }),
    )
    kit.at([-26.5, 0, 61.5], lean(18), () =>
      soft(kit, 'Yün', [6.6, 30, 23], LEATHER, {
        ...hide,
        puff: [[0, 3.4], 0.5, 0.8],
        low: 0.25,
        seams: '+x-x',
        seed: 42,
      }),
    )
  })
}
