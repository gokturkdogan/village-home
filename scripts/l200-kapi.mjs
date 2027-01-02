// The linings of the four doors of the L200: pressed in one piece with an armrest, a pocket and a padded
// field, with handle, switches and loudspeaker on it. Everything is made for the left side and mirrored.
import { sheet } from './araba-sac.mjs'
import { board, curve, dense, hose, lathe, plate, rect, round, seam, smooth } from './l200-sekil.mjs'

// Of a door: its ends and heights, the armrest from rear to front with its height, the field, the handle,
// the loudspeaker.
const DOORS = {
  F: {
    z: [0.222, 1.246],
    y: [0.6, 1.226],
    rest: [0.33, 0.87, 0.935],
    field: [0.29, 0.9, 0.985, 1.155],
    pull: [0.845, 1.062],
    sound: [1.005, 0.735, 0.078],
    pocket: [0.3, 0.9],
    fade: [0.9, 0.98],
  },
  R: {
    z: [-0.545, -0.006],
    y: [0.632, 1.262],
    rest: [-0.5, -0.105, 0.935],
    field: [-0.5, -0.1, 0.99, 1.17],
    pull: [-0.135, 1.07],
    sound: [-0.2, 0.745, 0.062],
    pocket: [-0.48, -0.29],
    fade: [-0.02, 0.2],
  },
}

