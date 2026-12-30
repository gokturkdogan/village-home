// The wood store in the front garden. The original hut keeps its look and grows along the right
// wall and a little upward. The firewood in it is new: round logs, halves and split pieces that
// lie on each other. Sizes are design centimetres in the old plan, see scripts/avlu.mjs.
import { GROUND, SCALE, Shape, add, cross, daylight, mix, paint, random } from './avlu-sekil.mjs'

// How much longer and higher the hut is than the original one.
export const LONGER = 120,
  HIGHER = 20
// Inside of the hut: along the wall, the front of the wood, and the height of the pile.
const ALONG = [682, 944 + LONGER],
  FACE = 1657,
  LONG = 47,
  FLOOR = GROUND + 5,
  BEAM = 7,
  TOP = 104 + HIGHER

// Stretches the original hut. `part` comes from partsOf() in avlu.mjs, x runs along the wall there.
// Points past the middle move on, points above the walls move up. The picture moves with them, so
// boards and tiles keep their size and only their number grows. Returns the move for each point.
export function enlarge(part, triangles, uv) {
  // The back wall reaches up behind the beam of the roof, so no sky shows between them.
  const go = ([x, , z]) => [
      x > 1491 ? LONGER : 0,
      0,
      z > 60 ? HIGHER + (Math.abs(z - 117) < 0.1 ? 9 : 0) : 0,
    ],
    old = new Map(triangles.flat().map((i) => [i, uv.get(i)])),
    seen = new Set()
  for (const t of triangles) {
    const [a, b, c] = t.map((i) => part.at[i]),
      [ta, tb, tc] = t.map((i) => old.get(i)),
      e = add(b, a, -1),
      f = add(c, a, -1),
      n = cross(e, f),
      size = n.reduce((sum, v) => sum + v * v, 0)
    if (size < 1e-6) continue
    const [p, q] = [cross(f, n), cross(n, e)],
      // How the picture runs across this face.
      slope = [0, 1].map((k) =>
        p.map((v, axis) => (v * (tb[k] - ta[k]) + q[axis] * (tc[k] - ta[k])) / size),
      )
    for (const i of t) {
      if (seen.has(i)) continue
      seen.add(i)
      const d = go(part.at[i])
      uv.set(
        i,
        old.get(i).map((v, k) => v + slope[k].reduce((sum, g, axis) => sum + g * d[axis], 0)),
      )
    }
  }
  return (p) => add(p, go(p))
}

// Colours of the cut face, its heart, the bark and how thick the bark is, by kind of tree.
const TREES = [
  { share: 0.46, cut: [222, 184, 134], heart: [176, 124, 80], bark: [84, 66, 52], thick: 0.075 }, // oak
  { share: 0.3, cut: [232, 204, 162], heart: [212, 172, 126], bark: [128, 118, 106], thick: 0.04 }, // beech
  { share: 0.24, cut: [222, 162, 112], heart: [196, 124, 78], bark: [92, 74, 60], thick: 0.055 }, // alder
].map((tree) => ({
  ...tree,
  cut: paint(...tree.cut),
  heart: paint(...tree.heart),
  bark: paint(...tree.bark),
}))
const GREY = paint(170, 156, 138)

