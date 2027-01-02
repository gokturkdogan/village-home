// The lane that leaves the crossing in İnce to the north, its four houses, the place to park before the
// last one and the view over the tea, as four photos show them, src/sirt.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { land, meadow } from '../src/cevre.ts'
import {
  houses,
  fromHouses,
  garden,
  loose,
  nearestOn,
  onRoad,
  outsideBox,
  planted,
  tea,
  things,
  turned,
} from '../src/koy.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'
import { BAY, COURSE, HOMES, MASTS, MORE, PIECES, TREES, TURN, spot } from '../src/sirt.ts'
import { HOMES as DRAWN } from '../scripts/sirt-evler.mjs'
import { THINGS } from '../scripts/sirt-esya.mjs'

const NONE = -1e6,
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  lane = COURSE[12],
  gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  home = (n) => houses.find((h) => h.n === n),
  // Metres along the lane and to its right, what `spot` of src/sirt.ts turns into a place.
  back = (at) => {
    const [o, s, r] = [spot(0, 0), spot(100, 0), spot(0, 100)],
      to = (p) => ((at[0] - o[0]) * (p[0] - o[0]) + (at[1] - o[1]) * (p[1] - o[1])) / 1e6
    return [to(s), to(r)]
  },
  // How far along the lane a house reaches, with all that stands out from it.
  reach = ({ at, a, half: [U, V], more = [] }) =>
    Math.max(
      ...[[-U, U, -V, V], ...more].flatMap(([u0, u1, v0, v1]) =>
        [u0, u1].flatMap((u) => [v0, v1].map((v) => back(turned(at, a, u, v))[0])),
      ),
    ),
  // The middle of the lane every half metre.
  middle = Array.from({ length: 133 }, (_, k) => {
    const s = 3 + k / 2,
      r = lane.map(back).reduce((a, b) => (Math.abs(b[0] - s) < Math.abs(a[0] - s) ? b : a))[1]
    return { s, r }
  })

