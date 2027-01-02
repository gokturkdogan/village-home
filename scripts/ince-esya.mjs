// What stands along the road through İnce, after the photos: the hut and the graves at the fork, a
// shed of old boards, a waste container, walls, vans, laurels, a palm, and the poles that carry one
// twisted cable from the fork up to our house. Their places stand in src/ince.ts.
import { land } from '../src/cevre.ts'
import { MASTS, onRoad } from '../src/koy.ts'
import { paint, random, unit } from './avlu-sekil.mjs'
import { BOARD, GREY, PALE, blocks, joints, lean, strip } from './ince-ortak.mjs'
import { leafy } from './koy-agac.mjs'
import { CELLS } from './koy-doku.mjs'
import { four } from './koy-ev.mjs'
import { IRON, LIT, ROOMS, Yapi, clamp, dye, shade } from './koy-sekil.mjs'
import { letters } from './koy-yapi.mjs'

const OLD = paint(138, 126, 110),
  RED = paint(128, 76, 58),
  ZINC = paint(172, 178, 182)
// The land below a place in the frame of a thing.
export const under = (k) => (u, v) => land(...k.world([u, v, 0]).slice(0, 2)) - k.z
// A branch or a log: a bar with six sides.
export const stick = (k, p, q, r, tint) => {
  const way = unit(q.map((v, i) => v - p[i])),
    long = Math.hypot(...q.map((v, i) => v - p[i]))
  k.turn(
    'Renk',
    p,
    [
      [0, 0],
      [r, 0],
      [r * 0.9, long],
      [0, long],
    ],
    (ring) => (ring === 0 || ring === 3 ? paint(196, 166, 128) : tint),
    { axis: way, around: 6, fade: 1 },
  )
}

// A hut of concrete blocks: a door of planks, two shutters, a roof of old boards and sheet metal.
function kulube(k) {
  const all = four(k, [-95, 95, -80, 80]),
    TOP = 218
  for (const [name, side] of Object.entries(all))
    blocks(
      k,
      false,
      side,
      [0, side.long],
      [-90, name === 'front' ? TOP + 12 : TOP],
      paint(160, 161, 156),
      {
        dirt: 0.25,
      },
    )
  const boards = (side, [s0, s1, w0, w1], wide) => {
    strip(k, side, [s0 - 9, s1 + 9], [w0 - 9, w1 + 9], 3, RED)
    for (let s = s0, n = 0; s < s1 - 2; s += wide, n++)
      strip(
        k,
        side,
        [s + 0.6, Math.min(s1, s + wide - 0.6)],
        [w0, w1],
        5,
        shade(paint(198, 160, 130), 0.8 + 0.3 * k.rand()),
        'Köy tahtası',
      )
  }
  boards(all.front, [66, 156, 12, 200], 15)
  for (const w of [44, 160]) strip(k, all.front, [70, 152], [w, w + 8], 7, shade(RED, 1.1))
  strip(k, all.front, [70, 75], [100, 112], 10, IRON)
  boards(all.left, [48, 112, 140, 196], 16)
  boards(all.left, [52, 108, 56, 96], 18)
  strip(k, all.left, [46, 114], [50, 55], 6, RED)
  // The roof falls to the back, its boards stick out unevenly.
  for (let u = -118; u < 118; u += 15) {
    const more = 12 * k.rand()
    k.bar(
      [u + 7, -112 - more, 222],
      [u + 7, 112 + more, 250],
      [7.2, 2.2],
      shade(paint(96, 84, 74), 0.7 + 0.5 * k.rand()),
      'Köy tahtası',
      { fade: 1 },
    )
  }
  k.patches(
    'Köy sacı',
    [
      [-112, -106, 227],
      [112, -106, 227],
      [112, 104, 254],
      [-112, 104, 254],
    ],
    dye('Köy sacı', paint(96, 92, 90)),
    { out: [0, 0, 1], grain: [1, 0, 0], dirt: 0.8, fade: 1 },
  )
}

// The concrete pillar of an old gate with logs on it, and dry branches on the ground before it.
function ayak(k) {
  const g = under(k)
  k.box('Köy sıvası', [-64, 64], [-52, 52], [-120, 148], dye('Köy sıvası', paint(146, 138, 124)), {
    skip: 'e',
    fade: 1,
    dirt: (p) => clamp(0.95 - p[2] / 260, 0.3, 1),
  })
  const bark = [paint(92, 76, 62), paint(112, 96, 78), paint(74, 66, 56)]
  for (let row = 0; row < 4; row++)
    for (let n = 0; n < 6 - row; n++) {
      const v = -42 + n * 17 + row * 8 + 5 * (k.rand() - 0.5),
        w = 156 + row * 14 + 3 * k.rand(),
        mid = 46 * (k.rand() - 0.5),
        half = 34 + 32 * k.rand(),
        skew = 22 * (k.rand() - 0.5)
      stick(
        k,
        [mid - half, v - skew / 2, w],
        [mid + half, v + skew / 2, w + 9 * (k.rand() - 0.3)],
        5.5 + 4.5 * k.rand(),
        bark[Math.floor(k.rand() * 3)],
      )
    }
  // Thin twigs, most of them on one heap, each with a shoot or two to the side.
  const rand = random(4),
    twig = (u, v, turn, long, wide) => {
      const [x, y] = [Math.cos(turn), Math.sin(turn)],
        end = [u + long * x, v + long * y],
        foot = g(u, v) + 1.2
      k.face(
        'Renk',
        [
          [u - y * wide, v + x * wide, foot],
          [u + y * wide, v - x * wide, foot],
          [...end, g(...end) + 1.5 + 4 * rand()],
        ],
        shade(paint(70, 56, 46), 0.7 + 0.6 * rand()),
        { out: [0, 0, 1], fade: 1 },
      )
    }
  for (let n = 0; n < 150; n++) {
    const q = rand() * 6.3,
      far = 190 * rand() ** 1.2,
      [u, v] = [170 + far * Math.cos(q), 210 + 0.8 * far * Math.sin(q)],
      turn = rand() * 6.3,
      long = 10 + 42 * rand() ** 2
    twig(u, v, turn, long, 0.9 + 0.5 * rand())
    for (let m = 0; m < 2; m++) {
      const t = long * (0.3 + 0.4 * rand())
      twig(
        u + t * Math.cos(turn),
        v + t * Math.sin(turn),
        turn + (rand() < 0.5 ? 0.7 : -0.7),
        long * (0.25 + 0.25 * rand()),
        0.6,
      )
    }
  }
}

