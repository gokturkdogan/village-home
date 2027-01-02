// The cabin of the Egea. The given car shows its bare painted metal from inside, its doors are thin
// sheets and the rear ones have nothing on their inner side. Here the cabin gets a ceiling, covers on
// its pillars, the post between the doors, belts, a shelf behind the rear seats, and a picture on its
// dials and its two displays. The covers of the front doors are those of the given file, the rear doors
// get them once more, cut to their shape. Metres in our axes.
import { ShapeUtils, Vector2 } from 'three'
import { Outline, Part, split } from './araba-kes.mjs'
import { add, box, face, sheet } from './araba-sac.mjs'

const body = 'pab_v55_body',
  own = (part, name, home = 'Coachwork') => ({ ...part, node: name, home }),
  corners = ({ p }, a) => p.slice(a * 3, a * 3 + 3),
  triangles = function* (piece) {
    for (let k = 0; k < piece.i.length; k += 3) {
      const ids = piece.i.slice(k, k + 3),
        mean = (list) => [0, 1, 2].map((c) => ids.reduce((s, v) => s + list[v * 3 + c] / 3, 0))
      yield { ids, mid: mean(piece.p), out: mean(piece.n) }
    }
  }
// Where a line along one axis meets the pieces first: the place farthest along `way` above the point
// [u, v] of the two other axes.
export function meet(pieces, axis, way, u, v) {
  const [a, b] = [(axis + 1) % 3, (axis + 2) % 3]
  let best
  for (const piece of pieces)
    for (let k = 0; k < piece.i.length; k += 3) {
      const [p, q, r] = [0, 1, 2].map((c) => piece.i[k + c] * 3),
        at = (c, d) => piece.p[c + d],
        det =
          (at(q, a) - at(p, a)) * (at(r, b) - at(p, b)) - (at(r, a) - at(p, a)) * (at(q, b) - at(p, b))
      if (Math.abs(det) < 1e-12) continue
      const s = ((u - at(p, a)) * (at(r, b) - at(p, b)) - (at(r, a) - at(p, a)) * (v - at(p, b))) / det,
        t = ((at(q, a) - at(p, a)) * (v - at(p, b)) - (u - at(p, a)) * (at(q, b) - at(p, b))) / det
      if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue
      const w = at(p, axis) + s * (at(q, axis) - at(p, axis)) + t * (at(r, axis) - at(p, axis))
      if (best === undefined || w * way > best * way) best = w
    }
  return best
}
// The open edges of a sheet as closed lines, the longest first.
export function rims({ p, i }) {
  const ids = new Map(),
    places = [],
    id = (v) => {
      const at = p.slice(v * 3, v * 3 + 3),
        key = at.map((c) => Math.round(c * 2e4)).join()
      if (!ids.has(key)) ids.set(key, places.push(at) - 1)
      return ids.get(key)
    },
    edges = new Map()
  for (let k = 0; k < i.length; k += 3) {
    const t = [0, 1, 2].map((c) => id(i[k + c]))
    if (new Set(t).size < 3) continue
    for (let c = 0; c < 3; c++) {
      const [a, b] = [t[c], t[(c + 1) % 3]]
      if (!edges.delete(b + ' ' + a)) edges.set(a + ' ' + b, [a, b])
    }
  }
  const next = new Map(edges.values()),
    lines = []
  while (next.size) {
    const line = []
    for (let [at] = next.keys(); next.has(at); ) {
      const to = next.get(at)
      next.delete(at)
      line.push(places[at])
      at = to
    }
    lines.push(line)
  }
  return lines.sort((a, b) => b.length - a.length)
}