// `skin` is the given lining, seen from inside.
function door(tag2, side, { on, key, tag }, skin) {
  const { z, y, rest, field, pull, sound, pocket, fade } = DOORS[tag2],
    home = 'Door_' + tag2 + (side > 0 ? 'L' : 'R'),
    at = (m) => on(home, m),
    base = (v, t) => {
      const [a, b] = [Math.min(y[1], Math.max(y[0], v)), Math.min(z[1], Math.max(z[0], t))]
      return skin.at(a, b) ?? 0.76
    },
    // How far the lining stands out there.
    high = (v, t) => {
      const along =
          smooth(rest[0] - 0.05, rest[0] + 0.05, t) * (1 - smooth(rest[1] - 0.05, rest[1] + 0.06, t)),
        arm = along * smooth(rest[2] + 0.006, rest[2] - 0.006, v) * smooth(0.79, rest[2] - 0.045, v),
        bag = smooth(pocket[0] - 0.05, pocket[0], t) * (1 - smooth(pocket[1], pocket[1] + 0.05, t)),
        low = bag * smooth(0.752, 0.744, v) * smooth(0.58, 0.64, v),
        inside = (t - field[0]) * (field[1] - t) > 0 && (v - field[2]) * (field[3] - v) > 0,
        edge = inside
          ? smooth(0, 0.014, Math.min(t - field[0], field[1] - t, v - field[2], field[3] - v))
          : 0
      return (
        0.0025 +
        (0.052 * arm + 0.03 * low + 0.006 * edge) * (1 - smooth(...fade, t)) +
        0.007 * smooth(y[1] - 0.045, y[1] - 0.02, v) * (1 - smooth(...fade, t))
      )
    },
    x = (v, t) => side * (base(v, t) - high(v, t)),
    spot = (v, t, w = 0) => [x(v, t) - side * w, v, t],
    // A board on the lining: u toward the nose of the car on the left side, toward its tail on the right.
    flat = (v, t, w = 0, lean = 0) =>
      board(spot(v, t, w), [0, 0, side], [-side * Math.sin(lean), Math.cos(lean), 0]),
    // A plate that follows the lining.
    bent = Object.assign((u, v, w = 0) => spot(v, side * u, w), flat(0.9, (z[0] + z[1]) / 2))
  const rows = []
  // Rows lie close where the shape turns.
  const ys = new Set()
  for (let v = y[0]; v <= y[1] + 1e-6; v += 0.022) ys.add(+Math.min(v, y[1]).toFixed(4))
  for (const v of [0.741, 0.744, 0.747, 0.75, 0.753]) ys.add(v)
  for (const d of [-0.012, -0.007, -0.0035, 0, 0.0035, 0.007]) ys.add(+(rest[2] + d).toFixed(4))
  for (const c of [field[2], field[3]])
    for (const d of [0.004, 0.009, 0.014]) ys.add(+(c === field[2] ? c + d : c - d).toFixed(4))
  const zs = []
  for (let t = z[0]; t < z[1] - 0.008; t += 0.02) zs.push(t)
  zs.push(z[1])
  const list = [...ys].toSorted((a, b) => a - b)
  for (const v of list) rows.push(zs.map((t) => spot(v, t)))
  sheet(at('Dash'), rows, () => [-side, 0, 0])
  // The padded field.
  const [f0, f1, g0, g1] = field,
    frame = rect(side * ((f0 + f1) / 2), (g0 + g1) / 2, f1 - f0 - 0.024, g1 - g0 - 0.024, 0.02)
  plate(at('Suede'), bent, dense(frame, 0.02), {
    from: -0.002,
    to: 0.0022,
    edge: 0.0018,
    steps: 2,
    bend: 2,
  })
  const line = dense(
    rect(side * ((f0 + f1) / 2), (g0 + g1) / 2, f1 - f0 - 0.008, g1 - g0 - 0.008, 0.026),
    0.02,
  )
  seam(
    at('Thread'),
    [...line, line[0]].map(([u, v]) => bent(u, v, 0.0004)),
    [-side, 0, 0],
  )
  // The armrest is covered with leather on top.
  const top = Object.assign(
      (u, v, w = 0) => [
        side * (base(rest[2] - 0.012, side * u) - 0.062 + v),
        rest[2] + 0.0015 + w,
        side * u,
      ],
      board([0, 0, 0], [0, 0, side], [side, 0, 0]),
    ),
    [r0, r1] = [rest[0] + 0.045, tag2 === 'F' ? rest[1] - 0.245 : rest[1] - 0.12]
  plate(at('Leather'), top, dense(rect(side * ((r0 + r1) / 2), 0.031, r1 - r0, 0.05, 0.012), 0.03), {
    from: -0.012,
    to: 0.006,
    edge: 0.0055,
    steps: 4,
    bend: 1,
  })
  // The switches of the windows, in a black field with a silver frame.
  const [s0, s1] = tag2 === 'F' ? [r1 + 0.012, rest[1] - 0.035] : [r1 + 0.012, rest[1] - 0.045],
    mid = side * ((s0 + s1) / 2),
    wide = s1 - s0
  plate(at('Satin'), top, dense(rect(mid, 0.031, wide, 0.052, 0.012), 0.03), {
    from: -0.012,
    to: 0.0045,
    edge: 0.0013,
    steps: 2,
    holes: [rect(mid, 0.031, wide - 0.008, 0.044, 0.009)],
  })
  plate(at('Gloss'), top, dense(rect(mid, 0.031, wide - 0.007, 0.045, 0.009), 0.03), {
    from: -0.01,
    to: 0.0032,
    bend: 1,
  })
  const toggles =
    tag2 === 'F' && side > 0
      ? [
          [0.25, 0.42],
          [0.25, 1.58],
          [0.52, 0.42],
          [0.52, 1.58],
          [0.79, 0.5, 'lock'],
          [0.79, 1.5, 'window'],
        ]
      : [[0.5, 1]]
  for (const [along, across, name = 'window'] of toggles) {
    const u = mid + side * (along - 0.5) * (wide - 0.012)
    key(home, top, u, 0.031 + (across - 1) * 0.0205, 0.024, 0.0165, {
      from: 0.002,
      to: 0.0076,
      edge: 0.0026,
      name,
      size: 0.0115,
    })
  }
  // The handle in its bowl.
  const bowl = flat(pull[1], pull[0], 0.001, 0.12)
  plate(at('Satin'), bowl, rect(0, 0, 0.116, 0.05, 0.017), {
    from: -0.004,
    to: 0.0055,
    edge: 0.0025,
    holes: [rect(0, 0, 0.104, 0.038, 0.0125)],
  })
  plate(at('Shade'), bowl, rect(0, 0, 0.106, 0.04, 0.013), { from: -0.003, to: 0.0012 })
  plate(
    at('Silver'),
    bowl,
    round(
      [
        [side * 0.05, -0.012],
        [side * 0.05, 0.012],
        [-side * 0.032, 0.0095],
        [-side * 0.038, 0],
        [-side * 0.032, -0.0105],
      ],
      0.006,
    ),
    {
      from: 0.003,
      to: 0.0095,
      edge: 0.003,
    },
  )
  tag(home, bowl, 'lock', side * 0.04, 0, 0.0115, 0.0099)
  // The loudspeaker: a ring and a grille of fine holes, drawn as ribs around it.
  const box = flat(sound[1], sound[0], 0.0005)
  lathe(
    at('Plastic'),
    box,
    [
      [sound[2], 0],
      [sound[2] - 0.001, 0.0055],
      [sound[2] - 0.006, 0.0075],
      [sound[2] - 0.0085, 0.0045],
    ],
    { many: 44 },
  )
  lathe(
    at('Shade'),
    box,
    [
      [sound[2] - 0.008, 0.002],
      [0, 0.003],
    ],
    { many: 32 },
  )
  for (let r = 0.012; r < sound[2] - 0.011; r += 0.0078)
    lathe(
      at('Plastic'),
      box,
      [
        [r + 0.0019, 0.0024],
        [r + 0.0013, 0.0046],
        [r - 0.0013, 0.0046],
        [r - 0.0019, 0.0024],
      ],
      { many: 32 },
    )
  // The dark mouth of the pocket.
  const mouth = [pocket[0] + 0.02, pocket[1] - 0.02]
  hose(
    at('Shade'),
    Array.from({ length: 12 }, (_, k) => {
      const t = mouth[0] + ((mouth[1] - mouth[0]) * k) / 11
      return [side * (base(0.75, t) - 0.0165), 0.7524, t]
    }),
    0.002,
    { side: [1, 0, 0], wide: 4.4, many: 8 },
  )
  // A silver line above the field, as long as the door.
  const from = tag2 === 'F' ? [0.27, 0.96] : [-0.51, -0.06]
  hose(
    at('Satin'),
    curve(
      Array.from({ length: 9 }, (_, k) =>
        spot(field[3] + 0.016, from[0] + ((from[1] - from[0]) * k) / 8, 0.0006),
      ),
      2,
    ),
    (t) => 0.0024 * Math.min(1, 0.15 + 12 * Math.min(t, 1 - t)),
    { side: [0, 1, 0], wide: 1.9, many: 10 },
  )
  // Where the mirror hangs outside, a small loudspeaker for high notes.
  if (tag2 === 'F') {
    const small = flat(1.205, 1.115, 0.002)
    lathe(
      at('Plastic'),
      small,
      [
        [0.021, 0],
        [0.0205, 0.004],
        [0.018, 0.0055],
        [0.0165, 0.004],
      ],
      { many: 28 },
    )
    lathe(
      at('Shade'),
      small,
      [
        [0.0168, 0.0035],
        [0, 0.0045],
      ],
      { many: 20 },
    )
    for (const r of [0.005, 0.0095, 0.014])
      lathe(
        at('Plastic'),
        small,
        [
          [r + 0.0012, 0.0036],
          [r, 0.0054],
          [r - 0.0012, 0.0036],
        ],
        { many: 24 },
      )
  }
}
// `skins` are those of the given linings on the left side.
export function linings(kit, skins) {
  for (const side of [1, -1]) for (const end of ['F', 'R']) door(end, side, kit, skins[end])
}