// A gate of grey boards that nobody opens any more.
function kapi(k) {
  for (const u of [-80, 80])
    k.box('Renk', [u - 5, u + 5], [-5, 5], [-60, 188], shade(OLD, 0.7), { skip: 'e', fade: 1 })
  for (let u = -74, n = 0; u < 72; u += 12.5, n++) {
    const high = 158 + 22 * k.rand()
    k.box(
      'Köy tahtası',
      [u, u + 11],
      [-1.5, 1.5],
      [6 + 8 * k.rand(), high],
      dye('Köy tahtası', shade(OLD, 0.7 + 0.4 * k.rand())),
      { fade: 1 },
    )
  }
  for (const w of [40, 138])
    k.box('Köy tahtası', [-78, 78], [1.5, 6], [w, w + 10], dye('Köy tahtası', shade(OLD, 0.66)), {
      fade: 1,
      grain: 'u',
    })
}

// Three old graves behind a low wall, with stones that carry no names here.
function mezarlik(k) {
  const g = under(k),
    wall = dye('Kuru taş', paint(104, 102, 92)),
    low = Math.min(g(-240, 96), g(240, 96), g(-240, -96), g(240, -96)) - 30,
    top = Math.max(g(-220, 80), g(220, 80)) + 34
  for (const [u, v] of [
    [
      [-245, 245],
      [80, 98],
    ],
    [
      [-245, 245],
      [-98, -80],
    ],
    [
      [-245, -227],
      [-80, 80],
    ],
    [
      [227, 245],
      [-80, 80],
    ],
  ])
    k.box('Kuru taş', u, v, [low, top], wall, { skip: 'e', grain: 'u', fade: 1, dirt: 0.8 })
  k.box('Renk', [-228, 228], [-81, 81], [low, top - 16], paint(74, 72, 48), { skip: 'e', fade: 1 })
  const marble = paint(186, 182, 168)
  ;[-150, 0, 150].forEach((u, n) => {
    const w = top - 16,
      tint = shade(marble, [0.94, 0.8, 1.04][n]),
      box = (a, b, c) =>
        k.box('Köy sıvası', a, b, c, dye('Köy sıvası', tint), { skip: 'e', fade: 1, dirt: 0.5 })
    box([u - 52, u + 52], [70, 80], [w, w + 26])
    box([u - 52, u + 52], [-80, -70], [w, w + 26])
    box([u - 52, u - 42], [-70, 70], [w, w + 26])
    box([u + 42, u + 52], [-70, 70], [w, w + 26])
    // The headstone ends in a low arch.
    const ring = Array.from({ length: 9 }, (_, j) => {
        const q = (j / 8) * Math.PI
        return [u + 27 * Math.cos(q), w + 74 + 15 * Math.sin(q)]
      }),
      shape = [[u + 27, w + 4], ...ring, [u - 27, w + 4]]
    for (const s of [-1, 1])
      k.face(
        'Köy sıvası',
        shape.map(([a, h]) => [a, -74 + s * 4, h]),
        dye('Köy sıvası', tint),
        { out: [0, s, 0], fade: 1, dirt: 0.4 },
      )
    shape.forEach(([a, h], j) => {
      const [b, m] = shape[(j + 1) % shape.length]
      k.face(
        'Köy sıvası',
        [
          [a, -78, h],
          [b, -78, m],
          [b, -70, m],
          [a, -70, h],
        ],
        dye('Köy sıvası', tint),
        { out: [a + b - 2 * u, 0, h + m - 2 * w - 80], fade: 1, dirt: 0.5 },
      )
    })
    for (let j = 0; j < 5; j++)
      k.tuft(
        [u - 28 + 56 * k.rand(), -46 + 104 * k.rand(), w - 2],
        40 + 20 * k.rand(),
        28 + 26 * k.rand(),
        j % 2 ? [0.25, 0.5] : [0.75, 0.5],
        [190, 206, 150],
        2,
      )
  })
}

