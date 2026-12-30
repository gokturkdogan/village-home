// One tall pane of smoked glass lights the stairs. It takes the place of the two small windows that
// stood above each other, from the landing up to the ceiling. Sizes are plan centimetres.
import { Kit } from './avlu-kati.mjs'
import { OAK } from './ev-esya.mjs'
import { bake } from './ev-isik.mjs'
import { Parts, blank, carry, every, facing, split } from './ev-parca.mjs'

// The opening ends in the gaps between two slats of the front.
export const PANE = { x: [505.85, 610.85], z: [165, 566] }
const WALL = [930, 962],
  // The inner face of the wall, open between the two storeys, and the walls beside the stairs.
  FACE = 935,
  GAP = [284, 306],
  SIDES = [460, 660]

const corner = (part, v) => [
  ...part.p.slice(v * 3, v * 3 + 3),
  ...part.t.slice(v * 2, v * 2 + 2),
  ...part.c.slice(v * 4, v * 4 + 4),
]
const middle = (q, k) => q.reduce((sum, v) => sum + v[k], 0) / q.length
// Takes everything out of the opening: walls, boards, slats and both old windows.
function open(part) {
  const keep = [],
    out = blank(),
    { x, z } = PANE,
    box = [x, WALL, z]
  for (const t of every(part)) {
    const q = [0, 1, 2].map((k) => corner(part, part.i[t + k])),
      touches = box.every(
        ([a, b], k) => Math.max(...q.map((v) => v[k])) > a && Math.min(...q.map((v) => v[k])) < b,
      )
    if (!touches) {
      keep.push(t)
      continue
    }
    let polys = [q]
    for (const [axis, lines] of [
      [0, x],
      [2, z],
    ])
      for (const at of lines) polys = polys.flatMap((p) => split(p, axis, at).filter(Boolean))
    for (const p of polys) {
      if (box.every(([a, b], k) => middle(p, k) > a && middle(p, k) < b)) continue
      const first = out.p.length / 3
      for (const v of p) {
        out.p.push(v[0], v[1], v[2])
        out.t.push(v[3], v[4])
        out.c.push(...v.slice(5).map(Math.round))
      }
      for (let k = 2; k < p.length; k++) out.i.push(first, first + k - 1, first + k)
    }
  }
  carry(part, keep, out, [0, 0, 0])
  return out
}
export function cutPane(nodes) {
  for (const node of nodes)
    if (/ \| Yapı$/.test(node.name))
      for (const [material, part] of node.parts) node.parts.set(material, open(part))
}

// Daylight from the pane itself: the sill gets most of it, the board above it least.
const day = {
  measure: (_, n) => {
    const k = 0.78 + 0.26 * Math.max(0, n[2]) - 0.26 * Math.max(0, -n[2]) - 0.1 * Math.max(0, -n[1])
    return [k, k * 0.98, k * 0.94]
  },
}
// Runs after the rooms got their light: the wall between the storeys takes its shade from the
// walls above and below it.
export function pane(nodes) {
  const kit = new Kit(),
    [x0, x1] = PANE.x,
    [z0, z1] = PANE.z,
    lining = 2.6,
    wood = { cell: 40, soft: 0.25, shade: false, gloss: 0.01 }
  // Oak boards line the wall and stand out a finger's width.
  for (const x of [
    [x0, x0 + lining],
    [x1 - lining, x1],
  ])
    kit.box('Meşe', x, [FACE - 1.4, 946], [z0, z1], OAK, wood)
  kit.box('Meşe', [x0 - 1.6, x1 + 1.6], [FACE - 4, 946], [z0 - 1.2, z0 + lining], OAK, {
    ...wood,
    grain: 'x',
  })
  kit.box('Meşe', [x0 + lining, x1 - lining], [FACE - 1.4, 946], [z1 - lining, z1], OAK, {
    ...wood,
    grain: 'x',
  })
  // A slim dark metal frame holds the glass and covers the ends of the slats.
  const metal = [4.6, 4.6, 4.8],
    slim = { cell: 80, soft: 0.3, shade: false, gloss: 0.05 },
    w = 4.2
  for (const x of [
    [x0, x0 + w],
    [x1 - w, x1],
  ])
    kit.box('Renk', x, [944, 960], [z0, z1], metal, slim)
  for (const z of [
    [z0, z0 + w],
    [z1 - w, z1],
  ])
    kit.box('Renk', [x0 + w, x1 - w], [944, 960], z, metal, slim)
  // A thin sill outside sheds the rain.
  kit.box('Renk', [x0 - 0.6, x1 + 0.6], [956, 963.5], [z0 - 1, z0], metal, slim)
  // Double glazing: each of its four faces takes a little of the light. No bar crosses it.
  for (const y of [949.4, 950.2, 952.4, 953.2])
    kit.face(
      'Cam',
      [
        [x0 + w - 0.4, y, z0 + w - 0.4],
        [x1 - w + 0.4, y, z0 + w - 0.4],
        [x1 - w + 0.4, y, z1 - w + 0.4],
        [x0 + w - 0.4, y, z1 - w + 0.4],
      ],
      [0, 1, 0],
      [7, 9, 12],
      { gloss: -0.88 },
    )
  const parts = new Parts().join(bake(kit, day))
  strip(parts.part('Sıva'), nodes)
  nodes.push({ name: 'Merdiven penceresi', origin: undefined, parts: parts.parts })
}
// The wall was open between the ceiling below and the floor above.
function strip(out, nodes) {
  const tones = nodes
    .filter(({ name }) => / \| Yapı$/.test(name))
    .flatMap(({ parts }) => {
      const part = parts.get('Sıva'),
        { p, c, i } = part,
        seen = []
      for (const t of every(part)) {
        const { n, at } = facing(part, t)
        if (n[1] > -0.98 || Math.abs(at[1] - FACE) > 0.05) continue
        for (const v of [i[t], i[t + 1], i[t + 2]])
          if (p[v * 3] > SIDES[0] - 0.1 && p[v * 3] < SIDES[1] + 0.1)
            seen.push([p[v * 3], p[v * 3 + 2], [...c.slice(v * 4, v * 4 + 3)]])
      }
      return seen
    })
  const near = (x, z) =>
    tones
      .filter(([, h]) => Math.abs(h - z) < 1)
      .reduce((best, q) => (Math.abs(q[0] - x) < Math.abs(best[0] - x) ? q : best))[2]
  for (const [a, b] of [
    [SIDES[0], PANE.x[0]],
    [PANE.x[1], SIDES[1]],
  ])
    for (let k = 0; k < 4; k++) {
      const [l, r] = [a + ((b - a) * k) / 4, a + ((b - a) * (k + 1)) / 4],
        first = out.p.length / 3
      for (const [x, z] of [
        [l, GAP[0]],
        [r, GAP[0]],
        [r, GAP[1]],
        [l, GAP[1]],
      ]) {
        out.p.push(x, FACE, z)
        out.t.push(x * 0.004, -z * 0.004)
        out.c.push(...near(x, z), 255)
      }
      out.i.push(first, first + 1, first + 2, first, first + 2, first + 3)
    }
}
