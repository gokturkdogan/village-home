// The cars together: where they stand, how the four pickups, the Transit and the Egea drive, and that each
// has an engine of its own. The last four stand nowhere until they are called. The BMW alone is
// tested in surus.test.mjs and ses.test.mjs.
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Car } from '../src/araba.ts'
import { EGEA, F44, HILUX, ISUZU, KINDS, L200, RAPTOR, TRANSIT } from '../src/araclar.ts'
import { outside } from '../src/cevre.ts'
import { Gates } from '../src/gates.ts'
import { Motor } from '../src/motor.ts'
import { onRoad } from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import { Ride } from '../src/surus.ts'
import { Walk, clamp, stops } from '../src/world.ts'
import { where } from '../src/cagir.ts'

const raw = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2)),
  DT = 1 / 60,
  pedals = (steer = 0, gas = 0, brake = 0, hand = false) => ({ steer, gas, brake, hand })
function plain(kind, more = {}) {
  const car = new Car({ free: () => true, height: () => 0, kind: () => 'beton', ...more }, kind)
  car.place(0, 0, 0)
  return car
}
// The real place with all cars, somebody in the front garden.
function home(own = 0) {
  const walker = new Walk(grid),
    gates = new Gates(),
    ride = new Ride(walker, gates)
  for (const car of ride.cars) car.here = true
  const car = (ride.car = ride.cars[own])
  walker.stops = (x, y, from) => gates.stops(x, y, from) || ride.stops(x, y, from)
  walker.spawn(271, 1300, -47, 0, 0)
  const run = (seconds, p) => {
    for (let t = 0; t < seconds; t += DT) {
      gates.update(DT, walker, ride.rims())
      ride.update(DT, p)
    }
  }
  return { walker, gates, ride, car, run, gate: gates.all.find((g) => g.name === 'Araç kapısı') }
}
const blocked = (car) => car.kind.outline.filter((o) => !car.free(...car.at(...o))).length
// Drives along some places. Returns the hardest hit.
function follow({ car, run }, way) {
  let worst = 0
  for (const [x, y] of way)
    for (let t = 0; t < 12; t += DT) {
      const [side, ahead] = car.into(x, y)
      if (Math.hypot(side, ahead) < 2.2 || ahead < 1.2) break
      const turn = Math.atan2(-side, ahead),
        want = Math.min(8, 2 + 6 / (0.15 + 2 * Math.abs(turn)))
      run(
        DT,
        pedals(
          clamp(turn * 3, -1, 1),
          clamp((want - car.ahead) / 2, 0, 1) * 0.7,
          clamp((car.ahead - want) / 3, 0, 1),
        ),
      )
      worst = Math.max(worst, car.knock)
    }
  return worst
}