// A shed of boards and old sheet metal on posts, firewood inside.
function baraka(k) {
  const g = under(k),
    low = Math.min(g(-130, -105), g(130, -105), g(-130, 105), g(130, 105)) - 20,
    [U, V, TOP] = [128, 100, 226],
    all = four(k, [-U, U, -V, V]),
    open = [70, 190, 96, 178]
  for (const u of [-U + 5, U - 5])
    for (const v of [-V + 5, V - 5])
      k.box('Renk', [u - 6, u + 6], [v - 6, v + 6], [low, TOP], shade(OLD, 0.6), { skip: 'e', fade: 1 })
  for (const [name, side] of Object.entries(all)) {
    for (let s = 0; s < side.long - 2; s += 17) {
      const [a, b] = [s, Math.min(side.long, s + 16)],
        tint = shade(paint(164, 160, 152), 0.7 + 0.45 * k.rand()),
        cut = name === 'front' && b > open[0] && a < open[1],
        foot = 10 + 10 * k.rand()
      for (const [w0, w1] of cut
        ? [
            [foot, open[2]],
            [open[3], TOP],
          ]
        : [[foot, TOP - 6 * k.rand()]])
        strip(k, side, [a, b], [w0, w1], 2 + 1.5 * k.rand(), tint, 'Köy tahtası', { dirt: 0.5 })
    }
    k.slat(side, [0, side.long], [14, TOP - 8], [-5, -3], paint(42, 36, 32), 'Renk', { fade: 1 })
  }
  // Sheets of metal cover the weather side.
  strip(k, all.left, [4, 150], [40, TOP - 12], 6, ZINC, 'Köy sacı', { dirt: 0.5 })
  strip(k, all.front, [194, 252], [20, TOP - 20], 6, shade(ZINC, 0.94), 'Köy sacı', { dirt: 0.6 })
  lean(
    k,
    false,
    k.side([-U - 24, -V - 22], [U + 24, -V - 22], [0, 1]),
    [0, 2 * U + 48],
    [0, 2 * V + 50],
    [286, 214],
    { tint: ZINC, wood: shade(BOARD, 0.8), trim: shade(ZINC, 0.8) },
  )
}

// A green container of the town with its lid, wheels and a strip that shines in the headlights.
function konteyner(k) {
  const GREEN = paint(52, 98, 70),
    face = (pts, out, tint = GREEN) => k.face('Renk', pts, tint, { out, fade: 40 }),
    [a, b, c, d] = [58, 42, 66, 50],
    [w0, w1] = [24, 112],
    q = (s, t, x, y, w) => [s * x, t * y, w]
  for (const t of [-1, 1]) {
    face([q(-1, t, a, b, w0), q(1, t, a, b, w0), q(1, t, c, d, w1), q(-1, t, c, d, w1)], [0, t, -0.1])
    face([q(t, -1, a, b, w0), q(t, 1, a, b, w0), q(t, 1, c, d, w1), q(t, -1, c, d, w1)], [t, 0, -0.1])
    // Ribs on the long sides, the bars the lorry lifts it by.
    for (const u of [-44, -15, 15, 44])
      k.bar(
        [u * 0.9, t * (b + 1), w0 + 6],
        [u, t * (d + 1), w1 - 8],
        [2.5, 1.5],
        shade(GREEN, 0.82),
        'Renk',
      )
    k.bar([t * (c + 6), -d * 0.7, 98], [t * (c + 6), d * 0.7, 98], 2.4, shade(GREEN, 0.7), 'Renk')
  }
  face(
    [q(-1, -1, a, b, w0), q(1, -1, a, b, w0), q(1, 1, a, b, w0), q(-1, 1, a, b, w0)],
    [0, 0, -1],
    shade(GREEN, 0.5),
  )
  k.box('Renk', [-c - 3, c + 3], [-d - 3, d + 3], [w1, w1 + 6], shade(GREEN, 0.86))
  // The round lid in two halves.
  const arc = Array.from({ length: 7 }, (_, j) => [
    -(d + 3) + ((2 * d + 6) * j) / 6,
    w1 + 6 + 20 * Math.sin((Math.PI * j) / 6),
  ])
  for (let j = 1; j < arc.length; j++) {
    const [[v0, h0], [v1, h1]] = [arc[j - 1], arc[j]]
    face(
      [
        [-c - 2, v0, h0],
        [c + 2, v0, h0],
        [c + 2, v1, h1],
        [-c - 2, v1, h1],
      ],
      [0, h0 - h1, 9],
      shade(GREEN, 1.16),
    )
  }
  for (const s of [-1, 1])
    face(
      arc.map(([v, h]) => [s * (c + 2), v, h]),
      [s, 0, 0],
      shade(GREEN, 1.05),
    )
  for (const u of [-46, 46])
    for (const v of [-32, 32]) {
      k.box('Renk', [u - 3, u + 3], [v - 3, v + 3], [14, 26], shade(IRON, 1.8))
      k.turn(
        'Renk',
        [u - 3, v, 8],
        [
          [0, 0],
          [9, 0],
          [9, 6],
          [0, 6],
        ],
        paint(30, 30, 32),
        { axis: [1, 0, 0], around: 10 },
      )
    }
  for (const t of [-1, 1]) {
    const put = (text, size, w) =>
      letters(k, text, size, size * 0.13, paint(226, 232, 226), (x, y) => [
        t * x,
        t * (b + 2.2 + ((d - b) * (w + y - w0)) / (w1 - w0)),
        w + y,
      ])
    put('AKTAŞ KÖYÜ', 9, 76)
    put('ÇEVRENİ TEMİZ TUT', 5, 62)
    for (let n = 0; n < 5; n++)
      k.slat(
        k.side([-t * 56, t * (d - 1)], [t * 56, t * (d - 1)], [0, t]),
        [4 + n * 6, 10 + n * 6],
        [92, 99],
        [0, 2],
        n % 2 ? PALE : paint(196, 32, 30),
        'Renk',
      )
  }
}

