// The bones of the chihuahua. scripts/kopek.mjs hangs the skin on them, src/kopek-beden.ts moves them.
// Places are those of the given model, to the left from the middle of the dog, from the nose to the
// tail and up from the ground. `to` is the other end of a bone: the skin around it goes with it.
export const SIZE = 7.3 // centimetres in one unit of the given model
// The middle of its turns, in units behind the nose.
export const LONG = 3.6
type Place = readonly [left: number, back: number, up: number]
export type Bone = {
  name: string
  parent?: string
  at: Place
  // None for what the skin follows by other rules: ears, jaw, lids and tongue.
  to?: Place
}
const pair = (side: string, s: 1 | -1): Bone[] => {
  const at = (x: number, y: number, z: number): Place => [x * s, y, z]
  return [
    { name: 'kürek-' + side, parent: 'göğüs', at: at(0.5, 2.75, 3), to: at(0.7, 2.35, 2.1) },
    { name: 'kol-' + side, parent: 'kürek-' + side, at: at(0.7, 2.35, 2.1), to: at(0.65, 2.72, 1.5) },
    { name: 'önkol-' + side, parent: 'kol-' + side, at: at(0.65, 2.72, 1.5), to: at(0.48, 2.61, 0.5) },
    {
      name: 'ön-pati-' + side,
      parent: 'önkol-' + side,
      at: at(0.48, 2.61, 0.5),
      to: at(0.45, 2.3, 0.1),
    },
    { name: 'but-' + side, parent: 'kalça', at: at(0.52, 5.6, 2.6), to: at(0.76, 5.32, 1.55) },
    {
      name: 'baldır-' + side,
      parent: 'but-' + side,
      at: at(0.76, 5.32, 1.55),
      to: at(0.72, 5.97, 0.92),
    },
    {
      name: 'tarak-' + side,
      parent: 'baldır-' + side,
      at: at(0.72, 5.97, 0.92),
      to: at(0.72, 5.64, 0.22),
    },
    {
      name: 'arka-pati-' + side,
      parent: 'tarak-' + side,
      at: at(0.72, 5.64, 0.22),
      to: at(0.72, 5.25, 0.08),
    },
  ]
}
// Parents stand before their children.
export const BONES: readonly Bone[] = [
  { name: 'orta', at: [0, 4.2, 2.6], to: [0, 4.7, 2.6] },
  { name: 'kalça', parent: 'orta', at: [0, 4.75, 2.7], to: [0, 6.05, 2.75] },
  { name: 'kuyruk-1', parent: 'kalça', at: [0, 6.12, 2.85], to: [0, 6.5, 2.69] },
  { name: 'kuyruk-2', parent: 'kuyruk-1', at: [0, 6.5, 2.69], to: [0, 6.82, 2.4] },
  { name: 'kuyruk-3', parent: 'kuyruk-2', at: [0, 6.82, 2.4], to: [0, 7.12, 1.88] },
  { name: 'göğüs', parent: 'orta', at: [0, 3.7, 2.6], to: [0, 2.6, 2.45] },
  { name: 'boyun', parent: 'göğüs', at: [0, 2.45, 2.75], to: [0, 1.95, 3.15] },
  { name: 'ense', parent: 'boyun', at: [0, 1.95, 3.15], to: [0, 1.6, 3.45] },
  { name: 'baş', parent: 'ense', at: [0, 1.5, 3.5], to: [0, 0.5, 3.5] },
  { name: 'çene', parent: 'baş', at: [0, 0.98, 3.22] },
  { name: 'dil', parent: 'çene', at: [0, 0.72, 3.12] },
  { name: 'kulak-sol', parent: 'baş', at: [0.68, 1.5, 3.95] },
  { name: 'kulak-sağ', parent: 'baş', at: [-0.68, 1.5, 3.95] },
  { name: 'kapak-sol', parent: 'baş', at: [0.442, 0.597, 3.571] },
  { name: 'kapak-sağ', parent: 'baş', at: [-0.442, 0.597, 3.571] },
  ...pair('sol', 1),
  ...pair('sağ', -1),
]
// From the given model to the scene, in metres. The dog looks along −z and its left is −x.
export const lay = ([x, y, z]: readonly [number, number, number]): [number, number, number] => [
  (-x * SIZE) / 100,
  (z * SIZE) / 100,
  ((y - LONG) * SIZE) / 100,
]
