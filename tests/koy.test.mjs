// Aktaş köyü around our house: the ground, the roads and all that stands and grows there.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { AREA } from '../src/aktas.ts'
import { LAWN, WALLS, beyond, blocks, fromWalls, land, meadow, space } from '../src/cevre.ts'
import {
  GROVE,
  fromHome,
  fromHouses,
  fromThings,
  garden,
  houses,
  into,
  loose,
  mosque,
  onPiece,
  onRoad,
  outsideBox,
  piecesNear,
  planted,
  poles,
  quarter,
  roads,
  stands,
  tea,
  things,
  turned,
} from '../src/koy.ts'
import { OPEN as DESCENT } from '../src/inis.ts'
import { OPEN as VALLEY } from '../src/vadi.ts'
import { OPEN as SLOPE } from '../src/yamac.ts'
import { ShaderLib, Mesh, MeshBasicMaterial, Object3D, Texture, Vector3 } from 'three'
import { looks, stand } from '../src/koy-esya.ts'
import { gleam } from '../src/koy-isik.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk, room, stops, storey } from '../src/world.ts'
import { open } from '../scripts/ev-glb.mjs'

const NONE = -1e6,
  OPEN = [...SLOPE, ...VALLEY, ...DESCENT]
const buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  { nodes } = open(readFileSync('assets/Dag-Evi-2.glb')),
  forest = []
for (let i = Math.floor(AREA.x[0] / GROVE); i <= AREA.x[1] / GROVE; i++)
  for (let j = Math.floor(AREA.y[0] / GROVE); j <= AREA.y[1] / GROVE; j++) {
    const tree = stands(i, j)
    if (tree) forest.push(tree)
  }
const out = (x, y) => {
  const p = new Walk(grid)
  p.spawn(x, y, land(x, y))
  assert.deepEqual([p.x, p.y], [x, y])
  return p
}

