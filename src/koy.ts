// The plan of the village: roads, houses, garden fences, fields, poles and trees. It lies in front
// of the house and beside it. Behind the house there is nothing but meadow and mountains.
// scripts/koy.mjs builds it, src/cevre.ts lays the ground below it and keeps visitors out of the
// walls. Places are written in metres and kept in design centimetres, see docs/HARITA.md.
export type Point = readonly [number, number]
const m = (...rows: [number, number][]): Point[] => rows.map(([x, y]) => [x * 100, y * 100])
const RAD = Math.PI / 180

// A smooth line through the points, in steps of about 2 m.
export function curve(points: readonly Point[], closed = false): Point[] {
  const out: Point[] = [],
    n = points.length,
    at = (k: number) => (closed ? points[(k + n) % n] : points[Math.max(0, Math.min(n - 1, k))])
  for (let k = 0; k < (closed ? n : n - 1); k++) {
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)],
      steps = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 200))
    for (let s = 0; s < steps; s++) {
      const t = s / steps,
        mix = (i: 0 | 1) =>
          0.5 *
          (2 * b[i] +
            (c[i] - a[i]) * t +
            (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t +
            (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)
      out.push([mix(0), mix(1)])
    }
  }
  out.push(closed ? out[0] : points[n - 1])
  return out
}
// The nearest place on a line: distance, x, y.
export function nearestOn(line: readonly Point[], x: number, y: number): [number, number, number] {
  let best = Infinity,
    px = 0,
    py = 0
  for (let k = 1; k < line.length; k++) {
    const [ax, ay] = line[k - 1],
      [bx, by] = line[k],
      [ux, uy] = [bx - ax, by - ay],
      t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1))),
      [qx, qy] = [ax + ux * t, ay + uy * t],
      d = (x - qx) ** 2 + (y - qy) ** 2
    if (d < best) [best, px, py] = [d, qx, qy]
  }
  return [Math.sqrt(best), px, py]
}

// The wooden fence at the edge of the forest. Behind the house it stands 60 m from the walls, in
// front of it the whole village lies within.
export const FENCE = curve(
  m(
    [2, -79],
    [40, -77],
    [72, -62],
    [97, -36],
    [113, -6],
    [122, 24],
    [126, 54],
    [122, 86],
    [108, 114],
    [84, 134],
    [50, 149],
    [10, 160],
    [-28, 162],
    [-62, 150],
    [-92, 130],
    [-116, 101],
    [-128, 66],
    [-129, 30],
    [-118, -4],
    [-97, -36],
    [-68, -62],
    [-34, -77],
  ),
  true,
)

