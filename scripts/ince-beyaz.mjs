// The white house at the crossing in İnce mevkii, measured on seven photos from all sides: the door is
// 215 cm high, everything else follows from it. Its entrance lies on a tiled terrace beside the road
// that climbs to our house (+u). Toward the crossing (+v) it steps down over three terraces, toward
// the main road (−u) stands a white wall with many windows, and at its back a tower with the stairs
// and a small room with a second door. w 0 is the floor of the entrance.
//
// Places are written as they were measured: s along the side wall from the back corner toward the
// crossing, and t from the side wall to the left.
import { paint } from './avlu-sekil.mjs'
import { CELLS } from './koy-doku.mjs'
import { LIT, clamp, dye, shade } from './koy-sekil.mjs'
import {
  GREY,
  PALE,
  RAW,
  SLATE,
  blocks,
  cover,
  gables,
  hollow,
  leaf,
  lean,
  pane,
  post,
  rail,
  skin,
} from './ince-ortak.mjs'

const PLASTER = paint(240, 241, 243),
  LOWER = paint(84, 92, 104),
  TIMBER = paint(62, 40, 39),
  // Posts and boards of the upper terrace, and the grey beams of the one below it.
  MAHOGANY = paint(70, 38, 38),
  GREYED = paint(112, 102, 94),
  AGED = paint(80, 68, 60),
  ROOF = paint(74, 44, 52),
  GUTTER = paint(52, 38, 42),
  MARBLE = paint(222, 222, 218),
  IRON = paint(74, 50, 47),
  // Varnished boards and rafters, and the brown frames of the windows.
  PINE = paint(116, 80, 56),
  FRAME = paint(84, 54, 40),
  TILE = paint(150, 134, 126),
  // Half the width of the house, and half the way from the back corner to the lowest terrace.
  [HU, HV] = [530, 625],
  // Where the highest storey stands out over the ones below it.
  OUT = 10,
  // The floors, the eaves, and the top of the breast wall below the highest roof.
  [F1, F2, EAVE, SILL, LOFT] = [285, 570, 862, 893, 1042],
  // The walls toward the crossing, one behind the other: the lowest floor, the glass room, the first
  // floor, the upper terrace with its pillar.
  [LOW, MID, FIRST, HUNG, PILLAR] = [1494, 1250, 1093, 1254, 985],
  U = (t) => HU - t,
  V = (s) => s - HV,
  plain = { fade: 1 }

// The four walls as lines of measured places. `o` moves them outward.
const lines = (k, o = 0) => ({
    side: k.side([HU + o, V(0)], [HU + o, V(100)], [1, 0]),
    left: k.side([-HU - o, V(0)], [-HU - o, V(100)], [-1, 0]),
    back: k.side([U(0), V(-o)], [U(100), V(-o)], [0, -1]),
    front: (s) => k.side([U(0), V(s)], [U(100), V(s)], [0, 1]),
  }),
  piece = (k, line, a, b) =>
    k.side(line.at(a, 0).slice(0, 2), line.at(b, 0).slice(0, 2), line.n.slice(0, 2)),
  // A bar on a wall, painted.
  bar = (k, side, s, w, o, tint = SLATE) => k.slat(side, s, w, [0, o], tint, 'Renk', plain),
  // One so thin that only its front shows.
  strip = (k, side, [s0, s1], [w0, w1], o, tint) =>
    k.face(
      'Renk',
      [side.at(s0, w0, o), side.at(s1, w0, o), side.at(s1, w1, o), side.at(s0, w1, o)],
      tint,
      {
        out: side.n,
        fade: 1,
      },
    )

