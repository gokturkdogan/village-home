// Small, measured corrections to the supplied walk grid. walk.bin itself never changes.
// Bounds are design centimetres and each area must have a real floor and headroom in
// the GLB (checked in tests/map.test.mjs). Never use this to bridge a gap or a wall.
import { COLUMNS, WEST } from './world.ts'
export type Patch = { name: string; x: [number, number]; y: [number, number]; z: number }
export const patches: Patch[] = [
  // Open alcove under the upper stair flight, entered from the living area. It ends
  // where the soffit drops below 188 cm and stays clear of the lower flight's railing.
  { name: 'Merdiven altı', x: [356, 432], y: [512, 656], z: 0 },
  // The longer front garden. The wall stands on Y 1620 and only the gates cross it.
  { name: 'Giriş yolu', x: [504, 632], y: [1304, 1588], z: -47 },
  { name: 'Bahçe kapısı', x: [516, 620], y: [1588, 1652], z: -47 },
  { name: 'Kapı önü', x: [504, 632], y: [1652, 1788], z: -47 },
  { name: 'Araç yolu', x: [-612, -180], y: [1524, 1588], z: -46 },
  { name: 'Araç kapısı', x: [-600, -192], y: [1588, 1652], z: -46 },
  { name: 'Araç kapısı önü', x: [-612, -180], y: [1652, 1852], z: -46 },
  { name: 'Ön bahçe', x: [-932, 1812], y: [1524, 1588], z: -49 },
  { name: 'Duvar dışı', x: [-932, 1812], y: [1652, 1852], z: -49 },
  // The kitchen garden and the ground beside it, up to the left wall on X -1464.
  { name: 'Ardiye', x: [-1287, -1085], y: [1210, 1464], z: -45 },
  { name: 'Sebze bahçesi', x: [-1432, -932], y: [-688, 1588], z: -49 },
  { name: 'Kaldırılan ağacın yeri', x: [-932, -640], y: [956, 1220], z: -49 },
  { name: 'Sol duvarın dışı', x: [-1432, -932], y: [1652, 1852], z: -49 },
  // Where the old fence, the wood store and the three trees stood.
  { name: 'Eski çit hattı', x: [-24, 1492], y: [1304, 1356], z: -49 },
  { name: 'Odunluğun eski yeri', x: [1308, 1596], y: [692, 916], z: -49 },
  { name: 'Ağaçların eski yeri', x: [864, 1620], y: [1032, 1256], z: -49 },
  { name: 'Ağaçların eski yeri, ev yanı', x: [1088, 1620], y: [992, 1032], z: -49 },
]
// Ground taken by what scripts/avlu.mjs adds or moves, with room for the visitor. Split logs,
// the bone and the ball lie flat and can be stepped over.
type Box = { name: string; x: [number, number]; y: [number, number] }
type Disc = { name: string; at: [number, number]; r: number }
export const blocks: (Box | Disc)[] = [
  { name: 'Odunluk', x: [1600, 1824], y: [628, 980] },
  { name: 'Kütük', at: [1478, 800], r: 40 },
  { name: 'Balta sapı', at: [1448, 836], r: 24 },
  { name: 'Odun sepeti', at: [1528, 918], r: 46 },
  { name: 'Çıra bölmesi', x: [1612, 1824], y: [492, 628] },
  { name: 'Köpek kulübesi', x: [1660, 1824], y: [1271, 1419] },
  { name: 'Mama kapları', x: [1622, 1678], y: [1241, 1329] },
  // The kitchen garden. Narrow gaps between beds in one row are closed too.
  { name: 'Mısırlar, ön', x: [-1448, -1284], y: [468, 892] },
  { name: 'Mısırlar, arka', x: [-1448, -1284], y: [-72, 402] },
  { name: 'Fasulyeler, ön', x: [-1220, -1080], y: [468, 892] },
  { name: 'Fasulyeler, arka', x: [-1220, -1080], y: [-72, 402] },
  { name: 'Salatalıklar, ön', x: [-1014, -920], y: [468, 892] },
  { name: 'Salatalıklar, arka', x: [-1014, -920], y: [-72, 402] },
  { name: 'Domatesler', x: [-868, -712], y: [464, 908] },
  { name: 'Biber ve lahana', x: [-868, -712], y: [-76, 402] },
  { name: 'Serenderin alet duvarı', x: [-1390, -1277], y: [1152, 1534] },
  { name: 'Serenderin tohum rafları', x: [-1390, -1059], y: [1424, 1534] },
  { name: 'Serenderin alçak duvarı', x: [-1390, -1059], y: [1152, 1196] },
  { name: 'Süzgeçli kova', x: [-1176, -1059], y: [1152, 1240] },
  { name: 'Serender merdiveni', x: [-1265, -1179], y: [1020, 1152] },
  { name: 'El arabası', x: [-906, -716], y: [972, 1126] },
  { name: 'Mavi lastik', at: [237, 1250], r: 82 },
  { name: 'Mercan lastik', at: [898, 1250], r: 82 },
  // The garage. The car stands where the old one did.
  { name: 'Süpürgeler', x: [-580, -566], y: [190, 252] },
  { name: 'Yıkama rafı', x: [-580, -562], y: [252, 404] },
  { name: 'Yıkama kovaları', x: [-580, -546], y: [404, 500] },
  { name: 'Hortum makarası', x: [-580, -550], y: [672, 712] },
  { name: 'Elektrik süpürgesi', x: [-580, -526], y: [712, 764] },
  { name: 'Yıkama makinesi', x: [-580, -534], y: [764, 828] },
  { name: 'Kepenk rayı, sol', x: [-580, -542], y: [808, 848] },
  { name: 'Kepenk rayı, sağ', x: [-220, -194], y: [808, 848] },
  { name: 'Kış lastikleri', x: [-194, -28], y: [802, 832] },
  { name: 'Yangın tüpü', x: [-48, -20], y: [720, 768] },
  { name: 'Sağ tezgâh', x: [-110, -60], y: [150, 564] },
  { name: 'Mengene', x: [-120, -108], y: [496, 552] },
  { name: 'Arka tezgâh', x: [-580, -60], y: [150, 160] },
  { name: 'Tabure', at: [-110, 354], r: 36 },
  ...[1007, 1175, 1482].map((x): Disc => ({ name: 'Ağaç', at: [x, 1489], r: 116 })),
  ...[472, 666].flatMap((x) =>
    [1351, 1486].map((y): Disc => ({ name: 'Yol lambası', at: [x, y], r: 18 })),
  ),
]
const bounds = (area: Box | Disc): Box =>
  'at' in area
    ? {
        name: area.name,
        x: [area.at[0] - area.r, area.at[0] + area.r],
        y: [area.at[1] - area.r, area.at[1] + area.r],
      }
    : area
