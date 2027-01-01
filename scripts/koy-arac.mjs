// Cars and the tractor of Aktaş köyü: the saloon and the estate that every village on this coast knows,
// a pickup for the tea and a red tractor. Each stands once in the model, at the origin and facing +v,
// src/koy-esya.ts sets them down on the verges. Nothing here is baked: every point keeps the way it
// faces, src/koy-isik.ts lights it. The alpha of a colour tells how it shines: 0 rubber, 0.5 lacquer,
// 1 chrome. Sizes are centimetres, u to the side, v ahead, w up.
import { Shape, cross, paint, unit } from './avlu-sekil.mjs'
import { write } from './avlu-kati.mjs'
import { ROOMS, Yapi, clamp, dot, plus, shade, sub } from './koy-sekil.mjs'

const RUBBER = paint(34, 34, 36),
  BLACK = paint(22, 22, 24),
  TRIM = paint(52, 53, 56),
  CHROME = paint(208, 210, 214),
  LAMP = paint(246, 246, 238),
  AMBER = paint(238, 138, 40),
  REAR = paint(178, 20, 18),
  PLATE = paint(240, 240, 238),
  // The coat itself is white, each car gets its own colour from the app.
  COAT = [255, 255, 255]

// A height or a width along a line of known points, rounded at none of them.
export const along = (points) => (x) => {
  if (x <= points[0][0]) return points[0][1]
  for (let k = 1; k < points.length; k++) {
    const [[a, p], [b, q]] = [points[k - 1], points[k]]
    if (x <= b) return p + ((q - p) * (x - a)) / (b - a)
  }
  return points.at(-1)[1]
}

