// The shared bath upstairs: a shower cabin with a sliding door in the far corner, one long basin
// with two taps below a lit mirror, and the toilet beside the door, out of sight from the hall.
// Slim green tiles cover the wall with the window, warm stone the others.
// Sizes are plan centimetres, z counts from the floor.
import { paint, random } from './avlu-sekil.mjs'
import { circle } from './avlu-kati.mjs'
import { strip } from './ev-esya.mjs'
import { basket } from './ev-giris.mjs'
import { herb } from './ev-mutfak.mjs'
import {
  block,
  drape,
  frame,
  greenery,
  lines,
  paper,
  rail,
  slabs,
  soap,
  toilet,
  upright,
} from './ev-wc.mjs'
import { mat, roll } from './ev-ebeveyn-banyo.mjs'
import {
  CHALK,
  LED,
  MATT,
  NATURAL,
  OUT,
  SAND,
  SHINE,
  UP,
  facingWall,
  mirror,
  plateOf,
  print,
  ribs,
  spot,
} from './ev-ebeveyn-ortak.mjs'

export const X = [-87, 230],
  Y = [623, 935],
  // The cabin: its two glass walls, the way in and its height.
  CABIN = { x: 15, y: 765, door: [767, 843], high: 206 }
const FLOOR = 306,
  ROOF = 284,
  // The lowered ceiling ends short of the green wall. Light falls through the gap.
  PANEL = 274,
  GAP = 921,
  // The low wall on the left holds the cistern and the pipes of the shower.
  LEDGE = { deep: 18, top: 112 },
  TRAY = 3.7,
  // Inner edges of the window and the outer edges of the door frame, plan x and z.
  WINDOW = { x: [20, 109], z: [171, 240] },
  DOOR = { x: [98.9, 210.1], z: 231.1 },
  WARM = paint(214, 204, 186),
  DEEP = paint(190, 178, 158),
  GROUND = paint(172, 163, 147),
  TOP = paint(226, 220, 208),
  ROOFING = paint(218, 212, 202),
  TILE = paint(96, 107, 88),
  GROUT = paint(58, 66, 54),
  WHITE = [200, 195, 186],
  COAL = paint(56, 57, 61),
  CLAY = paint(178, 104, 72),
  OCHRE = paint(204, 162, 92),
  SAGE = paint(142, 160, 130),
  CLEAR = [186, 208, 200],
  METAL = { around: 18, gloss: 0.09 },
  slim = { shade: false, gloss: 0.05 }

// A board of oak. The picture of the wood ends after 139 cm: it is drawn out over longer boards and
// set so that no seam shows on shorter ones.
export function plank(kit, x, y, z, tint, { grain = 'x', seed = 0, ...rest } = {}) {
  const sides = [x, y, z],
    main = 'xyz'.indexOf(grain),
    size = sides.map(([a, b]) => b - a),
    // Of the two other directions the longer one lies across the grain.
    side = [0, 1, 2].filter((k) => k !== main).sort((a, b) => size[b] - size[a])[0],
    scale = Math.min(0.00719, 0.97 / size[main], 0.97 / size[side]),
    free = 0.98 - size[side] * scale
  kit.box('Meşe', x, y, z, tint, {
    cell: 16,
    soft: 0.25,
    gloss: 0.014,
    grain,
    scale,
    offset: [
      0.01 + ((seed * 0.29) % 1) * (0.98 - size[main] * scale) - sides[main][0] * scale,
      0.01 + ((seed * 0.37 + 0.13) % 1) * free - sides[side][0] * scale,
    ],
    ...rest,
  })
}
// Slim glazed tiles set upright in straight rows, in front of dark joints. `hole` is
// [u0, u1, v0, v1]. No two of them have quite the same glaze.
export function tiles(kit, [u0, u1], [v0, v1], { hole, wide = 4.8, high = 19.6, seed = 3 } = {}) {
  const r = random(seed),
    cols = Math.round((u1 - u0) / wide),
    rows = Math.round((v1 - v0) / high),
    [w, h] = [(u1 - u0) / cols, (v1 - v0) / rows],
    cut = (a, b, marks) => [a, ...marks.filter((m) => m > a + 0.02 && m < b - 0.02), b],
    [us, vs] = hole ? [hole.slice(0, 2), hole.slice(2)] : [[], []],
    inside = (a, b, c, d) =>
      hole && (a + b) / 2 > us[0] && (a + b) / 2 < us[1] && (c + d) / 2 > vs[0] && (c + d) / 2 < vs[1],
    face = (a, b, c, d, y, tint, gloss) => {
      const [p, q] = [cut(a, b, us), cut(c, d, vs)]
      for (let k = 1; k < p.length; k++)
        for (let n = 1; n < q.length; n++) {
          if (inside(p[k - 1], p[k], q[n - 1], q[n])) continue
          kit.face(
            'Renk',
            [
              [p[k - 1], y, q[n - 1]],
              [p[k], y, q[n - 1]],
              [p[k], y, q[n]],
              [p[k - 1], y, q[n]],
            ],
            [0, 1, 0],
            tint,
            { gloss },
          )
        }
    }
  // The joints are one dark sheet behind the tiles.
  const [a, b] = [lines(u0, u1, 40, us), lines(v0, v1, 40, vs)]
  for (let k = 1; k < a.length; k++)
    for (let n = 1; n < b.length; n++) face(a[k - 1], a[k], b[n - 1], b[n], 0.5, GROUT, 0)
  for (let k = 0; k < cols; k++)
    for (let n = 0; n < rows; n++) {
      const tone = 0.78 + 0.44 * r(),
        warm = 0.96 + 0.08 * r()
      face(
        u0 + k * w + 0.16,
        u0 + (k + 1) * w - 0.16,
        v0 + n * h + 0.16,
        v0 + (n + 1) * h - 0.16,
        0.9,
        [TILE[0] * tone * warm, TILE[1] * tone, (TILE[2] * tone) / warm],
        0.05,
      )
    }
}