// Asphalt for the cars, gravel for the lanes, stone slabs on the square and before the gates.
export type Kind = 'asfalt' | 'çakıl' | 'taş'
export type Road = { name: string; kind: Kind; half: number; line: Point[] }
export const roads: Road[] = [
  {
    name: 'Köy yolu',
    kind: 'asfalt',
    half: 265,
    line: curve(
      m(
        [2, 25.6],
        [-20, 25.8],
        [-42, 28.5],
        [-66, 37],
        [-86, 53],
        [-94, 74],
        [-83, 94],
        [-58, 104],
        [-28, 106],
        [0, 102],
        [28, 101.5],
        [55, 104],
        [78, 97],
        [90, 79],
        [87, 58],
        [71, 41],
        [48, 30],
        [24, 26.2],
      ),
      true,
    ),
  },
  {
    name: 'Şehir yolu',
    kind: 'asfalt',
    half: 265,
    line: curve(
      m([54, 32.6], [66, 32.5], [82, 31], [102, 31], [124, 35], [146, 46], [166, 66], [180, 92]),
    ),
  },
  {
    name: 'Meydan yolu',
    kind: 'asfalt',
    half: 215,
    line: curve(m([36, 27.4], [36.5, 42], [34, 56], [34, 72], [38, 88], [42, 102.4])),
  },
  {
    name: 'Çiftlik yolu',
    kind: 'çakıl',
    half: 150,
    line: curve(m([-66, 37], [-80, 31.5], [-94, 31], [-104, 33.5])),
  },
  {
    name: 'Tepe yolu',
    kind: 'çakıl',
    half: 150,
    line: curve(m([-28, 106], [-33, 116], [-34, 127], [-26, 136], [-12, 142], [4, 146], [14, 147])),
  },
  {
    name: 'Değirmen yolu',
    kind: 'çakıl',
    half: 140,
    line: curve(m([87, 58], [96, 54.5], [104, 53.5])),
  },
  {
    name: 'Tepe evi yolu',
    kind: 'çakıl',
    half: 140,
    line: curve(m([-34, 127], [-40, 131.5], [-45, 135.5])),
  },
  // From the gates of our garden down to the road.
  { name: 'Araç yolu', kind: 'taş', half: 219, line: m([-4.96, 19.6], [-4.96, 23.4]) },
  { name: 'Bahçe yolu', kind: 'taş', half: 67, line: m([2.71, 19], [2.71, 23.4]) },
]
// The village square with its fountain, the plane tree and the coffee house.
export const SQUARE = { x: [2750, 4350], y: [5450, 7250] } as const
const intoRect = (
  x: number,
  y: number,
  r: { x: readonly [number, number]; y: readonly [number, number] },
) => {
  const dx = Math.max(r.x[0] - x, x - r.x[1]),
    dy = Math.max(r.y[0] - y, y - r.y[1])
  return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy)
}
// How far outside the paved ground of one kind a place lies, below 0 on it.
const frames = roads.map(({ line }) => ({
  x: [Math.min(...line.map((p) => p[0])), Math.max(...line.map((p) => p[0]))] as const,
  y: [Math.min(...line.map((p) => p[1])), Math.max(...line.map((p) => p[1]))] as const,
}))
export function paved(kind: Kind, x: number, y: number) {
  let best = kind === 'çakıl' ? onPath(x, y) : 1e5
  for (const [k, road] of roads.entries())
    if (road.kind === kind) {
      // Too far to be the nearest one or to round a corner.
      if (intoRect(x, y, frames[k]) - road.half > best + 260) continue
      const d = nearestOn(road.line, x, y)[0] - road.half
      // Where two roads meet, their corner is round.
      const h = Math.max(0, 260 - Math.abs(d - best)) / 260
      best = Math.min(d, best) - (kind === 'asfalt' && best < 1e4 ? h * h * 65 : 0)
    }
  return best
}
export const onSquare = (x: number, y: number) => intoRect(x, y, SQUARE)
export const onRoad = (x: number, y: number) =>
  Math.min(onSquare(x, y), paved('asfalt', x, y), paved('çakıl', x, y), paved('taş', x, y))

