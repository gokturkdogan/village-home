// The two bean bags of the cinema and the small table between them. A bag is sewn from eight strips
// of corduroy that meet at its head. Someone has just sat in it: the seat is pressed in and the
// cloth lies in folds. Each looks along its own y. Sizes are centimetres.
import { add, cross, paint, unit } from './avlu-sekil.mjs'
import { circle, clamp, smooth, sub } from './avlu-kati.mjs'
import { OUT, UP } from './ev-ebeveyn-ortak.mjs'
import { GREY, slim } from './ev-calisma-masa.mjs'
import { flat } from './ev-yazi.mjs'
import { bulb, carve, egg, heap, join, limb, loft } from './ev-sinema-sekil.mjs'

const CORD = paint(168, 104, 66),
  EDGE = paint(66, 36, 22),
  PANELS = 8,
  FROM = [0, -7, 15],
  HEAD = [0, -0.38, 1],
  lean = Math.cos(0.24),
  over = Math.sin(0.24)
// Body, back, both arms and the hollow where one sits.
function bag(p) {
  const [x, y, z] = p,
    back = [x, (y + 24) * lean + (z - 48) * over, (z - 48) * lean - (y + 24) * over]
  let d = egg(p, [0, 4, 19], [47, 49, 24])
  d = join(d, egg(back, [0, 0, 0], [39, 21, 41]), 12)
  for (const s of [-1, 1]) d = join(d, limb(p, [s * 35, -18, 45], [s * 35, 26, 33], 12, 10.5), 7)
  d = carve(d, egg(p, [0, 20, 57], [26, 31, 27]), 6)
  // It lies flat on the floor.
  return -join(-d, z - 0.3, 5)
}
const wave = ([x, y, z], k, s) =>
  Math.sin(x * k + s) * Math.sin(y * k * 1.13 + s * 1.7) +
  Math.sin((y + z) * k * 0.83 + s * 2.3) * Math.sin((z - x) * k * 0.94 + s * 0.6)
// How deep the cloth is drawn in, by its seams and its folds.
const folds =
  (seed) =>
  (p, { t, q, seam }) => {
    const crease = (k, s, power) => (1 - Math.min(1, Math.abs(wave(p, k, s + seed)))) ** power,
      // Where back and seat meet the cloth is pushed together, and low at the sides it sags.
      press = Math.exp(-(((p[2] - 45) / 17) ** 2)) * smooth(-30, -8, p[1]) * smooth(16, -2, p[1]),
      sag = smooth(34, 10, p[2]),
      head = Math.exp(-((t / 0.42) ** 2))
    return (
      0.9 * wave(p, 0.075, seed) -
      1.4 * crease(0.07, 1.1, 8) * (0.4 + press + 0.8 * sag) -
      1.1 * crease(0.13, 4.2, 6) * (0.3 + press + 0.6 * sag) +
      0.8 * head * Math.cos(q * 24) * smooth(0.02, 0.16, t) -
      1.6 * Math.exp(-((seam / 1.5) ** 2)) +
      0.3 * Math.cos(t * 62) * Math.exp(-((seam / 4) ** 2))
    )
  }