// A white van of the village, parked. It looks along +v.
function minibus(k) {
  const WHITE2 = paint(236, 236, 234),
    DARK2 = paint(40, 42, 46),
    line = [
      [-270, 34],
      [268, 34],
      [274, 62],
      [268, 98],
      [208, 122],
      [140, 212],
      [108, 232],
      [-256, 238],
      [-270, 214],
    ],
    wide = (w) => 98 - 13 * clamp((w - 110) / 128, 0, 1)
  for (const s of [-1, 1]) {
    const at = ([v, w]) => [s * wide(w), v, w],
      low = [
        [-270, 34],
        [268, 34],
        [274, 62],
        [268, 98],
        [240, 110],
        [-270, 110],
      ],
      high = [
        [-270, 110],
        [240, 110],
        [208, 122],
        [140, 212],
        [108, 232],
        [-256, 238],
        [-270, 214],
      ]
    k.face('Renk', low.map(at), WHITE2, { out: [s, 0, 0], fade: 60 })
    k.face('Renk', high.map(at), WHITE2, { out: [s, 0, 0.1], fade: 60 })
    // Glass from the door to the rear, with posts between.
    for (const [a, b, c] of [
      [96, 196, 1],
      [-22, 86, 0],
      [-140, -32, 0],
      [-256, -150, 0],
    ]) {
      const pts = [
        [a, 130],
        [b, 130],
        [c ? 142 : b, 202],
        [a, 202],
      ]
      k.glass(
        pts.map(([v, w]) => [[s * (wide(w) + 0.6), v, w], clamp((v - a) / 120, 0, 1), (w - 130) / 72]),
        ROOMS.araç,
        false,
      )
    }
    for (const v of [90, -28])
      k.face(
        'Renk',
        [
          [s * (wide(60) + 0.5), v - 0.8, 42],
          [s * (wide(60) + 0.5), v + 0.8, 42],
          [s * (wide(205) + 0.5), v + 0.8, 206],
          [s * (wide(205) + 0.5), v - 0.8, 206],
        ],
        DARK2,
        { out: [s, 0, 0] },
      )
    k.face(
      'Renk',
      [
        [s * 98.6, -262, 58],
        [s * 98.6, 262, 58],
        [s * 98.6, 262, 70],
        [s * 98.6, -262, 70],
      ],
      paint(84, 86, 90),
      { out: [s, 0, 0] },
    )
    for (const v of [172, -172]) {
      k.turn(
        'Renk',
        [s * 76, v, 33],
        [
          [0, 0],
          [33, 0],
          [33, 22],
          [20, 24],
          [0, 23],
        ],
        (ring) => (ring > 2 ? paint(176, 178, 182) : paint(28, 28, 30)),
        { axis: [s, 0, 0], around: 14 },
      )
      const arch = Array.from({ length: 9 }, (_, j) => [
        s * 98.3,
        v + 41 * Math.cos((j / 8) * Math.PI),
        33 + 41 * Math.sin((j / 8) * Math.PI),
      ])
      k.face('Renk', arch, paint(24, 24, 26), { out: [s, 0, 0] })
    }
    k.box('Renk', [s * 98 - (s < 0 ? 16 : 0), s * 98 + (s > 0 ? 16 : 0)], [186, 198], [124, 150], DARK2)
    k.face(
      'Renk',
      [
        [s * 92, 270, 76],
        [s * 56, 275, 76],
        [s * 56, 273, 96],
        [s * 92, 268, 96],
      ],
      LIT[0],
      { out: [0, 1, 0] },
    )
    k.face(
      'Renk',
      [
        [s * 94, -270.8, 92],
        [s * 78, -270.8, 92],
        [s * 78, -270.8, 140],
        [s * 94, -270.8, 140],
      ],
      paint(170, 26, 24),
      { out: [0, -1, 0] },
    )
  }
  // Front, roof, rear.
  for (let j = 1; j < line.length; j++) {
    const [[v0, a0], [v1, a1]] = [line[j], line[(j + 1) % line.length]],
      pts = [
        [-wide(a0), v0, a0],
        [wide(a0), v0, a0],
        [wide(a1), v1, a1],
        [-wide(a1), v1, a1],
      ]
    k.face('Renk', pts, WHITE2, { out: [0, a1 - a0 || 0.01, v0 - v1], fade: 60 })
  }
  k.glass(
    [
      [[-88, 202.5, 131], 0, 0],
      [[88, 202.5, 131], 1, 0],
      [[82, 146, 206], 1, 1],
      [[-82, 146, 206], 0, 1],
    ],
    ROOMS['araç ön'],
    false,
  )
  k.glass(
    [
      [[-78, -271.2, 138], 0, 0],
      [[78, -271.2, 138], 1, 0],
      [[76, -271.2, 204], 1, 1],
      [[-76, -271.2, 204], 0, 1],
    ],
    ROOMS.araç,
    false,
  )
  k.box('Renk', [-96, 96], [262, 280], [34, 62], DARK2)
  k.box('Renk', [-96, 96], [-281, -266], [34, 60], DARK2)
  k.box('Renk', [-60, 60], [270, 276.6], [68, 90], paint(58, 60, 64))
}