test('Sırttaki her ev ve eşyanın çizimi vardır, yolda araba yoktur', () => {
  for (const { look } of [...Object.values(HOMES), ...MORE])
    assert.equal(typeof DRAWN[look], 'function', look)
  for (const { name } of PIECES) {
    assert.equal(typeof THINGS[name], 'function', name)
    assert(!loose(name), name)
  }
  assert.equal(Object.keys(HOMES).length + MORE.length, 4)
  for (const { name, at } of things)
    if (nearestOn(lane, ...at)[0] < 2500 && back(at)[0] > 2)
      assert(!/araba|minibüs|kamyon|traktör|panelvan/.test(name), name + ' ' + at)
})
test('Yol sondaki iki evin bitimine kadar uzanır ve kesilmeden yürünür', () => {
  const end = back(lane.at(-1))[0]
  for (const n of [62, 63]) assert(end > reach(home(n)), 'yol evden önce bitiyor ' + [n, end])
  // The last two stand on both sides of it.
  assert(back(home(62).at)[1] < -3 && back(home(63).at)[1] > 3)
  for (const way of [middle, middle.toReversed()]) {
    const p = new Walk(grid),
      from = spot(way[0].s, way[0].r)
    p.spawn(...from, land(...from))
    for (const { s, r } of way) {
      const at = spot(s, r)
      p.slide(at[0] - p.x, at[1] - p.y)
      assert(gap([p.x, p.y], at) < 1, 'takıldı ' + [s, r])
      assert(Math.abs(p.z - land(...at)) < 20, 'yükseklik ' + [s, r])
    }
  }
  // Wide enough for a car all the way, beside the stairs of the first house on the right half.
  for (const { s, r } of middle)
    for (const off of s > 17.5 && s < 28.5 ? [-0.6, 0, 0.5, 0.95] : [-0.95, -0.5, 0.5, 0.95]) {
      const at = spot(s, r + off)
      assert(onRoad(...at) < 0, 'beton bitti ' + [s, off])
      assert(meadow(...at) !== NONE, 'yolda engel ' + [s, off])
    }
})
test('Sağdaki evden hemen önce sağa 5 metrelik park yeri açılır', () => {
  const pink = home(63),
    // The corner of the tall house nearest to the crossing.
    near = Math.min(
      ...[-1, 1].flatMap((i) =>
        [-1, 1].map((j) => back(turned(pink.at, pink.a, i * pink.half[0], j * pink.half[1]))[0]),
      ),
    ),
    mid = back(BAY.line[0])[0],
    edge = middle.find(({ s }) => Math.abs(s - mid) < 0.3).r + 1.5
  assert(near > mid + 2 && near - mid < 8, 'eve uzak ' + [near, mid])
  // A car 4.5 m long and 1.9 m wide stands on it level, clear of the lane.
  const high = []
  for (let r = edge; r <= edge + 4.6; r += 0.2)
    for (const s of [-0.95, -0.5, 0, 0.5, 0.95]) {
      const at = spot(mid + s, r)
      assert(onRoad(...at) < 0, 'beton yok ' + [s, r])
      assert(meadow(...at) !== NONE, 'engel ' + [s, r])
      assert(tea(...at) <= 0, 'çay ' + [s, r])
      high.push(land(...at))
    }
  assert(Math.max(...high) - Math.min(...high) < 25, 'eğik ' + (Math.max(...high) - Math.min(...high)))
  assert(onRoad(...spot(mid, edge + 5)) < 20 && onRoad(...spot(mid, edge + 6)) > 20)
})
test('Yol ilk evin yanında dik iner, sonra düzelir, ucunda arazi düşer', () => {
  const at = (s) => land(...spot(s, middle.find((m) => m.s === s).r)),
    fall = (a, b) => (at(a) - at(b)) / (b - a)
  assert(fall(6, 19) > 13 && fall(6, 19) < 20, 'yokuş ' + fall(6, 19))
  assert(fall(28, 68) > 2 && fall(28, 68) < 7, 'düzlük ' + fall(28, 68))
  for (let k = 2; k < middle.length; k++) {
    const d = at(middle[k - 2].s) - at(middle[k].s)
    assert(d > -6 && d < 24, 'basamak ' + [middle[k].s, d])
  }
  assert(land(...spot(70, 1.5)) - land(...spot(84, 1.5)) > 500, 'ucu düz')
  assert(land(...spot(45, 5)) - land(...spot(45, 25)) > 400, 'sağı düz')
})
test('Tepeden sağa bakınca çayın üstünden vadideki yeşil çatı görünür', () => {
  const far = home(166),
    from = spot(12, 3.6),
    eye = land(...from) + 165,
    long = gap(far.at, from),
    // Half of its wall, the roof above.
    roof = far.z + 300
  for (let t = 200; t < long - 900; t += 100) {
    const at = [0, 1].map((i) => from[i] + ((far.at[i] - from[i]) * t) / long),
      bush = tea(...at) > 0 ? 95 : 0
    assert(land(...at) + bush < eye + ((roof - eye) * t) / long, 'görüşü kesiyor ' + t / 100)
  }
  // Tea all along the right of the lane, but for the place to park.
  for (let s = 20; s < 44; s += 2)
    assert(garden(...spot(s, 5)) && tea(...spot(s, 5)) > 0, 'çay yok ' + s)
})
test('Eşyalar, direkler ve ağaçlar evlerin ve yolun dışındadır', () => {
  for (const { at, name } of PIECES) {
    assert.equal(meadow(...at), NONE, name + ' ' + at)
    assert(onRoad(...at) > 0, name + ' yolda ' + back(at))
  }
  for (const { at, kind } of MASTS) {
    assert.equal(meadow(...at), NONE, kind)
    assert(fromHouses(...at) > 20 && onRoad(...at) > 20, kind + ' ' + back(at))
  }
  for (const [kind, x, y] of TREES) {
    assert(
      planted.some((tree) => tree.kind === kind && gap(tree.at, [x, y]) < 1),
      'eksik ağaç ' + [kind, x, y],
    )
    assert(onRoad(x, y) > 40, kind + ' yolda ' + back([x, y]))
  }
  assert.equal(TURN, 203.67)
  for (const n of [62, 63, 65, 1000]) {
    const { at, a, half } = home(n)
    for (const { s, r } of middle)
      assert(outsideBox(at, a, half, ...spot(s, r)) > 130, 'ev yolda ' + [n, s])
  }
})
