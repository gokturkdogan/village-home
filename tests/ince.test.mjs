// The road through İnce mevkii as 30 photos show it, src/ince.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RAISE, roofs } from '../src/aktas.ts'
import { land, meadow } from '../src/cevre.ts'
import { GONE, HOMES, MASTS, OPEN, PADS, PIECES } from '../src/ince.ts'
import { fromHouses, houses, onRoad, outsideBox, tea, turned } from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'
import { HOMES as DRAWN } from '../scripts/ince-evler.mjs'
import { THINGS } from '../scripts/ince-esya.mjs'

const NONE = -1e6,
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  // The way the photos were taken: from the fork around the tea hill, over the crossing, up to the top.
  ROUTE = [
    [-30300, -44100],
    [-28856, -43771],
    [-26752, -44324],
    [-25069, -44712],
    [-24044, -44703],
    [-23022, -44423],
    [-21852, -43772],
    [-20167, -42397],
    [-19690, -41813],
    [-19672, -41397],
    [-19910, -41195],
    [-20710, -41037],
    [-21966, -40807],
    [-23127, -40125],
    [-24110, -39199],
    [-25940, -36957],
    [-27242, -35280],
    [-27960, -33700],
    [-27900, -32950],
    [-27111, -32530],
    [-26637, -32270],
    [-25500, -31900],
    [-23600, -30900],
    [-22874, -30062],
    [-21739, -28318],
    [-21430, -27801],
  ]

test('Dört yoldaki ev tek evdir', () => {
  // From above its terraces looked like a second roof.
  assert.deepEqual(GONE, [84])
  // The roof over the hollow beside our own road, which the later photos show empty, is gone as well.
  assert.equal(houses.length, roofs.length - 2)
  const home = houses.find(({ n }) => n === 83)
  assert.equal(home.look, 'beyaz ev')
  const near = houses.filter(({ at }) => Math.hypot(at[0] - home.at[0], at[1] - home.at[1]) < 2300)
  assert.deepEqual(
    near.map(({ n }) => n),
    [83],
  )
})
test('Fotoğraflardaki her ev ve eşyanın çizimi vardır', () => {
  for (const [n, { look }] of Object.entries(HOMES)) {
    assert(roofs[n], 'çatı ' + n)
    if (look) assert.equal(typeof DRAWN[look], 'function', look)
  }
  for (const { name } of PIECES) assert.equal(typeof THINGS[name], 'function', name)
  MASTS.forEach(({ to }, n) => to.forEach((k) => assert(MASTS[k] && k !== n, 'tel ' + [n, k])))
})
test('Çataldan dört yola, oradan evimize doğru iki yönde yürünür', () => {
  for (const way of [ROUTE, ROUTE.toReversed()]) {
    const p = new Walk(grid)
    p.spawn(...way[0], land(...way[0]))
    for (const [x, y] of way.slice(1)) {
      p.slide(x - p.x, y - p.y)
      assert(Math.hypot(p.x - x, p.y - y) < 1, 'takıldı ' + [x, y, p.x, p.y].map(Math.round))
      assert(Math.abs(p.z - land(x, y)) < 30, 'yükseklik ' + [x, y, p.z, land(x, y)].map(Math.round))
    }
  }
})
test('Çay çiti betona taşmaz, yolun iki yanında durur', () => {
  let hedge = 0
  for (let k = 1; k < ROUTE.length; k++) {
    const [a, b] = [ROUTE[k - 1], ROUTE[k]],
      far = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [u, v] = [(b[0] - a[0]) / far, (b[1] - a[1]) / far]
    for (let t = 0; t < far; t += 150)
      for (let off = -700; off <= 700; off += 50) {
        const [x, y] = [a[0] + u * t - v * off, a[1] + v * t + u * off]
        if (tea(x, y) <= 0) continue
        assert(onRoad(x, y) > 40, 'yolda çay ' + [x, y].map(Math.round))
        hedge++
      }
  }
  assert(hedge > 1500, 'çit ' + hedge)
})
test('Kazılan yer eşiği örtmez, doldurulan yer evi havada bırakmaz', () => {
  // The terrace before the white house lies lower than the road beside it. Only its outer corner
  // runs into the shoulder, as in the photo.
  const cut = PADS.filter((p) => p.cut)
  assert(cut.length)
  const { at, a, z } = houses.find(({ n }) => n === 83)
  for (let u = 560; u <= 760; u += 40)
    for (let v = -380; v <= 800; v += 40)
      assert(land(...turned(at, a, u, v)) < z - 2, 'terasın üstünde toprak ' + [u, v])
  for (const p of PADS)
    for (const u of [-0.6, 0, 0.6])
      for (const v of [-0.6, 0, 0.6]) {
        const place = turned(p.at, p.a, p.half[0] * u, p.half[1] * v)
        if (onRoad(...place) < 250) continue
        // Another pad may lie lower or higher on the same ground.
        if (PADS.some((o) => o !== p && outsideBox(o.at, o.a, o.half, ...place) < 300)) continue
        // The net of the land has squares of 1.7 m and more, it rounds the edges off.
        const off = land(...place) + RAISE - p.level
        assert(p.cut ? off < 35 : Math.abs(off) < 35, 'düzlük ' + [p.at, Math.round(off)])
      }
})
test('Evlerin çıkmaları, duvarlar ve direkler yürüyeni durdurur', () => {
  for (const { at, a, more = [], n } of houses)
    for (const [u0, u1, v0, v1] of more)
      assert.equal(meadow(...turned(at, a, (u0 + u1) / 2, (v0 + v1) / 2)), NONE, 'çıkma ' + n)
  for (const { at, name } of PIECES) assert.equal(meadow(...at), NONE, name)
  for (const { at, kind } of MASTS) {
    assert.equal(meadow(...at), NONE, kind)
    assert(onRoad(...at) > 20 && fromHouses(...at) > 20, kind + ' ' + at)
  }
  // The open ground at the fork and on the crossing stays free.
  for (const { line } of OPEN)
    for (const at of line) assert(meadow(...at) !== NONE, 'açıklıkta engel ' + at)
})
