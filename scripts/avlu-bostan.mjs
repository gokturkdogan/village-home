// The kitchen garden left of the garage, laid out as at a Black Sea village house: maize by the
// wall with pole beans next to it, cucumbers on a net, tomatoes on the ground, peppers and
// black cabbage. Positions are design centimetres.
import { Shape, GROUND, OAK, add, daylight, mix, paint, random, unit } from './avlu-sekil.mjs'

const TURN = 2 * Math.PI
const aim = (a, e) => [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]
const oval = (t) => Math.sin(Math.PI * t ** 0.75)
const strap = (t) => Math.sin(Math.PI * (0.13 + 0.87 * t) ** 0.8)
export const vary = (tint, k) => tint.map((v) => v * k)

// A folded leaf that grows from `at` toward azimuth `a` and bends on its way.
export function leaf(s, at, a, options) {
  const { rise, bend, long, wide, steps = 3, form = oval, fold = 0.3, roll = 0 } = options,
    { tint, rib = tint, fade = 90, dim = 1 } = options
  const rows = [],
    ups = []
  let p = at
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      e = rise + bend * t,
      flat = [-Math.sin(a), Math.cos(a), 0],
      high = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)],
      side = flat.map((v, k) => v * Math.cos(roll) + high[k] * Math.sin(roll)),
      up = high.map((v, k) => v * Math.cos(roll) - flat[k] * Math.sin(roll)),
      w = wide * form(t)
    ups.push(up)
    rows.push([add(add(p, side, -w), up, fold * w), p, add(add(p, side, w), up, fold * w)])
    p = add(p, aim(a, e), long / steps)
  }
  s.skin('Renk', rows, {
    out: (_, i) => ups[i],
    tint: (_, j) => (j === 1 ? rib : tint),
    fade,
    dim: () => dim,
  })
}
// A round fruit or ear along a path. `size` gives its radius at every point.
export const pod = (s, path, size, tint, around = 6, fade = 60) =>
  s.tube('Renk', path, (a) => size[a], tint, { around, fade })
export const along = (from, a, e, long, points, bend = 0) => {
  const path = [from]
  for (let i = 1; i < points; i++)
    path.push(add(path[i - 1], aim(a, e + (bend * i) / points), long / (points - 1)))
  return path
}

// Dug soil between chestnut boards. `ridges` are the X positions of the planted rows.
function bed(s, [x0, x1], [y0, y1], ridges, seed) {
  const rand = random(seed),
    wood = vary(OAK, 0.62)
  for (const x of [x0, x1 - 4]) s.box('Meşe', [x, x + 4], [y0, y1], [-54, -37], wood, { grain: 'y' })
  for (const y of [y0, y1 - 4])
    s.box('Meşe', [x0 + 4, x1 - 4], [y, y + 4], [-54, -37], wood, { grain: 'x' })
  const nx = Math.round((x1 - x0) / 8),
    ny = Math.round((y1 - y0) / 12),
    { p, t, c, i } = s.part('Çim'),
    first = p.length / 3
  for (let a = 0; a <= ny; a++)
    for (let b = 0; b <= nx; b++) {
      const x = x0 + 3 + ((x1 - x0 - 6) * b) / nx,
        y = y0 + 3 + ((y1 - y0 - 6) * a) / ny,
        ridge = Math.max(...ridges.map((r) => Math.exp(-(((x - r) / 15) ** 2)))),
        rough = rand(),
        k = (0.62 + 0.42 * ridge) * (0.72 + 0.5 * rough)
      p.push(x, y, GROUND + 5 + 7 * ridge + 2.4 * rough)
      // The grass picture under a red-brown tint reads as crumbly soil.
      t.push(x * 0.011, y * 0.011)
      c.push(...[255, 92, 118].map((v) => Math.min(255, Math.round(v * k))), 255)
      if (!a || !b) continue
      const q = first + a * (nx + 1) + b
      i.push(q, q - 1, q - nx - 1, q - 1, q - nx - 2, q - nx - 1)
    }
}
const SOIL = GROUND + 12

export const KERNEL = paint(240, 188, 58)
const MAIZE = paint(98, 126, 54),
  STRAW = paint(208, 180, 112)
