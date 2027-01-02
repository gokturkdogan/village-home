// What the given Egea has no outside of: brakes behind its wheels, the lamps inside its head lamps, its
// number plates, and its name as it is written here, for the same car is sold as Tipo elsewhere. Metres
// in our axes.
import { Part } from './araba-kes.mjs'
import { face, sheet } from './araba-sac.mjs'
import { write } from './avlu-kati.mjs'
import { meet } from './egea-ic.mjs'
import { hub } from './egea.mjs'

const own = (part, name, home = 'Coachwork') => ({ ...part, node: name, home })
// A disc around the axle: pairs of radius and place along it, to the outside of the car.
function turned(part, [x, y, z], side, profile, around = 40) {
  sheet(
    part,
    Array.from({ length: around + 1 }, (_, k) => {
      const a = (k / around) * 2 * Math.PI
      return profile.map(([r, out]) => [x + side * out, y + r * Math.cos(a), z + r * Math.sin(a)])
    }),
    (q) => {
      const mid = profile.reduce((s, [, out]) => s + out / profile.length, 0)
      return [q[0] - x - side * mid, 0, 0]
    },
  )
}
function brakes() {
  return ['FL', 'FR', 'RL', 'RR'].flatMap((tag) => {
    const at = hub(tag),
      side = tag[1] === 'L' ? 1 : -1,
      front = tag[0] === 'F',
      r = front ? 0.14 : 0.126,
      home = 'Brake_' + tag,
      disc = new Part('Steel', false),
      bell = new Part('Iron', false),
      calliper = new Part('Caliper', false)
    turned(disc, at, side, [
      [0.072, -0.03],
      [r, -0.03],
      [r, -0.008],
      [0.072, -0.008],
    ])
    turned(
      bell,
      at,
      side,
      [
        [0.074, -0.02],
        [0.07, 0.004],
        [0.02, 0.006],
      ],
      28,
    )
    // The calliper reaches around the edge of the disc, at the front behind the axle.
    const from = front ? Math.PI * 0.82 : Math.PI * 0.18
    sheet(
      calliper,
      Array.from({ length: 9 }, (_, k) => {
        const a = from + (front ? 1 : -1) * (Math.PI * 0.5 + (k / 8 - 0.5) * 0.95),
          end = k === 0 || k === 8 ? 0.6 : 1
        return [
          [r - 0.052, 0.006],
          [r - 0.046, 0.006 + 0.016 * end],
          [r + 0.01, 0.006 + 0.016 * end],
          [r + 0.018, 0],
          [r + 0.018, -0.045],
          [r - 0.052, -0.06],
        ].map(([q, out]) => [
          at[0] + side * out,
          at[1] + q * Math.cos(a),
          at[2] + q * Math.sin(a) * (front ? 1 : 1),
        ])
      }),
      (q) => [side * 0.4, q[1] - at[1], q[2] - at[2]],
    )
    return [own(disc, 'fren', home), own(bell, 'fren', home), own(calliper, 'fren', home)]
  })
}

// Two lamps side by side in each head lamp, each a bowl with a bright lens.
const LAMPS = [
  [0.535, 0.688, 2.0],
  [0.655, 0.695, 1.9],
]
function headlamps() {
  const lens = new Part('Head lamp', false),
    frame = new Part('Bowl', false)
  for (const side of [1, -1])
    for (const [x, y, z] of LAMPS) {
      const at = [side * x, y, z],
        [w, h] = [0.046, 0.021],
        // A little turned to the side, as the lamp itself is.
        spot = (u, v, d) => [at[0] + side * u, at[1] + v, at[2] - u * 0.55 + d],
        ring = (s, d) =>
          Array.from({ length: 25 }, (_, k) => {
            const a = (k / 24) * 2 * Math.PI,
              round = (v) => Math.sign(v) * Math.abs(v) ** 0.45
            return spot(w * s * round(Math.cos(a)), h * s * round(Math.sin(a)), d)
          })
      sheet(frame, [ring(1.25, 0.012), ring(1, -0.006), ring(1, -0.03)], () => [0, 0, 1])
      const mid = lens.point(spot(0, 0, 0.004), [side * 0.45, 0, 0.9]),
        edge = ring(0.98, -0.004).map((q) => lens.point(q, [side * 0.45, 0, 0.9]))
      for (let k = 1; k < edge.length; k++) face(lens, mid, edge[k - 1], edge[k])
    }
  return [own(lens, 'far'), own(frame, 'far')]
}