export class Arac extends Yapi {
  constructor() {
    super(new Shape(), { at: [0, 0], z: 0 })
  }
  put(material, p, n, tint, gloss) {
    const part = this.shape.part(material === 'Boya' ? 'Köy boyası' : 'Köy parçası')
    part.n ??= []
    part.n.push(...n)
    return this.point(part, p, [0, 0], tint, gloss)
  }
  // The tools of the houses draw here too. What is dark is rubber or plastic.
  shine(material, tint, gloss) {
    return gloss ?? (material === 'Boya' ? 0.5 : Math.max(...tint) < 14 ? 0.1 : 0.3)
  }
  face(material, points, tint, { out, gloss, dim = 1 } = {}) {
    let n = [0, 0, 0]
    for (let k = 2; k < points.length; k++)
      n = plus(n, cross(sub(points[k - 1], points[0]), sub(points[k], points[0])))
    n = unit(n)
    if (out && dot(n, out) < 0) n = shade(n, -1)
    const part = this.shape.part(material === 'Boya' ? 'Köy boyası' : 'Köy parçası'),
      ids = points.map((p) => {
        const t = typeof tint === 'function' ? tint(p) : tint
        return this.put(material, p, n, shade(t, dim), this.shine(material, t, gloss))
      })
    for (let k = 2; k < ids.length; k++) part.i.push(ids[0], ids[k], ids[k - 1])
  }
  // A smooth sheet through rows of points. `out` is where it looks, a direction or a function.
  sheet(material, rows, tint, { out, gloss, dim = 1 }) {
    const part = this.shape.part(material === 'Boya' ? 'Köy boyası' : 'Köy parçası'),
      ids = rows.map((row, a) =>
        row.map((p, b) => {
          const hint = typeof out === 'function' ? out(p) : out,
            step = (i, j) => {
              // Rows may meet in one point, then the next one tells the way.
              for (let far = 1; far < 4; far++) {
                const at = (k) =>
                    i
                      ? rows[clamp(a + k * far, 0, rows.length - 1)][b]
                      : row[clamp(b + k * far, 0, row.length - 1)],
                  d = sub(at(1), at(-1))
                if (Math.hypot(...d) > 0.05) return d
              }
              return [0, 0, 0]
            }
          let n = cross(step(1, 0), step(0, 1))
          n = Math.hypot(...n) < 1e-6 ? unit(hint) : unit(n)
          if (dot(n, hint) < 0) n = shade(n, -1)
          const t = typeof tint === 'function' ? tint(p) : tint,
            k = typeof dim === 'function' ? dim(p) : dim
          return this.put(material, p, n, shade(t, k), this.shine(material, t, gloss))
        }),
      )
    for (let a = 1; a < ids.length; a++)
      for (let b = 1; b < ids[a].length; b++) {
        const quad = [ids[a - 1][b - 1], ids[a - 1][b], ids[a][b], ids[a][b - 1]]
        part.i.push(quad[0], quad[1], quad[2], quad[0], quad[2], quad[3])
      }
  }
  // A round body, smooth along its rings unless two of them stand on the same spot.
  turn(material, at, rings, tint, { around = 16, axis = [0, 0, 1], gloss, dim = 1 } = {}) {
    const side = unit(cross(axis, Math.abs(axis[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])),
      other = cross(axis, side),
      part = this.shape.part(material === 'Boya' ? 'Köy boyası' : 'Köy parçası')
    for (let k = 1; k < rings.length; k++) {
      const [[r0, w0], [r1, w1]] = [rings[k - 1], rings[k]],
        slope = unit([w1 - w0 || 1e-6, r0 - r1, 0]),
        t = typeof tint === 'function' ? tint(k) : tint,
        ids = [rings[k - 1], rings[k]].map(([r, w]) =>
          Array.from({ length: around + 1 }, (_, n) => {
            const q = (n / around) * 2 * Math.PI,
              ray = plus(shade(side, Math.cos(q)), other, Math.sin(q)),
              normal = unit(plus(shade(ray, slope[0]), axis, slope[1]))
            return this.put(
              material,
              plus(plus(at, axis, w), ray, r),
              normal,
              shade(t, dim),
              this.shine(material, t, gloss),
            )
          }),
        )
      for (let n = 0; n < around; n++) {
        const [a, b, c, d] = [ids[0][n], ids[0][n + 1], ids[1][n + 1], ids[1][n]]
        if (r0 > 1e-3) part.i.push(a, b, c)
        if (r1 > 1e-3) part.i.push(a, c, d)
      }
    }
  }
  // A window of the car. `at` holds the four corners with their places in the picture.
  pane(at, room, dim = 1) {
    this.glass(at, room, false, dim)
  }
  // Letters on a plate, standing at `mid` and read from the side `way`.
  text(line, size, mid, way) {
    write(
      {
        part: () => this.shape.part('Köy parçası'),
        point: (_, [x, y]) =>
          this.put('Parça', plus(mid, [way * x, 0, y]), [0, way, 0], paint(24, 24, 28), 0.1),
      },
      line,
      size,
      size * 0.17,
      BLACK,
    )
  }
  plate(line, w, v, way) {
    this.box('Parça', [-26, 26], way > 0 ? [v, v + 1.2] : [v - 1.2, v], [w - 5.6, w + 5.6], PLATE, {
      gloss: 0.3,
    })
    // The blue band is on the left of the one who reads.
    const blue = way > 0 ? [-25.5, -21.5] : [21.5, 25.5]
    this.face(
      'Parça',
      [
        [blue[0], v + way * 1.4, w - 5],
        [blue[1], v + way * 1.4, w - 5],
        [blue[1], v + way * 1.4, w + 5],
        [blue[0], v + way * 1.4, w + 5],
      ],
      paint(20, 60, 160),
      { out: [0, way, 0], gloss: 0.3 },
    )
    this.text(line, 5.9, [way * 2.3, v + way * 1.5, w], way)
  }
  wheel([u, v, w], r, wide, s, { rim = CHROME, cap = true, lugs = 0 } = {}) {
    const inner = r * 0.62
    this.turn(
      'Parça',
      [u - s * wide * 0.5, v, w],
      [
        [inner, 0],
        [r * 0.93, 0],
        [r, wide * 0.14],
        [r, wide * 0.86],
        [r * 0.93, wide],
        [inner, wide * 0.97],
      ],
      RUBBER,
      { axis: [s, 0, 0], around: 26, gloss: 0.06 },
    )
    // The steel wheel: a bright edge, a dished plate with holes, the cap of the axle.
    this.turn(
      'Parça',
      [u - s * wide * 0.5, v, w],
      [
        [inner + 0.6, wide * 0.97],
        [inner - 1, wide],
        [inner - 2.4, wide * 0.8],
        [inner * 0.62, wide * 0.74],
        [inner * 0.42, wide * 0.92],
        ...(cap
          ? [
              [inner * 0.36, wide * 1.04],
              [0, wide * 1.08],
            ]
          : [[0, wide * 0.92]]),
      ],
      (k) => (k === 1 || k > 4 ? CHROME : rim),
      { axis: [s, 0, 0], around: 26, gloss: 0.72 },
    )
    for (let n = 0; n < 9; n++) {
      const q = (n / 9) * 2 * Math.PI,
        at = (d, e) => [
          u + s * (wide * 0.5 * 0.56),
          v + inner * d * Math.cos(q + e),
          w + inner * d * Math.sin(q + e),
        ]
      this.face('Parça', [at(0.68, -0.13), at(0.68, 0.13), at(0.86, 0.1), at(0.86, -0.1)], BLACK, {
        out: [s, 0, 0],
        gloss: 0,
      })
    }
    for (let n = 0; n < lugs; n++) {
      const q = (n / lugs) * 2 * Math.PI,
        p = (d, e) => [
          u + s * (e - wide * 0.5),
          v + (r + 1.4) * Math.cos(q + d),
          w + (r + 1.4) * Math.sin(q + d),
        ]
      this.bar(p(0, 1), p(0.12, wide * 0.55), [2.4, 2.2], RUBBER, 'Parça', { gloss: 0.06 })
      this.bar(p(0.16, wide * 0.45), p(0.04, wide - 1), [2.4, 2.2], RUBBER, 'Parça', { gloss: 0.06 })
    }
  }
}

// Both cars and the pickup are one body with other lines. `deck` is the upper edge of the body along
// the car, `plan` how wide it is there, `cuts` the edges of pillars and windows, below and above.
const TYPES = {
  şahin: {
    long: 212,
    wide: 80,
    sill: 25,
    axles: [138, -110],
    tyre: 28.5,
    deck: [
      [-212, 84],
      [-204, 88],
      [-130, 91],
      [66, 91],
      [140, 87],
      [204, 81],
      [212, 77],
    ],
    roof: { high: 139, front: 24, back: -76, base: [70, -130], wide: 62 },
    cuts: [
      [70, 24],
      [61, 18],
      [4, -7],
      [-3, -13],
      [-68, -62],
      [-75, -68],
      [-104, -76],
      [-130, -78],
    ],
    doors: [58, 0, -66],
    boot: true,
  },
  toros: {
    long: 215,
    wide: 79,
    sill: 25,
    axles: [140, -104],
    tyre: 28.5,
    deck: [
      [-215, 90],
      [-120, 90],
      [72, 90],
      [146, 86],
      [206, 80],
      [215, 75],
    ],
    roof: { high: 143, front: 28, back: -190, base: [76, -212], wide: 61 },
    cuts: [
      [76, 28],
      [67, 22],
      [10, -2],
      [3, -8],
      [-60, -64],
      [-68, -71],
      [-186, -172],
      [-212, -192],
    ],
    doors: [62, 6, -62],
    rack: true,
  },
  kamyonet: {
    long: 236,
    wide: 88,
    sill: 38,
    axles: [150, -138],
    tyre: 36,
    deck: [
      [-236, 102],
      [-60, 102],
      [78, 102],
      [160, 98],
      [226, 90],
      [236, 84],
    ],
    roof: { high: 170, front: 26, back: -44, base: [86, -58], wide: 68 },
    cuts: [
      [86, 26],
      [76, 19],
      [-32, -30],
      [-58, -46],
    ],
    doors: [70, -30],
    bed: -60,
  },
}

function car(name) {
  const k = new Arac(),
    t = TYPES[name],
    { long, wide, sill, axles, tyre, roof } = t,
    arch = tyre + 6.5,
    deck = along(t.deck),
    plan = along([
      [-long, 0.88],
      [-long + 4, 0.93],
      [-long + 14, 0.968],
      [-long + 60, 0.992],
      [0, 1],
      [long - 60, 0.985],
      [long - 16, 0.955],
      [long - 5, 0.915],
      [long, 0.865],
    ]),
    // From the sill up: tucked in below, widest at the moulding, leaning in toward the windows.
    belly = along([
      [sill, 0.945],
      [sill + 9, 0.985],
      [sill + 28, 1],
      [sill + 42, 1],
      [sill + 54, 0.985],
      [sill + 68, 0.95],
    ]),
    u = (v, w) => wide * plan(v) * belly(w),
    lift = (v) =>
      Math.max(
        sill,
        ...axles.map((a) =>
          Math.abs(v - a) < arch ? tyre + Math.sqrt(arch * arch - (v - a) ** 2) : 0,
        ),
      )
  // The sides, with the wheel arches cut out of them.
  const stops = [
      ...new Set([
        ...t.deck.map(([v]) => v),
        ...[4, 14, 32, 60].flatMap((d) => [-long + d, long - d]),
        ...[-70, -35, 0, 35].map((v) => v),
        ...axles.flatMap((a) =>
          Array.from({ length: 15 }, (_, n) => a + arch * Math.cos((n / 14) * Math.PI)),
        ),
      ]),
    ].sort((a, b) => a - b),
    heights = [sill, sill + 5, sill + 12, sill + 28, sill + 42, sill + 54]
  // Mud from the road below, clean lacquer above.
  const worn = (p) => 0.55 + 0.45 * clamp((p[2] - sill) / 26, 0, 1)
  for (const s of [-1, 1]) {
    k.sheet(
      'Boya',
      stops.map((v) => {
        const low = lift(v),
          top = deck(v)
        return [...heights.map((w) => clamp(w, low, top)), top].map((w) => [s * u(v, w), v, w])
      }),
      COAT,
      { out: [s, 0, 0.1], dim: worn },
    )
    // The hollow of each wheel and the wheel in it.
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
      // A folded lip runs around the arch.
      for (let n = 1; n < ring.length; n++) {
        const lip = (at, o) => {
          const [v, w] = [a + (at[0] - a) * o, tyre + (at[1] - tyre) * o]
          return [s * (u(v, w) + 0.9), v, w]
        }
        k.face(
          'Boya',
          [lip(ring[n - 1], 1), lip(ring[n], 1), lip(ring[n], 1.07), lip(ring[n - 1], 1.07)],
          COAT,
          {
            out: [s, 0, 0],
            dim: 0.82,
          },
        )
      }
      k.wheel([s * (wide - 11.5), a, tyre], tyre, 17, s, { cap: name !== 'kamyonet' })
      // A flap of rubber behind the wheel.
      k.box(
        'Parça',
        [s > 0 ? wide - 22 : -wide + 5, s > 0 ? wide - 5 : -wide + 22],
        [a - arch - 1.4, a - arch - 0.4],
        [13, sill + 6],
        RUBBER,
        { gloss: 0.04 },
      )
    }
    // Joints of the doors, moulding, handles and mirror.
    const strip = (v0, v1, w0, w1, o, tint, gloss) =>
      k.face(
        'Parça',
        [
          [s * (u(v0, w0) + o), v0, w0],
          [s * (u(v1, w0) + o), v1, w0],
          [s * (u(v1, w1) + o), v1, w1],
          [s * (u(v0, w1) + o), v0, w1],
        ],
        tint,
        { out: [s, 0, 0], gloss },
      )
    for (const v of t.doors)
      for (let n = 0; n < 4; n++) {
        const [a, b] = [0, 1].map((d) => sill + 6 + ((deck(v) - sill - 7) * (n + d)) / 4)
        if (a > lift(v)) strip(v - 0.45, v + 0.45, a, b, 0.7, BLACK, 0)
      }
    strip(t.doors.at(-1), t.doors[0], sill + 5.4, sill + 6.2, 0.7, BLACK, 0)
    const [from, to] = [axles[1] + arch + 3, axles[0] - arch - 3]
    k.box(
      'Parça',
      [s > 0 ? wide - 1 : -wide - 1.5, s > 0 ? wide + 1.5 : -wide + 1],
      [from, to],
      [sill + 32, sill + 37],
      TRIM,
      { gloss: 0.2 },
    )
    for (const v of t.doors.slice(1)) {
      const w = sill + 55
      k.box(
        'Parça',
        [Math.min(s * u(v, w), s * (u(v, w) + 2.6)), Math.max(s * u(v, w), s * (u(v, w) + 2.6))],
        [v + 4, v + 18],
        [w - 1.6, w + 1.6],
        CHROME,
        { gloss: 0.9 },
      )
    }
    const [m, w] = [t.cuts[1][0] - 8, deck(0) + 3]
    k.bar([s * wide * 0.93, m, w + 1], [s * (wide + 8), m + 3, w + 5], 1.4, TRIM, 'Parça')
    k.sheet(
      'Parça',
      [
        [-9, 0.8],
        [-6, 1],
        [6, 1],
        [9, 0.8],
      ].map(([d, r]) =>
        Array.from({ length: 9 }, (_, n) => {
          const q = (n / 8) * 2 * Math.PI
          return [s * (wide + 13 + d), m + 4 + 2.6 * r * Math.cos(q), w + 8 + 6.4 * r * Math.sin(q)]
        }),
      ),
      TRIM,
      { out: (p) => [0, p[1] - m - 4, p[2] - w - 8], gloss: 0.25 },
    )
    k.face(
      'Parça',
      [
        [s * (wide + 5), m + 1.3, w + 2.6],
        [s * (wide + 21), m + 1.3, w + 2.6],
        [s * (wide + 21), m + 1.3, w + 13.4],
        [s * (wide + 5), m + 1.3, w + 13.4],
      ],
      paint(150, 164, 184),
      { out: [0, -1, 0], gloss: 1 },
    )
  }
  k.turn(
    'Boya',
    [-u(axles[1], sill + 48) + 1, axles[1] - 4, sill + 48],
    [
      [7.4, 1.2],
      [7, 1.6],
      [0, 1.7],
    ],
    COAT,
    { axis: [-1, 0, 0], dim: 0.88 },
  )
  k.face(
    'Parça',
    [
      [-wide + 6, -long + 4, sill + 2],
      [wide - 6, -long + 4, sill + 2],
      [wide - 6, long - 4, sill + 2],
      [-wide + 6, long - 4, sill + 2],
    ],
    BLACK,
    { out: [0, 0, -1], gloss: 0 },
  )
  // Bonnet and boot: gently domed, their edges a finger wide.
  const across = [-1, -0.94, -0.7, -0.35, 0, 0.35, 0.7, 0.94, 1],
    lid = (v0, v1, crown = 3.4) => {
      const row = [...new Set([v0, v1, ...stops.filter((v) => v > v0 && v < v1 && v % 1 === 0)])].sort(
        (a, b) => a - b,
      )
      const at = (c, v, o = 0) => [
        c * u(v, deck(v)),
        v,
        deck(v) + crown * (1 - c ** 4) * Math.min(1, (long + 6 - Math.abs(v)) / 30) + o,
      ]
      k.sheet(
        'Boya',
        row.map((v) => across.map((c) => at(c, v))),
        COAT,
        { out: [0, 0, 1] },
      )
      for (const c of [-0.93, 0.93])
        for (let n = 1; n < row.length; n++)
          k.face(
            'Parça',
            [
              at(c - 0.005, row[n - 1], 0.2),
              at(c + 0.005, row[n - 1], 0.2),
              at(c + 0.005, row[n], 0.2),
              at(c - 0.005, row[n], 0.2),
            ],
            BLACK,
            { out: [0, 0, 1], gloss: 0 },
          )
    }
  lid(roof.base[0] - 8, long)
  if (t.boot) lid(-long, roof.base[1] + 8, 2.4)

