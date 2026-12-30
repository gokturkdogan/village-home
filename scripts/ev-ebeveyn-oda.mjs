// The parents' bedroom. The bed looks through the glass wall at the mountains, a pair of round
// chairs stands before the view, and beside the bed the dressing room begins. No television.
// Sizes are plan centimetres, z counts from the floor.
import { random } from './avlu-sekil.mjs'
import { circle, smooth } from './avlu-kati.mjs'
import { candle, pile, put, reeds, strip, vase } from './ev-esya.mjs'
import { blanket, soft } from './ev-koltuk.mjs'
import { block } from './ev-wc.mjs'
import {
  BOUCLE,
  CARAMEL,
  CHALK,
  INK,
  LED,
  LINEN,
  MATT,
  MOSS,
  NATURAL,
  SAND,
  SHINE,
  SMOKED,
  STONE,
  UP,
  curtain,
  cushion,
  facingWall,
  foot,
  plateOf,
  portal,
  print,
  ribs,
  spot,
} from './ev-ebeveyn-ortak.mjs'

const ROOF = 284,
  BED = { x: [448, 648], y: [166, 373] },
  // The way to the dressing room, on the right of those who lie in the bed.
  DOOR = { x: [745, 845], y: [300, 313], high: 224 },
  SHEET = [196, 188, 176],
  COVER = [178, 164, 144],
  slim = { shade: false, gloss: 0.05 }

// Ribbed oak from side to side, padded panels at the height of the pillows and a line of light on
// the ledge above them.
function headboard(kit, padding, lamps) {
  const wall = [703, 383],
    long = 307,
    pad = [48, 262]
  facingWall(kit, 'front', wall, () => {
    ribs(kit, [0.5, pad[0]], 0.8, [0, ROOF])
    ribs(kit, [pad[1], long - 0.5], 0.8, [0, ROOF])
    ribs(kit, [...pad], 0.8, [124, ROOF])
    kit.box('Meşe', pad, [0, 2.2], [0, 124], SMOKED, { cell: 40, grain: 'x', skip: '-y' })
    kit.box('Meşe', [pad[0] - 1, pad[1] + 1], [0, 12], [121, 124], SMOKED, {
      grain: 'x',
      cell: 20,
      soft: 0.4,
      gloss: 0.02,
    })
    strip(kit, [pad[0] + 2, pad[1] - 2], 4, 124.6, lamps, {
      dir: [0, 0.35, 0.94],
      power: 0.12,
      step: 54,
    })
    // Both ends of the ribs stop at a post.
    for (const x of [
      [0, 1.2],
      [long - 1.2, long],
    ])
      kit.box('Meşe', x, [0, 3.2], [0, ROOF], SMOKED, { cell: 40, scale: 0.0034 })
  })
  facingWall(padding, 'front', wall, () => {
    const w = (pad[1] - pad[0]) / 4
    for (let k = 0; k < 4; k++)
      padding.at([pad[0] + (k + 0.5) * w, 6.4, 75], UP, () =>
        soft(padding, 'Keten', [w / 2 - 0.35, 4.4, 45.4], [128, 108, 84], {
          r: 3.2,
          puff: [0, [0, 1.8], 0],
          fold: 0.12,
          cell: 7,
          seed: 40 + k,
        }),
      )
  })
}

