// The brick house beside the lane, after 4 photos. Its walls carry a picture made from them, see
// scripts/briket-foto.py: the front as it is, the whitewash and the plaster of the porch, a field of
// dark blocks for the other sides. All measures are those of the photos: `s` along the front from the
// corner at the lane, `d` into the house, `w` up from its floor. src/briket.ts says where it stands.
import { paint } from './avlu-sekil.mjs'
import { GREY, PALE, foot, strip } from './ince-ortak.mjs'
import { four } from './koy-ev.mjs'
import { IRON, dye, evening, shade } from './koy-sekil.mjs'

const RED = paint(142, 42, 58),
  RIDGE = paint(160, 46, 62),
  SNOW = paint(172, 62, 62),
  SOFFIT = paint(152, 130, 112),
  DARK = paint(44, 46, 54),
  PIPE = paint(232, 232, 228),
  DOOR = paint(104, 58, 40),
  // What is left of the picture from afar.
  BLOCK = paint(128, 116, 96),
  FRIEZE = paint(206, 184, 148),
  LIME = paint(214, 206, 190),
  [WIDE, HIGH] = [1536, 1280],
  TAU = 2 * Math.PI
// Places in the picture, in dots: the front [s, w], and how often its other parts repeat.
const FRONT = (s, w) => [s * 1.6, (285 - w) * 1.6],
  BACK = (s, w) => [81 + 198 * Math.min(1, Math.max(0, s)), 161 + ((183 - w) / 195) * 310],
  SIDE = (s, w) => [301 + 178 * Math.min(1, Math.max(0, s)), 161 + ((183 - w) / 195) * 310]
// Anything that wears this picture: its corners with their places in it. The blocks look toward the
// sky in the north, a little more light shows them as the photos do.
export function picture(k, points, spots, out, { dim = 1.28, tint = [255, 246, 226], fade = 1 } = {}) {
  const part = k.shape.part('Köy briketi'),
    light = evening(k.way(out), 100, fade),
    ids = points.map((p, n) => {
      const [x, y] = spots[n],
        d = typeof dim === 'function' ? dim(p) : dim
      return k.point(
        part,
        p,
        [x / WIDE, y / HIGH],
        tint.map((c, i) => c * light[i] * d),
      )
    })
  for (let n = 2; n < ids.length; n++) part.i.push(ids[0], ids[n], ids[n - 1])
}
// The rectangles that are left of [s0, s1] × [w0, w1] around some openings.
function* around([s0, s1, w0, w1], open = []) {
  const rows = [...new Set([w0, w1, ...open.flatMap((o) => [o[2], o[3]])])]
    .filter((w) => w >= w0 && w <= w1)
    .sort((a, b) => a - b)
  for (let r = 1; r < rows.length; r++) {
    const [a, b] = [rows[r - 1], rows[r]]
    let from = s0
    for (const [p, q] of [
      ...open.filter((o) => o[2] < b && o[3] > a).sort((x, y) => x[0] - y[0]),
      [s1, s1],
    ]) {
      if (p - from > 0.5) yield [from, p, a, b]
      from = Math.max(from, q)
    }
  }
}
const put = (k, side, [a, b, c, d], spot, o = 0, options) =>
  picture(
    k,
    [side.at(a, c, o), side.at(b, c, o), side.at(b, d, o), side.at(a, d, o)],
    [spot(a, c), spot(b, c), spot(b, d), spot(a, d)],
    side.n,
    options,
  )