  // Nose and tail: `spot` is a place on them, `o` centimetres before the paint.
  const bow = (c) => 5 * (1 - c * c),
    spot =
      (way) =>
      (c, w, o = 0) => {
        const v = way * long
        return [c * u(v, Math.min(w, deck(v))), v + way * (bow(c) + o), w]
      },
    field = (way, [c0, c1], [w0, w1], o, tint, gloss, material = 'Parça') => {
      const n = Math.max(1, Math.round(Math.abs(c1 - c0) * 7)),
        at = spot(way)
      k.sheet(
        material,
        Array.from({ length: n + 1 }, (_, q) => {
          const c = c0 + ((c1 - c0) * q) / n
          return [at(c, w0, o), at(c, w1, o)]
        }),
        tint,
        { out: [0, way, 0], gloss },
      )
    }
  for (const way of [1, -1]) {
    const v = way * long,
      at = spot(way),
      high = deck(v)
    k.sheet(
      'Boya',
      across.map((c) =>
        [sill + 4, sill + 20, high - 14, high, high + 3 * (1 - c ** 4)].map((w) => at(c, w)),
      ),
      COAT,
      { out: [0, way, 0.1], dim: worn },
    )
    // A bumper wraps around both corners.
    const o = name === 'kamyonet' ? 7 : 6,
      path = [
        [-1, long - 34, -1, 0],
        [-1, long - 10, -1, 0.1],
        [-0.965, long + 1, -0.8, 0.6],
        [-0.86, long + 4, -0.3, 0.95],
        [-0.45, long + 5, -0.1, 1],
        [0, long + 6, 0, 1],
      ],
      whole = [
        ...path,
        ...path
          .slice(0, -1)
          .toReversed()
          .map(([a, b, c, d]) => [-a, b, -c, d]),
      ],
      profile = [
        [-3, 0],
        [o - 1.2, 0.6],
        [o, 3],
        [o, 11],
        [o - 1.2, 13.4],
        [-3, 14],
      ],
      w0 = sill + 7
    k.sheet(
      'Parça',
      whole.map(([c, y, nu, nv]) =>
        profile.map(([d, w]) => [c * wide * 0.985 + nu * d, way * (y + nv * d), w0 + w]),
      ),
      name === 'kamyonet' ? CHROME : TRIM,
      {
        out: (p) => [p[0] / 40, way * (Math.abs(p[1]) > long - 12 ? 1 : 0), (p[2] - w0 - 7) / 6],
        gloss: name === 'kamyonet' ? 0.9 : 0.24,
      },
    )
    if (name !== 'kamyonet')
      k.sheet(
        'Parça',
        whole.map(([c, y, nu, nv]) =>
          [5.6, 8.4].map((w) => [
            c * wide * 0.985 + nu * (o + 0.3),
            way * (y + nv * (o + 0.3)),
            w0 + w,
          ]),
        ),
        CHROME,
        { out: (p) => [p[0] / 40, way, 0], gloss: 0.95 },
      )
    k.plate(
      '53 AK 053',
      way > 0 || name === 'kamyonet' ? w0 + 7 : high - 19,
      way * (long + (way > 0 || name === 'kamyonet' ? 13 : 5.4)),
      way,
    )
  }
  // The face of the car: a black grille with bright bars between the lamps.
  const nose = deck(long),
    [g0, g1] = [nose - 20, nose - 4]
  field(1, [-0.9, 0.9], [g0 - 1, g1 + 1], 0.4, BLACK, 0.05)
  for (const w of [g0 - 1, g1 + 0.2]) field(1, [-0.9, 0.9], [w, w + 1], 1.1, CHROME, 0.95)
  for (let w = g0 + 2.4; w < g1 - 1; w += 2.6) field(1, [-0.48, 0.48], [w, w + 0.8], 0.9, CHROME, 0.8)
  field(1, [-0.055, 0.055], [g0 + 4, g1 - 4], 1.6, CHROME, 1)
  for (const s of [-1, 1]) {
    const lamp = (a, b) => (s > 0 ? [a, b] : [-b, -a])
    field(1, lamp(0.51, 0.79), [g0 + 0.6, g1 - 0.6], 0.9, CHROME, 1)
    field(1, lamp(0.53, 0.77), [g0 + 1.8, g1 - 1.8], 1.5, LAMP, 0.62)
    for (const c of [0.59, 0.65, 0.71])
      field(1, lamp(c, c + 0.004), [g0 + 1.8, g1 - 1.8], 1.7, CHROME, 0.4)
    field(1, lamp(0.8, 0.9), [g0 + 0.6, g1 - 0.6], 1.2, AMBER, 0.6)
    // The lamps at the back: red, amber, a white field for the reverse.
    const high = deck(-long),
      [a, b] = t.boot || name === 'toros' ? [high - 21, high - 5] : [high - 34, high - 6]
    if (t.boot) {
      field(-1, lamp(0.5, 0.95), [a - 1, b + 1], 0.4, BLACK, 0.2)
      field(-1, lamp(0.51, 0.64), [a, b], 0.9, REAR, 0.62)
      field(-1, lamp(0.65, 0.76), [a, b], 0.9, LAMP, 0.55)
      field(-1, lamp(0.77, 0.94), [a, b], 0.9, REAR, 0.62)
      field(-1, lamp(0.77, 0.94), [b - 5, b], 1.1, AMBER, 0.6)
    } else {
      field(-1, lamp(0.76, 0.95), [a - 1, b + 1], 0.4, BLACK, 0.2)
      field(-1, lamp(0.77, 0.94), [a, a + (b - a) * 0.5], 0.9, REAR, 0.62)
      field(-1, lamp(0.77, 0.94), [a + (b - a) * 0.52, a + (b - a) * 0.76], 0.9, AMBER, 0.6)
      field(-1, lamp(0.77, 0.94), [a + (b - a) * 0.78, b], 0.9, LAMP, 0.55)
    }
  }
  k.turn(
    'Parça',
    [-wide * 0.55, -long - 9, sill - 3],
    [
      [2.6, 0],
      [2.6, 26],
      [2, 26],
      [2, 2],
      [0, 2],
    ],
    paint(96, 92, 88),
    { axis: [0, 1, 0], around: 10, gloss: 0.6 },
  )

