// The parents' suite over the back garden: bedroom, dressing room and bath, one behind the other.
// The wall to the children's room moved toward it, so the bedroom looks out through one glass wall
// from side to side. Runs after scripts/ev-merdiven.mjs and before the light of
// scripts/ev-ust.mjs. Sizes are plan centimetres.
import { Kit } from './avlu-kati.mjs'
import { take } from './ev-esya.mjs'
import { Parts, blank, carry, every, pieces, recut, trim } from './ev-parca.mjs'
import { bedroom } from './ev-ebeveyn-oda.mjs'
import { dressing } from './ev-ebeveyn-giyinme.mjs'
import { bath } from './ev-ebeveyn-banyo.mjs'

export const FLOOR = 306,
  ROOF = 590,
  // The glass wall: from the new wall to the outer one and from the floor to the ceiling.
  GLASS = { x: [275, 1086], z: [FLOOR, ROOF], posts: [275 + 811 / 3, 275 + (2 * 811) / 3] }
const HIGH = 530, // top of the openings
  // Walls as boxes with their openings. `bare` names sides that are never seen or stand already.
  WALLS = [
    // Between the hall and both bedrooms.
    {
      x: [-87, 716],
      y: [383, 396],
      holes: [
        [132, 236],
        [284, 381],
      ],
    },
    // Between children and parents.
    { x: [262, 275], y: [-86, 383], along: 'y' },
    // The bed stands in a recess. Beside it the dressing room begins.
    { x: [703, 716], y: [300, 396], along: 'y' },
    { x: [716, 1086], y: [300, 313], holes: [[745, 845]] },
    { x: [703, 716], y: [300, 313], bare: '+y' },
    // The end of the hall. Further on this is the wall of the lower stairs.
    { x: [660, 673], y: [396, 614], along: 'y' },
    { x: [660, 673], y: [614, 935], along: 'y', bare: '-x' },
    { x: [673, 1086], y: [632, 645], holes: [[745, 845]] },
  ],
  // Doors keep their frames. That of the children is now the one of the parents, whose old one
  // moved along the hall to the smaller room.
  DOOR = { from: [526, 642], by: -400 }

// A flat piece of plaster. `way` is the side it faces along `axis`.
function plate(out, axis, at, way, u, v) {
  const first = out.p.length / 3,
    [a, b] = [0, 1, 2].filter((k) => k !== axis)
  for (const [p, q] of [
    [u[0], v[0]],
    [u[1], v[0]],
    [u[1], v[1]],
    [u[0], v[1]],
  ]) {
    const c = [0, 0, 0]
    c[axis] = at
    c[a] = p
    c[b] = q
    out.p.push(...c)
    out.t.push((axis === 2 ? c[0] : c[0] + c[1]) * 0.004, (axis === 2 ? c[1] : -c[2]) * 0.004)
    out.c.push(124, 95, 65, 255)
  }
  // The plan mirrors the model. See facing() in scripts/ev-parca.mjs.
  const plain = (axis === 1) === way > 0
  out.i.push(...(plain ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => first + k))
}
function box(out, lows, highs, bare = '') {
  for (let k = 0; k < 3; k++) {
    const [a, b] = [0, 1, 2].filter((q) => q !== k)
    for (const way of [-1, 1])
      if (!bare.includes((way < 0 ? '-' : '+') + 'xyz'[k]))
        plate(out, k, way < 0 ? lows[k] : highs[k], way, [lows[a], highs[a]], [lows[b], highs[b]])
  }
}
function build(out) {
  for (const { x, y, holes = [], along = 'x', bare = '' } of WALLS) {
    const ends = [x[0], ...holes.flat(), x[1]],
      runs = []
    for (let k = 0; k < ends.length; k += 2) runs.push([ends[k], ends[k + 1]])
    const hidden = bare + '-z+z' + (along === 'y' ? '-y+y' : '-x+x')
    for (const [n, run] of runs.entries()) {
      // The sides of an opening are seen, the ends of a wall are not.
      const open = (n > 0 ? '-x' : '') + (n < runs.length - 1 ? '+x' : ''),
        skip = hidden
          .replace(open.includes('-x') ? '-x' : '#', '')
          .replace(open.includes('+x') ? '+x' : '#', '')
      box(out, [run[0], y[0], FLOOR], [run[1], y[1], ROOF], skip)
      // The skirting of the old rooms goes on along the hall and the children's room.
      const foot = (lows, highs, sides) => box(out, lows, highs, sides)
      if (along === 'x' && y[0] === 383 && run[0] < 660) {
        const end = Math.min(run[1], 660)
        foot([run[0], 396, FLOOR], [end, 397, 315], '-z-y')
        if (run[0] < 262) foot([run[0], 382, FLOOR], [Math.min(end, 262), 383, 315], '-z+y')
      }
      if (x[0] === 262) foot([261, y[0], FLOOR], [262, y[1], 315], '-z+x-y+y')
      if (x[0] === 660 && y[0] === 396) foot([659, 397, FLOOR], [660, 614, 315], '-z+x-y+y')
    }
    for (const [a, b] of holes) box(out, [a, y[0], HIGH], [b, y[1], ROOF], '+z-x+x')
  }
}

