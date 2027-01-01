// The brook at the bottom of the gully: it falls down the slope over stones, runs through a channel
// of concrete below the road and on between ferns into the valley. Its course and the height of its
// bed stand in src/vadi.ts, src/cevre.ts digs the bed.
import { RAISE } from '../src/aktas.ts'
import { brook, land } from '../src/cevre.ts'
import { BROOK } from '../src/vadi.ts'
import { mix, paint } from './avlu-sekil.mjs'
import { under } from './ince-esya.mjs'
import { CELLS } from './koy-doku.mjs'
import { Yapi, clamp, dye, shade } from './koy-sekil.mjs'
import { CONCRETE, slab } from './yamac-ortak.mjs'

const WET = paint(128, 124, 112),
  // Moss and rain darkened the concrete.
  OLD = shade(CONCRETE, 0.74),
  HOLE = 50
// One end of the channel: a wall with an opening, the slab up to the road, and a stretch of the
// channel outside it. Its front looks away from the road.
export function menfez(k, { half: [U, V], top }) {
  const g = under(k),
    T = top - k.z,
    bed = brook(...k.world([0, V + 20, 0]).slice(0, 2))[1] - k.z,
    roof = Math.min(bed + 84, T - 24),
    foot = Math.min(g(-U, V), g(U, V), bed) - 40
  for (const side of [-1, 1]) {
    const [a, b] = [side * HOLE, side * U].sort((p, q) => p - q)
    slab(k, [a, b, -V, V], [foot, T], OLD, 0.75)
    // The sides of the channel, lower and lower outside.
    const [c, d] = [side * HOLE, side * (HOLE + 15)].sort((p, q) => p - q)
    for (let n = 0; n < 3; n++) {
      const v = V + n * 62,
        deep = brook(...k.world([0, v + 31, 0]).slice(0, 2))[1] - k.z
      slab(k, [c, d, v, v + 62], [deep - 40, deep + 52 - n * 12], OLD, 0.85)
    }
  }
  slab(k, [-HOLE, HOLE, -V, V], [roof, T], OLD, 0.8)
  slab(k, [-U, U, -V - 100, -V], [T - 34, T - 11], OLD, 0.6)
  // It is dark inside.
  k.face(
    'Renk',
    [
      [-HOLE, V - 10, bed - 20],
      [HOLE, V - 10, bed - 20],
      [HOLE, V - 10, roof],
      [-HOLE, V - 10, roof],
    ],
    paint(20, 22, 22),
    { out: [0, 1, 0], glow: true },
  )
}

