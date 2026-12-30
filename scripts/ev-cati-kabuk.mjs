// Walls, sloping ceilings and dormers of the attic from inside, with the light in its ceilings. All
// measures are in scripts/ev-cati-olcu.mjs. Sizes are plan centimetres.
import { paint, unit } from './avlu-sekil.mjs'
import { MATT, SHINE, UP, foot, portal, spot } from './ev-ebeveyn-ortak.mjs'
import {
  CINEMA,
  DOOR,
  DORMERS,
  FLAT,
  FLOOR,
  HIP,
  HOUSE,
  LANDING,
  LINING,
  LONG,
  SIDES,
  STUDY,
  WELL,
  lining,
  onSide,
} from './ev-cati-olcu.mjs'
import { area, beam, sheet, within } from './ev-cati-duzlem.mjs'

const [X0, X1] = HOUSE.x,
  [Y0, Y1] = HOUSE.y,
  // Where the slopes reach the flat ceiling.
  [A, B] = [(FLAT - LINING) / HIP, (FLAT - LINING) / LONG],
  TOP = { x: [X0 + A, X1 - A], y: [Y0 + B, Y1 - B] },
  [a0, a1, b0, b1] = [...TOP.x, ...TOP.y]
// The ceiling in plan: its flat middle and the four slopes. `along` is the way of the boards.
const FIELDS = [
  {
    ring: [
      [a0, b0],
      [a1, b0],
      [a1, b1],
      [a0, b1],
    ],
    n: [0, 0, -1],
  },
  {
    side: 'west',
    ring: [
      [X0, Y0],
      [a0, b0],
      [a0, b1],
      [X0, Y1],
    ],
    n: [HIP, 0, -1],
    along: 1,
  },
  {
    side: 'east',
    ring: [
      [X1, Y0],
      [a1, b0],
      [a1, b1],
      [X1, Y1],
    ],
    n: [-HIP, 0, -1],
    along: 1,
  },
  {
    side: 'rear',
    ring: [
      [X0, Y0],
      [X1, Y0],
      [a1, b0],
      [a0, b0],
    ],
    n: [0, LONG, -1],
    along: 0,
  },
  {
    side: 'front',
    ring: [
      [X0, Y1],
      [X1, Y1],
      [a1, b1],
      [a0, b1],
    ],
    n: [0, -LONG, -1],
    along: 0,
  },
]
// From a place seen from a dormer, o along the wall and d inward, to the plan.
const plan = (side, o, d) => {
  const { at, a, b } = SIDES[side]
  return [at[0] + a[0] * o + b[0] * d, at[1] + a[1] * o + b[1] * d]
}
// Heights of the ceiling along a wall, at its ends and wherever the ceiling bends.
function profile(axis, at, [from, to]) {
  const place = (s) => (axis ? [s, at] : [at, s]),
    planes = [
      ([x]) => LINING + (x - X0) * HIP,
      ([x]) => LINING + (X1 - x) * HIP,
      ([, y]) => LINING + (y - Y0) * LONG,
      ([, y]) => LINING + (Y1 - y) * LONG,
      () => FLAT,
    ].map((f) => [f(place(0)), f(place(1)) - f(place(0))]),
    knots = [from, to]
  planes.forEach(([a, k], n) =>
    planes.slice(n + 1).forEach(([b, q]) => {
      const s = (b - a) / (k - q)
      if (s > from + 0.01 && s < to - 0.01 && Math.abs(a + k * s - lining(...place(s))) < 0.001)
        knots.push(s)
    }),
  )
  return [...new Set(knots)].sort((a, b) => a - b).map((s) => [s, lining(...place(s))])
}
// A wall at `at`, across x (axis 0) or y (axis 1), that faces `way`. Openings are [s0, s1, high].
// `kit.cell` splits walls and ceilings of a room finer than usual, for light that falls off quickly.
function wall(kit, look, axis, at, span, way, { gaps = [], from = FLOOR, material = 'Sıva' } = {}) {
  const line = profile(axis, at, span),
    put = ([s, z]) => (axis ? [s, at, z] : [at, s, z]),
    n = [0, 0, 0]
  n[axis] = way
  sheet(kit, material, [[span[1], from], [span[0], from], ...line].map(put), n, look, {
    cell: kit.cell ?? 24,
    holes: gaps.map(([a, b, high = 1e3]) => [
      [a, from - 1],
      [b, from - 1],
      [b, from + high],
      [a, from + high],
    ]),
  })
  // A slim black foot, open where the wall is.
  if (from !== FLOOR) return
  let ends = [span]
  for (const [a, b] of gaps)
    ends = ends.flatMap(([u, v]) =>
      [
        [u, Math.min(v, a)],
        [Math.max(u, b), v],
      ].filter(([p, q]) => q - p > 1),
    )
  for (const [u, v] of ends)
    kit.at(put([0, FLOOR]), [axis ? [1, 0, 0] : [0, 1, 0], n, [0, 0, 1]], () => foot(kit, [u, v]))
}
const rect = ({ x, y }) => [
  [x[0], y[0]],
  [x[1], y[0]],
  [x[1], y[1]],
  [x[0], y[1]],
]
// The ceiling over a rectangle, with holes where dormers open it.
function roof(kit, room, { wood, plaster, wide = 13, seed = 1 }, dormers = []) {
  for (const { side, ring, n, along } of FIELDS) {
    const cut = within(rect(room), ring)
    if (!cut || Math.abs(area(cut)) < 1) continue
    const holes = dormers
      .filter((one) => one.side === side)
      .map(({ mid, half, ends }) =>
        [
          [-half, 0],
          [half, 0],
          [half, ends(half)],
          [0, ends(0)],
          [-half, ends(half)],
        ].map(([o, d]) => plan(side, mid + o, d)),
      )
    sheet(
      kit,
      side ? 'Meşe' : 'Sıva',
      cut.map(([x, y]) => [x, y, lining(x, y)]),
      unit(n),
      side ? wood : plaster,
      side
        ? {
            holes,
            cell: 2 * (kit.cell ?? 22),
            planks: { along, wide, gap: 0.5, tone: 0.18 },
            seed,
            gloss: 0.005,
          }
        : { cell: kit.cell ?? 32 },
    )
    // What the gaps between the boards show.
    if (side)
      sheet(
        kit,
        'Renk',
        cut.map(([x, y]) => [x, y, lining(x, y) + 0.7]),
        unit(n),
        wood.map((v) => v * 0.14),
        { holes, cell: 0, shade: false },
      )
  }
}
// Its cheeks, its own two slopes and the wall around its window. `deep` is where the low wall of
// the room stands, measured from the outer face of the house.
function dormer(kit, one, { wall: tint, wood, seed = 1 }, deep) {
  const { half, inner, under, ends, cheek, k, glass, pitch } = one,
    main = (d) => LINING + k * d
  onSide(kit, one.side, one.mid, () => {
    for (const way of [-1, 1]) {
      const low = [
        [deep, main(deep)],
        [deep, FLOOR],
        [inner, FLOOR],
      ]
      sheet(
        kit,
        'Sıva',
        [...low, [inner, cheek], [ends(half), cheek]].map(([d, z]) => [way * half, d, z]),
        [-way, 0, 0],
        tint,
        { cell: kit.cell ?? 20 },
      )
      const own = [
        [way * half, inner, cheek],
        [way * half, ends(half), cheek],
        [0, ends(0), under(0)],
        [0, inner, under(0)],
      ]
      sheet(kit, 'Meşe', own, unit([-way * pitch, 0, -1]), wood, {
        cell: 40,
        planks: { along: 1, wide: 11.9, gap: 0.5, tone: 0.18 },
        seed: seed + way,
        gloss: 0.005,
      })
      sheet(
        kit,
        'Renk',
        own.map(([o, d, z]) => [o, d, z + 0.6]),
        unit([-way * pitch, 0, -1]),
        wood.map((v) => v * 0.14),
        { cell: 0, shade: false },
      )
    }
    const { half: w, z } = glass,
      peak = z[1] + w * pitch,
      pane = [
        [-w, z[0]],
        [w, z[0]],
        [w, z[1]],
        [0, peak],
        [-w, z[1]],
      ]
    sheet(
      kit,
      'Sıva',
      [
        [-half, FLOOR],
        [half, FLOOR],
        [half, cheek],
        [0, under(0)],
        [-half, cheek],
      ].map(([o, h]) => [o, inner, h]),
      [0, 1, 0],
      tint,
      { cell: kit.cell ?? 20, holes: [pane] },
    )
    // An oak frame around the window and a board below it.
    pane.forEach((p, n) => {
      const q = pane[(n + 1) % 5]
      beam(kit, 'Meşe', [p[0], inner - 0.6, p[1]], [q[0], inner - 0.6, q[1]], [4, 4.4], wood, {
        soft: 0.3,
      })
    })
    kit.box('Meşe', [-w - 7, w + 7], [inner - 3, inner + 13], [z[0] - 5, z[0] - 1.6], wood, {
      soft: 0.4,
      grain: 'x',
      cell: 30,
      gloss: 0.01,
    })
  })
}
// A line of light where the slopes end, around the flat ceiling of a room. `tint` may give a colour
// for each place, then `tone` turns it into the light of the lamps. They stand `step` apart.
export function cove(kit, lamps, { x, y }, { tone, tint = SHINE, power = 0.12, step = 60 }) {
  const X = [Math.max(x[0], a0), Math.min(x[1], a1)],
    Y = [Math.max(y[0], b0), Math.min(y[1], b1)]
  for (const [u, v] of [
    [
      [X[0], Y[0]],
      [X[1], Y[0]],
    ],
    [
      [X[0], Y[1]],
      [X[1], Y[1]],
    ],
    [
      [X[0], Y[0]],
      [X[0], Y[1]],
    ],
    [
      [X[1], Y[0]],
      [X[1], Y[1]],
    ],
  ]) {
    const level = u[0] === v[0],
      long = level ? v[1] - u[1] : v[0] - u[0],
      // Where a wall ends the ceiling the line lies right beside it.
      at = level ? (u[0] === X[0] ? 1.4 : -1.4) : u[1] === Y[0] ? 1.4 : -1.4,
      count = Math.max(1, Math.round(long / step)),
      many = typeof tint === 'function'
    // In one colour the line is one piece.
    for (let k = 0; k < (many ? count : 1); k++) {
      const [a, b] = many ? [k, k + 1].map((n) => (n / count) * long) : [0, long],
        run = (from) => [from + Math.max(a, 0.3), from + Math.min(b, long - 0.3)]
      kit.box(
        'Renk',
        level ? [u[0] + at - 1.1, u[0] + at + 1.1] : run(u[0]),
        level ? run(u[1]) : [u[1] + at - 1.1, u[1] + at + 1.1],
        [FLAT - 0.9, FLAT - 0.1],
        many ? tint(level ? [u[0], u[1] + (a + b) / 2] : [u[0] + (a + b) / 2, u[1]]) : tint,
        { gloss: -1, shade: false, cell: 400 },
      )
    }
    for (let k = 0; k < count; k++) {
      const s = ((k + 0.5) / count) * long,
        place = [u[0] + (level ? at * 4 : s), u[1] + (level ? s : at * 4), FLAT - 5]
      lamps.push({ at: place, tone: many ? tone(tint(place)) : tone, power })
    }
  }
}
export const spots = (kit, lamps, places, options) => {
  for (const at of places) spot(kit, at, FLAT, lamps, options)
}