// A laurel: a thick dark crown of stiff leaves. Around the foot of the big one bean poles lean.
export const crown = (seed, high, wide, low, size = 96, branches = 24) =>
  leafy({
    seed,
    cells: ['çay'],
    stems: [0, 1, 2].map((n) => ({
      girth: n ? 9 : 15,
      share: 0.34,
      path: [
        [4 * n, 3 * n, 0],
        [8 * n - 5, 6 * n - 4, low * 0.6],
        [26 * Math.cos(n * 2.1), 26 * Math.sin(n * 2.1), low + 60],
        [44 * Math.cos(n * 2.1), 44 * Math.sin(n * 2.1), high - 60],
      ],
    })),
    low,
    high,
    wide,
    profile: (t) => 0.55 + 0.52 * Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * t)) - 0.42 * t ** 3,
    branches,
    forks: 3,
    size,
    bark: [150, 142, 128],
    rise: 0.3,
  })
export function plant(k, { parts }, turn, tint) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  for (const [name, { p, t, c: tints, i }] of parts) {
    const part = k.shape.part(name),
      from = part.p.length / 3
    for (let n = 0; n < p.length; n += 3)
      part.p.push(...k.world([p[n] * c - p[n + 1] * s, p[n] * s + p[n + 1] * c, p[n + 2]]))
    part.t.push(...t)
    for (let n = 0; n < tints.length; n += 4)
      part.c.push(
        ...[0, 1, 2].map((m) =>
          Math.round(clamp(tints[n + m] * (name === 'Yaprak' ? tint[m] : 1), 0, 255)),
        ),
        tints[n + 3],
      )
    for (const n of i) part.i.push(from + n)
  }
}
function taflan(k, { half }) {
  const big = half[0] > 50,
    tint = [0.74, 0.72, 0.56]
  plant(k, big ? crown(5, 760, 230, 262, 110, 34) : crown(11, 480, 130, 205), k.rand() * 6, tint)
  if (!big) return
  for (let n = 0; n < 26; n++) {
    const q = 1.2 + 2.9 * (n / 26) + 0.1 * k.rand(),
      foot = 58 + 24 * k.rand()
    k.bar(
      [foot * Math.cos(q), foot * Math.sin(q), -8],
      [(10 + 12 * k.rand()) * Math.cos(q), (10 + 12 * k.rand()) * Math.sin(q), 262 + 70 * k.rand()],
      1.4 + 0.8 * k.rand(),
      shade(paint(138, 116, 92), 0.6 + 0.6 * k.rand()),
      'Renk',
      { fade: 1 },
    )
  }
  // The marker at the edge of the road: a red and white post.
  for (let n = 0; n < 4; n++)
    k.box('Renk', [-58, -50], [52, 60], [n * 22 - 6, n * 22 + 16], n % 2 ? PALE : paint(196, 34, 30), {
      skip: 'e',
    })
}

// A windmill palm: old leaf stalks stand off its trunk all the way up.
function palmiye(k) {
  // The trunk wears the torn brown fibres of its old leaves, thick below and thin under the crown.
  const HIGH = 540,
    N = 20,
    rings = Array.from({ length: N + 1 }, (_, n) => {
      const t = n / N
      return [(t < 0.55 ? 19 : 15) + 4 * Math.sin(t * 37) + 3 * k.rand(), HIGH * t - (n ? 0 : 20)]
    })
  k.turn(
    'Renk',
    [0, 0, 0],
    [...rings, [0, HIGH + 6]],
    (ring) => shade(paint(74, 62, 52), 0.72 + 0.4 * ((ring * 7) % 5) * 0.25),
    { around: 9, fade: 1 },
  )
  for (let n = 0; n < 330; n++) {
    const t = 0.03 + 0.96 * (n / 330),
      q = n * 2.39996,
      w = HIGH * t,
      r = (t < 0.55 ? 17 : 13) + 3 * k.rand(),
      long = 22 + 24 * k.rand(),
      d = [Math.cos(q), Math.sin(q)],
      side = [-d[1] * 4.4, d[0] * 4.4],
      off = r + 5 + 8 * k.rand()
    k.face(
      'Renk',
      [
        [d[0] * r - side[0], d[1] * r - side[1], w],
        [d[0] * r + side[0], d[1] * r + side[1], w],
        [d[0] * off, d[1] * off, w + (k.rand() < 0.8 ? -long : long * 0.5)],
      ],
      shade(k.rand() < 0.4 ? paint(110, 94, 78) : paint(58, 48, 42), 0.7 + 0.6 * k.rand()),
      { out: [...d, 0.2], fade: 1 },
    )
  }
  // Each leaf is a fan of narrow blades on a long stalk. They stand up in the middle and hang down
  // at the sides, the dead ones lie brown against the trunk.
  const leaves = 52
  for (let n = 0; n < leaves; n++) {
    const t = n / (leaves - 1),
      dead = t > 0.84,
      q = n * 2.39996 + 0.3 * k.rand(),
      d = unit([Math.cos(q), Math.sin(q), dead ? -3.4 : 1.7 - 2.5 * (t / 0.84)]),
      stalk = dead ? 40 + 34 * k.rand() : 44 + 20 * k.rand(),
      foot = [0, 0, HIGH + 2 - 26 * t],
      hub = foot.map((v, i) => v + d[i] * stalk),
      side = [-Math.sin(q), Math.cos(q), 0],
      tint = dead
        ? shade(paint(104, 78, 54), 0.75 + 0.4 * k.rand())
        : shade(k.rand() < 0.16 ? paint(98, 104, 52) : paint(50, 74, 38), 0.72 + 0.5 * k.rand()),
      spread = dead ? 0.5 : 1.75
    k.bar(foot, hub, 1.3, shade(tint, 0.8), 'Renk', { fade: 1 })
    for (let j = 0; j < 15; j++) {
      const a = ((j - 7) / 7) * spread,
        way = d.map((v, i) => v * Math.cos(a) + side[i] * Math.sin(a)),
        cross = d.map((v, i) => -v * Math.sin(a) + side[i] * Math.cos(a)),
        long = (50 + 12 * Math.cos(a)) * (0.88 + 0.24 * k.rand()),
        // The tips bend under their own weight.
        tip = hub.map((v, i) => v + way[i] * long - (i === 2 ? 12 + 12 * t : 0)),
        mid = hub.map((v, i) => v + way[i] * long * 0.55)
      k.face(
        'Renk',
        [hub, mid.map((v, i) => v + cross[i] * 2.7), tip, mid.map((v, i) => v - cross[i] * 2.7)],
        shade(tint, 0.8 + 0.4 * (j % 2)),
        { out: [d[0] * 0.3, d[1] * 0.3, 1], fade: 1 },
      )
    }
  }
}

