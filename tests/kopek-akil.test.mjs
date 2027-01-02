// What the chihuahua does, without a picture: it runs to whoever comes home and greets them, follows
// them to every room it may enter, lies down when nothing happens and goes home when they leave.
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { outside } from '../src/cevre.ts'
import { Gates } from '../src/gates.ts'
import { KENNEL, Mind } from '../src/kopek-akil.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk, stops } from '../src/world.ts'

const file = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(file.buffer, file.byteOffset, file.length / 2)),
  DT = 1 / 60
// A house with somebody in it, and dice that fall the same every time.
function home(...at) {
  let seed = 7
  const walker = new Walk(grid),
    gates = new Gates(),
    ride = { inside: false, cars: [], stops: () => false },
    dog = new Mind(walker, gates, ride, () => (seed = (seed * 16807) % 2147483647) / 2147483647),
    h = { walker, gates, ride, dog, acts: new Set(), barks: 0, whines: 0 }
  walker.stops = (x, y, from) => gates.stops(x, y, from)
  walker.spawn(...at)
  h.far = () => Math.hypot(dog.x - walker.x, dog.y - walker.y)
  // Until `done`, at most `seconds`. Returns the seconds it took, or Infinity.
  h.run = (seconds, done = () => false, each = () => {}) => {
    for (let n = 1; n <= seconds * 60; n++) {
      const before = { x: dog.x, y: dog.y, z: dog.z }
      each(n * DT)
      dog.update(DT)
      gates.update(DT, walker, [], dog)
      if (dog.act) h.acts.add(dog.act.name)
      for (const { what } of dog.calls.splice(0)) what === 'hav' ? h.barks++ : h.whines++
      const gone = Math.hypot(dog.x - before.x, dog.y - before.y),
        where = [dog.x, dog.y, dog.z].map(Math.round).join()
      assert(gone < 12, 'sıçradı ' + where + ' ' + gone)
      assert(walker.ground(dog.x, dog.y, dog.z) === dog.z, 'duvarın içinde ' + where)
      assert(!outside(dog.x, dog.y), 'bahçeden çıktı ' + where)
      if (gone > 0.1)
        for (const g of gates.all)
          assert(
            (g.floor !== undefined && Math.abs(dog.z - g.floor) > 100) ||
              g.gap(dog.x, dog.y) > 4 ||
              g.gap(dog.x, dog.y) >= g.gap(before.x, before.y),
            g.name + ' içinden geçiyor ' + where,
          )
      if (done()) return n * DT
    }
    return Infinity
  }
  return h
}
const stop = (name) => stops.find(([n]) => n === name).slice(2)

