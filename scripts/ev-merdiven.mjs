// Moves the lower stairs into the place of the old front door, and the door with its porch to the
// other side of them. There the wall between kitchen and front closes off a cloakroom. Runs after
// the house was widened and before its rooms get their light, so new plaster and boards need no
// colours of their own. Sizes are plan centimetres of the wide house.
import { ENTRY, STAIR } from '../src/genis.ts'
import { Parts, blank, carry, every, facing, pieces, split } from './ev-parca.mjs'
import { put } from './ev-esya.mjs'

// The old stairwell in the floor above, and the walls on both sides of the stairs.
const WELL = { x: [245, 445], y: [615, 942] },
  SIDES = [
    [230, 245],
    [445, 459],
  ],
  // The wall of the cloakroom, in line with the ends of the stair walls, and its door.
  ROOM = { x: [-81.5, 445], y: [614, 628], door: [221, 321], high: 228 },
  // Upstairs the strip between the stairs and the bathroom is a thick wall.
  UPSTAIRS = { x: [660, 703], y: [614, 935], z: [306, 590] }
// Which parts of the old front wall make up the new one: [from, to, how far it moves].
const INNER = [
    [-1e4, 200, 0],
    [500, 745, ENTRY],
    [245, 445, STAIR],
    [674, 1e4, 0],
  ],
  OUTER = [
    [-1e4, 110, 0],
    // The light of the porch lamps and the shade of its roof reach this far.
    [410, 805, ENTRY],
    [293, 392, STAIR],
    // Plain boards fill the rest.
    [205, 208, 300],
    [205, 285, 402],
    [205, 285, 482],
    [205, 243, 562],
    [805, 1e4, 0],
  ],
  // Sides of the openings and ends of the boards beside them.
  ENDS = new Map([
    ...[293, 295, 391, 392].map((x) => [x, STAIR]),
    ...[507, 510, 632, 633].map((x) => [x, ENTRY]),
  ])

const corner = (part, v) => [
  ...part.p.slice(v * 3, v * 3 + 3),
  ...part.t.slice(v * 2, v * 2 + 2),
  ...part.c.slice(v * 4, v * 4 + 4),
]
const triangle = (part, t) => [0, 1, 2].map((k) => corner(part, part.i[t + k]))
function add(out, q, dx = 0) {
  const first = out.p.length / 3
  for (const v of q) {
    out.p.push(v[0] + dx, v[1], v[2])
    out.t.push(v[3], v[4])
    out.c.push(...v.slice(5).map(Math.round))
  }
  for (let k = 2; k < q.length; k++) out.i.push(first, first + k - 1, first + k)
}
const cut = (polys, axis, lines) =>
  lines.reduce((all, at) => all.flatMap((q) => split(q, axis, at).filter(Boolean)), polys)
const mean = (q, k) => q.reduce((sum, v) => sum + v[k], 0) / q.length
const isIn = (v, [a, b], slack = 0.1) => v > a - slack && v < b + slack
// A flat rectangle that faces `n`, with the picture running on from its place in the plan.
function plate(out, corners, n, uv, colour = [124, 95, 65]) {
  const q = corners.map((v) => [...v, ...uv(v), ...colour, 255]),
    test = blank()
  add(test, q)
  const seen = facing(test, 0).n
  add(out, seen[0] * n[0] + seen[1] * n[1] + seen[2] * n[2] > 0 ? q : q.toReversed())
}
const upright = ([x, y, z]) => [(x + y) * 0.004, -z * 0.004],
  level = ([x, y]) => [x * 0.004, y * 0.004]
const rect = ([x0, x1], [y0, y1], z) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
]
const wallX = ([x0, x1], y, [z0, z1]) => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
]
const wallY = (x, [y0, y1], [z0, z1]) => [
  [x, y0, z0],
  [x, y1, z0],
  [x, y1, z1],
  [x, y0, z1],
]
const moved = ({ x, y }) => ({ x: x.map((v) => v + STAIR), y })
// Takes the new stairwell out of a flat polygon.
function pierce(out, q) {
  const { x, y } = moved(WELL)
  for (const part of cut(cut([q], 0, x), 1, y))
    if (!(isIn(mean(part, 0), x, 0) && isIn(mean(part, 1), y, 0))) add(out, part)
}

