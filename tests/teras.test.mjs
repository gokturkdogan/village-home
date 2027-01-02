// The house above the bend with the pillar on the way around the valley, its terrace, the drive with
// two tracks of setts and the wall along the road, as five photos taken on foot show them: src/vadi.ts,
// scripts/vadi-teras.mjs and scripts/vadi-teras-avlu.mjs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { land, meadow } from '../src/cevre.ts'
import { houses, nearestOn, onRoad, outsideBox, things, turned } from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'
import { BEND, LATER, PADS, SETTS } from '../src/vadi.ts'
import { Shape } from '../scripts/avlu-sekil.mjs'
import { place } from '../scripts/koy-esya.mjs'
import { Yapi } from '../scripts/koy-sekil.mjs'
import { HOMES } from '../scripts/vadi-evler.mjs'

const NONE = -1e6,
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  home = houses.find(({ n }) => n === 157),
  // A place on the plan from one before the front of the house: `u` toward the mouth of the drive,
  // `v` toward the road.
  at = (u, v) => turned(home.at, home.a, u, v),
  // Every half metre of the way up the drive.
  way = SETTS.slice(1).flatMap((b, n) => {
    const a = SETTS[n],
      steps = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 50)
    return Array.from({ length: steps }, (_, k) =>
      [0, 1].map((q) => a[q] + ((b[q] - a[q]) * k) / steps),
    )
  }),
  drawn = (far) => {
    const shape = new Shape(),
      k = Object.assign(new Yapi(shape, { at: home.at, a: home.a, z: home.z, seed: 168 }), { far })
    HOMES[home.look](k, home, (u, v) => land(...at(u, v)) - home.z, far)
    return shape.parts
  },
  // Heights above the terrace of all points of some materials.
  heights = (parts, wanted) =>
    [...parts]
      .filter(([name]) => wanted.test(name))
      .flatMap(([, { p }]) => p.filter((_, k) => k % 3 === 2).map((z) => z - home.z))

test('Ev iki katlıdır, tuğlası açıkta, çatısı geniş saçaklıdır', () => {
  assert.equal(home.look, 'teras evi')
  for (const far of [false, true]) {
    const parts = drawn(far),
      brick = heights(parts, /tuğlası/),
      all = heights(parts, /./)
    if (!far) {
      assert(Math.min(...brick) < 60, 'alt katta tuğla yok')
      assert(Math.max(...brick) > 540, 'üst katta tuğla yok')
    }
    const top = all.reduce((a, b) => Math.max(a, b))
    assert(top > 850 && top < 1200, 'çatı ' + top)
  }
  // It looks at the road, its side at the mouth of the drive.
  const [front, back] = [at(0, home.half[1]), at(0, -home.half[1])]
  assert(onRoad(...front) < onRoad(...back) - 800)
})
test('Evin çevresindeki her eşyanın çizimi vardır', () => {
  for (const thing of LATER) {
    const shape = new Shape()
    place(shape, thing, 1)
    assert(
      [...shape.parts.values()].some(({ i }) => i.length),
      thing.name,
    )
  }
})
test('Yoldan parkenin üstünden evin önüne yürünür', () => {
  for (const course of [way, way.toReversed()]) {
    const p = new Walk(grid)
    p.spawn(...course[0], land(...course[0]))
    for (const [x, y] of course) {
      p.slide(x - p.x, y - p.y)
      assert(Math.hypot(p.x - x, p.y - y) < 1, 'takıldı ' + [x, y].map(Math.round))
    }
  }
  const up = way.map((p) => land(...p))
  assert(up.at(-1) - up[0] > 320, 'yokuş ' + (up.at(-1) - up[0]))
  up.forEach((z, n) => assert(!n || Math.abs(z - up[n - 1]) < 20, 'basamak ' + [n, z - up[n - 1]]))
  // It begins at the road.
  assert(onRoad(...SETTS[0]) < 200, 'yola uzak ' + onRoad(...SETTS[0]))
})
test('Teras parkenin üstünde durur, duvarı, yol duvarı ve direk geçirmez', () => {
  const [u0, u1, v0, v1] = home.more[0]
  for (let u = u0 + 20; u < u1; u += 50) {
    assert.equal(meadow(...at(u, v1 - 20)), NONE, 'teras ' + u)
    assert(home.z - land(...at(u, v1 + 120)) > 60, 'teras alçak ' + u)
  }
  for (const name of ['teras duvarı', 'yol duvarı', 'rampa duvarı', 'heykelli direk', 'çardak']) {
    const all = things.filter((t) => t.name === name)
    assert(all.length, name)
    for (const t of all) assert.equal(meadow(...t.at), NONE, name + ' ' + t.at)
  }
  // The wall along the road has no gap between its pieces: only its outer ends stand free.
  const wall = things.filter(({ name }) => /^(teras|yol) duvarı$/.test(name)),
    ends = wall.flatMap((t) =>
      [-1, 1]
        .map((s) => turned(t.at, t.a, s * t.half[0], 0))
        .filter((end) => wall.every((o) => o === t || outsideBox(o.at, o.a, o.half, ...end) > 5)),
    )
  assert.equal(wall.length, 12)
  assert(ends.length <= 3, 'duvarda boşluk ' + ends.map((p) => p.map(Math.round)).join(' '))
})
test('Virajda yol fotoğraftaki gibi geniş döner, duvara girmez', () => {
  for (const p of BEND.line) {
    assert(onRoad(...p) < -120, 'yol dışında ' + p)
    assert(nearestOn(SETTS, ...p)[0] > 150, 'parkeyle iç içe ' + p)
  }
})
test('Eğimli dolgular bir ucunda alçak, öbür ucunda yüksektir', () => {
  const verge = PADS.find(({ cut, tilt, a }) => cut && tilt && a === 86.5),
    [low, high] = [300, -500].map((u) => land(...turned(verge.at, verge.a, u, 0)))
  assert(Math.abs(high - low - 800 * -verge.tilt) < 30, 'eğim ' + (high - low))
})
