// Parts of the mosque, letters on signs and the tables on its yard. Frames and sizes as in
// scripts/koy-ev.mjs.
import { paint } from './avlu-sekil.mjs'
import { write } from './avlu-kati.mjs'
import { HONEY } from './koy-ev.mjs'
import { WHITE, dye, shade } from './koy-sekil.mjs'

// Letters on a flat sign. `at(x, y)` is the place of a point of the text.
export function letters(k, text, size, stroke, tint, at) {
  write(
    {
      part: (name) => k.shape.part(name),
      point: (part, [x, y]) => k.point(part, at(x, y), [0, 0], tint),
    },
    text,
    size,
    stroke,
    tint,
  )
}
// A tall window with a round head.
export function arched(k, side, mid, low, wide, high, lit) {
  const top = low + high - wide / 2,
    arc = (r, o, w = top) =>
      Array.from({ length: 11 }, (_, n) => {
        const q = Math.PI - (n / 10) * Math.PI
        return side.at(mid + r * Math.cos(q), w + r * Math.sin(q), o)
      }),
    [a, b] = [wide / 2, wide / 2 + 11],
    // Points of the pane with their place in the picture of the room.
    pane = [side.at(mid - a, low, 1.5), ...arc(a, 1.5), side.at(mid + a, low, 1.5)].map((p, n) => [
      p,
      n === 0 ? 0 : n === 12 ? 1 : 0.5 - 0.5 * Math.cos(((n - 1) / 10) * Math.PI),
      (p[2] - low) / high,
    ])
  k.glass(pane, 7, lit)
  // The stone frame stands out from the wall.
  const [inner, outer] = [arc(a, 7), arc(b, 7)],
    wall = arc(b, 0),
    glass = arc(a, 1.5),
    stone = dye('Köy sıvası', paint(206, 198, 184))
  for (let n = 1; n < inner.length; n++) {
    k.face('Köy sıvası', [inner[n - 1], outer[n - 1], outer[n], inner[n]], stone, { out: side.n })
    k.face('Köy sıvası', [outer[n - 1], wall[n - 1], wall[n], outer[n]], stone, { out: [0, 0, 1] })
    k.face('Köy sıvası', [inner[n - 1], glass[n - 1], glass[n], inner[n]], stone, {
      out: [0, 0, -1],
      dim: 2.4,
    })
  }
  for (const [s0, s1] of [
    [mid - b, mid - a],
    [mid + a, mid + b],
  ])
    k.slat(side, [s0, s1], [low, top], [0, 7], stone, 'Köy sıvası')
  k.slat(side, [mid - b - 4, mid + b + 4], [low - 9, low], [0, 11], stone, 'Köy sıvası')
  k.slat(side, [mid - 1.8, mid + 1.8], [low, top + a], [1.5, 4], shade(WHITE, 0.8), 'Renk')
  for (const w of [low + (top - low) * 0.36, low + (top - low) * 0.72, top])
    k.slat(side, [mid - a, mid + a], [w - 1.8, w + 1.8], [1.5, 3.6], shade(WHITE, 0.8), 'Renk')
}
const GOLD = paint(214, 170, 74)
export const finial = (k, u, v, w, size = 1) => {
  k.turn(
    'Renk',
    [u, v, w],
    [
      [3 * size, 0],
      [2 * size, 18 * size],
      [7 * size, 24 * size],
      [2 * size, 31 * size],
      [5 * size, 36 * size],
      [1.6 * size, 42 * size],
      [1.2 * size, 54 * size],
    ],
    GOLD,
    { around: 8 },
  )
  // The crescent.
  const ring = Array.from(
      { length: 13 },
      (_, n) => -0.75 * Math.PI + (n / 12) * 1.5 * Math.PI + Math.PI * 1.5,
    ),
    at = (q, r, up) => [u + r * Math.cos(q) * size, v, w + (65 + up + r * Math.sin(q)) * size]
  for (let n = 1; n < ring.length; n++) {
    const [a, b] = [ring[n - 1], ring[n]]
    k.face('Renk', [at(a, 12, 0), at(b, 12, 0), at(b, 9.4, 1.8), at(a, 9.4, 1.8)], GOLD, {
      out: [0, 1, 0],
    })
  }
}

// A small square table with four stools and tea on it.
export function table(k, [u, v, w], size = 1) {
  const wood = shade(HONEY, 0.95),
    s = (n) => n * size
  k.box('Meşe', [u - s(38), u + s(38)], [v - s(38), v + s(38)], [w + s(70), w + s(74)], wood, {
    grain: 'u',
  })
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      k.box(
        'Meşe',
        [u + a * s(31) - 2.4, u + a * s(31) + 2.4],
        [v + b * s(31) - 2.4, v + b * s(31) + 2.4],
        [w, w + s(70)],
        shade(wood, 0.8),
        { skip: 'ef' },
      )
  for (const [a, b] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const [x, y] = [u + a * s(66), v + b * s(66)]
    k.box(
      'Meşe',
      [x - s(17), x + s(17)],
      [y - s(17), y + s(17)],
      [w + s(41), w + s(45)],
      shade(wood, 1.12),
      { grain: 'v' },
    )
    for (const p of [-1, 1])
      for (const q of [-1, 1])
        k.box(
          'Meşe',
          [x + p * s(14) - 1.8, x + p * s(14) + 1.8],
          [y + q * s(14) - 1.8, y + q * s(14) + 1.8],
          [w, w + s(41)],
          shade(wood, 0.8),
          { skip: 'ef' },
        )
  }
  for (const [a, b] of [
    [14, 16],
    [-17, -10],
  ]) {
    k.turn(
      'Renk',
      [u + s(a), v + s(b), w + s(74)],
      [
        [6.5, 0],
        [6.8, 1],
        [3, 1.4],
        [2.4, 4],
        [3.2, 8.6],
        [0, 8],
      ],
      (q) => (q < 3 ? WHITE : paint(170, 58, 22)),
      { around: 9 },
    )
  }
}