// Flat letters. `at(u, v)` is the place of a point of the text, `n` the way it looks.
function text(part, line, size, stroke, ratio, at, n) {
  const kit = { part: () => part, point: (_, [u, v]) => part.point(at(u, v), n) },
    from = part.i.length
  write(kit, line, size, stroke, undefined, 0, ratio)
  const made = part.i.splice(from)
  for (let k = 0; k < made.length; k += 3) face(part, ...made.slice(k, k + 3))
}
const PLATE = '53 AK 130',
  SIZE = { half: 0.26, high: 0.056 }
function plates(given) {
  const white = new Part('Plate', false),
    blue = new Part('Blue', false),
    ink = new Part('Controls', false),
    holder = new Part('Plastic', false)
  for (const [way, y, nodes] of [
    [1, 0.47, /bumper_F_base$/],
    [-1, 0.862, /trunk$/],
  ]) {
    const metal = given.filter((q) => nodes.test(q.node) && q.material === 'Paint'),
      // The plate touches the metal where that reaches farthest and leans as it does.
      reach = (v) =>
        Math.max(
          ...[-0.24, -0.12, 0, 0.12, 0.24].map(
            (x) => way * (meet(metal, 2, way, x, y + v) ?? -way * 9),
          ),
        ),
      [low, high] = [reach(-0.05), reach(0.05)],
      lean = (high - low) / 0.1,
      mid = Math.max((low + high) / 2, reach(0)) + 0.006,
      l = Math.hypot(1, lean),
      n = [0, -lean / l, way / l],
      // Read from outside: `u` to the right of the reader.
      at = (d) => (u, v) => [way * u, y + v / l, way * (mid + lean * (v / l) + d)],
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
    sheet(holder, [border(0.007, -0.03), border(0.007, 0.004), border(-0.004, 0.004)], () => n)
    plane(holder, [-half, half], [-h, h], 0)
    plane(white, [-half, half], [-h, h], 0.002)
    plane(blue, [-half + 0.004, -half + 0.046], [-h + 0.004, h - 0.004], 0.0028)
    text(white, 'TR', 0.022, 0.0035, 0.6, (u, v) => at(0.0036)(u - half + 0.025, v - 0.034), n)
    text(ink, PLATE, 0.074, 0.0115, 0.5, (u, v) => at(0.0034)(u + 0.022, v - 0.037), n)
  }
  return [own(holder, 'plaka'), own(white, 'plaka'), own(blue, 'plaka'), own(ink, 'plaka')]
}
// The name on the right of the boot lid, where the other one stood.
function name(given) {
  const metal = given.filter((q) => /trunk$/.test(q.node) && q.material === 'Paint'),
    part = new Part('Chrome', false)
  text(
    part,
    'EGEA',
    0.0235,
    0.0052,
    1.15,
    (u, v) => {
      // Leaning a little to the right, as the old letters did.
      const [x, y] = [-(u + v * 0.22) - 0.392, 0.768 + v]
      return [x, y, (meet(metal, 2, -1, x, y) ?? -2.25) - 0.0035]
    },
    // It shines towards the sky, as rounded letters do.
    [0, 0.4, -0.92],
  )
  return own(part, 'yazı')
}

export const outside = (given) => [...brakes(), ...headlamps(), ...plates(given), name(given)]
