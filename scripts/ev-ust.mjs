// New light in the rooms upstairs. Their furniture moved with the walls, so the shadows that the
// old plan had left on floor, walls and ceiling lay in the wrong places. The shared bath and the
// stairs moved as a whole and keep theirs, the suite of the parents is lit here for the first
// time. Sizes are plan centimetres.
import { Rooms, WARM, bake } from './ev-isik.mjs'
import { Parts, every, pieces } from './ev-parca.mjs'
import { reflect } from './ev-ebeveyn-ayna.mjs'
import { relight } from './ev-ic.mjs'

const FLOOR = 306,
  ROOF = 590,
  EDGES = [
    [-87, 230, 245, 262, 275, 445, 660, 673, 703, 716, 1086],
    [-86, 300, 313, 383, 396, 609, 615, 632, 645, 935],
    [FLOOR, ROOF],
  ],
  TINTS = { floor: [100, 60, 28], roof: [134, 110, 83], wall: [124, 98, 70] }
const inside = ([x, y, z], n) =>
  x > -87 &&
  x < 1086 &&
  // In front of the glass of the parents the floor runs on into the depth of the wall.
  y > (x > 275 ? -98 : -86) &&
  y < 935 &&
  z > FLOOR &&
  z < ROOF &&
  // Beside the stairs to the attic only the new boards below them ask for light.
  !(y > 609 && x < 458 && !(n[2] > 0.9 && x > 245 && y > 615)) &&
  // Stone covers the walls of the parents' bath.
  !(y > 632 && x > 660)

// Lamps are found by the colours the model gives to whatever shines.
const SPOT = '244,238,211',
  GLOBE = '209,198,171',
  STRIP = '233,204,83'
function shining(nodes) {
  const lamps = []
  for (const { parts } of nodes) {
    const part = parts.get('Renk')
    if (!part) continue
    for (const { tris, low, high, mid } of pieces(part)) {
      const v = part.i[tris[0]] * 4,
        colour = [part.c[v], part.c[v + 1], part.c[v + 2]].join(),
        size = high.map((c, k) => c - low[k])
      if (Math.max(...size) < 5 || mid[2] < FLOOR || mid[2] > ROOF) continue
      if (colour === SPOT && mid[2] > ROOF - 4)
        lamps.push({ at: [mid[0], mid[1], ROOF - 2], tone: WARM, power: 1.7, dir: [0, 0, -1], beam: 3 })
      else if (colour === SPOT)
        lamps.push({
          at: [mid[0], mid[1], low[2] - 2],
          tone: WARM,
          power: 0.3,
          dir: [0, 0, -1],
          beam: 0.6,
        })
      else if (colour === GLOBE) lamps.push({ at: mid, tone: WARM, power: 0.16 })
      else if (colour === STRIP) {
        const k = size.indexOf(Math.max(...size)),
          count = Math.max(1, Math.round(size[k] / 45))
        for (let n = 0; n < count; n++) {
          const at = [...mid]
          at[k] = low[k] + ((n + 0.5) * size[k]) / count
          lamps.push({ at, tone: [1, 0.8, 0.45], power: 0.05 })
        }
      }
    }
  }
  return lamps
}
// `rooms` comes from scripts/ev-ebeveyn.mjs: kits with the node each belongs to, and their lamps.
export function upper(nodes, rooms) {
  const here = nodes.filter(({ name }) => /^(Zemin|Üst kat|Ebeveyn|Çocuk)/.test(name)),
    solids = []
  for (const { name, parts } of here)
    for (const [material, part] of parts) {
      if (material === 'Cam') continue
      const own = / \| (Yapı|Bölmeler)$/.test(name) && /^(Sıva|Meşe döşeme)$/.test(material)
      for (const { tris, low, high } of own
        ? [{ tris: every(part), low: [0, 0, FLOOR], high: [900, 900, ROOF] }]
        : pieces(part)) {
        // Leaves and other crumbs hardly shade a room, rugs not at all.
        if (
          Math.max(...high.map((c, k) => c - low[k])) < 12 ||
          high[2] < FLOOR + 3 ||
          low[2] > ROOF - 0.5
        )
          continue
        for (const t of tris)
          for (let k = 0; k < 3; k++) {
            const v = part.i[t + k] * 3
            solids.push([part.p[v], part.p[v + 1], part.p[v + 2]])
          }
      }
    }
  for (const [, kit] of rooms.kits) for (const p of kit.solids) solids.push(p)
  // The lamp above the landing hangs below this floor, and its light fills the stairwell.
  const landing = { at: [560, 790, 345], tone: WARM, power: 0.45 },
    light = new Rooms(solids, [...shining(here), landing, ...rooms.lamps], 24)
  // The boards upstairs belong to the node of the ground floor.
  for (const { name, parts } of here)
    if (/ \| (Yapı|Bölmeler)$/.test(name))
      for (const material of ['Sıva', 'Meşe döşeme'])
        if (parts.has(material))
          parts.set(material, relight(parts.get(material), light, inside, TINTS, EDGES))
  const views = [],
    done = rooms.kits.map(([node, kit, small]) => {
      const made = bake(kit, light, { small })
      for (const view of kit.views ?? []) views.push({ ...view, ...made.parts.get('Renk') })
      return [node, made]
    })
  reflect(
    views,
    [...here, ...done.map(([, made]) => made)].map(({ parts }) => parts),
  )
  // A door that turns has its hinge as origin.
  for (const [node, made] of done)
    node.parts = new Parts().join(node).join(
      made,
      node.origin?.map((v) => -v),
    ).parts
}
