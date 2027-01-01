// What the buildings between Soğuksu and the fork of İnce share: slabs and pillars of bare concrete,
// walls that end at a slope, saddle roofs with two different sides, and the walls of blocks laid with
// gaps through which the air gets at the tea. Frames and sizes as in scripts/koy-ev.mjs.
import { paint } from './avlu-sekil.mjs'
import { GREY, blocks, strip } from './ince-ortak.mjs'
import { dye, shade } from './koy-sekil.mjs'

export const CONCRETE = paint(162, 160, 152)
export const slab = (k, [u0, u1, v0, v1], [w0, w1], tint = CONCRETE, dirt = 0.35) =>
  k.box('Köy sıvası', [u0, u1], [v0, v1], [w0, w1], dye('Köy sıvası', tint), { fade: 1, dirt })
export const column = (k, [u, v], [w0, w1], half = 17, tint = CONCRETE, dirt = 0.3) =>
  k.box('Köy sıvası', [u - half, u + half], [v - half, v + half], [w0, w1], dye('Köy sıvası', tint), {
    skip: 'ef',
    fade: 1,
    dirt,
  })
export const pipe = (k, side, s, [w0, w1], tint) => strip(k, side, [s - 5, s + 5], [w0, w1], 10, tint)

// A wall whose upper edge `top(s)` rises or falls. `bends` are the places where it turns.
export function sloped(k, side, w0, top, material, tint, { open = [], bends = [], ...rest } = {}) {
  const colour = dye(material, tint),
    marks = [0, side.long, ...bends, ...open.flatMap((o) => [o[0], o[1]])].sort((a, b) => a - b),
    cuts = marks.flatMap((a, n) => {
      const next = marks[n + 1]
      if (next === undefined) return [a]
      const parts = Math.max(1, Math.ceil((next - a) / 220))
      return Array.from({ length: parts }, (_, j) => a + ((next - a) * j) / parts)
    })
  for (let n = 1; n < cuts.length; n++) {
    const [a, b] = [cuts[n - 1], cuts[n]]
    if (b - a < 0.5) continue
    const m = (a + b) / 2,
      put = (lowA, lowB, highA, highB) =>
        (highA > lowA + 0.5 || highB > lowB + 0.5) &&
        k.face(
          material,
          [side.at(a, lowA), side.at(b, lowB), side.at(b, highB), side.at(a, highA)],
          colour,
          { out: side.n, grain: side.way, fade: 1, ...rest },
        )
    let low = w0
    for (const o of open.filter((q) => q[0] < m && q[1] > m).sort((p, q) => p[2] - q[2])) {
      put(low, low, o[2], o[2])
      low = o[3]
    }
    put(low, low, top(a), top(b))
  }
}

// A saddle roof with its ridge along v: eaves at [u, w] on both sides, the ridge between them.
export function saddle(k, far, eave0, ridge, eave1, [v0, v1], options = {}) {
  const {
      tint,
      tiles = 'Köy sacı',
      wood = paint(150, 110, 72),
      thick = 12,
      dirt = 0.15,
      trim,
    } = options,
    put = far ? k.face.bind(k) : k.patches.bind(k)
  for (const [eave, way] of [
    [eave0, -1],
    [eave1, 1],
  ]) {
    const top = [
        [eave[0], v0, eave[1]],
        [eave[0], v1, eave[1]],
        [ridge[0], v1, ridge[1]],
        [ridge[0], v0, ridge[1]],
      ],
      low = top.map(([u, v, w]) => [u, v, w - thick])
    put(tiles, top, dye(tiles, tint), { out: [way * 0.4, 0, 1], grain: [0, 1, 0], fade: 1, dirt }, 420)
    k.face('Köy tahtası', low, dye('Köy tahtası', wood), { out: [0, 0, -1], dim: 2, fade: 1 })
    const edge = (a, b, out) =>
      k.face('Renk', [top[a], top[b], low[b], low[a]], trim ?? shade(tint, 0.7), { out, fade: 1 })
    edge(0, 1, [way, 0, 0])
    edge(1, 2, [0, 1, 0])
    edge(3, 0, [0, -1, 0])
  }
  if (!far)
    k.bar(
      [ridge[0], v0, ridge[1] + 1],
      [ridge[0], v1, ridge[1] + 1],
      [9, 4],
      shade(tint, 0.8),
      'Renk',
      { fade: 1 },
    )
}

// Blocks laid with gaps: every second stone is missing, each course half a stone further. A gap is
// dark, its lower edge catches the light. `broken` are places where somebody knocked out more.
export function perforated(k, far, side, [s0, s1], [w0, w1], tint = GREY, options = {}) {
  const {
      o = 0,
      dirt = 0.5,
      step = 60,
      hole = [24, 17],
      course = 20,
      broken = [],
      wall = true,
    } = options,
    dark = paint(26, 27, 28)
  if (wall) blocks(k, far, side, [s0, s1], [w0, w1], tint, { o, dirt })
  const quad = (a, b, c, d, colour, at = 0.9) =>
    k.face(
      'Renk',
      [side.at(a, c, o + at), side.at(b, c, o + at), side.at(b, d, o + at), side.at(a, d, o + at)],
      colour,
      { out: side.n, fade: 1 },
    )
  let row = 0
  for (let w = w0 + 2; w + course <= w1 + 1; w += course, row++)
    for (let s = s0 + 12 + (row % 2) * (step / 2); s + hole[0] < s1 - 8; s += step) {
      if (far && row % 2) continue
      const [a, b] = [s, s + hole[0]]
      quad(a, b, w, w + hole[1], dark)
      if (far) continue
      quad(a, b, w, w + 3.4, shade(tint, 0.62), 1.2)
      quad(a, a + 3, w, w + hole[1], shade(tint, 0.4), 1.1)
    }
  for (const [s, w, r] of broken) {
    // The missing stones of a broken place, course by course.
    for (let n = -Math.round(r / 20); n <= Math.round(r / 20); n++) {
      const half = Math.sqrt(Math.max(0, r * r - (n * 20) ** 2)) * (0.8 + 0.5 * k.rand())
      if (half > 9)
        quad(s - half, s + half * (0.7 + 0.5 * k.rand()), w + n * 20 - 10, w + n * 20 + 10, dark, 1.4)
    }
  }
}
