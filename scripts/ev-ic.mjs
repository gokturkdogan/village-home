// Furnishes the ground floor anew after scripts/ev-genis.mjs has widened it, and bakes its light.
// Sizes are plan centimetres of the wide house: x -81.5…1083.4, y -86…935, ceiling 284.
import { Kit } from './avlu-kati.mjs'
import { LAMP, WALNUT } from './ev-esya.mjs'
import { Rooms, WARM, bake, ease } from './ev-isik.mjs'
import { Parts, blank, carry, every, facing, split } from './ev-parca.mjs'
import { entrance } from './ev-giris.mjs'
import { kitchen } from './ev-mutfak.mjs'
import { living } from './ev-salon.mjs'
import { doors } from './ev-kapi.mjs'
import { restroom } from './ev-wc.mjs'

export const ROOF = 284
// Points of the big room, its hall and the cloakroom, without the stairs. The guest WC hides its
// old walls behind the slabs of scripts/ev-wc.mjs.
const inside = ([x, y, z], n) =>
  x > -81.5 &&
  x < 1083.4 &&
  y > -86 &&
  y < 935 &&
  z > 0 &&
  z < 284 &&
  // The stairs brought their own light along, but not the floor below them.
  !(x > 445 && x < 674 && y > 614 && !(n[2] > 0.9 && z < 4 && x > 460 && x < 660)) &&
  !(x < 445 && y > 614 && y < 628) &&
  !(x > 899 && y > 719)
const EDGES = [
    [-81.5, 445, 460, 660, 674, 885, 899, 1083.4],
    [-86, 614, 628, 705, 719, 935],
    [0, ROOF],
  ],
  // Tints of the bare rooms in full light.
  SHELL = { floor: [118, 71, 33], roof: [136, 109, 80], wall: [124, 95, 65] }

const CELL = 11,
  // Cells start 8 times as wide and are halved until no point in them is off by more than this.
  // Below the usual size only the hard edge of a shadow counts.
  WIDEST = 8 * CELL,
  LEAST = CELL / 4,
  // Light is measured this far from a wall, clear of door frames and skirting boards.
  ABOVE = 2.6,
  off = (v, small) => (small ? 8 + 0.1 * v : 0.8 + 0.02 * v)
const corner = (part, v) => [
  ...[0, 1, 2].map((k) => part.p[v * 3 + k]),
  part.t[v * 2],
  part.t[v * 2 + 1],
  ...[0, 1, 2, 3].map((k) => part.c[v * 4 + k]),
]
const cut = (polys, axis, at) => polys.flatMap((q) => split(q, axis, at).filter(Boolean))
const middle = (q) => [0, 1, 2].map((k) => q.reduce((sum, v) => sum + v[k], 0) / q.length)