// Cladding of cast stone: thin dark layers, and lighter stones of every grey between them.
function stones(
  k,
  far,
  line,
  [a, b],
  [w0, w1],
  { o = 0, tint = paint(92, 92, 96), light = 1, big = 1 } = {},
) {
  const side = piece(k, line, a, b),
    long = side.long
  k.face(
    'Kuru taş',
    [side.at(0, w0, o), side.at(long, w0, o), side.at(long, w1, o), side.at(0, w1, o)],
    dye('Kuru taş', shade(tint, light)),
    { out: side.n, grain: side.way, size: 1 / (105 * big), fade: 1, dirt: 0.06 },
  )
  if (far) return
  for (let w = w0 + 3, row = 0; w < w1 - 9; w += 15.5 * big, row++)
    for (let s = 2 + 34 * k.rand(); s < long - 12; s += (34 + 44 * k.rand()) * big) {
      const wide = Math.min((16 + 24 * k.rand()) * big, long - s - 2),
        high = Math.min((7 + 9 * k.rand()) * big, w1 - w - 2),
        c = (2 + 3 * k.rand()) * (k.rand() < 0.5 ? 1 : -1),
        tone = k.rand(),
        pale =
          tone < 0.35 ? paint(104, 104, 108) : tone < 0.78 ? paint(132, 130, 128) : paint(166, 160, 148)
      if (wide < 9) continue
      k.face(
        'Köy sıvası',
        [
          [0.5, 2],
          [wide * 0.45, 0],
          [wide, 1.5 + c * 0.2],
          [wide * 0.96 + c * 0.4, high],
          [1 + c * 0.3, high - 1.5],
        ].map(([x, y]) => side.at(s + x, w + y, o + 1)),
        dye('Köy sıvası', shade(pale, light * (0.9 + 0.2 * k.rand()))),
        { out: side.n, grain: side.way, size: 1 / 90, fade: 1, dirt: 0.3 },
      )
    }
}
// A pillar on the wall with flutes from top to bottom. The rain runs down inside it.
function pillar(k, far, line, [a, b], [w0, w1], o = 7) {
  bar(k, line, [a, b], [w0, w1], o)
  if (far) return
  const n = Math.max(2, Math.round((b - a) / 11))
  for (let j = 0; j < n; j++) {
    const s = a + ((j + 0.5) * (b - a)) / n
    bar(k, line, [s - 2.6, s + 2.6], [w0 + 2, w1 - 2], o + 3, shade(SLATE, 0.8))
  }
}
// A carved bracket below an eave or a moulding.
function bracket(k, line, s, w, deep = 21) {
  bar(k, line, [s - 9, s + 9], [w - 9, w], deep)
  bar(k, line, [s - 7.5, s + 7.5], [w - 20, w - 9], deep * 0.72, shade(SLATE, 0.9))
  bar(k, line, [s - 6, s + 6], [w - 31, w - 20], deep * 0.42, shade(SLATE, 0.8))
}
// The frame of a window or door, cut of foam: fluted pilasters on curled feet, a cornice with teeth,
// and the dark field between two sashes.
function trim(k, side, [s0, s1, w0, w1], field) {
  const put = (a, b, c, d, o, tint) => bar(k, side, [a, b], [c, d], o, tint)
  for (const [a, b] of [
    [s0 - 18, s0],
    [s1, s1 + 18],
  ]) {
    put(a, b, w0 - 8, w1, 6)
    for (const x of [a + 3, a + 7.6, a + 12.2])
      strip(k, side, [x, x + 2.6], [w0 + 4, w1 - 5], 7.2, shade(SLATE, 0.74))
    put(a - 2, b + 2, w0 - 13, w0 - 5, 10)
    put(a + 1, b - 1, w0 - 20, w0 - 13, 7, shade(SLATE, 0.86))
  }
  put(s0 - 21, s1 + 21, w1, w1 + 8, 10)
  put(s0 - 24, s1 + 24, w1 + 8, w1 + 14, 12)
  put(s0 - 28, s1 + 28, w1 + 14, w1 + 21, 17)
  for (let s = s0 - 18; s < s1 + 12; s += 12.5) put(s, s + 7, w1 + 1.5, w1 + 6.5, 12, shade(SLATE, 1.2))
  if (field) put(...field, w0, w1, 2)
}
const WIN = { frame: FRAME, wall: PLASTER, halves: 1 }
// Two narrow sashes side by side, or one small window. White bars lie between the panes of the lower
// ones.
function dressed(k, far, line, o, { sash, bars, room } = {}) {
  const [s0, s1, w0, w1] = o,
    look = { ...WIN, lit: k.rand() < 0.13, room }
  if (far) {
    k.slat(line, [s0 - 18, s1 + 18], [w0 - 10, w1 + 18], [0, 4], SLATE, 'Renk', plain)
    return pane(k, far, line, o, look)
  }
  const wings = sash
    ? [
        [s0, s0 + sash, w0, w1],
        [s1 - sash, s1, w0, w1],
      ]
    : [o]
  for (const wing of wings) {
    k.window(line, wing, look)
    if (!bars) continue
    const thin = (s, w) => strip(k, line, s, w, -13.8, PALE),
      mid = (wing[0] + wing[1]) / 2
    thin([mid - 0.7, mid + 0.7], [w0 + 7, w1 - 7])
    for (const t of [1 / 3, 2 / 3])
      thin([wing[0] + 7, wing[1] - 7], [w0 + (w1 - w0) * t - 0.7, w0 + (w1 - w0) * t + 0.7])
  }
  trim(k, line, o, sash && [s0 + sash, s1 - sash])
}
// The dark moulding between two floors.
function band(k, far, line, [a, b], marks = [], w = 549) {
  const put = (c, d, o, tint) => bar(k, line, [a, b], [c, d], o, tint)
  put(w, w + 30, 12)
  if (far) return
  put(w + 12, w + 18, 15, shade(SLATE, 0.8))
  put(w + 20, w + 30, 20)
  for (const s of marks) bracket(k, line, s, w)
}
// A floor of square tiles, 33 cm wide.
function tiled(k, far, [t0, t1], [s0, s1], w, tint) {
  k.box('Köy sıvası', [U(t1), U(t0)], [V(s0), V(s1)], [w - 7, w], dye('Köy sıvası', tint), {
    skip: 'e',
    fade: 1,
    dirt: 0.12,
  })
  if (far) return
  const joint = (a, b, c, d) =>
    k.face(
      'Renk',
      [
        [U(a), V(c)],
        [U(b), V(c)],
        [U(b), V(d)],
        [U(a), V(d)],
      ].map((p) => [...p, w + 0.3]),
      shade(tint, 0.66),
      { out: [0, 0, 1], fade: 1 },
    )
  for (let t = t0 + 33; t < t1 - 4; t += 33) joint(t - 0.5, t + 0.5, s0, s1)
  for (let s = s0 + 33; s < s1 - 4; s += 33) joint(t0, t1, s - 0.5, s + 0.5)
}
// A board cut into round teeth along its lower edge, from p to q below the line between them.
function teeth(k, p, q, out, tint, n) {
  const at = (x, h) => p.map((v, i) => v + (q[i] - v) * x + (i === 2 ? h : 0))
  for (let j = 0; j < n; j++) {
    const a = j / n,
      b = 1 / n
    k.face(
      'Renk',
      [
        [0, 2],
        [1, 2],
        [1, -15],
        [0.75, -21],
        [0.5, -23],
        [0.25, -21],
        [0, -15],
      ].map(([x, h]) => at(a + b * x, h)),
      tint,
      { out, fade: 1 },
    )
  }
}
// The edge of a roof from p to q: a dark board, a gutter on it, the boards below it back to the wall.
function eaves(k, far, p, q, out, w, { deep = 45, below = paint(196, 184, 166) } = {}) {
  const line = k.side(p, q, out),
    at = (s, h, o) => line.at(s, h, o),
    long = line.long,
    quad = (pts, tint, way, rest) => k.face('Renk', pts, tint, { out: way, fade: 1, ...rest })
  quad([at(0, w, 0), at(long, w, 0), at(long, w + 19, 0), at(0, w + 19, 0)], SLATE, line.n)
  if (!far) {
    quad(
      [at(0, w + 9, 10), at(long, w + 9, 10), at(long, w + 22, 11), at(0, w + 22, 11)],
      GUTTER,
      line.n,
    )
    quad(
      [at(0, w + 9, 0), at(long, w + 9, 0), at(long, w + 9, 10), at(0, w + 9, 10)],
      shade(GUTTER, 0.7),
      [0, 0, -1],
    )
    quad(
      [at(0, w + 20, 0), at(long, w + 20, 0), at(long, w + 20, 11), at(0, w + 20, 11)],
      shade(GUTTER, 0.5),
      [0, 0, 1],
    )
    for (const s of [0, long])
      quad([at(s, w + 9, 0), at(s, w + 9, 10), at(s, w + 22, 11), at(s, w + 22, 0)], GUTTER, line.way)
  }
  k.face(
    'Köy tahtası',
    [at(0, w, 0), at(long, w, 0), at(long, w, -deep), at(0, w, -deep)],
    dye('Köy tahtası', below),
    { out: [0, 0, -1], fade: 1, dim: 1.9 },
  )
}
// Glass that folds away, in slim frames between posts of wood.
function folding(k, far, line, [a, b], [w0, w1], panes) {
  const p = (s, w) => line.at(s, w, -6)
  k.glass(
    [
      [p(a, w0), 0.9, 0.05],
      [p(b, w0), 0.96, 0.05],
      [p(b, w1), 0.96, 0.2],
      [p(a, w1), 0.9, 0.2],
    ],
    5,
    false,
    0.3,
  )
  if (far) return
  for (let j = 1; j < panes; j++) {
    const s = a + ((b - a) * j) / panes
    k.slat(line, [s - 0.8, s + 0.8], [w0, w1], [-6, -4.6], paint(150, 158, 170), 'Renk', plain)
  }
  for (const w of [w0, w1 - 5]) k.slat(line, [a, b], [w, w + 5], [-9, -3], SLATE, 'Renk', plain)
}
// The glass beside the lower terrace: four wings in brown frames, above them one pane that follows
// the roof.
function winter(k, far, line, [a, b], roof) {
  const p = (s, w) => line.at(s, w, -5),
    lower = (s) => roof(s) - 6
  const sheet = (x, y, c, d) =>
    k.glass(
      [
        [p(x, c), 0.9, 0.05],
        [p(y, c), 0.96, 0.05],
        [p(y, d ?? lower(y)), 0.96, 0.2],
        [p(x, d ?? lower(x)), 0.9, 0.2],
      ],
      5,
      false,
      0.95,
    )
  sheet(a, b, 60, 196)
  sheet(a, b, 202)
  const put = (s, w, o = 4) => k.slat(line, s, w, [-8, o], FRAME, 'Renk', plain)
  put([a, b], [194, 203])
  if (far) return
  put([a, b], [56, 64])
  for (let j = 0; j <= 4; j++) {
    const s = a + 4 + ((b - a - 8) * j) / 4
    put([s - 4.5, s + 4.5], [60, 197])
  }
  for (const s of [a + 4, b - 4]) put([s - 4, s + 4], [200, lower(s)])
}
// A breast wall clad with stone, with a pale slab on it, seen along one line.
function breast(k, far, line, [a, b], [w0, w1], thick = 16) {
  const side = piece(k, line, a, b)
  k.slat(side, [0, side.long], [w0, w1], [-thick, 0], dye('Köy sıvası', PLASTER), 'Köy sıvası', plain)
  stones(k, far, line, [a, b], [w0, w1], { o: 0.6 })
  if (!far) k.slat(side, [-3, side.long + 3], [w1, w1 + 4], [-thick - 3, 4], MARBLE, 'Renk', plain)
}

export function beyaz(k, house, ground, far = false) {
  const wall = (
      line,
      [a, b],
      span,
      { open = [], tint = PLASTER, material = 'Köy sıvası', wear = 0.02 } = {},
    ) =>
      skin(k, far, piece(k, line, a, b), span, material, tint, {
        open: open.map(([s0, s1, w0, w1]) => [
          Math.min(s0 - a, s1 - a),
          Math.max(s0 - a, s1 - a),
          w0,
          w1,
        ]),
        ground,
        wear,
        splash: 0.12,
      }),
    at = lines(k),
    up = lines(k, OUT),
    halves = (o, sash) => [
      [o[0], o[0] + sash, o[2], o[3]],
      [o[1] - sash, o[1], o[2], o[3]],
    ]
  entrance(k, far, at, wall, halves)
  sides(k, far, at, up, wall, halves)
  rear(k, far, at, up, wall)
  crossing(k, far, at, wall, ground, halves)
  terraces(k, far, at, up, wall, halves)
  roofs(k, far, up, wall)
  tower(k, far, wall)
}

