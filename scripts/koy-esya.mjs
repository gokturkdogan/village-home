// Smaller things of the village: fountain, tables, benches, cars, the tractor, hay, beehives, poles
// with wires and lamps, garden fences and fields. Their places stand in src/koy.ts.
import { land } from '../src/cevre.ts'
import { turned } from '../src/koy.ts'
import { STONE, mix, paint } from './avlu-sekil.mjs'
import { CELLS } from './koy-doku.mjs'
import { AGED, CHESTNUT, HONEY, pot } from './koy-ev.mjs'
import { DARK, GLASS, IRON, LIT, WHITE, Yapi, clamp, plus, shade, stain } from './koy-sekil.mjs'
import { letters, table } from './koy-yapi.mjs'

// The same tools, but every point keeps its height above the slope below it.
export class Yamac extends Yapi {
  world([u, v, w]) {
    const x = this.at[0] + u * this.cos - v * this.sin,
      y = this.at[1] + u * this.sin + v * this.cos
    return [x, y, land(x, y) + w]
  }
}
const RUBBER = paint(38, 38, 40),
  SILVER = paint(196, 198, 202),
  RED = paint(196, 40, 32)

function fountain(k) {
  const stone = shade(STONE, 1.16)
  k.box('Kaba taş', [-150, 150], [-95, -45], [-40, 190], stone, { skip: 'e' })
  k.box('Sıva', [-160, 160], [-102, -38], [190, 204], paint(206, 198, 184))
  k.face(
    'Kaba taş',
    [
      [-150, -45, 204],
      [150, -45, 204],
      [0, -45, 262],
    ],
    stone,
    { out: [0, 1, 0] },
  )
  k.face(
    'Kaba taş',
    [
      [-150, -95, 204],
      [150, -95, 204],
      [0, -95, 262],
    ],
    stone,
    { out: [0, -1, 0] },
  )
  for (const s of [-1, 1])
    k.patches(
      'Kiremit',
      [
        [s * 172, -110, 198],
        [s * 172, -30, 198],
        [0, -30, 272],
        [0, -110, 272],
      ],
      paint(188, 92, 62),
      { out: [s, 0, 1], grain: [0, 1, 0] },
    )
  // A niche with the tap, and the trough below it.
  const front = k.side([-150, -45], [150, -45], [0, 1])
  k.slat(front, [92, 208], [62, 150], [0, 4], paint(222, 214, 200), 'Sıva')
  k.slat(front, [102, 198], [70, 142], [4, 6], paint(176, 206, 214), 'Sıva')
  k.bar([0, -39, 108], [0, -14, 108], 3, SILVER, 'Renk')
  k.bar([0, -16, 108], [0, -14, 96], 2.4, SILVER, 'Renk')
  k.face(
    'Renk',
    [
      [-2, -14, 95],
      [2, -14, 95],
      [2.6, -8, 44],
      [-2.6, -8, 44],
    ],
    paint(214, 232, 240),
    { out: [0, 1, 0] },
  )
  k.box('Kaba taş', [-120, 120], [-45, 40], [-30, 12], shade(stone, 0.9), { skip: 'e' })
  for (const [u, v] of [
    [
      [-120, 120],
      [28, 40],
    ],
    [
      [-120, 120],
      [-45, -36],
    ],
    [
      [-120, -108],
      [-36, 28],
    ],
    [
      [108, 120],
      [-36, 28],
    ],
  ])
    k.box('Kaba taş', u, v, [12, 52], stone, { skip: 'e' })
  k.face(
    'Renk',
    [
      [-108, -36, 43],
      [108, -36, 43],
      [108, 28, 43],
      [-108, 28, 43],
    ],
    (p) => mix(paint(96, 134, 150), paint(188, 210, 224), clamp((p[1] + 36) / 64, 0, 1)),
    { out: [0, 0, 1] },
  )
  k.box('Kaba taş', [-150, 150], [40, 95], [-30, 5], shade(stone, 0.86), { skip: 'e' })
  pot(k, [-134, 66, 5], undefined, 1.1)
  pot(k, [134, 66, 5], paint(200, 190, 255), 1.1)
}
function bench(k) {
  const wood = HONEY
  for (const u of [-74, 74]) {
    k.box('Renk', [u - 3, u + 3], [-20, 22], [38, 42], IRON)
    for (const v of [-18, 18])
      k.box('Renk', [u - 3, u + 3], [v - 2.5, v + 2.5], [-10, 40], IRON, { skip: 'e' })
    k.bar([u, -20, 40], [u, -30, 88], 2.6, IRON, 'Renk')
  }
  for (const v of [-14, -1, 12])
    k.box('Meşe', [-92, 92], [v - 5.6, v + 5.6], [42, 46], wood, { grain: 'u' })
  for (const w of [58, 76])
    k.box('Meşe', [-92, 92], [-27 - (w - 58) * 0.2, -24 - (w - 58) * 0.2], [w - 6, w + 6], wood, {
      grain: 'u',
    })
}

