// Light lines under the front edge of every step of both stairs, the glow they throw on the steps,
// and new light on the plaster beside them. Sizes are plan centimetres.
import { STAIR } from '../src/genis.ts'
import { clamp, smooth } from './avlu-kati.mjs'
import { LINE, Rooms, WARM, ease } from './ev-isik.mjs'
import { relight } from './ev-ic.mjs'
import { Parts, carry, every, facing, pieces, recut } from './ev-parca.mjs'

const RISE = 17,
  TREAD = 25.6,
  // Steps of one flight. A landing lies between the two of them.
  COUNT = 9,
  FRONT = 615,
  LINE_COLOUR = '233,204,83',
  // Tints of oak steps, floor boards and plaster in full light.
  STEP = [150, 84, 32],
  FLOOR = [118, 71, 33],
  WALL = [126, 103, 73]
// Both stairs: the walls beside them, the floor they start on and how high their walls go.
export const STAIRS = [
  { name: 'Zemin | Yapı', x: [460, 660], z: 0, top: 590 },
  { name: 'Üst kat | Yapı', x: [460 - STAIR, 660 - STAIR], z: 306, top: 930 },
]
// One line per riser: `y` is the riser, `way` where it faces, `low` the tread in front of it.
export const lines = STAIRS.flatMap(({ x: [x0, x1], z }) =>
  [...Array(COUNT).keys()].flatMap((k) => [
    { x: [x0 + 2, x0 + 93], y: FRONT + k * TREAD, way: -1, low: z + k * RISE },
    {
      x: [x0 + 107, x1 - 2],
      y: FRONT + (COUNT - k) * TREAD,
      way: 1,
      low: z + (COUNT + k) * RISE,
    },
  ]),
)
// A line ends this far above the tread and stands this far before the riser.
const OVER = 11.3,
  OUT = 1.2,
  POINTS = 24,
  POWER = 6
// How much light of the lines reaches a place. Steps below hide what lies past their front edge.
export function glow([x, y, z], n) {
  let sum = 0
  for (const line of lines) {
    const u = (y - line.y) * line.way,
      h = line.low + OVER - z,
      aside = Math.max(line.x[0] - x, x - line.x[1])
    if (u < -0.6 || u > 90 || h <= 0 || h > 70 || aside > 40) continue
    const edge = u > TREAD + 0.9 ? clamp((0.5 - h / u) / 0.12, 0, 1) : h < OVER + 0.6 ? 1 : 0
    if (!edge) continue
    const dy = u - OUT,
      // It shines down and a little out.
      sent = 0.88 * h + 0.47 * Math.max(0, dy),
      across = (line.x[1] - line.x[0]) / POINTS
    for (let k = 0; k < POINTS; k++) {
      const dx = x - line.x[0] - (k + 0.5) * across,
        d2 = dx * dx + dy * dy + h * h,
        // The light comes from there, so a face must look back at it.
        faces = -(n[0] * dx + n[1] * line.way * dy - n[2] * h)
      if (faces > 0) sum += (edge * faces * sent * across) / (d2 * d2 + 6)
    }
  }
  return sum * POWER
}
const lit = (tint, at, n) => {
  const k = glow(at, n)
  return tint.map((c, i) => c * k * LINE[i])
}
// What walls and steps throw back, and the evening sky behind the two panes: x, y, z and power.
const FILL = [
  [560, 760, 190, 0.5],
  [560, 790, 400, 0.5],
  [345, 760, 440, 0.5],
  [345, 790, 600, 0.75],
  [345, 850, 670, 0.3],
  [345, 720, 720, 0.55],
]
// The sloping boards of the roof cut the walls of the attic stairs off at this height.
const roof = (y) => 731.9 + (924 - y) * 0.5604
class Well extends Rooms {
  covered(p, n) {
    return (p[0] < STAIRS[1].x[1] + 5 && p[2] > roof(p[1]) - 1) || super.covered(p, n)
  }
  measure(p, n, lift = 0.8, rays = this.rays) {
    const at = p.map((v, k) => v + n[k] * lift),
      k = glow(p, n)
    // Light from all around has no hard shadow, it only fades in corners.
    let soft = 0
    for (const [x, y, z, power] of FILL) {
      const way = [x - at[0], y - at[1], z - at[2]],
        d2 = way[0] ** 2 + way[1] ** 2 + way[2] ** 2,
        faces = (way[0] * n[0] + way[1] * n[1] + way[2] * n[2]) / Math.sqrt(d2)
      if (faces > 0) soft += (power * faces) / (d2 / 1e4 + 0.2)
    }
    soft *= this.open(at, n, rays)
    return super.measure(p, n, lift, rays).map((v, i) => v + k * LINE[i] + soft * [1, 0.95, 0.87][i])
  }
}

// The lines of the upper flights were hidden behind their own steps. Each now lies under the edge
// that one sees while climbing.
function turn(node, { x }) {
  const part = node.parts.get('Renk'),
    out = new Parts().part('Renk')
  for (const { tris, low, high } of pieces(part)) {
    const v = part.i[tris[0]] * 4,
      line =
        [...part.c.slice(v, v + 3)].join() === LINE_COLOUR &&
        high[0] - low[0] > 90 &&
        low[1] > FRONT - 1 &&
        high[1] < FRONT + COUNT * TREAD
    carry(part, tris, out, [0, line && low[0] > x[0] + 100 ? TREAD - 0.8 : 0, 0])
  }
  node.parts.set('Renk', out)
}
// Adds the glow to steps, landings and the floor before the first step. They are cut finer where
// the light falls off quickly.
const DOWN = [0.8, 1.8, 3.2, 5.2, 8],
  AWAY = [1.5, 3.5, 6, 9.5, 14, 20],
  ENDS = [3, 9, 19]