// Houses. `a` turns the front, 0° looks toward +Y, 180° toward our house, 90° toward −X. `plot` is
// the fenced garden in metres as left, right, back, front, seen from the middle of the house, and
// the place of its gate.
export type HouseType = 'konak' | 'köşk' | 'kulübe' | 'ahır' | 'cami' | 'kahve' | 'serender'
export type House = {
  name: string
  type: HouseType
  at: Point
  a: number
  plot?: [number, number, number, number, number]
  wall?: boolean
}
const h = (
  name: string,
  type: HouseType,
  x: number,
  y: number,
  a: number,
  plot?: House['plot'],
  wall?: boolean,
): House => ({ name, type, at: [x * 100, y * 100], a, plot, wall })
export const houses: House[] = [
  // Beside our house, along the lower road.
  h('Batı komşu', 'konak', -36, 11, 4, [-9, 9, -7.5, 11, 1.6], true),
  h('Ceviz altı', 'köşk', -61, 17, 22, [-8.5, 8.5, -7, 10, -1.5]),
  h('Doğu komşu', 'köşk', 42, 12.5, -8, [-9, 9, -7.5, 10, 1.5]),
  h('Kavaklı ev', 'konak', 68, 14, 0, [-9, 10, -7.5, 11, -1.5], true),
  h('Yol sonu', 'kulübe', 95, 14.5, 0, [-8, 8, -7, 10, 1]),
  // Across the road.
  h('Karşı ev', 'konak', -19, 41.5, 176, [-9, 9, -7.5, 9.5, 0], true),
  h('Pembe ev', 'köşk', 16.5, 42.5, 184, [-8.5, 9, -7, 10, -1.5]),
  h('Dönemeç evi', 'kulübe', -48, 47.5, 158, [-8, 8.5, -7, 10, 1]),
  // Around the square.
  h('Köy camisi', 'cami', 51.5, 65, 90),
  h('Köy kahvesi', 'kahve', 20.5, 63, -90),
  h('Bakkal', 'kulübe', 49, 47.5, 96),
  // Along the upper road.
  h('Batı bahçe', 'köşk', -73, 74, 97, [-8.5, 8.5, -7.5, 9.5, 1.5]),
  h('Armutlu ev', 'kulübe', -39, 92, 4, [-8, 8, -8, 7.2, -1]),
  h('Çeşme üstü', 'konak', 3, 87, 2, [-9, 9, -7.5, 8.5, 0], true),
  h('Bağ evi', 'köşk', 63, 86, -14, [-8.5, 8.5, -7, 9, 1.5]),
  h('Yamaç evi', 'konak', -55, 120, 176, [-9, 9, -7.5, 10, 1], true),
  h('Ihlamurlu ev', 'köşk', -7, 118.5, 188, [-8, 8.5, -7, 10, -1.5]),
  h('Taş ev', 'konak', 23, 118, 180, [-8.5, 8.5, -7.5, 10, 0], true),
  h('Fındıklı ev', 'kulübe', 55, 120, 184, [-8, 8, -7, 10, 1]),
  h('Doğu yamaç', 'konak', 97, 101, 136, [-9, 9, -7.5, 9.5, 0]),
  h('Sis evi', 'köşk', 108, 74, 97, [-8, 8, -7, 10.5, 1.5]),
  h('Şafak evi', 'kulübe', -112, 80, -96, [-8, 8, -6.5, 11, -1]),
  h('Tepe evi', 'köşk', -52, 142, 220),
  h('Çiftlik evi', 'konak', -112, 42, -110),
  // Barns and store houses on posts.
  h('Çiftlik ahırı', 'ahır', -100, 20, -8),
  h('Yukarı ahır', 'ahır', 80, 118, 160),
  h('Değirmen ahırı', 'ahır', 113, 53, 95),
  h('Batı serenderi', 'serender', -48.5, 5, 10),
  h('Doğu serenderi', 'serender', 81.5, 10.5, 0),
  h('Yamaç serenderi', 'serender', -41.6, 120.4, 180),
  h('Bağ serenderi', 'serender', 76, 78, -100),
]
// The outline of each type: half its width and depth, and what stands before it. All in the frame
// of the house: u to the side, v to the front.
type Rect = [number, number, number, number]
export const outline: Record<HouseType, { body: Rect; blocks: Rect[]; posts: Point[]; r: number }> = {
  konak: {
    body: [-480, 480, -380, 380],
    blocks: [
      [480, 612, -330, 392],
      [-452, -274, 380, 424], // firewood
    ],
    posts: [
      [-455, 520],
      [-155, 520],
      [155, 520],
      [455, 520],
    ],
    r: 12,
  },
  köşk: {
    body: [-450, 450, -390, 390],
    blocks: [
      [-190, 190, 390, 610],
      [-370, 370, 390, 406], // flower boxes
    ],
    posts: [],
    r: 0,
  },
  kulübe: { body: [-420, 420, -300, 300], blocks: [[-420, 420, 300, 520]], posts: [], r: 0 },
  ahır: { body: [-560, 560, -360, 360], blocks: [[-560, -300, 360, 480]], posts: [], r: 0 },
  cami: {
    body: [-520, 520, -480, 480],
    blocks: [
      [-520, 520, 480, 790],
      [530, 790, 130, 390],
    ],
    posts: [],
    r: 0,
  },
  kahve: { body: [-620, 620, -340, 340], blocks: [[-620, 620, 340, 640]], posts: [], r: 0 },
  serender: {
    body: [-30, 30, -20, 20],
    blocks: [[-70, 70, 205, 330]],
    posts: [
      [-190, -150],
      [0, -150],
      [190, -150],
      [-190, 150],
      [0, 150],
      [190, 150],
    ],
    r: 24,
  },
}
export const turned = (at: Point, a: number, u: number, v: number): Point => {
  const [c, s] = [Math.cos(a * RAD), Math.sin(a * RAD)]
  return [at[0] + u * c - v * s, at[1] + u * s + v * c]
}
const local = (at: Point, a: number, x: number, y: number): Point => {
  const [c, s] = [Math.cos(a * RAD), Math.sin(a * RAD)],
    [dx, dy] = [x - at[0], y - at[1]]
  return [dx * c + dy * s, dy * c - dx * s]
}
const rect = (x: number, y: number, [a, b, c, d]: Rect) => intoRect(x, y, { x: [a, b], y: [c, d] })
export const wholeOf = (type: HouseType): Rect => {
  const { body, blocks, posts } = outline[type],
    all = [body, ...blocks, ...posts.map(([u, v]): Rect => [u - 20, u + 20, v - 20, v + 20])]
  return [0, 1, 2, 3].map((k) =>
    all.reduce((e, r) => (k % 2 ? Math.max(e, r[k]) : Math.min(e, r[k])), all[0][k]),
  ) as Rect
}
// Distance from a house with everything that belongs to it.
export const fromHouse = ({ at, a, type }: House, x: number, y: number) =>
  rect(...local(at, a, x, y), wholeOf(type))

