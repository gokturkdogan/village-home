import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Walk, clamp, stops } from '../src/world.ts'
import { patch } from '../src/nav-patches.ts'
import { Gates } from '../src/gates.ts'
import { Car, WIDE } from '../src/araba.ts'
import { F44, ISUZU, KINDS, L200 } from '../src/araclar.ts'
import { Ride } from '../src/surus.ts'
import { chance, onRoad, roads } from '../src/koy.ts'
import { news, where } from '../src/cagir.ts'
import { meadow, outside } from '../src/cevre.ts'
import { onMap, sight } from '../src/harita.ts'
import { DRIVE, LEAVES_AT, RIGHT } from '../src/tepe.ts'

const raw = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2)),
  DT = 1 / 60,
  { doors: DOORS, home: HOME } = F44,
  pedals = (steer = 0, gas = 0, brake = 0, hand = false) => ({ steer, gas, brake, hand })

// A car on an endless plain, and one in the real place together with its visitor.
function plain(more = {}, kind = F44) {
  const car = new Car({ free: () => true, height: () => 0, kind: () => 'beton', ...more }, kind)
  car.place(0, 0, 0)
  return car
}
function home(own = 0) {
  const walker = new Walk(grid),
    gates = new Gates(),
    ride = new Ride(walker, gates)
  for (const car of ride.cars) car.here = true
  ride.car = ride.cars[own]
  walker.stops = (x, y, from) => gates.stops(x, y, from) || ride.stops(x, y, from)
  walker.spawn(-250, 620, -44, -75, -14)
  const shutter = ride.shutter,
    gate = gates.all.find((g) => g.name === 'Araç kapısı')
  const run = (seconds, p) => {
    for (let t = 0; t < seconds; t += DT) {
      gates.update(DT, walker, ride.rims())
      ride.update(DT, p)
    }
  }
  return { walker, gates, ride, car: ride.car, shutter, gate, run }
}
const blocked = (car) => car.kind.outline.filter((o) => !car.free(...car.at(...o))).length
const until = (car, kmh, p = pedals(0, 1)) => {
  let t = 0
  while (car.ahead * 3.6 < kmh && t < 60) {
    car.drive(DT, p, true)
    t += DT
  }
  return t
}