// The wall with the door, storey by storey. Every row was measured.
function sides(k, far, at, up, wall, halves) {
  const SASH = 50,
    pairs = {
      0: [
        [788, 925, 99, 220],
        [1002, 1149, 99, 220],
      ],
      1: [
        [374, 510, 380, 496],
        [774, 924, 380, 496],
      ],
      2: [[378, 524, 678, 790]],
    },
    small = [
      [82, 128],
      [226, 272],
    ],
    low = [128, 486, 748]
  for (const f of [0, 1, 2]) {
    const line = f === 2 ? up.side : at.side,
      // Each floor ends at another terrace, the one below it reaches farther.
      [end, w0, w1] = [
        [MID, -460, F1],
        [FIRST, F1, F2],
        [PILLAR, F2, EAVE],
      ][f],
      few = small.map(([a, b]) => [a, b, low[f], low[f] + (f === 1 ? 46 : 62)]),
      door = f ? [] : [[443, 547, 2, 215]],
      open = [...pairs[f].flatMap((o) => halves(o, SASH)), ...few, ...door]
    wall(line, [f === 2 ? -OUT : 0, end], [w0, w1], { open })
    for (const o of pairs[f]) dressed(k, far, line, o, { sash: SASH, bars: f < 2, room: f < 2 ? 0 : 5 })
    for (const o of few) dressed(k, far, line, o, { room: 7 })
    // The opposite wall, as the older photos from the main road show it.
    const rows = [
        [
          [275, 425, 90, 222],
          [475, 625, 90, 222],
          [655, 805, 90, 222],
        ],
        [
          [275, 425, 372, 496],
          [475, 625, 372, 496],
          [690, 840, 372, 496],
          [900, 1040, 372, 496],
        ],
        [
          [300, 450, 672, 790],
          [520, 670, 672, 790],
          [730, 850, 672, 790],
        ],
      ][f],
      opposite = f === 2 ? up.left : at.left
    wall(opposite, [f === 2 ? -OUT : 0, end], [w0, w1], { open: rows.flatMap((o) => halves(o, SASH)) })
    for (const o of rows) dressed(k, far, opposite, o, { sash: SASH, bars: f < 2 })
  }
  // The wall beside the terrace of the first floor.
  for (const line of [at.side, at.left]) {
    wall(line, [FIRST, MID], [F1, 326])
    if (!far) k.slat(line, [FIRST - 2, MID + 4], [326, 331], [-16, 4], MARBLE, 'Renk', plain)
    band(k, far, line, [0, FIRST], far ? [] : [85, 200, 300, 435, 589, 711, 870, 1032])
    pillar(k, far, line, [0, 23], [0, 549])
    pillar(k, far, line, [945, 984], [0, 549])
  }
  for (const line of [up.side, up.left]) {
    pillar(k, far, line, [-OUT, 14], [579, EAVE])
    pillar(k, far, line, [943, PILLAR], [556, EAVE])
    if (!far) for (const s of [174, 873]) bracket(k, line, s, EAVE)
  }
  // The strip of stone below the balcony, between two dark edges.
  stones(k, far, up.side, [655, 772], [579, SILL - 2], { o: 1 })
  for (const s of [641, 771]) pillar(k, far, up.side, [s, s + 15], [579, SILL - 2], 4)
  if (far) return
  // Where the wall meets the tiles lies a row of small ones, and a pipe along it.
  for (let s = 0; s < MID; s += 21)
    if (s < 430 || s > 556)
      bar(
        k,
        at.side,
        [s + 0.5, s + 20.5],
        [0, 11],
        1.6,
        shade(paint(182, 150, 124), 0.8 + 0.35 * k.rand()),
      )
  k.bar(at.side.at(988, 20, 4), at.side.at(1490, 20, 4), 2.6, paint(206, 206, 202), 'Renk', plain)
}

function rear(k, far, at, up, wall) {
  // Two blank fields beside the tower.
  const wings = [
    [0, 364],
    [606, 2 * HU],
  ]
  for (const [n, [a, b]] of wings.entries()) {
    wall(at.back, [a, b], [-460, F2])
    wall(up.back, [n ? a : -OUT, n ? b + OUT : b], [F2, EAVE])
    band(k, far, at.back, [a, b], far ? [] : n ? [726, 950] : [91, 254])
    pillar(k, far, at.back, n ? [b - 23, b] : [0, 23], [0, 549])
    pillar(k, far, up.back, n ? [b - 14, b + OUT] : [-OUT, 14], [579, EAVE])
    if (!far) for (const s of n ? [726, 950] : [103, 274]) bracket(k, up.back, s, EAVE)
  }
}

// The dark grey lowest floor toward the crossing, and the veranda before it.
function crossing(k, far, at, wall, ground) {
  const line = at.front(LOW),
    W1 = [130, 294, -178, -48],
    DOOR = [396, 510, -262, -50],
    W2 = [668, 832, -176, -48],
    FLOOR = -265
  wall(line, [0, 2 * HU], [-560, -8], { tint: LOWER, open: [W1, W2], wear: 0.14 })
  wall(at.left, [MID, LOW], [-560, -8], { tint: PLASTER, wear: 0.2 })
  for (const o of [W1, W2]) pane(k, far, line, o, { frame: FRAME, wall: LOWER, lit: false, room: 5 })
  leaf(k, far, line, DOOR, paint(108, 44, 38))
  if (!far)
    for (const [a, b, c, d] of [W1, DOOR, W2]) {
      // White columns with a foot and a head beside doors and windows.
      const put = (s0, s1, w0, w1, o) => bar(k, line, [s0, s1], [w0, w1], o, PALE)
      for (const s of [a - 20, b + 2]) {
        put(s, s + 18, c - 6, d, 7)
        for (const x of [4, 8, 12]) put(s + x, s + x + 2, c, d - 4, 8.6, paint(208, 206, 198))
        put(s - 2, s + 20, c - 16, c - 5, 11)
        put(s - 2, s + 20, d - 9, d + 2, 11)
      }
      put(a - 24, b + 24, d + 2, d + 12, 11)
      put(a - 29, b + 29, d + 12, d + 19, 16)
    }
  // Its roof of dark red sheets, skew at the near end, on beams and posts of pine.
  const top = (s) => -12 - ((s - LOW) * 58) / 378,
    edge = (s) => 41 + ((s - LOW) * 166) / 378,
    flat = [
      [edge(LOW), LOW],
      [1070, LOW],
      [1070, 1872],
      [edge(1872), 1872],
    ],
    put = (dz, tint, material, out, dim) =>
      (far ? k.face : k.patches).call(
        k,
        material,
        flat.map(([t, s]) => [U(t), V(s), top(s) + dz]),
        dye(material, tint),
        { out, grain: [1, 0, 0], fade: 1, dirt: 0.14, dim },
      )
  put(0, ROOF, 'Köy sacı', [0, 0, 1], 1)
  put(-5, shade(PINE, 1.1), 'Köy tahtası', [0, 0, -1], 1.9)
  if (far) return
  for (let n = 0; n <= 12; n++) {
    const t = Math.max(48, 1062 - n * 84.5),
      from = t < 207 ? LOW + ((t - 41) * 378) / 166 : 0,
      to = Math.min(1868, from || 1868)
    k.bar(
      [U(t), V(LOW), top(LOW) - 12],
      [U(t), V(to), top(to) - 12],
      [4, 6],
      shade(PINE, 0.92),
      'Renk',
      plain,
    )
  }
  k.bar(
    [U(41), V(LOW), top(LOW) - 8],
    [U(207), V(1872), top(1872) - 8],
    [3, 9],
    shade(PINE, 0.9),
    'Renk',
    plain,
  )
  for (let t = 207; t < 1064; t += 15.5)
    k.face(
      'Renk',
      [
        [t, 1],
        [t + 15.5, 1],
        [t + 12, -12],
        [t + 3.5, -12],
      ].map(([x, h]) => [U(x), V(1872.5), top(1872) + h]),
      shade(ROOF, 0.9),
      { out: [0, 1, 0], fade: 1 },
    )
  k.bar([U(190), V(1776), -74], [U(1066), V(1776), -74], [7, 9], shade(PINE, 0.85), 'Renk', plain)
  for (const t of [205, 448, 740, 1046])
    k.box(
      'Köy tahtası',
      [U(t) - 8, U(t) + 8],
      [V(1768), V(1784)],
      [-262, -82],
      dye('Köy tahtası', shade(PINE, 1.06)),
      {
        skip: 'ef',
        fade: 1,
        size: 1 / 400,
      },
    )
  // The floor of the veranda on its wall of blocks, a bed with plants in front of it.
  tiled(k, far, [165, 1070], [LOW, 1790], FLOOR, paint(190, 172, 152))
  const end = k.side([U(165), V(LOW)], [U(165), V(1852)], [1, 0]),
    ahead = k.side([U(165), V(1852)], [U(1070), V(1852)], [0, 1])
  for (const side of [end, ahead])
    blocks(k, far, side, [0, side.long], [-760, FLOOR - 2], shade(GREY, 0.84))
  blocks(
    k,
    far,
    k.side([U(1070), V(LOW)], [U(1070), V(1852)], [-1, 0]),
    [0, 358],
    [-760, -205],
    shade(GREY, 0.9),
  )
  for (const [a, b, c, d, w] of [
    [165, 1070, 1838, 1852, -236],
    [165, 1070, 1784, 1796, -252],
    [165, 180, 1560, 1852, -250],
    [1056, 1070, LOW, 1852, -204],
  ])
    k.box(
      'Köy sıvası',
      [U(b), U(a)],
      [V(c), V(d)],
      [FLOOR - 14, w],
      dye('Köy sıvası', shade(GREY, 0.95)),
      {
        fade: 1,
        skip: 'e',
        dirt: 0.5,
      },
    )
  k.box('Renk', [U(1056), U(180)], [V(1796), V(1838)], [-300, -254], paint(74, 56, 42), {
    skip: 'e',
    fade: 1,
  })
  for (let t = 200; t < 1050; t += 62)
    k.tuft(
      [U(t), V(1817), -258],
      66,
      44 + 30 * k.rand(),
      k.rand() < 0.5 ? CELLS.yaban : CELLS.ot,
      shade([150, 176, 120], 0.8 + 0.3 * k.rand()),
      2,
    )
  litter(k, ground)
  thicket(k, ground)
}