// The field of blocks: 300 × 200 cm, its courses go on from those of the front.
export function field(k, side, box, open, { options, from = 0 } = {}) {
  for (const [s0, s1, w0, w1] of around(box, open))
    for (let n = Math.floor((w0 - 3) / 200); n * 200 + 3 < w1 - 0.1; n++)
      for (let m = Math.floor((s0 + from) / 300); m * 300 - from < s1 - 0.1; m++) {
        const [a, b] = [Math.max(s0, m * 300 - from), Math.min(s1, (m + 1) * 300 - from)],
          [c, d] = [Math.max(w0, n * 200 + 3), Math.min(w1, n * 200 + 203)]
        if (b - a < 0.5 || d - c < 0.5) continue
        put(
          k,
          side,
          [a, b, c, d],
          (s, w) => [1 + ((s + from - m * 300) / 300) * 702, 805 + ((n * 200 + 203 - w) / 200) * 467],
          0,
          options,
        )
      }
}
// The pale blocks above the ledge run on around the house.
function frieze(k, side, flip) {
  const LONG = 330
  for (let m = 0; m * LONG < side.long; m++) {
    const [a, b] = [m * LONG, Math.min(side.long, (m + 1) * LONG)],
      spot = (s, w) => FRONT((m + flip) % 2 ? s - a : LONG - (s - a), w)
    put(k, side, [a, b, 213, 284], spot)
    ledge(k, side, [a, b], spot)
  }
}
function ledge(k, side, [a, b], spot) {
  put(k, side, [a, b, 204, 213], (s, w) => spot(s, w), 4.5)
  const quad = (w, out, dim) =>
    k.face(
      'Renk',
      [side.at(a, w, 0), side.at(b, w, 0), side.at(b, w, 4.5), side.at(a, w, 4.5)],
      shade(LIME, dim),
      { out, fade: 1 },
    )
  quad(204, [0, 0, -1], 0.4)
  quad(213, [0, 0, 1], 0.9)
}
// A flat ribbon along some points: cables and bent iron. `out` is the way it looks.
export function ribbon(k, points, half, tint, out) {
  for (let n = 1; n < points.length; n++) {
    const [p, q] = [points[n - 1], points[n]],
      way = q.map((v, i) => v - p[i]),
      up = [
        way[1] * out[2] - way[2] * out[1],
        way[2] * out[0] - way[0] * out[2],
        way[0] * out[1] - way[1] * out[0],
      ],
      long = Math.hypot(...up) || 1,
      e = up.map((v) => (v / long) * half)
    k.face(
      'Renk',
      [
        p.map((v, i) => v - e[i]),
        q.map((v, i) => v - e[i]),
        q.map((v, i) => v + e[i]),
        p.map((v, i) => v + e[i]),
      ],
      tint,
      { out, fade: 1 },
    )
  }
}
// A cable that hangs between two places.
export const hung = (p, q, sag, n = 6) =>
  Array.from({ length: n + 1 }, (_, j) => {
    const t = j / n
    return p.map((v, i) => v + (q[i] - v) * t - (i === 2 ? 4 * sag * t * (1 - t) : 0))
  })

export function briketEv(k, house, ground, far) {
  const [U, V] = house.half,
    at = (s, d, w) => [d - U, s - V, w],
    { left, right, front, back } = four(k, [-U, U, -V, V]),
    porch = [43, 463, -15, 185],
    windows = [
      [572, 666, 74, 177],
      [755, 847, 74, 177],
    ]
  // Under the balcony a window with a white frame, one more at the back. Nobody took photos there.
  const side = [500, 620, 63, 174],
    rear = [
      [230, 330, 74, 177],
      [640, 740, 74, 177],
    ]
  if (far) {
    for (const [wall, pale] of [
      [left, 0.55],
      [back, 0.1],
      [front, 0],
      [right, 0.1],
    ]) {
      const low = Math.min(-62, foot(wall, ground)[0] - 30)
      k.wall('Köy sıvası', wall, [low, 206], dye('Köy sıvası', BLOCK), { fade: 1, long: 1e5 })
      k.wall('Köy sıvası', wall, [206, 288], dye('Köy sıvası', FRIEZE), { fade: 1, long: 1e5 })
      if (pale > 0.5) {
        strip(k, wall, [0, 560], [186, 213], 3, LIME)
        strip(k, wall, [463, 560], [30, 186], 2, LIME)
        strip(k, wall, [43, 463], [-15, 185], 1, shade(LIME, 0.5))
        strip(k, wall, [312, 463], [-15, 185], 3, shade(DOOR, 0.5))
        for (const [a, b, c, d] of windows) strip(k, wall, [a, b], [c, d], 3, PALE)
      }
    }
    roof(k, at, true)
    balcony(k, at, ground, true)
    return
  }
  // The front. What is cut out of the picture is the porch.
  const all = [porch, ...windows]
  for (const box of around([0, 960, -62, 204], all)) put(k, left, box, FRONT)
  for (const box of around([0, 960, 213, 285])) put(k, left, box, FRONT)
  ledge(k, left, [0, 960], FRONT)
  const low = (wall) => foot(wall, ground)[0] - 30
  if (low(left) < -62) field(k, left, [463, 960, low(left), -62], [])
  for (const w of windows)
    k.window(left, w, { frame: PALE, wall: paint(226, 210, 184), deep: 12, room: 0, sill: true })
  // The sides. Damp stains the lowest courses brown.
  const damp = { tint: [255, 236, 206] }
  field(k, back, [0, back.long, low(back), 4], [], { options: { ...damp, tint: [226, 190, 148] } })
  field(k, back, [0, back.long, 4, 204], [], { options: damp })
  frieze(k, back, 0)
  field(k, front, [0, front.long, low(front), 204], [side], { from: 130 })
  frieze(k, front, 1)
  field(k, right, [0, right.long, low(right), 204], rear, { from: 70, options: damp })
  frieze(k, right, 0)
  k.window(front, side, { frame: PALE, wall: GREY, deep: 12, room: 7 })
  for (const w of rear) k.window(right, w, { frame: PALE, wall: GREY, deep: 12, room: 0 })
  // A crack as high as the wall, a hand away from the corner at the lane.
  for (let w = -10, d = 16; w < 202; w += 23) {
    const next = Math.max(6, Math.min(24, d + 13 * (k.rand() - 0.5))),
      p = (x, h, half) => back.at(back.long - x - half, h, 0.6),
      half = 1 + 0.9 * k.rand()
    k.face(
      'Renk',
      [p(d, w, half), p(d, w, -half), p(next, w + 23, -half * 0.8), p(next, w + 23, half * 0.8)],
      paint(26, 22, 20),
      { out: back.n, fade: 1 },
    )
    d = next
  }
  niche(k, at, left, porch)
  trough(k, at)
  pipes(k, at)
  roof(k, at, false)
  balcony(k, at, ground, false)
}

