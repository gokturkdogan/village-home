// The picture of the cinema: a screen in a black velvet frame that floats before the wall, the
// projector with its beam and the low console with receiver and amplifier. Sizes are centimetres.
import { paint } from './avlu-sekil.mjs'
import { circle, clamp, smooth } from './avlu-kati.mjs'
import { OUT, UP, plateOf, ribs } from './ev-ebeveyn-ortak.mjs'
import { COAL, GREY, SILVER, WHITE, glowing, slim, tone } from './ev-calisma-masa.mjs'
import { wood } from './ev-cati-esya.mjs'
import { flat, type } from './ev-yazi.mjs'
import { loft } from './ev-sinema-sekil.mjs'
import { centre } from './ev-sinema-ses.mjs'

const mix = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k)
// Half the picture. It keeps the shape it was painted in, 1.89 to 1.
export const PICTURE = [122, 64.55],
  // Its middle over the floor, and how far it hangs before the wall.
  RISE = 105.5,
  AWAY = 9
const EDGE = 4,
  VELVET = [0.9, 0.9, 1.1],
  WALNUT = [58, 32, 17]

// Drawn on its wall: x from the middle to the right, y out of the wall. `glow` gives the colour of
// the light behind the frame by the place along x, -1 to 1.
export function screen(kit, lamps, glow) {
  const [w, h] = PICTURE,
    [W, H] = [w + EDGE, h + EDGE]
  kit.at([0, 0, RISE], OUT, () => {
    // The light on the wall: sheets that fade away from the edge of the frame.
    for (const [far, power] of [
      [7, 1],
      [12, 1],
      [18, 1],
      [26, 1],
      [36, 1],
      [48, 1],
      [64, 0.9],
    ])
      halo(kit, [W - 3, H - 3], far, power, glow, 0.4 + far * 0.004)
    // The strip itself shows as a fine line around the frame.
    const [a, b] = [W + 0.5, H + 0.5]
    for (const [from, to] of [
      [
        [-a, b],
        [a, b],
      ],
      [
        [a, -b],
        [a, b],
      ],
      [
        [-a, -b],
        [a, -b],
      ],
      [
        [-a, -b],
        [-a, b],
      ],
    ])
      glowing(
        kit,
        [
          [...from, AWAY - 4.2],
          [...to, AWAY - 4.2],
        ],
        1.3,
        (k) => glow((from[0] + (to[0] - from[0]) * k) / a),
        [0, 0, 1],
        24,
      )
    // The board of the screen, and four bars with a slope toward the picture.
    kit.box('Renk', [-W + 1, W - 1], [-H + 1, H - 1], [AWAY - 4, AWAY - 0.4], VELVET, { cell: 60 })
    for (const [axis, way] of [
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 1],
    ]) {
      const n = 14,
        at = (k, e, z) => {
          const long = (axis ? W : H) - (EDGE - e),
            s = -long + (2 * long * k) / n,
            o = way * ((axis ? h : w) + e)
          return axis ? [s, o, z] : [o, s, z]
        }
      for (let k = 0; k < n; k++)
        for (const [a, b, normal, tint] of [
          [[0, AWAY], [0.9, AWAY + 1.6], 1, 0.05],
          [[0.9, AWAY + 1.6], [EDGE, AWAY + 1.6], 0, 0],
          [[EDGE, AWAY + 1.6], [EDGE, AWAY - 4], -1, 0],
        ]) {
          const side = [0, 0, normal ? 0.5 : 1]
          side[axis ? 1 : 0] = -way * normal
          const x = axis ? ((k + 0.5) / n) * 2 - 1 : way
          kit.face(
            'Renk',
            [at(k, ...a), at(k + 1, ...a), at(k + 1, ...b), at(k, ...b)],
            side,
            // The slope catches a little of the picture.
            tint ? VELVET.map((v, q) => v + glow(x)[q] * tint) : VELVET,
            { gloss: tint ? -1 : 0.004 },
          )
        }
    }
    // The picture is brightest in its middle.
    const [cols, rows] = [24, 14]
    kit.skin(
      'Perde',
      Array.from({ length: rows + 1 }, (_, a) =>
        Array.from({ length: cols + 1 }, (_, b) => [
          -w + (2 * w * b) / cols,
          -h + (2 * h * a) / rows,
          AWAY,
        ]),
      ),
      (a, b) => {
        const [u, v] = [(b / cols) * 2 - 1, (a / rows) * 2 - 1]
        return [255, 255, 255].map((c) => c * (1 - 0.2 * clamp((u * u + v * v) / 2, 0, 1)))
      },
      {
        gloss: -1,
        out: () => [0, 0, 1],
        uv: ([x, y]) => [(x + w) / (2 * w), 1 - (y + h) / (2 * h)],
      },
    )
  })
  // What the picture and the strip behind it throw into the room.
  for (const [x, y, z, power, open] of [
    [-0.82, 22, 78, 0.34, 1],
    [-0.42, 22, 78, 0.26, 1],
    [0, 22, 78, 0.24, 1],
    [0.42, 22, 78, 0.26, 1],
    [0.82, 22, 78, 0.34, 1],
    [-0.6, 110, 60, 0.3],
    [0.6, 110, 60, 0.3],
    [-0.5, 220, 96, 0.36],
    [0.5, 220, 96, 0.36],
  ])
    lamps.push({
      at: kit.place([x * w, y, z]),
      tone: tone(glow(x)),
      power,
      ...(open && { dir: kit.aim([0, 1, 0]), beam: 0.6 }),
    })
  for (let k = 0; k < 9; k++) {
    const x = (k / 8) * 2 - 1
    lamps.push({ at: kit.place([x * W, 7, RISE + H + 5]), tone: tone(glow(x)), power: 0.07 })
  }
}
// One sheet of light around a frame: strong at its edge, nothing at `far`.
function halo(kit, [w, h], far, power, glow, z) {
  const part = kit.part('Cam'),
    steps = 4,
    outline = []
  // Points around the frame: where they start and which way they go.
  const side = (a, b, n, way) => {
    for (let k = 0; k < n; k++) outline.push([a.map((v, q) => v + ((b[q] - v) * k) / n), way])
  }
  const corner = (at, from) => {
    for (let k = 0; k < 6; k++) {
      const q = from + (k / 6) * (Math.PI / 2)
      outline.push([at, [Math.cos(q), Math.sin(q)]])
    }
  }
  side([w, -h], [w, h], 8, [1, 0])
  corner([w, h], 0)
  side([w, h], [-w, h], 16, [0, 1])
  corner([-w, h], Math.PI / 2)
  side([-w, h], [-w, -h], 8, [-1, 0])
  corner([-w, -h], Math.PI)
  side([-w, -h], [w, -h], 16, [0, -1])
  corner([w, -h], 1.5 * Math.PI)
  const ids = outline.map(([at, way]) =>
    Array.from({ length: steps + 1 }, (_, k) => {
      const q = k / steps,
        [x, y] = at.map((v, n) => v + way[n] * far * q)
      return kit.point(
        part,
        [x, y, z],
        [0, 0, 1],
        [0, 0],
        glow(clamp(x / w, -1, 1)),
        -Math.max(0.002, power * (1 - q) ** 1.6),
      )
    }),
  )
  ids.forEach((a, n) => {
    const b = ids[(n + 1) % ids.length]
    for (let k = 0; k < steps; k++) part.i.push(a[k], a[k + 1], b[k + 1], a[k], b[k + 1], b[k])
  })
}

