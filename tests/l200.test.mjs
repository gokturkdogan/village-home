// The L200: made again from the given file it is the same bytes, its size is that of the given car, no
// triangle is lit from behind, and how it drives fits its wheels and doors.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Quaternion, Vector3 } from 'three'
import {
  HINGES,
  INCH,
  LEAN,
  MIDDLE,
  RADIUS,
  SOURCE,
  TARGET,
  TRACK,
  WHEELBASE,
  build,
} from '../scripts/l200.mjs'
import { WIDE } from '../src/araba.ts'
import { L200 as kind } from '../src/araclar.ts'
import { PANEL, PLACES, SHEET } from '../src/l200-yazi.ts'
import { count, laid, read, size } from './arac-oku.mjs'

const given = readFileSync(SOURCE.file),
  ours = readFileSync(TARGET),
  car = read(ours),
  after = laid(car, 'Full'),
  at = (name) => car.json.nodes.find((n) => n.name === name).translation,
  // The aerial is as thin as a wire.
  solid = after.map((q) => ({
    ...q,
    points: q.points.filter(([x, y]) => y < 1.83 || Math.abs(x) > 0.05),
  }))

test('L200 verilen modelden üretilir, verilen dosya değişmeden durur', async () => {
  assert.equal(createHash('sha256').update(given).digest('hex'), SOURCE.sha256)
  const { bytes, full } = await build(given)
  assert(bytes.equals(ours), 'npm run l200 başka bayt üretiyor')
  // A quarter of the given triangles run against their own directions. Ours do not.
  let wrong = 0,
    all = 0
  for (const { p, n, i } of full)
    for (let f = 0; f < i.length; f += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => [0, 1, 2].map((q) => p[i[f + k] * 3 + q])),
        [u, w] = [b, c].map((q) => q.map((v, k) => v - a[k])),
        way = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
        lit = way.reduce(
          (s, v, k) => s + v * (n[i[f] * 3 + k] + n[i[f + 1] * 3 + k] + n[i[f + 2] * 3 + k]),
          0,
        )
      all += Math.hypot(...way)
      if (lit < 0) wrong += Math.hypot(...way)
    }
  assert(wrong < all * 0.002, `yüzeyin ${((wrong / all) * 100).toFixed(2)} yüzdesi ters`)
})
test('L200 verilen arabanın boyundadır, hiçbir parçası eksik değildir', () => {
  const long = given.readUInt32LE(12),
    json = JSON.parse(given.toString('utf8', 20, 20 + long)),
    ends = [0, 1, 2].map(() => [Infinity, -Infinity]),
    // Its nodes only turn by quarters, so the corners of every box tell where it ends.
    walk = (k, above) => {
      const { matrix, translation, rotation, scale, mesh, children = [] } = json.nodes[k],
        own = matrix
          ? new Matrix4().fromArray(matrix)
          : new Matrix4().compose(
              new Vector3(...(translation ?? [0, 0, 0])),
              new Quaternion(...(rotation ?? [0, 0, 0, 1])),
              new Vector3(...(scale ?? [1, 1, 1])),
            )
      own.premultiply(above)
      for (const { attributes } of json.meshes[mesh]?.primitives ?? []) {
        const { min, max } = json.accessors[attributes.POSITION]
        for (const corner of [min, max])
          new Vector3(...corner)
            .applyMatrix4(own)
            .toArray()
            .forEach((v, a) => {
              ends[a][0] = Math.min(ends[a][0], v * INCH)
              ends[a][1] = Math.max(ends[a][1], v * INCH)
            })
      }
      for (const n of children) walk(n, own)
    }
  for (const k of json.scenes[0].nodes) walk(k, new Matrix4())
  for (const [k, off] of [
    [0, 0],
    [2, MIDDLE],
  ])
    size(after, k).forEach((v, j) =>
      assert(Math.abs(ends[k][j] - off - v) < 0.002, ['xyz'[k], ends[k][j] - off, v].join(' ')),
    )
  const names = car.json.materials.map((m) => m.name)
  assert.equal(new Set(names).size, names.length, 'aynı adlı malzeme')
  for (const name of names)
    assert(
      after.some((q) => q.material === name),
      name + ' hiçbir yerde yok',
    )
})
test('L200 sürüş ölçüleri tekerlekleri, kapıları ve çatısıyla aynı', () => {
  assert.deepEqual([kind.wheelbase, kind.track, kind.radius], [WHEELBASE, TRACK, RADIUS])
  for (const [tag, side, ahead] of [
    ['FL', 1, 1],
    ['FR', -1, 1],
    ['RL', 1, -1],
    ['RR', -1, -1],
  ]) {
    const wheel = after.filter((q) => q.name === 'Wheel_' + tag),
      tyre = wheel.filter((q) => q.material === 'Tyre'),
      middle = [0, 1, 2].map((k) => size(tyre, k).reduce((a, b) => a + b) / 2)
    // The front wheels stand a centimetre farther apart than the rear ones.
    assert(Math.abs(middle[0] - (side * TRACK) / 2) < 0.01, tag + ' iz ' + middle)
    assert(Math.abs(middle[1] - RADIUS) < 0.002, tag + ' yükseklik ' + middle)
    assert(Math.abs(middle[2] - (ahead * WHEELBASE) / 2) < 0.002, tag + ' dingil ' + middle)
    assert(Math.abs(size(wheel, 1)[0]) < 0.004, tag + ' yere değmiyor ' + size(wheel, 1)[0])
    for (const material of ['Silver', 'Gloss', 'Chrome'])
      assert(
        wheel.some((q) => q.material === material),
        tag + ' jantı eksik: ' + material,
      )
    assert(
      after.some((q) => q.name === 'Brake_' + tag && q.material === 'Caliper'),
      tag + ' freni yok',
    )
  }
  assert(Math.abs(size(solid, 1)[1] * 100 - kind.height) < 2, 'yükseklik ' + size(solid, 1)[1])
  for (const { node, hinge, long, side, eye } of kind.doors) {
    const [x, , z] = at(node),
      own = after.filter((q) => q.name === node),
      [back, front] = size(own, 2)
    assert.deepEqual([Math.abs(hinge[0]), hinge[1]], HINGES[node[5]])
    assert(Math.abs(x - hinge[0]) < 1e-6 && Math.abs(z - hinge[1]) < 1e-6, [node, x, z].join(' '))
    assert(Math.abs(hinge[1] - back - long) < 0.05, node + ' boyu ' + (hinge[1] - back))
    assert(front - hinge[1] < 0.04, node + ' menteşesinin önünde ' + front)
    assert(size(own, 0).every((v) => v * side > 0.6))
    // Each takes its skin, frame, handle, lining and glass along, the front ones their mirrors too.
    const has = new Set(own.map((q) => q.material))
    for (const want of [
      'Paint',
      'Plastic',
      'Chrome',
      'Dash',
      'Glass',
      ...(node[5] === 'F' ? ['Mirror'] : []),
    ])
      assert(has.has(want), node + ' üzerinde ' + want + ' yok')
    assert(eye[0] * side > 0.3 && eye[2] < hinge[1] && eye[2] > back - 0.35, node + ' koltuğu ' + eye)
    // The roof inside is at 1.76.
    assert(eye[1] > 1.35 && eye[1] < 1.5, node + ' göz yüksekliği')
  }
  const body = solid.filter((q) => !/Door_F/.test(q.name)),
    [low, high] = size(body, 2),
    [sides, aheads] = [0, 1].map((k) => kind.outline.map((o) => o[k])),
    { half, middle: mid, side } = kind.box
  assert(Math.abs(Math.max(...aheads) - high) < 0.01, 'burun ' + high)
  assert(Math.abs(Math.min(...aheads) - low) < 0.01, 'kuyruk ' + low)
  assert(Math.abs(kind.ends[0] - high) < 0.01 && Math.abs(kind.ends[1] - low) < 0.01, 'uçlar')
  assert(Math.abs(mid + half - high) < 0.01 && Math.abs(mid - half - low) < 0.01, 'kutu')
  assert(Math.abs(side - Math.max(...sides)) < 0.01 && Math.abs(side - size(body, 0)[1]) < 0.01, 'en')
})
test('L200 kapıları dışarı döner ve içeri yol açar, direksiyonu kendi ortasındadır', () => {
  const wide = laid(car, 'Full', WIDE)
  for (const { node, side, hinge, long } of kind.doors) {
    const own = wide.filter((q) => q.name === node),
      reach = Math.max(...size(own, 0).map((v) => v * side))
    assert(reach > 1.4 && reach < 2.1, node + ' ucu ' + reach)
    for (const { points } of own)
      for (const [x, y, z] of points)
        assert(
          x * side > 0.6 || z > hinge[1] - 0.35 * long,
          [node, 'kapı boşluğunda', x.toFixed(2), y.toFixed(2), z.toFixed(2)].join(' '),
        )
  }
  // Seen along its column the rim is round and as flat as it can be.
  const rim = after.filter((q) => q.name === 'Steering_Wheel'),
    [x, y, z] = at('Steering_Wheel')
  for (const [k, v] of [x, y, z].entries()) {
    const [a, b] = size(rim, k)
    assert(Math.abs((a + b) / 2 - v) < 0.02, 'direksiyon ' + 'xyz'[k] + ' ' + [a, b, v])
  }
  const { rotation } = car.json.nodes.find((n) => n.name === 'Steering_Wheel')
  assert(Math.abs(2 * Math.asin(rotation[0]) - LEAN) < 1e-6, 'direksiyonun eğimi')
  assert(Math.abs(x - kind.doors[0].eye[0]) < 0.01, 'sürücü direksiyonun karşısında değil')
})
// Every flat picture of a material: its triangles, and how its points run on the picture.
const pictures = (material, [wide, high]) =>
  after
    .filter((q) => q.material === material)
    .flatMap(({ name, points, t, i }) =>
      Array.from({ length: i.length / 3 }, (_, f) => {
        const [a, b, c] = [0, 1, 2].map((k) => i[f * 3 + k]),
          [u, v, way] = [new Vector3(), new Vector3(), new Vector3()],
          at = (q) => [t[q * 2] * wide, t[q * 2 + 1] * high],
          [[ax, ay], [bx, by], [cx, cy]] = [a, b, c].map(at),
          area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay),
          [ab, ac] = [b, c].map((q) => new Vector3(...points[q]).sub(new Vector3(...points[a])))
        // One point of the picture to the right, and one down, in metres.
        u.addScaledVector(ab, (cy - ay) / area).addScaledVector(ac, -(by - ay) / area)
        v.addScaledVector(ac, (bx - ax) / area).addScaledVector(ab, -(cx - ax) / area)
        way.crossVectors(ab, ac).normalize()
        return {
          name,
          spot: [(ax + bx + cx) / 3, (ay + by + cy) / 3],
          points: [a, b, c].map((q) => points[q]),
          area: Math.abs(area),
          u,
          v,
          way,
        }
      }),
    )