// A wall along its own u. Its foot follows the land.
export function duvar(k, { half: [U, V], high, top, look }) {
  const g = under(k),
    [from, to] = [top].flat().length > 1 ? top : [top, top],
    level = (u) =>
      top === undefined ? g(u, 0) + high : from + ((to - from) * (u + U)) / (2 * U) - k.z,
    foot = (u) => Math.min(g(u, -V), g(u, V)) - 24,
    sides = four(k, [-U, U, -V, V])
  if (look === 'briket') {
    const low = Math.min(...[-1, -0.5, 0, 0.5, 1].map((t) => foot(t * U)))
    for (const side of Object.values(sides))
      blocks(k, false, side, [0, side.long], [low, level(0)], shade(GREY, 0.84), { dirt: 0.6 })
    return k.box('Köy sıvası', [-U, U], [-V, V], [level(0) - 1, level(0)], dye('Köy sıvası', GREY), {
      skip: 'abcde',
      fade: 1,
      dirt: 0.7,
    })
  }
  if (look === 'taş') {
    // Pale squared stone in courses, each stone in a slightly different tone.
    const cream = dye('Köy sıvası', paint(236, 218, 176)),
      n = Math.round((2 * U) / 70)
    for (const side of Object.values(sides)) {
      const m = Math.max(1, Math.round((side.long * n) / (2 * U)))
      for (let j = 0; j < m; j++) {
        const [a, b] = [(side.long * j) / m, (side.long * (j + 1)) / m],
          [p, q] = [side.at(a, 0, 0), side.at(b, 0, 0)]
        k.face(
          'Köy sıvası',
          [
            [p[0], p[1], foot(p[0])],
            [q[0], q[1], foot(q[0])],
            [q[0], q[1], level(q[0])],
            [p[0], p[1], level(p[0])],
          ],
          shade(cream, 0.84 + 0.24 * k.rand()),
          { out: side.n, grain: side.way, fade: 1, dirt: 0.3 },
        )
      }
    }
    for (const side of [sides.front, sides.back])
      for (let j = 0; j < n; j++) {
        const [a, b] = [(side.long * j) / n, (side.long * (j + 1)) / n],
          [p, q] = [side.at(a, 0, 0)[0], side.at(b, 0, 0)[0]],
          piece = {
            ...side,
            long: b - a,
            at: (s, w, o) => {
              const [x, y, z] = side.at(a + s, 0, o)
              return [x, y, z + w + level(p) + ((level(q) - level(p)) * s) / (b - a)]
            },
          }
        joints(k, piece, [-116, 0], [], shade(cream, 0.5), { every: 23, edge: 0, wide: 38 })
      }
    return k.face(
      'Köy sıvası',
      [
        [-U, -V, level(-U)],
        [U, -V, level(U)],
        [U, V, level(U)],
        [-U, V, level(-U)],
      ],
      shade(cream, 0.96),
      { out: [0, 0, 1], fade: 1, dirt: 0.4 },
    )
  }
  const tint = dye('Kuru taş', paint(140, 136, 122)),
    n = Math.max(1, Math.round((2 * U) / 90))
  for (let j = 0; j < n; j++) {
    const [a, b] = [j, j + 1].map((m) => -U + (2 * U * m) / n),
      [ha, hb] = [level(a) + 5 * k.rand(), level(b) + 5 * k.rand()]
    for (const s of [-1, 1])
      k.face(
        'Kuru taş',
        [
          [a, s * V, foot(a)],
          [b, s * V, foot(b)],
          [b, s * V * 0.86, hb],
          [a, s * V * 0.86, ha],
        ],
        tint,
        { out: [0, s, 0.1], fade: 1, dirt: 0.45 },
      )
    k.face(
      'Kuru taş',
      [
        [a, -V * 0.86, ha],
        [b, -V * 0.86, hb],
        [b, V * 0.86, hb],
        [a, V * 0.86, ha],
      ],
      shade(tint, 1.04),
      { out: [0, 0, 1], fade: 1, dirt: 0.6 },
    )
  }
  for (const s of [-1, 1]) {
    const h = level(s * U)
    k.face(
      'Kuru taş',
      [
        [s * U, -V, foot(s * U)],
        [s * U, V, foot(s * U)],
        [s * U, V * 0.86, h],
        [s * U, -V * 0.86, h],
      ],
      tint,
      { out: [s, 0, 0], fade: 1, dirt: 0.5 },
    )
  }
}

