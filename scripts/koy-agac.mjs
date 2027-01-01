// Trees, bushes and all small plants. Each kind is drawn once, trees 10 m high with their foot at the
// origin, and then set down many times in another size, turn and tone. A tree grows the way a real one
// does: trunk, branches, side branches, and on these the photographs of leafy twigs. The light of the
// evening sun and the shade within the crown are worked into the colours.
import { cross, mix, paint, random, unit } from './avlu-sekil.mjs'
import { CELLS, FIELD } from './koy-doku.mjs'
import { clamp, dot, plus, shade, sub } from './koy-sekil.mjs'

const SUN = unit([-0.62, 0.38, 0.69]),
  // Colours of the light: the low sun and the blue sky opposite.
  WARM = [255, 234, 184],
  COOL = [164, 190, 204],
  DEEP = [58, 76, 66]
// What a leaf shows that looks along `n`. `open` is 0 deep in the crown and 1 at its rim.
const lit = (n, open, own = 1) => {
  const sun = Math.max(0, dot(n, SUN)) * open ** 1.6,
    sky = (0.42 + 0.3 * n[2]) * (0.35 + 0.65 * open)
  return [0, 1, 2].map((k) => own * (DEEP[k] * 0.55 + COOL[k] * sky + WARM[k] * 0.62 * sun))
}
// The soft edges of a field stay out of sight.
const EDGE = 0.002

export class Bitki {
  parts = new Map()
  part(name) {
    if (!this.parts.has(name)) this.parts.set(name, { p: [], t: [], c: [], i: [] })
    return this.parts.get(name)
  }
  put(part, at, uv, tint) {
    part.p.push(...at)
    part.t.push(...uv)
    part.c.push(...tint.map((v) => clamp(Math.round(v), 0, 255)), 255)
    return part.p.length / 3 - 1
  }
  // Rows of points become a sheet. `rows[k]` are points from left to right.
  sheet(part, rows) {
    for (let k = 1; k < rows.length; k++)
      for (let n = 1; n < rows[k].length; n++) {
        const [a, b, c, d] = [rows[k - 1][n - 1], rows[k - 1][n], rows[k][n], rows[k][n - 1]]
        // Where a row is a single point, half of the triangles would be empty.
        const same = (u, v) => [0, 1, 2].every((q) => part.p[u * 3 + q] === part.p[v * 3 + q])
        if (!same(a, b)) part.i.push(a, c, b)
        if (!same(c, d)) part.i.push(a, d, c)
      }
  }
  // A twig on a card that bends in `steps`: its foot, the way it grows, the way it is wide. The
  // picture stands upright along the twig. `sink` is how far the tip hangs down, in lengths.
  twig(foot, way, side, long, wide, name, tint, { sink = 0.12, steps = 2, from = 0, to = 1 } = {}) {
    const part = this.part('Yaprak'),
      [cu, cv] = CELLS[name],
      rows = []
    for (let k = 0; k <= steps; k++) {
      const t = k / steps,
        mid = plus(plus(foot, way, long * t), [0, 0, -1], long * sink * t * t),
        v = cv + FIELD - EDGE - (from + (to - from) * t) * (FIELD - 2 * EDGE)
      rows.push(
        [-1, 1].map((n) => {
          const p = plus(mid, side, (n * wide) / 2)
          return this.put(part, p, [cu + EDGE + ((n + 1) / 2) * (FIELD - 2 * EDGE), v], tint(p, t))
        }),
      )
    }
    this.sheet(part, rows)
  }
  // A round body of bark along a path, thinner toward its end.
  limb(path, radius, tint, around = 7, turns = 1) {
    const part = this.part('Kabuk'),
      rows = []
    let side = null,
      far = 0
    path.forEach((at, k) => {
      const way = unit(sub(path[Math.min(k + 1, path.length - 1)], path[Math.max(k - 1, 0)]))
      side = unit(side ? plus(side, way, -dot(side, way)) : cross(way, [0.1, 0.94, 0.2]))
      const other = cross(way, side)
      if (k) far += Math.hypot(...sub(at, path[k - 1]))
      rows.push(
        Array.from({ length: around + 1 }, (_, n) => {
          const q = ((n % around) / around) * 2 * Math.PI,
            ray = plus(shade(side, Math.cos(q)), other, Math.sin(q)),
            p = plus(at, ray, radius[k])
          return this.put(part, p, [(n / around) * turns, far / 210], tint(ray, p))
        }),
      )
    })
    this.sheet(part, rows)
  }
  // An uneven ball, for fruit, stones and the dark inside of a bush.
  lump(
    material,
    mid,
    r,
    tint,
    rand,
    { rows = 4, around = 6, flat = 0.9, rough = 0.12, size = 90 } = {},
  ) {
    const part = this.part(material),
      own = Array.from({ length: rows + 1 }, () =>
        Array.from({ length: around }, () => 1 - rough + 2 * rough * rand()),
      ),
      ids = own.map((row, k) =>
        Array.from({ length: around + 1 }, (_, n) => {
          const v = (k / rows) * Math.PI,
            q = ((n % around) / around) * 2 * Math.PI + k * 0.5,
            // Top and bottom are one point.
            far = r * (k % rows ? row[n % around] : 1),
            d = [Math.sin(v) * Math.cos(q), Math.sin(v) * Math.sin(q), Math.cos(v)]
          return this.put(
            part,
            [mid[0] + far * d[0], mid[1] + far * d[1], mid[2] + far * flat * d[2]],
            [((n / around) * 2 * Math.PI * r) / size, (v * r) / size],
            tint(d),
          )
        }),
      )
    for (let k = 1; k <= rows; k++)
      for (let n = 0; n < around; n++) {
        if (k > 1) part.i.push(ids[k - 1][n], ids[k - 1][n + 1], ids[k][n + 1])
        if (k < rows) part.i.push(ids[k - 1][n], ids[k][n + 1], ids[k][n])
      }
  }
}