function shell(kit, lamps) {
  const wall = (side, at, u, v, joints, seed, rest = {}) =>
      facingWall(kit, side, at, () =>
        slabs(kit, u, v, upright, [0, 1, 0], WARM, { joints, seed, cell: 9, ...rest }),
      ),
    [wide, long] = [X[1] - X[0], Y[1] - Y[0]]
  slabs(kit, X, Y, (x, y, d) => [x, y, 1.1 + d], [0, 0, 1], GROUND, {
    joints: [
      [19, 124.5],
      [727, 831],
    ],
    seed: 5,
    cell: 8,
  })
  wall('west', [X[0], Y[1]], [0, long], [LEDGE.top, PANEL], [[108, 210], []], 13)
  wall('east', [X[1], Y[0]], [0, long], [0, PANEL], [[104, 208], []], 23)
  const door = [DOOR.x[0] - X[0], DOOR.x[1] - X[0], -1, DOOR.z]
  wall('rear', [X[0], Y[0]], [0, wide], [0, PANEL], [[door[0]], []], 33, { holes: [door] })
  // Hides the edge of the stone in the doorway.
  kit.box('Renk', [106, 203], [619.6, 624.6], [0, 1.4], MATT, slim)
  facingWall(kit, 'front', [X[1], Y[1]], () => {
    const hole = [X[1] - WINDOW.x[1], X[1] - WINDOW.x[0], ...WINDOW.z],
      [a, b, c, d] = hole
    tiles(kit, [0, wide], [1, ROOF], { hole })
    for (const x of [
      [a - 1.4, a + 1],
      [b - 1, b + 1.4],
    ])
      kit.box('Renk', x, [0, 2], [c - 1.4, d + 1.4], MATT, slim)
    kit.box('Renk', [a + 1, b - 1], [0, 2], [d - 1, d + 1.4], MATT, slim)
  })
  // The box over the old lamps, dark at its open end.
  kit.box('Renk', X, [Y[0], GAP], [PANEL, PANEL + 1], ROOFING, { cell: 22 })
  kit.box('Renk', X, [GAP - 1.6, GAP], [PANEL - 0.8, ROOF], MATT, { shade: false })
  strip(kit, [X[0] + 2, X[1] - 2], GAP + 2, ROOF - 1, lamps, {
    power: 0.34,
    step: 40,
    beam: 0.6,
    tone: LED,
  })
  for (const [x, y, power] of [
    [-34, 690, 0.8],
    [70, 700, 0.9],
    [160, 700, 0.9],
    [70, 805, 0.9],
    [168, 805, 0.9],
    [120, 880, 0.8],
    [204, 880, 0.7],
    [-30, 820, 1],
    [-30, 885, 0.7],
  ])
    spot(kit, [x, y], PANEL, lamps, { power })
}

