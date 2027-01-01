// Aktaş köyü around our house: roads, buildings, poles, signs and all that grows. The places come
// from src/aktas.ts, this file says what stands there. scripts/koy.mjs builds it, src/cevre.ts lays
// the ground below it and keeps visitors out of the walls. Sizes are design centimetres, see
// docs/HARITA.md.
import { clamp, lone, roofs, share, slope, ways, type Point, type Roof } from './aktas.ts'
export type { Point } from './aktas.ts'
const RAD = Math.PI / 180

// The nearest place on a line: distance, x, y and how far along, in points.
export function nearestOn(
  line: readonly Point[],
  x: number,
  y: number,
): [number, number, number, number] {
  let best = Infinity,
    px = 0,
    py = 0,
    at = 0
  for (let k = 1; k < line.length; k++) {
    const [ax, ay] = line[k - 1],
      [bx, by] = line[k],
      [ux, uy] = [bx - ax, by - ay],
      t = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1), 0, 1),
      [qx, qy] = [ax + ux * t, ay + uy * t],
      d = (x - qx) ** 2 + (y - qy) ** 2
    if (d < best) [best, px, py, at] = [d, qx, qy, k - 1 + t]
  }
  return [Math.sqrt(best), px, py, at]
}
// From the frame of a thing, turned by `a` degrees, to the plan.
export const turned = (at: Point, a: number, u: number, v: number): Point => {
  const [c, s] = [Math.cos(a * RAD), Math.sin(a * RAD)]
  return [at[0] + u * c - v * s, at[1] + u * s + v * c]
}
export const into = (at: Point, a: number, x: number, y: number): Point => {
  const [c, s] = [Math.cos(a * RAD), Math.sin(a * RAD)],
    [dx, dy] = [x - at[0], y - at[1]]
  return [dx * c + dy * s, dy * c - dx * s]
}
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

// Concrete for the village roads, earth for the tracks, stone slabs before our two gates.
export type Kind = 'beton' | 'toprak' | 'taş'
type Road = { kind: Kind; half: number; line: Point[] }
// Our own drive leaves the track that comes up the hill beside the garden and runs past both gates.
export const DRIVE: Road = {
  kind: 'beton',
  half: 175,
  line: [
    [-4560, 2560],
    [-3900, 2430],
    [-3000, 2330],
    [-1500, 2270],
    [0, 2260],
    [900, 2260],
  ],
}
export const roads: Road[] = [
  ...ways.map(
    ({ kind, line }): Road => ({
      kind: kind === 2 ? 'toprak' : 'beton',
      half: [260, 155, 135][kind],
      line,
    }),
  ),
  DRIVE,
  {
    kind: 'taş',
    half: 219,
    line: [
      [-496, 1960],
      [-496, 2100],
    ],
  },
  {
    kind: 'taş',
    half: 67,
    line: [
      [271, 1900],
      [271, 2100],
    ],
  },
]
// Pieces of all roads by squares of 32 m, so a search looks at the near ones only.
const CELL = 3200,
  key = (i: number, j: number) => i * 8192 + j
export type Piece = { road: number; k: number; a: Point; b: Point }
const pieces = new Map<number, Piece[]>()
roads.forEach(({ line }, road) => {
  for (let k = 1; k < line.length; k++) {
    const [a, b] = [line[k - 1], line[k]],
      [x0, x1, y0, y1] = [
        Math.min(a[0], b[0]),
        Math.max(a[0], b[0]),
        Math.min(a[1], b[1]),
        Math.max(a[1], b[1]),
      ]
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
      for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) {
        const at = key(i, j)
        if (!pieces.has(at)) pieces.set(at, [])
        pieces.get(at)!.push({ road, k, a, b })
      }
  }
})
// All pieces of road within `reach` of a place, or a little farther.
export function piecesNear(x: number, y: number, reach: number) {
  const out: Piece[] = []
  for (let i = Math.floor((x - reach) / CELL); i <= Math.floor((x + reach) / CELL); i++)
    for (let j = Math.floor((y - reach) / CELL); j <= Math.floor((y + reach) / CELL); j++) {
      const found = pieces.get(key(i, j))
      if (found) for (const p of found) out.push(p)
    }
  return out
}
export function onPiece({ a, b }: Piece, x: number, y: number): [number, number] {
  const [ux, uy] = [b[0] - a[0], b[1] - a[1]],
    t = clamp(((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy || 1), 0, 1)
  return [Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t), t]
}
// The paved yard between the mosque and its neighbours, at the fork in Soğuksu.
export const YARD = { at: [-107790, -58830] as Point, a: -84, half: [1010, 760] as Point }
const onYard = (x: number, y: number) => outsideBox(YARD.at, YARD.a, YARD.half, x, y)
// The parts of the village by their local names.
const QUARTERS: [name: string, x: number, y: number][] = [
  ['İnce mevkii', -25477, 9757],
  ['Soğuksu mevkii', -111938, -52763],
  ['Çiçekören mevkii', -115120, 32002],
]
export const quarter = (x: number, y: number) =>
  onYard(x, y) < 0
    ? 'Cami avlusu'
    : QUARTERS.reduce((a, b) =>
        Math.hypot(b[1] - x, b[2] - y) < Math.hypot(a[1] - x, a[2] - y) ? b : a,
      )[0]