test('Evde kimse yokken köpek kulübesinin yanında yatar', () => {
  const h = home(...stop('Cami avlusu'))
  h.run(8)
  assert.equal(h.dog.mode, 'yuva')
  assert(Math.hypot(h.dog.x - KENNEL.x, h.dog.y - KENNEL.y) < 3)
  assert.equal(h.dog.wish.pose, 'yat')
  assert.equal(h.barks + h.whines, 0)
})
test('Eve gelince koşarak gelir, havlar, sevinir', () => {
  const h = home(...stop('Cami avlusu'))
  h.run(25)
  // Through the gate on foot.
  h.walker.spawn(271, 1600, -47, 0, -8)
  const took = h.run(8, () => h.dog.mode === 'selam')
  assert(took < 7, 'gelmedi ' + took)
  assert(h.run(32, () => h.dog.mode === 'yanında') < 32, 'karşılama bitmiyor')
  assert(h.barks >= 4, 'havlamadı ' + h.barks)
  for (const act of ['kalk', 'tur', 'sürtün', 'eğil', 'pati']) assert(h.acts.has(act), act + ' yok')
  assert(h.far() < 320, 'uzakta ' + h.far())
  // Only the one greeting: it follows from then on.
  h.run(5)
  assert.equal(h.dog.mode, 'yanında')
})
test('Evin her odasına peşimizden gelir, kapalı banyoda ve saunada kapıda bekler', () => {
  const h = home(...stop('Salon')),
    lost = []
  h.run(12)
  for (const [name, , x, y, z, a, b] of stops) {
    if (outside(x, y)) continue
    h.walker.spawn(x, y, z, a, b)
    const closed = /[Bb]anyo|WC|Sauna/.test(name),
      there = () =>
        Math.abs(h.dog.z - h.walker.z) < 60 && (h.far() < 320 || (closed && h.dog.wish.pose === 'otur'))
    if (h.run(22, there) === Infinity)
      lost.push(name + ' ' + [h.dog.x, h.dog.y, h.dog.z].map(Math.round) + ' ' + Math.round(h.far()))
    h.run(1.5)
  }
  assert.deepEqual(lost, [])
})
test('Yürüyenin yanından kopmaz ve ayağına dolanmaz', () => {
  const h = home(560, 480, 0, -62)
  h.run(12)
  // Up the stairs, by the way the dog itself would take.
  const { walker, gates, dog } = h,
    search = dog.paths.search({ ...walker }, { x: 400, y: 430, z: 306 }, 30, (x, y, z) =>
      gates.stops(x, y, { x: x + 1e4, y, z }) ? Infinity : 0,
    )
  let found
  do found = search.next()
  while (!found.done)
  const { points, whole } = found.value
  assert(whole, 'yol yok')
  let most = 0
  const took = h.run(
    20,
    () => !points.length,
    () => {
      while (points.length && Math.hypot(points[0].x - walker.x, points[0].y - walker.y) < 8)
        points.shift()
      if (!points.length) return
      const { x, y } = points[0],
        d = Math.hypot(x - walker.x, y - walker.y),
        go = Math.min(d, 183 * DT)
      walker.slide(((x - walker.x) / d) * go, ((y - walker.y) / d) * go)
      walker.yaw = Math.atan2(x - walker.x, walker.y - y)
      most = Math.max(most, h.far())
    },
  )
  assert(took < 15, 'yukarı çıkılmadı ' + took)
  assert(most < 420, 'geride kaldı ' + most)
  assert(h.run(4, () => h.dog.z > 290 && h.far() < 320) < 4, 'yukarı gelmedi')
  // Somebody stands where it stands: it makes room.
  walker.spawn(dog.x, dog.y, dog.z)
  assert(h.run(1.5, () => h.far() > 34) < 1.5, 'çekilmedi ' + h.far())
})
test('Biz dururken önce oynar, sonra yatar ve uyur, kalkınca uyanır', () => {
  const h = home(560, 480, 0, -62)
  h.run(45)
  assert.equal(h.dog.wish.pose, 'yat')
  h.run(40)
  assert(h.dog.asleep, 'uyumadı ' + h.dog.wish.pose)
  for (let n = 0; n < 40; n++) h.run(DT, undefined, () => h.walker.slide(-3, 0))
  assert(!h.dog.asleep && h.dog.wish.pose === 'dur', 'uyanmadı')
})
test('Evden ayrılınca yerine döner, açtığı kapıları kapatır', () => {
  const h = home(...stop('Sinema odası'))
  // Every door of the house is shut before it sets out.
  for (const g of h.gates.all) Object.assign(g, { swing: 0, goal: 0 })
  assert(h.run(25, () => h.dog.mode === 'selam') < 25, 'sinemaya gelmedi')
  h.walker.spawn(...stop('Cami avlusu'))
  const took = h.run(40, () => h.dog.mode === 'yuva')
  assert(took < 30, 'dönmedi ' + took)
  h.run(6)
  assert(Math.hypot(h.dog.x - KENNEL.x, h.dog.y - KENNEL.y) < 20)
  assert(Math.abs(h.dog.yaw - KENNEL.yaw) < 0.1, 'yönü ' + h.dog.yaw)
  assert.equal(h.dog.wish.pose, 'yat')
  assert.deepEqual(
    h.gates.all.filter((g) => g.goal).map((g) => g.name),
    [],
  )
})
test('Bahçe ve araç kapısını, sıcak odayı ve banyoları kendisi açmaz', () => {
  const h = home(...stop('Salon'))
  for (const g of h.gates.all) Object.assign(g, { swing: 0, goal: 0 })
  const shut = h.gates.all.filter(({ name }) => /^(Bahçe|Araç|Sıcak oda)|WC|[Bb]anyo/.test(name))
  assert(shut.length >= 5)
  for (const name of ['Ortak banyo', 'Ebeveyn banyosu', 'Salon']) {
    h.walker.spawn(...stop(name))
    h.run(14, undefined, () => {
      for (const g of shut) assert(!g.goal, g.name + ' açıldı')
    })
  }
  assert(h.whines > 0, 'kapıda ses çıkarmadı')
})
test('Önünde durduğu kapı açılırken ve kapanırken yoldan çekilir', () => {
  const h = home(...stop('Salon')),
    { gates, dog, walker } = h
  let tried = 0
  for (const g of gates.all.slice(0, 12)) {
    const middle = (g.from + g.to) / 2,
      at = (off) => (g.turned ? [g.line + off, middle] : [middle, g.line + off])
    for (const side of [1, -1])
      for (const shuts of [false, true]) {
        for (const o of gates.all) Object.assign(o, { swing: 0, goal: 0, lift: 0 })
        // It sits before the door and somebody comes out of it, or shuts it from behind the dog.
        const [x, y] = at(side * 40),
          z = [0, -23, -44].map((d) => walker.ground(x, y, g.floor + d)).find((h) => h !== -2000)
        if (z === undefined) continue
        walker.spawn(...at(side * (shuts ? 200 : -150)), g.floor)
        Object.assign(dog, { x, y, z, speed: 0, away: 0 })
        dog.go('yanında')
        g.swing = shuts ? side * 1.5 : 0
        g.goal = shuts ? 0 : side * 1.5
        tried++
        assert(
          h.run(3.5, () => g.swing === g.goal) < 3.5,
          `${g.name} ${shuts ? 'kapanmadı' : 'açılmadı'} ${[side, g.swing, g.goal, dog.x, dog.y]}`,
        )
      }
  }
  assert(tried > 40, 'denenen ' + tried)
})
test('Arabadan uzak durur, arabadakini karşılamak için inmesini bekler', () => {
  const h = home(...stop('Cami avlusu'))
  h.run(25)
  h.walker.spawn(-380, 1100, -49)
  h.ride.inside = true
  h.run(12)
  assert.equal(h.dog.mode, 'koş')
  assert(h.far() > 150 && h.far() < 900, 'uzaklık ' + h.far())
  h.ride.inside = false
  assert(h.run(6, () => h.dog.mode === 'selam') < 6, 'inince gelmedi')
  // One that drives at it makes it jump aside.
  h.run(2)
  const car = { x: h.dog.x + 250, y: h.dog.y, z: h.dog.z, speed: 4, stands: true }
  h.ride.cars = [car]
  const at = h.dog.x
  h.run(1)
  assert(Math.hypot(h.dog.x - car.x, h.dog.y - car.y) > 300 || at - h.dog.x > 50, 'arabadan kaçmadı')
})