// A bottle with a pump or a plain cap.
export function bottle(kit, at, r, h, tint, { pump = false, cap = MATT } = {}) {
  kit.at(at, UP, () => {
    kit.lathe(
      'Renk',
      [
        [0, 0],
        [r, 0],
        [r, 0.2],
        [r, h * 0.86],
        [r * 0.86, h * 0.96],
        [r * 0.42, h],
        [0, h],
      ],
      tint,
      { around: 18, gloss: 0.05 },
    )
    kit.rod('Renk', [0, 0, h - 0.1], [0, 0, h + 1.8], r * 0.46, cap, { around: 14, gloss: 0.05 })
    if (!pump) return
    kit.rod('Renk', [0, 0, h + 1.6], [0, 0, h + 4], 0.36, cap, { around: 8 })
    kit.box('Renk', [-0.7, 0.7], [-0.9, 4], [h + 3.8, h + 4.8], cap, { soft: 0.2, ...slim })
  })
}
// The duck of the children.
function duck(kit, at, turn) {
  const YELLOW = paint(246, 200, 60),
    ball = (r, [x, y, z], [a, b, c], tint) =>
      kit.skin(
        'Renk',
        Array.from({ length: 9 }, (_, n) => {
          const q = (n / 8) * Math.PI
          return Array.from({ length: 15 }, (_, k) => {
            const p = (k / 14) * 2 * Math.PI
            return [
              x + r * a * Math.sin(q) * Math.cos(p),
              y + r * b * Math.sin(q) * Math.sin(p),
              z - r * c * Math.cos(q),
            ]
          })
        }),
        tint,
        { ring: true, gloss: 0.06, out: (p) => [p[0] - x, p[1] - y, p[2] - z + 1e-4] },
      )
  kit.turn(at, turn, () => {
    ball(4, [0, 0, 2.8], [0.9, 1.25, 0.72], YELLOW)
    ball(1.8, [0, -4.4, 4.4], [0.8, 1, 0.7], YELLOW)
    ball(2.5, [0, 2.6, 7.2], [1, 1, 1], YELLOW)
    ball(1.2, [0, 5.2, 6.8], [1.1, 1.1, 0.42], paint(232, 116, 44))
    for (const s of [-1, 1]) ball(0.36, [s * 1.5, 4.3, 8], [1, 1, 1], MATT)
  })
}

// One low wall from the door to the window side. Its top is the shelf of toilet and shower.
function ledge(kit, lamps) {
  facingWall(kit, 'west', [X[0], Y[1]], () => {
    const long = Y[1] - Y[0],
      { deep, top } = LEDGE
    slabs(kit, [0, long], [1.1, top], (x, z, d) => [x, deep + d, z], [0, 1, 0], DEEP, {
      joints: [[Y[1] - CABIN.y], []],
      seed: 17,
      cell: 8,
    })
    block(kit, [0, long], [0, deep - 0.6], [0, top])
    kit.box('Taş', [0, long], [0, deep + 0.8], [top, top + 2.4], TOP, {
      cell: 12,
      soft: 0.3,
      gloss: 0.05,
      scale: 0.0024,
      skip: '-y-x+x',
    })
    strip(kit, [3, long - 3], 1.4, top + 2.8, lamps, {
      dir: [0, 0.3, 0.95],
      power: 0.1,
      step: 52,
      tone: LED,
    })
    const z = top + 2.4,
      // Local x of the glass and of the toilet.
      glass = Y[1] - CABIN.y,
      seat = 236
    kit.at([0, deep - 0.8, 0], UP, () => {
      toilet(kit, seat, seat + 40)
      paper(kit, seat - 38, 0.6, 62)
    })
    herb(kit, [glass + 19, 9.6, z], 6, 24, 31, paint(52, 76, 44), COAL)
    kit.at([long - 20, 9.8, z], UP, () => greenery(kit))
    print(kit, [seat, 176], [24, 31], ({ flat, arc }) => {
      flat(arc(9, 0, 2 * Math.PI, [6, 12]).slice(0, -1), CLAY)
      flat([...arc(13, 0, Math.PI, [-4, -12]), [-17, -20], [9, -20]], SAGE)
      flat([...arc(7, 0, Math.PI, [7, -14]), [0, -20], [14, -20]], paint(74, 92, 72))
    })
    // For the whole family: shampoo on the shelf of the shower, and who sits beside it.
    for (const [x, r, h, tint, pump] of [
      [126, 3.4, 17, COAL, true],
      [117, 3.4, 17, CHALK, true],
      [108, 3.4, 17, SAGE, true],
      [97, 3, 12, CLAY],
    ])
      bottle(kit, [x, 10, z], r, h, tint, { pump })
    duck(kit, [82, 10, z], -24)
  })
}