test('Kamyonetler bahçenin dışındaki yolda park hâlinde, iki kapının önünü boş bırakır', () => {
  const { ride } = home()
  assert.deepEqual(
    ride.cars.map((c) => c.kind.id),
    ['f44', 'isuzu', 'l200', 'raptor', 'transit', 'egea', 'hilux'],
  )
  for (const car of ride.cars.slice(0, 3))
    assert.equal(blocked(car), 0, car.kind.name + ' bir şeyin içinde')
  for (const car of ride.cars.slice(1, 3)) {
    const { name } = car.kind
    for (const [x, y] of car.rim()) {
      assert(outside(x, y) && onRoad(x, y) < 0, name + ' yolun dışında ' + [x, y])
      // The stones before the big gate and the path of the small one.
      assert(x > -300 && !(x > 204 && x < 338), name + ' kapının önünde ' + x)
    }
    // The nose to the village, the wheels level.
    assert.equal(car.yaw, -Math.PI / 2)
    assert(Math.abs(car.plane().pitch) < 0.03 && Math.abs(car.plane().roll) < 0.03, 'yan yatıyor')
  }
})
test('Raptor, Transit, Egea ve Hilux çağrılana kadar hiçbir yerde değildir, yerlerine dönüşte yine kaybolur', () => {
  for (const kind of [RAPTOR, TRANSIT, EGEA, HILUX]) {
    const { ride, walker, run } = home(),
      own = ride.cars.find((c) => c.kind === kind),
      unseen = (when) => {
        const { x, y } = own
        assert(own.here && !own.out && !own.stands, when)
        assert.equal(where(own, walker), 'Çağırınca gelir')
        assert(!ride.cars[0].others.some((o) => o.stands && o.covers(x, y)), when + ': yolu kapatıyor')
        assert(!ride.stops(x + 50, y, { x: x + 400, y, z: own.z }), when + ': yürüyeni durduruyor')
        assert.equal(ride.rims().length, parked, when + ': kapılar onu görüyor')
      },
      parked = [F44, ISUZU, L200].reduce((n, { outline }) => n + outline.length, 0)
    assert.equal(kind.home, undefined)
    unseen('başta')
    run(0.5)
    unseen('bir süre sonra')
    const to = ride.call(own)
    assert(to && own.stands && ride.car === own, 'çağrılınca gelmedi')
    assert(!where(own, walker).startsWith('Çağırınca'), where(own, walker))
    // Somebody may even sit in it when all cars are sent back.
    ride.seat = 0
    ride.fetch()
    assert.equal(ride.seat, -1)
    unseen('yerlerine dönünce')
    run(0.5)
    assert(ride.call(own) && own.stands, 'ikinci kez gelmedi')
  }
})
test('Üç arabanın her biri, öbürleri yerindeyken köy yoluna çıkar', () => {
  const lane = [
    [-1500, 2270],
    [-3000, 2330],
  ]
  ;[
    [[-482, 1200], [-490, 1750], [-500, 2050], [-900, 2260], ...lane],
    [[-900, 2260], ...lane],
    // Round the Isuzu in front of it, over a strip of the meadow.
    [[240, 2400], [-100, 2440], [-700, 2300], ...lane],
  ].forEach((way, k) => {
    const all = home(k),
      { car, ride, gate, run } = all
    ride.shutter.lift = ride.shutter.goal = ride.shutter.top
    gate.toggle({ x: car.x, y: 1300 })
    run(4)
    ride.seat = 0
    const worst = follow(all, way)
    assert(
      car.x < -2700 && Math.abs(car.y - 2320) < 150,
      car.kind.name + ' yolda değil ' + [car.x, car.y],
    )
    assert(worst < 0.1, car.kind.name + ' çarptı ' + worst)
  })
})
test('Garajın önüne çağrılan her araba kapıdan çıkar, kapı ona takılmadan açılır', () => {
  for (const k of KINDS.keys()) {
    for (const y of [1300, 1900]) {
      const { ride, gate, run } = home(k)
      ride.call(ride.cars[k])
      gate.toggle({ x: -482, y })
      run(6)
      assert(gate.goal && gate.swing === gate.goal, `${k} ${y}: ${gate.swing} / ${gate.goal}`)
    }
    const all = home(k),
      { car, ride, gate, run } = all
    ride.call(car)
    assert(car.y > 1180 && car.y < 1270 && blocked(car) === 0, car.kind.name + ' ' + car.y)
    // The tail is clear of the shutter.
    assert(Math.min(...car.rim().map(([, y]) => y)) > 935, car.kind.name + ' kepengin altında')
    gate.toggle({ x: car.x, y: 1300 })
    run(4)
    ride.seat = 0
    const worst = follow(all, [
      [-490, 1750],
      [-500, 2050],
      [-900, 2260],
      [-1500, 2270],
      [-3000, 2330],
    ])
    assert(car.x < -2700, car.kind.name + ' yolda değil ' + [car.x, car.y])
    assert(worst < 0.1, car.kind.name + ' çarptı ' + worst)
  }
})
test('Kamyonetler, Transit ve Egea kendi motorları gibi hızlanır, durur ve döner', () => {
  const run = (kind) => {
    const car = plain(kind),
      at = {}
    for (let t = 0; t < 70; t += DT) {
      car.drive(DT, pedals(0, 1), true)
      for (const v of [50, 100]) if (car.ahead * 3.6 >= v) at[v] ??= t
    }
    const top = car.ahead * 3.6,
      slow = plain(kind)
    while (slow.ahead * 3.6 < 100) slow.drive(DT, pedals(0, 1), true)
    const { y } = slow
    while (slow.ahead > 0) slow.drive(DT, pedals(0, 0, 1), true)
    const round = plain(kind),
      xs = []
    for (let k = 0; k < 3600; k++) {
      round.drive(DT, pedals(1, round.ahead < 2.2 ? 0.3 : 0), true)
      if (k > 800) xs.push(round.at(kind.track / 2, kind.wheelbase / 2)[0])
    }
    return {
      half: at[50],
      hundred: at[100],
      top,
      stop: (y - slow.y) / 100,
      circle: (Math.max(...xs) - Math.min(...xs)) / 100,
    }
  }
  const [a, b, c, d, e, f] = [ISUZU, L200, RAPTOR, TRANSIT, EGEA, HILUX].map(run)
  // 59 kW against 1.4 tons, 131 kW against 2, 336 kW against 2.7, and 125 kW against 2.4 tons and the wind.
  assert(a.hundred > 15 && a.hundred < 21, 'Isuzu 0-100 ' + a.hundred)
  assert(b.hundred > 9 && b.hundred < 12, 'L200 0-100 ' + b.hundred)
  assert(Math.abs(a.top - 138) < 5, 'Isuzu son hız ' + a.top)
  assert(Math.abs(b.top - 176) < 4, 'L200 son hız ' + b.top)
  assert(c.hundred > 5 && c.hundred < 7.5, 'Raptor 0-100 ' + c.hundred)
  assert(Math.abs(c.top - 172) < 4, 'Raptor son hız ' + c.top)
  // Far longer than the others, it needs more room to turn.
  assert(c.stop > 37 && c.stop < 47, 'Raptor fren ' + c.stop)
  assert(c.circle > 13 && c.circle < 15, 'Raptor dönüş çapı ' + c.circle)
  assert(d.hundred > 11 && d.hundred < 15, 'Transit 0-100 ' + d.hundred)
  assert(d.top > 155 && d.top < 168, 'Transit son hız ' + d.top)
  assert(d.stop > 38 && d.stop < 48, 'Transit fren ' + d.stop)
  assert(Math.abs(d.circle - 11.9) < 0.6, 'Transit dönüş çapı ' + d.circle)
  // The real one needs 9.6 seconds and reaches 212 km/h.
  assert(Math.abs(e.hundred - 9.6) < 0.5, 'Egea 0-100 ' + e.hundred)
  assert(Math.abs(e.top - 212) < 5, 'Egea son hız ' + e.top)
  assert(e.stop > 34 && e.stop < 40, 'Egea fren ' + e.stop)
  assert(Math.abs(e.circle - 10.9) < 0.3, 'Egea dönüş çapı ' + e.circle)
  // 110 kW against 2.1 tons. The one with the short cabin is given with 13.2 seconds.
  assert(Math.abs(f.hundred - 13) < 0.7, 'Hilux 0-100 ' + f.hundred)
  assert(Math.abs(f.top - 170) < 4, 'Hilux son hız ' + f.top)
  assert(f.stop > 37 && f.stop < 46, 'Hilux fren ' + f.stop)
  assert(Math.abs(f.circle - 12.6) < 0.3, 'Hilux dönüş çapı ' + f.circle)
  for (const r of [a, b]) {
    assert(r.stop > 37 && r.stop < 46, 'fren ' + r.stop)
    assert(r.circle > 11 && r.circle < 12.4, 'dönüş çapı ' + r.circle)
  }
})
test('Kamyonetler, Transit ve Egea virajda devrilmeden döner, köyün en dik yolunu çıkar', () => {
  for (const kind of [ISUZU, L200, RAPTOR, TRANSIT, EGEA, HILUX]) {
    for (const v of [50, 90]) {
      const car = plain(kind)
      while (car.ahead * 3.6 < v) car.drive(DT, pedals(0, 1), true)
      for (let k = 0; k < 240; k++) {
        car.drive(DT, pedals(1, 0.5), true)
        assert(Math.abs(Math.atan2(car.aside, car.ahead)) < 0.2, kind.name + ' kaydı')
        assert(Math.abs(car.roll.at) < 0.1, kind.name + ' yattı ' + car.roll.at)
      }
    }
    // No lane of the village is steeper than 0.4.
    for (const ground of ['beton', 'toprak']) {
      const car = plain(kind, { height: (x, y) => -y * 0.4, kind: () => ground })
      for (let t = 0; t < 12; t += DT) car.drive(DT, pedals(0, 1), true)
      assert(car.ahead > 1.5, `${kind.name} ${ground} yokuşta kaldı ${car.ahead}`)
      const still = plain(kind, { height: (x, y) => -y * 0.25, kind: () => ground })
      for (let t = 0; t < 3; t += DT) still.drive(DT, pedals(), true)
      assert(Math.hypot(still.x, still.y) < 1, kind.name + ' yokuşta kaydı')
    }
  }
})
test('Kare hızı öbür arabaların yolunu da değiştirmez, duran araba uyur', () => {
  for (const kind of [ISUZU, L200, RAPTOR, TRANSIT, EGEA, HILUX]) {
    const ends = [1 / 30, 1 / 60, 1 / 120].map((h) => {
      const car = plain(kind)
      for (let k = 0; k < 8 / h; k++) car.drive(h, pedals(k * h > 4 ? 0.5 : 0, 1), true)
      return [car.x / 100, car.y / 100]
    })
    for (const [x, y] of ends) assert(Math.hypot(x - ends[1][0], y - ends[1][1]) < 2, ends.join(' | '))
    const car = plain(kind)
    for (let t = 0; t < 5; t += DT) car.drive(DT)
    assert(car.asleep && !car.drive(DT), kind.name + ' uyumuyor')
    car.drive(DT, pedals(0, 1), true)
    for (let t = 0; t < 1; t += DT) car.drive(DT, pedals(0, 1), true)
    assert(!car.asleep && car.ahead > 1, kind.name + ' uyanmıyor')
  }
})
test('Arabalar birbirinin içinden geçmez', () => {
  const { ride, run } = home(2),
    [bmw, , l200] = ride.cars
  // On the open lane, one right behind the other.
  bmw.place(-3000, 2330, -Math.PI / 2)
  l200.place(-1700, 2290, -Math.PI / 2)
  ride.seat = 0
  let hit = 0
  for (let t = 0; t < 4; t += DT) {
    run(DT, pedals(0, 0.5))
    hit = Math.max(hit, l200.knock)
  }
  assert(hit > 1, 'çarpışma hissedilmedi ' + hit)
  assert.equal(blocked(l200), 0, 'öbür arabanın içinde')
  assert(l200.x - bmw.x > 440, 'içinden geçti ' + (l200.x - bmw.x))
  assert.deepEqual([bmw.x, bmw.y], [-3000, 2330])
})
test('Her arabaya kendi kapısından binilir, bakılan kapı sunulur, inince yanında durulur', () => {
  const { ride, walker, run } = home()
  // On the open lane, for they have no place of their own.
  ride.cars[3].place(-1700, 2290, -Math.PI / 2)
  ride.cars[4].place(-1040, 2270, -Math.PI / 2)
  ride.cars[5].place(1300, 2270, -Math.PI / 2)
  ride.cars[6].place(-2400, 2300, -Math.PI / 2)
  ride.cars.slice(1).forEach((car) => {
    const turn = (car.yaw * 180) / Math.PI
    car.kind.doors.forEach(({ side, hinge, long, object, eye }, k) => {
      // The doors of a boot lead to no seat.
      if (!eye) return
      walker.spawn(
        ...car.at(side * (car.kind.box.side + 0.67), hinge[1] - long * 0.7),
        car.z,
        turn + side * 90,
        0,
      )
      assert.equal(ride.free(), k, car.kind.name + ' ' + object)
      assert.equal(ride.offer().text, object + ' aç')
      walker.yaw += Math.PI
      assert(ride.offer()?.text !== object + ' aç', object + ' sırtı dönükken')
    })
    walker.spawn(
      ...car.at(car.kind.box.side + 0.67, car.kind.doors[0].hinge[1] - 0.8),
      car.z,
      turn + 90,
      0,
    )
    ride.press('KeyF')
    run(2)
    assert(ride.drives && ride.car === car, car.kind.name + ' sürülmüyor')
    assert.equal(car.doors[0].goal, 0, 'kapı arkasından kapanır')
    const { position } = ride.view(),
      [side, ahead] = car.into(position.x * 100 + 470, position.z * 100 + 425),
      [aside, up, far] = car.kind.doors[0].eye
    assert(Math.abs(side - aside) < 0.03 && Math.abs(ahead - far) < 0.03, 'göz koltukta değil')
    assert(Math.abs(position.y * 100 - car.z - up * 100) < 4, 'göz yüksekliği')
    // Seen from behind, the camera stays above the ground and away from the car.
    ride.press('KeyV')
    run(1)
    assert(ride.behind)
    ride.press('KeyV')
    ride.press('KeyF')
    run(3)
    assert.equal(ride.seat, -1)
    const at = car.into(walker.x, walker.y)
    assert(at[0] > 1 && at[0] < 2 && Math.abs(at[1]) < 2.3, 'indiği yer ' + at)
    assert(
      car.doors.every((d) => d.swing === 0),
      'kapı açık kaldı',
    )
  })
})
test('Kepenk yüksek kamyoneti de bekler', () => {
  const { ride, run } = home(),
    { shutter } = ride
  // The Transit is higher than the garage.
  for (const car of ride.cars.slice(1, 4)) {
    ride.fetch()
    shutter.lift = shutter.goal = shutter.top
    ride.cars[0].place(-3000, 2330, 0)
    car.place(-482, 960, Math.PI)
    assert.equal(blocked(car), 0, car.kind.name + ' kepengin altına sığmıyor')
    shutter.toggle()
    run(4)
    // Above the bar of the Raptor it has to stay fully open.
    const most = car === ride.cars[3] ? shutter.top : shutter.top - 1
    assert(shutter.lift >= car.kind.height + 15 && shutter.lift <= most, 'kepenk ' + shutter.lift)
    car.place(-3000, 3000, 0)
    run(4)
    assert.equal(shutter.lift, 0)
  }
})
test('Menüden istenen araba gelir, öbürleri yerinde kalır', () => {
  const { ride, walker } = home()
  stops.forEach(([name, floor], k) => {
    if (floor === 4) return
    for (const car of ride.cars) {
      ride.fetch()
      walker.goto(k)
      const others = ride.cars.filter((c) => c !== car).map((c) => [c.x, c.y])
      // From the house and the garden every car comes to the yard before the garage.
      const to = ride.call(car)
      assert(to, name + ': ' + car.kind.name + ' gelmedi')
      assert.equal(ride.car, car)
      assert(
        car.x === (car.kind === RAPTOR ? -496 : -482) && car.y > 1180 && car.y < 1270,
        name + ' ' + [car.x, car.y],
      )
      assert.equal(blocked(car), 0, name)
      assert.deepEqual(
        ride.cars.filter((c) => c !== car).map((c) => [c.x, c.y]),
        others,
      )
    }
    // The yard holds one. The others wait on the lane, clear of the gate and of each other.
    for (const order of [
      [0, 1, 2, 3, 4, 5, 6],
      [6, 5, 4, 3, 2, 1, 0],
      [1, 0, 4, 6, 2, 5, 3],
      [2, 6, 3, 0, 5, 1, 4],
    ]) {
      ride.fetch()
      for (const [n, c] of order.entries()) {
        const car = ride.cars[c],
          to = ride.call(car)
        assert(to, name + ': ' + car.kind.name + ' gelmedi')
        assert.equal(outside(car.x, car.y), n > 0, name + ': ' + car.kind.name)
        for (const [x] of n ? car.rim() : [])
          assert(x < -730 || x > -300, name + ': ' + car.kind.name + ' kapının önünde ' + x)
      }
      for (const car of ride.cars) assert.equal(blocked(car), 0, name + ': ' + car.kind.name)
    }
  })
  // Out in the village all of them find a place beside each other.
  stops.forEach(([name, floor], k) => {
    if (floor !== 4) return
    ride.fetch()
    walker.goto(k)
    const { x, y } = walker
    for (const car of ride.cars) {
      const to = ride.call(car)
      assert(to, name + ': ' + car.kind.name + ' gelmedi')
      assert(Math.hypot(to.x - x, to.y - y) < 3000, name + ': ' + car.kind.name + ' çok uzakta')
    }
    for (const car of ride.cars) {
      assert.equal(blocked(car), 0, name + ': ' + car.kind.name + ' bir şeye değiyor')
      assert(!car.stops(x, y, { x: x + 1e4, y, z: car.z }), name + ': ziyaretçinin üstünde')
      const { x: px, y: py } = car
      for (let t = 0; t < 1; t += DT) car.drive(DT)
      assert(Math.hypot(car.x - px, car.y - py) < 1, name + ': ' + car.kind.name + ' kaydı')
    }
  })
  ride.fetch()
  for (const { x, y, yaw, kind, out } of ride.cars)
    if (kind.home) assert.deepEqual([x, y, yaw], [kind.home.x, kind.home.y, kind.home.yaw])
    else assert(!out, kind.name + ' kaybolmadı')
})
test('Çağrılan her arabanın sürücü kapısına varılır', () => {
  const { ride, walker } = home()
  for (const name of ['Ön bahçe', 'Salon', 'Garaj ve atölye']) {
    ride.fetch()
    walker.goto(stops.findIndex((s) => s[0] === name))
    for (const car of ride.cars) assert(ride.call(car), name)
    for (const car of ride.cars) {
      ride.visit(car)
      assert(car.near(walker) !== undefined, name + ': ' + car.kind.name + ' kapısına varılmıyor')
    }
  }
})

