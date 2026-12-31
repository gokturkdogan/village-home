// Builds assets/Dag-Evi-2.glb from the original model: the longer front garden, its wall,
// both gates, the turned wood store, the moved trees, the garden things, the garage with its
// car, the deeper back garden with its sauna and fire place. The original file is only read.
// Everything that is not named here keeps its bytes. Run: npm run model. Then update world.lock.json by hand.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import {
  Shape,
  GROUND,
  SCALE,
  OAK,
  STONE,
  CAP,
  STEEL,
  add as plus,
  cross,
  unit,
} from './avlu-sekil.mjs'
import { sub as minus } from './avlu-kati.mjs'
import { lantern, wallLamp } from './avlu-lamba.mjs'
import { bostan } from './avlu-bostan.mjs'
import { SERENDER, serender } from './avlu-serender.mjs'
import { furnish } from './avlu-esya.mjs'
import { sauna } from './avlu-sauna.mjs'
import { PIT, firePlace } from './avlu-ates.mjs'
import { pavilion } from './avlu-cardak.mjs'
import { chopping } from './avlu-sauna-odun.mjs'
import { LONGER, enlarge, firewood } from './avlu-odunluk.mjs'
import { HANG, KEPT, PLASTER, ROOM, garage, relight } from './avlu-garaj.mjs'
import { MORE, WAY } from '../src/genis.ts'
import { widen } from './ev-genis.mjs'

export const SOURCE = 'assets/Dag-Evi.glb',
  TARGET = 'assets/Dag-Evi-2.glb'
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')

// All sizes are design centimetres: x right, y toward the road, z up. See docs/HARITA.md.
// The garden is first laid out around the house in its old size. scripts/ev-genis.mjs then widens
// the house by MORE on every side and takes each garden thing along with the side it belongs to.
// Walls, gates and paths are drawn for the wide plot right away.
const FRONT = 1620 + MORE,
  DEEPER = 1000, // how far the back garden reaches beyond its old fence
  BACK = -742 - DEEPER - MORE,
  LEFT = -1464 - MORE,
  RIGHT = 1844 + MORE,
  STORE = [1712, 804], // middle of the wood store before it grew
  TREES = 392 // how far the trees move toward the front wall
const PATH = [500 + WAY, 635 + WAY], // opening between the garden gate pillars, before the front door
  WALK = 511, // middle of the straight path behind the house
  SIDE = [1195 + MORE, 1138 + MORE], // the path beside the house runs along X, then along Y
  DRIVE = [-615 - MORE, -177 - MORE] // opening between the car gate pillars

// A low stone wall with the original fence on top: oak posts and two dark rails. Returns the
// middle of each stretch between posts.
function wall(s, axis, from, to, line) {
  const box = (material, along, across, z, tint, options) =>
    axis === 'x'
      ? s.box(material, along, [line - across, line + across], z, tint, options)
      : s.box(material, [line - across, line + across], along, z, tint, options)
  box('Kaba taş', [from, to], 11, [-54, 4], STONE)
  box('Sıva', [from, to], 14, [4, 9], CAP)
  for (const z of [28, 51]) box('Renk', [from, to], 2.5, [z, z + 6], STEEL)
  const count = Math.max(1, Math.round((to - from) / 185))
  for (let i = 1; i < count; i++) {
    const c = from + ((to - from) * i) / count
    box('Meşe', [c - 5.5, c + 5.5], 6, [9, 72], OAK)
  }
  return Array.from({ length: count }, (_, i) => from + ((to - from) * (i + 0.5)) / count)
}
function pillar(s, x, y, half, top) {
  s.box('Kaba taş', [x - half, x + half], [y - half, y + half], [-54, top], STONE)
  s.box('Sıva', [x - half - 4, x + half + 4], [y - half - 4, y + half + 4], [top, top + 7], CAP)
}
// One gate leaf: a steel frame with oak boards. It starts at its hinge and runs along ±x.
function leaf(way, length, top, middle, seam, origin) {
  const s = new Shape(),
    o = { origin }
  const span = (a, b) => (way > 0 ? [a, b] : [-b, -a])
  const bottom = -42,
    frame = 6
  s.box('Renk', span(0, frame), [-2.5, 2.5], [bottom, top], STEEL, o)
  s.box('Renk', span(length - frame, length), [-2.5, 2.5], [bottom, top], STEEL, o)
  for (const z of [bottom, ...middle, top - frame])
    s.box('Renk', span(frame, length - frame), [-2.5, 2.5], [z, z + frame], STEEL, o)
  const inner = length - 2 * frame,
    count = Math.round(inner / 11),
    pitch = inner / count
  for (let i = 0; i < count; i++) {
    const a = frame + i * pitch
    // Neighbouring boards differ slightly, as cut from different planks.
    const tone = 0.9 + 0.1 * (((i * 7) % 5) / 4)
    const tint = OAK.map((n) => n * tone)
    const board = [origin[0], origin[1] + i * 23, origin[2] - seam]
    s.box('Meşe', span(a + 0.7, a + pitch - 0.7), [-1.4, 1.4], [bottom + 4, top - 4], tint, {
      origin: board,
    })
  }
  // The handle stands clear on both sides.
  for (const y of [
    [2.5, 6.5],
    [-6.5, -2.5],
  ])
    s.box('Renk', span(length - 15, length - 12), y, [-2, 24], STEEL, o)
  return s
}

