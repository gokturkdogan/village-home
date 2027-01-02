// The cabin of the Hilux. The given car comes from Thailand, its steering wheel is on the right. Here it
// is on the left, as on the ones sold in Turkey: the whole cabin is mirrored, for the makers do the same.
// What a mirror would spoil is carried over as it is: the steering wheel with its keys, the dials, and the
// pedals, whose order never changes. Signs and letters are mirrored in their place, then turned back in
// the direction in which one reads them. Metres in our axes, see scripts/hilux.mjs.
import { PANEL } from '../src/hilux-ekran.ts'
import { Part, cross, pieces, unit } from './araba-kes.mjs'
import { sheet } from './araba-sac.mjs'

const numbered = (list) => new RegExp('^Object(' + list + ')$'),
  // What moves to the other side without being mirrored.
  WHEEL = /^(Object(099|10[2-5]|109|11[23]|3688)|HILUX_IN_HI_AT_STEERING_.*)$/,
  CLUSTER = numbered('001|10[1678]|22[5689]|23[0-5]|24\\d|25[0-4]|27[7-9]|28\\d|29[012356]'),
  PEDALS = /^(HILUX_IN_HI_MT_MT_FLOOR_MESH|Object275)$/,
  // Its warning lamps. The file shows all of them at once, here those are left that are true while one
  // drives: the parking brake and the lights come and go, all four wheels always drive.
  LAMPS = { Object283: 'Red sign', Object252: 'Green sign', Object288: 'Green sign' },
  DARK = numbered('24\\d|25[0134]|28[124-79]'),
  NEEDLES = {
    Needle_Rpm: numbered('228|230|233'),
    Needle_Speed: numbered('229|231|232'),
  },
  // The axis of the dials leans back like the cluster. Of the two small needles below them the one for
  // the fuel stands at three quarters, that for the heat of the engine is cold and is warmed here.
  TEMP = numbered('29[236]'),
  WARM = 0.68
export const DIALS = {
  lean: 0.4091,
  // Of the big needles, from nothing to the end of the scale: to the right over the top, radians.
  turn: (211 * Math.PI) / 180,
  // The lit ring, around the woven disc in the middle.
  ring: [0.0261, 0.0272],
}
// Signs made of several pieces that belong together: the dial of the four wheels, and "fan OFF". Ends of
// their places aside and up.
const SETS = [
    [0.115, 0.17, 1.03, 1.075],
    [0.055, 0.075, 1.048, 1.055],
  ],
  LABEL = 'Object165',
  // Signs lie so far above what they stand on, or the eye sees both at once.
  ABOVE = 0.0004

const ends = (list) => {
  const low = [9, 9, 9],
    high = [-9, -9, -9]
  for (const { p } of list)
    for (let k = 0; k < p.length; k++) {
      low[k % 3] = Math.min(low[k % 3], p[k])
      high[k % 3] = Math.max(high[k % 3], p[k])
    }
  return [low, high]
}
const mid = ([low, high]) => low.map((v, k) => (v + high[k]) / 2)
const carried = (list) => {
  const [low, high] = ends(list),
    aside = -(low[0] + high[0])
  return list.map((q) => ({ ...q, p: q.p.map((v, k) => (k % 3 ? v : v + aside)) }))
}
const mirrored = (q) => ({
  ...q,
  p: q.p.map((v, k) => (k % 3 ? v : -v)),
  n: q.n.map((v, k) => (k % 3 ? v : -v)),
  i: q.i.map((_, k) => q.i[k % 3 === 0 ? k : k % 3 === 1 ? k + 1 : k - 1]),
})