// What stands around the veranda and before the store below the entrance.
function litter(k, ground) {
  const on = (t, s, h = 0) => [U(t), V(s), ground(U(t), V(s)) + h],
    wood = (p, q, half, tint = paint(86, 70, 58)) =>
      k.bar(p, q, half, dye('Köy tahtası', tint), 'Köy tahtası', plain)
  // A cart below a blue tarpaulin, a white garden seat, the white box of the heater at the far end.
  const blue = paint(44, 88, 168),
    low = (t, s) => [U(t), V(s), -214],
    high = (t, s, w) => [U(t), V(s), w]
  const [a, b, c, d] = [low(706, 1560), low(840, 1560), low(840, 1668), low(706, 1668)],
    [e, f, g, h] = [
      high(716, 1572, -138),
      high(836, 1566, -128),
      high(828, 1656, -134),
      high(722, 1660, -146),
    ]
  for (const [pts, out] of [
    [
      [a, b, f, e],
      [0, -1, 0],
    ],
    [
      [b, c, g, f],
      [-1, 0, 0],
    ],
    [
      [c, d, h, g],
      [0, 1, 0],
    ],
    [
      [d, a, e, h],
      [1, 0, 0],
    ],
    [
      [e, f, g, h],
      [0, 0, 1],
    ],
  ])
    k.face('Renk', pts, shade(blue, out[2] ? 1.15 : 0.86), { out, fade: 1 })
  for (const t of [724, 822])
    k.turn(
      'Renk',
      [U(t), V(1664), -244],
      [
        [21, 0],
        [21, 8],
        [0, 8],
      ],
      paint(38, 38, 40),
      { axis: [0, 1, 0], around: 12 },
    )
  k.box('Renk', [U(690), U(610)], [V(1560), V(1604)], [-226, -216], PALE, plain)
  k.box('Renk', [U(690), U(610)], [V(1556), V(1562)], [-216, -178], PALE, plain)
  for (const t of [614, 686])
    k.box('Renk', [U(t) - 3, U(t) + 3], [V(1562), V(1600)], [-264, -226], shade(PALE, 0.8), plain)
  k.box('Renk', [U(1040), U(930)], [V(1500), V(1556)], [-250, -96], paint(214, 212, 204), plain)
  k.turn(
    'Renk',
    [U(912), V(1516), -250],
    [
      [9, 0],
      [9, 150],
    ],
    PALE,
    { around: 8 },
  )
  // Old planks and a saw horse beside the veranda, a log that holds the door of the store.
  for (let n = 0; n < 7; n++) {
    const s = 1528 + n * 9
    wood(
      on(54 + 14 * k.rand(), s, 4 + n * 4),
      on(168 + 16 * k.rand(), s + 14, 34 + n * 9 + 20 * k.rand()),
      [6, 2.2],
      shade(paint(86, 70, 58), 0.7 + 0.5 * k.rand()),
    )
  }
  for (const s of [1560, 1606]) {
    wood(on(20, s, 0), on(104, s + 6, 92), 3.6)
    wood(on(100, s, 0), on(22, s + 6, 90), 3.6)
  }
  wood(on(62, 1540, 56), on(66, 1630, 54), 3.4)
  k.bar(
    on(-178, 1580, 2),
    [U(-214), V(1499), ground(U(-214), V(1499)) + 78],
    6.5,
    paint(116, 92, 76),
    'Renk',
    plain,
  )
  k.turn(
    'Renk',
    on(150, 1882, -6),
    [
      [11, 0],
      [11, 62],
      [8, 72],
      [5, 76],
      [5, 84],
      [0, 84],
    ],
    paint(96, 62, 50),
    { around: 10 },
  )
}

// Brambles, ferns and dry grass on the bank between the road and the wall of the garden, and a few
// plants where the terrace ends.
function thicket(k, ground) {
  const put = (t, s, high, cell, tint) => {
      const [u, v] = [U(t), V(s)]
      k.tuft(
        [u, v, ground(u, v) - 6],
        high * (1.1 + 0.5 * k.rand()),
        high,
        cell,
        shade(tint, 0.75 + 0.45 * k.rand()),
        2,
      )
    },
    LEAVES = [CELLS.yaban, CELLS.sarmaşık, CELLS.eğrelti, CELLS.ot],
    TINTS = [
      [92, 94, 66],
      [122, 98, 70],
      [74, 82, 58],
      [136, 108, 80],
      [104, 80, 66],
    ],
    any = (list) => list[Math.floor(k.rand() * list.length)]
  // From the wall down to the road, which comes nearer the higher one climbs.
  for (let s = -1040; s < 60; s += 22) {
    const from =
        s < -426 ? -60 + 0.2 * (-426 - s) : s < -316 ? -30 : -30 + 330 * clamp((s + 316) / 254, 0, 1),
      road = -205 - 0.25 * (s + 475)
    for (let t = from - 24; t > road + 34; t -= 62 + 34 * k.rand())
      if (s < -60 || t < -200)
        put(t, s + 18 * k.rand(), (t > from - 110 ? 62 : 40) + 46 * k.rand(), any(LEAVES), any(TINTS))
  }
  for (let s = -40; s < 420; s += 34)
    put(-330 - 26 * k.rand() - 0.06 * s, s, 30 + 26 * k.rand(), any(LEAVES), any(TINTS))
  // A young tree with its last yellow leaves before the small room.
  const root = [U(236), V(-420), ground(U(236), V(-420)) - 5]
  for (let n = 0; n < 7; n++) {
    const tip = [
      root[0] + 68 * (k.rand() - 0.5),
      root[1] + 68 * (k.rand() - 0.5),
      root[2] + 110 + 90 * k.rand(),
    ]
    k.bar(root, tip, 0.9, paint(96, 76, 64), 'Renk', plain)
    for (const q of [0.6, 0.85, 1])
      k.tuft(
        root.map((v, i) => v + (tip[i] - v) * q - (i === 2 ? 9 : 0)),
        26,
        20,
        CELLS.sarmaşık,
        shade([176, 156, 84], 0.8 + 0.4 * k.rand()),
        1,
      )
  }
}