// The cross section of one piece, seen from the heart of the tree: for every direction where the
// wood begins and where the bark ends. A split piece is a slice of the round.
function section(rand) {
  const kind = rand(),
    pick = rand(),
    tree =
      TREES.find((_, k) => pick < TREES.slice(0, k + 1).reduce((s, t) => s + t.share, 0)) ?? TREES[0]
  const [size, span] =
    kind < 0.3
      ? [7 + rand() * 4, 2 * Math.PI]
      : kind < 0.48
        ? [9 + rand() * 3, Math.PI * (0.94 + rand() * 0.06)]
        : kind < 0.86
          ? [12.5 + rand() * 5, Math.PI * (0.42 + rand() * 0.2)]
          : [15 + rand() * 4.5, Math.PI * (0.28 + rand() * 0.1)]
  const round = kind < 0.3,
    count = round ? 15 : Math.max(5, Math.round((span * size) / 4)),
    waves = [2, 3, 5].map((n) => [n, (rand() * 0.1) / n, rand() * 6.283]),
    lean = [rand() * 0.14, rand() * 6.283],
    // Some split pieces lost the sharp edge at the heart.
    blunt = !round && span < 2.4 && rand() < 0.45 ? size * (0.12 + rand() * 0.16) : 0
  const spokes = Array.from({ length: count + 1 }, (_, k) => {
    const angle = (k / count - 0.5) * span,
      wave = waves.reduce((s, [n, a, q]) => s + a * Math.cos(n * angle + q), 0)
    return {
      angle,
      from: blunt ? blunt / Math.cos(angle * 0.8) : 0,
      to: size * (1 + wave + lean[0] * Math.cos(angle - lean[1]) + (rand() - 0.5) * 0.035),
    }
  })
  if (round) spokes[count] = { ...spokes[count], to: spokes[0].to }
  const at = ({ angle }, r) => [r * Math.cos(angle), r * Math.sin(angle)],
    outline = spokes.map((s) => at(s, s.to))
  if (round) outline.pop()
  else outline.push(...(blunt ? spokes.toReversed().map((s) => at(s, s.from)) : [[0, 0]]))
  return { round, size, tree, spokes, outline }
}

// Lets one piece after the other sink onto the pile, turned and moved to where it fits best.
const STEP = 0.5
function pile(rand, wide, limit) {
  const cells = Math.floor(wide / STEP),
    top = new Float64Array(cells + 1),
    out = []
  // Lower and upper edge of a turned outline over the cells, counted from its left end.
  const edges = (outline, turn) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)],
      points = outline.map(([a, b]) => [a * c - b * s, a * s + b * c]),
      left = Math.min(...points.map((p) => p[0])),
      n = Math.ceil((Math.max(...points.map((p) => p[0])) - left) / STEP),
      low = new Float64Array(n + 1).fill(1e9),
      high = new Float64Array(n + 1).fill(-1e9)
    points.forEach((a, k) => {
      const b = points[(k + 1) % points.length],
        [p, q] = a[0] < b[0] ? [a, b] : [b, a],
        put = (i, z) => {
          low[i] = Math.min(low[i], z)
          high[i] = Math.max(high[i], z)
        }
      for (let i = Math.ceil((p[0] - left) / STEP); i * STEP + left <= q[0]; i++)
        put(i, p[1] + ((i * STEP + left - p[0]) / Math.max(1e-9, q[0] - p[0])) * (q[1] - p[1]))
      put(Math.round((a[0] - left) / STEP), a[1])
    })
    return { turn, left, low, high, n }
  }
  for (let misses = 0; misses < 60; ) {
    const piece = section(rand),
      turns = Array.from({ length: piece.round ? 2 : 14 }, () => edges(piece.outline, rand() * 6.283))
    let best
    for (const way of turns)
      for (let first = Math.floor(rand() * 3); first + way.n <= cells; first += 3) {
        let rest = -1e9
        for (let i = 0; i <= way.n; i++) rest = Math.max(rest, top[first + i] - way.low[i])
        let gap = 0,
          peak = -1e9
        for (let i = 0; i <= way.n; i++) {
          gap += Math.min(6, rest + way.low[i] - top[first + i])
          peak = Math.max(peak, rest + way.high[i])
        }
        if (peak > limit(first * STEP)) continue
        const cost = peak + (3.4 * gap) / way.n
        if (!best || cost < best.cost) best = { cost, way, first, rest }
      }
    if (!best) {
      misses++
      continue
    }
    const { way, first, rest } = best
    for (let i = 0; i <= way.n; i++)
      top[first + i] = Math.max(top[first + i], rest + way.high[i] + 0.15)
    out.push({ ...piece, turn: way.turn, at: [first * STEP - way.left, rest] })
  }
  return { pieces: out, top: (y) => top[Math.max(0, Math.min(cells, Math.round(y / STEP)))] }
}