// Pushes what would stick out of the painted metal back behind it: along `axis`, `gap` metres below the
// surface that looks `way`. Only points that pass `near` are looked at.
function behind(piece, metal, axis, way, gap, near) {
  const p = piece.p.slice()
  for (let a = 0; a < p.length; a += 3) {
    const at = p.slice(a, a + 3)
    if (!near(...at)) continue
    const top = meet(metal, axis, way, at[(axis + 1) % 3], at[(axis + 2) % 3])
    if (top !== undefined) p[a + axis] = way * Math.min(way * at[axis], way * top - gap)
  }
  return { ...piece, p }
}
// The dash of the given file is wider than its car and comes through the doors and the bonnet.
function fitted(given) {
  const skin = (is) => given.filter((q) => q.material === 'Paint' && is(q)),
    aside = { 1: skin((q) => q.home === 'Door_FL'), '-1': skin((q) => q.home === 'Door_FR') },
    above = skin((q) => /hood|body/.test(q.node)),
    glass = given.filter((q) => q.node.includes('underbody') && q.material === 'Gloss')
  return given.map((piece) => {
    if (piece.node !== 'pab_v55_seats_FR' || !piece.p.some((v, k) => k % 3 === 2 && v > 0.55))
      return piece
    let now = piece
    for (const side of [1, -1])
      now = behind(now, aside[side], 0, side, DEEP + 0.006, (x, y, z) => x * side > 0.68 && z > 0.5)
    return behind(now, [...above, ...glass], 1, 1, 0.014, (x, y, z) => y > 0.8 && z > 0.84)
  })
}

// How thick a door is, and how far its cover stays from its edge.
const DEEP = 0.042,
  EDGE = 0.018,
  // From a front door to the rear one behind it.
  BACK = -1.03
// The folded edge of a door and the plate behind its cover.
function shut(skin, side, home) {
  const [line] = rims(skin),
    mid = [1, 2].map((c) => line.reduce((s, q) => s + q[c] / line.length, 0)),
    inner = line.map(([x, y, z]) => {
      const [u, v] = [y - mid[0], z - mid[1]],
        l = Math.hypot(u, v)
      return [x - side * DEEP, y - (u / l) * 0.006, z - (v / l) * 0.006]
    }),
    fold = new Part('Paint', false),
    plate = new Part('Trim', false)
  sheet(
    fold,
    [line, inner].map((row) => [...row, row[0]]),
    (q) => [0, q[1] - mid[0], q[2] - mid[1]],
  )
  const ids = inner.map((q) => plate.point(q, [-side, 0, 0]))
  for (const t of ShapeUtils.triangulateShape(
    inner.map(([, y, z]) => new Vector2(z, y)),
    [],
  ))
    face(plate, ...t.map((k) => ids[k]))
  // Below the window the edge is covered like the rest.
  const painted = []
  for (const { ids, mid, out } of triangles(fold))
    if (mid[1] > 0.9 && out[1] > 0.6) add(plate, { ...fold, i: ids })
    else painted.push(...ids)
  return {
    line,
    pieces: [own({ ...fold, i: painted }, 'kapı kenarı', home), own(plate, 'kapı içi', home)],
  }
}
const under = (piece, skin, side) => behind(piece, skin, 0, side, 0.012, (x) => x * side > 0.76)
function doors(given) {
  const found = []
  for (const [tag, side] of [
    ['L', 1],
    ['R', -1],
  ])
    for (const end of ['F', 'R']) {
      const home = 'Door_' + end + tag,
        skin = given
          .filter((q) => q.home === home && q.material === 'Paint')
          .toSorted((a, b) => b.i.length - a.i.length)[0],
        { line, pieces } = shut(skin, side, home)
      found.push(...pieces)
      if (end === 'F') continue
      const shape = new Outline(line.map(([, y, z]) => [z, y]))
      for (const q of given) {
        if (q.home !== 'Door_F' + tag || /^(Paint|Gloss|Glass|Chrome|Mirror)$/.test(q.material))
          continue
        const moved = { ...q, p: q.p.map((v, k) => (k % 3 === 2 ? v + BACK : v)) },
          faces = Array.from({ length: q.i.length / 3 }, (_, k) => k * 3),
          { inside } = split(moved, faces, (x, y, z) => shape.away(z, y) - EDGE, 0.03)
        if (inside.i.length) found.push(own(under(inside, [skin], side), 'arka kapı döşemesi', home))
      }
    }
  return found
}