test('Köyün zemini modelde yürünen yükseklikte ve deliksizdir', () => {
  let area = 0,
    worst = 0
  const names = new Set()
  for (const { name, parts } of nodes)
    if (name.startsWith('Aktaş | Zemin'))
      for (const [material, { p, i }] of parts) {
        names.add(material)
        for (let t = 0; t < i.length; t += 3) {
          const [a, b, c] = [0, 1, 2].map((q) => i[t + q] * 3),
            [x, y, z] = [0, 1, 2].map((k) => (p[a + k] + p[b + k] + p[c + k]) / 3)
          // The strip that closes the seam at the gates lies 3 cm below the lawn.
          if (Math.abs(z + 52) < 0.01 && y < 1770 && y > 1670) continue
          const size =
            ((p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1])) / 2
          // Every piece shows its face to the sky.
          assert(size < 0.01 && Number.isFinite(size), material + ' ters ' + [x, y])
          area -= size
          worst = Math.max(worst, Math.abs(land(x, y) - z))
        }
      }
  assert(worst < 0.5, 'yükseklik farkı ' + worst)
  assert.deepEqual([...names].sort(), ['Avlu yolu', 'Beton yol', 'Çakıl', 'Çayır'].sort())
  // The pieces neither overlap nor leave a hole, only our own garden is cut out.
  const wide = ([a, b]) => b - a,
    whole = wide(AREA.x) * wide(AREA.y) - wide(WALLS.x) * wide(WALLS.y)
  assert(Math.abs(area / whole - 1) < 1e-6, 'zemin alanı ' + area / whole)
})
test('Ev işaretlenen tepede düz çimde durur, köyde hiçbir şey bahçemize girmez', () => {
  for (let x = LAWN.x[0]; x <= LAWN.x[1]; x += 100)
    for (let y = LAWN.y[0]; y <= LAWN.y[1]; y += 100)
      assert(Math.abs(land(x, y) + 49) < (fromWalls(x, y) < 400 ? 0.01 : 100), [x, y].join())
  for (const { at, half = [0, 0], name, type } of [...houses, ...things, ...poles])
    assert(fromHome(...at) > Math.hypot(...half), (name ?? type ?? 'direk') + ' bahçemizde ' + at)
  for (const { at, r, kind } of [...forest, ...planted])
    assert(fromHome(...at) > 300 + r, kind + ' bahçemizde ' + at)
  // The village lies lower, the slope behind it rises above our roof.
  assert(
    land(...mosque.at) < -11000 && land(-60000, 0) > 1000,
    [land(...mosque.at), land(-60000, 0)].join(),
  )
})
test('Arka bahçeden dağ manzarası açıktır', () => {
  const eye = [492, -1465, -49 + 153]
  for (const { at, h, kind } of [...forest, ...planted]) {
    const [dx, dy] = [at[0] - eye[0], eye[1] - at[1]],
      far = Math.hypot(dx, dy)
    if (dy < 0 || Math.abs(Math.atan2(dx, dy)) > 0.4 || far > 60000) continue
    const up = (land(...at) + h - eye[2]) / far
    assert(up < 0.035, kind + ' manzarada ' + [...at, (up * 57.3).toFixed(1) + '°'])
  }
})
// The concrete before the houses of the photos.
const yard = (road) => OPEN.some(({ line }) => line === roads[road].line)
test('Evler, ağaçlar, direkler ve eşyalar yolların dışındadır', () => {
  const near = (x, y) => piecesNear(x, y, 700),
    // The paved yard reaches up to the walls around it, the roads do not.
    clear = (x, y, skip = () => false) =>
      near(x, y).reduce((d, p) => (skip(p.road) ? d : Math.min(d, onPiece(p, x, y)[0] - p.half)), 700)
  assert(
    OPEN.every(({ line }) => roads.some((road) => road.line === line)),
    'avlu yollarda yok',
  )
  for (const { at, a, half, type } of houses)
    for (let u = -4; u <= 4; u++)
      for (let v = -4; v <= 4; v++) {
        const [x, y] = turned(at, a, (half[0] * u) / 4, (half[1] * v) / 4)
        assert(clear(x, y, yard) > 5, type + ' yolda ' + [at, x, y, clear(x, y, yard)])
      }
  for (const { at, r, kind } of [...forest, ...planted])
    assert(onRoad(...at) > Math.min(r, 230), kind + ' yolda ' + [at, onRoad(...at), r])
  for (const { at } of poles) assert(clear(...at) > 20, 'direk yolda ' + at)
  // Houses and sheds may lean on each other, but none stands inside another one.
  houses.forEach((h, k) => {
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const at = turned(h.at, h.a, h.half[0] * u, h.half[1] * v)
        houses.forEach((o, n) => {
          if (n === k) return
          const [p, q] = into(o.at, o.a, ...at)
          assert(
            Math.min(o.half[0] - Math.abs(p), o.half[1] - Math.abs(q)) < 120,
            'iç içe evler ' + [h.at, o.at],
          )
        })
      }
  })
  for (const { at, r, kind } of [...forest, ...planted])
    assert(
      fromHouses(...at) > Math.min(r, 200) && fromThings(...at) > Math.min(r, 200),
      kind + ' evin veya arabanın içinde ' + at,
    )
})
test('Bahçe kapısından çıkıp yollardan köyün her durağına yürünür', () => {
  // Squares of 1.2 m on the roads and right around the stops, joined where one can step across.
  const SIZE = 120,
    village = stops.filter(([, floor]) => floor === 4),
    near = (x, y) => village.some(([, , a, b]) => Math.hypot(a - x, b - y) < 900),
    key = (i, j) => i * 8192 + j,
    seen = new Map([[key(2, 19), land(240, 2280)]]),
    queue = [[2, 19]]
  let most = 0
  while (queue.length) {
    const [i, j] = queue.pop(),
      z = seen.get(key(i, j))
    for (const [a, b] of [
      [i + 1, j],
      [i - 1, j],
      [i, j + 1],
      [i, j - 1],
    ]) {
      const [x, y] = [a * SIZE, b * SIZE]
      if (seen.has(key(a, b)) || (onRoad(x, y, 200) > 0 && !near(x, y))) continue
      const h = meadow(x, y)
      if (h === NONE) continue
      seen.set(key(a, b), h)
      queue.push([a, b])
      if (onRoad(x, y, 200) < 0) most = Math.max(most, Math.abs(h - z) / SIZE)
    }
  }
  assert(most < 1, 'yolda en dik adım ' + most)
  for (const [name, , x, y] of village)
    assert(seen.has(key(Math.round(x / SIZE), Math.round(y / SIZE))), name + ' durağına yol yok')
  let [all, reached] = [0, 0]
  for (const { line, kind } of roads)
    for (const [x, y] of line) {
      if (kind === 'taş') continue
      all++
      if (
        [0, 1, -1].some((a) =>
          [0, 1, -1].some((b) => seen.has(key(Math.round(x / SIZE) + a, Math.round(y / SIZE) + b))),
        )
      )
        reached++
    }
  // The rest are other roads at the edge of the land, they meet ours only beyond it.
  assert(reached / all > 0.6, 'ulaşılan yol ' + reached / all)
})
test('Yolların ortasında yürüyen hiçbir yerde takılmaz', () => {
  let steep = 0
  for (const [road, { line, kind }] of roads.entries()) {
    if (kind === 'taş') continue
    let last
    for (let k = 1; k < line.length; k++) {
      const [a, b] = [line[k - 1], line[k]],
        n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60))
      for (let t = 0; t <= n; t++) {
        const [x, y] = [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n]
        if (beyond(x, y) > 0) continue
        const h = meadow(x, y)
        // Cars are parked and sand is heaped up in the yards.
        if (h === NONE && yard(road) && fromThings(x, y) < 30) continue
        // The white van stands on the drive to the brick house, tests/vadi.test.mjs walks past it.
        const van = things.find(({ name }) => name === 'panelvan uzun')
        if (h === NONE && outsideBox(van.at, van.a, van.half, x, y) < 30) continue
        assert(h !== NONE, kind + ' yolda engel ' + [x, y].map(Math.round))
        if (last && kind === 'beton' && Math.hypot(x - last[0], y - last[1]) > 20)
          steep = Math.max(steep, Math.abs(h - last[2]) / Math.hypot(x - last[0], y - last[1]))
        last = [x, y, h]
      }
    }
  }
  assert(steep < 0.5, 'en dik beton yol ' + steep)
  // One of them with real steps: from our gate down our own drive.
  const p = out(271, 1900)
  for (const [x, y] of [
    [271, 2260],
    [-1500, 2260],
  ]) {
    p.slide(x - p.x, y - p.y)
    assert(Math.hypot(p.x - x, p.y - y) < 0.5, 'araç yolu ' + [x, y, p.x, p.y])
  }
  for (const [x, y] of roads
    .find(({ line }) => line.some(([a, b]) => a === -3900 && b === 2430))
    .line.toReversed()) {
    if (x > -1500) continue
    p.slide(x - p.x, y - p.y)
    assert(Math.hypot(p.x - x, p.y - y) < 0.5, 'araç yolu ' + [x, y, p.x, p.y])
  }
  assert(p.z < -200, 'yamaçtan inilmedi ' + p.z)
})
test('Duvarın, evlerin, ağaçların ve eşyaların içine girilmez, köyün ucunda durulur', () => {
  const near = (x, y, what) => {
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      for (let far = 60; far < 1500; far += 30) {
        if (meadow(x - dx * far, y - dy * far) === NONE) continue
        const p = out(x - dx * far, y - dy * far)
        p.slide(dx * far, dy * far)
        assert(Math.hypot(p.x - x, p.y - y) > 20, what + ' içine girildi ' + [x, y])
        break
      }
  }
  for (const { at, type } of houses) near(...at, type)
  for (const { at, name } of things) near(...at, name)
  for (const { at } of poles) near(...at, 'direk')
  for (const { at, kind } of [
    ...planted.filter((_, k) => k % 6 === 0),
    ...forest.filter((_, k) => k % 400 === 0),
  ])
    near(...at, kind)
  // Back to our wall from all four sides.
  for (const [x, y, dx, dy] of [
    [0, 2400, 0, -1],
    [500, -2300, 0, 1],
    [-2000, 0, 1, 0],
    [2400, 0, -1, 0],
  ]) {
    // The gate is open ground, src/gates.ts closes it.
    const p = out(x === 0 ? 1200 : x, y)
    p.slide(dx * 2000, dy * 2000)
    assert(fromWalls(p.x, p.y) > 30 && fromWalls(p.x, p.y) < 36, 'duvar ' + [p.x, p.y])
  }
  // At the end of the measured land one stops and does not fall.
  let ends = 0
  for (let y = AREA.y[0] + 9000; y < AREA.y[1] - 9000; y += 7000)
    for (const [x, way] of [
      [AREA.x[0] + 6100, -1],
      [AREA.x[1] - 6100, 1],
    ]) {
      if (meadow(x, y) === NONE) continue
      const p = out(x, y)
      p.slide(way * 500, 0)
      assert(beyond(p.x, p.y) <= 0 && meadow(p.x, p.y) !== NONE, 'uçtan çıkıldı ' + [p.x, p.y])
      ends++
    }
  assert(ends > 20, 'denenen uç ' + ends)
})
// The points of a car, a stack of wood or a row of hives where src/koy-esya.ts sets it down.
const sample = (name) => nodes.find((n) => n.name === 'Eşya | ' + name)?.parts
const placed = (thing) => {
  const matrix = stand(thing),
    at = new Vector3()
  return [...sample(looks(thing)[0]).values()].flatMap(({ p }) =>
    Array.from({ length: p.length / 3 }, (_, k) => {
      at.set(p[k * 3] / 100, p[k * 3 + 2] / 100, p[k * 3 + 1] / 100).applyMatrix4(matrix)
      return [at.x * 100 + 470, at.z * 100 + 425, at.y * 100]
    }),
  )
}
test('Evler ve eşyalar modelde göründüğü yerde durdurur', () => {
  const hits = new Map(),
    seen = new Set()
  const look = (name, x, y, z) => {
    const high = z - land(x, y)
    // Lower than this one steps over it, higher one walks below it.
    if (high < 56 || high > 165) return
    const key = [Math.round(x / 6), Math.round(y / 6)].join()
    if (seen.has(key)) return
    seen.add(key)
    if (meadow(x, y) !== NONE) hits.set(name, [...(hits.get(name) ?? []), [x, y, high].map(Math.round)])
  }
  for (const { name, parts } of nodes) {
    if (!/^Aktaş \| (Evler \d+$|Eşyalar|Direkler)/.test(name)) continue
    for (const [material, { p }] of parts) {
      // Leaves and twigs that hang over the path give way.
      if (/Yaprak|Kabuk/.test(material)) continue
      for (let k = 0; k < p.length; k += 3) look(name, p[k], p[k + 1], p[k + 2])
    }
  }
  for (const thing of things)
    if (loose(thing.name)) for (const p of placed(thing)) look(thing.name, ...p)
  assert.deepEqual(
    [...hits].map(([name, at]) => [name, at.length, at.slice(0, 3)]),
    [],
  )
  assert(seen.size > 5000, 'bakılan nokta ' + seen.size)
})
test('Arabalar yolun kenarında dört tekerleğiyle durur, her parçası ışığa döner', () => {
  const cars = things.filter(({ name }) => /otomobil|kamyonet|panelvan|traktör/.test(name))
  assert(cars.length > 20, 'araç sayısı ' + cars.length)
  for (const thing of cars) {
    const up = new Vector3().setFromMatrixColumn(stand(thing), 1)
    assert(up.y > 0.85, thing.name + ' devrik ' + up.y)
    const [name] = looks(thing),
      parts = sample(name)
    assert(parts, name + ' modelde yok')
    // The ground lies below all four wheels, neither far away nor above their axles.
    for (const [u, v] of [
      [-60, -110],
      [60, -110],
      [-60, 135],
      [60, 135],
    ]) {
      const at = new Vector3(u / 100, 0, v / 100).applyMatrix4(stand(thing)),
        gap = at.y * 100 - land(at.x * 100 + 470, at.z * 100 + 425)
      assert(Math.abs(gap) < 24, [name, 'tekerleği', gap.toFixed(1), thing.at].join(' '))
    }
  }
  for (const name of ['şahin', 'toros', 'kamyonet', 'panelvan uzun', 'panelvan kısa', 'traktör']) {
    const parts = sample(name),
      paint = parts.get('Köy parçası')
    assert(parts.has('Köy boyası') || name === 'traktör', name + ' boyasız')
    for (const { p, n } of [paint, parts.get('Köy boyası')].filter(Boolean)) {
      assert.equal(n.length, p.length)
      for (let k = 0; k < n.length; k += 3)
        assert(Math.abs(Math.hypot(n[k], n[k + 1], n[k + 2]) - 1) < 1e-3, name + ' yönsüz nokta')
    }
    // Nothing reaches below the road or out of the box that keeps visitors away.
    const { half } = cars.find((thing) => looks(thing)[0] === name)
    for (const { p } of parts.values())
      for (let k = 0; k < p.length; k += 3)
        assert(
          Math.abs(p[k]) < half[0] + 8 && Math.abs(p[k + 1]) < half[1] + 8 && p[k + 2] > -6,
          name + ' taşıyor ' + p.slice(k, k + 3),
        )
  }
})
test('Plakalar soldan sağa okunur, mavi şerit okuyanın solundadır', () => {
  for (const name of ['şahin', 'toros', 'kamyonet', 'panelvan uzun', 'panelvan kısa', 'traktör']) {
    const { p, c } = sample(name).get('Köy parçası'),
      ends = new Set()
    for (let k = 0; k < p.length / 3; k++) {
      const [r, , b] = [0, 1, 2].map((q) => c[k * 4 + q])
      if (b < 60 || b < 12 * r) continue
      // Whoever stands before the car looks back at it, whoever stands behind it looks along with it.
      ends.add(Math.sign(p[k * 3 + 1]))
      assert(p[k * 3] * p[k * 3 + 1] < 0, name + ' plakası ters')
    }
    assert.equal(ends.size, name === 'traktör' ? 1 : 2, name + ' plaka sayısı')
  }
})
test('Çeşme, banklar, arabalar ve odunlar ne duvara ne birbirine girer', () => {
  for (const { name, at, a, half } of things) {
    const others = things.filter(
      (t) => t.at !== at && Math.hypot(t.at[0] - at[0], t.at[1] - at[1]) < 900,
    )
    for (let q = 0; q < 40; q++) {
      const w = (q / 40) * 2 * Math.PI,
        far = Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w))),
        place = turned(at, a, (half[0] * Math.cos(w)) / far, (half[1] * Math.sin(w)) / far)
      assert(fromHouses(...place) > 0, name + ' duvarda ' + place.map(Math.round))
      for (const other of others) {
        const [u, v] = into(other.at, other.a, ...place)
        // The pieces of one long wall or rail meet at their ends, the tea house has two wings.
        if (
          [name, other.name].every((n) => /duvar|bariyer|korkulu/.test(n)) &&
          Math.abs(u) > other.half[0] - 60
        )
          continue
        if ([name, other.name].every((n) => /^alım (köşesi|kanadı)/.test(n))) continue
        // The pavilion stands on the corner of its terrace.
        if ([name, other.name].every((n) => /^(çardak|teras duvarı)$/.test(n))) continue
        assert(
          Math.abs(u) > other.half[0] || Math.abs(v) > other.half[1],
          [name, 'ile', other.name, 'iç içe', place.map(Math.round)].join(' '),
        )
      }
    }
  }
})
test('Evlerin pencereleri duvara gömülüdür, uzaktan görünüşleri hafiftir', () => {
  const quarters = nodes.filter(({ name }) => /^Aktaş \| Evler \d+$/.test(name)),
    count = (parts) => [...parts.values()].reduce((sum, { i }) => sum + i.length / 3, 0)
  let panes = 0
  for (const { name, parts } of quarters) {
    const plain = nodes.find((n) => n.name === name + ' uzaktan').parts
    assert(count(plain) < count(parts) / 4, name + ' uzaktan ' + count(plain))
    // Few materials, so few calls for all the quarters on the far slopes.
    assert(plain.size <= 4, name + ' uzaktan ' + [...plain.keys()])
    panes += (parts.get('Köy camı')?.i.length ?? 0) / 6
  }
  assert(panes > 3000, 'cam sayısı ' + panes)
  // Whoever stands before a window sees the pane and no wall in front of it.
  const WALL = ['Köy sıvası', 'Köy tuğlası', 'Kuru taş', 'Köy taşı', 'Köy tahtası'],
    wide = 200
  let covered = 0,
    looked = 0
  for (const { parts } of quarters) {
    const glass = parts.get('Köy camı'),
      near = new Map(),
      corners = (part, t) =>
        [0, 1, 2].map((q) => new Vector3(...part.p.slice(part.i[t + q] * 3, part.i[t + q] * 3 + 3)))
    if (!glass) continue
    // The walls by squares of 2 m, so that each pane meets only those around it.
    for (const part of WALL.map((name) => parts.get(name)).filter(Boolean))
      for (let t = 0; t < part.i.length; t += 3) {
        const wall = corners(part, t),
          [[x0, x1], [y0, y1]] = ['x', 'y'].map((k) => {
            const all = wall.map((q) => q[k])
            return [Math.min(...all) - 50, Math.max(...all) + 50].map((v) => Math.floor(v / wide))
          })
        for (let x = x0; x <= x1; x++)
          for (let y = y0; y <= y1; y++) {
            if (!near.has(x + ' ' + y)) near.set(x + ' ' + y, [])
            near.get(x + ' ' + y).push(wall)
          }
      }
    for (let t = 0; t < glass.i.length; t += 6) {
      const [a, b, c] = corners(glass, t),
        mid = a.clone().add(b).add(c).divideScalar(3),
        n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(),
        [front] = [40, -40]
          .map((s) => mid.clone().addScaledVector(n, s))
          .sort((p, q) => fromHouses(q.x, q.y) - fromHouses(p.x, p.y))
      // The houses stand where the real ones do, two of them wall to wall.
      if (Math.abs(n.z) > 0.2 || fromHouses(front.x, front.y) < 15) continue
      looked++
      const around = near.get(Math.floor(mid.x / wide) + ' ' + Math.floor(mid.y / wide)) ?? []
      if (around.some((w) => crosses(mid, front, w))) covered++
    }
  }
  assert(looked > 3000 && covered === 0, [covered, 'örtülü cam', looked].join(' '))
})
// Does the way from p to q pass through a triangle?
function crosses(p, q, [a, b, c]) {
  const d = q.clone().sub(p),
    [e, f] = [b.clone().sub(a), c.clone().sub(a)],
    h = d.clone().cross(f),
    k = e.dot(h)
  if (Math.abs(k) < 1e-9) return false
  const s = p.clone().sub(a),
    u = s.dot(h) / k,
    r = s.cross(e),
    v = d.dot(r) / k,
    t = f.dot(r) / k
  return u >= 0 && v >= 0 && u + v <= 1 && t > 0.01 && t < 1
}
test('Köyün ışığı bütün malzemelere bağlanır', () => {
  // src/koy-isik.ts writes into the shaders of three.js. A new version could move the marks it needs.
  const root = new Object3D(),
    names = ['Köy sıvası', 'Köy kiremidi', 'Köy camı', 'Köy boyası', 'Köy parçası', 'Beton yol'],
    pictures = ['Kir', 'Orman tabanı'],
    map = new Texture()
  for (const name of [...names, ...pictures])
    root.add(new Mesh(undefined, Object.assign(new MeshBasicMaterial({ map }), { name })))
  gleam(root, map, 4)
  const keys = new Set()
  for (const { material } of root.children) {
    if (pictures.includes(material.name)) continue
    const shader = { ...ShaderLib.basic, uniforms: {} }
    material.onBeforeCompile(shader)
    const road = material.name === 'Beton yol',
      glass = !/sıva|kiremi/.test(material.name)
    assert(shader.uniforms[glass ? 'uSky' : 'uDirt'].value === map, material.name)
    assert(
      shader.fragmentShader.includes(
        road ? 'texture2D(uLitter' : glass ? 'reflect(look,n)' : 'uDirt,vMapUv',
      ),
      material.name,
    )
    assert(!shader.fragmentShader.includes('#include <color_fragment>'), material.name)
    if (glass) assert(shader.vertexShader.includes('vRay=(modelMatrix'), material.name)
    keys.add(material.customProgramCacheKey())
  }
  assert.equal(keys.size, names.length)
})
test('Köyün yapıları, durakları ve yer adları yerindedir', () => {
  const kinds = {}
  for (const { type } of houses) kinds[type] = (kinds[type] ?? 0) + 1
  assert.deepEqual(kinds, { ev: 157, ek: 30, cami: 1, indra: 4 })
  assert.deepEqual(
    things.filter(({ name }) => name === 'tabela').map(({ text }) => text[1]),
    ['SOĞUKSU MEVKİİ', 'ÇİÇEKÖREN MEVKİİ', 'İNCE MEVKİİ'],
  )
  assert.equal(room(271, 2300, -49)[1], 'İnce mevkii')
  assert.equal(storey(room(271, 2300, -49)), 'Aktaş köyü · ')
  assert.equal(storey(room(271, 1400, 0)), 'Bahçe · ')
  assert.equal(quarter(...mosque.at.map((v, k) => v + [-530, -1410][k])), 'Cami avlusu')
  for (const [name, floor, x, y, z] of stops) {
    if (floor !== 4) continue
    assert(Math.abs(land(x, y) - z) < 1.5 && space(x, y) > 40, name + ' ' + land(x, y))
  }
  // Our house shows from the tea garden: neither hill nor tree stands in between.
  const [, , x, y] = stops.find(([name]) => name === 'Çay bahçesi'),
    eye = land(x, y) + 153
  for (let t = 0.02; t < 0.97; t += 0.005) {
    const [px, py] = [x + (500 - x) * t, y + (400 - y) * t]
    assert(eye + (800 - eye) * t > land(px, py), 'evi kapatan tepe ' + [px, py])
  }
})
test('Bitkiler ekrandaki yerlerine sığar', () => {
  assert(forest.length > 80000 && forest.length < 110000, 'orman ' + forest.length)
  // src/bitki.ts keeps room for 220 whole trees of one kind within 46 m.
  const squares = new Map()
  for (const { at } of [...forest, ...planted]) {
    const key = at.map((v) => Math.floor(v / 4600)).join()
    squares.set(key, (squares.get(key) ?? 0) + 1)
  }
  let most = 0
  for (const key of squares.keys()) {
    const [i, j] = key.split(',').map(Number)
    let sum = 0
    for (let a = 0; a < 2; a++)
      for (let b = 0; b < 2; b++) sum += squares.get([i + a, j + b].join()) ?? 0
    most = Math.max(most, sum)
  }
  assert(most < 220, 'bir arada ' + most)
  // Tea grows on open land, not on roads, in houses or on our lawn.
  let bushes = 0
  for (let x = AREA.x[0]; x < AREA.x[1]; x += 900)
    for (let y = AREA.y[0]; y < AREA.y[1]; y += 900) {
      if (tea(x, y) <= 0) continue
      bushes++
      // Along the road through İnce it stands as a hedge right beside the concrete.
      const [road, house, thing] = garden(x, y) ? [48, 110, 75] : [100, 400, 80]
      assert(onRoad(x, y) > road && fromHouses(x, y) > house && fromHome(x, y) > 500, 'çay ' + [x, y])
      assert(fromThings(x, y) > thing, 'eşyanın içinde çay ' + [x, y])
    }
  assert(bushes > 8000, 'çaylık ' + bushes)
  assert(blocks.length > 1000)
})