// The tiled terrace beside the road, the store below it, the door and the roof before it.
function entrance(k, far, at, wall) {
  const EDGE = -395,
    front = at.front(LOW),
    road = k.side([U(EDGE), V(0)], [U(EDGE), V(100)], [1, 0])
  wall(road, [414, LOW], [-560, -6], { tint: LOWER, wear: 0.3 })
  wall(front, [EDGE, 0], [-560, -6], { tint: LOWER, wear: 0.2 })
  tiled(k, far, [EDGE, 0], [414, LOW], 0, TILE)
  tiled(k, far, [-158, 0], [20, 414], 0, TILE)
  if (far) return
  const pale = (line, s) => k.slat(line, s, [-8, 1.5], [0, 5], MARBLE, 'Renk', plain)
  pale(road, [410, LOW + 4])
  pale(front, [EDGE - 4, 0])
  // A box for plants of concrete between the tiles and the bank of the road, moss on it.
  const box = [
    [-158, 240],
    [-176, 176],
    [-268, 424],
    [-222, 446],
  ].map(([t, s]) => [U(t), V(s)])
  for (let n = 0; n < 4; n++) {
    const [p, q] = [box[n], box[(n + 1) % 4]],
      mid = [(p[0] + q[0]) / 2 - U(-206), (p[1] + q[1]) / 2 - V(320)]
    blocks(
      k,
      far,
      k.side(p, q, mid),
      [0, Math.hypot(q[0] - p[0], q[1] - p[1])],
      [-30, 44],
      shade(GREY, 0.8),
    )
  }
  k.face(
    'Renk',
    box.map((p) => [...p, 42]),
    paint(74, 84, 46),
    { out: [0, 0, 1], fade: 1 },
  )
  for (let n = 0; n < 9; n++) {
    const q = (n + 0.5) / 9
    k.tuft(
      [U(-172 - 66 * q), V(214 + 206 * q), 40],
      64,
      34 + 30 * k.rand(),
      k.rand() < 0.6 ? CELLS.yaban : CELLS.sarmaşık,
      shade([150, 172, 110], 0.8 + 0.3 * k.rand()),
      2,
    )
  }

  // The store: planks, a white door, and sheet metal in two colours before the rest of it.
  const put = (s, w, o, tint, material = 'Köy sacı') =>
    k.slat(front, s, w, [0, o], material === 'Renk' ? tint : dye(material, tint), material, {
      fade: 1,
      dirt: 0.3,
      grain: front.way,
    })
  put([-262, -168], [-244, -32], 2, paint(52, 42, 36), 'Renk')
  for (const w of [-60, -84]) put([-262, -172], [w, w + 21], 4, paint(176, 168, 156), 'Köy tahtası')
  for (let n = 0; n < 4; n++)
    put(
      [-243 + n * 16.5, -227.5 + n * 16.5],
      [-240 + n, -86],
      5,
      shade(PALE, 0.86 + 0.1 * k.rand()),
      'Renk',
    )
  put([-240, -180], [-118, -111], 7, paint(206, 204, 196), 'Renk')
  put([-240, -180], [-212, -205], 7, paint(206, 204, 196), 'Renk')
  put([-232, -228], [-168, -152], 9, paint(88, 84, 80), 'Renk')
  put([-380, -290], [-240, -30], 6, paint(140, 40, 50))
  put([-347, -245], [-218, -29], 9, paint(206, 212, 220))
  put([-384, -166], [-262, -240], 8, paint(150, 138, 124), 'Köy sıvası')
  // The white pipe that brings the rain down from the terrace.
  k.bar(front.at(12, -14, 8), front.at(12, -290, 8), 5, PALE, 'Renk', plain)
  k.bar(front.at(12, -14, 8), front.at(-22, -6, 8), 5, PALE, 'Renk', plain)

  // The rail: along the front and the road, and across beside the roof, where one steps in.
  const line = [0, 96],
    P = (t, s) => [U(t), V(s)]
  rail(k, far, P(-388, 668), P(-388, LOW - 6), line, IRON)
  rail(k, far, P(-388, LOW - 6), P(-6, LOW - 6), line, IRON)
  rail(k, far, P(-164, 650), P(-388, 668), line, IRON)
  // Two bars lean out from its ends, with lines for the washing between them.
  const tips = []
  for (const [t, to] of [
    [-388, -318],
    [-4, 52],
  ]) {
    const tip = [U(to), V(LOW + 92), 168]
    k.bar([U(t), V(LOW - 6), 88], tip, 3, paint(116, 62, 52), 'Renk', plain)
    tips.push([[U(t), V(LOW - 6), 88], tip])
  }
  for (const q of [0.45, 0.7, 0.97]) {
    const [p, r] = tips.map(([a, b]) => a.map((v, i) => v + (b[i] - v) * q)),
      mid = p.map((v, i) => (v + r[i]) / 2 - (i === 2 ? 5 : 0))
    for (const [a, b] of [
      [p, mid],
      [mid, r],
    ])
      k.bar(a, b, 0.5, paint(196, 196, 190), 'Renk', plain)
    for (const x of [0.15, 0.22, 0.5, 0.56, 0.85]) {
      const m = p.map((v, i) => v + (r[i] - v) * x),
        sag = 5 * (1 - Math.abs(2 * x - 1))
      k.box(
        'Renk',
        [m[0] - 0.9, m[0] + 0.9],
        [m[1] - 1, m[1] + 1],
        [m[2] - sag - 6, m[2] - sag + 1],
        x < 0.5 ? paint(178, 62, 54) : paint(196, 168, 120),
        plain,
      )
    }
  }
  // Moss where the two parts of the floor meet.
  k.box('Renk', [U(-388), U(-150)], [V(636), V(646)], [0, 0.6], paint(92, 96, 66), {
    skip: 'e',
    fade: 1,
  })
  porch(k, far, at)
}

