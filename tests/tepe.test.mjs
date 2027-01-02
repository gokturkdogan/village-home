// The way from the crossing of İnce to the hill of our house, as 43 photos show it, src/tepe.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RAISE } from '../src/aktas.ts'
import { LAWN, land, meadow } from '../src/cevre.ts'
import {
  fromHome,
  flank,
  fromHouses,
  houses,
  loose,
  nearestOn,
  onMound,
  onRoad,
  planted,
  roads,
  stands,
  tea,
} from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import * as tepe from '../src/tepe.ts'
import { Walk } from '../src/world.ts'
import { THINGS } from '../scripts/tepe-esya.mjs'

const { AHEAD, BEND, DRIVE, DOWN, HILL, LEAVES_AT, MASTS, NONE, OLD, OPEN, PADS, PIECES, RIGHT } = tepe,
  { TREES, UP } = tepe,
  WALL = -1e6,
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  // Every metre of a way, from one metre to another.
  course = (walk, a, b, off = 0) =>
    Array.from({ length: Math.floor(Math.abs(b - a)) + 1 }, (_, k) =>
      walk.spot(a + k * Math.sign(b - a), off),
    ),
  // The drive, a point every metre or less.
  drive = DRIVE.flatMap((p, k) => {
    const q = DRIVE[k + 1]
    if (!q) return [p]
    const n = Math.ceil(gap(p, q) / 90)
    return Array.from({ length: n }, (_, j) => [0, 1].map((i) => p[i] + ((q[i] - p[i]) * j) / n))
  }),
  FORK = UP.long - 6,
  walked = (way) => {
    const p = new Walk(grid)
    p.spawn(...way[0], land(...way[0]))
    for (const at of way) {
      p.slide(at[0] - p.x, at[1] - p.y)
      assert(gap([p.x, p.y], at) < 1, 'takıldı ' + at.map(Math.round))
      assert(Math.abs(p.z - land(...at)) < 20, 'yükseklik ' + at.map(Math.round))
    }
  },
  lawn = land(0, LAWN.y[1] - 200)

