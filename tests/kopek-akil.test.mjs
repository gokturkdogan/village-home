// What the chihuahua does, without a picture: it runs to whoever comes home, greets them and goes back
// to its place. Told to, it follows them to every room it may enter, sits, lies down and shows its
// tricks, and for a whistle it comes from anywhere. When they leave it goes home.
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meadow, outside } from '../src/cevre.ts'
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
  // Told nothing it waits for a moment and goes back to its place. There is only the one greeting.
  assert(h.run(25, () => h.dog.mode === 'yuva') < 25, 'yerine dönmedi ' + h.dog.mode)
  h.walker.spawn(560, 480, 0)
  const { barks } = h
  h.run(20)
  assert.equal(h.dog.mode, 'yuva')
  assert.equal(h.barks, barks)
})
test('Uzun süre sonra gelen bahçe kapısında beklenir, geçip gidenin ardından yerine dönülür', () => {
  for (const [x, name] of [
    [271, 'bahçe'],
    [-496, 'araç'],
  ]) {
    const h = home(...stop('Cami avlusu')),
      { dog, walker } = h
    h.run(25)
    for (const g of h.gates.all) Object.assign(g, { swing: 0, goal: 0 })
    walker.spawn(x, 2150, -49)
    const near = () => Math.abs(dog.x - x) < 60 && dog.y > 1380 && dog.y < 1600 && dog.speed < 20
    assert(h.run(9, near) < 9, name + ' kapısına gelmedi ' + [dog.mode, dog.x, dog.y])
    h.run(3)
    assert.equal(dog.mode, 'kapı')
    assert(h.barks >= 3, 'havlamadı')
    walker.spawn(x, 1660, -47)
    assert(h.run(3, () => dog.mode === 'selam') < 3, name + ': içeri girince karşılamadı')
    // Away again, this time only past the house.
    walker.spawn(...stop('Cami avlusu'))
    h.run(45)
    assert.equal(dog.mode, 'yuva')
    walker.spawn(x, 2150, -49)
    h.run(5)
    assert.equal(dog.mode, 'kapı')
    walker.spawn(x - 2600, 2150, meadow(x - 2600, 2150))
    assert(h.run(12, () => dog.mode === 'yuva') < 12, name + ' kapısında kaldı')
  }
})
test('Beni takip et denince ayrılana kadar peşimizden gelir', () => {
  const h = home(560, 480, 0, -62),
    { dog, walker } = h
  h.run(8)
  dog.obey('takip')
  h.run(90)
  assert.equal(dog.mode, 'yanında')
  assert.equal(dog.order, 'takip')
  walker.spawn(...stop('Çocuk odası'))
  assert(h.run(15, () => dog.z > 290 && h.far() < 320) < 15, 'yukarı gelmedi')
  // A short way out of the gate does not end it, a long one does.
  walker.spawn(271, 2600, -49)
  h.run(6)
  assert.equal(dog.mode, 'dön')
  walker.spawn(560, 480, 0)
  assert(h.run(12, () => dog.mode === 'yanında' && h.far() < 320) < 12, 'dönünce gelmedi')
  walker.spawn(...stop('Cami avlusu'))
  h.run(45)
  assert.equal(dog.order, 'yuva')
  walker.spawn(560, 480, 0)
  assert(h.run(12, () => dog.mode === 'selam') < 12, 'karşılamadı')
  assert(h.run(70, () => dog.mode === 'yuva') < 70, 'eski komut sürüyor')
})
test('Otur ve yat denen yerde kalır, sonra yatar ve uyur, yerine git denince gider', () => {
  for (const order of ['otur', 'yat']) {
    const h = home(560, 480, 0, -62),
      { dog, walker } = h
    h.run(8)
    dog.obey(order)
    h.run(2)
    const { x, y } = dog,
      stays = () => Math.hypot(dog.x - x, dog.y - y) < 3
    assert.equal(dog.wish.pose, order)
    assert.equal(dog.order, order)
    walker.spawn(...stop('Çocuk odası'))
    h.run(20, undefined, () => assert(stays(), order + ': yerinden kalktı'))
    assert.equal(dog.wish.pose, order)
    // Whoever goes round it is looked after.
    walker.spawn(x + 60, y - 130, 0)
    h.run(2)
    assert(stays(), 'dönerken yürüdü')
    h.run(75)
    assert(dog.asleep, order + ': uyumadı')
    dog.obey('yuva')
    assert(h.run(25, () => dog.mode === 'yuva') < 25, 'yerine gitmedi')
    h.run(8)
    assert.equal(dog.wish.pose, 'yat')
  }
})
test('Patisini verir, göbeğini açar, sonra son söyleneni sürdürür', () => {
  for (const [order, after] of [
    ['takip', 'takip'],
    ['otur', 'otur'],
    [undefined, 'yuva'],
  ])
    for (const trick of ['pati', 'göbek']) {
      const h = home(560, 480, 0, -62),
        { dog } = h
      h.run(8)
      // Until it has greeted and waits.
      h.run(40, () => dog.mode === 'yanında')
      if (order) dog.obey(order)
      h.run(1.5)
      dog.act = undefined
      dog.obey(trick)
      const took = h.run(6, () => dog.act?.name === trick)
      assert(took < 6, [order, trick] + ' yapmadı ' + dog.mode)
      assert(h.run(1.5, () => dog.wish[trick === 'pati' ? 'paw' : 'pose'] !== 0) < 1.5)
      h.run(40)
      assert.equal(dog.order, after, [order, trick] + ' sonra ' + dog.order)
    }
})
test('Islığa evin her yerinden gelir, söz söylenmezse yerine döner', () => {
  const h = home(...stop('Salon')),
    { dog, walker } = h
  h.run(40, () => dog.mode === 'yanında')
  for (const name of ['Salon', 'Çocuk odası', 'Sinema odası', 'Çalışma odası']) {
    dog.obey('yuva')
    assert(h.run(40, () => dog.mode === 'yuva') < 40, 'yerine gitmedi')
    walker.spawn(...stop(name))
    h.run(1)
    assert.equal(dog.mode, 'yuva')
    assert(dog.call())
    const took = h.run(25, () => dog.mode === 'yanında' && h.far() < 320)
    assert(took < 25, name + ' gelmedi')
    h.run(3)
    assert.equal(dog.wish.pose, 'otur', name + ' oturup beklemedi')
  }
  assert(h.run(70, () => dog.mode === 'yuva') < 70, 'yerine dönmedi')
  // One who sits where it was told to comes too, and one who follows goes on with that.
  walker.spawn(560, 480, 0)
  dog.obey('otur')
  dog.call()
  assert(h.run(8, () => dog.mode === 'yanında' && h.far() < 320) < 8, 'oturduğu yerden gelmedi')
  dog.obey('takip')
  dog.call()
  h.run(60)
  assert.equal(dog.order, 'takip')
  walker.spawn(...stop('Cami avlusu'))
  h.run(1)
  assert(!dog.call(), 'köyden duydu')
})
test('Komut yalnız ona bakınca verilir, duvarın ve katın arkasından verilmez', () => {
  const h = home(560, 480, 0, -62),
    { dog, walker } = h,
    look = (aside = 0, up = 0) => {
      const far = Math.hypot(dog.x - walker.x, dog.y - walker.y)
      walker.yaw = Math.atan2(dog.x - walker.x, walker.y - dog.y) + aside
      walker.pitch = Math.atan2(dog.z + 16 - walker.eye, far) + up
    }
  h.run(8)
  dog.obey('otur')
  h.run(2)
  look()
  assert(dog.aimed())
  look(0.5)
  assert(!dog.aimed(), 'yanına bakınca')
  look(0, 0.5)
  assert(!dog.aimed(), 'üstüne bakınca')
  assert(h.far() < 320)
  // From the room above and through the outer wall.
  walker.spawn(dog.x + 20, dog.y, 306)
  h.run(DT)
  look()
  assert(!dog.aimed(), 'üst kattan')
  Object.assign(dog, { x: 700, y: 1050, z: walker.ground(700, 1050, -46) })
  walker.spawn(700, 700, 0)
  h.run(DT)
  look()
  assert(h.far() < 450 && walker.z === 0, 'deneme yeri ' + [walker.x, walker.y, walker.z])
  assert(!dog.aimed(), 'duvardan')
  walker.spawn(700, 1350, -46)
  h.run(DT)
  look()
  assert(dog.aimed(), 'bahçede')
  h.ride.inside = true
  assert(!dog.aimed(), 'arabadan')
  // It waits for the word as long as somebody thinks about it.
  h.ride.inside = false
  dog.obey('takip')
  dog.heeds = true
  const { x, y } = dog
  walker.spawn(700, 1420, -46)
  h.run(3)
  assert(Math.hypot(dog.x - x, dog.y - y) < 12, 'beklemedi')
})
test('Evin her odasına peşimizden gelir, kapalı banyoda ve saunada kapıda bekler', () => {
  const h = home(...stop('Salon')),
    lost = []
  h.run(12)
  h.dog.obey('takip')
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
  h.dog.obey('takip')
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
  h.run(5)
  h.dog.obey('takip')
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
  h.run(8)
  h.dog.obey('takip')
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
        dog.follows = true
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