// A plain car: a body of rounded frames along its length, a cabin of glass with a painted roof.
function car(k, tint, { truck = false } = {}) {
  const long = truck ? 240 : 212,
    wide = truck ? 92 : 82,
    ring = (v, w, low, belt, top) =>
      [
        [w * 0.86, low],
        [w, low + 12],
        [w * 1.01, belt - 16],
        [w * 0.985, belt - 5],
        [w * 0.93, top],
      ].map(([u, z]) => [u, v, z]),
    lift = truck ? 12 : 0,
    frames = [
      ring(-long, wide * 0.93, 36 + lift, 80 + lift, 82 + lift),
      ring(-long + 9, wide * 0.985, 30 + lift, 88 + lift, 90 + lift),
      ring(-long + 60, wide, 27 + lift, 90 + lift, 93 + lift),
      ring(-20, wide, 27 + lift, 91 + lift, 94 + lift),
      ring(long * 0.36, wide, 27 + lift, 90 + lift, 93 + lift),
      ring(long * 0.7, wide * 0.985, 28 + lift, 86 + lift, 89 + lift),
      ring(long - 9, wide * 0.96, 30 + lift, 79 + lift, 82 + lift),
      ring(long, wide * 0.9, 38 + lift, 70 + lift, 73 + lift),
    ],
    gloss = (p) => shade(tint, p[2] > 70 + lift ? 1.12 : 0.92)
  for (const s of [-1, 1])
    for (let f = 1; f < frames.length; f++)
      for (let n = 1; n < 5; n++) {
        const quad = [frames[f - 1][n - 1], frames[f][n - 1], frames[f][n], frames[f - 1][n]].map(
          ([u, v, w]) => [u * s, v, w],
        )
        k.face('Renk', quad, gloss, { out: [s, 0, 0.4], fade: 40 })
      }
  const bed = truck ? -58 : -1e9
  for (let f = 1; f < frames.length; f++) {
    const [a, b] = [frames[f - 1][4], frames[f][4]]
    if (truck && b[1] <= 0) continue
    k.face('Renk', [a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]]], shade(tint, 1.1), {
      out: [0, 0, 1],
    })
  }
  for (const [f, way] of [
    [frames[0], -1],
    [frames.at(-1), 1],
  ])
    k.face('Renk', [...f, ...f.toReversed().map(([u, v, w]) => [-u, v, w])], gloss, {
      out: [0, way, 0],
      fade: 40,
    })
  // The cabin: glass all round, pillars, roof.
  const base = 93 + lift,
    roof = (truck ? 152 : 138) + lift,
    [r0, r1, f0, f1] = truck ? [-52, -44, 66, 28] : [-142, -98, 74, 24],
    [w0, w1] = [wide * 0.91, wide * 0.74],
    corner = (s, v, up) => [s * (up ? w1 : w0), v, up ? roof : base],
    dusk = (p) => (p[2] > base + 10 ? shade(GLASS[0], 0.6) : shade(GLASS[1], 0.7))
  for (const s of [-1, 1]) {
    k.face('Renk', [corner(s, r0, 0), corner(s, f0, 0), corner(s, f1, 1), corner(s, r1, 1)], dusk, {
      out: [s, 0, 0.3],
      glow: true,
    })
    k.bar(corner(s, r0, 0), corner(s, r1, 1), [4, 3], tint, 'Renk')
    k.bar(corner(s, f0, 0), corner(s, f1, 1), [3, 2.4], tint, 'Renk')
    k.bar(corner(s, r1, 1), corner(s, f1, 1), [2.6, 2.6], tint, 'Renk')
    if (!truck) k.bar([s * w0 * 1.005, -26, base], [s * w1 * 1.005, -30, roof], [3.4, 2], tint, 'Renk')
    // Mirror, handles, lamps.
    k.box(
      'Renk',
      [s > 0 ? wide - 4 : -wide - 13, s > 0 ? wide + 13 : -wide + 4],
      [f0 - 22, f0 - 14],
      [base + 2, base + 13],
      shade(tint, 0.9),
    )
    for (const v of truck ? [2] : [-6, -86])
      k.box(
        'Renk',
        [s * wide - 2.4, s * wide + 2.4],
        [v - 9, v + 5],
        [base - 19, base - 15],
        shade(SILVER, 0.7),
      )
    k.box(
      'Renk',
      [Math.min(s * 44, s * 70), Math.max(s * 44, s * 70)],
      [long - 5, long + 2.5],
      [54 + lift, 68 + lift],
      paint(240, 240, 226),
    )
    k.box(
      'Renk',
      [Math.min(s * 71, s * 76), Math.max(s * 71, s * 76)],
      [long - 6, long + 1.5],
      [54 + lift, 68 + lift],
      paint(232, 140, 50),
    )
    k.box(
      'Renk',
      [Math.min(s * 48, s * 74), Math.max(s * 48, s * 74)],
      [-long - 2.5, -long + 5],
      [58 + lift, 74 + lift],
      paint(176, 30, 26),
    )
  }
  k.face('Renk', [corner(-1, f0, 0), corner(1, f0, 0), corner(1, f1, 1), corner(-1, f1, 1)], dusk, {
    glow: true,
  })
  k.face('Renk', [corner(-1, r0, 0), corner(1, r0, 0), corner(1, r1, 1), corner(-1, r1, 1)], dusk, {
    glow: true,
  })
  k.box('Renk', [-w1 - 1, w1 + 1], [r1 - 2, f1 + 2], [roof - 1, roof + 4], shade(tint, 1.06), {
    skip: 'e',
  })
  if (truck) {
    // The open bed with its inner walls and a load of hay bales.
    const [b0, b1, floor] = [-long + 8, bed, base - 34]
    k.face(
      'Renk',
      [
        [-80, b0, floor],
        [80, b0, floor],
        [80, b1, floor],
        [-80, b1, floor],
      ],
      shade(tint, 0.6),
      { out: [0, 0, 1] },
    )
    for (const s of [-1, 1]) {
      k.box(
        'Renk',
        [s > 0 ? 80 : -88, s > 0 ? 88 : -80],
        [b0 - 4, b1],
        [floor, base + 3],
        shade(tint, 1.02),
      )
      for (const v of [-190, -110])
        k.box(
          'Çim',
          [s > 0 ? 3 : -76, s > 0 ? 76 : -3],
          [v - 36, v + 36],
          [floor, floor + 44],
          paint(255, 226, 130),
        )
    }
    k.box('Renk', [-80, 80], [b0 - 4, b0 + 4], [floor, base + 3], shade(tint, 1.02))
  }
  // Bumpers, grille, plates, wheels.
  for (const way of [-1, 1]) {
    k.box(
      'Renk',
      [-wide * 0.95, wide * 0.95],
      way > 0 ? [long - 6, long + 7] : [-long - 7, -long + 6],
      [36 + lift, 50 + lift],
      truck ? SILVER : paint(58, 58, 62),
    )
    k.box(
      'Renk',
      [-24, 24],
      way > 0 ? [long + 7, long + 8.5] : [-long - 8.5, -long - 7],
      [38 + lift, 48 + lift],
      paint(240, 240, 238),
    )
  }
  k.box('Renk', [-42, 42], [long - 3, long + 2], [54 + lift, 68 + lift], paint(34, 34, 38))
  for (const w of [57, 61, 65])
    k.box('Renk', [-42, 42], [long + 2, long + 3], [w + lift - 0.7, w + lift + 0.7], SILVER)
  const size = 31 + lift * 0.6
  for (const v of [-long * 0.63, long * 0.63])
    for (const s of [-1, 1]) {
      const u = s * (wide - 19)
      k.turn(
        'Renk',
        [u, v, size],
        [
          [size + 7, 0],
          [size + 7, 19.8],
          [0, 19.8],
        ],
        paint(20, 20, 22),
        { axis: [s, 0, 0], around: 18 },
      )
      k.turn(
        'Renk',
        [u, v, size],
        [
          [size, 0],
          [size, 18],
          [size - 3, 21.5],
          [size * 0.62, 21.8],
          [size * 0.6, 20.4],
          [size * 0.2, 21.4],
          [0, 22.4],
        ],
        (a) => (a < 3 ? RUBBER : SILVER),
        { axis: [s, 0, 0], around: 18 },
      )
    }
}
function tractor(k) {
  const dark = paint(48, 48, 52)
  // Engine under a red bonnet, the front is +v.
  k.box('Renk', [-34, 34], [20, 186], [88, 134], RED)
  k.box('Renk', [-30, 30], [26, 180], [134, 141], shade(RED, 1.1))
  k.box('Renk', [-28, 28], [186, 191], [92, 132], dark)
  for (let w = 96; w < 130; w += 7) k.box('Renk', [-26, 26], [191, 192.5], [w, w + 3], SILVER)
  for (const s of [-1, 1])
    k.box('Renk', [s * 24 - 6, s * 24 + 6], [191, 195], [116, 128], paint(250, 246, 220))
  k.box('Renk', [-20, 20], [-90, 180], [58, 90], dark)
  k.box('Renk', [-30, 30], [-110, 24], [66, 96], shade(dark, 1.2))
  k.turn(
    'Renk',
    [22, 120, 0],
    [
      [4, 138],
      [4, 176],
      [5.5, 178],
      [5.5, 208],
      [3, 210],
      [3, 224],
    ],
    shade(dark, 1.3),
    { around: 9 },
  )
  k.bar([0, 4, 100], [0, -14, 142], 2.4, dark, 'Renk')
  k.turn(
    'Renk',
    [0, -14, 143],
    [
      [21, -1.6],
      [23, 0],
      [21, 1.6],
    ],
    dark,
    { axis: [0, -0.4, 0.92], around: 16 },
  )
  // The seat and the bar over it.
  k.box('Renk', [-24, 24], [-88, -46], [104, 112], dark)
  k.box('Renk', [-24, 24], [-94, -86], [110, 146], dark)
  for (const s of [-1, 1]) {
    k.box('Renk', [s * 40 - 3, s * 40 + 3], [-112, -106], [92, 230], RED)
    // Mudguards over the big wheels.
    const at = (q, r, u) => [s * u, -72 + r * Math.cos(q), 74 + r * Math.sin(q)]
    for (let n = 0; n < 9; n++) {
      const [a, b] = [n, n + 1].map((v) => 0.25 + (v / 9) * 2.5)
      k.face('Renk', [at(a, 84, 44), at(b, 84, 44), at(b, 84, 84), at(a, 84, 84)], RED, {
        out: [0, Math.cos(a), Math.sin(a)],
      })
      k.face('Renk', [at(a, 84, 44), at(b, 84, 44), at(b, 50, 44), at(a, 50, 44)], shade(RED, 0.9), {
        out: [-s, 0, 0],
      })
    }
    for (const [v, r, u, w] of [
      [-72, 74, 46, 36],
      [140, 40, 44, 22],
    ]) {
      k.turn(
        'Renk',
        [s * u, v, r],
        [
          [r * 0.5, 0],
          [r * 0.94, 0],
          [r, 5],
          [r, w - 5],
          [r * 0.94, w],
          [r * 0.58, w],
          [r * 0.54, w - 8],
          [r * 0.2, w - 6],
          [0, w - 2],
        ],
        (a) => (a < 6 ? RUBBER : paint(236, 200, 70)),
        { axis: [s, 0, 0], around: 20 },
      )
      for (let n = 0; n < 20; n++) {
        const q = (n / 20) * 2 * Math.PI,
          p = (d, e) => [s * (u + e), v + (r + 1.6) * Math.cos(q + d), r + (r + 1.6) * Math.sin(q + d)]
        k.bar(p(0, 2), p(0.13, w - 2), [2.6, 2.2], RUBBER, 'Renk')
      }
    }
  }
  k.box('Renk', [-43, 43], [-112, -106], [224, 231], RED)
  k.box('Renk', [-48, 48], [134, 146], [36, 44], dark)
}
function hay(k, half) {
  // A stack around a pole, as it dries on the meadow.
  const r = half - 12,
    gold = paint(206, 172, 96)
  k.turn(
    'Çim',
    [0, 0, 0],
    [
      [r * 0.92, -20],
      [r, 40],
      [r * 0.95, 100],
      [r * 0.72, 170],
      [r * 0.4, 232],
      [8, 268],
    ],
    (a, b) => shade(paint(255, 232, 150), 0.86 + (0.24 * ((b * 5 + a * 3) % 4)) / 4),
    { around: 14 },
  )
  k.turn(
    'Meşe',
    [0, 0, 0],
    [
      [4, 250],
      [3, 316],
      [0, 318],
    ],
    AGED,
    { around: 7 },
  )
  for (let n = 0; n < 26; n++) {
    const q = k.rand() * 6.3,
      far = r * (0.9 + 0.12 * k.rand())
    k.tuft([far * Math.cos(q), far * Math.sin(q), -4], 62, 40, CELLS.ot, gold, 1)
  }
}
function hives(k) {
  const tints = [
    paint(92, 150, 196),
    paint(236, 196, 84),
    paint(230, 230, 222),
    paint(126, 172, 112),
    paint(212, 116, 92),
  ]
  for (let n = 0; n < 6; n++) {
    const u = -275 + n * 110,
      tint = tints[n % 5]
    for (const a of [-20, 20])
      k.box('Meşe', [u + a - 3, u + a + 3], [-22, 22], [-20, 18], AGED, { skip: 'ef' })
    k.box('Meşe', [u - 27, u + 27], [-25, 25], [18, 58], tint, { grain: 'u' })
    if (n % 2) k.box('Meşe', [u - 27, u + 27], [-25, 25], [59, 84], shade(tint, 0.92), { grain: 'u' })
    const top = n % 2 ? 84 : 58
    k.box('Renk', [u - 31, u + 31], [-30, 30], [top, top + 6], SILVER)
    k.box('Renk', [u - 12, u + 12], [25, 26.5], [22, 26], DARK)
    k.box('Meşe', [u - 15, u + 15], [25, 36], [18, 20.5], tint, { grain: 'u' })
  }
}
function logs(k) {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 23 - (r % 2); c++)
      k.turn(
        'Renk',
        [-182 + c * 16.4 + (r % 2) * 8, -46, 8 + r * 14],
        [
          [0, 0],
          [8, 0],
          [8, 92],
          [0, 92],
        ],
        (a) =>
          shade(
            a === 0 || a === 3 ? paint(214, 176, 124) : paint(116, 88, 64),
            0.8 + (0.4 * ((c * 7 + r * 5) % 10)) / 10,
          ),
        { axis: [0, 1, 0], around: 6 },
      )
  for (const u of [-194, 194])
    for (const v of [-40, 40])
      k.box('Meşe', [u - 5, u + 5], [v - 5, v + 5], [-20, 146], AGED, { skip: 'e' })
  k.patches(
    'Kiremit',
    [
      [-210, -62, 152],
      [210, -62, 152],
      [210, 62, 168],
      [-210, 62, 168],
    ],
    paint(168, 92, 68),
    { out: [0, 0, 1], grain: [1, 0, 0] },
  )
}
function sign(k) {
  for (const u of [-78, 78])
    k.box('Renk', [u - 3.5, u + 3.5], [-3.5, 3.5], [-30, 262], shade(SILVER, 0.7), { skip: 'e' })
  k.box('Renk', [-104, 104], [3.5, 7.5], [186, 262], WHITE)
  k.box('Renk', [-99, 99], [7.5, 8.5], [191, 257], paint(28, 74, 150))
  letters(k, 'DAĞ KÖYÜ', 25, 4.4, WHITE, (x, y) => [x, 9.4, 219 + y])
  letters(k, 'HOŞ GELDİNİZ', 11, 2, WHITE, (x, y) => [x, 9.4, 201 + y])
}
function barrier(k) {
  // Closes the road where the forest begins.
  k.box('Renk', [-322, -290], [-16, 16], [-30, 112], paint(214, 176, 60), { skip: 'e' })
  k.box('Renk', [-326, -286], [-18, 18], [112, 118], shade(IRON, 1.6))
  for (let n = 0; n < 10; n++)
    k.box('Renk', [-292 + n * 60, -232 + n * 60], [-4, 4], [92, 104], n % 2 ? WHITE : RED)
  k.box('Renk', [300, 318], [-7, 7], [-30, 92], shade(IRON, 1.6), { skip: 'e' })
  k.turn(
    'Renk',
    [6, 5, 98],
    [
      [20, 0],
      [20, 2],
      [0, 2.2],
    ],
    RED,
    { axis: [0, 1, 0], around: 20 },
  )
  k.box('Renk', [-6, 18], [7.2, 8.2], [95, 101], WHITE)
}