export function outsideBox(at: Point, a: number, half: Point, x: number, y: number) {
  const [u, v] = into(at, a, x, y),
    [du, dv] = [Math.abs(u) - half[0], Math.abs(v) - half[1]]
  return du > 0 || dv > 0 ? Math.hypot(Math.max(du, 0), Math.max(dv, 0)) : Math.max(du, dv)
}
// How far outside the paved ground of one kind a place lies, below 0 on it. Only the first 32 m
// count.
export function paved(kind: Kind, x: number, y: number, near = piecesNear(x, y, CELL)) {
  let best = CELL as number
  for (const p of near) {
    const { kind: own, half } = roads[p.road]
    if (own === kind) best = Math.min(best, onPiece(p, x, y)[0] - half)
  }
  return kind === 'beton' ? Math.min(best, onYard(x, y)) : best
}
export function onRoad(x: number, y: number, reach = CELL) {
  let best = Math.min(CELL, onYard(x, y))
  for (const p of piecesNear(x, y, reach))
    best = Math.min(best, onPiece(p, x, y)[0] - roads[p.road].half)
  return best
}

// Buildings. `a` turns the front, +v, to where the ground falls: the balconies look down the valley
// there. `door` is the side of the road: 0 left, 1 right, 2 back, 3 front. `half` are the walls, the
// roof stands `eave` over them.
export type House = {
  type: 'ev' | 'ek' | 'cami' | 'indra'
  at: Point
  a: number
  half: Point
  eave: number
  roof: 'kiremit' | 'sac' | 'teras'
  tint: [number, number, number]
  door: 0 | 1 | 2 | 3
  toRoad: number
}
const MOSQUE: Point = [-107271, -57376]
const north = (a: number) => Math.abs(((((a - 80) % 360) + 540) % 360) - 180)
const build = ({ at, size, a, roof, use, tint }: Roof): House => {
  const mosque = Math.hypot(at[0] - MOSQUE[0], at[1] - MOSQUE[1]) < 300,
    // Which of the four sides falls away most?
    down = [0, 1, 2, 3].map((n) => {
      const [x, y] = turned(at, a + n * 90, 0, 900)
      return slope(x, y)
    }),
    // Mecca lies due south. The door of the mosque looks away from it, as far as its roof allows.
    n = mosque
      ? [0, 1, 2, 3].reduce((b, k) => (north(a + k * 90) < north(a + b * 90) ? k : b), 0)
      : down.indexOf(Math.min(...down)),
    [w, d] = n % 2 ? [size[1], size[0]] : size,
    eave = use === 1 ? 35 : roof === 2 ? 0 : 75,
    turn = a + n * 90,
    half: Point = [w / 2 - eave, d / 2 - eave],
    ways4 = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].map(([u, v]) => onRoad(...turned(at, turn, u * (half[0] + 200), v * (half[1] + 200)))),
    toRoad = Math.min(...ways4)
  return {
    type: mosque ? 'cami' : use === 2 ? 'indra' : use === 1 || w * d < 380000 ? 'ek' : 'ev',
    at,
    a: turn,
    half,
    eave,
    roof: roof === 1 ? 'sac' : roof === 2 ? 'teras' : 'kiremit',
    tint,
    door: (toRoad < 3000 ? ways4.indexOf(toRoad) : 2) as House['door'],
    toRoad,
  }
}
// Roofs and roads were drawn by hand from the same picture. Where a wall still touches a road, the
// house moves aside, less than a metre.
const aside = (house: House): House => {
  let at = house.at
  for (let n = 0; n < 6; n++) {
    let [worst, dx, dy] = [12, 0, 0]
    for (let u = -4; u <= 4; u++)
      for (let v = -4; v <= 4; v++) {
        if (Math.max(Math.abs(u), Math.abs(v)) < 4) continue
        const [x, y] = turned(at, house.a, (house.half[0] * u) / 4, (house.half[1] * v) / 4)
        for (const p of piecesNear(x, y, 400)) {
          const [far, t] = onPiece(p, x, y),
            gap = far - roads[p.road].half
          if (gap >= worst) continue
          worst = gap
          const [px, py] = [p.a[0] + (p.b[0] - p.a[0]) * t, p.a[1] + (p.b[1] - p.a[1]) * t]
          ;[dx, dy] = [(x - px) / (far || 1), (y - py) / (far || 1)]
        }
      }
    if (worst >= 12) break
    at = [at[0] + dx * (14 - worst), at[1] + dy * (14 - worst)]
  }
  return { ...house, at }
}
export const houses: House[] = roofs.map((roof) => aside(build(roof)))
export const mosque = houses.find((h) => h.type === 'cami')!
// It stands at the corner of the yard. Its foot is 2.4 m wide.
export const minaret: { at: Point; a: number } = {
  at: turned(YARD.at, YARD.a, -1180, -880),
  a: mosque.a,
}
// How far outside the walls of a house a place lies.
const fromHouse = ({ at, a, half }: House, x: number, y: number) => outsideBox(at, a, half, x, y)
const homes = new Map<number, House[]>()
for (const h of houses) {
  const r = Math.hypot(...h.half) + 1500
  for (let i = Math.floor((h.at[0] - r) / CELL); i <= Math.floor((h.at[0] + r) / CELL); i++)
    for (let j = Math.floor((h.at[1] - r) / CELL); j <= Math.floor((h.at[1] + r) / CELL); j++) {
      const at = key(i, j)
      if (!homes.has(at)) homes.set(at, [])
      homes.get(at)!.push(h)
    }
}
// Houses that may stand within 15 m of a place, and the distance to the nearest, at most 15 m.
export const housesNear = (x: number, y: number) =>
  homes.get(key(Math.floor(x / CELL), Math.floor(y / CELL))) ?? []