function maize(s, [x, y], rand) {
  const high = 188 + rand() * 38,
    lean = [(rand() - 0.5) * 7, (rand() - 0.5) * 9],
    tone = 0.85 + rand() * 0.3
  const at = (t) => [x + lean[0] * t * t, y + lean[1] * t * t, SOIL - 3 + high * t]
  s.tube('Renk', [0, 0.3, 0.65, 1].map(at), (a) => 1.7 - a * 0.36, vary(MAIZE, 0.95 * tone), {
    around: 5,
    fade: 120,
  })
  // Leaves stand in two ranks, mostly along the row.
  const rank = Math.PI / 2 + (rand() - 0.5) * 1.7
  for (let k = 0; k < 10; k++) {
    const t = 0.1 + k * 0.083,
      size = Math.sin(Math.PI * (0.22 + 0.6 * t))
    leaf(s, at(t), rank + (k % 2) * Math.PI + (rand() - 0.5) * 0.7, {
      rise: 1.12 - 0.1 * rand(),
      bend: -1.75 - rand() * 0.7,
      long: (62 + rand() * 18) * size,
      wide: 4.6 * size,
      steps: 6,
      form: strap,
      fold: 0.35,
      roll: (rand() - 0.5) * 0.5,
      tint: k === 0 ? vary(STRAW, 0.7) : vary(MAIZE, tone * (0.8 + rand() * 0.35)),
      rib: vary(paint(146, 166, 94), tone),
      fade: 130,
    })
  }
  for (let k = 0; k < 7; k++)
    leaf(s, at(0.97), k * 2.4 + rand(), {
      rise: k ? 1.2 : 1.55,
      bend: k ? -0.75 : 0,
      long: 21 + rand() * 9,
      wide: 0.75,
      steps: 2,
      form: strap,
      tint: vary(STRAW, 0.85 + rand() * 0.3),
      fade: 120,
    })
  const ears = rand() > 0.45 ? 2 : 1
  for (let k = 0; k < ears; k++) {
    const a = rank + k * Math.PI + 0.5,
      open = rand() > 0.55,
      path = along(at(0.4 + k * 0.1), a, 1.18, 24, 6, -0.1)
    pod(
      s,
      path,
      [1.4, 3, 3.5, 3.2, 2.5, 0.9],
      (i, j) =>
        open && i > 2 ? vary(KERNEL, j % 2 ? 1 : 0.82) : vary(paint(128, 152, 74), j % 2 ? 1 : 0.88),
      7,
      110,
    )
    for (let n = 0; n < 4; n++)
      leaf(s, path[5], a + n * 1.6, {
        rise: 1.1,
        bend: -2,
        long: 8,
        wide: 0.7,
        steps: 2,
        form: strap,
        tint: paint(150, 78, 44),
      })
  }
}

const BEAN = paint(66, 102, 42)
// Four tied poles with twining beans.
function beanPoles(s, [x, y], rand) {
  const knot = [x, y, SOIL + 196]
  for (let q = 0; q < 4; q++) {
    const a = Math.PI / 4 + (q * Math.PI) / 2 + (rand() - 0.5) * 0.2,
      foot = [x + 44 * Math.cos(a), y + 50 * Math.sin(a), SOIL - 6],
      way = add(knot, foot, -1)
    const at = (t) => add(foot, way, t)
    s.tube('Renk', [at(0), at(0.5), at(1.13)], (n) => 1.7 - n * 0.3, paint(126, 94, 62), {
      around: 5,
      fade: 120,
    })
    const turn = (t) => a + t * 26
    const vine = Array.from({ length: 19 }, (_, n) => {
      const t = 0.02 + (n / 18) * 0.98
      return add(at(t), [2.4 * Math.cos(turn(t)), 2.4 * Math.sin(turn(t)), 0])
    })
    s.tube('Renk', vine, 0.5, vary(BEAN, 0.9), { around: 3, fade: 120 })
    for (let n = 0; n < 25; n++) {
      const t = 0.03 + (n / 25) * 0.98,
        // Most leaves look outward, where the light is.
        out = a + (rand() - 0.5) * 3.6,
        tone = 0.78 + rand() * 0.5,
        stem = add(at(t), aim(out, 0.35), 4 + rand() * 6)
      leaf(s, at(t), out, {
        rise: 0.35,
        bend: 0,
        long: 9,
        wide: 0.35,
        steps: 1,
        form: () => 1,
        tint: BEAN,
      })
      for (const d of [-1.15, 0, 1.15])
        leaf(s, stem, out + d, {
          rise: -0.15 + rand() * 0.3,
          bend: -0.7,
          long: d ? 12 : 14.5,
          wide: d ? 5.4 : 6,
          steps: d ? 2 : 3,
          tint: vary(BEAN, tone),
          rib: vary(paint(92, 126, 58), tone),
          fade: 110,
        })
      if (n % 3 === 1 && t < 0.85)
        for (const d of [-0.25, 0.3]) {
          const from = add(at(t), aim(out + d, -0.3), 4)
          pod(
            s,
            along(from, out + d, -1.25, 15 + rand() * 4, 4, 0.3),
            [0.4, 0.95, 0.9, 0.2],
            paint(134, 172, 74),
            5,
            110,
          )
        }
      if (n % 5 === 3)
        for (const d of [0, 1.4])
          leaf(s, add(at(t), aim(out + 0.6, 0.6), 7 + d), out + d, {
            rise: 0.6,
            bend: 0.6,
            long: 3.4,
            wide: 1.6,
            steps: 2,
            tint: paint(236, 226, 238),
          })
    }
  }
  s.lathe(
    'Renk',
    [x, y],
    [4.2, 4.6, 4.6, 4.2].map((r, k) => [r, knot[2] - 4 + k * 2.4]),
    {
      tint: (k) => vary(paint(190, 164, 116), k % 2 ? 0.8 : 1),
      around: 8,
    },
  )
}

