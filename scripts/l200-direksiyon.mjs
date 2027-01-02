// What the steering wheel of the L200 carries: silver spokes with keys, the sign on its hub and the seam
// of its leather. Behind it stand the paddles of the gearbox and the two stalks, which do not turn.
import { board, curve, hose, mirror, plate, rect, round, seam, smooth } from './l200-sekil.mjs'

// The board of the wheel: its middle lies on the hub, w points at the driver. See `LEAN` in l200.mjs.
const LEAN = 0.406,
  wheel = board([0.3375, 1.19, 0.796], [-1, 0, 0], [0, Math.cos(LEAN), Math.sin(LEAN)])

export function steering({ on, key, tag }) {
  const at = (m) => on('Steering_Wheel', m)
  for (const side of [1, -1]) {
    const turned = (loop) => (side > 0 ? loop : mirror(loop)),
      // The spoke is highest at the rim, and its lower arm lies deeper.
      bent = Object.assign(
        (u, v, w = 0) =>
          wheel(
            u,
            v,
            w + 0.0012 + 0.0016 * smooth(0.07, 0.12, Math.abs(u)) - 0.0062 * smooth(-0.006, -0.045, v),
          ),
        wheel,
      ),
      frame = round(
        [
          [0.0685, 0.04],
          [0.108, 0.0385],
          [0.1185, 0.028],
          [0.1185, 0.004],
          [0.111, -0.0105],
          [0.094, -0.0165],
          [0.085, -0.026],
          [0.0745, -0.046],
          [0.0585, -0.069],
          [0.043, -0.0815],
          [0.036, -0.076],
          [0.0475, -0.061],
          [0.0605, -0.042],
          [0.0675, -0.024],
          [0.07, -0.004],
        ],
        0.005,
      ),
      field = round(
        [
          [0.0735, 0.035],
          [0.106, 0.0335],
          [0.1125, 0.0265],
          [0.1125, 0.006],
          [0.107, -0.0045],
          [0.092, -0.0105],
          [0.0755, -0.0105],
        ],
        0.004,
      )
    plate(at('Satin'), bent, turned(frame), { from: -0.006, to: 0.0026, edge: 0.0016, bend: 2 })
    plate(at('Gloss'), bent, turned(field), { from: 0, to: 0.0034, edge: 0.0006, steps: 1, bend: 1 })
    const names = side > 0 ? ['cancel', 'cruise', 'res', 'set'] : ['source', 'louder', 'next', 'back']
    for (const [name, u, v, wide] of [
      [names[0], 0.0925, 0.0265, 0.031],
      [names[1], 0.0815, 0.0115, 0.0125],
      [names[2], 0.0865, -0.0035, 0.0165],
      [names[3], 0.1025, 0.0015, 0.0125],
    ])
      key('Steering_Wheel', bent, side * u, v, wide, 0.0115, {
        from: 0.002,
        to: 0.0058,
        name,
        size: /^(cancel|source|res|set)$/.test(name) ? 0.0056 : 0.0098,
      })
    // The roller between them.
    hose(
      at('Satin'),
      [bent(side * 0.0915, 0.0125, 0.0035), bent(side * 0.1075, 0.0125, 0.0035)],
      0.0042,
      { side: wheel.v, many: 12 },
    )
    // Three long keys down the lower arm.
    for (const [k, name] of (side > 0
      ? ['lane', 'car', 'back']
      : ['voice', 'phone', 'usb']
    ).entries()) {
      const u = [0.0725, 0.0645, 0.055][k],
        v = [-0.029, -0.0445, -0.0595][k],
        tilt = board(bent(side * u, v, 0.0026), aslant(side * 0.5), wheel.v)
      plate(at('Plastic'), tilt, rect(0, 0, 0.011, 0.0135, 0.002), {
        to: 0.0016,
        edge: 0.0007,
        steps: 2,
      })
      tag('Steering_Wheel', tilt, name, 0, 0, 0.0085, 0.0018)
    }
  }
  // The sign of the maker: three diamonds around one point.
  for (let k = 0; k < 3; k++) {
    const turn = (k * 2 * Math.PI) / 3 + Math.PI / 2,
      s = 0.0152,
      spot = (r, a) => [r * Math.cos(turn + a), 0.006 + r * Math.sin(turn + a)],
      gap = spot(0.0006, 0)
    plate(
      at('Silver'),
      wheel,
      [spot(0, 0), spot(s, -Math.PI / 6), spot(s * Math.sqrt(3), 0), spot(s, Math.PI / 6)].map(
        ([u, v]) => [u + gap[0], v + gap[1] - 0.006],
      ),
      { from: -0.003, to: 0.004, edge: 0.0012, steps: 2 },
    )
  }
  tag('Steering_Wheel', wheel, 'srs', 0, -0.0345, 0.0105, 0.0002)
  // Two seams over the cover of the hub and one where the leather of the rim is joined.
  for (const side of [1, -1])
    seam(
      at('Thread'),
      curve(
        [
          [0.0555, 0.041],
          [0.0565, 0.012],
          [0.052, -0.016],
          [0.0405, -0.037],
        ].map(([u, v]) => wheel(side * u, v, v < -0.02 ? -0.0022 : v > 0.03 ? 0.0005 : 0.0016)),
      ),
      wheel.w,
      { long: 0.004, gap: 0.003, r: 0.0006 },
    )

  // Paddles and stalks stand on the column.
  const fixed = (m) => on('Coachwork', m)
  for (const side of [1, -1]) {
    const loop = round(
        [
          [0.1, 0.006],
          [0.097, 0.05],
          [0.101, 0.084],
          [0.109, 0.0885],
          [0.1155, 0.078],
          [0.1185, 0.04],
          [0.1175, -0.008],
          [0.112, -0.026],
          [0.104, -0.033],
          [0.0985, -0.028],
          [0.0995, -0.014],
        ],
        0.004,
      ),
      back = Object.assign(
        (u, v, w = 0) => wheel(u, v, w - 0.034 - 0.9 * Math.max(0, Math.abs(v) - 0.05) ** 2),
        wheel,
      )
    plate(fixed('Satin'), back, side > 0 ? loop : mirror(loop), {
      from: -0.006,
      to: 0,
      edge: 0.0026,
      bend: 2,
    })
    hose(
      fixed('Plastic'),
      [wheel(side * 0.045, 0, -0.052), wheel(side * 0.105, -0.005, -0.041)],
      0.008,
      {
        side: wheel.v,
        wide: 1.8,
      },
    )
    tag('Coachwork', back, side > 0 ? 'up' : 'down', side * 0.1082, 0.0635, 0.0165, 0.0004)
    // Lights on the left of the driver, wipers on the right.
    const from = wheel(side * 0.05, -0.012, -0.072),
      to = wheel(side * 0.166, 0.018, -0.052),
      way = (t) => from.map((v, c) => v + (to[c] - v) * t)
    hose(fixed('Plastic'), [way(0), way(0.3), way(0.62)], (t) => 0.0062 + 0.0014 * t, {
      side: wheel.v,
      many: 14,
    })
    hose(
      fixed('Plastic'),
      [way(0.62), way(0.64), way(0.86), way(0.88)],
      (t) => (t > 0.1 && t < 0.9 ? 0.0098 : 0.008),
      {
        side: wheel.v,
        many: 18,
      },
    )
    hose(fixed('Satin'), [way(0.88), way(0.895)], 0.0083, { side: wheel.v, many: 18 })
    hose(fixed('Plastic'), [way(0.895), way(0.985), way(1)], (t) => (t > 0.9 ? 0.0062 : 0.0086), {
      side: wheel.v,
      many: 18,
    })
    const sign = board(
      way(0.74),
      to.map((v, c) => (v - from[c]) * side),
      wheel.v,
    )
    tag('Coachwork', sign, side > 0 ? 'wipe' : 'light', 0, 0, 0.0052, 0.0101)
  }
}
const aslant = (a) => [0, 1, 2].map((c) => wheel.u[c] * Math.cos(a) + wheel.v[c] * Math.sin(a))