// One piece with its rings on the cut end and its bark or split faces running into the pile.
function drawPiece(part, rand, piece, { front, long, shade, free }) {
  const { round, size, tree, spokes, turn, at } = piece,
    s = SCALE.Meşe,
    [u, v] = [rand(), rand()],
    tone = 0.84 + rand() * 0.24,
    old = rand() ** 2 * 0.55,
    tilt = [(rand() - 0.5) * 0.12, (rand() - 0.5) * 0.12],
    cut = mix(tree.cut, GREY, old).map((c) => c * tone),
    heart = mix(tree.heart, GREY, old * 0.8).map((c) => c * tone)
  const put = (p, uv, tint, k) => {
    part.p.push(...p)
    part.t.push(...uv)
    part.c.push(...tint.map((c) => Math.max(0, Math.min(255, Math.round(c * k)))), 255)
    return part.p.length / 3 - 1
  }
  const spot = (angle, r) => {
    const [a, b] = [r * Math.cos(angle + turn), r * Math.sin(angle + turn)]
    return [front + a * tilt[0] + b * tilt[1], at[0] + a, at[1] + b]
  }
  // The saw leaves the summer wood pale and the edge of each year dark.
  const years = Math.max(3, Math.min(7, Math.round(size * 0.5))),
    rim = 1 - tree.thick,
    loops = [[0, 0.78]]
  for (let k = 1; k <= years; k++) {
    const r = ((k - 0.35 + (rand() - 0.5) * 0.5) / years) ** 0.9 * (rim - 0.03)
    loops.push([r, 0.7 + rand() * 0.12], [r + 0.022, 1.02])
  }
  loops.push([rim - 0.012, 0.96], [rim + 0.004, 0.3], [1, 0.34])
  const ends = spokes.length - 1
  const rows = loops.map(([r, dark], a) =>
    spokes.map(({ angle, from, to }, b) => {
      const far = Math.max(from, r * to),
        q = far / to,
        bark = a > loops.length - 3,
        // Split edges lie in the shade of their neighbours, the rim does too.
        edge = (!round && (b === 0 || b === ends) ? 0.74 : 1) * (q > 0.97 ? 0.9 : 1),
        tint = bark ? tree.bark : mix(heart, cut, Math.min(1, Math.max(0, (q - 0.34) / 0.26))),
        p = spot(angle, far)
      return put(
        p,
        // The grain of the oak picture runs around the heart. It is mirrored, so it closes.
        [u + Math.abs(angle) * 0.13, v + far * s * 3.2],
        tint,
        (bark ? dark * 2.2 : dark) * edge * shade(p[1], p[2]),
      )
    }),
  )
  for (let a = 1; a < rows.length; a++)
    for (let b = 1; b <= ends; b++) {
      const [k, m, n, o] = [rows[a][b], rows[a][b - 1], rows[a - 1][b], rows[a - 1][b - 1]]
      part.i.push(k, m, o)
      if (a > 1 || spokes[b].from) part.i.push(k, o, n)
    }
  // Cracks from drying open toward the bark.
  const cracks = round ? 1 + Math.floor(rand() * 3) : rand() < 0.45 ? 1 : 0
  for (let k = 0; k < cracks; k++) {
    const b = round ? rand() * ends : 1 + rand() * (ends - 2),
      { angle, from, to } = spokes[Math.floor(b)],
      way = angle + (b % 1) * (spokes[1].angle - spokes[0].angle),
      inner = Math.max(from, to * 0.08),
      outer = to * (0.62 + rand() * 0.28),
      half = (0.16 + rand() * 0.22) / outer,
      ids = [
        [way, inner],
        [way + half * 0.7 + 0.02, (inner + outer) / 2],
        [way + half, outer],
        [way - half, outer],
        [way - half * 0.7 + 0.02, (inner + outer) / 2],
      ].map(([q, r]) => {
        const p = spot(q, r)
        return put([p[0] - 0.2, p[1], p[2]], [u, v], heart, 0.13)
      })
    part.i.push(ids[0], ids[1], ids[4], ids[1], ids[2], ids[3], ids[1], ids[3], ids[4])
  }
  // The long sides fade into the dark between the pieces. What lies on top stays in the light.
  const depths = [0, 2.5, 11, long],
    side = (path, tint, wide, n) => {
      const strip = path.map(([p, around, out], b) => {
        const day = daylight([0, out[0], out[1]], p[2]) * shade(p[1], p[2]),
          bare = free(p[1], p[2]),
          rough = 1 + (((b * 7 + n) % 5) - 2) * 0.07
        return depths.map((d) => {
          const deep = Math.max(0, p[0] + d - FACE + 1.5),
            k = Math.max(0.05, Math.exp(-deep / 6.5), bare * 0.55 * Math.exp(-deep / 60))
          return put(
            [p[0] + d, p[1], p[2]],
            [u + d * s * 1.4, v + around * s * wide],
            tint,
            day * k * rough,
          )
        })
      })
      for (let b = 1; b < strip.length; b++)
        for (let d = 1; d < depths.length; d++) {
          const [k, m, q, o] = [strip[b][d], strip[b - 1][d], strip[b][d - 1], strip[b - 1][d - 1]]
          part.i.push(k, m, o, k, o, q)
        }
    }
  side(
    spokes.map(({ angle, to }) => [
      spot(angle, to),
      Math.abs(angle) * size,
      [Math.cos(angle + turn), Math.sin(angle + turn)],
    ]),
    tree.bark,
    5,
    size | 0,
  )
  if (!round)
    for (const [k, way] of [
      [0, -1],
      [ends, 1],
    ]) {
      const { angle, from, to } = spokes[k],
        out = [-way * Math.sin(angle + turn), way * Math.cos(angle + turn)]
      side(
        [from, to * rim].map((r) => [spot(angle, r), r, out]),
        cut,
        1.6,
        2,
      )
    }
}

