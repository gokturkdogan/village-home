// Small, measured corrections to the supplied walk grid. walk.bin itself never changes.
// Bounds are design centimetres and each area must have a real floor and headroom in
// the GLB (checked in tests/map.test.mjs). Never use this to bridge a gap or a wall.
import { COLUMNS, NORTH, WEST } from './world.ts'
// `over` lifts the ground that is already there, for a floor laid on the old lawn.
export type Patch = {
  name: string
  x: [number, number]
  y: [number, number]
  z: number
  over?: boolean
}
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
  // The deeper back garden up to its wall on Y -1742, and what stood there: the fence and its
  // hedge, the lamps along the path, the first sauna, the first fire place and the trees.
  { name: 'Uzayan arka bahçe', x: [-1432, 1812], y: [-1708, -692], z: -49 },
  { name: 'Eski yol lambaları', x: [340, 692], y: [-692, -216], z: -49, over: true },
  { name: 'Arka yol', x: [444, 576], y: [-1608, -216], z: -47, over: true },
  { name: 'Eski arka çit', x: [-1432, 1152], y: [-692, -600], z: -49 },
  { name: 'İlk saunanın yeri', x: [-932, -340], y: [-600, 20], z: -49 },
  { name: 'İlk sıcak havuzun yeri', x: [-380, 32], y: [-600, -240], z: -49, over: true },
  { name: 'Ateş çukurunun eski yeri', x: [1060, 1812], y: [-692, -300], z: -49, over: true },
  // The pavilion, its kitchen, and the way beside the house to the front garden.
  { name: 'Çardak tabanı', x: [1276, 1784], y: [-276, 80], z: -31, over: true },
  { name: 'Mutfak taşı', x: [1012, 1276], y: [-108, 80], z: -31, over: true },
  { name: 'Yan geçit', x: [1036, 1276], y: [84, 104], z: -49 },
  { name: 'Yan yol', x: [1148, 1244], y: [88, 1184], z: -47, over: true },
  { name: 'Yan yolun ön kolu', x: [644, 1140], y: [1096, 1180], z: -47, over: true },
  { name: 'Ateş çukuru taşı', x: [1192, 1788], y: [-1372, -776], z: -47, over: true },
  { name: 'Sıcak havuz taşı', x: [-808, -336], y: [-1576, -1164], z: -47, over: true },
  { name: 'Sauna terası', x: [-948, -812], y: [-1588, -844], z: -33, over: true },
  { name: 'Sauna içi', x: [-1348, -948], y: [-1572, -848], z: -33, over: true },
  { name: 'Sauna odunluğunun taşı', x: [-1360, -948], y: [-828, -684], z: -45, over: true },
  { name: 'Duş ızgarası', x: [-1324, -1248], y: [-1216, -1140], z: -30, over: true },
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
  // The sauna. Its two doors are in src/gates.ts.
  { name: 'Sauna arka duvarı', x: [-1382, -1332], y: [-1608, -812] },
  { name: 'Sauna pencere duvarı', x: [-1382, -926], y: [-1608, -1558] },
  { name: 'Sauna odunluk duvarı', x: [-1382, -926], y: [-862, -772] },
  { name: 'Sauna ön camı', x: [-976, -926], y: [-1608, -1088] },
  { name: 'Sauna soba duvarı', x: [-976, -926], y: [-1024, -812] },
  { name: 'Sıcak oda duvarı', x: [-1382, -1048], y: [-1268, -1222] },
  { name: 'Sıcak oda köşesi', x: [-990, -926], y: [-1268, -1222] },
  { name: 'Sauna basamakları', x: [-1382, -1184], y: [-1608, -1222] },
  { name: 'Su teknesi', x: [-1184, -1054], y: [-1608, -1518] },
  { name: 'Sıcak taşlar', x: [-1072, -926], y: [-1608, -1462] },
  { name: 'Duş camı', x: [-1240, -1208], y: [-1268, -1100] },
  { name: 'Duş yan camı', x: [-1382, -1298], y: [-1132, -1100] },
  { name: 'Duş bataryası', x: [-1382, -1316], y: [-1268, -1100] },
  { name: 'Bornozlar ve oturma yeri', x: [-1382, -1290], y: [-1120, -812] },
  { name: 'Havlu rafları ve odunlar', x: [-1382, -1044], y: [-892, -812] },
  { name: 'Soba', x: [-1064, -926], y: [-980, -812] },
  { name: 'Odunluk rüzgârlığı', x: [-1382, -1344], y: [-812, -668] },
  { name: 'Odunluk direği', at: [-947, -687], r: 22 },
  { name: 'Odun kırma kütüğü', at: [-1006, -612], r: 40 },
  { name: 'Baltanın sapı', at: [-1036, -576], r: 24 },
  { name: 'Odun sehpası', x: [-1252, -1092], y: [-658, -570] },
  // The hot tub in front of it. Its steps are laid below.
  { name: 'Sıcak havuz', at: [-570, -1418], r: 132 },
  { name: 'Sıcak havuz sobası', x: [-458, -362], y: [-1466, -1370] },
  { name: 'Sıcak havuz odunları', x: [-450, -378], y: [-1554, -1466] },
  { name: 'Bank', x: [376, 624], y: [-1708, -1608] },
  // The fire place: the wall of the fire and the lounge around it, open toward the path.
  { name: 'Ateş çukuru', at: [1490, -1074], r: 88 },
  { name: 'Ateş başı, dağ yanındaki kanepe', x: [1352, 1738], y: [-1322, -1194] },
  { name: 'Ateş başı, duvar yanındaki kanepe', x: [1610, 1738], y: [-1322, -936] },
  { name: 'Ateş başı koltukları', x: [1342, 1638], y: [-962, -812] },
  { name: 'Ateş başı odunları', at: [1680, -884], r: 72 },
  { name: 'Ateş başı kütüğü ve sepeti', x: [1300, 1372], y: [-1332, -1204] },
  // The pavilion. Between the barbecue and the counter the passage stays open.
  { name: 'Mangal', x: [980, 1160], y: [-44, 78] },
  { name: 'Mutfak tezgâhı', x: [1231, 1508], y: [-32, 82] },
  { name: 'Çardak bankı, ev yanı', x: [1476, 1784], y: [-28, 82] },
  { name: 'Çardak bankı, duvar yanı', x: [1674, 1784], y: [-262, 82] },
  { name: 'Yemek masası ve sandalyeleri', x: [1524, 1722], y: [-230, 20] },
  { name: 'Baş sandalyesi', x: [1612, 1694], y: [-288, -192] },
  { name: 'Çardak direği, ön sol', at: [1297, -262], r: 30 },
  { name: 'Çardak direği, ön sağ', at: [1764, -262], r: 30 },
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
// Round steps up to the rim of the hot tub, open toward the road and closed on both sides by
// a rail: the radii between the treads from the top down, and the height of each tread.
export const stairs = {
  at: [-570, -1418],
  half: Math.PI / 6,
  r: [132, 146, 178, 210],
  z: [18, -3, -25],
}
const bounds = (area: Box | Disc): Box =>
  'at' in area
    ? {
        name: area.name,
        x: [area.at[0] - area.r, area.at[0] + area.r],
        y: [area.at[1] - area.r, area.at[1] + area.r],
      }
    : area
