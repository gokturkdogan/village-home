// The Transit: made again from the given file it is the same bytes and the given file stays as it is, one
// sees through its windows all around, and how it drives fits its wheels and its five doors.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HINGES, MIDDLE, RADIUS, SOURCE, TARGET, TRACK, WHEELBASE, build } from '../scripts/transit.mjs'
import { PICTURE } from '../scripts/transit-ic.mjs'
import { Car, WIDE, parked, slid } from '../src/araba.ts'
import { TRANSIT as kind } from '../src/araclar.ts'
import { Ride } from '../src/surus.ts'
import { Gates } from '../src/gates.ts'
import { land, meadow } from '../src/cevre.ts'
import { into, outsideBox, transit } from '../src/koy.ts'
import { Walk } from '../src/world.ts'
import { patch } from '../src/nav-patches.ts'
import { count, laid, read, size } from './arac-oku.mjs'

const given = readFileSync(SOURCE.file),
  ours = readFileSync(TARGET),
  car = read(ours),
  after = laid(car, 'Full'),
  at = (name) => car.json.nodes.find((n) => n.name === name).translation,
  // The aerial is as thin as a wire, and the mirrors stand out.
  solid = after.map((q) => ({ ...q, points: q.points.filter(([, y]) => y < 2.56) })),
  // Every triangle that a straight line meets, with the name of its material.
  through = (from, way) => {
    const found = []
    for (const { name, material, points, i } of after)
      for (let k = 0; k < i.length; k += 3) {
        const [a, b, c] = [points[i[k]], points[i[k + 1]], points[i[k + 2]]],
          [u, v] = [b, c].map((q) => q.map((n, j) => n - a[j])),
          cross = (p, q) =>
            [0, 1, 2].map((j) => p[(j + 1) % 3] * q[(j + 2) % 3] - p[(j + 2) % 3] * q[(j + 1) % 3]),
          dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2],
          h = cross(way, v),
          det = dot(u, h)
        if (Math.abs(det) < 1e-12) continue
        const s = from.map((n, j) => (n - a[j]) / det),
          x = dot(s, h),
          r = cross(s, u),
          y = dot(way, r),
          far = dot(v, r)
        if (x >= 0 && y >= 0 && x + y <= 1 && far > 0) found.push([far, material, name])
      }
    return found.toSorted((p, q) => p[0] - q[0])
  }