// The direction in which the picture runs to the right over the points `ids`, and whether it reads
// backwards. The sheet of signs stands on its head.
function reading({ p, n, t }, ids) {
  const mean = (at) => ids.reduce((s, v) => s + at(v), 0) / ids.length,
    [mu, mv] = [mean((v) => t[v * 2]), mean((v) => t[v * 2 + 1])],
    m = [0, 1, 2].map((a) => mean((v) => p[v * 3 + a]))
  let [uu, uv, vv] = [0, 0, 0]
  const [pu, pv] = [
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (const k of ids) {
    const [u, v] = [t[k * 2] - mu, t[k * 2 + 1] - mv]
    uu += u * u
    uv += u * v
    vv += v * v
    for (let a = 0; a < 3; a++) {
      pu[a] += u * (p[k * 3 + a] - m[a])
      pv[a] += v * (p[k * 3 + a] - m[a])
    }
  }
  const right = unit(pu.map((v, a) => v * vv - pv[a] * uv)),
    up = pv.map((v, a) => v * uu - pu[a] * uv),
    way = cross(right, up)
  return [right, way.reduce((s, v, a) => s + v * mean((k) => n[k * 3 + a]), 0) < 0]
}
// Signs that were mirrored, readable again: each piece is mirrored once more about its own middle. One or
// two were backwards in the file and are right already.
function readable(q) {
  const out = { ...q, p: [...q.p], n: [...q.n], i: [...q.i] },
    groups = new Map()
  pieces(q).forEach((g, k) => {
    const [x, y] = mid([g.low, g.high]),
      set = SETS.findIndex(([a, b, c, d]) => x > a && x < b && y > c && y < d),
      name = q.id === 'Object204' && set >= 0 ? 'set' + set : k
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push(g)
  })
  for (const group of groups.values()) {
    // Together they run as the largest of them does.
    const faces = group.flatMap((g) => g.faces),
      main = group.reduce((a, b) => (b.faces.length > a.faces.length ? b : a)),
      points = (list) => [...new Set(list.flatMap((f) => q.i.slice(f, f + 3)))],
      [right, back] = reading(q, points(main.faces)),
      e = group.length > 1 ? [-1, 0, 0] : right,
      c = mid([
        [0, 1, 2].map((a) => Math.min(...group.map((g) => g.low[a]))),
        [0, 1, 2].map((a) => Math.max(...group.map((g) => g.high[a]))),
      ])
    if (!back) continue
    for (const v of points(faces)) {
      const at = [0, 1, 2].map((a) => q.p[v * 3 + a]),
        n = [0, 1, 2].map((a) => q.n[v * 3 + a]),
        far = 2 * at.reduce((s, w, a) => s + (w - c[a]) * e[a], 0),
        way = 2 * n.reduce((s, w, a) => s + w * e[a], 0)
      for (let a = 0; a < 3; a++) {
        out.p[v * 3 + a] = at[a] - far * e[a]
        out.n[v * 3 + a] = n[a] - way * e[a]
      }
    }
    for (const f of faces) [out.i[f + 1], out.i[f + 2]] = [q.i[f + 2], q.i[f + 1]]
  }
  return out
}

// A screen where a flat piece of the file was: the same corners, with its field of our picture.
function screen({ p, n, i }, [left, top, wide, high], toward = 0) {
  const part = new Part('Gauges', true),
    used = [...new Set(i)],
    xs = used.map((v) => p[v * 3]),
    ys = used.map((v) => p[v * 3 + 1]),
    [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)],
    of = new Map()
  for (const v of used) {
    const way = n.slice(v * 3, v * 3 + 3),
      at = p.slice(v * 3, v * 3 + 3).map((w, a) => w + way[a] * toward),
      [u, d] = [(x1 - p[v * 3]) / (x1 - x0), (y1 - p[v * 3 + 1]) / (y1 - y0)]
    of.set(
      v,
      part.point(at, way, [(left + u * wide) / PANEL.size[0], (top + d * high) / PANEL.size[1]]),
    )
  }
  part.i.push(...i.map((v) => of.get(v)))
  return { ...part, id: 'ekran', home: 'Coachwork' }
}
const only = (q, faces) => ({ ...q, i: faces.flatMap((f) => q.i.slice(f, f + 3)) })

// Turned about the axis of the dials through `c`, to the left as the driver sees it.
function turned(q, c, angle) {
  const axis = [0, Math.sin(DIALS.lean), -Math.cos(DIALS.lean)],
    [s, k] = [Math.sin(angle), Math.cos(angle)],
    spin = (v) => {
      const along = v.reduce((m, w, a) => m + w * axis[a], 0),
        side = [
          axis[1] * v[2] - axis[2] * v[1],
          axis[2] * v[0] - axis[0] * v[2],
          axis[0] * v[1] - axis[1] * v[0],
        ]
      return v.map((w, a) => w * k + side[a] * s + axis[a] * along * (1 - k))
    },
    out = { ...q, p: [], n: [] }
  for (let a = 0; a < q.p.length; a += 3) {
    out.p.push(...spin(q.p.slice(a, a + 3).map((v, m) => v - c[m])).map((v, m) => v + c[m]))
    out.n.push(...spin(q.n.slice(a, a + 3)))
  }
  return out
}
// Where the two needles turn that move.
export const hubs = {}

