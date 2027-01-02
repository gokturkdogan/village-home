// The Egea: made again from the given file it is the same bytes and the given file stays as it is, it has
// the size of the real one, and how it drives fits its wheels and its four doors.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HINGES, RADIUS, SOURCE, TARGET, TRACK, WHEELBASE, build } from '../scripts/egea.mjs'
import { PICTURE } from '../scripts/egea-ic.mjs'
import { WIDE } from '../src/araba.ts'
import { EGEA as kind } from '../src/araclar.ts'
import { count, laid, read, size } from './arac-oku.mjs'

const given = readFileSync(SOURCE.file),
  ours = readFileSync(TARGET),
  car = read(ours),
  after = laid(car, 'Full'),
  at = (name) => car.json.nodes.find((n) => n.name === name).translation,
  // The aerial is as thin as a wire.
  solid = after.map((q) => ({ ...q, points: q.points.filter(([, y]) => y < 1.5) })),
  paint = after.filter((q) => q.material === 'Paint')

test('Egea verilen modelden üretilir, verilen dosya değişmeden durur', async () => {
  assert.equal(createHash('sha256').update(given).digest('hex'), SOURCE.sha256)
  const { bytes } = await build(given)
  assert(bytes.equals(ours), 'npm run egea başka bayt üretiyor')
  const names = car.json.materials.map((m) => m.name)
  assert.equal(new Set(names).size, names.length, 'aynı adlı malzeme')
})
test('Egea gerçek sedanın boyundadır', () => {
  // 4532 long and 1792 wide without the mirrors, its wheels 2638 apart.
  const [[left, right], [, top], [tail, nose]] = [0, 1, 2].map((k) => size(paint, k)),
    wide = Math.max(
      ...paint.flatMap((q) => q.points.filter(([, y]) => y < 0.85).map(([x]) => Math.abs(x) * 2)),
    )
  assert(Math.abs(nose - tail - 4.532) < 0.05, 'boy ' + (nose - tail))
  assert(Math.abs(wide - 1.792) < 0.02, 'en ' + wide)
  assert(right < 1.05 && left > -1.05, 'aynalar ' + [left, right])
  assert(Math.abs(top * 100 - kind.height) < 2, 'yükseklik ' + top)
})
test('Egea kendi parçalarını taşır: yabancı motoru yok, göstergeleri ve lambaları ayrı', () => {
  const kinds = new Set(after.map((q) => q.material))
  for (const name of [
    'Gauges',
    'Head lamp',
    'Day lamp',
    'Fog lamp',
    'Tail lamp',
    'Stop lamp',
    'Reverse lamp',
    'Plate',
  ])
    assert(kinds.has(name), name + ' yok')
  // Nothing under the bonnet and nothing hanging below the floor.
  for (const { name, material, points } of after)
    for (const [x, y, z] of points) {
      assert(y > -0.005, [name, material, 'yerin altında', y].join(' '))
      assert(
        !(Math.abs(x) < 0.5 && y > 0.45 && y < 0.72 && z > 1.1 && z < 1.75),
        [name, material, 'kaputun altında', x.toFixed(2), y.toFixed(2), z.toFixed(2)].join(' '),
      )
    }
  // The lamps of the nose look ahead, those of the tail behind.
  for (const { material, points } of after.filter((q) => / lamp$/.test(q.material)))
    for (const [, , z] of points) assert(/Head|Day|Fog/.test(material) === z > 0, material + ' ' + z)
  assert.deepEqual([PICTURE.wide, PICTURE.high], [1280, 760])
})
test('Egea sürüş ölçüleri tekerlekleri, kapıları ve çatısıyla aynı', () => {
  assert.deepEqual([kind.wheelbase, kind.track, kind.radius], [WHEELBASE, TRACK, RADIUS])
  for (const [tag, side, ahead] of [
    ['FL', 1, 1],
    ['FR', -1, 1],
    ['RL', 1, -1],
    ['RR', -1, -1],
  ]) {
    const wheel = after.filter((q) => q.name === 'Wheel_' + tag),
      middle = [0, 1, 2].map((k) => size(wheel, k).reduce((a, b) => a + b) / 2)
    assert(Math.abs(middle[0] - (side * TRACK) / 2) < 0.03, tag + ' iz ' + middle)
    assert(Math.abs(middle[1] - RADIUS) < 0.004, tag + ' yükseklik ' + middle)
    assert(Math.abs(middle[2] - (ahead * WHEELBASE) / 2) < 0.006, tag + ' dingil ' + middle)
    assert(Math.abs(size(wheel, 1)[0]) < 0.004, tag + ' yere değmiyor ' + size(wheel, 1)[0])
    assert(
      after.some((q) => q.name === 'Brake_' + tag),
      tag + ' freni yok',
    )
  }
  for (const { node, hinge, long, side, eye } of kind.doors) {
    const [x, , z] = at(node),
      own = after.filter((q) => q.name === node),
      [back, front] = size(own, 2)
    assert.deepEqual([Math.abs(hinge[0]), hinge[1]], HINGES[node[5]])
    assert(Math.abs(x - hinge[0]) < 1e-6 && Math.abs(z - hinge[1]) < 1e-6, [node, x, z].join(' '))
    assert(Math.abs(hinge[1] - back - long) < 0.05, node + ' boyu ' + (hinge[1] - back))
    assert(front - hinge[1] < 0.04, node + ' menteşesinin önünde ' + front)
    assert(eye[0] * side > 0.3 && eye[2] < hinge[1] && eye[2] > back - 0.35, node + ' koltuğu ' + eye)
    // The ceiling is at 1.4.
    assert(eye[1] > 1.05 && eye[1] < 1.25, node + ' göz yüksekliği')
  }
  const body = solid.filter((q) => !/Door_/.test(q.name)),
    [low, high] = size(body, 2),
    [sides, aheads] = [0, 1].map((k) => kind.outline.map((o) => o[k])),
    { half, middle: mid, side } = kind.box
  assert(Math.abs(Math.max(...aheads) - high) < 0.03, 'burun ' + high)
  assert(Math.abs(Math.min(...aheads) - low) < 0.03, 'kuyruk ' + low)
  assert(Math.abs(kind.ends[0] - high) < 0.03 && Math.abs(kind.ends[1] - low) < 0.03, 'uçlar')
  assert(Math.abs(mid + half - high) < 0.03 && Math.abs(mid - half - low) < 0.03, 'kutu')
  assert(Math.abs(side - Math.max(...sides)) < 0.02, 'kutunun eni')
})
test('Egea kapıları dışarı döner ve içeri yol açar, direksiyonu kendi ortasındadır', () => {
  const wide = laid(car, 'Full', WIDE)
  for (const { node, side, hinge, long } of kind.doors) {
    const own = wide.filter((q) => q.name === node),
      reach = Math.max(...size(own, 0).map((v) => v * side))
    assert(reach > 1.55 && reach < 2.1, node + ' ucu ' + reach)
    for (const { points } of own)
      for (const [x, y, z] of points)
        assert(
          x * side > 0.5 || z > hinge[1] - 0.35 * long,
          [node, 'kapı boşluğunda', x.toFixed(2), y.toFixed(2), z.toFixed(2)].join(' '),
        )
  }
  const rim = after.filter((q) => q.name === 'Steering_Wheel'),
    [x, y, z] = at('Steering_Wheel')
  for (const [k, v] of [x, y, z].entries()) {
    const [a, b] = size(rim, k)
    assert(Math.abs((a + b) / 2 - v) < 0.03, 'direksiyon ' + 'xyz'[k] + ' ' + [a, b, v])
  }
  assert(Math.abs(x - kind.doors[0].eye[0]) < 0.02, 'sürücü direksiyonun karşısında değil')
})
test('Egea kapalı kapılarının arasında gökyüzü görünmez: orta direk çerçevelerin arkasındadır', () => {
  const edge = (node, y, which) => {
      // Where the frame of a door ends at this height.
      const found = []
      for (const { points, i } of after.filter((q) => q.name === node && q.material === 'Gloss'))
        for (let k = 0; k < i.length; k += 3)
          for (let j = 0; j < 3; j++) {
            const [a, b] = [points[i[k + j]], points[i[k + ((j + 1) % 3)]]]
            if ((a[1] - y) * (b[1] - y) < 0)
              found.push(a[2] + ((b[2] - a[2]) * (y - a[1])) / (b[1] - a[1]))
          }
      return which(...found.filter((z) => z > -0.45 && z < -0.1))
    },
    post = after.filter((q) => q.name === 'Coachwork' && q.material === 'Paint')
  for (const y of [1.12, 1.2, 1.28, 1.36]) {
    const [front, rear] = [edge('Door_FL', y, Math.min), edge('Door_RL', y, Math.max)],
      own = []
    for (const { points, i } of post)
      for (let k = 0; k < i.length; k += 3)
        for (let j = 0; j < 3; j++) {
          const [a, b] = [points[i[k + j]], points[i[k + ((j + 1) % 3)]]]
          if ((a[1] - y) * (b[1] - y) >= 0) continue
          const t = (y - a[1]) / (b[1] - a[1]),
            [x, z] = [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]
          if (x > 0.5 && z > -0.45 && z < -0.1) own.push(z)
        }
    assert(Math.abs(front - rear) < 0.02, `kapıların arası ${y}: ${front} ${rear}`)
    assert(Math.min(...own) < rear - 0.05 && Math.max(...own) > front + 0.05, `direk ${y}: ${own}`)
  }
})
test('Egea sade hâlleri aynı yerde ve aynı boydadır', () => {
  const full = count(after)
  assert(full > 4e5 && full < 5e5, 'üçgen ' + full)
  for (const [name, off, part] of [
    ['Mid', 0.02, 5],
    ['Far', 0.06, 25],
  ]) {
    const plain = laid(car, name)
    for (const k of [0, 2])
      size(plain, k).forEach((v, j) =>
        assert(Math.abs(v - size(after, k)[j]) < off, [name, 'xyz'[k], v, size(after, k)[j]].join(' ')),
      )
    assert(count(plain) < full / part, name + ' ' + count(plain) + ' / ' + full)
  }
})
