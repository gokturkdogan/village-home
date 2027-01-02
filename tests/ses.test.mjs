import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Car } from '../src/araba.ts'
import { Motor } from '../src/motor.ts'
import { Gates } from '../src/gates.ts'
import { RATE, endless, floors, single, step } from '../src/ses-alet.ts'
import { MARGIN, calls, loops, voices } from '../src/ses-kayit.ts'
import { around, gust, loud, spots, tyres, underfoot } from '../src/ses-yer.ts'
import { stops } from '../src/world.ts'

const BLOCK = 128
// Lets the engine run and returns what its exhaust gave.
function hear(motor, seconds, ask) {
  const out = new Float32Array(Math.ceil((seconds * RATE) / BLOCK) * BLOCK),
    bay = new Float32Array(BLOCK)
  for (let n = 0; n < out.length; n += BLOCK) {
    motor.run(out.subarray(n, n + BLOCK), bay, {
      gas: 0,
      boost: 0,
      gear: 1,
      on: true,
      ...ask(n / RATE),
    })
    assert(
      bay.every((v) => Math.abs(v) <= 1),
      'kaput altı taştı',
    )
  }
  assert(
    out.every((v) => Math.abs(v) <= 1),
    'egzoz taştı',
  )
  return out
}
// How strong one frequency is.
function tone(x, hertz) {
  let [a, b] = [0, 0]
  for (let n = 0; n < x.length; n++) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / x.length),
      t = (2 * Math.PI * hertz * n) / RATE
    a += w * x[n] * Math.cos(t)
    b += w * x[n] * Math.sin(t)
  }
  return Math.hypot(a, b) / x.length
}
const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length)

