// The doors of the ground floor. scripts/ev-kapi.mjs draws their leaves, src/gates.ts moves them.
// Sizes are design centimetres. `span` is the clear opening along the wall, `line` the middle of
// the wall across it. `turned` walls run along y. `hinge` is the end of the span that turns, a
// pair of leaves has none. `floor` is the height of the storey.
export type Door = {
  node: string
  name: string
  floor: number
  line: number
  span: [number, number]
  high: number
  hinge?: 'low' | 'high'
  turned?: boolean
  look?: 'entrance' | 'glass'
}
export const doors: Door[] = [
  {
    node: 'kapi-giris',
    name: 'Giriş kapısı',
    floor: 0,
    line: 945,
    span: [211, 331],
    high: 231,
    hinge: 'low',
    look: 'entrance',
  },
  {
    node: 'kapi-teras',
    name: 'Teras kapısı',
    floor: 0,
    line: -96,
    span: [426, 601],
    high: 239,
    look: 'glass',
  },
  {
    node: 'kapi-wc',
    name: 'WC kapısı',
    floor: 0,
    line: 891.5,
    span: [725, 817],
    high: 224,
    hinge: 'high',
    turned: true,
  },
  {
    node: 'kapi-garaj',
    name: 'Garaj kapısı',
    floor: 0,
    line: -97.5,
    span: [706, 807],
    high: 224,
    hinge: 'low',
    turned: true,
  },
  {
    node: 'kapi-vestiyer',
    name: 'Vestiyer kapısı',
    floor: 0,
    line: 621,
    span: [225, 317],
    high: 224,
    hinge: 'low',
    look: 'glass',
  },
]
