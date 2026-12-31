// The meadow around the garden walls: ground, wild grass, single spruces, rocks, the wooden fence
// and the forest behind it. Its shape and the places of all things stand in src/cevre.ts, the walk
// reads the same ones. Things are drawn on flat ground and then set down on the hill.
// Sizes are plan centimetres of the wide plot.
import {
  LAWN,
  MIDDLE,
  SKIRT,
  behind,
  inLawn,
  knot,
  knotHeight,
  land,
  rocks,
  spruces,
} from '../src/cevre.ts'
import { GROUND, OAK, SCALE, Shape, daylight, mix, paint, random } from './avlu-sekil.mjs'

const EDGE = 3900, // the ground ends this far behind the fence, hidden by the forest
  FOREST = [260, 2900], // where trees stand behind the fence
  GAP = 490, // from tree to tree
  NEEDLE = paint(62, 90, 56),
  TIP = paint(98, 126, 74),
  SHADE = paint(24, 40, 28),
  // Seen from afar the forest takes the colour of the hills in the picture of the horizon.
  FAR = paint(44, 66, 62),
  BARK = paint(74, 62, 52),
  ROCK = paint(150, 146, 138)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// Colour of the lawn along its four edges, so the meadow starts in the very same one.
function rim(nodes) {
  const { p, c } = nodes.find((n) => n.name.startsWith('Cephe')).parts.get('Çim'),
    sides = [
      [0, LAWN.x[0]],
      [0, LAWN.x[1]],
      [1, LAWN.y[0]],
      [1, LAWN.y[1]],
    ].map(([axis, line]) => {
      const row = new Map()
      for (let k = 0; k < p.length / 3; k++) {
        if (Math.abs(p[k * 3 + axis] - line) > 0.5 || Math.abs(p[k * 3 + 2] - GROUND) > 0.02) continue
        // The rim shares these points with its darker side faces. Take the top face.
        const at = Math.round(p[k * 3 + 1 - axis]),
          colour = [c[k * 4], c[k * 4 + 1], c[k * 4 + 2]]
        if (!(row.get(at)?.[1] >= colour[1])) row.set(at, colour)
      }
      return [...row].sort((a, b) => a[0] - b[0])
    })
  const along = (row, v) => {
    const k = row.findIndex(([at]) => at >= v)
    if (k <= 0) return (k ? row.at(-1) : row[0])[1]
    const [[a, from], [b, to]] = [row[k - 1], row[k]]
    return mix(from, to, (v - a) / (b - a))
  }
  return (x, y) => {
    const [px, py] = [clamp(x, ...LAWN.x), clamp(y, ...LAWN.y)]
    if (px === LAWN.x[0]) return along(sides[0], py)
    if (px === LAWN.x[1]) return along(sides[1], py)
    return along(sides[py === LAWN.y[0] ? 2 : 3], px)
  }
}
// Soft patches of drier and greener grass, from −1 to 1.
const patch = (x, y) =>
  0.5 * Math.sin(x / 730 + 1.3 * Math.sin(y / 940)) +
  0.3 * Math.sin(y / 420 + 2 * Math.sin(x / 610)) +
  0.2 * Math.sin((x + y) / 260)