// Trodden paths from the doors through the garden gates to the road.
const DOOR: Partial<Record<HouseType, number>> = { ahır: 60, kahve: 80, serender: NaN }
export const PATH = 58
const nearestRoad = (x: number, y: number): Point => {
  let best = [Infinity, x, y]
  for (const { line } of roads) {
    const d = nearestOn(line, x, y)
    if (d[0] < best[0]) best = d
  }
  return [best[1], best[2]]
}
const paths = houses.flatMap(({ name, type, at, a, plot }) => {
  const u = name === 'Bakkal' ? 80 : (DOOR[type] ?? 0)
  if (Number.isNaN(u)) return []
  const front = type === 'ahır' || type === 'konak' ? outline[type].body[3] : wholeOf(type)[3],
    out: Point[] = [turned(at, a, u, front - 20)]
  if (plot)
    out.push(
      turned(at, a, plot[4] * 100, plot[3] * 100 - 60),
      turned(at, a, plot[4] * 100, plot[3] * 100 + 60),
    )
  else out.push(turned(at, a, u, front + 160))
  const end = nearestRoad(...out[out.length - 1])
  if (Math.hypot(end[0] - out[0][0], end[1] - out[0][1]) > 3200) return []
  return [curve([...out, end])]
})
const reachOf = paths.map((line) => ({
  mid: line[line.length >> 1],
  far: Math.max(
    ...line.map((p) => Math.hypot(p[0] - line[line.length >> 1][0], p[1] - line[line.length >> 1][1])),
  ),
}))
export function onPath(x: number, y: number) {
  let best = 1e5
  paths.forEach((line, k) => {
    const { mid, far } = reachOf[k]
    if (Math.hypot(x - mid[0], y - mid[1]) - far < Math.min(best, 900))
      best = Math.min(best, nearestOn(line, x, y)[0] - PATH)
  })
  return best
}

// Fences around the gardens. The opening of the gate is 1.8 m wide.
export type Rail = { wall: boolean; from: Point; to: Point }
export const GATE = 90
export const rails: Rail[] = houses.flatMap(({ at, a, plot, wall = false }) => {
  if (!plot) return []
  const [l, r, b, f, g] = plot.map((v) => v * 100),
    run: [number, number][][] = [
      [
        [g - GATE, f],
        [l, f],
        [l, b],
        [r, b],
        [r, f],
        [g + GATE, f],
      ],
    ]
  return run.flatMap((line) =>
    line.slice(1).map((p, k) => ({ wall, from: turned(at, a, ...line[k]), to: turned(at, a, ...p) })),
  )
})