test('Transit verilen modelden üretilir, verilen dosya değişmeden durur', async () => {
  assert.equal(createHash('sha256').update(given).digest('hex'), SOURCE.sha256)
  const { bytes } = await build(given)
  assert(bytes.equals(ours), 'npm run transit başka bayt üretiyor')
  const names = car.json.materials.map((m) => m.name)
  assert.equal(new Set(names).size, names.length, 'aynı adlı malzeme')
})
test('Transit gerçek L2H2 boyundadır', () => {
  const [[left, right], [, top], [tail, nose]] = [0, 1, 2].map((k) => size(solid, k))
  // 5531 long, 2474 wide with the mirrors, about 2.5 m high.
  assert(Math.abs(nose - tail - 5.531) < 0.03, 'boy ' + (nose - tail))
  assert(Math.abs(right - left - 2.474) < 0.04, 'aynalarla en ' + (right - left))
  assert(Math.abs(top * 100 - kind.height) < 2, 'yükseklik ' + top)
})
test('Transit panelvan değildir: altı arka penceresinden dışarısı görünür', () => {
  // From the middle of the cabin outward, where the given van has sheet metal: nothing but glass.
  for (const [name, x, z] of [
    ['sol ön', 1, -0.25],
    ['sol arka', 1, -1.5],
    ['sürgülü kapı', -1, -0.25],
    ['sağ arka', -1, -1.5],
  ])
    for (const [dy, dz] of [
      [0, 0],
      [0.2, 0.25],
      [0.2, -0.25],
      [-0.15, 0.2],
    ]) {
      const met = through([x * 0.72, 1.8 + dy, z + dz], [x, 0, 0])
      assert(met.length && met.every(([, m]) => m === 'Glass'), name + ' ' + JSON.stringify(met))
      if (name === 'sürgülü kapı') assert(met.every(([, , n]) => n === 'Door_RR'))
    }
  for (const x of [0.38, -0.38])
    for (const [dx, dy] of [
      [0, 0],
      [0.18, 0.2],
      [-0.18, -0.2],
    ]) {
      const met = through([x + dx, 1.8 + dy, -2.36], [0, 0, -1])
      assert(met.length && met.every(([, m]) => m === 'Glass'), 'arka ' + x + ' ' + JSON.stringify(met))
      assert(met.every(([, , n]) => n === (x > 0 ? 'Door_TL' : 'Door_TR')))
    }
  // Nor is there a wall behind the driver: from there one sees out at the tail, over the seats.
  const met = through([0, 2.03, 0.5], [0.03, 0.01, -1])
  assert(
    !met.some(([far, m]) => far < 3 && !/Glass|Cloth|Seat/.test(m)),
    JSON.stringify(met.slice(0, 4)),
  )
})
test('Transit üç sıra koltukludur, arka sıraların ayakları yere basar', () => {
  const cloth = after.filter((q) => /^(Seat|Cloth)$/.test(q.material)).flatMap((q) => q.points)
  for (const [name, from, to] of [
    ['ön', 0.05, 1],
    ['orta', -0.8, 0],
    ['arka', -1.7, -0.9],
  ])
    for (const side of [0.5, -0.5])
      assert(
        cloth.some(
          ([x, y, z]) => Math.abs(x - side) < 0.2 && y > 1.05 && y < 1.3 && z > from && z < to,
        ),
        name + ' sırada koltuk yok ' + side,
      )
})
test('Transit sürüş ölçüleri tekerlekleri, kapıları ve çatısıyla aynı', () => {
  assert.deepEqual([kind.wheelbase, kind.track, kind.radius], [WHEELBASE, TRACK, RADIUS])
  assert(MIDDLE > 0)
  for (const [tag, side, ahead] of [
    ['FL', 1, 1],
    ['FR', -1, 1],
    ['RL', 1, -1],
    ['RR', -1, -1],
  ]) {
    const wheel = after.filter((q) => q.name === 'Wheel_' + tag),
      middle = [0, 1, 2].map((k) => size(wheel, k).reduce((a, b) => a + b) / 2)
    assert(Math.abs(middle[0] - (side * TRACK) / 2) < 0.012, tag + ' iz ' + middle)
    assert(Math.abs(middle[1] - RADIUS) < 0.003, tag + ' yükseklik ' + middle)
    assert(Math.abs(middle[2] - (ahead * WHEELBASE) / 2) < 0.006, tag + ' dingil ' + middle)
    assert(Math.abs(size(wheel, 1)[0]) < 0.004, tag + ' yere değmiyor ' + size(wheel, 1)[0])
    assert(
      after.some((q) => q.name === 'Brake_' + tag),
      tag + ' freni yok',
    )
  }
  for (const { node, hinge, long, side, eye, way } of kind.doors) {
    const [x, , z] = at(node),
      own = after.filter((q) => q.name === node),
      [back, front] = size(own, 2),
      reach = size(own, 0).map((v) => v * side)
    assert.deepEqual(hinge, HINGES[node])
    assert(Math.abs(x - hinge[0]) < 1e-6 && Math.abs(z - hinge[1]) < 1e-6, [node, x, z].join(' '))
    if (way === 'arka') {
      // Shut, both meet in the middle of the tail. No seat belongs to them.
      assert(Math.abs(hinge[0] * side - Math.min(...reach) - long) < 0.02, node + ' boyu ' + reach)
      assert.equal(eye, undefined)
      continue
    }
    assert(Math.abs(hinge[1] - back - long) < 0.05, node + ' boyu ' + (hinge[1] - back))
    assert(front - hinge[1] < 0.04, node + ' menteşesinin önünde ' + front)
    assert(Math.min(...reach) > 0.65)
    assert(eye[0] * side > 0.3 && eye[2] < hinge[1] && eye[2] > back - 0.35, node + ' koltuğu ' + eye)
    assert(eye[1] > 1.65 && eye[1] < 1.85, node + ' göz yüksekliği')
  }
  const body = solid.filter((q) => !/^Door_F/.test(q.name)),
    [low, high] = size(body, 2),
    [sides, aheads] = [0, 1].map((k) => kind.outline.map((o) => o[k])),
    { half, middle: mid, side } = kind.box
  assert(Math.abs(Math.max(...aheads) - high) < 0.03, 'burun ' + high)
  assert(Math.abs(Math.min(...aheads) - low) < 0.03, 'kuyruk ' + low)
  assert(Math.abs(kind.ends[0] - high) < 0.03 && Math.abs(kind.ends[1] - low) < 0.03, 'uçlar')
  assert(Math.abs(mid + half - high) < 0.03 && Math.abs(mid - half - low) < 0.03, 'kutu')
  assert(Math.abs(side - Math.max(...sides)) < 0.01 && Math.abs(side - 1.02) < 0.03, 'kutunun eni')
})
test('Transit ön kapıları dışarı döner, direksiyonu sürücünün karşısındadır', () => {
  const wide = laid(car, 'Full', WIDE)
  for (const { node, side, hinge, long } of kind.doors.slice(0, 2)) {
    const own = wide.filter((q) => q.name === node),
      reach = Math.max(...size(own, 0).map((v) => v * side))
    assert(reach > 1.7 && reach < 2.3, node + ' ucu ' + reach)
    for (const { points } of own)
      for (const [x, y, z] of points)
        assert(
          x * side > 0.6 || z > hinge[1] - 0.35 * long,
          [node, 'kapı boşluğunda', x.toFixed(2), y.toFixed(2), z.toFixed(2)].join(' '),
        )
  }
  const rim = after.filter((q) => q.name === 'Steering_Wheel')
  for (const [k, v] of at('Steering_Wheel').entries()) {
    const [a, b] = size(rim, k)
    assert(Math.abs((a + b) / 2 - v) < 0.03, 'direksiyon ' + 'xyz'[k] + ' ' + [a, b, v])
  }
  assert(Math.abs(at('Steering_Wheel')[0] - kind.doors[0].eye[0]) < 0.02, 'sürücü yana kaymış')
})
// A van on open ground, turned like its model: side is +x, ahead is −y.
const van = (free = () => true) => {
    const own = new Car({ free, height: () => 0, kind: () => 'beton' }, kind)
    own.place(0, 0, 0)
    return own
  },
  local = (own, k, swing) => own.leaf(k, swing).map((p) => own.into(...p))
