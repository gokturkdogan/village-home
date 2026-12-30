// The leaves of the doors of the house. Each is a node of its own with the hinge as origin, as
// src/gates.ts expects it. The places come from src/doors.ts. Sizes are plan centimetres.
import { Kit, clamp } from './avlu-kati.mjs'
import { BLACK, IRON, OAK } from './ev-esya.mjs'
import { blank, carry, pieces } from './ev-parca.mjs'
import { MATT, SMOKED } from './ev-ebeveyn-ortak.mjs'
import { doors as list } from '../src/doors.ts'

const THICK = 2.2,
  wood = (kit, x, y, z, tint, options) =>
    kit.box('Meşe', x, y, z, tint, { cell: 30, soft: 0.25, shade: false, gloss: 0.01, ...options })

// A lever with its plate and lock on both faces, `x` from the hinge.
function lever(kit, x, z, faces = [1, -1]) {
  for (const way of faces) {
    const y = way * THICK
    kit.at(
      [x, y, z],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, way, 0],
      ],
      () => {
        kit.box('Renk', [-2, 2], [-13, 5], [0, 0.7], BLACK, { soft: 0.3, shade: false, gloss: 0.06 })
        kit.lathe(
          'Renk',
          [
            [1.5, 0.7],
            [1.1, 1.2],
            [1.1, 4.6],
            [0, 4.7],
          ],
          BLACK,
          { around: 14, gloss: 0.07 },
        )
        kit.tube(
          'Renk',
          [
            [0.6, 0, 4.2],
            [-2, 0, 4.6],
            [-7, 0, 4.6],
            [-12.4, 0, 4.3],
          ],
          (k) => [1, 1, 0.9, 0.75][k],
          BLACK,
          { around: 9, gloss: 0.07 },
        )
        kit.lathe(
          'Renk',
          [
            [0, 0.8],
            [0.7, 0.8],
          ],
          IRON,
          { around: 10 },
        )
        kit.at(
          [0, -9, 0.7],
          [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
          ],
          () => {
            kit.lathe(
              'Renk',
              [
                [1.2, 0],
                [1.2, 0.5],
                [0, 0.5],
              ],
              IRON,
              { around: 14, gloss: 0.1 },
            )
            kit.box('Renk', [-0.2, 0.2], [-0.8, 0.5], [0.5, 0.56], [0.4, 0.4, 0.4], { shade: false })
          },
        )
      },
    )
  }
}
function hinges(kit, high) {
  for (const z of [24, high / 2, high - 24])
    for (const [a, b] of [
      [z - 5, z - 0.3],
      [z + 0.3, z + 5],
    ])
      kit.rod('Renk', [0.1, 0, a], [0.1, 0, b], 0.75, IRON, { around: 8, gloss: 0.08 })
}
// Upstairs the leaves clear the runner in the hall.
const foot = ({ floor }) => (floor ? 2 : 0.8)
function solidLeaf(kit, door, long) {
  const { look, high } = door,
    x = [0.5, long - 0.5],
    z = [foot(door), high - 0.5],
    tint = look === 'smoked' ? SMOKED : OAK
  for (const way of [-1, 1])
    wood(kit, x, way < 0 ? [-THICK, 0] : [0, THICK], z, tint, {
      skip: way < 0 ? '+y' : '-y',
      scale: 0.98 / high,
      offset: [0.01, long * 0.013 + way * 0.2],
    })
  // Upright grooves, as on the old open doors.
  const count = Math.round(long / 13)
  for (let k = 1; k < count; k++) {
    const at = (long * k) / count
    for (const way of [-1, 1])
      kit.box(
        'Renk',
        [at - 0.28, at + 0.28],
        way < 0 ? [-THICK - 0.04, -THICK] : [THICK, THICK + 0.04],
        [z[0] + 1.2, high - 2],
        tint.map((v) => v * 0.16),
        { shade: false, skip: way < 0 ? '+y' : '-y' },
      )
  }
  if (look !== 'entrance') return lever(kit, long - 7.5, 104)
  // The front door: a long bar and a cylinder outside, a lever and a spy hole inside.
  lever(kit, long - 7.5, 104, [-1])
  kit.box('Renk', [long - 9.6, long - 7.2], [THICK + 5, THICK + 7], [62, 178], BLACK, {
    soft: 0.5,
    shade: false,
    gloss: 0.08,
  })
  for (const h of [74, 166])
    kit.rod('Renk', [long - 8.4, THICK, h], [long - 8.4, THICK + 5.4, h], 0.9, BLACK, { around: 9 })
  kit.at(
    [long - 8.4, THICK, 52],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
    () =>
      kit.lathe(
        'Renk',
        [
          [2.6, 0],
          [2.6, 0.6],
          [1.2, 1],
          [0, 1],
        ],
        IRON,
        { around: 18, gloss: 0.12 },
      ),
  )
  for (const way of [-1, 1])
    kit.at(
      [long / 2, way * THICK, 150],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, way, 0],
      ],
      () => {
        kit.lathe(
          'Renk',
          [
            [1.5, 0],
            [1.5, 0.4],
            [0.9, 0.6],
          ],
          IRON,
          { around: 16, gloss: 0.12 },
        )
        kit.lathe(
          'Renk',
          [
            [0.9, 0.4],
            [0, 0.5],
          ],
          [18, 22, 28],
          { around: 14, gloss: 0.2 },
        )
      },
    )
  // A steel plate keeps wet boots off the wood.
  kit.box('Renk', [4, long - 4], [THICK, THICK + 0.25], [3, 24], IRON, {
    shade: false,
    skip: '-y',
    gloss: 0.08,
    cell: 20,
  })
}
// Dark glass in a black frame as slim as those of the cupboards beside it.
function smokyLeaf(kit, door, long) {
  const [x0, x1, z0, z1] = [0.4, long - 0.4, foot(door), door.high - 0.5],
    bar = (x, z) =>
      kit.box('Renk', x, [-1.7, 1.7], z, MATT, { soft: 0.3, shade: false, gloss: 0.05, cell: 40 })
  bar([x0, x0 + 4], [z0, z1])
  bar([x1 - 4, x1], [z0, z1])
  bar([x0 + 4, x1 - 4], [z0, z0 + 6])
  bar([x0 + 4, x1 - 4], [z1 - 4, z1])
  kit.box('Renk', [x0 + 4, x1 - 4], [-1, 1], [98, 100.4], MATT, { shade: false, gloss: 0.05 })
  for (const [a, b] of [
    [z0 + 6, 98],
    [100.4, z1 - 4],
  ])
    kit.face(
      'Cam',
      [
        [x0 + 4, 0, a],
        [x1 - 4, 0, a],
        [x1 - 4, 0, b],
        [x0 + 4, 0, b],
      ],
      [0, 1, 0],
      [34, 30, 27],
      { gloss: -0.55 },
    )
  lever(kit, long - 4.6, 112)
}
function glassLeaf(kit, { high }, long, handle) {
  const x = [0.4, long - 0.25],
    z = [0.8, high - 0.5],
    frame = (a, b, grain) => wood(kit, a, [-THICK, THICK], b, OAK, { grain })
  frame([x[0], x[0] + 9], z, 'z')
  frame([x[1] - 9, x[1]], z, 'z')
  frame([x[0] + 9, x[1] - 9], [z[0], 24], 'x')
  frame([x[0] + 9, x[1] - 9], [z[1] - 10, z[1]], 'x')
  for (const h of [90, 158])
    wood(kit, [x[0] + 9, x[1] - 9], [-1.4, 1.4], [h, h + 3], OAK, { grain: 'x' })
  for (const [a, b] of [
    [24, 90],
    [93, 158],
    [161, z[1] - 10],
  ])
    kit.face(
      'Cam',
      [
        [x[0] + 9, 0, a],
        [x[1] - 9, 0, a],
        [x[1] - 9, 0, b],
        [x[0] + 9, 0, b],
      ],
      [0, 1, 0],
      [200, 215, 225],
      { gloss: -0.45 },
    )
  if (handle) lever(kit, long - 4.6, 104)
}