// Rows of tea on the slope and small kitchen gardens. x, y, half width, half depth, turn.
export type Field = { name: string; at: Point; half: Point; a: number; crop: 'çay' | 'sebze' | 'mısır' }
export const fields: Field[] = [
  { name: 'Çaylık, alt', at: [-2000, 6250], half: [2050, 640], a: -3, crop: 'çay' },
  { name: 'Çaylık, üst', at: [-1750, 7720], half: [1050, 520], a: -4, crop: 'çay' },
  { name: 'Yamaç çaylığı', at: [-8850, 11750], half: [1350, 620], a: -38, crop: 'çay' },
  { name: 'Tepe çaylığı', at: [3600, 13500], half: [1700, 520], a: 6, crop: 'çay' },
  { name: 'Mısır tarlası', at: [6750, 5950], half: [700, 520], a: 38, crop: 'mısır' },
  { name: 'Çiftlik tarlası', at: [-8350, 2150], half: [620, 480], a: 6, crop: 'mısır' },
  { name: 'Sebzelik', at: [-7450, 5600], half: [420, 330], a: 30, crop: 'sebze' },
]
export const fromField = ({ at, a, half }: Field, x: number, y: number) =>
  rect(...local(at, a, x, y), [-half[0], half[0], -half[1], half[1]])

// Wooden poles with wires and a street lamp, on the inner side of the village road.
const along = (line: readonly Point[], step: number, side: number, off: number) => {
  const out: { at: Point; way: Point }[] = []
  let left = step / 2
  for (let k = 1; k < line.length; k++) {
    const [ax, ay] = line[k - 1],
      [bx, by] = line[k],
      long = Math.hypot(bx - ax, by - ay),
      way: Point = [(bx - ax) / long, (by - ay) / long]
    for (; left <= long; left += step)
      out.push({
        at: [ax + way[0] * left - way[1] * off * side, ay + way[1] * left + way[0] * off * side],
        way,
      })
    left -= long
  }
  return out
}
const loop = roads[0].line,
  around = loop.reduce(
    (s, p, k) => (k ? s + Math.hypot(p[0] - loop[k - 1][0], p[1] - loop[k - 1][1]) : 0),
    0,
  )
export type Pole = { at: Point; toRoad: Point; line: number }
export const poles: Pole[] = [
  ...along(loop, around / 15, -1, 265 + 95).map(({ at, way }) => ({
    at,
    toRoad: [-way[1], way[0]] as Point,
    line: 0,
  })),
  ...along(roads[1].line.slice(8, 40), 3000, 1, 265 + 95).map(({ at, way }) => ({
    at,
    toRoad: [way[1], -way[0]] as Point,
    line: 1,
  })),
].filter(({ at }) => onRoad(...at) > 45)

// Things with their own round or square place on the ground. `a` turns them as the houses.
export type Thing = { name: string; at: Point; a: number; half: Point }
const t = (name: string, x: number, y: number, a: number, u: number, v: number): Thing => ({
  name,
  at: [x * 100, y * 100],
  a,
  half: [u, v],
})
export const things: Thing[] = [
  t('çeşme', 40.6, 56.6, 135, 150, 95),
  t('masa', 28.8, 58.4, 10, 95, 95),
  t('masa', 29, 66.6, 40, 95, 95),
  t('bank', 39.2, 71, 180, 95, 32),
  t('bank', 33, 151.5, 178, 95, 32),
  t('bank', 8, 149.5, 178, 95, 32),
  t('traktör', -97, 38, 100, 115, 205),
  t('otomobil', -28.2, 20.9, 88, 95, 225),
  t('otomobil kırmızı', 41.5, 67.4, 4, 95, 225),
  t('kamyonet', 104.5, 26.3, 92, 105, 245),
  t('ot yığını', -106, 27.5, 0, 150, 150),
  t('ot yığını', -110, 24, 0, 135, 135),
  t('ot yığını', 72, 122, 0, 150, 150),
  t('ot yığını', 104, 0, 0, 145, 145),
  t('ot yığını', 98, 3.5, 0, 125, 125),
  t('ot yığını', -78, 2, 0, 145, 145),
  t('kovanlar', -66, 60.5, 60, 330, 45),
  t('kovanlar', 4, 131, 186, 330, 45),
  t('odun', 88, 112, 70, 200, 55),
  t('odun', -92.5, 14, 82, 200, 55),
  t('tabela', 90, 26.6, 90, 105, 12),
  t('bariyer', 125.3, 35.4, 104, 330, 18),
]

