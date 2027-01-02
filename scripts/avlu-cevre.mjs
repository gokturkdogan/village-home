// The land around the garden walls: the slope of Aktaş köyü with its roads, the hills and the sea
// beyond it. Its shape stands in src/cevre.ts, the roads and all places in src/koy.ts, the walk reads
// the same ones. The houses of the village are drawn by scripts/koy.mjs, what grows by src/bitki.ts.
// Sizes are plan centimetres of the wide plot.
import { AREA } from '../src/aktas.ts'
import { MESH, WALLS, fromWalls, knot, land, leaf, leaves, place } from '../src/cevre.ts'
import {
  flank,
  fromHouses,
  nearestOn,
  dust,
  ours,
  parched,
  paved,
  piecesNear,
  planted,
  poles,
  pruned,
  roads,
  soil,
  things,
} from '../src/koy.ts'
import * as briket from '../src/briket.ts'
import { LEAVES as SLOPE, ours as down } from '../src/inis.ts'
import { LEAVES as EDGES, MUD as EARTH, WET as PUDDLES, ours as gravelled } from '../src/tepe.ts'
import { LEAVES, MUD, WET as VALLEY, mossy } from '../src/vadi.ts'
import { WET } from '../src/yamac.ts'
import { far } from './aktas-uzak.mjs'
import { every, split } from './ev-parca.mjs'
import { GROUND, SCALE, Shape, mix, paint, random } from './avlu-sekil.mjs'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// Keeps the lawn within the walls. Outside, the new ground takes over.
function trimLawn(nodes) {
  const front = nodes.find((n) => n.name.startsWith('Cephe')),
    part = front.parts.get('Çim'),
    out = { p: [], t: [], c: [], i: [] },
    [x0, x1] = WALLS.x,
    [y0, y1] = WALLS.y
  for (const t of every(part)) {
    let q = [0, 1, 2].map((k) => {
      const v = part.i[t + k]
      return [
        ...part.p.slice(v * 3, v * 3 + 3),
        ...part.t.slice(v * 2, v * 2 + 2),
        ...part.c.slice(v * 4, v * 4 + 4),
      ]
    })
    q = split(q, 0, x0)[1]
    q = q && split(q, 0, x1)[0]
    q = q && split(q, 1, y0)[1]
    q = q && split(q, 1, y1)[0]
    if (!q) continue
    const first = out.p.length / 3
    for (const v of q) {
      out.p.push(...v.slice(0, 3))
      out.t.push(v[3], v[4])
      out.c.push(...v.slice(5).map(Math.round))
    }
    for (let k = 2; k < q.length; k++) out.i.push(first, first + k - 1, first + k)
  }
  front.parts.set('Çim', out)
}
// Colour of the lawn along the walls, so the grass outside starts in the very same one.
function rim(nodes) {
  const { p, c } = nodes.find((n) => n.name.startsWith('Cephe')).parts.get('Çim'),
    mean = [0, 0, 0],
    sides = [
      [0, WALLS.x[0]],
      [0, WALLS.x[1]],
      [1, WALLS.y[0]],
      [1, WALLS.y[1]],
    ].map(([axis, line]) => {
      const row = new Map()
      for (let k = 0; k < p.length / 3; k++) {
        if (Math.abs(p[k * 3 + axis] - line) > 0.5 || Math.abs(p[k * 3 + 2] - GROUND) > 0.02) continue
        const at = Math.round(p[k * 3 + 1 - axis]),
          colour = [c[k * 4], c[k * 4 + 1], c[k * 4 + 2]]
        if (!(row.get(at)?.[1] >= colour[1])) row.set(at, colour)
      }
      if (!row.size) throw new Error('Çimin kenarı bulunamadı.')
      return [...row].sort((a, b) => a[0] - b[0])
    }),
    all = sides.flat()
  for (const [, v] of all) for (let k = 0; k < 3; k++) mean[k] += v[k] / all.length
  const along = (row, v) => {
    const k = row.findIndex(([at]) => at >= v)
    if (k <= 0) return (k ? row.at(-1) : row[0])[1]
    const [[a, from], [b, to]] = [row[k - 1], row[k]]
    return mix(from, to, (v - a) / (b - a))
  }
  return (x, y) => {
    const [px, py] = [clamp(x, ...WALLS.x), clamp(y, ...WALLS.y)],
      far = Math.hypot(x - px, y - py)
    if (far > 900) return mean
    const near =
      px === WALLS.x[0]
        ? along(sides[0], py)
        : px === WALLS.x[1]
          ? along(sides[1], py)
          : along(sides[py === WALLS.y[0] ? 2 : 3], px)
    return mix(near, mean, far / 900)
  }
}
// Soft patches of drier and greener grass, from −1 to 1.
const patch = (x, y) =>
  0.5 * Math.sin(x / 1730 + 1.3 * Math.sin(y / 1940)) +
  0.3 * Math.sin(y / 920 + 2 * Math.sin(x / 1210)) +
  0.2 * Math.sin((x + y) / 560)