// Glass on two sides in a black frame as slim as a finger. The door hangs from the rail and is
// pushed aside, so the way in is free.
function cabin(kit) {
  const { x, y, door, high } = CABIN,
    wall = X[0] + LEDGE.deep,
    end = Y[1] - 1,
    shelf = LEDGE.top + 2.4,
    bar = { cell: 80, soft: 0.2, ...slim },
    pane = (at, [a, b], [c, d], across) => {
      for (const [side, way] of [
        [at - 0.4, -1],
        [at + 0.4, 1],
      ])
        kit.face(
          'Cam',
          across
            ? [
                [side, a, c],
                [side, b, c],
                [side, b, d],
                [side, a, d],
              ]
            : [
                [a, side, c],
                [b, side, c],
                [b, side, d],
                [a, side, d],
              ],
          across ? [way, 0, 0] : [0, way, 0],
          CLEAR,
          { gloss: -0.42 },
        )
    }
  // The tray, a finger above the floor, with a long drain.
  kit.box('Taş', [wall - 1, x + 1.2], [y - 1.2, end], [1.1, TRAY], TOP, {
    cell: 9,
    soft: 0.3,
    scale: 0.0024,
    gloss: 0.03,
    skip: '-z-x+y',
  })
  kit.box('Renk', [wall + 10, x - 12], [846, 851], [TRAY, TRAY + 0.25], MATT, slim)
  for (let k = 0; k < 11; k++)
    kit.box(
      'Renk',
      [wall + 12 + k * 5.5, wall + 15.6 + k * 5.5],
      [848, 849],
      [TRAY + 0.25, TRAY + 0.3],
      paint(96, 96, 98),
      slim,
    )
  // The side toward the toilet: the pane steps up over the shelf.
  pane(y, [wall + 1, x], [TRAY + 1, high - 2])
  pane(y, [X[0] + 1, wall + 1], [shelf, high - 2])
  // The long side: a fixed pane, and the door parked before it.
  pane(x, [door[1], end], [TRAY + 1, high - 3], true)
  pane(x - 3, [door[1] + 3, end - 4], [TRAY + 1.6, high - 5], true)
  // Rails, posts and the profiles along the walls.
  kit.box('Renk', [x - 1.4, x + 1.4], [y - 1.4, end], [high - 3, high], MATT, bar)
  kit.box('Renk', [X[0] + 0.9, x], [y - 1.4, y + 1.4], [high - 3, high], MATT, bar)
  kit.box('Renk', [x - 1, x + 1], [y, end], [TRAY, TRAY + 1.2], MATT, bar)
  kit.box('Renk', [wall, x], [y - 1, y + 1], [TRAY, TRAY + 1.2], MATT, bar)
  kit.box('Renk', [x - 1.4, x + 1.4], [y - 1.4, y + 1.4], [TRAY, high - 2], MATT, bar)
  kit.box('Renk', [x - 1.2, x + 1.2], [end - 2, end], [TRAY, high - 2], MATT, bar)
  kit.box('Renk', [x - 0.9, x + 0.9], [door[1] - 1, door[1] + 1], [TRAY, high - 2], MATT, bar)
  kit.box('Renk', [X[0] + 0.9, X[0] + 2.6], [y - 1, y + 1], [shelf, high - 2], MATT, bar)
  kit.box('Renk', [X[0] + 0.9, wall + 1.2], [y - 1, y + 1], [shelf, shelf + 1.2], MATT, bar)
  kit.box('Renk', [wall + 0.2, wall + 1.8], [y - 1, y + 1], [TRAY, shelf], MATT, bar)
  // Edges of the door, its two rollers and a long upright handle on both sides.
  for (const at of [door[1] + 3, end - 4])
    kit.box('Renk', [x - 3.7, x - 2.3], [at - 0.7, at + 0.7], [TRAY + 1.4, high - 4], MATT, bar)
  for (const z of [TRAY + 1.4, high - 5.4])
    kit.box('Renk', [x - 3.7, x - 2.3], [door[1] + 3, end - 4], [z, z + 1.4], MATT, bar)
  for (const at of [door[1] + 15, end - 16])
    kit.rod('Renk', [x - 5, at, high - 1.6], [x - 1.4, at, high - 1.6], 3.2, MATT, METAL)
  kit.box('Renk', [x - 6.6, x - 5.4], [door[1] + 8.4, door[1] + 9.6], [84, 134], MATT, bar)
  for (const z of [88, 130])
    kit.box('Renk', [x - 5.6, x - 3], [door[1] + 8.6, door[1] + 9.4], [z - 0.5, z + 0.5], MATT, slim)
}
// Bar mixer, rain head and hand shower on the green wall, a stool below them.
function shower(kit) {
  const at = 246
  facingWall(kit, 'front', [X[1], Y[1]], () => {
    const y = 7
    kit.rod('Renk', [at - 14, y, 104], [at + 14, y, 104], 2.2, MATT, METAL)
    for (const s of [-1, 1]) {
      kit.rod('Renk', [at + s * 14, y, 104], [at + s * 18.6, y, 104], 2.6, MATT, METAL)
      kit.rod('Renk', [at + s * 7.5, 0.9, 104], [at + s * 7.5, y, 104], 1.5, MATT, METAL)
      kit.rod('Renk', [at + s * 7.5, 0.9, 104], [at + s * 7.5, 1.7, 104], 3, MATT, METAL)
    }
    kit.tube(
      'Renk',
      [
        [at, y, 105],
        [at, y, 150],
        [at, y, 196],
        [at, y, 208],
        [at, y + 2, 213],
        [at, y + 6, 215],
        [at, y + 24, 215],
        [at, y + 42, 215],
      ],
      1.05,
      MATT,
      { around: 14, gloss: 0.09 },
    )
    kit.rod('Renk', [at, 0.9, 190], [at, y, 190], 0.8, MATT, METAL)
    kit.rod('Renk', [at, y + 42, 209.4], [at, y + 42, 215.4], 1.5, MATT, METAL)
    kit.at([at, y + 42, 207.6], UP, () => {
      kit.prism('Renk', circle(15, 44), [0, 1.8], MATT, { gloss: 0.06 })
      for (const [r, n] of [
        [4, 6],
        [8, 12],
        [12, 18],
      ])
        for (const [a, b] of circle(r, n))
          kit.box('Renk', [a - 0.4, a + 0.4], [b - 0.4, b + 0.4], [-0.3, 0], [30, 30, 31], slim)
    })
    // The hand shower hangs on a slide, its hose swings back to the mixer.
    kit.rod('Renk', [at, y, 146], [at, y + 5, 146], 1.7, MATT, METAL)
    kit.rod('Renk', [at, y + 5.6, 134], [at, y + 6.6, 158], 1.1, MATT, { ...METAL, end: 1.4 })
    kit.rod('Renk', [at, y + 5.4, 160], [at, y + 9.4, 156.6], 4.6, MATT, METAL)
    kit.tube(
      'Renk',
      [
        [at, y + 5.6, 134],
        [at + 3, y + 7, 112],
        [at + 9, y + 9, 74],
        [at + 5, y + 8, 60],
        [at + 0.6, y + 4, 76],
        [at, y + 0.6, 102],
      ],
      0.66,
      [16, 16, 17],
      { around: 8, gloss: 0.08 },
    )
  })
  // A stool of oak slats for small and old.
  kit.at([-50, 904, TRAY], UP, () => {
    const wood = { cell: 16, soft: 0.4, gloss: 0.02 }
    for (let k = 0; k < 6; k++)
      kit.box('Meşe', [-15, 15], [-13 + k * 4.5, -9.2 + k * 4.5], [40, 42.4], NATURAL, {
        ...wood,
        grain: 'x',
        offset: [k * 0.31, 0.2],
      })
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        kit.box(
          'Meşe',
          [a * 12.4 - 1.4, a * 12.4 + 1.4],
          [b * 10.6 - 1.4, b * 10.6 + 1.4],
          [0, 40],
          NATURAL,
          wood,
        )
    for (const b of [-10.6, 10.6])
      kit.box('Meşe', [-11, 11], [b - 0.8, b + 0.8], [14, 16.4], NATURAL, { ...wood, grain: 'x' })
  })
}

