// What the mirrors of the parents' suite show. The scene has no real reflections, so each point
// of a mirror carries the colour that the finished rooms show there to one who stands at `eye`.
// Runs last, when all other things have their light.
import { cross, unit } from './avlu-sekil.mjs'
import { Shadows } from './avlu-isik.mjs'
import { dot, sub } from './avlu-kati.mjs'

// Mean linear colour of the pictures, which the renderer multiplies in.
const MEAN = {
    Meşe: [0.775, 0.679, 0.657],
    'Meşe döşeme': [0.75, 0.659, 0.637],
    Keten: [0.77, 0.77, 0.77],
    Sıva: [0.914, 0.914, 0.914],
    Taş: [0.739, 0.732, 0.718],
    Yün: [0.767, 0.767, 0.767],
    Döşemelik: [0.76, 0.76, 0.76],
  },
  // The rooms of the suite with some of what lies around them.
  BOX = [
    [270, 1095],
    [-115, 945],
    [300, 595],
  ],
  FAR = 3000
// The evening behind the glass: grass, hills, a rosy line and the dark blue above it.
function sky([, , z]) {
  const steps = [
      [-1, [18, 34, 10]],
      [-0.06, [16, 30, 14]],
      [0, [30, 52, 104]],
      [0.09, [128, 92, 134]],
      [0.3, [66, 72, 148]],
      [1, [42, 60, 130]],
    ],
    k = Math.max(
      1,
      steps.findIndex(([at]) => at >= z),
    ),
    [[a, low], [b, high]] = [steps[k - 1], steps[k]]
  return low.map((v, q) => v + ((high[q] - v) * (z - a)) / (b - a))
}

// `views`: { p, c, ids, n, eye, spread } with the points of a mirror in `p` and `c`. One in another
// part of the house names what lies around it as `box`.
export function reflect(views, all) {
  const boxes = new Set(views.map(({ box = BOX }) => box))
  for (const box of boxes)
    show(
      views.filter((view) => (view.box ?? BOX) === box),
      all,
      box,
    )
}
function show(views, all, box) {
  const points = [],
    tints = []
  for (const parts of all)
    for (const [material, { p, c, i }] of parts) {
      if (material === 'Cam') continue
      const mean = MEAN[material] ?? [1, 1, 1]
      for (let t = 0; t < i.length; t += 3) {
        const at = [0, 1, 2].map((k) => i[t + k]),
          corners = at.map((v) => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]])
        if (
          box.some(
            ([a, b], k) =>
              Math.max(...corners.map((v) => v[k])) < a || Math.min(...corners.map((v) => v[k])) > b,
          )
        )
          continue
        points.push(...corners)
        for (const v of at) tints.push(mean.map((m, k) => m * c[v * 4 + k]))
      }
    }
  const rays = new Shadows(points)
  const seen = (from, way) => {
    const far = rays.hit(...from, ...way, FAR, false)
    if (far >= FAR) return sky(way)
    const t = rays.last * 3,
      at = from.map((v, k) => v + way[k] * far),
      [a, b, c] = [points[t], points[t + 1], points[t + 2]],
      [e, f, g] = [sub(b, a), sub(c, a), sub(at, a)],
      n = cross(e, f),
      size = dot(n, n) || 1,
      v = dot(cross(g, f), n) / size,
      w = dot(cross(e, g), n) / size
    return [0, 1, 2].map((k) => tints[t][k] * (1 - v - w) + tints[t + 1][k] * v + tints[t + 2][k] * w)
  }
  for (const { p, c, ids, n, eye, spread } of views) {
    const side = unit(cross(n, [0, 0, 1])),
      up = cross(side, n)
    for (const id of ids) {
      const sum = [0, 0, 0]
      for (const [a, b] of [
        [-0.35, -0.12],
        [0.12, -0.35],
        [0.35, 0.12],
        [-0.12, 0.35],
      ]) {
        const at = [0, 1, 2].map(
            (k) => p[id * 3 + k] + spread * (a * side[k] + b * up[k]) + 0.2 * n[k],
          ),
          d = unit(sub(at, eye)),
          k = 2 * dot(d, n),
          tint = seen(
            at,
            d.map((v, q) => v - k * n[q]),
          )
        for (let q = 0; q < 3; q++) sum[q] += tint[q] / 4
      }
      // Silver keeps a little for itself.
      for (let q = 0; q < 3; q++) c[id * 4 + q] = Math.round(Math.min(255, sum[q] * 0.93))
    }
  }
}
