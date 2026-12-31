// The land around the garden walls: ground with roads and paths, wild grass, rocks, the wooden fence
// and the forest behind it. Its shape stands in src/cevre.ts, the roads and all places in src/koy.ts,
// the walk reads the same ones. The houses of the village are drawn by scripts/koy.mjs.
// Sizes are plan centimetres of the wide plot.
import { LAWN, NET, WALLS, behind, inLawn, knotHeight, land, uphill } from '../src/cevre.ts'
import {
  FENCE,
  bushes,
  chance,
  fields,
  fromField,
  fromHouse,
  houses,
  inside,
  nearestOn,
  onRoad,
  onSquare,
  paved,
  poles,
  rails,
  roads,
  rocks,
  things,
  trees,
} from '../src/koy.ts'
import { every, split } from './ev-parca.mjs'
import { GROUND, OAK, SCALE, Shape, mix, paint, random } from './avlu-sekil.mjs'

const ROCK = paint(150, 146, 138),
  FINE = 4 // meshes at a road or a house are cut into so many parts each way
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
// The ground ends this far behind the fence, hidden by the forest.
const edgeAt = (y) => 3900 + 4300 * uphill(y)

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
  0.5 * Math.sin(x / 730 + 1.3 * Math.sin(y / 940)) +
  0.3 * Math.sin(y / 420 + 2 * Math.sin(x / 610)) +
  0.2 * Math.sin((x + y) / 260)
const speck = (x, y) =>
  Math.sin(x / 37 + 2 * Math.sin(y / 53)) * Math.sin(y / 41 + 1.7 * Math.sin(x / 61))

// Shade below trees and beside walls, warm light below the street lamps. A table of squares keeps
// the search short.
const WIDE = { ladin: 0.24, ceviz: 0.42, gürgen: 0.3, meyve: 0.38, kavak: 0.14, çınar: 0.52 }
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
  for (const { at, h, kind } of trees) {
    const r = h * WIDE[kind]
    add(...at, r * 1.25, (x, y) => [
      1 - 0.46 * clamp(1.25 - Math.hypot(x - at[0], y - at[1]) / r, 0, 1),
      0,
    ])
  }
  for (const { at, size } of bushes)
    add(...at, size * 110, (x, y) => [
      1 - 0.4 * clamp(1.4 - Math.hypot(x - at[0], y - at[1]) / (size * 75), 0, 1),
      0,
    ])
  for (const house of houses)
    add(...house.at, 1600, (x, y) => [
      1 - 0.5 * Math.exp(-((Math.max(0, fromHouse(house, x, y)) / 150) ** 1.3)),
      0,
    ])
  for (const { from, to, wall } of rails)
    add((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 1200, (x, y) => [
      1 - (wall ? 0.36 : 0.2) * clamp(1 - nearestOn([from, to], x, y)[0] / 85, 0, 1),
      0,
    ])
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
    let [k, warm] = [1, 0]
    for (const of of table.get(Math.floor(x / CELL) * 4096 + Math.floor(y / CELL)) ?? []) {
      const [a, b] = of(x, y)
      k *= a
      warm = Math.max(warm, b)
    }
    return [Math.max(k, 0.34), warm]
  }
}