// Cloth over a box: it lies flat, runs round the edges and hangs down at both sides and the foot.
function cover(kit, { x: [x0, x1], y: [y0, y1], top, low, r = 7 }, tint, seed) {
  const n = random(seed),
    turns = Array.from({ length: 6 }, () => n() * 6.28),
    mid = (x0 + x1) / 2,
    flat = (x1 - x0) / 2 - r,
    edge = y0 + r,
    arc = (Math.PI / 2) * r,
    hang = arc + top - low - r,
    over = [0.2, 0.42, 0.66, 0.86, 1].map((k) => k * arc),
    down = [0.33, 0.66, 1].map((k) => arc + k * (hang - arc)),
    side = [...over, ...down],
    count = Math.round((2 * flat) / 7),
    along = Math.round((y1 - edge) / 7),
    ss = [
      ...side.toReversed().map((v) => -flat - v),
      ...Array.from({ length: count + 1 }, (_, k) => -flat + (2 * flat * k) / count),
      ...side.map((v) => flat + v),
    ],
    ts = [
      ...side.toReversed().map((v) => -v),
      ...Array.from({ length: along + 1 }, (_, k) => ((y1 - edge) * k) / along),
    ],
    out = []
  const rows = ts.map((t, a) =>
    ss.map((s, b) => {
      const p = Math.max(0, Math.abs(s) - flat),
        q = Math.max(0, -t),
        m = Math.max(p, q),
        turn = Math.atan2(q, p),
        reach = m < arc ? r * Math.sin(m / r) : r,
        drop = m < arc ? r * (1 - Math.cos(m / r)) : r + m - arc,
        // Soft waves on the bed, folds where it hangs.
        lies =
          0.8 *
            (Math.sin(s * 0.061 + t * 0.043 + turns[0]) +
              Math.sin(s * 0.027 - t * 0.083 + turns[1]) +
              0.7 * Math.sin(s * 0.13 + t * 0.05 + turns[2])) +
          // Stitched into wide channels.
          -1.1 * Math.exp(-((((t + 400) % 34) - 17) ** 2) / 5),
        fold =
          smooth(arc * 0.6, hang, m) *
          (0.9 +
            0.9 * Math.sin((p > q ? t : s) * 0.31 + turns[3]) +
            0.5 * Math.sin((p > q ? t : s) * 0.77 + turns[4])),
        far = reach + Math.max(0, fold)
      ;(out[a] ??= [])[b] = m
        ? [
            Math.sign(s) * Math.cos(turn) * Math.min(1, m / r),
            -Math.sin(turn) * Math.min(1, m / r),
            m < arc ? 0.6 : 0.05,
          ]
        : [0, 0, 1]
      return [
        mid + Math.sign(s) * (Math.min(Math.abs(s), flat) + far * Math.cos(turn) * (p ? 1 : 0)),
        edge + Math.max(0, t) - (q ? far * Math.sin(turn) : 0),
        top - drop + lies * (1 - smooth(0, arc, m)),
      ]
    }),
  )
  kit.skin('Keten', rows, tint, {
    out: (_, a, b) => out[a][b],
    uv: (_, a, b) => [ss[b] * 0.024, ts[a] * 0.024],
  })
  block(kit, [x0 + 3, x1 - 3], [y0 + 3, y1], [low, top - 3])
}

// Leaning toward the foot of the bed: local x is the front of a pillow.
const leaning = (degrees) => {
  const a = (degrees * Math.PI) / 180
  return [
    [0, -Math.cos(a), Math.sin(a)],
    [1, 0, 0],
    [0, Math.sin(a), Math.cos(a)],
  ]
}
function bed(kit, cloth, lamps) {
  const [x0, x1] = BED.x,
    [y0, y1] = BED.y
  // The frame floats on a base that stands far back.
  kit.box('Renk', [x0 + 34, x1 - 34], [y0 + 36, y1], [0, 15], MATT, { cell: 60 })
  kit.box('Meşe', [x0, x1], [y0, y1], [15, 29], SMOKED, {
    grain: 'x',
    cell: 22,
    soft: 0.8,
    gloss: 0.02,
  })
  strip(kit, [x0 + 8, x1 - 8], y0 + 8, 14.9, lamps, { power: 0.09, step: 64, beam: 0.6 })
  for (const [x, turn] of [
    [x0 + 8, -90],
    [x1 - 8, 90],
  ])
    kit.turn([x, turn < 0 ? y1 - 6 : y0 + 8, 0], turn, () =>
      strip(kit, [0, y1 - y0 - 14], 0, 14.9, lamps, { power: 0.09, step: 64, beam: 0.6 }),
    )
  cushion(cloth, 'Keten', [x0 + 5, x1 - 5], [y0 + 6, y1 - 3], [28.6, 51], SHEET, {
    r: 5,
    puff: [0, 0, [0, 1]],
    fold: 0.12,
    cell: 11,
    seams: '+z',
  })
  cover(cloth, { x: [x0 + 1.5, x1 - 1.5], y: [y0 + 1, 306], top: 57, low: 30 }, COVER, 5)
  // The sheet is folded back over the edge of the cover.
  cover(cloth, { x: [x0 + 0.6, x1 - 0.6], y: [283, 316], top: 59.6, low: 37, r: 6 }, SHEET, 9)
  const pillow = { r: 3, pinch: 0.05, fold: 0.5, cell: 4.6, scale: 0.014, low: 0.25 }
  for (const [k, x] of [499, 597].entries()) {
    cloth.at([x, 356.5, 80], leaning(15 + k), () =>
      soft(cloth, 'Keten', [3.6, 45, 29], [150, 130, 102], {
        ...pillow,
        puff: [[3, 7], 0, 0],
        seed: 51 + k,
      }),
    )
    cloth.at([x + (k ? 1.5 : -1), 339, 75.5], leaning(27 + 2 * k), () =>
      soft(cloth, 'Keten', [3.6, 37, 23.5], SHEET, { ...pillow, puff: [[3, 7.5], 0, 0], seed: 61 + k }),
    )
  }
  for (const [x, tint, k] of [
    [519, MOSS, 0],
    [574, CARAMEL, 1],
  ])
    cloth.at([x, 321.5, 72.5], leaning(33 + 3 * k), () =>
      cloth.turn([0, 0, 0], k ? -5 : 4, () =>
        soft(
          cloth,
          'Yün',
          [2.8, 21, 17],
          tint.map((v) => v * 1.5),
          {
            ...pillow,
            puff: [[3, 5.5], 0, 0],
            scale: 0.022,
            seed: 71 + k,
          },
        ),
      ),
    )
  // A knitted throw across the foot. It hangs down on both sides.
  cloth.turn([0, 0, 0], 90, () =>
    blanket(cloth, [186, 236], [-x1 - 1.6, -x0 + 1.6], [26, 58.4], CARAMEL),
  )
}

