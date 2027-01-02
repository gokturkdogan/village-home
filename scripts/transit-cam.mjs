// The windows of the Transit. The given one is a panel van: where a window would be, its sides and its
// tail have a flat field pressed into the metal. Here each field is cut open through the skin, the
// frame and the lining behind it, and gets what a van with windows has there: a pane glued on from
// outside with a black edge, the depth of the wall, and a frame around the hole inside.
import { Outline, Part, loops, split } from './araba-kes.mjs'
import { add, face, sheet } from './araba-sac.mjs'

// A wall seen from outside: along it, up, and out of the car.
const WALLS = {
  left: { to: ([x, y, z]) => [z, y, x], from: (u, v, w) => [w, v, u] },
  right: { to: ([x, y, z]) => [z, y, -x], from: (u, v, w) => [-w, v, u] },
  tail: { to: ([x, y, z]) => [x, y, -z], from: (u, v, w) => [u, v, -w] },
}
// Sizes are metres. `pane` is the edge of the glass, `hole` the opening one looks through. Places along
// the sides are those of the given file, `deep` tells between which depths the wall lies.
const FRONT = {
    pane: [
      [0.508, 2.07],
      [0.464, 2.113],
      [-0.398, 2.14],
      [-0.398, 1.441],
      [0.464, 1.404],
      [0.525, 1.419],
    ],
    hole: [
      [0.428, 2.032],
      [0.405, 2.056],
      [-0.33, 2.078],
      [-0.33, 1.498],
      [0.44, 1.474],
    ],
    deep: [0.77, 1],
  },
  REAR = {
    pane: [
      [-0.443, 2.142],
      [-1.998, 2.158],
      [-2.004, 1.668],
      [-1.782, 1.49],
      [-0.443, 1.443],
    ],
    hole: [
      [-0.507, 2.08],
      [-1.932, 2.094],
      [-1.937, 1.7],
      [-1.757, 1.553],
      [-0.507, 1.505],
    ],
    deep: [0.77, 1],
  },
  // The left one of the two in the tail, the other is its mirror image.
  TAIL = {
    pane: [
      [0.02, 2.212],
      [0.68, 2.18],
      [0.727, 2.17],
      [0.75, 1.512],
      [0.704, 1.457],
      [0.504, 1.398],
      [0.02, 1.398],
    ],
    hole: [
      [0.088, 2.136],
      [0.662, 2.11],
      [0.682, 1.545],
      [0.645, 1.503],
      [0.48, 1.462],
      [0.088, 1.462],
    ],
    deep: [2.195, 2.37],
  }
const ROUND = { pane: 0.028, hole: 0.05 },
  PROUD = 0.0025, // how far the glass stands before the metal
  THICK = 0.004,
  FRAME = 0.034, // how wide the frame inside is
  STEP = 0.032, // how finely a cut follows its line
  // The metal ends a little behind the edge of what covers it.
  SPARE = 0.005

const area = (q) =>
  q.reduce((s, [a, b], k) => {
    const [c, d] = q[(k + 1) % q.length]
    return s + (a * d - c * b) / 2
  }, 0)
// The same shape, every side moved outward.
function wider(q, by) {
  const way = Math.sign(area(q)),
    sides = q.map(([a, b], k) => {
      const [c, d] = q[(k + 1) % q.length],
        l = Math.hypot(c - a, d - b),
        n = [(way * (d - b)) / l, (-way * (c - a)) / l]
      return { n, at: n[0] * a + n[1] * b + by }
    })
  return q.map((_, k) => {
    const [a, b] = [sides[(k + q.length - 1) % q.length], sides[k]],
      det = a.n[0] * b.n[1] - a.n[1] * b.n[0]
    return [(a.at * b.n[1] - b.at * a.n[1]) / det, (a.n[0] * b.at - b.n[0] * a.at) / det]
  })
}
function rounded(q, r) {
  return q.flatMap((at, k) => {
    const ends = [q[(k + q.length - 1) % q.length], q[(k + 1) % q.length]].map((to) => {
      const l = Math.hypot(to[0] - at[0], to[1] - at[1]),
        s = Math.min(r, l * 0.45) / l
      return [at[0] + (to[0] - at[0]) * s, at[1] + (to[1] - at[1]) * s]
    })
    return Array.from({ length: 7 }, (_, m) => {
      const t = m / 6
      return [0, 1].map((c) => (1 - t) ** 2 * ends[0][c] + 2 * t * (1 - t) * at[c] + t * t * ends[1][c])
    })
  })
}