export const fromHouses = (x: number, y: number) =>
  housesNear(x, y).reduce((d, h) => Math.min(d, fromHouse(h, x, y)), 1500)

// Wooden poles with wires along the concrete roads where houses stand.
type Pole = { at: Point; toRoad: Point; line: number }
export const poles: Pole[] = roads.flatMap(({ kind, half, line }, n) => {
  if (kind !== 'beton' || n === roads.indexOf(DRIVE)) return []
  const out: Pole[] = []
  let left = 900
  for (let k = 1; k < line.length; k++) {
    const [ax, ay] = line[k - 1],
      [bx, by] = line[k],
      long = Math.hypot(bx - ax, by - ay) || 1,
      [wx, wy] = [(bx - ax) / long, (by - ay) / long]
    for (; left <= long; left += 4200) {
      const at: Point = [ax + wx * left + wy * (half + 95), ay + wy * left - wx * (half + 95)]
      if (
        houses.some((h) => Math.hypot(h.at[0] - at[0], h.at[1] - at[1]) < 6500) &&
        fromHouses(...at) > 130 &&
        onRoad(...at) > 60
      )
        out.push({ at, toRoad: [-wy, wx], line: n })
    }
    left -= long
  }
  return out
})

// Things with their own round or square place on the ground. `a` turns them as the houses.
const HOME = { x: [-2100, 2500], y: [-2500, 3000] } as const
// How far outside the level lawn around our garden.
export const fromHome = (x: number, y: number) =>
  Math.hypot(Math.max(HOME.x[0] - x, 0, x - HOME.x[1]), Math.max(HOME.y[0] - y, 0, y - HOME.y[1]))
export type Thing = { name: string; at: Point; a: number; half: Point; text?: string[] }
// These stand once in the model, src/koy-esya.ts sets them down. All others are built in their place.
export const loose = (name: string) => /^(otomobil|kamyonet|traktör|odun|kovanlar)/.test(name)
const beside = (at: Point, off: number): { at: Point; a: number } => {
  // A place at the edge of the nearest concrete road, turned along it.
  let best = [Infinity, 0, 0, 0, 0]
  for (const { kind, half, line } of roads) {
    if (kind !== 'beton') continue
    const [d, x, y, t] = nearestOn(line, ...at)
    if (d >= best[0]) continue
    const [p, q] = [line[Math.floor(t)], line[Math.min(line.length - 1, Math.floor(t) + 1)]]
    best = [d, x, y, Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, half]
  }
  const [, x, y, a, half] = best,
    side = into([x, y], a, ...at)[1] < 0 ? -1 : 1
  return { at: turned([x, y], a, 0, side * (half + off)), a }
}
const sign = (x: number, y: number, ...text: string[]): Thing => {
  const { at, a } = beside([x, y], 110)
  // Read by whoever comes up the road.
  return { name: 'tabela', at, a: a + 90, half: [110, 12], text }
}
const nine = ({ at, a, half }: Thing) =>
  [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => turned(at, a, i * half[0], j * half[1])))
