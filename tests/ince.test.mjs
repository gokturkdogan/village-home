// The road through İnce mevkii as 30 photos show it, src/ince.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RAISE, roofs } from '../src/aktas.ts'
import { land, meadow } from '../src/cevre.ts'
import { APRONS, GONE, HOMES, MASTS, OPEN, PADS, PIECES } from '../src/ince.ts'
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
  assert.equal(houses.filter(({ n }) => n < roofs.length).length, roofs.length - 2)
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
test('Yakından çekilen iki evin çevresi fotoğraflardaki yüksekliktedir', () => {
  const house = (n) => houses.find((h) => h.n === n),
    // How high the land lies above the floor of the entrance.
    over = ({ at, a, z }, u, v) => land(...turned(at, a, u, v)) - z,
    about = (home, [u, v], high, off) => {
      const now = over(home, u, v)
      assert(Math.abs(now - high) <= off, home.look + ' ' + [u, v, Math.round(now), high])
    }
  // The old house: the concrete begins level with the slab before its hall and falls along it, the
  // stone base stands free at the right end, behind the left one the land is as high as its doors.
  const old = house(161)
  assert.deepEqual(old.half, [625, 430])
  about(old, [-520, 660], 0, 15)
  about(old, [-176, 660], -25, 18)
  about(old, [215, 660], -78, 18)
  about(old, [640, 460], -160, 25)
  for (const v of [-300, -100, 60, 150]) about(old, [-760, v], 232, 15)
  // The white one: nothing covers its tiles, the garden behind it lies below the slab of the second
  // door, the yard below the floor of the veranda.
  const white = house(83)
  assert.deepEqual(white.half, [530, 625])
  about(white, [0, -1040], 300, 15)
  about(white, [100, 1260], -290, 25)
})
test('Eski evin önündeki betona yoldan yürünür, duvarlar durdurur', () => {
  const { at, a } = houses.find(({ n }) => n === 161),
    go = (from, to) => {
      const p = new Walk(grid),
        [x, y] = turned(at, a, ...to),
        start = turned(at, a, ...from)
      p.spawn(...start, land(...start))
      p.slide(x - p.x, y - p.y)
      return Math.hypot(p.x - x, p.y - y)
    }
  for (const u of [-300, 0, 300, 600]) assert(go([u, 1050], [u, 680]) < 1, 'beton ' + u)
  // Into the hall, against the base, through the wall below the dish.
  for (const [u, v] of [
    [0, 400],
    [400, 300],
    [-650, 300],
  ])
    assert(go([u, 680], [u, v]) > 100, 'duvar ' + u)
  for (const { line } of APRONS) for (const p of line) assert.notEqual(meadow(...p), NONE, 'beton ' + p)
  // The wall that holds the garden of the white house.
  const white = houses.find(({ n }) => n === 83),
    [p, q] = [
      [300, -600],
      [500, -1000],
    ].map((w) => turned(white.at, white.a, ...w)),
    w = new Walk(grid)
  w.spawn(...p, land(...p))
  w.slide(q[0] - p[0], q[1] - p[1])
  assert(Math.hypot(w.x - q[0], w.y - q[1]) > 100, 'bahçe duvarı')
})