export function beanBag(kit, [x, y], turn, seed) {
  kit.turn([x, y, 0], turn, () => {
    const deep = folds(seed),
      spot = bulb(kit, 'Döşemelik', bag, {
        from: FROM,
        up: HEAD,
        rows: 58,
        cols: 88,
        panels: PANELS,
        turn: Math.PI / PANELS,
        bump: deep,
        // Folds keep the light out, the ridges of the cloth are worn a little lighter.
        tint: (p, info) =>
          CORD.map(
            (v) => v * clamp(0.95 + 0.18 * deep(p, info), 0.5, 1.2) * (0.97 + 0.05 * (info.panel % 2)),
          ),
        // The cords run from the head to the floor, side by side, and end at the seams.
        uv: (_, { t, off, panel }) => [t * 1.6 + panel * 0.31, off * 0.026 + panel * 0.17],
      })
    // A cord along each seam.
    for (let n = 0; n < PANELS; n++) {
      const q = Math.PI / PANELS + (n * 2 * Math.PI) / PANELS
      kit.tube(
        'Yün',
        Array.from({ length: 34 }, (_, k) => {
          const p = spot(q, 0.06 + (k / 33) * 2.34)
          return add(p.at, p.way, deep(p.at, { ...p, seam: 0 }) + 0.35)
        }),
        0.5,
        EDGE,
        { around: 5 },
      )
    }
    // A strap to carry it by, behind the head, and a leather tag at its foot.
    const head = spot(0, 0),
      strap = Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * Math.PI
        return add(head.at, [Math.cos(a) * 6.4, -3.2 - 1.6 * Math.sin(a), -2.4 + 5.2 * Math.sin(a)])
      })
    kit.tube('Yün', strap, 1.2, EDGE, { around: 8, flat: 0.32 })
    const tag = spot(Math.PI * 0.5 + 0.12, 1.42),
      right = spot(Math.PI * 0.5 + 0.07, 1.42),
      below = spot(Math.PI * 0.5 + 0.12, 1.47),
      a = unit(sub(right.at, tag.at)),
      b = unit(sub(tag.at, below.at)),
      n = unit(cross(a, b)),
      out = n[0] * tag.way[0] + n[1] * tag.way[1] + n[2] * tag.way[2] > 0 ? 1 : -1
    kit.at(add(tag.at, tag.way, 1.2), [a.map((v) => v * out), b, n.map((v) => v * out)], () => {
      loft(kit, 'Renk', [3.4, 2.1], [0, 0.5], paint(120, 74, 44), {
        r: 0.6,
        e: 0.12,
        gloss: 0.05,
        solid: false,
      })
      flat(kit, [-2.2, 2.2], [-0.1, 0.1], paint(66, 38, 22), 0.53)
    })
  })
}

// A round table on one foot with a bucket of popcorn, a drink and the remote.
export function table(kit, wood, [x, y]) {
  kit.at([x, y, 0], UP, () => {
    const [r, h] = [19, 44]
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [13.5, 0],
        [13.5, 0.7],
        [12.8, 1.2],
        [2.6, 1.7],
        [1.5, 3],
        [1.5, h - 5],
        [4.6, h - 2.4],
        [0, h - 2.4],
      ],
      [5, 5, 5.6],
      { around: 32, gloss: 0.06 },
    )
    kit.lathe(
      'Renk',
      [
        [r - 0.6, h - 2.6],
        [r, h - 2.4],
        [r, h + 0.35],
        [r - 0.5, h + 0.4],
        [r - 0.5, h],
      ],
      paint(120, 92, 58),
      { around: 44, gloss: 0.1 },
    )
    kit.prism('Meşe', circle(r - 0.5, 40), [h - 2.5, h], wood, { gloss: 0.02 })
    kit.solid(
      circle(r, 12).map(([a, b]) => [a, b, h - 1]),
      Array.from({ length: 10 }, (_, k) => [0, k + 1, k + 2]),
    )
    kit.at([-5.5, 2, h], UP, () => bucket(kit, 7.2, 13, 34, 3))
    kit.at([8.6, 7.4, h], UP, () => can(kit, 0, 180))
    kit.turn([7.6, -7.4, h], 28, () => {
      loft(kit, 'Renk', [2.4, 8.4], [0, 1.6], [7, 7, 8], { r: 1.5, e: 0.5, solid: false })
      for (let a = 0; a < 5; a++)
        for (let b = -1; b < 2; b++)
          kit.prism(
            'Renk',
            circle(0.46, 10, [b * 1.35, -6 + a * 1.7]),
            [1.6, 1.8],
            a === 4 && b === 0 ? paint(210, 60, 60) : GREY,
            { backs: false },
          )
      kit.lathe(
        'Renk',
        [
          [1.7, 1.6],
          [1.6, 1.85],
          [0.8, 1.85],
          [0.7, 1.7],
          [0, 1.7],
        ],
        GREY,
        { around: 20, gloss: 0.08 },
      )
    })
  })
}
// A striped paper bucket, full of popcorn.
export const RED = paint(206, 34, 38),
  PAPER = paint(240, 232, 214)
