import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COLUMNS, NORTH, WEST, Walk, room, stops } from '../src/world.ts'
import { blocks, patch } from '../src/nav-patches.ts'
import { Gates } from '../src/gates.ts'
import { doors as house } from '../src/doors.ts'
const raw = readFileSync('assets/walk.bin')
const grid = patch(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2))
const setup = (...at) => {
  const p = new Walk(grid),
    gates = new Gates()
  p.stops = (x, y, from) => gates.stops(x, y, from)
  p.spawn(...at)
  // The doors of the house come first.
  const [garden, car, shutter, sauna, hot] = gates.all.slice(house.length)
  return { p, gates, garden, car, shutter, sauna, hot }
}
// Uneven frames, including the 80 ms ceiling applied after a stall.
const stalls = [1 / 60, 0.08, 1 / 60, 1 / 120, 0.08]
const go = ({ p, gates }, frames, forward = 1, run = true) => {
  for (let i = 0; i < frames; i++) {
    p.update(stalls[i % 5], 0, forward, run, false, false)
    gates.update(stalls[i % 5], p)
  }
}
const cases = [
  ['bahçe kapısı', 'garden', 271, 30],
  ['araç kapısı', 'car', -496, 150],
]
test('Kapalı kapıdan iki yönde koşarak geçilmez, açılınca geçilir, kapanınca yine geçilmez', () => {
  for (const [name, key, x, side] of cases)
    for (const way of [1, -1])
      for (const dx of [-side, 0, side]) {
        const label = [name, way, dx].join(' '),
          s = setup(x + dx, 1720 - way * 130, 0, way > 0 ? 180 : 0, 0),
          past = () => (s.p.y - 1720) * way
        go(s, 90)
        assert(past() < -16 && past() > -24, label + ' kapalı ' + past())
        assert.equal(s.gates.near(s.p), s[key], label)
        s[key].toggle(s.p)
        assert.equal(Math.sign(s[key].goal), way, label + ' ziyaretçiden uzağa açılır')
        go(s, 90)
        assert(past() > 60, label + ' açık ' + past())
        s[key].toggle(s.p)
        go(s, 120, 0)
        assert.equal(s[key].swing, 0, label + ' kapanmadı')
        s.p.yaw += Math.PI
        go(s, 120)
        assert(past() > 16, label + ' geri ' + past())
      }
})
test('Kanat yolda duranı bekler, içinden geçmez', () => {
  for (const [name, key, x] of cases) {
    const s = setup(x + (key === 'car' ? 90 : 0), 1740, 0, 180, 0)
    s[key].swing = s[key].goal = 1.5
    s[key].toggle(s.p)
    for (let i = 0; i < 200; i++) {
      s.gates.update(1 / 60, s.p)
      assert(s[key].gap(s.p.x, s.p.y) >= 17, name + ' kanat değdi')
    }
    assert(s[key].swing > 0.05, name + ' beklemedi')
    assert.equal(s.gates.update(1 / 60, s.p), false, 'beklerken çizim sürmez')
    // Leaving the opening lets it close.
    s.p.spawn(x, 1880, 0, 180, 0)
    go(s, 120, 0)
    assert.equal(s[key].swing, 0, name)
  }
  // Pushing into a moving leaf from any side never ends inside it.
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let round = 0; round < 40; round++) {
    const [, key, x] = cases[round % 2],
      s = setup(x + 100 * random() - 50, 1720 + (random() < 0.5 ? -60 : 60), 0, 360 * random(), 0)
    for (let i = 0; i < 300; i++) {
      if (i % 40 === 0) s[key].toggle(s.p)
      s.p.yaw += (random() - 0.5) * 0.6
      go(s, 1)
      assert(s[key].gap(s.p.x, s.p.y) > 14, [round, i, s[key].gap(s.p.x, s.p.y)].join())
    }
  }
})
test('Garaj kepengi kapalıyken iki yönde durdurur, kalkınca altından geçilir', () => {
  for (const way of [1, -1])
    for (const x of [-620, -481, -340]) {
      const label = [way, x].join(),
        s = setup(x, way > 0 ? 870 : 1060, -44, way > 0 ? 180 : 0, 0),
        past = () => (s.p.y - 931) * way
      go(s, 90)
      assert(past() < -16 && past() > -24, label + ' kapalı ' + past())
      assert.equal(s.gates.near(s.p), s.shutter, label)
      s.shutter.toggle(s.p)
      // It starts to rise at once but there is no room for a head yet.
      go(s, 30)
      assert(s.shutter.lift > 20 && past() < -16, label + ' yarı açık ' + past())
      go(s, 200)
      assert.equal(s.shutter.lift, s.shutter.goal, label)
      assert(past() > 60, label + ' açık ' + past())
      s.shutter.toggle(s.p)
      go(s, 200, 0)
      assert.equal(s.shutter.lift, 0, label + ' kapanmadı')
      s.p.yaw += Math.PI
      go(s, 200)
      assert(past() > 16, label + ' geri ' + past())
    }
})
test('Kepenk altında duranın üstüne inmez, çekilince kapanır', () => {
  for (const y of [916, 931, 946]) {
    const s = setup(-481, y, -44, 0, 0),
      { shutter, gates, p } = s
    shutter.lift = shutter.goal = 238
    shutter.toggle(p)
    for (let i = 0; i < 300; i++) gates.update(1 / 60, p)
    assert(shutter.lift >= 188 && shutter.lift < 238, 'bekleme yüksekliği ' + shutter.lift)
    assert.equal(gates.update(1 / 60, p), false, 'beklerken çizim sürmez')
    // It never traps the visitor. Both ways out stay open.
    go(s, 60)
    assert(p.y < 890, 'altından çıkılmadı ' + p.y)
    go(s, 200, 0)
    assert.equal(shutter.lift, 0)
  }
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let round = 0; round < 40; round++) {
    const s = setup(-620 + 280 * random(), random() < 0.5 ? 880 : 990, -44, 360 * random(), 0)
    for (let i = 0; i < 400; i++) {
      if (i % 50 === 0) s.shutter.toggle(s.p)
      s.p.yaw += (random() - 0.5) * 0.6
      go(s, 1)
      if (s.shutter.away(s.p.x, s.p.y) < 14)
        assert(s.shutter.lift >= 188, [round, i, s.p.x, s.p.y, s.shutter.lift].join())
    }
  }
})
// The front door stands in a wall along Y and is passed along X, the inner one along Y.
const doors = [
  ['sauna', 'x', -1051, -1154, 90],
  ['hot', 'y', -1345, -1119, 0],
]
const before = ([key, axis, line, middle, yaw], way, side = 0) => {
  const at = axis === 'x' ? [line - way * 80, middle + side] : [middle + side, line - way * 80],
    s = setup(...at, -33, axis === 'x' ? yaw * way : way > 0 ? 180 : 0, 0)
  return { ...s, door: s[key], past: () => (s.p[axis] - line) * way }
}
test('Saunanın iki kapısı kapalıyken iki yönde durdurur, açılınca geçilir', () => {
  for (const door of doors)
    for (const way of [1, -1])
      for (const side of [-15, 0, 15]) {
        const label = [door[0], way, side].join(' '),
          s = before(door, way, side)
        assert.equal(s.p.z, -33, label)
        go(s, 60)
        assert(s.past() < -16 && s.past() > -24, label + ' kapalı ' + s.past())
        assert.equal(s.gates.near(s.p), s.door, label)
        s.door.toggle(s.p)
        assert.equal(Math.sign(s.door.goal), way, label + ' ziyaretçiden uzağa açılır')
        go(s, 30)
        assert(s.past() > 40, label + ' açık ' + s.past())
        // Out of the way of the leaf it closes and holds again.
        const back = before(door, way, side)
        s.p.spawn(back.p.x, back.p.y, -33)
        s.door.toggle(s.p)
        go(s, 150, 0)
        assert.equal(s.door.swing, 0, label + ' kapanmadı')
        s.p.yaw = back.p.yaw
        go(s, 60)
        assert(s.past() < -16, label + ' yeniden kapalı ' + s.past())
      }
})
test('Sauna kapıları yolda duranı bekler, içinden geçmez', () => {
  let seed = 5
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let round = 0; round < 40; round++) {
    const s = before(doors[round % 2], random() < 0.5 ? 1 : -1, 60 * random() - 30)
    s.p.yaw = 2 * Math.PI * random()
    for (let i = 0; i < 300; i++) {
      if (i % 40 === 0) s.door.toggle(s.p)
      s.p.yaw += (random() - 0.5) * 0.6
      go(s, 1)
      assert(s.door.gap(s.p.x, s.p.y) > 14, [round, i, s.door.gap(s.p.x, s.p.y)].join())
    }
  }
})
// Starts 80 cm before a door of the house, facing it.
const at = (k, way, side = 0) => {
  const { line, span, turned, floor } = house[k],
    middle = (span[0] + span[1]) / 2 + side,
    from = line - way * 80,
    s = setup(
      ...(turned ? [from, middle] : [middle, from]),
      floor,
      turned ? 90 * way : way > 0 ? 180 : 0,
      0,
    )
  return { ...s, door: s.gates.all[k], past: () => ((turned ? s.p.x : s.p.y) - line) * way }
}
test('Evin on iki kapısı kapalıyken durdurur, ziyaretçiden uzağa açılır, yeniden kapanır', () => {
  assert.deepEqual(
    house.map((d) => d.name),
    [
      ...['Giriş kapısı', 'Teras kapısı', 'WC kapısı', 'Garaj kapısı', 'Vestiyer kapısı'],
      ...['Çocuk odası kapısı', 'Ebeveyn odası kapısı', 'Giyinme odası kapısı'],
      ...['Ebeveyn banyosu kapısı', 'Ortak banyo kapısı'],
      ...['Çalışma odası kapısı', 'Sinema odası kapısı'],
    ],
  )
  for (const [k, { name, floor }] of house.entries())
    for (const way of [1, -1])
      for (const side of [-12, 0, 12]) {
        const label = [name, way, side].join(' '),
          s = at(k, way, side)
        go(s, 60)
        assert(s.past() < -16 && s.past() > -24, label + ' kapalı ' + s.past())
        assert.equal(s.gates.near(s.p), s.door, label)
        s.door.toggle(s.p)
        assert.equal(Math.sign(s.door.goal), way, label + ' ziyaretçiden uzağa açılır')
        go(s, 40)
        assert(s.past() > 30, label + ' açık ' + s.past())
        const back = at(k, way, side)
        s.p.spawn(back.p.x, back.p.y, floor)
        s.door.toggle(s.p)
        go(s, 150, 0)
        assert.equal(s.door.swing, 0, label + ' kapanmadı')
        s.p.yaw = back.p.yaw
        go(s, 60)
        assert(s.past() < -16, label + ' yeniden kapalı ' + s.past())
      }
})
test('Evin kapıları yolda duranı bekler, başka kattakini durdurmaz ve onun düğmesinde çıkmaz', () => {
  let seed = 3
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let round = 0; round < 120; round++) {
    const s = at(round % house.length, random() < 0.5 ? 1 : -1, 40 * random() - 20)
    s.p.yaw = 2 * Math.PI * random()
    for (let i = 0; i < 300; i++) {
      if (i % 40 === 0) s.door.toggle(s.p)
      s.p.yaw += (random() - 0.5) * 0.6
      go(s, 1)
      assert(s.door.gap(s.p.x, s.p.y) > 14, [round, i, s.door.gap(s.p.x, s.p.y)].join())
    }
  }
  for (const [k, { line, span, turned, name, floor }] of house.entries()) {
    const { gates } = setup(560, 560, 0),
      middle = (span[0] + span[1]) / 2,
      [x, y] = turned ? [line - 30, middle] : [middle, line - 30],
      to = turned ? [line - 15, middle] : [middle, line - 15],
      yaw = turned ? Math.PI / 2 : Math.PI
    assert.equal(gates.stops(...to, { x, y, z: floor }), true, name)
    assert.equal(gates.near({ x, y, z: floor, yaw }), gates.all[k], name)
    for (const z of [0, 306, 612].filter((v) => v !== floor)) {
      assert.equal(gates.stops(...to, { x, y, z }), false, name)
      assert.notEqual(gates.near({ x, y, z, yaw }), gates.all[k], name)
    }
  }
})
test('Açık duran hiçbir ev kapısı bir odanın yolunu kapatmaz', () => {
  // All floor of one storey of the house in reach, with one door open and the others out of the way.
  const reach = (floor, door) => {
    const p = new Walk(grid),
      queue = [floor ? [404, 560] : [564, 560]],
      seen = new Set([queue[0].join()])
    while (queue.length) {
      const [x, y] = queue.pop()
      for (const [nx, ny] of [
        [x - 4, y],
        [x + 4, y],
        [x, y - 4],
        [x, y + 4],
      ]) {
        const key = [nx, ny].join()
        if (seen.has(key) || nx < -100 || nx > 1100 || ny < -100 || ny > 950) continue
        if (Math.abs(p.ground(nx, ny, floor) - floor) > 4) continue
        if (door && door.gap(nx, ny) < 17 && door.gap(nx, ny) < door.gap(x, y)) continue
        seen.add(key)
        queue.push([nx, ny])
      }
    }
    return seen
  }
  const all = { 0: reach(0), 306: reach(306), 612: reach(612) }
  assert(all[0].size > 20000 && all[306].size > 20000, [all[0].size, all[306].size].join())
  assert(all[612].size > 9000, 'çatı katı ' + all[612].size)
  for (const [k, { floor, name }] of house.entries())
    for (const swing of [1.5, -1.5]) {
      const door = new Gates().all[k]
      door.swing = swing
      const open = reach(floor, door),
        lost = [...all[floor]].filter(
          (c) => !open.has(c) && door.gap(...c.split(',').map(Number)) >= 17,
        )
      // The corner between the terrace door and its curtain (0.2 m²) may be out of reach, a part of a
      // room may not. A cell measures 16 cm².
      assert(
        lost.length < (name === 'Teras kapısı' ? 150 : 20),
        [name, swing, lost.length, lost[0]].join(' '),
      )
    }
})
// The laundry upstairs: two tall cupboards, washer and dryer between them. Each door has its own
// button and opens into the hall, toward whoever stands before it.
const LAUNDRY = [
  ['Sol dolap kapağı', 587],
  ['Çamaşır makinesi kapağı', 534],
  ['Kurutma makinesi kapağı', 470],
  ['Sağ dolap kapağı', 417],
]
test('Çatı odalarından çıkınca merdivene dümdüz inilir, açık kanat araya girmez', () => {
  const [head, foot] = [399, 604]
  for (const [node, x] of [
    ['kapi-calisma', 372],
    ['kapi-sinema', 572],
  ])
    for (const swing of [1.5, -1.5]) {
      const yaw = (Math.atan2(head - x, 480 - foot) * 180) / Math.PI,
        s = setup(x, 480, 612, yaw, 0),
        gate = s.gates.all[house.findIndex((d) => d.node === node)]
      gate.swing = gate.goal = swing
      go(s, 45)
      assert(s.p.y > 590, [node, swing, s.p.x, s.p.y].join(' '))
    }
})
test('Çamaşır bölümünün dört kapağı bağımsızdır, bakılan kapak açılır', () => {
  const s = setup(110, 502, 306, -90, -6),
    doors = s.gates.all.slice(house.length + 5)
  assert.deepEqual(
    doors.map((g) => g.name),
    LAUNDRY.map(([name]) => name),
  )
  assert.equal(doors[1].object, 'Çamaşır makinesi kapağını')
  // From the middle of the hall and from straight ahead one gets the door one looks at.
  for (const [k, [name, y]] of LAUNDRY.entries())
    for (const from of [502, Math.max(430, Math.min(576, y))]) {
      const at = { x: 110, y: from, z: 306, yaw: Math.atan2(-6 - 110, from - y) }
      assert.equal(s.gates.near(at)?.name, name, [name, from].join())
      s.gates.near(at).toggle(at)
      for (let n = 0; n < 120; n++) s.gates.update(1 / 60, at)
      assert.deepEqual(
        doors.map((g) => g.swing),
        doors.map((_, n) => (n === k ? 1.5 : 0)),
        name + ' yalnız açılmalı',
      )
      s.gates.near(at).toggle(at)
      for (let n = 0; n < 120; n++) s.gates.update(1 / 60, at)
      assert.equal(doors[k].swing, 0, name)
    }
  // The place in the menu lies within reach.
  const [, , ...spot] = stops.find(([name]) => name === 'Çamaşır dolabı')
  s.p.spawn(...spot)
  assert(s.gates.near(s.p)?.out, 'menüdeki yerde düğme yok')
  // Neither from another storey nor with the back to them.
  assert.equal(s.gates.near({ x: 110, y: 502, z: 0, yaw: -Math.PI / 2 })?.floor, undefined)
  assert.equal(s.gates.near({ x: 110, y: 502, z: 306, yaw: Math.PI / 2 })?.out, undefined)
})
test('Kapak açılırken ve kapanırken önünde duran geri çekilir, kapak hiçbir yerde takılmaz', () => {
  let tried = 0
  for (const [k, [name]] of LAUNDRY.entries())
    for (let x = 24; x <= 100; x += 8)
      for (let y = 416; y <= 592; y += 8) {
        const s = setup(x, y, 306, -90, 0),
          door = s.gates.all[house.length + 5 + k],
          label = [name, x, y].join(' ')
        // With all others open there is least room.
        if (tried % 2)
          for (const g of s.gates.all.slice(house.length + 5)) if (g !== door) g.swing = g.goal = 1.5
        if (s.gates.all.some((g) => g.out && g.gap(s.p.x, s.p.y) < 17)) continue
        for (const goal of [1.5, 0]) {
          // Once more from the same place, if the open door left it free.
          if (!goal && door.gap(x, y) >= 17) s.p.spawn(x, y, 306, -90, 0)
          door.toggle(s.p)
          for (let n = 0; n < 240; n++) {
            s.gates.update(1 / 60, s.p)
            assert(door.gap(s.p.x, s.p.y) > 14, label + ' kapak değdi')
          }
          assert.equal(door.swing, goal, 'takıldı ' + label + ' ' + [s.p.x, s.p.y].map(Math.round))
          assert.equal(s.gates.update(1 / 60, s.p), false, label + ' dururken çizim')
          assert.notEqual(s.p.ground(s.p.x, s.p.y, 306), -2000, label)
        }
        tried++
      }
  assert(tried > 600, 'denenen yer ' + tried)
  // One still walks right up to the machines, along the whole width of the hall.
  for (const y of [430, 464, 502, 548, 580]) {
    const s = setup(110, y, 306, -90, 0)
    go(s, 60)
    assert(s.p.x < 28 && s.p.x > 16, 'makinelerin önü ' + [y, s.p.x])
  }
})
test('Bahçeden saunanın her bölümüne yürünür, duvarından ve camından geçilmez', () => {
  const s = setup(512, -400, -49)
  const walk = (x, y) => {
    for (let k = 0; k < 400 && Math.hypot(x - s.p.x, y - s.p.y) > 8; k++) {
      s.p.yaw = Math.atan2(x - s.p.x, s.p.y - y)
      go(s, 1)
    }
    assert(Math.hypot(x - s.p.x, y - s.p.y) <= 8, [x, y, s.p.x, s.p.y].map(Math.round).join())
    return [s.p.z, room(s.p.x, s.p.y, s.p.z)[1]]
  }
  walk(512, -1164)
  assert.deepEqual(walk(-844, -1164), [-49, 'Arka bahçe'])
  assert.deepEqual(walk(-964, -1154), [-33, 'Sauna'])
  s.p.yaw = -Math.PI / 2
  assert.equal(s.gates.near(s.p)?.name, 'Sauna kapısı')
  s.sauna.toggle(s.p)
  go(s, 60, 0)
  assert.deepEqual(walk(-1224, -1154), [-33, 'Sauna dinlenme odası'])
  // Under the shower and back out.
  walk(-1369, -1170)
  assert.deepEqual(walk(-1374, -1285), [-30, 'Sauna dinlenme odası'])
  walk(-1369, -1170)
  walk(-1119, -1260)
  s.p.yaw = 0
  assert.equal(s.gates.near(s.p)?.name, 'Sıcak oda kapısı')
  s.hot.toggle(s.p)
  go(s, 60, 0)
  assert.deepEqual(walk(-1119, -1490), [-33, 'Sauna'])
  assert.deepEqual(walk(-1224, -1540), [-33, 'Sauna'])
  // The front glass from the terrace, the back wall from the grass, the log wall from its bay.
  for (const [x, y, yaw, axis, min, max] of [
    [-964, -1500, -90, 'x', -1028, -1004],
    [-1520, -1300, 90, 'x', -1506, -1480],
    [-1264, -800, 0, 'y', -874, -850],
  ]) {
    s.p.spawn(x, y, -49, yaw, 0)
    go(s, 60)
    assert(s.p[axis] >= min && s.p[axis] <= max, [x, y, s.p.x, s.p.y].join())
  }
})
test('Duvar kesintisizdir, bahçeden dışarı yalnız açık kapıdan çıkılır', () => {
  const reach = (open) => {
    const { gates, garden, car } = setup(271, 1360, 0)
    if (open === 'garden') garden.swing = 1.5
    if (open === 'car') car.swing = 1.5
    const W = COLUMNS,
      L = grid.length / 3,
      seen = new Uint8Array(L),
      height = new Int16Array(L).fill(-2000)
    for (let k = 0; k < grid.length; k++) if (grid[k] > -60 && grid[k] < -20) height[k % L] = grid[k]
    const queue = [Math.round((271 - WEST) / 4) + W * Math.round((1360 - NORTH) / 4)]
    let outside = 0,
      back = false
    seen[queue[0]] = 1
    while (queue.length) {
      const v = queue.pop(),
        x = (v % W) * 4 + WEST,
        y = Math.floor(v / W) * 4 + NORTH
      if (y > 1752) outside++
      if (y < -1700) back = true
      for (const n of [v - 1, v + 1, v - W, v + W]) {
        if (n < 0 || n >= L || seen[n] || height[n] === -2000) continue
        const nx = (n % W) * 4 + WEST,
          ny = Math.floor(n / W) * 4 + NORTH
        if (Math.abs(ny - 1720) < 200 && gates.stops(nx, ny, { x, y, z: -49 })) continue
        seen[n] = 1
        queue.push(n)
      }
    }
    return { outside, back }
  }
  assert.deepEqual(reach(), { outside: 0, back: true })
  for (const open of ['garden', 'car']) assert(reach(open).outside > 25000, open)
})
test('Kapı düğmesi yalnız yakında ve kapıya bakarken çıkar', () => {
  for (const [at, want] of [
    [[271, 1600, 0, 180, 0], 'Bahçe kapısı'],
    [[271, 1600, 0, 0, 0], undefined],
    [[271, 1690, 0, 90, 0], 'Bahçe kapısı'],
    [[271, 1360, 0, 180, 0], undefined],
    [[271, 1860, 0, 0, 0], 'Bahçe kapısı'],
    [[-496, 1430, 0, 180, 0], 'Araç kapısı'],
    [[-496, 1200, 0, 180, 0], undefined],
    [[560, 560, 0, 180, 0], undefined],
    // The shutter answers in the garage and on the drive, not in the rooms around them.
    [[-329, 866, -44, 200, 0], 'Garaj kepengi'],
    [[-329, 866, -44, 0, 0], undefined],
    // Straight ahead at one end of a wide opening counts too, not only toward its middle.
    [[-340, 860, -44, 180, 0], 'Garaj kepengi'],
    [[-640, 1040, -46, 0, 0], 'Garaj kepengi'],
    [[-690, 1620, -46, 180, 0], 'Araç kapısı'],
    [[-620, 700, -44, 160, 0], 'Garaj kepengi'],
    [[-340, 400, -44, 180, 0], undefined],
    [[-496, 1150, -46, 0, 0], 'Garaj kepengi'],
    [[-496, 1150, -46, 180, 0], undefined],
    [[-496, 1330, -46, 0, 0], undefined],
    [[-20, 755, 0, 240, 0], 'Garaj kapısı'],
    [[-800, 800, -49, 120, 0], undefined],
  ]) {
    const { p, gates } = setup(...at)
    assert.equal(gates.near(p)?.name, want, at.join())
  }
})
test('Odunluk sağ duvara yakındır, yüzü eve bakar, eski yeri yürünür', () => {
  const s = setup(1660, 800, 0, 90, 0)
  go(s, 90)
  assert(s.p.x > 1680 && s.p.x < 1701, 'ön yüz ' + s.p.x)
  assert.deepEqual(room(s.p.x, s.p.y, s.p.z), [0, 'Odunluk'])
  // The part it grew by stops the visitor too, from the front and from the side of the dog house.
  s.p.spawn(1640, 1150, -49, 90, 0)
  go(s, 90)
  assert(s.p.x > 1680 && s.p.x < 1701, 'uzayan ön yüz ' + s.p.x)
  assert.deepEqual(room(s.p.x, s.p.y, s.p.z), [0, 'Odunluk'])
  s.p.spawn(1820, 1290, -49, 0, 0)
  go(s, 90)
  assert(s.p.y > 1199 && s.p.y < 1225, 'uzayan yan yüz ' + s.p.y)
  // The path from the passage beside the barbecue crosses the places of two old trees.
  for (const [x, y, z = -49] of [
    [1500, 820],
    [1660, 940],
    [1107, 1197, -47],
    [1275, 1197, -47],
    [1582, 1197],
  ])
    assert.equal(s.p.ground(x, y, -49), z, [x, y].join())
})
test('Araç yolundan serenderin içine, oradan sebze bahçesinin sonuna yürünür', () => {
  const s = setup(-740, 1438, 0)
  const walk = (x, y) => {
    for (let k = 0; k < 400 && Math.hypot(x - s.p.x, y - s.p.y) > 12; k++) {
      s.p.yaw = Math.atan2(x - s.p.x, s.p.y - y)
      go(s, 2)
    }
    assert(Math.hypot(x - s.p.x, y - s.p.y) <= 12, [x, y, s.p.x, s.p.y].map(Math.round).join())
    return room(s.p.x, s.p.y, s.p.z)[1]
  }
  // Straight in through the open side, which faces the drive.
  assert.equal(walk(-1320, 1438), 'Ardiye')
  assert.equal(walk(-1120, 1438), 'Ön bahçe')
  // The stepping stones between the beans and the cucumbers, with the cross path half way.
  assert.equal(walk(-1147, 1000), 'Sebze bahçesi')
  walk(-1147, 535)
  walk(-1352, 535)
  walk(-1352, 1020)
  walk(-1352, 535)
  walk(-790, 535)
  walk(-790, 200)
  walk(-790, 535)
  walk(-1147, 535)
  assert.equal(walk(-1147, -150), 'Arka bahçe')
  // The tree that stood left of the drive is gone.
  assert.equal(s.p.ground(-890, 1230, -49), -49)
  s.p.spawn(-1400, -300, -49, -90, 0)
  go(s, 120)
  assert(s.p.x > -1540 && s.p.x < -1520, 'sol duvar ' + s.p.x)
})
test('Garaj ve bahçe eşyalarının, ağaçların içine hiçbir yönden girilmez', () => {
  for (const area of blocks) {
    const [cx, cy] = area.at ?? [(area.x[0] + area.x[1]) / 2, (area.y[0] + area.y[1]) / 2]
    let tried = 0
    for (let k = 0; k < 16; k++) {
      // 24 cm outside, all around a disc and four times on each side of a box.
      const a = (k / 16) * 2 * Math.PI,
        way = k % 2 ? 24 : -24,
        along = ([from, to]) => from + ((to - from) * ((k >> 2) + 0.5)) / 4,
        across = ([from, to]) => (k % 2 ? to : from) + way
      const [x, y] = area.at
        ? [cx + (area.r + 24) * Math.cos(a), cy + (area.r + 24) * Math.sin(a)]
        : k & 2
          ? [across(area.x), along(area.y)]
          : [along(area.x), across(area.y)]
      const [tx, ty] = area.at ? [cx, cy] : k & 2 ? [cx, y] : [x, cy]
      const s = setup(271, 1360, 0)
      if (s.p.ground(x, y, -49) === -2000) continue
      tried++
      s.p.spawn(x, y, -49, (Math.atan2(tx - x, y - ty) * 180) / Math.PI, 0)
      go(s, 60)
      const within = area.at
        ? Math.hypot(s.p.x - cx, s.p.y - cy) < area.r - 4
        : s.p.x > area.x[0] + 4 &&
          s.p.x < area.x[1] - 4 &&
          s.p.y > area.y[0] + 4 &&
          s.p.y < area.y[1] - 4
      assert(!within, area.name + ' ' + [k, s.p.x, s.p.y])
    }
    // The water trough stands in a corner, open to one side.
    assert(tried > 2, area.name + ' çevresine yaklaşılamıyor')
  }
})