const doorway = (kit, x) =>
    kit.at(
      [0, 0, FLOOR],
      [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 1],
      ],
      () => portal(kit, DOOR.y, x, DOOR.high),
    ),
  DOORS = [[...DOOR.y, DOOR.high]],
  by = (name) => DORMERS.find((one) => one.name === name),
  gap = ({ mid, half }) => [[mid - half, mid + half]]
// The doors are drawn once, with the landing.
export function landing(kit, look) {
  const { x, y } = LANDING
  wall(kit, look.wall, 1, y[0], x, 1)
  wall(kit, look.wall, 0, x[0], y, 1, { gaps: DOORS })
  wall(kit, look.wall, 0, x[1], y, -1, { gaps: DOORS })
  wall(kit, look.wall, 1, y[1], [WELL.x[1], x[1]], -1)
  roof(kit, LANDING, look)
  // Around the stairs the walls stand on those of the storey below.
  wall(kit, look.wall, 0, WELL.x[0], WELL.y, 1, { from: FLOOR - 0.1 })
  wall(kit, look.wall, 0, WELL.x[1], WELL.y, -1, { from: FLOOR - 0.1 })
  wall(kit, look.wall, 1, WELL.y[0], [WELL.x[0], x[0]], 1, { from: FLOOR - 0.1 })
  wall(kit, look.wall, 1, WELL.y[1], WELL.x, -1, { from: 587 })
  roof(kit, WELL, { ...look, seed: 5 })
  doorway(kit, [STUDY.x[1], x[0]])
  doorway(kit, [x[1], CINEMA.x[0]])
}
export function study(kit, look) {
  const window = by('Çalışma odası'),
    { x, y, corner } = STUDY
  wall(kit, look.back ?? look.wall, 1, y[0], x, 1)
  wall(kit, look.wall, 0, x[1], y, -1, { gaps: DOORS })
  wall(kit, look.wall, 1, y[1], [corner.x[1], x[1]], -1)
  wall(kit, look.wall, 0, corner.x[1], corner.y, -1)
  wall(kit, look.wall, 1, corner.y[1], corner.x, -1)
  wall(kit, look.wall, 0, x[0], [y[0], corner.y[1]], 1, { gaps: gap(window) })
  roof(kit, STUDY, look, [window])
  roof(kit, corner, { ...look, seed: 3 })
  dormer(kit, window, look, x[0] - HOUSE.x[0])
}
export function cinema(kit, look) {
  const window = by('Sinema odası'),
    { x, y } = CINEMA
  wall(kit, look.back ?? look.wall, 1, y[0], x, 1)
  wall(kit, look.wall, 1, y[1], x, -1)
  wall(kit, look.wall, 0, x[0], y, 1, { gaps: DOORS })
  wall(kit, look.wall, 0, x[1], y, -1, { gaps: gap(window) })
  roof(kit, CINEMA, look, [window])
  dormer(kit, window, look, HOUSE.x[1] - x[1])
}
// Draws with several kits at once in a room: z counts from its floor.
export const above = ([kit, ...rest], draw, all = [kit, ...rest]) =>
  kit.at([0, 0, FLOOR], UP, () => (rest.length ? above(rest, draw, all) : draw(all)))
export const LOOKS = {
  landing: { wall: [156, 134, 106], plaster: [160, 142, 116], wood: [146, 92, 48] },
  study: {
    wall: [120, 108, 92],
    back: paint(74, 78, 88),
    plaster: [150, 138, 120],
    wood: [138, 86, 44],
  },
  cinema: {
    wall: paint(92, 82, 104),
    back: paint(44, 42, 54),
    plaster: paint(70, 64, 82),
    wood: [66, 38, 20],
  },
}