// All the wood of the store, on two beams that keep it off the stone.
export function firewood() {
  const s = new Shape(),
    rand = random(41),
    part = s.part('Meşe'),
    wide = ALONG[1] - ALONG[0],
    foot = FLOOR + BEAM,
    { pieces, top } = pile(
      rand,
      wide,
      (y) => TOP - foot - 5 + 4 * Math.sin(y * 0.031) + 2 * Math.sin(y * 0.083),
    ),
    soft = (v) => Math.min(1, Math.max(0, v)) ** 0.7
  for (const x of [FACE + 5, FACE + 33])
    s.box('Meşe', [x, x + 8], ALONG, [FLOOR, foot], [96, 58, 28], { grain: 'y', fade: 14 })
  // Under the roof, beside the walls and near the ground there is less light.
  const shade = (y, z) =>
    0.8 *
    (0.6 + 0.4 * soft((TOP + 12 - z) / 46)) *
    (0.7 + 0.3 * soft((y - ALONG[0]) / 24)) *
    (0.7 + 0.3 * soft((ALONG[1] - y) / 24)) *
    (0.72 + 0.28 * soft((z - FLOOR) / 40))
  const free = (y, z) => (z > foot + top(y - ALONG[0]) - 1.2 ? 1 : 0)
  for (const piece of pieces) {
    const at = [ALONG[0] + piece.at[0], foot + piece.at[1]],
      out = (rand() + rand() + rand() - 1.5) * 3.4,
      open = free(at[0], at[1] + piece.size)
    drawPiece(part, rand, { ...piece, at }, { front: FACE + out, long: LONG, shade, free })
    // Behind the front row only the top of the second one can be seen.
    if (open)
      drawPiece(part, rand, { ...piece, at }, { front: FACE + LONG + 3 + out, long: LONG, shade, free })
  }
  // Darkness behind the gaps.
  s.face(
    'Meşe',
    [
      [FACE + LONG - 1, ALONG[0], FLOOR],
      [FACE + LONG - 1, ALONG[1], FLOOR],
      [FACE + LONG - 1, ALONG[1], TOP - 22],
      [FACE + LONG - 1, ALONG[0], TOP - 22],
    ],
    () => [0, 0],
    () => [5, 3, 2],
  )
  return s
}