function ground(s, edge) {
  const part = s.part('Çim'),
    ids = new Map()
  const colour = (x, y, i, j) => {
    const from = edge(x, y),
      d = Math.hypot(
        Math.max(LAWN.x[0] - x, 0, x - LAWN.x[1]),
        Math.max(LAWN.y[0] - y, 0, y - LAWN.y[1]),
      ),
      wild = Math.min(1, d / 900),
      e = behind(x, y),
      dry = patch(x, y)
    // Slopes toward the evening light are brighter.
    const [dx, dy] = [
        knotHeight(i + 1, j) - knotHeight(i - 1, j),
        knotHeight(i, j + 1) - knotHeight(i, j - 1),
      ],
      light = 1 + (0.9 * dx - 0.6 * dy) / 400
    let k = light * (1 - 0.1 * wild) * (1 + 0.1 * dry * wild)
    // Trees keep the ground around them dark, and the forest its whole floor.
    for (const { at, h } of spruces) {
      const r = Math.hypot(x - at[0], y - at[1])
      k *= 1 - 0.42 * Math.max(0, 1 - r / (h * 0.42))
    }
    k *= 1 - 0.72 * clamp((e + 250) / 900, 0, 1)
    const tint = [1 + 0.1 * dry * wild, 1, 1 - 0.14 * wild - 0.08 * dry * wild]
    return from.map((v, n) => clamp(Math.round(v * k * tint[n]), 0, 255))
  }
  const point = (i, j) => {
    const key = i + ',' + j
    if (!ids.has(key)) {
      ids.set(key, part.p.length / 3)
      const [x, y] = knot(i, j)
      part.p.push(x, y, knotHeight(i, j))
      part.t.push(x * SCALE.Çim, y * SCALE.Çim)
      part.c.push(...colour(x, y, i, j), 255)
    }
    return ids.get(key)
  }
  for (let j = -80; j < 120; j++)
    for (let i = -80; i < 120; i++) {
      const [x, y] = knot(i + 0.5, j + 0.5)
      if (inLawn(i, j) || behind(x, y) > EDGE) continue
      const [a, b, c, d] = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)]
      part.i.push(a, c, b, a, d, c)
    }
  // Lawn and meadow have different points on their common edge. A strip just below both closes the
  // hairlines between them.
  const [[x0, x1], [y0, y1]] = [LAWN.x, LAWN.y]
  for (const [a, b] of [
    [
      [x0 - 40, y0 - 40],
      [x1 + 40, y0 + 40],
    ],
    [
      [x0 - 40, y1 - 40],
      [x1 + 40, y1 + 40],
    ],
    [
      [x0 - 40, y0 - 40],
      [x0 + 40, y1 + 40],
    ],
    [
      [x1 - 40, y0 - 40],
      [x1 + 40, y1 + 40],
    ],
  ])
    s.face(
      'Çim',
      [
        [a[0], a[1], GROUND - 3],
        [b[0], a[1], GROUND - 3],
        [b[0], b[1], GROUND - 3],
        [a[0], b[1], GROUND - 3],
      ],
      ([x, y]) => [x * SCALE.Çim, y * SCALE.Çim],
      ([x, y]) => edge(x, y).map(Math.round),
    )
}

// Sets a thing down. Without a place every point follows the hill below it.
function settle(shape, out, at) {
  const lift = at && land(...at) - GROUND
  for (const [name, { p, t, c, i }] of shape.parts) {
    const part = out.part(name),
      from = part.p.length / 3
    for (let k = 0; k < p.length; k += 3)
      part.p.push(p[k], p[k + 1], p[k + 2] + (lift ?? land(p[k], p[k + 1]) - GROUND))
    for (const v of t) part.t.push(v)
    for (const v of c) part.c.push(v)
    for (const v of i) part.i.push(v + from)
  }
}
const put = (part, at, tint) => {
  part.p.push(...at)
  part.t.push(0, 0)
  part.c.push(...tint.map((v) => clamp(Math.round(v), 0, 255)), 255)
  return part.p.length / 3 - 1
}