// The door with its frame, and the small roof on four posts of dark red wood.
function porch(k, far, at) {
  const side = at.side,
    put = (s, w, o, tint) => bar(k, side, s, w, o, tint)
  trim(k, side, [443, 547, 12, 215])
  put([443, 547], [0, 215], 1, paint(96, 52, 42))
  put([455, 535], [5, 203], 3, paint(46, 42, 46))
  // Panels pressed into the steel, as small tiles below and above, long ones between.
  for (const [w, high, n] of [
    [14, 9, 5],
    [26, 9, 5],
    [38, 9, 5],
    [52, 30, 3],
    [86, 30, 3],
    [120, 30, 3],
    [154, 12, 5],
    [170, 22, 3],
  ])
    for (let j = 0; j < n; j++) {
      const s = 462 + (66 * j) / n
      put([s + 1, s + 66 / n - 1], [w, w + high], 3.7, paint(64, 58, 62))
    }
  put([526, 530], [90, 116], 9, paint(188, 184, 172))
  // A wreath hangs on it.
  const hub = side.at(494, 142, 6)
  for (let n = 0; n < 12; n++) {
    const q = (n * Math.PI) / 6,
      [s, w] = [494 + 9 * Math.cos(q), 142 + 9 * Math.sin(q)]
    put(
      [s - 2.6, s + 2.6],
      [w - 2.6, w + 2.6],
      6.5,
      n % 3 ? (n % 2 ? paint(168, 40, 44) : paint(220, 214, 206)) : paint(52, 74, 48),
    )
  }
  k.bar(hub, side.at(494, 172, 6), 0.7, paint(206, 200, 190), 'Renk', plain)
  k.box('Renk', [HU, HU + 26], [V(432), V(558)], [0, 9], MARBLE, { skip: 'e', fade: 1 })
  k.box('Renk', [HU + 14, HU + 36], [V(462), V(484)], [0, 6], paint(186, 36, 38), {
    skip: 'e',
    fade: 1,
  })
  // The brass lamp, the meters in their box, the number of the house.
  put([481, 510], [236, 246], 14, paint(196, 150, 62))
  k.slat(side, [485, 506], [232, 236], [2, 12], LIT[0], 'Renk', { glow: true })
  put([569, 621], [174, 223], 13, paint(228, 228, 224))
  for (const s of [576, 589, 602]) put([s, s + 10], [207, 217], 13.6, paint(150, 138, 84))
  put([610, 612.5], [186, 196], 14, paint(60, 60, 60))
  put([411, 420], [174, 188], 1.5, paint(56, 84, 176))
  put([404, 407], [146, 154], 2, PALE)

  const mid = 498,
    [a, b] = [mid - 142, mid + 142],
    [near, out] = [HU + 9, HU + 139],
    wide = 176,
    y = (s) => V(s),
    wood = (p, q, half) => k.bar(p, q, half, TIMBER, 'Renk', plain)
  for (const u of [near, out])
    for (const s of [a, b]) {
      post(k, [u, y(s)], [0, 262], 6.5, TIMBER)
      wood([u, y(s), 196], [u, y(s) + (s === a ? 54 : -54), 256], [4.5, 5])
    }
  for (const u of [near, out]) {
    wood([u, y(a) - 8, 262], [u, y(b) + 8, 262], [5.5, 7.5])
    wood([u, y(mid), 266], [u, y(mid), 362], [5.5, 5.5])
    for (const s of [-1, 1]) wood([u, y(mid) + s * 16, 268], [u, y(mid) + s * 62, 330], [4.5, 4.5])
  }
  for (const s of [a, b]) wood([HU, y(s), 262], [out + 26, y(s), 262], [5.5, 7.5])
  const top = (o) => 381 - 0.6 * Math.abs(o),
    v = y(mid),
    far2 = out + 34
  for (const s of [-1, 1]) {
    const pts = [
      [HU, v, top(0)],
      [far2, v, top(0)],
      [far2, v + s * wide, top(wide)],
      [HU, v + s * wide, top(wide)],
    ]
    k.patches('Köy sacı', pts, dye('Köy sacı', paint(50, 56, 68)), {
      out: [0, s, 1],
      grain: [1, 0, 0],
      fade: 1,
    })
    k.face(
      'Köy tahtası',
      pts.map(([x, q, z]) => [x, q, z - 7]),
      dye('Köy tahtası', shade(TIMBER, 1.3)),
      { out: [0, 0, -1], dim: 2, fade: 1 },
    )
    // The cut board along the gable, and the one along the eave.
    teeth(k, [far2 + 2, v, top(0)], [far2 + 2, v + s * wide, top(wide)], [1, 0, 0], TIMBER, 12)
    wood([HU, v + s * (wide + 1), top(wide) - 5], [far2, v + s * (wide + 1), top(wide) - 5], [2, 6])
    // The rain runs down beside the posts and away from the wall.
    const [x, w] = [out + 12, v + s * (wide - 12)]
    wood([x, v + s * wide, 258], [x, w, 240], 4)
    wood([x, w, 240], [x, w, 8], 4)
    wood([x, w, 6], [x + 20, w + s * 34, 4], 4)
  }
  for (const [s, size] of [
    [566, 1],
    [594, 1.05],
    [626, 1],
    [658, 1.1],
  ])
    clay(k, [HU + 27, V(s), 0], size)
}
// A square pot of clay with a few green shoots.
function clay(k, [u, v, w], size) {
  const tint = paint(188, 112, 84),
    ring = (r, h) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => [u + i * r * size, v + j * r * size, w + h * size]),
    [a, b] = [ring(8, 0), ring(12, 30)]
  for (let n = 0; n < 4; n++) {
    const m = (n + 1) % 4,
      out = [
        [0, -1, 0],
        [1, 0, 0],
        [0, 1, 0],
        [-1, 0, 0],
      ][n]
    k.face('Renk', [a[n], a[m], b[m], b[n]], tint, { out, fade: 1 })
  }
  k.box(
    'Renk',
    [u - 13.5 * size, u + 13.5 * size],
    [v - 13.5 * size, v + 13.5 * size],
    [w + 25 * size, w + 31 * size],
    shade(tint, 1.05),
    plain,
  )
  k.box(
    'Renk',
    [u - 11 * size, u + 11 * size],
    [v - 11 * size, v + 11 * size],
    [w + 30 * size, w + 31.6 * size],
    paint(70, 54, 42),
    { skip: 'e', fade: 1 },
  )
  k.tuft([u, v, w + 30 * size], 34 * size, 30 * size, CELLS.ot, [150, 176, 120], 2)
}

// The glass room with its leaning roof, the terrace of the first floor, the hanging one above it.
function terraces(k, far, at, up, wall, halves) {
  const SASH = 52,
    edge = at.front(LOW),
    roof = (s) => 262 - ((s - MID) * 48) / 310
  // First terrace: a slab, a breast of stone, posts of grey wood, glass at both ends.
  k.box('Köy sıvası', [-HU, HU], [V(MID), V(LOW)], [-8, 0], dye('Köy sıvası', GREY), plain)
  breast(k, far, edge, [0, 2 * HU], [0, 60])
  const inner = at.front(MID),
    doors = [
      [84, 254, 4, 224],
      [392, 528, 4, 224],
      [634, 804, 4, 224],
    ]
  wall(inner, [0, 2 * HU], [0, F1], { open: doors })
  for (const o of doors) {
    pane(k, far, inner, o, { ...WIN, halves: 2, sill: false, lit: k.rand() < 0.4, room: 2 })
    if (far) continue
    for (const s of [o[0] - 20, o[1] + 2]) {
      bar(k, inner, [s, s + 18], [0, 226], 6, PALE)
      for (const x of [4, 8, 12]) bar(k, inner, [s + x, s + x + 2], [8, 216], 7.4, paint(208, 206, 198))
    }
    bar(k, inner, [o[0] - 24, o[1] + 24], [226, 238], 11, PALE)
    k.lamp(inner, o[1] + 52, 205)
  }
  const whole = k.side([U(-34), V(MID)], [U(2 * HU + 34), V(MID)], [0, 1])
  lean(k, far, whole, [0, whole.long], [0, 310], [262, 214], {
    tint: ROOF,
    wood: PINE,
    trim: AGED,
    thick: 15,
  })
  if (!far) {
    teeth(k, whole.at(0, 214, 311), whole.at(whole.long, 214, 311), [0, 1, 0], AGED, 76)
    for (const s of [0, whole.long])
      teeth(k, whole.at(s, 262, 0), whole.at(s, 214, 310), shade(whole.way, s ? 1 : -1), AGED, 20)
  }
  for (const t of [9, 334, 690, 2 * HU - 9]) post(k, [U(t), V(LOW - 8)], [64, 210], 8, GREYED)
  for (const line of [at.side, at.left]) {
    wall(line, [MID, LOW], [-8, 56])
    if (!far) k.slat(line, [MID, LOW - 2], [54, 59], [-14, 4], MARBLE, 'Renk', plain)
    winter(k, far, line, [MID, LOW - 18], roof)
  }
  // The floor above stands back behind an open terrace. A low wall of stone closes it.
  k.box('Köy sıvası', [-HU, HU], [V(FIRST), V(MID)], [F1 - 14, F1], dye('Köy sıvası', GREY), plain)
  breast(k, far, inner, [0, 2 * HU], [264, 326])
  const second = at.front(FIRST),
    three = [
      [128, 280, 376, 500],
      [387, 539, 376, 500],
      [646, 798, 376, 500],
    ]
  wall(second, [0, 2 * HU], [F1, F2], { open: three.flatMap((o) => halves(o, SASH)) })
  for (const o of three) dressed(k, far, second, o, { sash: SASH })
  // The upper terrace hangs over it on all its width: white from below, with round lamps in it.
  const [w0, w1] = [549, 579],
    ring = [
      [U(-OUT), V(PILLAR)],
      [U(-OUT), V(HUNG)],
      [U(2 * HU + OUT), V(HUNG)],
      [U(2 * HU + OUT), V(PILLAR)],
    ]
  k.face(
    'Renk',
    [[U(-OUT), V(FIRST)], [U(2 * HU + OUT), V(FIRST)], ring[2], ring[1]].map((p) => [...p, w0 - 1]),
    paint(216, 214, 212),
    {
      out: [0, 0, -1],
      glow: true,
    },
  )
  const fronts = [
    k.side(ring[1], ring[2], [0, 1]),
    k.side(ring[0], ring[1], [1, 0]),
    k.side(ring[3], ring[2], [-1, 0]),
  ]
  for (const side of fronts) {
    bar(k, side, [-8, side.long + 8], [w0 - 4, w1], 9)
    if (far) continue
    for (const w of [w0 + 3, w0 + 12, w0 + 21])
      bar(k, side, [-10, side.long + 10], [w, w + 4], 12, shade(SLATE, 0.82))
    bar(k, side, [-8, side.long + 8], [w1, w1 + 6], 14)
  }
  for (const side of fronts) breast(k, far, side, [0, side.long], [w1 + 6, 634], 14)
  for (const t of [-OUT, 2 * HU + OUT]) {
    const [u, v] = [U(t), V(HUNG)]
    k.box('Renk', [u - 6, u + 6], [v - 6, v + 5], [w1, 638], SLATE, plain)
  }
  // Its back wall lies in the shade below boards of dark red wood.
  const deep = at.front(PILLAR)
  wall(deep, [-OUT, 2 * HU + OUT], [F2, EAVE], {
    material: 'Köy tahtası',
    tint: shade(MAHOGANY, 0.62),
    open: [
      [240, 440, F2, 782],
      [620, 820, F2, 782],
    ],
  })
  for (const s of [240, 620])
    pane(k, far, deep, [s, s + 200, F2 + 2, 782], {
      ...WIN,
      halves: 2,
      sill: false,
      lit: k.rand() < 0.5,
      room: 2,
    })
  for (let n = 0; n <= 4; n++)
    post(k, [U(-3 + ((2 * HU + 6) * n) / 4), V(HUNG - 9)], [638, 842], n % 4 ? 5 : 7, MAHOGANY)
  for (const [n, line] of [up.side, up.left].entries()) {
    const wood = (s, w) => k.slat(line, s, w, [-14, -1], MAHOGANY, 'Renk', plain)
    wood([1009, 1022], [638, 838])
    wood([PILLAR, HUNG], [804, 842])
    folding(k, far, line, [1022, HUNG - 16], [638, 804], 4 + n)
    folding(k, far, line, [PILLAR, 1009], [638, 804], 1)
  }
  k.slat(fronts[0], [0, fronts[0].long], [816, 846], [-14, -2], MAHOGANY, 'Renk', plain)
  if (far) return
  for (const t of [177, 484, 791])
    k.turn(
      'Renk',
      [U(t), V(1165), w0 - 5],
      [
        [12, 4],
        [13, 1],
        [0, 1],
      ],
      LIT[0],
      { around: 10, glow: true },
    )
  // An iron bar stands out of the corner of the wall.
  k.bar(at.side.at(1215, 306, 0), at.side.at(1222, 314, 34), 1.6, paint(70, 72, 74), 'Renk', plain)
}