  // The cabin: pillars and windows stand between the edge of the body and the rail of the roof.
  const rail = roof.high - 7,
    [r0, r1] = [roof.back, roof.front],
    base = (v) => u(v, deck(v)) - 2.4,
    pillar = (s, [low, up], h, o = 0) => {
      const t0 = [s * (base(low) - o), low, deck(low) - 1],
        t1 = [s * (roof.wide - o), up, rail]
      return plus(shade(t0, 1 - h), t1, h)
    }
  for (const s of [-1, 1]) {
    const far = t.cuts.at(-1)[0],
      span = t.cuts[0][0] - far
    for (let n = 1; n < t.cuts.length; n++) {
      const [a, b] = [t.cuts[n - 1], t.cuts[n]],
        quad = (h0, h1, o) => [
          pillar(s, a, h0, o),
          pillar(s, b, h0, o),
          pillar(s, b, h1, o),
          pillar(s, a, h1, o),
        ]
      if (n % 2) {
        k.face('Boya', quad(0, 1, 0), COAT, { out: [s, 0, 0.35] })
        continue
      }
      // Rubber around the glass, which lies a little deeper.
      k.face('Parça', quad(0, 1, 0.9), BLACK, { out: [s, 0, 0.35], gloss: 0.05 })
      const inset = (p, q, h, d) => {
          const m = [p[0] + (q[0] - p[0]) * d, p[1] + (q[1] - p[1]) * d]
          return pillar(s, m, h, 0.5)
        },
        corner = [
          [inset(a, b, 0.05, 0.03), 0.05],
          [inset(b, a, 0.05, 0.03), 0.05],
          [inset(b, a, 0.95, 0.03), 0.95],
          [inset(a, b, 0.95, 0.03), 0.95],
        ]
      k.pane(
        corner.map(([p, h]) => [p, (p[1] - far) / span, h]),
        ROOMS.araç,
      )
    }
  }
  // Windscreen and rear window, bent a little from side to side.
  for (const [low, up, way] of [
    [roof.base[0], r1, 1],
    [roof.base[1], r0, -1],
  ]) {
    const n = 6,
      at = (c, h, o = 0) => {
        const v = low + (up - low) * h,
          half = base(low) + (roof.wide - base(low)) * h
        return [
          c * (half - 0.6),
          v + way * (5 * (1 - c * c) * (1 - 0.4 * h) + o),
          deck(low) - 1 + (rail + 3 * (1 - c ** 4) - deck(low) + 1) * h,
        ]
      }
    const strip = (c0, c1, h0, h1, o, tint, gloss) =>
      k.face('Parça', [at(c0, h0, o), at(c1, h0, o), at(c1, h1, o), at(c0, h1, o)], tint, {
        out: [0, way, 0.4],
        gloss,
      })
    for (let q = 0; q < n; q++) {
      const [c0, c1] = [q, q + 1].map((v) => -1 + (2 * v) / n)
      strip(c0, c1, 0, 1, -0.5, BLACK, 0.05)
      const [e0, e1] = [Math.max(c0, -0.94), Math.min(c1, 0.94)]
      k.pane(
        [
          [e0, 0.06],
          [e1, 0.06],
          [e1, 0.94],
          [e0, 0.94],
        ].map(([c, h]) => [at(c, h, 0), 0.5 - way * c * 0.5, h]),
        ROOMS['araç ön'],
      )
    }
    if (way > 0)
      for (const c of [-0.55, 0.1])
        k.bar(at(c, 0.03, 1), at(c + 0.46, 0.13, 1), 0.7, BLACK, 'Parça', { gloss: 0.1 })
  }
  // The roof, domed both ways, with a gutter along its rail.
  const rows = [r1, r1 - 8, r1 + (r0 - r1) * 0.33, r1 + (r0 - r1) * 0.66, r0 + 8, r0],
    top = (v, c) => {
      const e = (v - (r0 + r1) / 2) / ((r1 - r0) / 2)
      return rail + (roof.high - rail) * (1 - c ** 6) * (1 - 0.45 * e ** 4)
    }
  k.sheet(
    'Boya',
    rows.map((v) =>
      [-1, -0.96, -0.86, -0.5, 0, 0.5, 0.86, 0.96, 1].map((c) => [c * roof.wide, v, top(v, c)]),
    ),
    COAT,
    { out: [0, 0, 1] },
  )
  for (const s of [-1, 1])
    k.bar(
      [s * (roof.wide + 0.4), r0, rail],
      [s * (roof.wide + 0.4), r1, rail],
      0.9,
      name === 'toros' ? TRIM : CHROME,
      'Parça',
      { gloss: 0.7 },
    )
  k.bar([-roof.wide + 6, r1 - 3, rail + 4], [-roof.wide - 6, r1 - 40, rail + 62], 0.35, CHROME, 'Parça')
  if (t.rack) {
    // A rack on the roof with two sacks of tea under a rope.
    const w = roof.high + 9
    for (const s of [-1, 1]) k.bar([s * 50, r0 + 24, w], [s * 50, r1 - 22, w], 1.2, CHROME, 'Parça')
    for (let v = r0 + 26; v < r1 - 20; v += 30) {
      k.bar([-50, v, w], [50, v, w], 1.1, CHROME, 'Parça')
      for (const s of [-1, 1]) k.bar([s * 56, v, w - 11], [s * 50, v, w], 1, CHROME, 'Parça')
    }
    sack(k, [-20, -110, w + 1], 0.4, 1)
    sack(k, [24, -96, w + 1], 0.1, 0.94)
  }
  if (t.bed) {
    // The open bed: floor, inner walls, their upper edge, the tailgate and a load of tea.
    const [b0, b1, floor] = [-long + 3, t.bed, 66],
      in0 = wide - 9
    k.face(
      'Parça',
      [
        [-in0, b0, floor],
        [in0, b0, floor],
        [in0, b1, floor],
        [-in0, b1, floor],
      ],
      TRIM,
      { out: [0, 0, 1], gloss: 0.1 },
    )
    const wall = (a, b, out) =>
      k.face(
        'Boya',
        [
          [...a, floor],
          [...b, floor],
          [...b, deck(-100)],
          [...a, deck(-100)],
        ],
        COAT,
        { out, dim: 0.62 },
      )
    wall([-in0, b0], [-in0, b1], [1, 0, 0])
    wall([in0, b0], [in0, b1], [-1, 0, 0])
    wall([-in0, b0], [in0, b0], [0, 1, 0])
    wall([-in0, b1], [in0, b1], [0, -1, 0])
    const edge = (a, b) => k.box('Boya', a, b, [deck(-100) - 1.5, deck(-100) + 1], COAT)
    edge([-wide + 3, -in0], [b0 - 3, b1])
    edge([in0, wide - 3], [b0 - 3, b1])
    edge([-in0, in0], [b0 - 7, b0])
    k.box('Boya', [-wide + 6, wide - 6], [b1, b1 + 4], [60, deck(-100) + 2], COAT)
    ;[
      [-38, -190, 0.2],
      [36, -196, 1.3],
      [-34, -132, 1.5],
      [40, -138, 0.1],
      [2, -92, 0],
    ].forEach(([x, y, q]) => sack(k, [x, y, floor], q, 1.12))
    sack(k, [-4, -164, floor + 34], 0.7, 1.1)
  }
  return k.shape
}
// A jute sack full of tea leaves, its mouth tied with a string.
function sack(k, [u, v, w], turn, size) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    jute = paint(184, 156, 112),
    rows = [
      [0.8, 0],
      [1, 0.12],
      [1.04, 0.36],
      [0.99, 0.6],
      [0.8, 0.78],
      [0.44, 0.88],
      [0.15, 0.93],
      [0.13, 0.98],
      [0.27, 1.12],
    ].map(([r, h], a) =>
      Array.from({ length: 17 }, (_, n) => {
        const q = (n / 16) * 2 * Math.PI,
          bulge = 1 + 0.07 * Math.sin(q * 4 + a) + 0.05 * Math.sin(q * 7 + 2 * a),
          x = 36 * r * bulge * Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** 0.75,
          y = 30 * r * bulge * Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.75
        return [u + (x * c - y * s) * size, v + (x * s + y * c) * size, w + 40 * h * size]
      }),
    )
  k.sheet('Parça', rows, (p) => shade(jute, 0.9 + 0.12 * Math.sin(p[0] * 0.7 + p[1] * 0.5)), {
    out: (p) => [p[0] - u, p[1] - v, (p[2] - w - 14) * 0.8],
    gloss: 0.02,
    dim: (p) => 0.55 + 0.45 * clamp((p[2] - w) / 16, 0, 1),
  })
}