// A white trough with soft corners, wide enough for two.
function trough(kit, [x, y, z], [w, d, h]) {
  const levels = [
      [w - 1.4, d - 1.4, 2.6, 0, 1],
      [w - 0.5, d - 0.5, 3, 0.8, 1],
      [w, d, 3.2, h - 0.8, 1],
      [w - 0.15, d - 0.15, 3.1, h - 0.2, 1],
      [w - 0.6, d - 0.6, 2.9, h, 1],
      [w - 1.4, d - 1.4, 2.5, h, -1],
      [w - 1.8, d - 1.8, 2.3, h - 0.5, -1],
      [w - 2.6, d - 2.6, 2.1, h - 6, -1],
      [w - 4, d - 4, 2, 2.6, -1],
      [w - 7, d - 6, 1.8, 1.8, -1],
      [w - 24, d - 11, 1.2, 1.5, -1],
    ],
    ring = ([a, b, r]) => {
      const out = frame(a, b, r)
      return [...out, out[0]]
    }
  kit.at([x, y, z], UP, () => {
    kit.skin(
      'Renk',
      levels.map((l) => ring(l).map(([p, q]) => [p, q, l[3]])),
      // Little light reaches the inside, white glaze passes on what it gets.
      (a) => WHITE.map((v) => v * [0.9, 1, 1, 1, 1.02, 1.04, 1.25, 1.6, 2, 2.2, 2.3][a]),
      {
        ring: true,
        gloss: 0.05,
        out: ([p, q], a) => {
          const side = levels[a][4],
            up = [0, 0, 0, 0.6, 6, 6, 0.4, 0.25, 0.5, 5, 9][a]
          return [(side * p) / w, ((side * q) / d) * 0.6, up]
        },
      },
    )
    const [a, b, r, low] = levels.at(-1)
    kit.prism(
      'Renk',
      frame(a, b, r),
      [low - 0.1, low],
      WHITE.map((v) => v * 2.3),
      { backs: false, gloss: 0.04 },
    )
    kit.lathe(
      'Renk',
      [
        [2.3, low],
        [2.3, low + 0.5],
        [0, low + 0.6],
      ],
      MATT,
      { around: 22, gloss: 0.08 },
    )
    block(kit, [-w, w], [-d, d], [0, h - 1])
  })
}
function tap(kit, x, z) {
  kit.at([x, 0.9, z], OUT, () => {
    kit.prism('Renk', plateOf(2.7, 2.7, 0.7, 3), [0, 0.7], MATT, { gloss: 0.08 })
    kit.rod('Renk', [0, 0, 0.7], [0, 0, 19], 1.2, MATT, METAL)
    kit.rod('Renk', [0, 0.6, 17.9], [0, -2.2, 17.9], 1.05, MATT, METAL)
    kit.at([9, 0, 0], UP, () => {
      kit.prism('Renk', plateOf(2.7, 2.7, 0.7, 3), [0, 0.7], MATT, { gloss: 0.08 })
      kit.rod('Renk', [0, 0, 0.7], [0, 0, 4.6], 1.6, MATT, METAL)
      kit.rod('Renk', [0, 0, 3.9], [0, 6, 4.4], 0.48, MATT, { around: 10, gloss: 0.1 })
    })
  })
}
function vanity(kit, lamps) {
  facingWall(kit, 'front', [X[1], Y[1]], () => {
    const [x0, x1] = [6, 190],
      deep = 50,
      top = 84,
      basin = 64
    // A floating chest with four drawers. The lower ones are for the children.
    plank(kit, [x0 + 1, x1 - 1], [0.9, deep - 4], [34, top - 4], NATURAL, { cell: 20, skip: '-y' })
    kit.box('Renk', [x0 + 1.4, x1 - 1.4], [deep - 4, deep - 3.8], [34.4, top - 4], MATT, {
      shade: false,
    })
    const mid = (x0 + x1) / 2
    for (const [k, [a, b]] of [
      [x0 + 1, mid - 0.25],
      [mid + 0.25, x1 - 1],
    ].entries())
      for (const [n, [c, d]] of [
        [34, 55.4],
        [56.8, 77.6],
      ].entries())
        plank(
          kit,
          [a, b],
          [deep - 3.8, deep - 1.8],
          [c, d],
          NATURAL.map((v) => v * (0.96 + 0.05 * ((k + n) % 2))),
          { seed: 1 + k + 2 * n, shade: false },
        )
    kit.box('Taş', [x0, x1], [0.9, deep], [top - 4, top], TOP, {
      cell: 8,
      soft: 0.4,
      gloss: 0.06,
      scale: 0.0024,
    })
    strip(kit, [x0 + 6, x1 - 6], 10, 33.9, lamps, { power: 0.13, step: 46, beam: 0.7, tone: LED })
    trough(kit, [basin, 26, top], [48, 18, 12])
    for (const s of [-1, 1]) tap(kit, basin + s * 23 - 4, 110)
    const [w, h] = [51, 40],
      z = 166
    kit.at([basin, 0.9, z], OUT, () => {
      kit.prism('Renk', plateOf(w - 5, h - 5, 10), [0, 2.2], MATT, { backs: false })
      kit.prism('Renk', plateOf(w - 1.4, h - 1.4, 13), [1, 1.5], SHINE, { gloss: -1, backs: false })
      kit.prism('Renk', plateOf(w, h, 14), [2.2, 3.2], MATT, { gloss: 0.04 })
      mirror(kit, w - 0.7, h - 0.7, 13.4, [158, 770, FLOOR + 158], { z: 3.3 })
    })
    // This mirror looks at other rooms than those of the parents.
    for (const view of kit.views)
      view.box = [
        [-95, 420],
        [-90, 945],
        [300, 595],
      ]
    for (const dx of [-42, -14, 14, 42])
      for (const dz of [-34, 34])
        lamps.push({ at: kit.place([basin + dx, 11, z + dz]), tone: LED, power: 0.1 })
    // The free end of the counter below the window.
    kit.at([125, 15, top], UP, () => soap(kit))
    herb(kit, [172, 17, top], 7.6, 34, 47, paint(48, 74, 42), WHITE)
    kit.at([147, 17, top], UP, () => {
      kit.lathe(
        'Renk',
        [
          [0, 0],
          [3.5, 0],
          [3.7, 9.4],
          [3.2, 9.4],
          [3.1, 2],
          [0, 2],
        ],
        CHALK,
        { around: 24, gloss: 0.05 },
      )
      // Four brushes, one for each of the family.
      for (const [a, b, tint] of [
        [-1.3, 0.8, CLAY],
        [1.2, 0.9, SAGE],
        [-0.6, -1.3, OCHRE],
        [1.4, -0.8, COAL],
      ]) {
        kit.rod('Renk', [a * 0.5, b * 0.5, 2], [a * 2.1, b * 2.1, 18], 0.42, tint, { around: 8 })
        kit.rod('Renk', [a * 1.9, b * 1.9, 16.2], [a * 2.1, b * 2.1 + 1.2, 16.4], 0.6, WHITE, {
          around: 8,
        })
      }
    })
    for (const [k, tint] of [SAGE, CHALK, SAGE].entries())
      kit.box(
        'Döşemelik',
        [128 - 9, 128 + 9 - k * 0.5],
        [27, 45 - k * 0.5],
        [top + k * 2.7, top + 2.6 + k * 2.7],
        tint,
        { soft: 1, cell: 6, scale: 0.045 },
      )
    // A step for the little ones waits below the chest.
    plank(kit, [82, 122], [18, 44], [18, 20.6], NATURAL, { soft: 0.5, seed: 5 })
    for (const x of [
      [84, 86.4],
      [117.6, 120],
    ])
      plank(kit, x, [20, 42], [1.1, 18], NATURAL, { grain: 'z', soft: 0.5, seed: 6 })
  })
}