const speck = (x, y) =>
  Math.sin(x / 37 + 2 * Math.sin(y / 53)) * Math.sin(y / 41 + 1.7 * Math.sin(x / 61))

// Shade below single trees and beside walls, warm light below the street lamps. A table of squares
// keeps the search short.
const WIDE = {
  ladin: 0.24,
  ceviz: 0.42,
  gürgen: 0.3,
  meyve: 0.38,
  çınar: 0.46,
  fındık: 0.4,
  çıplak: 0.12,
  defne: 0.3,
  gül: 0.55,
}
function soft() {
  const CELL = 1000,
    table = new Map(),
    add = (x, y, r, of) => {
      for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
        for (let j = Math.floor((y - r) / CELL); j <= Math.floor((y + r) / CELL); j++) {
          const key = i * 4096 + j
          if (!table.has(key)) table.set(key, [])
          table.get(key).push(of)
        }
    }
  for (const { at, h, kind } of planted) {
    const r = h * WIDE[kind]
    add(...at, r * 1.25, (x, y) => [
      1 - 0.46 * clamp(1.25 - Math.hypot(x - at[0], y - at[1]) / r, 0, 1),
      0,
    ])
  }
  for (const { at, half } of things)
    add(...at, 420, (x, y) => [
      1 -
        0.42 *
          clamp(1.5 - Math.hypot(x - at[0], y - at[1]) / (Math.max(30, Math.min(...half)) + 45), 0, 1),
      0,
    ])
  for (const { at, toRoad } of poles)
    add(...at, 900, (x, y) => [
      1,
      clamp(1 - Math.hypot(x - at[0] - toRoad[0] * 130, y - at[1] - toRoad[1] * 130) / 760, 0, 1) **
        1.7,
    ])
  return (x, y) => {
    let [k, warm] = [1 - 0.42 * Math.exp(-((Math.max(0, fromHouses(x, y)) / 150) ** 1.3)), 0]
    for (const of of table.get(Math.floor(x / CELL) * 4096 + Math.floor(y / CELL)) ?? []) {
      const [a, b] = of(x, y)
      k *= a
      warm = Math.max(warm, b)
    }
    return [Math.max(k, 0.34), warm]
  }
}

// The kinds of paved ground, the first one wins where two meet: [name, material, picture size].
const PIECES = [
  ['taş', 'Avlu yolu', SCALE['Avlu yolu']],
  ['beton', 'Beton yol', 1 / 420],
  ['toprak', 'Çakıl', 1 / 240],
]
// The road was poured slab by slab. Where two meet, along the photos, runs a dark joint: a place, the
// way of the road there and how far the joint reaches to both sides.
const CELL = 800,
  cell = (x, y) => Math.floor(x / CELL) * 4096 + Math.floor(y / CELL)
