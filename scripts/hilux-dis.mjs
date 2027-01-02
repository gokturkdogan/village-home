// What the given Hilux does not bring for a road in Turkey: number plates of ours, where the ones of its
// own country were.
import { Part } from './araba-kes.mjs'
import { face, sheet } from './araba-sac.mjs'
import { write } from './avlu-kati.mjs'

const PLATE = '53 HL 240',
  SIZE = { half: 0.26, high: 0.056 }
// Flat letters. `at(u, v)` is the place of a point of the text, `n` the way it looks.
function text(part, line, size, stroke, ratio, at, n) {
  const kit = { part: () => part, point: (_, [u, v]) => part.point(at(u, v), n) },
    from = part.i.length
  write(kit, line, size, stroke, undefined, 0, ratio)
  const made = part.i.splice(from)
  for (let k = 0; k < made.length; k += 3) face(part, ...made.slice(k, k + 3))
}
// `old`: the two plates of the file. Ours are wider and lower, hang at the same place and lean alike.
export function plates(old) {
  const white = new Part('Plate', false),
    blue = new Part('Blue', false),
    ink = new Part('Ink', false),
    holder = new Part('Plastic', false)
  for (const { p } of old) {
    const ys = p.filter((_, k) => k % 3 === 1),
      zs = p.filter((_, k) => k % 3 === 2),
      way = Math.sign(zs[0]),
      [low, high] = [Math.min(...ys), Math.max(...ys)],
      edge = (y) => {
        const all = zs.filter((_, k) => Math.abs(ys[k] - y) < 0.01)
        return all.reduce((a, b) => a + b, 0) / all.length
      },
      lean = (edge(high) - edge(low)) / (high - low),
      l = Math.hypot(1, lean),
      [y, z] = [(low + high) / 2, (edge(low) + edge(high)) / 2 + way * 0.002],
      n = [0, (-way * lean) / l, way / l],
      // Read from outside: `u` to the right of the reader.
      at = (d) => (u, v) => [way * u, y + v / l + n[1] * d, z + lean * (v / l) + n[2] * d],
      plane = (part, [u0, u1], [v0, v1], d) => {
        const ids = [
          [u0, v0],
          [u1, v0],
          [u1, v1],
          [u0, v1],
        ].map(([u, v]) => part.point(at(d)(u, v), n))
        face(part, ids[0], ids[1], ids[2])
        face(part, ids[0], ids[2], ids[3])
      },
      { half, high: h } = SIZE,
      border = (s, d) =>
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
          [-1, -1],
        ].map(([a, b]) => at(d)(a * (half + s), b * (h + s)))
    sheet(holder, [border(0.007, -0.012), border(0.007, 0.004), border(-0.004, 0.004)], () => n)
    plane(holder, [-half, half], [-h, h], 0)
    plane(white, [-half, half], [-h, h], 0.002)
    plane(blue, [-half + 0.004, -half + 0.046], [-h + 0.004, h - 0.004], 0.0028)
    text(white, 'TR', 0.022, 0.0035, 0.6, (u, v) => at(0.0036)(u - half + 0.025, v - 0.034), n)
    text(ink, PLATE, 0.074, 0.011, 0.44, (u, v) => at(0.0034)(u + 0.022, v - 0.037), n)
  }
  return [holder, white, blue, ink].map((part) => ({ ...part, id: 'plaka', home: 'Coachwork' }))
}
