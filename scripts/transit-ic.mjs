// What the given Transit has no need of as a panel van and a van with windows does: two more rows of
// seats, a ceiling below the bare metal of the roof, and a picture on its dials and its screen. The seats
// and the ceiling lamps are those of the given file, once more in another place.
import { Part } from './araba-kes.mjs'
import { box, face, sheet } from './araba-sac.mjs'

// How far the seats behind the driver stand from the front ones: aside, up and ahead, metres. The first
// row leaves the way in through the sliding door.
const ROWS = [
    [0.09, 0.045, -0.9],
    [0.035, 0.055, -1.78],
  ],
  SEATS =
    /^carchair_front(_L|_part(_L)?|_support(_part)?(_L)?|_seat_belts(_lock|_part__|_catch(_part)?(_L)?)?)?$/,
  // The legs below them: aside, and their ends along the car in the front row.
  LEGS = [-0.66, -0.22, 0.1, 0.27, 0.62],
  FOOT = [0.5, 0.96],
  // The ceiling: its height in the middle, how far it comes down at the walls, half its width, its ends.
  CEILING = { top: 2.327, down: 0.125, half: 0.805, ends: [0.335, -2.41] },
  // The ceiling lamps move with it.
  LAMPS = { is: /^boot_light/, moves: [-0.45, -1.5], down: -0.128 }
export const ceiling = (x) =>
  CEILING.top - CEILING.down * Math.min(1, Math.abs(x) / CEILING.half) ** 2.3

const shifted = (piece, [x, y, z]) => ({
  ...piece,
  home: 'Coachwork',
  p: piece.p.map((v, k) => v + [x, y, z][k % 3]),
})
// `pieces`: everything of the given car, each with its name. Returns what joins it.
export function seats(pieces) {
  const own = pieces.filter(({ name }) => SEATS.test(name)),
    legs = new Part('Plastic', false)
  for (const [x, y, z] of ROWS) {
    const floor = 0.645
    for (const at of LEGS) {
      // A foot on the floor, two posts and a beam below the cushion.
      box(
        legs,
        [x + at - 0.03, x + at + 0.03],
        [floor, floor + 0.014],
        FOOT.map((v) => v + z),
      )
      box(
        legs,
        [x + at - 0.018, x + at + 0.018],
        [0.765 + y, 0.79 + y],
        FOOT.map((v) => v + z),
      )
      for (const end of [FOOT[0] + 0.05, FOOT[1] - 0.05])
        box(
          legs,
          [x + at - 0.016, x + at + 0.016],
          [floor, 0.79 + y],
          [end + z - 0.025, end + z + 0.025],
        )
    }
  }
  return [
    ...ROWS.flatMap((by) => own.map((piece) => shifted(piece, by))),
    { ...legs, name: 'bacaklar', home: 'Coachwork' },
  ]
}
export function roof(pieces) {
  const part = new Part('Lining', false),
    { half, ends } = CEILING,
    many = 24,
    xs = Array.from({ length: many + 1 }, (_, k) => half * ((2 * k) / many - 1)),
    row = (z, up = 0) => xs.map((x) => [x, ceiling(x) + up, z])
  sheet(
    part,
    Array.from({ length: 9 }, (_, k) => row(ends[0] + ((ends[1] - ends[0]) * k) / 8)),
    () => [0, -1, 0],
  )
  // Its front edge ends below the roof of the cabin.
  sheet(part, [row(ends[0]), row(ends[0], 0.09)], () => [0, 0, 1])
  return [
    { ...part, name: 'tavan', home: 'Coachwork' },
    ...LAMPS.moves.flatMap((z) =>
      pieces.filter(({ name }) => LAMPS.is.test(name)).map((p) => shifted(p, [0, LAMPS.down, z])),
    ),
  ]
}
// What is only needed to make these: the lamps up in the bare roof, and the dark screen.
export const spare = ({ name }) => LAMPS.is.test(name) || name === 'display'

// The face of the dials and the screen in the middle of the dash share one picture, drawn by
// src/kamyonet-ekran.ts: the dials fill its upper part, the screen all of the rest. Their places on the
// car are seen from the seats: left is where x is larger.
export const PICTURE = { wide: 1280, dials: 490, screen: 720 }
export function dials(pieces) {
  const part = new Part('Gauges', true),
    high = PICTURE.dials + PICTURE.screen,
    ends = (points, c) => [Math.min(...points.map((q) => q[c])), Math.max(...points.map((q) => q[c]))],
    points = (name) => {
      const { p } = pieces.find((q) => q.name === name)
      return Array.from({ length: p.length / 3 }, (_, k) => p.slice(k * 3, k * 3 + 3))
    },
    // A flat shape with the given corners, its box filling a strip of the picture.
    plane = (corners, z, [from, to]) => {
      const [x, y] = [ends(corners, 0), ends(corners, 1)],
        ids = corners.map(([a, b]) =>
          part.point(
            [a, b, z],
            [0, 0, -1],
            [(x[1] - a) / (x[1] - x[0]), (from + ((y[1] - b) / (y[1] - y[0])) * (to - from)) / high],
          ),
        )
      for (let k = 2; k < ids.length; k++) face(part, ids[0], ids[k - 1], ids[k])
    },
    // The smallest shape without a dent around the points.
    hull = (all) => {
      const sorted = all.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]),
        half = (list) => {
          const out = []
          for (const q of list) {
            while (out.length > 1) {
              const [a, b] = out.slice(-2)
              if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 1e-9) break
              out.pop()
            }
            out.push(q)
          }
          return out.slice(0, -1)
        }
      return [...half(sorted), ...half(sorted.toReversed())]
    },
    lens = points('dashboard_panel_part11'),
    screen = points('display')
  // Just behind the lens.
  plane(hull(lens), ends(lens, 2)[1] + 0.0006, [0, PICTURE.dials])
  const [x, y, z] = [0, 1, 2].map((c) => ends(screen, c))
  plane(
    [
      [x[0], y[0]],
      [x[1], y[0]],
      [x[1], y[1]],
      [x[0], y[1]],
    ],
    z[0] - 0.0008,
    [PICTURE.dials, high],
  )
  return { ...part, name: 'ekranlar', home: 'Coachwork' }
}
