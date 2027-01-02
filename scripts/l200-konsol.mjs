// The middle of the dashboard of the L200 and the console between its front seats: the silver frame with
// the vents, the touch screen and the climate, rows of switches, the gate of the gearbox, the switch for
// the driven wheels, cup holders, handbrake and armrest. Places are those of the given file, metres.
import { PANEL } from '../src/l200-yazi.ts'
import { face } from './araba-sac.mjs'
import {
  board,
  grow,
  circle,
  curve,
  hose,
  lathe,
  mirror,
  picture,
  plate,
  rect,
  round,
  seam,
} from './l200-sekil.mjs'

// The frame leans back. Seen from the seats: u to the right, v up from its top edge.
const LEAN = 0.26,
  stack = board([0, 1.222, 0.975], [-1, 0, 0], [0, Math.cos(LEAN), Math.sin(LEAN)]),
  both = (right) => [...right, ...mirror(right).toReversed()],
  // From the middle of its top down the right side.
  OUTER = [
    [0.1, -0.001],
    [0.172, -0.006],
    [0.183, -0.02],
    [0.181, -0.1],
    [0.175, -0.145],
    [0.146, -0.225],
    [0.122, -0.3],
    [0.113, -0.372],
  ],
  INNER = [
    [0.1, -0.0105],
    [0.168, -0.015],
    [0.1735, -0.024],
    [0.1715, -0.1],
    [0.1655, -0.14],
    [0.1275, -0.222],
    [0.1045, -0.3],
    [0.0965, -0.372],
  ],
  // The silver band between both is open below.
  BAND = [...both(OUTER.toReversed()), ...both(INNER.toReversed()).toReversed()],
  VENT = [
    [0.1155, -0.02],
    [0.1665, -0.0245],
    [0.1645, -0.1],
    [0.1595, -0.134],
    [0.1155, -0.143],
  ]
// Where a picture lies on the sheet of the live screens.
export const live = ([x, y, wide, high]) => [
  x / PANEL.wide,
  y / PANEL.high,
  (x + wide) / PANEL.wide,
  (y + high) / PANEL.high,
]