const between = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t),
  // A place on a path of points, `t` from 0 to 1.
  along = (path, t) => {
    const at = clamp(t, 0, 1) * (path.length - 1),
      k = Math.min(path.length - 2, Math.floor(at))
    return between(path[k], path[k + 1], at - k)
  }

// A leafy tree. `stems` are its trunks: paths with the thickness at the foot. The crown reaches from
// `low` to `high`, `wide` is its half width and `profile` its outline from bottom to top.
export function leafy({
  seed,
  cells,
  stems,
  low,
  high,
  wide,
  profile,
  branches = 18,
  forks = 4,
  size = 150,
  bark = [150, 136, 116],
  green = [1, 1, 1],
  rise = 0.55,
  sink = 0.16,
  fruit,
  climb,
}) {
  const s = new Bitki(),
    rand = random(seed),
    mid = [0, 0, (low + high) / 2],
    half = (high - low) / 2,
    // How far out in the crown a place lies, and where it looks.
    out = (p) => {
      const d = [(p[0] - mid[0]) / wide, (p[1] - mid[1]) / wide, (p[2] - mid[2]) / half]
      return [Math.min(1, Math.hypot(...d)), unit(d)]
    },
    wood = (ray, p) => {
      const [open] = p[2] > low ? out(p) : [1]
      return bark.map((v, k) => (v * lit(ray, 0.35 + 0.4 * open, 0.9)[k]) / 200)
    },
    leaves = (foot, way, look, long, own) => {
      const side = unit(cross(way, look))
      s.twig(
        foot,
        way,
        side,
        long,
        long * (0.92 + 0.16 * rand()),
        cells[Math.floor(rand() * cells.length)],
        (p, t) => {
          const [open, d] = out(p)
          // The lower ends lie in the shade of the leaves above them.
          return lit(unit(plus(d, look, 0.45)), clamp(open ** 1.7 * (0.72 + 0.34 * t), 0, 1), own).map(
            (v, k) => v * green[k],
          )
        },
        { sink },
      )
    }
  stems.forEach(({ path, girth, share = 1 }, one) => {
    const n = path.length,
      thick = (t) => girth * (1 - 0.86 * t ** 0.8)
    // The foot spreads into the ground.
    const foot = path[0],
      whole = [
        plus(foot, [0, 0, -1], 45),
        plus(foot, [0, 0, 1], 4),
        plus(foot, [0, 0, 1], 38),
        ...path.slice(1),
      ]
    s.limb(
      whole,
      [
        girth * 1.75,
        girth * 1.5,
        girth * 1.12,
        ...path.slice(1).map((_, k) => thick((k + 1) / (n - 1))),
      ],
      wood,
      girth > 16 ? 10 : 7,
      girth > 24 ? 2 : 1,
    )
    const count = Math.round(branches * share),
      turn = rand() * 6.3
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count,
        z = low + (high - low) * (0.03 + 0.95 * t),
        q = turn + k * 2.39996 + 0.5 * (rand() - 0.5),
        reach = wide * profile(t) * (0.8 + 0.32 * rand()),
        // Where the trunk is at this height, and lower down where the branch leaves it.
        axis = path.reduce((a, b) => (Math.abs(b[2] - z) < Math.abs(a[2] - z) ? b : a)),
        end = [axis[0] * 0.55 + reach * Math.cos(q), axis[1] * 0.55 + reach * Math.sin(q), z],
        start = Math.max(path[0][2] + low * 0.55, z - reach * rise - Math.min(40, low)),
        at = clamp((start - path[0][2]) / (path.at(-1)[2] - path[0][2]), 0, 0.97),
        from = along(path, at),
        way = [0, 0.36, 0.7, 1].map((u) =>
          plus(
            between(from, end, u),
            [18 * (rand() - 0.5), 18 * (rand() - 0.5), reach * 0.16 * Math.sin(Math.PI * u)],
            u % 1 ? 1 : 0,
          ),
        ),
        first = Math.max(3, thick(at) * 0.52)
      s.limb(way, [first, first * 0.68, first * 0.42, first * 0.16], wood, 5)
      const ahead = unit(sub(way[3], way[2])),
        outward = unit([Math.cos(q), Math.sin(q), 0.25])
      leaves(
        way[3],
        unit(plus(ahead, [0, 0, 1], 0.25)),
        unit(plus(outward, [rand() - 0.5, rand() - 0.5, 0.7], 0.9)),
        size * (0.95 + 0.25 * rand()),
        0.92 + 0.2 * rand(),
      )
      for (let m = 0; m < forks; m++) {
        const u = 0.34 + (0.62 * (m + 0.6 * rand())) / forks,
          p = along(way, u),
          hand = (m + k) % 2 ? 1 : -1,
          bend = hand * (0.55 + 0.6 * rand()),
          dir = unit([
            ahead[0] * Math.cos(bend) - ahead[1] * Math.sin(bend),
            ahead[0] * Math.sin(bend) + ahead[1] * Math.cos(bend),
            ahead[2] * 0.5 + 0.15 + 0.5 * rand(),
          ]),
          far = reach * (0.42 - 0.2 * u) * (0.8 + 0.4 * rand()) + size * 0.2,
          tip = plus(p, dir, far)
        s.limb([p, tip], [first * 0.3, first * 0.1], wood, 3)
        for (const [v, spin] of [
          [0.3, -0.9],
          [0.62, 0.9],
          [1, 0.1],
        ]) {
          const a = spin * hand + 0.7 * (rand() - 0.5)
          leaves(
            plus(p, dir, far * v),
            unit([
              dir[0] * Math.cos(a) - dir[1] * Math.sin(a),
              dir[0] * Math.sin(a) + dir[1] * Math.cos(a),
              dir[2] + 0.5 * (rand() - 0.35),
            ]),
            unit(plus(outward, [rand() - 0.5, rand() - 0.5, 0.35 + rand()], 1.1)),
            size * (0.78 + 0.36 * rand()),
            0.86 + 0.28 * rand(),
          )
        }
        if (fruit && (m + k) % 2 === 0) {
          const hang = plus(plus(p, dir, far * 0.7), [0, 0, -1], fruit.size * 1.7)
          s.lump(
            'Renk',
            hang,
            fruit.size,
            (d) => lit(d, 0.5 + 0.4 * d[2]).map((v, n) => (v * fruit.tint[n]) / 175),
            rand,
            {
              rows: 4,
              around: 7,
              flat: 0.94,
              rough: 0.04,
            },
          )
        }
      }
    }
    // The top of the trunk ends in leaves too.
    for (let k = 0; k < 4; k++) {
      const q = turn + k * 1.6
      leaves(
        plus(path.at(-1), [0, 0, -1], size * 0.35),
        unit([0.95 * Math.cos(q), 0.95 * Math.sin(q), 1]),
        unit([Math.cos(q + 1.2), Math.sin(q + 1.2), 0.8]),
        size * 0.86,
        1,
      )
    }
    // Ivy climbs up the shady side.
    if (climb && !one)
      for (let k = 0; k < 15; k++) {
        const z = 18 + (climb * k) / 15,
          q = 0.4 + k * 2.2 + rand(),
          p = along(path, z / path.at(-1)[2]),
          ray = [Math.cos(q), Math.sin(q), 0],
          at = plus(p, ray, thick(z / path.at(-1)[2]) * 1.02 + 3)
        s.twig(
          plus(at, [0, 0, -1], 40),
          [0, 0, 1],
          cross(ray, [0, 0, 1]),
          88,
          70 * (1 - (0.4 * k) / 15),
          'sarmaşık',
          () => lit(ray, 0.75, 0.9 + 0.2 * rand()),
          { sink: 0, steps: 1 },
        )
      }
  })
  return s
}

