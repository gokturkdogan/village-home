// The Raptor: made again from the given file it is the same bytes, its size is that of the given car,
// the spare wheels are gone, and how it drives fits its wheels and doors.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HINGES, RADIUS, SOURCE, TARGET, TRACK, WHEELBASE, build } from '../scripts/raptor.mjs'
import { WIDE } from '../src/araba.ts'
import { RAPTOR as kind } from '../src/araclar.ts'
import { count, laid, read, size } from './arac-oku.mjs'

const given = readFileSync(SOURCE.file),
  ours = readFileSync(TARGET),
  car = read(ours),
  after = laid(car, 'Full'),
  at = (name) => car.json.nodes.find((n) => n.name === name).translation,
  // The aerial is as thin as a wire.
  solid = after.map((q) => ({
    ...q,
    points: q.points.filter(([x, y]) => y < 2.05 || Math.abs(x) < 0.8),
  }))

test('Raptor verilen modelden üretilir, verilen dosya değişmeden durur', async () => {
  assert.equal(createHash('sha256').update(given).digest('hex'), SOURCE.sha256)
  const { bytes } = await build(given)
  assert(bytes.equals(ours), 'npm run raptor başka bayt üretiyor')
})
test('Raptor verilen arabanın boyundadır', () => {
  // The given car in its own axes: every part of it stands where it stood, without a scale.
  const long = given.readUInt32LE(12),
    json = JSON.parse(given.toString('utf8', 20, 20 + long)),
    box = (name) => {
      const { mesh } = json.nodes.find((n) => n.name === name),
        ends = json.meshes[mesh].primitives.map((p) => json.accessors[p.attributes.POSITION])
      return [0, 1, 2]
        .map((k) => Math.max(...ends.map((a) => a.max[k])) - Math.min(...ends.map((a) => a.min[k])))
        .sort((a, b) => a - b)
    },
    // The painted body, all of it in one mesh of the given file.
    was = box('Object_8'),
    is = [0, 1, 2].map((k) => {
      const [a, b] = size(
        after.filter((q) => q.name === 'Coachwork' && q.material === 'Paint'),
        k,
      )
      return b - a
    })
  // Bumper, bonnet and tailgate add to its length, nothing adds to its width.
  assert(Math.abs(Math.min(...is.filter((v) => v > 2)) - was[1]) < 0.02, `en ${is} / ${was}`)
  assert(size(after, 2)[1] - size(after, 2)[0] > 6.1 && size(after, 2)[1] - size(after, 2)[0] < 6.13)
  assert(Math.abs(size(after, 0)[1] - size(after, 0)[0] - 2.46) < 0.01, 'aynalarla en')
})
test('Yedek tekerlekler, kayışları ve gizli polis lambaları yoktur', () => {
  const tyres = after.filter((q) => q.material === 'Tyre')
  assert.equal(tyres.length, 4)
  assert(tyres.every((q) => q.name.startsWith('Wheel_') && size([q], 1)[1] < 2 * RADIUS + 0.01))
  // Above the floor of the bed, where the spare wheels leaned, only the bar and the bed are left.
  const bed = after.filter(
    ({ name, points }) => name === 'Coachwork' && points.some(([, , z]) => z < -1.3),
  )
  assert(!bed.some((q) => /Rim|Tyre|Disc/.test(q.material)))
  for (const { material, points } of bed)
    for (const [x, y, z] of points)
      assert(
        !(Math.abs(x) > 0.32 && Math.abs(x) < 0.57 && y > 1.45 && y < 1.95 && z < -1.5 && z > -2.5) ||
          material === 'Black',
        material + ' ' + [x, y, z],
      )
  const names = car.json.materials.map((m) => m.name)
  assert.equal(new Set(names).size, names.length, 'aynı adlı malzeme')
  // The file came without the colour of its paint and its plastics.
  for (const { name, pbrMetallicRoughness: p } of car.json.materials)
    assert(p.baseColorFactor || p.baseColorTexture, name + ' renksiz')
})
test('Raptor sürüş ölçüleri tekerlekleri, kapıları ve çatısıyla aynı', () => {
  assert.deepEqual([kind.wheelbase, kind.track, kind.radius], [WHEELBASE, TRACK, RADIUS])
  for (const [tag, side, ahead] of [
    ['FL', 1, 1],
    ['FR', -1, 1],
    ['RL', 1, -1],
    ['RR', -1, -1],
  ]) {
    const wheel = after.filter((q) => q.name === 'Wheel_' + tag),
      middle = [0, 1, 2].map((k) => size(wheel, k).reduce((a, b) => a + b) / 2)
    assert(Math.abs(middle[0] - (side * TRACK) / 2) < 0.01, tag + ' iz ' + middle)
    assert(Math.abs(middle[1] - RADIUS) < 0.003, tag + ' yükseklik ' + middle)
    assert(Math.abs(middle[2] - (ahead * WHEELBASE) / 2) < 0.006, tag + ' dingil ' + middle)
    assert(Math.abs(size(wheel, 1)[0]) < 0.004, tag + ' yere değmiyor ' + size(wheel, 1)[0])
    assert(
      after.some((q) => q.name === 'Brake_' + tag),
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
    assert(size(own, 0).every((v) => v * side > 0.65))
    assert(eye[0] * side > 0.3 && eye[2] < hinge[1] && eye[2] > back - 0.35, node + ' koltuğu ' + eye)
    // The roof inside is at 1.95.
    assert(eye[1] > 1.55 && eye[1] < 1.8, node + ' göz yüksekliği')
  }
  const body = solid.filter((q) => !/Door_F/.test(q.name)),
    [low, high] = size(body, 2),
    [sides, aheads] = [0, 1].map((k) => kind.outline.map((o) => o[k])),
    { half, middle: mid, side } = kind.box
  assert(Math.abs(Math.max(...aheads) - high) < 0.06, 'burun ' + high)
  assert(Math.abs(Math.min(...aheads) - low) < 0.06, 'kuyruk ' + low)
  assert(Math.abs(kind.ends[0] - high) < 0.06 && Math.abs(kind.ends[1] - low) < 0.06, 'uçlar')
  assert(Math.abs(mid + half - high) < 0.06 && Math.abs(mid - half - low) < 0.06, 'kutu')
  assert(Math.abs(side - Math.max(...sides)) < 0.02 && Math.abs(side - 1.097) < 0.02, 'kutunun eni')
})
test('Raptor kapıları dışarı döner ve içeri yol açar, direksiyonu kendi ortasındadır', () => {
  const wide = laid(car, 'Full', WIDE)
  for (const { node, side, hinge, long } of kind.doors) {
    const own = wide.filter((q) => q.name === node),
      reach = Math.max(...size(own, 0).map((v) => v * side))
    assert(reach > 1.7 && reach < 2.25, node + ' ucu ' + reach)
    for (const { points } of own)
      for (const [x, y, z] of points)
        assert(
          x * side > 0.6 || z > hinge[1] - 0.35 * long,
          [node, 'kapı boşluğunda', x.toFixed(2), y.toFixed(2), z.toFixed(2)].join(' '),
        )
  }
  const rim = after.filter((q) => q.name === 'Steering_Wheel'),
    [x, y, z] = at('Steering_Wheel')
  for (const [k, v] of [x, y, z].entries()) {
    const [a, b] = size(rim, k)
    assert(Math.abs((a + b) / 2 - v) < 0.02, 'direksiyon ' + 'xyz'[k] + ' ' + [a, b, v])
  }
  assert(Math.abs(x - kind.doors[0].eye[0]) < 0.02, 'sürücü direksiyonun karşısında değil')
})
test('Raptor sade hâlleri aynı yerde ve aynı boydadır', () => {
  const full = count(after)
  assert(full > 4e5 && full < 5e5, 'üçgen ' + full)
  for (const [name, off, part] of [
    ['Mid', 0.01, 3],
    ['Far', 0.06, 18],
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