// A spruce one walks up to: whorls of hanging branches around a dark core, with light tips.
function spruce(s, [x, y], h, seed) {
  const rand = random(seed),
    part = s.part('Renk'),
    whorls = Math.round(h / 24),
    wide = h * SKIRT,
    girth = h * 0.019,
    shape = (t) => wide * (1 - t) ** 0.8
  s.tube(
    'Renk',
    [
      [x, y, GROUND - 25],
      [x, y, GROUND + h * 0.4],
      [x, y, GROUND + h * 0.98],
    ],
    (a) => [girth, girth * 0.62, 1.5][a],
    BARK,
    {
      around: 9,
      fade: 60,
    },
  )
  const core = [0, 0.3, 0.6, 0.85, 1].map((t) =>
    Array.from({ length: 9 }, (_, b) => {
      const q = (b / 9) * 2 * Math.PI,
        r = shape(t) * (b % 2 ? 0.34 : 0.52) + 1
      return put(
        part,
        [x + r * Math.cos(q), y + r * Math.sin(q), GROUND + h * (0.16 + 0.82 * t)],
        mix(SHADE, NEEDLE, 0.38 + 0.3 * t),
      )
    }),
  )
  for (let a = 1; a < core.length; a++)
    for (let b = 0; b < 9; b++) {
      const [k, m, n, o] = [core[a - 1][b], core[a - 1][(b + 1) % 9], core[a][b], core[a][(b + 1) % 9]]
      part.i.push(k, m, n, m, o, n)
    }
  for (let w = 0; w < whorls; w++) {
    const t = w / (whorls - 1),
      z = GROUND + h * (0.11 + 0.86 * t),
      long = (shape(t) + 9) * (0.88 + 0.24 * rand()),
      count = Math.round(13 - 5 * t),
      turn = rand() * 6.3
    for (let b = 0; b < count; b++) {
      const a = turn + ((b + 0.35 * rand()) / count) * 2 * Math.PI,
        l = long * (0.78 + 0.36 * rand()),
        [cos, sin] = [Math.cos(a), Math.sin(a)],
        // Lower branches hang, the top ones reach up.
        drop = l * (0.62 - 0.95 * t),
        side = l * (0.24 + 0.05 * rand()) + 3,
        sun = 0.86 + 0.14 * cos * -0.6 + 0.1 * rand(),
        at = (u, v, sag) => [
          x + cos * l * u - sin * side * v,
          y + sin * l * u + cos * side * v,
          z - drop * u - sag,
        ],
        tone = (k) => mix(SHADE, mix(NEEDLE, TIP, k), 0.35 + 0.65 * k).map((v) => v * sun)
      // One branch: a spine with four jagged twigs on each side.
      const spine = [0, 0.38, 0.66, 1].map((u) =>
        put(part, at(u, 0, -l * 0.05 * Math.sin(u * 3.1)), tone(u ** 1.3)),
      )
      for (const v of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const u = [0.4, 0.68, 0.9][k],
            tip = put(part, at(u + 0.12, v * [1, 0.8, 0.45][k], l * 0.08), tone(u))
          part.i.push(spine[k], spine[k + 1], tip)
        }
    }
  }
}
// The same tree for the forest: jagged skirts, few triangles.
function distant(s, [x, y], h, fine, seed, haze) {
  const rand = random(seed),
    part = s.part('Renk'),
    tiers = fine ? 9 : 6,
    spokes = fine ? 9 : 6,
    wide = h * (0.17 + 0.05 * rand()),
    own = 0.8 + 0.35 * rand()
  for (let w = 0; w < tiers; w++) {
    const t = w / tiers,
      z = GROUND + h * (0.07 + 0.86 * t),
      r = wide * (1 - t) ** 0.85 + 7,
      turn = rand() * 6.3,
      tone = (k) => mix(mix(SHADE, mix(NEEDLE, TIP, k * 0.6), k), FAR, haze).map((v) => v * own),
      top = put(part, [x, y, z + (h * 2.1) / tiers / 1.15], tone(0.45)),
      ring = Array.from({ length: spokes * 2 }, (_, b) => {
        const a = turn + (b / spokes) * Math.PI,
          out = b % 2 ? 0.55 : 0.88 + 0.26 * rand()
        return put(
          part,
          [x + Math.cos(a) * r * out, y + Math.sin(a) * r * out, z - (b % 2 ? 0 : r * 0.3)],
          tone(b % 2 ? 0.25 : 0.75 + 0.2 * rand()),
        )
      })
    ring.forEach((v, b) => part.i.push(top, v, ring[(b + 1) % ring.length]))
  }
}
// A leafy crown between them: a few lumps, light above and dark below.
function broad(s, [x, y], h, seed, haze) {
  const rand = random(seed),
    part = s.part('Renk'),
    [rows, around] = [4, 7],
    own = 0.8 + 0.4 * rand(),
    turn = rand() * 6.3
  for (let l = 0; l < 5; l++) {
    const a = turn + l * 1.62,
      out = l ? h * 0.19 : 0,
      size = h * (l ? 0.19 + 0.06 * rand() : 0.27),
      mid = [
        x + out * Math.cos(a),
        y + out * Math.sin(a),
        GROUND + h * (l ? 0.38 + 0.24 * rand() : 0.68),
      ],
      ids = []
    for (let k = 0; k <= rows; k++)
      for (let b = 0; b < around; b++) {
        const v = (k / rows) * Math.PI,
          q = (b / around) * 2 * Math.PI + k * 0.45,
          r = size * (0.84 + 0.32 * rand()),
          top = Math.cos(v)
        ids.push(
          put(
            part,
            [
              mid[0] + r * Math.sin(v) * Math.cos(q),
              mid[1] + r * Math.sin(v) * Math.sin(q),
              mid[2] + r * 1.1 * top,
            ],
            mix(
              mix(SHADE, mix(NEEDLE, TIP, 0.5), clamp(0.42 + 0.5 * top + 0.3 * (rand() - 0.5), 0, 1)),
              FAR,
              haze,
            ).map((n) => n * own),
          ),
        )
      }
    for (let k = 0; k < rows; k++)
      for (let b = 0; b < around; b++) {
        const [p, q] = [k * around + b, k * around + ((b + 1) % around)]
        part.i.push(ids[p], ids[q], ids[p + around], ids[q], ids[q + around], ids[p + around])
      }
  }
}
function rock(s, [x, y], r, seed) {
  const rand = random(seed),
    [a, b, c] = [rand() * 6, rand() * 6, 0.62 + 0.25 * rand()],
    around = 14
  const rows = Array.from({ length: 7 }, (_, k) =>
    Array.from({ length: around + 1 }, (_, n) => {
      const q = ((n % around) / around) * 2 * Math.PI,
        v = (k / 6) * 1.75,
        lump =
          1 +
          0.13 * Math.sin(2 * q + a) +
          0.09 * Math.sin(3 * q + b + 2 * v) +
          0.05 * Math.sin(7 * q + 5 * v)
      return [
        x + r * 0.94 * lump * Math.sin(v) * Math.cos(q),
        y + r * 0.94 * lump * Math.sin(v) * Math.sin(q),
        GROUND - 6 + r * c * 1.1 * Math.cos(v) * (1 + 0.1 * Math.sin(3 * q + a)),
      ]
    }),
  )
  s.skin('Renk', rows, {
    ring: true,
    tint: (k, n) => ROCK.map((v) => v * (0.82 + 0.18 * Math.sin(5 * (n % around) + 3 * k + a))),
    out: (at) => [at[0] - x, at[1] - y, at[2] - GROUND + r * 0.2],
    fade: 45,
  })
}

