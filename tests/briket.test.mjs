// The brick house between the graves and the road of İnce, as four photos show it, src/briket.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RAISE } from '../src/aktas.ts'
import * as briket from '../src/briket.ts'
import { land, meadow } from '../src/cevre.ts'
import {
  MASTS as ALL,
  dust,
  fromHouses,
  houses,
  into,
  loose,
  onRoad,
  parched,
  planted,
  stands,
  tea,
  things,
} from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'
import { HOMES as DRAWN } from '../scripts/briket-ev.mjs'
import { THINGS } from '../scripts/briket-esya.mjs'

const { FLOOR, HOMES, MASTS, PIECES, TREES, yard } = briket,
  WALL = -1e6,
  // The plans write the heights from before the village was lowered.
  ZERO = FLOOR - RAISE,
  // How high the land lies above the floor of the house.
  high = (s, d) => land(...yard(s, d)) - ZERO,
  house = houses.find((h) => h.look === 'briket ev'),
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  // Points every metre along some marks of the yard.
  line = (...marks) =>
    marks.slice(1).flatMap((q, k) => {
      const p = marks[k],
        n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 100)
      return Array.from({ length: n + 1 }, (_, j) =>
        yard(...[0, 1].map((i) => p[i] + ((q[i] - p[i]) * j) / n)),
      )
    }),
  walked = (way) => {
    const p = new Walk(grid)
    p.spawn(...way[0], land(...way[0]))
    for (const at of way) {
      p.slide(at[0] - p.x, at[1] - p.y)
      assert(Math.hypot(p.x - at[0], p.y - at[1]) < 1, 'takıldı ' + at)
      assert(Math.abs(p.z - land(...at)) < 20, 'yükseklik ' + at)
    }
  }

test('Briket evin ve çevresindeki her eşyanın çizimi vardır', () => {
  for (const { look } of Object.values(HOMES)) assert.equal(typeof DRAWN[look], 'function', look)
  for (const { name } of PIECES) {
    assert.equal(typeof THINGS[name], 'function', name)
    assert(!loose(name), name)
  }
  // No other road uses one of these names for something else: both would get the same drawing.
  for (const { name, at } of things)
    if (THINGS[name] && name !== 'mermer mezar')
      assert(
        PIECES.some((p) => p.name === name && p.at.join() === at.join()),
        'aynı ad başka yerde ' + [name, at],
      )
  const file = readFileSync('assets/doku/briket.webp')
  assert.equal(file.toString('latin1', 8, 12), 'WEBP')
  assert(file.length < 200000, 'kaplama ' + file.length)
})

test('Ev fotoğraftaki yerinde ve kotundadır', () => {
  assert.equal(house.at.join(), '-23766,-28853')
  assert.equal(house.a, 110)
  // 960 cm of front, 1060 cm deep.
  assert.deepEqual(house.half, [530, 480])
  assert.deepEqual(yard(480, 530), [-23766, -28853])
  // Two steps lead to no door: the yard lies 24 cm below the floor there, two metres below the balcony.
  for (const s of [0, 200, 400]) assert(Math.abs(high(s, -150) + 24) < 6, 'kapı önü ' + high(s, -150))
  for (const d of [200, 400, 600])
    assert(Math.abs(high(1110, d) + 184) < 14, 'balkon altı ' + high(1110, d))
  // No land comes through the floor of the porch.
  for (let s = 60; s < 460; s += 40)
    for (const d of [5, 50, 100]) assert(high(s, d) < -12, 'sundurma ' + [s, d, high(s, d)])
})

test('Yan yol düz gider, önündeki taş duvarların dibi yol hizasındadır, arkaları yüksektir', () => {
  for (let d = -300; d <= 1900; d += 50)
    for (const s of [-330, -240, -150])
      if (s > -300 || d > 100) assert(Math.abs(high(s, d) + 27) < 16, 'yol ' + [s, d, high(s, d)])
  const walls = PIECES.filter(({ name }) => name === 'fotoğraflı duvar')
  assert.equal(walls.length, 4)
  for (const wall of walls) {
    const a = (wall.a * Math.PI) / 180,
      at = (u, v) =>
        land(
          wall.at[0] + u * Math.cos(a) - v * Math.sin(a),
          wall.at[1] + u * Math.sin(a) + v * Math.cos(a),
        ) - ZERO,
      [low, top] = wall.top.map((v) => v - FLOOR)
    for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) {
      const u = t * wall.half[0],
        crown = low + ((top - low) * (t + 1)) / 2
      assert(at(u, 45) < 22, 'duvarın önü ' + [wall.at, t, at(u, 45)])
      // The one that rises beside the path comes out of the ground.
      if (Math.abs(top - low) > 60) continue
      assert(at(u, 45) < crown - 60, 'duvar toprağa gömülü ' + [wall.at, t, at(u, 45), crown])
      assert(at(u, -130) > crown - 60, 'duvarın arkası ' + [wall.at, t, at(u, -130)])
    }
  }
})