const mid = (q, k) => q.reduce((sum, v) => sum + v[k], 0) / q.length
// Takes the back wall out of the opening of the glass.
function pierce(part) {
  const wall = [GLASS.x, [-112, -85.99], GLASS.z]
  return recut(
    part,
    (q) =>
      wall.every(
        ([a, b], k) =>
          Math.max(...q.map((v) => v[k])) > a + 0.01 && Math.min(...q.map((v) => v[k])) < b - 0.005,
      ) && [...GLASS.x.map((at) => [0, at]), ...GLASS.z.map((at) => [2, at])],
    (q) => (wall.every(([a, b], k) => mid(q, k) > a && mid(q, k) < b) ? null : q),
  )
}
// Keeps the pieces `keep` returns true for, or moves them by the [dx, dy] it returns.
function sort(parts, keep) {
  for (const [material, part] of parts) {
    const out = blank()
    for (const q of pieces(part)) {
      const d = keep(q, material)
      if (d) carry(part, q.tris, out, d === true ? [0, 0, 0] : [...d, 0])
    }
    parts.set(material, out)
  }
}

function clear(nodes) {
  const named = (start) => nodes.find(({ name }) => name.startsWith(start)),
    upper = named('Üst kat | Yapı'),
    walls = named('Üst kat | Bölmeler'),
    hall = named('Üst kat | Koridor')
  // The window of the old bedroom with its curtains.
  sort(
    upper.parts,
    ({ low, high }, material) =>
      material === 'Sıva' ||
      material === 'Meşe döşeme' ||
      !(low[0] > 750 && high[0] < 1020 && high[1] < -70 && low[1] > -111 && high[2] < 562),
  )
  for (const { parts } of [upper, named('Zemin')]) parts.set('Sıva', pierce(parts.get('Sıva')))
  // Between the stairs and the old bath the wall was hollow. Its face toward the hall goes.
  upper.parts.set(
    'Sıva',
    recut(
      upper.parts.get('Sıva'),
      (q) =>
        q.every((v) => Math.abs(v[1] - 614) < 0.6 && v[2] < 590.5) &&
        Math.max(...q.map((v) => v[0])) > 660 && [[0, 660]],
      (q) => (mid(q, 0) > 660 ? null : q),
    ),
  )
  // All walls but the one of the shared bath are drawn anew, their lamps and frames stay or move.
  const bare = ([x, y]) => (x > 458 && y < 396) || x > 700
  sort(walls.parts, (q, material) => {
    const { low, high, mid: at } = q
    if (material === 'Sıva' && high[0] - low[0] > 20 && high[2] - low[2] > 200) return true
    if (material === 'Meşe' && low[2] > 570) return low[0] < 0
    if (low[0] > DOOR.from[0] - 1 && high[0] < DOOR.from[1] + 1 && low[1] > 380) return [DOOR.by, 0]
    if (bare(at)) return false
    // The second row of lamps of the children came too close to the new wall.
    return at[1] < 383 && at[0] > 200 && low[2] > 580 ? [-62, 0] : true
  })
  const old = walls.parts.get('Sıva'),
    rest = blank()
  for (let t = 0; t < old.i.length; t += 3) {
    const v = [0, 1, 2].map((k) => old.i[t + k] * 3),
      // The rings around the lamps, but not the tops of the old walls.
      small =
        v.every((k) => old.p[k + 2] > 588.5) && v.some((k) => Math.abs(old.p[k + 2] - ROOF) > 0.05)
    if (small || v.every((k) => old.p[k] < 240 && old.p[k + 1] > 600)) carry(old, [t], rest, [0, 0, 0])
  }
  build(rest)
  walls.parts.set('Sıva', rest)
  const oak = walls.parts.get('Meşe'),
    beams = blank()
  for (const { tris, low } of pieces(oak)) {
    const piece = low[2] > 570 ? trim(oak, tris, 0, 262) : oak
    carry(piece, piece === oak ? tris : every(piece), beams, [0, 0, 0])
  }
  walls.parts.set('Meşe', beams)
  // The old bath goes, and the lamp in the hall makes room for the door of the children.
  sort(hall.parts, ({ mid: [x, y], low }) => {
    if (x > 700 && y > 600) return false
    return y < 415 && x > 170 && x < 196 && low[2] > 450 ? [77, 0] : true
  })
}

