// Builds assets/Dag-Evi-2.glb from the original model: the longer front garden, its wall,
// both gates and the turned wood store. The original file is only read. Everything that is
// not named here keeps its bytes. Run: npm run model. Then update world.lock.json by hand.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

export const SOURCE = 'assets/Dag-Evi.glb',
  TARGET = 'assets/Dag-Evi-2.glb'
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')

// All sizes are design centimetres: x right, y toward the road, z up. See docs/HARITA.md.
const GROUND = -49,
  FRONT = 1620,
  BACK = -742,
  LEFT = -964,
  RIGHT = 1844
const PATH = [500, 635], // opening between the garden gate pillars
  DRIVE = [-615, -177] // opening between the car gate pillars

// Texture repeats per centimetre, as measured on the original surfaces.
const SCALE = { Meşe: 0.00719, 'Kaba taş': 0.00532, 'Avlu yolu': 0.003056, Çim: 1 / 298, Sıva: 0.004 }
const OAK = [152, 88, 38],
  RAIL = [44, 15, 5],
  STONE = [142, 130, 120],
  CAP = [112, 102, 92],
  STEEL = [9, 9, 10]
// Baked daylight by face direction, taken from the original fence posts.
const LIGHT = { '+x': 0.73, '-x': 0.8, '+y': 0.84, '-y': 0.74, '+z': 1, '-z': 0.14 }

class Shape {
  parts = new Map()
  part(material) {
    if (!this.parts.has(material)) this.parts.set(material, { p: [], t: [], c: [], i: [] })
    return this.parts.get(material)
  }
  // Corners run around the face. Rows split it so the shade near the ground can fade.
  face(material, corners, uv, colour) {
    const { p, t, c, i } = this.part(material),
      n = p.length / 3
    corners.forEach((v, k) => {
      p.push(...v)
      t.push(...uv(v))
      c.push(...colour(v), 255)
      if (k > 1) i.push(n, n + k, n + k - 1)
    })
  }
  box(
    material,
    [x0, x1],
    [y0, y1],
    [z0, z1],
    tint,
    { grain = 'z', fade = 70, origin = [0, 0, 0] } = {},
  ) {
    const s = SCALE[material] ?? 0.005,
      at = (v) => v.map((n, k) => n + origin[k])
    const shade = (dir) => (v) => {
      const h = Math.min(1, Math.max(0, (v[2] + origin[2] - GROUND) / fade))
      const k = LIGHT[dir] * (dir === '+z' ? 1 : 0.52 + 0.48 * h ** 0.7)
      return tint.map((n) => Math.round(n * k))
    }
    // The grain of the oak texture runs along u. Stone starts at the foot of the wall, so the
    // edge of its picture stays out of sight.
    const uv = (dir) => (v) => {
      const [x, y, height] = at(v),
        z = material === 'Kaba taş' ? height + 54 : height
      const flat = dir[1] === 'z' ? [x, y] : [dir[1] === 'x' ? y : x, -z]
      if (material !== 'Meşe') return [flat[0] * s, flat[1] * s]
      const long = { x, y, z: -z }[grain],
        side = grain === 'z' ? (dir[1] === 'x' ? y : x) : dir[1] === 'z' ? (grain === 'x' ? y : x) : -z
      return [long * s, side * s]
    }
    const rows = [z0]
    for (const step of [8, 22, 45]) if (z0 < 0 && z0 + step < z1 - 4) rows.push(z0 + step)
    rows.push(z1)
    for (let r = 1; r < rows.length; r++) {
      const a = rows[r - 1],
        b = rows[r]
      const side = (dir, p, q) =>
        this.face(
          material,
          [
            [...p, a],
            [...q, a],
            [...q, b],
            [...p, b],
          ],
          uv(dir),
          shade(dir),
        )
      side('+y', [x0, y1], [x1, y1])
      side('+x', [x1, y1], [x1, y0])
      side('-y', [x1, y0], [x0, y0])
      side('-x', [x0, y0], [x0, y1])
    }
    const lid = (z, order) => order.map(([x, y]) => [x, y, z])
    const ring = [
      [x0, y1],
      [x1, y1],
      [x1, y0],
      [x0, y0],
    ]
    this.face(material, lid(z1, ring), uv('+z'), shade('+z'))
    this.face(material, lid(z0, ring.toReversed()), uv('-z'), shade('-z'))
  }
}

// A low stone wall with the original fence on top: oak posts and two dark rails.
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