const MAKE = {
  çeşme: fountain,
  masa: (k) => table(k, [0, 0, 0]),
  bank: bench,
  traktör: tractor,
  otomobil: (k) => car(k, paint(232, 232, 228)),
  'otomobil kırmızı': (k) => car(k, paint(150, 34, 36)),
  kamyonet: (k) => car(k, paint(74, 116, 148), { truck: true }),
  'ot yığını': (k, thing) => hay(k, thing.half[0]),
  kovanlar: hives,
  odun: logs,
  tabela: sign,
  bariyer: barrier,
}
export function place(shape, thing, seed) {
  const { name, at, a } = thing,
    // Long rows follow the slope, a car stands on it with all wheels, the rest is upright.
    lies = /otomobil|kamyonet|traktör|kovanlar|odun/.test(name),
    k = new (lies ? Yamac : Yapi)(shape, { at, a, z: land(...at), seed })
  MAKE[name](k, thing)
}

// Poles along the road, three wires between them, a lamp over the asphalt.
export function lines(shape, poles) {
  const tops = poles.map(({ at, toRoad }) => {
    const a = (Math.atan2(toRoad[1], toRoad[0]) * 180) / Math.PI,
      k = new Yapi(shape, { at, a, z: land(...at) })
    k.turn(
      'Meşe',
      [0, 0, 0],
      [
        [14, -40],
        [13, 60],
        [9, 820],
        [0, 824],
      ],
      AGED,
      { around: 9 },
    )
    k.box('Meşe', [-6, 6], [-82, 82], [748, 760], shade(AGED, 0.9), { grain: 'v' })
    k.bar([0, 44, 750], [0, 4, 700], 2.5, shade(AGED, 0.8))
    k.bar([0, -44, 750], [0, -4, 700], 2.5, shade(AGED, 0.8))
    for (const v of [-74, 0, 74])
      k.turn(
        'Renk',
        [0, v, v ? 760 : 822],
        [
          [3, 0],
          [5, 3],
          [3, 7],
          [5, 10],
          [0, 14],
        ],
        paint(214, 208, 196),
        { around: 7 },
      )
    // The lamp hangs over the road.
    k.bar([6, 0, 610], [70, 0, 648], 2.4, IRON, 'Renk')
    k.bar([70, 0, 648], [128, 0, 650], 2.4, IRON, 'Renk')
    k.box('Renk', [104, 158], [-11, 11], [642, 652], shade(IRON, 1.5))
    k.box('Renk', [110, 154], [-8.5, 8.5], [637, 642], LIT[0], { glow: true, skip: 'f' })
    return [-74, 0, 74].map((v) => k.world([0, v, v ? 772 : 834]))
  })
  const part = shape.part('Renk'),
    tint = [14, 14, 15, 255]
  const wire = (p, q) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = 10,
      ids = []
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        [x, y, z] = [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t),
        sag = 4 * t * (1 - t) * d * 0.03
      for (const [i, j] of [
        [0, 1.5],
        [1.3, -0.9],
        [-1.3, -0.9],
      ]) {
        ids.push(part.p.length / 3)
        part.p.push(x + (i * (q[1] - p[1])) / d, y - (i * (q[0] - p[0])) / d, z - sag + j)
        part.t.push(0, 0)
        part.c.push(...tint)
      }
    }
    for (let k = 0; k < n; k++)
      for (let i = 0; i < 3; i++) {
        const [a, b, c, e] = [
          k * 3 + i,
          k * 3 + ((i + 1) % 3),
          (k + 1) * 3 + i,
          (k + 1) * 3 + ((i + 1) % 3),
        ].map((v) => ids[v])
        part.i.push(a, b, e, a, e, c)
      }
  }
  // Neighbours along the road hang together. The three wires keep their order on both sides.
  const join = (a, b) => {
    const far = (x, y) => Math.hypot(tops[a][x][0] - tops[b][y][0], tops[a][x][1] - tops[b][y][1]),
      cross = far(0, 2) + far(2, 0) < far(0, 0) + far(2, 2)
    for (const n of [0, 1, 2]) wire(tops[a][n], tops[b][cross ? 2 - n : n])
  }
  for (let k = 1; k < poles.length; k++)
    if (
      poles[k].line === poles[k - 1].line &&
      Math.hypot(poles[k].at[0] - poles[k - 1].at[0], poles[k].at[1] - poles[k - 1].at[1]) < 6500
    )
      join(k - 1, k)
  const first = poles.filter((p) => p.line === 0).length - 1
  join(first, 0)
}