// The kinds of ground, the first one wins where two meet: [name, material, picture size, distance].
const PIECES = [
  ['meydan', 'Avlu yolu', SCALE['Avlu yolu'], (x, y) => onSquare(x, y)],
  ['asfalt', 'Asfalt', 1 / 260, (x, y) => paved('asfalt', x, y)],
  ['taş', 'Avlu yolu', SCALE['Avlu yolu'], (x, y) => paved('taş', x, y)],
  [
    'toprak',
    'Çakıl',
    1 / 240,
    (x, y) =>
      fields.reduce((d, f) => (f.crop === 'çay' ? d : Math.min(d, fromField(f, x, y) - 24)), 1e5),
  ],
  ['çakıl', 'Çakıl', 1 / 240, (x, y) => paved('çakıl', x, y)],
]
function ground(s, edge) {
  const light = soft(),
    lanes = roads.filter((r) => r.kind === 'çakıl')
  const slopes = (x, y) => [
    (land(x + 90, y) - land(x - 90, y)) / 180,
    (land(x, y + 90) - land(x, y - 90)) / 180,
  ]
  // `kind` −1 is grass.
  const colour = (kind, x, y, f) => {
    const [dx, dy] = slopes(x, y),
      [k0, warm] = light(x, y),
      e = behind(x, y),
      // Slopes toward the evening light are brighter.
      k = k0 * (1 + 0.55 * dx - 0.35 * dy) * (1 - 0.72 * clamp((e + 250) / 900, 0, 1)),
      name = PIECES[kind]?.[0],
      noise = speck(x, y)
    let c
    if (name === 'asfalt') {
      // Dust and grass at both edges, two lighter tracks in the middle.
      c = mix(paint(128, 127, 130), paint(150, 142, 128), clamp((f[1] + 60) / 60, 0, 1) * 0.8)
      const track = Math.abs(Math.abs(f[1] + 265) - 120)
      c = c.map((v) => v * (1 + 0.05 * noise + 0.05 * clamp(1 - track / 70, 0, 1)))
    } else if (name === 'meydan') c = paint(214, 206, 196).map((v) => v * (1 + 0.05 * noise))
    else if (name === 'taş') c = [175, 170, 170].map((v) => v * (1 + 0.03 * noise))
    else if (name === 'toprak') c = paint(132, 98, 70).map((v) => v * (1 + 0.1 * noise))
    else if (name === 'çakıl') {
      c = paint(206, 184, 150).map((v) => v * (1 + 0.07 * noise))
      // Grass grows between the two tracks of a lane.
      const mid = lanes.reduce((d, { line }) => Math.min(d, nearestOn(line, x, y)[0]), 1e5),
        green = clamp(1 - Math.abs(mid) / 42, 0, 1) * (0.75 + 0.25 * noise)
      c = mix(c, paint(120, 142, 72), green * 0.85)
      c = mix(c, paint(140, 140, 84), 0.6 * clamp((f[4] + 34) / 34, 0, 1))
    } else {
      const from = edge(x, y),
        d = Math.hypot(
          Math.max(LAWN.x[0] - x, 0, x - LAWN.x[1]),
          Math.max(LAWN.y[0] - y, 0, y - LAWN.y[1]),
        ),
        wild = clamp(d / 900, 0, 1),
        dry = patch(x, y),
        worn = clamp(1 - Math.min(...f) / 90, 0, 1)
      c = from.map(
        (v, n) =>
          v *
          (1 - 0.07 * wild) *
          (1 + 0.1 * dry * wild) *
          [1 + 0.11 * dry * wild, 1, 1 - 0.14 * wild - 0.08 * dry * wild][n],
      )
      c = c.map((v, n) => v * (1 + worn * [0.16, -0.02, -0.1][n]))
    }
    return c.map((v, n) => clamp(Math.round(v * k * (1 + warm * [1.15, 0.72, 0.28][n])), 0, 255))
  }
  const emit = (kind, poly) => {
    const [, material, size] = PIECES[kind] ?? [0, 'Çayır', SCALE.Çim],
      part = s.part(material),
      first = part.p.length / 3
    for (const [x, y, z, ...f] of poly) {
      part.p.push(x, y, z)
      part.t.push(x * size, y * size)
      part.c.push(...colour(kind, x, y, f), 255)
    }
    for (let k = 2; k < poly.length; k++) part.i.push(first, first + k, first + k - 1)
  }
  const cut = (poly, kind = 0) => {
    if (kind === PIECES.length) return emit(-1, poly)
    const [low, high] = split(poly, 3 + kind, 0)
    if (low) emit(kind, low)
    if (high) cut(high, kind + 1)
  }
  const known = new Map(),
    // A place on the net in quarters of a mesh, with its distance from each kind of ground.
    point = (a, b) => {
      const key = a * 100000 + b
      if (!known.has(key)) {
        const [i, j] = [Math.floor(a / FINE), Math.floor(b / FINE)],
          x = NET.x[i] + (((NET.x[i + 1] ?? NET.x[i]) - NET.x[i]) * (a % FINE)) / FINE,
          y = NET.y[j] + (((NET.y[j + 1] ?? NET.y[j]) - NET.y[j]) * (b % FINE)) / FINE
        known.set(key, [
          x,
          y,
          a % FINE || b % FINE ? land(x, y) : knotHeight(i, j),
          ...PIECES.map(([, , , of]) => of(x, y)),
        ])
      }
      return known.get(key)
    }
  const [W, H] = [NET.x.length - 1, NET.y.length - 1],
    used = (i, j) => {
      if (i < 0 || j < 0 || i >= W || j >= H || inLawn(i, j)) return false
      const [x, y] = [(NET.x[i] + NET.x[i + 1]) / 2, (NET.y[j] + NET.y[j + 1]) / 2]
      return behind(x, y) < edgeAt(y)
    },
    table = new Map(),
    fine = (i, j) => {
      const key = i * 1000 + j
      if (!table.has(key)) {
        const [x, y] = [(NET.x[i] + NET.x[i + 1]) / 2, (NET.y[j] + NET.y[j + 1]) / 2],
          of = PIECES.map(([, , , f]) => f(x, y))
        table.set(
          key,
          used(i, j) &&
            behind(x, y) < 1500 &&
            (of.some((d) => Math.abs(d) < 150) ||
              of[4] < 150 ||
              houses.some((h) => fromHouse(h, x, y) < 190)),
        )
      }
      return table.get(key)
    }
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      if (!used(i, j)) continue
      const [a, b] = [i * FINE, j * FINE]
      if (fine(i, j)) {
        for (let q = 0; q < FINE; q++)
          for (let p = 0; p < FINE; p++) {
            const [low, right, high, up] = [
              point(a + p, b + q),
              point(a + p + 1, b + q),
              point(a + p + 1, b + q + 1),
              point(a + p, b + q + 1),
            ]
            cut([low, right, high])
            cut([low, high, up])
          }
        continue
      }
      // A coarse mesh takes over the points of a fine neighbour, so no gap opens between them.
      const steps = Array.from({ length: FINE + 1 }, (_, k) => k),
        side = (dense, at) => (dense ? steps : [0, FINE]).map(at)
      const lower = [
          ...side(fine(i, j - 1), (k) => [k, 0]),
          ...side(fine(i + 1, j), (k) => [FINE, k]).slice(1),
        ],
        upper = [
          ...side(fine(i, j + 1), (k) => [FINE - k, FINE]),
          ...side(fine(i - 1, j), (k) => [0, FINE - k]).slice(1),
        ]
      for (const row of [lower, upper]) {
        const ring = row.map(([p, q]) => point(a + p, b + q))
        if (ring.length === 3) {
          cut(ring)
          continue
        }
        const mid = ring[0].map((_, n) => ring.reduce((sum, v) => sum + v[n], 0) / ring.length)
        // The middle must lie on the plane of the triangle.
        mid[2] = land(mid[0], mid[1])
        PIECES.forEach(([, , , of], n) => (mid[3 + n] = of(mid[0], mid[1])))
        ring.forEach((v, k) => cut([mid, v, ring[(k + 1) % ring.length]]))
      }
    }
  // Lawn and meadow have different points on their common edge. The wall stands on it, only the two
  // gates show it. A strip just below both closes the hairlines there.
  const [y1] = [WALLS.y[1]]
  s.face(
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
}