test('Motor sesinin perdesi devirle birebir gider', () => {
  for (const [rpm, gas] of [
    [750, 0],
    [1900, 1],
    [3200, 1],
    [4700, 1],
    [6200, 1],
    [2600, 0],
  ]) {
    const x = hear(new Motor(RATE), 2.5, () => ({ rpm, gas, boost: gas })).slice(-RATE),
      // Four cylinders, each once in two turns.
      fire = rpm / 30,
      here = Math.max(...[1, 2, 3].map((k) => tone(x, fire * k))),
      beside = Math.max(...[1.17, 1.37, 1.63, 2.37, 2.63].map((k) => tone(x, fire * k)))
    assert(here > beside * 4, `${rpm} d/d: ${here.toFixed(4)} yanında ${beside.toFixed(4)}`)
  }
})
test('Motor marşla başlar, durunca susar, gaz verince yükselir', () => {
  const motor = new Motor(RATE)
  assert(
    hear(motor, 0.2, () => ({ on: false, rpm: 750 })).every((v) => v === 0),
    'kapalı motor ses verdi',
  )
  hear(motor, 0.4, () => ({ rpm: 750 }))
  assert(motor.speed > 150 && motor.speed < 300, 'marş devri ' + motor.speed)
  hear(motor, 2.5, () => ({ rpm: 750 }))
  assert(Math.abs(motor.speed - 750) < 15, 'rölanti ' + motor.speed)
  const idle = rms(hear(motor, 1, () => ({ rpm: 750 }))),
    full = rms(hear(motor, 1, () => ({ rpm: 5000, gas: 1, boost: 1 })))
  assert(full > idle * 2.5 && full < 0.6, `rölanti ${idle}, tam gaz ${full}`)
  hear(motor, 2, () => ({ on: false, rpm: 750 }))
  assert(
    hear(motor, 0.1, () => ({ on: false, rpm: 750 })).every((v) => v === 0),
    'durdurulan motor susmadı',
  )
})
test('Vites değişirken ateşleme bir an kesilir', () => {
  const motor = new Motor(RATE),
    ask = (gear, rpm) => () => ({ gear, rpm, gas: 1, boost: 1 })
  hear(motor, 2, ask(2, 6000))
  const before = rms(hear(motor, 0.1, ask(2, 6000)))
  hear(motor, 0.04, ask(3, 5000))
  const gap = rms(hear(motor, 0.06, ask(3, 4300))),
    after = rms(hear(motor, 0.1, ask(3, 4000)))
  assert(
    gap < before * 0.6 && after > gap * 1.8,
    [before, gap, after].map((v) => v.toFixed(3)).join(' '),
  )
})
test('Gaz bırakılınca vitesler art arda atlamaz, sonra yine uzun vitese geçer', () => {
  const car = new Car({ free: () => true, height: () => 0, kind: () => 'beton' }),
    DT = 1 / 60,
    shifts = []
  car.place(0, 0, 0)
  for (let t = 0; t < 9; t += DT) car.drive(DT, { steer: 0, gas: 1, brake: 0, hand: false }, true)
  let { gear } = car
  for (let t = 0; t < 6; t += DT) {
    car.drive(DT, { steer: 0, gas: 0, brake: 0, hand: false }, true)
    if (car.gear !== gear) shifts.push(t)
    gear = car.gear
  }
  assert(shifts[0] > 0.45, 'hemen vites attı ' + shifts[0])
  for (let k = 1; k < shifts.length; k++) assert(shifts[k] - shifts[k - 1] > 0.3, 'atlama ' + shifts)
  assert(gear >= 7, 'uzun vitese geçmedi ' + gear)
})
test('Her yerin zemini ve yankısı bellidir', () => {
  const gates = new Gates(),
    kind = () => 'çayır',
    at = (name) => {
      const [, , x, y, z] = stops.find((s) => s[0] === name)
      return { floor: underfoot(x, y, z, kind), ...around(x, y, z, gates) }
    }
  for (const [name, floor, space] of [
    ['Salon', 'ahşap', 'ev'],
    ['Misafir WC', 'karo', 'karo'],
    ['Ebeveyn banyosu', 'karo', 'karo'],
    ['Garaj ve atölye', 'beton', 'garaj'],
    ['Ateş çukuru', 'çim', 'dışarı'],
    ['Dağ manzarası', 'taş', 'dışarı'],
    ['Çay bahçesi', 'çim', 'dışarı'],
  ]) {
    const found = at(name)
    assert.deepEqual([found.floor, found.space], [floor, space], name)
    assert(space === 'dışarı' ? found.open === 1 : found.open < 0.2, name + ' açıklık ' + found.open)
  }
  assert.equal(underfoot(1590, -920, -45, kind), 'taş', 'ateşin terası')
  // An open door lets the birds in, the nearer the more.
  const gate = gates.all.find((g) => g.name === 'Teras kapısı')
  gate.swing = gate.goal = -1.5
  const near = around(513, 0, 0, gates).open,
    far = around(513, 560, 0, gates).open
  assert(near > 0.7 && far < near * 0.7 && far > 0.2, `açık teras kapısı ${near} ${far}`)
  assert(around(960, 180, 306, gates).open < 0.2, 'üst kata da doldu')
})
test('Ateş, çeşme ve kovan yakınında duyulur, uzağında susar', () => {
  for (const spot of spots) {
    const space = spot.home ?? 'dışarı'
    assert(loud(spot, spot.x + 120, spot.y, spot.z - 60, space) > 0.12, spot.sound + ' duyulmuyor')
    assert.equal(loud(spot, spot.x + spot.reach + 1, spot.y, spot.z, space), 0)
  }
  for (const sound of ['ates', 'cesme', 'ari', 'havuz'])
    assert(
      spots.some((s) => s.sound === sound),
      sound,
    )
  const stove = spots.find((s) => s.home === 'ev')
  assert(loud(stove, 960, 130, 0, 'ev') > 0.15, 'soba yanında duyulmuyor')
  assert(loud(stove, 960, 180, 306, 'ev') < 0.02, 'soba üst katta duyuluyor')
  const winds = Array.from({ length: 4000 }, (_, k) => gust(k / 4))
  assert(Math.min(...winds) < 0.1 && Math.max(...winds) > 0.85, 'rüzgâr hep aynı')
})
test('Lastik yalnız sert zeminde ve sınırında öter', () => {
  const car = (ahead, aside, push) => ({
    ahead,
    aside,
    speed: Math.hypot(ahead, aside),
    push: { ahead: 0, aside: push },
  })
  assert.equal(tyres(car(20, 0, 2), 'beton', false).squeal, 0)
  const stop = { ...car(25, 0, 0), push: { ahead: -10.8, aside: 0 } }
  assert(tyres(stop, 'beton', false).squeal < 0.1, 'düz frende ötüyor')
  assert(tyres(car(20, 2, 10.5), 'beton', false).squeal > 0.6)
  assert.equal(tyres(car(20, 4, 6), 'çayır', false).squeal, 0)
  assert(tyres(car(15, 0, 0), 'toprak', false).stones > 0.5)
  assert.equal(tyres(car(0, 0, 0), 'beton', true).roll, 0)
})
test('Üretilen sesler temiz biter, sürekli olanlar dikişsiz döner', () => {
  for (const [name, make] of Object.entries(endless))
    for (const x of make()) {
      let most = 0
      for (let n = 1; n < x.length; n++) most = Math.max(most, Math.abs(x[n] - x[n - 1]))
      assert(Math.abs(x[0] - x.at(-1)) <= most, name + ' dikişi duyulur')
      assert(
        x.every((v) => Math.abs(v) <= 1),
        name,
      )
    }
  const once = [
    ...Object.entries(single).map(([n, make]) => [n, make()]),
    ...floors.map((f) => [f, step(f, 0)]),
  ]
  for (const [name, [x]] of once) {
    assert(Math.abs(x[0]) < 0.05 && x.slice(-200).every((v) => Math.abs(v) < 0.02), name + ' kesiliyor')
    assert(rms(x) > 0.01, name + ' boş')
  }
})
test('Kayıtlar yerinde, boyları kutularına uyar ve sahiplerinin adı sayfada yazar', () => {
  for (const [name, r] of Object.entries({ ...calls, ...voices, ...loops })) {
    const bytes = readFileSync(new URL(r.url)),
      // Constant bit rate: the third byte of the first frame names it.
      head = bytes.findIndex((b, k) => b === 0xff && (bytes[k + 1] & 0xfe) === 0xfa),
      rate = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128][bytes[head + 2] >> 4],
      long = ((bytes.length - head) * 8) / rate / 1000,
      want = 'box' in r ? r.box * r.many : r.loop + 2 * MARGIN
    assert(long >= want && long < want + 0.2, `${name} ${long} s, beklenen ${want}`)
  }
  const page = readFileSync('index.html', 'utf8')
  for (const who of [
    'Taka',
    'Amada44',
    'Σ64',
    'Glaneur de sons',
    'reinsamba',
    'W.carter',
    'nille',
    'aldor',
    'ritaclare',
    'Mewsel',
    'AustinXYZ',
    'kijjaz',
  ])
    assert(page.includes(who), who + ' yazmıyor')
  for (const v of ['2.5', '3.0', '4.0']) assert(page.includes('licenses/by/' + v), 'CC BY ' + v)
})