function tractor() {
  const k = new Arac(),
    red = paint(186, 30, 24),
    seat = (points, tint, gloss, out) => k.sheet('Parça', points, tint, { out, gloss })
  // The bonnet: one curved sheet from side to side, open at the grille.
  const hood = [
    [24, 32],
    [60, 33],
    [140, 32],
    [178, 30],
    [190, 27],
  ].map(([v, r]) =>
    Array.from({ length: 11 }, (_, n) => {
      const q = Math.PI * (1.12 - (n / 10) * 1.24),
        x = Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** 0.5,
        y = Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.5
      return [r * x, v, 112 + (30 - (v > 170 ? 4 : 0)) * y]
    }),
  )
  seat(hood, red, 0.5, (p) => [p[0], 0, p[2] - 112])
  k.box('Parça', [-26, 26], [188, 191], [90, 134], BLACK, { gloss: 0.1 })
  for (let w = 94; w < 134; w += 5) k.box('Parça', [-25, 25], [191, 192.2], [w, w + 1.6], CHROME)
  for (const s of [-1, 1]) {
    k.turn(
      'Parça',
      [s * 32, 176, 124],
      [
        [0, 0],
        [8, 4],
        [9, 14],
        [8, 15],
        [0, 16.4],
      ],
      (n) => (n > 2 ? LAMP : red),
      { axis: [0, 1, 0], around: 14, gloss: 0.6 },
    )
    k.box('Parça', [s * 30 - 1, s * 30 + 1], [70, 150], [118, 121], PLATE, { gloss: 0.3 })
  }
  // Engine, gearbox and axles below it.
  k.box('Parça', [-22, 22], [30, 180], [56, 92], TRIM, { gloss: 0.12 })
  k.box('Parça', [-16, 16], [40, 170], [92, 100], BLACK, { gloss: 0.1 })
  k.box('Parça', [-27, 27], [-104, 30], [52, 92], shade(TRIM, 0.8), { gloss: 0.12 })
  for (let v = 50; v < 160; v += 22)
    k.box('Parça', [-29, 29], [v, v + 12], [70, 88], shade(TRIM, 1.5), { gloss: 0.2 })
  k.bar([-52, 140, 40], [52, 140, 40], [6, 5], TRIM, 'Parça')
  k.bar([-58, -72, 74], [58, -72, 74], [9, 9], TRIM, 'Parça')
  k.turn(
    'Parça',
    [20, 118, 0],
    [
      [3.4, 138],
      [3.4, 168],
      [6.4, 171],
      [6.4, 205],
      [3, 208],
      [3, 226],
      [2.4, 226],
      [2.4, 220],
      [0, 220],
    ],
    paint(72, 66, 62),
    { around: 14, gloss: 0.3 },
  )
  // Wheel, levers, gauges, the seat on its spring.
  k.box('Parça', [-22, 22], [18, 26], [96, 134], BLACK, { gloss: 0.15 })
  k.bar([0, 16, 104], [0, -8, 142], 2, TRIM, 'Parça')
  k.turn(
    'Parça',
    [0, -10, 144],
    [
      [18.4, 0],
      [20.4, -1.5],
      [22, 0],
      [20.4, 1.5],
      [18.4, 0],
    ],
    BLACK,
    { axis: unit([0, -0.5, 0.86]), around: 24, gloss: 0.3 },
  )
  for (const q of [0.5, 2.6, 4.7])
    k.bar(
      [0, -10, 144],
      [19 * Math.cos(q), -10 + 16.4 * Math.sin(q), 144 + 9.5 * Math.sin(q)],
      0.8,
      CHROME,
      'Parça',
    )
  for (const [u, v] of [
    [-13, 4],
    [14, -2],
  ]) {
    k.bar([u, v, 90], [u * 1.2, v - 8, 122], 0.9, CHROME, 'Parça')
    k.turn(
      'Parça',
      [u * 1.2, v - 8, 120],
      [
        [0, 0],
        [2.8, 2],
        [2.8, 4],
        [0, 6],
      ],
      BLACK,
      { around: 8, gloss: 0.4 },
    )
  }
  const cushion = (v0, v1, w0, w1, lean) =>
    k.sheet(
      'Parça',
      [
        [0.7, 0],
        [1, 0.3],
        [1, 0.7],
        [0.8, 1],
        [0, 1.04],
      ].map(([r, h]) =>
        Array.from({ length: 17 }, (_, n) => {
          const q = (n / 16) * 2 * Math.PI,
            mid = (v0 + v1) / 2
          return [
            24 * r * Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** 0.5,
            mid +
              ((v1 - v0) / 2) * r * Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.5 -
              lean * h,
            w0 + (w1 - w0) * h,
          ]
        }),
      ),
      paint(58, 48, 42),
      { out: (p) => [p[0], p[1] - (v0 + v1) / 2, 12], gloss: 0.16 },
    )
  cushion(-84, -42, 104, 114, 0)
  cushion(-94, -82, 114, 150, 7)
  k.box('Parça', [-10, 10], [-76, -50], [90, 104], TRIM)
  for (const s of [-1, 1]) {
    // Steps, mudguards over the big wheels with their lamps.
    k.box('Parça', [s * 40 - 13, s * 40 + 13], [-14, 22], [52, 55], TRIM, { gloss: 0.1 })
    const at = (q, u, r = 86) => [s * u, -72 + r * Math.cos(q), 74 + r * Math.sin(q)],
      ways = Array.from({ length: 13 }, (_, n) => 0.2 + (n / 12) * 2.55)
    seat(
      ways.map((q) => [at(q, 42), at(q, 62), at(q, 82), at(q, 86, 82)]),
      red,
      0.5,
      (p) => [0, p[1] + 72, p[2] - 74],
    )
    seat(
      ways.map((q) => [at(q, 42), at(q, 42, 52)]),
      shade(red, 0.8),
      0.4,
      [-s, 0, 0],
    )
    const [, v, w] = at(2.5, 64)
    k.box('Parça', [s * 66 - 7, s * 66 + 7], [v - 5, v], [w - 4, w + 5], REAR, { gloss: 0.6 })
    k.wheel([s * 65, -72, 74], 74, 36, s, { rim: paint(226, 176, 40), cap: false, lugs: 18 })
    k.wheel([s * 56, 140, 39], 39, 20, s, { rim: paint(226, 176, 40), cap: false, lugs: 16 })
    // The bow over the seat.
    k.bar([s * 38, -108, 92], [s * 38, -108, 226], 3, BLACK, 'Parça', { gloss: 0.4 })
  }
  k.bar([-41, -108, 226], [41, -108, 226], 3, BLACK, 'Parça', { gloss: 0.4 })
  for (const s of [-1, 1]) k.bar([s * 14, -100, 50], [s * 26, -128, 40], 2, TRIM, 'Parça')
  k.plate('53 AK 054', 92, -118, -1)
  return k.shape
}