// A drawer that floats below a slab of stone, with a lamp that hangs from the ceiling.
function night(kit, [x0, x1], lamps, draw) {
  kit.box('Meşe', [x0, x1], [344, 381], [32, 53], SMOKED, {
    grain: 'x',
    cell: 18,
    soft: 0.4,
    skip: '-y',
  })
  for (const z of [
    [32, 42.3],
    [42.9, 53],
  ])
    kit.box(
      'Meşe',
      [x0 + 0.3, x1 - 0.3],
      [342, 344.4],
      z,
      SMOKED.map((v) => v * 1.12),
      {
        grain: 'x',
        cell: 14,
        soft: 0.25,
        gloss: 0.02,
      },
    )
  kit.box('Renk', [x0 + 14, x1 - 14], [341.3, 342.2], [42.1, 43], [118, 78, 30], slim)
  kit.box('Taş', [x0 - 0.6, x1 + 0.6], [340.6, 381], [53, 55.6], STONE, {
    cell: 14,
    soft: 0.4,
    gloss: 0.05,
  })
  strip(kit, [x0 + 4, x1 - 4], 360, 31.9, lamps, { power: 0.1, step: 60, beam: 0.6 })
  const x = (x0 + x1) / 2,
    y = 356
  kit.rod('Renk', [x, y, 146], [x, y, ROOF], 0.22, MATT, { around: 6 })
  kit.lathe(
    'Renk',
    [
      [0, ROOF - 2],
      [5, ROOF - 2],
      [5, ROOF],
    ],
    MATT,
    { around: 24 },
  )
  kit.at([x, y, 0], UP, () => {
    // A dark cap over a globe of milk glass.
    kit.lathe(
      'Renk',
      [
        [4.6, 128],
        [5.2, 128],
        [5.2, 145],
        [4.6, 146.4],
        [0, 146.4],
      ],
      [104, 68, 26],
      { around: 28, gloss: 0.12 },
    )
    kit.lathe(
      'Renk',
      Array.from({ length: 15 }, (_, k) => {
        const a = (k / 14) * Math.PI
        return [8.2 * Math.sin(a), 122 - 8.2 * Math.cos(a)]
      }),
      SHINE,
      { around: 28, gloss: -1 },
    )
  })
  lamps.push({ at: kit.place([x, y - 1, 112]), tone: LED, power: 0.3 })
  kit.at([x, y, 55.6], UP, draw)
}
function tables(kit, lamps) {
  night(kit, [397, 444], lamps, () => {
    kit.at([-9, 6, 0], UP, () => pile(kit, 3, 8))
    // A carafe with a glass turned over it.
    kit.at([14, 4, 0], UP, () => {
      kit.lathe(
        'Cam',
        [
          [4.4, 0.2],
          [4.6, 8],
          [2.4, 13],
          [2.2, 18],
        ],
        [170, 180, 184],
        { around: 22, gloss: -1.1 },
      )
      kit.lathe(
        'Cam',
        [
          [3, 14],
          [3.1, 21],
          [0, 21.3],
        ],
        [190, 198, 200],
        { around: 22, gloss: -1.3 },
      )
    })
  })
  night(kit, [652, 699], lamps, () => {
    kit.at([12, 7, 0], UP, () => {
      vase(kit, 6.4, 15, INK, { neck: 0.42 })
      kit.at([0, 0, 12], UP, () => reeds(kit, 7, 24, [150, 116, 74], 6))
    })
    kit.at([-10, 4, 0], UP, () => candle(kit, 3.8, 7))
    // Glasses on an open book.
    kit.turn([-2, -8, 0], 12, () => {
      kit.box('Renk', [-9, 0], [-6.4, 6.4], [0, 1.3], [196, 184, 162], { soft: 0.3, shade: false })
      kit.box('Renk', [0, 9], [-6.4, 6.4], [0, 1.1], [190, 178, 156], { soft: 0.3, shade: false })
      for (const x of [-3.2, 3.2])
        kit.tube(
          'Renk',
          circle(2.5, 16, [x, -1]).map(([a, b]) => [a, b, 1.7]),
          0.2,
          MATT,
          {
            around: 5,
            closed: true,
            gloss: 0.08,
          },
        )
      kit.rod('Renk', [-0.8, -0.8, 1.9], [0.8, -0.8, 1.9], 0.18, MATT, { around: 5 })
    })
  })
}
function bench(kit, cloth) {
  const [x0, x1, y0, y1] = [468, 628, 108, 150]
  for (const x of [x0 + 16, x1 - 16]) {
    for (const y of [y0 + 5, y1 - 5])
      kit.box('Renk', [x - 1.1, x + 1.1], [y - 1.1, y + 1.1], [0, 31], MATT, slim)
    for (const z of [0.8, 30])
      kit.box('Renk', [x - 1.1, x + 1.1], [y0 + 5, y1 - 5], [z - 0.8, z + 1], MATT, slim)
  }
  kit.box('Meşe', [x0 + 3, x1 - 3], [y0 + 2, y1 - 2], [31, 34], SMOKED, {
    grain: 'x',
    cell: 24,
    soft: 0.4,
  })
  for (const k of [0, 1])
    cushion(
      cloth,
      'Döşemelik',
      [x0 + k * 80 + 0.3, x0 + (k + 1) * 80 - 0.3],
      [y0, y1],
      [33.6, 47],
      BOUCLE,
      {
        r: 5,
        puff: [0.3, 0.4, [0, 2]],
        fold: 0.3,
        cell: 5,
        scale: 0.03,
        seams: '+z',
        seed: 81 + k,
      },
    )
  kit.turn([x1 - 32, 128, 48.6], -9, () => pile(kit, 2, 13))
}