function front({ on, key, tag, vent }) {
  const at = (m) => on('Coachwork', m),
    soft = round(both(OUTER), 0.012),
    holes = [round(VENT, 0.006), round(mirror(VENT), 0.006)]
  plate(at('Dash'), stack, soft, { from: -0.12, to: 0, edge: 0.003, holes })
  plate(at('Satin'), stack, round(BAND, 0.01), { to: 0.006, edge: 0.0028 })
  for (const loop of holes) {
    vent('Coachwork', stack, loop, { many: 7 })
    // A bright line around the opening.
    plate(at('Silver'), stack, grow(loop, 0.0018), {
      to: 0.0022,
      edge: 0.0007,
      holes: [loop],
      steps: 2,
    })
  }
  // The padded brow over it, which runs into the top of the dashboard.
  const brow = Array.from({ length: 9 }, (_, k) => {
    const a = (k / 8) * 1.45
    return [0.0015 + 0.02 * Math.sin(a), 0.02 * (1 - Math.cos(a))]
  })
  const rows = [
      ...brow.map(([up, back]) => [1.222 + up, 0.972 + back]),
      [1.2485, 1.03],
      [1.2515, 1.1],
      [1.248, 1.16],
    ],
    wide = (k) => 0.178 - 0.012 * Math.max(0, (k - 8) / 3)
  hull(at('Dash'), rows, wide)
  seam(
    at('Thread'),
    [
      [0.168, 1.2452, 0.9935],
      [0, 1.2462, 0.9935],
      [-0.168, 1.2452, 0.9935],
    ],
    [0, 0.94, -0.34],
  )

  // The black glass with the screen, and below it the climate.
  plate(
    at('Gloss'),
    stack,
    round(
      both([
        [0.1115, -0.013],
        [0.1115, -0.147],
        [0.128, -0.158],
        [0.1185, -0.2065],
      ]),
      0.005,
    ),
    { to: 0.003, edge: 0.0012 },
  )
  plate(at('Silver'), stack, rect(0, -0.0715, 0.2055, 0.1095, 0.0075), {
    from: 0.002,
    to: 0.0048,
    edge: 0.0006,
    steps: 2,
    holes: [rect(0, -0.0715, 0.2028, 0.1068, 0.0065)],
  })
  picture(at('Gauges'), stack, rect(0, -0.0715, 0.2026, 0.1054, 0.006), live(PANEL.screen), 0.0037)
  plate(
    at('Silver'),
    stack,
    round(
      both([
        [0.109, -0.1365],
        [0.109, -0.197],
      ]),
      0.012,
    ),
    {
      from: 0.002,
      to: 0.0038,
      edge: 0.0002,
      steps: 1,
      holes: [
        round(
          both([
            [0.1082, -0.1373],
            [0.1082, -0.1962],
          ]),
          0.0114,
        ),
      ],
    },
  )
  picture(at('Gauges'), stack, rect(0, -0.1455, 0.085, 0.0159), live(PANEL.climate), 0.0034)
  for (const u of [-0.082, 0.082]) {
    const v = -0.1665
    lathe(
      at('Silver'),
      stack,
      [
        [0.0262, 0.003],
        [0.0262, 0.0075],
        [0.0245, 0.0095],
        [0.0228, 0.0095],
        [0.0222, 0.007],
      ],
      { at: [u, v], many: 40 },
    )
    lathe(
      at('Plastic'),
      stack,
      [
        [0.0222, 0.003],
        [0.0222, 0.0135],
        [0.0205, 0.0155],
        [0, 0.0148],
      ],
      { at: [u, v], many: 40 },
    )
    tag('Coachwork', stack, 'temp', u, v, 0.0075, 0.0156)
    tag('Coachwork', stack, 'raise', u, v + 0.0115, 0.009, 0.0156)
    tag('Coachwork', stack, 'lower', u, v - 0.0115, 0.009, 0.0156)
  }
  ;[
    ['ac', 'fan', 'snow', 'mode'],
    ['loop', 'front', 'auto', 'rear', 'off'],
  ].forEach((names, row) =>
    names.forEach((name, k) => {
      const wide = 0.104 / names.length,
        words = ['ac', 'mode', 'auto', 'off'].includes(name)
      key(
        'Coachwork',
        stack,
        (k - (names.length - 1) / 2) * wide,
        -0.1655 - row * 0.0165,
        wide - 0.0012,
        0.0138,
        {
          from: 0.002,
          to: 0.0055,
          name,
          size: words ? 0.0068 : 0.0105,
        },
      )
    }),
  )

  // Below the glass: warning lights, a silver line, two rows of switches and the sockets.
  plate(at('Plastic'), stack, rect(0, -0.2265, 0.197, 0.0235, 0.003), {
    to: 0.002,
    edge: 0.001,
    steps: 2,
  })
  for (const [u, wide, name, size] of [
    [-0.073, 0.046, 'car', 0.015],
    [-0.0265, 0.043, 'hazard', 0.018],
    [0.0175, 0.041, '', 0],
  ])
    key('Coachwork', stack, u, -0.2265, wide, 0.0195, { to: 0.0042, name, size })
  tag('Coachwork', stack, 'passenger', 0.0675, -0.2265, 0.0075, 0.0023)
  plate(at('Satin'), stack, rect(0, -0.2435, 0.18, 0.0026, 0.0008), {
    to: 0.0022,
    edge: 0.0006,
    steps: 1,
  })
  ;['lane', 'sonar', 'wheel', '', 'stop', 'off'].forEach((name, k) =>
    key('Coachwork', stack, (k - 2.5) * 0.0285, -0.2665, 0.0262, 0.0305, {
      to: 0.005,
      name,
      size: name === 'off' ? 0.0075 : 0.0155,
      lamp: true,
    }),
  )
  plate(at('Plastic'), stack, rect(0, -0.305, 0.17, 0.0275, 0.003), {
    to: 0.0016,
    edge: 0.0008,
    steps: 1,
  })
  for (const u of [-0.069, -0.043])
    key('Coachwork', stack, u, -0.305, 0.0235, 0.024, { to: 0.0046, name: 'seat', size: 0.0155 })
  tag('Coachwork', stack, 'hdmi', -0.012, -0.2975, 0.006, 0.0018)
  tag('Coachwork', stack, 'usb', 0.0165, -0.2975, 0.0085, 0.0018)
  for (const [u, wide] of [
    [-0.012, 0.0155],
    [0.0095, 0.0125],
    [0.0255, 0.0125],
  ]) {
    plate(at('Shade'), stack, rect(u, -0.3085, wide, 0.0062, 0.001), { to: 0.0019 })
    plate(at('Satin'), stack, rect(u, -0.3085, wide + 0.0016, 0.0078, 0.0016), {
      to: 0.0024,
      holes: [rect(u, -0.3085, wide, 0.0062, 0.001)],
    })
  }
  lathe(
    at('Silver'),
    stack,
    [
      [0.0128, 0.001],
      [0.0128, 0.0045],
      [0.0115, 0.0058],
      [0.0102, 0.005],
    ],
    { at: [0.062, -0.305] },
  )
  lathe(
    at('Plastic'),
    stack,
    [
      [0.0104, 0.003],
      [0.0104, 0.0066],
      [0.009, 0.008],
      [0, 0.008],
    ],
    { at: [0.062, -0.305] },
  )
  tag('Coachwork', stack, 'volt', 0.062, -0.305, 0.0055, 0.0083)
}
// A soft roll across the car: [y, z] from front to back, rounded off at both ends.
function hull(part, rows, wide) {
  const across = 24,
    ids = rows.map(([y, z], k) =>
      Array.from({ length: across + 1 }, (_, j) => {
        const t = (j / across) * 2 - 1,
          down = Math.max(0, Math.abs(t) - 0.88) / 0.12,
          [by, bz] = rows[Math.max(0, k - 1)],
          [ny, nz] = rows[Math.min(rows.length - 1, k + 1)],
          long = Math.hypot(ny - by, nz - bz)
        return part.point(
          [t * wide(k), y - 0.016 * down * down, z + 0.008 * down * down],
          [Math.sign(t) * down * 0.8, (nz - bz) / long, -(ny - by) / long],
          [0, 0],
        )
      }),
    )
  for (let k = 1; k < ids.length; k++)
    for (let j = 1; j <= across; j++) {
      const [a, b, c, d] = [ids[k - 1][j - 1], ids[k - 1][j], ids[k][j], ids[k][j - 1]]
      face(part, a, b, c)
      face(part, a, c, d)
    }
}