test('M235i gibi hızlanır, durur ve döner', () => {
  const car = plain()
  const hundred = until(car, 100)
  assert(hundred > 4.5 && hundred < 5.1, '0-100 ' + hundred)
  const y = car.y
  while (car.ahead > 0) car.drive(DT, pedals(0, 0, 1), true)
  const way = (y - car.y) / 100
  assert(way > 32 && way < 38, '100-0 ' + way + ' m')
  const fast = plain()
  for (let t = 0; t < 60; t += DT) fast.drive(DT, pedals(0, 1), true)
  assert(Math.abs(fast.ahead * 3.6 - 250) < 2, 'son hız ' + fast.ahead * 3.6)
  const round = plain(),
    xs = []
  for (let k = 0; k < 3000; k++) {
    round.drive(DT, pedals(1, round.ahead < 2.2 ? 0.25 : 0), true)
    if (k > 600) xs.push(round.at(0.78, 1.335)[0])
  }
  const circle = (Math.max(...xs) - Math.min(...xs)) / 100
  assert(circle > 10.8 && circle < 11.8, 'dönüş çapı ' + circle)
})
test('Hızlı virajda yoldan kayar ama kendi çevresinde dönmez, el freni kuyruğu savurur', () => {
  for (const v of [60, 100, 160]) {
    const car = plain()
    until(car, v)
    for (let k = 0; k < 240; k++) {
      car.drive(DT, pedals(1, 0.5), true)
      assert(Math.abs(Math.atan2(car.aside, car.ahead)) < 0.16, v + ' km/sa kayma')
      assert(Math.abs(car.push.aside) < 11, v + ' km/sa savrulma ' + car.push.aside)
    }
  }
  const car = plain()
  until(car, 50)
  const { yaw } = car
  for (let t = 0; t < 4 && car.speed > 0.4; t += DT) car.drive(DT, pedals(1, 0, 0, true), true)
  assert(car.yaw - yaw > 1.3 && car.yaw - yaw < 2.6, 'el freni ' + (car.yaw - yaw))
})
test('El freni dik çayırda yokuş aşağı da durdurur', () => {
  const car = plain({ height: (x, y) => y * 0.25, kind: () => 'çayır' })
  until(car, 40)
  let t = 0
  for (; car.speed > 0.1 && t < 10; t += DT) car.drive(DT, pedals(0, 0, 0, true), true)
  assert(t < 6, 'durmadı ' + t)
  assert(car.slowing, 'stop lambası yanmıyor')
})
test('Kare hızı yolu değiştirmez, araba durunca sahne de durur', () => {
  const ends = [1 / 30, 1 / 60, 1 / 120].map((h) => {
    const car = plain()
    for (let k = 0; k < 8 / h; k++) car.drive(h, pedals(k * h > 4 ? 0.5 : 0, 1), true)
    return [car.x / 100, car.y / 100]
  })
  for (const [x, y] of ends)
    assert(
      Math.hypot(x - ends[1][0], y - ends[1][1]) < 2,
      ends.map((e) => e.map(Math.round)).join(' | '),
    )
  const car = plain()
  until(car, 40)
  for (let t = 0; t < 4; t += DT) car.drive(DT, pedals(0, 0, 1 * (car.ahead > 0)), true)
  for (let t = 0; t < 2; t += DT) car.drive(DT, pedals(), true)
  assert.equal(car.drive(DT, pedals(), true), false, 'duran araba kare çizdirir')
})
test('Fren pedalı duran arabayı geri sürer, gaz yeniden ileri alır', () => {
  const car = plain()
  for (let t = 0; t < 2; t += DT) car.drive(DT, pedals(0, 0, 1), true)
  assert(car.reverse && car.ahead < -2 && car.y > 0, 'geri ' + car.ahead)
  for (let t = 0; t < 3; t += DT) car.drive(DT, pedals(0, 1), true)
  assert(!car.reverse && car.ahead > 2, 'ileri ' + car.ahead)
})
test('Yokuşta kaymadan durur ve eğimle yatar, çay ocağı arabayı yavaşlatır', () => {
  const hill = plain({ height: (x, y) => -y * 0.25 })
  for (let t = 0; t < 3; t += DT) hill.drive(DT, pedals(), true)
  assert(Math.hypot(hill.x, hill.y) < 1, 'yokuşta kaydı ' + hill.y)
  assert(Math.abs(hill.pitch.at - Math.atan(0.25)) < 0.01, 'burun ' + hill.pitch.at)
  const speed = (kind) => {
    const car = plain({ kind: () => kind })
    for (let t = 0; t < 8; t += DT) car.drive(DT, pedals(0, 1), true)
    return car.ahead * 3.6
  }
  const [road, field, tea] = ['beton', 'çayır', 'çay'].map(speed)
  assert(road > field + 20 && field > 50 && tea > 8 && tea < 25, [road, field, tea].join())
})

test('Garajda durduğu yer boş, kapalı kepenk onu durdurur', () => {
  const { car, run, ride } = home()
  assert.equal(blocked(car), 0, 'araba bir şeyin içinde')
  ride.seat = 0
  run(3, pedals(0, 0.3))
  const nose = car.at(0, 2.19)[1]
  assert(nose > 905 && nose < 940, 'burun ' + nose)
  assert.equal(car.speed < 0.2, true)
  assert.equal(blocked(car), 0)
})
test('Kapalı araç kapısı durdurur, açılınca garajdan köy yoluna çarpmadan çıkılır', () => {
  const { car, run, ride, shutter, gate } = home()
  ride.seat = 0
  shutter.toggle(car)
  run(3)
  assert.equal(shutter.lift, shutter.top)
  for (let t = 0; t < 8; t += DT) run(DT, pedals(0, car.ahead < 4 ? 0.4 : 0))
  const nose = car.at(0, 2.19)[1]
  assert(nose > 1670 && nose < 1720, 'kapıda burun ' + nose)
  run(1)
  assert.equal(ride.gate(), gate)
  gate.toggle(car)
  run(2)
  let worst = 0
  for (const [x, y] of [
    [-494, 1500],
    [-496, 1750],
    [-500, 2050],
    // Down our own drive, then along the village road toward the fork.
    ...DRIVE.toReversed().filter(([x, y], k) => (x < -560 || y > 2700) && k % 3 === 0),
    RIGHT.spot(LEAVES_AT - 7, 0),
    RIGHT.spot(LEAVES_AT - 12, 0),
  ])
    for (let t = 0; t < 12; t += DT) {
      const [side, ahead] = car.into(x, y)
      if (Math.hypot(side, ahead) < 2.4 || (ahead < 0 && Math.hypot(side, ahead) < 5)) break
      const want = Math.min(8, 3 + 6 / (0.15 + 2 * Math.abs(Math.atan2(-side, ahead))))
      run(
        DT,
        pedals(
          clamp(Math.atan2(-side, ahead) * 2.2, -1, 1),
          clamp((want - car.ahead) / 2, 0, 1),
          clamp((car.ahead - want) / 3, 0, 1),
        ),
      )
      worst = Math.max(worst, car.knock)
    }
  const [x, y] = RIGHT.spot(LEAVES_AT - 12, 0)
  assert(Math.hypot(car.x - x, car.y - y) < 400, 'yolda değil ' + [car.x, car.y])
  assert(worst < 0.3, 'çarptı ' + worst)
  assert(Math.abs(car.z - car.earth.height(car.x, car.y)) < 12, 'tekerler yerde değil')
  assert(car.z < -300, 'tepeden inmedi ' + car.z)
  assert.equal(car.earth.kind(car.x, car.y), 'toprak')
})
test('Köy yollarında dört teker yere basar', () => {
  const { car } = home()
  let seen = 0
  for (const { line } of roads)
    for (let k = 3; k + 3 < line.length; k += 40) {
      const [[ax, ay], [bx, by]] = [line[k], line[k + 3]]
      if (!car.earth.free(ax, ay)) continue
      car.place(ax, ay, Math.atan2(bx - ax, ay - by))
      const { pitch, roll, z } = car.plane()
      seen++
      assert(Math.abs(pitch) < 0.6 && Math.abs(roll) < 0.5, [ax, ay, pitch, roll].join(' '))
      assert(Math.abs(z - car.earth.height(ax, ay)) < 30, 'havada ' + [ax, ay])
    }
  assert(seen > 100, seen + ' yer')
})