const clear = (thing: Thing) => {
  const { at, half } = thing,
    // How far the corners and sides of one reach from the box of another.
    apart = (p: Thing, q: Thing) => nine(p).every((c) => outsideBox(q.at, q.a, q.half, ...c) > 60)
  return (
    onRoad(...at) > Math.min(...half) - 15 &&
    // Not even a corner reaches into a wall or into another car.
    nine(thing).every((c) => fromHouses(...c) > 15) &&
    placed.every((other) => apart(thing, other) && apart(other, thing)) &&
    // Nobody parks before our own gate.
    fromHome(...at) > 1500
  )
}
// Cars on the verge before some of the houses, a tractor, firewood behind others.
const placed: Thing[] = []
const set = (thing: Thing) => {
  if (!clear(thing)) return false
  placed.push(thing)
  return true
}
houses.forEach((h, k) => {
  if (h.type !== 'ev') return
  const [p, q, s] = chance(k, 3, 41)
  // The first free place along the road takes the car.
  if (h.toRoad < 700 && p < 0.42)
    [0, 400, -400, 800, -800].some((on) => {
      const { at, a } = beside(turned(h.at, h.a, (q - 0.5) * 1600 + on, (s - 0.5) * 1600), 105)
      return set({
        name: p < 0.05 ? 'traktör' : p < 0.16 ? 'kamyonet' : p < 0.28 ? 'otomobil kırmızı' : 'otomobil',
        at,
        a: a + 90,
        half: p < 0.05 ? [115, 205] : p < 0.16 ? [105, 245] : [95, 225],
      })
    })
  if (q > 0.8)
    set({
      name: 'odun',
      at: turned(h.at, h.a, (s < 0.5 ? -1 : 1) * (h.half[0] + 90), -h.half[1] * 0.3),
      a: h.a + 90,
      half: [200, 55],
    })
  if (q < 0.14)
    set({
      name: 'kovanlar',
      at: turned(h.at, h.a, (p - 0.5) * 900, h.half[1] + 900),
      a: h.a,
      half: [330, 45],
    })
})
export const things: Thing[] = [
  sign(-109348, -54909, 'AKTAŞ KÖYÜ', 'SOĞUKSU MEVKİİ'),
  sign(-124516, -8854, 'AKTAŞ KÖYÜ', 'ÇİÇEKÖREN MEVKİİ'),
  sign(-26016, -30332, 'AKTAŞ KÖYÜ', 'İNCE MEVKİİ'),
  ...[
    { name: 'çeşme', u: -560, v: 560, a: 180, half: [150, 95] },
    { name: 'bank', u: -230, v: 660, a: 180, half: [95, 32] },
    { name: 'bank', u: 130, v: 660, a: 180, half: [95, 32] },
    { name: 'masa', u: 420, v: 420, a: 10, half: [95, 95] },
    { name: 'masa', u: 700, v: 180, a: 40, half: [95, 95] },
  ].map(
    ({ name, u, v, a, half }): Thing => ({
      name,
      at: turned(YARD.at, YARD.a, u, v),
      a: YARD.a + a,
      half: half as unknown as Point,
    }),
  ),
  ...placed,
]

// How far outside the cars, stacks of wood and hives a place lies, at most 5 m.
const yards = new Map<number, Thing[]>()
for (const t of things) {
  const [i, j] = t.at.map((v) => Math.floor(v / CELL))
  for (let a = i - 1; a <= i + 1; a++)
    for (let b = j - 1; b <= j + 1; b++) {
      if (!yards.has(key(a, b))) yards.set(key(a, b), [])
      yards.get(key(a, b))!.push(t)
    }
}
export const fromThings = (x: number, y: number) =>
  (yards.get(key(Math.floor(x / CELL), Math.floor(y / CELL))) ?? []).reduce(
    (d, { at, a, half }) => Math.min(d, outsideBox(at, a, half, x, y)),
    500,
  )

