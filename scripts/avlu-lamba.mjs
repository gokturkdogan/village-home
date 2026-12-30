// Amber lamps built into the garden wall: lanterns on the pillars and flush lamps in the stone.
// They only look lit. Nothing around them is brightened yet.
import { mix, paint } from './avlu-sekil.mjs'

const METAL = paint(54, 48, 43),
  CORE = paint(255, 226, 160),
  EDGE = paint(248, 156, 52)

// Glass from corner `a`, along `u` and `v`. It glows from its middle and ignores daylight.
function glass(s, a, u, v, wide, high) {
  const at = (i, j) => a.map((n, k) => n + (u[k] * i) / wide + (v[k] * j) / high)
  for (let i = 0; i < wide; i++)
    for (let j = 0; j < high; j++) {
      const cells = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ]
      const tints = cells.map(([p, q]) => {
        const far = Math.min(1, Math.hypot((2 * p) / wide - 1, (2 * q) / high - 1) / 1.25)
        return mix(CORE, EDGE, far ** 1.4).map(Math.round)
      })
      let k = 0
      s.face(
        'Renk',
        cells.map(([p, q]) => at(p, q)),
        () => [0, 0],
        () => tints[k++],
      )
    }
}

// A four-sided lantern on a pillar cap at height `z`.
export function lantern(s, [x, y], z, size) {
  const span = (a, b) => [a * size, b * size]
  const box = (px, py, pz) =>
    s.box(
      'Renk',
      span(...px).map((v) => x + v),
      span(...py).map((v) => y + v),
      span(...pz).map((v) => z + v),
      METAL,
    )
  box([-9, 9], [-9, 9], [0, 2])
  box([-7.6, 7.6], [-7.6, 7.6], [2, 4])
  const r = 6.4 * size,
    [low, tall] = [z + 4 * size, 21 * size]
  for (const [cx, cy, ux, uy] of [
    [-1, -1, 1, 0],
    [1, -1, 0, 1],
    [1, 1, -1, 0],
    [-1, 1, 0, -1],
  ])
    glass(s, [x + cx * r, y + cy * r, low], [2 * r * ux, 2 * r * uy, 0], [0, 0, tall], 4, 5)
  for (const a of [-1, 1]) {
    for (const b of [-1, 1])
      box([a * 6.8 - 0.9, a * 6.8 + 0.9], [b * 6.8 - 0.9, b * 6.8 + 0.9], [4, 25])
    // One slim cross on every side.
    box([-0.4, 0.4], [a * 6.7 - 0.4, a * 6.7 + 0.4], [4, 25])
    box([a * 6.7 - 0.4, a * 6.7 + 0.4], [-0.4, 0.4], [4, 25])
    box([-6.8, 6.8], [a * 6.7 - 0.4, a * 6.7 + 0.4], [17.6, 18.4])
    box([a * 6.7 - 0.4, a * 6.7 + 0.4], [-6.8, 6.8], [17.6, 18.4])
  }
  box([-10, 10], [-10, 10], [25, 26.4])
  const ring = (half, h) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => [x + a * half * size, y + b * half * size, z + h * size])
  const [eave, neck] = [ring(10, 26.4), ring(2.4, 33)]
  for (let k = 0; k < 4; k++) {
    const m = (k + 1) % 4
    s.flat('Renk', [eave[k], eave[m], neck[m], neck[k]], METAL, { inside: [x, y, z + 26 * size] })
  }
  box([-2.4, 2.4], [-2.4, 2.4], [33, 34])
  s.lathe(
    'Renk',
    [x, y],
    [
      [0.9, 34],
      [1.9, 35.4],
      [1.9, 36.4],
      [0, 38],
    ].map(([q, h]) => [q * size, z + h * size]),
    { tint: METAL, around: 10 },
  )
}

// A lamp set into the stone face of the wall, under its cap. `way` is the side it faces.
export function wallLamp(s, axis, along, line, way) {
  const at = (u, d, z) => {
    const out = line + way * (11 + d)
    return axis === 'x' ? [along + u, out, z] : [out, along + u, z]
  }
  const bar = ([u0, u1], deep, [z0, z1]) => {
    const [a, b] = [at(u0, -1, z0), at(u1, deep, z1)],
      sides = [0, 1].map((k) => [Math.min(a[k], b[k]), Math.max(a[k], b[k])])
    s.box('Renk', ...sides, [z0, z1], METAL)
  }
  glass(
    s,
    at(-17, 0.6, -24),
    at(17, 0.6, -24).map((v, k) => v - at(-17, 0.6, -24)[k]),
    [0, 0, 16],
    8,
    4,
  )
  bar([-19.5, 19.5], 2.4, [-26, -23.4])
  bar([-19.5, 19.5], 2.4, [-9, -6.6])
  for (const u of [-18.2, 18.2]) bar([u - 1.3, u + 1.3], 2.4, [-23.4, -9])
  for (const u of [-5.8, 5.8]) bar([u - 0.6, u + 0.6], 1.6, [-23.4, -9])
  // A small sloping hood keeps the rain off.
  const [a, b, c, d] = [at(-21, 0, -3), at(21, 0, -3), at(21, 3.6, -6), at(-21, 3.6, -6)]
  s.flat('Renk', [a, b, c, d], METAL, { inside: at(0, 0, -20) })
  bar([-21, 21], 3.6, [-6.8, -6])
}