const wave = (seed, high, lean, n = 6) => {
  const r = random(seed)
  return Array.from({ length: n }, (_, k) => {
    const t = k / (n - 1)
    return [
      lean[0] * t + (k ? 14 * (r() - 0.5) : 0),
      lean[1] * t + (k ? 14 * (r() - 0.5) : 0),
      high * t,
    ]
  })
}

// An alder in winter: one straight trunk, limbs that rise all around it, and fine rods on these.
// `fat` makes them thicker for the picture from afar, where a thin rod would be lost.
function winter(seed, lean, fat = 1) {
  const s = new Bitki(),
    rand = random(seed),
    path = wave(seed, 965, lean, 8),
    bark = [158, 150, 140],
    thick = (t) => 12.5 * (1 - 0.9 * t ** 0.9),
    wood = (ray, p) => lit(ray, clamp(0.5 + p[2] / 1400, 0, 1), 1).map((v, k) => (v * bark[k]) / 200),
    rod = (p, way, long, r) => {
      const side = unit(cross(way, [rand() - 0.5, rand() - 0.5, rand() - 0.5])),
        q = plus(p, way, long),
        part = s.part('Kabuk')
      s.sheet(
        part,
        [
          [p, r],
          [q, r * 0.45],
        ].map(([at, w], k) =>
          [-1, 1].map((n) =>
            s.put(part, plus(at, side, n * w * fat), [0.5 + 0.02 * n, k], wood(way, at)),
          ),
        ),
      )
    }
  s.limb(
    [plus(path[0], [0, 0, -1], 40), ...path],
    [20, 15, ...path.slice(1).map((_, k) => Math.max(1.2, thick((k + 1) / 7)))],
    wood,
    8,
  )
  const turn = 6.3 * rand()
  for (let k = 0; k < 24; k++) {
    const t = 0.27 + (0.7 * (k + 0.5 * rand())) / 24,
      q = turn + k * 2.39996 + 0.6 * (rand() - 0.5),
      long = (70 + 250 * (1.08 - t)) * (0.78 + 0.44 * rand()),
      from = along(path, t),
      up = 0.55 + 0.55 * t,
      way = [0, 0.4, 0.75, 1].map((u) =>
        plus(from, unit([Math.cos(q), Math.sin(q), up * (0.6 + 0.9 * u)]), long * u),
      ),
      first = Math.max(1.5, thick(t) * 0.46)
    s.limb(
      way,
      [first, first * 0.7, first * 0.45, 0.8].map((r) => r * (1 + 0.5 * (fat - 1))),
      wood,
      4,
    )
    for (let m = 0; m < 6; m++) {
      const u = 0.2 + (0.8 * (m + 0.5 * rand())) / 6,
        foot = along(way, u),
        a = q + (m % 2 ? 1 : -1) * (0.55 + 0.6 * rand()),
        far = long * (0.5 - 0.24 * u) * (0.75 + 0.5 * rand()),
        dir = unit([Math.cos(a), Math.sin(a), 0.5 + 0.7 * rand()])
      rod(foot, dir, far, 1.15)
      rod(foot, dir, far * 0.9, 1.15)
      for (let n = 0; n < 4; n++) {
        const b = a + (n % 2 ? 1 : -1) * (0.5 + 0.5 * rand())
        rod(
          plus(foot, dir, far * (0.3 + 0.19 * n)),
          unit([Math.cos(b), Math.sin(b), 0.35 + 0.9 * rand()]),
          far * (0.34 + 0.3 * rand()),
          0.72,
        )
      }
    }
  }
  return s
}

