import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { open as openHouse } from '../scripts/ev-glb.mjs'
import { SOURCE, build } from '../scripts/araba.mjs'
import { WIDE } from '../src/araba.ts'
import { F44 } from '../src/araclar.ts'
import { BEAM, LINES, ROOM, RUN } from '../src/araba-model.ts'

const given = Object.keys(SOURCE).map((file) => readFileSync(file)),
  ours = readFileSync('assets/F44.glb'),
  { doors, height, outline, radius, track, wheelbase } = F44

// Reads any GLB the plain way, packed numbers and steps between points included.
const KIND = {
    5122: [Int16Array, 32767],
    5123: [Uint16Array, 65535],
    5125: [Uint32Array, 1],
    5126: [Float32Array, 1],
  },
  WIDE_TYPE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
function read(glb) {
  const long = glb.readUInt32LE(12),
    json = JSON.parse(glb.toString('utf8', 20, 20 + long)),
    from = glb.byteOffset + 28 + long,
    data = (k) => {
      const { bufferView, componentType, type, count, byteOffset = 0, normalized } = json.accessors[k],
        view = json.bufferViews[bufferView],
        [Kind, top] = KIND[componentType],
        wide = WIDE_TYPE[type],
        bytes = Kind.BYTES_PER_ELEMENT,
        step = view.byteStride ?? wide * bytes,
        at = from + (view.byteOffset ?? 0) + byteOffset,
        raw = new Kind(glb.buffer.slice(at, at + step * (count - 1) + wide * bytes)),
        out = new Float64Array(count * wide)
      for (let v = 0; v < count; v++)
        for (let a = 0; a < wide; a++)
          out[v * wide + a] = raw[(v * step) / bytes + a] / (normalized ? top : 1)
      return out
    }
  return {
    json,
    images: json.images.map(({ bufferView }) => {
      const { byteOffset = 0, byteLength } = json.bufferViews[bufferView]
      return Buffer.from(glb.buffer, from + byteOffset, byteLength)
    }),
    meshes: json.meshes.map(({ primitives }) =>
      primitives.map(({ attributes: { POSITION, NORMAL }, indices, material }) => ({
        material,
        p: data(POSITION),
        n: data(NORMAL),
        i: data(indices),
      })),
    ),
  }
}
// Every part of a model in its place, doors swung open by `swing`. A part belongs to the named node
// above it.
function laid({ json, meshes }, from, swing = 0) {
  const found = [],
    lay = (k, above, owner) => {
      const {
          name,
          translation = [0, 0, 0],
          rotation = [0, 0, 0, 1],
          scale = [1, 1, 1],
        } = json.nodes[k],
        own = name.endsWith(' yüzeyi') ? owner : name,
        turn = new Quaternion(...rotation)
      if (name.startsWith('Door_') && own === name)
        turn.setFromAxisAngle(new Vector3(0, 1, 0), (name[6] === 'L' ? -1 : 1) * swing)
      const place = new Matrix4()
        .compose(new Vector3(...translation), turn, new Vector3(...scale))
        .premultiply(above)
      for (const { material, p, i } of meshes[json.nodes[k].mesh] ?? []) {
        const points = []
        for (let a = 0; a < p.length; a += 3)
          points.push(new Vector3(p[a], p[a + 1], p[a + 2]).applyMatrix4(place).toArray())
        found.push({ name: own, material: json.materials[material].name, points, i })
      }
      for (const n of json.nodes[k].children ?? []) lay(n, place, own)
    }
  lay(
    json.nodes.findIndex((n) => n.name === from),
    new Matrix4(),
    from,
  )
  return found
}
const size = (parts, k) =>
  parts.reduce(
    (r, { points }) => points.reduce(([a, b], v) => [Math.min(a, v[k]), Math.max(b, v[k])], r),
    [Infinity, -Infinity],
  )

test('Araba verilen modelden üretilir, verilen dosya değişmeden durur', () => {
  Object.values(SOURCE).forEach((sha, k) =>
    assert.equal(createHash('sha256').update(given[k]).digest('hex'), sha),
  )
  assert(build(given).equals(ours), 'npm run araba başka bayt üretiyor')
})

const whole = read(given[0]),
  car = read(ours),
  before = laid(whole, 'F44'),
  after = laid(car, 'F44')