export function build(input) {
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

  const yard = json.meshes[json.nodes.find((n) => n.name === 'Cephe ve giriş avlusu').mesh]
  const parts = Object.fromEntries(
    yard.primitives.map((p) => {
      const position = open(p.attributes.POSITION),
        index = open(p.indices)
      const at = Array.from({ length: position.a.count }, (_, i) => plan(position.get(i)))
      const triangles = Array.from({ length: index.a.count / 3 }, (_, i) =>
        [0, 1, 2].map((k) => index.get(i * 3 + k)[0]),
      )
      return [json.materials[p.material].name, { p, position, index, at, triangles }]
    }),
  )
  const inside = (part, [x0, y0, z0], [x1, y1, z1]) =>
    part.triangles.filter((t) =>
      t.every((i) => {
        const [x, y, z] = part.at[i]
        return x > x0 && x < x1 && y > y0 && y < y1 && z > z0 && z < z1
      }),
    )

  // 1. The old front fence stops over the path. Take out exactly its rails and posts.
  for (const [name, count] of [
    ['Renk', 252],
    ['Meşe', 84],
  ]) {
    const part = parts[name],
      old = new Set(inside(part, [-1, 1327, -50], [1481, 1342, 58]))
    assert.equal(old.size, count, name + ' çit üçgenleri')
    part.triangles = part.triangles.filter((t) => !old.has(t))
    part.triangles.flat().forEach((v, i) => part.index.set(i, [v]))
    part.index.a.count = part.triangles.length * 3
  }

  // 2. The wood store turns a quarter about its own centre. Its open side faces the house.
  let turned = 0
  for (const name of ['Meşe', 'Avlu yolu', 'Kiremit']) {
    const part = parts[name],
      found = inside(part, [1318, 703, -50], [1665, 905, 190])
    turned += found.length
    for (const i of new Set(found.flat())) {
      const [x, y, z] = part.at[i]
      part.position.set(i, world([1491 - (y - 804), 804 + (x - 1491), z]))
    }
    const all = Array.from({ length: part.at.length }, (_, i) => part.position.get(i))
    part.position.a.min = [0, 1, 2].map((k) => all.reduce((m, v) => Math.min(m, v[k]), Infinity))
    part.position.a.max = [0, 1, 2].map((k) => all.reduce((m, v) => Math.max(m, v[k]), -Infinity))
  }
  assert.equal(turned, 8092 + 820 + 2010, 'odunluk üçgenleri')

  const s = new Shape()
  // 3. The path, its lamps and the drive carry on to the new gates and just past them.
  const copy = (name, low, high, shift) => {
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
          out.p.push(x, y + shift, z)
          out.t.push(u, v + (name === 'Avlu yolu' ? shift * SCALE[name] : 0))
          out.c.push(...colour.get(i))
        }
        out.i.push(map.get(i))
      }
  }
  copy('Avlu yolu', [500, 1068, -50], [635, 1334, -40], 270)
  copy('Avlu yolu', [500, 1068, -50], [635, 1244, -40], 540)
  copy('Renk', [466, 1075, -50], [672, 1222, 14], 270)
  s.box('Avlu yolu', DRIVE, [1457.5, 1880], [-49, -46], [175, 170, 170], { fade: 1 })

  // 4. Grass beyond the old edge, in the colours of that edge.
  const lawn = parts['Çim'],
    lawnColour = open(lawn.p.attributes.COLOR_0)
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
    s.face(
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

  // 5. The wall: right of the garden gate, between the gates, then left past the garage and
  // back along both sides to the rear fence.
  const small = 20,
    large = 24
  wall(s, 'x', PATH[1] + 2 * small, RIGHT - 17, FRONT)
  wall(s, 'x', DRIVE[1] + 2 * large, PATH[0] - 2 * small, FRONT)
  wall(s, 'x', LEFT + 17, DRIVE[0] - 2 * large, FRONT)
  for (const x of [LEFT, RIGHT]) {
    wall(s, 'y', BACK + 17, FRONT - 17, x)
    for (const y of [BACK, FRONT]) pillar(s, x, y, 17, 80)
  }
  for (const x of [PATH[0] - small, PATH[1] + small]) pillar(s, x, FRONT, small, 108)
  for (const x of [DRIVE[0] - large, DRIVE[1] + large]) pillar(s, x, FRONT, large, 132)
  // The rear fence keeps its own look and reaches both corner pillars.
  for (const [a, b, posts] of [
    [LEFT + 17, -740, [-852]],
    [1480, RIGHT - 17, [1480, 1655]],
  ]) {
    for (const z of [-26, 7, 40]) s.box('Meşe', [a, b], [-748, -741], [z, z + 7], RAIL, { grain: 'x' })
    for (const x of posts) s.box('Meşe', [x, x + 11], [-748, -735], [-49, 57], OAK)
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
    const primitives = [...shape.parts].map(([material, { p, t, c, i }]) => {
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
  // 6. Gate leaves are nodes of their own, with the hinge as origin. src/gates.ts turns them.
  // The oak picture is 139 cm long. Its edge hides under the bottom or the middle rail.
  const hinge = (name, way, x, length, top, middle, seam) => {
    const origin = [x, FRONT, 0]
    node(name, leaf(way, length, top, middle, seam, origin), origin)
  }
  hinge('kapi-bahce', 1, PATH[0] + 2, 130, 71, [], -40)
  hinge('kapi-arac-sol', 1, DRIVE[0] + 2, 216, 118, [36], 39)
  hinge('kapi-arac-sag', -1, DRIVE[1] - 2, 216, 118, [36], 39)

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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = build(readFileSync(SOURCE))
  writeFileSync(process.argv[2] ?? TARGET, out)
  const digest = sha(out)
  console.log(process.argv[2] ?? TARGET, out.length, 'bayt', digest, `ev-${digest.slice(0, 16)}.bin`)
}