function joints() {
  const table = new Map(),
    rand = random(97)
  for (const { line, kind, half } of roads) {
    // Yards and the mouths of ramps were poured in one piece.
    if (kind !== 'beton' || line.length < 20) continue
    let left = 300
    for (let k = 1; k < line.length; k++) {
      const [a, b] = [line[k - 1], line[k]],
        long = Math.hypot(b[0] - a[0], b[1] - a[1]),
        way = Math.atan2(b[1] - a[1], b[0] - a[0])
      let at = left
      for (; at < long; at += 420 + 420 * rand()) {
        const x = a[0] + ((b[0] - a[0]) * at) / long,
          y = a[1] + ((b[1] - a[1]) * at) / long,
          turn = way + 0.16 * (rand() - 0.5)
        if (!ours(x, y)) continue
        const key = cell(x, y)
        if (!table.has(key)) table.set(key, [])
        table.get(key).push({ x, y, way: [Math.cos(turn), Math.sin(turn)], reach: half + 260 })
      }
      left = at - long
    }
  }
  return (x, y) =>
    [-1, 0, 1].flatMap((i) =>
      [-1, 0, 1].flatMap((j) => table.get(cell(x + i * CELL, y + j * CELL)) ?? []),
    )
}
// A polygon on both sides of a line across it. All numbers of its corners change evenly.
const slice = (poly, far) => {
  const sides = [[], []]
  poly.forEach((a, n) => {
    const b = poly[(n + 1) % poly.length],
      [p, q] = [far(a), far(b)]
    if (p <= 0) sides[0].push(a)
    if (p >= 0) sides[1].push(a)
    if (p * q >= 0) return
    const cut = a.map((v, i) => v + ((b[i] - v) * p) / (p - q))
    sides[0].push(cut)
    sides[1].push(cut)
  })
  return sides.map((side) => (side.length > 2 ? side : undefined))
}
const YARDS = briket.OPEN.filter(({ kind }) => kind === 'toprak')
const closest = (lines, far) => (x, y) =>
    lines.reduce((most, [half, line]) => {
      if (Math.abs(x - line[0][0]) > far || Math.abs(y - line[0][1]) > far) return most
      const [d] = nearestOn(line, x, y)
      return Math.max(most, clamp(1.25 - d / half, 0, 1))
    }, 0),
  wet = closest([...WET, ...VALLEY, ...PUDDLES, ...briket.WET], 4000),
  fallen = closest([...LEAVES, ...SLOPE, ...EDGES, ...briket.LEAVES], 9000),
  mud = closest([...MUD, ...briket.MUD], 9000),
  earth = closest(EARTH, 4000),
  trodden = (x, y) => YARDS.some(({ line, half }) => nearestOn(line, x, y)[0] < half + 200)