// A round chair on a turning foot. The local x is its front.
function chair(kit, cloth, [x, y], turn, tint, seed) {
  kit.turn([x, y, 0], turn, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [25, 0],
        [25, 1],
        [5, 2.4],
        [3.2, 5],
        [3.2, 18],
        [0, 18],
      ],
      MATT,
      {
        around: 36,
        gloss: 0.07,
      },
    )
    block(kit, [-22, 22], [-22, 22], [0, 2])
  })
  cloth.turn([x, y, 0], turn, () => {
    const curve = Array.from({ length: 19 }, (_, k) => {
      const a = -Math.PI / 2 + (k / 18) * Math.PI
      return [
        29 + 4.6 * Math.max(0, Math.cos(a)) ** 0.7,
        31 + Math.sign(Math.sin(a)) * 12.5 * Math.abs(Math.sin(a)) ** 0.7,
      ]
    })
    // The seat swells a little in the middle.
    cloth.at([2, 0, 0], UP, () =>
      cloth.lathe('Döşemelik', [[0, 18.5], ...curve, [20, 44.6], [10, 45.4], [0, 45.6]], tint, {
        around: 44,
        uv: (p) => [p[0] * 0.03, (p[1] + p[2]) * 0.03],
      }),
    )
    const open = (112 * Math.PI) / 180,
      steps = 40,
      around = 20,
      R = 36,
      tips = [0, 0.5, 0.82, 0.97, 1],
      path = [
        ...tips.toReversed().map((k) => [-open - 0.13 * k, Math.sqrt(1 - k * k)]),
        ...Array.from({ length: steps - 1 }, (_, k) => [-open + ((k + 1) / steps) * 2 * open, 1]),
        ...tips.map((k) => [open + 0.13 * k, Math.sqrt(1 - k * k)]),
      ],
      centre = path.map(([a]) => {
        const high = 53 + 22 * (0.5 + 0.5 * Math.cos((a / open) * Math.PI)) ** 0.8
        return [a, (16 + high) / 2, (high - 16) / 2]
      }),
      ring = path.map(([a, k], n) =>
        Array.from({ length: around + 1 }, (_, b) => {
          const q = ((b % around) / around) * 2 * Math.PI,
            [, mid, half] = centre[n],
            bend = (v, p) => Math.sign(v) * Math.abs(v) ** p,
            z = mid + bend(Math.sin(q), 0.5) * half * (0.86 + 0.14 * k),
            // The back leans out a little.
            r =
              R + 0.09 * (z - 30) * Math.cos(a) ** 2 + bend(Math.cos(q), 0.6) * 5.6 * Math.max(0.02, k)
          return [-r * Math.cos(a), r * Math.sin(a), z]
        }),
      )
    cloth.skin('Döşemelik', ring, tint, {
      ring: true,
      out: ([px, py, pz], n) => {
        const [a, mid, half] = centre[n],
          r = Math.hypot(px, py) - R - 0.09 * (pz - 30) * Math.cos(a) ** 2,
          end = n < tips.length ? -1 : n >= path.length - tips.length ? 1 : 0,
          k = 1 - path[n][1]
        return [
          -Math.cos(a) * r * 0.2 + end * k * Math.sin(a),
          Math.sin(a) * r * 0.2 + end * k * Math.cos(a),
          ((pz - mid) / half) ** 5,
        ]
      },
      uv: (_, a, b) => [a * 3.5 * 0.03, b * 6 * 0.03],
    })
    for (let n = 3; n < ring.length - 3; n += 3)
      for (let b = 0; b < around; b += 5) {
        const [p, q, s, t] = [
          ring[n][b],
          ring[n][b + 5],
          ring[Math.min(n + 3, ring.length - 3)][b + 5],
          ring[Math.min(n + 3, ring.length - 3)][b],
        ].map((v) => cloth.place(v))
        cloth.solids.push(p, q, s, p, s, t)
      }
    // One loose cushion against the back.
    cloth.at(
      [-19, seed % 2 ? 3 : -4, 58],
      [
        [Math.cos(0.3), 0, Math.sin(0.3)],
        [0, 1, 0],
        [-Math.sin(0.3), 0, Math.cos(0.3)],
      ],
      () =>
        soft(
          cloth,
          'Yün',
          [2.6, 19, 14],
          (seed % 2 ? MOSS : CARAMEL).map((v) => v * 1.5),
          {
            r: 2.2,
            pinch: 0.05,
            fold: 0.4,
            cell: 4,
            scale: 0.022,
            puff: [[3, 5], 0, 0],
            seed,
          },
        ),
    )
  })
}
function lounge(kit, cloth, lamps) {
  // A round rug with a darker edge.
  kit.at([922, 58, 0], UP, () => {
    const uv = (p) => [p[0] * 0.02, p[1] * 0.02],
      rug = (r0, r1, z, tint) =>
        kit.lathe(
          'Yün',
          Array.from({ length: 7 }, (_, k) => [r1 + ((r0 - r1) * k) / 6, z]),
          tint,
          { around: 64, uv },
        )
    kit.lathe(
      'Yün',
      [
        [118, 0],
        [118, 1],
        [117, 1.3],
      ],
      SAND,
      { around: 64, uv },
    )
    rug(110, 117, 1.3, SAND)
    rug(0, 110, 1.3, [150, 132, 106])
  })
  chair(kit, cloth, [856, 62], -70, BOUCLE, 91)
  chair(kit, cloth, [990, 62], -110, BOUCLE, 92)
  // The table between them: a drum of stone on a black stem.
  kit.at([923, 34, 1.3], UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [15, 0],
        [15, 1],
        [2, 1.6],
        [2, 44],
        [0, 44],
      ],
      MATT,
      { around: 32, gloss: 0.07 },
    )
    kit.prism('Taş', circle(21, 40), [44, 47], STONE, { gloss: 0.06 })
    block(kit, [-16, 16], [-16, 16], [44, 47])
    kit.at([-7, 5, 47], UP, () => pile(kit, 2, 4))
    kit.at([9, -4, 47], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [2.6, 0],
          [3.9, 2.2],
          [4.1, 6.4],
          [3.7, 6.4],
          [3.4, 4.8],
          [0, 4.8],
        ],
        CHALK,
        {
          around: 22,
          gloss: 0.06,
        },
      )
      kit.lathe(
        'Renk',
        [
          [3.4, 5.2],
          [0, 5.2],
        ],
        [26, 12, 5],
        { around: 22, gloss: 0.08 },
      )
      kit.tube(
        'Renk',
        [
          [3.8, 0, 5.4],
          [6, 0, 5],
          [6, 0, 2.6],
          [3.4, 0, 2],
        ],
        0.45,
        CHALK,
        { around: 6 },
      )
    })
  })
  // A lamp that bends over the right chair.
  const arm = Array.from({ length: 15 }, (_, k) => {
    const a = (k / 14) * Math.PI * 0.62
    return [1056 - 34 * (1 - Math.cos(a)), 118 - 20 * (1 - Math.cos(a)), 122 + 40 * Math.sin(a)]
  })
  kit.at([1056, 118, 0], UP, () =>
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [14, 0],
        [14, 1.6],
        [13, 2.4],
        [0, 2.4],
      ],
      MATT,
      { around: 32, gloss: 0.07 },
    ),
  )
  kit.tube('Renk', [[1056, 118, 2], [1056, 118, 60], ...arm], 0.9, MATT, { around: 10, gloss: 0.08 })
  kit.at(arm.at(-1), UP, () => {
    kit.lathe(
      'Renk',
      [
        [14, -9],
        [14.4, -9],
        [12.6, -2],
        [7, 2.4],
        [0, 3.4],
      ],
      MATT,
      { around: 32, gloss: 0.07 },
    )
    kit.lathe(
      'Renk',
      [
        [0, 2.6],
        [6.8, 1.6],
        [12.2, -2.6],
        [14, -9],
      ].toReversed(),
      [180, 132, 70],
      { around: 32 },
    )
    kit.lathe(
      'Renk',
      [
        [8, -5],
        [0, -5],
      ],
      SHINE,
      { around: 24, gloss: -1 },
    )
    lamps.push({ at: kit.place([0, 0, -10]), tone: LED, power: 0.42, dir: [0, 0, -1], beam: 0.8 })
  })
}
// A telescope waits for a clear night.
function telescope(kit, [x, y]) {
  const head = [0, 0, 118],
    way = [0.24, -0.86, 0.45],
    at = (k, up = 0) => [head[0] + way[0] * k, head[1] + way[1] * k, head[2] + 7 + way[2] * k + up]
  kit.at([x, y, 0], UP, () => {
    for (const a of [0.5, 2.6, 4.7]) {
      const [c, s] = [Math.cos(a), Math.sin(a)]
      kit.rod('Meşe', [c * 4, s * 4, 112], [c * 33, s * 33, 1], 1.7, NATURAL, {
        around: 10,
        gloss: 0.03,
        end: 1.2,
      })
      kit.rod('Renk', [c * 32.6, s * 32.6, 3], [c * 33.4, s * 33.4, 0], 1.5, MATT, { around: 8 })
      kit.rod('Renk', [0, 0, 58], [c * 18, s * 18, 58], 0.4, MATT, { around: 6 })
    }
    kit.rod('Renk', [0, 0, 108], [0, 0, 119], 4.4, MATT, { around: 20, gloss: 0.06 })
    kit.rod('Renk', at(-26), at(38), 4.4, CHALK, { around: 28, gloss: 0.1 })
    kit.rod('Renk', at(36), at(52), 5.5, MATT, { around: 28, gloss: 0.06 })
    for (const k of [-26, -4, 6, 35])
      kit.rod('Renk', at(k), at(k + 1.6), 4.9, [128, 82, 28], { around: 28, gloss: 0.14 })
    kit.rod('Renk', at(-36), at(-26), 2.1, MATT, { around: 16, gloss: 0.06 })
    kit.rod('Renk', at(-20, 7.6), at(4, 7.6), 1.4, MATT, { around: 14, gloss: 0.06 })
    kit.rod('Renk', at(-36), at(-37, 8), 1.7, MATT, { around: 14, gloss: 0.06 })
  })
}

