// The cabin of the L200. The given car has seats, a steering wheel, smooth walls and a bare dashboard. This
// adds what the real one of 2019 has there, drawn after photos of it: see l200-konsol.mjs for the
// middle, l200-direksiyon.mjs for the steering wheel and l200-kapi.mjs for the doors. Here are the rest of the
// dashboard, the covers of the seats, belts, pedals, mats and the ceiling. All places are those of the
// given file, in metres.
import { PLACES, SHEET } from '../src/l200-yazi.ts'
import { unit, sub } from './araba-kes.mjs'
import { face, sheet } from './araba-sac.mjs'
import { steering } from './l200-direksiyon.mjs'
import { linings } from './l200-kapi.mjs'
import { middle } from './l200-konsol.mjs'
import {
  Skin,
  board,
  curve,
  dense,
  hose,
  lathe,
  mirror,
  picture,
  plate,
  rect,
  round,
  seam,
  smooth,
  steps,
} from './l200-sekil.mjs'

// What the parts need to draw: `on` gives the growing part of a home in a material.
function tools(found) {
  const on = (home, material) => {
      if (!found.has(home)) found.set(home, new Map())
      const all = found.get(home)
      if (!all.has(material))
        all.set(material, { p: [], n: [], t: material === 'Labels' ? [] : undefined, i: [] })
      const part = all.get(material)
      part.point ??= (p, n, t) => {
        part.p.push(...p)
        part.n.push(...n)
        if (part.t) part.t.push(...t)
        return part.p.length / 3 - 1
      }
      return part
    },
    // A sign, `high` metres tall, its middle at u and v.
    tag = (home, place, name, u, v, high, w = 0.0004) => {
      const [x, y, wide, tall] = PLACES[name],
        [W, H] = SHEET
      picture(
        on(home, 'Labels'),
        place,
        rect(u, v, (high * wide) / tall, high),
        [x / W, y / H, (x + wide) / W, (y + tall) / H],
        w,
      )
    },
    // A key with a sign on it, or a small lamp too.
    key = (home, place, u, v, wide, high, { from = 0, to, edge = 0.0009, name, size, lamp }) => {
      plate(on(home, 'Plastic'), place, rect(u, v, wide, high, Math.max(0.0018, edge * 1.2), 0.8), {
        from,
        to,
        edge,
        steps: 2,
      })
      if (name) tag(home, place, name, u, v - (lamp ? 0.003 : 0), size, to + 0.0003)
      if (lamp)
        plate(on(home, 'Satin'), place, rect(u, v + high * 0.34, 0.006, 0.0013), {
          from: to - 0.001,
          to: to + 0.0002,
        })
    },
    // Slats in an opening, with a little wheel between them.
    vent = (home, place, loop, { many = 6, deep = 0.034, tilt = 0.32 } = {}) => {
      const [us, vs] = [0, 1].map((c) => loop.map((q) => q[c])),
        [low, high] = [Math.min(...vs), Math.max(...vs)],
        across = (v) => {
          const cuts = loop.flatMap((a, k) => {
            const b = loop[(k + 1) % loop.length]
            return a[1] > v !== b[1] > v ? [a[0] + ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1])] : []
          })
          return [Math.min(...cuts), Math.max(...cuts)]
        },
        centre = (Math.min(...us) + Math.max(...us)) / 2
      plate(on(home, 'Shade'), place, loop, { from: -deep - 0.002, to: -deep })
      for (let k = 0; k < many; k++) {
        const v = low + ((k + 0.5) / many) * (high - low),
          [a, b] = across(v),
          slat = board(
            place((a + b) / 2, v, -0.0105),
            place.u,
            [0, 1, 2].map((c) => place.w[c] * Math.cos(tilt) + place.v[c] * Math.sin(tilt)),
          )
        plate(on(home, 'Plastic'), slat, rect(0, 0, b - a + 0.001, 0.0185), {
          from: -0.0009,
          to: 0.0009,
          edge: 0.0005,
          steps: 1,
        })
      }
      for (const q of [-0.3, 0, 0.3]) {
        const u = centre + q * (Math.max(...us) - Math.min(...us)),
          vane = board(place(u, (low + high) / 2, -0.027), place.w, place.v)
        plate(on(home, 'Plastic'), vane, rect(0, 0, 0.012, (high - low) * 0.92), {
          from: -0.0006,
          to: 0.0006,
        })
      }
      const grip = low + ((Math.floor(many / 2) + 0.5) / many) * (high - low)
      plate(on(home, 'Satin'), place, rect(centre, grip, 0.0125, 0.0062, 0.0014), {
        from: -0.012,
        to: 0.0008,
        edge: 0.0012,
        steps: 2,
      })
    }
  return { on, tag, key, vent }
}