function plaster(part) {
  const out = blank(),
    keep = []
  for (const t of every(part)) {
    const { n } = facing(part, t),
      axis = [0, 1, 2].find((k) => Math.abs(n[k]) > 0.98),
      q = triangle(part, t),
      low = [0, 1, 2].map((k) => Math.min(...q.map((v) => v[k]))),
      high = [0, 1, 2].map((k) => Math.max(...q.map((v) => v[k]))),
      at = low[axis]
    if (axis === undefined || high[1] < 613 || high[2] > 316) {
      keep.push(t)
      continue
    }
    const stairs = low[1] > 613.9 && isIn(low[0], [230, 459]) && isIn(high[0], [230, 459])
    // Both walls beside the stairs, with their ends.
    if (
      axis === 0 &&
      low[1] > 613.9 &&
      high[1] < 951 &&
      SIDES.flat().some((x) => Math.abs(x - at) < 0.1)
    )
      add(out, q, STAIR)
    else if (
      axis === 1 &&
      stairs &&
      (Math.abs(at - 614) < 0.1 || (Math.abs(at - 935) < 0.1 && n[1] > 0))
    )
      add(out, q, STAIR)
    else if (
      axis === 2 &&
      stairs &&
      high[1] < 935.1 &&
      (Math.abs(at) < 0.1 || Math.abs(at - 306) < 0.1) &&
      SIDES.some((s) => isIn(low[0], s) && isIn(high[0], s))
    )
      add(out, q, STAIR)
    // The edges of the stairwell.
    else if (axis === 1 && at > 614.9 && at < 942.1 && low[2] > 283 && high[2] < 307) {
      if (Math.abs(at - 615) < 0.1) keep.push(t)
      if (Math.abs(at - 615) > 0.1 || n[1] > 0)
        for (const p of cut([q], 0, WELL.x)) if (isIn(mean(p, 0), WELL.x, 0)) add(out, p, STAIR)
    } else if (axis === 2 && low[1] < 934 && at > 283 && at < 307) pierce(out, q)
    // The front wall: its inner face, its boards, and the sides of its openings.
    else if (axis === 1 && at > 934.9 && at < 935.1 && n[1] < 0) pick(out, q, INNER)
    else if (axis !== 0 && low[1] > 954.8)
      // The old boards ran across the upper half of the small window.
      pick(out, q, low[2] > 239 && high[2] < 285.1 ? OUTER.filter(([a]) => a !== 293) : OUTER)
    else if (axis === 0 && low[1] > 934.9) add(out, q, ENDS.get(Math.round(at)) ?? 0)
    else if (axis === 2 && low[1] > 934.9 && Math.abs(at - 203) < 0.1) add(out, q, STAIR)
    else if (axis === 2 && low[1] > 934.9 && Math.abs(at - 231) < 0.1) add(out, q, ENTRY)
    else keep.push(t)
  }
  carry(part, keep, out, [0, 0, 0])
  // The ceiling closes where the stairs were.
  plate(out, rect(WELL.x, WELL.y, 284), [0, 0, -1], level)
  const { x, y, door, high } = ROOM
  for (const [at, way] of [
    [y[0], -1],
    [y[1], 1],
  ])
    for (const [a, b, z] of [
      [x[0], door[0], [0, 284]],
      [door[1], x[1], [0, 284]],
      [...door, [high, 284]],
    ])
      plate(out, wallX([a, b], at, z), [0, way, 0], upright)
  return out
}
function pick(out, q, list) {
  const lines = list.flatMap(([a, b]) => [a, b])
  for (const p of cut([q], 0, lines)) {
    const x = mean(p, 0)
    for (const [a, b, d] of list)
      if (x > a && x < b)
        add(
          out,
          p.map((v) => calm(v, v[0] + d)),
          d,
        )
  }
}
// The white boards between the wood slats and the next window, and those above the porch, come from
// different places. Some still had the light of the old porch or the shade of the old slats. They
// all get the shade of the plain wall.
const calm = (v, x) => {
  const beside = x > 640 && x < 877,
    above = x > 105 && x < 476 && v[2] > 239
  // Behind the visible boards runs a dark one. Those of the top row stand 3 mm further out.
  if (!(beside || above) || v[1] < 956.5 || (v[1] < 957.05 && v[5] < 60)) return v
  const up = Math.min(1, v[2] / 90),
    top = Math.min(1, Math.max(0, (v[2] - 90) / 150))
  return [
    ...v.slice(0, 5),
    ...[161, 150, 144].map((c, k) => c + [13, 11, 9][k] * Math.sqrt(up) + [3, 4, 6][k] * top),
    255,
  ]
}
// The boards of the upper floor: one well closes, the other opens.
function boards(part) {
  const out = blank(),
    keep = []
  let sample
  for (const t of every(part)) {
    const { n } = facing(part, t),
      q = triangle(part, t),
      z = mean(q, 2)
    if (Math.abs(n[2]) < 0.98 || z < 300) {
      keep.push(t)
      continue
    }
    if (!sample && n[2] > 0 && Math.abs(mean(q, 0) - 345) < 60 && mean(q, 1) > 560 && mean(q, 1) < 612)
      sample = q
    pierce(out, q)
  }
  carry(part, keep, out, [0, 0, 0])
  // The grain runs on from the boards of the hall.
  const [a, b, c] = sample,
    det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]),
    grad = [3, 4].map((k) => [
      ((b[k] - a[k]) * (c[1] - a[1]) - (c[k] - a[k]) * (b[1] - a[1])) / det,
      ((c[k] - a[k]) * (b[0] - a[0]) - (b[k] - a[k]) * (c[0] - a[0])) / det,
    ])
  plate(
    out,
    rect(WELL.x, WELL.y, 306),
    [0, 0, 1],
    ([x, y]) => grad.map(([u, v], k) => a[3 + k] + u * (x - a[0]) + v * (y - a[1])),
    [100, 60, 28],
  )
  return out
}
// Takes pieces out of a node, or copies them.
function pull(node, want, { copy = false } = {}) {
  const got = new Parts()
  for (const [material, part] of node.parts) {
    const rest = blank(),
      mine = blank()
    for (const q of pieces(part)) carry(part, q.tris, want(q, material) ? mine : rest, [0, 0, 0])
    if (!mine.i.length) continue
    got.parts.set(material, mine)
    if (!copy) node.parts.set(material, rest)
  }
  if (!got.parts.size) throw new Error('Taşınacak parça bulunamadı ' + node.name)
  return got
}
// Such pieces with an origin of their own, `d` away from the old one.
const own = ({ parts }, d) => {
  const out = new Parts()
  for (const [m, part] of parts) carry(part, every(part), out.part(m), d)
  return out
}
const inBox =
  ([x0, x1, y0, y1, z0, z1]) =>
  ({ mid }) =>
    isIn(mid[0], [x0, x1], 0) && isIn(mid[1], [y0, y1], 0) && isIn(mid[2], [z0, z1], 0)