// Trees. `r` keeps visitors away from the trunk, from a spruce at the edge of its lowest branches.
export type TreeKind = 'ceviz' | 'gürgen' | 'meyve' | 'kavak' | 'ladin' | 'çınar'
export type Tree = { kind: TreeKind; at: Point; h: number; turn: number; tone: number; r: number }
export const SKIRT = 0.2 // half the width of a spruce, by its height
const tree = (kind: TreeKind, x: number, y: number, h: number, turn: number, tone: number): Tree => ({
  kind,
  at: [x, y],
  h,
  turn,
  tone,
  r: kind === 'ladin' ? h * (SKIRT + 0.064) : 26 + h * (kind === 'çınar' ? 0.058 : 0.034),
})
// Four even numbers from 0 to 1 that belong to a pair of whole numbers.
export function chance(i: number, j: number, salt = 0) {
  let n =
    (Math.imul(i + 1013, 374761393) ^ Math.imul(j + 2027, 668265263) ^ Math.imul(salt + 7, 69069)) >>> 0
  return [0, 1, 2, 3].map(() => {
    n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0
    n = (n ^ (n >>> 16)) >>> 0
    return n / 4294967296
  })
}
const HOME = { x: [-1564, 1944], y: [-1842, 1720] } as const
export const inside = (x: number, y: number) => {
  // Signed distance to the fence at the forest, positive within.
  let odd = false
  for (let k = 1; k < FENCE.length; k++) {
    const [[ax, ay], [bx, by]] = [FENCE[k - 1], FENCE[k]]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd
  }
  return nearestOn(FENCE, x, y)[0] * (odd ? 1 : -1)
}
function free(x: number, y: number, room: number) {
  return (
    intoRect(x, y, HOME) > 420 + room &&
    onRoad(x, y) > 110 + room * 0.5 &&
    inside(x, y) > 260 &&
    houses.every((b) => fromHouse(b, x, y) > 170 + room) &&
    fields.every((f) => fromField(f, x, y) > 60 + room * 0.4) &&
    things.every(
      (q) => Math.hypot(q.at[0] - x, q.at[1] - y) > Math.hypot(...q.half) + 70 + room * 0.4,
    ) &&
    poles.every((p) => Math.hypot(p.at[0] - x, p.at[1] - y) > 190 + room * 0.5) &&
    rails.every(({ from, to }) => nearestOn([from, to], x, y)[0] > 75)
  )
}
function plant() {
  const out: Tree[] = [
    tree('çınar', 3080, 6180, 1500, 0.4, 0.5),
    // Poplars where the road leaves the village.
    ...[74, 80, 86, 92, 98].map((x, k) =>
      tree('kavak', x * 100, 3700 + 14 * k + 40 * (k % 2), 1350 + 90 * ((k * 3) % 4), k, 0.3 + 0.1 * k),
    ),
    // Single trees behind the house, away from the view of the mountains.
    tree('ladin', 5180, -1780, 860, 1, 0.4),
    tree('ladin', 5760, -2320, 1040, 2, 0.6),
    tree('ladin', -4680, -2380, 690, 3, 0.5),
    tree('ladin', -5200, -2820, 940, 4, 0.3),
    tree('ladin', -3620, -5480, 600, 5, 0.7),
    tree('ladin', 4060, -5260, 640, 6, 0.4),
    tree('ladin', 4560, -5720, 760, 0, 0.6),
    tree('gürgen', 6240, -1260, 980, 2, 0.5),
    tree('ceviz', -5900, -1500, 860, 1, 0.6),
  ]
  const far = (x: number, y: number, d: number) =>
    out.every(({ at }) => Math.hypot(at[0] - x, at[1] - y) > d)
  // Fruit trees in the corners of the gardens.
  houses.forEach(({ at, a, plot }, k) => {
    if (!plot) return
    const [l, r, b, f] = plot
    ;[
      [l + 1.7, f - 1.8],
      [r - 1.7, f - 1.9],
      [l + 1.6, b + 1.5],
      [r - 1.6, b + 1.6],
    ].forEach(([u, v], n) => {
      const [p, q, size, tone] = chance(k, n, 5)
      if (p > 0.72) return
      const [x, y] = turned(at, a, u * 100, v * 100)
      if (free(x, y, -60) && far(x, y, 330))
        out.push(tree('meyve', x, y, 430 + 150 * size, q * 6.3, tone))
    })
  })
  // The rest grows as it likes: denser up the slope and along the edge of the forest.
  for (let j = -4; j < 21; j++)
    for (let i = -17; i < 18; i++) {
      const [p, q, pick, size] = chance(i, j),
        [turn, tone, dice] = chance(i, j, 3),
        x = (i + 0.85 * (p - 0.5)) * 780,
        y = (j + 0.85 * (q - 0.5)) * 780
      const wild = Math.max(0, Math.min(1, 1 - inside(x, y) / 2600)),
        likely = y < 0 ? (Math.abs(x) > 6200 ? 0.35 : 0) : 0.3 + 0.45 * wild
      if (dice > likely || !free(x, y, 60) || !far(x, y, 520)) continue
      const kind: TreeKind =
        pick < 0.2 + 0.3 * wild ? 'ladin' : pick < 0.62 ? 'ceviz' : pick < 0.86 ? 'gürgen' : 'meyve'
      const high = { ladin: 720, ceviz: 700, gürgen: 860, meyve: 440, kavak: 0, çınar: 0 }[kind]
      out.push(tree(kind, x, y, high * (1 + 0.5 * size), turn * 6.3, tone))
    }
  return out
}
export const trees: Tree[] = plant()
// Grey rocks in the meadow behind the house and on the slope.
export const rocks = [
  { at: [4420, -980], r: 70 },
  { at: [4530, -870], r: 36 },
  { at: [4860, -3120], r: 54 },
  { at: [1560, -4380], r: 58 },
  { at: [1660, -4300], r: 31 },
  { at: [-1080, -5120], r: 44 },
  { at: [-4120, -760], r: 66 },
  { at: [-4240, -660], r: 38 },
  { at: [-2300, 14900], r: 74 },
  { at: [-2160, 15010], r: 40 },
  { at: [6900, 12900], r: 62 },
  { at: [-10300, 6300], r: 58 },
] as const

