// The car in the garage: a BMW 218i Gran Coupe (F44) with the M Sport bumpers, in the blue of the
// car that stood here. Drawn from its published size: 452.6 × 180 × 142 cm, wheelbase 267 cm.
// Local centimetres: u runs from the nose to the tail, y to the left of the driver, z up from the
// floor. The body is in avlu-araba-govde.mjs, every other part in the file named after it.
import { cross, unit } from './avlu-sekil.mjs'
import { dot } from './avlu-kati.mjs'
import { PAINT, beside, outline, path, show } from './avlu-araba-sekil.mjs'
import { ARCH, AXLES, EDGES, HUB, net } from './avlu-araba-govde.mjs'
import { cutNose, drawNose } from './avlu-araba-on.mjs'
import { cutTail, drawTail } from './avlu-araba-arka.mjs'
import { cutWindows, drawWindows, open, roofGlass } from './avlu-araba-cam.mjs'
import { wheels } from './avlu-araba-jant.mjs'
import { badge, fittings } from './avlu-araba-parca.mjs'
import { inside } from './avlu-araba-ic.mjs'

export const LENGTH = 452.6
export const BLUE = [12.5, 29.5, 78]
const BLACK = [2.5, 2.5, 3]

// Joints between the panels. Each is a line in one view: from the side, from above or from behind.
const LINES = {
  SIDE: [
    // Both doors.
    [
      [136.4, 95],
      [135.6, 84],
      [135.2, 70],
      [136, 55],
      [138, 42],
      [141.4, 35.6],
      [148, 32.8],
      [160, 32.4],
      [200, 32.4],
      [250, 32.6],
      [286, 33.4],
      [297, 36.6],
      [306, 44],
      [316, 56],
      [328, 72],
      [337.4, 86],
      [341.4, 95],
      [342, 101],
    ],
    [
      [243.4, 97],
      [244.6, 84],
      [246, 66],
      [247.4, 48],
      [248.4, 32.6],
    ],
    // Front wing to bumper, rear bumper to side.
    [
      [66, 79],
      [67.4, 73],
      [66.8, 66],
      [64.4, 58],
    ],
    [
      [413, 85],
      [408.4, 74.6],
      [400.6, 66.4],
      [390, 62.2],
      [376, 60.8],
    ],
  ],
  TOP: [
    // The bonnet, from its middle around to the pillar.
    [
      [23.6, -8],
      [23.6, 0],
      [24.6, 18],
      [28.6, 38],
      [35.4, 53.6],
      [40, 60],
    ],
    [
      [59, 77.4],
      [72, 80],
      [88, 80.6],
      [106, 79.6],
      [120, 77],
      [129, 73],
      [133, 69.6],
    ],
    // The lid.
    [
      [397, 58.6],
      [408, 59.4],
      [420, 58.6],
      [431, 56.4],
      [440, 53.4],
    ],
  ],
  BACK: [
    [
      [53.6, 111],
      [53.2, 104],
      [52.8, 97],
    ],
    [
      [52, 84],
      [51, 76],
      [47.4, 68.4],
      [40, 64.4],
      [28, 63.2],
      [0, 63],
      [-8, 63],
    ],
  ],
}
const least = (list, a, b) => list.reduce((m, f) => Math.min(m, f(a, b)), 9)
const [SIDE, TOP, BACK] = Object.values(LINES).map((l) => l.map((p) => outline(path(p, 1.2), false))),
  // Which view shows a point, and its place there.
  views = [
    ([u, y, z], n) => n[1] > 0.35 && y > 50 && z < 101 && [u, z],
    ([u, y, z], n) => n[2] > 0.3 && z > 70 && (u < 136 || u > 392) && [u, y],
    ([u, y, z], n) => n[0] > 0.3 && u > 425 && [y, z],
  ]
// Distance to the nearest joint.
function joint(p, n) {
  const [u, y, z] = p
  let d = 9
  ;[SIDE, TOP, BACK].forEach((list, k) => {
    const at = views[k](p, n)
    if (!at) return
    let far = least(list, ...at)
    if (far < 3) {
      // A slanted surface looks shorter in the view than it is.
      const e = [0.05, 0].map(
          (_, i) => least(list, at[0] + (i ? 0 : 0.05), at[1] + (i ? 0.05 : 0)) - far,
        ),
        axes = [
          [0, 2],
          [0, 1],
          [1, 2],
        ][k],
        lean = (e[0] * n[axes[0]] + e[1] * n[axes[1]]) / (Math.hypot(...e) || 1)
      far /= Math.max(0.3, Math.sqrt(1 - Math.min(1, lean * lean)))
    }
    d = Math.min(d, far)
  })
  if (z > 134) d = Math.min(d, Math.abs(roofGlass([u, y, z])))
  return d
}
const GAP = 0.2,
  ROLL = 0.75