// The projector hangs head down from the ceiling. Its own middle is 0, y looks at the screen.
const LENS = { x: 0, y: 25.6, z: 0.4 }
export function projector(kit, lamps, high) {
  const BODY = paint(44, 45, 51),
    [w, d] = [25, 22]
  loft(kit, 'Renk', [w, d], [-8.6, 8.6], BODY, { r: 7, e: 2.4, gloss: 0.05, steps: 6 })
  // A seam around the body, and the plate on its upper side.
  loft(kit, 'Renk', [w + 0.12, d + 0.12], [1.9, 2.3], [2, 2, 2.4], {
    r: 7,
    e: 0,
    solid: false,
    steps: 6,
  })
  kit.at([0, d, 0], OUT, () => {
    // The lens: a ring in a dark well, barrel, glass with its coloured coat and the light in it.
    kit.lathe(
      'Renk',
      [
        [9.6, -1],
        [9.6, 0.9],
        [9.2, 1.3],
        [8.2, 1.3],
        [7.7, 0.4],
        [7.7, 0.4],
        [7.4, 0.4],
        [7.4, 0.4],
        [7.4, 3.2],
        [7, 3.7],
        [6.3, 3.7],
        [5.6, 2.4],
        [5.6, 2.4],
        [5, 2.2],
      ],
      (a) => (a < 5 ? GREY : a < 8 ? [3, 3, 4] : a < 11 ? [16, 16, 19] : [4, 4, 6]),
      { around: 44, gloss: 0.08 },
    )
    kit.lathe(
      'Renk',
      [
        [5, 2.2],
        [4.3, 2.9],
        [3.2, 3.3],
        [2, 3.55],
        [0, 3.65],
      ],
      (a, b) =>
        [
          paint(40, 60, 120),
          paint(110, 90, 210),
          paint(150, 190, 255),
          paint(226, 240, 255),
          paint(255, 255, 255),
        ][a].map((v) => v * (0.82 + 0.18 * Math.cos((b / 36) * 4 * Math.PI))),
      { around: 36, gloss: -1 },
    )
    // Slots for the air on both sides of it.
    for (const s of [-1, 1])
      for (let k = 0; k < 9; k++) {
        const x = s * (12.4 + k * 0.92)
        kit.box('Renk', [x - 0.24, x + 0.24], [-4.6, 5], [-0.2, 0.06], [0.6, 0.6, 0.8], {
          shade: false,
          skip: '-z',
          gloss: -1,
        })
      }
    for (const [k, tint] of [paint(90, 200, 255), paint(120, 255, 160), GREY].entries())
      kit.prism('Renk', circle(0.32, 10, [18.2 + k * 1.3, -6.3]), [0, 0.08], tint, {
        backs: false,
        gloss: -1,
      })
    type(kit, '4K HDR', [-20.2, -5.5], 0.24, SILVER, 0.06)
  })
  // Vents in its sides, sockets behind.
  for (const s of [-1, 1])
    for (let k = 0; k < 13; k++)
      kit.box(
        'Renk',
        s > 0 ? [w - 0.1, w + 0.06] : [-w - 0.06, -w + 0.1],
        [-12 + k * 1.7, -11 + k * 1.7],
        [-5, 0.8],
        [0.8, 0.8, 1],
        { shade: false, gloss: -1 },
      )
  kit.box('Renk', [-15, 15], [-d - 0.1, -d + 0.2], [-5.6, 0.6], [3, 3, 3.6], slim)
  for (let k = 0; k < 6; k++)
    kit.box(
      'Renk',
      [-13 + k * 4.4, -10.4 + k * 4.4],
      [-d - 0.3, -d],
      [-3.4, -2.2],
      k < 2 ? SILVER : paint(60, 90, 170),
      slim,
    )
  // Four arms, the joint, the tube and the plate at the ceiling.
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      kit.tube(
        'Renk',
        [
          [a * 3, b * 3, 12.6],
          [a * 9, b * 7, 12.2],
          [a * 14, b * 11, 11],
          [a * 14.6, b * 11.4, 8.4],
        ],
        0.8,
        [12, 12, 14],
        { around: 7, gloss: 0.08, flat: 0.6 },
      )
      kit.rod('Renk', [a * 14.6, b * 11.4, 8.4], [a * 14.6, b * 11.4, 9.4], 1.5, SILVER, {
        around: 12,
        gloss: 0.1,
      })
    }
  loft(kit, 'Renk', [5, 5], [11.8, 13.6], [12, 12, 14], { r: 1.4, e: 0.3, gloss: 0.06 })
  kit.rod('Renk', [0, 0, 13.4], [0, 0, high - 1], 2.1, [14, 14, 16], { around: 18, gloss: 0.08 })
  kit.rod('Renk', [0, 0, 14], [0, 0, 16.4], 2.9, [9, 9, 10], { around: 18, gloss: 0.08 })
  loft(kit, 'Renk', [9, 9], [high - 1.4, high], [12, 12, 14], { r: 2, e: 0.4, gloss: 0.05 })
  kit.tube(
    'Renk',
    [
      [-6, -d - 0.4, -2.8],
      [-6, -d - 5, -2],
      [-5, -d - 6, 6],
      [-3, -d + 6, 14.6],
      [-2.4, -4, 16],
      [-2.4, -2.6, high],
    ],
    0.42,
    [5, 5, 6],
    { around: 6 },
  )
  lamps.push({
    at: kit.place([LENS.x, LENS.y + 4, LENS.z]),
    tone: [0.75, 0.85, 1],
    power: 0.03,
  })
}
// Its beam, thin sheets from the lens toward the corners of the picture. `to` is the middle of it.
// It fades before it comes down to the eyes of someone who stands.
const REACH = 0.4
export function beam(kit, to) {
  const part = kit.part('Cam'),
    from = [LENS.x, LENS.y + 0.4, LENS.z],
    n = 10
  for (const [size, power] of [
    [1, 0.7],
    [0.72, 0.5],
    [0.42, 0.45],
  ]) {
    const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ],
      ids = corners.map(([a, b]) =>
        Array.from({ length: n + 1 }, (_, k) => {
          const q = REACH * (k / n) ** 1.4,
            start = [from[0] + a * 2.4 * size, from[1], from[2] + b * 1.6 * size],
            end = [to[0] + a * PICTURE[0] * size, to[1], to[2] + b * PICTURE[1] * size]
          return kit.point(
            part,
            start.map((v, i) => v + (end[i] - v) * q),
            [0, 0, 1],
            [0, 0],
            mix([210, 226, 255], [140, 150, 240], k / n),
            -Math.max(0.001, power * (1 - k / n) ** 1.3),
          )
        }),
      )
    ids.forEach((a, m) => {
      const b = ids[(m + 1) % 4]
      for (let k = 0; k < n; k++) part.i.push(a[k], a[k + 1], b[k + 1], a[k], b[k + 1], b[k])
    })
  }
}

