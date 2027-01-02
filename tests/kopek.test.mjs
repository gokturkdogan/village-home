// The chihuahua as it is made: again from the given file it is the same bytes, it has the size of a
// real one and the colours of the photo, its skin hangs on its bones and its paws stand where they
// were put.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Object3D } from 'three'
import { SOURCE, TARGET, build } from '../scripts/kopek.mjs'
import { KENNEL } from '../src/kopek-akil.ts'
import { Body, calm } from '../src/kopek-beden.ts'
import { BONES, lay } from '../src/kopek-kemik.ts'

const given = readFileSync(SOURCE.file),
  ours = readFileSync(TARGET),
  long = ours.readUInt32LE(12),
  json = JSON.parse(ours.toString('utf8', 20, 20 + long)),
  // Places in the axes of the dog at rest, centimetres: to its left, up from the ground, ahead.
  parts = Object.fromEntries(
    json.nodes
      .filter(({ mesh }) => mesh !== undefined)
      .map(({ name, mesh, skin, translation, scale }) => {
        const [{ attributes: a, indices }] = json.meshes[mesh].primitives,
          start = (k) => {
            const { bufferView, byteOffset = 0 } = json.accessors[k]
            return 28 + long + (json.bufferViews[bufferView].byteOffset ?? 0) + byteOffset
          },
          step = json.bufferViews[json.accessors[a.POSITION].bufferView].byteStride
        let size = scale?.[0],
          mid = translation
        if (skin !== undefined) {
          // The bones carry the scale of the 16 bit places. Any of them gives it back.
          const at = start(json.skins[skin].inverseBindMatrices)
          size = ours.readFloatLE(at)
          mid = lay(BONES[0].at).map((v, k) => v + ours.readFloatLE(at + 48 + k * 4))
        }
        const points = Array.from({ length: json.accessors[a.POSITION].count }, (_, v) => {
          const at = start(a.POSITION) + v * step,
            [x, up, z] = [0, 1, 2].map(
              (k) => ((ours.readInt16LE(at + k * 2) / 32767) * size + mid[k]) * 100,
            ),
            c = [0, 1, 2, 3].map((k) => ours.readUInt16LE(at + 8 + k * 2) / 65535)
          return {
            at: [-x, up, -z],
            colour: c
              .slice(0, 3)
              .map((v) => 255 * (v < 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)),
            open: c[3],
            bones: skin === undefined ? [] : [...ours.subarray(at + 20, at + 24)],
            weights: skin === undefined ? [] : [...ours.subarray(at + 24, at + 28)],
          }
        })
        return [name, { points, triangles: json.accessors[indices].count / 3 }]
      }),
  ),
  dog = parts['Köpek'],
  size = ({ points }, k) => {
    const all = points.map(({ at }) => at[k])
    return [all.reduce((a, b) => Math.min(a, b)), all.reduce((a, b) => Math.max(a, b))]
  },
  bones = () => {
    const made = BONES.map(({ name }) => Object.assign(new Object3D(), { name }))
    BONES.forEach(({ at, parent }, k) => {
      const up = BONES.findIndex(({ name }) => name === parent),
        own = lay(at),
        from = up < 0 ? [0, 0, 0] : lay(BONES[up].at)
      made[k].position.set(...own.map((v, a) => v - from[a]))
      made[up]?.add(made[k])
    })
    return made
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
test('Köpek gerçek bir şivava boyundadır ve dört patisi yere değer', () => {
  const [wide, up, ahead] = [0, 1, 2].map((k) => size(dog, k))
  assert(Math.abs(wide[1] - wide[0] - 19.2) < 0.3, 'en ' + wide)
  assert(up[1] > 32 && up[1] < 34, 'boy ' + up)
  assert(ahead[1] - ahead[0] > 51 && ahead[1] - ahead[0] < 53, 'uzunluk ' + ahead)
  for (const left of [true, false])
    for (const front of [true, false]) {
      const paw = dog.points.filter(({ at: [x, , z] }) => x > 0 === left && z > 0 === front),
        low = Math.min(...paw.map(({ at }) => at[1]))
      assert(Math.abs(low) < 0.5, 'pati ' + [left, front, low])
    }
  const far = parts['Köpek uzaktan']
  assert(dog.triangles <= 100000 && far.triangles <= 7000)
  for (const k of [0, 1, 2])
    size(far, k).forEach((v, e) => assert(Math.abs(v - size(dog, k)[e]) < 0.6, 'uzak hâli başka boyda'))
})
test('Derinin her noktası kemiklere bağlıdır, iki yan birbirine karışmaz', () => {
  const side = BONES.map(({ name }) =>
    /^(kürek|kol|önkol|ön-pati|but|baldır|tarak|arka-pati)-sol/.test(name)
      ? 1
      : /^(kürek|kol|önkol|ön-pati|but|baldır|tarak|arka-pati)-sağ/.test(name)
        ? -1
        : 0,
  )
  for (const name of ['Köpek', 'Köpek uzaktan'])
    for (const { at, bones, weights } of parts[name].points) {
      assert.equal(
        weights.reduce((a, b) => a + b),
        255,
        'ağırlık ' + at,
      )
      bones.forEach((b, k) => {
        if (!weights[k]) return
        assert(b < BONES.length, 'kemik ' + b)
        // A paw never pulls at the other leg.
        if (side[b] && Math.abs(at[0]) > 2 && at[1] < 12)
          assert(side[b] * at[0] > 0 || weights[k] < 40, 'karşı bacak ' + at + ' ' + BONES[b].name)
      })
    }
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
  assert(chest[0] > 215 && chest[2] / chest[0] > 0.82 && back[2] / back[0] < 0.72, 'göğüs ' + chest)
  close('burun', nose, [134, 94, 90], 30)
  assert(ear[0] - ear[1] > 25, 'kulak ' + ear)
  // The eyes are the darkest of all, with a light in each.
  for (const s of [1, -1]) {
    const eye = dog.points.filter(
      ({ at: [x, up, z] }) => Math.hypot(x - s * 3.23, up - 25.8, z - 21.9) < 1.5,
    )
    assert(eye.filter(({ colour }) => Math.max(...colour) < 60).length > 40, 'göz bebeği')
    assert(
      eye.some(({ colour }) => Math.min(...colour) > 200),
      'gözün ışığı ' + Math.max(...eye.map(({ colour }) => Math.min(...colour))),
    )
  }
  // The shadow lies flat below it, darkest in the middle and gone at its edge.
  const { points } = parts['Köpek gölgesi'],
    [low, high] = size({ points }, 0)
  assert(points.every(({ at }) => at[1] > 0 && at[1] < 1))
  const dark = Math.max(...points.map(({ open }) => open))
  assert(dark > 0.3 && dark < 0.8, 'gölge ' + dark)
  for (const { at, open } of points)
    if (at[0] < low + 1e-3 || at[0] > high - 1e-3) assert(open < 0.01, 'gölge kenarda kesiliyor')
})
test('Köpeğin yeri kulübesinin yanıdır, hiçbir şeyin içinde durmaz', () => {
  const [sin, cos] = [Math.sin(KENNEL.yaw), Math.cos(KENNEL.yaw)]
  for (const {
    at: [left, , ahead],
  } of dog.points) {
    const [x, y] = [KENNEL.x + ahead * sin - left * cos, KENNEL.y - ahead * cos - left * sin]
    assert(!(x > 1778 && x < 1906 && y < 1503), 'kulübeye giriyor ' + [x, y])
    assert(Math.hypot(x - 1732, y - 1486) > 12, 'topa basıyor ' + [x, y])
    assert(x < 1912 && y < 1690, 'duvara giriyor ' + [x, y])
  }
  assert(Math.hypot(KENNEL.x - 1842, KENNEL.y - 1445) < 150, 'kulübeden uzak')
})
test('Yürürken ve koşarken yere basan pati kaymaz, bacaklar yere yetişir', () => {
  for (const [name, speed] of [
    ['yürüyüş', 0.5],
    ['tırıs', 1.6],
    ['koşu', 4.2],
  ]) {
    const body = new Body(bones()),
      wish = calm(),
      dt = 1 / 60,
      held = body.paws.map(() => undefined)
    let z = 0,
      stood = 0,
      taps = 0
    body.place(0, 0, 0, 0)
    for (let n = 0; n < 240; n++) {
      z -= speed * dt
      body.update(dt, { x: 0, z, yaw: 0, vx: 0, vz: -speed, turn: 0 }, wish, () => 0)
      taps += body.steps.splice(0).length
      if (n < 60) continue
      for (let k = 0; k < 4; k++) {
        const { x, z: back, high } = body.hand(k),
          at = [x, back + z]
        assert(high > -0.02 && high < 0.14, `${name} pati ${k} yüksekliği ${high}`)
        if (high < 0.004) {
          stood++
          if (held[k]) {
            const slid = Math.hypot(at[0] - held[k][0], at[1] - held[k][1])
            assert(slid < 0.03, `${name} pati ${k} ${(slid * 100).toFixed(1)} cm kayıyor`)
          }
          held[k] ??= at
        } else held[k] = undefined
      }
    }
    assert(stood > 20, name + ' hiç basmıyor ' + stood)
    assert(taps >= 4, name + ' adım sesi yok')
  }
})