test('Tepeye giden yolda her eşyanın çizimi vardır', () => {
  for (const { name } of PIECES) {
    assert.equal(typeof THINGS[name], 'function', name)
    assert(!loose(name), name)
  }
  for (const n of NONE) assert(!houses.some((h) => h.n === n), 'mezarların yerinde ev var ' + n)
})
test('İnce çatalından evin kapısına kadar yürünür, arabaya da yer kalır', () => {
  const up = [...course(UP, 96, FORK), ...course(RIGHT, 1, LEAVES_AT)]
  for (const way of [[...up, ...drive], course(AHEAD, 0, DOWN)])
    for (const one of [way, way.toReversed()]) walked(one)
  for (const [walk, a, b] of [
    [UP, 104, FORK],
    [AHEAD, 0, DOWN],
    [RIGHT, 0, OLD],
  ])
    for (const off of [-120, -60, 0, 60, 120])
      for (const at of course(walk, a, b, off))
        assert(meadow(...at) !== WALL, 'yolda engel ' + [off, ...at])
})
test('Yol çatala kadar hep çıkar, basamak yapmaz', () => {
  const high = course(UP, 104, FORK).map((at) => land(...at))
  for (let k = 1; k < high.length; k++)
    assert(Math.abs(high[k] - high[k - 1]) < 24, 'basamak ' + [k + 104, high[k] - high[k - 1]])
  // No level stretch: 2 % at least over any 20 m, nowhere more than 17 %.
  for (let k = 0; k + 20 < high.length; k++) {
    const grade = (high[k + 20] - high[k]) / 20
    assert(grade > 2 && grade < 17, 'eğim % ' + grade.toFixed(1) + ' · ' + (k + 104) + ' m')
  }
  assert(high.at(-1) - high[0] > 4500, 'çıkış ' + (high.at(-1) - high[0]))
  // The village road goes on climbing behind the fork, and our drive climbs all the way to the lawn.
  const road = course(RIGHT, 4, OLD).map((at) => land(...at))
  for (let k = 10; k < road.length; k++) assert(road[k] - road[k - 10] > 40, 'köy yolu düz ' + k)
  const top = drive.findIndex((at) => fromHome(...at) === 0)
  for (let k = 8; k < top; k++) {
    const rise = land(...drive[k]) - land(...drive[k - 8]),
      far = gap(drive[k], drive[k - 8]) / 100
    assert(rise / far > 5 && rise / far < 20, 'ev yolu % ' + (rise / far).toFixed(1))
  }
})
test('Ev yüksek bir tepededir, düz giden yol aşağıda kalır ve tepenin altından dolanır', () => {
  assert.equal(Math.round(lawn), -49)
  // All the way around the hill it stays below, never in front of the gates, and falls evenly until
  // it is the old way down behind our garden.
  const foot = course(AHEAD, 0, DOWN),
    high = foot.map((at) => land(...at))
  high.forEach((z, k) => {
    assert(lawn - z > 880, 'düz yol evin ' + Math.round(lawn - z) + ' cm altında')
    assert(fromHome(...foot[k]) > 900, 'yol bahçeye yakın ' + foot[k])
    if (k > 5) assert(z < high[k - 5] && z > high[k - 5] - 45, 'eğim bozuk ' + foot[k])
  })
  assert(
    foot.every(([x, y]) => x < -3000 || y < -2500),
    'yol evin önünden geçiyor',
  )
  assert(
    foot.some(([x, y]) => Math.abs(x) < 300 && y < -3800),
    'yol tepenin arkasından geçmiyor',
  )
  // One line without a gap leads from the fork to where the next road begins.
  const { line } = roads[22],
    from = nearestOn(line, ...roads[74].line[0])
  assert(from[0] < 200, 'arkadaki yola bağlanmıyor')
  for (let k = Math.ceil(from[3]); k < 298; k++)
    assert(gap(line[k], line[k - 1]) < 1000 && onRoad(...line[k]) < 0, 'yol kopuk ' + line[k])
  // Above the village, the house lies as much higher as the plan says.
  assert(RAISE > 1000)
  // Banks of red earth stand right beside both arms, on the side of the house.
  for (const [walk, a, b, side] of [
    [AHEAD, 8, 26, 1],
    [RIGHT, 8, 26, -1],
  ])
    for (let m = a; m <= b; m += 2) {
      const foot = land(...walk.spot(m)),
        high = Math.max(...[440, 500, 560].map((off) => land(...walk.spot(m, side * off)))) - foot
      assert(high > 330 && high < 620, 'kıyı ' + [m, side, Math.round(high)])
    }
  // Behind the garden and toward the valley the land falls away.
  for (const [x, y] of [
    [0, -7000],
    [-5600, -2500],
  ])
    assert(lawn - land(x, y) > 1900, 'arkası çukur değil ' + [x, y, Math.round(land(x, y))])
  // The lawn itself is as level as before.
  for (let x = LAWN.x[0] + 200; x < LAWN.x[1]; x += 210)
    for (const y of [LAWN.y[0] + 200, LAWN.y[1] - 100, 2600, -2000])
      assert(Math.abs(land(x, y) + 49) < 3, 'çim eğik ' + [x, y, land(x, y)])
  // Nowhere does the edge of the hill reach the lawn.
  for (const [x, y] of HILL) assert(fromHome(x, y) >= 30, 'tepe çimin üstünde ' + [x, y])
})
test('Ev yolu köy yolunun solundan, çataldan epey ileride ayrılır', () => {
  const [from] = DRIVE,
    [x, y] = RIGHT.spot(LEAVES_AT)
  assert(LEAVES_AT > 40, 'çok erken ayrılıyor')
  const q = (RIGHT.way(LEAVES_AT) * Math.PI) / 180,
    side = Math.cos(q) * (from[1] - y) - Math.sin(q) * (from[0] - x)
  assert(side < -200, 'solda değil ' + side)
  assert(gap(drive.at(-1), [900, 2260]) < 1)
  // Nearly six metres higher than the fork when it leaves, and wide enough for a car all the way.
  assert(land(x, y) - land(...RIGHT.spot(0)) > 400)
  for (let k = 2; k < DRIVE.length; k++) {
    const [a, b, c] = [DRIVE[k - 2], DRIVE[k - 1], DRIVE[k]],
      turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]),
      bend = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))),
      r = (gap(a, b) + gap(b, c)) / 2 / (bend || 1e-6)
    assert(r > 330, 'dar viraj ' + [b.map(Math.round), Math.round(r)])
  }
})
test('Çakılın başındaki tepe üç araba yüksekliğindedir, yanı toprak, üstü çay ve çalıdır', () => {
  const { foot } = tepe.MOUND,
    above = (m, off) => land(...UP.spot(m, off)) - land(...UP.spot(m))
  for (let m = 138; m <= 168; m += 2) {
    const crest = Math.max(...[420, 460, 500].map((off) => above(m, off)))
    assert(crest > 400 && crest < 530, 'yükseklik ' + [m, Math.round(crest)])
    // A wall of earth toward the road, which itself stays level.
    assert(above(m, 230) < 120, 'duvar yola taşıyor ' + [m, Math.round(above(m, 230))])
    for (const off of [-150, 150]) assert(Math.abs(above(m, off)) < 12, 'yol eğik ' + [m, off])
    for (const off of [260, 300, 340]) {
      const at = UP.spot(m, off)
      assert(flank(...at) && tea(...at) <= 0, 'duvar toprak değil ' + [m, off])
    }
  }
  // It ends where it was drawn on the map: beyond its foot the land is as flat as before.
  foot.slice(4, -4).forEach(([x, y], k) => {
    const [a, b] = [foot[k + 3], foot[k + 5]],
      long = gap(a, b),
      beside = (by) => [x + ((b[1] - a[1]) * by) / long, y - ((b[0] - a[0]) * by) / long]
    assert(Math.abs(land(...beside(-150)) - land(...beside(-400))) < 45, 'çizginin dışında ' + [x, y])
    assert(land(...beside(330)) - land(...beside(-150)) > 300, 'çizginin içinde alçak ' + [x, y])
  })
  // Tea on top, bushes along the edge above the road.
  let bushes = 0
  for (let m = 140; m < 168; m++)
    for (let off = 600; off < 1000; off += 100) bushes += tea(...UP.spot(m, off)) > 0
  assert(bushes > 85, 'çay ' + bushes)
  const edge = planted.filter(
    ({ kind, at }) => (kind === 'gül' || kind === 'defne') && onMound(...at) && !flank(...at),
  )
  assert(edge.length > 14, 'çalı ' + edge.length)
  // Nobody has to stay below.
  walked(Array.from({ length: 19 }, (_, k) => UP.spot(148.9, 60 * k)))
})
test('Köyün yukarı giden yolu eskisi gibi kalır', () => {
  // Measured before the hill was built, counted from the old place of the lawn.
  for (const [k, z] of [
    [349, 1283],
    [380, 2763],
    [420, 2930],
    [480, 3918],
    [541, 6654],
  ])
    assert(
      Math.abs(land(...roads[22].line[k]) + RAISE - z) < 3,
      [k, land(...roads[22].line[k]) + RAISE].join(),
    )
})
test('Eşyalar, ağaçlar ve direkler yolun dışındadır', () => {
  for (const { at, name } of PIECES) assert.equal(meadow(...at), WALL, name + ' ' + at)
  for (const { at, kind } of MASTS) {
    assert.equal(meadow(...at), WALL, kind + ' ' + at)
    assert(onRoad(...at) > 60, kind + ' yolda ' + at)
  }
  for (const [kind, x, y] of TREES) {
    assert(onRoad(x, y) > 50, 'yolda ağaç ' + [kind, x, y])
    assert(fromHome(x, y) > 150, 'bahçede ağaç ' + [kind, x, y])
    assert(
      planted.some((tree) => tree.kind === kind && gap(tree.at, [x, y]) < 1),
      'eksik ağaç ' + [kind, x, y],
    )
  }
  for (const { line } of OPEN)
    for (const at of line) assert(meadow(...at) !== WALL, 'açıklıkta engel ' + at)
  for (const pad of PADS)
    if (!pad.wall)
      assert(Math.abs(land(...pad.at) + RAISE - pad.level) < 60, 'düzlük ' + [pad.at, land(...pad.at)])
  let bushes = 0
  for (const walk of [UP, RIGHT, AHEAD])
    for (let m = 100; m < Math.min(walk.long, BEND + 40); m++)
      for (let off = -900; off <= 900; off += 60) {
        const at = walk.spot(m, off)
        if (tea(...at) <= 0) continue
        assert(onRoad(...at) > 40, 'yolda çay ' + at)
        bushes++
      }
  assert(bushes > 1500, 'çay ' + bushes)
})
test('Yol boyundaki orman kış ormanıdır, evin çevresi yeşil kalır', () => {
  const count = {}
  for (let i = -38; i < 8; i++)
    for (let j = -12; j < 16; j++) {
      const tree = stands(i, j)
      if (!tree) continue
      const [x, y] = tree.at,
        by = Math.min(nearestOn(roads[32].line, x, y)[0], nearestOn(roads[22].line, x, y)[0]),
        where = x > -2500 && y < 4600 ? 'ev' : by < 2200 && x < -2500 ? 'yol' : ''
      if (!where) continue
      count[where + tree.kind] = (count[where + tree.kind] ?? 0) + 1
    }
  assert(count.yolçıplak > 30, JSON.stringify(count))
  assert(count.yolçıplak > 2 * ((count.yolgürgen ?? 0) + (count.yolceviz ?? 0)), JSON.stringify(count))
  assert(!count.evçıplak, JSON.stringify(count))
})