// Garden fences: pickets on two rails, or a low stone wall. Both follow the slope.
export function fence(shape, { from, to, wall }, seed) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]),
    a = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI,
    k = new Yamac(shape, { at: from, a, z: 0, seed })
  if (wall) {
    const n = Math.max(1, Math.round(long / 150))
    for (let q = 0; q < n; q++) {
      const u = [(long * q) / n, (long * (q + 1)) / n],
        skip = 'e' + (q ? 'a' : '') + (q < n - 1 ? 'b' : '')
      k.box('Kaba taş', u, [-17, 17], [-40, 74], STONE, { skip })
      k.box(
        'Sıva',
        [u[0] - (q ? 0 : 3), u[1] + (q < n - 1 ? 0 : 3)],
        [-20, 20],
        [74, 82],
        paint(178, 170, 158),
        { skip: skip.slice(1) },
      )
    }
    return
  }
  const n = Math.max(1, Math.round(long / 190)),
    tone = (v) => shade(AGED, v + 0.3 * k.rand())
  for (let q = 0; q <= n; q++)
    k.box('Meşe', [(long * q) / n - 5, (long * q) / n + 5], [-5, 5], [-30, 104], tone(0.85), {
      skip: 'e',
      fade: 45,
    })
  for (let q = 0; q < n; q++)
    for (const w of [28, 74])
      k.bar([(long * q) / n, 0, w], [(long * (q + 1)) / n, 0, w], [2.2, 4], tone(0.85), 'Meşe', {
        fade: 45,
      })
  const count = Math.round(long / 17)
  for (let q = 0; q < count; q++) {
    const u = ((q + 0.5) * long) / count,
      h = 92 + 5 * k.rand(),
      tint = tone(0.95),
      put = (v, out) =>
        k.face(
          'Meşe',
          [
            [u - 4.6, v, 6],
            [u + 4.6, v, 6],
            [u + 4.6, v, h - 7],
            [u, v, h],
            [u - 4.6, v, h - 7],
          ],
          tint,
          { out, grain: [0, 0, 1], fade: 45 },
        )
    put(4.6, [0, 1, 0])
    put(2.4, [0, -1, 0])
    for (const s of [-4.6, 4.6])
      k.face(
        'Meşe',
        [
          [u + s, 2.4, 6],
          [u + s, 4.6, 6],
          [u + s, 4.6, h - 7],
          [u + s, 2.4, h - 7],
        ],
        tint,
        { out: [s, 0, 0], fade: 45 },
      )
  }
}