// What grows in the forest and between the tea. `r` keeps visitors away from the trunk.
type TreeKind = 'gürgen' | 'ceviz' | 'ladin' | 'çınar' | 'meyve' | 'fındık'
export type Tree = { kind: TreeKind; at: Point; h: number; turn: number; tone: number; r: number }
const tree = (kind: TreeKind, x: number, y: number, h: number, turn: number, tone: number): Tree => ({
  kind,
  at: [x, y],
  h,
  turn: turn * 6.3,
  tone,
  // The branches of a spruce hang down to the ground.
  // A hazel is a bush of many rods.
  r: { ladin: h * 0.19, çınar: 26 + h * 0.045, fındık: 78 }[kind as string] ?? 26 + h * 0.026,
})
const room = (x: number, y: number, r: number) =>
  fromHome(x, y) > 350 + r &&
  onRoad(x, y, r + 200) > r &&
  fromHouses(x, y) > 180 + r &&
  fromThings(x, y) > 20 + r
// One tree at most stands in each square of the forest, 6.8 m wide.
export const GROVE = 680
export const stands = (i: number, j: number): Tree | null => {
  const [p, q, pick, size] = chance(i, j),
    x = (i + 0.12 + 0.76 * p) * GROVE,
    y = (j + 0.12 + 0.76 * q) * GROVE
  if (share(1, x, y) < 0.42 || !room(x, y, 130)) return null
  const [turn, tone, rim] = chance(i, j, 3),
    // Alder, chestnut and hornbeam, spruce in dark patches.
    dark = Math.sin(x / 9100 + 2 * Math.sin(y / 12700)) * Math.sin(y / 8300) > 0.55,
    // Hazel bushes close the rim of the wood, where the light comes in.
    kind: TreeKind =
      rim < (share(1, x, y) < 0.66 ? 0.5 : 0.05)
        ? 'fındık'
        : pick < (dark ? 0.55 : 0.05) && room(x, y, 270)
          ? 'ladin'
          : pick < 0.62
            ? 'gürgen'
            : 'ceviz',
    // The mountain view from our garden stays open: low growth on the slope right below it.
    near = clamp((Math.hypot(x - 190, y + 2600) - 2200) / 6500, 0, 1),
    low = y < -1200 && Math.abs(x - 190) < 5200 ? near : 1
  const h =
    ({ ladin: 1150, fındık: 390 }[kind as string] ?? 900) * (0.85 + 0.55 * size) * (0.3 + 0.7 * low)
  return tree(kind, x, y, h, turn, tone)
}
const singles: Tree[] = lone.flatMap(([x, y, crown], k) => {
  if (!room(x, y, 60)) return []
  const [pick, turn, tone, size] = chance(k, 1, 7),
    kind: TreeKind =
      crown < 170
        ? 'meyve'
        : pick < 0.12 && room(x, y, 270)
          ? 'ladin'
          : pick < 0.55
            ? 'gürgen'
            : pick < 0.62
              ? 'çınar'
              : 'ceviz',
    // The crown gives the height.
    wide = { meyve: 0.72, ladin: 0.42, gürgen: 0.52, ceviz: 0.72, çınar: 0.8, fındık: 0.9 }[kind]
  return [tree(kind, x, y, clamp((2 * crown) / wide, 260, 1500) * (0.9 + 0.2 * size), turn, tone)]
})
// Fruit trees and hazels around the houses.
const orchard: Tree[] = houses.flatMap((h, k) => {
  if (h.type !== 'ev') return []
  return [0, 1, 2, 3, 4].flatMap((n) => {
    const [p, q, size, tone] = chance(k, n, 5),
      side = n % 2 ? 1 : -1,
      [x, y] = turned(
        h.at,
        h.a,
        n < 4 ? side * (h.half[0] + 420 + 600 * p) : (p - 0.5) * 900,
        n < 4 ? (q - 0.4) * 1800 : h.half[1] + 700 + 500 * q,
      )
    if (p > 0.78 || !room(x, y, 90) || share(1, x, y) > 0.4) return []
    return [tree(tone < 0.3 ? 'fındık' : 'meyve', x, y, 380 + 190 * size, q, tone)]
  })
})
export const planted = [...singles, ...orchard]

// Tea grows on the open green, but not right beside houses, roads and our lawn. Below 0 none grows.
export function tea(x: number, y: number) {
  const open = share(0, x, y)
  if (open < 0.2) return -1
  const meadow = Math.sin(x / 5200 + 1.3 * Math.sin(y / 7100)) * Math.sin(y / 6100 + 1)
  return Math.min(
    (open - 0.62) * 3,
    (fromHouses(x, y) - 520) / 400,
    (onRoad(x, y, 400) - 130) / 200,
    (fromThings(x, y) - 90) / 100,
    (fromHome(x, y) - 700) / 500,
    (0.62 - meadow) * 4,
  )
}