// Shadow outlines only, a little smaller than the car.
export function shell(kit) {
  const skin = net(15)
  for (const way of [1, -1])
    for (const t of skin.tri) {
      const at = t.slice(0, 3).map((i) => skin.p[i].map((v, k) => v - skin.n[i][k] * 3)),
        m = [0, 2].map((k) => at.reduce((s, p) => s + p[k], 0) / 3)
      if (AXLES.some((u) => Math.hypot(m[0] - u, m[1] - HUB) < ARCH - 3)) continue
      if (t.slice(0, 3).some((i) => open(skin.p[i], skin.n[i]))) continue
      kit.solids.push(...at.map((p) => kit.place([p[0], way * p[1], p[2]])))
    }
  // The floor, and four boxes for the wheels.
  kit.box('Renk', [30, 430], [-70, 70], [21, 23], BLACK)
  for (const u of AXLES)
    for (const y of [-76, 76]) kit.box('Renk', [u - 21, u + 21], [y - 9, y + 9], [2, 58], BLACK)
}

export function car(kit) {
  // Fine where the metal bends, coarse where it is calm.
  const skin = net(7)
  skin.refine((a, b, d) => {
    if (d < 1.4) return false
    const bend = Math.acos(Math.min(1, dot(skin.n[a], skin.n[b])))
    // The light lines of the ceiling show every uneven step on the panels that face it.
    const [u, , z] = skin.p[a],
      seen = skin.n[a][2] > 0.55 ? u < 136 || u > 392 : z > 66 && z < 96
    return bend > 0.14 || (d > 5 && bend > 0.07) || (seen && d > 2.4 && bend > 0.035)
  }, 4)
  skin.region(
    (p) => (p[1] > 50 ? Math.min(...AXLES.map((u) => Math.hypot(p[0] - u, p[2] - HUB))) - ARCH : 9),
    'kemer',
  )
  for (const f of EDGES) skin.region(f)
  cutNose(skin)
  cutTail(skin)
  cutWindows(skin)
  // First a line along the middle of every joint, so that both of its edges are found.
  Object.values(LINES).forEach((list, k) =>
    list.forEach((points) => {
      const f = beside(path(points, 1.2))
      skin.region((p, n) => {
        const at = views[k](p, n)
        return at ? f(...at) : 9
      })
    }),
  )
  skin.cut((p, n) => joint(p, n) - ROLL, 'kivrim', ['boya'])
  skin.cut((p, n) => joint(p, n) - GAP, 'derz', ['kivrim', 'boya'])
  // The metal rolls into the joints, so their edges catch the light.
  const bent = new Map()
  for (const t of skin.take('kivrim'))
    for (const i of t.slice(0, 3)) {
      if (bent.has(i)) continue
      const [p, n] = [skin.p[i], skin.n[i]],
        d = joint(p, n),
        side = unit(cross(n, Math.abs(n[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])),
        up = cross(n, side),
        slope = [side, up].map((w) => {
          const step = (h) =>
            joint(
              p.map((v, k) => v + w[k] * h),
              n,
            )
          return (step(0.05) - step(-0.05)) / 0.1
        }),
        k = 0.85 * Math.max(0, 1 - (d - GAP) / (ROLL - GAP)) ** 1.5
      bent.set(i, unit(n.map((v, q) => v - k * (side[q] * slope[0] + up[q] * slope[1]))))
    }
  for (const [i, n] of bent) skin.n[i] = n
  show(kit, skin, skin.take('boya'), BLUE, { gloss: PAINT })
  show(kit, skin, skin.take('kivrim'), BLUE, { gloss: PAINT })
  show(kit, skin, skin.take('derz'), BLACK, { lift: -0.1 })
  drawNose(kit, skin)
  drawTail(kit, skin)
  drawWindows(kit, skin)
  wheels(kit, skin, badge, BLUE)
  fittings(kit, BLUE)
  inside(kit, badge)
}