const join = (node, parts, d) => {
  node.parts = new Parts().join(node).join(parts, d).parts
}

function place(node, parts, at, options) {
  const out = new Parts()
  put(out, parts, at, options)
  join(node, out)
}

function house(ground, upper) {
  ground.parts.set('Sıva', plaster(ground.parts.get('Sıva')))
  ground.parts.set('Meşe döşeme', boards(ground.parts.get('Meşe döşeme')))
  // Steps, landing, rails and the small window above the landing.
  const steps = pull(
    ground,
    (q) =>
      (q.low[0] > 238 && q.high[0] < 450 && q.low[1] > 610 && q.high[1] < 948 && q.high[2] < 404) ||
      (q.low[1] > 930 && q.low[0] > 290 && q.high[0] < 396 && q.low[2] > 198 && q.high[2] < 286),
  )
  join(ground, steps, [STAIR, 0, 0])
  // The picture that hung on the side of the stairs now hangs in the hall.
  const picture = pull(ground, inBox([225, 230.1, 700, 815, 100, 200]))
  place(ground, own(picture, [-230, -757.5, 0]), [674, 775, 0], { turn: 180 })
  // The frame of the front door.
  join(
    ground,
    pull(
      ground,
      (q, m) =>
        m === 'Meşe' && q.low[1] > 932 && q.high[1] < 957.5 && q.low[0] > 503 && q.high[0] < 639,
    ),
    [ENTRY, 0, 0],
  )
  // The band of slats below the window of the upper floor runs down to the ground now.
  pull(ground, (q, m) => m === 'Meşe' && q.low[1] > 956.5 && q.low[0] > 470 && q.high[0] < 645)
  const one = pull(
    upper,
    (q, m) => m === 'Meşe' && q.low[1] > 956.5 && Math.abs(q.low[0] - 476) < 0.5 && q.high[2] > 600,
    { copy: true },
  )
  const slat = (x, [z0, z1]) => {
    const out = new Parts()
    for (const [m, part] of one.parts)
      carry(part, every(part), out.part(m), ([a, b, c]) => [
        a + x,
        b,
        z0 + ((c - 306) / 306) * (z1 - z0),
      ])
    join(ground, out)
  }
  // scripts/ev-merdiven-cam.mjs cuts the tall window out of it.
  for (let k = 0; k < 33; k++) slat(k * 5, [0, 306])
  // Beside the new door they stand as they did beside the old one, up to the porch.
  for (const x of [...Array(6).keys()].map((k) => k * 5).concat(155, 160)) slat(x + ENTRY, [0, 246])
  // The rail that guards the open side of the new well: a post and balusters from the stairs.
  const rail = ground.parts.get('Meşe'),
    [post] = pieces(rail).filter(
      (q) => Math.abs(q.low[0] - 348.3 - STAIR) < 0.2 && Math.abs(q.low[2] - 289) < 0.5,
    ),
    [bar] = pieces(rail).filter(
      (q) => Math.abs(q.low[0] - 350.4 - STAIR) < 0.2 && Math.abs(q.low[2] - 297) < 0.5,
    ),
    out = blank(),
    // From the wall to the post of the stairs.
    [a, b] = [464.5, post.low[0]]
  const count = 7
  for (let k = 0; k < count; k++) {
    const x = a + ((k + 0.5) * (b - a)) / count - bar.mid[0]
    carry(rail, bar.tris, out, ([p, q, z]) => [p + x, q, 306 + ((z - 297) / 101) * 92])
  }
  // Laid down, a post makes the hand rail.
  carry(rail, post.tris, out, ([p, q, z]) => [
    a - 4.5 + ((z - 289) / 113) * (b - a + 4.5),
    q,
    396 + (p - post.low[0]) * 0.8,
  ])
  join(ground, { parts: new Map([['Meşe', out]]) })
  // The wall upstairs beside the stairs.
  const { x, y, z } = UPSTAIRS,
    walls = upper.parts.get('Sıva')
  plate(walls, wallY(x[0], y, z), [-1, 0, 0], upright)
  plate(walls, wallX(x, y[0], z), [0, -1, 0], upright)
}
// The porch, the plants beside it and the way to it.
function yard(front) {
  const porch = pull(
    front,
    (q, m) =>
      m !== 'Çim' &&
      isIn(q.mid[0], [400, 740], 0) &&
      isIn(q.mid[1], [945, 1162], 0) &&
      // Leaves of the bushes stay, the flowers in the pots and the light lines come along.
      (m !== 'Renk' || q.mid[2] > 26 || q.high[0] - q.low[0] > 250),
  )
  // Bushes change places with it. One more fills the longer gap.
  const bushes = pull(
    front,
    (q, m) =>
      m === 'Renk' && q.mid[2] < 26 && isIn(q.mid[1], [975, 1130], 0) && isIn(q.mid[0], [112, 335], 0),
  )
  join(front, porch, [ENTRY, 0, 0])
  join(front, bushes, [-ENTRY, 0, 0])
  const one = new Parts()
  for (const [m, part] of bushes.parts)
    for (const q of pieces(part))
      if (isIn(q.mid[0], [185, 258], 0)) carry(part, q.tris, one.part(m), [453, 4, 0])
  join(front, one)
  // Stones from the main path to the new steps, laid like those of the other side path.
  const stones = pull(
    front,
    (q, m) => m === 'Avlu yolu' && isIn(q.mid[1], [1170, 1300], 0) && isIn(q.mid[0], [560, 575], 0),
    { copy: true },
  ).parts.get('Avlu yolu')
  const rows = pieces(stones),
    out = blank()
  for (let k = 0; k < 7; k++) {
    const q = rows[k % rows.length],
      at = 475.5 - k * 45
    // A stone of the main path lies across it. Turned by a quarter it lies across this one.
    carry(stones, q.tris, out, ([x, y, z]) => [
      at + (y - q.mid[1]),
      1214 + (x - q.mid[0]) * (90 / 133),
      z,
    ])
  }
  join(front, { parts: new Map([['Avlu yolu', out]]) })
  // The path lamp that stood where these stones lie lights the end of the way.
  const lamp = pull(front, inBox([460, 484, 1168, 1194, -60, 40]))
  join(front, lamp, [128 - 472, 0, 0])
}