// Sets a thing down. Without a place every point follows the hill below it.
function settle(shape, out, at) {
  const lift = at && land(...at) - GROUND
  for (const [name, { p, t, c, i }] of shape.parts) {
    const part = out.part(name),
      from = part.p.length / 3
    for (let k = 0; k < p.length; k += 3)
      part.p.push(p[k], p[k + 1], p[k + 2] + (lift ?? land(p[k], p[k + 1]) - GROUND))
    for (const v of t) part.t.push(v)
    for (const v of c) part.c.push(v)
    for (const v of i) part.i.push(v + from)
  }
}
function rock(s, [x, y], r, seed) {
  const rand = random(seed),
    [a, b, c] = [rand() * 6, rand() * 6, 0.62 + 0.25 * rand()],
    around = 14
  const rows = Array.from({ length: 7 }, (_, k) =>
    Array.from({ length: around + 1 }, (_, n) => {
      const q = ((n % around) / around) * 2 * Math.PI,
        v = (k / 6) * 1.75,
        lump =
          1 +
          0.13 * Math.sin(2 * q + a) +
          0.09 * Math.sin(3 * q + b + 2 * v) +
          0.05 * Math.sin(7 * q + 5 * v)
      return [
        x + r * 0.94 * lump * Math.sin(v) * Math.cos(q),
        y + r * 0.94 * lump * Math.sin(v) * Math.sin(q),
        GROUND - 6 + r * c * 1.1 * Math.cos(v) * (1 + 0.1 * Math.sin(3 * q + a)),
      ]
    }),
  )
  s.skin('Renk', rows, {
    ring: true,
    tint: (k, n) => ROCK.map((v) => v * (0.82 + 0.18 * Math.sin(5 * (n % around) + 3 * k + a))),
    out: (at) => [at[0] - x, at[1] - y, at[2] - GROUND + r * 0.2],
    fade: 45,
  })
}

