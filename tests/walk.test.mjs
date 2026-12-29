import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Walk, stops, room } from '../src/world.ts'
const buf = readFileSync('assets/walk.bin')
const grid = new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)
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
run('Üst kat koridoru', [107, 436, 306], [[662, 436, 306]])
test('23 konumun her biri ön kapıdan yürüyerek ulaşılabilir', () => {
  const p = new Walk(grid)
  assert.equal(stops.length, 23)
  const W = 720,
    H = 600,
    L = W * H
  const visited = new Uint8Array(grid.length),
    queue = new Int32Array(grid.length)
  const cell = (x, y) => Math.round((x + 1000) / 4) + W * Math.round((y + 800) / 4)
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
test('Eğilme ve bakış sınırı', () => {
  const p = new Walk(grid)
  p.look(0, -500)
  assert(p.pitch < Math.PI / 2)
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