test('Sürgülü kapı önce dışarı çıkar, sonra yan duvar boyunca geriye gider', () => {
  const own = van(),
    k = kind.doors.findIndex((d) => d.way === 'ray'),
    { hinge, long, node } = kind.doors[k]
  assert.deepEqual(slid(0), [0, 0])
  let last = [0, 0]
  for (let swing = 0; swing <= WIDE; swing += 0.02) {
    const now = slid(swing)
    assert(now[0] >= last[0] && now[1] >= last[1], 'geri döndü ' + swing)
    // It has left its opening before it passes the metal behind it.
    if (now[1] > 0.12) assert(now[0] > 0.14, 'gövdeye sürtüyor ' + now)
    last = now
  }
  const [front, back] = local(own, k, WIDE)
  // The whole opening is free, and the door still hangs on the side of the van.
  assert(hinge[1] - front[1] > long && back[1] > kind.ends[1] + 0.5, [front, back].join(' | '))
  const shell = after.filter((q) => q.name === node),
    inner = Math.min(...size(shell, 0).map((v) => -v)) + slid(WIDE)[0]
  assert(inner > 0.93, 'kapı gövdenin içinde ' + inner)
  // With a wall beside it, it stays shut instead of going through.
  const walled = van((x) => Math.abs(x) < 112)
  walled.open(k)
  assert(walled.doors[k].goal < 0.3, 'duvara girdi ' + walled.doors[k].goal)
  own.open(k)
  for (let t = 0; t < 3; t += 1 / 60) own.swing(1 / 60)
  assert.equal(own.doors[k].swing, WIDE)
})
test('Bagajın iki kapısı arkaya açılır, arkadaki duvarda durur, yoldaki ziyaretçiyi geri iter', () => {
  for (const [k, { side, way, wide, long }] of kind.doors.entries()) {
    if (way !== 'arka') continue
    const own = van(),
      shut = local(own, k, 0),
      open = local(own, k, wide)
    assert(
      Math.abs(shut[1][0]) < 0.01 && Math.abs(shut[1][1] - shut[0][1]) < 1e-9,
      'kapalıyken ' + shut,
    )
    assert(open[1][0] * side > 0.85 && open[1][1] < kind.ends[1] - 0.5 * long, 'açıkken ' + open)
    assert(!own.tight(k))
    // Somebody right behind it steps back instead of standing in the door.
    const visitor = {
      x: -side * 45,
      y: -100 * (kind.ends[1] - 0.4),
      z: 0,
      slide(dx, dy) {
        this.x += dx
        this.y += dy
      },
    }
    own.open(k)
    for (let t = 0; t < 4; t += 1 / 60) own.swing(1 / 60, visitor)
    assert.equal(own.doors[k].swing, wide)
    assert(visitor.y > -100 * (kind.ends[1] - 0.6), 'kapının yolunda kaldı ' + visitor.y)
    const walled = van((x, y) => y < -100 * kind.ends[1] + 25)
    assert(walled.tight(k), 'duvar fark edilmedi')
    walled.open(k)
    assert(walled.doors[k].goal < 0.8, 'duvara girdi')
  }
})
test('Bagaj kapısı arkadan açılır ama oradan binilmez, sürgülü kapıdan orta sıraya oturulur', () => {
  const raw = readFileSync('assets/walk.bin'),
    walker = new Walk(patch(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2))),
    gates = new Gates(),
    ride = new Ride(walker, gates),
    own = ride.cars.find((c) => c.kind === kind),
    stand = (side, ahead, turn) =>
      walker.spawn(...own.at(side, ahead), own.z, (own.yaw * 180) / Math.PI + turn, 0)
  for (const c of ride.cars) c.here = true
  walker.stops = (x, y, from) => gates.stops(x, y, from) || ride.stops(x, y, from)
  own.place(-1040, 2270, -Math.PI / 2)
  for (const [side, name] of [
    [0.45, 'Bagajın sol kapısını'],
    [-0.45, 'Bagajın sağ kapısını'],
  ]) {
    stand(side, kind.ends[1] - 0.75, 0)
    assert.equal(ride.offer()?.text, name + ' aç')
    assert.equal(ride.free(), undefined, 'bagaja oturuyor')
    ride.press('KeyF')
    assert.equal(ride.seat, -1)
  }
  // Beside the tail they are out of reach.
  stand(1.6, -2.1, 90)
  assert(!ride.offer()?.text.startsWith('Bagaj'), ride.offer()?.text)
  const k = kind.doors.findIndex((d) => d.way === 'ray')
  stand(-1.68, -0.2, -90)
  assert.equal(ride.offer().text, 'Sürgülü kapıyı aç')
  assert.equal(ride.free(), k)
  ride.press('KeyF')
  for (let t = 0; t < 4; t += 1 / 60) ride.update(1 / 60)
  assert(ride.seat === k && !ride.drives && own.doors[k].swing === 0, 'orta sıraya oturmadı')
  const { position } = ride.view(),
    [side, ahead] = own.into(position.x * 100 + 470, position.z * 100 + 425)
  assert(Math.hypot(side - kind.doors[k].eye[0], ahead - kind.doors[k].eye[2]) < 0.05, 'koltukta değil')
  ride.press('KeyF')
  for (let t = 0; t < 4; t += 1 / 60) ride.update(1 / 60)
  assert.equal(ride.seat, -1)
  const [aside] = own.into(walker.x, walker.y)
  assert(aside < -1.1 && aside > -2, 'indiği yer ' + aside)
})
test('Transit kepengin altına sığmaz, geri geri gelince önünde durur', () => {
  const raw = readFileSync('assets/walk.bin'),
    walker = new Walk(patch(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2))),
    ride = new Ride(walker, new Gates()),
    own = ride.cars.find((c) => c.kind === kind),
    { shutter } = ride
  for (const c of ride.cars) c.here = true
  shutter.lift = shutter.goal = shutter.top
  assert(kind.height > shutter.top)
  ride.cars[0].place(-3000, 2330, 0)
  own.place(-482, 1300, Math.PI)
  for (let t = 0; t < 5; t += 1 / 60)
    own.drive(1 / 60, { steer: 0, gas: 0, brake: 1, hand: false }, true)
  const tail = Math.min(...own.rim().map(([, y]) => y))
  assert(tail > 925 && tail < 960, 'kuyruğu ' + tail)
})
test('Transit göstergesi ve ekranı sürücüye bakar, resimleri düz durur', () => {
  const [both, ...more] = after.filter((q) => q.material === 'Gauges')
  assert(!more.length && both.name === 'Coachwork')
  // The dials lie behind the steering wheel, the screen in the middle of the dash.
  for (const [name, points, wide, high] of [
    ['gösterge', both.points.filter(([x]) => x > 0.25), PICTURE.wide, PICTURE.dials],
    ['ekran', both.points.filter(([x]) => x <= 0.25), PICTURE.wide, PICTURE.screen],
  ]) {
    const [aside, up] = [size([{ points }], 0), size([{ points }], 1)],
      ratio = (aside[1] - aside[0]) / (up[1] - up[0])
    assert(Math.abs(ratio / (wide / high) - 1) < 0.06, name + ' oranı ' + ratio)
    if (name === 'gösterge')
      assert(aside[0] < kind.doors[0].eye[0] && aside[1] > kind.doors[0].eye[0], name + ' ' + aside)
    else assert(Math.abs(aside[0] + aside[1]) < 0.02, name + ' ' + aside)
  }
})
test('Kaba inşaatın ayrımında hep beyaz bir Transit durur, çağrılanla ilgisi yoktur', () => {
  const own = parked(),
    { at: place, a, half, paint } = transit
  assert(own.kind === kind && own.out && own.asleep && !own.lamps)
  assert(
    [16, 8, 0].every((n) => ((paint >> n) & 255) > 225),
    'beyaz değil',
  )
  // All four wheels on the concrete, hardly leaning.
  own.wheels.forEach((h, k) => {
    const [x, y] = own.at(((k % 2 ? -1 : 1) * TRACK) / 2, ((k < 2 ? 1 : -1) * WHEELBASE) / 2)
    assert(Math.abs(h - land(x, y)) < 1, 'tekerleği havada')
  })
  const { z, pitch, roll } = own.plane()
  assert(Math.abs(pitch) < 0.2 && Math.abs(roll) < 0.1, 'yatık ' + [pitch, roll])
  // It looks the way its box does and fills it, mirrors and all. Nobody walks into it.
  const ahead = into(place, a, ...own.at(0, 2))
  assert(Math.abs(ahead[0]) < 1 && ahead[1] > 190, 'ters duruyor ' + ahead)
  let seen = 0
  for (const { points } of solid)
    for (const [side, up, far] of points) {
      const [x, y] = own.at(side, far)
      assert(outsideBox(place, a, half, x, y) < 3, 'kutusundan taşıyor ' + [side, up, far])
      const high = z + up * 100 + Math.tan(pitch) * far * 100 + Math.tan(roll) * side * 100 - land(x, y)
      if (high < 56 || high > 165) continue
      seen++
      assert(meadow(x, y) <= -1e6, 'içine girilir ' + [side, up, far])
    }
  assert(seen > 1000, 'bakılan nokta ' + seen)
  // Calling the other one, or sending all home, leaves it where it is. It has no door for anybody.
  const raw = readFileSync('assets/walk.bin'),
    walker = new Walk(patch(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2))),
    ride = new Ride(walker, new Gates()),
    called = ride.cars.find((c) => c.kind === kind)
  for (const c of ride.cars) c.here = true
  assert(!called.out, 'çağrılmadan duruyor')
  const [x, y] = own.at(1.9, 0.8)
  walker.spawn(x, y, land(x, y), Math.atan2(own.x - x, y - own.y) * (180 / Math.PI), 0)
  assert.equal(ride.offer(), undefined)
  assert.equal(ride.free(), undefined)
  const to = ride.call(called)
  assert(to && outsideBox(place, a, half, to.x, to.y) > 100, 'üstüne geldi')
  assert(
    called.rim().every(([x, y]) => outsideBox(place, a, half, x, y) > 0),
    'içine girdi',
  )
  ride.fetch()
  assert(!called.out)
  const now = parked()
  assert.deepEqual([now.x, now.y, now.yaw], [own.x, own.y, own.yaw])
})
test('Transit sade hâlleri aynı yerde ve aynı boydadır', () => {
  const full = count(after)
  assert(full > 3e5 && full < 4.5e5, 'üçgen ' + full)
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
