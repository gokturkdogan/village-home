// What all share upstairs: the bath beside the stairs and the laundry at the end of the hall.
// Takes the old ones and the rug of the hall out of the model and draws the new ones. Runs after scripts/ev-ebeveyn.mjs
// and before the light of scripts/ev-ust.mjs. Sizes are plan centimetres.
import { Kit } from './avlu-kati.mjs'
import { blank, carry, every, facing, pieces } from './ev-parca.mjs'
import { doors, laundry } from './ev-camasir.mjs'
import { box } from './ev-ebeveyn.mjs'
import { X, Y, shared } from './ev-ortak-banyo.mjs'
import { runner } from './ev-yolluk.mjs'

const FLOOR = 306

// Keeps the pieces for which `keep` is true.
function sift(node, keep, only) {
  let gone = 0
  for (const [material, part] of node.parts) {
    if (only && material !== only) continue
    const out = blank()
    for (const q of pieces(part))
      if (keep(q, material)) carry(part, q.tris, out, [0, 0, 0])
      else gone++
    node.parts.set(material, out)
  }
  return gone
}
function clear(nodes) {
  const named = (start) => nodes.find(({ name }) => name.startsWith(start)),
    hall = named('Üst kat | Koridor'),
    walls = named('Üst kat | Bölmeler')
  const gone = sift(hall, ({ mid: [x, y] }) => !(x < 232 && y > 622) && !(x < 0 && y > 396 && y < 600))
  if (gone < 300) throw new Error('Eski banyo ve dolap bulunamadı ' + gone)
  // The picture of the old rug was drawn out to five metres.
  if (!hall.parts.delete('Kilim')) throw new Error('Holün eski halısı bulunamadı')
  // The old lamps of the bath hang above its new ceiling.
  for (const material of ['Renk', 'Sıva'])
    sift(
      walls,
      ({ mid: [x, y, z], high, low }) =>
        !(x > X[0] && x < X[1] && y > Y[0] && z > 580 && high[0] - low[0] < 20),
      material,
    )
  // Where the plan was stretched, the left side of the door frame had stayed behind in the hall,
  // one metre beside the door. It goes back to its place.
  const oak = walls.parts.get('Meşe'),
    out = blank(),
    side = [],
    head = [],
    rest = []
  for (const t of every(oak)) {
    const { n, at } = facing(oak, t),
      low = Math.min(...[0, 1, 2].map((k) => oak.p[oak.i[t + k] * 3]))
    if (at[1] < 606.5 || at[1] > 609 || low > 98 || n[1] > -0.9) rest.push(t)
    else (low > -2 && at[0] < 8 && at[2] < 529 ? side : head).push(t)
  }
  if (!side.length || !head.length) throw new Error('Banyo kapısının kasası bulunamadı')
  carry(oak, rest, out, [0, 0, 0])
  carry(oak, side, out, [100, 0, 0])
  carry(oak, head, out, ([x, y, z]) => [x > 209.9 ? x : 99 + ((x + 1) * 111) / 211, y, z])
  walls.parts.set('Meşe', out)
  // For the same reason the wall there had no face toward the hall, from the old side of the door
  // to the new one.
  const plaster = walls.parts.get('Sıva')
  box(plaster, [5, 609, FLOOR], [105, 622, 530], '-z+z-x+x+y')
  box(plaster, [5, 608, FLOOR], [105, 609, 315], '-z-x+x+y')
  return hall
}

// Adds the kits and lamps of both to what scripts/ev-ust.mjs has to light.
export function common(nodes, rooms) {
  const hall = clear(nodes),
    bath = { name: 'Ortak banyo', origin: undefined, parts: new Map() },
    upstairs = (draw) => {
      const kit = new Kit()
      kit.at(
        [0, 0, FLOOR],
        [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        () => draw(kit, rooms.lamps),
      )
      return kit
    }
  const hinged = doors.map(({ name, at, draw }) => [
    { name, origin: [...at, FLOOR], parts: new Map() },
    upstairs(draw),
    false,
  ])
  nodes.splice(nodes.indexOf(hall) + 1, 0, bath, ...hinged.map(([node]) => node))
  rooms.kits.push(
    [bath, upstairs(shared), false],
    [hall, upstairs(laundry), false],
    [hall, upstairs(runner), false],
    ...hinged,
  )
  return rooms
}
