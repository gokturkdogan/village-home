// The two pickups: made again from the given files they are the same bytes, closed they are the same
// cars, and how they drive fits their wheels and doors.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { open } from '../scripts/araba-glb.mjs'
import { CARS, build } from '../scripts/kamyonet.mjs'
import { WIDE } from '../src/araba.ts'
import { ISUZU, L200 } from '../src/araclar.ts'
import { count, laid, read, size } from './arac-oku.mjs'

for (const [id, kind] of Object.entries({ isuzu: ISUZU, l200: L200 })) {
  const { source, sha256, target, root } = CARS[id],
    given = readFileSync(source),
    ours = readFileSync(target),
    car = read(ours),
    after = laid(car, 'Full'),
    whole = open(given),
    before = laid({ json: whole.json, meshes: whole.meshes }, root),
    // The given car has its own middle.
    spot = (name) => whole.json.nodes.find((n) => n.name === name).translation[2],
    middle = (spot('Steer_FL') + spot('Wheel_RL')) / 2

  test(kind.name + ' verilen modelden üretilir, verilen dosya değişmeden durur', async () => {
    assert.equal(createHash('sha256').update(given).digest('hex'), sha256)
    const { bytes } = await build(id, given)
    assert(bytes.equals(ours), 'npm run kamyonet başka bayt üretiyor')
  })
  test(kind.name + ' kapıları kapalıyken verilen modelin aynısıdır', () => {
    for (const k of [0, 1, 2]) {
      const [was, is] = [size(before, k), size(after, k)]
      was.forEach((v, j) => {
        const want = v - (k === 2 ? middle : 0)
        assert(Math.abs(want - is[j]) < 2e-3, ['xyz'[k], want, is[j]].join(' '))
      })
    }
    assert.deepEqual(
      car.json.materials.map((m) => m.name),
      whole.json.materials.map((m) => m.name),
    )
    // Its points too. Only where the doors are cut out may some be missing.
    const grid = new Set(),
      cell = (m, v, dx = 0, dy = 0, dz = 0) =>
        m + [v[0] * 500 + dx, v[1] * 500 + dy, v[2] * 500 + dz].map(Math.floor).join()
    for (const { material, points } of after) for (const v of points) grid.add(cell(material, v))
    const [from, to] = [
      Math.min(...kind.doors.map((d) => d.hinge[1] - d.long)) - 0.2,
      Math.max(...kind.doors.map((d) => d.hinge[1])) + 0.25,
    ]
    let all = 0,
      lost = 0
    for (const { material, points } of before)
      for (let k = 0; k < points.length; k += 5) {
        all++
        const [x, y, z] = points[k],
          v = [x, y, z - middle]
        let found = false
        for (let n = 0; n < 8 && !found; n++)
          found = grid.has(
            cell(material, v, n & 1 ? 0.5 : -0.5, n & 2 ? 0.5 : -0.5, n & 4 ? 0.5 : -0.5),
          )
        if (found) continue
        lost++
        assert(
          Math.abs(x) > 0.45 && y > 0.2 && v[2] > from && v[2] < to,
          material + ' kapılardan uzakta değişmiş ' + v.map((n) => n.toFixed(3)),
        )
      }
    assert(lost < all * 0.03, `${lost} / ${all} nokta yok`)
  })
  test(kind.name + ' sürüş ölçüleri tekerlekleri, kapıları ve çatısıyla aynı', () => {
    const at = (name) => car.json.nodes.find((n) => n.name === name).translation
    for (const [name, side, ahead] of [
      ['Steer_FL', 1, 1],
      ['Steer_FR', -1, 1],
      ['Wheel_RL', 1, -1],
      ['Wheel_RR', -1, -1],
    ]) {
      const [x, y, z] = at(name)
      assert(Math.abs(x - (side * kind.track) / 2) < 0.005, name + ' iz ' + x)
      assert(Math.abs(y - kind.radius) < 0.005, name + ' yarıçap ' + y)
      assert(Math.abs(z - (ahead * kind.wheelbase) / 2) < 0.005, name + ' dingil ' + z)
    }
    assert(Math.abs(size(after, 1)[1] * 100 - kind.height) < 2, 'yükseklik ' + size(after, 1)[1])
    for (const { node, hinge, long, side, eye } of kind.doors) {
      const [x, , z] = at(node)
      assert(Math.abs(x - hinge[0]) < 1e-3 && Math.abs(z - hinge[1]) < 1e-3, [node, x, z].join(' '))
      const own = after.filter((q) => q.name === node),
        [back] = size(own, 2)
      assert(Math.abs(hinge[1] - back - long) < 0.1, node + ' boyu ' + (hinge[1] - back))
      assert(
        size(own, 0).every((v) => v * side > 0.4),
        node + ' öbür yana taşıyor',
      )
      // Whoever sits there has the door beside them and the roof above.
      assert(eye[0] * side > 0.3 && eye[2] < hinge[1] && eye[2] > back - 0.35, node + ' koltuğu ' + eye)
      assert(eye[1] * 100 < kind.height - 30, node + ' göz yüksekliği')
    }
    // The line used for collisions runs around the body, only the mirrors stand out.
    const body = after.filter((q) => !/Door_F/.test(q.name)),
      [low, high] = size(body, 2),
      [sides, aheads] = [0, 1].map((k) => kind.outline.map((o) => o[k]))
    assert(Math.abs(Math.max(...aheads) - high) < 0.06, 'burun ' + high)
    assert(Math.abs(Math.min(...aheads) - low) < 0.06, 'kuyruk ' + low)
    assert(Math.abs(Math.max(...sides) - size(body, 0)[1]) < 0.06, 'yan ' + size(body, 0))
    assert(Math.abs(kind.ends[0] - high) < 0.06 && Math.abs(kind.ends[1] - low) < 0.06, 'uçlar')
    const { half, middle: mid, side } = kind.box
    assert(Math.abs(mid + half - high) < 0.06 && Math.abs(mid - half - low) < 0.06, 'kutu')
    assert(Math.abs(side - Math.max(...sides)) < 0.02, 'kutunun eni')
  })
  test(kind.name + ' açık kapıları dışarı döner ve içeri yol açar', () => {
    const wide = laid(car, 'Full', WIDE)
    for (const { node, side, hinge, long } of kind.doors) {
      const own = wide.filter((q) => q.name === node),
        reach = Math.max(...size(own, 0).map((v) => v * side))
      assert(reach > 1.4 && reach < 2.1, node + ' ucu ' + reach)
      for (const { points } of own)
        for (const [x, y, z] of points)
          assert(
            x * side > 0.6 || z > hinge[1] - 0.35 * long,
            [node, 'kapı boşluğunda', x.toFixed(2), y.toFixed(2), z.toFixed(2)].join(' '),
          )
    }
  })
  test(kind.name + ' sade hâlleri aynı yerde ve aynı boydadır', () => {
    const full = count(after)
    for (const [name, off, part] of [
      ['Mid', 0.01, 5],
      ['Far', 0.06, 35],
    ]) {
      const plain = laid(car, name)
      for (const k of [0, 1, 2])
        size(plain, k).forEach((v, j) =>
          assert(
            Math.abs(v - size(after, k)[j]) < off,
            [name, 'xyz'[k], v, size(after, k)[j]].join(' '),
          ),
        )
      assert(count(plain) < full / part, name + ' ' + count(plain) + ' / ' + full)
    }
  })
}