// Oriental spruce: branches in whorls, long and hanging below, short and rising on top.
function spruce(seed) {
  const s = new Bitki(),
    rand = random(seed),
    LEVELS = 21,
    reach = (t) => 196 * (1 - t) ** 0.78 + 14,
    open = (p) => {
      const far = Math.hypot(p[0], p[1]) / (reach(clamp((p[2] - 70) / 900, 0, 1)) + 10)
      return clamp(far, 0, 1)
    }
  s.limb(
    [
      [0, 0, -45],
      [0, 0, 6],
      [0, 0, 60],
      [3, 0, 420],
      [0, 0, 960],
    ],
    [27, 23, 18, 12, 2],
    (ray, p) => lit(ray, p[2] < 90 ? 0.6 : 0.25).map((v, k) => v * [0.6, 0.5, 0.42][k]),
    9,
  )
  for (let w = 0; w < LEVELS; w++) {
    const t = w / (LEVELS - 1),
      z = 74 + 872 * t ** 0.95,
      count = Math.round(7 - 3 * t),
      turn = rand() * 6.3
    for (let n = 0; n < count; n++) {
      const q = turn + ((n + 0.5 * (rand() - 0.5)) / count) * 2 * Math.PI,
        long = reach(t) * (0.84 + 0.3 * rand()) + 18,
        ray = [Math.cos(q), Math.sin(q), 0],
        side = [-ray[1], ray[0], 0],
        // Low branches hang, the top ones reach up.
        drop = -0.42 + 0.95 * t + 0.12 * (rand() - 0.5),
        way = unit([ray[0], ray[1], drop]),
        own = 0.82 + 0.34 * rand(),
        tilt = 0.35 * (rand() - 0.5),
        tone =
          (look, more = 1) =>
          (p) =>
            lit(unit(plus(look, ray, 0.8)), clamp(open(p) ** 1.5, 0.06, 1), own * more)
      const foot = [ray[0] * 3, ray[1] * 3, z]
      s.twig(
        foot,
        way,
        unit(plus(side, [0, 0, 1], tilt)),
        long,
        long * 0.86 + 22,
        'ladin',
        tone([0, 0, 1]),
        { sink: -0.16 + 0.1 * t },
      )
      // The twigs that hang down on both sides, seen from the side.
      if (w < LEVELS - 3)
        s.twig(
          plus(foot, [0, 0, -1], long * 0.1),
          way,
          unit([side[0] * 0.28, side[1] * 0.28, 1]),
          long * 0.94,
          long * 0.5 + 24,
          'ladin yan',
          tone([side[0] * 0.5, side[1] * 0.5, 0], 0.8),
          { sink: -0.1 + 0.1 * t },
        )
    }
  }
  for (let k = 0; k < 3; k++) {
    const q = 0.4 + (k * Math.PI) / 3
    s.twig(
      [0, 0, 850],
      [0, 0, 1],
      [Math.cos(q), Math.sin(q), 0],
      170,
      74,
      'ladin',
      (p) => lit([0, 0, 1], clamp((p[2] - 760) / 160, 0.3, 1)),
      { sink: 0 },
    )
  }
  return s
}