// Tufts of long grass and patches of flowers. They lie low and can be walked through.
function wild(s, edge) {
  const rand = random(77),
    part = s.part('Renk'),
    petals = [paint(236, 232, 214), paint(226, 190, 72), paint(168, 132, 196)]
  const spot = () => {
    for (;;) {
      const a = rand() * 2 * Math.PI,
        far = 2400 + 6600 * rand(),
        [x, y] = [MIDDLE[0] + far * Math.cos(a), MIDDLE[1] + far * Math.sin(a)]
      if (!inFlat(x, y) && behind(x, y) < -160) return [x, y]
    }
  }
  // One blade from the foot to its tip, which is returned.
  const blade = (x, y, h, lean, wide, green) => {
    const q = rand() * 6.3,
      [c, d] = [Math.cos(q), Math.sin(q)],
      top = [x + c * lean, y + d * lean, GROUND + h]
    part.i.push(
      put(
        part,
        [x - d * wide, y + c * wide, GROUND - 2],
        green.map((v) => v * 0.55),
      ),
      put(
        part,
        [x + d * wide, y - c * wide, GROUND - 2],
        green.map((v) => v * 0.55),
      ),
      put(
        part,
        top,
        green.map((v) => v * 1.9),
      ),
    )
    return top
  }
  const greenAt = (x, y) =>
    edge(x, y).map((v, n) => v * [0.12, 0.21, 0.045][n] * (0.75 + 0.45 * rand()))
  for (let k = 0; k < 2600; k++) {
    const [x, y] = spot(),
      green = greenAt(x, y),
      size = 11 + 15 * rand()
    for (let b = 0; b < 7; b++)
      blade(
        x + 13 * (rand() - 0.5),
        y + 13 * (rand() - 0.5),
        size * (0.6 + 0.6 * rand()),
        size * (0.3 + 0.6 * rand()),
        1.3,
        green,
      )
  }
  for (let k = 0; k < 90; k++) {
    const [x, y] = spot(),
      tint = petals[k % 3]
    for (let b = 0; b < 11; b++) {
      const [q, far] = [rand() * 6.3, 130 * Math.sqrt(rand())],
        [px, py] = [x + far * Math.cos(q), y + far * Math.sin(q)],
        [tx, ty, tz] = blade(px, py, 15 + 13 * rand(), 5 * rand(), 0.8, greenAt(px, py)),
        turn = rand() * 6.3,
        ring = [0, 1, 2, 3, 4].map((n) =>
          put(
            part,
            [
              tx + 3 * Math.cos(turn + n * 1.257),
              ty + 3 * Math.sin(turn + n * 1.257),
              tz + (n % 2 ? 1.4 : 0.2),
            ],
            tint,
          ),
        )
      for (let n = 2; n < 5; n++) part.i.push(ring[0], ring[n - 1], ring[n])
    }
  }
}
const inFlat = (x, y) =>
  x > LAWN.x[0] - 60 && x < LAWN.x[1] + 60 && y > LAWN.y[0] - 60 && y < LAWN.y[1] + 60