// How bright a slope lies in the evening light, 1 on level ground.
const sunny = (dx, dy) => clamp(1 + 0.42 * dx - 0.3 * dy, 0.62, 1.34)
// Pieces of ground 435 m wide, so only those in view are drawn.
const TILE = 512
function ground(edge) {
  const light = soft(),
    tiles = new Map()
  // `kind` −1 is what grows, src/bitki.ts gives it the pictures of tea, wood and bare earth.
  const colour = (kind, x, y, f) => {
    const [dx, dy] = [
        (land(x + 170, y) - land(x - 170, y)) / 340,
        (land(x, y + 170) - land(x, y - 170)) / 340,
      ],
      [k0, warm] = light(x, y),
      k = k0 * sunny(dx, dy),
      name = PIECES[kind]?.[0],
      noise = speck(x, y)
    let c,
      last = name ? 255 : clamp(Math.round(255 * (1 - Math.hypot(dx, dy) / 1.4)), 0, 255)
    if (name === 'beton') {
      // Moss at both edges. The last number brings earth, see src/koy-isik.ts.
      const edge = clamp((f[1] + 120) / 120, 0, 1),
        mine = ours(x, y)
      c = mine ? paint(224, 212, 192) : paint(196, 190, 180)
      c = mix(c, paint(150, 142, 112), 0.35 * edge)
      // The way down lies in the shade of the hill. This bluish grey is known in src/koy-isik.ts.
      if (down(x, y)) c = mix(c, [104, 107, 121], clamp((-44500 - y) / 900, 0, 1) * (1 - 0.12 * edge))
      last = 255 * (1 - edge * (mine ? 1 : 0.7))
      c = c.map((v) => v * (1 + 0.05 * noise + 0.07 * patch(x * 3, y * 3)))
      c = mix(c, paint(122, 110, 98), 0.72 * mud(x, y))
      last = Math.min(last, 255 * (1 - clamp(1.15 * fallen(x, y), 0, 1)))
      // Blue means water there.
      c = mix(c, [c[1] * 0.62, c[1], c[1] * 1.24], wet(x, y))
    } else if (name === 'taş') c = [175, 170, 170].map((v) => v * (1 + 0.03 * noise))
    else if (name === 'toprak' && trodden(x, y)) {
      // The yard of the brick house: crushed stone driven into the earth.
      c = paint(186, 164, 150).map((v) => v * (1 + 0.08 * noise + 0.08 * patch(x * 5, y * 5)))
    } else if (name === 'toprak' && gravelled(x, y)) {
      // Grey gravel. The last number says how far its edge is, up to 190 cm, the rest happens in
      // src/koy-isik.ts: wheel tracks, grass between them, leaves, and water where it is blue.
      c = paint(212, 211, 214).map((v) => v * (1 + 0.05 * noise + 0.07 * patch(x * 2, y * 2)))
      c = mix(c, paint(200, 152, 116), 0.8 * clamp(earth(x, y) + 0.3 * noise, 0, 1))
      last = 246 * clamp(-f[2] / 190, 0, 1) * (1 - 0.85 * fallen(x, y))
      c = mix(c, [c[1] * 0.62, c[1], c[1] * 1.24], wet(x, y))
    } else if (name === 'toprak' && mossy(x, y)) {
      // Moss and short grass between the setts on the drive below the terrace.
      c = mix(paint(108, 124, 62), paint(124, 112, 78), 0.5 + 0.3 * noise + 0.3 * patch(x * 4, y * 4))
    } else if (name === 'toprak') {
      c = (ours(x, y) ? paint(196, 180, 152) : paint(206, 176, 136)).map((v) => v * (1 + 0.07 * noise))
      // Grass grows between the two tracks.
      const green = clamp(1 - Math.abs(f[2] + 135) / 42, 0, 1) * (0.6 + 0.3 * noise)
      c = mix(c, paint(120, 142, 72), clamp(green, 0, 1) * 0.8)
      c = mix(c, paint(140, 140, 84), 0.6 * clamp((f[2] + 34) / 34, 0, 1))
    } else {
      const from = edge(x, y),
        wild = clamp((fromWalls(x, y) - 500) / 1500, 0, 1),
        dry = patch(x, y),
        worn = clamp(1 - Math.min(f[1], f[2]) / 90, 0, 1)
      c = from.map((v, n) => v * (1 + 0.1 * dry * wild) * [1 + 0.11 * dry * wild, 1, 1 - 0.1 * wild][n])
      c = c.map((v, n) => v * (1 + worn * [0.16, -0.02, -0.1][n]))
      c = mix(c, paint(158, 116, 82), 0.75 * fallen(x, y))
      if (pruned(x, y)) c = mix(c, paint(206, 150, 122), 0.8)
      // Dry leaves and old grass beside the gravel to our house.
      const verge = wild && gravelled(x, y) ? clamp(1.4 - f[2] / 300, 0, 1) : 0
      c = mix(c, paint(172, 138, 104), verge * (0.62 + 0.3 * noise))
      // The picture is that of green grass: this much red and blue makes it straw.
      if (parched(x, y) && !dust(x, y)) {
        c = mix(c, [255, 98 + 16 * noise, 200], 0.95)
        last = 255
      }
      // The sides of the mound are browner, in patches as the rain left them.
      if (flank(x, y))
        c = mix(c, paint(192, 146, 104), clamp(0.74 + 0.16 * noise + 0.3 * patch(x * 5, y * 5), 0, 1))
      else if (dust(x, y)) c = mix(c, paint(176, 158, 130), 0.74 + 0.2 * noise)
      else if (soil(x, y)) c = mix(c, paint(178, 104, 70), 0.72 + 0.2 * noise)
      // Moss on the damp side of the bank below our garden.
      if (x > -6000 && soil(x, y) && gravelled(x, y))
        c = mix(
          c,
          paint(116, 128, 62),
          0.62 * clamp(1.6 * patch(x * 1.7, y * 1.7) + 0.2, 0, 1) * clamp((f[2] - 70) / 70, 0, 1),
        )
    }
    // Where something grows the last number tells src/bitki.ts how steep the ground is, 255 on the
    // level and 0 at 1.4.
    return [
      ...c.map((v, n) => clamp(Math.round(v * k * (1 + warm * [1.15, 0.72, 0.28][n])), 0, 255)),
      Math.round(last),
    ]
  }
  let shape
  const emit = (kind, poly, joint = 1) => {
    const [, material, scale] = PIECES[kind] ?? [0, 'Çayır', SCALE.Çim],
      // Finer stones in the yard of the brick house.
      size = kind === 2 && trodden(poly[0][0], poly[0][1]) ? 1 / 110 : scale,
      part = shape.part(material),
      first = part.p.length / 3
    for (const [x, y, z, ...f] of poly) {
      part.p.push(x, y, z)
      part.t.push(x * size, y * size)
      const c = colour(kind, x, y, f)
      if (joint < 1) for (let n = 0; n < 3; n++) c[n] = Math.round(c[n] * joint)
      part.c.push(...c)
    }
    for (let k = 2; k < poly.length; k++) part.i.push(first, first + k, first + k - 1)
  }
  // Concrete is cut along its joints, so they need no picture of their own.
  const near = joints(),
    pour = (kind, poly) => {
      if (PIECES[kind][0] !== 'beton') return emit(kind, poly)
      const [x, y] = [0, 1].map((n) => poly.reduce((sum, v) => sum + v[n] / poly.length, 0))
      let parts = [poly]
      for (const { x: px, y: py, way, reach } of near(x, y)) {
        if (Math.abs((y - py) * way[0] - (x - px) * way[1]) > reach) continue
        const far = (v) => (v[0] - px) * way[0] + (v[1] - py) * way[1]
        parts = parts.flatMap((part) => {
          const [low, rest] = slice(part, (v) => far(v) + 1.4),
            [seam, high] = rest ? slice(rest, (v) => far(v) - 1.4) : []
          if (seam) emit(kind, seam, 0.4)
          return [low, high].filter(Boolean)
        })
      }
      for (const part of parts) emit(kind, part)
    }
  // Where the edge of a road crosses the line from one point to another. Two neighbours ask from
  // different ends and must find the same place.
  const crossing = (a, b, kind) => {
    if (a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])) [a, b] = [b, a]
    const near = piecesNear((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 600),
      at = (t) => a.slice(0, 3).map((v, n) => v + (b[n] - v) * t),
      sign = a[3 + kind] < 0 ? 1 : -1
    let [low, high] = [0, 1]
    for (let n = 0; n < 7; n++) {
      const t = (low + high) / 2,
        [x, y] = at(t)
      if (paved(PIECES[kind][0], x, y, near) * sign < 0) low = t
      else high = t
    }
    const [x, y, z] = at((low + high) / 2),
      all = PIECES.map(([name]) => paved(name, x, y, near))
    all[kind] = 0
    return [x, y, z, ...all]
  }
  const divide = (poly, kind) => {
    const sides = [[], []]
    poly.forEach((a, n) => {
      const b = poly[(n + 1) % poly.length],
        [da, db] = [a[3 + kind], b[3 + kind]]
      if (da <= 0) sides[0].push(a)
      if (da >= 0) sides[1].push(a)
      if (da * db >= 0) return
      const p = crossing(a, b, kind)
      sides[0].push(p)
      sides[1].push(p)
    })
    return sides.map((side) => (side.length > 2 ? side : undefined))
  }
  const cut = (poly, kind = 0) => {
    if (kind === PIECES.length) return emit(-1, poly)
    if (poly.every((v) => v[3 + kind] > 0)) return cut(poly, kind + 1)
    const [low, high] = divide(poly, kind)
    if (low) pour(kind, low)
    if (high) cut(high, kind + 1)
  }
  // Nothing lies between the garden walls.
  const fence = (poly) => {
    for (const [axis, at, outer] of [
      [0, WALLS.x[0], 0],
      [0, WALLS.x[1], 1],
      [1, WALLS.y[0], 0],
      [1, WALLS.y[1], 1],
    ]) {
      const halves = split(poly, axis, at)
      if (halves[outer]) cut(halves[outer])
      if (!(poly = halves[1 - outer])) return
    }
  }
  const known = new Map(),
    point = (i, j) => {
      const key = i * 8192 + j
      let v = known.get(key)
      if (!v) {
        const [x, y] = place(i, j),
          near = piecesNear(x, y, 600)
        v = [x, y, knot(i, j), ...PIECES.map(([name]) => paved(name, x, y, near))]
        known.set(key, v)
      }
      return v
    }
  // The knots on one side of a square: its two ends and those of narrower neighbours.
  const side = (from, way, out, n) => {
    const row = [point(...from)]
    for (let k = 0; k < n; ) {
      const [p, q] = [
          from[0] + way[0] * (k + 0.5) + out[0] * 0.5,
          from[1] + way[1] * (k + 0.5) + out[1] * 0.5,
        ],
        [x, y] = place(p, q),
        inner = x > AREA.x[0] && x < AREA.x[1] && y > AREA.y[0] && y < AREA.y[1],
        next = inner ? leaf(p, q) : undefined
      k = next && next.n < n ? (way[0] ? next.i - from[0] : next.j - from[1]) + next.n : n
      row.push(point(from[0] + way[0] * k, from[1] + way[1] * k))
    }
    return row
  }
  for (const { i, j, n } of leaves()) {
    const id = Math.floor(i / TILE) + '-' + Math.floor(j / TILE)
    if (!tiles.has(id)) tiles.set(id, new Shape())
    shape = tiles.get(id)
    const [x, y] = place(i + n / 2, j + n / 2),
      size = (n * MESH) / 2,
      lawn = fromWalls(x, y) < size * 1.5,
      put = lawn ? fence : cut,
      low = side([i, j], [1, 0], [0, -1], n),
      right = side([i + n, j], [0, 1], [1, 0], n).reverse(),
      left = side([i, j], [0, 1], [-1, 0], n),
      high = side([i, j + n], [1, 0], [0, 1], n).reverse()
    for (const [a, b, turn] of [
      [low, right, false],
      [left, high, true],
    ]) {
      // Both rows end in the same corner, triangles close the gap between them.
      let [p, q] = [0, 0]
      while (p < a.length - 1 || q < b.length - 1) {
        const first = (p + 1) / (a.length - 1) <= (q + 1) / (b.length - 1),
          tri = first && p < a.length - 1 ? [a[p], a[++p], b[q]] : [a[p], b[q + 1], b[q++]]
        if (new Set(tri).size === 3) put(turn ? [tri[0], tri[2], tri[1]] : tri)
      }
    }
  }
  // Lawn and meadow have different points on their common edge. The wall stands on it, only the two
  // gates show it. A strip just below both closes the hairlines there.
  const y1 = WALLS.y[1]
  shape = tiles.get(
    Math.floor((0 - AREA.x[0]) / MESH / TILE) + '-' + Math.floor((y1 - AREA.y[0]) / MESH / TILE),
  )
  shape.face(
    'Çayır',
    [
      [-760, y1 - 40, GROUND - 3],
      [420, y1 - 40, GROUND - 3],
      [420, y1 + 40, GROUND - 3],
      [-760, y1 + 40, GROUND - 3],
    ],
    ([x, y]) => [x * SCALE.Çim, y * SCALE.Çim],
    ([x, y]) => edge(x, y).map(Math.round),
  )
  return tiles
}

export function surroundings(nodes) {
  trimLawn(nodes)
  const edge = rim(nodes)
  for (const [id, { parts }] of ground(edge)) nodes.push({ name: 'Aktaş | Zemin ' + id, parts })
  for (const { name, parts } of far(edge)) nodes.push({ name, parts })
  return edge
}