// Weathered posts with two poles along the edge of the forest, open where the road leaves.
function fence(s) {
  const run = [0]
  for (let k = 1; k < FENCE.length; k++)
    run.push(run[k - 1] + Math.hypot(FENCE[k][0] - FENCE[k - 1][0], FENCE[k][1] - FENCE[k - 1][1]))
  const count = Math.round(run.at(-1) / 270),
    exit = roads.find((r) => r.name === 'Şehir yolu').line,
    posts = Array.from({ length: count }, (_, k) => {
      const v = (k / count) * run.at(-1),
        n = run.findIndex((d) => d > v)
      return mix(FENCE[n - 1], FENCE[n], (v - run[n - 1]) / (run[n] - run[n - 1]))
    }),
    rand = random(5)
  posts.forEach(([x, y], k) => {
    const next = posts[(k + 1) % count],
      free = (p) => nearestOn(exit, ...p)[0] > 325,
      tone = 0.62 + 0.2 * rand(),
      grey = mix(OAK, [120, 104, 88], 0.45).map((v) => v * tone),
      top = GROUND + 104 + 8 * rand(),
      sags = [5 * (rand() - 0.5), 5 * (rand() - 0.5)]
    if (!free([x, y])) return
    s.tube(
      'Meşe',
      [
        [x, y, GROUND - 25],
        [x, y, GROUND + 30],
        [x, y, top],
      ],
      6.5,
      grey,
      { around: 7, fade: 40 },
    )
    if (free(next))
      [44, 84].forEach((z, n) =>
        s.tube(
          'Meşe',
          [
            [x, y, GROUND + z + sags[n]],
            [next[0], next[1], GROUND + z - sags[n]],
          ],
          4,
          grey,
          { around: 6, fade: 40 },
        ),
      )
  })
}

