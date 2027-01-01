// The way down from the fork beside the graves with its two arms, five houses, yard and barn, as 21
// photos show it, src/inis.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RAISE, roofs } from '../src/aktas.ts'
import { land, meadow } from '../src/cevre.ts'
import { PIECES as FORK } from '../src/ince.ts'
import {
  fromHouses,
  houses,
  loose,
  nearestOn,
  onRoad,
  outsideBox,
  planted,
  roads,
  tea,
} from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'
import { BANKS, COURSE, HOMES, MASTS, OPEN, PADS, PIECES, RISES, TREES } from '../src/inis.ts'
import { HOMES as DRAWN } from '../scripts/inis-evler.mjs'
import { THINGS } from '../scripts/inis-esya.mjs'

const NONE = -1e6,
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  // Every metre of a line with the unit vector along it.
  metres = (line) => {
    const all = []
    let over = 0
    for (let k = 1; k < line.length; k++) {
      const [p, q] = [line[k - 1], line[k]],
        far = Math.hypot(q[0] - p[0], q[1] - p[1]),
        along = [(q[0] - p[0]) / far, (q[1] - p[1]) / far]
      let t = over
      for (; t < far; t += 100) all.push({ at: [p[0] + along[0] * t, p[1] + along[1] * t], along })
      over = t - far
    }
    return all
  },
  down = metres(COURSE[14]),
  left = metres(COURSE[41]),
  ramp = metres(RISES[2].map(([x, y]) => [x, y])),
  // Positive numbers lie on the right of whoever walks along.
  beside = ({ at, along }, off) => [at[0] - along[1] * off, at[1] + along[0] * off],
  gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  home = (n) => houses.find((h) => h.n === n)
const walked = (course) => {
  const p = new Walk(grid)
  p.spawn(...course[0].at, land(...course[0].at))
  for (const { at } of course) {
    p.slide(at[0] - p.x, at[1] - p.y)
    assert(gap([p.x, p.y], at) < 1, 'takıldı ' + at.map(Math.round))
    assert(Math.abs(p.z - land(...at)) < 20, 'yükseklik ' + at.map(Math.round))
  }
}

