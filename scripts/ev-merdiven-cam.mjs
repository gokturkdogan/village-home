// One tall pane of smoked glass lights each of the two stairs, from the landing up to the ceiling.
// Below it takes the place of two small windows that stood above each other, above that of the
// window which the landing cut in half. Sizes are plan centimetres.
import { STAIR } from '../src/genis.ts'
import { Kit } from './avlu-kati.mjs'
import { OAK } from './ev-esya.mjs'
import { bake } from './ev-isik.mjs'
import { Parts, blank, carry, every, pieces, recut } from './ev-parca.mjs'

// The openings end in the gaps between two slats of the front. Both start 12 cm above the landing
// and end 24 cm below the ceiling. Over the attic stairs that is the sloping roof.
export const PANE = { x: [505.85, 610.85], z: [165, 566] },
  TOP = { x: PANE.x.map((v) => v - STAIR), z: [471, 702] }
const WALL = [930, 962],
  // The inner face of the wall, open between the two storeys, and the walls beside the stairs.
  FACE = 935,
  GAP = [284, 306],
  SIDES = [460, 660],
  // Over the attic landing the wall of the roof stands 1 cm further in. All of it does now.
  INNER = 934,
  LANDING = 459,
  // The slats around the upper pane: the first one, the roof of the porch and the eaves.
  BAND = { x: SIDES[0] - STAIR + 16, count: 33, z: [262, 714] },
  // The boards of the front end here. The wall of the roof stands 6 cm behind them.
  BOARDS = 621,
  // Plaster beside the stairs in the light of the lamps.
  PLAIN = [140, 113, 77],
  // The window that was there.
  OLD = { x: [299, 393], z: [360, 518] }

const middle = (q, k) => q.reduce((sum, v) => sum + v[k], 0) / q.length
// Takes everything out of an opening: walls, boards, slats and the old windows.
function open(part, { x, z }) {
  const box = [x, WALL, z]
  return recut(
    part,
    (q) =>
      box.every(
        ([a, b], k) => Math.max(...q.map((v) => v[k])) > a && Math.min(...q.map((v) => v[k])) < b,
      ) && [...x.map((at) => [0, at]), ...z.map((at) => [2, at])],
    (q) => (box.every(([a, b], k) => middle(q, k) > a && middle(q, k) < b) ? null : q),
  )
}
export function cutPane(nodes, pane = PANE, where = / \| Yapı$/) {
  for (const node of nodes)
    if (where.test(node.name))
      for (const [material, part] of node.parts) node.parts.set(material, open(part, pane))
}