// walk.bin holds 600 rows of 720 columns from X -1000 and Y -800.
const NARROW = 720,
  OLD = NARROW * 600,
  SIDE = (-1000 - WEST) / 4
export const ABOVE = (-800 - NORTH) / 4,
  ROWS = 680 + ABOVE
const LAYER = COLUMNS * ROWS
const cells = function* (area: Box | Disc) {
  const { x, y } = bounds(area)
  for (let j = Math.ceil((y[0] - NORTH) / 4); j * 4 + NORTH <= y[1]; j++)
    for (let i = Math.ceil((x[0] - WEST) / 4); i * 4 + WEST <= x[1]; i++) {
      if ('at' in area && Math.hypot(i * 4 + WEST - area.at[0], j * 4 + NORTH - area.at[1]) > area.r)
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
        grid.set(source.subarray(row, row + NARROW), k * LAYER + (j + ABOVE) * COLUMNS + SIDE)
      }
  }
  for (const area of patches)
    for (const layers of cells(area)) {
      const level = layers.find((k) => grid[k] !== -2000 && Math.abs(grid[k] - area.z) < 22.5)
      if (level !== undefined) {
        if (area.over) grid[level] = area.z
        continue
      }
      const empty = layers.find((k) => grid[k] === -2000)
      if (empty === undefined) throw new Error('Yürüyüş yaması yerleşmedi. ' + area.name)
      grid[empty] = area.z
    }
  for (const area of blocks)
    for (const layers of cells(area)) for (const k of layers) if (grid[k] < 0) grid[k] = -2000
  const { at, half, r, z } = stairs
  for (const layers of cells({ name: '', at: [at[0], at[1]], r: r[3] + 16 })) {
    const cell = layers[0],
      dx = (cell % COLUMNS) * 4 + WEST - at[0],
      dy = Math.floor(cell / COLUMNS) * 4 + NORTH - at[1],
      // How far the cell lies outside the nearer rail.
      side = Math.abs(dx) * Math.cos(half) - dy * Math.sin(half)
    const step = r.findIndex((v) => Math.hypot(dx, dy) <= v)
    if (dy < 0 || side > 21 || (step < 0 && side < -14)) continue
    for (const k of layers) grid[k] = -2000
    if (step > 0 && side < -14) grid[cell] = z[step - 1]
  }
  return grid
}
