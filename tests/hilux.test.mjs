// The Hilux: made again from the given file it is the same bytes and the given file stays as it is, its
// steering wheel stands on the left and no sign reads backwards, its screens and needles are where the
// driver sees them, and how it drives fits its wheels and its doors.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import {
  HINGES,
  LEAN,
  RADIUS,
  SOURCE,
  TARGET,
  TRACK,
  WHEELBASE,
  build,
  made,
} from '../scripts/hilux.mjs'
import { DIALS } from '../scripts/hilux-ic.mjs'
import { open } from '../scripts/araba-glb.mjs'
import { WIDE } from '../src/araba.ts'
import { HILUX as kind } from '../src/araclar.ts'
import { PANEL } from '../src/hilux-ekran.ts'
import { count, laid, read, size } from './arac-oku.mjs'

const given = readFileSync(SOURCE.file),
  ours = readFileSync(TARGET),
  car = read(ours),
  after = laid(car, 'Full'),
  node = (name) => car.json.nodes.find((n) => n.name === name),
  at = (name) => node(name).translation,
  paint = after.filter((q) => q.material === 'Paint'),
  eye = new Vector3(...kind.doors[0].eye)
// How a picture lies on a triangle: where its right and its down run, and the way the triangle looks.
function lies(a, b, c, [ua, va], [ub, vb], [uc, vc]) {
  const [ab, ac] = [b, c].map((q) => new Vector3(...q).sub(new Vector3(...a))),
    area = (ub - ua) * (vc - va) - (uc - ua) * (vb - va),
    u = new Vector3().addScaledVector(ab, (vc - va) / area).addScaledVector(ac, -(vb - va) / area),
    v = new Vector3().addScaledVector(ac, (ub - ua) / area).addScaledVector(ab, -(uc - ua) / area),
    way = new Vector3().crossVectors(ab, ac)
  return { u, v, area: Math.abs(area), size: way.length() / 2, way: way.normalize() }
}

