// Small, measured corrections to the supplied walk grid. walk.bin itself never changes.
// Bounds are design centimetres and each area must have a real floor and headroom in
// the GLB (checked in tests/map.test.mjs). Never use this to bridge a gap or a wall.
export type Patch = { name: string; x: [number, number]; y: [number, number]; z: number }
export const patches: Patch[] = [
  // Open alcove under the upper stair flight, entered from the living area. It ends
  // where the soffit drops below 188 cm and stays clear of the lower flight's railing.
  { name: 'Merdiven altı', x: [356, 432], y: [512, 656], z: 0 },
]
const LAYER = 720 * 600
export function patch(grid: Int16Array) {
  for (const { name, x, y, z } of patches) {
    for (let j = Math.ceil((y[0] + 800) / 4); j * 4 - 800 <= y[1]; j++) {
      for (let i = Math.ceil((x[0] + 1000) / 4); i * 4 - 1000 <= x[1]; i++) {
        const cell = i + j * 720
        const layers = [cell, cell + LAYER, cell + 2 * LAYER]
        if (layers.some((k) => grid[k] !== -2000 && Math.abs(grid[k] - z) < 22.5)) continue
        const empty = layers.find((k) => grid[k] === -2000)
        if (empty === undefined) throw new Error('Yürüyüş yaması yerleşmedi. ' + name)
        grid[empty] = z
      }
    }
  }
  return grid
}
