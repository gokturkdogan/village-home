// The ground around the garden walls: how far one walks, how high it lies and what stands in the
// way. scripts/avlu-cevre.mjs builds the same ground into the model, src/world.ts walks on it. The
// slope is that of Aktaş köyü, src/aktas.ts, what stands on it is written down in src/koy.ts. All
// sizes are design centimetres, see docs/HARITA.md.
import { AREA, border, clamp, slope } from './aktas.ts'
import {
  GROVE,
  YARD,
  fromHouses,
  houses,
  into,
  minaret,
  nearestOn,
  onPiece,
  outsideBox,
  piecesNear,
  planted,
  poles,
  roads,
  stands,
  things,
  turned,
  type Piece,
  type Point,
} from './koy.ts'
const NONE = -1e6,
  FLAT = -49
// The middle line of the garden walls, and the level ground around them on top of the hill.
export const WALLS = { x: [-1564, 1944], y: [-1842, 1720] } as const,
  LAWN = { x: [-2100, 2500], y: [-2500, 3000] } as const
type Frame = { x: readonly [number, number]; y: readonly [number, number] }
const past = ([a, b]: readonly [number, number], v: number) => Math.max(a - v, 0, v - b)
export const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v))
  return t * t * (3 - 2 * t)
}
// Distance to a frame from outside, 0 within.
const away = (frame: Frame, x: number, y: number) => Math.hypot(past(frame.x, x), past(frame.y, y))
export const fromWalls = (x: number, y: number) => away(WALLS, x, y)
export const outside = (x: number, y: number) => past(WALLS.x, x) > 0 || past(WALLS.y, y) > 0
// One may walk all over the measured land, up to 60 m before its end. Positive beyond.
const EDGE = 6000
export const beyond = (x: number, y: number) =>
  Math.max(AREA.x[0] + EDGE - x, x - AREA.x[1] + EDGE, AREA.y[0] + EDGE - y, y - AREA.y[1] + EDGE)
// Signed distance to the border of the village, positive within.
const inVillage = (x: number, y: number) => {
  let odd = false
  for (let k = 0; k < border.length; k++) {
    const [ax, ay] = border[k],
      [bx, by] = border[(k + 1) % border.length]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd
  }
  return nearestOn(border, x, y)[0] * (odd ? 1 : -1)
}