test('L200 göstergeleri, ekranı ve kliması sürücüye düz ve bozulmadan görünür', () => {
  const all = pictures('Gauges', [PANEL.wide, PANEL.high]),
    within = ([x, y], [left, top, wide, high]) =>
      x > left && x < left + wide && y > top && y < top + high,
    eye = new Vector3(...kind.doors[0].eye)
  let seen = 0
  for (const name of ['dials', 'screen', 'climate']) {
    const own = all.filter(({ spot }) => within(spot, PANEL[name]))
    assert(own.length, name + ' yok')
    seen += own.length
    for (const { name: node, points, way } of own) {
      assert.equal(node, 'Coachwork')
      assert(way.dot(eye.clone().sub(new Vector3(...points[0]))) > 0, name + ' sürücüye bakmıyor')
    }
    // Small triangles at round corners are as crooked as the packing makes them, so size counts.
    const [u, v] = ['u', 'v'].map((k) =>
      own.reduce((s, q) => s.addScaledVector(q[k], q.area), new Vector3()),
    )
    // To the right on the picture is to the right of the driver, and a circle stays a circle.
    assert(-u.x > 0.98 * u.length() && v.y < 0, name + ' yan duruyor')
    assert(Math.abs(u.length() / v.length() - 1) < 0.03, name + ' oranı ' + u.length() / v.length())
    assert(Math.abs(u.dot(v)) < 0.01 * u.length() * v.length(), name + ' eğri')
  }
  assert.equal(seen, all.length, 'resmin boş yerini gösteren yüzey')
  const [left, right] = size(
    all.filter(({ spot }) => within(spot, PANEL.dials)),
    0,
  )
  assert(left < eye.x && right > eye.x, 'göstergeler direksiyonun arkasında değil')
})
test('L200 düğmelerinin yazıları ters değil, hepsi kabinin içinde', () => {
  const all = pictures('Labels', SHEET),
    used = new Set()
  for (const {
    spot: [x, y],
    points,
    u,
    v,
    way,
  } of all) {
    const name = Object.keys(PLACES).find((name) => {
      const [left, top, wide, high] = PLACES[name]
      return x > left && x < left + wide && y > top && y < top + high
    })
    assert(name, 'yazısız yüzey ' + points[0])
    used.add(name)
    // Mirrored writing would turn the other way round than its surface.
    assert(u.clone().cross(v).dot(way) < 0, name + ' ters')
    assert(Math.abs(u.length() / v.length() - 1) < 0.1, name + ' oranı ' + u.length() / v.length())
  }
  assert.deepEqual(
    Object.keys(PLACES).filter((name) => !used.has(name)),
    [],
    'kullanılmayan yazı',
  )
  // Nothing that was drawn for the cabin comes out of it.
  const cabin = after.filter(
      ({ name, material }) =>
        /^(Coachwork|Shifter|Handbrake)$/.test(name) &&
        ['Labels', 'Thread', 'Belt', 'Buckle', 'Suede', 'Satin', 'Brushed', 'Dome'].includes(material),
    ),
    [aside, up, ahead] = [0, 1, 2].map((k) => size(cabin, k))
  assert(aside[0] > -0.84 && aside[1] < 0.84, 'en ' + aside)
  assert(up[0] > 0.55 && up[1] < 1.77, 'yükseklik ' + up)
  assert(ahead[0] > -1.3 && ahead[1] < 1.05, 'boy ' + ahead)
})
test('L200 vites kolu ve el freni iki koltuğun arasında, kendi yerinden döner', () => {
  for (const [name, tall] of [
    ['Shifter', [0.9, 1.15]],
    ['Handbrake', [0.85, 1.0]],
  ]) {
    const own = after.filter((q) => q.name === name),
      [x, y, z] = at(name),
      top = size(own, 1)[1]
    assert(own.length, name + ' yok')
    assert(Math.abs(x) < 0.1, name + ' yeri ' + x)
    assert(top > tall[0] && top < tall[1], name + ' boyu ' + top)
    assert(y < top && z > size(own, 2)[0] - 0.02, name + ' ekseni ' + [y, z])
    const [left, right] = size(own, 0)
    assert(left > -0.12 && right < 0.14, name + ' koltuğa giriyor ' + [left, right])
  }
})
test('L200 sade hâlleri aynı yerde ve aynı boydadır', () => {
  const full = count(after)
  assert(full > 5e5 && full < 7e5, 'üçgen ' + full)
  for (const [name, off, part] of [
    ['Mid', 0.01, 4],
    ['Far', 0.06, 10],
  ]) {
    const plain = laid(car, name)
    // The wire of the aerial may go from afar.
    for (const k of [0, 2])
      size(plain, k).forEach((v, j) =>
        assert(Math.abs(v - size(after, k)[j]) < off, [name, 'xyz'[k], v, size(after, k)[j]].join(' ')),
      )
    assert(count(plain) < full / part, name + ' ' + count(plain) + ' / ' + full)
  }
})