// Weathered posts with two poles, once around the meadow.
function fence(s) {
  const at = (a) => {
    let [low, high] = [3000, 14000]
    for (let k = 0; k < 40; k++) {
      const r = (low + high) / 2
      if (behind(MIDDLE[0] + r * Math.cos(a), MIDDLE[1] + r * Math.sin(a)) > 0) high = r
      else low = r
    }
    return [MIDDLE[0] + low * Math.cos(a), MIDDLE[1] + low * Math.sin(a)]
  }
  // Steps of equal length along the line.
  const fine = Array.from({ length: 4001 }, (_, k) => at((k / 4000) * 2 * Math.PI)),
    run = [0]
  for (let k = 1; k < fine.length; k++)
    run.push(run[k - 1] + Math.hypot(fine[k][0] - fine[k - 1][0], fine[k][1] - fine[k - 1][1]))
  const count = Math.round(run.at(-1) / 270),
    posts = Array.from(
      { length: count },
      (_, k) => fine[run.findIndex((v) => v >= (k / count) * run.at(-1))],
    ),
    rand = random(5)
  posts.forEach(([x, y], k) => {
    const next = posts[(k + 1) % count],
      tone = 0.62 + 0.2 * rand(),
      grey = mix(OAK, [120, 104, 88], 0.45).map((v) => v * tone),
      top = GROUND + 104 + 8 * rand()
    s.tube(
      'Meşe',
      [
        [x, y, GROUND - 25],
        [x, y, GROUND + 30],
        [x, y, top],
      ],
      6.5,
      grey,
      { around: 7, fade: 40 },
    )
    for (const z of [44, 84]) {
      const sag = 5 * (rand() - 0.5)
      s.tube(
        'Meşe',
        [
          [x, y, GROUND + z + sag],
          [next[0], next[1], GROUND + z - sag],
        ],
        4,
        grey,
        { around: 6, fade: 40 },
      )
    }
  })
}

// Trees behind the fence. Toward the mountains only as high as the view over them stays open.
function forest(s) {
  const rand = random(31)
  let count = 0
  for (let j = -30; j < 30; j++)
    for (let i = -30; i < 30; i++) {
      const [q, w, pick, size] = [rand(), rand(), rand(), rand()],
        x = MIDDLE[0] + (i + 0.5 * (j & 1) + 0.62 * (q - 0.5)) * GAP,
        y = MIDDLE[1] + (j + 0.62 * (w - 0.5)) * GAP,
        e = behind(x, y)
      if (e < FOREST[0] || e > FOREST[1]) continue
      const [dx, dy] = [Math.max(LAWN.x[0] - x, 0, x - LAWN.x[1]), Math.max(LAWN.y[0] - y, 0)],
        rear = (dy * dy) / (dx * dx + dy * dy || 1),
        long = Math.hypot(x - MIDDLE[0], y - MIDDLE[1]),
        here = land(x, y),
        // The top as someone at the fence sees it, 4° down, and as one in the garden, 2° up.
        fence = land(x - ((x - MIDDLE[0]) * e) / long, y - ((y - MIDDLE[1]) * e) / long),
        [low, high] = [fence + 153 - 0.07 * e, 104 + 0.036 * long * (0.6 + 0.8 * size)],
        h = Math.min(560 + 480 * size, low + (high - low) * (1 - rear) ** 2 - here)
      if (h < 130) continue
      const haze = clamp(0.2 + e / 4200, 0, 0.7),
        tree = new Shape()
      if (pick > 0.8 && e > 700) broad(tree, [x, y], h * 0.85, count + 9, haze)
      else distant(tree, [x, y], h, e < 900, count + 9, haze)
      settle(
        tree,
        s[Math.floor(((Math.atan2(y - MIDDLE[1], x - MIDDLE[0]) / Math.PI + 1) / 2) * 5.9999)],
        [x, y],
      )
      count++
    }
  return count
}

export function surroundings(nodes) {
  const edge = rim(nodes),
    turf = new Shape(),
    grown = new Shape(),
    flat = new Shape(),
    rails = new Shape(),
    posts = new Shape(),
    // Six sectors, so only those in view are drawn.
    woods = Array.from({ length: 6 }, () => new Shape())
  ground(turf, edge)
  wild(flat, edge)
  settle(flat, grown)
  spruces.forEach(({ at, h }, k) => {
    const tree = new Shape()
    spruce(tree, at, h, k + 3)
    settle(tree, grown, at)
  })
  rocks.forEach(({ at, r }, k) => {
    const stone = new Shape()
    rock(stone, at, r, k + 3)
    settle(stone, grown, at)
  })
  fence(rails)
  settle(rails, posts)
  forest(woods)
  nodes.push(
    { name: 'Çevre | Çayır', parts: turf.parts },
    { name: 'Çevre | Ağaçlar ve otlar', parts: grown.parts },
    { name: 'Çevre | Çit', parts: posts.parts },
    ...woods.map(({ parts }, k) => ({ name: 'Çevre | Orman ' + (k + 1), parts })),
  )
}