test('Yan yoldan, avludan ve balkonun altından yürünür, eşyalar engeldir', () => {
  walked(line([-205, -450], [-205, 1900]))
  walked(line([-205, -450], [420, -520], [900, -560], [1110, -180], [1110, 690]))
  for (const { at, name } of PIECES) assert.equal(meadow(...at), WALL, name + ' ' + at)
  for (const { at, kind } of MASTS) assert.equal(meadow(...at), WALL, kind + ' ' + at)
  assert.equal(meadow(...house.at), WALL)
})

test('Çay ve ağaç yola, avluya ve evin önüne girmez, kuru ot avlunun çevresindedir', () => {
  for (const at of [
    ...line([-205, -450], [-205, 2400]),
    ...line([300, -560], [1000, -560]),
    ...line([700, -1300], [1000, -900]),
    ...line([-900, 100], [-1100, 300]),
  ])
    assert(tea(...at) <= 0, 'çay ' + at)
  for (const at of [yard(700, -1000), yard(700, -1600), yard(-950, 200), yard(1400, -400)])
    assert(parched(...at), 'kuru ot ' + at)
  assert(dust(...yard(900, -250)))
  // The hedge at the edge of the bank, the field cut back behind it.
  assert(tea(...yard(-900, 1500)) > 0)
  const near = (at, [s0, s1, d0, d1]) => {
    const [u, v] = into(house.at, 110, ...at),
      [s, d] = [v + 480, u + 530]
    return s > s0 && s < s1 && d > d0 && d < d1
  }
  for (const tree of planted)
    assert(!near(tree.at, [-400, 1250, -1200, 1900]), tree.kind + ' ' + tree.at)
  for (let i = -48; i < -20; i++)
    for (let j = -56; j < -28; j++) {
      const tree = stands(i, j)
      if (tree) assert(!near(tree.at, [-450, 1900, -1500, 2200]), 'orman ' + tree.at)
    }
  for (const [kind, x, y] of TREES) {
    assert(
      planted.some((tree) => tree.kind === kind && tree.at[0] === x && tree.at[1] === y),
      kind,
    )
    assert(onRoad(x, y) > 90 && fromHouses(x, y) > 120, kind + ' yerde değil ' + [x, y])
  }
})

test('Avludan bakınca vadideki dört katlı inşaatın dibi görünür', () => {
  // The place and the height the third photo was taken from.
  const eye = [...yard(181, -846), ZERO + 107],
    { at } = houses.find((h) => h.look === 'dört katlı kaba inşaat'),
    // The floor of its entrance, a man's height above it.
    foot = [...at, -5310 - RAISE + 190]
  for (let t = 0.05; t < 0.9; t += 0.01) {
    const [x, y, z] = eye.map((v, i) => v + (foot[i] - v) * t)
    assert(land(x, y) < z - 15, 'önünü toprak kapatıyor ' + [Math.round(x), Math.round(y)])
  }
})

test('Evin önündeki direk, yığınlar ve arkadaki pilon fotoğraftaki yerindedir', () => {
  const spot = (name) =>
    things
      .filter((t) => t.name === name)
      .map(({ at }) => {
        const [u, v] = into(house.at, 110, ...at)
        return [Math.round(v + 480), Math.round(u + 530)]
      })
  assert.deepEqual(spot('kırma taş'), [[1300, -915]])
  assert.deepEqual(spot('koyu çakıl'), [[-330, 2575]])
  // It carries the cable right before the door, its foot is where the concrete ends.
  const pole = ALL.find(({ at }) => at.join() === '-23558,-29502')
  assert.equal(pole?.kind, 'eski')
  const pylon = MASTS.find(({ kind }) => kind === 'pilon')
  assert(Math.hypot(pylon.at[0] - yard(-1180, 3540)[0], pylon.at[1] - yard(-1180, 3540)[1]) < 2)
})
