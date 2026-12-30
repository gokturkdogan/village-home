import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COLUMNS, NORTH, WEST, Walk, room } from '../src/world.ts'
import { blocks, patch } from '../src/nav-patches.ts'
import { Gates } from '../src/gates.ts'
const raw = readFileSync('assets/walk.bin')
const grid = patch(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2))
const setup = (...at) => {
  const p = new Walk(grid),
    gates = new Gates()
  p.stops = (x, y, from) => gates.stops(x, y, from)
  p.spawn(...at)
  const [garden, car, shutter, sauna, hot] = gates.all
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
  ['bahçe kapısı', 'garden', 568, 30],
  ['araç kapısı', 'car', -396, 150],
]
test('Kapalı kapıdan iki yönde koşarak geçilmez, açılınca geçilir, kapanınca yine geçilmez', () => {
  for (const [name, key, x, side] of cases)
    for (const way of [1, -1])
      for (const dx of [-side, 0, side]) {
        const label = [name, way, dx].join(' '),
          s = setup(x + dx, 1620 - way * 130, 0, way > 0 ? 180 : 0, 0),
          past = () => (s.p.y - 1620) * way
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
    const s = setup(x + (key === 'car' ? 90 : 0), 1640, 0, 180, 0)
    s[key].swing = s[key].goal = 1.5
    s[key].toggle(s.p)
    for (let i = 0; i < 200; i++) {
      s.gates.update(1 / 60, s.p)
      assert(s[key].gap(s.p.x, s.p.y) >= 17, name + ' kanat değdi')
    }
    assert(s[key].swing > 0.05, name + ' beklemedi')
    assert.equal(s.gates.update(1 / 60, s.p), false, 'beklerken çizim sürmez')
    // Leaving the opening lets it close.
    s.p.spawn(x, 1780, 0, 180, 0)
    go(s, 120, 0)
    assert.equal(s[key].swing, 0, name)
  }
  // Pushing into a moving leaf from any side never ends inside it.
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let round = 0; round < 40; round++) {
    const [, key, x] = cases[round % 2],
      s = setup(x + 100 * random() - 50, 1620 + (random() < 0.5 ? -60 : 60), 0, 360 * random(), 0)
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
    for (const x of [-520, -381, -240]) {
      const label = [way, x].join(),
        s = setup(x, way > 0 ? 770 : 960, -44, way > 0 ? 180 : 0, 0),
        past = () => (s.p.y - 831) * way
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
  for (const y of [816, 831, 846]) {
    const s = setup(-381, y, -44, 0, 0),
      { shutter, gates, p } = s
    shutter.lift = shutter.goal = 238
    shutter.toggle(p)
    for (let i = 0; i < 300; i++) gates.update(1 / 60, p)
    assert(shutter.lift >= 188 && shutter.lift < 238, 'bekleme yüksekliği ' + shutter.lift)
    assert.equal(gates.update(1 / 60, p), false, 'beklerken çizim sürmez')
    // It never traps the visitor. Both ways out stay open.
    go(s, 60)
    assert(p.y < 790, 'altından çıkılmadı ' + p.y)
    go(s, 200, 0)
    assert.equal(shutter.lift, 0)
  }
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let round = 0; round < 40; round++) {
    const s = setup(-520 + 280 * random(), random() < 0.5 ? 780 : 890, -44, 360 * random(), 0)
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
  ['sauna', 'x', -951, -1054, 90],
  ['hot', 'y', -1245, -1019, 0],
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
test('Bahçeden saunanın her bölümüne yürünür, duvarından ve camından geçilmez', () => {
  const s = setup(512, -300, -49)
  const walk = (x, y) => {
    for (let k = 0; k < 400 && Math.hypot(x - s.p.x, y - s.p.y) > 8; k++) {
      s.p.yaw = Math.atan2(x - s.p.x, s.p.y - y)
      go(s, 1)
    }
    assert(Math.hypot(x - s.p.x, y - s.p.y) <= 8, [x, y, s.p.x, s.p.y].map(Math.round).join())
    return [s.p.z, room(s.p.x, s.p.y, s.p.z)[1]]
  }
  walk(512, -1064)
  assert.deepEqual(walk(-744, -1064), [-49, 'Arka bahçe'])
  assert.deepEqual(walk(-864, -1054), [-33, 'Sauna'])
  s.p.yaw = -Math.PI / 2
  assert.equal(s.gates.near(s.p)?.name, 'Sauna kapısı')
  s.sauna.toggle(s.p)
  go(s, 60, 0)
  assert.deepEqual(walk(-1124, -1054), [-33, 'Sauna dinlenme odası'])
  // Under the shower and back out.
  walk(-1269, -1070)
  assert.deepEqual(walk(-1274, -1185), [-30, 'Sauna dinlenme odası'])
  walk(-1269, -1070)
  walk(-1019, -1160)
  s.p.yaw = 0
  assert.equal(s.gates.near(s.p)?.name, 'Sıcak oda kapısı')
  s.hot.toggle(s.p)
  go(s, 60, 0)
  assert.deepEqual(walk(-1019, -1390), [-33, 'Sauna'])
  assert.deepEqual(walk(-1124, -1440), [-33, 'Sauna'])
  // The front glass from the terrace, the back wall from the grass, the log wall from its bay.
  for (const [x, y, yaw, axis, min, max] of [
    [-864, -1400, -90, 'x', -928, -904],
    [-1420, -1200, 90, 'x', -1406, -1380],
    [-1164, -700, 0, 'y', -774, -750],
  ]) {
    s.p.spawn(x, y, -49, yaw, 0)
    go(s, 60)
    assert(s.p[axis] >= min && s.p[axis] <= max, [x, y, s.p.x, s.p.y].join())
  }
})
test('Duvar kesintisizdir, bahçeden dışarı yalnız açık kapıdan çıkılır', () => {
  const reach = (open) => {
    const { gates, garden, car } = setup(566, 1260, 0)
    if (open === 'garden') garden.swing = 1.5
    if (open === 'car') car.swing = 1.5
    const W = COLUMNS,
      L = grid.length / 3,
      seen = new Uint8Array(L),
      height = new Int16Array(L).fill(-2000)
    for (let k = 0; k < grid.length; k++) if (grid[k] > -60 && grid[k] < -20) height[k % L] = grid[k]
    const queue = [Math.round((566 - WEST) / 4) + W * Math.round((1260 - NORTH) / 4)]
    let outside = 0,
      back = false
    seen[queue[0]] = 1
    while (queue.length) {
      const v = queue.pop(),
        x = (v % W) * 4 + WEST,
        y = Math.floor(v / W) * 4 + NORTH
      if (y > 1652) outside++
      if (y < -1600) back = true
      for (const n of [v - 1, v + 1, v - W, v + W]) {
        if (n < 0 || n >= L || seen[n] || height[n] === -2000) continue
        const nx = (n % W) * 4 + WEST,
          ny = Math.floor(n / W) * 4 + NORTH
        if (Math.abs(ny - 1620) < 200 && gates.stops(nx, ny, { x, y })) continue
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
    [[568, 1500, 0, 180, 0], 'Bahçe kapısı'],
    [[568, 1500, 0, 0, 0], undefined],
    [[568, 1590, 0, 90, 0], 'Bahçe kapısı'],
    [[568, 1260, 0, 180, 0], undefined],
    [[568, 1760, 0, 0, 0], 'Bahçe kapısı'],
    [[-396, 1330, 0, 180, 0], 'Araç kapısı'],
    [[-396, 1100, 0, 180, 0], undefined],
    [[475, 462, 0, 180, 0], undefined],
    // The shutter answers in the garage and on the drive, not in the rooms around them.
    [[-229, 766, -44, 200, 0], 'Garaj kepengi'],
    [[-229, 766, -44, 0, 0], undefined],
    // Straight ahead at one end of a wide opening counts too, not only toward its middle.
    [[-240, 760, -44, 180, 0], 'Garaj kepengi'],
    [[-540, 940, -46, 0, 0], 'Garaj kepengi'],
    [[-590, 1520, -46, 180, 0], 'Araç kapısı'],
    [[-520, 600, -44, 160, 0], 'Garaj kepengi'],
    [[-240, 300, -44, 180, 0], undefined],
    [[-396, 1050, -46, 0, 0], 'Garaj kepengi'],
    [[-396, 1050, -46, 180, 0], undefined],
    [[-396, 1230, -46, 0, 0], undefined],
    [[40, 655, 0, 240, 0], undefined],
    [[-700, 700, -49, 120, 0], undefined],
  ]) {
    const { p, gates } = setup(...at)
    assert.equal(gates.near(p)?.name, want, at.join())
  }
})
test('Odunluk sağ duvara yakındır, yüzü eve bakar, eski yeri yürünür', () => {
  const s = setup(1560, 700, 0, 90, 0)
  go(s, 90)
  assert(s.p.x > 1580 && s.p.x < 1601, 'ön yüz ' + s.p.x)
  assert.deepEqual(room(s.p.x, s.p.y, s.p.z), [0, 'Odunluk'])
  // The path from the passage beside the barbecue crosses the places of two old trees.
  for (const [x, y, z = -49] of [
    [1400, 720],
    [1560, 840],
    [1007, 1097, -47],
    [1175, 1097, -47],
    [1482, 1097],
  ])
    assert.equal(s.p.ground(x, y, -49), z, [x, y].join())
})
test('Araç yolundan serenderin içine, oradan sebze bahçesinin sonuna yürünür', () => {
  const s = setup(-640, 1338, 0)
  const walk = (x, y) => {
    for (let k = 0; k < 400 && Math.hypot(x - s.p.x, y - s.p.y) > 12; k++) {
      s.p.yaw = Math.atan2(x - s.p.x, s.p.y - y)
      go(s, 2)
    }
    assert(Math.hypot(x - s.p.x, y - s.p.y) <= 12, [x, y, s.p.x, s.p.y].map(Math.round).join())
    return room(s.p.x, s.p.y, s.p.z)[1]
  }
  // Straight in through the open side, which faces the drive.
  assert.equal(walk(-1220, 1338), 'Ardiye')
  assert.equal(walk(-1020, 1338), 'Ön bahçe')
  // The stepping stones between the beans and the cucumbers, with the cross path half way.
  assert.equal(walk(-1047, 900), 'Sebze bahçesi')
  walk(-1047, 435)
  walk(-1252, 435)
  walk(-1252, 920)
  walk(-1252, 435)
  walk(-690, 435)
  walk(-690, 100)
  walk(-690, 435)
  walk(-1047, 435)
  assert.equal(walk(-1047, -200), 'Arka bahçe')
  // The tree that stood left of the drive is gone.
  assert.equal(s.p.ground(-790, 1130, -49), -49)
  s.p.spawn(-1300, -300, -49, -90, 0)
  go(s, 120)
  assert(s.p.x > -1440 && s.p.x < -1420, 'sol duvar ' + s.p.x)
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
      const s = setup(566, 1260, 0)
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