const VINE = paint(66, 100, 42)
// A five-lobed leaf that faces `n`.
function palm(s, at, n, spin, r, tint) {
  const across = unit([-n[1], n[0], 0.001]),
    down = [0, 1, 2].map(
      (k) => n[(k + 1) % 3] * across[(k + 2) % 3] - n[(k + 2) % 3] * across[(k + 1) % 3],
    )
  const lobes = [0.62, 0.92, 0.72, 1, 0.82, 1.18, 0.82, 1, 0.72, 0.92, 0.62]
  const rim = lobes.map((q, k) => {
    const a = spin + ((k - 5) / 5) * 2.55
    return add(
      add(add(at, across, r * q * Math.sin(a)), down, -r * q * Math.cos(a)),
      n,
      k % 2 ? -0.06 * r : -0.2 * r,
    )
  })
  const k = daylight(n[2] < 0 ? vary(n, -1) : n, at[2], 110)
  s.face(
    'Renk',
    [at, ...rim],
    () => [0, 0],
    (v) =>
      (v === at ? mix(tint, paint(150, 180, 100), 0.45) : tint).map((q) =>
        Math.min(255, Math.round(q * k)),
      ),
  )
}
// Posts, a net of twine and cucumbers climbing on both sides of it.
function cucumbers(s, x, [y0, y1], rand) {
  const low = SOIL + 6,
    high = GROUND + 178,
    oak = vary(OAK, 0.8),
    twine = paint(188, 190, 164)
  const posts = 4
  for (let k = 0; k < posts; k++) {
    const y = y0 + ((y1 - y0) * k) / (posts - 1)
    s.box('Meşe', [x - 3.5, x + 3.5], [y - 3.5, y + 3.5], [-54, high + 5], oak)
  }
  s.box('Meşe', [x - 2.5, x + 2.5], [y0 - 12, y1 + 12], [high - 2, high + 3], oak, { grain: 'y' })
  const string = (a, b) => {
    const thin = a[1] === b[1] ? [0, 0.28, 0] : [0, 0, 0.28]
    s.flat('Renk', [add(a, thin, -1), add(b, thin, -1), add(b, thin), add(a, thin)], twine, {
      inside: [x + 9, a[1], a[2]],
      fade: 60,
    })
  }
  for (let y = y0 + 12; y < y1; y += 14) string([x, y, low], [x, y, high - 2])
  for (let z = low; z < high - 6; z += 14) string([x, y0, z], [x, y1, z])
  const plants = Math.round((y1 - y0) / 42)
  for (let k = 0; k < plants; k++) {
    const y = y0 + ((y1 - y0) * (k + 0.5)) / plants,
      reach = high - low - 4 - rand() * 34,
      wave = rand() * 6
    const at = (t) => [
      x + 2.5 * Math.sin(t * 9 + wave),
      y + 11 * Math.sin(t * 5 + wave) * t + (rand() - 0.5) * 2,
      SOIL - 2 + (reach + 6) * t,
    ]
    const stem = Array.from({ length: 11 }, (_, n) => at(n / 10))
    s.tube('Renk', stem, 0.75, vary(VINE, 0.95), { around: 4, fade: 100 })
    for (let n = 0; n < 40; n++) {
      const t = 0.04 + (n / 40) * 0.95,
        base = stem[Math.min(10, Math.round(t * 10))],
        way = n % 2 ? 1 : -1,
        face = unit([way, (rand() - 0.5) * 1.1, 0.35 + rand() * 0.5])
      palm(
        s,
        [x + way * (3 + rand() * 9), base[1] + (rand() - 0.5) * 44, SOIL + 5 + reach * t],
        face,
        (rand() - 0.5) * 1.2,
        (8.5 + rand() * 5.5) * (1.1 - t * 0.35),
        vary(VINE, 0.75 + rand() * 0.55),
      )
    }
    for (let n = 0; n < 3; n++) {
      const way = (n + k) % 2 ? 1 : -1,
        z = SOIL + 38 + n * 34 + rand() * 16,
        from = [x + way * (12 + rand() * 4), y + (rand() - 0.5) * 30, z],
        long = 18 + rand() * 6
      pod(
        s,
        along(from, way > 0 ? 0.3 : Math.PI - 0.3, -1.45, long, 6, 0.12),
        [0.8, 2.2, 2.6, 2.6, 2.2, 0.9],
        (i, j) => vary(j % 2 ? paint(62, 112, 44) : paint(96, 146, 62), i > 4 ? 1.3 : 1),
        8,
        80,
      )
      const flower = [from[0] + way * 5, from[1] + 13, z + 12]
      for (let q = 0; q < 5; q++)
        leaf(s, flower, (q / 5) * TURN, {
          rise: 0.7,
          bend: -0.5,
          long: 3.4,
          wide: 1.5,
          steps: 2,
          tint: paint(246, 206, 58),
        })
    }
  }
}