// The console. Its front part rises to the frame, then it lies level, the armrest stands at its end.
const RISE = 0.052,
  gate = board([0, 0.8985, 0.735], [-1, 0, 0], [0, Math.sin(RISE), Math.cos(RISE)]),
  LEVEL = 0.8905,
  level = board([0, LEVEL, 0], [-1, 0, 0], [0, 0, 1]),
  CUPS = [
    [0.04, 0.4625],
    [0.04, 0.3915],
  ]
export const LEVER = [0, 0.79, 0.752],
  HANDBRAKE = [0.062, 0.884, 0.395]
function console({ on, key, tag }) {
  const at = (m) => on('Coachwork', m),
    long = [-0.151, 0.158]
  // Below the silver plate, with a seam along both sides.
  plate(at('Dash'), gate, rect(0, (long[0] + long[1]) / 2, 0.229, long[1] - long[0], 0.011), {
    from: -0.09,
    to: 0,
    edge: 0.008,
    steps: 4,
  })
  for (const x of [1, -1])
    for (const down of [0.017, 0.022])
      seam(
        at('Thread'),
        [gate(x * 0.1146, long[0] + 0.006, -down), gate(x * 0.1146, long[1] - 0.05, -down)],
        [-x, 0, 0],
      )
  const plateau = round(
    [
      [-0.1, -0.146],
      [0.1, -0.146],
      [0.0955, 0.14],
      [-0.0955, 0.14],
    ],
    0.006,
  )
  // The way the lever goes: ahead for P, then in steps back to D.
  const WAY = round(
    [
      [-0.006, 0.05],
      [0.012, 0.05],
      [0.012, 0.024],
      [0.02, 0.024],
      [0.02, 0.004],
      [0.012, 0.004],
      [0.012, -0.018],
      [0.004, -0.018],
      [0.004, -0.048],
      [-0.014, -0.048],
      [-0.014, -0.002],
      [-0.006, -0.002],
    ],
    0.0022,
  )
  const face = rect(0.0, 0.0, 0.118, 0.142, 0.005)
  plate(at('Brushed'), gate, plateau, { to: 0.0022, edge: 0.001, steps: 2, holes: [face] })
  for (const x of [1, -1])
    hose(
      at('Satin'),
      [
        [x * 0.099, -0.143],
        [x * 0.0975, -0.03],
        [x * 0.0955, 0.12],
      ].map(([u, v]) => gate(u, v, 0.0015)),
      0.0026,
      { side: gate.u, wide: 1.5, many: 8 },
    )
  hose(at('Satin'), [gate(-0.1, -0.1435, 0.0012), gate(0.1, -0.1435, 0.0012)], 0.0018, { side: gate.v })
  plate(at('Gloss'), gate, rect(0, 0, 0.1185, 0.1425, 0.005), {
    from: -0.01,
    to: 0.0026,
    edge: 0.0006,
    steps: 1,
    holes: [WAY],
  })
  plate(at('Silver'), gate, rect(0, 0, 0.1215, 0.1455, 0.0062), {
    to: 0.0042,
    edge: 0.0009,
    steps: 2,
    holes: [rect(0, 0, 0.1168, 0.1408, 0.0045)],
  })
  plate(at('Silver'), gate, grow(WAY, 0.0013), {
    from: 0.002,
    to: 0.0036,
    edge: 0.0004,
    steps: 1,
    holes: [WAY],
  })
  plate(at('Shade'), gate, rect(0, 0, 0.06, 0.12), { from: -0.034, to: -0.028 })
  // The letters stand on the side of the driver.
  for (const [name, v] of [
    ['p', 0.04],
    ['r', 0.014],
    ['n', -0.008],
    ['d', -0.032],
  ])
    tag('Coachwork', gate, name, -0.036, v, 0.0125, 0.003)
  tag('Coachwork', gate, 'plus', 0.0345, -0.022, 0.0105, 0.003)
  tag('Coachwork', gate, 'minus', 0.0345, -0.042, 0.0105, 0.003)

  // The lever itself turns about a place below the console.
  const own = (m) => on('Shifter', m),
    stick = board(LEVER, [-1, 0, 0], [0, 0, 1])
  hose(own('Silver'), [stick(0, 0, 0.165), stick(0, -0.004, 0.245)], 0.0052, { side: [1, 0, 0] })
  const neck = board(stick(0, -0.004, 0.23), [-1, 0, 0], [0, 0.08, 1])
  lathe(
    own('Satin'),
    neck,
    [
      [0.0085, 0],
      [0.0125, 0.003],
      [0.0165, 0.036],
      [0.0155, 0.038],
    ],
    { many: 24 },
  )
  knob(own('Leather'), neck)
  seam(
    own('Thread'),
    curve([
      neck(0, -0.0165, 0.044),
      neck(0, -0.0225, 0.068),
      neck(0, -0.026, 0.09),
      neck(0, -0.0225, 0.106),
    ]),
    neck.v.map((v) => -v),
    { long: 0.004, gap: 0.003 },
  )

  // Behind it all lies level: the switch for the driven wheels, two keys, two cups.
  plate(at('Dash'), level, rect(0, 0.463, 0.229, 0.246, 0.009), {
    from: -0.08,
    to: 0,
    edge: 0.006,
    holes: CUPS.map(([u, v]) => circle(u, v, 0.0312, 36)),
  })
  const DRIVEN = [0.032, 0.5375]
  lathe(
    at('Plastic'),
    level,
    [
      [0.0305, 0],
      [0.0305, 0.002],
      [0.0285, 0.003],
      [0.026, 0.003],
    ],
    { at: DRIVEN, many: 40 },
  )
  lathe(
    at('Satin'),
    level,
    [
      [0.0265, 0.002],
      [0.0262, 0.011],
      [0.0238, 0.0145],
      [0.0222, 0.0145],
    ],
    { at: DRIVEN, many: 40 },
  )
  lathe(
    at('Gloss'),
    level,
    [
      [0.0222, 0.012],
      [0.0226, 0.0215],
      [0.0212, 0.0238],
      [0.0198, 0.0238],
    ],
    { at: DRIVEN, many: 40 },
  )
  lathe(
    at('Satin'),
    level,
    [
      [0.0198, 0.0236],
      [0.0198, 0.0243],
      [0.019, 0.0243],
      [0.019, 0.0236],
    ],
    { at: DRIVEN, many: 40 },
  )
  lathe(
    at('Gloss'),
    level,
    [
      [0.0191, 0.0237],
      [0, 0.0237],
    ],
    { at: DRIVEN, many: 40 },
  )
  tag('Coachwork', level, 'driven', ...DRIVEN, 0.037, 0.0241)
  for (const [u, name] of [
    [-0.022, 'descent'],
    [-0.022, 'rough'],
  ])
    key('Coachwork', level, u, name === 'rough' ? 0.522 : 0.5495, 0.034, 0.0245, {
      to: 0.0026,
      name,
      size: 0.0165,
    })
  for (const [u, v] of CUPS) {
    lathe(
      at('Satin'),
      level,
      [
        [0.0349, 0],
        [0.0349, 0.002],
        [0.0335, 0.0032],
        [0.0316, 0.0032],
        [0.031, 0.0005],
      ],
      { at: [u, v], many: 40 },
    )
    lathe(
      at('Shade'),
      level,
      [
        [0.0311, 0.001],
        [0.029, -0.055],
        [0, -0.056],
      ],
      { at: [u, v], many: 32 },
    )
  }

  // The handbrake lies beside the driver, in a boot of leather.
  plate(at('Plastic'), level, rect(-HANDBRAKE[0], 0.437, 0.04, 0.136, 0.012), {
    to: 0.0022,
    edge: 0.001,
    steps: 2,
  })
  const pull = (m) => on('Handbrake', m),
    arm = board(HANDBRAKE, [-1, 0, 0], [0, 0.17, 1])
  plate(pull('Leather'), arm, rect(0, 0.028, 0.03, 0.06, 0.01), {
    from: -0.006,
    to: 0.013,
    edge: 0.008,
  })
  hose(
    pull('Leather'),
    [0.03, 0.045, 0.07, 0.1, 0.13, 0.148, 0.156].map((v) => arm(0, v, 0.008 + 0.05 * v)),
    (t) => [0.0135, 0.0145, 0.015, 0.0152, 0.0146, 0.0132, 0.0108][Math.round(t * 6)],
    { side: [1, 0, 0], many: 16 },
  )
  hose(
    pull('Silver'),
    [arm(0, 0.155, 0.0158), arm(0, 0.168, 0.0164), arm(0, 0.17, 0.0165)],
    (t) => (t > 0.9 ? 0.0056 : 0.0068),
    { side: [1, 0, 0], many: 16 },
  )
  seam(pull('Thread'), [arm(0, 0.05, 0.0251), arm(0, 0.1, 0.0281), arm(0, 0.146, 0.0287)], arm.w, {
    long: 0.004,
    gap: 0.003,
  })

  // The armrest: a box with a padded lid.
  const middle = 0.245
  plate(at('Dash'), level, rect(0, middle, 0.221, 0.203, 0.012), {
    from: -0.15,
    to: 0.034,
    edge: 0.004,
  })
  plate(at('Plastic'), level, rect(0, middle, 0.213, 0.196, 0.012), { from: 0.03, to: 0.038 })
  plate(at('Leather'), level, rect(0, middle, 0.219, 0.208, 0.022), {
    from: 0.0375,
    to: 0.066,
    edge: 0.014,
    steps: 6,
  })
  const line = rect(0, middle, 0.181, 0.17, 0.018)
  seam(
    at('Thread'),
    [...line, line[0]].map(([u, v]) => level(u, v, 0.0662)),
    [0, 1, 0],
  )
  plate(
    at('Plastic'),
    board([0, LEVEL + 0.043, middle + 0.1035], [1, 0, 0], [0, 1, 0]),
    rect(0, 0, 0.042, 0.012, 0.004),
    { to: 0.004, edge: 0.002, steps: 2 },
  )
  // For those behind: two small vents and a socket in its back.
  const rear = board([0, 0.852, middle - 0.102], [-1, 0, 0], [0, 1, 0])
  plate(at('Plastic'), rear, rect(0, 0, 0.17, 0.066, 0.008), { to: 0.004, edge: 0.0015, steps: 2 })
  plate(at('Satin'), rear, rect(0, 0, 0.158, 0.056, 0.006), {
    from: 0.003,
    to: 0.005,
    holes: [rect(0, 0, 0.155, 0.053, 0.005)],
  })
  for (const u of [-0.046, 0.046]) {
    plate(at('Shade'), rear, rect(u, 0.004, 0.054, 0.034, 0.004), { to: 0.0044 })
    for (let k = -2; k <= 2; k++)
      plate(at('Plastic'), rear, rect(u, 0.004 + k * 0.0068, 0.053, 0.0022), {
        to: 0.0068,
        edge: 0.0006,
        steps: 1,
      })
  }
  tag('Coachwork', rear, 'usb', 0, 0.012, 0.0085, 0.0042)
  plate(at('Shade'), rear, rect(0, -0.002, 0.0125, 0.0062, 0.001), { to: 0.0043 })
}
// The grip of the lever: round below, wide and bent over the hand above.
function knob(part, place) {
  const LINE = [
      // height, half its width, half its depth, how far ahead its middle lies
      [0.036, 0.0165, 0.0165, 0],
      [0.045, 0.0178, 0.0185, -0.001],
      [0.06, 0.0205, 0.0215, -0.002],
      [0.076, 0.0235, 0.0245, -0.0025],
      [0.09, 0.0252, 0.0262, -0.0015],
      [0.1, 0.0246, 0.0256, 0],
      [0.108, 0.0216, 0.0226, 0.001],
      [0.1135, 0.0158, 0.0168, 0.0015],
      [0.116, 0.0075, 0.008, 0.002],
      [0.1163, 0, 0, 0.002],
    ],
    many = 28,
    rows = LINE.map(([w, a, b, ahead], k) => {
      const [low, high] = [LINE[Math.max(0, k - 1)], LINE[Math.min(LINE.length - 1, k + 1)]],
        up = Math.atan2(low[1] - high[1], high[0] - low[0])
      return Array.from({ length: many }, (_, j) => {
        const t = (j / many) * 2 * Math.PI,
          [c, s] = [Math.cos(t), Math.sin(t)],
          n = [c * Math.cos(up), s * Math.cos(up), Math.sin(up)]
        return part.point(
          place(a * c, ahead + b * s, w),
          [0, 1, 2].map((q) => place.u[q] * n[0] + place.v[q] * n[1] + place.w[q] * n[2]),
          [0, 0],
        )
      })
    })
  for (let k = 1; k < rows.length; k++)
    for (let j = 0; j < many; j++) {
      const n = (j + 1) % many
      face(part, rows[k - 1][j], rows[k - 1][n], rows[k][n])
      face(part, rows[k - 1][j], rows[k][n], rows[k][j])
    }
}
export function middle(kit) {
  front(kit)
  console(kit)
}