// The roof over all of it, cut out where the balcony below the highest roof stands on the side wall.
function roofs(k, far, up, wall) {
  const E = 45,
    [x0, x1] = [-HU - OUT - E, HU + OUT + E],
    [y0, y1] = [V(-OUT - E), V(HUNG + 36)],
    half = (x1 - x0) / 2,
    Z = EAVE + 18,
    P = 0.235,
    [m0, m1] = [y0 + half, y1 - half],
    // The cut: from behind the small windows to the strip of stone.
    [c0, c1] = [V(345), V(790)],
    z = (u, v) => Z + P * Math.min(x1 - Math.abs(u), v - y0, y1 - v),
    slope = (pts, out) => {
      const points = pts.map(([u, v]) => [u, v, z(u, v)]),
        tint = dye('Köy kiremidi', ROOF)
      const draw = far ? k.face : k.patches
      draw.call(k, 'Köy kiremidi', points, tint, {
        out,
        grain: out[0] ? [0, 1, 0] : [1, 0, 0],
        size: 1 / 260,
        fade: 1,
        dirt: 0.05,
      })
    },
    wallAt = HU + OUT - 1
  slope(
    [
      [x0, y0],
      [x1, y0],
      [0, m0],
    ],
    [0, -1, 2],
  )
  slope(
    [
      [x0, y1],
      [x1, y1],
      [0, m1],
    ],
    [0, 1, 2],
  )
  slope(
    [
      [x0, y0],
      [x0, y1],
      [0, m1],
      [0, m0],
    ],
    [-1, 0, 2],
  )
  slope(
    [
      [x1, y0],
      [x1, c0],
      [x1 - (c0 - y0), c0],
    ],
    [1, 0, 2],
  )
  slope(
    [
      [wallAt, c0],
      [wallAt, c1],
      [x1 - (y1 - c1), c1],
      [0, m1],
      [0, m0],
      [x1 - (c0 - y0), c0],
    ],
    [1, 0, 2],
  )
  slope(
    [
      [x1, c1],
      [x1, y1],
      [x1 - (y1 - c1), c1],
    ],
    [1, 0, 2],
  )
  const red = { deep: HUNG - PILLAR + 36, below: shade(MAHOGANY, 1.1) },
    edge = (p, q, out, options) => eaves(k, far, p, q, out, EAVE, options)
  edge([x0, y0], [U(606), y0], [0, -1])
  edge([U(364), y0], [x1, y0], [0, -1])
  edge([x1, y0], [x1, c0], [1, 0])
  edge([x1, c1], [x1, y1], [1, 0])
  edge([x0, y0], [x0, y1], [-1, 0])
  edge([x0, y1], [x1, y1], [0, 1], red)
  // The two ends of the eave beside the balcony.
  for (const [v, out] of [
    [c0, 1],
    [c1, -1],
  ])
    k.face(
      'Renk',
      [
        [x1, v, EAVE],
        [wallAt, v, EAVE],
        [wallAt, v, Z + P * E + 3],
        [x1, v, Z + 3],
      ],
      SLATE,
      {
        out: [0, out, 0],
        fade: 1,
      },
    )
  if (!far)
    for (const [p, q] of [
      [
        [x0, y0],
        [0, m0],
      ],
      [
        [x1, y0],
        [0, m0],
      ],
      [
        [x0, y1],
        [0, m1],
      ],
      [
        [x1, y1],
        [0, m1],
      ],
      [
        [0, m0],
        [0, m1],
      ],
    ])
      k.bar([...p, z(...p) + 2], [...q, z(...q) + 2], [7, 4], shade(ROOF, 0.7), 'Renk', plain)

  // The storey in it: a room clad with stone at its back, and the balcony on the side wall.
  const [b0, b1, door, deep] = [310, 800, 508, 640],
    window = [420, 470, 975, 1024],
    side = up.side,
    DUSK = paint(78, 62, 54)
  wall(side, [345, 655], [EAVE, SILL])
  wall(side, [770, b1], [EAVE, SILL])
  wall(side, [b0, door], [SILL, LOFT], { open: [window] })
  dressed(k, far, side, window, { room: 7 })
  const behind = k.side([HU + OUT, V(b0)], [U(deep), V(b0)], [0, -1]),
    before = k.side([HU + OUT, V(b1)], [U(deep), V(b1)], [0, 1]),
    away = k.side([U(deep), V(b0)], [U(deep), V(b1)], [-1, 0])
  stones(k, far, behind, [0, behind.long], [EAVE, LOFT], { tint: paint(124, 118, 112), big: 1.3 })
  stones(k, far, before, [0, before.long], [EAVE, LOFT])
  wall(away, [0, away.long], [EAVE, LOFT])
  pillar(k, far, before, [0, 20], [EAVE, LOFT])
  pillar(k, far, side, [b1 - 15, b1], [SILL, LOFT], 3)
  if (!far) bar(k, behind, [0, 9], [EAVE, LOFT], 3)
  // One looks into the balcony: its white walls and the dark boards above it.
  const quad = (pts, tint, out, material = 'Renk') =>
    k.face(material, pts, material === 'Renk' ? tint : dye(material, tint), { out, fade: 1 })
  const inside = U(300),
    w = [SILL, LOFT]
  quad(
    [
      [HU + OUT, V(b1) - 9, w[0]],
      [inside, V(b1) - 9, w[0]],
      [inside, V(b1) - 9, w[1]],
      [HU + OUT, V(b1) - 9, w[1]],
    ],
    shade(PLASTER, 0.92),
    [0, -1, 0],
  )
  quad(
    [
      [HU + OUT, V(door), w[0]],
      [inside, V(door), w[0]],
      [inside, V(door), w[1]],
      [HU + OUT, V(door), w[1]],
    ],
    shade(PLASTER, 0.8),
    [0, 1, 0],
  )
  quad(
    [
      [inside, V(door), w[0]],
      [inside, V(b1), w[0]],
      [inside, V(b1), w[1]],
      [inside, V(door), w[1]],
    ],
    shade(PLASTER, 0.72),
    [1, 0, 0],
  )
  k.face(
    'Köy tahtası',
    [
      [HU + OUT, V(door), LOFT - 1],
      [HU + OUT, V(b1), LOFT - 1],
      [inside, V(b1), LOFT - 1],
      [inside, V(door), LOFT - 1],
    ],
    dye('Köy tahtası', DUSK),
    {
      out: [0, 0, -1],
      grain: [0, 1, 0],
      size: 1 / 300,
      fade: 1,
      dim: 1.7,
    },
  )
  k.slat(side, [door, b1], [SILL - 3, SILL + 3], [-14, 5], MARBLE, 'Renk', plain)
  // Its own low roof.
  const O = 42,
    box = [U(deep) - O, HU + OUT + O, V(b0) - O, V(b1) + 56]
  for (const [p, q, out, d] of [
    [[box[0], box[2]], [box[1], box[2]], [0, -1], O],
    [[box[0], box[3]], [box[1], box[3]], [0, 1], 56],
    [[box[1], box[2]], [box[1], box[3]], [1, 0], O],
    [[box[0], box[2]], [box[0], box[3]], [-1, 0], O],
  ])
    eaves(k, far, p, q, out, LOFT, { deep: d, below: paint(168, 148, 124) })
  cover(k, far, [box[0], box[1]], [box[2], box[3]], LOFT + 18, 0.24, {
    tint: ROOF,
    tiles: 'Köy kiremidi',
    gutter: undefined,
    soffit: false,
    thick: 2,
    wood: SLATE,
    moss: 0.05,
  })
  if (far) return
  // Pillars of concrete that wait for one more roof.
  for (const [t, s] of [
    [930, 950],
    [840, 1040],
    [930, 1040],
  ]) {
    const [u, v] = [U(t), V(s)],
      foot = z(u, v) - 6
    k.box(
      'Köy sıvası',
      [u - 15, u + 15],
      [v - 15, v + 15],
      [foot, foot + 92],
      dye('Köy sıvası', GREY),
      { skip: 'e', fade: 1 },
    )
    k.box('Renk', [u - 18, u + 18], [v - 18, v + 18], [foot + 92, foot + 108], RAW, plain)
  }
}