// The height of each road along its line, in the points of the line: the slope below it, evened out
// over 50 m and never too steep. Where a road meets an earlier one it takes the height of that.
const levels: Float64Array[] = []
{
  const onEarlier = (n: number, [x, y]: Point) => {
    let best = [Infinity, 0]
    for (const p of piecesNear(x, y, 400)) {
      if (p.road >= n) continue
      const [d, t] = onPiece(p, x, y)
      if (d < best[0]) best = [d, levels[p.road][p.k - 1] * (1 - t) + levels[p.road][p.k] * t]
    }
    return best[0] < roads[n].half + 200 ? best[1] : undefined
  }
  roads.forEach(({ line, kind, half }, n) => {
    const run = [0]
    for (let k = 1; k < line.length; k++)
      run.push(run[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]))
    const raw = line.map(([x, y]) => lawned(x, y)),
      out = new Float64Array(line.length),
      // Our drive and the slabs lie on the level lawn.
      flat = kind === 'taş' || away(LAWN, ...line[Math.floor(line.length / 2)]) === 0
    for (let k = 0; k < line.length; k++) {
      let sum = 0,
        all = 0
      for (let q = 0; q < line.length; q++) {
        const w = 1 - Math.abs(run[q] - run[k]) / 2500
        if (w <= 0) continue
        sum += raw[q] * w
        all += w
      }
      // The track that passes our garden stays level with the lawn there.
      const lawn = 0.25 * Math.max(0, away(LAWN, ...line[k]) - 500)
      out[k] = flat ? raw[k] : clamp(sum / all, FLAT - lawn, FLAT + lawn)
    }
    // No car climbs more than this. Halfway between the lowest line above the slope and the highest
    // one below it, cuts and banks stay alike.
    const most = kind === 'beton' ? 0.32 : 0.36,
      [top, foot] = [out.slice(), out.slice()]
    for (let k = 1; k < line.length; k++) {
      const rise = most * (run[k] - run[k - 1])
      top[k] = Math.min(top[k], top[k - 1] + rise)
      foot[k] = Math.max(foot[k], foot[k - 1] - rise)
    }
    for (let k = line.length - 2; k >= 0; k--) {
      const rise = most * (run[k + 1] - run[k])
      top[k] = Math.min(top[k], top[k + 1] + rise)
      foot[k] = Math.max(foot[k], foot[k + 1] - rise)
    }
    if (!flat) for (let k = 0; k < line.length; k++) out[k] = (top[k] + foot[k]) / 2
    // Both arms of a tight bend lie side by side at one height.
    const alone = out.slice()
    for (let k = 0; k < line.length; k++)
      for (let q = 0; q < line.length; q++) {
        if (Math.abs(run[q] - run[k]) < 1500) continue
        const d = Math.hypot(line[q][0] - line[k][0], line[q][1] - line[k][1]) - 2 * half,
          share = clamp(1 - d / 300, 0, 1) / 2
        if (share > 0) out[k] += (alone[q] - out[k]) * share * (1 - share)
      }
    if (kind !== 'taş') {
      const long = run.at(-1)!
      for (const [end, from] of [
        [0, (k: number) => run[k]],
        [line.length - 1, (k: number) => long - run[k]],
      ] as const) {
        const meets = onEarlier(n, line[end])
        if (meets === undefined) continue
        const off = meets - out[end],
          reach = Math.min(Math.max(4000, Math.abs(off) * 14), long)
        for (let k = 0; k < line.length; k++) out[k] += off * (1 - ease(from(k) / reach))
      }
    }
    levels.push(out)
  })
}
// The bare slope with the level place for our garden: banks run up and down from its edge.
function lawned(x: number, y: number) {
  const d = away(LAWN, x, y)
  if (d === 0) return FLAT
  const off = slope(x, y) - FLAT,
    most = 0.62 * d
  return d > 9000 ? FLAT + off : FLAT + most * Math.tanh(off / most)
}
const yardLevel = lawned(...YARD.at)
// Roads are cut into the slope and stand on banks above it, with a level verge 2 m wide on both
// sides: the squares of the net that cross the edge of a road lie level then. The net below follows this within half a
// metre, good enough for whatever is seen from far away.
export function shape(x: number, y: number, near = piecesNear(x, y, 1700)) {
  const own = lawned(x, y)
  if (away(LAWN, x, y) === 0) return FLAT
  let low = -Infinity,
    high = Infinity,
    sum = 0,
    all = 0
  const cut = (level: number, d: number) => {
    const reach = Math.max(0, d - 200)
    if (reach > 1450) return
    low = Math.max(low, level - reach * 0.78)
    high = Math.min(high, level + reach * 0.95)
    const w = 1 / (Math.max(0, d) + 120) ** 2
    sum += level * w
    all += w
  }
  // Only the nearest place of each road counts, else its own bends pull at it.
  const best = new Map<number, [number, number]>()
  for (const p of near) {
    const [d, t] = onPiece(p, x, y),
      e = d - roads[p.road].half
    if (e > 1650 || (best.get(p.road)?.[0] ?? Infinity) <= e) continue
    best.set(p.road, [e, levels[p.road][p.k - 1] * (1 - t) + levels[p.road][p.k] * t])
  }
  for (const [e, level] of best.values()) cut(level, e)
  const yard = outsideBox(YARD.at, YARD.a, YARD.half, x, y)
  if (yard < 1650) cut(yardLevel, yard)
  if (!all) return own
  return low > high ? sum / all : clamp(own, low, high)
}