// A tall slim cupboard between toilet and door: a ribbed door below, towels in the lit middle.
function cupboard(kit, lamps) {
  facingWall(kit, 'rear', [X[0], Y[0]], () => {
    const [x0, x1] = [92, 158],
      deep = 34,
      [low, high] = [92, 192],
      top = 232,
      wall = 2.2
    kit.box('Renk', [x0 + 2, x1 - 2], [0.9, deep - 4], [1.1, 8], MATT, { skip: '-y-z' })
    for (const x of [
      [x0, x0 + wall],
      [x1 - wall, x1],
    ])
      plank(kit, x, [0.9, deep], [8, top], NATURAL, { grain: 'z', seed: x0 })
    for (const z of [8, low - wall, high, top - wall])
      plank(kit, [x0 + wall, x1 - wall], [0.9, deep - 0.4], [z, z + wall], NATURAL, { seed: z })
    plank(kit, [x0 + wall, x1 - wall], [0.9, 2], [low, high], NATURAL, {
      grain: 'z',
      seed: 3,
      skip: '-y',
    })
    kit.box('Renk', [x0 + wall, x1 - wall], [deep - 5, deep - 3], [10.2, low - wall], MATT, {
      cell: 60,
      skip: '-y',
    })
    ribs(kit, [x0 + wall + 0.3, x1 - wall - 0.3], deep - 2.6, [10.6, low - wall - 0.4], {
      tint: NATURAL,
      wide: 3.2,
      deep: 1.5,
    })
    plank(
      kit,
      [x0 + wall + 0.3, x1 - wall - 0.3],
      [deep - 2.6, deep - 0.6],
      [high + wall + 0.3, top - wall - 0.3],
      NATURAL,
      { seed: 4 },
    )
    const shelf = 141
    plank(kit, [x0 + wall, x1 - wall], [2, deep - 3], [shelf, shelf + 2], NATURAL, { seed: 5 })
    strip(kit, [x0 + 5, x1 - 5], 5, high - 0.1, lamps, { power: 0.09, step: 28, tone: LED })
    strip(kit, [x0 + 5, x1 - 5], 5, shelf - 0.1, lamps, { power: 0.09, step: 28, tone: LED })
    for (let k = 0; k < 4; k++)
      roll(kit, [x0 + 10.2 + k * 15.2, 4, low + 0.1], 7, 25, [CHALK, SAGE, CHALK, SAND][k])
    for (let k = 0; k < 3; k++)
      roll(kit, [x0 + 17.8 + k * 15.2, 4, low + 12.4], 7, 25, [SAGE, CHALK, SAGE][k])
    for (const [n, x] of [x0 + 18, x0 + 46].entries())
      for (let q = 0; q < 4; q++)
        kit.box(
          'Döşemelik',
          [x - 12, x + 12 - q * 0.4],
          [5, 30 - q * 0.4],
          [shelf + 2 + q * 4.6, shelf + 6.5 + q * 4.6],
          [CHALK, SAND, SAGE][(q + n) % 3],
          { soft: 1.6, cell: 7, scale: 0.045 },
        )
  })
}