function shine(part, tint) {
  const found = (q, n) => {
    const axis = n[2] > 0.98 ? 2 : Math.abs(n[1]) > 0.98 ? 1 : 0
    if (!axis) return
    const [lo, hi] = [0, 1, 2].reduce(
      ([a, b], k) => [
        [...a, Math.min(...q.map((v) => v[k]))],
        [...b, Math.max(...q.map((v) => v[k]))],
      ],
      [[], []],
    )
    // Rails and balusters stay as they are.
    if (axis === 1 && hi[0] - lo[0] < 3.5) return
    return lines.find(
      ({ x, y, way, low }) =>
        hi[0] > x[0] - 2 &&
        lo[0] < x[1] + 2 &&
        (axis === 1
          ? n[1] * way > 0 && Math.abs(lo[1] - y) < 0.15 && hi[2] > low + 0.1 && lo[2] < low + OVER
          : Math.abs(lo[2] - low) < 0.15 &&
            (way < 0 ? hi[1] : lo[1]) * way < y * way + TREAD &&
            (way < 0 ? lo[1] : hi[1]) * way > y * way),
    )
  }
  return recut(
    part,
    (q, n) => {
      const line = found(q, n)
      if (!line) return
      const { x, y, way, low } = line
      return [
        ...(n[2] > 0.98
          ? [0, ...AWAY, TREAD + 0.9].map((u) => [1, y + way * u])
          : [[2, low], ...[0, ...DOWN].map((d) => [2, low + OVER - d])]),
        ...ENDS.flatMap((d) => [
          [0, x[0] - 2 + d],
          [0, x[1] + 2 - d],
        ]),
      ]
    },
    (q, n) =>
      q.map((v) => {
        const add = lit(tint, v, n)
        return [...v.slice(0, 5), ...ease(v.slice(5, 8).map((c, k) => c + add[k])), v[8]]
      }),
  )
}

// Everything around the two stairs that throws a shadow on their walls.
function around(nodes) {
  const solids = [],
    box = [
      [200, 705],
      [470, 965],
      [-5, 935],
    ]
  for (const { parts, origin } of nodes) {
    if (origin) continue
    for (const [material, part] of parts) {
      if (material === 'Cam') continue
      const { p, i } = part
      for (let t = 0; t < i.length; t += 3) {
        const q = [0, 1, 2].map((k) => [p[i[t + k] * 3], p[i[t + k] * 3 + 1], p[i[t + k] * 3 + 2]])
        if (
          box.every(
            ([a, b], k) => Math.max(...q.map((v) => v[k])) > a && Math.min(...q.map((v) => v[k])) < b,
          )
        )
          solids.push(...q)
      }
    }
  }
  return solids
}
const spot = (x, y, z) => ({ at: [x, y, z - 2], tone: WARM, power: 1.7, dir: [0, 0, -1], beam: 3 }),
  LAMPS = [
    spot(560, 566, 284),
    spot(590, 440, 284),
    spot(342, 468, 590),
    spot(613, 468, 590),
    spot(539, 761, 590),
    // The lamps on the wall over both landings shine up and down.
    ...STAIRS.flatMap(({ x, z }) =>
      [
        [225, -1],
        [250, 1],
      ].map(([h, way]) => ({
        at: [x[1] - 10, 904, z + h],
        tone: WARM,
        power: 0.2,
        dir: [0, 0, way],
        beam: 2,
      })),
    ),
  ]
export function stairLight(nodes) {
  for (const stairs of STAIRS)
    turn(
      nodes.find(({ name }) => name === stairs.name),
      stairs,
    )
  const light = new Well(around(nodes), LAMPS, 32),
    // Only the walls right beside the stairs and the one with the pane.
    where = ([x, y, z], n) =>
      STAIRS.some(
        ({ x: [a, b], z: low, top }) =>
          x > a &&
          x < b &&
          y > 614 &&
          y < 935 &&
          z > low &&
          z < top &&
          (n[0] > 0.98 ? x < a + 4 : n[0] < -0.98 ? x > b - 4 : n[1] < -0.98 && y > 930),
      ),
    edges = [
      STAIRS.flatMap(({ x }) => x),
      [614, 934.5],
      // The first floor and both landings.
      [0, ...STAIRS.map(({ z }) => z + COUNT * RISE)],
    ]
  for (const { name, parts } of nodes) {
    if (!/^(Zemin|Üst kat|Çatı) \| |^Merdiven penceresi/.test(name)) continue
    if (parts.has('Sıva'))
      parts.set(
        'Sıva',
        relight(parts.get('Sıva'), light, where, { wall: WALL, floor: WALL, roof: WALL }, edges),
      )
  }
  for (const { name } of STAIRS) {
    const { parts } = nodes.find((node) => node.name === name)
    parts.set('Meşe', shine(parts.get('Meşe'), STEP))
  }
  // The floor boards of both storeys belong to the lower node.
  const { parts } = nodes.find(({ name }) => name === STAIRS[0].name)
  parts.set('Meşe döşeme', shine(parts.get('Meşe döşeme'), FLOOR))
}
