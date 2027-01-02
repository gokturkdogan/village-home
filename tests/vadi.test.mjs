// The road from the crossing at İnce around the valley to the last houses as 36 photos show it,
// src/vadi.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { RAISE, roofs } from '../src/aktas.ts'
import { brook, land, meadow } from '../src/cevre.ts'
import {
  fromHouses,
  houses,
  loose,
  nearestOn,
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
import {
  BANKS,
  BROOK,
  COURSE,
  HOMES,
  MASTS,
  OPEN,
  PADS,
  PIECES,
  RISES,
  TREES,
  WAY,
  WET,
} from '../src/vadi.ts'
import { HOMES as DRAWN } from '../scripts/vadi-evler.mjs'
import { THINGS } from '../scripts/vadi-esya.mjs'
import { YARD } from '../scripts/vadi-teras-avlu.mjs'
import { vans } from '../scripts/vadi-arac.mjs'
import { cover } from '../scripts/yamac-ortu.mjs'

const NONE = -1e6,
  buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  [from, to] = [WAY[0], [-52308, -13289]],
  { road, first, last } = stretch(from, to),
  // Every metre of a line: place, unit vector along it, point number.
  metres = (line, a, b) => {
    const all = []
    for (let k = Math.ceil(a); k < b; k++) {
      const [p, q] = [line[k], line[k + 1]],
        far = Math.hypot(q[0] - p[0], q[1] - p[1]),
        along = [(q[0] - p[0]) / far, (q[1] - p[1]) / far]
      for (let t = 0; t < far; t += 100)
        all.push({ at: [p[0] + along[0] * t, p[1] + along[1] * t], along, k: k + t / far })
    }
    return all
  },
  way = metres(roads[road].line, first, last),
  drive = metres(COURSE[11], 0, COURSE[11].length - 1),
  ramp = RISES[1].map(([x, y]) => [x, y])
const beside = ({ at, along }, off) => [at[0] - along[1] * off, at[1] + along[0] * off]
const walked = (course) => {
  const p = new Walk(grid)
  p.spawn(...course[0].at, land(...course[0].at))
  for (const { at } of course) {
    p.slide(at[0] - p.x, at[1] - p.y)
    assert(Math.hypot(p.x - at[0], p.y - at[1]) < 1, 'takıldı ' + at.map(Math.round))
    assert(Math.abs(p.z - land(...at)) < 20, 'yükseklik ' + at.map(Math.round))
  }
}

test('Dört yoldan yolun sonuna her ev ve eşyanın çizimi vardır', () => {
  for (const [n, { look }] of Object.entries(HOMES)) {
    assert(roofs[n], 'çatı ' + n)
    assert.equal(typeof DRAWN[look], 'function', look)
  }
  const models = vans()
  // The Transit has a file of its own, tests/transit.test.mjs looks at the parked one.
  for (const { name } of PIECES.filter(({ name }) => name !== 'transit'))
    assert(loose(name) ? models[name] && models[name + ' uzaktan'] : (THINGS[name] ?? YARD[name]), name)
  // Numbers below 0 count the poles of the whole village, tests/koy.test.mjs looks at their wires.
  MASTS.forEach(({ to: wires }, n) => {
    for (const k of wires) assert(k < 0 || (MASTS[k] && k !== n), 'tel ' + [n, k])
  })
})
test('Yol iki yönde yürünür, arabaya da yer kalır', () => {
  assert(way.length > 480, 'yol ' + way.length + ' m')
  for (const course of [way, way.toReversed()]) walked(course)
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
    for (const off of [-130, 130]) {
      const at = beside(spot, off),
        lean = Math.abs(land(...at) - z)
      // At the fork the ramp already climbs beside the road.
      if (nearestOn(ramp, ...at)[0] < 165) continue
      assert(lean < 45, 'yan yatık ' + [spot.k.toFixed(1), off, Math.round(lean)])
    }
  }
  for (const { from: a, to: b, high } of BANKS) {
    const part = stretch(a, b),
      most = Math.max(
        ...metres(roads[part.road].line, part.first, part.last).map(
          (spot) =>
            Math.max(
              ...[-1, 1].flatMap((s) =>
                [0.5, 0.7, 0.9].map((t) => land(...beside(spot, s * (330 + high * t)))),
              ),
            ) - land(...spot.at),
        ),
      )
    // A short bank runs out into the slope at both of its ends and stays a little lower.
    assert(most > high * 0.6, 'kıyı alçak ' + [a, Math.round(most), high])
  }
})
test('Dere virajına kadar yol düzdür, sağı çaylı bir vadiye iner, mezarlar çayın içindedir', () => {
  const reach = ([x, y]) => {
      const far = way.map(({ at }) => Math.hypot(at[0] - x, at[1] - y))
      return far.indexOf(Math.min(...far))
    },
    // Where the road begins, where its first bend ends, and the lamp before the brook.
    [bend, drive2, lamp] = [
      [-28862, -27937],
      [-30441, -19110],
      [-30904, -11221],
    ].map(reach)
  for (let k = 0; k + 20 <= lamp; k++) {
    const climb = (land(...way[k + 20].at) - land(...way[k].at)) / 2000
    assert(Math.abs(climb) < (k < bend ? 0.08 : 0.04), 'eğimli yol ' + [k, climb.toFixed(3)])
  }
  // Between both legs of the road the ground falls away to the right, and tea grows on it.
  let [all, green] = [0, 0]
  for (let k = drive2; k < lamp; k += 2) {
    const z = land(...way[k].at),
      [near, far] = [1000, 2000].map((off) => z - land(...beside(way[k], off)))
    assert(near > 120 && far > 380, 'sağda vadi yok ' + [k, near, far].map(Math.round))
    for (let off = 600; off < 2400; off += 200) {
      all++
      if (tea(...beside(way[k], off)) > 0) green++
    }
  }
  assert(green / all > 0.75, 'vadide çay az ' + green / all)
  const graves = PIECES.filter(({ name }) => name === 'çitli mezar')
  assert.equal(graves.length, 2)
  assert(Math.hypot(...[0, 1].map((n) => graves[0].at[n] - graves[1].at[n])) < 320)
  for (const { at } of graves) {
    const far = onRoad(...at, 3000)
    assert(far > 450 && far < 1200, 'mezar yolun kenarında ' + [at, Math.round(far)])
    assert(land(...way[reach(at)].at) - land(...at) > 100, 'mezar yol hizasında ' + at)
    const rows = Array.from({ length: 24 }, (_, n) => (n * Math.PI) / 12).filter(
      (w) => tea(at[0] + 330 * Math.cos(w), at[1] + 330 * Math.sin(w)) > 0,
    )
    assert(rows.length >= 19, 'mezarın çevresinde çay yok ' + [at, rows.length])
  }
})
test('Yol sola dönüp dereye iner, dere altından geçer, yol sağa kıvrılıp çıkar', () => {
  const far = way.map(({ at }) => Math.hypot(at[0] - BROOK.road[0], at[1] - BROOK.road[1])),
    n = far.indexOf(Math.min(...far)),
    run = way.reduce((all, { at }, k) => {
      const last = way[k - 1]?.at ?? at
      return [...all, (all.at(-1) ?? 0) + Math.hypot(at[0] - last[0], at[1] - last[1]) / 100]
    }, []),
    // A place so many metres behind the brook, or before it.
    past = (m) => way[run.findIndex((v) => v >= run[n] + m)],
    high = (m) => land(...past(m).at),
    // By how many degrees the road turns between two places, to the right when positive.
    turn = (a, b) => {
      const [p, q] = [past(a).along, past(b).along]
      return (Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]) * 180) / Math.PI
    }
  assert(far[n] < 110, 'dere yolun altında değil ' + Math.round(far[n]))
  assert(turn(-42, -18) < -15, 'sola dönmüyor ' + turn(-42, -18))
  assert(turn(-12, 12) > 50, 'dereden sonra sağa dönmüyor ' + turn(-12, 12))
  // There is a stretch between the two bends.
  assert(Math.abs(turn(-22, -12)) < 10, 'inişte düz yer yok ' + turn(-22, -12))
  assert(high(-38) - high(0) > 320, 'iniş ' + Math.round(high(-38) - high(0)))
  assert(high(45) - high(0) > 200, 'yokuş ' + Math.round(high(45) - high(0)))
  for (let k = -36; k < -4; k += 4) assert(high(k) > high(k + 4), 'iniş bozuk ' + k)
  for (let k = 8; k < 44; k += 4) assert(high(k + 4) > high(k), 'yokuş bozuk ' + k)
  // The water runs downhill, far below the concrete on both sides, and nowhere on it.
  BROOK.line.forEach(([x, y, z], k) => {
    if (k) assert(z < BROOK.line[k - 1][2], 'su yokuş çıkıyor ' + k)
    if (onRoad(x, y) < 130) return
    const off = land(x, y) + RAISE - z
    assert(Math.abs(off) < 30, 'yatak ' + [x, y, Math.round(off)])
    assert(brook(x, y)[0] < 1)
  })
  const [up, down] = [-1, 1].map((side) =>
    Math.min(...[280, 320, 360].map((off) => land(...beside(way[n], side * off)))),
  )
  assert(high(0) - up > 95 && high(0) - down > 130, 'dere sığ ' + [high(0) - up, high(0) - down])
  assert(up > down)
  // Both ends of the channel are walls one does not walk through.
  assert.equal(PIECES.filter(({ name }) => name === 'menfez').length, 2)
})
test('Beyaz Transit kaba inşaata inen ayrımın üstünde durur', () => {
  const van = PIECES.find(({ name }) => name === 'transit'),
    main = roads[road].line,
    // Distance to the middle of the main road: the van must not stand at its edge.
    far = Math.min(...main.map(([x, y]) => Math.hypot(x - van.at[0], y - van.at[1]))),
    on = Math.min(...drive.map(({ at }) => Math.hypot(at[0] - van.at[0], at[1] - van.at[1])))
  assert(onRoad(...van.at) <= 0, 'Transit betonda değil ' + onRoad(...van.at))
  assert(on < 110 && far > 900, 'Transit ayrımda değil ' + [on, far].map(Math.round))
  // It looks toward the road, its tail toward the house.
  const q = (van.a * Math.PI) / 180,
    front = [van.at[0] - 300 * Math.sin(q), van.at[1] + 300 * Math.cos(q)],
    house = houses.find(({ n }) => n === 159).at,
    gone = ([x, y]) => Math.hypot(x - house[0], y - house[1])
  assert(gone(front) > gone(van.at) + 200, 'Transit eve bakıyor')
  // The drive starts on the main road and ends before the house. One walks past the van.
  assert(onRoad(...drive[0].at) <= 0)
  const end = drive.at(-1).at
  assert(outsideBox(house, houses.find(({ n }) => n === 159).a, [525, 700], ...end) < 700)
  walked([...drive.slice(0, 12)])
  for (const side of [-1, 1]) {
    const pass = drive.filter(
      ({ at }) => meadow(...beside({ at, along: [-1, 0.1] }, side * 170)) !== NONE,
    )
    if (pass.length > drive.length * 0.9) return
  }
  assert.fail('Transit yanından geçirmiyor')
})
test('Rampa beyaz eve çıkar, avlu düz ve boş durur', () => {
  const up = RISES[1],
    p = new Walk(grid)
  p.spawn(up[0][0], up[0][1], land(up[0][0], up[0][1]))
  for (const [x, y] of up) {
    p.slide(x - p.x, y - p.y)
    assert(Math.hypot(p.x - x, p.y - y) < 1, 'rampada takıldı ' + [x, y])
  }
  const high = p.z + RAISE - up[0][2]
  assert(high > 600, 'rampa ' + Math.round(high))
  for (const { line: open } of OPEN)
    for (const at of open)
      if (!PIECES.some((q) => Math.hypot(q.at[0] - at[0], q.at[1] - at[1]) < 330))
        assert(meadow(...at) !== NONE, 'açıklıkta engel ' + at)
  for (const at of OPEN[0].line.slice(1))
    assert(Math.abs(land(...at) + RAISE + 3030) < 30, 'avlu düz değil ' + [at, Math.round(land(...at))])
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
  for (const [kind, x, y] of TREES)
    assert(
      planted.some((tree) => tree.kind === kind && Math.hypot(tree.at[0] - x, tree.at[1] - y) < 1),
      'eksik ağaç ' + [kind, x, y],
    )
  // Leaves begin beside the concrete, water runs on it.
  const leaves = { p: [], t: [], c: [], i: [] }
  cover({ part: () => leaves })
  let cards = 0
  for (let n = 0; n < leaves.p.length / 12; n++) {
    const [x, y] = [0, 1].map((i) =>
      [0, 1, 2, 3].reduce((v, k) => v + leaves.p[(n * 4 + k) * 3 + i] / 4, 0),
    )
    assert(onRoad(x, y) > 10, 'betonda sarmaşık ' + [x, y].map(Math.round))
    if (x < -25000 && x > -56000 && y > -34000 && y < -9000) cards++
  }
  assert(cards > 3000, 'yaprak ' + cards)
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
    if (ALL.some((o) => o !== p && outsideBox(o.at, o.a, o.half, ...p.at) < 300)) continue
    const off = land(...p.at) + RAISE - p.level
    assert(Math.abs(off) < 35, 'düzlük ' + [p.at, Math.round(off)])
  }
})