// A low cupboard that floats beside the way to the dressing room, with a large picture above it.
function sideboard(kit, lamps) {
  facingWall(kit, 'front', [1086, 300], () => {
    const [x0, x1] = [46, 218],
      z = [24, 62]
    kit.box('Meşe', [x0, x1], [0, 32], z, SMOKED, { grain: 'x', cell: 24, soft: 0.4 })
    ribs(kit, [x0 + 1, x1 - 1], 32, [z[0] + 1, z[1] - 1], { wide: 3, deep: 1.4 })
    for (const x of [x0 + 57.5, x0 + 114.5])
      kit.box('Renk', [x - 0.3, x + 0.3], [31, 33.6], z, MATT, { shade: false })
    kit.box('Taş', [x0 - 0.6, x1 + 0.6], [0, 35], [z[1], z[1] + 2.6], STONE, {
      cell: 18,
      soft: 0.4,
      gloss: 0.05,
    })
    strip(kit, [x0 + 6, x1 - 6], 16, z[0] - 0.1, lamps, { power: 0.1, step: 60, beam: 0.6 })
    const top = z[1] + 2.6
    kit.at([x0 + 24, 17, top], UP, () => {
      vase(kit, 11, 27, INK, { neck: 0.38 })
      kit.at([0, 0, 22], UP, () => reeds(kit, 11, 44, [156, 122, 80], 3))
    })
    kit.at([x0 + 72, 17, top], UP, () => pile(kit, 3, 21))
    kit.at([x0 + 104, 18, top], UP, () => candle(kit, 4.4, 9))
    kit.at([x0 + 117, 14, top], UP, () => candle(kit, 3.6, 14))
    // Two rings of oak that lean against each other.
    kit.at([x0 + 146, 17, top], UP, () => {
      for (const [x, r, a] of [
        [-4, 11, 0.5],
        [7, 7.6, -0.7],
      ])
        kit.tube(
          'Meşe',
          Array.from({ length: 32 }, (_, k) => {
            const q = (k / 32) * 2 * Math.PI
            return [
              x + r * Math.cos(q) * Math.cos(a),
              r * Math.cos(q) * Math.sin(a),
              r + 1.8 + r * Math.sin(q),
            ]
          }),
          1.8,
          NATURAL,
          { around: 10, closed: true, gloss: 0.03 },
        )
    })
    // Ridges behind ridges below a pale sun.
    print(kit, [(x0 + x1) / 2, 148], [66, 42], ({ flat, arc }) => {
      flat(arc(11, 0, 2 * Math.PI, [27, 15]).slice(0, -1), [186, 112, 52])
      const ridge = (base, high, a, b, tint) =>
        flat(
          [
            ...Array.from({ length: 49 }, (_, k) => {
              const u = -65 + (130 * k) / 48
              return [
                u,
                base + high * (0.6 * Math.sin(u * a + b) + 0.4 * Math.sin(u * a * 2.7 + 2 * b)),
              ]
            }),
            [65, -41],
            [-65, -41],
          ],
          tint,
        )
      ridge(4, 11, 0.052, 0.4, [116, 104, 88])
      ridge(-7, 9, 0.07, 2.2, [66, 66, 60])
      ridge(-19, 8, 0.061, 4.1, [30, 36, 32])
      ridge(-31, 5, 0.09, 1.2, [9, 12, 13])
    })
    kit.box('Renk', [(x0 + x1) / 2 - 34, (x0 + x1) / 2 + 34], [9, 11], [194, 196], [118, 78, 30], {
      ...slim,
      soft: 0.5,
    })
    kit.rod('Renk', [(x0 + x1) / 2, 0, 195], [(x0 + x1) / 2, 10, 195], 0.7, [118, 78, 30], {
      around: 10,
    })
    strip(kit, [(x0 + x1) / 2 - 32, (x0 + x1) / 2 + 32], 9.4, 194, lamps, {
      dir: [0, -0.5, -0.86],
      power: 0.16,
      step: 32,
    })
  })
}
// The long shelf beside the entrance, with a record player and two prints.
function shelf(kit, lamps) {
  facingWall(kit, 'west', [275, 383], () => {
    const [x0, x1] = [150, 316]
    kit.box('Meşe', [x0, x1], [0, 27], [58, 63], SMOKED, {
      grain: 'x',
      cell: 20,
      soft: 0.5,
      gloss: 0.02,
    })
    strip(kit, [x0 + 5, x1 - 5], 4, 57.9, lamps, { power: 0.1, step: 56 })
    kit.at([x0 + 33, 14, 63], UP, () => {
      kit.prism('Meşe', plateOf(21, 12.4, 1.6), [0.8, 6.4], NATURAL, { gloss: 0.02 })
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          kit.rod('Renk', [s * 17, t * 9, 0], [s * 17, t * 9, 0.9], 1.4, MATT, { around: 10 })
      kit.at([-5, 0, 6.4], UP, () => {
        kit.prism('Renk', circle(11.8, 44), [0, 1.2], [40, 38, 36], { gloss: 0.12 })
        for (const [r, z] of [
          [11.4, 1.5],
          [8.8, 1.54],
          [6.2, 1.58],
        ])
          kit.prism('Renk', circle(r, 44), [1.2, z], [3 + 14 - r, 3 + 14 - r, 4 + 14 - r], {
            gloss: 0.1,
            backs: false,
          })
        kit.prism('Renk', circle(3.6, 28), [1.2, 1.66], CARAMEL, { backs: false })
      })
      kit.rod('Renk', [14, -6.4, 6.4], [14, -6.4, 10], 1.6, STEELY, { around: 16, gloss: 0.12 })
      kit.tube(
        'Renk',
        [
          [14, -8.6, 9.6],
          [13.6, 2, 9.8],
          [9, 7.4, 8.8],
          [4, 6.4, 8.2],
        ],
        0.42,
        STEELY,
        { around: 8, gloss: 0.14 },
      )
    })
    // Records stand beside it, a small speaker at each end.
    for (let k = 0; k < 11; k++)
      kit.box(
        'Renk',
        [x0 + 66 + k * 0.92, x0 + 66.7 + k * 0.92],
        [1, 26],
        [63, 63 + 25.4],
        [INK, CARAMEL, SAND, MOSS, CHALK][(k * 3) % 5],
        { shade: false, skip: '-z' },
      )
    kit.box('Renk', [x0 + 62.6, x0 + 65.4], [2, 24], [63, 80], MATT, slim)
    kit.at([x0 + 98, 13, 63], UP, () => candle(kit, 4.4, 9))
    kit.at([x0 + 142, 13, 63], UP, () => {
      vase(kit, 8.6, 19, [150, 128, 98], { neck: 0.4 })
      kit.at([0, 0, 15], UP, () => reeds(kit, 8, 30, [128, 98, 60], 17))
    })
    print(kit, [x0 + 40, 146], [29, 39], ({ flat, arc }) => {
      flat([...arc(13, 0, Math.PI, [0, 4]), [-13, -26], [13, -26]], [112, 62, 30])
      flat([...arc(7.4, 0, Math.PI, [0, 2]), [-7.4, -26], [7.4, -26]], [30, 30, 32])
    })
    print(kit, [x0 + 112, 146], [29, 39], ({ flat, arc }) => {
      flat(arc(11, 0, 2 * Math.PI, [-6, 12]).slice(0, -1), [36, 42, 30])
      flat(arc(15, Math.PI, 2 * Math.PI, [3, -4]), [140, 104, 62])
      flat(
        [
          [-21, -26],
          [21, -26],
          [21, -25],
          [-21, -25],
        ],
        [30, 30, 32],
      )
    })
  })
}
const STEELY = [120, 116, 110]