const TOMATO = paint(68, 98, 48)
// A low plant that sprawls over straw, with its fruit lying around it.
function tomato(s, [x, y], rand, [y0, y1]) {
  const stems = 6,
    first = rand() * TURN
  for (let k = 0; k < stems; k++) {
    const a = first + (k / stems) * TURN + (rand() - 0.5) * 0.5,
      long = (34 + rand() * 13) * (1 - 0.3 * Math.abs(Math.sin(a)) * (y - y0 < 40 || y1 - y < 40)),
      path = along([x, y, SOIL], a, 1.15, long, 6, -1.35)
    s.tube('Renk', path, (n) => 0.95 - n * 0.12, vary(TOMATO, 1.05), { around: 4, fade: 45 })
    for (let n = 1; n < 6; n++)
      for (const side of n === 5 ? [0] : [-1, 1]) {
        // One leaf is a stalk with five leaflets.
        const b = a + side * (0.75 + rand() * 0.5),
          tone = 0.72 + rand() * 0.55,
          e = 0.35 + rand() * 0.45,
          stalk = along(path[n], b, e, 13, 3, -0.6)
        for (const [m, d] of [
          [1, -1.1],
          [1, 1.1],
          [2, -0.9],
          [2, 0.9],
          [2, 0],
        ])
          leaf(s, stalk[m], b + d, {
            rise: 0.15,
            bend: -0.8,
            long: 8 + rand() * 3,
            wide: 2.9,
            steps: 2,
            fold: 0.35,
            tint: vary(TOMATO, tone),
            rib: vary(paint(92, 120, 64), tone),
            fade: 55,
          })
      }
  }
  for (let k = 0; k < 10; k++) {
    const a = first + (k / 10) * TURN + rand() * 0.4,
      far = 15 + rand() * 15,
      r = 3.7 + rand() * 1.5,
      ripe = rand(),
      red = ripe > 0.3 ? paint(206, 42, 28) : ripe > 0.14 ? paint(224, 122, 44) : paint(136, 164, 74),
      u = x + far * Math.cos(a),
      v = Math.min(y1 - 12, Math.max(y0 + 12, y + far * Math.sin(a))),
      z = GROUND + 11 + (k % 3) * 8
    s.lathe(
      'Renk',
      [u, v],
      [-1.35, -0.7, -0.05, 0.6, 1.15].map((q, i) => [
        i ? r * 1.08 * Math.cos(q) : 0,
        z + r * (0.9 + 0.9 * Math.sin(q)),
      ]),
      {
        around: 10,
        tint: (_, b) => vary(red, b % 2 ? 1 : 0.92),
        bulge: (_, b) => (b % 2 ? 0 : -0.12),
        fade: 30,
      },
    )
    for (let q = 0; q < 5; q++)
      leaf(s, [u, v, z + r * 1.74], (q / 5) * TURN + a, {
        rise: 0.2,
        bend: -0.5,
        long: r * 0.85,
        wide: 0.6,
        steps: 1,
        form: (t) => 1 - t,
        tint: paint(92, 134, 58),
      })
  }
}
function straw(s, [x0, x1], [y0, y1], count, rand) {
  for (let k = 0; k < count; k++) {
    const [x, y, a] = [x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0), rand() * Math.PI],
      [u, v] = [Math.cos(a), Math.sin(a)],
      long = 4 + rand() * 5,
      z = GROUND + 12 + rand() * 3
    s.flat(
      'Renk',
      [
        [x - u * long, y - v * long, z],
        [x + u * long, y + v * long, z + rand() * 2],
        [x + u * long - v * 0.45, y + v * long + u * 0.45, z],
        [x - u * long - v * 0.45, y - v * long + u * 0.45, z],
      ],
      vary(STRAW, 0.75 + rand() * 0.4),
      { inside: [x, y, z - 50], fade: 1 },
    )
  }
}