// A stake cut off short in the grass of last summer, straw and brown between what is green again.
function kuruOt(k, { high: R }) {
  const g = under(k)
  stick(k, [0, 0, g(0, 0) - 10], [2, 1, g(0, 0) + 24], 4.5, shade(OLD, 0.8))
  for (let n = 0; n < R * 0.34; n++) {
    const q = n * 2.39996,
      r = 12 + (R - 12) * Math.sqrt(k.rand()),
      [u, v] = [r * Math.cos(q), r * Math.sin(q)],
      dry = k.rand()
    k.tuft(
      [u, v, g(u, v) - 3],
      34 + 22 * k.rand(),
      12 + 17 * k.rand(),
      dry < 0.2 ? CELLS.başak : CELLS.ot,
      shade(dry < 0.72 ? [226, 178, 122] : [150, 148, 84], 0.66 + 0.4 * k.rand()),
      2,
    )
  }
}

export const THINGS = {
  kulübe: kulube,
  'kapı ayağı': ayak,
  'bahçe kapısı': kapi,
  mezarlık: mezarlik,
  baraka,
  konteyner,
  minibüs: minibus,
  taflan,
  palmiye,
  duvar,
  'kuru ot': kuruOt,
}

// A transmitter: three legs that close toward the top, flat irons crossing between them, dishes and
// long antennas above. It is seen from a thousand metres, so its irons are thick.
function verici(k, h) {
  const leg = (j, w) => {
      const r = 120 - 62 * (w / h),
        q = (j * 2 * Math.PI) / 3
      return [r * Math.cos(q), r * Math.sin(q), w]
    },
    steps = Math.round(h / 210),
    tone = (w) => (Math.floor((w / h) * 7) % 2 ? paint(222, 220, 216) : paint(196, 70, 56))
  k.box('Köy sıvası', [-125, 125], [-125, 125], [-260, 24], dye('Köy sıvası', GREY), { skip: 'e' })
  for (let n = 0; n < steps; n++) {
    const [a, b] = [(h * n) / steps, (h * (n + 1)) / steps],
      tint = tone((a + b) / 2)
    for (let j = 0; j < 3; j++) {
      const [p, q] = n % 2 ? [j, j + 1] : [j + 1, j]
      k.bar(leg(j, a), leg(j, b), 12, tint, 'Renk')
      k.bar(leg(p, a), leg(q, b), 7, tint, 'Renk')
      k.bar(leg(j, b), leg(j + 1, b), 7, tint, 'Renk')
    }
  }
  for (const [q, w] of [
    [0.4, 0.95],
    [2.5, 0.93],
    [4.6, 0.95],
    [1.2, 0.72],
  ]) {
    const [x, y] = [Math.cos(q), Math.sin(q)],
      r = 96
    k.bar([r * x, r * y, h * w - 130], [r * x, r * y, h * w + 130], 17, paint(228, 228, 226), 'Renk')
  }
  k.bar([0, 0, h], [0, 0, h + 320], 7, paint(196, 70, 56), 'Renk')
}

// A mast of the high voltage: four rusty angle irons with flats crossing between them, switches and
// stacks of brown insulators near its top. Returns where the three wires hang.
function pilon(k, h) {
  const RUSTED = paint(122, 92, 78),
    BROWN = paint(62, 44, 40),
    r = (w) => 46 - 24 * (w / h),
    at = (j, w) => [r(w) * (j === 0 || j === 3 ? -1 : 1), r(w) * (j < 2 ? -1 : 1), w],
    steps = Math.round(h / 84),
    // A flat iron from one leg to the next needs one face, one sees it from both sides.
    flat = (j, p, q, half, tint) => {
      const out = [
          [0, -1, 0],
          [1, 0, 0],
          [0, 1, 0],
          [-1, 0, 0],
        ][j],
        d = unit(q.map((v, i) => v - p[i])),
        n = [
          (d[1] * out[2] - d[2] * out[1]) * half,
          (d[2] * out[0] - d[0] * out[2]) * half,
          (d[0] * out[1] - d[1] * out[0]) * half,
        ],
        off = (a, s) => a.map((v, i) => v + n[i] * s)
      k.face('Renk', [off(p, -1), off(q, -1), off(q, 1), off(p, 1)], tint, { out })
    }
  k.box('Köy sıvası', [-66, 66], [-66, 66], [-120, 16], dye('Köy sıvası', GREY), { skip: 'e' })
  for (let j = 0; j < 4; j++) {
    k.bar(at(j, 0), at(j, h), 3.6, RUSTED, 'Renk')
    for (let n = 0; n < steps; n++) {
      const [a, b] = [(h * n) / steps, (h * (n + 1)) / steps],
        m = (j + 1) % 4
      flat(j, at(n % 2 ? j : m, a), at(n % 2 ? m : j, b), 2.6, shade(RUSTED, 0.9))
      flat(j, at(j, b), at(m, b), 2.4, RUSTED)
    }
  }
  const pot = ([u, v, w], axis, n = 4) =>
    k.turn(
      'Renk',
      [u, v, w],
      Array.from({ length: n * 2 + 1 }, (_, i) => [i % 2 ? 7.5 : 3, i * 5]),
      BROWN,
      { around: 8, axis },
    )
  const arms = [h - 20, h - 120, h - 210]
  for (const [n, w] of arms.entries()) {
    k.bar([-74, 0, w], [74, 0, w], [4, 3], RUSTED, 'Renk')
    for (const u of [-66, 66]) pot([u, 0, w + 3], [0, 0, 1], n ? 3 : 4)
    if (n) for (const v of [-1, 1]) pot([v * 20, v * 26, w - 24], unit([0, v, 0.2]), 4)
  }
  pot([0, 0, h], [0, 0, 1], 5)
  return [
    [-66, 0, h + 20],
    [0, 0, h + 50],
    [66, 0, h + 20],
  ]
}

