// The guest WC beside the hall: a modern half bath with a wash stand and a toilet, no shower. A
// stone counter floats along the ribbed wall opposite the door, the toilet hangs below the window.
// Light comes from a gap in the lowered ceiling, from the mirror and from below the counter.
// Sizes are plan centimetres.
import { SCALE, paint, random, unit } from './avlu-sekil.mjs'
import { rounded } from './avlu-kati.mjs'
import { strip } from './ev-esya.mjs'
import { herb } from './ev-mutfak.mjs'

const X = [899, 1084],
  Y = [719, 935],
  ROOF = 284,
  // The lowered ceiling. It ends short of the ribbed wall, light falls through the gap.
  PANEL = 274,
  GAP = 1075,
  // The box with the cistern: its front and its top.
  BOX = 917,
  LEDGE = 112,
  // Inner edges of the window, plan x and z.
  WINDOW = { x: [901, 1018], z: [152, 233] },
  // The frame of the door on this side.
  DOOR = { y: [718, 824], z: 231 },
  FLOOR = 1.1,
  UP = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  OUT = [
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  PALE = paint(178, 180, 181),
  GROUND = paint(143, 143, 142),
  COUNTER = paint(204, 205, 204),
  GRAPHITE = paint(82, 83, 87),
  JOINT = paint(70, 66, 61),
  ROOFING = paint(206, 204, 200),
  WOOD = [112, 72, 39],
  WHITE = [178, 177, 174],
  COAL = paint(56, 57, 61),
  SAND = paint(168, 163, 154),
  MATT = [1.5, 1.5, 1.7],
  LED = [1, 0.91, 0.77],
  CLEAR = [1, 0.97, 0.92],
  SHINE = [255, 236, 198]
// Frames that look at each wall: local x runs to the right, y comes out of the wall.
const WALL = {
  east: [
    [X[1], Y[0], 0],
    [
      [0, 1, 0],
      [-1, 0, 0],
      [0, 0, 1],
    ],
  ],
  west: [
    [X[0], Y[1], 0],
    [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
  ],
  rear: [
    [X[0], Y[0], 0],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  ],
  front: [
    [X[1], Y[1], 0],
    [
      [-1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ],
  ],
  box: [
    [X[1], BOX, 0],
    [
      [-1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ],
  ],
}
const on = (kit, side, draw) => kit.at(...WALL[side], draw)
// The counter on the ribbed wall. Local x counts from the rear wall.
const LONG = BOX - Y[0] - 0.9,
  BASIN = 72,
  TOP = 86,
  DEEP = 47,
  CABINET = [0.9, 132],
  MIRROR = { x: BASIN, z: 157, w: 54, h: 39, r: 7 }

// Parts of the stone picture without its hard diagonal edges: u and v from … to.
const CLEAN = [
    [0.2, 0.49, 0.76, 0.99],
    [0.53, 0.8, 0.01, 0.26],
    [0.52, 0.8, 0.76, 0.99],
    [0.2, 0.48, 0.01, 0.26],
  ],
  // For long narrow pieces that start at 0.
  LENGTH = { scale: 0.003, offset: [0.2, 0.9] }
function picked(k, [u0, u1], [v0, v1], scale = 0.0024) {
  const [a, b, c, d] = CLEAN[k % CLEAN.length],
    size = Math.min(scale, (b - a) / (u1 - u0), (d - c) / (v1 - v0))
  return { scale: size, offset: [a - u0 * size, c + v1 * size] }
}

// Lines from a to b, close enough for the light on them, with one on each mark.
export function lines(a, b, cell, marks = []) {
  const all = [a, ...marks.filter((v) => v > a + 0.01 && v < b - 0.01).sort((p, q) => p - q), b],
    out = [a]
  for (let k = 1; k < all.length; k++) {
    const n = Math.max(1, Math.ceil((all[k] - all[k - 1]) / cell))
    for (let i = 1; i <= n; i++) out.push(all[k - 1] + ((all[k] - all[k - 1]) * i) / n)
  }
  return out
}
// A flat sheet of stone, cut out at `holes` [u0, u1, v0, v1]. `at` places a point of it.
export function sheet(kit, material, [u0, u1], [v0, v1], at, normal, tint, options = {}) {
  const { holes = [], cell = 7, scale, offset } = { ...picked(0, [u0, u1], [v0, v1]), ...options },
    part = kit.part(material),
    us = lines(
      u0,
      u1,
      cell,
      holes.flatMap((h) => h.slice(0, 2)),
    ),
    vs = lines(
      v0,
      v1,
      cell,
      holes.flatMap((h) => h.slice(2)),
    ),
    ids = new Map(),
    point = (a, b) => {
      const key = a * 1000 + b
      if (!ids.has(key)) {
        const uv = [us[a] * scale + offset[0], -vs[b] * scale + offset[1]]
        ids.set(key, kit.point(part, at(us[a], vs[b]), normal, uv, tint, 0))
      }
      return ids.get(key)
    }
  for (let a = 1; a < us.length; a++)
    for (let b = 1; b < vs.length; b++) {
      const [u, v] = [(us[a] + us[a - 1]) / 2, (vs[b] + vs[b - 1]) / 2]
      if (holes.some((h) => u > h[0] && u < h[1] && v > h[2] && v < h[3])) continue
      const q = [point(a - 1, b - 1), point(a, b - 1), point(a, b), point(a - 1, b)]
      part.i.push(q[0], q[1], q[2], q[0], q[2], q[3])
    }
}
// Large slabs on a wall, floor or ceiling with hairline joints between them.
export function slabs(kit, u, v, at, normal, tint, { joints = [[], []], seed = 1, ...rest } = {}) {
  const r = random(seed),
    [us, vs] = [
      [u[0], ...joints[0], u[1]],
      [v[0], ...joints[1], v[1]],
    ]
  for (const [k, list] of joints.entries())
    for (const c of list) {
      const [a, b] = k ? [u, [c - 0.3, c + 0.3]] : [[c - 0.3, c + 0.3], v]
      sheet(kit, 'Renk', a, b, (p, q) => at(p, q, -0.5), normal, JOINT, { ...rest, cell: 30 })
    }
  for (let a = 1; a < us.length; a++)
    for (let b = 1; b < vs.length; b++) {
      const tone = 0.97 + 0.06 * r(),
        cut = (list, k) => [list[k - 1] + (k > 1 ? 0.1 : 0), list[k] - (k < list.length - 1 ? 0.1 : 0)]
      sheet(
        kit,
        'Taş',
        cut(us, a),
        cut(vs, b),
        (p, q) => at(p, q, 0),
        normal,
        tint.map((c) => c * tone),
        { ...picked(seed + a + 2 * b, cut(us, a), cut(vs, b)), ...rest },
      )
    }
}
export const upright = (p, q, d) => [p, 0.9 + d, q]
// Shadow of a box that is drawn in another way.
export function block(kit, [x0, x1], [y0, y1], [z0, z1]) {
  kit.solid(
    Array.from({ length: 8 }, (_, i) => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0]),
    [
      [0, 1, 3],
      [0, 3, 2],
      [4, 5, 7],
      [4, 7, 6],
      [0, 1, 5],
      [0, 5, 4],
      [2, 3, 7],
      [2, 7, 6],
      [0, 2, 6],
      [0, 6, 4],
      [1, 3, 7],
      [1, 7, 5],
    ],
  )
}
// A closed outline with round corners and a point in the middle of each side.
export function frame(w, h, r, steps = 6) {
  const out = rounded(
    [
      [-w, -h, r],
      [0, -h, 0],
      [w, -h, r],
      [w, 0, 0],
      [w, h, r],
      [0, h, 0],
      [-w, h, r],
      [-w, 0, 0],
    ],
    0,
    steps,
  )
  return out
}

// The niche in the box, as seen from the front: local x and z.
const NICHE = { x: [54, 82], z: [54, 100] }
function shell(kit, lamps) {
  slabs(kit, X, Y, (x, y, d) => [x, y, FLOOR + d], [0, 0, 1], GROUND, {
    joints: [[991.5], [827]],
    seed: 9,
    cell: 6,
  })
  on(kit, 'rear', () =>
    slabs(kit, [0, X[1] - X[0]], [FLOOR, PANEL], upright, [0, 1, 0], PALE, {
      joints: [[], [LEDGE + 2.6]],
      seed: 4,
    }),
  )
  const door = [Y[1] - DOOR.y[1] - 0.1, Y[1] - DOOR.y[0] + 1, 0, DOOR.z + 0.1]
  on(kit, 'west', () =>
    slabs(kit, [0, Y[1] - Y[0]], [FLOOR, PANEL], upright, [0, 1, 0], PALE, {
      joints: [[door[0]], [LEDGE + 2.6]],
      holes: [door],
      seed: 6,
    }),
  )
  // Around the window, then its reveal and a stone sill over the old one.
  const [a, b] = [X[1] - WINDOW.x[1], X[1] - WINDOW.x[0]]
  on(kit, 'front', () => {
    slabs(kit, [0, X[1] - X[0]], [LEDGE + 2.5, PANEL], upright, [0, 1, 0], PALE, {
      joints: [[a], []],
      holes: [[a, b, ...WINDOW.z]],
      seed: 7,
    })
    for (const [x, way] of [
      [a + 0.3, 1],
      [b - 0.3, -1],
    ])
      sheet(kit, 'Taş', [-6, 0.9], WINDOW.z, (y, z) => [x, y, z], [way, 0, 0], PALE)
    sheet(kit, 'Taş', [a, b], [-6, 0.9], (x, y) => [x, y, WINDOW.z[1] - 0.3], [0, 0, -1], PALE)
    kit.at([a - 4.2, -6, 148.8], UP, () =>
      kit.box('Taş', [0, b - a + 5.1], [0, 10.4], [0, 5.2], COUNTER, {
        ...LENGTH,
        cell: 9,
        skip: '-y-x',
      }),
    )
  })
  ceiling(kit, lamps)
  box(kit, lamps)
}
function ceiling(kit, lamps) {
  sheet(kit, 'Sıva', [X[0], GAP], Y, (x, y) => [x, y, PANEL], [0, 0, -1], ROOFING, {
    cell: 8,
    scale: SCALE.Sıva,
  })
  block(kit, [X[0], GAP], Y, [PANEL, PANEL + 1.6])
  sheet(kit, 'Renk', Y, [PANEL, ROOF], (y, z) => [GAP, y, z], [1, 0, 0], ROOFING, { cell: 12 })
  sheet(kit, 'Renk', [GAP, X[1]], Y, (x, y) => [x, y, ROOF - 0.4], [0, 0, -1], ROOFING, { cell: 12 })
  for (const [y, way] of [
    [Y[0] + 0.9, 1],
    [Y[1] - 0.9, -1],
  ])
    sheet(kit, 'Renk', [GAP, X[1]], [PANEL, ROOF], (x, z) => [x, y, z], [0, way, 0], PALE)
  // The line of light lies on the panel, out of sight.
  for (let y = Y[0] + 9; y < Y[1]; y += 18)
    lamps.push({ at: [GAP + 1.4, y, PANEL + 4], tone: LED, power: 1.1 })
  // Square black spots, flush with the panel.
  for (const [x, y] of [
    [946, 772],
    [946, 862],
    [1016, 772],
    [1016, 862],
  ]) {
    lamps.push({ at: [x, y, PANEL - 2], tone: CLEAR, power: 0.9, dir: [0, 0, -1], beam: 3 })
    kit.box('Renk', [x - 4.6, x + 4.6], [y - 4.6, y + 4.6], [PANEL - 0.5, PANEL], MATT, {
      skip: '+z',
      shade: false,
    })
    kit.at(
      [x, y, PANEL - 0.6],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, -1],
      ],
      () =>
        kit.lathe(
          'Renk',
          [
            [3.5, 0],
            [0, 0],
          ],
          [255, 250, 236],
          { around: 20, gloss: -1 },
        ),
    )
  }
}
// The box with the cistern: dark slabs, a pale ledge and an oak niche with its own light.
function box(kit, lamps) {
  const [x0, x1] = NICHE.x,
    [z0, z1] = NICHE.z,
    wide = X[1] - X[0],
    deep = -14
  on(kit, 'box', () => {
    slabs(kit, [0, wide], [FLOOR, LEDGE], upright, [0, 1, 0], GRAPHITE, {
      holes: [[x0, x1, z0, z1]],
      joints: [[], []],
      cell: 6,
      seed: 12,
    })
    for (const [x, z] of [
      [
        [0, x0],
        [0, LEDGE],
      ],
      [
        [x1, wide],
        [0, LEDGE],
      ],
      [
        [x0, x1],
        [0, z0],
      ],
      [
        [x0, x1],
        [z1, LEDGE],
      ],
    ])
      block(kit, x, [-17, 0.8], z)
    const oak = { cell: 6, shade: false, offset: [0.2, 0.55] },
      e = 1.1
    kit.box('Meşe', [x0, x1], [deep, deep + 1], [z0, z1], WOOD, { ...oak, skip: '-y' })
    for (const x of [
      [x0, x0 + e],
      [x1 - e, x1],
    ])
      kit.box('Meşe', x, [deep, 1.2], [z0, z1], WOOD, { ...oak, skip: '-y' })
    for (const z of [
      [z0, z0 + e],
      [z1 - e, z1],
    ])
      kit.box('Meşe', [x0, x1], [deep, 1.2], z, WOOD, { ...oak, grain: 'x', skip: '-y' })
    strip(kit, [x0 + 2, x1 - 2], deep + 2, z1 - e, lamps, {
      power: 0.06,
      tone: LED,
      step: 9,
    })
    paper(kit, (x0 + x1) / 2, deep, z0 + e)
  })
  kit.at([X[0], BOX - 2, LEDGE], UP, () =>
    kit.box('Taş', [0, wide], [0, Y[1] - BOX + 2], [0, 2.6], COUNTER, {
      ...LENGTH,
      cell: 8,
      skip: '-z+y',
    }),
  )
}
// One roll on a black bar, two on the shelf above it.
export function paper(kit, x, y, z) {
  const roll = (at, axes) =>
      kit.at(at, axes, () => {
        kit.lathe(
          'Sıva',
          [
            [2, 0],
            [2, 0],
            [5.3, 0],
            [5.3, 0],
            [5.3, 9.8],
            [5.3, 9.8],
            [2, 9.8],
          ],
          WHITE,
          { around: 28, uv: (p) => [p[0] * 0.01, p[2] * 0.01] },
        )
        kit.lathe(
          'Renk',
          [
            [2, 9.7],
            [1.9, 0.2],
          ],
          [66, 50, 34],
          { around: 14 },
        )
      }),
    shelf = z + 21
  kit.box('Renk', [x - 12.9, x + 12.9], [y + 1, y + 13.4], [shelf, shelf + 0.8], MATT, { gloss: 0.03 })
  for (const s of [-1, 1]) roll([x + s * 6, y + 7.4, shelf + 0.8], UP)
  kit.rod('Renk', [x - 12.9, y + 8, z + 9.6], [x + 12.9, y + 8, z + 9.6], 0.8, MATT, { gloss: 0.04 })
  roll(
    [x - 4.9, y + 8, z + 8.4],
    [
      [0, 1, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
  )
  kit.box('Sıva', [x - 4.8, x + 4.8], [y + 13.2, y + 13.4], [z + 1.6, z + 8.4], WHITE, {
    shade: false,
    scale: 0.01,
  })
}

// Upright ribs of dark stone. They end behind the mirror, where nobody sees them.
function ribs(kit) {
  const count = 58,
    w = (Y[1] - Y[0] - 1.8) / count,
    { x, z, w: half, h } = MIRROR
  for (let k = 0; k < count; k++) {
    const mid = 0.9 + (k + 0.5) * w,
      low = mid > LONG ? LEDGE + 2.6 : TOP,
      runs =
        Math.abs(mid - x) < half - 9
          ? [
              [low, z - h + 7],
              [z + h - 7, ROOF],
            ]
          : [[low, ROOF]],
      tone = 0.94 + 0.12 * (((k * 5) % 7) / 6)
    for (const [z0, z1] of runs)
      kit.skin(
        'Taş',
        lines(z0, z1, 5).map((v) =>
          Array.from({ length: 8 }, (_, b) => {
            const a = Math.PI * (1 - b / 7)
            return [mid + 0.485 * w * Math.cos(a), 0.2 + 1.45 * Math.sin(a) ** 0.8, v]
          }),
        ),
        // Little light gets into the grooves.
        (a, b) =>
          GRAPHITE.map((c) => 0.72 * c * tone * (0.3 + 0.7 * Math.sin((Math.PI * b) / 7) ** 0.7)),
        {
          out: (_, a, b) => [Math.cos(Math.PI * (1 - b / 7)), 0.6, 0],
          uv: (p) => [
            0.21 + (p[0] - mid) * 0.0024 + ((k * 0.37) % 1) * 0.27,
            0.99 - (p[2] - TOP) * 0.00115,
          ],
        },
      )
  }
  kit.box('Renk', [0, Y[1] - Y[0]], [0, 0.2], [TOP, ROOF], MATT, {
    cell: 300,
    shade: false,
    skip: '-y',
  })
  // Below the counter the wall is plain.
  slabs(kit, [0, LONG], [FLOOR, TOP], upright, [0, 1, 0], GRAPHITE, { seed: 15 })
}
function washstand(kit, lamps) {
  on(kit, 'east', () => {
    ribs(kit)
    counter(kit)
    // One wide drawer without a handle hangs below a dark gap.
    const [a, b] = CABINET,
      front = DEEP - 3
    kit.box('Meşe', [a, b], [0.9, front - 2], [46, 74], WOOD, {
      cell: 10,
      skip: '-y+y',
      grain: 'x',
      offset: [0.1, 0.3],
    })
    kit.box('Meşe', [a, b], [front - 2, front], [46, 74], WOOD, {
      cell: 8,
      soft: 0.2,
      grain: 'x',
      skip: '-y',
      shade: false,
      scale: 0.0071,
      offset: [0.03, 0.62],
    })
    kit.box('Renk', [a, b - 3], [front - 3.4, front - 3], [74, TOP - 8], MATT, { shade: false })
    kit.box('Renk', [b - 3.4, b - 3], [0.9, front - 3], [74, TOP - 8], MATT, { shade: false })
    strip(kit, [a + 5, b - 5], 9, 45.8, lamps, { power: 0.18, tone: LED, step: 22 })
    tap(kit)
    mirror(kit, lamps)
    pendant(kit, [165, 25], lamps)
    kit.at([18, 21, TOP], UP, () => soap(kit))
    towels(kit, [119, 22, TOP])
    kit.at([172, 27, TOP], UP, () => greenery(kit))
  })
  // The hand towel hangs on the side wall, close to the basin.
  on(kit, 'rear', () => {
    const [a, b, z] = [103, 131, 116]
    rail(kit, [a, b], 5.4, z)
    drape(kit, [a + 4, b - 4], 5.4, z + 0.5, [42, 34], SAND, 3)
  })
}
function counter(kit) {
  const [w, d] = [29, 15],
    y = 26.5,
    // The round corners of the basin are cut from a piece just as large as the hole in the sheet.
    [px, py] = [w + 3, d + 3],
    look = LENGTH,
    top = (x, q) => [x, q, TOP],
    hole = [BASIN - px, BASIN + px, y - py, y + py]
  sheet(kit, 'Taş', [0.9, LONG], [0.9, DEEP], top, [0, 0, 1], COUNTER, {
    ...look,
    cell: 6,
    holes: [hole],
  })
  kit.at([BASIN, y, 0], UP, () => {
    const uv = (p) => [
      (p[0] + BASIN) * look.scale + look.offset[0],
      -(p[1] + y) * look.scale + look.offset[1],
    ]
    const rim = [
      ...lines(-px, px, 6)
        .slice(0, -1)
        .map((v) => [v, -py]),
      ...lines(-py, py, 6)
        .slice(0, -1)
        .map((v) => [px, v]),
      ...lines(-px, px, 6)
        .slice(0, -1)
        .map((v) => [-v, py]),
      ...lines(-py, py, 6)
        .slice(0, -1)
        .map((v) => [-px, -v]),
    ]
    kit.prism('Taş', rim, [TOP, TOP], COUNTER, { holes: [frame(w, d, 5)], backs: false, uv })
    // The basin is carved from the dark stone of the wall: steep sides, a floor that falls to a slot.
    const levels = [
      [w, d, 5, TOP],
      [w - 0.3, d - 0.3, 4.8, TOP - 0.5],
      [w - 0.9, d - 0.9, 4.6, TOP - 4],
      [w - 1.6, d - 1.6, 4.4, TOP - 7.4],
      [w - 2.8, d - 2.8, 4, TOP - 8.7],
      [w - 5, d - 5, 3.4, TOP - 9.2],
      [w - 13, d - 9, 1.6, TOP - 9.6],
      [w - 20, 0.9, 0.3, TOP - 9.9],
    ]
    kit.skin(
      'Taş',
      levels.map(([a, b, r, z]) => [...frame(a, b, r), frame(a, b, r)[0]].map(([p, q]) => [p, q, z])),
      // The sides lie in their own shade, the floor less so.
      (a) => GRAPHITE.map((c) => c * [1.5, 1, 0.55, 0.5, 0.62, 0.8, 0.86, 0.6][a]),
      {
        ring: true,
        out: ([p, q], a) => (a < 5 ? [-p / w, (-q / d) * 1.2, 0.25] : [0, 0, 1]),
        uv,
      },
    )
    kit.box('Renk', [-9.4, 9.4], [-1, 1], [TOP - 10, TOP - 9.75], MATT, { shade: false, gloss: 0.04 })
  })
  // Front and lower side of the slab.
  kit.at([0, 0, TOP - 8], UP, () =>
    kit.box('Taş', [0.9, LONG], [0.9, DEEP], [0, 8], COUNTER, {
      ...look,
      cell: 7,
      skip: '+z-z-y-x+x',
      shade: false,
    }),
  )
  // Its lower side shows beside the drawer and in front of it.
  for (const [xs, ys] of [
    [
      [CABINET[1] - 4, LONG],
      [0.9, DEEP],
    ],
    [
      [0.9, CABINET[1] - 4],
      [DEEP - 6.4, DEEP],
    ],
  ])
    sheet(kit, 'Taş', xs, ys, (x, q) => [x, q, TOP - 8], [0, 0, -1], COUNTER, LENGTH)
  for (const [xs, ys] of [
    [
      [0.9, BASIN - w],
      [0.9, DEEP],
    ],
    [
      [BASIN + w, LONG],
      [0.9, DEEP],
    ],
    [
      [BASIN - w, BASIN + w],
      [0.9, y - d],
    ],
    [
      [BASIN - w, BASIN + w],
      [y + d, DEEP],
    ],
  ])
    block(kit, xs, ys, [TOP - 8, TOP - 0.2])
}
// A black tap from the wall: a flat plate, a straight spout and one lever.
function tap(kit) {
  const z = 104,
    y = 1.5
  kit.at([BASIN, y, z], OUT, () =>
    kit.prism('Renk', frame(10.5, 2.9, 2.8), [0, 1], MATT, { gloss: 0.05, backs: false }),
  )
  kit.tube(
    'Renk',
    [
      [BASIN - 5, y, z],
      [BASIN - 5, y + 17, z],
      [BASIN - 5, y + 18.6, z - 0.4],
      [BASIN - 5, y + 19.4, z - 1.8],
      [BASIN - 5, y + 19.4, z - 3.4],
    ],
    1.1,
    MATT,
    { around: 14, gloss: 0.05 },
  )
  kit.rod('Renk', [BASIN + 6, y, z], [BASIN + 6, y + 4.4, z], 1.7, MATT, { around: 20, gloss: 0.05 })
  kit.rod('Renk', [BASIN + 6, y + 3.4, z], [BASIN + 6, y + 9.4, z + 0.6], 0.5, MATT, { gloss: 0.07 })
}
// What the glass shows, seen from the door: pale walls, the door, the towels and the print.
const SEEN = {
  // On the wall with the door: plan y from … to, z from … to and the colour.
  door: [
    [717, 825, 0, 231, [38, 20, 9]],
    [725, 817, 0, 224, [96, 55, 25]],
    [731, 745, 91, 109, [3, 3, 3]],
    [847, 893, 50, 180, [44, 41, 37]],
    [860, 889, 112, 165, [128, 122, 112]],
    [851, 880, 71, 102, [9, 9, 10]],
  ],
  // On the rear wall: plan x and z.
  rear: [
    [926, 984, 111, 189, [6, 6, 6]],
    [927, 983, 112, 188, [150, 138, 120]],
    [935, 961, 128, 160, [16, 17, 19]],
    [957, 972, 156, 172, [96, 50, 28]],
  ],
  front: [[...WINDOW.x, ...WINDOW.z, [44, 54, 84]]],
}
function reflection(x, z) {
  const eye = [932, 775, 155],
    glass = X[1] - 6,
    back = 2 * glass - eye[0],
    way = [glass - back, Y[0] + x - eye[1], z - eye[2]],
    hit = (at, k) => {
      const t = (at - [back, eye[1], eye[2]][k]) / way[k]
      return t > 1 ? t : Infinity
    },
    far = [hit(X[0], 0), hit(Y[0], 1), hit(Y[1], 1), hit(PANEL, 2)],
    k = far.indexOf(Math.min(...far)),
    [px, py, pz] = [back, ...eye.slice(1)].map((v, q) => v + way[q] * far[k])
  if (k === 3) return [150, 141, 128]
  const u = k ? px : py,
    thing = SEEN[['door', 'rear', 'front'][k]].findLast(
      ([a, b, c, d]) => u > a && u < b && pz > c && pz < d,
    ),
    light = (k ? 0.84 : 1) * (0.64 + 0.36 * Math.min(1, Math.max(0, pz / 230)))
  return thing ? thing[4] : [128, 122, 112].map((v) => v * light)
}
function mirror(kit, lamps) {
  const { x, z, w, h, r } = MIRROR
  kit.at([x, 1.2, z], OUT, () => {
    // It stands off the wall on a body of light.
    kit.prism('Renk', frame(w - 5, h - 5, r), [0, 2.2], SHINE, { gloss: -1, backs: false })
    kit.prism('Renk', frame(w, h, r), [2.2, 4.4], MATT, {
      gloss: 0.04,
      holes: [frame(w - 0.4, h - 0.4, r - 0.3)],
    })
    // Rows across the glass, shorter where the corners are round.
    const part = kit.part('Renk'),
      [gw, gh, gr] = [w - 0.4, h - 0.4, r - 0.3],
      rows = [
        ...Array.from({ length: 6 }, (_, k) => -gh + gr * (1 - Math.cos((k * Math.PI) / 10))),
        ...lines(-gh + gr, gh - gr, 1.5).slice(1, -1),
        ...Array.from({ length: 6 }, (_, k) => gh - gr * (1 - Math.sin((k * Math.PI) / 10))),
      ].sort((a, b) => a - b),
      cols = 72,
      grid = rows.map((v) => {
        const over = Math.max(0, Math.abs(v) - (gh - gr)),
          half = gw - gr + Math.sqrt(Math.max(0, gr * gr - over * over))
        return Array.from({ length: cols + 1 }, (_, k) => {
          const u = (k / cols) * 2 * half - half,
            sum = [0, 0, 0]
          for (const a of [-1.2, 0, 1.2])
            for (const b of [-1.2, 0, 1.2])
              reflection(x + u + a, z + v + b).forEach((c, q) => (sum[q] += c / 9))
          return kit.point(part, [u, v, 4.3], [0, 0, 1], [0, 0], sum, -1)
        })
      })
    for (let a = 1; a < grid.length; a++)
      for (let b = 1; b <= cols; b++) {
        const q = [grid[a - 1][b - 1], grid[a - 1][b], grid[a][b], grid[a][b - 1]]
        part.i.push(q[0], q[1], q[2], q[0], q[2], q[3])
      }
    // A frosted band of light in the glass, and the button for it.
    kit.prism('Renk', frame(w - 3.4, h - 3.4, r - 2.6), [4.3, 4.5], SHINE, {
      gloss: -1,
      backs: false,
      holes: [frame(w - 4.6, h - 4.6, r - 3.4)],
    })
    kit.at([0, -h + 8, 4.5], UP, () =>
      kit.lathe(
        'Renk',
        [
          [1.1, 0],
          [0.75, 0],
        ],
        SHINE,
        { around: 18, gloss: -1 },
      ),
    )
  })
  const path = [...frame(w + 1, h + 1, r + 1, 2)],
    round = 2 * (2 * w + 2 * h),
    count = 44
  // Evenly spaced along the edge.
  let k = 0,
    gone = 0,
    next = 0
  while (next < round && k < path.length) {
    const [a, b] = [path[k], path[(k + 1) % path.length]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    while (next <= gone + d && next < round) {
      const t = d ? (next - gone) / d : 0
      lamps.push({
        at: kit.place([x + a[0] + (b[0] - a[0]) * t, 4.2, z + a[1] + (b[1] - a[1]) * t]),
        tone: LED,
        power: 0.11,
      })
      next += round / count
    }
    gone += d
    k++
  }
  // The band lights the counter and whoever stands before it.
  for (const s of [-1, 0, 1])
    for (const v of [-1, 1])
      lamps.push({ at: kit.place([x + s * (w - 6), 9, z + v * (h - 4)]), tone: LED, power: 0.07 })
}
// A slim black tube with an opal end over the free part of the counter.
function pendant(kit, [x, y], lamps) {
  kit.rod('Renk', [x, y, PANEL - 1.4], [x, y, PANEL], 4.6, MATT, { around: 24, gloss: 0.04 })
  kit.rod('Renk', [x, y, 184], [x, y, PANEL - 1], 0.22, MATT, { around: 6 })
  kit.rod('Renk', [x, y, 160], [x, y, 185], 2.7, MATT, { around: 24, gloss: 0.05 })
  kit.at([x, y, 143], UP, () =>
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [1.9, 0.1],
        [2.4, 0.6],
        [2.5, 1.4],
        [2.5, 17],
      ],
      [255, 240, 212],
      { around: 24, gloss: -1 },
    ),
  )
  lamps.push({ at: kit.place([x, y, 141]), tone: LED, power: 0.16 })
  lamps.push({ at: kit.place([x, y, 152]), tone: LED, power: 0.1 })
}
export function soap(kit) {
  // Two plain bottles on a slim black tray.
  kit.prism('Renk', frame(10.5, 5, 2), [0, 0.9], MATT, { gloss: 0.03 })
  for (const [x, tint, h] of [
    [-4.8, COAL, 14],
    [4.8, SAND, 14],
  ])
    kit.at([x, 0, 0.9], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [3.4, 0],
          [3.5, 0.2],
          [3.5, h - 0.4],
          [3.3, h],
          [0, h],
        ],
        tint,
        { around: 26, gloss: 0.03 },
      )
      kit.rod('Renk', [0, 0, h], [0, 0, h + 1.2], 1.3, MATT, { around: 16, gloss: 0.05 })
      kit.rod('Renk', [0, 0, h + 1], [0, 0, h + 3.4], 0.42, MATT, { around: 8 })
      kit.box('Renk', [-0.7, 0.7], [-0.9, 4.4], [h + 3.2, h + 4.2], MATT, {
        soft: 0.2,
        shade: false,
        gloss: 0.05,
      })
    })
}
export function towels(kit, [x, y, z]) {
  for (const [k, tint] of [COAL, SAND].entries())
    kit.box(
      'Döşemelik',
      [x - 8, x + 8],
      [y - 11 + k * 0.3, y + 11 - k * 0.4],
      [z + k * 3.1, z + k * 3.1 + 3],
      tint,
      {
        soft: 1.1,
        cell: 5,
        scale: 0.045,
      },
    )
}
// Eucalyptus in a dark cylinder.
export function greenery(kit) {
  const r = random(21)
  kit.lathe(
    'Renk',
    [
      [0, 0],
      [4.6, 0],
      [4.8, 0.3],
      [4.8, 19],
      [4.2, 19],
      [4.1, 16],
      [0, 16],
    ],
    COAL,
    { around: 28, gloss: 0.03 },
  )
  for (let k = 0; k < 7; k++) {
    const turn = k * 2.4 + 0.5,
      lean = 5 + 9 * r(),
      high = 24 + 14 * r(),
      c = [Math.cos(turn), Math.sin(turn)],
      at = (t) => [c[0] * lean * t * t, c[1] * lean * t * t * 0.8, 16 + high * t]
    kit.tube('Renk', [at(0), at(0.35), at(0.7), at(1)], (q) => 0.28 - 0.06 * q, paint(98, 84, 62), {
      around: 5,
    })
    for (let q = 0; q < 9; q++)
      for (const s of [-1, 1]) {
        const t = 0.22 + q * 0.093,
          p = at(t),
          a = turn + s * 1.5 + q * 1.3 + r() * 0.5,
          long = 4.4 - 2.2 * t + r(),
          half = long * 0.36,
          d = [Math.cos(a), Math.sin(a) * 0.9, 0.28 + 0.3 * r()],
          side = [-Math.sin(a), Math.cos(a), 0],
          tone = 0.75 + 0.6 * r(),
          leaf = (u, v) => [0, 1, 2].map((n) => p[n] + d[n] * long * u + side[n] * half * v)
        kit.face(
          'Renk',
          [
            leaf(0, 0),
            leaf(0.3, 0.8),
            leaf(0.65, 0.95),
            leaf(1, 0),
            leaf(0.65, -0.95),
            leaf(0.3, -0.8),
          ],
          unit([d[0] * -0.3, d[1] * -0.3, 1]),
          paint(52, 72, 52).map((v) => v * tone),
        )
      }
  }
}