// The ground is a net of squares, two triangles each: 1.7 m wide on a road and wider the farther
// away, up to 27 m. Model and walk read the same ones. A square is known by its low corner and its
// width, both in steps of 1.7 m.
const MESH = 170
const ROOT = 64
export const NET = {
  wide: Math.round((AREA.x[1] - AREA.x[0]) / MESH),
  high: Math.round((AREA.y[1] - AREA.y[0]) / MESH),
} as const
export const place = (i: number, j: number): Point => [AREA.x[0] + i * MESH, AREA.y[0] + j * MESH]
export type Leaf = { i: number; j: number; n: number }
type Cell = Leaf & { near: Piece[]; kids?: Cell[] | null }
const wanted = (x: number, y: number, size: number, near: Piece[]) => {
  // How fine the ground must be here, for a square of this size around its middle.
  const r = size * 0.7072
  let fine = 2720
  const ask = (d: number, base: number) => {
    fine = Math.min(fine, Math.max(base, Math.max(0, d - r) * 0.55))
  }
  for (const p of near) {
    const { kind, half } = roads[p.road],
      d = onPiece(p, x, y)[0] - half
    ask(d - 120, kind === 'toprak' && fromWalls(x, y) > 16000 ? 340 : 170)
  }
  ask(outsideBox(YARD.at, YARD.a, YARD.half, x, y) - 120, 170)
  const lawn = away(LAWN, x, y)
  ask(lawn - 300, lawn === 0 && r < 340 ? 680 : 340)
  if (fromHouses(x, y) < 1500) ask(fromHouses(x, y), 680)
  if (inVillage(x, y) > -r) fine = Math.min(fine, 1360)
  return fine
}
const split = (cell: Cell) => {
  if (cell.kids !== undefined) return cell.kids
  const { i, j, n, near } = cell,
    size = n * MESH,
    [x, y] = place(i + n / 2, j + n / 2)
  if (n === 1 || size <= wanted(x, y, size, near)) return (cell.kids = null)
  const h = n / 2
  return (cell.kids = [
    [i, j],
    [i + h, j],
    [i, j + h],
    [i + h, j + h],
  ].map(([a, b]) => {
    const [px, py] = place(a + h / 2, b + h / 2),
      reach = h * MESH * 0.7072 + 5000
    return {
      i: a,
      j: b,
      n: h,
      near: near.filter((p) => onPiece(p, px, py)[0] - roads[p.road].half < reach),
    }
  }))
}
const roots = new Map<number, Cell>()
const root = (i: number, j: number) => {
  const at = i * 4096 + j
  let cell = roots.get(at)
  if (!cell) {
    const [x, y] = place(i + ROOT / 2, j + ROOT / 2)
    roots.set(
      at,
      (cell = { i, j, n: ROOT, near: [...new Set(piecesNear(x, y, ROOT * MESH * 0.5 + 5000))] }),
    )
  }
  return cell
}
// The square at a place, given in steps of 1.7 m.
export function leaf(p: number, q: number): Leaf {
  p = clamp(p, 0, NET.wide - 1e-6)
  q = clamp(q, 0, NET.high - 1e-6)
  let cell = root(Math.floor(p / ROOT) * ROOT, Math.floor(q / ROOT) * ROOT)
  for (let kids; (kids = split(cell)); )
    cell = kids[(p >= cell.i + cell.n / 2 ? 1 : 0) + (q >= cell.j + cell.n / 2 ? 2 : 0)]
  return cell
}
export function* leaves(): Generator<Leaf> {
  const walk = function* (cell: Cell): Generator<Leaf> {
    const kids = split(cell)
    if (kids) for (const kid of kids) yield* walk(kid)
    else yield cell
  }
  for (let j = 0; j < NET.high; j += ROOT)
    for (let i = 0; i < NET.wide; i += ROOT) yield* walk(root(i, j))
}
const heights = new Map<number, number>()
// The height of a knot. One on the side of a wider square lies on the line between its corners, so
// no gap opens between wide and narrow squares.
export function knot(i: number, j: number): number {
  const at = i * 8192 + j
  let h = heights.get(at)
  if (h !== undefined) return h
  let wide: Leaf | undefined
  for (const [a, b] of [
    [-0.5, -0.5],
    [0.5, -0.5],
    [-0.5, 0.5],
    [0.5, 0.5],
  ]) {
    if (i + a < 0 || j + b < 0 || i + a > NET.wide || j + b > NET.high) continue
    const c = leaf(i + a, j + b),
      corner = (i === c.i || i === c.i + c.n) && (j === c.j || j === c.j + c.n)
    if (!corner && (!wide || c.n > wide.n)) wide = c
  }
  if (!wide) h = shape(...place(i, j))
  else if (i === wide.i || i === wide.i + wide.n) {
    const t = (j - wide.j) / wide.n
    h = knot(i, wide.j) * (1 - t) + knot(i, wide.j + wide.n) * t
  } else {
    const t = (i - wide.i) / wide.n
    h = knot(wide.i, j) * (1 - t) + knot(wide.i + wide.n, j) * t
  }
  heights.set(at, h)
  return h
}
// Each square is cut from its low corner to its high one.
export function land(x: number, y: number) {
  const p = (x - AREA.x[0]) / MESH,
    q = (y - AREA.y[0]) / MESH,
    { i, j, n } = leaf(p, q),
    a = (p - i) / n,
    b = (q - j) / n,
    low = knot(i, j),
    high = knot(i + n, j + n),
    turn = a > b ? knot(i + n, j) : knot(i, j + n)
  return a > b ? low + (turn - low) * a + (high - turn) * b : low + (turn - low) * b + (high - turn) * a
}