// The bed and the water in it, and the stones it runs around.
export function stream(shape) {
  const DEEP = 5200 + RAISE,
    k = new Yapi(shape, { at: [0, 0], z: -DEEP, seed: 61 }),
    { line, half, road } = BROOK,
    rows = []
  for (let n = 1; n < line.length; n++) {
    const [a, b] = [line[n - 1], line[n]],
      long = Math.hypot(b[0] - a[0], b[1] - a[1]),
      parts = Math.max(1, Math.round(long / 42)),
      way = [(b[0] - a[0]) / long, (b[1] - a[1]) / long]
    for (let j = 0; j < parts; j++) {
      const at = [0, 1].map((i) => a[i] + ((b[i] - a[i]) * j) / parts)
      rows.push({
        at,
        way,
        fall: Math.max(0, a[2] - b[2]) / long,
        // It swings from side to side between its stones.
        swing: 10 * Math.sin(rows.length * 0.55) + 7 * Math.sin(rows.length * 1.27 + 1),
        wide: 30 + 7 * Math.sin(rows.length * 0.83) + 5 * k.rand(),
      })
    }
  }
  const spot = ({ at: [x, y], way: [dx, dy] }, off, up) => {
      const [px, py] = [x - dy * off, y + dx * off]
      return [px, py, land(px, py) + DEEP + up]
    },
    // Nobody sees what lies below the road.
    below = ({ at: [x, y] }) => Math.hypot(x - road[0], y - road[1]) < 262
  for (const row of rows) {
    // Between the sides of the channel it runs straight.
    row.swing *= clamp((Math.hypot(row.at[0] - road[0], row.at[1] - road[1]) - 420) / 300, 0, 1)
    row.rim = [-1, 1].map((side) => side * (half + 12 + 30 * k.rand()))
    row.water = [-1, -0.55, -0.15, 0.25, 0.65, 1].map((far, m) => {
      const foam = k.rand() ** (2.6 - 1.7 * Math.min(1, row.fall)) * (m % 5 ? 1 : 0.5)
      return {
        at: spot(row, row.swing + far * row.wide, 10 - 5 * Math.abs(far)),
        tint: mix(
          mix(paint(58, 70, 66), paint(92, 108, 112), k.rand()),
          paint(206, 216, 218),
          foam * (0.35 + 0.55 * Math.min(1, row.fall)),
        ),
      }
    })
  }
  for (let n = 1; n < rows.length; n++) {
    const [p, q] = [rows[n - 1], rows[n]]
    if (below(p) && below(q)) continue
    const edge = (row) => [row.rim[0], -half * 0.62, -half * 0.2, half * 0.2, half * 0.62, row.rim[1]],
      [e, f] = [edge(p), edge(q)]
    for (let j = 1; j < e.length; j++)
      k.face(
        'Köy taşı',
        [spot(p, e[j - 1], 3), spot(p, e[j], 3), spot(q, f[j], 3), spot(q, f[j - 1], 3)],
        dye('Köy taşı', shade(WET, j === 1 || j === 5 ? 0.9 : 0.72)),
        { out: [0, 0, 1], fade: 1, dirt: 0.75, dim: 0.85 + 0.25 * k.rand() },
      )
    // The water shows its dark bed, and turns white where it falls.
    for (let m = 1; m < p.water.length; m++) {
      const pts = [p.water[m - 1], p.water[m], q.water[m], q.water[m - 1]]
      k.face(
        'Renk',
        pts.map(({ at }) => at),
        (at) => pts.find((o) => o.at === at).tint,
        { out: [0, 0, 1], glow: true },
      )
    }
  }
  // Stones in the water and along it, ferns and grass on both banks.
  const bank = (off, row) => Math.abs(off - row.swing) > row.wide * 0.7 || k.rand() < 0.3
  rows.forEach((row, n) => {
    if (below(row)) return
    const near = Math.hypot(row.at[0] - road[0], row.at[1] - road[1]) < 2200
    for (let m = 0; m < (near ? 2 : 1); m++) {
      const off = (2 * k.rand() - 1) * (half + 22),
        // Where it falls steeply only small ones stay.
        s = (6 + 19 * k.rand() ** 2) * Math.min(1, 1.1 / (row.fall + 0.35))
      if (!bank(off, row)) continue
      const [x, y, z] = spot(row, off, -s * 0.25),
        tint = [paint(128, 126, 120), paint(104, 102, 96), paint(146, 138, 124)][
          Math.floor(3 * k.rand())
        ]
      k.turn(
        'Köy sıvası',
        [x, y, z],
        [
          [s, 0],
          [s * (0.86 + 0.2 * k.rand()), s * 0.5],
          [s * 0.52, s * 0.86],
          [0, s * 0.92],
        ],
        dye('Köy sıvası', shade(tint, 0.75 + 0.35 * k.rand())),
        { around: 6, fade: 1, oval: 0.7 + 0.7 * k.rand(), dirt: 0.8 },
      )
    }
    if (n % (near ? 1 : 3)) return
    for (const side of [-1, 1]) {
      const [x, y, z] = spot(row, side * (half + 34 + 50 * k.rand()), -6)
      k.tuft(
        [x, y, z],
        70 + 30 * k.rand(),
        46 + 34 * k.rand(),
        k.rand() < 0.6 ? CELLS.yaban : CELLS.ot,
        [118 + 30 * k.rand(), 132 + 20 * k.rand(), 78],
        2,
      )
    }
  })
}