// The low console hangs below the screen: receiver, the speaker for the voices, amplifier.
export const CONSOLE = { half: 124, deep: 38, z: [8, 31] }
export function rack(kit, lamps, glow) {
  const { half, deep, z } = CONSOLE,
    [low, top] = z,
    board = { cell: 24, soft: 0.25 },
    // The picture of the oak ends after 139 cm, on the long boards it is drawn out.
    long = { ...board, scale: 0.98 / (2 * half), offset: [0.5, 0.2] }
  wood(kit, [-half, half], [0, deep], [top - 2.2, top], WALNUT, long)
  wood(kit, [-half, half], [0, deep], [low, low + 2.2], WALNUT, long)
  kit.box('Renk', [-half + 1, half - 1], [0, 1.4], [low + 2, top - 2], [3, 3, 3.6], { cell: 40 })
  for (const x of [-half, -84, -34, 32, 82, half - 2])
    wood(kit, [x, x + 2], [0.4, deep - 0.4], [low + 2.2, top - 2.2], WALNUT, { ...board, grain: 'z' })
  kit.solid(
    [
      [-half, 0, low],
      [half, 0, low],
      [half, deep, low],
      [-half, deep, low],
      [-half, 0, top],
      [half, 0, top],
      [half, deep, top],
      [-half, deep, top],
    ],
    [
      [0, 1, 2],
      [0, 2, 3],
      [4, 5, 6],
      [4, 6, 7],
    ],
  )
  // Doors of round ribs at both ends.
  for (const x of [
    [-half + 2.2, -84.2],
    [84.2, half - 2.2],
  ])
    ribs(kit, x, deep - 2.4, [low + 2.6, top - 2.6], { wide: 2.4, deep: 1.3, tint: [48, 26, 14] })
  kit.at([-1, 18, low + 2.2], UP, () => centre(kit))
  kit.at([-58, 19, low + 2.2], UP, () => receiver(kit))
  kit.at([58, 19, low + 2.2], UP, () => amplifier(kit, lamps))
  // Light below it, on the floor.
  glowing(
    kit,
    [
      [-half + 3, deep - 5, low - 0.1],
      [half - 3, deep - 5, low - 0.1],
    ],
    1.4,
    (k) => glow(k * 2 - 1),
    [0, 0, -1],
    24,
  )
  for (let k = 0; k < 12; k++) {
    const q = ((k + 0.5) / 12) * 2 - 1
    lamps.push({ at: kit.place([q * half, deep - 4, low - 2.4]), tone: tone(glow(q)), power: 0.03 })
  }
}
const feet = (kit, w) => {
  for (const a of [-1, 1])
    kit.rod('Renk', [a * w, 11, 0], [a * w, 11, 1.4], 2.2, COAL, { around: 14, gloss: 0.06 })
}
const knob = (kit, x, y, r, tint = COAL) =>
  kit.at([x, y, 0], UP, () => {
    kit.lathe(
      'Renk',
      [
        [r * 1.16, 0],
        [r * 1.16, 0.12],
        [r, 0.16],
        [r, 1.9],
        [r * 0.92, 2.1],
        [0, 2.1],
      ],
      (a, b) => tint.map((v) => v * (a > 1 && b % 2 ? 0.7 : 1)),
      { around: 32, gloss: 0.09 },
    )
    kit.box('Renk', [-0.12, 0.12], [r * 0.4, r * 0.88], [2.1, 2.16], WHITE, slim)
  })
