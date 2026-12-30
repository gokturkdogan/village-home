import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COLUMNS, NORTH, WEST, Walk, Place, home, stops, room } from '../src/world.ts'
import { patch, ROWS } from '../src/nav-patches.ts'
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
  [288, 886, 153],
  [396, 886, 153],
  [396, 555, 306],
  [288, 555, 306],
  [288, 886, 459],
  [396, 886, 459],
  [396, 555, 612],
]
run('İki merdiven ve sahanlıklar yukarı', [288, 550, 0], stairs)
run(
  'İki merdiven ve sahanlıklar aşağı',
  [396, 555, 612],
  [...stairs.slice(0, 6).reverse(), [288, 550, 0]],
)
run(
  'Ön bahçe → hol → ön bahçe',
  [568, 1350, 0],
  [
    [568, 662, 0],
    [568, 1350, -46],
  ],
)
run(
  'Salon → bahçe → salon',
  [512, 544, 0],
  [
    [512, -384, -48],
    [512, 544, 0],
  ],
)
run(
  'Garaj → hol → garaj',
  [-284, 751, 0],
  [
    [143, 751, 0],
    [-284, 751, -44],
  ],
)
run(
  'İki çatı odası arasında yürüyüş',
  [139, 478, 612],
  [
    [714, 478, 612],
    [139, 478, 612],
  ],
)
run(
  'Arka kapı → uzayan bahçenin dört köşesi → arka kapı',
  [512, -200, 0],
  [
    [512, -1680, -49],
    [512, -860, -49],
    [852, -860, -49],
    [852, -1790, -49],
    [852, -1680, -49],
    [1888, -1680, -49],
    [1888, -1800, -49],
    [1888, -520, -49],
    [1888, -636, -49],
    [1520, -636, -49],
    [852, -636, -49],
    [852, -860, -49],
    [20, -860, -49],
    [20, -900, -49],
    [20, -1680, -49],
    [-340, -1680, -49],
    [-340, -580, -49],
    [-1508, -580, -49],
    [-1508, -1800, -49],
    [-1240, -1800, -49],
    [-1508, -1800, -49],
    [-1508, -580, -49],
    [-340, -580, -49],
    [-340, -860, -49],
    [512, -860, -49],
    [512, -200, 0],
  ],
)
run(
  'Arka yoldan ateş çukurunun çevresine, eski ateş yerinden geri',
  [512, -1174, -47],
  [
    [1260, -1174, -49],
    [1488, -1174, -47],
    [1488, -1276, -47],
    [1692, -1276, -47],
    [1692, -1072, -47],
    [1488, -1072, -47],
    [1340, -1174, -47],
    [1340, -880, -47],
    [1340, -636, -49],
    [512, -636, -47],
  ],
)
run(
  'Kamelyada mutfağa, masanın önüne ve geçitten ön bahçeye',
  [1112, -380, -49],
  [
    [1296, -190, -31],
    [1580, -190, -31],
    [1580, -348, -31],
    [1680, -348, -31],
    [1580, -348, -31],
    [1580, -156, -31],
    [1296, -156, -31],
    [1296, 56, -47],
    [1296, 1238, -47],
    [568, 1238, -46],
    [1296, 1238, -47],
    [1296, -190, -31],
    [1296, -500, -49],
  ],
)
run('Üst kat koridoru', [107, 466, 306], [[662, 466, 306]])
test('23 konumun her biri ön kapıdan yürüyerek ulaşılabilir', () => {
  const p = new Walk(grid)
  assert.equal(stops.length, 23)
  const W = COLUMNS,
    H = grid.length / 3 / W,
    L = W * H
  const visited = new Uint8Array(grid.length),
    queue = new Int32Array(grid.length)
  const cell = (x, y) => Math.round((x - WEST) / 4) + W * Math.round((y - NORTH) / 4)
  const root = cell(568, 950)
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
  p.spawn(351, 350, 0)
  p.slide(-600, 0)
  assert(p.x > 226 && p.x < 248)
  p.spawn(288, 760, 102)
  p.slide(400, 0)
  assert(p.x < 342 && p.x > 295)
  p.spawn(602, 468, 306)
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
    ['mutfak adası', 351, 350, 0, -90, 'x', 226, 248],
    ['araba', -250, 755, -44, -90, 'x', -376, -356],
    ['kanepe arkası konsolu', 540, 300, 0, 90, 'x', 590, 610],
    ['televizyon ünitesi', 960, 560, 0, 90, 'x', 998, 1018],
    ['soba', 940, 100, 0, 90, 'x', 934, 954],
    ['ayna konsolu', 758, 780, 0, 180, 'y', 865, 885],
    ['portmanto', 620, 720, 0, -90, 'x', 534, 554],
    ['ortak banyo camı', 142, 660, 306, 180, 'y', 811, 831],
    ['ebeveyn banyosu camı', 920, 700, 306, 180, 'y', 742, 762],
    ['salonun arka duvarı', 604, 60, 0, 0, 'y', -66, -46],
    ['çatı korkuluğu', 480, 500, 612, 180, 'y', 583, 603],
    ['sıcak havuzun fıçısı', -890, -1518, -47, 90, 'x', -815, -795],
    ['sıcak havuzun sobası', -350, -1518, -49, -90, 'x', -468, -450],
    ['arka yolun sonundaki bank', 492, -1465, -47, 0, 'y', -1711, -1691],
    ['arka bahçe duvarı', 900, -1465, -49, 0, 'y', -1815, -1795],
    ['ateş çukuru', 1350, -1174, -47, 90, 'x', 1486, 1506],
    ['mangal', 1175, -190, -31, 180, 'y', -160, -140],
    ['mutfak tezgâhı', 1470, -250, -31, 180, 'y', -148, -128],
    ['yemek sandalyeleri', 1440, -205, -31, 90, 'x', 1604, 1624],
    ['mangalın geçide bakan yanı', 1300, -70, -31, -90, 'x', 1260, 1280],
    ['tezgâhın geçide bakan yanı', 1280, -70, -31, 90, 'x', 1311, 1331],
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
  for (const x of [-700, -670, -640]) {
    p.spawn(x, -1240, -49, 0, 0)
    const seen = []
    for (let i = 0; i < 400; i++) {
      hold(p, 1, false)
      if (seen.at(-1) !== p.z) seen.push(p.z)
    }
    assert.deepEqual(seen, [-49, -47, -25, -3, 18], 'çıkış ' + x)
    // The rim is 31 cm above the last tread and starts 119 cm from the middle.
    assert(Math.hypot(p.x + 670, p.y + 1518) > 130, [p.x, p.y].join())
    p.yaw = Math.PI
    hold(p, 200, false)
    assert(p.z === -49 && p.y > -1260, 'iniş ' + [p.x, p.y, p.z])
  }
  for (const way of [1, -1])
    for (const y of [-1390, -1360, -1335]) {
      p.spawn(-670 - way * 190, y, -47, way * 90, 0)
      hold(p, 120)
      assert(p.z === -47 && (p.x + 670) * way < -90, 'yandan ' + [way, y, p.x, p.y, p.z])
    }
})
test('Saunanın arkasındaki geçitten bir kişi iki yönde yürür', () => {
  const p = new Walk(grid)
  for (const way of [1, -1])
    for (const drift of [-0.3, 0, 0.3]) {
      p.spawn(-1508, way > 0 ? -720 : -1780, -49)
      p.yaw = (way > 0 ? 0 : Math.PI) + drift
      hold(p, 260, false)
      assert(way > 0 ? p.y < -1710 : p.y > -780, [way, drift, p.x, p.y].join())
    }
})
test('11 kapıdan pervazlara çapraz yürüyerek iki yönde geçilir', () => {
  for (const [name, x, y, z, axis] of [
    ['ön kapı', 572, 950, 0, 'y'],
    ['arka kapı', 512, -105, 0, 'y'],
    ['garaj', -104, 755, 0, 'x'],
    ['misafir WC', 892, 770, 0, 'x'],
    ['çocuk odası', 332, 390, 306, 'y'],
    ['ebeveyn odası', 584, 390, 306, 'y'],
    ['ortak banyo', 154, 616, 306, 'y'],
    ['giyinme odası', 900, 388, 306, 'y'],
    ['ebeveyn banyosu', 900, 604, 306, 'y'],
    ['çalışma odası', 378, 480, 612, 'x'],
    ['sinema odası', 610, 476, 612, 'x'],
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
  // Without the flights nobody leaves the ground floor: all floor in reach lies at its height.
  const L = ROWS * COLUMNS,
    cell = (x, y) => Math.round((x - WEST) / 4) + COLUMNS * Math.round((y - NORTH) / 4),
    queue = [[cell(560, 560), 0]],
    seen = new Set([queue[0][0]])
  while (queue.length) {
    const [at, h] = queue.pop()
    for (const to of [at - 1, at + 1, at - COLUMNS, at + COLUMNS]) {
      const x = (to % COLUMNS) * 4 + WEST,
        y = Math.floor(to / COLUMNS) * 4 + NORTH
      if (seen.has(to) || x < -90 || x > 1090 || y < -90 || y > 940) continue
      if (x > 235 && x < 345 && y > 611) continue
      const next = [0, 1, 2]
        .map((k) => grid[to + k * L])
        .find((v) => v > -2000 && Math.abs(v - h) < 22.5)
      if (next === undefined) continue
      assert(Math.abs(next) <= 3, 'zeminden yükselen yer ' + [x, y, next])
      seen.add(to)
      queue.push([to, next])
    }
  }
  assert(seen.has(cell(396, 740)) && seen.has(cell(930, 751)) && seen.has(cell(20, 700)))
  assert.throws(() => patch(new Int16Array(grid)), /Yürüyüş verisi okunamadı/)
  const p = new Walk(grid)
  p.spawn(396, 570, 0)
  p.slide(0, 170)
  assert.deepEqual([Math.round(p.y), p.z], [740, 0])
  assert.deepEqual(room(p.x, p.y, p.z), [1, 'Merdiven'])
  for (const yaw of [90, -90, 180, 135, -135]) {
    p.spawn(396, 700, 0, yaw, 0)
    hold(p, 120)
    assert(p.z === 0 && p.x > 350 && p.x < 438 && p.y < 762, [yaw, p.x, p.y, p.z].join())
  }
  p.slide(396 - p.x, 0)
  p.slide(0, 570 - p.y)
  assert.equal(Math.round(p.y), 570)
  // The flight directly above keeps its own height.
  assert.equal(p.ground(396, 704, 255), 255)
})
test('Merdivende kamera basamaklara yumuşak uyar ve tavana değmez', () => {
  for (const fps of [30, 60, 120])
    for (const [start, path] of [
      [
        [288, 600, 0],
        [
          [288, 886],
          [396, 886],
          [396, 555],
        ],
      ],
      [
        [396, 555, 306],
        [
          [396, 886],
          [288, 886],
          [288, 580],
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
  reset(600, 598, 0)
  assert.deepEqual([room(600, 598, 0)[1], room(600, 614, 0)[1]], ['Salon', 'Giriş holü'])
  for (let i = 0; i < 40; i++) walk(600, i % 2 ? 598 : 614)
  assert.deepEqual(names, ['Salon'])
  // Passing a viewpoint on the way outside.
  reset(556, 540, 0)
  walk(556, 200)
  assert.deepEqual(names, ['Salon'])
  // Really entering the hall renames it within 60 cm.
  reset(600, 580, 0)
  walk(600, 680)
  assert.deepEqual(names, ['Salon', 'Giriş holü'])
  // Stopping just past the border settles on the exact name.
  reset(600, 598, 0)
  walk(600, 614)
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
    [-104, -100, -96].map((x) => room(x, 700, 0)[1]),
    ['Garaj ve atölye', 'Giriş holü', 'Giriş holü'],
  )
  p.spawn(...home)
  assert.deepEqual(place.settle(), [1, 'Salon'])
  assert.deepEqual([p.x, p.y, p.z], [560, 560, 0])
})
test('Durunca bir saniye içinde çizim biter', () => {
  for (const [x, y, z] of [
    [512, 436, 0],
    [566, 1360, 0],
    [600, 478, 612],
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