// Poles of wood, lattice or concrete, one thick twisted cable from each to the next.
export function masts(shape) {
  const tops = MASTS.map(({ kind, at, h, lamp }, n) => {
    // The lamp reaches over the road.
    const ways = Array.from({ length: 24 }, (_, j) => (j * Math.PI) / 12),
      near = (q) => onRoad(at[0] + 220 * Math.cos(q), at[1] + 220 * Math.sin(q)),
      a = ways.reduce((best, q) => (near(q) < near(best) ? q : best)),
      k = new Yapi(shape, { at, a: (a * 180) / Math.PI, z: land(...at), seed: n + 5 })
    if (kind === 'ahşap' || kind === 'eski')
      k.turn(
        'Renk',
        [0, 0, 0],
        [
          [12, -40],
          [11.5, 60],
          [8, h],
          [0, h + 3],
        ],
        kind === 'eski' ? paint(112, 98, 84) : paint(178, 168, 150),
        { around: 9 },
      )
    else if (kind === 'beton') {
      k.turn(
        'Köy sıvası',
        [0, 0, 0],
        [
          [20, -40],
          [19, 30],
          [10, h],
          [0, h + 2],
        ],
        dye('Köy sıvası', paint(206, 202, 192)),
        { around: 8, dirt: 0.25 },
      )
      for (let w = 180; w < 320; w += 62) k.bar([0, -24, w], [0, 24, w], 1.6, ZINC, 'Renk')
    } else if (kind === 'verici') {
      verici(k, h)
      return k.world([0, 0, h])
    } else if (kind === 'pilon') return pilon(k, h).map((p) => k.world(p))
    else {
      // Two steel profiles that come closer toward the top, flat irons across between them.
      const half = (w) => 25 - 13 * (w / h)
      k.box('Köy sıvası', [-32, 32], [-26, 26], [-50, 14], dye('Köy sıvası', GREY), { skip: 'e' })
      for (const s of [-1, 1]) k.bar([s * half(0), 0, 0], [s * half(h), 0, h], [3, 6.5], ZINC, 'Renk')
      for (let w = 40; w < h - 10; w += 46)
        k.bar([-half(w), 0, w], [half(w), 0, w], [5, 3], shade(ZINC, 0.92), 'Renk')
    }
    k.bar([0, 0, h - 30], [16, 0, h - 36], 1.6, IRON, 'Renk')
    // Some carry two, the second looks the other way.
    for (const s of lamp === 2 ? [1, -1] : lamp ? [1] : []) {
      const arm = paint(186, 190, 194),
        span = (a, b) => (s > 0 ? [a, b] : [-b, -a])
      k.bar([s * 4, 0, h - 14], [s * 74, 0, h + 16], 2.2, arm, 'Renk')
      k.box('Renk', span(68, 122), [-10, 10], [h + 11, h + 20], arm)
      k.box('Renk', span(76, 116), [-7, 7], [h + 7, h + 11], LIT[0], { glow: true, skip: 'f' })
    }
    return k.world([14, 0, h - 38])
  })
  // Two strands that wind around each other, seen as one cable with a light and a dark side.
  const part = shape.part('Renk'),
    thin = (p, q) => {
      for (let j = 0, last = p; j < 10; j++) {
        const t = (j + 1) / 10,
          next = [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t),
          way = unit([p[1] - q[1], q[0] - p[0], 0])
        next[2] -= 4 * t * (1 - t) * Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.016
        // Two flat strips that cross, a wire is seen from below and from the side.
        for (const n of [way, [0, 0, 1]]) {
          const from = part.p.length / 3
          for (const [c, s] of [
            [last, -1],
            [last, 1],
            [next, 1],
            [next, -1],
          ]) {
            part.p.push(...c.map((v, i) => v + n[i] * s * 1.1))
            part.t.push(0, 0)
            part.c.push(40, 40, 44, 255)
          }
          part.i.push(from, from + 1, from + 2, from, from + 2, from + 3)
        }
        last = next
      }
    }
  MASTS.forEach(({ to, kind }, a) =>
    to.forEach((b) => {
      if (kind === 'pilon') return tops[a].forEach((p, n) => thin(p, tops[b][n]))
      const [p, q] = [tops[a], tops[b]],
        far = Math.hypot(q[0] - p[0], q[1] - p[1]),
        [nx, ny] = [-(q[1] - p[1]) / far, (q[0] - p[0]) / far],
        n = Math.max(10, Math.round(far / 180)),
        ring = [
          [0, 2.4],
          [2.1, -1.2],
          [-2.1, -1.2],
        ],
        from = part.p.length / 3
      for (let j = 0; j <= n; j++) {
        const t = j / n,
          [x, y, z] = [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t),
          sag = 4 * t * (1 - t) * far * 0.026
        for (const [i, m] of ring) {
          part.p.push(x + nx * i, y + ny * i, z - sag + m)
          part.t.push(0, 0)
          part.c.push(20, 20, 22, 255)
        }
      }
      for (let j = 0; j < n; j++)
        for (let i = 0; i < 3; i++) {
          const [c, d, e, f] = [
            j * 3 + i,
            j * 3 + ((i + 1) % 3),
            (j + 1) * 3 + i,
            (j + 1) * 3 + ((i + 1) % 3),
          ].map((v) => from + v)
          part.i.push(c, d, f, c, f, e)
        }
    }),
  )
}