// All kinds. Trees of one kind come in several shapes, so neighbours differ.
export function kinds() {
  const dome = (t) => Math.sqrt(Math.max(0.05, 1 - (1.62 * t - 0.62) ** 2)),
    oval = (t) => Math.sqrt(Math.max(0.04, 1 - (1.75 * t - 0.7) ** 2)) * (0.92 + 0.08 * t),
    // Chestnut and walnut: a short thick trunk that parts into three.
    broad = (seed) => {
      const r = random(seed + 50),
        fork = 230 + 60 * r()
      return leafy({
        seed,
        cells: ['kestane', 'kestane', 'gürgen'],
        stems: [0, 1, 2].map((n) => {
          const q = r() * 0.6 + n * 2.1
          return {
            girth: n ? 17 : 27,
            share: 0.4,
            path: [
              [0, 0, 0],
              [4 * n, 3, fork * 0.5],
              [8 * Math.cos(q), 8 * Math.sin(q), fork],
              [54 * Math.cos(q), 54 * Math.sin(q), fork + 170],
              [96 * Math.cos(q), 96 * Math.sin(q), fork + 340],
              [112 * Math.cos(q), 112 * Math.sin(q), 850 - 70 * n],
            ],
          }
        }),
        low: 270,
        high: 985,
        wide: 330,
        profile: dome,
        branches: 22,
        size: 168,
      })
    },
    // Hornbeam, beech and alder: a straight grey trunk with a slender crown.
    slender = (seed, cells, more = {}) =>
      leafy({
        seed,
        cells,
        stems: [{ girth: 19, path: wave(seed, 900, [18, -12]) }],
        low: 250,
        high: 990,
        wide: 235,
        profile: oval,
        branches: 25,
        size: 146,
        bark: [148, 146, 138],
        ...more,
      }),
    // Alder at the brooks grows several trunks from one foot.
    alder = (seed) =>
      slender(seed, ['gürgen'], {
        stems: [
          { girth: 15, share: 0.4, path: wave(seed, 930, [-64, 30]) },
          {
            girth: 13,
            share: 0.36,
            path: wave(seed + 1, 850, [92, 44]).map(([x, y, z]) => [x + 16, y, z]),
          },
          {
            girth: 12,
            share: 0.32,
            path: wave(seed + 2, 780, [8, -110]).map(([x, y, z]) => [x, y - 15, z]),
          },
        ],
        low: 190,
        wide: 262,
        branches: 26,
        climb: 330,
      }),
    fruit = (seed, tint, size) =>
      leafy({
        seed,
        cells: ['meyve'],
        stems: [0, 1].map((n) => ({
          girth: n ? 20 : 30,
          share: 0.5,
          // The leaves begin above the head of a visitor.
          path: [
            [0, 0, 0],
            [6, 4, 160],
            [(n ? -30 : 34) * 0.6, n ? 20 : -14, 330],
            [n ? -82 : 78, n ? 46 : -40, 560],
            [n ? -92 : 82, n ? 52 : -46, n ? 730 : 800],
          ],
        })),
        low: 440,
        high: 990,
        wide: 330,
        profile: dome,
        branches: 19,
        forks: 3,
        size: 232,
        fruit: { tint, size },
      }),
    // Hazel: many thin rods from one root, leafy down to the ground.
    hazel = (seed) => {
      const r = random(seed + 9)
      return leafy({
        seed,
        cells: ['fındık'],
        stems: Array.from({ length: 6 }, (_, n) => {
          const q = n * 1.05 + 0.4 * r(),
            far = 150 + 110 * r()
          return {
            girth: 10,
            share: 0.19,
            path: [0, 0.3, 0.65, 1].map((t) => [
              (22 + far * t ** 1.5) * Math.cos(q),
              (22 + far * t ** 1.5) * Math.sin(q),
              (620 + 170 * r()) * t,
            ]),
          }
        }),
        low: 40,
        high: 960,
        wide: 400,
        profile: (t) => 0.66 + 0.46 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.85 * t)) - 0.55 * t ** 4,
        branches: 30,
        forks: 3,
        size: 236,
        rise: 0.3,
      })
    }
  // Laurel: some thin stems from one root, dark leaves down to the ground. A rhododendron is wider
  // than it is high and hangs over on all sides.
  const evergreen = (seed, n, far, more) => {
    const r = random(seed)
    return leafy({
      seed,
      cells: ['çay', 'çay', 'kayın'],
      stems: Array.from({ length: n }, (_, k) => {
        const q = (k * 6.3) / n + 0.5 * r(),
          out = far * (0.55 + 0.6 * r())
        return {
          girth: 11,
          share: 1 / n,
          path: [0, 0.3, 0.65, 1].map((t) => [
            (14 + out * t ** 1.3) * Math.cos(q),
            (14 + out * t ** 1.3) * Math.sin(q),
            (700 + 200 * r()) * t,
          ]),
        }
      }),
      high: 985,
      forks: 3,
      rise: 0.35,
      sink: 0.1,
      ...more,
    })
  }
  const r = random(91),
    // Every sample is exactly 10 m high.
    even = (s) => {
      let high = 0
      for (const { p } of s.parts.values())
        for (let k = 2; k < p.length; k += 3) high = Math.max(high, p[k])
      for (const { parts } of [s, s.far ?? { parts: new Map() }])
        for (const { p } of parts.values()) for (let k = 0; k < p.length; k++) p[k] *= 1000 / high
      return s
    }
  const all = {
    ceviz: [broad(3), broad(14)],
    gürgen: [slender(5, ['kayın']), slender(23, ['gürgen', 'kayın']), alder(31)],
    meyve: [fruit(7, paint(214, 60, 36), 13), fruit(9, paint(240, 146, 40), 15)],
    ladin: [spruce(4), spruce(17)],
    çınar: [
      leafy({
        seed: 47,
        cells: ['fındık', 'gürgen'],
        stems: [0, 1, 2, 3].map((n) => {
          const q = 0.4 + n * 1.62 + 0.3 * r()
          return {
            girth: n ? 26 : 42,
            share: 0.34,
            path: [
              [0, 0, 0],
              [3 * n, -2, 130],
              [14 * Math.cos(q), 14 * Math.sin(q), 250],
              [96 * Math.cos(q), 96 * Math.sin(q), 430],
              [164 * Math.cos(q), 164 * Math.sin(q), 640],
              [172 * Math.cos(q), 172 * Math.sin(q), 830 - 45 * n],
            ],
          }
        }),
        low: 260,
        high: 985,
        wide: 400,
        profile: dome,
        branches: 23,
        size: 172,
        bark: [206, 192, 156],
      }),
    ],
    fındık: [hazel(61), hazel(66)],
    çıplak: [
      [71, [34, -20]],
      [78, [-52, 30]],
    ].map(([seed, lean]) => Object.assign(winter(seed, lean), { far: winter(seed, lean, 3.2) })),
    defne: [
      evergreen(83, 4, 130, {
        low: 70,
        wide: 285,
        profile: (t) => 0.6 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.8 * t)) - 0.5 * t ** 3,
        branches: 29,
        size: 148,
        green: [0.6, 0.68, 0.74],
      }),
    ],
    gül: [
      evergreen(87, 5, 300, {
        low: 210,
        wide: 540,
        profile: (t) => Math.sqrt(Math.max(0.1, 1 - (1.3 * t - 0.3) ** 2)),
        branches: 30,
        size: 306,
        green: [0.56, 0.62, 0.66],
      }),
    ],
  }
  for (const shapes of Object.values(all)) shapes.forEach(even)
  return all
}

