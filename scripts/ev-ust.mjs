// New light in the rooms upstairs. Their furniture moved with the walls, so the shadows that the
// old plan had left on floor, walls and ceiling lay in the wrong places. Bathrooms and stairs
// moved as a whole and keep theirs. Sizes are plan centimetres.
import { Rooms, WARM } from './ev-isik.mjs'
import { every, pieces } from './ev-parca.mjs'
import { relight } from './ev-ic.mjs'

const FLOOR = 306,
  ROOF = 590,
  EDGES = [
    [-87, 230, 245, 445, 458, 660, 703, 716, 1086],
    [-86, 383, 396, 598, 609, 615, 935],
    [FLOOR, ROOF],
  ],
  TINTS = { floor: [100, 60, 28], roof: [134, 110, 83], wall: [124, 98, 70] }
const inside = ([x, y, z], n) =>
  x > -87 &&
  x < 1086 &&
  y > -86 &&
  y < 935 &&
  z > FLOOR &&
  z < ROOF &&
  // Beside the stairs to the attic only the new boards below them ask for light.
  !(y > 609 && x < 458 && !(n[2] > 0.9 && x > 245 && y > 615)) &&
  !(y > 598 && x > 703)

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
export function upper(nodes) {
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
  // The lamp above the landing hangs below this floor, and its light fills the stairwell.
  const landing = { at: [560, 790, 345], tone: WARM, power: 0.45 },
    light = new Rooms(solids, [...shining(here), landing], 24)
  // The boards upstairs belong to the node of the ground floor.
  for (const { name, parts } of here)
    if (/ \| (Yapı|Bölmeler)$/.test(name))
      for (const material of ['Sıva', 'Meşe döşeme'])
        if (parts.has(material))
          parts.set(material, relight(parts.get(material), light, inside, TINTS, EDGES))
}