test('Hilux verilen modelden üretilir, verilen dosya değişmeden durur', async () => {
  assert.equal(createHash('sha256').update(given).digest('hex'), SOURCE.sha256)
  const { bytes } = await build(given)
  assert(bytes.equals(ours), 'npm run hilux başka bayt üretiyor')
  const names = car.json.materials.map((m) => m.name)
  assert.equal(new Set(names).size, names.length, 'aynı adlı malzeme')
})
test('Hilux gerçek çift kabinin boyundadır', () => {
  // 5325 long and 1855 wide without the mirrors, its wheels 3085 apart.
  const [, [, top], [tail, nose]] = [0, 1, 2].map((k) => size(after, k)),
    wide = Math.max(
      ...paint.flatMap((q) => q.points.filter(([, y]) => y < 1).map(([x]) => Math.abs(x) * 2)),
    ),
    [left, right] = size(after, 0)
  assert(Math.abs(nose - tail - 5.325) < 0.03, 'boy ' + (nose - tail))
  assert(Math.abs(wide - 1.855) < 0.02, 'en ' + wide)
  assert(Math.abs(left + right) < 0.01 && right < 1.05, 'aynalar ' + [left, right])
  assert(Math.abs(size(paint, 1)[1] * 100 - kind.height) < 2, 'yükseklik ' + size(paint, 1)[1])
  assert(top < 1.95, 'anten ' + top)
})
test('Hilux direksiyonu soldadır, göstergeler onun arkasında, pedallar önündedir', () => {
  const rim = after.filter((q) => q.name === 'Steering_Wheel'),
    [x, y, z] = at('Steering_Wheel')
  assert(x > 0.3, 'direksiyon ' + x)
  for (const [k, v] of [x, y, z].entries()) {
    const [a, b] = size(rim, k)
    assert(Math.abs((a + b) / 2 - v) < 0.03, 'direksiyon ' + 'xyz'[k] + ' ' + [a, b, v])
  }
  assert(Math.abs(x - eye.x) < 0.02, 'sürücü direksiyonun karşısında değil')
  // The revs at the left of the driver, the speed at the right, at the same height behind the wheel.
  const [rpm, speed] = ['Needle_Rpm', 'Needle_Speed'].map(at)
  assert(rpm[0] > speed[0] + 0.15 && Math.abs((rpm[0] + speed[0]) / 2 - x) < 0.01, 'göstergeler ' + rpm)
  assert(Math.abs(rpm[1] - speed[1]) < 1e-3 && rpm[2] > z + 0.15, 'göstergeler ' + [rpm, speed])
  // In the file they lie as they do on a car driven on the left: clutch, brake, throttle from the left.
  const floor = made(open(given)).filter((q) => q.id === 'HILUX_IN_HI_MT_MT_FLOOR_MESH'),
    xs = floor.flatMap((q) => q.p.filter((_, k) => !(k % 3)))
  assert(Math.min(...xs) > 0.19 && Math.max(...xs) < 0.64, 'pedallar ' + Math.min(...xs))
})
test('Hilux düğmelerinin hiçbir yazısı ters değildir', () => {
  let seen = 0
  for (const { name, material, points, t, i } of after.filter((q) =>
    /^(Signs|.* sign)$/.test(q.material),
  ))
    for (let k = 0; k < i.length; k += 3) {
      const [a, b, c] = [0, 1, 2].map((n) => i[k + n]),
        q = lies(
          ...[a, b, c].map((v) => points[v]),
          ...[a, b, c].map((v) => [t[v * 2] * 1024, t[v * 2 + 1] * 1024]),
        )
      // Slivers at round corners have no direction after packing. Some dots show one point of the sheet.
      if (q.size < 1e-7 || q.area < 1) continue
      // The sheet of the file stands on its head, and so do the signs on it: what would be backwards in
      // the picture of a screen is right here.
      const right = q.u.clone().cross(q.v).dot(q.way) > 0
      assert(right, [name, material, 'ters', points[a].map((v) => v.toFixed(3))].join(' '))
      seen++
    }
  assert(seen > 300, 'yazılar ' + seen)
})
test('Hilux ekranları sürücüye düz ve bozulmadan görünür', () => {
  const [wide, high] = PANEL.size,
    parts = after.filter((q) => q.material === 'Gauges'),
    found = new Set()
  for (const { points, t, i } of parts)
    for (let k = 0; k < i.length; k += 3) {
      const [a, b, c] = [0, 1, 2].map((n) => i[k + n]),
        spots = [a, b, c].map((v) => [t[v * 2] * wide, t[v * 2 + 1] * high]),
        [x, y] = [0, 1].map((n) => spots.reduce((s, q) => s + q[n], 0) / 3),
        name = ['screen', 'info', 'climate', 'clock'].find((n) => {
          const [left, top, w, h] = PANEL[n]
          return x > left && x < left + w && y > top && y < top + h
        }),
        q = lies(...[a, b, c].map((v) => points[v]), ...spots)
      assert(name, 'resmin boş yeri ' + [x, y])
      found.add(name)
      assert(q.way.dot(eye.clone().sub(new Vector3(...points[a]))) > 0, name + ' sürücüye bakmıyor')
      // To the right on the picture is to the right of the driver, and a circle stays a circle.
      assert(-q.u.x > 0.98 * q.u.length() && q.v.y < 0, name + ' yan duruyor')
      assert(
        Math.abs(q.u.length() / q.v.length() - 1) < 0.06,
        name + ' oranı ' + q.u.length() / q.v.length(),
      )
    }
  assert.deepEqual([...found].sort(), ['climate', 'clock', 'info', 'screen'])
})
test('Hilux ibreleri sıfırda durur, göstergenin sonuna kadar döner', () => {
  for (const name of ['Needle_Rpm', 'Needle_Speed']) {
    const lean = new Quaternion(...node(name).rotation)
    assert(Math.abs(2 * Math.acos(lean.w) - DIALS.lean) < 1e-4, name + ' yatıklığı')
    // The tip, in the plane of the dial as the driver sees it: to the right and up.
    const middle = new Vector3(...at(name)),
      tip = after
        .filter((q) => q.name === name)
        .flatMap((q) => q.points)
        .map((p) => new Vector3(...p).sub(middle).applyQuaternion(lean.clone().invert()))
        .reduce((a, b) => (Math.hypot(b.x, b.y) > Math.hypot(a.x, a.y) ? b : a)),
      angle = (Math.atan2(tip.y, -tip.x) * 180) / Math.PI
    // 0 is at the lower left. 211 degrees further on it points to the right.
    assert(Math.abs(angle + 149) < 1.5, name + ' sıfırı ' + angle)
    assert(Math.abs((DIALS.turn * 180) / Math.PI - (360 - 149)) < 1.5, 'son ' + DIALS.turn)
  }
  assert(Math.abs(2 * Math.acos(node('Steering_Wheel').rotation[3]) - LEAN) < 1e-4)
})
test('Hilux vites kolu ve el freni iki koltuğun arasında, körükleriyle birlikte durur', () => {
  for (const [name, tall] of [
    ['Shifter', [1, 1.1]],
    ['Handbrake', [0.92, 1]],
  ]) {
    const own = after.filter((q) => q.name === name),
      boot = after.filter((q) => q.name === name + '_Boot'),
      [x, y] = at(name),
      top = size(own, 1)[1],
      [left, right] = size(own, 0)
    assert(own.length && boot.length, name + ' yok')
    assert.deepEqual(at(name + '_Boot'), at(name))
    assert(Math.abs(x) < 0.1 && top > tall[0] && top < tall[1] && y < top, [name, x, top].join(' '))
    assert(left > -0.1 && right < 0.1, name + ' koltuğa giriyor ' + [left, right])
    // The leather reaches from below the axis up to the lever.
    assert(size(boot, 1)[0] < y + 0.02 && size(boot, 1)[1] > size(own, 1)[0], name + ' körüğü kopuk')
  }
  // That of the parking brake is beside the driver.
  assert(at('Handbrake')[0] > 0.04)
})
test('Hilux lambaları ve plakaları yerindedir, altına bir şey sarkmaz', () => {
  const kinds = new Set(after.map((q) => q.material))
  for (const name of ['Head', 'Day', 'Fog', 'Tail', 'Stop', 'Reverse', 'Turn'])
    assert(kinds.has(name + ' lamp'), name + ' yok')
  for (const { material, points } of after) {
    for (const [, y] of points) assert(y > -0.005, material + ' yerin altında ' + y)
    if (/ lamp$/.test(material))
      for (const [, , z] of points) assert(/Head|Day|Fog/.test(material) === z > 0, material + ' ' + z)
  }
  const plates = after.filter((q) => q.material === 'Plate')
  for (const way of [1, -1]) {
    const own = plates.map((q) => ({ ...q, points: q.points.filter((p) => p[2] * way > 0) })),
      [[left, right], [low, high]] = [0, 1].map((k) => size(own, k))
    assert(Math.abs(right - left - 0.52) < 0.01 && Math.abs(high - low - 0.112) < 0.01, 'plaka')
  }
})
test('Hilux sürüş ölçüleri tekerlekleri, kapıları ve çatısıyla aynı', () => {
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
      [back] = size(own, 2),
      [, front] = size(
        own.filter((q) => q.material === 'Paint'),
        2,
      )
    assert.deepEqual([Math.abs(hinge[0]), hinge[1]], HINGES[node[5]])
    assert(Math.abs(x - hinge[0]) < 1e-6 && Math.abs(z - hinge[1]) < 1e-6, [node, x, z].join(' '))
    assert(Math.abs(hinge[1] - back - long) < 0.05, node + ' boyu ' + (hinge[1] - back))
    assert(front - hinge[1] < 0.04, node + ' menteşesinin önünde ' + front)
    assert(eye[0] * side > 0.3 && eye[2] < hinge[1] && eye[2] > back, node + ' koltuğu ' + eye)
    // The ceiling is at 1.75.
    assert(eye[1] > 1.35 && eye[1] < 1.6, node + ' göz yüksekliği')
  }
  const body = after.filter((q) => !/Door_/.test(q.name)),
    [low, high] = size(body, 2),
    [sides, aheads] = [0, 1].map((k) => kind.outline.map((o) => o[k])),
    { half, middle: mid, side } = kind.box
  assert(Math.abs(Math.max(...aheads) - high) < 0.03, 'burun ' + high)
  assert(Math.abs(Math.min(...aheads) - low) < 0.03, 'kuyruk ' + low)
  assert(Math.abs(kind.ends[0] - high) < 0.03 && Math.abs(kind.ends[1] - low) < 0.03, 'uçlar')
  assert(Math.abs(mid + half - high) < 0.03 && Math.abs(mid - half - low) < 0.03, 'kutu')
  assert(Math.abs(side - Math.max(...sides)) < 0.02, 'kutunun eni')
})
test('Hilux kapıları dışarı döner ve içeri yol açar', () => {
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
})
test('Hilux sade hâlleri aynı yerde ve aynı boydadır', () => {
  const full = count(after)
  assert(full > 6e5 && full < 7.3e5, 'üçgen ' + full)
  for (const [name, off, part] of [
    ['Mid', 0.01, 4],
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