// The covers on the painted metal: what looks out of the car is copied a little further in, what already
// looks inwards only changes its colour. Light around the windows, dark below them.
const INSIDE = { low: 0.94, front: 1.02, rear: -1.9, in: 0.013, heart: [0, 1.02, -0.4] }
function covers(given) {
  const light = new Part('Lining', false),
    dark = new Part('Trim', false),
    rest = []
  for (const piece of given) {
    if (piece.node !== body || piece.material !== 'Paint') {
      rest.push(piece)
      continue
    }
    const stays = []
    for (const { ids, mid, out } of triangles(piece)) {
      const [x, y, z] = mid,
        aside = out[0] * Math.sign(x),
        away = out.reduce((s, n, k) => s + n * (mid[k] - INSIDE.heart[k]), 0),
        high = y > INSIDE.low && z < INSIDE.front && z > INSIDE.rear,
        // Beside the feet in front, and beside the rear seats before the wheel.
        low = y > 0.16 && y <= INSIDE.low && ((z < -0.9 && z > -1.32) || (z > 0.6 && z < 1)),
        sill = y > 0.16 && y < 0.4 && z > -1.1 && z < 0.9
      if (
        high
          ? (away < 0.02 || out[1] < -0.2) && Math.abs(x) < 0.8
          : ((low || sill) && aside < -0.5) || (low && z > 0.6 && Math.abs(x) < 0.8 && aside < 0.3)
      ) {
        add(high ? light : dark, { ...piece, i: ids })
        continue
      }
      stays.push(...ids)
      if (!high && (!low || aside < 0.3)) continue
      const to = high ? light : dark
      face(
        to,
        ...ids.map((v) => {
          const n = piece.n.slice(v * 3, v * 3 + 3)
          return to.point(
            corners(piece, v).map((c, k) => c - n[k] * INSIDE.in),
            n.map((c) => -c),
          )
        }),
      )
    }
    rest.push({ ...piece, i: stays })
  }
  return [...rest, own(light, 'direk kaplaması'), own(dark, 'yan kaplama')]
}

// The ceiling follows the roof, as far as the windows before and behind it.
const CEILING = { half: 0.545, front: 0.372, rear: -1.262, bow: 0.075, down: 0.021 },
  // It comes down to the frame of the window before it.
  brow = (z) => CEILING.down + 0.015 * Math.max(0, Math.min(1, (z - 0.27) / 0.08)) ** 2
function ceiling(given) {
  const roof = given.filter(
      (q) =>
        q.home === 'Coachwork' && /^(Paint|Gloss)$/.test(q.material) && /body|underbody/.test(q.node),
    ),
    top = roof.map((q) => {
      // Only the roof itself, or this takes minutes.
      const i = []
      for (const { ids, mid } of triangles(q))
        if (mid[1] > 1.3 && Math.abs(mid[0]) < 0.66) i.push(...ids)
      return { ...q, i }
    }),
    part = new Part('Lining', false),
    { half, front, rear, bow } = CEILING,
    rows = Array.from({ length: 15 }, (_, a) =>
      Array.from({ length: 23 }, (_, b) => {
        const x = half * ((2 * b) / 22 - 1),
          curve = bow * (x / half) ** 2,
          z = front - curve + ((rear + curve * 0.6 - front + curve) * a) / 14
        return [x, (meet(top, 1, 1, z, x) ?? 1.45) - brow(z), z]
      }),
    )
  sheet(part, rows, () => [0, -1, 0])
  const found = [own(part, 'tavan')],
    // Its height at some place, for what hangs from it.
    at = (x, z) => (meet(top, 1, 1, z, x) ?? 1.45) - brow(z)
  // Two sun visors and the lamp between them.
  const visors = new Part('Lining', false)
  for (const side of [1, -1]) {
    const mid = side * 0.31,
      z = 0.285
    box(
      visors,
      [mid - 0.15, mid + 0.15],
      [at(mid, z) - 0.024, at(mid, z) - 0.008],
      [z - 0.075, z + 0.045],
    )
  }
  const lamp = new Part('Marks', false),
    frame = new Part('Trim', false)
  box(frame, [-0.085, 0.085], [at(0, 0.2) - 0.014, at(0, 0.2)], [0.15, 0.25])
  box(lamp, [-0.06, 0.06], [at(0, 0.2) - 0.018, at(0, 0.2) - 0.01], [0.17, 0.225])
  return [...found, own(visors, 'güneşlik'), own(frame, 'tavan lambası'), own(lamp, 'tavan lambası')]
}