// Cards around a foot, for all that grows from one root. `tilt` leans them outward.
function clump(
  name,
  { count, wide, high, tilt = 0.2, sink = 0.2, steps = 1, tint = 1, foot = 0, seed = 1 },
) {
  const s = new Bitki(),
    rand = random(seed)
  for (let k = 0; k < count; k++) {
    const q = (k / count) * Math.PI * (tilt > 0.5 ? 2 : 1) + 0.3 * rand(),
      side = [Math.cos(q), Math.sin(q), 0],
      ray = [-side[1], side[0], 0],
      lean = tilt * (k % 2 || tilt > 0.5 ? 1 : -1)
    s.twig(
      plus([0, 0, -3], ray, foot * lean),
      unit([ray[0] * lean, ray[1] * lean, 1]),
      side,
      high * (0.88 + 0.24 * rand()),
      wide,
      name,
      (_, t) => lit(unit([ray[0] * 0.2, ray[1] * 0.2, 1]), 0.28 + 0.62 * t, tint),
      { sink, steps },
    )
  }
  return s
}
// Small plants, 1 m wide and high.
export function smallOnes() {
  const fern = new Bitki(),
    rand = random(71)
  for (let k = 0; k < 9; k++) {
    const q = k * 0.698 + 0.3 * rand(),
      ray = [Math.cos(q), Math.sin(q), 0],
      up = k % 3 ? 0.75 : 1.5
    fern.twig(
      shade(ray, 3),
      unit([ray[0], ray[1], up]),
      [-ray[1], ray[0], 0],
      92 * (0.85 + 0.25 * rand()),
      62,
      'eğrelti',
      (_, t) => lit(unit([ray[0] * 0.4, ray[1] * 0.4, 1]), 0.4 + 0.5 * t, 0.9 + 0.2 * rand()),
      { sink: k % 3 ? 0.42 : 0.24, steps: 3 },
    )
  }
  return {
    ot: clump('ot', { count: 3, wide: 100, high: 100, seed: 2 }),
    başak: clump('başak', { count: 3, wide: 96, high: 104, seed: 3 }),
    çiçek: clump('çiçek', { count: 3, wide: 100, high: 104, seed: 4, tint: 1.1 }),
    yaban: clump('yaban', { count: 3, wide: 108, high: 100, seed: 5, tilt: 0.28 }),
    eğrelti: fern,
  }
}
// Hydrangeas, 1 m high: broad leaves below round heads, pink and blue.
// The inside of a dense bush: the same leaves in deep shade, so no gap shows a bare body.
const heart = (d) => shade([190, 205, 185], 0.34 + 0.3 * Math.max(0, d[2]))
export function hydrangeas() {
  const flower = (seed, tints) => {
    const s = new Bitki(),
      rand = random(seed)
    s.lump('Çay', [0, 0, 34], 37, heart, rand, { rows: 4, around: 8, flat: 0.9, size: 300 })
    for (let k = 0; k < 13; k++) {
      const q = k * 2.4 + rand(),
        up = 0.25 + 1.3 * ((k * 0.618) % 1),
        way = unit([Math.cos(q), Math.sin(q), up]),
        look = unit([Math.cos(q) * up, Math.sin(q) * up, 1])
      s.twig(
        [6 * Math.cos(q), 6 * Math.sin(q), 6],
        way,
        unit(cross(way, look)),
        74 + 14 * rand(),
        62,
        'fındık',
        (p, t) => lit(look, clamp(0.25 + p[2] / 130 + 0.2 * t, 0, 1), 0.9 + 0.2 * rand()),
        { sink: 0.22 },
      )
    }
    const part = s.part('Yaprak'),
      [cu, cv] = CELLS.ortanca
    for (let n = 0; n < 15; n++) {
      const up = 0.97 - 0.062 * n,
        q = n * 2.4 + 0.5,
        flat = Math.sqrt(1 - up * up),
        d = unit([flat * Math.cos(q), flat * Math.sin(q), up]),
        mid = [d[0] * 50, d[1] * 50, 38 + d[2] * 46],
        a = unit(cross(d, [0.1, 0.2, 0.97])),
        b = cross(d, a),
        r = 13 + 4 * rand(),
        tint = tints[n % tints.length],
        // The head is a shallow dome with the picture on it.
        rows = [
          [0, 1],
          [0.62, 0.72],
          [0.98, 0.08],
        ].map(([far, high]) =>
          Array.from({ length: 8 }, (_, k) => {
            const w = ((k % 7) / 7) * 2 * Math.PI,
              n3 = unit(plus(plus(shade(d, high + 0.2), a, far * Math.cos(w)), b, far * Math.sin(w))),
              p = plus(
                plus(plus(mid, a, r * far * Math.cos(w)), b, r * far * Math.sin(w)),
                d,
                r * 0.62 * high,
              )
            return s.put(
              part,
              p,
              [
                cu + FIELD * (0.5 + 0.42 * far * Math.cos(w)),
                cv + FIELD * (0.5 + 0.42 * far * Math.sin(w)),
              ],
              lit(n3, 0.95).map((v, i) => (v * tint[i]) / 150),
            )
          }),
        )
      s.sheet(part, rows)
    }
    return s
  }
  return [
    flower(3, [paint(222, 120, 176), paint(238, 162, 200), paint(206, 104, 170)]),
    flower(5, [paint(112, 140, 226), paint(150, 172, 238), paint(134, 122, 214)]),
  ]
}
// A tea bush, 1 m wide and high. Its top is cut level by hand, bright young shoots stand on it. The
// far one is a box of the same leaves in a few faces.
export function teaBush(seed = 12, far = false) {
  const s = new Bitki(),
    rand = random(seed),
    part = s.part('Yaprak'),
    [cu, cv] = CELLS.çay,
    TOP = 74,
    // A round, slightly domed table: rings around the middle.
    table = (r, high, rings, around, turn, tone) => {
      const rows = rings.map(([far, sink]) =>
        Array.from({ length: around + 1 }, (_, k) => {
          const q = ((k % around) / around) * 2 * Math.PI,
            own = far > 0.9 ? 1 + 0.08 * Math.sin(3 * q + seed) : 1,
            [x, y] = [far * own * Math.cos(q), far * own * Math.sin(q)]
          return s.put(
            part,
            [x * r, y * r, high - sink],
            [
              cu + FIELD * (0.5 + 0.44 * far * Math.cos(q + turn)),
              cv + FIELD * (0.5 + 0.44 * far * Math.sin(q + turn)),
            ],
            lit(unit([x * 0.7, y * 0.7, 1]), far > 0.9 ? 0.6 : 0.95, tone),
          )
        }),
      )
      s.sheet(part, rows)
    }
  if (far) {
    table(
      60,
      TOP + 5,
      [
        [0, 0],
        [0.98, 16],
      ],
      6,
      rand() * 6,
      1.02,
    )
    for (let k = 0; k < 4; k++) {
      const q = (k / 4) * 2 * Math.PI + 0.3,
        ray = [Math.cos(q), Math.sin(q), 0]
      s.twig(
        shade(ray, 44),
        unit([ray[0] * 0.2, ray[1] * 0.2, 1]),
        [-ray[1], ray[0], 0],
        76,
        92,
        'çay yan',
        (_, t) => lit(unit([ray[0], ray[1], 0.7]), 0.12 + 0.7 * t),
        { sink: 0, steps: 1 },
      )
    }
    return s
  }
  s.lump('Çay', [0, 0, 30], 40, heart, rand, { rows: 4, around: 8, flat: 0.92, size: 300 })
  table(
    59,
    TOP + 6,
    [
      [0, 0],
      [0.55, 3],
      [0.98, 17],
    ],
    8,
    rand() * 6,
    1.05,
  )
  table(
    50,
    TOP - 5,
    [
      [0, 0],
      [0.98, 6],
    ],
    6,
    rand() * 6,
    0.62,
  )
  for (let k = 0; k < 9; k++) {
    const q = (k / 9) * 2 * Math.PI + 0.3 * rand(),
      ray = [Math.cos(q), Math.sin(q), 0],
      out = 0.16 + 0.2 * rand()
    s.twig(
      plus(shade(ray, 40), [0, 0, -1], 4),
      unit([ray[0] * out, ray[1] * out, 1]),
      unit([-ray[1], ray[0], 0.12 * (rand() - 0.5)]),
      80 + 9 * rand(),
      56,
      'çay yan',
      (_, t) => lit(unit([ray[0], ray[1], 0.6]), 0.08 + 0.74 * t * t, 0.95 + 0.15 * rand()),
      { sink: 0.05 },
    )
  }
  // Shoots that have grown since the last picking.
  for (let k = 0; k < 6; k++) {
    const q = k * 1.05 + rand(),
      far = 12 + 27 * rand(),
      turn = rand() * 3
    s.twig(
      [far * Math.cos(q), far * Math.sin(q), TOP - 9],
      unit([0.2 * (rand() - 0.5), 0.2 * (rand() - 0.5), 1]),
      [Math.cos(turn), Math.sin(turn), 0],
      25 + 6 * rand(),
      52,
      'çay yan',
      (_, t) => lit([0, 0, 1], 0.55 + 0.45 * t, 1.1),
      { sink: 0, steps: 1, from: 0.6, to: 1 },
    )
  }
  return s
}
// Mossy boulders and a fallen trunk, 1 m wide.
export function stones() {
  const rock = (seed, flat) => {
      const s = new Bitki(),
        rand = random(seed)
      s.lump(
        'Kuru taş',
        [0, 0, 12],
        50,
        (d) => {
          // Moss lies where the rain falls, bare stone below.
          const moss = clamp((d[2] - 0.05) * 1.7, 0, 1) * (0.6 + 0.4 * rand())
          return mix(lit(d, 0.72, 1.05), [84, 122, 34], moss * 0.72)
        },
        rand,
        // So large that one stone of the picture covers most of the boulder.
        { rows: 6, around: 9, flat, rough: 0.19, size: 560 },
      )
      return s
    },
    log = () => {
      const s = new Bitki(),
        rand = random(83),
        path = [-150, -90, -20, 60, 150].map((x) => [x, 8 * Math.sin(x / 40), 13 + 0.03 * x]),
        moss = (ray) => mix(lit(ray, 0.6), [74, 112, 34], clamp(ray[2] * 1.4 - 0.1, 0, 0.8))
      s.limb(path, [19, 20, 18.5, 17.5, 15], moss, 9)
      for (const [end, out] of [
        [path[0], -1],
        [path.at(-1), 1],
      ]) {
        // The sawn end: a pale disc with a darker rim.
        const part = s.part('Renk'),
          ring = (r, tint) =>
            Array.from({ length: 10 }, (_, k) => {
              const q = ((k % 9) / 9) * 2 * Math.PI
              return s.put(part, plus(end, [out * 1.5, r * Math.cos(q), r * Math.sin(q)]), [0, 0], tint)
            })
        s.sheet(part, [ring(0, paint(176, 140, 98)), ring(out < 0 ? 18 : 14, paint(120, 90, 62))])
      }
      for (let k = 0; k < 5; k++) {
        const x = -120 + 60 * k
        s.twig(
          [x, 14, 24],
          unit([0.2, 0.5, 1]),
          [1, 0, 0],
          40,
          44,
          k % 2 ? 'sarmaşık' : 'eğrelti',
          (_, t) => lit([0, 0, 1], 0.4 + 0.4 * t),
          { steps: 1 },
        )
      }
      return s
    }
  return { 'kaya 1': rock(81, 0.72), 'kaya 2': rock(82, 0.94), kütük: log() }
}