// The stairs climb in a tower that breaks through the roof, its upper part still waits for plaster.
function tower(k, far, wall) {
  const [t0, t1] = [364, 606],
    TOP = 1072,
    near = k.side([U(t0), V(-132)], [U(t0), V(350)], [1, 0]),
    away = k.side([U(t1), V(-132)], [U(t1), V(350)], [-1, 0]),
    back = k.side([U(t0), V(-132)], [U(t1), V(-132)], [0, -1]),
    front = k.side([U(t0), V(350)], [U(t1), V(350)], [0, 1]),
    raw = { tint: shade(GREY, 0.94), wear: 0.5 }
  stones(k, far, near, [0, 134], [-60, 902])
  stones(k, far, away, [0, 134], [-60, 902])
  stones(k, far, back, [0, back.long], [400, 902], {
    tint: paint(140, 128, 118),
    light: 1.18,
    big: 1.6,
  })
  for (const side of [near, away]) wall(side, [0, side.long], [902, TOP], raw)
  wall(back, [0, back.long], [902, TOP], raw)
  wall(front, [0, front.long], [EAVE, TOP], raw)
  gables(k, far, [U(t1), U(t0)], [V(-132), V(350)], TOP, 0.66, 'Köy sıvası', raw.tint, { across: true })
  // Sheet metal stands in the opening of its window.
  k.slat(back, [77, 169], [898, 1121], [0, 5], dye('Köy sacı', paint(86, 42, 48)), 'Köy sacı', {
    fade: 1,
    dirt: 0.25,
    grain: back.way,
  })
  if (!far) {
    for (const s of [0, back.long - 7]) bar(k, back, [s, s + 7], [400, TOP], 3, paint(150, 150, 148))
    for (const s of [84, 102, 121, 146]) bar(k, back, [s, s + 12], [1096, 1119], 6, PALE)
  }
  // The roof of it lies on boards, its gutter drips on the one below.
  const [u0, u1] = [U(t1) - 32, U(t0) + 32],
    [v0, v1] = [V(-172), V(372)],
    W = TOP - 20
  cover(k, far, [u0, u1], [v0, v1], W + 15, 0.66, {
    tint: ROOF,
    tiles: 'Köy kiremidi',
    hip: false,
    across: true,
    gutter: far ? undefined : GUTTER,
    wood: shade(PINE, 0.9),
    thick: 13,
    moss: 0.05,
  })
  if (!far)
    for (const s of [-1, 1]) {
      const [e, m] = [s < 0 ? u0 : u1, (u0 + u1) / 2],
        rise = ((u1 - u0) / 2) * 0.66
      k.face(
        'Renk',
        [
          [e, v0 - 1, W - 2],
          [m, v0 - 1, W + rise - 2],
          [m, v0 - 1, W + rise + 17],
          [e, v0 - 1, W + 17],
        ],
        paint(128, 130, 128),
        { out: [0, -1, 0], fade: 1 },
      )
    }

  // The small room before it. Its door opens on the garden, halfway between two floors.
  const [r0, r1, deep, FLOOR, LID] = [364, 622, -296, 418, 660],
    left = k.side([U(r0), V(deep)], [U(r0), V(-132)], [1, 0]),
    right = k.side([U(r1), V(deep)], [U(r1), V(0)], [-1, 0]),
    face = k.side([U(r0), V(deep)], [U(r1), V(deep)], [0, -1]),
    window = [58, 126, 518, 642],
    DOOR = [88, 180, FLOOR + 4, 630]
  wall(left, [0, left.long], [-60, LID], { open: [window], wear: 0.1 })
  wall(right, [0, right.long], [-60, LID], { wear: 0.1 })
  wall(face, [0, face.long], [-60, LID], { wear: 0.1 })
  gables(k, far, [U(r1), U(r0)], [V(deep), V(-132)], LID, 0.33, 'Köy sıvası', PLASTER, { across: true })
  cover(k, far, [U(r1) - 46, U(r0) + 42], [V(deep) - 42, V(-130)], LID - 13, 0.33, {
    tint: paint(132, 76, 66),
    hip: false,
    across: true,
    gutter: undefined,
    wood: paint(120, 108, 96),
    thick: 9,
    moss: 0.5,
  })
  leaf(k, far, face, DOOR, paint(36, 34, 36), paint(96, 46, 40))
  pane(k, far, left, window, WIN)
  if (far) return
  trim(k, left, window)
  // Brown columns beside the door, a leaf of glass behind wrought iron.
  const put = (s, w, o, tint = paint(104, 62, 54)) => bar(k, face, s, w, o, tint)
  for (const s of [DOOR[0] - 20, DOOR[1] + 2]) {
    put([s, s + 18], [FLOOR, 632], 7)
    for (const x of [3, 7.6, 12.2]) put([s + x, s + x + 2.6], [FLOOR + 8, 624], 8.8, paint(84, 48, 42))
    put([s - 2, s + 20], [FLOOR, FLOOR + 10], 10)
  }
  put([DOOR[0] - 25, DOOR[1] + 25], [632, 642], 11)
  put([DOOR[0] - 30, DOOR[1] + 30], [642, 650], 16)
  for (let s = DOOR[0] - 20; s < DOOR[1] + 14; s += 12.5)
    put([s, s + 7], [634, 640], 13, paint(132, 84, 72))
  const [d0, d1] = [DOOR[0] + 13, DOOR[1] - 13]
  put([d0, d1], [FLOOR + 30, 608], 5.6, paint(50, 62, 74))
  for (let s = d0 + 6; s < d1; s += 13) put([s - 0.9, s + 0.9], [FLOOR + 30, 608], 7, paint(24, 24, 26))
  for (const w of [470, 522, 574])
    for (let s = d0 + 4; s < d1 - 8; s += 13) {
      put([s, s + 9], [w, w + 1.8], 7.6, paint(24, 24, 26))
      put([s + 3, s + 6], [w - 7, w + 9], 7.4, paint(150, 120, 70))
    }
  for (const s of [DOOR[0] - 52, DOOR[1] + 44]) put([s, s + 9], [576, 600], 9, paint(36, 38, 42))
  // The slab before it stands on posts, below it one looks into the dark.
  k.box(
    'Köy sıvası',
    [U(r1) - 16, U(r0) + 20],
    [V(-560), V(deep)],
    [FLOOR - 21, FLOOR + 3],
    dye('Köy sıvası', GREY),
    {
      fade: 1,
      dirt: 0.4,
    },
  )
  for (const t of [r0 + 6, r1 - 6])
    post(k, [U(t), V(-540)], [200, FLOOR - 20], 11, dye('Köy sıvası', GREY), 'Köy sıvası')
  hollow(k, far, left, [16, 150, 262, 372], PLASTER)
  clay(k, [U(r0) - 26, V(deep) - 26, FLOOR + 3], 0.9)
}