// The post between the doors: height, how far out its painted face stands, and where it is along the car.
// It leans back the way the edges of both doors do and hides the gap between them.
const POST = [
  [0.19, 0.757, -0.19],
  [0.3, 0.765, -0.19],
  [0.5, 0.765, -0.187],
  [0.68, 0.765, -0.188],
  [0.8, 0.755, -0.19],
  [0.93, 0.742, -0.21],
  [1.05, 0.738, -0.243],
  [1.15, 0.713, -0.267],
  [1.24, 0.67, -0.289],
  [1.335, 0.62, -0.31],
  [1.415, 0.567, -0.328],
]
const along = (y) => {
  const k = Math.max(
      1,
      POST.findIndex((q) => q[0] >= y),
    ),
    [low, high] = [POST[k - 1], POST[k]],
    t = (y - low[0]) / (high[0] - low[0])
  return [1, 2].map((n) => low[n] + (high[n] - low[n]) * t)
}
function posts() {
  const found = []
  for (const side of [1, -1]) {
    const put =
        (line) =>
        ([y, x, z]) =>
          line(0.07 + 0.015 * Math.min(1, Math.max(0, (y - 0.9) / 0.2))).map(([u, w]) => [
            side * (x - u),
            y,
            z + w,
          ]),
      inner = put((half) => [
        [0, half],
        [0.028, half - 0.008],
        [0.046, half * 0.66],
        [0.05, half * 0.3],
        [0.05, -half * 0.3],
        [0.046, -half * 0.66],
        [0.028, 0.008 - half],
        [0, -half],
      ]),
      outer = put((half) => [
        [0, -half],
        [0, half],
      ])
    for (const [material, rows, line] of [
      ['Trim', POST.slice(0, 6), inner],
      ['Lining', POST.slice(5), inner],
      ['Paint', POST, outer],
    ]) {
      const part = new Part(material, false)
      sheet(part, rows.map(line), (q) =>
        line === outer ? [side, 0, 0] : [q[0] - side * 0.78, 0, q[2] - along(q[1])[1]],
      )
      found.push(own(part, 'orta direk'))
    }
    // The belt: from its upper anchor down to the floor, on the face of the post.
    const belt = new Part('Black', false),
      buckle = new Part('Controls', false)
    sheet(
      belt,
      [1.17, 1, 0.8, 0.5, 0.36].map((y) => {
        const [x, z] = along(y)
        return [-0.024, 0.024].map((w) => [side * (x - 0.054), y, z + w])
      }),
      () => [-side, 0, 0],
    )
    const [x, z] = along(1.17)
    box(
      buckle,
      [side * (x - 0.068), side * (x - 0.046)].toSorted((p, q) => p - q),
      [1.15, 1.195],
      [z - 0.03, z + 0.03],
    )
    found.push(own(belt, 'kemer'), own(buckle, 'kemer'))
  }
  return found
}

