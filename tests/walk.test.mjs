import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COLUMNS, NORTH, WEST, Walk, Place, home, stops, storey, room } from '../src/world.ts'
import { patch, ROWS } from '../src/nav-patches.ts'
import { LAWN, behind, fromWalls, land, meadow } from '../src/cevre.ts'
import { FENCE, houses, paved, roads, things, trees } from '../src/koy.ts'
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
  [503, 886, 153],
  [611, 886, 153],
  [611, 555, 306],
  [288, 555, 306],
  [288, 886, 459],
  [396, 886, 459],
  [396, 555, 612],
]
run('İki merdiven ve sahanlıklar yukarı', [503, 550, 0], stairs)
run(
  'İki merdiven ve sahanlıklar aşağı',
  [396, 555, 612],
  [...stairs.slice(0, 6).reverse(), [503, 550, 0]],
)
run(
  'Ön bahçe → vestiyer → salon → ön bahçe',
  [272, 1660, 0],
  [
    [272, 1214, -47],
    [272, 700, 0],
    [272, 560, 0],
    [560, 560, 0],
    [272, 560, 0],
    [272, 1214, -47],
    [272, 1660, -47],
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
  'Garaj → vestiyer → garaj',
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
    [272, 1238, -47],
    [1296, 1238, -47],
    [1296, -190, -31],
    [1296, -500, -49],
  ],
)
run('Üst kat koridoru', [107, 466, 306], [[636, 466, 306]])
run(
  'Koridordan çocuk odasına, oyuncu masasına, yatağın yanından pencereye',
  [332, 470, 306],
  [
    [184, 440, 306],
    [184, 300, 306],
    [48, 222, 306],
    [60, 60, 306],
    [160, 0, 306],
    [160, 300, 306],
    [184, 440, 306],
  ],
)
run(
  'Koridordan ortak banyoya, açık cam kapıdan duşa ve lavaboya',
  [332, 470, 306],
  [
    [154, 500, 306],
    [154, 640, 306],
    [90, 740, 306],
    [56, 806, 306],
    [-28, 806, 309],
    [-28, 856, 309],
    [-28, 806, 309],
    [70, 806, 306],
    [150, 850, 306],
    [150, 640, 306],
    [154, 500, 306],
    [60, 502, 306],
  ],
)
run(
  'Koridordan ebeveyn odasına, yatağın sağından giyinme odasına, oradan banyoya',
  [332, 470, 306],
  [
    [332, 200, 306],
    [332, 60, 306],
    [548, 60, 306],
    [548, -40, 306],
    [706, -18, 306],
    [740, 60, 306],
    [796, 200, 306],
    [796, 640, 306],
    [796, 720, 306],
    [930, 780, 306],
    [796, 780, 306],
    [796, 890, 306],
    [796, 390, 306],
    [980, 390, 306],
    [980, 540, 306],
  ],
)
test('23 konumun her biri ön kapıdan yürüyerek ulaşılabilir', () => {
  const p = new Walk(grid)
  assert.equal(stops.length, 23)
  const W = COLUMNS,
    H = grid.length / 3 / W,
    L = W * H
  const visited = new Uint8Array(grid.length),
    queue = new Int32Array(grid.length)
  const cell = (x, y) => Math.round((x - WEST) / 4) + W * Math.round((y - NORTH) / 4)
  const root = cell(272, 952)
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
  p.spawn(503, 760, 102)
  p.slide(400, 0)
  assert(p.x < 557 && p.x > 510)
  p.spawn(602, 468, 306)
  p.slide(500, 0)
  assert(p.x < 712 && p.x > 630)
  assert.equal(p.ground(-30000, 500, 0), -2000)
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
    ['ayna konsolu', 780, 760, 0, 180, 'y', 865, 885],
    ['gardırop', 200, 780, 0, 90, 'x', 348, 368],
    ['WC tezgâhı', 940, 805, 0, 90, 'x', 1000, 1017],
    ['WC tezgâhının ucu', 1006, 880, 0, 90, 'x', 1006, 1017],
    ['klozet', 960, 770, 0, 180, 'y', 826, 844],
    ['ayakkabılık', 60, 800, 0, 0, 'y', 682, 702],
    ['boy aynası', 156, 780, 0, 180, 'y', 895, 915],
    ['vestiyer duvarı, mutfak yanı', 60, 480, 0, 180, 'y', 574, 594],
    ['yeni merdiven boşluğunun korkuluğu', 510, 480, 306, 180, 'y', 572, 592],
    ['çamaşır dolabı', 130, 497, 306, -90, 'x', 18, 40],
    ['ortak banyonun lavabosu', 142, 660, 306, 180, 'y', 855, 867],
    ['duşakabinin camı', 120, 852, 306, -90, 'x', 35, 50],
    ['duşakabinin içi, sabit cam', -28, 852, 309, 90, 'x', -17, -6],
    ['duş bataryası', -28, 800, 309, 180, 'y', 855, 872],
    ['duş yanından klozet', 90, 710, 306, -90, 'x', 2, 14],
    ['küvet', 930, 740, 306, 180, 'y', 798, 814],
    ['ebeveyn odasının cam duvarı', 440, 60, 306, 0, 'y', -80, -60],
    ['çocuk odası ile ebeveyn odası arasındaki duvar', 330, 20, 306, -90, 'x', 293, 303],
    ['oyuncu masası', 110, 244, 306, -90, 'x', -2, 16],
    ['oyuncu koltuğu', 60, 200, 306, 180, 'y', 252, 278],
    ['armut koltuk', 130, 220, 306, 180, 'y', 262, 298],
    ['çocuk kitaplığı', 100, 40, 306, 90, 'x', 200, 215],
    ['takı adası', 796, 480, 306, 90, 'x', 826, 842],
    ['koridorun ucu', 560, 470, 306, 90, 'x', 628, 644],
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
test('12 kapıdan pervazlara çapraz yürüyerek iki yönde geçilir', () => {
  for (const [name, x, y, z, axis] of [
    ['ön kapı', 272, 950, 0, 'y'],
    ['vestiyer', 271, 621, 0, 'y'],
    ['arka kapı', 512, -105, 0, 'y'],
    ['garaj', -104, 755, 0, 'x'],
    ['misafir WC', 892, 770, 0, 'x'],
    ['çocuk odası', 184, 390, 306, 'y'],
    ['ebeveyn odası', 332, 390, 306, 'y'],
    ['ortak banyo', 154, 616, 306, 'y'],
    ['giyinme odası', 795, 306, 306, 'y'],
    ['ebeveyn banyosu', 795, 638, 306, 'y'],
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
      if (x > 450 && x < 560 && y > 611) continue
      const next = [0, 1, 2]
        .map((k) => grid[to + k * L])
        .find((v) => v > -2000 && Math.abs(v - h) < 22.5)
      if (next === undefined) continue
      assert(Math.abs(next) <= 3, 'zeminden yükselen yer ' + [x, y, next])
      seen.add(to)
      queue.push([to, next])
    }
  }
  assert(seen.has(cell(611, 740)) && seen.has(cell(930, 751)) && seen.has(cell(20, 700)))
  assert.throws(() => patch(new Int16Array(grid)), /Yürüyüş verisi okunamadı/)
  const p = new Walk(grid)
  p.spawn(611, 570, 0)
  p.slide(0, 170)
  assert.deepEqual([Math.round(p.y), p.z], [740, 0])
  assert.deepEqual(room(p.x, p.y, p.z), [1, 'Merdiven'])
  for (const yaw of [90, -90, 180, 135, -135]) {
    p.spawn(611, 700, 0, yaw, 0)
    hold(p, 120)
    assert(p.z === 0 && p.x > 565 && p.x < 653 && p.y < 762, [yaw, p.x, p.y, p.z].join())
  }
  p.slide(611 - p.x, 0)
  p.slide(0, 570 - p.y)
  assert.equal(Math.round(p.y), 570)
  // The flight directly above keeps its own height.
  assert.equal(p.ground(611, 704, 255), 255)
})
test('Merdivende kamera basamaklara yumuşak uyar ve tavana değmez', () => {
  for (const fps of [30, 60, 120])
    for (const [start, path] of [
      [
        [503, 600, 0],
        [
          [503, 886],
          [611, 886],
          [611, 555],
        ],
      ],
      [
        [611, 555, 306],
        [
          [611, 886],
          [503, 886],
          [503, 580],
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
test('Yavaş yürüyüş yalnız basamaklarda, vestiyerde değil', () => {
  const speed = (x, y, z, yaw) => {
    const p = new Walk(grid)
    p.spawn(x, y, z, yaw, 0)
    hold(p, 30)
    return Math.hypot(p.vx, p.vy)
  }
  assert(speed(272, 860, 0, 0) > 175, 'vestiyer')
  assert(speed(780, 600, 0, 180) > 175, 'hol')
  for (const [x, y, z, yaw] of [
    [503, 660, 34, 180],
    [611, 640, 306, 180],
    [288, 640, 323, 180],
    [396, 640, 595, 180],
  ])
    assert(Math.abs(speed(x, y, z, yaw) - 143) < 3, [x, y, z].join())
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
    p.spawn(500, 500, 0, 0, 0)
    assert.equal(p.eye - p.z, 153)
    p.update(1 / fps, right, forward, fast, low, false)
    const first = p.travel
    for (let i = 1; i < fps; i++) p.update(1 / fps, right, forward, fast, low, false)
    const distance = Math.hypot(p.x - 500, p.y - 500)
    for (let i = 0; i < fps; i++) p.update(1 / fps, 0, 0, false, low, false)
    assert.equal(p.vx + p.vy, 0)
    return { first, distance, stop: Math.hypot(p.x - 500, p.y - 500) - distance }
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
  reset(780, 598, 0)
  assert.deepEqual([room(780, 598, 0)[1], room(780, 614, 0)[1]], ['Salon', 'Hol'])
  for (let i = 0; i < 40; i++) walk(780, i % 2 ? 598 : 614)
  assert.deepEqual(names, ['Salon'])
  // Passing a viewpoint on the way outside.
  reset(556, 540, 0)
  walk(556, 200)
  assert.deepEqual(names, ['Salon'])
  // Really entering the hall renames it within 60 cm.
  reset(780, 580, 0)
  walk(780, 680)
  assert.deepEqual(names, ['Salon', 'Hol'])
  // Stopping just past the border settles on the exact name.
  reset(780, 598, 0)
  walk(780, 614)
  assert.equal(place.at[1], 'Salon')
  p.vx = p.vy = 0
  for (let i = 0; i < 16; i++) place.update(1 / 60)
  assert.deepEqual(place.at, room(p.x, p.y, p.z))
  assert.equal(place.at[1], 'Hol')
  for (const [i, [name, floor]] of stops.entries()) {
    p.goto(i)
    assert.deepEqual(place.settle(), [floor, name])
  }
  // The door sill between the garage and the cloakroom belongs to the house.
  assert.deepEqual(
    [-104, -100, -96].map((x) => room(x, 700, 0)[1]),
    ['Garaj ve atölye', 'Vestiyer', 'Vestiyer'],
  )
  p.spawn(...home)
  assert.deepEqual(place.settle(), [1, 'Salon'])
  assert.deepEqual([p.x, p.y, p.z], [560, 560, 0])
})
test('Kapanan merdiven boşluğunda üst kattan aşağı düşülmez, yeni boşluğa yandan girilmez', () => {
  const p = new Walk(grid)
  // Where the stairs were, only the flight to the attic leads on.
  for (const [x, y] of [
    [240, 700],
    [288, 780],
    [340, 860],
  ]) {
    assert.equal(p.ground(x, y, 0), 0, 'vestiyer zemini ' + [x, y])
    assert.equal(p.ground(x, y, 153), -2000, 'eski sahanlık ' + [x, y])
  }
  for (const y of [560, 580, 600]) assert.equal(p.ground(396, y, 306), 306, 'hol ' + y)
  // Nobody upstairs walks into the well from beside it.
  for (const x of [470, 500, 530, 556])
    for (const yaw of [150, 180, 210]) {
      p.spawn(x, 540, 306, yaw, 0)
      hold(p, 60)
      assert(p.z >= 150 && (p.z === 306 || p.x > 585), [x, yaw, p.x, p.y, p.z].join())
    }
})
test('Durunca bir saniye içinde çizim biter', () => {
  for (const [x, y, z] of [
    [512, 436, 0],
    [271, 1360, 0],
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
// Beyond the garden gate.
const out = (x, y) => {
  const p = new Walk(grid)
  p.spawn(x, y, land(x, y))
  assert.deepEqual([p.x, p.y], [x, y])
  return p
}
const go = (p, path, name) => {
  for (const [x, y] of path) {
    p.slide(x - p.x, y - p.y)
    assert(Math.hypot(x - p.x, y - p.y) < 0.5, name + ' yolu ' + [x, y, p.x, p.y].map(Math.round))
  }
  return p
}
test('Bahçe kapısından çıkınca köyün ve çayırın ucuna yürünür, çitte durulur', () => {
  for (const [name, path, dx, dy, label] of [
    [
      'ön',
      [
        [271, 2560],
        [-400, 2560],
        [-400, 5000],
      ],
      0,
      0,
      'Köy',
    ],
    [
      'sol',
      [
        [271, 2400],
        [-2100, 2400],
        [-2100, -500],
        [-6000, -500],
      ],
      -1,
      0,
      'Çayır',
    ],
    [
      'sağ',
      [
        [271, 2400],
        [2500, 2400],
        [2500, -350],
        [6000, -350],
      ],
      1,
      0,
      'Çayır',
    ],
    [
      'arka',
      [
        [271, 2400],
        [-2100, 2400],
        [-2100, -2300],
        [492, -2300],
      ],
      0,
      -1,
      'Çayır',
    ],
  ]) {
    const p = go(out(271, 1860), path, name)
    p.slide(dx * 20000, dy * 20000)
    assert.equal(room(p.x, p.y, p.z)[1], label)
    if (!dx && !dy) continue
    const e = behind(p.x, p.y)
    assert(fromWalls(p.x, p.y) > 5500, name + ' uzaklığı ' + fromWalls(p.x, p.y))
    assert(e < -44 && e > -110, name + ' çiti ' + e)
    // From there the way back leads to the wall and no further.
    p.slide(-dx * 20000, -dy * 20000)
    assert(fromWalls(p.x, p.y) > 30 && fromWalls(p.x, p.y) < 36, name + ' duvarı ' + [p.x, p.y])
  }
})
test('Köyün bütün yolları baştan sona yürünür, şehir yolunda bariyer durdurur', () => {
  for (const { name, line } of roads) {
    if (name === 'Araç yolu' || name === 'Bahçe yolu') continue
    const inner = line.filter(([x, y]) => behind(x, y) < -330),
      p = go(out(...inner[0]), inner, name)
    if (name !== 'Şehir yolu') continue
    p.slide(4000, 700)
    assert(behind(p.x, p.y) < -20, 'bariyer geçildi ' + [p.x, p.y])
  }
  // Over the square to the fountain, where the name changes.
  const p = go(out(3500, 4500), [[3500, 6000]], 'meydan')
  assert.deepEqual(room(p.x, p.y, p.z), [0, 'Köy meydanı'])
  assert.equal(storey(room(p.x, p.y, p.z)), '')
  assert.equal(storey(room(271, 1400, 0)), 'Bahçe · ')
})
test('Dört yandan 55 m uzakta ev zeminin arkasında kalmaz', () => {
  // The middle of each side, 1.6 m above the ground floor: windows and doors are in sight.
  for (const [x, y, hx, hy] of [
    [492, 1720 + 5500, 492, 950],
    [492, -1842 - 5500, 492, -100],
    [-1564 - 5500, 425, -100, 425],
    [1944 + 5500, 425, 1100, 425],
  ]) {
    const eye = land(x, y) + 153
    for (let k = 1; k < 200; k++) {
      const t = k / 200,
        [px, py] = [x + (hx - x) * t, y + (hy - y) * t]
      assert(eye + (160 - eye) * t > land(px, py), 'görüşü kapatan tepe ' + [px, py].map(Math.round))
      // The garden wall with its rails is 57 cm high.
      if (fromWalls(px, py) < 30) assert(eye + (160 - eye) * t > 57, 'duvar ' + [x, y])
    }
  }
})
test('Köy düz yürünür: sıçrama yok, çimle birleşir, evlerin ve ağaçların içine girilmez', () => {
  let steep = 0,
    road = 0,
    free = 0
  for (let x = -13000; x < 12800; x += 130)
    for (let y = -8000; y < 16300; y += 130) {
      const h = meadow(x, y)
      if (h === -2000) continue
      free++
      if (x > LAWN.x[0] && x < LAWN.x[1] && y > LAWN.y[0] && y < LAWN.y[1]) assert(Math.abs(h + 49) < 9)
      const rise = Math.hypot(land(x + 4, y) - h, land(x, y + 4) - h) / 4
      steep = Math.max(steep, rise)
      if (paved('asfalt', x, y) < 0) road = Math.max(road, rise)
    }
  assert(steep < 0.8, 'en dik yer ' + steep)
  // 14 degrees, on the short climb behind the square.
  assert(road < 0.26, 'en dik yol ' + road)
  // About 39,000 m². The meadow before was 17,000.
  assert(free * 1.3 ** 2 > 32000, 'yürünen alan ' + free * 1.3 ** 2)
  // Someone who walks straight at a thing stops before it, from all four sides.
  const near = (x, y, r, what) => {
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      for (let far = r; far < r + 900; far += 10) {
        if (meadow(x - dx * far, y - dy * far) === -2000) continue
        const p = out(x - dx * far, y - dy * far)
        p.slide(dx * far, dy * far)
        assert.notDeepEqual([p.x, p.y].map(Math.round), [x, y].map(Math.round), what + ' içine girildi')
        break
      }
  }
  for (const { at, r, kind } of trees) near(...at, r, kind)
  for (const { at, type, name } of houses) if (type !== 'serender') near(...at, 0, name)
  for (const { at, name } of things) near(...at, 0, name)
  for (const [x, y] of FENCE) assert.equal(meadow(x, y), -2000)
})