// The porch: a niche 112 cm deep with a pillar, a window and the old door of planks.
function niche(k, at, left, [s0, s1, w0, w1]) {
  const D = 112,
    // Its walls as sides of their own, both seen from the yard.
    wall = k.side(at(s0, D, 0).slice(0, 2), at(s1, D, 0).slice(0, 2), [-1, 0]),
    west = k.side(at(s0, 0, 0).slice(0, 2), at(s0 + 6, D, 0).slice(0, 2), [0, 1]),
    east = k.side(at(s1, 0, 0).slice(0, 2), at(s1, D, 0).slice(0, 2), [0, -1]),
    window = [145 - s0, 247 - s0, 101, w1],
    door = 312 - s0
  // In the shade, but the yard throws light back into it.
  const shady = { dim: (p) => 1.02 - 0.16 * Math.max(0, (p[2] - 90) / 95) }
  for (const [a, b, c, d] of around([0, door, w0, w1], [window])) {
    const n = Math.max(1, Math.round((b - a) / 98))
    for (let j = 0; j < n; j++) {
      const [p, q] = [a + ((b - a) * j) / n, a + ((b - a) * (j + 1)) / n],
        flip = (j + (a > 50 ? 1 : 0)) % 2,
        spot = (s, w) => BACK(flip ? 1 - (s - p) / 98 : (s - p) / 98, w)
      put(k, wall, [p, q, c, d], spot, 0, shady)
    }
  }
  put(k, west, [0, west.long, w0, w1], (s, w) => SIDE(s / west.long, w), 0, shady)
  put(k, east, [0, east.long, w0, w1], (s, w) => SIDE(1 - s / east.long, w), 0, shady)
  k.window(wall, [window[0], window[1], window[2], 183], { frame: PALE, wall: LIME, deep: 7, room: 7 })
  // Ceiling and floor. The slab reaches out before the front.
  const flat = (w, tint, out, [a, b], [c, d], material = 'Köy sıvası', dirt = 0.3) =>
    k.face(material, [at(a, c, w), at(b, c, w), at(b, d, w), at(a, d, w)], dye(material, tint), {
      out,
      fade: 1,
      dirt,
    })
  flat(w1, shade(LIME, 0.6), [0, 0, -1], [s0, s1], [0, D])
  const slab = paint(168, 156, 134)
  flat(w0, slab, [0, 0, 1], [s0 - 2, s1 + 2], [-7, D], 'Köy sıvası', 0.7)
  // Before it the concrete falls away a little, its edge is broken.
  const apron = dye('Köy sıvası', shade(slab, 0.94)),
    rim = [
      [56, -34],
      [120, -62],
      [210, -52],
      [300, -72],
      [390, -50],
      [482, -40],
    ]
  for (let n = 1; n < rim.length; n++) {
    const [p, q] = [rim[n - 1], rim[n]]
    k.face(
      'Köy sıvası',
      [at(p[0], -7, w0), at(q[0], -7, w0), at(...q, w0 - 9), at(...p, w0 - 9)],
      apron,
      {
        out: [0, 0, 1],
        fade: 1,
        dirt: 0.75,
      },
    )
    k.face('Köy sıvası', [at(...p, w0 - 9), at(...q, w0 - 9), at(...q, -52), at(...p, -52)], apron, {
      out: [-1, 0, 0],
      fade: 1,
      dirt: 0.9,
    })
  }
  // The pillar leans a little, rough whitewash with a collar below the beam.
  const pillar = (a, b, c, d, more) => {
    for (const [name, s] of Object.entries(
      four(k, [-530 + 2 - more, -530 + 24 + more, a - 480 - more, b - 480 + more]),
    ))
      if (name)
        put(
          k,
          s,
          [0, s.long, c, d],
          (x, w) => [84 + (x / s.long) * 46, 161 + ((183 - w) / 195) * 310],
          0,
          { dim: 1.16 },
        )
  }
  pillar(228, 251, w0, 168, 0)
  pillar(228, 251, 168, 178, 5)
  pillar(229, 250, 178, w1, 0)
  // The wall of planks with the door in it: dark wood that nobody painted for forty years.
  const plank = (a, b, c, d, o, tint) =>
    strip(k, wall, [a - s0, b - s0], [c, d], o, shade(tint, 0.82 + 0.34 * k.rand()), 'Köy tahtası', {
      dim: 1.1,
    })
  for (let a = 312; a < 341; a += 14.5) plank(a + 0.5, a + 14, w0, w1, 4, shade(DOOR, 0.5))
  for (let n = 0; n < 4; n++) plank(342 + n * 15, 356.4 + n * 15, w0 + 9, 172, 5, DOOR)
  plank(341, 403, 172, w1, 7, shade(DOOR, 0.55))
  for (let n = 0; n < 4; n++) plank(403 + n * 15, 417.4 + n * 15, w0 + 9, w1, 6, shade(DOOR, 0.72))
  strip(k, wall, [337 - s0, 404 - s0], [26, 33], 8, paint(134, 112, 92), 'Köy tahtası')
  strip(k, wall, [341 - s0, 463 - s0], [w0, w0 + 9], 16, paint(176, 160, 134))
  strip(k, wall, [343 - s0, 346 - s0], [88, 98], 9, IRON)
  // The lamp below the beam, its cable comes from the pole.
  k.turn(
    'Renk',
    at(357, 16, 186),
    [
      [5, 0],
      [7, -4],
      [7, -12],
      [0, -19],
    ],
    paint(206, 194, 160),
    { around: 8, fade: 1 },
  )
  ribbon(k, hung(at(392, -122, 196), at(461, 2, 134), 17), 0.7, paint(206, 204, 198), [-1, 0, 0])
  // Four logs to sit on, two and two.
  for (const [s, d] of [
    [75, 32],
    [113, 35],
  ])
    for (const w of [w0, 14])
      k.turn(
        'Kabuk',
        at(s + 3 * (k.rand() - 0.5), d, w),
        [
          [18.4 + k.rand(), 0],
          [17.6 + k.rand(), 14],
          [18.6, 28.4],
        ],
        [150, 112, 92],
        { around: 10, fade: 1, oval: 0.94 },
      )
  for (const [s, d] of [
    [75, 32],
    [113, 35],
  ])
    k.face(
      'Renk',
      Array.from({ length: 10 }, (_, n) =>
        at(s + 18.4 * Math.cos((n / 10) * TAU), d + 18.4 * Math.sin((n / 10) * TAU), 42.5),
      ),
      paint(176, 136, 92),
      { out: [0, 0, 1], fade: 1 },
    )
}
// The trough below the tap at the corner, a brick behind it, grey and white pipes.
function trough(k, at) {
  const stone = dye('Köy sıvası', paint(160, 142, 112)),
    bin = ([s0, s1], [d0, d1], [w0, w1], tint = stone, material = 'Köy sıvası') =>
      k.box(material, [d0 - 530, d1 - 530], [s0 - 480, s1 - 480], [w0, w1], tint, {
        skip: 'e',
        fade: 1,
        dirt: 0.7,
      })
  bin([-3, 51], [-54, -46], [-46, -6])
  bin([-3, 51], [-8, -1], [-46, -4])
  bin([-3, 4], [-46, -8], [-46, -6])
  bin([40, 51], [-46, -8], [-46, -2])
  bin([4, 40], [-46, -8], [-46, -24], dye('Köy sıvası', paint(84, 74, 58)))
  bin([-15, -3], [-26, -2], [-46, -4], paint(190, 92, 66), 'Renk')
  const pipe = (points, r, tint) => {
    for (let n = 1; n < points.length; n++)
      k.bar(at(...points[n - 1]), at(...points[n]), r, tint, 'Renk', { fade: 1 })
  }
  // The tap with its pipe along the wall.
  pipe(
    [
      [-6, -3, 13],
      [23, -3, 13],
      [23, -3, 46],
      [16, -3, 50],
    ],
    1.3,
    PIPE,
  )
  k.bar(at(16, -2, 50), at(17, -13, 49), 1.5, paint(150, 150, 148), 'Renk', { fade: 1 })
  k.bar(at(11, -8, 54), at(23, -8, 55), 1, paint(150, 150, 148), 'Renk', { fade: 1 })
}
// Gutters empty through white pipes: at the corner by the lane, before the front and far behind.
function pipes(k, at) {
  const tube = (points, r = 5) => {
    for (let n = 1; n < points.length; n++) {
      const [p, q] = [at(...points[n - 1]), at(...points[n])],
        way = q.map((v, i) => v - p[i]),
        long = Math.hypot(...way)
      k.turn(
        'Renk',
        p,
        [
          [r, 0],
          [r, long],
        ],
        PIPE,
        { axis: way.map((v) => v / long), around: 7, fade: 1 },
      )
    }
  }
  tube([
    [-66, -72, 298],
    [-62, -66, 286],
    [-6, 4, 214],
    [-6, 4, 2],
  ])
  tube(
    [
      [-6, 4, 2],
      [-5, -12, -2],
      [14, -22, -5],
    ],
    4,
  )
  tube([
    [501, -80, 300],
    [500, -76, 284],
    [495, -7, 217],
    [495, -7, -18],
  ])
  tube([
    [-64, 1040, 298],
    [-6, 1034, 222],
    [-6, 1034, -14],
  ])
}