// Where wild grass and flowers grow: [x, y, z, turn, size, colour]. Denser along fences, walls,
// roads and trees. They lie low and can be walked through.
export function wild(edge) {
  const out = { ot: [], çiçek: [] },
    light = soft()
  for (let k = 0; k < 46000; k++) {
    const [p, q, dice, size] = chance(k, 1, 21),
      [turn, tone, pick] = chance(k, 2, 22),
      x = -13000 + 26000 * p,
      y = -8000 + 24400 * q
    if (x > WALLS.x[0] - 30 && x < WALLS.x[1] + 30 && y > WALLS.y[0] - 30 && y < WALLS.y[1] + 30)
      continue
    const deep = inside(x, y)
    if (deep < 20) continue
    const road = onRoad(x, y)
    if (
      road < 14 ||
      houses.some((h) => fromHouse(h, x, y) < 12) ||
      fields.some((f) => fromField(f, x, y) < 20)
    )
      continue
    if (dice > 0.12 + 0.75 + 0.16) continue
    const near = Math.min(
        ...rails.map(({ from, to }) => nearestOn([from, to], x, y)[0]),
        ...trees.map((t) => Math.hypot(t.at[0] - x, t.at[1] - y) - 20),
        deep - 20,
        road * 1.3,
      ),
      likely = 0.12 + 0.75 * Math.exp(-near / 130) + 0.16 * Math.max(0, patch(x + 900, y))
    if (dice > likely) continue
    const [k0, warm] = light(x, y),
      green = edge(x, y).map((v, n) => (v / 255) * [196, 246, 104][n]),
      flower = pick < 0.13 && near > 60,
      shade = k0 * (0.86 + 0.5 * tone) * (1 + 0.4 * warm),
      high = flower ? 0.32 + 0.1 * size : 0.2 + 0.2 * size
    out[flower ? 'çiçek' : 'ot'].push([
      x,
      y,
      land(x, y) - 2,
      turn * 6.3,
      high,
      ...(flower ? [255, 255, 255] : green).map((v) => clamp(v * shade, 0, 255)),
    ])
  }
  return out
}

// Trees behind the fence. Toward the mountains only as high as the view over them stays open, above
// the village a tall wood up to the ridge: [x, y, z, h, turn, haze, pick, near].
export function forest() {
  const out = [],
    GAP = 440
  for (let j = -34; j < 62; j++)
    for (let i = -52; i < 53; i++) {
      const [q, w, pick, size] = chance(i, j, 31),
        [turn, tone] = chance(i, j, 32),
        x = (i + 0.5 * (j & 1) + 0.66 * (q - 0.5)) * GAP,
        y = (j + 0.66 * (w - 0.5)) * GAP,
        e = behind(x, y),
        up = uphill(y)
      if (e < 250 || e > edgeAt(y) - 60) continue
      if (roads.some(({ line, half }) => nearestOn(line, x, y)[0] < half + 230)) continue
      const [mx, my] = [190, 400],
        [dx, dy] = [Math.max(LAWN.x[0] - x, 0, x - LAWN.x[1]), Math.max(LAWN.y[0] - y, 0)],
        rear = (dy * dy) / (dx * dx + dy * dy || 1),
        long = Math.hypot(x - mx, y - my),
        here = land(x, y),
        // The top as someone at the fence sees it, 4° down, and as one in the garden, 2° up.
        fenced = land(x - ((x - mx) * e) / long, y - ((y - my) * e) / long),
        [low, high] = [fenced + 153 - 0.07 * e, 104 + 0.036 * long * (0.6 + 0.8 * size)],
        h = Math.min(640 + 620 * size, low + (high - low) * (1 - rear) ** 2 - here + 12000 * up)
      if (h < 150) continue
      out.push({ at: [x, y, here - 6], h, turn: turn * 6.3, tone, pick, far: e })
    }
  return out
}

export function surroundings(nodes) {
  trimLawn(nodes)
  const edge = rim(nodes),
    turf = new Shape(),
    stones = new Shape(),
    rails = new Shape(),
    posts = new Shape()
  ground(turf, edge)
  rocks.forEach(({ at, r }, k) => {
    const stone = new Shape()
    rock(stone, at, r, k + 3)
    settle(stone, stones, at)
  })
  fence(rails)
  settle(rails, posts)
  nodes.push(
    { name: 'Çevre | Zemin ve yollar', parts: turf.parts },
    { name: 'Çevre | Kayalar', parts: stones.parts },
    { name: 'Çevre | Çit', parts: posts.parts },
  )
  return edge
}