// The colours at the corners. What a board covers is never seen, so its darkness must not run out
// from below it: such a corner takes the colour of the nearest open one.
function shown(q, colour) {
  const all = q.map(colour)
  if (all.every((c) => !c)) return null
  return all.map((c, k) => {
    if (c) return c
    const far = (i) => Math.hypot(...[0, 1, 2].map((a) => q[i][a] - q[k][a]))
    return all[[...q.keys()].filter((i) => all[i]).sort((a, b) => far(a) - far(b))[0]]
  })
}
// Whether the colours at the corners of a flat polygon also give those between them.
function even(q, [a, b], colour, small) {
  const lines = (k) => {
      const all = q.map((v) => v[k]),
        [low, high] = [Math.min(...all), Math.max(...all)],
        out = [low, high]
      if (high - low <= CELL * 1.6) return [...out, (low + high) / 2]
      for (let c = Math.floor(low / CELL) + 1; c * CELL < high; c++) out.push(c * CELL)
      return out
    },
    rows = lines(b),
    at = shown(q, colour)
  if (!at) return true
  for (const x of lines(a))
    for (const y of rows)
      for (let k = 2; k < q.length; k++) {
        const [o, v, w] = [q[0], q[k - 1], q[k]],
          det = (v[a] - o[a]) * (w[b] - o[b]) - (w[a] - o[a]) * (v[b] - o[b])
        if (Math.abs(det) < 1e-6) continue
        const s = ((x - o[a]) * (w[b] - o[b]) - (w[a] - o[a]) * (y - o[b])) / det,
          t = ((v[a] - o[a]) * (y - o[b]) - (x - o[a]) * (v[b] - o[b])) / det
        if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue
        const point = o.map((c, i) => c + (v[i] - c) * s + (w[i] - c) * t),
          is = colour(point)
        if (!is) break
        if (
          is.some(
            (c, i) =>
              Math.abs(c - at[0][i] * (1 - s - t) - at[k - 1][i] * s - at[k][i] * t) > off(c, small),
          )
        )
          return false
        break
      }
  return true
}
// Halves a polygon along the widest side, at the roundest multiple of a cell, until it is even.
function divide(q, plane, colour) {
  const spans = plane.map((k) => {
      const all = q.map((v) => v[k])
      return [k, Math.min(...all), Math.max(...all)]
    }),
    [k, low, high] = spans.sort((a, b) => b[2] - b[1] - a[2] + a[1])[0]
  if (
    high - low <= LEAST * 1.5 ||
    (high - low <= WIDEST && even(q, plane, colour, high - low <= CELL * 1.6))
  )
    return [q]
  let step = CELL * 1024
  while (Math.floor(low / step + 1e-6) * step + step > high - 1e-3) step /= 2
  if (step < LEAST) return [q]
  const lines = []
  for (let c = Math.floor(low / step + 1e-6) + 1; c * step < high - 1e-3; c++) lines.push(c * step)
  const line = lines.sort((a, b) => Math.abs(a - (low + high) / 2) - Math.abs(b - (low + high) / 2))[0]
  return split(q, k, line)
    .filter(Boolean)
    .flatMap((part) => divide(part, plane, colour))
}
// New light on what the old rooms left behind: floor, ceiling and walls. Surfaces are cut along
// the walls that stand on them, and into cells as small as the light on them asks for.
export function relight(part, light, where, tints, edges = EDGES) {
  const out = blank(),
    keep = [],
    seen = new Map(),
    known = new Map(),
    put = (key, [x, y, z, u, v], colour) => {
      if (!seen.has(key)) {
        seen.set(key, out.p.length / 3)
        out.p.push(x, y, z)
        out.t.push(u, v)
        out.c.push(...colour().map(Math.round))
      }
      return seen.get(key)
    }
  for (const t of every(part)) {
    const { n } = facing(part, t),
      axis = [0, 1, 2].find((k) => Math.abs(n[k]) > 0.98)
    let polys = [[0, 1, 2].map((k) => corner(part, part.i[t + k]))]
    const range = [0, 1, 2].map((k) => [
      Math.min(...polys[0].map((v) => v[k])),
      Math.max(...polys[0].map((v) => v[k])),
    ])
    if (axis !== undefined)
      for (let k = 0; k < 3; k++)
        if (k !== axis)
          for (const e of edges[k])
            if (e > range[k][0] + 0.02 && e < range[k][1] - 0.02) polys = cut(polys, k, e)
    const lit = (q) =>
      where(
        middle(q).map((v, k) => v + n[k] * 3),
        n,
      )
    if (axis === undefined || !polys.some(lit)) {
      keep.push(t)
      continue
    }
    const tint = axis < 2 ? tints.wall : n[2] > 0 ? tints.floor : tints.roof
    for (const poly of polys) {
      if (!lit(poly)) {
        const ids = poly.map((v) => put('alt' + v.map((c) => c.toFixed(2)).join(), v, () => v.slice(5)))
        for (let k = 2; k < ids.length; k++) out.i.push(ids[0], ids[k - 1], ids[k])
        continue
      }
      const up = n[axis] > 0 ? 1 : 0,
        mid = middle(poly),
        // A point on the line of a wall is seen from the free side of it.
        free = (v) =>
          [0, 1, 2].map((k) => {
            const e = k === axis ? undefined : edges[k].find((c) => Math.abs(c - v[k]) < 1.5)
            return e === undefined ? v[k] : e + Math.sign(mid[k] - e) * 2
          }),
        colour = (v) => {
          const p = free(v),
            key = [...p.map((c) => Math.round(c * 4)), axis, up, tint[0]].join()
          if (!known.has(key)) {
            const l = !light.covered(p, n) && light.measure(p, n, ABOVE)
            known.set(key, l && ease(tint.map((c, k) => c * l[k])))
          }
          return known.get(key)
        }
      for (const q of divide(
        poly,
        [0, 1, 2].filter((k) => k !== axis),
        colour,
      )) {
        const tones = shown(q, colour),
          ids = q.map((v, k) => {
            const key = [
              tones ? 1 : 0,
              ...v.slice(0, 3).map((c) => Math.round(c * 20)),
              ...free(v).map(Math.round),
              axis,
              up,
              Math.round(v[3] * 500),
            ].join()
            return put(key, v, () => [...(tones ? tones[k] : tint.map((c) => c * 0.5)), 255])
          })
        for (let k = 2; k < ids.length; k++) out.i.push(ids[0], ids[k - 1], ids[k])
      }
    }
  }
  carry(part, keep, out, [0, 0, 0])
  return out
}
// Triangles of finished parts as shadow casters.
export function cast({ parts }, solids, where = () => true) {
  for (const [material, part] of parts) {
    if (material === 'Cam') continue
    for (const t of every(part)) {
      const v = [0, 1, 2]
        .map((k) => part.i[t + k] * 3)
        .map((k) => [part.p[k], part.p[k + 1], part.p[k + 2]])
      if (where(v[0])) solids.push(...v)
    }
  }
}