// The roof: hipped at the lane, an open gable toward the valley. Its ridge runs near the front, so the
// slope behind it is long and flat.
const EAVE = [-73, -88],
  END = 1070,
  REAR = 1130,
  TOP = [377, 290, 480]
const height = (s, d) =>
  Math.min(
    d < TOP[1] ? 308 + ((d + 88) / 378) * 172 : 480 - ((d - TOP[1]) / 840) * 180,
    305 + ((s + 73) / 450) * 175,
  )
function roof(k, at, far) {
  const sheet = (points, out, along) =>
      (far ? k.face.bind(k) : k.patches.bind(k))(
        'Köy sacı',
        points.map((p) => at(...p)),
        dye('Köy sacı', RED),
        { out, grain: along, fade: 1, dirt: 0.1 },
        420,
      ),
    flat = (points, tint, out, rest = {}) =>
      k.face(
        'Renk',
        points.map((p) => at(...p)),
        tint,
        { out, fade: 1, ...rest },
      ),
    a = [EAVE[0], EAVE[1], 307],
    b = [1059, EAVE[1], 308],
    c = [END, TOP[1], 480],
    d = [END, REAR, 300],
    e = [EAVE[0], REAR, 303]
  sheet([a, b, c, TOP], [-1, 0, 2], [0, 1, 0])
  sheet([e, a, TOP], [0, -1, 2], [1, 0, 0])
  sheet([c, d, e, TOP], [1, 0, 3], [0, 1, 0])
  // Each rib of the sheets stands a little above them and throws a dark line.
  if (!far) {
    const rib = (p, q, out) => {
      const at2 = ([s, d]) => [s, d, height(s, d) - 0.5]
      flat(
        [
          at2(p),
          at2(q),
          at2(q).map((v, i) => v + (i === 2) * 4),
          at2(p).map((v, i) => v + (i === 2) * 4),
        ],
        shade(RED, 0.42),
        out,
      )
    }
    for (let s = EAVE[0] + 24; s < END - 6; s += 24)
      // Up to the ridge, or to the hip beside it.
      rib([s, EAVE[1] + 1], [s, s < TOP[0] ? EAVE[1] + ((s - EAVE[0]) / 450) * 378 : TOP[1]], [1, 0, 0])
    for (let d = EAVE[1] + 24; d < REAR - 6; d += 24)
      rib(
        [EAVE[0] + 1, d],
        [d < TOP[1] ? EAVE[0] + ((d - EAVE[1]) / 378) * 450 : TOP[0] - ((d - TOP[1]) / 840) * 450, d],
        [0, -1, 0],
      )
    for (let s = EAVE[0] + 48; s < END - 6; s += 48)
      rib([s, REAR - 1], [s, s < TOP[0] ? REAR - ((s - EAVE[0]) / 450) * 840 : TOP[1]], [1, 0, 0])
  }
  // The gable: grey plaster up to the sheet metal, with a window to the attic.
  const wall = k.side(at(960, 0, 0).slice(0, 2), at(960, 1060, 0).slice(0, 2), [0, 1]),
    edge = (s) => height(960, s) - 8,
    plaster = dye('Köy sıvası', paint(118, 124, 136)),
    attic = [575, 690, 318, 376]
  const above = (s0, s1, w0) =>
    k.face(
      'Köy sıvası',
      [
        wall.at(s0, w0),
        wall.at(s1, w0),
        wall.at(s1, edge(s1)),
        ...(s0 < 290 && s1 > 290 ? [wall.at(290, edge(290))] : []),
        wall.at(s0, edge(s0)),
      ],
      plaster,
      { out: [0, 1, 0], fade: 1, dirt: 0.35 },
    )
  if (far) above(0, 1060, 284)
  else {
    above(0, attic[0], 284)
    above(attic[0], attic[1], attic[3])
    above(attic[1], 1060, 284)
    k.wall(
      'Köy sıvası',
      { ...wall, at: (s, w, o) => wall.at(s + attic[0], w, o), long: attic[1] - attic[0] },
      [284, attic[2]],
      plaster,
      {
        fade: 1,
        dirt: 0.35,
      },
    )
    k.window(wall, attic, { frame: PALE, wall: GREY, deep: 10, room: 7, sill: false })
  }
  // Dark corrugated sheets close the gap under the edge of the roof, down to that of the balcony.
  const first = [1022, 150],
    last = [1052, REAR - 6],
    parts = far ? 1 : 7
  for (let n = 0; n < parts; n++) {
    const [p, q] = [n / parts, (n + 1) / parts].map((t) => [
        first[0] + (last[0] - first[0]) * t,
        first[1] + (last[1] - first[1]) * t,
      ]),
      low = (s) => 262 - (s - 960) * 0.1,
      tops = p[1] < 290 && q[1] > 290 ? [[1026, 290, 466]] : []
    k.face(
      'Köy sacı',
      [
        [...q, low(q[0])],
        [...p, low(p[0])],
        [...p, height(...p) - 9],
        ...tops,
        [...q, height(...q) - 9],
      ].map((x) => at(...x)),
      dye('Köy sacı', shade(DARK, 0.92 + 0.16 * (n % 2))),
      { out: [0, 1, 0], grain: [0, 0, 1], fade: 1, dim: 1.1 },
    )
  }
  // From below the roof is as dark as these where it stands out over the gable.
  for (const [p, q] of [
    [[EAVE[1] + 30], [TOP[1]]],
    [[TOP[1]], [REAR]],
  ])
    flat(
      [
        [940, p[0], height(940, p[0]) - 5],
        [END - 1, p[0], height(END, p[0]) - 5],
        [END - 1, q[0], height(END, q[0]) - 5],
        [940, q[0], height(940, q[0]) - 5],
      ],
      DARK,
      [0, 0, -1],
    )
  const rim = (p, q, high, tint, out) =>
    flat([p, q, [q[0], q[1], q[2] - high], [p[0], p[1], p[2] - high]], tint, out)
  rim(b, c, 13, DARK, [0, 1, 0])
  rim(c, d, 13, DARK, [0, 1, 0])
  // Its boarded underside, a narrow fascia and the gutter before it.
  const ring = [
      [-61, -74, 295],
      [1049, -62, 296],
    ],
    under = (points) =>
      k.face(
        'Köy sacı',
        points.map((p) => at(...p)),
        dye('Köy sacı', SOFFIT),
        { out: [0, 0, -1], grain: points.grain, fade: 1, dim: 2.6, size: 1 / 64 },
      )
  const soffit = (points, grain) => under(Object.assign(points, { grain }))
  soffit([[0, 0, 286], [960, 0, 286], ring[1], ring[0]], [0, 1, 0])
  soffit([[0, 1060, 286], [0, 0, 286], ring[0], [-61, 1118, 295]], [1, 0, 0])
  soffit(
    [
      [960, 1060, 286],
      [0, 1060, 286],
      [-61, 1118, 295],
      [1049, 1118, 293],
    ],
    [0, 1, 0],
  )
  const gutter = [
    [
      [EAVE[0], EAVE[1]],
      [1059, EAVE[1]],
      [-1, 0, 0],
    ],
    [
      [EAVE[0], REAR],
      [EAVE[0], EAVE[1]],
      [0, -1, 0],
    ],
    [
      [END, REAR],
      [EAVE[0], REAR],
      [1, 0, 0],
    ],
  ]
  for (const [p, q, out] of gutter) {
    const way = [out[1], out[0]],
      shift = (at2, o) => [at2[0] + way[0] * o, at2[1] + way[1] * o]
    // A half round in three flat pieces, then the edge of the soffit behind it.
    const profile = far
      ? [
          [0, 308],
          [0, 294],
        ]
      : [
          [3, 309],
          [3, 302],
          [-1, 297],
          [-9, 296],
        ]
    for (let n = 1; n < profile.length; n++) {
      const [[o0, h0], [o1, h1]] = [profile[n - 1], profile[n]]
      flat(
        [
          [...shift(p, o0), h0],
          [...shift(q, o0), h0],
          [...shift(q, o1), h1],
          [...shift(p, o1), h1],
        ],
        shade(RED, 1.12 - 0.22 * n),
        n === 3 ? [0, 0, -1] : out,
      )
    }
    if (!far)
      flat(
        [
          [...shift(p, -12), 297],
          [...shift(q, -12), 297],
          [...shift(q, -12), 292],
          [...shift(p, -12), 292],
        ],
        paint(150, 92, 86),
        out,
      )
  }
  // The gable end of the soffit, the chimney with its black hat.
  flat(
    [
      [1049, -62, 296],
      [960, 0, 286],
      [960, 0, 340],
      [1059, -88, 308],
    ],
    DARK,
    [0, 1, 0],
  )
  const cw = height(200, 560)
  k.box(
    'Renk',
    [560 - 542, 560 - 518],
    [200 - 492, 200 - 468],
    [cw - 20, far ? 556 : 530],
    paint(206, 96, 66),
    { skip: 'e', fade: 1 },
  )
  if (far) return
  k.box('Renk', [18 + 1, 42 - 1], [-292 + 1, -268 - 1], [530, 544], paint(24, 22, 22), {
    skip: 'e',
    fade: 1,
  })
  // A bent sheet on four legs over it.
  for (const x of [-1, 1])
    flat(
      [
        [200, 536, 562],
        [200, 584, 562],
        [200 + 27 * x, 584, 547],
        [200 + 27 * x, 536, 547],
      ],
      paint(30, 30, 32),
      [0, x, 2],
    )
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      k.bar(at(200 + 10 * i, 560 + 10 * j, 542), at(200 + 12 * i, 560 + 12 * j, 556), 0.8, IRON, 'Renk')
  // Caps on the ridge and the hips, the bar that holds the snow, a crumpled sheet at the corner.
  const cap = (p, q, tint = RIDGE) => {
    const way = [q[0] - p[0], q[1] - p[1]],
      long = Math.hypot(...way),
      [x, y] = [(-way[1] / long) * 13, (way[0] / long) * 13]
    for (const m of [-1, 1])
      flat(
        [
          [p[0], p[1], p[2] + 4],
          [q[0], q[1], q[2] + 4],
          [q[0] + x * m, q[1] + y * m, q[2] - 2],
          [p[0] + x * m, p[1] + y * m, p[2] - 2],
        ],
        tint,
        [y * m, x * m, 20],
      )
  }
  cap(TOP, c)
  cap(a, TOP)
  cap(e, TOP)
  for (const [s0, s1] of [
    [30, 420],
    [420, 812],
  ]) {
    const [p, q] = [
      [s0, 62 + 0.02 * s0],
      [s1, 62 + 0.02 * s1],
    ]
    k.bar(at(...p, height(...p) + 4), at(...q, height(...q) + 4), [5, 3.5], SNOW, 'Renk', { fade: 1 })
  }
  const crease = [
    [962, 30, 366],
    [1000, 18, 364],
    [1062, -70, 320],
    [1050, -84, 314],
    [940, -4, 348],
  ]
  flat(crease, shade(RIDGE, 1.1), [-1, 0, 2])
  flat([crease[4], crease[3], [1046, -86, 308], [940, -10, 342]], shade(RED, 0.5), [-1, 0, 0.4])
}