// walk.bin holds 600 rows of 720 columns from X -1000.
const NARROW = 720,
  OLD = NARROW * 600,
  SIDE = (-1000 - WEST) / 4
export const ROWS = 680
const LAYER = COLUMNS * ROWS
const cells = function* (area: Box | Disc) {
  const { x, y } = bounds(area)
  for (let j = Math.ceil((y[0] + 800) / 4); j * 4 - 800 <= y[1]; j++)
    for (let i = Math.ceil((x[0] - WEST) / 4); i * 4 + WEST <= x[1]; i++) {
      if ('at' in area && Math.hypot(i * 4 + WEST - area.at[0], j * 4 - 800 - area.at[1]) > area.r)
        continue
      const cell = i + j * COLUMNS
      yield [cell, cell + LAYER, cell + 2 * LAYER]
    }
}
export function patch(source: Int16Array) {
  let grid = source
  if (source.length !== 3 * LAYER) {
    if (source.length !== 3 * OLD) throw new Error('Yürüyüş verisi okunamadı.')
    grid = new Int16Array(3 * LAYER).fill(-2000)
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 600; j++) {
        const row = k * OLD + j * NARROW
        grid.set(source.subarray(row, row + NARROW), k * LAYER + j * COLUMNS + SIDE)
      }
  }
  for (const area of patches)
    for (const layers of cells(area)) {
      if (layers.some((k) => grid[k] !== -2000 && Math.abs(grid[k] - area.z) < 22.5)) continue
      const empty = layers.find((k) => grid[k] === -2000)
      if (empty === undefined) throw new Error('Yürüyüş yaması yerleşmedi. ' + area.name)
      grid[empty] = area.z
    }
  for (const area of blocks)
    for (const layers of cells(area)) for (const k of layers) if (grid[k] < 0) grid[k] = -2000
  return grid
}