// The rest of the dashboard: `skin` is its front as seen from the seats.
function dashboard({ on, key, tag, vent }, skin, rings) {
  const at = (m) => on('Coachwork', m),
    // The board on its face, which leans like this.
    LEAN = 0.29,
    panel = (x, y, out = 0) => {
      const z = skin.at(Math.sign(x) * Math.min(0.7, Math.abs(x)), y)
      return board([x, y, z - out], [-1, 0, 0], [0, Math.cos(LEAN), Math.sin(LEAN)])
    }
  for (const side of [1, -1]) {
    // The vents at both ends stand in a silver bow.
    const own = panel(side * 0.663, 1.108, 0.001),
      turned = (loop) => (side > 0 ? mirror(loop) : loop),
      shell = round(
        turned([
          [-0.073, 0.039],
          [0.07, 0.033],
          [0.071, -0.03],
          [0.045, -0.043],
          [-0.066, -0.037],
        ]),
        0.009,
      ),
      hole = round(
        turned([
          [-0.0645, 0.0275],
          [0.0575, 0.0225],
          [0.0585, -0.0215],
          [0.04, -0.0305],
          [-0.0575, -0.0265],
        ]),
        0.005,
      )
    plate(at('Dash'), own, shell, { from: -0.05, to: 0.009, edge: 0.003, holes: [hole] })
    plate(
      at('Satin'),
      own,
      round(
        turned([
          [-0.0705, 0.0335],
          [0.064, 0.0285],
          [0.065, -0.0255],
          [0.043, -0.0365],
          [-0.0635, -0.032],
        ]),
        0.007,
      ),
      { from: 0.006, to: 0.0115, edge: 0.0018, steps: 2, holes: [hole] },
    )
    vent('Coachwork', own, hole, { many: 5 })
    // Warm air for the window of the door.
    const top = board([side * 0.668, 1.2235, 1.115], [-1, 0, 0], [0, 0.27, 1])
    plate(at('Shade'), top, rect(0, 0, 0.1, 0.017, 0.004), { from: -0.004, to: 0.0012 })
    plate(at('Plastic'), top, rect(0, 0, 0.108, 0.025, 0.006), {
      from: -0.01,
      to: 0.0024,
      edge: 0.001,
      steps: 2,
      holes: [rect(0, 0, 0.1, 0.017, 0.004)],
    })
    for (let k = -2; k <= 2; k++)
      plate(at('Plastic'), top, rect(0, k * 0.0034, 0.1, 0.0011), { from: -0.002, to: 0.0021 })

    // Below its edge the given dashboard is open. The panel before the knees closes it.
    const LINE = [
        [1.0085, 0.957],
        [0.996, 0.9535],
        [0.975, 0.957],
        [0.94, 0.97],
        [0.895, 0.987],
        [0.855, 1.003],
        [0.828, 1.018],
        [0.813, 1.036],
        [0.806, 1.06],
        [0.803, 1.1],
        [0.803, 1.22],
      ],
      line = curve(LINE, 3),
      xs = [0.114, 0.13, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.728, 0.738, 0.742],
      back = (x) => (x > 0.72 ? 0.02 * ((x - 0.72) / 0.022) ** 2 : 0)
    sheet(
      at('Dash'),
      line.map(([y, z]) => xs.map((x) => [side * x, y, Math.min(1.24, z + back(x))])),
      ([, , z]) => [0, z > 1.03 ? -1 : 0, -1],
    )
    // Whoever opens the door sees its end.
    const end = xs.at(-1)
    sheet(
      at('Dash'),
      line.map(([y, z]) => [z + back(end), 1.24].map((z) => [side * end, y, Math.min(1.24, z)])),
      () => [side, 0, 0],
    )
    // A seam along the soft upper half.
    seam(
      at('Thread'),
      steps(
        [
          [side * 0.19, 1.151],
          [side * 0.72, 1.151],
        ],
        0.02,
      )
        .filter(([x]) => side < 0 || x > 0.53)
        .map(([x, y]) => [x, y, skin.at(x, y) - 0.0006]),
      [0, 0.75, -0.66],
    )
  }
  // The lid before the passenger follows the panel, with a dark gap around it.
  const LOW = 0.836,
    bowl = Object.assign(
      (u, v, w = 0) => {
        const y = LOW + v,
          z = 0.957 + (1.003 - 0.957) * smooth(0.99, 0.84, y) + 0.004 * smooth(0.87, 0.836, y)
        return [-u, y, z - 0.0035 - w]
      },
      board([0, 0, 0], [-1, 0, 0], [0, 1, -0.2]),
    ),
    lid = dense(
      round(
        [
          [0.2, 0.01],
          [0.69, 0.01],
          [0.7, 0.139],
          [0.195, 0.139],
        ],
        0.014,
      ),
      0.03,
    )
  plate(
    at('Shade'),
    bowl,
    dense(
      round(
        [
          [0.196, 0.006],
          [0.694, 0.006],
          [0.704, 0.143],
          [0.191, 0.143],
        ],
        0.016,
      ),
      0.03,
    ),
    { from: -0.01, to: 0.0008, bend: 2 },
  )
  plate(at('Dash'), bowl, lid, { from: -0.004, to: 0.0055, edge: 0.0045, bend: 3 })
  plate(
    at('Plastic'),
    bowl,
    round(
      [
        [0.395, 0.103],
        [0.5, 0.103],
        [0.505, 0.127],
        [0.39, 0.127],
      ],
      0.008,
    ),
    {
      from: 0.003,
      to: 0.0085,
      edge: 0.0022,
      holes: [rect(0.447, 0.115, 0.088, 0.0135, 0.005)],
      steps: 2,
    },
  )
  plate(at('Satin'), bowl, rect(0.447, 0.1175, 0.084, 0.0075, 0.003), {
    from: 0.003,
    to: 0.0068,
    edge: 0.0015,
    steps: 2,
  })
  const word = panel(-0.46, 1.098, 0)
  tag('Coachwork', word, 'srs', 0, 0, 0.0125, 0.0012)

  // Left of the steering wheel: the mirrors, and keys for lamps and lane below them.
  const keys = panel(0.605, 1.031, 0)
  plate(at('Plastic'), keys, rect(0, 0, 0.128, 0.04, 0.006), {
    from: -0.02,
    to: 0.0035,
    edge: 0.0015,
    steps: 2,
  })
  plate(at('Gloss'), keys, rect(-0.041, 0, 0.034, 0.034, 0.004), { to: 0.0048, edge: 0.0008, steps: 1 })
  lathe(
    at('Plastic'),
    keys,
    [
      [0.0108, 0.004],
      [0.0104, 0.0078],
      [0.009, 0.0086],
      [0, 0.0078],
    ],
    { at: [-0.041, -0.003] },
  )
  tag('Coachwork', keys, 'mirror', -0.041, 0.0115, 0.0085, 0.0052)
  ;['lane', 'beam', 'sonar'].forEach((name, k) =>
    key('Coachwork', keys, -0.008 + k * 0.0258, 0, 0.0235, 0.0315, {
      from: 0.002,
      to: 0.0068,
      name,
      size: 0.016,
      lamp: true,
    }),
  )
  // The button that starts the engine, beside the column.
  const start = panel(0.203, 1.03, 0)
  lathe(
    at('Silver'),
    start,
    [
      [0.0215, -0.01],
      [0.0215, 0.0055],
      [0.0195, 0.0075],
      [0.0172, 0.0066],
    ],
    { many: 36 },
  )
  lathe(
    at('Plastic'),
    start,
    [
      [0.0174, 0.002],
      [0.0172, 0.0074],
      [0.0158, 0.0082],
      [0, 0.0076],
    ],
    { many: 32 },
  )
  tag('Coachwork', start, 'start', 0, 0, 0.0205, 0.0086)

  // Bright rings around both dials, on the face that src/l200-ekran.ts draws.
  for (const [x, y, z, r] of rings) {
    const ring = board([x, y, z], [-1, 0, 0], [0, 0.9184, 0.3955])
    lathe(
      at('Silver'),
      ring,
      [
        [r - 0.0006, 0],
        [r - 0.0002, 0.0026],
        [r + 0.0012, 0.0042],
        [r + 0.0028, 0.003],
        [r + 0.0036, 0],
      ],
      { many: 64 },
    )
  }
}