// The cupboard of the upper floor stood where the stairs come up.
function hall(node, ground) {
  const cupboard = pull(node, inBox([600, 712, 660, 900, 300, 590])),
    plant = pull(node, inBox([-95, 40, 425, 555, 300, 500])),
    kilim = pull(node, inBox([470, 595, 650, 900, 300, 310]))
  place(node, own(cupboard, [-703, -780.5, 0]), [-87, 497, 0], { turn: 180, size: [1, 0.89, 1] })
  place(node, own(plant, [30, -492, -306]), [394, 668, 306], { size: 0.76, turn: 30 })
  // Its rug lies in the cloakroom.
  place(ground, own(kilim, [-531.5, -773.5, -306]), [150, 768, 0], { turn: 90 })
}

export function rearrange(nodes) {
  const named = (start) => nodes.find((n) => n.name.startsWith(start))
  house(named('Zemin'), named('Üst kat | Yapı'))
  yard(named('Cephe'))
  hall(named('Üst kat | Koridor'), named('Zemin'))
  // The lamp above the landing came with the roof but hangs beside the stairs.
  const roof = named('Çatı | Taşıyıcılar')
  join(roof, pull(roof, inBox([425, 446, 770, 935, 220, 345])), [STAIR, 0, 0])
  bare(roof)
}
// No pictures hang beside the stairs: one stood over each landing, one more over the old window.
export function bare(roof) {
  for (const box of [
    [654, 660, 776, 877, 248, 340],
    [439, 445, 776, 877, 542, 634],
    [299, 393, 927, 933, 540, 625],
  ])
    pull(roof, inBox(box))
}