test('Kapılar kapalıyken araba verilen modelin aynısıdır', () => {
  for (const k of [0, 1, 2]) {
    const [was, is] = [size(before, k), size(after, k)]
    was.forEach((v, j) => assert(Math.abs(v - is[j]) < 1e-3, ['xyz'[k], was, is].join(' ')))
  }
  const [low, high] = size(after, 2)
  assert(high - low > 4.5 && high - low < 4.56, 'boyu ' + (high - low))
  // Every material of the given car is there with the same numbers and pictures.
  assert.deepEqual(
    car.json.materials.map((m) => m.name),
    whole.json.materials.map((m) => m.name),
  )
  whole.images.forEach((bytes, k) => assert(bytes.equals(car.images[k]), 'resim ' + k))
  // Its points too. Only the strips where the doors are cut out may have new ones.
  const grid = new Set(),
    cell = (m, v, dx = 0, dy = 0, dz = 0) =>
      m +
      Math.floor(v[0] * 1000 + dx) +
      ',' +
      Math.floor(v[1] * 1000 + dy) +
      ',' +
      Math.floor(v[2] * 1000 + dz)
  for (const { material, points } of after) for (const v of points) grid.add(cell(material, v))
  let all = 0,
    lost = 0
  for (const { material, points } of before)
    for (let k = 0; k < points.length; k += 3) {
      all++
      const v = points[k]
      let found = false
      for (let n = 0; n < 8 && !found; n++)
        found = grid.has(cell(material, v, n & 1 ? 0.5 : -0.5, n & 2 ? 0.5 : -0.5, n & 4 ? 0.5 : -0.5))
      if (found) continue
      lost++
      assert(
        Math.abs(v[0]) > 0.55 && v[1] > 0.1 && v[1] < 1.42 && v[2] > -1.5 && v[2] < 1.2,
        material + ' kapılardan uzakta değişmiş ' + v,
      )
    }
  assert(lost < all * 0.02, `${lost} / ${all} nokta yok`)
})

test('Sürüşün ölçüleri modelin tekerlekleri, kapıları ve çatısıyla aynı', () => {
  const at = (name) => car.json.nodes.find((n) => n.name === name).translation
  for (const [name, side, ahead] of [
    ['Steer_FL', 1, 1],
    ['Steer_FR', -1, 1],
    ['Wheel_RL', 1, -1],
    ['Wheel_RR', -1, -1],
  ]) {
    const [x, y, z] = at(name)
    assert(Math.abs(x - (side * track) / 2) < 0.02, name + ' iz ' + x)
    assert(Math.abs(y - radius) < 0.01, name + ' yarıçap ' + y)
    assert(Math.abs(z - (ahead * wheelbase) / 2) < 0.005, name + ' dingil ' + z)
  }
  assert(Math.abs(size(after, 1)[1] * 100 - height) < 8, 'yükseklik ' + size(after, 1)[1])
  for (const { node, hinge, long, side } of doors) {
    const [x, , z] = at(node)
    assert(Math.abs(x - hinge[0]) < 1e-4 && Math.abs(z - hinge[1]) < 1e-4, node + ' menteşe')
    const own = after.filter((q) => q.name === node),
      [back, front] = size(own, 2)
    assert(
      hinge[1] - back > long - 0.06 && hinge[1] - back < long + 0.12,
      node + ' boyu ' + (hinge[1] - back),
    )
    assert(front - hinge[1] < 0.2, node + ' menteşenin önü ' + front)
    assert(
      size(own, 0).every((v) => v * side > 0.6),
      node + ' öbür yana taşıyor',
    )
  }
  // The line used for collisions runs around the body. Only the mirrors stand out.
  const body = after.filter((q) => !/Door_F/.test(q.name)),
    [low, high] = size(body, 2)
  assert(Math.abs(Math.max(...outline.map((o) => o[1])) - high) < 0.06, 'burun ' + high)
  assert(Math.abs(Math.min(...outline.map((o) => o[1])) - low) < 0.06, 'kuyruk ' + low)
  assert(Math.abs(Math.max(...outline.map((o) => o[0])) - size(body, 0)[1]) < 0.04)
})

