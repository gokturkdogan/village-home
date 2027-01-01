import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { open } from '../scripts/ev-glb.mjs'
import { COATS } from '../scripts/avlu-araba-sekil.mjs'
import { LENGTH } from '../scripts/avlu-araba.mjs'
import { AXLES, WHEEL, body } from '../scripts/avlu-araba-govde.mjs'
import { BEAM, CAR, LINES, ROOM, RUN } from '../src/parlak.ts'

const { nodes } = open(readFileSync('assets/Dag-Evi-2.glb')),
  car = nodes.find((n) => n.name === CAR),
  goods = nodes.find((n) => n.name === 'Garaj düzeni')
// Smallest and largest value along one axis, of the points that `keep` lets through.
const span = (p, k, keep = () => true) => {
  let [a, b] = [Infinity, -Infinity]
  for (let i = 0; i < p.length; i += 3) {
    if (!keep([p[i], p[i + 1], p[i + 2]])) continue
    a = Math.min(a, p[i + k])
    b = Math.max(b, p[i + k])
  }
  return [a, b]
}

test('Araba gerçek ölçüsünde, eski yerinde ve burnu yola dönük durur', () => {
  const { p } = car.parts.get('Renk'),
    [y0, y1] = span(p, 1),
    [x0, x1] = span(p, 0, ([, , z]) => z < 30)
  // Fins and plates stand out by a finger at most.
  assert(y1 > 811 && y1 < 814 && y1 - y0 > LENGTH && y1 - y0 < LENGTH + 4, [y0, y1].join())
  // Without the mirrors, around its middle at -482.
  assert(x1 - x0 > 177 && x1 - x0 < 183 && Math.abs((x0 + x1) / 2 + 482) < 1, [x0, x1].join())
  // The roof, measured on the surface the body is cut from.
  let top = 60
  while (body(254, 0, top) < 0) top += 0.1
  assert(Math.abs(top - 142) < 0.5, 'tavan ' + top)
  assert.equal(Math.round(AXLES[1] - AXLES[0]), 267)
  // All four tyres touch the floor, and nothing goes through it.
  const low = span(p, 2)[0]
  assert(Math.abs(low + 44) < 0.1, 'zeminin altında ' + low)
  for (const u of AXLES)
    for (const side of [-1, 1]) {
      const at = span(
        p,
        2,
        ([x, y]) => Math.abs(y - (811 - u)) < WHEEL && (x + 482) * side > 62 && (x + 482) * side < 95,
      )
      assert(at[0] - low < 0.1, 'havada tekerlek ' + [u, side, at[0], low])
    }
})

test('Arabanın her noktası bir yöne bakar ve bilinen bir kaplama taşır', () => {
  const known = new Set(COATS.map(([mirror, rough]) => [mirror, rough].map(Math.fround).join()))
  for (const [material, { p, n, t }] of car.parts) {
    assert(n, material + ' yönsüz')
    for (let i = 0; i < p.length; i += 3) {
      const l = Math.hypot(n[i], n[i + 1], n[i + 2])
      assert(Math.abs(l - 1) < 0.01, material + ' yön boyu ' + l)
    }
    for (let i = 0; i < t.length; i += 2)
      assert(known.has(t[i] + ',' + t[i + 1]), material + ' kaplama ' + [t[i], t[i + 1]])
  }
  // Nothing else pays for normals, only the paint and chrome of the cars in the village.
  for (const o of nodes)
    for (const [material, part] of o.parts)
      if (part.n)
        assert(o === car || /^Eşya \| .* Köy (boyası|parçası)$/.test(o.name + ' ' + material), o.name)
})

test('Yansımaların oda ve floresan ölçüsü modeldeki garajla aynı', () => {
  // Plan centimetres to metres in the scene.
  const x = (v) => (v - 470) / 100,
    z = (v) => (v - 425) / 100,
    near = (a, b, why) => assert(Math.abs(a - b) < 0.03, why + ' ' + [a, b])
  const [low, high] = ROOM
  near(low[0], x(-697), 'sol duvar')
  near(high[0], x(-108), 'sağ duvar')
  near(low[2], z(175), 'arka duvar')
  near(high[2], z(938), 'ön duvar')
  near(low[1], -0.44, 'zemin')
  near(high[1], 2.84, 'tavan')
  // The diffusers of the lights are the brightest thing below the ceiling.
  const { p, c } = goods.parts.get('Renk') ?? {},
    lit = []
  for (let i = 0; i < p.length / 3; i++)
    if (p[i * 3 + 2] > 255 && p[i * 3 + 2] < 263 && c[i * 4] > 230 && c[i * 4 + 2] > 240)
      lit.push([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])
  assert(lit.length > 50, 'floresan bulunamadı ' + lit.length)
  for (const line of LINES) {
    const own = lit.filter((q) => Math.abs(x(q[0]) - line) < 0.05)
    assert(own.length > 10, 'floresan yok ' + line)
    const [from, to] = span(own.flat(), 1)
    near(z(from), RUN[0], 'çizginin arkası')
    near(z(to), RUN[1], 'çizginin önü')
    near(span(own.flat(), 2)[0] / 100, BEAM, 'çizginin yüksekliği')
  }
  assert(lit.every((q) => LINES.some((line) => Math.abs(x(q[0]) - line) < 0.05)))
})