test('İnişte her ev ve eşyanın çizimi vardır', () => {
  for (const [n, { look }] of Object.entries(HOMES)) {
    assert(roofs[n], 'çatı ' + n)
    assert.equal(typeof DRAWN[look], 'function', look)
  }
  for (const { name } of PIECES) {
    assert.equal(typeof THINGS[name], 'function', name)
    // Things with these names wait for src/koy-esya.ts, nothing here does.
    assert(!loose(name), name)
  }
  MASTS.forEach(({ to: wires }, n) => {
    for (const k of wires) assert(k < 0 || (MASTS[k] && k !== n), 'tel ' + [n, k])
  })
})
test('Yokuş kulübenin sağından iner, soluyla mezarların arası yol değildir', () => {
  const hut = FORK.find(({ name }) => name === 'kulübe').at,
    // Seen from the main road, looking down the slope, the right is +X.
    beside = down.filter(({ at }) => Math.abs(at[1] - hut[1]) < 500)
  assert(beside.length > 5)
  for (const { at } of beside) assert(at[0] > hut[0] + 500, 'kulübenin solunda ' + at)
  for (let x = -33200; x < hut[0] - 200; x += 100)
    for (let y = -45300; y > -46800; y -= 100) {
      const all = roads.map(({ line }) => nearestOn(line, x, y)[0])
      assert(Math.min(...all) > 500, 'kulübenin solundan yol iniyor ' + [x, y])
    }
})
test('İki kol ve rampa iki yönde yürünür, arabaya da yer kalır', () => {
  for (const course of [down, left, ramp]) for (const way of [course, course.toReversed()]) walked(way)
  for (const course of [down, left])
    for (const [k, spot] of course.slice(0, -3).entries())
      for (const off of [-120, -60, 0, 60, 120])
        assert(meadow(...beside(spot, off)) !== NONE, 'yolda engel ' + [k, off, ...spot.at])
})
test('Yol hep iner, beton düz durur', () => {
  for (const course of [down, left, ramp]) {
    const high = course.map(({ at }) => land(...at))
    for (let k = 1; k < high.length; k++)
      assert(Math.abs(high[k] - high[k - 1]) < 36, 'basamak ' + [k, high[k] - high[k - 1]])
    for (let k = 10; k + 10 < high.length; k++)
      assert(high[k + 10] < high[k] + 4, 'yokuş yukarı ' + [k, high[k + 10] - high[k]])
  }
  for (const course of [down, left])
    for (const [k, spot] of course.entries())
      for (const off of [-130, 130]) {
        const lean = Math.abs(land(...beside(spot, off)) - land(...spot.at))
        assert(lean < 45, 'yan yatık ' + [k, off, Math.round(lean)])
      }
  const drop = land(...down[0].at) - land(...left[0].at)
  assert(drop > 700 && drop < 1000, 'iniş ' + Math.round(drop))
})
test('Aşağıda sola dönülür, düz giden kol evde biter', () => {
  // The arms part where the left one begins.
  const fork = left[0].at,
    k = down.reduce((best, { at }, n) => (gap(at, fork) < gap(down[best].at, fork) ? n : best), 0),
    turn = (a, b) => (Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) * 180) / Math.PI
  assert(gap(down[k].at, fork) < 120, 'kollar kopuk ' + gap(down[k].at, fork))
  // To the left is negative, see `beside`.
  const way = turn(down[k].along, left[12].along)
  assert(way < -60 && way > -130, 'sola dönmüyor ' + way)
  // The straight arm passes the gable of the long house and ends at the house with the arcade.
  const end = down.at(-1).at,
    box = (n) => [home(n).at, home(n).a, home(n).half]
  assert(Math.abs(turn(down[k].along, down.at(-1).along)) < 30, 'düz kol kıvrılıyor')
  assert(outsideBox(...box(167), ...end) < 400, 'düz kol evde bitmiyor')
  assert(Math.min(...down.slice(k).map(({ at }) => outsideBox(...box(166), ...at))) < 500)
  assert(down.length - k > 10 && down.length - k < 32, 'düz kol ' + (down.length - k) + ' m')
  // The other one leads past the last house to the barn.
  assert(Math.min(...left.map(({ at }) => outsideBox(...box(165), ...at))) < 500)
  assert(outsideBox(...box(64), ...left.at(-1).at) < 1500)
  // On its right, behind the bend, first the long house in its deep yard, then the last one.
  for (const n of [166, 165]) {
    const near = left.reduce((a, b) => (gap(b.at, home(n).at) < gap(a.at, home(n).at) ? b : a)),
      [dx, dy] = [0, 1].map((i) => home(n).at[i] - near.at[i])
    assert(near.along[0] * dy - near.along[1] * dx > 0, 'ev sağda değil ' + n)
  }
})
test('Evler ve avlular fotoğraftaki yüksekliklerde durur', () => {
  for (const { at, a, half, level } of PADS)
    for (const [u, v] of [
      [0, 0],
      [0.6, 0.6],
      [-0.6, 0.6],
      [0.6, -0.6],
      [-0.6, -0.6],
    ]) {
      const q = (a * Math.PI) / 180,
        [du, dv] = [u * half[0], v * half[1]],
        spot = [
          at[0] + du * Math.cos(q) - dv * Math.sin(q),
          at[1] + du * Math.sin(q) + dv * Math.cos(q),
        ]
      if (fromHouses(...spot) < 60) continue
      const off = land(...spot) + RAISE - level
      assert(Math.abs(off) < 60, 'düzlük ' + [spot.map(Math.round), off])
    }
  // The yard of the long house lies a whole storey below the straight arm beside its gable.
  const yard = land(-29230, -49900),
    arm = land(-27950, -49500)
  assert(arm - yard > 250 && arm - yard < 340, 'avlu ' + (arm - yard))
  for (const { from, to, high } of BANKS) {
    const far = gap(from, to),
      course = metres([from, to]),
      most = Math.max(
        ...course.flatMap((spot) =>
          [0.5, 0.7, 0.9].map((t) => land(...beside(spot, -(330 + high * t))) - land(...spot.at)),
        ),
        ...course.flatMap((spot) =>
          [0.5, 0.7, 0.9].map((t) => land(...beside(spot, 330 + high * t)) - land(...spot.at)),
        ),
      )
    assert(far > 500 && most > high * 0.6, 'kıyı alçak ' + [from, Math.round(most), high])
  }
})
test('Açıklıklar boştur, eşyalar evlerin ve yolun dışındadır ve yürüyeni durdurur', () => {
  for (const { line } of OPEN)
    for (const at of line)
      if (
        fromHouses(...at) > 40 &&
        ![...PIECES, ...FORK].some((q) => gap(q.at, at) < Math.hypot(...q.half) + 60)
      )
        assert(meadow(...at) !== NONE, 'açıklıkta engel ' + at)
  for (const { at, name } of PIECES) {
    assert.equal(meadow(...at), NONE, name + ' ' + at)
    for (const course of [COURSE[14], COURSE[41]])
      assert(nearestOn(course, ...at)[0] > 130, name + ' yolun ortasında ' + at)
  }
  for (const { at, kind } of MASTS) {
    assert.equal(meadow(...at), NONE, kind + ' ' + at)
    assert(fromHouses(...at) > 20, kind + ' evde ' + at)
    for (const course of [COURSE[14], COURSE[41]])
      assert(nearestOn(course, ...at)[0] > 150, kind + ' yolda ' + at)
  }
})
test('Ağaçlar yerindedir, yolda çay bitmez', () => {
  for (const [kind, x, y] of TREES)
    assert(
      planted.some((tree) => tree.kind === kind && gap(tree.at, [x, y]) < 1),
      'eksik ağaç ' + [kind, x, y],
    )
  let bushes = 0
  for (const course of [down, left])
    for (const spot of course)
      for (let off = -900; off <= 900; off += 60) {
        const at = beside(spot, off)
        if (tea(...at) <= 0) continue
        assert(onRoad(...at) > 40, 'yolda çay ' + at.map(Math.round))
        bushes++
      }
  assert(bushes > 500, 'çay ' + bushes)
})