const PEPPER = paint(54, 96, 40)
function pepper(s, [x, y], fruit, rand) {
  const first = rand() * TURN
  const trunk = [x, y, SOIL + 15]
  s.tube('Renk', [[x, y, SOIL - 3], trunk], [1.2, 1][0], paint(104, 126, 66), { around: 5, fade: 40 })
  for (let k = 0; k < 4; k++) {
    const a = first + (k / 4) * TURN,
      path = along(trunk, a, 1.02, 30 + rand() * 9, 5, 0.35)
    s.tube('Renk', path, 0.6, paint(94, 130, 60), { around: 4, fade: 50 })
    for (let n = 1; n < 5; n++)
      for (const d of [-1.1, 0.2, 1.3]) {
        const tone = 0.78 + rand() * 0.5
        leaf(s, path[n], a + d + (rand() - 0.5) * 0.8, {
          rise: 0.45 - rand() * 0.4,
          bend: -0.9,
          long: 11 + rand() * 4,
          wide: 3.5,
          tint: vary(PEPPER, tone),
          rib: vary(paint(82, 122, 54), tone),
          fade: 60,
        })
      }
    for (const n of k % 2 ? [2, 3] : [3]) {
      const b = a + (rand() - 0.5),
        from = add(path[n], aim(b, -0.2), 4),
        ripe = fruit === 'kırmızı' ? rand() > 0.25 : rand() > 0.88,
        tint = ripe ? paint(200, 36, 26) : paint(120, 168, 58)
      pod(
        s,
        along(from, b, -1.3, fruit === 'kırmızı' ? 13 : 17, 6, 0.35),
        fruit === 'kırmızı' ? [1.5, 2.5, 2.4, 2, 1.3, 0.3] : [0.9, 1.5, 1.4, 1.1, 0.8, 0.2],
        (i, j) => vary(i ? tint : PEPPER, j % 2 ? 1 : 0.88),
        6,
        50,
      )
    }
  }
}