// A smooth surface w(u, v) through places, and how far they lie from it.
const TERMS = (u, v) => [1, u, v, u * u, u * v, v * v, v * v * v, u * v * v]
export function fit(places) {
  const many = TERMS(0, 0).length,
    mid = [0, 1].map((c) => places.reduce((s, q) => s + q[c], 0) / places.length),
    row = (u, v) => TERMS(u - mid[0], v - mid[1]),
    m = Array.from({ length: many }, () => new Float64Array(many + 1))
  for (const [u, v, w] of places) {
    const t = row(u, v)
    for (let a = 0; a < many; a++) {
      for (let b = 0; b < many; b++) m[a][b] += t[a] * t[b]
      m[a][many] += t[a] * w
    }
  }
  for (let a = 0; a < many; a++) {
    let best = a
    for (let b = a + 1; b < many; b++) if (Math.abs(m[b][a]) > Math.abs(m[best][a])) best = b
    ;[m[a], m[best]] = [m[best], m[a]]
    for (let b = 0; b < many; b++) {
      if (b === a) continue
      const s = m[b][a] / m[a][a]
      for (let c = a; c <= many; c++) m[b][c] -= s * m[a][c]
    }
  }
  const k = m.map((r, a) => r[many] / r[a]),
    at = (u, v) => row(u, v).reduce((s, t, a) => s + t * k[a], 0),
    off = places.map(([u, v, w]) => w - at(u, v))
  return { at, low: Math.min(...off), high: Math.max(...off) }
}

// Where a line straight through the wall meets its sheets, from inside to outside.
function through(parts, { to }, [near, far]) {
  const all = []
  for (const { p, i } of parts)
    for (let k = 0; k < i.length; k += 3) {
      const q = [0, 1, 2].map((c) => to(p.slice(i[k + c] * 3, i[k + c] * 3 + 3)))
      if (q.every(([, , w]) => w > near && w < far)) all.push(q)
    }
  return (u, v) => {
    const found = []
    for (const [a, b, c] of all) {
      const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (Math.abs(d) < 1e-12) continue
      const s = ((u - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (v - a[1])) / d,
        t = ((b[0] - a[0]) * (v - a[1]) - (u - a[0]) * (b[1] - a[1])) / d
      if (s >= 0 && t >= 0 && s + t <= 1) found.push(a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]))
    }
    return found.sort((x, y) => x - y)
  }
}
const grid = ({ low, high }, step, use) => {
  const [n, m] = [0, 1].map((c) => Math.max(2, Math.ceil((high[c] - low[c]) / step)))
  for (let a = 0; a <= n; a++)
    for (let b = 0; b <= m; b++)
      use(low[0] + ((high[0] - low[0]) * a) / n, low[1] + ((high[1] - low[1]) * b) / m, a, b, n, m)
}

