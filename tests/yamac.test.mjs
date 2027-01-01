// The road from Soğuksu down and up to the fork of İnce as 35 photos show it, src/yamac.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RAISE, roofs } from '../src/aktas.ts'
import { land, meadow } from '../src/cevre.ts'
import {
  fromHouses,
  loose,
  onRoad,
  outsideBox,
  PADS as ALL,
  planted,
  roads,
  stretch,
  tea,
} from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'
import { BANKS, HOMES, MASTS, OPEN, PADS, PIECES, RISES, TREES, WET } from '../src/yamac.ts'
import { HOMES as DRAWN } from '../scripts/yamac-evler.mjs'
import { THINGS } from '../scripts/yamac-esya.mjs'
import { cover } from '../scripts/yamac-ortu.mjs'

const NONE = -1e6,
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  [from, to] = [RISES[0][0], RISES[0].at(-1)],
  { road, first, last } = stretch(from, to),
  { line } = roads[road],
  // Every metre of the way: place, unit vector along it, point number.
  way = []
for (let k = Math.ceil(first); k < last; k++) {
  const [a, b] = [line[k], line[k + 1]],
    far = Math.hypot(b[0] - a[0], b[1] - a[1]),
    along = [(b[0] - a[0]) / far, (b[1] - a[1]) / far]
  for (let t = 0; t < far; t += 100)
    way.push({ at: [a[0] + along[0] * t, a[1] + along[1] * t], along, k: k + t / far })
}
const beside = ({ at, along }, off) => [at[0] - along[1] * off, at[1] + along[0] * off]

test('Yolun başından sonuna her ev ve eşyanın çizimi vardır', () => {
  for (const [n, { look }] of Object.entries(HOMES)) {
    assert(roofs[n], 'çatı ' + n)
    assert.equal(typeof DRAWN[look], 'function', look)
  }
  // Cars have a drawing of their own, scripts/koy-arac.mjs.
  for (const { name } of PIECES) assert(loose(name) || typeof THINGS[name] === 'function', name)
  MASTS.forEach(({ to: wires }, n) => {
    for (const k of wires) assert(k === -1 || (MASTS[k] && k !== n), 'tel ' + [n, k])
  })
})
test('Yol iki yönde yürünür, arabaya da yer kalır', () => {
  assert(way.length > 800, 'yol ' + way.length + ' m')
  for (const course of [way, way.toReversed()]) {
    const p = new Walk(grid)
    p.spawn(...course[0].at, land(...course[0].at))
    for (const { at } of course) {
      p.slide(at[0] - p.x, at[1] - p.y)
      assert(Math.hypot(p.x - at[0], p.y - at[1]) < 1, 'takıldı ' + at.map(Math.round))
      assert(Math.abs(p.z - land(...at)) < 20, 'yükseklik ' + at.map(Math.round))
    }
  }
  for (const spot of way)
    for (const off of [-120, -60, 0, 60, 120])
      assert(meadow(...beside(spot, off)) !== NONE, 'yolda engel ' + [spot.k.toFixed(1), off])
})
test('Beton düzdür: kıyı üstüne taşmaz, basamak yapmaz', () => {
  let before
  for (const spot of way) {
    const z = land(...spot.at)
    if (before !== undefined)
      assert(Math.abs(z - before) < 36, 'basamak ' + [spot.k.toFixed(1), Math.round(z - before)])
    before = z
    // Beside a yard or another road the two heights meet, there it may lean a little.
    for (const off of [-130, 130]) {
      const lean = Math.abs(land(...beside(spot, off)) - z)
      assert(lean < 45, 'yan yatık ' + [spot.k.toFixed(1), off, Math.round(lean)])
    }
  }
  for (const { from: a, to: b, high } of BANKS) {
    const part = stretch(a, b),
      most = Math.max(
        ...way
          .filter(({ k }) => k > part.first && k < part.last)
          .map((spot) => land(...beside(spot, 200 + 130 + high * 0.9)) - land(...spot.at)),
      )
    assert(most > high * 0.7, 'kıyı alçak ' + [a, Math.round(most), high])
  }
})
test('Rampa beyaz eve çıkar, avlular boş durur', () => {
  const p = new Walk(grid),
    ramp = OPEN[0].line
  p.spawn(...ramp[0], land(...ramp[0]))
  for (const [x, y] of ramp) {
    p.slide(x - p.x, y - p.y)
    assert(Math.hypot(p.x - x, p.y - y) < 1, 'rampada takıldı ' + [x, y])
  }
  assert(p.z - land(...ramp[0]) > 750, 'rampa ' + Math.round(p.z - land(...ramp[0])))
  // Cars and a heap of sand stand on some of them.
  for (const { line: open } of OPEN)
    for (const at of open)
      if (!PIECES.some((q) => Math.hypot(q.at[0] - at[0], q.at[1] - at[1]) < 330))
        assert(meadow(...at) !== NONE, 'açıklıkta engel ' + at)
})
test('Çay, ağaç, sarmaşık ve su yerinde durur', () => {
  let bushes = 0
  for (const spot of way.filter((_, n) => n % 2 === 0))
    for (let off = -900; off <= 900; off += 60) {
      const at = beside(spot, off)
      if (tea(...at) <= 0) continue
      assert(onRoad(...at) > 40, 'yolda çay ' + at.map(Math.round))
      bushes++
    }
  assert(bushes > 1500, 'çay ' + bushes)
  for (const { at } of planted) assert(onRoad(...at) > 20, 'yolda ağaç ' + at)
  for (const [kind, x, y] of TREES)
    assert(
      planted.some((tree) => tree.kind === kind && Math.hypot(tree.at[0] - x, tree.at[1] - y) < 1),
      'eksik ağaç ' + [kind, x, y],
    )
  // Leaves begin beside the concrete, water runs on it.
  const leaves = { p: [], t: [], c: [], i: [] }
  cover({ part: () => leaves })
  const cards = leaves.p.length / 12
  assert(cards > 4000, 'yaprak ' + cards)
  for (let n = 0; n < cards; n++) {
    const [x, y] = [0, 1].map((i) =>
      [0, 1, 2, 3].reduce((v, k) => v + leaves.p[(n * 4 + k) * 3 + i] / 4, 0),
    )
    assert(onRoad(x, y) > 10, 'betonda sarmaşık ' + [x, y].map(Math.round))
  }
  for (const [, wet] of WET) for (const at of wet) assert(onRoad(...at) < 60, 'su yolda değil ' + at)
})
test('Duvarlar ve direkler yürüyeni durdurur, düzlükler düzdür', () => {
  for (const { at, name } of PIECES) assert.equal(meadow(...at), NONE, name + ' ' + at)
  for (const { at, kind } of MASTS) {
    assert.equal(meadow(...at), NONE, kind)
    assert(onRoad(...at) > 20 && fromHouses(...at) > 20, kind + ' ' + at)
  }
  for (const p of PADS) {
    if (onRoad(...p.at) < 400) continue
    // Another pad may lie lower or higher on the same ground.
    if (ALL.some((o) => o !== p && outsideBox(o.at, o.a, o.half, ...p.at) < 300)) continue
    const off = land(...p.at) + RAISE - p.level
    assert(Math.abs(off) < 35, 'düzlük ' + [p.at, Math.round(off)])
  }
})
