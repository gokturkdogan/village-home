// The chihuahua: made again from the given file it is the same bytes, it has the size of a real one and
// the colours of the photo, stands on the lawn beside its house, and nobody walks through it.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AHEAD, ORIGIN, PLACE, SOURCE, TARGET, build } from '../scripts/kopek.mjs'
import { blocks, patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'

const given = readFileSync(SOURCE.file),
  ours = readFileSync(TARGET),
  long = ours.readUInt32LE(12),
  json = JSON.parse(ours.toString('utf8', 20, 20 + long)),
  // Places in the axes of the dog, centimetres: to its left, up from the lawn, ahead. Screen colours.
  parts = Object.fromEntries(
    json.nodes.map(({ name, mesh, translation: t, scale: s }) => {
      const [{ attributes: a, indices }] = json.meshes[mesh].primitives,
        { byteOffset: from, byteStride: step } =
          json.bufferViews[json.accessors[a.POSITION].bufferView],
        points = Array.from({ length: json.accessors[a.POSITION].count }, (_, v) => {
          const at = 28 + long + from + v * step,
            [x, up, y] = [0, 1, 2].map(
              (k) => ((ours.readInt16LE(at + k * 2) / 32767) * s[k] + t[k] - ORIGIN[k]) * 100,
            ),
            c = [0, 1, 2, 3].map((k) => ours.readUInt16LE(at + 8 + k * 2) / 65535)
          return {
            at: [x * AHEAD[1] - y * AHEAD[0], up + ORIGIN[1] * 100 + 49, x * AHEAD[0] + y * AHEAD[1]],
            plan: [PLACE[0] + x, PLACE[1] + y],
            colour: c
              .slice(0, 3)
              .map((v) => 255 * (v < 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)),
            alpha: c[3],
          }
        })
      return [name, { points, triangles: json.accessors[indices].count / 3 }]
    }),
  ),
  dog = parts['Köpek'],
  size = ({ points }, k) => {
    const all = points.map(({ at }) => at[k])
    return [all.reduce((a, b) => Math.min(a, b)), all.reduce((a, b) => Math.max(a, b))]
  }

test('Köpek verilen modelden üretilir, verilen dosya değişmeden durur', async () => {
  assert.equal(createHash('sha256').update(given).digest('hex'), SOURCE.sha256)
  const { bytes } = await build(given)
  assert(bytes.equals(ours), 'npm run kopek başka bayt üretiyor')
})
test('Modelin yapanı ve lisansı oyunda yazar', () => {
  const { author, license, source } = JSON.parse(
      given.toString('utf8', 20, 20 + given.readUInt32LE(12)),
    ).asset.extras,
    page = readFileSync('index.html', 'utf8')
  assert(page.includes(author.split(' ')[0]) && page.includes(source))
  assert(license.startsWith('CC-BY-NC-4.0') && page.includes('licenses/by-nc/4.0/'))
})
test('Köpek gerçek bir şivava boyundadır ve çimin üstünde durur', () => {
  const [wide, up, ahead] = [0, 1, 2].map((k) => size(dog, k))
  assert(Math.abs(wide[1] - wide[0] - 19.2) < 0.3, 'en ' + wide)
  assert(up[1] > 32 && up[1] < 34, 'boy ' + up)
  assert(ahead[1] - ahead[0] > 51 && ahead[1] - ahead[0] < 53, 'uzunluk ' + ahead)
  // All four paws reach the grass, and none of them sinks into it.
  for (const left of [true, false])
    for (const front of [true, false]) {
      const paw = dog.points.filter(({ at: [x, , z] }) => x > 0 === left && z > 0 === front),
        low = Math.min(...paw.map(({ at }) => at[1]))
      assert(low > -0.5 && low < 0.3, 'pati ' + [left, front, low])
    }
  const far = parts['Köpek uzaktan']
  assert(dog.triangles <= 100000 && far.triangles <= 6000)
  for (const k of [0, 1, 2])
    size(far, k).forEach((v, e) => assert(Math.abs(v - size(dog, k)[e]) < 0.5, 'uzak hâli başka boyda'))
  // The shadow lies flat on the lawn, darkest below the dog and gone at its edge.
  const { points } = parts['Köpek gölgesi']
  assert(points.every(({ at }) => at[1] > 0.3 && at[1] < 1))
  assert(Math.max(...points.map(({ alpha }) => alpha)) > 0.4)
  const [low, high] = size({ points: points.map(({ plan }) => ({ at: plan })) }, 0)
  for (const { plan, alpha } of points)
    if (plan[0] < low + 0.1 || plan[0] > high - 0.1) assert(alpha < 0.01, 'gölge kenarda kesiliyor')
})
test('Köpeğin renkleri fotoğraftakiler gibidir', () => {
  const mean = (name, where) => {
      const some = dog.points.filter(({ at }) => where(...at))
      assert(some.length > 40, name + ' ' + some.length)
      return [0, 1, 2].map((k) => some.reduce((s, { colour }) => s + colour[k], 0) / some.length)
    },
    close = (name, is, want, by) =>
      assert(
        is.every((v, k) => Math.abs(v - want[k]) < by),
        name + ' ' + is.map(Math.round) + ' / ' + want,
      ),
    back = mean('sırt', (x, up, z) => up > 21 && z > -14 && z < 2),
    chest = mean('göğüs', (x, up, z) => Math.abs(x) < 2.5 && up > 13 && up < 18 && z > 12 && z < 16),
    nose = mean('burun', (x, up, z) => Math.abs(x) < 1 && up > 24.6 && up < 25.3 && z > 25.4),
    ear = mean('kulak', (x, up, z) => x > 6.5 && up > 29 && up < 32 && z > 11.6)
  // Sunlit fawn on the photo lies between (220, 180, 135) on the side and (241, 216, 176) on the back.
  close('sırt', back, [225, 188, 145], 22)
  // The chest is white against it, the nose brown and not black, the ears are pink inside.
  // The chest lies in the shade of the head, so only its tint can be compared.
  assert(chest[0] > 150 && chest[2] / chest[0] > 0.82 && back[2] / back[0] < 0.72, 'göğüs ' + chest)
  close('burun', nose, [134, 94, 90], 30)
  assert(ear[0] - ear[1] > 25, 'kulak ' + ear)
  // The eyes are the darkest of all, with a light in each.
  for (const s of [1, -1]) {
    const eye = dog.points.filter(
      ({ at: [x, up, z] }) => Math.hypot(x - s * 3.23, up - 25.8, z - 21.9) < 1.3,
    )
    assert(eye.filter(({ colour }) => Math.max(...colour) < 60).length > 40, 'göz bebeği')
    assert(
      eye.some(({ colour }) => Math.min(...colour) > 200),
      'gözün ışığı',
    )
  }
})
test('Köpek kulübesinin yanındadır, içinden geçilmez, çevresinde dolaşılır', () => {
  // The walls and the stone of the house, the ball and the trees beside it.
  for (const {
    plan: [x, y],
  } of dog.points) {
    assert(!(x > 1778 && x < 1906 && y < 1503), 'kulübeye giriyor ' + [x, y])
    assert(Math.hypot(x - 1732, y - 1486) > 12, 'topa basıyor ' + [x, y])
    assert(x < 1912 && y < 1690, 'duvara giriyor ' + [x, y])
  }
  assert(Math.hypot(PLACE[0] - 1842, PLACE[1] - 1445) < 150, 'kulübeden uzak')
  const buf = readFileSync('assets/walk.bin'),
    grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
    { r } = blocks.find(({ name }) => name === 'Köpek')
  for (const [x, y] of [
    [PLACE[0] - 90, PLACE[1]],
    [PLACE[0] + 90, PLACE[1]],
    [PLACE[0], PLACE[1] + 90],
    [PLACE[0] - 60, PLACE[1] + 70],
  ]) {
    const p = new Walk(grid)
    p.spawn(x, y, -49)
    assert(Math.hypot(p.x - x, p.y - y) < 1, 'yanında durulmuyor ' + [x, y, p.x, p.y])
    for (let k = 0; k < 100; k++) p.slide((PLACE[0] - x) / 60, (PLACE[1] - y) / 60)
    const off = Math.min(...dog.points.map(({ plan }) => Math.hypot(plan[0] - p.x, plan[1] - p.y)))
    assert(off > 12, 'içinden geçiliyor ' + [x, y, off])
    assert(Math.hypot(p.x - x, p.y - y) > 5, 'yanına gelinmiyor ' + [x, y])
  }
  // From the lawn past the dog to the corner behind it, and back.
  const p = new Walk(grid),
    way = [
      [1725, 1470],
      [1724, 1575],
      [PLACE[0], PLACE[1] + r + 30],
      [PLACE[0] + 90, PLACE[1] + 20],
    ]
  p.spawn(...way[0], -49)
  for (const [x, y] of [...way.slice(1), ...way.slice(0, 3).reverse()]) {
    p.slide(x - p.x, y - p.y)
    assert(Math.hypot(x - p.x, y - p.y) < 1, 'çevresinde dolaşılmıyor ' + [x, y, p.x, p.y])
  }
})