// The garden around the house in its old size, with the walls and paths of the wide plot.
export function garden(input) {
  assert.equal(sha(input), 'f14ac8295e8ac65ca28e466547c0e5c1448fb0474c1577e0db8fe819a220886c')
  const size = input.readUInt32LE(12),
    json = JSON.parse(input.toString('utf8', 20, 20 + size)),
    bin = Buffer.from(input.subarray(28 + size)),
    chunks = [bin]
  let total = bin.length
  const kinds = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array },
    width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
  // Element access that also covers interleaved data.
  const open = (index) => {
    const a = json.accessors[index],
      v = json.bufferViews[a.bufferView],
      Kind = kinds[a.componentType],
      n = width[a.type],
      bytes = Kind.BYTES_PER_ELEMENT,
      step = v.byteStride ?? n * bytes,
      from = (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
    const f = { 1: 'UInt8', 2: 'UInt16LE', 4: Kind === Float32Array ? 'FloatLE' : 'UInt32LE' }[bytes]
    return {
      a,
      get: (i) => Array.from({ length: n }, (_, k) => bin['read' + f](from + i * step + k * bytes)),
      set: (i, value) => value.forEach((q, k) => bin['write' + f](q, from + i * step + k * bytes)),
    }
  }
  const plan = ([x, y, z]) => [x * 100 + 470, z * 100 + 425, y * 100],
    world = ([x, y, z]) => [(x - 470) / 100, z / 100, (y - 425) / 100]

  const meshOf = (name) => json.meshes[json.nodes.find((n) => n.name === name).mesh]
  const partsOf = (mesh) =>
    Object.fromEntries(
      mesh.primitives.map((p) => {
        const position = open(p.attributes.POSITION),
          index = open(p.indices)
        const at = Array.from({ length: position.a.count }, (_, i) => plan(position.get(i)))
        const triangles = Array.from({ length: index.a.count / 3 }, (_, i) =>
          [0, 1, 2].map((k) => index.get(i * 3 + k)[0]),
        )
        return [json.materials[p.material].name, { p, position, index, at, triangles }]
      }),
    )
  const parts = partsOf(meshOf('Cephe ve giriş avlusu'))
  const inside = (part, [x0, y0, z0], [x1, y1, z1]) =>
    part.triangles.filter((t) =>
      t.every((i) => {
        const [x, y, z] = part.at[i]
        return x > x0 && x < x1 && y > y0 && y < y1 && z > z0 && z < z1
      }),
    )

  const remove = (part, triangles) => {
    const old = new Set(triangles)
    part.triangles = part.triangles.filter((t) => !old.has(t))
    part.triangles.flat().forEach((v, i) => part.index.set(i, [v]))
    part.index.a.count = part.triangles.length * 3
  }

  // 1. The old front fence stops over the path. Take out exactly its rails and posts.
  for (const [name, count] of [
    ['Renk', 252],
    ['Meşe', 84],
  ]) {
    const old = inside(parts[name], [-1, 1327, -50], [1481, 1342, 58])
    assert.equal(old.length, count, name + ' çit üçgenleri')
    remove(parts[name], old)
  }

  // Connected pieces near a place, as sets of points with their bounds.
  const pieces = (part, low, high) => {
    const found = inside(part, low, high),
      root = new Map(),
      find = (k) => {
        while (root.get(k) !== k) k = root.get(k)
        return k
      },
      key = (i) => part.at[i].map((v) => Math.round(v * 20)).join()
    for (const t of found) {
      const keys = t.map(key)
      for (const k of keys) if (!root.has(k)) root.set(k, k)
      for (const k of keys) root.set(find(k), find(keys[0]))
    }
    const out = new Map()
    for (const t of found) {
      const k = find(key(t[0]))
      if (!out.has(k)) out.set(k, { triangles: [], low: [1e9, 1e9, 1e9], high: [-1e9, -1e9, -1e9] })
      const piece = out.get(k)
      piece.triangles.push(t)
      for (const i of t)
        part.at[i].forEach((v, n) => {
          piece.low[n] = Math.min(piece.low[n], v)
          piece.high[n] = Math.max(piece.high[n], v)
        })
    }
    return [...out.values()]
  }
  const move = (part, triangles, to) => {
    for (const i of new Set(triangles.flat())) part.position.set(i, world(to(part.at[i])))
  }

  // The tree left of the drive makes room for the kitchen garden.
  for (const [name, count] of [
    ['Renk', 969],
    ['Meşe', 15],
  ]) {
    const tree = pieces(parts[name], [-1100, 930, -50], [-560, 1400, 340])
    assert.equal(tree.length, count, name + ' ağaç parçaları')
    remove(
      parts[name],
      tree.flatMap((piece) => piece.triangles),
    )
  }

  // 2. The wood store turns a quarter, so its open side faces the house, and stands back
  // against the right wall. It grows toward the front wall. Its old logs make room for new ones.
  const hut = [
      [1318, 703, -50],
      [1665, 905, 190],
    ],
    logs = pieces(parts.Meşe, ...hut).filter(({ low }) => Math.abs(low[1] - 781) < 0.1)
  assert.equal(logs.length, 144, 'eski odunlar')
  remove(
    parts.Meşe,
    logs.flatMap((piece) => piece.triangles),
  )
  let turned = 0
  for (const name of ['Meşe', 'Avlu yolu', 'Kiremit']) {
    const part = parts[name],
      found = inside(part, ...hut),
      grow = enlarge(part, found, open(part.p.attributes.TEXCOORD_0))
    turned += found.length
    move(part, found, (p) => {
      const [x, y, z] = grow(p)
      return [STORE[0] - (y - 804), STORE[1] + (x - 1491), z]
    })
  }
  assert.equal(turned, 1984 + 820 + 2010, 'odunluk üçgenleri')

  // 3. The three trees right of the entrance move to the front wall with the flowers at
  // their feet. The bushes along the house reach between the branches and stay.
  let grown = 0
  const near = [
    [820, 880, -50],
    [1660, 1320, 320],
  ]
  for (const [name, belongs] of [
    ['Meşe', ({ low }) => low[1] > 940],
    ['Renk', ({ low, high }) => low[2] >= 40 || (low[1] + high[1]) / 2 > 1040],
  ])
    for (const piece of pieces(parts[name], ...near)) {
      if (!belongs(piece) || (piece.low[1] + piece.high[1]) / 2 < 900) continue
      grown++
      move(parts[name], piece.triangles, ([x, y, z]) => [x, y + TREES, z])
    }
  assert.equal(grown, 45 + 2907, 'ağaç parçaları')

  // 3b. The back garden grows away from the house. Its trees go with the shrubs at their feet,
  // the hedge, the old fence and the lamps along the path. The bench moves back. The old sauna
  // makes room for a larger one, the old fire place for the one in the far corner.
  const garden = partsOf(meshOf('Arka bahçe')),
    middle = (piece, k) => (piece.low[k] + piece.high[k]) / 2,
    behind = [
      [-1300, -1300, -60],
      [2100, 120, 560],
    ],
    back = ([x, y, z]) => [x, y - DEEPER, z],
    trianglesOf = (list) => list.flatMap((piece) => piece.triangles)
  for (const [name, near, count] of [
    ['Meşe', -300, 150],
    ['Renk', -220, 11052],
  ]) {
    const old = pieces(parts[name], ...behind).filter((piece) => middle(piece, 1) < near)
    assert.equal(old.length, count, name + ' arka bahçe parçaları')
    remove(parts[name], trianglesOf(old))
  }
  // The ten old stones of the path wander. Each one moves to the middle line.
  const stones = [512, 475.5, 457.5, 467.5, 500.5, 539.5, 564.5, 563.5, 536.5, 496.5],
    stoneAt = (k) => {
      const from = -223 - k * 45
      return [
        [388, from - 41, -50],
        [634, from + 2, -40],
      ]
    }
  for (const [k, x] of stones.entries())
    move(parts['Avlu yolu'], inside(parts['Avlu yolu'], ...stoneAt(k)), (p) => [
      p[0] + WALK - x,
      p[1],
      p[2],
    ])
  const cleared = {}
  for (const [name, part] of Object.entries(garden)) {
    const found = pieces(part, ...behind),
      // The black post at the corner of the old sauna stands a little apart.
      hut = found.filter(({ low, high }) => high[1] > -310 && high[0] < -300),
      // The first hot tub goes too, with its steps, its paving and its fire.
      tub = found.filter(
        (piece) =>
          piece.low[0] > -370 && piece.high[0] < 20 && piece.low[1] > -595 && piece.high[1] < -240,
      ),
      bench = found.filter(({ low, high }) => low[0] > 390 && high[0] < 610 && low[1] < -620),
      // Paving, stones, flames, chairs and cushions of the old fire place.
      hearth = found.filter(({ low, high }) => low[0] > 1120 && low[1] < -340 && high[1] < -330),
      // The old pavilion with its table, the counter and the fireplace at the corner of the house.
      arbour = found.filter(
        ({ low, high }) => low[0] > 940 && high[0] < 1840 && low[1] > -320 && high[1] < 110,
      ),
      groups = [hut, tub, bench, hearth, arbour].map((group) => group.length)
    if (groups.some(Boolean)) cleared[name] = groups
    move(part, trianglesOf(bench), back)
    remove(part, trianglesOf([...hut, ...tub, ...hearth, ...arbour]))
  }
  assert.deepEqual(
    cleared,
    {
      Renk: [36, 5, 0, 11, 136],
      Meşe: [30, 73, 3, 60, 43],
      'Avlu yolu': [0, 1, 0, 1, 1],
      Karo: [1, 0, 0, 0, 1],
      Alev: [0, 1, 0, 0, 1],
      Keten: [0, 0, 0, 8, 14],
      'Kaba taş': [0, 0, 0, 17, 2],
      Taş: [0, 0, 0, 0, 1],
      Kiremit: [0, 0, 0, 0, 57],
    },
    'eski sauna, havuz, bank, ateş yeri ve çardak',
  )
  // Materials that only the cleared things used go with them.
  const yard = meshOf('Arka bahçe'),
    empty = Object.values(garden).filter((part) => !part.triangles.length)
  yard.primitives = yard.primitives.filter((p) => !empty.some((part) => part.p === p))
  for (const { position } of [
    ...['Renk', 'Meşe', 'Avlu yolu', 'Kiremit'].map((name) => parts[name]),
    garden.Meşe,
  ]) {
    const all = Array.from({ length: position.a.count }, (_, i) => position.get(i))
    for (const [edge, f] of [
      ['min', Math.min],
      ['max', Math.max],
    ])
      position.a[edge] = [0, 1, 2].map((k) => all.reduce((m, v) => f(m, v[k]), all[0][k]))
  }

  // 4. The lawn keeps soft shade where trees and store stood. Swap it with their new places.
  const lawn = parts['Çim'],
    lawnColour = open(lawn.p.attributes.COLOR_0),
    turf = (x, y) =>
      lawn.at.findIndex((v) => Math.hypot(v[0] - x, v[1] - y) < 1.5 && Math.abs(v[2] - GROUND) < 0.01)
  for (const x of [1185, 1520]) {
    const [old, fresh] = [turf(x, 1075), turf(x, 1487.5)],
      [a, b] = [lawnColour.get(old), lawnColour.get(fresh)]
    lawnColour.set(old, b)
    lawnColour.set(fresh, a)
  }
  for (const y of [662.5, 868.75]) lawnColour.set(turf(1520, y), lawnColour.get(turf(1185, y)))
  lawnColour.set(turf(-825, 1075), lawnColour.get(turf(-825, 1281)))
  // Behind the house the shade of the trees, the hedge and the old sauna goes.
  for (const [x, y, green] of [
    ...[-825, -490, -155, 180, 515, 850, 1185, 1520, 1855].map((x, k) => [
      x,
      -781,
      199 + ((k * 5) % 7),
    ]),
    ...[-490, -155, 1520, 1855].flatMap((x) => [-987, -1194].map((y) => [x, y, 203])),
    ...[-825, -490, 1520, 1855].map((x) => [x, -575, 199]),
    ...[-825, -490, 1520, 1855].map((x) => [x, -369, 197]),
    [-155, -575, 199],
    [-155, -369, 197],
    [-825, -162, 197],
    [-490, -162, 186],
    // The shade below the old path and the old fire place.
    [515, -575, 197],
    [515, -369, 195],
    [1185, -575, 197],
    [1185, -369, 195],
    // The shade of the old pavilion.
    [1520, -162, 186],
    [1520, 44, 186],
    [1185, 44, 175],
  ]) {
    const at = turf(x, y),
      old = lawnColour.get(at)
    lawnColour.set(at, [
      ...old.slice(0, 3).map((v) => Math.min(255, Math.round((v * green) / old[1]))),
      old[3],
    ])
  }
  // The colour of the grass at a place. `meadow` also holds the new grass behind the house.
  const meadow = lawn.triangles
    .map((t) => t.map((i) => [lawn.at[i], lawnColour.get(i)]))
    .filter((t) => t.every(([p]) => Math.abs(p[2] - GROUND) < 0.01))
  const lawnAt = (x, y) => {
    for (const t of meadow) {
      const [a, b, c] = t.map(([p]) => p),
        area = (p, q, w, v) => (q[0] - p[0]) * (v - p[1]) - (w - p[0]) * (q[1] - p[1]),
        whole = area(a, b, c[0], c[1])
      if (Math.abs(whole) < 1) continue
      const k = [area(b, c, x, y), area(c, a, x, y), area(a, b, x, y)].map((v) => v / whole)
      if (k.some((v) => v < -1e-6)) continue
      return [0, 1, 2].map((n) => t.reduce((sum, [, v], i) => sum + v[n] * k[i], 0))
    }
    throw new Error('Çim bulunamadı ' + [x, y])
  }

  const s = new Shape()
  // 5. The path, its lamps and the drive carry on to the new gates and just past them.
  const brighten = (name, low, high, k) => {
    const colour = open(parts[name].p.attributes.COLOR_0)
    for (const i of new Set(inside(parts[name], low, high).flat()))
      colour.set(
        i,
        colour.get(i).map((v, n) => (n < 3 ? Math.min(255, Math.round(v * k)) : v)),
      )
  }
  // `shift` moves along y or is a function. `slide` moves the picture on a moved stone.
  const copy = (name, low, high, shift, slide = Number.isFinite(shift) ? shift : 0) => {
    const part = parts[name],
      out = s.part(name),
      uv = open(part.p.attributes.TEXCOORD_0),
      colour = open(part.p.attributes.COLOR_0),
      map = new Map()
    const found = inside(part, low, high)
    assert(found.length, name + ' kopyası boş')
    for (const t of found)
      for (const i of t) {
        if (!map.has(i)) {
          map.set(i, out.p.length / 3)
          const [x, y, z] = part.at[i],
            [u, v] = uv.get(i)
          out.p.push(...(shift instanceof Function ? shift([x, y, z]) : [x, y + shift, z]))
          out.t.push(u, v + (name === 'Avlu yolu' ? slide * SCALE[name] : 0))
          out.c.push(...colour.get(i))
        }
        out.i.push(map.get(i))
      }
  }
  // The old ones move into this line in scripts/ev-merdiven.mjs.
  const along =
    (d) =>
    ([x, y, z]) => [x + WAY, y + d, z]
  copy('Avlu yolu', [500, 1068, -50], [635, 1334, -40], along(270 + MORE), 270 + MORE)
  copy('Avlu yolu', [500, 1068, -50], [635, 1244, -40], along(540 + MORE), 540 + MORE)
  copy('Renk', [466, 1075, -50], [672, 1222, 14], along(270 + MORE))
  // Behind the house the stones run straight on to the bench. The last old one lay in its shade.
  brighten('Avlu yolu', [428, -668, -50], [566, -624, -40], 1.8)
  for (let k = 10; k < 32; k++) {
    const n = k % 10,
      shift = -450 * Math.floor(k / 10) - MORE
    copy('Avlu yolu', ...stoneAt(n), ([x, y, z]) => [x + WALK - stones[n], y + shift, z], shift)
  }
  // Side paths leave it on one line: to the sauna on the left and to the fire on the right.
  for (const [first, count, from, way, pitch] of [
    [-1, 28, 384, -1, 48.1],
    [0, 14, 588, 1, 50.2],
  ])
    for (let k = first; k < first + count; k++) {
      const n = (k + 10) % 10
      copy('Avlu yolu', ...stoneAt(n), ([x, y, z]) => [
        from + way * (k * pitch - (y + 223 + n * 45)),
        PIT[1] - MORE + (x - stones[n]) * 0.8,
        z,
      ])
    }
  // A path from the passage beside the barbecue along the house, then to the one at the front.
  for (let k = 0; k < 28; k++) {
    const n = (k + 3) % 10
    copy('Avlu yolu', ...stoneAt(n), ([x, y, z]) => [
      SIDE[0] + (x - stones[n]) * 0.76,
      127 - MORE + k * 46.55 + (y + 223 + n * 45),
      z,
    ])
  }
  for (let k = 0; k < 19; k++) {
    const n = (k + 6) % 10
    copy('Avlu yolu', ...stoneAt(n), ([x, y, z]) => [
      SIDE[0] - 55 - k * 47.55 + (y + 223 + n * 45),
      SIDE[1] + (x - stones[n]) * 0.68,
      z,
    ])
  }
  s.box('Avlu yolu', DRIVE, [1457.5 + MORE, 1880 + MORE], [-49, -46], [175, 170, 170], { fade: 1 })

  // 6. Grass beyond the old edge, in the colours of that edge. It is widened with the old lawn.
  const grass = new Shape()
  const edge = new Map()
  lawn.at.forEach(([x, y, z], i) => {
    // The rim shares these points with its darker side faces. Take the top face.
    const key = Math.round(x),
      colour = lawnColour.get(i).slice(0, 3)
    if (y > 1899 && Math.abs(z - GROUND) < 0.01 && !(edge.get(key)?.[0] >= colour[0]))
      edge.set(key, colour)
  })
  const xs = [...edge.keys()].sort((a, b) => a - b)
  assert.equal(xs.length, 17)
  for (let i = 1; i < xs.length; i++)
    grass.face(
      'Çim',
      [
        [xs[i - 1], 3400, GROUND],
        [xs[i], 3400, GROUND],
        [xs[i], 1900, GROUND],
        [xs[i - 1], 1900, GROUND],
      ],
      ([x, y]) => [x * SCALE.Çim, y * SCALE.Çim],
      ([x]) => edge.get(x),
    )

  // The same behind the house.
  const rear = new Map()
  lawn.at.forEach(([x, y, z], i) => {
    const key = Math.round(x),
      colour = lawnColour.get(i).slice(0, 3)
    if (y < -1399 && Math.abs(z - GROUND) < 0.01 && !(rear.get(key)?.[0] >= colour[0]))
      rear.set(key, colour)
  })
  const rows = [-1400, -1570, -1710, -1960, -2400],
    turfAt = ([x, y]) => {
      const tone = y === rows[0] ? 1 : 0.985 + 0.015 * Math.sin(x + y)
      return rear.get(x).map((v) => Math.round(v * tone))
    }
  for (let j = 1; j < rows.length; j++)
    for (let i = 1; i < xs.length; i++) {
      const corners = [
        [xs[i - 1], rows[j - 1], GROUND],
        [xs[i], rows[j - 1], GROUND],
        [xs[i], rows[j], GROUND],
        [xs[i - 1], rows[j], GROUND],
      ]
      grass.face('Çim', corners, ([x, y]) => [x * SCALE.Çim, y * SCALE.Çim], turfAt)
      for (const t of [
        [0, 1, 2],
        [0, 2, 3],
      ])
        meadow.push(t.map((k) => [corners[k], turfAt(corners[k])]))
    }

  // 7. The wall: right of the garden gate, between the gates, then left past the garage, back
  // along both sides and across behind the garden.
  const small = 20,
    large = 24
  // Every second stretch has a lamp in both faces of its stone, except inside behind the wood
  // store and the serender. Every pillar carries a lantern.
  const lamps = new Shape()
  for (const [axis, from, to, line, way, first] of [
    ['x', PATH[1] + 2 * small, RIGHT - 17, FRONT, -1, 1],
    ['x', DRIVE[1] + 2 * large, PATH[0] - 2 * small, FRONT, -1, 1],
    ['x', LEFT + 17, DRIVE[0] - 2 * large, FRONT, -1, 1],
    ['y', BACK + 17, FRONT - 17, LEFT, 1, 0],
    ['y', BACK + 17, FRONT - 17, RIGHT, -1, 0],
    ['x', LEFT + 17, RIGHT - 17, BACK, 1, 0],
  ])
    wall(s, axis, from, to, line).forEach((at, i) => {
      const hidden =
        (line === RIGHT && at > STORE[1] + MORE - 300 && at < STORE[1] + MORE + 180 + LONGER) ||
        (line === LEFT && Math.abs(at - SERENDER[1] - MORE) < 180) ||
        (line === FRONT && Math.abs(at - SERENDER[0] + MORE) < 150)
      if (i % 2 !== first) return
      if (!hidden) wallLamp(lamps, axis, at, line, way)
      wallLamp(lamps, axis, at, line, -way)
    })
  for (const [x, y, half, top, size] of [
    ...[LEFT, RIGHT].flatMap((x) => [BACK, FRONT].map((y) => [x, y, 17, 80, 0.95])),
    ...[PATH[0] - small, PATH[1] + small].map((x) => [x, FRONT, small, 108, 1.1]),
    ...[DRIVE[0] - large, DRIVE[1] + large].map((x) => [x, FRONT, large, 132, 1.3]),
  ]) {
    pillar(s, x, y, half, top)
    lantern(lamps, [x, y], top + 7, size)
  }
  // 8. Garden things. Flowers are small copies of a bush from under the trees.
  const bush = pieces(parts.Renk, ...near).filter(
    ({ low, high }) => low[2] < 40 && high[1] < 1180 && low[1] > 1040 && low[0] > 1400,
  )
  assert(bush.length > 60)
  const colourOf = open(parts.Renk.p.attributes.COLOR_0)
  const bloom = ([x, y, z], wide, tall, petal, spin = 0) => {
    const out = things.part('Renk'),
      [cos, sin] = [Math.cos(spin) * wide, Math.sin(spin) * wide],
      map = new Map()
    for (const { triangles } of bush) {
      // Blossoms are the only pale pieces. They take the new colour, leaves get a little sun.
      const flower = triangles.flat().some((i) => colourOf.get(i)[2] > 30)
      for (const t of triangles) {
        for (const i of t) {
          if (!map.has(i)) {
            map.set(i, out.p.length / 3)
            const v = parts.Renk.at[i],
              c = colourOf.get(i)
            const [dx, dy] = [v[0] - 1482, v[1] - 1108]
            out.p.push(x + dx * cos - dy * sin, y + dx * sin + dy * cos, z + (v[2] + 44) * tall)
            out.t.push(0, 0)
            const tint = flower ? petal.map((v) => (v * c[1]) / 200) : c.map((v) => v * 1.7)
            out.c.push(...[0, 1, 2].map((k) => Math.min(255, Math.round(tint[k]))), 255)
          }
          out.i.push(map.get(i))
        }
      }
    }
  }
  // A patch of the same grass that fades from shade into the lawn around it.
  const shade = ([x, y], [rx, ry], depth, square = false) => {
    const out = things.part('Çim'),
      first = out.p.length / 3,
      rings = 5,
      around = 28
    for (let a = 0; a <= rings; a++)
      for (let b = 0; b < around; b++) {
        const t = a / rings,
          angle = (b / around) * 2 * Math.PI,
          [c, d] = [Math.cos(angle), Math.sin(angle)],
          q = square ? t / (c ** 4 + d ** 4) ** 0.25 : t,
          px = Math.min(RIGHT - MORE - 8, x + q * rx * c),
          py = Math.min(FRONT - MORE - 8, y + q * ry * d),
          soft = t * t * (3 - 2 * t)
        out.p.push(px, py, GROUND + 0.35)
        out.t.push(px * SCALE.Çim, py * SCALE.Çim)
        out.c.push(...lawnAt(px, py).map((v) => Math.round(v * (1 - depth * (1 - soft)))), 255)
        if (!a) continue
        const [k, m] = [first + a * around + b, first + a * around + ((b + 1) % around)]
        out.i.push(k, m, k - around, m, m - around, k - around)
      }
  }
  const things = new Shape()
  shade([STORE[0], STORE[1] + LONGER / 2], [150, 205 + LONGER / 2], 0.55, true)
  for (const x of [1007, 1175, 1482]) shade([x, 1097 + TREES], [95, 95], 0.4)
  const goods = furnish(bloom, shade)
  // The kitchen garden and its store, left of the garage.
  const beds = bostan(shade),
    store = serender(shade)
  for (const [name, { p, t, c, i }] of goods.parts) {
    const out = things.part(name),
      from = out.p.length / 3
    for (const v of p) out.p.push(v)
    for (const v of t) out.t.push(v)
    for (const v of c) out.c.push(v)
    for (const v of i) out.i.push(v + from)
  }

  const add = (data, target) => {
    const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength)
    const pad = Buffer.alloc((4 - (bytes.length % 4)) % 4)
    json.bufferViews.push({ buffer: 0, byteOffset: total, byteLength: bytes.length, target })
    chunks.push(bytes, pad)
    total += bytes.length + pad.length
    return json.bufferViews.length - 1
  }
  const accessor = (data, type, target, extra = {}) =>
    json.accessors.push({
      bufferView: add(data, target),
      componentType: +Object.keys(kinds).find((k) => kinds[k] === data.constructor),
      count: data.length / width[type],
      type,
      ...extra,
    }) - 1
  const node = (name, shape, origin) => {
    const primitives = [...shape.parts].map(([material, { p, t, c, i, n }]) => {
      const points = []
      for (let k = 0; k < p.length; k += 3)
        points.push(
          ...(origin ? [p[k] / 100, p[k + 2] / 100, p[k + 1] / 100] : world(p.slice(k, k + 3))),
        )
      const position = new Float32Array(points),
        count = position.length / 3,
        range = (f) =>
          [0, 1, 2].map((k) => {
            let m = position[k]
            for (let n = k; n < position.length; n += 3) m = f(m, position[n])
            return m
          })
      return {
        attributes: {
          POSITION: accessor(position, 'VEC3', 34962, { min: range(Math.min), max: range(Math.max) }),
          TEXCOORD_0: accessor(new Float32Array(t), 'VEC2', 34962),
          COLOR_0: accessor(new Uint8Array(c), 'VEC4', 34962, { normalized: true }),
          // Steps too small to see, and the file packs better.
          ...(n && {
            NORMAL: accessor(
              Float32Array.from(
                n,
                (_, k) => Math.round(n[k - (k % 3) + [0, 2, 1][k % 3]] * 4096) / 4096,
              ),
              'VEC3',
              34962,
            ),
          }),
        },
        indices: accessor(count > 65535 ? new Uint32Array(i) : new Uint16Array(i), 'SCALAR', 34963),
        material: json.materials.findIndex((m) => m.name === material),
        mode: 4,
      }
    })
    assert(primitives.every((p) => p.material >= 0))
    json.meshes.push({ name, primitives })
    json.nodes.push({
      name,
      mesh: json.meshes.length - 1,
      ...(origin && { translation: world(origin) }),
    })
    json.scenes[0].nodes.push(json.nodes.length - 1)
  }
  node('Bahçe duvarı ve yollar', s)
  node('Bahçe çimi', grass)
  node('Bahçe eşyaları', things)
  node('Bahçe odunları', firewood())
  node('Duvar lambaları', lamps)
  for (const [name, plants] of Object.entries(beds)) node(name, plants)
  node('Serender', store)
  // The new sauna, square to the house, with its wood and the grass around it.
  const { house: cabin, goods: fittings, lawn: ground, tub, extras, doors } = sauna(lawnAt)
  node('Sauna', cabin)
  node('Sauna eşyaları', fittings)
  node('Sauna çevresi', ground)
  node('Sıcak havuz', tub)
  node('Sıcak havuz eşyaları', extras)
  node('Odun kırma yeri', chopping(lawnAt))
  // The fire place with its lounge.
  const hearth = firePlace(lawnAt)
  node('Ateş çukuru', hearth.place)
  node('Ateş çukuru eşyaları', hearth.goods)
  node('Ateş çukuru çevresi', hearth.lawn)
  // The pavilion with its kitchen and the dining corner.
  const arbour = pavilion(lawnAt)
  node('Çardak', arbour.house)
  node('Çardak eşyaları', arbour.goods)
  node('Çardak çevresi', arbour.lawn)
  for (const [name, part, origin] of doors) node(name, part, origin)
  // 9. Gate leaves are nodes of their own, with the hinge as origin. src/gates.ts turns them.
  // The oak picture is 139 cm long. Its edge hides under the bottom or the middle rail.
  const hinge = (name, way, x, length, top, middle, seam) => {
    const origin = [x, FRONT, 0]
    node(name, leaf(way, length, top, middle, seam, origin), origin)
  }
  hinge('kapi-bahce', 1, PATH[0] + 2, 130, 71, [], -40)
  hinge('kapi-arac-sol', 1, DRIVE[0] + 2, 216, 118, [36], 39)
  hinge('kapi-arac-sag', -1, DRIVE[1] - 2, 216, 118, [36], 39)

  // 10. The garage. Floor, steps, ceiling, beams and door posts stay and get the new light.
  // Walls without windows, lamps, shutter, workshop, wash corner and car are new.
  const old = meshOf('Garaj ve atölye'),
    shop = partsOf(old),
    house = partsOf(meshOf('Zemin | Yapı'))
  const plaster = shop['Sıva'],
    plasterColour = open(plaster.p.attributes.COLOR_0)
  // Plan coordinates mirror the model, so the winding runs the other way here.
  const normalOf = (part, t) => {
    const [a, b, c] = t.map((i) => part.at[i])
    return cross(minus(c, a), minus(b, a))
  }
  // The old fireplace left its shade on the corner of the house. The clean wall next to it lends
  // its colours. The barbecue throws a softer shade of its own.
  for (const [name, face, count] of [
    ['Sıva', -8, 606],
    ['Kaba taş', 0, 52],
  ]) {
    const part = house[name],
      colour = open(part.p.attributes.COLOR_0),
      faces = new Map(part.triangles.flatMap((t) => t.map((i) => [i, unit(normalOf(part, t))]))),
      rear = [],
      side = [],
      worn = []
    for (const [i, n] of faces) {
      const [x, y, z] = part.at[i]
      if (z > 330) continue
      if (n[1] < -0.9 && y < 15) {
        if (x > 905 && x < 930 && Math.abs(y - face) < 0.5) rear.push([z, colour.get(i)])
        if (x > 935) worn.push([i, rear, 0.3 * Math.exp((x - 1000) / 14)])
      }
      if (n[0] > 0.9 && x > 999) {
        if (y > 140 && y < 170) side.push([z, colour.get(i)])
        if (y < 110) worn.push([i, side, 0.4 * Math.exp(Math.min(0, 58 - y) / 16)])
      }
    }
    for (const [i, clean, shade] of worn) {
      const z = part.at[i][2],
        near = Math.min(...clean.map(([h]) => Math.abs(h - z))),
        same = clean.filter(([h]) => Math.abs(h - z) < near + 0.1),
        k = 1 - shade * Math.max(0, Math.min(1, (165 - z) / 55)),
        old = colour.get(i)
      colour.set(
        i,
        old.map((v, n) =>
          n < 3
            ? Math.max(v, Math.round((k * same.reduce((sum, [, c]) => sum + c[n], 0)) / same.length))
            : v,
        ),
      )
    }
    assert.equal(worn.length, count, 'şöminenin gölgesi, ' + name)
  }
  // Colours of the old outer wall faces, without the shaded edges of their windows.
  const outer = (axis, at, [a0, a1], [z0, z1]) => {
    const seen = new Set(),
      other = 1 - axis
    for (const t of plaster.triangles) {
      if (t.some((i) => Math.abs(plaster.at[i][axis] - at) > 0.2)) continue
      for (const i of t) {
        const p = plaster.at[i]
        if (p[other] < a0 || p[other] > a1 || p[2] < z0 || p[2] > z1) seen.add(i)
      }
    }
    const points = [...seen].map((i) => [plaster.at[i][other], plaster.at[i][2], plasterColour.get(i)])
    assert(points.length > 30, 'dış duvar renkleri')
    return (p) => {
      const near = points
        .map(([a, z, c]) => [Math.hypot(a - p[other], z - p[2]), c])
        .sort((a, b) => a[0] - b[0])
        .slice(0, 6)
      if (near[0][0] < 0.5) return near[0][1].slice(0, 3)
      const all = near.reduce((s, [d]) => s + 1 / d ** 2, 0)
      return [0, 1, 2].map((k) => near.reduce((s, [d, c]) => s + c[k] / d ** 2, 0) / all)
    }
  }
  // The old sauna and its post left their shade on the rear wall. Both sides of it are clean.
  const oldRear = outer(1, 53, [-456, -170], [65, 205]),
    shaded = [-612, -356],
    clear = (p) => {
      const t = (p[0] - shaded[0]) / (shaded[1] - shaded[0])
      if (t < 0 || t > 1 || p[2] > 245) return oldRear(p)
      const [a, b] = shaded.map((x) => oldRear([x, p[1], p[2]]))
      return a.map((v, k) => v + (b[k] - v) * t)
    }
  const built = garage({
    left: outer(0, -615, [238, 533], [24, 212]),
    rear: clear,
    front: outer(1, 855, [-300, 0], [44, 198]),
  })
  const board = shop['Meşe'],
    sill = new Set(inside(board, [-193.5, 839, 57.5], [-21.5, 860, 63]))
  board.triangles = board.triangles.filter(
    (t) =>
      !sill.has(t) &&
      (t.every((i) => board.at[i][2] > 261.9) || t.every((i) => board.at[i][1] > 837.9)),
  )
  assert.equal(board.triangles.length, 9616 + 8 * 156 + 696 + 580 + 356, 'garaj ahşabı')
  // The floor around the car is cut three times finer, so the shadow below it has an edge.
  const tiles = shop.Karo,
    uv = open(tiles.p.attributes.TEXCOORD_0),
    tilesUv = new Map(tiles.triangles.flat().map((i) => [i, uv.get(i)])),
    around = new Set(inside(tiles, [-508, 236, -45], [-252, 762, -43]))
  assert(around.size > 1000, 'garaj zemini')
  tiles.triangles = tiles.triangles.filter((t) => !around.has(t))
  // Points without a triangle repeat a used one, so they pack to almost nothing.
  for (const part of Object.values(shop)) {
    const stays = part === board || part === shop.Karo,
      used = new Set(stays ? part.triangles.flat() : []),
      first = [...used][0] ?? 0
    for (const { get, set, a } of ['POSITION', 'TEXCOORD_0', 'COLOR_0'].map((k) =>
      open(part.p.attributes[k]),
    )) {
      const blank = get(first).map((v) => (stays ? v : 0))
      for (let i = 0; i < a.count; i++) if (!used.has(i)) set(i, blank)
      if (a.min) {
        a.min = blank.map((_, k) =>
          [...used].reduce((m, i) => Math.min(m, get(i)[k]), stays ? Infinity : 0),
        )
        a.max = blank.map((_, k) =>
          [...used].reduce((m, i) => Math.max(m, get(i)[k]), stays ? -Infinity : 0),
        )
      }
    }
    const order = stays ? part.triangles.flat() : []
    for (let i = 0; i < part.index.a.count; i++) part.index.set(i, [order[i] ?? 0])
    if (stays) part.index.a.count = order.length
  }
  old.primitives = old.primitives.filter((p) => p === board.p || p === shop.Karo.p)
  const light = (part, tint, belongs) => {
    const normals = new Map(),
      colour = open(part.p.attributes.COLOR_0)
    for (const t of part.triangles) {
      const n = normalOf(part, t)
      for (const i of t) normals.set(i, plus(normals.get(i) ?? [0, 0, 0], n))
    }
    let count = 0
    for (const [i, sum] of normals) {
      const p = part.at[i],
        n = unit(sum),
        front = plus(p, n, 3)
      if (!belongs(p, n) || front.some((v, k) => v < ROOM[0][k] - 1 || v > ROOM[1][k] + (k ? 1 : 6)))
        continue
      colour.set(i, relight(built.light, p, n, tint(p)))
      count++
    }
    return count
  }
  const indoors = (p) => p[1] > 58 && p[1] < 838.5
  light(shop.Karo, () => KEPT.floor, indoors)
  light(
    board,
    ([, y, z]) => (z > 283.5 ? KEPT.ceiling : z > 261 && y < 836 ? KEPT.beam : KEPT.post),
    indoors,
  )
  assert(
    light(
      house['Sıva'],
      () => PLASTER,
      (p, n) => Math.abs(p[0] + 8) < 0.1 && n[0] < -0.9 && indoors(p),
    ) > 500,
  )
  assert(
    light(
      house['Kaba taş'],
      () => KEPT.stone,
      (p, n) => Math.abs(p[0]) < 0.1 && n[0] < -0.9 && indoors(p),
    ) > 100,
  )
  const layout = new Shape(),
    fine = layout.part('Karo'),
    placed = new Map()
  for (const t of around) {
    const corner = t.map((i) => [...tiles.at[i], ...tilesUv.get(i)]),
      spot = (a, b) => {
        const v = corner[0].map((c, k) => c + ((corner[1][k] - c) * a + (corner[2][k] - c) * b) / 3),
          key = v.map((c) => c.toFixed(2)).join()
        if (!placed.has(key)) {
          placed.set(key, fine.p.length / 3)
          fine.p.push(...v.slice(0, 3))
          fine.t.push(...v.slice(3))
          fine.c.push(...relight(built.light, v.slice(0, 3), [0, 0, 1], KEPT.floor), 255)
        }
        return placed.get(key)
      }
    for (let a = 0; a < 3; a++)
      for (let b = 0; a + b < 3; b++) {
        fine.i.push(spot(a, b), spot(a + 1, b), spot(a, b + 1))
        if (a + b < 2) fine.i.push(spot(a + 1, b), spot(a + 1, b + 1), spot(a, b + 1))
      }
  }
  for (const kit of [built.room, built.goods])
    for (const [name, { p, t, c, i }] of kit.parts) {
      const out = layout.part(name),
        from = out.p.length / 3
      for (const v of p) out.p.push(v)
      for (const v of t) out.t.push(v)
      for (const v of c) out.c.push(v)
      for (const v of i) out.i.push(v + from)
    }
  node('Garaj düzeni', layout)
  node('BMW 218i Gran Coupe', built.car)
  node('garaj-kepenk', built.shutter, HANG)

  json.buffers[0].byteLength = total
  let text = Buffer.from(JSON.stringify(json))
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)])
  const head = Buffer.alloc(20),
    mid = Buffer.alloc(8)
  head.write('glTF')
  head.writeUInt32LE(2, 4)
  head.writeUInt32LE(28 + text.length + total, 8)
  head.writeUInt32LE(text.length, 12)
  head.write('JSON', 16)
  mid.writeUInt32LE(total, 0)
  mid.write('BIN\0', 4)
  return Buffer.concat([head, text, mid, ...chunks])
}

export const build = (input) => widen(garden(input))

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = build(readFileSync(SOURCE))
  writeFileSync(process.argv[2] ?? TARGET, out)
  const digest = sha(out)
  console.log(process.argv[2] ?? TARGET, out.length, 'bayt', digest, `ev-${digest.slice(0, 16)}.bin`)
}