// A raft below the ceiling. Light runs over it to every side, black spots sit in it.
function raft(kit, lamps) {
  const [x0, x1, y0, y1] = [330, 1032, -34, 252],
    z = [272, 276]
  kit.box('Sıva', [x0, x1], [y0, y1], z, [146, 122, 94], { cell: 34, soft: 0.5 })
  kit.box('Sıva', [x0 + 24, x1 - 24], [y0 + 24, y1 - 24], [z[1], ROOF], [120, 100, 78], {
    cell: 90,
    skip: '-z+z',
  })
  const light = { dir: [0, 0, 1], power: 0.3, step: 88, wide: 1.4 }
  for (const y of [y0 + 9, y1 - 10]) strip(kit, [x0 + 9, x1 - 9], y, z[1] + 0.5, lamps, light)
  for (const x of [x0 + 10, x1 - 9])
    kit.turn([x, 0, 0], 90, () => strip(kit, [y0 + 10, y1 - 10], 0, z[1] + 0.5, lamps, light))
  for (const [x, y, power] of [
    [400, 20, 0.8],
    [548, 20, 0.8],
    [696, 20, 0.8],
    [856, 20, 0.8],
    [990, 20, 0.8],
    [345, 210, 1.1],
    [548, 214, 1],
    [752, 214, 1.1],
    [960, 226, 1],
  ])
    spot(kit, [x, y], z[0], lamps, { power })
  // Two more light the way in from the hall and the ribs above the bed.
  spot(kit, [333, 342], ROOF, lamps, { power: 1 })
  for (const x of [484, 612]) spot(kit, [x, 356], ROOF, lamps, { power: 0.6 })
}

