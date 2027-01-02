// What stands in the gardens along the lane north of the crossing in İnce: two bicycles at an iron fence, a
// planter, corn tied in sheaves, a bush of red rods, a yucca, young trees and the cable to the house with the
// gable. Sizes as in scripts/koy-ev.mjs. What stands where is written in src/sirt.ts.
import { land } from '../src/cevre.ts'
import { into, turned } from '../src/koy.ts'
import { HOMES as RIDGE } from '../src/sirt.ts'
import { RAISE } from '../src/aktas.ts'
import { cross, paint, unit } from './avlu-sekil.mjs'
import { rail } from './ince-ortak.mjs'
import { stick, under } from './ince-esya.mjs'
import { straw } from './inis-esya.mjs'
import { CELLS } from './koy-doku.mjs'
import { shade } from './koy-sekil.mjs'
import { THINGS as HILL } from './tepe-esya.mjs'

const IRON = paint(46, 46, 50),
  OLD = paint(142, 130, 114),
  STRAW = paint(184, 152, 104),
  LEAF = [124, 146, 84]

// A bicycle that leans a little: two wheels with spokes, a frame of tubes, saddle and handlebar.
function bisiklet(k, { paint: colour = 0x26262b }) {
  const g = under(k),
    tint = paint((colour >> 16) & 255, (colour >> 8) & 255, colour & 255),
    R = 32,
    w = Math.max(g(-52, 0), g(52, 0)) + R,
    at = (u, h) => [u, 5 - h * 0.16, w + h],
    axis = unit([0, 1, 0.16])
  for (const u of [-52, 52]) {
    k.turn(
      'Renk',
      at(u, 0),
      [
        [R - 4, -1.6],
        [R, -1.6],
        [R, 1.6],
        [R - 4, 1.6],
        [R - 4, -1.6],
      ],
      IRON,
      { axis, around: 22 },
    )
    for (let n = 0; n < 9; n++) {
      const q = (n * Math.PI) / 9
      straw(
        k,
        at(u - (R - 4) * Math.cos(q), -(R - 4) * Math.sin(q)),
        at(u + (R - 4) * Math.cos(q), (R - 4) * Math.sin(q)),
        0.35,
        paint(168, 170, 174),
      )
    }
  }
  const [rear, front, crank, seat, head] = [at(-52, 0), at(52, 0), at(-10, -2), at(-20, 48), at(36, 46)]
  for (const [p, q] of [
    [crank, seat],
    [crank, head],
    [seat, head],
    [rear, crank],
    [rear, seat],
    [head, front],
  ])
    k.bar(p, q, 1.5, tint, 'Renk', { fade: 1 })
  k.bar(seat, at(-22, 58), 1.2, IRON, 'Renk', { fade: 1 })
  k.box('Renk', [-36, -10], [-12, 4], [w + 57, w + 62], IRON, { fade: 1 })
  k.bar(head, at(33, 62), 1.2, IRON, 'Renk', { fade: 1 })
  k.bar([33, -32, w + 62], [33, 22, w + 62], 1.2, IRON, 'Renk', { fade: 1 })
}
// A low iron fence, black.
const demirCit = (k, { half: [U] }) => {
  const g = under(k)
  rail(
    k,
    false,
    [-U, 0],
    [U, 0],
    [Math.min(g(-U, 0), g(U, 0)) - 6, Math.max(g(-U, 0), g(U, 0)) + 84],
    IRON,
    15,
  )
}
// A long planter of grey plastic.
function saksi(k, { half: [U, V] }) {
  const w = under(k)(0, 0),
    tint = paint(92, 98, 108)
  k.box('Renk', [-U, U], [-V, V], [w - 8, w + 32], tint, { skip: 'ef', fade: 1 })
  k.box('Renk', [-U - 2, U + 2], [-V - 2, V + 2], [w + 32, w + 37], shade(tint, 1.2), { fade: 1 })
  k.box('Renk', [-U + 3, U - 3], [-V + 3, V - 3], [w + 36, w + 37.5], paint(74, 58, 46), {
    skip: 'e',
    fade: 1,
  })
  for (let n = 0; n < 7; n++)
    k.tuft(
      [(U - 12) * (n / 3 - 1), 5 * (k.rand() - 0.5), w + 36],
      30,
      16 + 14 * k.rand(),
      n % 3 ? CELLS.ot : CELLS.yaban,
      LEAF,
      2,
    )
}
// Corn of last summer, its stalks stand against each other and are tied below the tassels.
function demet(k, { half: [U] }) {
  const g = under(k)
  for (let n = 0; n < 50; n++) {
    const q = n * 2.39996,
      r = U * (0.45 + 0.55 * Math.sqrt(k.rand())),
      foot = [r * Math.cos(q), r * Math.sin(q)],
      waist = 10 + 5 * k.rand(),
      tie = [waist * Math.cos(q + 0.3), waist * Math.sin(q + 0.3), g(0, 0) + 112 + 8 * k.rand()],
      top = [
        (13 + 11 * k.rand()) * Math.cos(q + 0.5),
        (13 + 11 * k.rand()) * Math.sin(q + 0.5),
        g(0, 0) + 150 + 44 * k.rand(),
      ],
      tint = shade(STRAW, 0.52 + 0.5 * k.rand())
    straw(k, [...foot, g(...foot) - 3], tie, 1.1 + 0.7 * k.rand(), tint)
    straw(k, tie, top, 0.9, shade(tint, 1.06))
    // Dry leaves hang down from it.
    for (let m = 0; m < 3; m++) {
      const t = 0.24 + 0.24 * m + 0.14 * k.rand(),
        p = [0, 1].map((i) => foot[i] + (tie[i] - foot[i]) * t),
        w = g(...foot) + (tie[2] - g(...foot)) * t,
        a = q + 1.8 * (k.rand() - 0.5),
        far = 11 + 15 * k.rand()
      straw(
        k,
        [...p, w],
        [p[0] + far * Math.cos(a), p[1] + far * Math.sin(a), w - 16 - 34 * k.rand()],
        1.6 + 1.5 * k.rand(),
        shade(STRAW, 0.62 + 0.52 * k.rand()),
      )
    }
  }
  k.turn(
    'Renk',
    [0, 0, g(0, 0) + 110],
    [
      [15, 0],
      [16, 3],
      [15, 6],
    ],
    paint(150, 116, 66),
    { around: 10 },
  )
}
// Many thin red rods out of one root, without leaves.
function kizil(k, { high }) {
  const g = under(k)(0, 0),
    U = 34
  for (let n = 0; n < 64; n++) {
    const q = n * 2.39996,
      r = Math.sqrt(n / 64),
      wide = high * 0.36 * r * (0.8 + 0.4 * k.rand()),
      tall = high * (1 - 0.2 * r * r) * (0.84 + 0.2 * k.rand()),
      of = (t) => [
        (U * 0.55 * r * (1 - t) + wide * t ** 2.3) * Math.cos(q),
        (U * 0.55 * r * (1 - t) + wide * t ** 2.3) * Math.sin(q),
        g - 5 + tall * t,
      ],
      tint = shade(n % 5 ? paint(104, 62, 54) : paint(104, 84, 72), 0.66 + 0.5 * k.rand())
    for (let j = 0; j < 4; j++) straw(k, of(j / 4), of((j + 1) / 4), 0.85 - 0.15 * j, tint)
    for (let m = 0; m < 4; m++) {
      const t = 0.52 + 0.12 * m,
        p = of(t),
        a = q + (m % 2 ? 0.9 : -0.9) + 0.6 * k.rand(),
        long = 18 + 24 * k.rand()
      straw(
        k,
        p,
        [p[0] + long * 0.5 * Math.cos(a), p[1] + long * 0.5 * Math.sin(a), p[2] + long],
        0.5,
        shade(tint, 0.9),
      )
    }
  }
}
// A yucca: three short stems out of a white bucket, each with a ball of stiff blades.
function yuka(k) {
  const g = under(k)(0, 0)
  k.turn(
    'Renk',
    [0, 0, g],
    [
      [12, -2],
      [16, 26],
      [17, 28],
      [0, 25],
    ],
    paint(226, 226, 220),
    { around: 14 },
  )
  for (const [u, v, high, n] of [
    [4, 3, 84, 60],
    [-16, 11, 60, 46],
    [13, -16, 48, 42],
  ]) {
    stick(k, [u * 0.4, v * 0.4, g + 28], [u, v, g + high], 4.5, paint(128, 108, 84))
    for (let j = 0; j < n; j++) {
      const t = j / (n - 1),
        q = j * 2.39996,
        up = 1.5 - 2.1 * t,
        d = unit([Math.cos(q), Math.sin(q), up]),
        side = unit(cross(d, [0, 0, 1])),
        long = 47 + 15 * k.rand(),
        foot = [u, v, g + high],
        mid = foot.map((c, i) => c + d[i] * long * 0.5),
        tip = foot.map((c, i) => c + d[i] * long - (i === 2 ? 7 * t : 0))
      k.face(
        'Renk',
        [foot, mid.map((c, i) => c + side[i] * 3.2), tip, mid.map((c, i) => c - side[i] * 3.2)],
        shade(t > 0.9 ? paint(168, 148, 92) : paint(62, 98, 44), 0.6 + 0.5 * k.rand()),
        { out: [d[0] * 0.4, d[1] * 0.4, 1], fade: 1 },
      )
    }
  }
}
// A rail of old poles before the kitchen garden.
function cit(k, { half: [U] }) {
  const g = under(k),
    n = Math.round(U / 62),
    top = (j) => {
      const u = -U + (2 * U * j) / n
      return [u, 0, g(u, 0) + 58 + 8 * Math.sin(j * 2.1)]
    }
  for (let j = 0; j <= n; j++) {
    const [u, v, w] = top(j)
    stick(
      k,
      [u, v, g(u, v) - 16],
      [u + 4 * Math.sin(j), v, w + 8],
      3.4,
      shade(OLD, 0.7 + 0.3 * k.rand()),
    )
    if (j) stick(k, top(j - 1), [u, v + 3, w], 2.4, shade(OLD, 0.8))
  }
}
// A lone post in the tea.
const kazik = (k) => stick(k, [0, 0, -20], [4, 2, 158], 5, shade(OLD, 0.8))
// A young tree tied to its stick.
function fidan(k) {
  const g = under(k)(0, 0)
  stick(k, [9, 3, g - 10], [7, 2, g + 118], 1.8, shade(OLD, 0.9))
  const of = (t) => [7 * Math.sin(t * 2.2), 4 * Math.sin(t * 3), g - 6 + 244 * t]
  for (let j = 0; j < 4; j++) straw(k, of(j / 4), of((j + 1) / 4), 1.5 - 0.3 * j, paint(112, 94, 78))
  for (let j = 0; j < 11; j++) {
    const p = of(0.36 + 0.058 * j),
      q = j * 2.4,
      long = 46 - 3 * j
    straw(
      k,
      p,
      [p[0] + long * 0.6 * Math.cos(q), p[1] + long * 0.6 * Math.sin(q), p[2] + long * 0.8],
      0.6,
      paint(122, 100, 82),
    )
  }
  k.turn(
    'Renk',
    [5, 2, g + 92],
    [
      [4, 0],
      [4.5, 3],
      [4, 6],
    ],
    paint(190, 180, 150),
    { around: 7 },
  )
}
// Canes stuck into the ground for the beans, dry grass between them.
function siriklar(k, { half: [U, V] }) {
  const g = under(k)
  for (let n = 0; n < 15; n++) {
    const [u, v] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1)],
      lean = 14 * (k.rand() - 0.5)
    stick(
      k,
      [u, v, g(u, v) - 8],
      [u + lean, v + 12 * (k.rand() - 0.5), g(u, v) + 48 + 42 * k.rand()],
      1.1 + 0.5 * k.rand(),
      shade(n % 3 ? paint(186, 138, 92) : OLD, 0.7 + 0.4 * k.rand()),
    )
  }
  for (let n = 0; n < 8; n++) {
    const [u, v] = [U * (2 * k.rand() - 1), V * (2 * k.rand() - 1)]
    k.tuft([u, v, g(u, v) - 3], 52, 30 + 18 * k.rand(), CELLS.başak, [186, 168, 112], 2)
  }
}
// From the pole to the eave of the house with the gable, white, hanging a little.
function tel(k, { at, a }) {
  const house = RIDGE[62],
    end = turned(house.at, house.a, 60, -house.half[1] - 30),
    from = [0, 0, 716],
    to = [...into(at, a, ...end), house.z - RAISE + 262 - land(...at)],
    far = Math.hypot(to[0], to[1]),
    of = (t) => from.map((v, i) => v + (to[i] - v) * t - (i === 2 ? 4 * t * (1 - t) * far * 0.02 : 0))
  for (let n = 0; n < 12; n++) straw(k, of(n / 12), of((n + 1) / 12), 0.9, paint(214, 214, 210))
}

export const THINGS = {
  ...HILL,
  bisiklet,
  'demir çit': demirCit,
  'uzun saksı': saksi,
  'mısır demeti': demet,
  'kızıl çalı': kizil,
  yuka,
  'sırık çiti': cit,
  'çay kazığı': kazik,
  fidan,
  'sırık demeti': siriklar,
  'ev teli': tel,
}