export function bucket(kit, r, h, count = 34, seed = 1) {
  const n = 20
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map((v) => (v / n) * 2 * Math.PI),
      at = (q, s, z) => [s * Math.cos(q), s * Math.sin(q), z],
      mid = (a + b) / 2,
      tint = k % 2 ? RED : PAPER
    kit.face(
      'Renk',
      [at(a, r * 0.76, 0), at(b, r * 0.76, 0), at(b, r, h), at(a, r, h)],
      [Math.cos(mid), Math.sin(mid), 0],
      tint,
      { gloss: 0.02 },
    )
    kit.face(
      'Renk',
      [at(b, r * 0.93, h - 2.4), at(a, r * 0.93, h - 2.4), at(a, r, h), at(b, r, h)],
      [-Math.cos(mid), -Math.sin(mid), 0],
      PAPER.map((v) => v * 0.8),
    )
  }
  kit.solid(
    [0, 1, 2, 3, 4, 5].flatMap((k) =>
      [0, h].map((z) => [
        r * 0.86 * Math.cos((k / 3) * Math.PI),
        r * 0.86 * Math.sin((k / 3) * Math.PI),
        z,
      ]),
    ),
    [0, 1, 2, 3, 4, 5].flatMap((k) => {
      const [a, b] = [k * 2, ((k + 1) % 6) * 2]
      return [
        [a, b, b + 1],
        [a, b + 1, a + 1],
      ]
    }),
  )
  kit.at([0, 0, h - 1.6], UP, () => heap(kit, [r * 0.86, r * 0.86], 4.2, count, seed))
}
// A can: its colours, a band and a round mark that looks along y, turned by degrees.
const CANS = [
  [paint(200, 22, 32), PAPER],
  [paint(28, 62, 158), paint(206, 212, 222)],
  [paint(24, 128, 62), paint(238, 222, 70)],
  [paint(236, 122, 22), PAPER],
  [paint(20, 20, 24), paint(200, 30, 40)],
  [paint(198, 204, 214), paint(40, 96, 190)],
]
export function can(kit, kind, turn = 0, around = 18) {
  const [tint, mark] = CANS[kind % CANS.length],
    steel = paint(196, 200, 206)
  kit.turn([0, 0, 0], turn, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0.2],
        [2.5, 0],
        [3.2, 0.9],
        [3.2, 0.9],
        [3.2, 3.6],
        [3.2, 3.6],
        [3.2, 4.4],
        [3.2, 4.4],
        [3.2, 10.6],
        [3.2, 10.6],
        [2.7, 11.6],
        [2.75, 12],
        [2.55, 12],
        [2.45, 11.5],
        [0, 11.5],
      ],
      (a, b) =>
        (a < 3 || a > 9 ? steel : a > 4 && a < 7 ? mark : tint).map(
          (v) => v * (0.7 + 0.42 * Math.cos((b / around) * 2 * Math.PI - 1) ** 2),
        ),
      { around, gloss: 0.05 },
    )
    kit.at([0, 3.24, 7.6], OUT, () => {
      kit.prism('Renk', circle(1.5, 16), [0, 0.05], mark, { backs: false })
      kit.prism('Renk', circle(0.8, 12), [0.05, 0.1], tint, { backs: false })
    })
    kit.box('Renk', [-0.5, 0.5], [-0.2, 1.5], [11.5, 11.75], steel, slim)
  })
}