// The balcony on iron posts above the yard: a floor of boards, a dark roof that leans on the house, a
// rail with scrolls.
function balcony(k, at, ground, far) {
  const [D0, D1, S1] = [70, 743, 1262],
    iron = (p, q, half, tint = DARK) => k.bar(at(...p), at(...q), half, tint, 'Renk', { fade: 1 }),
    top = (s) => 244 - (s - 960) * 0.107,
    face = (points, out, tint, material = 'Renk', rest = {}) =>
      k.face(
        material,
        points.map((p) => at(...p)),
        material === 'Renk' ? tint : dye(material, tint),
        { out, fade: 1, ...rest },
      )
  // Roof: dark corrugated sheet, paler from below where the sun shines through the gaps.
  const [A, B] = [D0 - 22, D1 + 28],
    wave = (h, out, tint, dim) => {
      const n = far ? 1 : 3
      for (let j = 0; j < n; j++) {
        const [p, q] = [A + ((B - A) * j) / n, A + ((B - A) * (j + 1)) / n]
        face(
          [
            [960, p, top(960) + h],
            [1297, p, top(1297) + h],
            [1297, q, top(1297) + h],
            [960, q, top(960) + h],
          ],
          out,
          tint,
          'Köy sacı',
          { grain: [1, 0, 0], dim },
        )
      }
    }
  wave(0, [0, 0.1, 1], DARK, 1)
  wave(-1.5, [0, 0, -1], paint(96, 92, 90), 1.6)
  // Posts stand on the ground, the floor hangs between them.
  for (const [s, d] of [
    [979, D0],
    [1229, D0],
    [1232, 229],
    [1232, D1 - 4],
    [979, D1 - 4],
  ])
    k.box(
      'Renk',
      [d - 536, d - 524],
      [s - 486, s - 474],
      [ground(d - 530, s - 480) - 20, top(s) - 2],
      DARK,
      { skip: 'e', fade: 1 },
    )
  const boards = paint(150, 128, 106)
  face(
    [
      [960, D0, -7],
      [S1, D0, -7],
      [S1, D1, -7],
      [960, D1, -7],
    ],
    [0, 0, 1],
    boards,
    'Köy tahtası',
    {
      grain: [1, 0, 0],
      dim: 0.9,
    },
  )
  face(
    [
      [960, D0, -12],
      [S1, D0, -12],
      [S1, D1, -12],
      [960, D1, -12],
    ],
    [0, 0, -1],
    shade(boards, 0.6),
    'Köy tahtası',
    { grain: [1, 0, 0], dim: 1.5 },
  )
  for (const [p, q] of [
    [
      [960, D0],
      [S1, D0],
    ],
    [
      [S1, D0],
      [S1, D1],
    ],
    [
      [S1, D1],
      [960, D1],
    ],
  ])
    iron([...p, -13], [...q, -13], [2.5, 7])
  // Rafters along the house, purlins across.
  if (!far) {
    iron([964, D0, 236], [1295, D0, 200.5], [2.5, 5])
    iron([964, D1, 236], [1295, D1, 200.5], [2.5, 5])
    for (const d of [235, 400, 570]) iron([964, d, 237], [1293, d, 202], [2, 3.5])
    for (const s of [1040, 1120, 1200, 1284]) iron([s, A + 4, top(s) - 4], [s, B - 4, top(s) - 4], 1.9)
    face(
      [
        [1298, 300, 209],
        [1298, 372, 209],
        [1298, 372, 199],
        [1298, 300, 199],
      ],
      [0, 1, 0],
      RED,
    )
  }
  // The rail: two thin bars, upright ones between them, scrolls in every third gap.
  for (const [p, q, out] of [
    [
      [984, D0],
      [S1 - 4, D0],
      [-1, 0, 0],
    ],
    [
      [S1 - 4, D0],
      [S1 - 4, D1],
      [0, 1, 0],
    ],
    [
      [S1 - 4, D1],
      [984, D1],
      [1, 0, 0],
    ],
  ]) {
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]),
      spot = (x, w) => [p[0] + ((q[0] - p[0]) * x) / long, p[1] + ((q[1] - p[1]) * x) / long, w]
    iron(spot(0, 89), spot(long, 89), [1.8, 1.4], IRON)
    if (far) continue
    iron(spot(0, 2), spot(long, 2), 1.2, IRON)
    const n = Math.round(long / 17)
    for (let j = 1; j < n; j++) {
      const x = (long * j) / n,
        // Each bar stands askew, so it shows from everywhere.
        [e, f] = [0.9 * (out[1] || 0.7), 0.9 * (out[0] || 0.7)]
      face(
        [
          [spot(x, 2)[0] - e, spot(x, 2)[1] - f, 2],
          [spot(x, 2)[0] + e, spot(x, 2)[1] + f, 2],
          [spot(x, 2)[0] + e, spot(x, 2)[1] + f, 89],
          [spot(x, 2)[0] - e, spot(x, 2)[1] - f, 89],
        ],
        out,
        IRON,
      )
      if (out[0] === 1 || j % 4 !== 1) continue
      // An S over the height of the rail: it rolls in at both ends.
      const mid = x + long / n / 2,
        s = [-1, 1].map((m) =>
          Array.from({ length: 7 }, (_, i) => {
            const t = i / 6,
              q2 = t * 5.2,
              r = 11.5 * (1 - 0.72 * t)
            return at(...spot(mid + m * (r * Math.cos(q2) - 8), 46 + m * (17 + r * Math.sin(q2))))
          }),
        )
      for (const points of s) ribbon(k, points, 0.75, IRON, out)
      ribbon(k, [s[0][0], at(...spot(mid, 46)), s[1][0]], 0.75, IRON, out)
      // Toward the road a second one turns the other way, both together look like a lyre.
      if (out[0] !== -1) continue
      const twin = [-1, 1].map((m) =>
        Array.from({ length: 7 }, (_, i) => {
          const q2 = (i / 6) * 4.6,
            r = 8.5 * (1 - (0.68 * i) / 6)
          return at(...spot(mid + 19 - m * (r * Math.cos(q2) - 7), 46 + m * (16 + r * Math.sin(q2))))
        }),
      )
      for (const points of twin) ribbon(k, points, 0.7, IRON, out)
      ribbon(k, [twin[0][0], at(...spot(mid + 19, 46)), twin[1][0]], 0.7, IRON, out)
    }
  }
}
// By the `look` in src/briket.ts.
export const HOMES = { 'briket ev': briketEv }