// A flat warmer and four towels on one rail along the wall beside the door.
function towels(kit) {
  facingWall(kit, 'east', [X[1], Y[0]], () => {
    const [x0, x1] = [56, 106],
      flat = { shade: false, gloss: 0.04 }
    for (const x of [x0 + 1.6, x1 - 1.6]) {
      kit.box('Renk', [x - 1.6, x + 1.6], [5, 7.4], [48, 184], MATT, { ...flat, soft: 0.3 })
      for (const z of [62, 170])
        kit.box('Renk', [x - 0.8, x + 0.8], [0.9, 5], [z - 0.8, z + 0.8], MATT, flat)
    }
    for (let q = 0; q < 12; q++)
      if (q % 6 < 5)
        kit.box('Renk', [x0 + 3.2, x1 - 3.2], [5.6, 6.8], [54 + q * 10.8, 58 + q * 10.8], MATT, flat)
    drape(kit, [x0 + 4, x1 - 12], 6.2, 166, [54, 38], CHALK, 4, 1.4)
    drape(kit, [x0 + 12, x1 - 4], 6.2, 101.2, [30, 24], SAGE, 8, 1.4)
    const [a, b] = [130, 238],
      z = 148
    rail(kit, [a, b], 6, z)
    for (const [k, tint] of [CLAY, OCHRE, SAGE, CHALK].entries())
      drape(kit, [a + 4 + k * 26, a + 25 + k * 26], 6, z + 0.5, [52, 44], tint, 11 + k, 1.1)
  })
  basket(kit, [205, 806, 1.1], 16, 45)
  kit.at([205, 806, 46], UP, () => {
    kit.prism('Meşe', circle(18, 40), [0, 1.8], NATURAL, { gloss: 0.02 })
    kit.rod('Renk', [0, 0, 1.8], [0, 0, 4], 1.8, MATT, { around: 16 })
  })
}

export function shared(kit, lamps) {
  shell(kit, lamps)
  ledge(kit, lamps)
  cabin(kit)
  shower(kit)
  vanity(kit, lamps)
  cupboard(kit, lamps)
  towels(kit)
  mat(kit, [24, 70], [770, 842], CHALK, 7)
  mat(kit, [116, 216], [838, 882], SAGE, 8)
}