// The engines: what they give to the ear.
const RATE = 48000,
  BLOCK = 128
function hear(motor, seconds, ask) {
  const many = Math.ceil((seconds * RATE) / BLOCK) * BLOCK,
    [pipe, bay] = [new Float32Array(many), new Float32Array(many)]
  for (let n = 0; n < many; n += BLOCK)
    motor.run(pipe.subarray(n, n + BLOCK), bay.subarray(n, n + BLOCK), {
      gas: 0,
      boost: 0,
      gear: 1,
      on: true,
      ...ask(n / RATE),
    })
  for (const x of [pipe, bay])
    assert(
      x.every((v) => Math.abs(v) <= 1),
      'ses taştı',
    )
  return pipe.map((v, k) => 0.36 * v + 0.32 * bay[k])
}
// Strength of everything between two frequencies.
function band(x, from, to) {
  let sum = 0
  const many = 90
  for (let k = 0; k < many; k++) {
    const hertz = from * (to / from) ** ((k + 0.5) / many),
      long = Math.min(x.length, Math.round((RATE * 40) / hertz)),
      pieces = Math.max(1, Math.min(6, Math.floor(x.length / long)))
    for (let p = 0; p < pieces; p++) {
      let [a, b] = [0, 0]
      for (let n = 0; n < long; n++) {
        const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / long),
          v = x[n + p * long] * w
        a += v * Math.cos((2 * Math.PI * hertz * n) / RATE)
        b += v * Math.sin((2 * Math.PI * hertz * n) / RATE)
      }
      sum += (a * a + b * b) / long ** 2 / pieces
    }
  }
  return Math.sqrt(sum)
}
const idle = (kind) => {
  const motor = new Motor(RATE, kind.voice)
  hear(motor, 2.5, () => ({ rpm: kind.idle }))
  return hear(motor, 1, () => ({ rpm: kind.idle }))
}
test('Rölantide dizeller takırdar: en çok Isuzu, sonra L200, BMW hiç', () => {
  const [bmw, isuzu, l200] = KINDS.map((kind) => {
    const x = idle(kind)
    return band(x, 800, 5000) / band(x, 30, 400)
  })
  assert(isuzu > 1.3 * l200 && l200 > 1.5 * bmw, [bmw, isuzu, l200].map((v) => v.toFixed(3)).join(' '))
})
test('L200 turbosu duyulur, Isuzu motorunda turbo yoktur', () => {
  const whistle = (kind) => {
    const { voice } = kind,
      motor = new Motor(RATE, voice),
      ask = () => ({ rpm: 3200, gas: 1, boost: 1 })
    hear(motor, 3, ask)
    const x = hear(motor, 1, ask),
      note = 3100 + 7200
    return band(x, note * 0.99, note * 1.01) / band(x, note * 1.06, note * 1.08)
  }
  assert(whistle(L200) > 2.5, 'L200 ' + whistle(L200))
  assert(whistle(ISUZU) < 1.6, 'Isuzu ' + whistle(ISUZU))
})
test('Her motor kendi marşıyla başlar, devriyle birlikte yükselir ve durunca susar', () => {
  const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length)
  for (const kind of KINDS) {
    const { voice } = kind,
      motor = new Motor(RATE, voice)
    hear(motor, voice.cranking * 0.7, () => ({ rpm: kind.idle }))
    assert(motor.speed > 120 && motor.speed < 300, kind.name + ' marş devri ' + motor.speed)
    hear(motor, 3, () => ({ rpm: kind.idle }))
    assert(Math.abs(motor.speed - kind.idle) < 15, kind.name + ' rölanti ' + motor.speed)
    const quiet = rms(hear(motor, 1, () => ({ rpm: kind.idle }))),
      full = rms(hear(motor, 1, () => ({ rpm: kind.redline * 0.8, gas: 1, boost: 1 })))
    assert(full > quiet * 2 && quiet > 0.01 && full < 0.35, `${kind.name} ${quiet} ${full}`)
    hear(motor, 2.5, () => ({ on: false, rpm: kind.idle }))
    assert(
      hear(motor, 0.1, () => ({ on: false, rpm: kind.idle })).every((v) => v === 0),
      kind.name + ' susmadı',
    )
  }
  // The voice of a diesel belongs to its gearbox too: with a clutch the power goes for longer.
  assert(ISUZU.voice.cut[0] > 3 * F44.voice.cut[0] && ISUZU.shift > 2 * F44.shift)
})