// Hydrangeas in the gardens and bushes at the edge of the forest. `kind`: pink, blue, green.
export type Bush = { at: Point; size: number; turn: number; kind: 0 | 1 | 2; r: number }
const shrubs = () => {
  const out: Bush[] = [],
    put = (at: Point, size: number, turn: number, kind: 0 | 1 | 2) => {
      if (trees.every((q) => Math.hypot(q.at[0] - at[0], q.at[1] - at[1]) > 90 + size * 60))
        out.push({ at, size, turn: turn * 6.3, kind, r: 92 * size })
    }
  houses.forEach(({ at, a, plot, type }, k) => {
    if (!plot) return
    const [l, r, , f, g] = plot,
      kind = (k % 2) as 0 | 1
    for (let u = l + 1; u < r - 0.8; u += 2.1) {
      const [p, q, n] = chance(k, Math.round(u * 10), 9)
      if (p < 0.55 && Math.abs(u - g) > 2.1)
        put(turned(at, a, u * 100, f * 100 - 82), 0.62 + 0.2 * q, n, kind)
    }
    if (type === 'köşk')
      for (const u of [-390, -285, 285, 390])
        put(turned(at, a, u, 462), 0.72, chance(k, u, 10)[0], kind)
  })
  for (let k = 0; k < FENCE.length; k += 2) {
    const [p, q, n, size] = chance(k, 0, 11),
      [x, y] = FENCE[k],
      long = Math.hypot(x, y - 3500),
      deep = 130 + 330 * q
    const at: Point = [x - (x / long) * deep, y - ((y - 3500) / long) * deep]
    if (p < 0.8 && y > -3000 && onRoad(...at) > 250 && fields.every((f) => fromField(f, ...at) > 160))
      put(at, 0.9 + 0.6 * size, n, 2)
  }
  return out
}
export const bushes: Bush[] = shrubs()
