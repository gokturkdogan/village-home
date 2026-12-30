// The doors of the house, storey by storey. scripts/ev-kapi.mjs draws their leaves, src/gates.ts
// moves them.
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
  // Without a look it is a plain oak door. `smoked` is the dark oak of the parents' suite, `smoky`
  // dark glass in a black frame.
  look?: 'entrance' | 'glass' | 'smoked' | 'smoky'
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
  {
    node: 'kapi-cocuk',
    name: 'Çocuk odası kapısı',
    floor: 306,
    line: 389.5,
    span: [133, 235],
    high: 224,
    hinge: 'low',
  },
  {
    node: 'kapi-ebeveyn',
    name: 'Ebeveyn odası kapısı',
    floor: 306,
    line: 389.5,
    span: [285, 380],
    high: 224,
    hinge: 'low',
  },
  {
    node: 'kapi-giyinme',
    name: 'Giyinme odası kapısı',
    floor: 306,
    line: 306.5,
    span: [748, 842],
    high: 221,
    hinge: 'low',
    look: 'smoky',
  },
  {
    node: 'kapi-ebeveyn-banyo',
    name: 'Ebeveyn banyosu kapısı',
    floor: 306,
    line: 638.5,
    span: [748, 842],
    high: 221,
    hinge: 'low',
    look: 'smoked',
  },
  {
    node: 'kapi-ortak-banyo',
    name: 'Ortak banyo kapısı',
    floor: 306,
    line: 615.5,
    span: [106, 203],
    high: 224,
    hinge: 'high',
  },
  {
    node: 'kapi-calisma',
    name: 'Çalışma odası kapısı',
    floor: 612,
    line: 338,
    span: [431, 529],
    high: 221,
    hinge: 'low',
    turned: true,
    look: 'smoky',
  },
  {
    node: 'kapi-sinema',
    name: 'Sinema odası kapısı',
    floor: 612,
    line: 606,
    span: [431, 529],
    high: 221,
    hinge: 'low',
    turned: true,
    look: 'smoked',
  },
]