test('Ziyaretçi arabanın ve açık kapının içinden geçemez, çevresinden dolaşır', () => {
  const { walker, car, ride, run } = home()
  for (const [x, y, yaw] of [
    [-250, 620, -90],
    [-250, 760, -90],
    [-620, 620, 90],
    [-480, 860, 0],
  ]) {
    walker.spawn(x, y, -44, yaw, 0)
    for (let k = 0; k < 150; k++) walker.update([DT, 0.08, 1 / 120][k % 3], 0, 1, true, false, false)
    const [side, ahead] = car.into(walker.x, walker.y)
    assert(Math.abs(side) > 1.02 || Math.abs(ahead) > 2.2, 'arabanın içinde ' + [side, ahead])
  }
  // The leaf of the open door stands in the way too.
  walker.spawn(-250, 820, -44, 0, 0)
  ride.car.open(0, true)
  run(1.5)
  const [hinge, end] = car.leaf(0),
    middle = [(hinge[0] + end[0]) / 2, (hinge[1] + end[1]) / 2]
  assert(ride.stops(...middle, { x: middle[0], y: middle[1] + 90, z: -44 }), 'kapı geçiriyor')
  assert(!ride.stops(-250, 820, { x: -260, y: 800, z: -44 }), 'serbest yer kapalı')
})
test('Dört kapı açılır ve kapanır, duvara değmez, önünde duranı geri iter', () => {
  const { car, run, walker } = home()
  walker.spawn(-250, 300, -44, 0, 0)
  DOORS.forEach(({ object }, k) => {
    car.open(k)
    run(1.5)
    assert(car.doors[k].swing > 0.9 && car.doors[k].swing <= WIDE, object + ' ' + car.doors[k].swing)
    const [[ax, ay], [bx, by]] = car.leaf(k)
    for (const t of [0.5, 0.8])
      assert(car.earth.free(ax + (bx - ax) * t, ay + (by - ay) * t), object + ' duvarda')
    car.open(k)
    run(2)
    assert.equal(car.doors[k].swing, 0, object + ' kapanmadı')
  })
  // Someone right beside the driver's door.
  walker.spawn(...car.at(1.2, 0.1), -44, 90, 0)
  const { x } = walker
  car.open(0)
  run(2)
  assert(car.doors[0].swing > 1, 'kapı açılamadı ' + car.doors[0].swing)
  assert(walker.x > x + 15, 'ziyaretçi çekilmedi')
})
test('Her kapının yanında kendi koltuğu sunulur, arkadan ve uzaktan sunulmaz', () => {
  const { ride, walker, car } = home()
  DOORS.forEach(({ side, hinge, long }, k) => {
    const [x, y] = car.at(side * 1.9, hinge[1] - long * 0.7)
    walker.spawn(x, y, -44, side > 0 ? -90 : 90, 0)
    assert.equal(ride.free(), k, DOORS[k].object)
    assert.equal(ride.offer().text, DOORS[k].object + ' aç')
    walker.yaw += Math.PI
    assert.equal(ride.free(), undefined, DOORS[k].object + ' sırtı dönükken')
    // In the opening of the open door, looking at the seat.
    car.doors[k].swing = WIDE
    walker.spawn(...car.at(side * 1.2, hinge[1] - long * 0.5), -44, side > 0 ? -90 : 90, 0)
    assert.equal(ride.free(), k, DOORS[k].object + ' boşluğunda')
    car.doors[k].swing = 0
  })
  walker.spawn(-200, 250, -44, -90, 0)
  assert.equal(ride.free(), undefined, 'uzaktan')
})
test('F ile binilir, sürülür ve dururken inilir, inen arabanın yanında ayakta durur', () => {
  const { ride, walker, car, run, shutter } = home()
  ride.press('KeyF')
  assert.equal(ride.seat, 0)
  assert(!ride.drives, 'binerken sürülmez')
  run(2)
  assert(ride.drives)
  assert.equal(car.doors[0].goal, 0, 'kapı arkasından kapanır')
  const eye = ride.view().position,
    [side, ahead] = car.into(eye.x * 100 + 470, eye.z * 100 + 425)
  assert(
    Math.abs(side - DOORS[0].eye[0]) < 0.03 && Math.abs(ahead - DOORS[0].eye[2]) < 0.03,
    'göz sürücü koltuğunda değil',
  )
  shutter.lift = shutter.goal = shutter.top
  run(1.6, pedals(0, 0.6))
  assert(car.speed > 2)
  ride.press('KeyF')
  assert(ride.drives, 'giderken inilmez')
  while (car.ahead > 0) run(DT, pedals(0, 0, 1))
  run(0.3)
  ride.press('KeyF')
  run(2)
  assert.equal(ride.seat, -1)
  const at = car.into(walker.x, walker.y)
  assert(at[0] > 1.1 && at[0] < 1.8 && Math.abs(at[1]) < 2, 'indiği yer ' + at)
  assert(walker.ground(walker.x, walker.y, walker.z) > -60, 'yerde değil')
  run(2)
  assert(
    car.doors.every((d) => d.swing === 0),
    'kapı açık kaldı',
  )
  const { x, y } = walker
  walker.yaw = car.yaw - Math.PI / 2
  for (let k = 0; k < 60; k++) walker.update(DT, 0, 1, false, false, false)
  assert(Math.hypot(walker.x - x, walker.y - y) > 60, 'inince yürüyemiyor')
})
test('Duran arabada far ve kamera tuşu da görüntüyü yeniler, sonra sahne yine durur', () => {
  for (let own = 0; own < KINDS.length; own++) {
    const { ride, car, walker, run } = home(own)
    car.place(-1500, 2270, -Math.PI / 2)
    walker.spawn(...car.at(1.7, 0.1), car.z, (car.yaw * 180) / Math.PI + 90, -8)
    ride.press('KeyF')
    run(8)
    assert(ride.drives, car.kind.id + ' binilemedi')
    assert(!ride.update(DT), car.kind.id + ' dururken çiziliyor')
    // Long enough for the dials, which are drawn a few times a second.
    for (const key of ['KeyL', 'KeyL', 'KeyV', 'KeyV']) {
      ride.press(key)
      let shown = 0
      while (ride.update(DT) && shown < 9) shown += DT
      assert(shown > 0.08, car.kind.id + ' ' + key + ' görünmedi ' + shown)
      assert(shown < 9, car.kind.id + ' ' + key + ' sonrası durmadı')
    }
  }
})
test('Duvar dibinde öbür yandan inilir', () => {
  const { ride, walker, car, run } = home()
  // The left side close to the wall of the garage.
  car.place(-250, 560, Math.PI)
  ride.seat = 0
  run(0.1)
  ride.press('KeyF')
  run(2)
  assert.equal(ride.seat, -1)
  assert(walker.ground(walker.x, walker.y, walker.z) > -2000, 'duvarın içinde')
  const [side, ahead] = car.into(walker.x, walker.y)
  assert(Math.abs(side) > 1.05 || Math.abs(ahead) > 2.3, 'arabanın içinde ' + [side, ahead])
})
test('Kepenk ve araç kapısı altındaki arabayı bekler', () => {
  const { car, shutter, gate, run, walker } = home()
  walker.spawn(271, 1300, -47, 0, 0)
  shutter.lift = shutter.goal = shutter.top
  car.place(-482, 960, Math.PI)
  shutter.toggle(walker)
  run(5)
  assert(shutter.lift >= car.kind.height + shutter.low, 'kepenk arabaya indi ' + shutter.lift)
  car.place(-482, 1300, Math.PI)
  run(5)
  assert.equal(shutter.lift, 0, 'kepenk kapanmadı')
  gate.swing = gate.goal = 1.5
  car.place(-496, 1790, Math.PI)
  gate.toggle(walker)
  run(4)
  const near = Math.min(...car.rim().map(([x, y]) => gate.gap(x, y)))
  assert(near >= 5, 'kanat arabada ' + near)
  car.place(-3000, 2330, -1.7)
  run(4)
  assert.equal(gate.swing, 0, 'kapı kapanmadı')
})
test('Yoldaki araba garaja getirilir, yanına gidilir', () => {
  const { ride, walker, car } = home()
  car.place(-3000, 2330, (262 * Math.PI) / 180)
  ride.visit()
  assert(Math.hypot(walker.x - car.x, walker.y - car.y) < 400)
  assert(Math.abs(walker.z - car.z) < 60, 'yükseklik ' + [walker.z, car.z])
  assert.equal(ride.free() === undefined, false, 'kapıya bakmıyor')
  ride.fetch()
  assert.deepEqual([car.x, car.y, car.yaw], [HOME.x, HOME.y, HOME.yaw])
  assert.equal(blocked(car), 0)
})
test('Çağrılan araba her duraktan yanaşır, boş yerde ve kaymadan durur, kapısına yürünür', () => {
  const { walker, ride, car } = home()
  car.here = false
  assert.equal(ride.call(), undefined, 'gelmemiş araba çağrıldı')
  car.here = true
  const check = (name) => {
    const { x, y } = walker,
      to = ride.call()
    assert(to, name + ': yer bulunamadı')
    assert.deepEqual([car.x, car.y, car.yaw], [to.x, to.y, to.yaw], name)
    assert.deepEqual([walker.x, walker.y], [x, y], name + ': ziyaretçi kıpırdadı')
    assert.equal(blocked(car), 0, name + ': bir şeye değiyor')
    assert.equal(outside(car.x, car.y), outside(x, y), name + ': duvarın öbür yanında')
    assert(!car.stops(x, y, { x: x + 1e4, y, z: car.z }), name + ': ziyaretçinin üstünde')
    for (let t = 0; t < 1; t += DT) car.drive(DT)
    assert(Math.hypot(car.x - to.x, car.y - to.y) < 1, name + ': kaydı')
    return Math.hypot(to.x - x, to.y - y) / 100
  }
  stops.forEach(([name, floor], k) => {
    walker.goto(k)
    const far = check(name)
    if (floor === 4) assert(far < 8 && onRoad(car.x, car.y) < 0, name + ' ' + far)
    // From the garden and the house it waits before the garage, nose to the gate.
    else assert(Math.abs(car.x + 496) < 200 && car.y > 1180 && car.y < 1490, name + ' ' + car.y)
    ride.visit()
    assert(car.near(walker) !== undefined, name + ': kapısına varılmıyor')
  })
  // Anywhere on the slopes, in the forest it waits on the road.
  for (let k = 0, n = 0; n < 60; k++) {
    const [p, q, turn] = chance(k, 9, 77),
      [x, y] = [-150000 + p * 200000, -80000 + q * 150000],
      z = meadow(x, y)
    if (z < -1e5) continue
    n++
    walker.spawn(x, y, z, turn * 360)
    check([x, y].map(Math.round).join())
  }
  // Nobody calls it from its own seat.
  ride.seat = 0
  assert.equal(ride.call(), undefined)
})
test('Garajın önüne çağrılan araba açık kapıdan yola çıkar', () => {
  const { walker, ride, car, gate, run } = home()
  walker.goto(7)
  ride.call()
  gate.toggle({ x: car.x, y: car.y })
  run(3)
  ride.seat = 0
  let hit = 0
  for (let t = 0; t < 6 && car.y < 2000; t += DT) {
    run(DT, pedals(0, car.speed < 5 ? 0.4 : 0))
    hit = Math.max(hit, car.knock)
  }
  assert(car.y >= 2000 && hit < 0.05, [car.y, hit].join())
})
test('Çağrılan arabanın nerede beklediği söylenir', () => {
  const at = (x, y) => ({ x, y, yaw: 0 })
  assert.equal(news('BMW', at(-496, 1190), { x: 560, y: 540 }), 'BMW garajın önünde · 12 m')
  assert.equal(news('L200', at(610, 2190), { x: 560, y: 540 }), 'L200 evin önündeki yolda · 17 m')
  assert.equal(news('L200', at(0, 2260), { x: 300, y: 2300 }), 'L200 yanında.')
  assert.equal(news('Isuzu', at(0, 2260), { x: 300, y: 6300 }), 'Isuzu en yakın yolda · 41 m')
  assert.equal(news('BMW', at(0, 3200), { x: 0, y: 4700 }), 'BMW geldi · 15 m')
  // The cards of the menu say where each one stands.
  const { ride, walker } = home()
  walker.spawn(560, 540, 0, 0, 0)
  assert.deepEqual(
    ride.cars.map((car) => where(car, walker)),
    [
      'Garajda · 10 m',
      'Evin önünde · 18 m',
      'Evin önünde · 17 m',
      'Çağırınca gelir',
      'Çağırınca gelir',
      'Çağırınca gelir',
      'Çağırınca gelir',
    ],
  )
  ride.cars[1].place(-3000, 2330, 0)
  assert.equal(where(ride.cars[1], walker), '40 m uzakta')
  ride.cars[1].place(-300000, 2330, 0)
  assert.equal(where(ride.cars[1], walker), '3,0 km uzakta')
  ride.cars[1].place(560, 900, 0)
  assert.equal(where(ride.cars[1], walker), 'Yanında')
})
test('Haritada önümüzdeki yukarıda, sağımızdaki sağdadır', () => {
  const near = ([a, b], [c, d]) => assert(Math.hypot(a - c, b - d) < 1e-6, [a, b, c, d].join())
  near(onMap({ x: 10, y: 20, yaw: 0 }, 10, -80), [0, -100])
  near(onMap({ x: 10, y: 20, yaw: 0 }, 110, 20), [100, 0])
  // Turned to the right, +X lies ahead and the road on the right.
  near(onMap({ x: 10, y: 20, yaw: Math.PI / 2 }, 110, 20), [0, -100])
  near(onMap({ x: 10, y: 20, yaw: Math.PI / 2 }, 10, 120), [100, 0])
  const car = plain()
  car.place(300, -200, 0.7)
  near(onMap(car, ...car.at(0, 5)), [0, -500])
  near(onMap(car, ...car.at(-2, 0)), [200, 0])
  // It reaches farther outside the garden and with speed.
  assert(sight(0, 0) < sight(0, 9000) && sight(0, 9000) <= sight(0, 9000, 0))
  assert(sight(0, 9000, 30) > sight(0, 9000, 5) && sight(0, 9000, 90) === 18000)
})
test('Dış kamera arabayı görür, duvarın ve yerin içine girmez', () => {
  const { ride, car, run, shutter } = home()
  ride.seat = 0
  ride.press('KeyV')
  for (const [x, y, yaw, open] of [
    [HOME.x, HOME.y, 180, false],
    [-482, 1300, 180, false],
    [-482, 900, 180, true],
    [-3000, 2330, 262, true],
    [-107200, -59900, 230, true],
  ]) {
    car.place(x, y, (yaw * Math.PI) / 180)
    shutter.lift = shutter.goal = open ? shutter.top : 0
    ride.trail = { yaw: car.yaw, away: 5.6, up: car.z / 100, slope: car.pitch.at }
    run(2)
    const { position: p, turn } = ride.view(),
      [px, py] = [p.x * 100 + 470, p.z * 100 + 425],
      far = Math.hypot(px - car.x, py - car.y),
      label = [x, y].join()
    assert(far > 130 && far < 900, label + ' uzaklık ' + far)
    const ground = car.earth.height(px, py)
    if (ground !== undefined) assert(p.y * 100 > ground + 20, label + ' yerin altında')
    if (!open) assert(Math.abs(py - 940) > 15, label + ' kepengin içinde')
    // The middle of the car lies before the camera.
    const way = [car.x - px, car.y - py].map((v) => v / far),
      ahead = [0, 0, -1]
    const [qx, qy, qz, qw] = [turn.x, turn.y, turn.z, turn.w],
      fx = 2 * (qx * qz + qw * qy) * ahead[2],
      fz = (1 - 2 * (qx * qx + qy * qy)) * ahead[2]
    assert((fx * way[0] + fz * way[1]) / Math.hypot(fx, fz) > 0.95, label + ' arabaya bakmıyor')
  }
})