// A closed outline like a soft square: straight at the wall, gently round in front.
function outline(w, back, long, steps = 28) {
  const out = [],
    straight = long - w * 1.12
  out.push([0, back], [w * 0.8, back], [w * 0.97, back + 1.4])
  for (let k = 0; k <= steps; k++) {
    const a = (k / steps) * Math.PI,
      c = Math.cos(a)
    out.push([
      w * Math.sign(c) * Math.abs(c) ** 0.66,
      straight + (long - straight) * Math.sin(a) ** 0.74,
    ])
  }
  out.push([-w * 0.97, back + 1.4], [-w * 0.8, back], [0, back])
  return out
}
export function loft(kit, levels, tint) {
  const rows = levels.map(([w, back, long, z]) => outline(w, back, long).map(([x, y]) => [x, y, z])),
    core = levels.map(([, back, long, z], k) => {
      const up = levels[Math.min(k + 1, levels.length - 1)],
        down = levels[Math.max(k - 1, 0)]
      return [0, (back + long) / 2, z, down[0] - up[0], up[3] - down[3]]
    })
  const [w, back, long, z] = levels.at(-1)
  for (const s of [0.6, 0]) {
    const m = (back + long) / 2
    rows.push(outline(w, back, long).map(([x, y]) => [x * s, m + (y - m) * s, z + 0.2 * (1 - s)]))
    core.push([0, m, z, 1, 0.02])
  }
  kit.skin('Renk', rows, tint, {
    ring: true,
    gloss: 0.02,
    out: (p, a) => {
      const [x, y, , fall, rise] = core[a],
        side = unit([p[0] - x, p[1] - y, 0]),
        h = Math.hypot(fall, rise) || 1
      return [side[0] * (rise / h), side[1] * (rise / h), fall / h + 1e-3]
    },
  })
  for (let a = 1; a < rows.length; a++)
    for (let b = 3; b < rows[0].length; b += 3) {
      const q = [rows[a - 1][b - 3], rows[a - 1][b], rows[a][b], rows[a][b - 3]].map((v) =>
        kit.place(v),
      )
      kit.solids.push(q[0], q[1], q[2], q[0], q[2], q[3])
    }
}
// `x` is its middle along the box, `brush` that of the brush beside it. Here it lies below the
// middle of the window. Local y comes out of the box.
export function toilet(kit, x = X[1] - 959.5, brush = X[1] - 915) {
  kit.at([x, 0.9, 0], UP, () => {
    const body = []
    for (let k = 0; k <= 12; k++) {
      const s = Math.sin(((k / 12) * Math.PI) / 2)
      body.push([11 + 6.6 * s ** 0.8, 0, 30 + 21.4 * s ** 0.7, 14 + (25.4 * k) / 12])
    }
    loft(kit, [[8, 0, 22, 13], ...body, [17.4, 0, 51.2, 39.8]], WHITE)
    // A slim seat and lid with a hair of shadow between them.
    const slab = (w, back, long, z0, z1) => [
      [w - 0.5, back + 0.4, long - 0.5, z0],
      [w, back, long, z0 + 0.4],
      [w, back, long, z1 - 0.6],
      [w - 0.3, back + 0.2, long - 0.3, z1 - 0.2],
      [w - 0.9, back + 0.7, long - 0.9, z1],
    ]
    loft(kit, slab(17.9, 5, 52, 40.3, 41.7), WHITE)
    loft(kit, slab(18, 4.6, 52.3, 42, 43.9), WHITE)
    kit.rod('Renk', [-9, 3.6, 41.8], [9, 3.6, 41.8], 1.1, WHITE, { gloss: 0.03 })
    // Black flush plate with a large and a small key, flush with the slab.
    kit.at([0, 0, 97], OUT, () => {
      kit.prism('Renk', frame(12.2, 8, 0.8), [0, 0.6], MATT, { gloss: 0.03, backs: false })
      for (const [x, w] of [
        [-3.9, 7],
        [7.3, 3.8],
      ])
        kit.at([x, 0, 0.6], UP, () =>
          kit.prism(
            'Renk',
            frame(w, 6.7, 0.5),
            [0, 0.35],
            MATT.map((v) => v * 2.4),
            { gloss: 0.05, backs: false },
          ),
        )
    })
  })
  // The brush hangs on the box in a black tube.
  kit.at([brush, 6.2, 16], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [4.1, 0],
        [4.3, 0.3],
        [4.3, 25],
        [3.9, 25.4],
        [0, 25.4],
      ],
      MATT,
      { around: 26, gloss: 0.04 },
    )
    kit.rod('Renk', [0, 0, 25], [0, 0, 35], 1, MATT, { around: 16, gloss: 0.06 })
  })
}
// A slim square bar on two short feet.
export function rail(kit, [a, b], y, z) {
  const bar = { shade: false, gloss: 0.05 }
  kit.box('Renk', [a, b], [y - 0.5, y + 0.5], [z - 0.5, z + 0.5], MATT, bar)
  for (const x of [a + 0.5, b - 0.5])
    kit.box('Renk', [x - 0.5, x + 0.5], [0.9, y - 0.5], [z - 0.5, z + 0.5], MATT, bar)
}
// Cloth over a bar: `long` are the lengths in front and behind.
export function drape(kit, [x0, x1], y, z, [front, behind], tint, seed, d = 1) {
  const r = random(seed),
    turn = r() * 6,
    line = []
  for (let k = 0; k <= 7; k++) line.push([y + d, z - front * (1 - k / 7), 1])
  line.push([y + d * 0.7, z + d * 0.6, 0.7], [y, z + d * 0.9, 0], [y - d * 0.7, z + d * 0.6, -0.7])
  for (let k = 0; k <= 5; k++) line.push([y - d, z - (behind * k) / 5, -1])
  const cols = 14
  kit.skin(
    'Döşemelik',
    line.map(([py, pz, way]) =>
      Array.from({ length: cols + 1 }, (_, b) => {
        const u = b / cols,
          hang = Math.min(1, Math.max(0, (z - pz) / 16)),
          fold = 0.35 * hang * Math.sin(u * 9 + turn)
        return [
          (x0 + x1) / 2 + (u - 0.5) * (x1 - x0) * (1 - 0.02 * hang),
          Math.max(1.2, py + way * 0.3 * hang + fold),
          pz,
        ]
      }),
    ),
    (a) => (a === 1 ? tint.map((v) => v * 0.8) : tint),
    {
      out: (_, a) => [0, line[a][2], Math.abs(line[a][2]) < 0.9 ? 1 : 0.02],
      uv: (p) => [p[0] * 0.045, p[2] * 0.045],
    },
  )
}
// Flat black towel warmer beside the door.
function warmer(kit) {
  on(kit, 'west', () => {
    const [x0, x1] = [42, 88],
      flat = { shade: false, gloss: 0.04 }
    for (const x of [x0 + 1.6, x1 - 1.6]) {
      kit.box('Renk', [x - 1.6, x + 1.6], [5, 7.4], [50, 180], MATT, { ...flat, soft: 0.3 })
      for (const z of [64, 166])
        kit.box('Renk', [x - 0.8, x + 0.8], [0.9, 5], [z - 0.8, z + 0.8], MATT, flat)
    }
    for (let q = 0; q < 12; q++)
      if (q % 6 < 5)
        kit.box('Renk', [x0 + 3.2, x1 - 3.2], [5.6, 6.8], [56 + q * 10.4, 60 + q * 10.4], MATT, flat)
    drape(kit, [x0 + 4, x1 - 13], 6.2, 160.6 + 4, [52, 36], WHITE, 4, 1.4)
    drape(kit, [x0 + 13, x1 - 4], 6.2, 97.6 + 4, [30, 24], COAL, 8, 1.4)
  })
}
// A roller blind, a hand's breadth out of its case.
function blind(kit) {
  const [x0, x1] = [WINDOW.x[0] + 1, WINDOW.x[1] - 1]
  kit.box('Renk', [x0, x1], [935.4, 940.6], [226.4, 232.6], MATT, { gloss: 0.03, shade: false })
  sheet(kit, 'Keten', [x0 + 1, x1 - 1], [208, 226.6], (x, z) => [x, 937.6, z], [0, -1, 0], SAND, {
    scale: 0.02,
  })
  kit.box('Renk', [x0 + 1, x1 - 1], [936.9, 938.3], [206.4, 208], MATT, { gloss: 0.04, shade: false })
}
// A large print in a hairline frame: three plain shapes on warm paper.
function picture(kit) {
  on(kit, 'rear', () =>
    kit.at([56, 0.9, 150], OUT, () => {
      const [w, h] = [29, 39],
        flat = (points, z, tint) => kit.prism('Renk', points, [z, z], tint, { backs: false }),
        arc = (r, from, to, [x, y]) =>
          Array.from({ length: 33 }, (_, k) => {
            const a = from + ((to - from) * k) / 32
            return [x + r * Math.cos(a), y + r * Math.sin(a)]
          })
      kit.box('Renk', [-w, w], [-h, h], [0, 2.4], MATT, { gloss: 0.03, skip: '-z' })
      kit.box('Renk', [-w + 0.8, w - 0.8], [-h + 0.8, h - 0.8], [2.4, 2.5], paint(214, 206, 192), {
        cell: 12,
        shade: false,
        skip: '-z',
      })
      // An arch, a disc above it and a bowl that carries both.
      flat([...arc(12, 0, Math.PI, [-3, -3]), [-15, -22], [9, -22]], 2.6, paint(72, 74, 78))
      flat(arc(7.4, 0, 2 * Math.PI, [9, 14.5]).slice(0, -1), 2.62, paint(164, 112, 82))
      flat(arc(14, Math.PI, 2 * Math.PI, [4, -10]), 2.64, paint(176, 160, 138))
      kit.box('Renk', [-20, 20], [-24.4, -24], [2.5, 2.62], paint(72, 74, 78), { shade: false })
    }),
  )
}
function ledge(kit) {
  const z = LEDGE + 2.6
  herb(kit, [1058, 925.4, z], 6.6, 24, 44, paint(38, 60, 34), COAL)
  // A smooth pebble with scent beside it.
  kit.at([1034, 925.4, z], UP, () =>
    kit.lathe(
      'Renk',
      Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * Math.PI
        return [5.2 * Math.sin(a), 3.4 * (1 - Math.cos(a))]
      }),
      SAND,
      { around: 26, gloss: 0.02 },
    ),
  )
}
// The bin stands below the free part of the counter.
function bin(kit) {
  kit.at([1062, 884, FLOOR], UP, () =>
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [10.4, 0],
        [10.6, 0.3],
        [10.6, 25],
        [10.6, 25],
        [10.2, 25.3],
        [10.2, 25.8],
        [10.6, 26],
        [10.6, 28.6],
        [10.2, 29],
        [0, 29],
      ],
      COAL,
      { around: 32, gloss: 0.03 },
    ),
  )
}

export function restroom(kit, lamps) {
  shell(kit, lamps)
  washstand(kit, lamps)
  on(kit, 'box', () => toilet(kit))
  warmer(kit)
  blind(kit)
  picture(kit)
  ledge(kit)
  bin(kit)
}
