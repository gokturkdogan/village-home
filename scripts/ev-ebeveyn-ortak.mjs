// What bedroom, dressing room and bath of the parents share: colours, ribbed wood, mirrors, the
// frames of the open doorways and small things. Sizes are centimetres, z
// counts from the floor.
import { random } from './avlu-sekil.mjs'
import { rounded, smooth } from './avlu-kati.mjs'
import { soft } from './ev-koltuk.mjs'

export const UP = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  // Lies on a wall: x to the right, y up, z out of it.
  OUT = [
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  // Smoked oak, natural oak and the black of all metal.
  SMOKED = [42, 24, 13.5],
  NATURAL = [116, 74, 40],
  MATT = [2, 2, 2.2],
  STONE = [86, 80, 73],
  LINEN = [168, 150, 126],
  CHALK = [186, 174, 156],
  BOUCLE = [172, 154, 130],
  MOSS = [38, 44, 28],
  CARAMEL = [108, 54, 22],
  SAND = [122, 98, 70],
  INK = [16, 19, 25],
  LED = [1, 0.86, 0.66],
  SHINE = [255, 224, 164]

// Frames that look at a wall: x runs to the right, y comes out of the wall. `at` is the plan
// place where x is 0.
const SIDES = {
  west: [
    [0, -1, 0],
    [1, 0, 0],
  ],
  east: [
    [0, 1, 0],
    [-1, 0, 0],
  ],
  rear: [
    [1, 0, 0],
    [0, 1, 0],
  ],
  front: [
    [-1, 0, 0],
    [0, -1, 0],
  ],
}
export const facingWall = (kit, side, [x, y], draw) =>
  kit.at([x, y, 0], [...SIDES[side], [0, 0, 1]], draw)

// Round ribs of wood in front of a wall, close together.
export function ribs(
  kit,
  [x0, x1],
  y,
  [z0, z1],
  { wide = 3.4, deep = 1.7, tint = SMOKED, material = 'Meşe', cell = 22, scale } = {},
) {
  const count = Math.round((x1 - x0) / wide),
    w = (x1 - x0) / count,
    rows = Math.max(1, Math.ceil((z1 - z0) / cell)),
    s = scale ?? Math.min(0.00719, 0.98 / (z1 - z0))
  for (let k = 0; k < count; k++) {
    const mid = x0 + (k + 0.5) * w,
      tone = 0.9 + 0.2 * (((k * 7) % 11) / 10)
    kit.skin(
      material,
      Array.from({ length: rows + 1 }, (_, a) =>
        Array.from({ length: 6 }, (_, b) => {
          const q = Math.PI * (1 - b / 5)
          return [
            mid + 0.49 * w * Math.cos(q),
            y + deep * Math.sin(q) ** 0.8,
            z0 + ((z1 - z0) * a) / rows,
          ]
        }),
      ),
      // Little light gets between them.
      (a, b) => tint.map((v) => v * tone * [0.3, 0.86, 1, 1, 0.86, 0.3][b]),
      {
        out: (_, a, b) => [Math.cos(Math.PI * (1 - b / 5)), 0.6, 0],
        uv: (p) => [(p[2] - z0) * s + 0.005, (p[0] - mid) * 0.00719 + ((k * 0.37) % 1)],
      },
    )
  }
  kit.box('Renk', [x0, x1], [y - 0.4, y + 0.1], [z0, z1], MATT, { cell: 200, skip: '-y' })
}
// A closed outline with round corners.
export const plateOf = (w, h, r, steps = 6) =>
  rounded(
    [
      [-w, -h, r],
      [w, -h, r],
      [w, h, r],
      [-w, h, r],
    ],
    0,
    steps,
  )

// A sheet of mirror in local x and y. scripts/ev-ebeveyn-ayna.mjs gives it the colours that one
// who stands at the plan place `eye` sees in it.
export function mirror(kit, w, h, r, eye, { z = 0, cell = 1.2 } = {}) {
  const part = kit.part('Renk'),
    rows = Math.max(8, Math.round((2 * h) / cell)),
    cols = Math.max(8, Math.round((2 * w) / cell)),
    ids = Array.from({ length: rows + 1 }, (_, a) => {
      const v = -h + (2 * h * a) / rows,
        over = Math.max(0, Math.abs(v) - (h - r)),
        half = w - r + Math.sqrt(Math.max(0, r * r - over * over))
      return Array.from({ length: cols + 1 }, (_, b) =>
        kit.point(part, [-half + (2 * half * b) / cols, v, z], [0, 0, 1], [0, 0], [90, 84, 76], -1),
      )
    })
  for (let a = 1; a <= rows; a++)
    for (let b = 1; b <= cols; b++)
      part.i.push(
        ids[a - 1][b - 1],
        ids[a - 1][b],
        ids[a][b],
        ids[a - 1][b - 1],
        ids[a][b],
        ids[a][b - 1],
      )
  ;(kit.views ??= []).push({ ids: ids.flat(), n: kit.aim([0, 0, 1]), eye, spread: cell })
}
// Two sides and a head of dark oak in the depth of a wall, with a hairline of black metal.
export function portal(kit, [x0, x1], [y0, y1], high) {
  const wood = { cell: 30, soft: 0.25, shade: false, gloss: 0.01 },
    t = 3
  for (const x of [
    [x0, x0 + t],
    [x1 - t, x1],
  ])
    kit.box('Meşe', x, [y0 - 0.8, y1 + 0.8], [0, high], SMOKED, wood)
  kit.box('Meşe', [x0 + t, x1 - t], [y0 - 0.8, y1 + 0.8], [high - t, high], SMOKED, {
    ...wood,
    grain: 'x',
  })
  for (const y of [
    [y0 - 1.4, y0],
    [y1, y1 + 1.4],
  ]) {
    for (const x of [
      [x0 - 2.2, x0 + 0.6],
      [x1 - 0.6, x1 + 2.2],
    ])
      kit.box('Renk', x, y, [0, high + 2.2], MATT, { gloss: 0.04, shade: false })
    kit.box('Renk', [x0 + 0.6, x1 - 0.6], y, [high - 0.6, high + 2.2], MATT, {
      gloss: 0.04,
      shade: false,
    })
  }
}
// A slim black foot along a wall.
export const foot = (kit, [x0, x1], y = 0) =>
  kit.box('Renk', [x0, x1], [y, y + 0.9], [0, 5], MATT, { shade: false, skip: '-y-z', gloss: 0.02 })

// Square black spots in a ceiling at height `z`, or a round one.
export function spot(kit, [x, y], z, lamps, { power = 1.4, beam = 3 } = {}) {
  kit.box('Renk', [x - 4.4, x + 4.4], [y - 4.4, y + 4.4], [z - 0.5, z], MATT, {
    skip: '+z',
    shade: false,
  })
  kit.at(
    [x, y, z - 0.6],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, -1],
    ],
    () =>
      kit.lathe(
        'Renk',
        [
          [3.3, 0],
          [0, 0],
        ],
        [255, 246, 224],
        { around: 18, gloss: -1 },
      ),
  )
  lamps.push({ at: kit.place([x, y, z - 2]), tone: LED, power, dir: [0, 0, -1], beam })
}