// What grows in the fields.
export function crop(shape, field, seed) {
  const { at, a, half, crop: kind } = field,
    k = new Yamac(shape, { at, a, z: 0, seed }),
    [hu, hv] = half
  if (kind === 'çay') {
    // Round hedges along the slope, cut flat on top as the pickers leave them.
    const rows = Math.floor((hv * 2) / 152)
    for (let r = 0; r < rows; r++) {
      const v = -hv + 76 + ((hv * 2 - 152) * r) / Math.max(1, rows - 1),
        n = Math.round((hu * 2) / 72),
        ends = [60 * k.rand(), 60 * k.rand()],
        ring = [
          [-60, -6],
          [-61, 34],
          [-44, 66],
          [0, 77],
          [44, 66],
          [61, 34],
          [60, -6],
        ],
        part = k.shape.part('Çim'),
        ids = []
      for (let q = 0; q <= n; q++) {
        const u = -hu + ends[0] + ((hu * 2 - ends[0] - ends[1]) * q) / n,
          tip = q === 0 || q === n ? 0.35 : 1,
          sway = 9 * Math.sin(u / 310 + r * 0.4),
          size = (0.9 + 0.2 * k.rand()) * (0.5 + 0.5 * tip)
        ids.push(
          ring.map(([x, w], m) => {
            const p = [
                u + 16 * (k.rand() - 0.5),
                v + sway + x * size + 7 * (k.rand() - 0.5),
                w * (m % 6 ? size * (0.94 + 0.12 * k.rand()) : 1),
              ],
              light = [0.3, 0.62, 0.98, 1.16, 1.02, 0.66, 0.32][m] * (0.88 + 0.24 * k.rand()),
              world = k.world(p)
            return k.point(
              part,
              p,
              [world[0] / 170, (world[1] + p[2]) / 170],
              shade([232, 255, 150], light),
            )
          }),
        )
      }
      for (let q = 1; q < ids.length; q++)
        for (let m = 1; m < ring.length; m++) {
          const [a0, b0, c0, d0] = [ids[q - 1][m - 1], ids[q][m - 1], ids[q][m], ids[q - 1][m]]
          part.i.push(a0, b0, c0, a0, c0, d0)
        }
      // Fresh leaves stand up from the hedge.
      for (let u = -hu + 90; u < hu - 70; u += 46)
        k.tuft(
          [u + 20 * (k.rand() - 0.5), v + 9 * Math.sin(u / 310 + r * 0.4) + 62 * (k.rand() - 0.5), 44],
          74,
          48,
          CELLS.yaprak,
          mix(paint(132, 168, 72), paint(190, 212, 104), k.rand()),
          2,
        )
      for (const row of [ids[0], ids.at(-1)])
        for (let m = 2; m < ring.length; m++) part.i.push(row[0], row[m - 1], row[m])
    }
    return
  }
  const deep = kind === 'mısır'
  for (let v = -hv + 40; v < hv - 20; v += deep ? 78 : 88)
    for (let u = -hu + 30; u < hu - 20; u += deep ? 44 : 58) {
      const p = [u + 14 * (k.rand() - 0.5), v + 12 * (k.rand() - 0.5), -4],
        size = 0.8 + 0.4 * k.rand()
      if (deep) {
        k.tuft(
          p,
          92 * size,
          205 * size,
          CELLS.ot,
          mix(paint(120, 160, 70), paint(188, 178, 92), k.rand() * 0.6),
          2,
        )
        if (k.rand() < 0.5)
          k.turn(
            'Renk',
            [p[0] + 5, p[1], 92 * size],
            [
              [2, 0],
              [4.4, 6],
              [4, 20],
              [0, 27],
            ],
            paint(214, 178, 76),
            { around: 6 },
          )
      } else
        k.tuft(
          p,
          62 * size,
          40 * size,
          CELLS.yaprak,
          mix(paint(130, 176, 120), paint(96, 150, 76), k.rand()),
          3,
        )
    }
}
export { turned, plus, stain, CHESTNUT }