// All that stands in the way: turned boxes, `r` more around each.
type Block = { at: Point; a: number; size: readonly [number, number, number, number]; r: number }
const BODY = 24 // half the width of a visitor
const dot = (at: Point, r: number): Block => ({ at, a: 0, size: [0, 0, 0, 0], r })
export const blocks: Block[] = [
  ...planted.map(({ at, r }) => dot(at, r)),
  ...poles.map(({ at }) => dot(at, 16 + BODY)),
  ...houses.map(({ at, a, half: [u, v], type }): Block => {
    // The cabins of İndra stand on a wooden terrace. The mosque has a porch, and its eaves reach the
    // slope behind it, like those of the sheds.
    const cabin = type === 'indra' && u * v <= 160000,
      [side, front] = cabin ? [160, 385] : type === 'cami' ? [100, 285] : [type === 'ek' ? 30 : 0, 0]
    return { at, a, size: [-u - side, u + side, -v - side, v + Math.max(side, front)], r: BODY + 12 }
  }),
  { ...minaret, size: [-120, 120, -120, 120], r: BODY },
  ...things.map(({ at, a, half: [u, v] }): Block => ({ at, a, size: [-u, u, -v, v], r: BODY })),
]
const gap = ({ at, a, size, r }: Block, x: number, y: number) => {
  const [u, v] = a ? into(at, a, x, y) : [x - at[0], y - at[1]]
  return away({ x: [size[0], size[1]], y: [size[2], size[3]] }, u, v) - r
}
// Which of them are near: a table of squares, 6.8 m wide, with all that reaches 3 m around them. The
// trees of the forest join in when somebody first comes by.
const table = new Map<number, Block[]>(),
  cell = (i: number, j: number) => i * 8192 + j,
  add = (key: number, b: Block) => {
    if (!table.has(key)) table.set(key, [])
    table.get(key)!.push(b)
  }
for (const b of blocks) {
  const { at, a, size } = b,
    corners = [
      [size[0], size[2]],
      [size[1], size[2]],
      [size[1], size[3]],
      [size[0], size[3]],
    ].map(([u, v]) => turned(at, a, u, v)),
    [x0, x1] = [Math.min(...corners.map((p) => p[0])), Math.max(...corners.map((p) => p[0]))],
    [y0, y1] = [Math.min(...corners.map((p) => p[1])), Math.max(...corners.map((p) => p[1]))],
    more = b.r + 310
  for (let i = Math.floor((x0 - more) / GROVE); i <= Math.floor((x1 + more) / GROVE); i++)
    for (let j = Math.floor((y0 - more) / GROVE); j <= Math.floor((y1 + more) / GROVE); j++)
      if (gap(b, (i + 0.5) * GROVE, (j + 0.5) * GROVE) <= GROVE * 0.71 + 310) add(cell(i, j), b)
}
const known = new Map<number, Block[]>()
function nearby(x: number, y: number) {
  const [i, j] = [Math.floor(x / GROVE), Math.floor(y / GROVE)],
    key = cell(i, j)
  let found = known.get(key)
  if (!found) {
    found = [...(table.get(key) ?? [])]
    for (let p = i - 1; p <= i + 1; p++)
      for (let q = j - 1; q <= j + 1; q++) {
        const tree = stands(p, q)
        if (tree) found.push(dot(tree.at, tree.r))
      }
    known.set(key, found)
  }
  return found
}

// Free space around someone outside the garden, up to the nearest wall, house or tree. Only the
// first 3 m count.
export const space = (x: number, y: number) =>
  nearby(x, y).reduce((d, b) => Math.min(d, gap(b, x, y)), Math.min(fromWalls(x, y), -beyond(x, y)))

// The height of the ground where one may stand, or −1 000 000.
export function meadow(x: number, y: number) {
  // The gates cross the wall, the walk grid knows the ground between them.
  if (Math.max(past(WALLS.x, x), past(WALLS.y, y)) < 32 || beyond(x, y) > 0) return NONE
  for (const b of nearby(x, y)) if (gap(b, x, y) < 0) return NONE
  return land(x, y)
}
