// The runner in the hall upstairs: a flat ribbed weave with tufted shapes in the colours of the
// house. It took the place of an old rug whose picture had been drawn out with the walls.
// Sizes are plan centimetres, z counts from the floor.
import { ShapeUtils, Vector2 } from 'three'
import { paint, random } from './avlu-sekil.mjs'
import { UP } from './ev-ebeveyn-ortak.mjs'

// In the middle of the hall both ways: between the walls on Y 396 and 609 and between the laundry
// on X −5 and the wall on X 660.
export const X = [107.5, 547.5],
  Y = [458, 547]
const LONG = X[1] - X[0],
  WIDE = Y[1] - Y[0],
  CREAM = paint(226, 216, 197),
  GROOVE = paint(186, 173, 150),
  SAGE = paint(146, 163, 133),
  MOSS = paint(98, 116, 92),
  SAND = paint(205, 180, 146),
  CLAY = paint(190, 116, 84),
  COAL = paint(78, 76, 72)

// A pebble: an oval with a slow wobble, as a function of what it grows by.
const pebble =
  ([x, y], [rx, ry], turn, seed) =>
  (grow = 0) => {
    const r = random(seed),
      [a, b, c] = [r() * 6.28, r() * 6.28, r() * 6.28],
      [cos, sin] = [Math.cos(turn), Math.sin(turn)]
    return Array.from({ length: 72 }, (_, k) => {
      const q = (k / 72) * 2 * Math.PI,
        w = 1 + 0.07 * Math.sin(2 * q + a) + 0.05 * Math.sin(3 * q + b) + 0.02 * Math.sin(5 * q + c),
        [u, v] = [(rx * w + grow) * Math.cos(q), (ry * w + grow) * Math.sin(q)]
      return [x + u * cos - v * sin, y + u * sin + v * cos]
    })
  }
// A slim line along points of a curve.
const line =
  (at, wide) =>
  (grow = 0) => {
    const rows = Array.from({ length: 91 }, (_, k) => {
      const [p, q] = [at(k / 90 - 0.002), at(k / 90 + 0.002)],
        d = Math.hypot(q[0] - p[0], q[1] - p[1]),
        w = wide / 2 + grow
      return [at(k / 90), [(-(q[1] - p[1]) / d) * w, ((q[0] - p[0]) / d) * w]]
    })
    return [
      ...rows.map(([p, n]) => [p[0] + n[0], p[1] + n[1]]),
      ...rows.toReversed().map(([p, n]) => [p[0] - n[0], p[1] - n[1]]),
    ]
  }

// The part of an outline inside a rectangle.
function cut(outline, [x0, x1], [y0, y1]) {
  let out = outline
  for (const [axis, edge, way] of [
    [0, x0, 1],
    [0, x1, -1],
    [1, y0, 1],
    [1, y1, -1],
  ]) {
    const kept = []
    out.forEach((p, k) => {
      const q = out[(k + 1) % out.length],
        [a, b] = [(p[axis] - edge) * way, (q[axis] - edge) * way]
      if (a >= 0) kept.push(p)
      if (a >= 0 !== b >= 0) kept.push(p.map((v, n) => v + ((q[n] - v) * a) / (a - b)))
    })
    out = kept
    if (!out.length) break
  }
  return out.filter((p, k) => {
    const q = out[(k + 1) % out.length]
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4
  })
}
// Lays a flat shape down in cells, so the light of the hall falls off across it.
function lay(kit, material, outline, z, tint, uv, cell = 11) {
  const [cols, rows] = [Math.round(LONG / cell), Math.round(WIDE / cell)],
    part = kit.part(material)
  for (let a = 0; a < cols; a++)
    for (let b = 0; b < rows; b++) {
      const shape = cut(
        outline,
        [(a * LONG) / cols, ((a + 1) * LONG) / cols],
        [(b * WIDE) / rows, ((b + 1) * WIDE) / rows],
      )
      if (shape.length < 3) continue
      const ids = shape.map((p) => kit.point(part, [...p, z], [0, 0, 1], uv(p), tint, 0))
      for (const t of ShapeUtils.triangulateShape(
        shape.map(([x, y]) => new Vector2(x, y)),
        [],
      ))
        part.i.push(...t.map((k) => ids[k]))
    }
}

export function runner(kit) {
  // The ribs run across, as in a woven one. Both pictures keep their true proportions.
  const ribs = ([x, y]) => [y * 0.032, x * 0.032],
    tuft = ([x, y]) => [x * 0.021, y * 0.021],
    whole = [
      [0, 0],
      [LONG, 0],
      [LONG, WIDE],
      [0, WIDE],
    ]
  kit.at([X[0], Y[0], 0], UP, () => {
    lay(kit, 'Döşemelik', whole, 1.1, CREAM, ribs)
    // Large shapes first, then what lies across them. Around each runs a carved groove.
    for (const [level, shapes] of [
      [
        [pebble([48, 18], [62, 40], 0.12, 3), SAGE],
        [pebble([166, 76], [58, 36], -0.1, 8), SAND],
        [pebble([262, 12], [46, 31], 0.08, 5), MOSS],
        [pebble([344, 74], [50, 33], 0.14, 11), SAGE],
        [pebble([424, 20], [40, 36], -0.2, 14), SAND],
      ],
      [
        [pebble([100, 52], [17, 15], 0.4, 6), CLAY],
        [pebble([297, 46], [15, 13], 0.2, 9), SAND],
        [pebble([388, 48], [13, 12], 0, 12), CLAY],
      ],
      [
        [line((k) => [-6 + 236 * k, 62 - 34 * Math.sin(k * 3.5 + 0.2)], 1.3), COAL],
        [line((k) => [212 + 236 * k, 22 + 40 * Math.sin(k * 3.3 + 0.1)], 1.3), COAL],
      ],
    ].entries())
      for (const [shape, tint] of shapes) {
        const z = 1.18 + level * 0.18
        if (level < 2) lay(kit, 'Yün', shape(0.8), z, GROOVE, tuft)
        lay(kit, 'Yün', shape(), z + 0.09, tint, tuft)
      }
    // A sewn edge all around.
    const edge = { cell: 11, soft: 0.45, scale: 0.021, shade: false, skip: '-z' }
    for (const y of [
      [-0.9, 0.9],
      [WIDE - 0.9, WIDE + 0.9],
    ])
      kit.box('Yün', [-0.9, LONG + 0.9], y, [0, 1.75], GROOVE, edge)
    for (const x of [
      [-0.9, 0.9],
      [LONG - 0.9, LONG + 0.9],
    ])
      kit.box('Yün', x, [0.9, WIDE - 0.9], [0, 1.75], GROOVE, edge)
  })
}
