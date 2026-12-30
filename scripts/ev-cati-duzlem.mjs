// Flat sheets with openings, cut into cells so the light can fall off across them. For the sloping
// ceilings, walls and dormers of the attic. Sizes are plan centimetres.
import { SCALE, cross, random } from './avlu-sekil.mjs'
import { dot, sub } from './avlu-kati.mjs'

const mix = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k)
// Parts of a convex polygon on both sides of the line through a and b. The first two numbers of a
// corner are its place, all others are carried along.
function part(poly, a, b) {
  const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]),
    left = [],
    right = []
  poly.forEach((p, k) => {
    const q = poly[(k + 1) % poly.length],
      [u, v] = [side(p), side(q)]
    if (u >= -1e-6) left.push(p)
    if (u <= 1e-6) right.push(p)
    if ((u > 1e-6 && v < -1e-6) || (u < -1e-6 && v > 1e-6)) {
      const m = mix(p, q, u / (u - v))
      left.push(m)
      right.push(m)
    }
  })
  return [left, right].map((l) => (l.length > 2 && Math.abs(area(l)) > 1e-3 ? l : null))
}
export const area = (l) =>
  l.reduce((sum, p, k) => sum + p[0] * l[(k + 1) % l.length][1] - l[(k + 1) % l.length][0] * p[1], 0) /
  2
// What is left of a convex polygon without a convex hole.
export function without(poly, hole) {
  const ring = area(hole) > 0 ? hole : hole.toReversed(),
    out = []
  let rest = poly
  for (let k = 0; k < ring.length && rest; k++) {
    const [inside, outside] = part(rest, ring[k], ring[(k + 1) % ring.length])
    if (outside) out.push(outside)
    rest = inside
  }
  // The hole does not touch it, so it stays whole.
  return rest ? out : [poly]
}
// What of a convex polygon lies inside another one.
export function within(poly, frame) {
  const ring = area(frame) > 0 ? frame : frame.toReversed()
  let rest = poly
  for (let k = 0; k < ring.length && rest; k++)
    rest = part(rest, ring[k], ring[(k + 1) % ring.length])[0]
  return rest
}
function slices(polys, axis, lines) {
  let out = polys
  for (const at of lines) {
    const a = axis ? [0, at] : [at, 0],
      b = axis ? [1, at] : [at, 1]
    out = out.flatMap((poly) => {
      const all = poly.map((p) => p[axis])
      return at > Math.min(...all) + 1e-4 && at < Math.max(...all) - 1e-4
        ? part(poly, a, b).filter(Boolean)
        : [poly]
    })
  }
  return out
}
const steps = (polys, axis, step) => {
  const all = polys.flatMap((q) => q.map((p) => p[axis])),
    lines = []
  for (let k = Math.floor(Math.min(...all) / step) + 1; k * step < Math.max(...all); k++)
    lines.push(k * step)
  return lines
}
// A flat convex sheet through `corners`, seen from the side of `normal`. `holes` and the lines of
// `cuts` are given on the two axes that the sheet is widest on, in the order x, y, z. `planks` lays
// boards: `along` is the axis they run on, `wide` their width on the other one.
export function sheet(kit, material, corners, normal, tint, options = {}) {
  const { holes = [], cell = 40, gloss = 0, shade = true, planks, scale, seed = 1 } = options,
    k = [0, 1, 2].reduce((a, b) => (Math.abs(normal[b]) > Math.abs(normal[a]) + 1e-9 ? b : a)),
    axes = [0, 1, 2].filter((n) => n !== k),
    level = dot(normal, corners[0]),
    lift = (p) => {
      const out = [0, 0, 0]
      out[axes[0]] = p[0]
      out[axes[1]] = p[1]
      out[k] = (level - normal[axes[0]] * p[0] - normal[axes[1]] * p[1]) / normal[k]
      return out
    }
  let polys = [corners.map((v) => [v[axes[0]], v[axes[1]]])]
  for (const hole of holes) polys = polys.flatMap((q) => without(q, hole))
  if (shade)
    for (const q of polys)
      kit.solid(
        q.map(lift),
        q.slice(2).map((_, n) => [0, n + 1, n + 2]),
      )
  // One order of the corners faces the room, see facing() in scripts/ev-parca.mjs.
  const emit = (q, colour, uv) => {
    const at = q.map(lift),
      [a, b, c] = at.slice(0, 3).map((v) => kit.place(v)),
      turned = dot(cross(sub(c, a), sub(b, a)), kit.aim(normal)) < 0
    kit.face(material, turned ? at.toReversed() : at, normal, colour, { gloss, uv })
  }
  const s = scale ?? SCALE[material] ?? 0.005,
    grid = (list) =>
      [0, 1].reduce((all, n) => (cell ? slices(all, n, steps(list, n, cell)) : all), list)
  if (!planks) {
    for (const q of grid(polys))
      emit(q, tint, (v) => [v[axes[0]] * s, (axes[1] === 2 ? -1 : 1) * v[axes[1]] * s])
    return
  }
  const { along, wide, gap = 0.3, tone = 0.16, from = 0 } = planks,
    other = 1 - along,
    all = polys.flatMap((q) => q.map((p) => p[other])),
    r = random(seed)
  for (let n = Math.floor((Math.min(...all) - from) / wide); from + n * wide < Math.max(...all); n++) {
    const [a, b] = [from + n * wide + gap / 2, from + (n + 1) * wide - gap / 2],
      [u, v, t] = [r(), r(), 1 - tone / 2 + tone * r()],
      far = 1e5,
      box = along
        ? [
            [a, -far],
            [b, -far],
            [b, far],
            [a, far],
          ]
        : [
            [-far, a],
            [far, a],
            [far, b],
            [-far, b],
          ],
      cut = polys.map((q) => within(q, box)).filter(Boolean),
      lines = steps(cut.length ? cut : [[[0, 0]]], along, cell || 1e6)
    for (const q of slices(cut, along, lines))
      emit(
        q,
        tint.map((c) => c * t),
        (p) => [p[axes[along]] * s + u, (p[axes[other]] - a) * s + v],
      )
  }
}
// A bar from a to b: `w` across, `h` high, its upper face as level as it can be.
export function beam(kit, material, a, b, [w, h], tint, options = {}) {
  const way = sub(b, a),
    long = Math.hypot(...way),
    x = way.map((v) => v / long),
    side = cross([0, 0, 1], x),
    l = Math.hypot(...side),
    y = l > 1e-6 ? side.map((v) => v / l) : [0, 1, 0]
  kit.at(a, [x, y, cross(x, y)], () =>
    kit.box(material, [0, long], [-w / 2, w / 2], [-h / 2, h / 2], tint, {
      grain: 'x',
      cell: 60,
      soft: Math.min(w, h) > 3 ? 0.4 : 0,
      shade: false,
      ...options,
    }),
  )
}