const BEAMS = [
    [[-87, 1086], 81],
    [[-87, 1086], 315],
    [[-87, 1086], 549],
    [[-87, 445], 773],
    [[674, 885], 827],
  ],
  SPOTS = [
    [-2, 0],
    [-2, 150],
    [-2, 250],
    [-2, 380],
    [-2, 490],
    [150, 0],
    [300, 10],
    [470, 10],
    [620, 10],
    [760, 10],
    [920, 10],
    [300, 235],
    [300, 430],
    [470, 235],
    [470, 430],
    [590, 440],
    [735, 200],
    [735, 440],
    [920, 200],
    [920, 440],
    [1030, 260],
    [1030, 480],
    [60, 566],
    [271, 566],
    [20, 700],
    [165, 700],
    [310, 700],
    [20, 868],
    [165, 868],
    [310, 868],
    [560, 566],
    [780, 640],
    [780, 890],
    [975, 630],
  ]
function ceiling(kit) {
  for (const [x, y] of BEAMS)
    kit.box(
      'Meşe',
      x,
      [y, y + 16],
      [268, ROOF],
      WALNUT.map((v) => v * 0.8),
      { grain: 'x', cell: 24, skip: '+z', offset: [y * 0.013, y * 0.007] },
    )
  for (const [x, y] of SPOTS)
    kit.at(
      [x, y, ROOF],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, -1],
      ],
      () => {
        kit.lathe(
          'Renk',
          [
            [6.2, 0],
            [6.2, 0.5],
            [5.8, 0.8],
            [4.6, 0.8],
          ],
          [190, 172, 146],
          { around: 18, gloss: -1 },
        )
        kit.lathe(
          'Renk',
          [
            [4.6, 0.7],
            [0, 0.7],
          ],
          LAMP,
          { around: 14, gloss: -1 },
        )
      },
    )
}

// `old` are the nodes before they were widened. Their furniture is used again.
export function interior(nodes, old) {
  const named = (list, start) => list.find((n) => n.name.startsWith(start)),
    ground = named(nodes, 'Zemin'),
    walls = named(nodes, 'Giriş katı'),
    hall = named(nodes, 'Giriş holü'),
    before = {
      kitchen: named(old, 'Mutfak'),
      living: named(old, 'Salon'),
      hall: named(old, 'Giriş holü'),
    }
  const kits = { seats: new Kit(), wc: new Kit() }
  const made = {}
  for (const name of ['ceiling', 'kitchen', 'living', 'hall']) {
    kits[name] = new Kit()
    made[name] = new Parts()
  }
  const lamps = SPOTS.map(([x, y]) => ({
    at: [x, y, ROOF - 2],
    tone: WARM,
    power: 1.7,
    dir: [0, 0, -1],
    beam: 3,
  }))
  ceiling(kits.ceiling)
  kitchen(kits.kitchen, made.kitchen, before, lamps)
  living(kits.living, kits.seats, made.living, before, lamps)
  entrance(kits.hall, made.hall, before, lamps)
  restroom(kits.wc, lamps)
  const leaves = doors(nodes)

  const solids = []
  cast(ground, solids, ([, , z]) => z > -5 && z < 300)
  cast(walls, solids)
  for (const kit of Object.values(kits)) solids.push(...kit.solids)
  // Rugs lie flat and throw no shadow.
  for (const parts of Object.values(made)) cast(parts, solids, ([, , z]) => z > 2.5)
  const light = new Rooms(solids, lamps)
  for (const material of ['Sıva', 'Meşe döşeme'])
    if (ground.parts.has(material))
      ground.parts.set(material, relight(ground.parts.get(material), light, inside, SHELL))
  walls.parts.set('Sıva', relight(walls.parts.get('Sıva'), light, inside, SHELL))

  const join = (node, name) => {
    node.parts = new Parts()
      .join(node)
      .join(made[name])
      .join(bake(kits[name], light, { small: true })).parts
  }
  join(walls, 'ceiling')
  join(hall, 'hall')
  const at = nodes.indexOf(hall)
  const rooms = ['Mutfak ve yemek alanı', 'Salon'].map((name) => ({
    name,
    origin: undefined,
    parts: new Map(),
  }))
  join(rooms[0], 'kitchen')
  join(rooms[1], 'living')
  // Large soft shapes and glazed tiles show every step in the light, so each point is measured.
  for (const [node, kit] of [
    [rooms[1], kits.seats],
    [hall, kits.wc],
  ])
    node.parts = new Parts().join(node).join(bake(kit, light)).parts
  nodes.splice(at, 0, ...rooms)
  nodes.push(...leaves)
}