export function bedroom(kit, cloth, made, tree, lamps) {
  headboard(kit, cloth, lamps)
  bed(kit, cloth, lamps)
  tables(kit, lamps)
  bench(kit, cloth)
  lounge(kit, cloth, lamps)
  telescope(kit, [706, -18])
  sideboard(kit, lamps)
  shelf(kit, lamps)
  raft(kit, lamps)
  portal(kit, DOOR.x, DOOR.y, DOOR.high)
  // The rug under the bed, with a border.
  const rug = { cell: 16, scale: 0.02, shade: false, skip: '-z' }
  kit.box('Yün', [394, 702], [28, 322], [0, 1.1], SAND, { ...rug, soft: 0.4 })
  kit.box('Yün', [402, 694], [36, 322], [1.1, 1.4], [156, 138, 112], rug)
  // Sheer curtains rest at both ends of the glass, in a slim track.
  kit.box('Renk', [276, 1085], [-79, -72], [ROOF - 1.6, ROOF], MATT, { shade: false })
  curtain(
    kit,
    [280, 344],
    -75.5,
    [1.2, ROOF - 1.6],
    LINEN.map((v) => v * 1.12),
    3,
  )
  curtain(
    kit,
    [1018, 1082],
    -75.5,
    [1.2, ROOF - 1.6],
    LINEN.map((v) => v * 1.12),
    4,
  )
  // The plant of the old room, now between chair and cupboard.
  put(made, tree, [1034, 200, 306], { size: 0.74, turn: 40 })
  // Slim black feet along all free walls.
  facingWall(kit, 'west', [275, 383], () => foot(kit, [0, 469]))
  facingWall(kit, 'east', [1086, -86], () => foot(kit, [0, 386]))
  facingWall(kit, 'east', [703, 300], () => foot(kit, [0, 80]))
  facingWall(kit, 'front', [1086, 300], () => {
    foot(kit, [0, 238.8])
    foot(kit, [343.2, 383])
  })
  facingWall(kit, 'front', [396, 383], () => foot(kit, [0, 14]))
}