// Seats: piping and stitches over the joints of the given cushions, all projected onto their skin. Lines
// along the cushion stand at `aside`, pairs across it at `rows`.
export const SEATS = [
  { on: 'cushions', lie: true, aside: [0.228, 0.51], ends: [0.245, 0.66], rows: [0.345, 0.455, 0.565] },
  { on: 'backs', aside: [0.228, 0.51], ends: [0.84, 1.3], rows: [0.9, 1, 1.1, 1.2] },
  {
    on: 'rear cushions',
    lie: true,
    aside: [0.232, 0.526],
    ends: [-0.485, -0.19],
    rows: [-0.3, -0.385],
  },
  { on: 'rear backs', aside: [0.19, 0.5635], ends: [0.79, 1.07], rows: [0.875, 0.975] },
  { on: 'rear tops', aside: [0.1935, 0.557], ends: [1.105, 1.31], rows: [1.2] },
]
function seats({ on }, skins) {
  const at = (m) => on('Coachwork', m)
  for (const side of [1, -1]) {
    for (const { on: name, lie, aside, ends, rows } of SEATS) {
      // `to` is the way along the cushion, `out` how far above it.
      const spot = (x, to, out = 0) => {
          const own = skins[name].at(side * x, to)
          if (own === undefined) return
          return lie ? [side * x, own + out, to] : [side * x, to, own + out]
        },
        line = (from, to, many, of) =>
          Array.from({ length: many + 1 }, (_, k) => of(from + ((to - from) * k) / many)).filter(
            Boolean,
          ),
        up = lie ? [0, 1, 0] : [0, 0.3, 0.95],
        inner = Math.sign(aside[1] - aside[0]) * 0.0085
      aside.forEach((x, k) => {
        const joint = line(...ends, 32, (to) => spot(x, to))
        if (joint.length > 2) hose(at('Leather'), joint, 0.0021, { many: 6, side: [1, 0, 0] })
        for (const off of [-inner, inner])
          seam(
            at('Thread'),
            line(...ends, 32, (to) => spot(x + off * (k ? 1 : -1), to, 0.0006)),
            up,
          )
      })
      for (const to of rows)
        for (const off of [-0.0042, 0.0042])
          seam(
            at('Thread'),
            line(aside[0] + 0.012, aside[1] - 0.012, 20, (x) => spot(x, to + off, 0.0006)),
            up,
          )
    }
    // A pocket for maps on the back of the front seats.
    const pocket = board([side * 0.37, 0.875, 0.115], [-1, 0, 0], [0, 1, -0.43])
    plate(at('Leather'), pocket, rect(0, 0, 0.285, 0.235, 0.03), {
      from: -0.03,
      to: 0.006,
      edge: 0.0055,
      steps: 4,
    })
    hose(
      at('Plastic'),
      [pocket(-0.126, 0.113, 0.0045), pocket(0, 0.109, 0.0085), pocket(0.126, 0.113, 0.0045)],
      0.0046,
      {
        side: pocket.w,
        many: 10,
      },
    )
    seam(
      at('Thread'),
      [
        [-0.1345, 0.085],
        [-0.1345, -0.095],
        [-0.116, -0.109],
        [0.116, -0.109],
        [0.1345, -0.095],
        [0.1345, 0.085],
      ].map(([u, v]) => pocket(u, v, 0.0062)),
      pocket.w,
    )
    // Levers at the outer side of each seat.
    const lever = board([side * 0.632, 0.752, 0.43], [0, 0, -side], [0, 1, 0])
    plate(at('Plastic'), lever, rect(0, 0, 0.3, 0.062, 0.022), { from: -0.02, to: 0.006, edge: 0.004 })
    plate(at('Gloss'), lever, rect(side * 0.03, 0.004, 0.11, 0.017, 0.008), { to: 0.016, edge: 0.005 })
    plate(at('Gloss'), lever, rect(-side * 0.085, 0.008, 0.02, 0.048, 0.009), {
      to: 0.015,
      edge: 0.005,
    })
    // The buckle of the belt beside the console, and the belt itself on the pillar.
    const clasp = board([side * 0.1255, 0.9, 0.235], [0, 0, 1], [0, 1, -0.16])
    hose(
      at('Shade'),
      [
        [side * 0.126, 0.78, 0.25],
        [side * 0.126, 0.875, 0.239],
      ],
      0.006,
      { side: [0, 0, 1], wide: 1.9 },
    )
    plate(at('Plastic'), clasp, rect(0, 0.004, 0.03, 0.05, 0.005), {
      from: -0.009,
      to: 0.009,
      edge: 0.003,
    })
    plate(
      at('Buckle'),
      board(
        clasp(0, 0.029, 0),
        clasp.u,
        clasp.w.map((v) => -v),
      ),
      rect(0, 0, 0.021, 0.0125, 0.003),
      { from: -0.004, to: 0.0022, edge: 0.001, steps: 2 },
    )
    const wall = (y) => (skins.wall.at(y, 0.13) ?? 0.63) - 0.004
    belt(
      at('Belt'),
      curve(
        [1.5, 1.4, 1.3, 1.2, 1.1, 1, 0.9, 0.8, 0.7].map((y) => [side * (wall(y) - 0.009), y, 0.118]),
        3,
      ),
      0.0235,
    )
    const ring = board([side * (wall(1.515) - 0.006), 1.515, 0.118], [0, 0, side], [-side * 0.33, 1, 0])
    plate(at('Plastic'), ring, rect(0, 0.004, 0.066, 0.05, 0.014), {
      from: -0.012,
      to: 0.006,
      edge: 0.004,
    })
    plate(at('Shade'), ring, rect(0, -0.008, 0.05, 0.0075, 0.003), { to: 0.0064 })
    const reel = board([side * (wall(0.72) - 0.008), 0.72, 0.118], [0, 0, side], [0, 1, 0])
    plate(at('Plastic'), reel, rect(0, 0, 0.07, 0.03, 0.006), { from: -0.01, to: 0.016, edge: 0.004 })
  }
}
// A band of `half` its width to both sides, along the car.
function belt(part, line, half) {
  const ids = line.map(([x, y, z], k) => {
    const way = unit(sub(line[Math.min(k + 1, line.length - 1)], line[Math.max(0, k - 1)])),
      n = [way[1], -way[0], 0].map((v) => -v * Math.sign(x) * Math.sign(way[1]))
    return [-1, 1].map((s) => part.point([x, y, z + s * half], n, [0, 0]))
  })
  for (let k = 1; k < ids.length; k++) {
    face(part, ids[k - 1][0], ids[k - 1][1], ids[k][1])
    face(part, ids[k - 1][0], ids[k][1], ids[k][0])
  }
}

