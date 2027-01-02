import test from 'node:test'
import assert from 'node:assert/strict'
import { land, leaf, place, meadow, MESH } from '../src/cevre.ts'
import {
  garden,
  houses,
  nearestOn,
  onRoad,
  planted,
  roads,
  stands,
  tea,
  wood,
  GROVE,
} from '../src/koy.ts'
import { CREST, EYE, FOOT, GARDENS, ROW, SKYLINE, TREES } from '../src/kubbe.ts'
import { AREA } from '../src/aktas.ts'

const RAD = Math.PI / 180,
  eye = land(...EYE) + 161,
  // A place seen from where the first video was filmed.
  seen = (yaw, d) => [EYE[0] + Math.sin(yaw * RAD) * d, EYE[1] - Math.cos(yaw * RAD) * d],
  up = (x, y, z) => Math.atan2(z - eye, Math.hypot(x - EYE[0], y - EYE[1])) / RAD,
  skyline = (yaw) => {
    let most = -90
    for (let d = 2500; d < 18000; d += 50) {
      const [x, y] = seen(yaw, d)
      most = Math.max(most, up(x, y, land(x, y)))
    }
    return most
  },
  ridge = CREST.map(([x, y]) => [x, y])

test('Çay tepesinin gökyüzüne karşı çizgisi videodaki gibidir', () => {
  const off = SKYLINE.map(([yaw, high]) => [yaw, skyline(yaw) - high])
  for (const [yaw, by] of off) assert(Math.abs(by) < 0.9, 'ufuk ' + [yaw, by.toFixed(2)])
  const mean = off.reduce((sum, [, by]) => sum + Math.abs(by), 0) / off.length
  assert(mean < 0.35, 'ortalama fark ' + mean.toFixed(2))
  // A round top, a saddle, and the next slope climbs higher than both.
  const [top, saddle, next] = [30, 56.5, 89.7].map(skyline)
  assert(top - saddle > 3 && next - top > 3, 'tepe, boyun, yamaç ' + [top, saddle, next])
})

test('Tepe ufukta yuvarlaktır, ağı incedir', () => {
  for (const [x, y] of ridge.slice(3, 12)) {
    const { n } = leaf((x - AREA.x[0]) / MESH, (y - AREA.y[0]) / MESH)
    assert(n * MESH <= 340, 'kaba ağ ' + [x, y, n * MESH])
  }
  assert.equal(place(0, 0)[0], AREA.x[0])
})

test('Yol kıyısından sırta kadar çaydır, orman ve vadi yerinde kalır', () => {
  let [all, green, woods] = [0, 0, 0]
  // From the bank to the ridge, all around the bend.
  for (let yaw = 8; yaw <= 88; yaw += 2)
    for (let d = 3600; d < 9000; d += 150) {
      const [x, y] = seen(yaw, d)
      if (!garden(x, y) || onRoad(x, y) < 250) continue
      all++
      if (tea(x, y) > 0) green++
      if (wood(x, y) > 0) woods++
    }
  assert(all > 700 && green / all > 0.97, 'çay ' + [green, all])
  assert.equal(woods, 0)
  // No tree of the wood stands on it.
  const line = GARDENS[0]
  for (let i = Math.floor(-29600 / GROVE); i <= -21900 / GROVE; i++)
    for (let j = Math.floor(-25400 / GROVE); j <= -10500 / GROVE; j++) {
      const tree = stands(i, j)
      assert(!tree || !garden(...tree.at) || tree.at[0] < -28300, 'orman ağacı ' + tree?.at)
    }
  assert(line.length > 20)
  // The hill ends at the road, the valley stays below it.
  const { line: way } = roads.find(({ line }) => FOOT.every((at) => nearestOn(line, ...at)[0] < 400))
  for (const [x, y] of [
    [-28946, -18019],
    [-27009, -15986],
    [-26431, -13849],
  ]) {
    const [off] = nearestOn(way, x, y)
    assert(off < 60, 'yol ' + off)
    assert(land(x, y) - land(-28900, -15000) > 350, 'vadi dolmuş ' + [x, y])
  }
})

test('Ağaçlar videodaki yönlerinde durur', () => {
  // [kind, yaw, degrees of the foot and the top] as read from the video.
  for (const [kind, yaw, foot, top] of [
    ['ladin', 13, 7.2, 10],
    ['çıplak', 17.1, 7, 11.9],
    ['ceviz', 35.6, 10.1, 12.9],
    ['çıplak', 49.9, 8, 12.7],
    ['defne', 61.4, 6.7, 10],
    ['çıplak', 75, 2.9, 16.4],
  ]) {
    const near = TREES.filter(([k, x, y, h]) => {
      const a = Math.atan2(x - EYE[0], EYE[1] - y) / RAD
      return (
        k === kind &&
        Math.abs(a - yaw) < 0.8 &&
        Math.abs(up(x, y, land(x, y)) - foot) < 1 &&
        Math.abs(up(x, y, land(x, y) + h) - top) < 1.2
      )
    })
    assert(near.length, 'ağaç yok ' + [kind, yaw])
  }
  // Each of them grows in the tea or at its edge, none on a road or in a house.
  for (const [kind, x, y] of TREES) assert(onRoad(x, y) > 150, 'yolda ağaç ' + [kind, x, y])
  assert(planted.length > TREES.length)
})

test('Sırttaki tuğla ev düzlüktedir, tepeye ve eve yürünür', () => {
  const house = houses.find(({ n }) => n === 66)
  assert(Math.abs(land(...house.at) + 5190) < 15, 'ev ' + land(...house.at))
  // Over the tea from the road to the top, no step is higher than a visitor can climb.
  let last
  for (let t = 0; t <= 1; t += 0.01) {
    const [x, y] = [-26700 + 1700 * t, -17000 - 1900 * t],
      z = meadow(x, y)
    assert(z > -1e5, 'engel ' + [x, y].map(Math.round))
    if (last) assert(Math.abs(z - last) < 40, 'basamak ' + [x, y].map(Math.round))
    last = z
  }
  assert(ROW > 40 && ROW < 70)
})