// The things of the children move together. Nothing is lost but bare floor.
function children(node) {
  sort(node.parts, ({ mid: [x, y], low }) => {
    // One front of the window seat had slipped a metre to the side.
    if (x > 290 && x < 330 && y < -30) return [-100, 0]
    if (x > 330) return [-183, 24]
    if (x > 95 && x < 275 && y > 90 && y < 270 && low[2] < 320) return [-85, 0]
    if (x > 130 && x < 185 && y > 80 && y < 135 && low[2] > 480) return [-68, 0]
    return true
  })
}

const METAL = [4.6, 4.6, 4.8]
// Three sheets of lightly smoked glass in a frame as slim as a finger.
function glaze(kit) {
  const [x0, x1] = GLASS.x,
    [z0, z1] = GLASS.z,
    slim = { cell: 90, soft: 0.3, shade: false, gloss: 0.05 },
    joints = GLASS.posts,
    y = [-107, -94]
  kit.box('Renk', [x0, x1], y, [z0 - 0.4, z0 + 2.6], METAL, slim)
  kit.box('Renk', [x0, x1], y, [z1 - 4.6, z1 + 1], METAL, slim)
  // The sides line the whole depth of the wall.
  kit.box('Renk', [x0 - 1, x0 + 4], [-108, -86], [z0, z1], METAL, slim)
  kit.box('Renk', [x1 - 4, x1 + 1], [-108, -86], [z0, z1], METAL, slim)
  for (const x of joints) kit.box('Renk', [x - 1.4, x + 1.4], [-103, -96.4], [z0, z1], METAL, slim)
  // Outside a thin flashing covers the edges of the plaster.
  for (const z of [
    [z0 - 5, z0 + 1.4],
    [z1 - 3, z1 + 5],
  ])
    kit.box('Renk', [x0 - 5, x1 + 5], [-111.5, -105], z, METAL, slim)
  for (const x of [
    [x0 - 5, x0 + 2],
    [x1 - 2, x1 + 5],
  ])
    kit.box('Renk', x, [-111.5, -105], [z0, z1], METAL, slim)
  const edges = [x0 + 3.6, ...joints.flatMap((x) => [x - 1.2, x + 1.2]), x1 - 3.6]
  for (let k = 0; k < edges.length; k += 2)
    for (const at of [-101.6, -100.8, -98.6, -97.8])
      kit.face(
        'Cam',
        [
          [edges[k], at, z0 + 2.2],
          [edges[k + 1], at, z0 + 2.2],
          [edges[k + 1], at, z1 - 4.2],
          [edges[k], at, z1 - 4.2],
        ],
        [0, 1, 0],
        [9, 11, 14],
        { gloss: -0.58 },
      )
}

// Returns what scripts/ev-ust.mjs has to light: the kits with the node each belongs to, finished
// things of the old room, and the new lamps.
export function suite(nodes) {
  const at = nodes.findIndex(({ name }) => name.startsWith('Ebeveyn')),
    room = nodes[at],
    tree = take(
      room,
      [940, 1100, -130, 20, 300, 540],
      [1023, -52, FLOOR],
      (_, { mid }) => mid[2] < 406 && (mid[0] < 990 || mid[1] > -20),
    )
  clear(nodes)
  children(nodes.find(({ name }) => name.startsWith('Çocuk')))
  const kits = {
      glass: new Kit(),
      room: new Kit(),
      soft: new Kit(),
      dressing: new Kit(),
      bath: new Kit(),
    },
    made = new Parts(),
    lamps = []
  glaze(kits.glass)
  const upstairs = (kit, draw) =>
    kit.at(
      [0, 0, FLOOR],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      draw,
    )
  upstairs(kits.room, () => upstairs(kits.soft, () => bedroom(kits.room, kits.soft, made, tree, lamps)))
  upstairs(kits.dressing, () => dressing(kits.dressing, lamps))
  upstairs(kits.bath, () => bath(kits.bath, lamps))
  const node = (name, parts = new Map()) => ({ name, origin: undefined, parts })
  const own = [
    node('Ebeveyn odası', made.parts),
    node('Ebeveyn giyinme odası'),
    node('Ebeveyn banyosu'),
    node('Ebeveyn odasının camı'),
  ]
  nodes.splice(at, 1, ...own)
  return {
    lamps,
    kits: [
      [own[0], kits.room, true],
      [own[0], kits.soft, false],
      [own[1], kits.dressing, true],
      [own[2], kits.bath, false],
      [own[3], kits.glass, true],
    ],
  }
}