function receiver(kit) {
  feet(kit, 17)
  loft(kit, 'Renk', [21.6, 15], [1.4, 16.4], [9, 9, 10.4], { r: 0.6, e: 0.4 })
  kit.at([0, 15, 9], OUT, () => {
    flat(kit, [-10, 10], [-1.2, 5.6], [1, 1.4, 2.2], 0.05)
    type(kit, '7.2.4 SURROUND', [-8.9, 4.7], 0.19, paint(130, 214, 255), 0.09)
    type(kit, '-24.5 dB', [-8.9, 2.2], 0.33, paint(200, 236, 255), 0.09)
    // Small bars for the sound of each channel.
    for (let k = 0; k < 11; k++) {
      const h = 0.5 + 1.7 * Math.abs(Math.sin(k * 1.9 + 0.6))
      flat(kit, [4.2 + k * 0.48, 4.5 + k * 0.48], [-0.6, -0.6 + h], paint(80, 190, 255), 0.09)
    }
    knob(kit, -16, 2, 3, [14, 14, 16])
    knob(kit, 16, 2, 3, [14, 14, 16])
    for (let k = 0; k < 9; k++)
      kit.box('Renk', [-9.4 + k * 2.2, -8 + k * 2.2], [-4.6, -3.9], [0, 0.25], [22, 22, 25], slim)
    kit.prism('Renk', circle(0.7, 16, [-18.6, -4.8]), [0, 0.2], paint(255, 150, 60), {
      gloss: -1,
      backs: false,
    })
  })
}
// Two blue meters with their needles.
function amplifier(kit, lamps) {
  feet(kit, 17)
  loft(kit, 'Renk', [21.6, 15], [1.4, 16.4], [6, 6, 7], { r: 0.6, e: 0.4 })
  kit.at([0, 15, 9.4], OUT, () => {
    for (const s of [-1, 1])
      kit.at([s * 9.6, 0.8, 0], UP, () => {
        kit.prism('Renk', plateOf(8, 3.9, 0.7, 3), [0, 0.5], SILVER, { gloss: 0.08, backs: false })
        for (let k = 0; k < 6; k++)
          flat(
            kit,
            [-7.4, 7.4],
            [-3.3 + k * 1.1, -2.2 + k * 1.1],
            mix(paint(10, 60, 190), paint(90, 200, 255), smooth(5, 0, k)),
            0.52,
          )
        for (let k = 0; k < 13; k++) {
          const a = Math.PI * (0.78 - (k / 12) * 0.56),
            at = (q) => [q * Math.cos(a), -5.6 + q * Math.sin(a), 0.56]
          glowing(kit, [at(k % 3 ? 7.2 : 6.7), at(7.8)], 0.14, () => WHITE, [0, 0, 1])
        }
        const a = Math.PI * (s < 0 ? 0.56 : 0.5)
        glowing(
          kit,
          [
            [0.4 * Math.cos(a), -3.1, 0.6],
            [7.6 * Math.cos(a), -5.6 + 7.6 * Math.sin(a), 0.6],
          ],
          0.16,
          () => [4, 4, 8],
          [0, 0, 1],
        )
      })
    for (const x of [-18, 18]) knob(kit, x, -5.2, 1.2, SILVER)
    flat(kit, [-0.5, 0.5], [-5.5, -4.9], paint(90, 220, 255), 0.05)
  })
  lamps.push({ at: kit.place([0, 20, 10]), tone: [0.2, 0.5, 1], power: 0.03 })
}
