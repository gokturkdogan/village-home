import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COLUMNS, NORTH, WEST, Walk, Place, home, stops, room } from '../src/world.ts'
import { ABOVE, patch, ROWS } from '../src/nav-patches.ts'
const buf = readFileSync('assets/walk.bin')
const grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2))
const run = (name, start, path) =>
  test(name, () => {
    const p = new Walk(grid)
    p.spawn(...start)
    for (const [x, y, z] of path) {
      p.slide(x - p.x, y - p.y)
      assert(
        Math.hypot(x - p.x, y - p.y) < 0.5 && Math.abs(p.z - z) <= 5,
        JSON.stringify({ expected: [x, y, z], got: [p.x, p.y, p.z] }),
      )
    }
  })
const stairs = [
  [288, 786, 153],
  [396, 786, 153],
  [396, 455, 306],
  [288, 455, 306],
  [288, 786, 459],
  [396, 786, 459],
  [396, 455, 612],
]
run('İki merdiven ve sahanlıklar yukarı', [288, 450, 0], stairs)
run(
  'İki merdiven ve sahanlıklar aşağı',
  [396, 455, 612],
  [...stairs.slice(0, 6).reverse(), [288, 450, 0]],
)
run(
  'Ön bahçe → hol → ön bahçe',
  [568, 1250, 0],
  [
    [568, 562, 0],
    [568, 1250, -46],
  ],
)
run(
  'Salon → bahçe → salon',
  [512, 444, 0],
  [
    [512, -284, -48],
    [512, 444, 0],
  ],
)
run(
  'Garaj → hol → garaj',
  [-184, 651, 0],
  [
    [123, 651, 0],
    [-184, 651, -44],
  ],
)
run(
  'İki çatı odası arasında yürüyüş',
  [189, 378, 612],
  [
    [714, 378, 612],
    [189, 378, 612],
  ],
)
run(
  'Arka kapı → uzayan bahçenin dört köşesi → arka kapı',
  [512, -100, 0],
  [
    [512, -1580, -49],
    [512, -760, -49],
    [752, -760, -49],
    [752, -1690, -49],
    [752, -1580, -49],
    [1788, -1580, -49],
    [1788, -1700, -49],
    [1788, -420, -49],
    [1788, -536, -49],
    [1420, -536, -49],
    [752, -536, -49],
    [752, -760, -49],
    [120, -760, -49],
    [120, -800, -49],
    [120, -1580, -49],
    [-240, -1580, -49],
    [-240, -480, -49],
    [-1408, -480, -49],
    [-1408, -1700, -49],
    [-1140, -1700, -49],
    [-1408, -1700, -49],
    [-1408, -480, -49],
    [-240, -480, -49],
    [-240, -760, -49],
    [512, -760, -49],
    [512, -100, 0],
  ],
)
run(
  'Arka yoldan ateş çukurunun çevresine, eski ateş yerinden geri',
  [512, -1074, -47],
  [
    [1160, -1074, -49],
    [1388, -1074, -47],
    [1388, -1176, -47],
    [1592, -1176, -47],
    [1592, -972, -47],
    [1388, -972, -47],
    [1240, -1074, -47],
    [1240, -780, -47],
    [1240, -536, -49],
    [512, -536, -47],
  ],
)
run(
  'Kamelyada mutfağa, masanın önüne ve geçitten ön bahçeye',
  [1012, -280, -49],
  [
    [1196, -90, -31],
    [1480, -90, -31],
    [1480, -248, -31],
    [1580, -248, -31],
    [1480, -248, -31],
    [1480, -56, -31],
    [1196, -56, -31],
    [1196, 140, -47],
    [1196, 1138, -47],
    [568, 1138, -46],
    [1196, 1138, -47],
    [1196, -90, -31],
    [1196, -400, -49],
  ],
)
run('Üst kat koridoru', [107, 436, 306], [[662, 436, 306]])
test('23 konumun her biri ön kapıdan yürüyerek ulaşılabilir', () => {
  const p = new Walk(grid)
  assert.equal(stops.length, 23)
  const W = COLUMNS,
    H = grid.length / 3 / W,
    L = W * H
  const visited = new Uint8Array(grid.length),
    queue = new Int32Array(grid.length)
  const cell = (x, y) => Math.round((x - WEST) / 4) + W * Math.round((y - NORTH) / 4)
  const root = cell(568, 850)
  assert.equal(grid[root], 0)
  let n = 1
  queue[0] = root
  visited[root] = 1
  for (let i = 0; i < n; i++) {
    const v = queue[i],
      a = v % L
    for (const target of [a - 1, a + 1, a - W, a + W]) {
      if (target < 0 || target >= L || Math.abs((a % W) - (target % W)) > 1) continue
      for (let j = target; j < grid.length; j += L) {
        if (visited[j] || Math.abs(grid[v] - grid[j]) > 22) continue
        queue[n++] = j
        visited[j] = 1
      }
    }
  }
  for (let i = 0; i < stops.length; i++) {
    const [name, floor, x, y, z] = stops[i]
    p.goto(i)
    assert.equal(p.x, x)
    assert.equal(p.y, y)
    assert(Math.abs(p.z - z) <= 55)
    assert.equal(room(p.x, p.y, p.z)[0], floor, name)
    const a = cell(x, y)
    assert(
      [a, a + L, a + 2 * L].some((j) => grid[j] === p.z && visited[j] === 1),
      name,
    )
  }
})
test('Hızlı harekette tezgâhı, evi ve merdiven korkuluğunu geçemez', () => {
  const p = new Walk(grid)
  p.spawn(351, 310, 0)
  p.slide(-600, 0)
  assert(p.x > 260 && p.x < 340)
  p.spawn(288, 660, 102)
  p.slide(400, 0)
  assert(p.x < 342 && p.x > 295)
  p.spawn(602, 438, 306)
  p.slide(500, 0)
  assert(p.x < 712 && p.x > 630)
  assert.equal(p.ground(-10000, 500, 0), -2000)
  assert.throws(() => new Walk(new Int16Array(0)))
})
// Uneven frames, including the 80 ms ceiling applied after a stall.
const stalls = [1 / 60, 0.08, 1 / 60, 1 / 120, 0.08]
const hold = (p, frames, run = true) => {
  for (let i = 0; i < frames; i++) p.update(stalls[i % 5], 0, 1, run, false, false)
}
test('Takılan karelerde koşarken eşya, cam ve korkuluk aşılmaz', () => {
  for (const [name, x, y, z, yaw, axis, min, max] of [
    ['mutfak adası', 351, 310, 0, -90, 'x', 260, 282],
    ['araba', -150, 655, -44, -90, 'x', -276, -256],
    ['koltuk', 540, 300, 0, 90, 'x', 560, 580],
    ['TV ünitesi', 858, 260, 0, 90, 'x', 911, 931],
    ['ortak banyo camı', 142, 560, 306, 180, 'y', 711, 731],
    ['ebeveyn banyosu camı', 870, 700, 306, 180, 'y', 712, 732],
    ['salon penceresi', 640, 60, 0, 0, 'y', 25, 45],
    ['çatı korkuluğu', 480, 400, 612, 180, 'y', 483, 503],
    ['sıcak havuzun fıçısı', -790, -1418, -47, 90, 'x', -715, -695],
    ['sıcak havuzun sobası', -250, -1418, -49, -90, 'x', -368, -350],
    ['arka yolun sonundaki bank', 492, -1365, -47, 0, 'y', -1611, -1591],
    ['arka bahçe duvarı', 800, -1365, -49, 0, 'y', -1715, -1695],
    ['ateş çukuru', 1250, -1074, -47, 90, 'x', 1386, 1406],
    ['mangal', 1075, -90, -31, 180, 'y', -60, -40],
    ['mutfak tezgâhı', 1370, -150, -31, 180, 'y', -48, -28],
    ['yemek sandalyeleri', 1340, -105, -31, 90, 'x', 1504, 1524],
    ['mangalın geçide bakan yanı', 1200, 30, -31, -90, 'x', 1160, 1180],
    ['tezgâhın geçide bakan yanı', 1180, 30, -31, 90, 'x', 1211, 1231],
  ]) {
    const p = new Walk(grid)
    p.spawn(x, y, z, yaw, 0)
    const level = p.z
    hold(p, 120)
    assert(p[axis] >= min && p[axis] <= max, name + ' ' + [p.x, p.y, p.z])
    assert(Math.abs(p.z - level) <= 5, name + ' yüksekliği ' + p.z)
  }
})
test('Sıcak havuzun basamakları çıkılır ve inilir, kenardan suya ve yandan korkuluğa geçilmez', () => {
  const p = new Walk(grid)
  for (const x of [-600, -570, -540]) {
    p.spawn(x, -1140, -49, 0, 0)
    const seen = []
    for (let i = 0; i < 400; i++) {
      hold(p, 1, false)
      if (seen.at(-1) !== p.z) seen.push(p.z)
    }
    assert.deepEqual(seen, [-49, -47, -25, -3, 18], 'çıkış ' + x)
    // The rim is 31 cm above the last tread and starts 119 cm from the middle.
    assert(Math.hypot(p.x + 570, p.y + 1418) > 130, [p.x, p.y].join())
    p.yaw = Math.PI
    hold(p, 200, false)
    assert(p.z === -49 && p.y > -1160, 'iniş ' + [p.x, p.y, p.z])
  }
  for (const way of [1, -1])
    for (const y of [-1290, -1260, -1235]) {
      p.spawn(-570 - way * 190, y, -47, way * 90, 0)
      hold(p, 120)
      assert(p.z === -47 && (p.x + 570) * way < -90, 'yandan ' + [way, y, p.x, p.y, p.z])
    }
})
test('Saunanın arkasındaki geçitten bir kişi iki yönde yürür', () => {
  const p = new Walk(grid)
  for (const way of [1, -1])
    for (const drift of [-0.3, 0, 0.3]) {
      p.spawn(-1408, way > 0 ? -620 : -1680, -49)
      p.yaw = (way > 0 ? 0 : Math.PI) + drift
      hold(p, 260, false)
      assert(way > 0 ? p.y < -1610 : p.y > -680, [way, drift, p.x, p.y].join())
    }
})
test('11 kapıdan pervazlara çapraz yürüyerek iki yönde geçilir', () => {
  for (const [name, x, y, z, axis] of [
    ['ön kapı', 588, 850, 0, 'y'],
    ['arka kapı', 512, -5, 0, 'y'],
    ['garaj', -4, 655, 0, 'x'],
    ['misafir WC', 792, 670, 0, 'x'],
    ['çocuk odası', 332, 360, 306, 'y'],
    ['ebeveyn odası', 584, 360, 306, 'y'],
    ['ortak banyo', 154, 516, 306, 'y'],
    ['giyinme odası', 850, 358, 306, 'y'],
    ['ebeveyn banyosu', 850, 574, 306, 'y'],
    ['çalışma odası', 378, 380, 612, 'x'],
    ['sinema odası', 610, 376, 612, 'x'],
  ])
    for (const way of [1, -1])
      for (const side of [-25, 0, 25]) {
        const p = new Walk(grid),
          across = axis === 'x'
        p.spawn(across ? x - way * 70 : x + side, across ? y + side : y - way * 70, z)
        const drift = -Math.sign(side) * 0.45
        p.yaw = across ? Math.atan2(way, -drift) : Math.atan2(drift, -way)
        const past = () => (p[axis] - (across ? x : y)) * way
        for (let i = 0; i < 40 && past() < 30; i++) hold(p, 5, false)
        assert(past() >= 30, name + ' ' + [way, side, p.x, p.y, p.z])
      }
})
test('Merdiven altına salondan girilir, yandan basamağa veya duvara geçilmez', () => {
  const raw = readFileSync('assets/walk.bin')
  const before = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2)
  let opened = 0
  // Every change inside the house, from Y 0. The garage and the garden have their own tests.
  for (let k = 0; k < 3; k++)
    for (let j = 200; j < 413; j++)
      for (let x = 0; x < 1000; x += 4) {
        const now = grid[(k * ROWS + j + ABOVE) * COLUMNS + (x - WEST) / 4]
        if (now !== before[(k * 600 + j) * 720 + (x + 1000) / 4]) opened++
      }
  assert.equal(opened, 729)
  assert.deepEqual(patch(new Int16Array(grid)), grid, 'yama ikinci kez değişiklik yapmaz')
  const p = new Walk(grid)
  p.spawn(396, 470, 0)
  p.slide(0, 170)
  assert.deepEqual([Math.round(p.y), p.z], [640, 0])
  assert.deepEqual(room(p.x, p.y, p.z), [1, 'Merdiven'])
  for (const yaw of [90, -90, 180, 135, -135]) {
    p.spawn(396, 600, 0, yaw, 0)
    hold(p, 120)
    assert(p.z === 0 && p.x > 350 && p.x < 438 && p.y < 662, [yaw, p.x, p.y, p.z].join())
  }
  p.slide(396 - p.x, 0)
  p.slide(0, 470 - p.y)
  assert.equal(Math.round(p.y), 470)
  // The flight directly above keeps its own height.
  assert.equal(p.ground(396, 604, 255), 255)
})
test('Merdivende kamera basamaklara yumuşak uyar ve tavana değmez', () => {
  for (const fps of [30, 60, 120])
    for (const [start, path] of [
      [
        [288, 500, 0],
        [
          [288, 786],
          [396, 786],
          [396, 455],
        ],
      ],
      [
        [396, 455, 306],
        [
          [396, 786],
          [288, 786],
          [288, 480],
        ],
      ],
    ]) {
      const p = new Walk(grid)
      p.spawn(...start)
      let speed = 0
      for (const [x, y] of path)
        for (let i = 0; i < fps * 4 && Math.hypot(x - p.x, y - p.y) > 4; i++) {
          p.yaw = Math.atan2(x - p.x, p.y - y)
          const eye = p.eye
          p.update(1 / fps, 0, 1, false, false, false)
          const next = (p.eye - eye) * fps
          assert(Math.abs(next) < 150 && Math.abs(next - speed) < 100, [fps, next, speed].join())
          // The lowest soffit over a tread is 188 cm.
          assert(Math.abs(p.eye - p.z - 153) < 24)
          speed = next
        }
      assert(Math.abs(p.z - (start[2] ? 0 : 306)) <= 1)
      for (let i = 0; i < fps; i++) p.update(1 / fps, 0, 0, false, false, false)
      assert.equal(p.eye, p.z + 153)
    }
})
test('Farklı kare hızlarında aynı yön ve yaklaşık aynı mesafe', () => {
  const distances = [30, 60, 120].map((fps) => {
    const p = new Walk(grid)
    p.spawn(512, 436, 0, 0, 0)
    for (let i = 0; i < fps; i++) p.update(1 / fps, 0, 1, false, false, false)
    assert(Math.abs(p.x - 512) < 0.01)
    assert(p.travel > 160 && p.travel < 190)
    return p.travel
  })
  assert(Math.max(...distances) - Math.min(...distances) < 4)
})
test('30, 60 ve 120 Hz hızlanma, durma, çapraz ve analog hız', () => {
  const open = new Int16Array(3 * ROWS * COLUMNS).fill(-2000).fill(0, 0, ROWS * COLUMNS)
  const go = (fps, right, forward, fast, low) => {
    const p = new Walk(open)
    p.spawn(500, 900, 0, 0, 0)
    assert.equal(p.eye - p.z, 153)
    p.update(1 / fps, right, forward, fast, low, false)
    const first = p.travel
    for (let i = 1; i < fps; i++) p.update(1 / fps, right, forward, fast, low, false)
    const distance = Math.hypot(p.x - 500, p.y - 900)
    for (let i = 0; i < fps; i++) p.update(1 / fps, 0, 0, false, low, false)
    assert.equal(p.vx + p.vy, 0)
    return { first, distance, stop: Math.hypot(p.x - 500, p.y - 900) - distance }
  }
  const spread = (list) => Math.max(...list) - Math.min(...list)
  for (const input of [
    [0, 1, false, false],
    [0, 1, true, false],
    [1, 1, false, false],
    [0, 0.5, false, false],
    [0, 1, false, true],
  ]) {
    const all = [30, 60, 120].map((fps) => go(fps, ...input))
    assert(spread(all.map((r) => r.distance)) < 4)
    assert(spread(all.map((r) => r.stop)) < 4 && all.every((r) => r.stop < 13))
    // The first frame accelerates from rest and never covers a full-speed step.
    all.forEach((r, i) => assert(r.first < (0.5 * r.distance) / [30, 60, 120][i]))
  }
  const speed = (...input) => go(60, ...input).distance
  const walk = speed(0, 1, false, false)
  assert(Math.abs(speed(1, 1, false, false) - walk) < 0.01)
  assert(Math.abs(speed(-1, -1, false, false) - walk) < 0.01)
  assert(Math.abs(speed(0, 0.5, false, false) - walk / 2) < 0.01)
  assert(speed(0, 1, true, false) > walk * 1.6 && speed(0, 1, false, true) < walk * 0.7)
})
test('Yukarı veya aşağı bakmak yürüyüş yüksekliğini ve hızını değiştirmez', () => {
  const paths = [-89, 0, 89].map((pitch) => {
    const p = new Walk(grid)
    p.spawn(512, 436, 0, 0, pitch)
    for (let i = 0; i < 60; i++) p.update(1 / 60, 0, 1, false, false, false)
    assert.equal(p.eye - p.z, 153)
    return [p.x, p.y, p.z]
  })
  assert.deepEqual(paths[0], paths[1])
  assert.deepEqual(paths[2], paths[1])
})
test('Eğilme ve bakış sınırı', () => {
  const p = new Walk(grid)
  p.look(0, -500)
  assert.equal(p.pitch, 1.484)
  p.look(0, 5000)
  assert.equal(p.pitch, -1.484)
  for (let i = 0; i < 60; i++) p.update(1 / 60, 0, 0, false, true)
  assert(Math.abs(p.eye - p.z - 108) < 0.1)
  assert.equal(p.travel, 0)
})
test('Konum menüsü ve ekrandaki ad 23 noktada da eşleşiyor', () => {
  const p = new Walk(grid)
  assert.deepEqual(room(p.x, p.y, p.z), [1, 'Salon'])
  for (const [index, [label, floor]] of stops.entries()) {
    p.goto(index)
    assert.deepEqual(room(p.x, p.y, p.z), [floor, label])
  }
})
test('Konum adı sınırda titremez, durunca kesin koordinatı gösterir', () => {
  const p = new Walk(grid),
    place = new Place(p)
  const names = []
  const walk = (x, y, dt = 1 / 60) => {
    const n = Math.ceil(Math.hypot(x - p.x, y - p.y) / 3),
      dx = (x - p.x) / n,
      dy = (y - p.y) / n
    for (let i = 0; i < n; i++) {
      p.slide(dx, dy)
      p.travel += Math.hypot(dx, dy)
      p.vy = 180
      place.update(dt)
      if (names.at(-1) !== place.at[1]) names.push(place.at[1])
    }
  }
  const reset = (x, y, z) => {
    p.spawn(x, y, z)
    place.settle()
    names.length = 0
  }
  // Pacing over the living room and hall border.
  reset(600, 498, 0)
  assert.deepEqual([room(600, 498, 0)[1], room(600, 514, 0)[1]], ['Salon', 'Giriş holü'])
  for (let i = 0; i < 40; i++) walk(600, i % 2 ? 498 : 514)
  assert.deepEqual(names, ['Salon'])
  // Passing a viewpoint on the way outside.
  reset(512, 440, 0)
  walk(512, 100)
  assert.deepEqual(names, ['Salon'])
  // Really entering the hall renames it within 60 cm.
  reset(600, 480, 0)
  walk(600, 580)
  assert.deepEqual(names, ['Salon', 'Giriş holü'])
  // Stopping just past the border settles on the exact name.
  reset(600, 498, 0)
  walk(600, 514)
  assert.equal(place.at[1], 'Salon')
  p.vx = p.vy = 0
  for (let i = 0; i < 16; i++) place.update(1 / 60)
  assert.deepEqual(place.at, room(p.x, p.y, p.z))
  assert.equal(place.at[1], 'Giriş holü')
  for (const [i, [name, floor]] of stops.entries()) {
    p.goto(i)
    assert.deepEqual(place.settle(), [floor, name])
  }
  // The door sill between the garage and the hall belongs to the house.
  assert.deepEqual(
    [-4, 0, 4].map((x) => room(x, 600, 0)[1]),
    ['Garaj ve atölye', 'Giriş holü', 'Giriş holü'],
  )
  p.spawn(...home)
  assert.deepEqual(place.settle(), [1, 'Salon'])
  assert.deepEqual([p.x, p.y, p.z], [475, 462, 0])
})
test('Durunca bir saniye içinde çizim biter', () => {
  for (const [x, y, z] of [
    [512, 436, 0],
    [566, 1260, 0],
    [600, 378, 612],
  ])
    for (const run of [false, true]) {
      const p = new Walk(grid)
      p.spawn(x, y, z, 90, 0)
      for (let i = 0; i < 40; i++) p.update(1 / 60, 0, 1, run, false)
      for (let i = 0; i < 60; i++) p.update(1 / 60, 0, 0, false, false)
      for (let i = 0; i < 60; i++) assert.equal(p.update(1 / 60, 0, 0, false, false), false)
      assert.equal(p.eye, p.z + 153)
    }
})