// Pedals, mats and the sills.
function floor({ on, tag }) {
  const at = (m) => on('Coachwork', m)
  for (const [x, wide, y, z, high, lean] of [
    [0.345, 0.072, 0.75, 1.085, 0.062, 0.75],
    [0.215, 0.05, 0.715, 1.1, 0.135, 0.62],
  ]) {
    const pad = board([x, y, z], [-1, 0, 0], [0, Math.cos(lean), Math.sin(lean)])
    plate(at('Brushed'), pad, rect(0, 0, wide, high, 0.008), {
      from: -0.006,
      to: 0,
      edge: 0.002,
      steps: 2,
    })
    for (let k = -2; k <= 2; k++)
      plate(at('Tyre'), pad, rect(0, (k * high) / 5.4, wide * 0.8, high / 11, 0.002, 0.8), {
        from: -0.001,
        to: 0.0035,
        edge: 0.0015,
        steps: 2,
      })
    hose(at('Shade'), [pad(0, 0, -0.005), [x, y + 0.03, z + 0.07], [x, y + 0.13, z + 0.12]], 0.007, {
      side: [1, 0, 0],
      wide: 1.5,
    })
  }
  // Where the left foot rests.
  const foot = board([0.565, 0.69, 1.115], [-1, 0, 0], [0, Math.cos(0.8), Math.sin(0.8)])
  plate(at('Plastic'), foot, rect(0, 0, 0.085, 0.2, 0.012), { from: -0.05, to: 0, edge: 0.004 })
  for (let k = -4; k <= 4; k++)
    plate(at('Tyre'), foot, rect(0, k * 0.02, 0.066, 0.009, 0.002, 0.8), {
      from: -0.001,
      to: 0.003,
      edge: 0.0015,
      steps: 1,
    })
  for (const side of [1, -1]) {
    for (const [loop, y] of [
      [
        [
          [0.14, 1.09],
          [0.66, 1.09],
          [0.68, 0.64],
          [0.15, 0.64],
        ],
        0.6135,
      ],
      [
        [
          [0.12, 0.06],
          [0.66, 0.06],
          [0.66, -0.4],
          [0.12, -0.4],
        ],
        0.6235,
      ],
    ]) {
      const mat = board([0, y, 0], [1, 0, 0], [0, 0, -1]),
        edge = round(
          loop.map(([x, z]) => [side * x, -z]),
          0.05,
          0.5,
        )
      plate(at('Belt'), mat, edge, { to: 0.007, edge: 0.003, steps: 2 })
      hose(
        at('Plastic'),
        [...edge, edge[0]].map(([u, v]) => mat(u, v, 0.0058)),
        0.004,
        { side: [0, 1, 0], many: 6, ends: false },
      )
    }
    // The carpet ends below a cover along the doors. Before the front seats it carries a plate of steel.
    for (const [z, long] of [
      [0.62, 0.86],
      [-0.33, 0.72],
    ]) {
      const sill = board([side * 0.783, 0.61, z], [0, 0, -side], [-side, 0, 0])
      plate(at('Plastic'), sill, rect(0, 0, long, 0.084, 0.012), {
        from: -0.004,
        to: 0.017,
        edge: 0.009,
      })
      for (const v of [-0.029, 0.029])
        plate(at('Plastic'), sill, rect(0, v, long - 0.05, 0.004, 0.0015, 0.8), {
          from: 0.01,
          to: 0.0185,
          edge: 0.0012,
          steps: 1,
        })
      if (z < 0) continue
      plate(at('Brushed'), sill, rect(0, 0, 0.44, 0.042, 0.005), {
        from: 0.01,
        to: 0.0188,
        edge: 0.0012,
        steps: 2,
      })
      tag('Coachwork', sill, 'name', 0, 0, 0.026, 0.0191)
    }
  }
}

