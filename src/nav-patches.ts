// Small, measured corrections to the supplied walk grid. walk.bin itself never changes.
// Bounds are design centimetres and each area must have a real floor and headroom in
// the GLB (checked in tests/map.test.mjs). Never use this to bridge a gap or a wall.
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
  // Where the old fence and the unturned wood store stood.
  { name: 'Eski çit hattı', x: [-24, 1492], y: [1304, 1356], z: -49 },
  { name: 'Odunluğun solu', x: [1308, 1376], y: [692, 916], z: -49 },
  { name: 'Odunluğun sağı', x: [1608, 1676], y: [692, 916], z: -49 },
]
// Ground taken by what was added: the turned wood store and four path lamps.
export const blocks: Omit<Patch, 'z'>[] = [
  { name: 'Odunluk', x: [1380, 1604], y: [628, 980] },
  ...[472, 666].flatMap((x) =>
    [1351, 1486].map(
      (y): Omit<Patch, 'z'> => ({
        name: 'Yol lambası',
        x: [x - 16, x + 16],
        y: [y - 16, y + 16],
      }),
    ),
  ),
]
const COLUMNS = 720,
  OLD = COLUMNS * 600
export const ROWS = 680
const LAYER = COLUMNS * ROWS
const cells = function* ({ x, y }: Omit<Patch, 'z'>) {
  for (let j = Math.ceil((y[0] + 800) / 4); j * 4 - 800 <= y[1]; j++)
    for (let i = Math.ceil((x[0] + 1000) / 4); i * 4 - 1000 <= x[1]; i++) {
      const cell = i + j * COLUMNS
      yield [cell, cell + LAYER, cell + 2 * LAYER]
    }
}
export function patch(source: Int16Array) {
  let grid = source
  if (source.length !== 3 * LAYER) {
    if (source.length !== 3 * OLD) throw new Error('Yürüyüş verisi okunamadı.')
    grid = new Int16Array(3 * LAYER).fill(-2000)
    for (let k = 0; k < 3; k++) grid.set(source.subarray(k * OLD, (k + 1) * OLD), k * LAYER)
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