// The same cars from afar: a body, a band of glass and a roof in a few faces.
function plain(name) {
  const k = new Arac(),
    { long, wide, sill, roof, axles, tyre, bed } = TYPES[name],
    deck = along(TYPES[name].deck),
    ring = (v, half) => [
      [-half, v, sill],
      [-half * 1.03, v, sill + 34],
      [-half * 0.97, v, deck(v)],
      [half * 0.97, v, deck(v)],
      [half * 1.03, v, sill + 34],
      [half, v, sill],
    ],
    rows = [
      [-long - 5, wide * 0.88],
      [-long + 12, wide * 0.97],
      [bed ?? 0, wide * 0.99],
      [long - 14, wide * 0.95],
      [long + 5, wide * 0.86],
    ].map(([v, half]) => ring(v, half))
  for (let n = 1; n < rows.length; n++)
    for (let q = 1; q < 6; q++)
      k.face('Boya', [rows[n - 1][q - 1], rows[n - 1][q], rows[n][q], rows[n][q - 1]], COAT, {
        out: [rows[n][q][0] + rows[n][q - 1][0], 0, q === 3 ? 90 : 4],
      })
  k.face('Boya', rows[0], COAT, { out: [0, -1, 0], dim: 0.8 })
  k.face('Boya', rows.at(-1), COAT, { out: [0, 1, 0], dim: 0.6 })
  const [b0, b1] = roof.base,
    low = wide * 0.9,
    corner = (s, v, up) => [s * (up ? roof.wide : low), v, up ? roof.high - 3 : deck(v)]
  for (const s of [-1, 1])
    k.face(
      'Parça',
      [corner(s, b1, 0), corner(s, b0, 0), corner(s, roof.front, 1), corner(s, roof.back, 1)],
      paint(70, 80, 96),
      {
        out: [s, 0, 0.3],
        gloss: 0.6,
      },
    )
  for (const [b, r, way] of [
    [b0, roof.front, 1],
    [b1, roof.back, -1],
  ])
    k.face(
      'Parça',
      [corner(-1, b, 0), corner(1, b, 0), corner(1, r, 1), corner(-1, r, 1)],
      paint(70, 80, 96),
      {
        out: [0, way, 0.4],
        gloss: 0.6,
      },
    )
  k.face(
    'Boya',
    [
      corner(-1, roof.back, 1),
      corner(1, roof.back, 1),
      corner(1, roof.front, 1),
      corner(-1, roof.front, 1),
    ],
    COAT,
    { out: [0, 0, 1] },
  )
  for (const s of [-1, 1])
    for (const a of axles)
      k.turn(
        'Parça',
        [s * (wide - 16), a, tyre],
        [
          [tyre, 0],
          [tyre, 17.5],
          [0, 17.5],
        ],
        (n) => (n > 1 ? shade(RUBBER, 2.4) : RUBBER),
        { axis: [s, 0, 0], around: 10, gloss: 0.1 },
      )
  return k.shape
}

export const cars = () =>
  Object.fromEntries([
    ...Object.keys(TYPES).flatMap((name) => [
      [name, car(name)],
      [name + ' uzaktan', plain(name)],
    ]),
    ['traktör', tractor()],
  ])