// Daylight from the pane itself: the sill gets most of it, the board above it least.
const day = {
  measure: (_, n) => {
    const k = 0.78 + 0.26 * Math.max(0, n[2]) - 0.26 * Math.max(0, -n[2]) - 0.1 * Math.max(0, -n[1])
    return [k, k * 0.98, k * 0.94]
  },
}
function glaze(kit, { x: [x0, x1], z: [z0, z1] }, face) {
  const lining = 2.6,
    wood = { cell: 40, soft: 0.25, shade: false, gloss: 0.01 }
  // Oak boards line the wall and stand out a finger's width.
  for (const x of [
    [x0, x0 + lining],
    [x1 - lining, x1],
  ])
    kit.box('Meşe', x, [face - 1.4, 946], [z0, z1], OAK, wood)
  kit.box('Meşe', [x0 - 1.6, x1 + 1.6], [face - 4, 946], [z0 - 1.2, z0 + lining], OAK, {
    ...wood,
    grain: 'x',
  })
  kit.box('Meşe', [x0 + lining, x1 - lining], [face - 1.4, 946], [z1 - lining, z1], OAK, {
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
}
// Runs after the rooms got their light.
export function pane(nodes) {
  const kit = new Kit()
  glaze(kit, PANE, FACE)
  const parts = new Parts().join(bake(kit, day))
  // The wall was open between the ceiling below and the floor above.
  for (const x of [
    [SIDES[0], PANE.x[0]],
    [PANE.x[1], SIDES[1]],
  ])
    plate(parts.part('Sıva'), x, FACE, GAP, -1)
  nodes.push({ name: 'Merdiven penceresi', origin: undefined, parts: parts.parts })
  // Upstairs the wall beside the stairs stands 1 cm further back. The floor boards showed there as
  // a dark line. Its plaster runs on instead.
  const { parts: ground } = nodes.find(({ name }) => name === 'Zemin | Yapı'),
    [a, b] = [SIDES[0] - 1, SIDES[0]],
    ledge = (q, n) =>
      n[2] > 0.98 &&
      Math.abs(q[0][2] - GAP[1]) < 0.1 &&
      Math.max(...q.map((v) => v[0])) > a &&
      Math.min(...q.map((v) => v[0])) < b &&
      Math.max(...q.map((v) => v[1])) > 614 && [
        [0, a],
        [0, b],
        [1, 614],
        [1, FACE],
      ],
    on = (q) => middle(q, 0) > a && middle(q, 0) < b && middle(q, 1) > 614 && middle(q, 1) < FACE
  ground.set(
    'Meşe döşeme',
    recut(ground.get('Meşe döşeme'), ledge, (q) => (on(q) ? null : q)),
  )
  ground.set(
    'Sıva',
    recut(ground.get('Sıva'), ledge, (q) =>
      on(q) ? q.map((v) => [...v.slice(0, 5), ...PLAIN, v[8]]) : q,
    ),
  )
}
// The same pane above the landing of the attic stairs, with the same band of slats around it.
export function topPane(nodes) {
  const upper = nodes.find(({ name }) => name === 'Üst kat | Yapı'),
    roof = nodes.find(({ name }) => name.startsWith('Çatı | Taşıyıcılar'))
  // The frame, handle and sill of the old window.
  for (const [material, part] of upper.parts) {
    if (material !== 'Renk' && material !== 'Meşe') continue
    const rest = blank()
    for (const { tris, low, high } of pieces(part))
      if (
        !(
          low[0] > 294 &&
          high[0] < 398 &&
          low[1] > 930 &&
          high[1] < 960 &&
          low[2] > 356 &&
          high[2] < 519
        )
      )
        carry(part, tris, rest, [0, 0, 0])
    upper.parts.set(material, rest)
  }
  slats(upper)
  cutPane([upper, roof], TOP, /./)
  // The wall closes below the pane, inside and behind the slats.
  const walls = upper.parts.get('Sıva')
  plate(walls, OLD.x, FACE, [OLD.z[0], TOP.z[0]], -1)
  plate(walls, OLD.x, 955, [OLD.z[0], TOP.z[0]], 1, [20, 13, 7])
  for (const node of [upper, roof])
    node.parts.set(
      'Sıva',
      recut(
        node.parts.get('Sıva'),
        (q, n) =>
          n[1] < -0.98 &&
          Math.abs(q[0][1] - FACE) < 0.1 &&
          middle(q, 0) > SIDES[0] - STAIR - 5 &&
          middle(q, 0) < SIDES[1] - STAIR + 9 &&
          Math.max(...q.map((v) => v[2])) > LANDING && [[2, LANDING]],
        (q) => (middle(q, 2) > LANDING ? q.map((v) => v.with(1, INNER)) : q),
      ),
    )
  // The edge of the floor boards of the attic showed as a dark line across the walls.
  upper.parts.set(
    'Meşe döşeme',
    recut(
      upper.parts.get('Meşe döşeme'),
      (q, n) =>
        Math.abs(n[0]) > 0.98 &&
        SIDES.some((x) => Math.abs(x - STAIR - q[0][0]) < 0.1) &&
        q.every((v) => v[1] > 614 && v[2] > 610.9 && v[2] < 612.1) &&
        [],
      () => null,
    ),
  )
  const kit = new Kit()
  glaze(kit, TOP, INNER)
  // Above the boards of the front a frame of its own carries the slats.
  const [x0, x1] = [BAND.x, BAND.x + BAND.count * 5 - 0.3],
    dark = OAK.map((v) => v * 0.7),
    plain = { cell: 60, shade: false }
  for (const [x, z] of [
    [
      [x0, TOP.x[0]],
      [BOARDS - 6, BAND.z[1]],
    ],
    [
      [TOP.x[1], x1],
      [BOARDS - 6, BAND.z[1]],
    ],
    [TOP.x, [TOP.z[1], BAND.z[1]]],
  ])
    kit.box('Meşe', x, [951, 957], z, dark, plain)
  nodes.push({ name: 'Çatı merdiveni penceresi', origin: undefined, parts: bake(kit, day).parts })
}
// Copies of a slat beside the lower pane. Below the eaves they lie in the shade of the roof.
function slats(upper) {
  const wood = upper.parts.get('Meşe'),
    one = pieces(wood).find(
      ({ low, high }) =>
        low[1] > 956.5 && Math.abs(low[0] - SIDES[0] - 16) < 0.2 && high[2] - low[2] > 300,
    ),
    all = blank(),
    [z0, z1] = BAND.z
  for (let k = 0; k < BAND.count; k++)
    carry(wood, one.tris, all, ([x, y, z]) => [
      x - one.low[0] + BAND.x + k * 5,
      y,
      z0 + ((z - one.low[2]) / (one.high[2] - one.low[2])) * (z1 - z0),
    ])
  const shade = [BOARDS, 655, 685],
    lit = (z) => 1 - 0.42 * Math.min(1, Math.max(0, (z - BOARDS) / (z1 - BOARDS))) ** 1.4
  const done = recut(
    all,
    () => shade.map((z) => [2, z]),
    (q) => q.map((v) => v.map((c, k) => (k > 4 && k < 8 ? c * lit(v[2]) : c))),
  )
  carry(done, every(done), wood, [0, 0, 0])
}
// A flat piece of wall across y that faces `way`. Inside it gets its light with the walls around it
// in scripts/ev-merdiven-led.mjs.
function plate(out, [x0, x1], y, [z0, z1], way, colour = PLAIN) {
  const first = out.p.length / 3
  for (const [x, z] of [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]) {
    out.p.push(x, y, z)
    out.t.push(x * 0.004, -z * 0.004)
    out.c.push(...colour, 255)
  }
  out.i.push(...(way > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => first + k))
}