test('Açık kapı dışarı döner, gövdeye girmez ve içeri yol açar', () => {
  const wide = laid(car, 'F44', WIDE)
  for (const { node, side, hinge } of doors) {
    const own = wide.filter((q) => q.name === node),
      reach = Math.max(...size(own, 0).map((v) => v * side))
    assert(reach > 1.6 && reach < 2.1, node + ' ucu ' + reach)
    // Nothing of the open door is left where one climbs in.
    for (const { points } of own)
      for (const [x, y, z] of points)
        assert(
          x * side > 0.72 || z > hinge[1] - 0.3,
          [node, 'kapı boşluğunda', x.toFixed(2), y.toFixed(2), z.toFixed(2)].join(' '),
        )
  }
})

test('Kesilen kapılar görünür ters yüzey bırakmaz', () => {
  // Square centimetres whose front looks against their own directions. The given model has a few too.
  const wrong = ({ json, meshes }) => {
      let area = 0
      for (const { name, mesh, scale = [1] } of json.nodes)
        for (const { p, n, i } of (!name.startsWith('Far') && meshes[mesh]) || [])
          for (let f = 0; f < i.length; f += 3) {
            const [a, b, c] = [i[f], i[f + 1], i[f + 2]].map((v) => new Vector3().fromArray(p, v * 3)),
              way = new Vector3()
            for (const v of [i[f], i[f + 1], i[f + 2]]) way.add(new Vector3().fromArray(n, v * 3))
            const cross = b.sub(a).cross(c.sub(a))
            if (cross.dot(way) < 0) area += (cross.length() / 2) * scale[0] ** 2 * 1e4
          }
      return area
    },
    [was, is] = [wrong(whole), wrong(car)]
  assert(is < was + 8, `${was.toFixed(1)} iken ${is.toFixed(1)} cm²`)
})

test('Uzaktaki sade araba aynı yerde ve aynı boydadır', () => {
  const far = laid(car, 'Far'),
    count = (parts) => parts.reduce((s, { i }) => s + i.length / 3, 0)
  for (const k of [0, 1, 2])
    size(far, k).forEach((v, j) => assert(Math.abs(v - size(after, k)[j]) < 0.02, 'xyz'[k] + v))
  assert(count(far) < count(after) / 8, count(far) + ' / ' + count(after))
})

test('Yansımaların oda ve floresan ölçüsü modeldeki garajla aynı', () => {
  const goods = openHouse(readFileSync('assets/Dag-Evi-2.glb')).nodes.find(
    (n) => n.name === 'Garaj düzeni',
  )
  // Plan centimetres to metres in the scene.
  const x = (v) => (v - 470) / 100,
    z = (v) => (v - 425) / 100,
    near = (a, b, why) => assert(Math.abs(a - b) < 0.03, why + ' ' + [a, b])
  const [low, high] = ROOM
  near(low[0], x(-697), 'sol duvar')
  near(high[0], x(-108), 'sağ duvar')
  near(low[2], z(175), 'arka duvar')
  near(high[2], z(938), 'ön duvar')
  near(low[1], -0.44, 'zemin')
  near(high[1], 2.84, 'tavan')
  // The diffusers of the lights are the brightest thing below the ceiling.
  const { p, c } = goods.parts.get('Renk') ?? {},
    lit = []
  for (let i = 0; i < p.length / 3; i++)
    if (p[i * 3 + 2] > 255 && p[i * 3 + 2] < 263 && c[i * 4] > 230 && c[i * 4 + 2] > 240)
      lit.push([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])
  assert(lit.length > 50, 'floresan bulunamadı ' + lit.length)
  const span = (points, k) => [
    Math.min(...points.map((v) => v[k])),
    Math.max(...points.map((v) => v[k])),
  ]
  for (const line of LINES) {
    const own = lit.filter((q) => Math.abs(x(q[0]) - line) < 0.05)
    assert(own.length > 10, 'floresan yok ' + line)
    const [from, to] = span(own, 1)
    near(z(from), RUN[0], 'çizginin arkası')
    near(z(to), RUN[1], 'çizginin önü')
    near(span(own, 2)[0] / 100, BEAM, 'çizginin yüksekliği')
  }
  assert(lit.every((q) => LINES.some((line) => Math.abs(x(q[0]) - line) < 0.05)))
})
