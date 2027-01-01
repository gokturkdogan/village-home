// The last stretch of the road around the valley and the yard at its end, after the photos: the hut of
// corrugated iron with the container, the cart and the cabbages, the wall with painted stones, the
// hoist that brings the tea up from the valley, flowers in buckets. Places: src/vadi.ts.
import { paint, unit } from './avlu-sekil.mjs'
import { duvar, stick, under } from './ince-esya.mjs'
import { GREY, PALE, blocks, strip } from './ince-ortak.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { dye, shade } from './koy-sekil.mjs'
import { CONCRETE, slab } from './yamac-ortak.mjs'

const BARK = paint(138, 118, 98),
  RUST = paint(132, 72, 50),
  STEEL = paint(92, 96, 102),
  BLUE = paint(52, 110, 186),
  LEAF = [128, 152, 88]

// Corrugated iron on a frame of posts, a stovepipe, and beside it beams and an old green machine.
function kulube(k) {
  const g = under(k),
    box = [-98, 104, -104, 58],
    [HI, LO] = [212, 196],
    ZINC = paint(190, 190, 188),
    foot = Math.min(g(-98, -104), g(104, -104), g(-98, 58), g(104, 58)) - 20,
    all = four(k, box)
  for (const side of Object.values(all)) {
    // Sheets of different age, each a hand over its neighbour.
    for (let s = 0, n = 0; s < side.long - 2; s += 54, n++) {
      const end = Math.min(side.long, s + 56),
        tint = shade([ZINC, paint(172, 166, 158), paint(196, 198, 198)][n % 3], 0.84 + 0.2 * k.rand())
      strip(k, side, [s, end], [foot, LO - 4], 1 + (n % 2), tint, 'Köy sacı', { dirt: 0.35 })
      // Rust creeps up from the ground and down from the nails.
      for (let j = 0; j < 3; j++) {
        const a = s + 50 * k.rand(),
          w = j ? g(0, 0) + 8 : LO - 46,
          h = 14 + 34 * k.rand()
        if (a + 8 < end)
          strip(k, side, [a, a + 4 + 5 * k.rand()], [w, w + h], 2.6, shade(RUST, 0.9 + 0.3 * k.rand()))
      }
    }
  }
  const roof = (u0, u1, v0, v1, o, tint) =>
    k.face(
      'Köy sacı',
      [
        [u0, v0, LO + o],
        [u1, v0, LO + o],
        [u1, v1, HI + o],
        [u0, v1, HI + o],
      ],
      dye('Köy sacı', tint),
      { out: [0, -0.1, 1], grain: [1, 0, 0], fade: 1, dirt: 0.4 },
    )
  roof(-118, 20, -122, 76, 2, ZINC)
  roof(6, 122, -122, 76, 5, paint(168, 156, 146))
  k.face(
    'Renk',
    [
      [-118, -122, LO - 2],
      [122, -122, LO - 2],
      [122, 76, HI - 2],
      [-118, 76, HI - 2],
    ],
    paint(60, 54, 50),
    { out: [0, 0, -1], fade: 1 },
  )
  // Its edge toward the road crumpled and rusted.
  for (let n = 0; n < 9; n++) {
    const v = -118 + n * 21
    k.face(
      'Renk',
      [
        [123, v, LO + 4 + (16 * (v + 122)) / 198],
        [123, v + 21, LO + 4 + (16 * (v + 143)) / 198],
        [126 + 5 * k.rand(), v + 20, LO - 14 + 10 * k.rand() + n * 1.6],
        [126 + 5 * k.rand(), v + 2, LO - 12 + 10 * k.rand() + n * 1.6],
      ],
      n > 5 || n % 4 === 1 ? shade(RUST, 0.8 + 0.3 * k.rand()) : shade(ZINC, 0.8),
      { out: [1, 0, 0], fade: 1 },
    )
  }
  k.turn(
    'Renk',
    [66, 34, HI - 6],
    [
      [9, 0],
      [9, 20],
      [11, 21],
      [11, 58],
      [9, 59],
      [0, 56],
    ],
    (r) => (r < 2 ? RUST : paint(30, 30, 32)),
    { around: 10, fade: 1 },
  )
  // Posts of the frame: old wood at the corner, a board that holds the sheet on the other side.
  k.bar([106, 52, foot], [106, 52, LO + 8], [5, 7], paint(184, 128, 74), 'Köy tahtası', { fade: 1 })
  k.bar([112, -116, foot], [108, -90, 118], [3, 8], paint(176, 168, 156), 'Köy tahtası', { fade: 1 })
  // Rusty beams lean against the hut on the side of the road, a green hoist hangs between them.
  const iron = (p, q, half) => k.bar(p, q, half, shade(RUST, 0.8 + 0.2 * k.rand()), 'Renk', { fade: 1 })
  iron([96, 102, g(96, 102) - 8], [84, 64, 250], [4, 7])
  iron([40, 102, g(40, 102) - 8], [52, 64, 246], [4, 7])
  iron([88, 74, 196], [46, 74, 194], [3, 5])
  iron([92, 92, 70], [44, 92, 72], [3, 5])
  const GREEN = paint(64, 112, 92)
  k.box('Renk', [60, 82], [70, 90], [78, 190], GREEN, { fade: 1 })
  for (const w of [96, 128, 160])
    k.turn(
      'Renk',
      [84, 80, w],
      [
        [0, 0],
        [9, 0],
        [9, 7],
        [4, 9],
        [0, 9],
      ],
      shade(GREEN, 1.2),
      { axis: [1, 0, 0], around: 10, fade: 1 },
    )
  // An aerial on the beam.
  k.bar([84, 64, 250], [84, 64, 302], 1.2, STEEL, 'Renk')
  k.bar([62, 64, 290], [106, 64, 290], 0.9, STEEL, 'Renk')
  for (const u of [66, 84, 102]) k.bar([u, 50, 290], [u, 78, 290], 0.7, STEEL, 'Renk')
}
// The container for refuse on two wheels: a green body, a darker lid, yellow with dust.
function kutu(k) {
  const g = under(k)(0, 0),
    GREEN = paint(76, 148, 62),
    LID = paint(44, 110, 62),
    [w0, w1] = [g + 6, g + 112],
    ring = (half, deep, w, off = 0) => [
      [-half, -deep + off, w],
      [half, -deep + off, w],
      [half, deep + off, w],
      [-half, deep + off, w],
    ],
    [low, top] = [ring(25, 26, w0), ring(31, 33, w1)]
  for (let n = 0; n < 4; n++) {
    const m = (n + 1) % 4,
      mid = low[n].map((v, i) => v + low[m][i])
    k.face('Renk', [low[n], low[m], top[m], top[n]], GREEN, { out: [mid[0], mid[1], 0], fade: 50 })
  }
  // The rim, the lid with its handle, ribs beside the front.
  k.box('Renk', [-34, 34], [-37, 35], [w1 - 6, w1], shade(GREEN, 0.9), { fade: 1 })
  const arc = [
    [-38, w1],
    [-37, w1 + 9],
    [-20, w1 + 15],
    [20, w1 + 15],
    [36, w1 + 8],
    [37, w1],
  ]
  for (let j = 1; j < arc.length; j++)
    k.face(
      'Renk',
      [
        [-34, arc[j - 1][0], arc[j - 1][1]],
        [34, arc[j - 1][0], arc[j - 1][1]],
        [34, arc[j][0], arc[j][1]],
        [-34, arc[j][0], arc[j][1]],
      ],
      LID,
      { out: [0, (arc[j - 1][0] + arc[j][0]) / 2, 12], fade: 1 },
    )
  for (const s of [-1, 1])
    k.face(
      'Renk',
      arc.map(([v, w]) => [s * 34, v, w]),
      LID,
      { out: [s, 0, 0], fade: 1 },
    )
  k.bar([-30, 42, w1 - 2], [30, 42, w1 - 2], 2, LID, 'Renk')
  const front = (w) => -26 - (7 * (w - w0)) / (w1 - w0),
    mark = ([u0, u1], [a, b], tint) =>
      k.face(
        'Renk',
        [
          [u0, front(a) - 0.8, a],
          [u1, front(a) - 0.8, a],
          [u1, front(b) - 0.8, b],
          [u0, front(b) - 0.8, b],
        ],
        tint,
        { out: [0, -1, 0], fade: 1 },
      )
  mark([-20, 20], [w0 + 8, w0 + 84], paint(140, 158, 62))
  mark([-17, 17], [w0 + 60, w0 + 72], paint(226, 200, 96))
  mark([-14, 14], [w0 + 62, w0 + 70], paint(204, 168, 60))
  mark([-16, 15], [w0 + 30, w0 + 33], paint(214, 220, 206))
  for (let n = 0; n < 3; n++)
    mark([18 + n * 3, 21 + n * 3], [w0 + 78, w0 + 88], n % 2 ? PALE : paint(206, 42, 36))
  for (const s of [-1, 1])
    k.turn(
      'Renk',
      [s * 24, 27, g + 10],
      [
        [0, 0],
        [10, 0],
        [10, 6],
        [0, 6],
      ],
      paint(34, 34, 36),
      { axis: [s, 0, 0], around: 12, fade: 1 },
    )
}
// A cart for the tea: a frame of rusty pipe on two wheels.
function araba(k, { half: [, V] }) {
  const g = under(k)(0, 0),
    pipe = (p, q, r = 1.7) =>
      k.bar(
        [p[0], p[1], p[2] + g],
        [q[0], q[1], q[2] + g],
        r,
        shade(RUST, 0.66 + 0.4 * k.rand()),
        'Renk',
        { fade: 1 },
      )
  for (const u of [-30, 30]) {
    pipe([u, -V + 34, 40], [u, V - 14, 44])
    pipe([u, -V + 34, 78], [u, V - 14, 82])
    for (const v of [-V + 34, -20, 22, V - 14]) pipe([u, v, 40], [u, v, 80])
    // The handles rise toward whoever pushes.
    pipe([u, -V + 34, 78], [u * 0.9, -V + 4, 96])
  }
  for (let v = -V + 34; v < V - 10; v += 22) pipe([-30, v, 41], [30, v, 41], 1.4)
  for (const v of [-V + 34, V - 14]) pipe([-30, v, 80], [30, v, 80])
  pipe([-27, -V + 4, 96], [27, -V + 4, 96])
  for (const s of [-1, 1])
    k.turn(
      'Renk',
      [s * 34, 10, g + 27],
      [
        [20, 0],
        [27, 1],
        [27, 7],
        [20, 8],
        [5, 5],
        [0, 6],
      ],
      (r) => (r > 3 ? RUST : paint(36, 36, 38)),
      { axis: [s, 0, 0], around: 14, fade: 1 },
    )
}
// Black cabbage in rows. White stones and old tins with plants mark the edge of the road.
function bostan(k, { half: [U, V] }) {
  const g = under(k)
  for (let u = -U + 20; u < U; u += 44)
    for (let v = -V + 42; v < V - 10; v += 46) {
      if (k.rand() < 0.14) continue
      const [x, y] = [u + 18 * (k.rand() - 0.5), v + 18 * (k.rand() - 0.5)],
        old = k.rand() < 0.16,
        w = g(x, y)
      if (old) k.bar([x, y, w - 6], [x + 6, y, w + 62], 1.6, paint(150, 156, 104), 'Renk', { fade: 1 })
      k.tuft(
        [x, y, w + (old ? 40 : -3)],
        old ? 62 : 52,
        old ? 40 : 34 + 12 * k.rand(),
        CELLS.yaban,
        old ? [176, 186, 120] : shade([104, 136, 96], 0.8 + 0.4 * k.rand()),
        2,
      )
    }
  for (let u = -U + 6, n = 0; u < U; u += 23 + 6 * k.rand(), n++) {
    const v = -V + 12 + 9 * (k.rand() - 0.5),
      w = g(u, v)
    if (u < U * 0.16) {
      const s = 9 + 6 * k.rand()
      k.turn(
        'Köy sıvası',
        [u, v, w - 3],
        [
          [s, 0],
          [s * 1.05, s * 0.6],
          [s * 0.6, s * 1.1],
          [0, s * 1.2],
        ],
        dye('Köy sıvası', shade(paint(232, 230, 224), 0.86 + 0.18 * k.rand())),
        { around: 6, fade: 1, oval: 0.8 + 0.4 * k.rand() },
      )
      continue
    }
    const tint = [
      paint(214, 208, 192),
      paint(178, 168, 150),
      paint(86, 134, 176),
      paint(196, 190, 176),
    ][n % 4]
    k.turn(
      'Renk',
      [u, v, w - 3],
      [
        [9, 0],
        [10, 2],
        [10, 24],
        [10.6, 25],
        [9, 24],
        [0, 22],
      ],
      (r) => (r > 3 ? paint(70, 56, 46) : tint),
      { around: 9, fade: 1 },
    )
    k.tuft([u, v, w + 18], 30, 22 + 12 * k.rand(), CELLS.ot, LEAF, 2)
  }
}
// The marker of the road: two bands of red, one of white, low in the grass.
function tas(k) {
  const g = under(k)(0, 0)
  for (let n = 0; n < 4; n++)
    k.box(
      'Renk',
      [-9, 9],
      [-5, 5],
      [g - 20 + n * 21, g + 1 + n * 21],
      n % 2 ? paint(212, 44, 36) : PALE,
      {
        skip: 'e',
        fade: 1,
      },
    )
}
// The bumper of some car, upside down in the grass.
function tampon(k, { half: [U, V] }) {
  const g = under(k),
    tint = paint(36, 38, 42),
    n = 8,
    at = (i, o, h) => {
      const t = (i / n) * 2 - 1,
        [u, v] = [U * 0.94 * t, V * 0.7 * (1 - t * t) - 8 + o]
      return [u, v, g(u, v) + h]
    }
  for (let i = 0; i < n; i++)
    for (const [o0, h0, o1, h1, out] of [
      [0, 2, -4, 17, [0, -1, 0.2]],
      [-4, 17, 9, 21, [0, 0, 1]],
      [9, 21, 12, 3, [0, 1, 0.2]],
    ])
      k.face(
        'Renk',
        [at(i, o0, h0), at(i + 1, o0, h0), at(i + 1, o1, h1), at(i, o1, h1)],
        shade(tint, 1 + 0.3 * (i % 2)),
        {
          out,
          fade: 1,
        },
      )
}
// The wall that carries the ramp: rubble in mortar. Children painted some of its stones.
function boyali(k, thing) {
  const {
      half: [U, V],
      top: [from, to],
    } = thing,
    g = under(k),
    level = (u) => from + ((to - from) * (u + U)) / (2 * U) - k.z
  duvar(k, { ...thing, look: 'kuru taş' })
  const face = k.side([-U, V], [U, V], [0, 1]),
    colours = [
      paint(226, 196, 64),
      paint(56, 106, 196),
      paint(206, 62, 52),
      paint(78, 158, 92),
      paint(232, 228, 220),
      paint(224, 130, 52),
      paint(170, 92, 160),
    ]
  for (let n = 0; n < U / 3.4; n++) {
    const s = 2 * U * k.rand(),
      u = s - U,
      foot = g(u, V) + 12,
      high = level(u) - 16
    if (high < foot + 10) continue
    const t = k.rand(),
      w = foot + (high - foot) * t,
      r = 5 + 8 * k.rand(),
      turn = k.rand() * 6,
      // The wall leans back toward its top.
      o = 1.2 - 0.14 * V * t
    k.face(
      'Renk',
      Array.from({ length: 7 }, (_, i) => {
        const q = turn + (i / 7) * 2 * Math.PI,
          d = r * (0.72 + 0.4 * k.rand())
        return face.at(s + 1.25 * d * Math.cos(q), w + 0.8 * d * Math.sin(q), o)
      }),
      shade(colours[Math.floor(k.rand() * colours.length)], 0.7 + 0.3 * k.rand()),
      { out: face.n, fade: 1 },
    )
  }
  for (let n = 0; n < U / 9; n++) {
    const u = U * (2 * k.rand() - 1)
    k.tuft(
      [u, V + 8 + 12 * k.rand(), g(u, V + 10) - 4],
      36,
      16 + 14 * k.rand(),
      CELLS.ot,
      k.rand() < 0.5 ? [168, 130, 92] : LEAF,
      2,
    )
  }
}
// A white block of concrete, narrower at its top.
function ak(k, { half: [U, V] }) {
  const g = under(k),
    foot = Math.min(g(-U, -V), g(U, -V), g(-U, V), g(U, V)) - 20,
    top = g(0, 0) + 104,
    tint = dye('Köy sıvası', paint(226, 228, 228)),
    at = (a, b, up) => (up ? [a * U * 0.5, b * V * 0.6, top] : [a * (U - 3), b * (V - 3), foot]),
    put = (pts, out) => k.face('Köy sıvası', pts, tint, { out, fade: 1, dirt: 0.2 })
  for (const s of [-1, 1]) {
    put([at(s, -1, 0), at(s, 1, 0), at(s, 1, 1), at(s, -1, 1)], [s, 0, 0.3])
    put([at(-1, s, 0), at(1, s, 0), at(1, s, 1), at(-1, s, 1)], [0, s, 0.2])
  }
  put([at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1)], [0, 0, 1])
}
// The hoist: a tower of brick and plaster, a slab on it, a frame of steel with motor and pulley. Its
// ropes go down to the gardens.
function vinc(k, { half: [U] }) {
  const g = under(k),
    R = U - 12,
    foot = Math.min(g(-R, -R), g(R, -R), g(-R, R), g(R, R)) - 30,
    w = g(0, 0) + 226,
    CLAY = paint(160, 152, 138),
    all = four(k, [-R, R, -R, R])
  for (const side of Object.values(all)) {
    blocks(k, false, side, [0, side.long], [foot, w], CLAY, { dirt: 0.5 })
    // Plaster that stayed on in large patches.
    for (let n = 0; n < 5; n++) {
      const s = 20 + (side.long - 40) * k.rand(),
        h = g(0, 0) + 30 + 170 * k.rand(),
        r = 16 + 22 * k.rand(),
        turn = k.rand() * 6
      k.face(
        'Köy sıvası',
        Array.from({ length: 9 }, (_, i) => {
          const q = turn + (i / 9) * 2 * Math.PI,
            d = r * (0.7 + 0.4 * k.rand())
          return side.at(
            Math.max(2, Math.min(side.long - 2, s + d * Math.cos(q))),
            Math.min(w - 2, h + d * Math.sin(q)),
            1,
          )
        }),
        dye('Köy sıvası', shade(paint(172, 166, 154), 0.86 + 0.16 * k.rand())),
        { out: side.n, fade: 1, dirt: 0.4 },
      )
    }
  }
  slab(k, [-R - 9, R + 9, -R - 9, R + 9], [w, w + 15], shade(CONCRETE, 0.94), 0.5)
  k.box('Renk', [-R + 10, R - 30], [-R + 6, R - 10], [w + 15, w + 40], shade(STEEL, 0.8), { fade: 1 })
  const H = w + 176,
    steel = (p, q, half = 3) =>
      k.bar(p, q, half, shade(STEEL, 0.62 + 0.2 * k.rand()), 'Renk', { fade: 1 }),
    X = R - 14
  for (const a of [-X, X]) for (const b of [-X, X]) steel([a, b, w + 10], [a, b, H], 3.4)
  for (const h of [w + 88, H]) {
    for (const s of [-X, X]) {
      steel([-X, s, h], [X, s, h])
      steel([s, -X, h], [s, X, h])
    }
  }
  steel([0, -X, w + 15], [0, -X, H])
  steel([X, 0, w + 15], [X, 0, H])
  steel([-X, 0, H], [X, 0, H], [3, 5])
  steel([X, -X, w + 88], [X, X, H], 2)
  // The motor at the corner, the wheel over which the rope runs.
  const drum = (at, rings, axis, tint) => k.turn('Renk', at, rings, tint, { axis, around: 12, fade: 1 })
  drum(
    [X + 2, -X - 30, H - 8],
    [
      [0, 0],
      [13, 1],
      [15, 8],
      [15, 30],
      [10, 34],
      [0, 36],
    ],
    [0, 1, 0],
    paint(56, 60, 66),
  )
  drum(
    [X - 4, X + 4, H + 12],
    [
      [0, 0],
      [15, 0],
      [11, 3],
      [15, 6],
      [0, 6],
    ],
    [1, 0, 0],
    paint(70, 56, 50),
  )
  k.box('Renk', [X - 2, X + 12], [-X + 10, -X + 34], [w + 30, w + 66], paint(150, 154, 158), {
    fade: 1,
  })
  // Ropes: from the wheel far down over the slope.
  for (const [q, off] of [
    [[X, X + 4, H + 14], 0],
    [[X, X + 4, w + 96], 26],
  ]) {
    let last = q
    for (let n = 1; n <= 6; n++) {
      const t = n / 6,
        next = [q[0] - 1500 * t, q[1] + 260 * t + off, q[2] - 1040 * t * t + 130 * t]
      k.bar(last, next, 0.8, paint(44, 46, 50), 'Renk', { fade: 1 })
      last = next
    }
  }
  // Boards lean at its foot.
  const b = g(R + 20, 0)
  k.bar([R + 30, -26, b], [R + 6, -20, b + 62], [20, 1.8], paint(226, 224, 216), 'Köy tahtası', {
    fade: 1,
  })
  k.bar([R + 32, 12, b], [R + 6, 14, b + 46], [26, 1.8], paint(186, 148, 118), 'Köy tahtası', {
    fade: 1,
  })
}
// Flowers in paint buckets on a kerb of blocks, the largest one at the end.
function kovalar(k, { half: [U, V] }) {
  const g = under(k),
    w = Math.max(g(-U, 0), g(U, 0), g(0, 0)) + 20
  for (const side of Object.values(four(k, [-U, U - 30, -V, V])))
    blocks(k, false, side, [0, side.long], [Math.min(g(-U, 0), g(U, 0)) - 20, w], shade(GREY, 1.02), {
      dirt: 0.5,
    })
  slab(k, [-U, U - 30, -V, V], [w - 1, w + 1], GREY, 0.6)
  const bucket = ([u, v, z], size, tint) => {
    k.turn(
      'Renk',
      [u, v, z],
      [
        [9 * size, 0],
        [11.5 * size, 22 * size],
        [12.4 * size, 23 * size],
        [12.4 * size, 25 * size],
        [0, 21 * size],
      ],
      (r) => (r > 3 ? paint(76, 60, 48) : tint),
      { around: 11, fade: 1 },
    )
    const red = k.rand() < 0.4
    k.tuft([u, v, z + 19 * size], 34 * size, 34 * size, CELLS.ot, LEAF, 2)
    if (red) k.tuft([u, v, z + 28 * size], 26 * size, 24 * size, CELLS.çiçek, [236, 190, 90], 2)
  }
  const n = 8
  for (let j = 0; j < n; j++)
    bucket(
      [-U + 14 + ((2 * U - 60) * j) / (n - 1), 4 * (k.rand() - 0.5), w + 1],
      0.9 + 0.16 * k.rand(),
      j % 3 === 1 ? PALE : j % 3 ? paint(150, 196, 226) : BLUE,
    )
  bucket([U - 14, 0, g(U - 14, 0)], 1.5, PALE)
}
// A bench of pipe and boards, a blue cloth hangs over its back.
function bank(k, { half: [U] }) {
  const g = under(k)(0, 0),
    pipe = (p, q) =>
      k.bar([p[0], p[1], p[2] + g], [q[0], q[1], q[2] + g], 1.6, STEEL, 'Renk', { fade: 1 })
  for (const u of [-U + 10, U - 10]) {
    pipe([u, -24, 0], [u, 20, 44])
    pipe([u, 24, 0], [u, -24, 44])
    pipe([u, 20, 44], [u, 32, 92])
  }
  for (const v of [-20, -8, 4, 16])
    k.box(
      'Köy tahtası',
      [-U + 4, U - 4],
      [v, v + 10],
      [g + 44, g + 47],
      dye('Köy tahtası', paint(166, 132, 98)),
      { fade: 1 },
    )
  for (const h of [62, 78])
    k.bar(
      [-U + 4, 25 + (h - 44) / 5, g + h],
      [U - 4, 25 + (h - 44) / 5, g + h],
      [2, 6],
      paint(166, 132, 98),
      'Köy tahtası',
      { fade: 1 },
    )
  k.box('Renk', [-U + 20, 6], [18, 36], [g + 50, g + 90], BLUE, { fade: 1 })
}
// The old pole beside the lamp leans out over the slope. Wires still hang on it.
function yatik(k, { high }) {
  const g = under(k)(0, 0),
    lean = high * 0.2,
    top = [lean, 0, g + high * 0.975]
  stick(k, [0, 0, g - 40], top, 13, shade(BARK, 1.14))
  const on = (t) => [lean * t, 0, g + high * 0.975 * t]
  for (const t of [0.8, 0.86]) {
    const [u, , w] = on(t)
    k.box('Renk', [u - 20, u - 9], [-7, 7], [w, w + 26], paint(64, 66, 70), { fade: 1 })
  }
  // A cable that came loose.
  let last = on(0.97)
  for (let n = 1; n < 9; n++) {
    const t = n / 8,
      next = [last[0] + 3 + 5 * Math.sin(n), 13 + 16 * Math.sin(t * 3), on(0.97)[2] - 230 * t]
    k.bar(last, next, 0.9, paint(40, 42, 46), 'Renk', { fade: 1 })
    last = next
  }
}
// A traffic cone that lost its colour.
function koni(k) {
  const g = under(k)(0, 0),
    ORANGE = paint(232, 92, 44)
  k.box('Renk', [-18, 18], [-18, 18], [g - 4, g + 4], ORANGE, { fade: 1 })
  k.turn(
    'Renk',
    [0, 0, g + 4],
    [
      [13, 0],
      [9.4, 24],
      [9.2, 25],
      [6.6, 42],
      [6.4, 43],
      [3, 64],
      [0, 65],
    ],
    (r) => (r === 2 || r === 3 ? PALE : ORANGE),
    { around: 12, fade: 1 },
  )
}
// Full sacks under a tarpaulin and without it, blue, green and turquoise.
function torbalar(k, { half: [U, V] }) {
  const g = under(k),
    tints = [
      paint(48, 104, 196),
      paint(40, 138, 98),
      paint(54, 150, 176),
      paint(34, 78, 160),
      paint(70, 160, 110),
    ],
    n = Math.max(7, Math.round((U * V) / 560))
  for (let j = 0; j < n; j++) {
    const layer = j < n * 0.5 ? 0 : j < n * 0.84 ? 1 : 2,
      reach = 1 - 0.3 * layer,
      [u, v, q] = [
        (U - 30) * reach * (2 * k.rand() - 1),
        (V - 24) * reach * (2 * k.rand() - 1),
        6.3 * k.rand(),
      ],
      r = 22 + 7 * k.rand(),
      long = 62 + 22 * k.rand(),
      tint = tints[Math.floor(k.rand() * tints.length)],
      way = unit([Math.cos(q), Math.sin(q), 0.1 + 0.3 * k.rand()])
    k.turn(
      'Renk',
      [u - (way[0] * long) / 2, v - (way[1] * long) / 2, g(u, v) + r * (0.8 + 1.35 * layer)],
      [
        [0, 0],
        [r * 0.6, 3],
        [r, long * 0.24],
        [r * 1.05, long * 0.55],
        [r * 0.84, long * 0.84],
        [r * 0.3, long * 0.96],
        [r * 0.55, long + 8],
      ],
      (ring, a) => shade(tint, 0.72 + 0.4 * (((ring * 5 + a * 3) % 7) / 7)),
      { axis: way, around: 9, fade: 1 },
    )
  }
}

export const YARD = {
  'saç kulübe': kulube,
  'çöp kutusu': kutu,
  'el arabası': araba,
  bostan,
  'sınır taşı': tas,
  tampon,
  'boyalı duvar': boyali,
  'ak blok': ak,
  'vinç kulesi': vinc,
  'kova sırası': kovalar,
  'bahçe bankı': bank,
  'yatık direk': yatik,
  'trafik konisi': koni,
  'mavi çuvallar': torbalar,
}