// Soft light of a room on a leaf that may stand at any angle.
function shade(kit, high) {
  const parts = new Map()
  for (const [material, { p, n, t, c, g, i }] of kit.parts) {
    const colours = []
    for (let k = 0; k < g.length; k++) {
      const h = clamp(p[k * 3 + 2] / high, 0, 1),
        flat = Math.abs(n[k * 3 + 2]) > 0.7,
        light = (flat ? 0.8 : 0.8 + 0.2 * Math.sin(Math.PI * Math.min(1, h * 0.9 + 0.12))) * 1.04
      for (let q = 0; q < 3; q++)
        colours.push(
          clamp(Math.round(g[k] < 0 ? c[k * 3 + q] : (c[k * 3 + q] + 60 * g[k]) * light), 0, 255),
        )
      colours.push(material === 'Cam' ? Math.round(-g[k] * 255) : 255)
    }
    parts.set(material, { p, t, c: colours, i })
  }
  return parts
}
export function leaves(door) {
  const { span, line, floor, high, hinge, turned, node } = door,
    make = (name, at, way, long, draw) => {
      const kit = new Kit()
      kit.at(
        [0, 0, 0],
        turned
          ? [
              [0, way, 0],
              [1, 0, 0],
              [0, 0, 1],
            ]
          : [
              [way, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ],
        () => {
          draw(kit, long)
          hinges(kit, high)
        },
      )
      return { name, origin: turned ? [line, at, floor] : [at, line, floor], parts: shade(kit, high) }
    }
  if (!hinge) {
    const half = (span[1] - span[0]) / 2
    return [
      make(node + '-sol', span[0], 1, half, (kit, long) => glassLeaf(kit, door, long, true)),
      make(node + '-sag', span[1], -1, half, (kit, long) => glassLeaf(kit, door, long, false)),
    ]
  }
  const low = hinge === 'low'
  return [
    make(node, span[low ? 0 : 1], low ? 1 : -1, span[1] - span[0], (kit, long) =>
      door.look === 'glass'
        ? glassLeaf(kit, door, long, true)
        : door.look === 'smoky'
          ? smokyLeaf(kit, door, long)
          : solidLeaf(kit, door, long),
    ),
  ]
}

// The old house had four leaves that stood open for good. They make room for the new ones, and
// the curtains of the terrace door for its leaves.
const OLD = [
  ['Zemin', ['Meşe', 'Renk'], [500, 533, 822, 937, 1, 235]],
  ['Giriş katı', ['Meşe', 'Renk'], [886, 906, 818, 908, 1, 225]],
  ['Zemin', ['Meşe', 'Renk'], [409, 431, -186, -95, 0, 236]],
  ['Zemin', ['Meşe', 'Renk'], [601.5, 624, -186, -95, 0, 236]],
]
export function doors(nodes) {
  for (const [start, materials, [x0, x1, y0, y1, z0, z1]] of OLD) {
    const node = nodes.find((n) => n.name.startsWith(start))
    let count = 0
    for (const material of materials) {
      const part = node.parts.get(material),
        out = blank()
      for (const q of pieces(part)) {
        const [a, b] = [q.low, q.high]
        if (a[0] > x0 && b[0] < x1 && a[1] > y0 && b[1] < y1 && a[2] >= z0 - 0.1 && b[2] < z1) count++
        else carry(part, q.tris, out, [0, 0, 0])
      }
      node.parts.set(material, out)
    }
    if (!count) throw new Error('Eski kapı bulunamadı ' + start)
  }
  const ground = nodes.find((n) => n.name.startsWith('Zemin')),
    cloth = ground.parts.get('Keten'),
    rail = ground.parts.get('Renk')
  for (const [part, name] of [
    [cloth, 'Keten'],
    [rail, 'Renk'],
  ]) {
    const out = blank()
    for (const q of pieces(part)) {
      const [x, y, z] = q.mid,
        here = y < -74 && y > -84 && x > 396 && x < 640
      if (here && name === 'Keten') carry(part, q.tris, out, [x < 513 ? -28 : 28, 0, 0])
      else if (here && z > 245)
        carry(part, q.tris, out, ([a, b, c]) => [513.5 + (a - 513.5) * 1.2, b, c])
      else carry(part, q.tris, out, [0, 0, 0])
    }
    ground.parts.set(name, out)
  }
  return list.flatMap(leaves)
}
