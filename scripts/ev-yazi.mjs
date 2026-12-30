// Small letters for screens, five dots wide and eight high. Each letter becomes a few flat bars, so
// it stays sharp at any distance. No picture is added to the model.
import { paint } from './avlu-sekil.mjs'

// One byte per column, the lowest bit on top. From the space up to the tilde.
const DOTS = `0000000000 00005f0000 0007000700 147f147f14 242a7f2a12 2313086462 3649562050 0008070300
001c224100 0041221c00 2a1c7f1c2a 08083e0808 0080703000 0808080808 0000606000 2010080402 3e5149453e
00427f4000 7249494946 2141494d33 1814127f10 2745454539 3c4a494931 4121110907 3649494936 464949291e
0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3e415d594e 7c1211127c 7f49494936
3e41414122 7f4141413e 7f49494941 7f09090901 3e41415173 7f0808087f 00417f4100 2040413f01 7f08142241
7f40404040 7f021c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 03017f0103
3f4040403f 1f2040201f 3f4038403f 6314081463 0304780403 6159494d43 007f414141 0204081020 004141417f
0402010204 4040404040 0003070800 2054547840 7f28444438 3844444428 384444287f 3854545418 00087e0902
18a4a49c78 7f08040478 00447d4000 2040403d00 7f10284400 00417f4000 7c04780478 7c08040478 3844444438
fc18242418 18242418fc 7c08040408 4854545424 04043f4424 3c4040207c 1c2040201c 3c4030403c 4428102844
4c9090907c 4464544c44 0008364100 0000770000 0041360800 0201020402`
  .split(/\s+/)
  .map((v) => v.match(/../g).map((h) => parseInt(h, 16)))
// The bars of one letter as [x, y, wide, high]: upright runs or level ones, whichever are fewer.
const BARS = DOTS.map((columns) => {
  const on = (x, y) => x < 5 && y < 8 && (columns[x] >> y) & 1,
    upright = [],
    level = []
  for (let x = 0; x < 5; x++)
    for (let y = 0; y < 8; y++)
      if (on(x, y) && !(y && on(x, y - 1))) {
        let n = 1
        while (on(x, y + n)) n++
        upright.push([x, y, 1, n])
      }
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 5; x++)
      if (on(x, y) && !(x && on(x - 1, y))) {
        let n = 1
        while (on(x + n, y)) n++
        level.push([x, y, n, 1])
      }
  return upright.length < level.length ? upright : level
})
// A flat bar that shines, in a frame with x to the right, y up and z toward the viewer.
export const flat = (kit, [x0, x1], [y0, y1], tint, z = 0) =>
  kit.face(
    'Renk',
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    [0, 0, 1],
    tint,
    { gloss: -1 },
  )
// Writes from the upper left corner on. `dot` is the size of one dot.
export function type(kit, text, [x, y], dot, tint, z = 0.03) {
  ;[...text].forEach((letter, k) => {
    for (const [a, b, w, h] of BARS[letter.charCodeAt(0) - 32] ?? [])
      flat(
        kit,
        [x + (k * 6 + a) * dot, x + (k * 6 + a + w) * dot],
        [y - (b + h) * dot, y - b * dot],
        tint,
        z,
      )
  })
  return x + text.length * 6 * dot
}
const INKS = {
  plain: paint(214, 220, 244),
  word: paint(208, 160, 255),
  text: paint(166, 232, 158),
  call: paint(122, 184, 255),
  count: paint(255, 178, 122),
  note: paint(112, 120, 148),
  kind: paint(255, 222, 148),
}
export { INKS }
const TOKEN =
  /(\/\/.*$)|('[^']*'|`[^`]*`)|\b(import|from|export|const|let|class|extends|return|if|else|for|of|new|async|await|function|type|this|private|true|false|null)\b|\b([A-Z]\w*)|(\w+)(?=\()|\b(\d[\d.]*)|(\s+)|(\w+|[^\w\s])/g
// One line of TypeScript in the colours of an editor.
export function code(kit, line, [x, y], dot, z) {
  for (const m of line.matchAll(TOKEN)) {
    const ink = ['note', 'text', 'word', 'kind', 'call', 'count'].find((_, k) => m[k + 1])
    if (!m[7]) type(kit, m[0], [x + m.index * 6 * dot, y], dot, INKS[ink ?? 'plain'], z)
  }
}