const KALE = paint(62, 96, 72)
// Black cabbage: big wavy leaves on a bare stalk.
function kale(s, [x, y], rand) {
  const top = SOIL + 24
  s.tube(
    'Renk',
    [
      [x, y, SOIL - 3],
      [x, y, top],
    ],
    2.3,
    paint(150, 164, 118),
    { around: 6, fade: 40 },
  )
  for (let k = 0; k < 15; k++) {
    const a = k * 2.4 + rand() * 0.3,
      young = k / 15,
      long = 34 - 14 * young,
      rise = 0.35 + 0.95 * young,
      tone = 0.8 + rand() * 0.35 + young * 0.15,
      phase = rand() * 6
    let p = [x + 2 * Math.cos(a), y + 2 * Math.sin(a), top - 8 + 10 * young]
    const rows = [],
      ups = []
    for (let i = 0; i <= 6; i++) {
      const t = i / 6,
        e = rise - 1.15 * t * (1 - 0.45 * young),
        up = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)],
        w = i < 2 ? 1 : 11.5 * (1 - 0.35 * young) * Math.sin(Math.PI * (0.12 + 0.8 * t))
      rows.push(
        [-1, -0.55, -0.09, 0.09, 0.55, 1].map((q) => {
          const wave = Math.abs(q) === 1 ? 2.1 * Math.sin(i * 2.6 + q * 2 + phase) : 0
          return add(
            add(p, [-Math.sin(a), Math.cos(a), 0], q * w),
            up,
            0.22 * w * q * q + (i < 2 ? 0 : wave),
          )
        }),
      )
      ups.push(up)
      p = add(p, aim(a, e), long / 6)
    }
    s.skin('Renk', rows, {
      out: (_, i) => ups[i],
      tint: (i, j) =>
        vary(
          i < 2 ? paint(140, 158, 122) : j === 2 || j === 3 ? paint(98, 128, 100) : KALE,
          tone * (j === 1 || j === 4 ? 0.9 : 1),
        ),
      fade: 60,
    })
  }
}

// Four shapes, so each stays small and what is out of view is not drawn. `shade` darkens the
// grass around the beds.
export function bostan(shade) {
  const [tallFront, tallBack, lowFront, lowBack] = Array.from({ length: 4 }, () => new Shape()),
    rand = random(77)
  const lay = (s, [x0, x1], [y0, y1], rows, seed) => {
    bed(s, [x0, x1], [y0, y1], rows, seed)
    shade([(x0 + x1) / 2, (y0 + y1) / 2], [(x1 - x0) / 2 + 40, (y1 - y0) / 2 + 40], 0.4, true)
  }
  // Every row has a front and a back bed with a cross path between them.
  const front = [480, 880],
    back = [-60, 390]
  // Maize by the wall and beans on poles beside it.
  for (const [[y0, y1], count, poles, tall, low] of [
    [front, 11, 3, tallFront, lowFront],
    [back, 12, 4, tallBack, lowBack],
  ]) {
    lay(tall, [-1442, -1296], [y0, y1], [-1410, -1368, -1326], y1 + 3)
    for (const x of [-1410, -1368, -1326])
      for (let k = 0; k < count; k++)
        maize(tall, [x + (rand() - 0.5) * 5, y0 + 30 + k * 34 + (rand() - 0.5) * 8], rand)
    lay(tall, [-1208, -1092], [y0, y1], [-1182, -1118], y1 + 5)
    for (let k = 0; k < poles; k++) beanPoles(tall, [-1150, y0 + ((y1 - y0) * (k + 0.5)) / poles], rand)
    lay(low, [-1002, -932], [y0, y1], [-967], y1 + 7)
    cucumbers(low, -967, [y0 + 18, y1 - 18], rand)
  }
  // Tomatoes lie closest to the drive, then peppers, then black cabbage.
  lay(lowFront, [-844, -736], front, [-817, -763], 9)
  straw(lowFront, [-836, -744], [492, 868], 440, rand)
  for (let k = 0; k < 7; k++) tomato(lowFront, [k % 2 ? -765 : -815, 514 + k * 55], rand, front)
  for (let k = 0; k < 3; k++) tomato(lowFront, [k === 1 ? -815 : -765, 514 + k * 165], rand, front)
  lay(lowBack, [-844, -736], [140, 390], [-817, -763], 11)
  for (const [x, fruit] of [
    [-817, 'yeşil'],
    [-763, 'kırmızı'],
  ])
    for (let k = 0; k < 6; k++) pepper(lowBack, [x, 162 + k * 41], fruit, rand)
  lay(lowBack, [-844, -736], [-60, 90], [-817, -763], 13)
  for (const x of [-817, -763]) for (const y of [-33, 15, 63]) kale(lowBack, [x, y], rand)
  return {
    'Mısır ve fasulye, ön': tallFront,
    'Mısır ve fasulye, arka': tallBack,
    'Salatalık ve domates': lowFront,
    'Salatalık, biber ve lahana': lowBack,
  }
}
