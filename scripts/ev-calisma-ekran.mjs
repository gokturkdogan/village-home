// What the screens of the study show: an editor with code, the terminal with its tests, the house in
// a browser and a laptop at work. Each picture is drawn from its middle: x to the right, y up.
import { paint, random } from './avlu-sekil.mjs'
import { INKS, code, flat, type } from './ev-yazi.mjs'

const BACK = paint(22, 24, 36),
  SIDE = paint(16, 18, 28),
  BAR = paint(12, 13, 21),
  LINE = paint(38, 41, 60),
  CYAN = paint(90, 224, 240),
  PINK = paint(255, 92, 190),
  VIOLET = paint(150, 110, 255),
  GREEN = paint(120, 226, 130),
  RED = paint(255, 100, 100),
  AMBER = paint(255, 196, 92)
const lights = (kit, x, y, r = 0.36) =>
  [RED, AMBER, GREEN].forEach((tint, k) =>
    flat(kit, [x + k * r * 3, x + k * r * 3 + r * 1.7], [y - r * 0.85, y + r * 0.85], tint, 0.05),
  )
const SOURCE = `import { doors } from './doors.ts'
import { Walk, type Stop } from './world.ts'

// Every step is checked against the grid.
export class Visitor extends Walk {
  private speed = 183
  private goal: Stop | null = null

  async visit(stop: Stop) {
    const path = this.route(stop)
    for (const step of path) {
      const door = doors.find((d) => d.near(step))
      if (door) await door.open()
      this.slide(step.x - this.x, step.y - this.y)
    }
    this.goal = null
    return path.length
  }

  route(to: Stop) {
    const open = new Heap([this.cell()])
    while (open.size > 0) {
      const at = open.pop()
      if (at.equals(to)) return at.trace()
      open.push(at.next(4))
    }
    return []
  }
}`.split('\n')
const FILES = [
  ['src', 0, 'kind'],
  ['doors.ts', 1],
  ['gates.ts', 1],
  ['genis.ts', 1],
  ['main.ts', 1],
  ['scene.ts', 1],
  ['visitor.ts', 1, 'on'],
  ['world.ts', 1],
  ['scripts', 0, 'kind'],
  ['ev-cati.mjs', 1],
  ['ev-calisma.mjs', 1],
  ['tests', 0, 'kind'],
  ['walk.test.mjs', 1],
  ['index.html', 0],
  ['package.json', 0],
  ['vite.config.js', 0],
]
// `w` and `h` are half the size of the picture.
export function editor(kit, [w, h], dot = 0.135) {
  const row = dot * 9.6,
    tree = -w + 14.5,
    top = h - 2.4
  flat(kit, [-w, w], [-h, h], BACK)
  flat(kit, [-w, tree], [-h, h], SIDE, 0.01)
  flat(kit, [-w, w], [h - 2, h], BAR, 0.02)
  lights(kit, -w + 0.8, h - 1)
  type(kit, 'visitor.ts - dag-evi-fps', [-9, h - 0.5], dot * 0.92, INKS.note, 0.05)
  FILES.forEach(([name, deep, ink], k) => {
    const y = top - 0.8 - k * row * 1.12
    if (ink === 'on') flat(kit, [-w, tree], [y - row, y + 0.18], LINE, 0.02)
    type(
      kit,
      (deep ? '' : /\./.test(name) ? '' : '> ') + name,
      [-w + 1 + deep * 1.5, y],
      dot,
      ink === 'on' ? INKS.plain : ink ? INKS[ink] : INKS.note,
    )
  })
  // The open file has a tab, and the line at work a lighter ground.
  flat(kit, [tree, tree + 14], [top - 1.9, top + 0.4], LINE, 0.02)
  flat(kit, [tree, tree + 14], [top + 0.25, top + 0.4], CYAN, 0.03)
  type(kit, 'visitor.ts', [tree + 1.6, top - 0.2], dot, INKS.plain)
  const from = top - 2.9
  flat(
    kit,
    [tree, w - 5.4],
    [from - 13 * row - row + 0.22, from - 13 * row + 0.22],
    paint(32, 35, 54),
    0.015,
  )
  SOURCE.slice(0, 28).forEach((line, k) => {
    const y = from - k * row
    if (y - row < -h + 1.6) return
    type(kit, String(k + 1).padStart(2), [tree + 0.7, y], dot, k === 13 ? INKS.plain : INKS.note)
    code(kit, line, [tree + 3.2, y], dot)
    // The small map at the right edge.
    const indent = line.length - line.trimStart().length
    if (line.trim())
      flat(
        kit,
        [w - 4.8 + indent * 0.07, w - 4.8 + Math.min(4.4, line.length * 0.07)],
        [top - 1 - k * 0.42, top - 0.78 - k * 0.42],
        [INKS.word, INKS.call, INKS.text][k % 3].map((v) => v * 0.6),
        0.03,
      )
  })
  flat(
    kit,
    [tree + 3.2 + 53 * 6 * dot, tree + 3.2 + 53 * 6 * dot + 0.14],
    [from - 14 * row + 0.2, from - 13 * row + 0.1],
    CYAN,
    0.05,
  )
  flat(kit, [-w, w], [-h, -h + 1.5], paint(98, 70, 220), 0.04)
  type(kit, 'main   0 errors   0 warnings', [-w + 1, -h + 1.28], dot * 0.9, INKS.plain, 0.06)
  type(kit, 'Ln 14, Col 54   TypeScript', [w - 21, -h + 1.28], dot * 0.9, INKS.plain, 0.06)
}
// Tests above, load of the machine and the history of the project below.
export function terminal(kit, [w, h], dot = 0.135) {
  const row = dot * 10,
    r = random(5)
  flat(kit, [-w, w], [-h, h], BAR)
  flat(kit, [-w, w], [h - 2, h], SIDE, 0.02)
  lights(kit, -w + 0.8, h - 1)
  type(kit, 'zsh - npm test', [-5.6, h - 0.5], dot * 0.92, INKS.note, 0.05)
  const lines = [
    [
      ['~/dag-evi-fps ', CYAN],
      ['main ', PINK],
      ['$ npm test', INKS.plain],
    ],
    [
      ['ok  ', GREEN],
      ['iki merdiven yukari', INKS.plain],
      ['   12 ms', INKS.note],
    ],
    [
      ['ok  ', GREEN],
      ['iki merdiven asagi', INKS.plain],
      ['     9 ms', INKS.note],
    ],
    [
      ['ok  ', GREEN],
      ['on iki kapi, iki yon', INKS.plain],
      ['  31 ms', INKS.note],
    ],
    [
      ['ok  ', GREEN],
      ['cati katinda yuruyus', INKS.plain],
      ['  14 ms', INKS.note],
    ],
    [
      ['ok  ', GREEN],
      ['konum adlari', INKS.plain],
      ['           4 ms', INKS.note],
    ],
    [
      ['ok  ', GREEN],
      ['dogrulanan model', INKS.plain],
      ['      88 ms', INKS.note],
    ],
    [['# pass 81  # fail 0', GREEN]],
    [
      ['~/dag-evi-fps ', CYAN],
      ['main ', PINK],
      ['$ npm run build', INKS.plain],
    ],
    [
      ['vite v7 ', VIOLET],
      ['building for production...', INKS.note],
    ],
    [['built in 2.41s', GREEN]],
  ]
  lines.forEach((parts, k) => {
    let x = -w + 1.2
    for (const [text, ink] of parts) x = type(kit, text, [x, h - 3.4 - k * row], dot, ink)
  })
  const floor = -h + 1.6,
    high = h * 0.62
  flat(kit, [-w, w], [floor + high + 2.6, floor + high + 2.7], LINE, 0.03)
  // Two curves as filled columns.
  for (const [x0, name, tint, seed] of [
    [-w + 1.2, 'CPU 34%', CYAN, 0],
    [0.6, 'GPU 61%', PINK, 2],
  ]) {
    const wide = w - 2.4,
      n = 34
    type(kit, name, [x0, floor + high + 1.8], dot, tint)
    flat(kit, [x0, x0 + wide], [floor, floor + high], SIDE, 0.02)
    for (let k = 1; k < 4; k++)
      flat(kit, [x0, x0 + wide], [floor + (high * k) / 4, floor + (high * k) / 4 + 0.05], LINE, 0.03)
    for (let k = 0; k < n; k++) {
      const v =
          (0.42 + 0.2 * Math.sin(k * 0.45 + seed) + 0.12 * Math.sin(k * 1.1 + seed * 2) + 0.12 * r()) *
          high,
        a = x0 + (wide * k) / n,
        b = x0 + (wide * (k + 1)) / n - 0.06
      flat(
        kit,
        [a, b],
        [floor, floor + v],
        tint.map((c) => c * 0.22),
        0.04,
      )
      flat(kit, [a, b], [floor + v - 0.22, floor + v], tint, 0.05)
    }
  }
}
// The house itself in a browser: a view of the mountains, and the developer's panel beside it.
export function browser(kit, [w, h], dot = 0.135) {
  flat(kit, [-w, w], [-h, h], SIDE)
  flat(kit, [-w, w], [h - 3.8, h], paint(30, 32, 46), 0.02)
  lights(kit, -w + 0.8, h - 1)
  flat(kit, [-w + 5, -w + 19], [h - 2, h - 0.2], BACK, 0.03)
  type(kit, 'Dag Evi', [-w + 6, h - 0.6], dot, INKS.plain, 0.06)
  flat(kit, [-w + 5, w - 2], [h - 3.5, h - 2.2], BAR, 0.03)
  type(kit, 'localhost:5173/?stats=1', [-w + 6, h - 2.35], dot, INKS.note, 0.06)
  const [x0, x1, y0, y1] = [-w + 0.4, w * 0.34, -h + 0.4, h - 4.2]
  kit.face(
    'Ekran',
    [
      [x0, y0, 0.04],
      [x1, y0, 0.04],
      [x1, y1, 0.04],
      [x0, y1, 0.04],
    ],
    [0, 0, 1],
    [255, 255, 255],
    { gloss: -1, uv: ([x, y]) => [0.12 + (0.76 * (x - x0)) / (x1 - x0), 1 - (y - y0) / (y1 - y0)] },
  )
  flat(kit, [x0 + 1, x0 + 14], [y1 - 2.6, y1 - 0.8], BAR, 0.06)
  type(kit, 'Cati sahanligi', [x0 + 1.6, y1 - 1.1], dot, INKS.plain, 0.09)
  flat(kit, [x1 - 9, x1 - 1], [y1 - 2.6, y1 - 0.8], BAR, 0.06)
  type(kit, '120 fps', [x1 - 8, y1 - 1.1], dot, GREEN, 0.09)
  // The two sticks of the game on a phone.
  for (const x of [x0 + 5, x1 - 5])
    for (const [r, tint, z] of [
      [2.6, [30, 34, 44], 0.06],
      [1.2, [150, 156, 168], 0.08],
    ])
      kit.face(
        'Renk',
        Array.from({ length: 20 }, (_, k) => {
          const a = (k / 20) * 2 * Math.PI
          return [x + r * Math.cos(a), y0 + 4 + r * Math.sin(a), z]
        }),
        [0, 0, 1],
        tint,
        { gloss: -1 },
      )
  const panel = [
    ['Elements  Console', CYAN],
    ['', CYAN],
    ['<canvas id="view">', INKS.kind],
    ['  width: 1920', INKS.count],
    ['  height: 1080', INKS.count],
    ['</canvas>', INKS.kind],
    ['', CYAN],
    ['> ev.walker.z', INKS.plain],
    ['< 612', INKS.count],
    ['> ev.gates.all', INKS.plain],
    ['< Array(21)', INKS.call],
    ['> stops.length', INKS.plain],
    ['< 23', INKS.count],
    ['', CYAN],
    ['[scene] ready', GREEN],
    ['[walk] grid ok', GREEN],
    ['[doors] 12', GREEN],
  ]
  flat(kit, [x1 + 0.4, x1 + 0.5], [-h, h - 3.8], LINE, 0.04)
  panel.forEach(([text, ink], k) => type(kit, text, [x1 + 1.4, y1 - 0.4 - k * dot * 10.4], dot, ink))
}
// The laptop: mountains behind a window with code, the menu above and the row of apps below.
export function laptop(kit, [w, h]) {
  const dot = 0.075
  kit.face(
    'Ekran',
    [
      [-w, -h, 0],
      [w, -h, 0],
      [w, h, 0],
      [-w, h, 0],
    ],
    [0, 0, 1],
    [255, 255, 255],
    { gloss: -1, uv: ([x, y]) => [0.09 + (0.82 * (x + w)) / (2 * w), 0.5 - y / (2 * h)] },
  )
  flat(kit, [-w, w], [h - 0.7, h], paint(24, 26, 40), 0.01)
  type(kit, 'Code  File  Edit  View  Go', [-w + 0.6, h - 0.05], dot * 0.86, INKS.plain, 0.03)
  type(kit, '21:47', [w - 3, h - 0.05], dot * 0.86, INKS.plain, 0.03)
  // The notch around the camera.
  flat(kit, [-1.7, 1.7], [h - 0.66, h], [0.6, 0.6, 0.6], 0.04)
  const [x0, x1, y0, y1] = [-w + 2.2, w - 5.4, -h + 3.2, h - 1.9]
  flat(kit, [x0, x1], [y0, y1], BACK, 0.03)
  flat(kit, [x0, x1], [y1 - 1.1, y1], SIDE, 0.04)
  lights(kit, x0 + 0.5, y1 - 0.55, 0.2)
  SOURCE.slice(4, 21).forEach((line, k) => {
    const y = y1 - 1.5 - k * dot * 9.4
    if (y - 0.7 > y0) code(kit, line, [x0 + 0.7, y], dot, 0.06)
  })
  const [a, b, c, d] = [w - 9.2, w - 1.2, -h + 4.6, h - 4.4]
  flat(kit, [a, b], [c, d], BAR, 0.08)
  flat(kit, [a, b], [d - 0.9, d], LINE, 0.09)
  lights(kit, a + 0.4, d - 0.45, 0.17)
  ;['$ git status', 'On branch main', 'nothing to commit', '$ npm run dev', 'ready in 412 ms'].forEach(
    (text, k) =>
      type(kit, text, [a + 0.5, d - 1.4 - k * 0.8], dot * 0.86, k % 3 ? INKS.note : GREEN, 0.11),
  )
  const apps = [CYAN, VIOLET, GREEN, AMBER, RED, PINK, INKS.plain, INKS.call, INKS.kind]
  flat(kit, [-7.4, 7.4], [-h + 0.4, -h + 2.1], paint(58, 62, 88), 0.03)
  apps.forEach((tint, k) => {
    const x = -6.9 + k * 1.55
    flat(kit, [x, x + 1.2], [-h + 0.65, -h + 1.85], tint, 0.05)
    flat(
      kit,
      [x + 0.3, x + 0.9],
      [-h + 0.95, -h + 1.55],
      tint.map((v) => v * 0.35),
      0.06,
    )
  })
}