// One thing on a hanger that hangs across the rail: seen from the front it is narrow.
function garment(kit, [x, y, z], { long, wide, thick, tint, turn, flare }) {
  const rows = 9,
    cols = 12
  kit.turn([x, y, z], turn, () => {
    kit.skin(
      'Yün',
      Array.from({ length: rows }, (_, a) => {
        const h = a / (rows - 1),
          half = wide * (a === 0 ? 0.14 : 0.42 + 0.08 * smooth(0, 0.18, h) + flare * h),
          d = thick * (a === 0 ? 0.4 : 0.8 + 0.3 * h)
        return Array.from({ length: cols + 1 }, (_, b) => {
          const q = (b / cols) * 2 * Math.PI,
            fold = 1 + 0.22 * h * Math.sin(q * 5 + turn)
          return [
            d * Math.cos(q) * fold,
            half * Math.sin(q),
            -(a === 0 ? 0 : 3.5 * (1 - Math.min(1, h * 6)) + 2) - h * long,
          ]
        })
      }),
      (a, b) => tint.map((v) => v * (0.74 + 0.26 * Math.abs(Math.cos((b / cols) * 5 * Math.PI)))),
      {
        ring: true,
        out: (p, a) => [p[0], p[1] * 0.1, a ? 0 : 1],
        uv: (p) => [p[1] * 0.02, p[2] * 0.02],
      },
    )
    kit.tube(
      'Renk',
      [
        [0, 0, -1],
        [0, 0, 2.4],
        [0, 1.4, 4.2],
        [0, 0, 5.4],
        [0, -1.4, 4.4],
      ],
      0.22,
      MATT,
      { around: 4, gloss: 0.06 },
    )
  })
}
// A row of them on a black rail from x0 to x1. `tints` repeat with small differences.
export function hang(
  kit,
  [x0, x1],
  y,
  z,
  { long = 90, wide = 44, gap = 5.6, tints, seed = 1, flare = 0.04, thick = 1.9 },
) {
  const r = random(seed),
    count = Math.floor((x1 - x0 - 6) / gap)
  kit.rod('Renk', [x0, y, z], [x1, y, z], 1.1, MATT, { around: 10, gloss: 0.06 })
  for (let k = 0; k < count; k++) {
    // Now and then a hanger is missing.
    if (r() < 0.1) continue
    const tint = tints[Math.floor(k / 2.4 + r() * 1.2) % tints.length],
      tone = 0.88 + 0.24 * r()
    garment(kit, [x0 + 4 + (k + 0.5) * gap + (r() - 0.5) * 1.2, y, z - 5.4], {
      long: long * (0.9 + 0.14 * r()),
      wide: wide * (0.94 + 0.1 * r()),
      thick: thick * (0.85 + 0.35 * r()),
      tint: tint.map((v) => v * tone),
      turn: (r() - 0.5) * 12,
      flare,
    })
  }
}
// Folded knitwear in a pile.
export function folded(kit, [x, y, z], count, tints, seed, [w, d, h] = [26, 32, 4.6]) {
  const r = random(seed)
  for (let k = 0; k < count; k++) {
    const e = (r() - 0.5) * 1.2,
      tint = tints[(k + seed) % tints.length].map((v) => v * (0.9 + 0.2 * r()))
    kit.box(
      'Yün',
      [x - w / 2 + e, x + w / 2 + e],
      [y - d / 2, y + d / 2 + (r() - 0.5)],
      [z + k * h, z + (k + 1) * h - 0.25],
      tint,
      { soft: 1.3, cell: 14, scale: 0.02, shade: false },
    )
  }
}
// A print in a hairline frame: `draw` puts flat shapes on the paper.
export function print(kit, [x, z], [w, h], draw, { paper = [150, 134, 110], frame = MATT } = {}) {
  kit.at([x, 0, z], OUT, () => {
    // Without a shadow: two prints side by side would darken all of the wall between them.
    kit.box('Renk', [-w, w], [-h, h], [0.2, 2.8], frame, { gloss: 0.03, skip: '-z', shade: false })
    kit.box('Renk', [-w + 0.8, w - 0.8], [-h + 0.8, h - 0.8], [2.8, 2.9], paper, {
      cell: 16,
      shade: false,
      skip: '-z',
    })
    let level = 3
    draw({
      flat: (points, tint) =>
        kit.prism('Renk', points, [level, (level += 0.03)], tint, { backs: false }),
      arc: (r, from, to, [a, b], steps = 32) =>
        Array.from({ length: steps + 1 }, (_, k) => {
          const q = from + ((to - from) * k) / steps
          return [a + r * Math.cos(q), b + r * Math.sin(q)]
        }),
    })
  })
}
// A cushion given by its outer sides.
export const cushion = (kit, material, [x0, x1], [y0, y1], [z0, z1], tint, options) =>
  kit.at([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], UP, () =>
    soft(kit, material, [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], tint, options),
  )
// A sheer curtain, pushed together: soft waves that hang from a hidden track.
export function curtain(kit, [x0, x1], y, [z0, z1], tint, seed) {
  const r = random(seed),
    waves = Math.round((x1 - x0) / 7.4),
    cols = waves * 8,
    turn = r() * 6
  kit.skin(
    'Keten',
    Array.from({ length: 9 }, (_, a) => {
      const h = a / 8
      return Array.from({ length: cols + 1 }, (_, b) => {
        const u = b / cols,
          q = u * waves * 2 * Math.PI
        return [
          x0 + (x1 - x0) * u + 0.8 * Math.sin(2 * q + turn) * h,
          y + (3 + 1.1 * h) * Math.sin(q + 0.3 * h * Math.sin(u * 7 + turn)),
          z1 - (z1 - z0) * h,
        ]
      })
    }),
    (a, b) => tint.map((v) => v * (0.72 + 0.28 * (0.5 + 0.5 * Math.sin((b / 8) * 2 * Math.PI)))),
    { out: () => [0, 1, 0], uv: (p, a, b) => [b * 0.012, p[2] * 0.011] },
  )
}