// Behind the rear seats: the shelf with its two loudspeakers, and the brake lamp at the window.
function shelf() {
  const part = new Part('Trim', false),
    mesh = new Part('Black', false),
    lamp = new Part('Stop lamp', false),
    row = (z, y, half) =>
      Array.from({ length: 9 }, (_, k) => [half * (k / 4 - 1), y - 0.012 * (k / 4 - 1) ** 2, z])
  sheet(
    part,
    [row(-1.13, 1.045, 0.63), row(-1.2, 1.083, 0.63), row(-1.55, 1.094, 0.6), row(-1.91, 1.1, 0.57)],
    () => [0, 1, 0],
  )
  for (const x of [-0.38, 0.38]) {
    const mid = mesh.point([x, 1.1, -1.56], [0, 1, 0]),
      ring = Array.from({ length: 28 }, (_, k) => {
        const a = (k / 28) * 2 * Math.PI
        return mesh.point([x + 0.1 * Math.cos(a), 1.099, -1.56 + 0.075 * Math.sin(a)], [0, 1, 0])
      })
    ring.forEach((v, k) => face(mesh, mid, v, ring[(k + 1) % 28]))
  }
  box(mesh, [-0.14, 0.14], [1.098, 1.132], [-1.83, -1.79])
  box(lamp, [-0.13, 0.13], [1.103, 1.128], [-1.836, -1.829])
  return [own(part, 'pandizot'), own(mesh, 'pandizot'), own(lamp, 'üçüncü stop')]
}

// The picture of src/kamyonet-ekran.ts: the dials fill its upper part, the display of the radio and
// that of the heating lie below. Dots, left is where x is larger.
export const PICTURE = {
  wide: 1280,
  high: 760,
  dials: [0, 0, 1280, 435],
  radio: [0, 445, 600, 180],
  heat: [700, 445, 380, 310],
}
// The corners of each, [aside, up, ahead] at the lower and the upper edge.
const FACES = {
  dials: [
    [0.2335, 0.8655, 0.7645],
    [0.5925, 0.9805, 0.8045],
  ],
  radio: [
    [-0.0394, 0.7838, 0.6582],
    [0.0709, 0.8144, 0.6712],
  ],
  heat: [
    [-0.0264, 0.5992, 0.6368],
    [0.057, 0.6651, 0.6526],
  ],
}
function dials() {
  const part = new Part('Gauges', true)
  for (const [name, [low, high]] of Object.entries(FACES)) {
    const [u, v, w, h] = PICTURE[name],
      lean = [0, high[2] - low[2], low[1] - high[1]],
      long = Math.hypot(...lean),
      n = lean.map((c) => c / long),
      spot = (x, top) =>
        part.point([x, top ? high[1] : low[1], top ? high[2] : low[2]], n, [
          (u + (x === high[0] ? 0 : w)) / PICTURE.wide,
          (v + (top ? 0 : h)) / PICTURE.high,
        ]),
      [a, b, c, d] = [
        spot(low[0], false),
        spot(high[0], false),
        spot(high[0], true),
        spot(low[0], true),
      ]
    face(part, a, b, c)
    face(part, a, c, d)
  }
  return own(part, 'ekranlar')
}
// Marks and numbers of the given dials, which the picture replaces.
const window = FACES.dials,
  painted = (q) => {
    if (q.node !== 'pab_v55_seats_FR' || q.material === 'Dash') return false
    const ends = [0, 1, 2].map((c) => {
      let [a, b] = [Infinity, -Infinity]
      for (let k = c; k < q.p.length; k += 3) {
        a = Math.min(a, q.p[k])
        b = Math.max(b, q.p[k])
      }
      return [a, b]
    })
    return (
      ends[0][0] > window[0][0] - 0.01 &&
      ends[0][1] < window[1][0] + 0.01 &&
      ends[1][0] > window[0][1] - 0.008 &&
      ends[1][1] < window[1][1] + 0.014 &&
      ends[2][0] > 0.745
    )
  }

export function cabin(whole) {
  const given = fitted(whole)
  // The covers of the front doors keep behind their metal too.
  for (const [k, q] of given.entries()) {
    if (!/^Door_F/.test(q.home) || !/^(Dash|Satin|Controls|Black)$/.test(q.material)) continue
    const skin = given.filter((o) => o.home === q.home && o.material === 'Paint')
    given[k] = under(q, skin, q.home === 'Door_FL' ? 1 : -1)
  }
  return [
    ...covers(given.filter((q) => !painted(q))),
    ...ceiling(given),
    ...doors(given),
    ...posts(),
    ...shelf(),
    dials(),
  ]
}