// Cuts one window into a part of the car: a map from material to triangles. `names` are the materials of
// what comes in.
function open(all, wall, { pane, hole, deep }, names) {
  const { to, from } = wall,
    [glass, gap, metal, frame] = [
      rounded(pane, ROUND.pane),
      rounded(hole, ROUND.hole),
      rounded(wider(hole, SPARE), ROUND.hole),
      rounded(wider(hole, FRAME), ROUND.hole + FRAME / 2),
    ].map((q) => new Outline(q)),
    parts = [...all.values()],
    meets = through(parts, wall, deep),
    // The skin below the glass and the innermost sheet below the frame.
    [skin, lining] = [[], []]
  grid(glass, 0.045, (u, v) => {
    const w = glass.away(u, v) > 0.012 && meets(u, v)
    if (w?.length) skin.push([u, v, w.at(-1)])
  })
  grid(frame, 0.02, (u, v) => {
    const w = frame.away(u, v) > 0 && gap.away(u, v) < 0 && meets(u, v)
    if (w?.length) lining.push([u, v, w[0]])
  })
  const outer = fit(skin),
    inner = fit(lining),
    front = (u, v) => outer.at(u, v) + outer.high + PROUD,
    back = (u, v) => inner.at(u, v) + inner.low - 0.004,
    inside = (line) => (x, y, z) => {
      const [u, v] = to([x, y, z])
      return line.away(u, v)
    },
    faces = ({ i }) => Array.from({ length: i.length / 3 }, (_, k) => k * 3)

  // The hole, through everything that lies there.
  for (const [material, part] of all) {
    const [hit, rest] = [[], []]
    for (let k = 0; k < part.i.length; k += 3) {
      const q = [0, 1, 2].map((c) => to(part.p.slice(part.i[k + c] * 3, part.i[k + c] * 3 + 3))),
        over =
          q.every(([, , w]) => w > deep[0] && w < deep[1]) &&
          [0, 1].every(
            (c) =>
              Math.max(...q.map((a) => a[c])) > metal.low[c] &&
              Math.min(...q.map((a) => a[c])) < metal.high[c],
          )
      if (over) hit.push(k)
      else for (let c = 0; c < 3; c++) rest.push(part.i[k + c])
    }
    if (!hit.length) continue
    const { outside } = split(part, hit, inside(metal), STEP)
    for (const v of outside.i) rest.push(v)
    all.set(material, { ...part, p: outside.p, n: outside.n, t: outside.t, i: rest })
  }

  const into = (name) => {
      if (!all.has(name)) all.set(name, { p: [], n: [], t: undefined, i: [] })
      return all.get(name)
    },
    // A plate over the box of an outline, `way` is the side it shows.
    plate = (line, depth, way) => {
      const part = new Part(0, false),
        d = 1e-3,
        size = []
      grid(line, 0.12, (u, v, a, b, n, m) => {
        size[0] = m + 1
        size[1] = n
        const slope = [
            (depth(u + d, v) - depth(u - d, v)) / 2 / d,
            (depth(u, v + d) - depth(u, v - d)) / 2 / d,
          ],
          l = Math.hypot(...slope, 1)
        part.point(from(u, v, depth(u, v)), from((-way * slope[0]) / l, (-way * slope[1]) / l, way / l))
      })
      const [high, many] = size
      for (let a = 0; a < many; a++)
        for (let b = 0; b < high - 1; b++) {
          const k = a * high + b
          face(part, k, k + high, k + high + 1)
          face(part, k, k + high + 1, k + 1)
        }
      return split(part, faces(part), inside(line), STEP)
    },
    middle = [0, 1].map((c) => (gap.low[c] + gap.high[c]) / 2),
    // A strip along a cut from one depth to another. `sign` 1 looks to the middle of the window.
    strip = (name, cut, a, b, sign) => {
      const part = new Part(0, false)
      for (const loop of loops(cut))
        sheet(
          part,
          loop.map((q) => {
            const [u, v] = to(q)
            return [from(u, v, a(u, v)), from(u, v, b(u, v))]
          }),
          (q) => {
            const [u, v] = to(q)
            return from(sign * (middle[0] - u), sign * (middle[1] - v), 0)
          },
          undefined,
          true,
        )
      add(into(name), part)
    },
    outside = plate(glass, front, 1),
    seen = split(outside.inside, faces(outside.inside), inside(gap), STEP),
    behind = plate(glass, (u, v) => front(u, v) - THICK, -1),
    within = split(behind.inside, faces(behind.inside), inside(gap), STEP),
    border = plate(frame, back, -1),
    ring = split(border.inside, faces(border.inside), inside(gap), STEP)
  add(into(names.glass), seen.inside)
  add(into(names.glass), within.inside)
  add(into(names.edge), seen.outside)
  strip(names.edge, outside, front, (u, v) => front(u, v) - 0.009, -1)
  add(into(names.frame), ring.outside)
  strip(names.frame, border, back, (u, v) => back(u, v) + 0.02, -1)
  strip(names.frame, seen, (u, v) => front(u, v) - THICK / 2, back, 1)
}

const mirror = (w) => ({
    ...w,
    pane: w.pane.map(([u, v]) => [-u, v]),
    hole: w.hole.map(([u, v]) => [-u, v]),
  }),
  // The given file has its middle elsewhere.
  moved = (w, by) => ({
    ...w,
    pane: w.pane.map(([u, v]) => [u - by, v]),
    hole: w.hole.map(([u, v]) => [u - by, v]),
  }),
  deeper = (w, by) => ({ ...w, deep: w.deep.map((v) => v + by) })
// All six windows. `found`: part of the car → material → triangles.
export function windows(found, middle, names) {
  const cut = (part, side, w) => open(found.get(part), WALLS[side], w, names)
  cut('Coachwork', 'left', moved(FRONT, middle))
  cut('Coachwork', 'left', moved(REAR, middle))
  cut('Door_RR', 'right', moved(FRONT, middle))
  cut('Coachwork', 'right', moved(REAR, middle))
  cut('Door_TL', 'tail', deeper(TAIL, middle))
  cut('Door_TR', 'tail', deeper(mirror(TAIL), middle))
}