// `list`: the pieces of the cabin with the wheel on the right. Returns them with it on the left, and
// with what one does not see in the file: screens that are on, and lamps that tell the truth.
export function cabin(list) {
  const of = (is) => list.filter(({ id }) => is.test(id)),
    out = []
  // Steering wheel, dials and pedals move over as they are.
  out.push(...carried(of(WHEEL)).map((q) => ({ ...q, home: 'Steering_Wheel' })))
  out.push(...carried(of(PEDALS)))
  const cluster = carried(of(CLUSTER)).filter(({ id }) => LAMPS[id] || !DARK.test(id)),
    weave = cluster.find(({ id }) => id === 'Object106'),
    // The axes of the needles go through the two woven discs, a little below their middle.
    below = (c, far) => [c[0], c[1] - far * Math.cos(DIALS.lean), c[2] - far * Math.sin(DIALS.lean)],
    axis = (left) => {
      const own = pieces(weave).filter(({ low }) => low[0] > mid(ends([weave]))[0] === left)
      return below(
        mid([
          [0, 1, 2].map((a) => Math.min(...own.map((g) => g.low[a]))),
          [0, 1, 2].map((a) => Math.max(...own.map((g) => g.high[a]))),
        ]),
        0.0007,
      )
    }
  for (const [home, is] of Object.entries(NEEDLES)) {
    hubs[home] = axis(home === 'Needle_Rpm')
    for (const q of cluster) if (is.test(q.id)) q.home = home
  }
  const about = below(hubs.Needle_Rpm, 0.0207)
  for (const q of cluster) {
    const { id } = q
    if (id === 'Object108') out.push(screen(q, PANEL.info, 0.0002))
    else if (LAMPS[id])
      out.push({
        ...q,
        material: LAMPS[id],
        home: { Object283: 'Sign_Park', Object252: 'Sign_Lights' }[id] ?? 'Coachwork',
      })
    else out.push(TEMP.test(id) ? turned(q, about, WARM) : q)
  }
  out.push(rings())
  // All the rest is mirrored.
  for (const given of list) {
    const { id } = given
    if (WHEEL.test(id) || PEDALS.test(id) || CLUSTER.test(id)) continue
    const q = mirrored(given)
    // Two screens lie on each other in the file, one is enough.
    if (id === 'Object222') continue
    if (id.startsWith('Android_Auto')) out.push(screen(q, PANEL.screen))
    else if (id === 'Object218') {
      // The glass of the clock, and behind it the clock that the file forgot.
      out.push(q)
      const glass = pieces(q).find((g) => g.faces.length === 2)
      out.push(screen(only(q, glass.faces), PANEL.clock, -0.0006))
    } else if (id === 'Object204') {
      const numbers = pieces(q).find(({ low, high }) => high[0] - low[0] > 0.08),
        own = new Set(numbers.faces),
        rest = []
      for (let f = 0; f < q.i.length; f += 3) if (!own.has(f)) rest.push(f)
      out.push(screen(only(q, numbers.faces), PANEL.climate), readable(only(q, rest)))
    } else out.push(q.given === 'ind_decal' || id === LABEL ? readable(q) : q)
  }
  return out.map((q) =>
    q.given === 'ind_decal' ? { ...q, p: q.p.map((v, k) => v + q.n[k] * ABOVE) } : q,
  )
}

// A thin blue light around the woven disc of each dial, as the real one has by day and at night.
function rings() {
  const ups = [Math.sin(DIALS.lean), Math.cos(DIALS.lean)],
    part = new Part('Blue light', false),
    n = [0, ups[0], -ups[1]]
  for (const c of Object.values(hubs)) {
    const o = c.map((v, a) => v + n[a] * 0.0016),
      ring = (r) =>
        Array.from({ length: 65 }, (_, k) => {
          const a = (k / 64) * 2 * Math.PI
          return [
            o[0] + r * Math.cos(a),
            o[1] + r * Math.sin(a) * ups[1],
            o[2] + r * Math.sin(a) * ups[0],
          ]
        })
    sheet(part, DIALS.ring.map(ring), () => n)
  }
  return { ...part, id: 'halka', home: 'Coachwork' }
}