// Visors, the lamps between them and the handles. `skin` is the ceiling, seen from below.
function roof({ on, tag }, skin) {
  const at = (m) => on('Coachwork', m),
    y = (x, z) => skin.at(x, z) ?? 1.7
  for (const side of [1, -1]) {
    const [front, back] = [0.655, 0.49],
      x = side * 0.345,
      tilt = Math.atan2(y(x, back) - y(x, front), front - back),
      visor = board(
        [x, (y(x, front) + y(x, back)) / 2 - 0.021, (front + back) / 2],
        [1, 0, 0],
        [0, -Math.sin(tilt), Math.cos(tilt)],
      ),
      half = (front - back) / 2
    plate(at('Lining'), visor, rect(0, 0, 0.42, half * 2, 0.022), {
      from: -0.011,
      to: 0.005,
      edge: 0.0075,
      steps: 4,
    })
    plate(at('Lining'), visor, rect(0, -0.01, 0.17, 0.092, 0.008), {
      to: 0.0072,
      edge: 0.0016,
      steps: 2,
    })
    plate(at('Plastic'), visor, rect(0, -0.049, 0.05, 0.007, 0.003), {
      to: 0.0088,
      edge: 0.0015,
      steps: 2,
    })
    hose(
      at('Lining'),
      [-0.205, 0.205].map((u) => visor(u, half - 0.004, -0.002)),
      0.0062,
      { side: [0, 1, 0], many: 12 },
    )
    plate(at('Plastic'), visor, rect(-side * 0.2, half - 0.006, 0.03, 0.02, 0.006), {
      to: 0.0095,
      edge: 0.003,
    })
  }
  // The lamps and the box for glasses.
  const z = 0.545,
    lean = Math.atan2(y(0, 0.48) - y(0, 0.61), 0.13),
    lamp = board([0, y(0, z) - 0.002, z], [1, 0, 0], [0, -Math.sin(lean), Math.cos(lean)])
  plate(at('Lining'), lamp, rect(0, 0, 0.17, 0.205, 0.026), {
    from: -0.02,
    to: 0.02,
    edge: 0.012,
    steps: 5,
  })
  plate(at('Lining'), lamp, rect(0, 0.045, 0.118, 0.078, 0.012), { to: 0.0225, edge: 0.003, steps: 2 })
  plate(at('Plastic'), lamp, rect(0, 0.071, 0.036, 0.009, 0.003), {
    to: 0.0245,
    edge: 0.0015,
    steps: 2,
  })
  for (const u of [-0.043, 0.043]) {
    plate(at('Plastic'), lamp, rect(u, -0.045, 0.062, 0.052, 0.01), {
      to: 0.0215,
      edge: 0.0012,
      steps: 2,
    })
    plate(at('Dome'), lamp, rect(u, -0.045, 0.053, 0.043, 0.008), { to: 0.0235, edge: 0.0025 })
  }
  for (const u of [-0.017, 0.017])
    plate(at('Plastic'), lamp, rect(u, -0.0865, 0.026, 0.0125, 0.003), {
      to: 0.0225,
      edge: 0.0012,
      steps: 2,
    })
  // A lamp for the rear seats.
  const rear = board([0, y(0, -0.3) + 0.001, -0.3], [1, 0, 0], [0, 0, 1])
  plate(at('Plastic'), rear, rect(0, 0, 0.15, 0.075, 0.014), { from: -0.004, to: 0.012, edge: 0.005 })
  plate(at('Dome'), rear, rect(0, 0, 0.118, 0.05, 0.01), { to: 0.0145, edge: 0.003 })
  // Handles over the doors, but not for the driver.
  for (const [side, mid] of [
    [-1, 0.33],
    [1, -0.36],
    [-1, -0.36],
  ]) {
    const x = side * (mid > 0 ? 0.553 : 0.583),
      top = mid > 0 ? 1.672 : 1.694,
      spot = (t, down) => [x - side * 0.3 * down, top - down, mid + t]
    hose(
      at('Lining'),
      curve(
        [
          spot(-0.1, 0.002),
          spot(-0.094, 0.026),
          spot(-0.075, 0.04),
          spot(0, 0.044),
          spot(0.075, 0.04),
          spot(0.094, 0.026),
          spot(0.1, 0.002),
        ],
        5,
      ),
      (t) => 0.0098 - 0.002 * Math.abs(2 * t - 1),
      { side: [1, 0, 0], many: 12 },
    )
    for (const t of [-0.1, 0.1]) {
      const foot = board(spot(t, 0.001), [0, 0, 1], [-0.8, side * 0.6, 0])
      plate(at('Lining'), foot, rect(0, 0, 0.034, 0.03, 0.008), {
        from: -0.008,
        to: 0.006,
        edge: 0.004,
      })
    }
  }
}

// `found`: every part of the car by home and material. `cabin`: the pieces of the given cabin by name, as
// lists of faces over `given`. `rings`: middle and radius of the two dials.
export function furnish(found, given, cabin, rings) {
  const kit = tools(found),
    // The skin of some pieces, or only where x is as `side` asks.
    skin = (name, axis, from, side = () => true) =>
      new Skin(
        given,
        cabin[name].flatMap(({ faces }) => faces.filter((f) => side(given.p[given.i[f] * 3]))),
        axis,
        from,
      )
  middle(kit)
  steering(kit)
  linings(kit, { F: skin('front doors', 0, -1), R: skin('rear doors', 0, -1) })
  dashboard(kit, skin('dash', 2, -1), rings)
  seats(kit, {
    cushions: skin('cushions', 1, 1),
    backs: skin('backs', 2, 1),
    'rear cushions': skin('rear cushions', 1, 1),
    'rear backs': skin('rear backs', 2, 1),
    'rear tops': skin('rear tops', 2, 1),
    wall: skin('walls', 0, -1, (x) => x > 0),
  })
  floor(kit)
  roof(kit, skin('walls', 1, -1))
}
