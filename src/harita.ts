// Both maps: the round one in the lower left corner, where whatever lies ahead is up, and the big one
// of the menu, that fills the screen on demand, can be dragged and takes its visitor to a place. They
// show the village roads and houses, our garden, the visitor and the cars. Places are plan
// centimetres, see docs/HARITA.md.
import { AREA, COVER, cover } from './aktas.ts'
import { WALLS, fromWalls } from './cevre.ts'
import { houses, piecesNear, rows, turned } from './koy.ts'
import type { Ride } from './surus.ts'
import { clamp, exp, room, stops, type Walk } from './world.ts'

// Open green and tea, forest, dry grass, bare earth.
const GROUND = [
    [58, 84, 66],
    [31, 52, 43],
    [86, 88, 62],
    [92, 82, 66],
  ],
  LAWN = '#4d6f55',
  PAVED = '#a9aca0',
  WALL = '#efe4cc',
  // What stands in our garden: house, garage, sauna with its wood, kamelya, firewood, serender.
  OURS = [
    [-100, -100, 1100, 950],
    [-715, 149, -100, 956],
    [-1464, -1690, -1044, -782],
    [1370, -381, 1891, -19],
    [1100, -212, 1370, -19],
    [1711, 607, 1913, 1197],
    [-1490, 1250, -1155, 1625],
  ],
  // The hot tub and the fire pit.
  ROUND: [x: number, y: number, r: number, tint: string][] = [
    [-670, -1518, 112, '#6fc3d8'],
    [1590, -1174, 120, '#e58b4a'],
  ],
  HOUSE = { x: 500, y: 425 },
  // Yaw 0 looks to 100° on the compass.
  NORTH = (-100 * Math.PI) / 180
// From the plan to the map, seen by somebody at `from`: right and down, still in centimetres.
export const onMap = (
  from: { x: number; y: number; yaw: number },
  x: number,
  y: number,
): [right: number, down: number] => {
  const [dx, dy, s, c] = [x - from.x, y - from.y, Math.sin(from.yaw), Math.cos(from.yaw)]
  return [dx * c + dy * s, dy * c - dx * s]
}
// How far it shows, from its middle to its rim: our garden, the lane before it or, in a fast car,
// the next bends.
export const sight = (x: number, y: number, speed?: number) =>
  speed === undefined
    ? 2700 + 3800 * clamp(fromWalls(x, y) / 2500, 0, 1)
    : 6500 + Math.min(11500, speed * 420)

type Pen = CanvasRenderingContext2D
// The green below everything, one dot for 5 m.
let ground: HTMLCanvasElement | undefined
function green() {
  if (ground) return ground
  ground = document.createElement('canvas')
  ground.width = COVER.wide
  ground.height = COVER.high
  const paint = ground.getContext('2d')!,
    picture = paint.createImageData(COVER.wide, COVER.high),
    // On the tea hill stands no wood, whatever the picture from above shows, see src/kubbe.ts.
    lies = cover.map((kind, k) =>
      rows(
        COVER.x + ((k % COVER.wide) + 0.5) * COVER.step,
        COVER.y + (Math.floor(k / COVER.wide) + 0.5) * COVER.step,
      )
        ? 0
        : kind,
    ),
    tint = (k: number, c: number) => (GROUND[lies[k]] ?? GROUND[0])[c]
  // Each dot takes a share of its neighbours, so no square edges remain.
  for (let k = 0; k < cover.length; k++) {
    for (let c = 0; c < 3; c++) {
      let sum = 0,
        all = 0
      for (let j = -1; j < 2; j++)
        for (let i = -1; i < 2; i++) {
          const q = k + j * COVER.wide + i
          if (q < 0 || q >= cover.length) continue
          const w = (2 - Math.abs(i)) * (2 - Math.abs(j))
          sum += w * tint(q, c)
          all += w
        }
      picture.data[k * 4 + c] = sum / all
    }
    picture.data[k * 4 + 3] = 255
  }
  paint.putImageData(picture, 0, 0)
  return ground
}
// All that lies within `reach` of a place, drawn in plan centimetres.
function plan(g: Pen, x: number, y: number, scale: number, reach: number) {
  const box = (at: readonly [number, number], a: number, [u, v]: readonly [number, number]) =>
    [
      [-u, -v],
      [u, -v],
      [u, v],
      [-u, v],
    ].forEach((c, k) => g[k ? 'lineTo' : 'moveTo'](...turned(at, a, c[0], c[1])))
  g.drawImage(green(), COVER.x, COVER.y, COVER.wide * COVER.step, COVER.high * COVER.step)
  const garden = fromWalls(x, y) < reach
  if (garden) {
    g.fillStyle = LAWN
    g.fillRect(WALLS.x[0], WALLS.y[0], WALLS.x[1] - WALLS.x[0], WALLS.y[1] - WALLS.y[0])
    // The drive and the path, out to the lane, and the paths of the back garden.
    g.fillStyle = PAVED
    g.fillRect(446, -1780, 130, 1680)
    g.fillRect(-909, -1239, 2210, 130)
    g.fillRect(-715, 956, 438, 1144)
    g.fillRect(204, 950, 134, 1150)
  }
  // Lanes keep a width one can see, however far the map reaches.
  const pieces = piecesNear(x, y, reach).filter(({ kind }) => kind !== 'taş')
  g.lineCap = 'round'
  for (const edge of [true, false])
    for (const earth of [true, false]) {
      const widths = new Map<number, typeof pieces>()
      for (const p of pieces) {
        const { kind, half } = p
        if ((kind === 'toprak') !== earth) continue
        const wide = Math.max(2 * half, (earth ? 1.6 : half > 200 ? 4 : 2.6) / scale)
        if (!widths.has(wide)) widths.set(wide, [])
        widths.get(wide)!.push(p)
      }
      for (const [wide, some] of widths) {
        g.beginPath()
        for (const { a, b } of some) {
          g.moveTo(...a)
          g.lineTo(...b)
        }
        g.lineWidth = wide + (edge ? 2.5 / scale : 0)
        g.strokeStyle = edge ? '#16211c' : earth ? '#a98d63' : '#d9dbcf'
        g.stroke()
      }
    }
  for (const mosque of [false, true]) {
    g.beginPath()
    for (const { at, a, half, type } of houses)
      if ((type === 'cami') === mosque && Math.hypot(at[0] - x, at[1] - y) < reach + 1500)
        box(at, a, half)
    g.fillStyle = mosque ? '#8fd3c3' : '#b3917d'
    g.fill()
  }
  if (!garden) return
  g.fillStyle = '#f4d49e'
  for (const [a, b, c, d] of OURS) g.fillRect(a, b, c - a, d - b)
  for (const [px, py, r, tint] of ROUND) {
    g.beginPath()
    g.arc(px, py, r, 0, 7)
    g.fillStyle = tint
    g.fill()
  }
  // The wall around it, open at both gates.
  const [[left, right], [back, front]] = [WALLS.x, WALLS.y]
  g.beginPath()
  g.moveTo(338, front)
  g.lineTo(right, front)
  g.lineTo(right, back)
  g.lineTo(left, back)
  g.lineTo(left, front)
  g.lineTo(-715, front)
  g.moveTo(-277, front)
  g.lineTo(204, front)
  g.lineWidth = Math.max(30, 1.5 / scale)
  g.lineCap = 'butt'
  g.strokeStyle = WALL
  g.stroke()
}
// Signs, drawn in points of the screen around the middle of the pen.
const DARK = '#14201d'
function shape(g: Pen, corners: number[][], tint: string) {
  g.beginPath()
  for (const [u, v] of corners) g.lineTo(u, v)
  g.closePath()
  g.fillStyle = tint
  g.fill()
}
function disc(g: Pen, r: number, tint: string) {
  g.beginPath()
  g.arc(0, 0, r, 0, 7)
  g.fillStyle = tint
  g.fill()
  g.lineWidth = 1.5
  g.strokeStyle = DARK
  g.stroke()
}
function house(g: Pen) {
  disc(g, 9, '#fff8eb')
  const half = [
    [5.5, -0.5],
    [3.7, -0.5],
    [3.7, 4.5],
  ]
  shape(g, [[0, -5.5], ...half, ...half.map(([u, v]) => [-u, v]).reverse()], DARK)
}
function auto(g: Pen, turn: number, tint: string) {
  disc(g, 9.5, tint)
  g.rotate(turn)
  g.beginPath()
  g.roundRect(-3.4, -6.5, 6.8, 13, 2.6)
  g.fillStyle = DARK
  g.fill()
  g.fillStyle = '#d8ecff'
  g.fillRect(-2.2, -3.2, 4.4, 2.2)
  g.fillRect(-2.2, 2.6, 4.4, 1.5)
}
function self(g: Pen, turn: number) {
  const arrow = [
    [0, -10],
    [7, 7.5],
    [0, 3.5],
    [-7, 7.5],
  ]
  g.rotate(turn)
  shape(g, arrow, '#fff')
  g.lineJoin = 'round'
  g.lineWidth = 4
  g.strokeStyle = DARK
  g.stroke()
  g.fill()
}
const FONT = "700 14px 'Manrope Variable', sans-serif"
function word(g: Pen, text: string, x: number, y: number) {
  g.font = FONT
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = 4
  g.strokeStyle = DARK
  g.strokeText(text, x, y)
  g.fillStyle = '#fff8eb'
  g.fillText(text, x, y)
}
// K for kuzey.
function north(g: Pen, yaw: number, r: number) {
  const turn = NORTH - yaw
  g.textAlign = 'center'
  word(g, 'K', Math.sin(turn) * r, 1 - Math.cos(turn) * r)
}
const alone = (g: Pen, draw: () => void) => {
  g.save()
  draw()
  g.restore()
}
// Keeps the dots of a canvas as fine as the screen. Returns what does it at once.
function fit(canvas: HTMLCanvasElement, changed: (wide: number, high: number, dots: number) => void) {
  const measure = () => {
    const { clientWidth: wide, clientHeight: high } = canvas,
      dots = Math.min(3, devicePixelRatio),
      size = [Math.round(wide * dots), Math.round(high * dots)]
    if (!wide || (canvas.width === size[0] && canvas.height === size[1])) return
    ;[canvas.width, canvas.height] = size
    changed(wide, high, dots)
  }
  new ResizeObserver(measure).observe(canvas)
  return measure
}

export function createMap(canvas: HTMLCanvasElement, walker: Walk, ride: Ride) {
  const g = canvas.getContext('2d')!
  let size = 0,
    dots = 1,
    far = 0,
    shown = ''
  fit(canvas, (wide, _, fine) => {
    size = wide
    dots = fine
    shown = ''
  })
  // One moment. Draws only when something on the map has moved.
  return (dt: number) => {
    if (!size) return
    const { car, cars, inside } = ride,
      { x, y, yaw } = inside ? car : walker,
      want = sight(x, y, inside ? car.speed : undefined)
    far += (want - far) * (far ? exp(2.5, dt) : 1)
    if (Math.abs(want - far) < 15) far = want
    const now = [x, y, yaw * 300, far / 4, cars.indexOf(car)]
      .concat(cars.flatMap((c) => [+c.stands, c.x, c.y, c.yaw * 300]))
      .map((v) => Math.round(Number(v) / 2))
      .join()
    if (now === shown) return
    shown = now
    const scale = size / 2 / far
    // Far away a sign waits on the rim: always drawn, only there, or only when it is in view.
    const pin = (px: number, py: number, draw: () => void, always?: boolean) => {
      const [right, down] = onMap({ x, y, yaw }, px, py),
        d = Math.hypot(right, down) * scale,
        most = size / 2 - 13,
        k = (d > most ? most / d : 1) * scale
      if (always === undefined ? d > most : !always && d <= most) return
      alone(g, () => {
        g.translate(right * k, down * k)
        draw()
      })
    }
    g.setTransform(dots, 0, 0, dots, (dots * size) / 2, (dots * size) / 2)
    alone(g, () => {
      g.rotate(-yaw)
      g.scale(scale, scale)
      g.translate(-x, -y)
      plan(g, x, y, scale, far * 1.1)
    })
    north(g, yaw, size / 2 - 11)
    pin(HOUSE.x, HOUSE.y, () => house(g), false)
    // The car used last stays in sight on the rim, the others show only where they are.
    for (const c of cars)
      if (c.stands && c !== car) pin(c.x, c.y, () => auto(g, c.yaw - yaw, c.kind.tint), undefined)
    if (car.stands && !inside) pin(car.x, car.y, () => auto(g, car.yaw - yaw, car.kind.tint), true)
    // Oneself, always in the middle and looking up.
    alone(g, () => self(g, 0))
  }
}

// The keys that move the big map: right and down.
const MOVES: Record<string, [number, number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
}
// The big map keeps the plan upright: the mountains above our house, the lane below it. The rooms of
// the storey the visitor is on have a pin, `go` takes the visitor to one of the stops.
export function createAtlas(
  canvas: HTMLCanvasElement,
  walker: Walk,
  ride: Ride,
  go: (event: MouseEvent, stop: number) => void,
) {
  const g = canvas.getContext('2d')!,
    fingers = new Map<number, [number, number]>(),
    held = new Set<string>(),
    still = matchMedia('(prefers-reduced-motion:reduce)')
  let [wide, high, dots] = [0, 0, 1],
    // The place in the middle and the points of the screen for a centimetre.
    [x, y, scale] = [0, 0, 0],
    // The scale it is on its way to, and the point of the screen that stays where it is meanwhile.
    goal = 0,
    hold: readonly [number, number] = [0, 0],
    pins: [stop: number, x: number, y: number][] = [],
    dragged = 0
  const on = (px: number, py: number) =>
    [wide / 2 + (px - x) * scale, high / 2 + (py - y) * scale] as const
  // From the whole village to 13 m of it.
  const within = (v: number) =>
    clamp(v, Math.max(wide / (AREA.x[1] - AREA.x[0]), high / (AREA.y[1] - AREA.y[0])), high / 1300)
  function draw() {
    if (!wide || !scale) return
    scale = within(scale)
    // Nothing beyond the measured land comes into view.
    const [u, v] = [wide / 2 / scale, high / 2 / scale]
    x = clamp(x, AREA.x[0] + u, AREA.x[1] - u)
    y = clamp(y, AREA.y[0] + v, AREA.y[1] - v)
    g.setTransform(dots, 0, 0, dots, 0, 0)
    g.fillStyle = DARK
    g.fillRect(0, 0, wide, high)
    alone(g, () => {
      g.translate(wide / 2, high / 2)
      g.scale(scale, scale)
      g.translate(-x, -y)
      plan(g, x, y, scale, Math.hypot(wide, high) / 2 / scale)
    })
    // A pin needs room for a finger, its name also room for the letters.
    pins = []
    const [level] = room(walker.x, walker.y, walker.z),
      inner = level > 0 && level < 4 ? level : 1,
      names: number[][] = []
    for (const some of [[0, 4], [inner]])
      stops.forEach(([, f, px, py], k) => {
        const [a, b] = on(px, py)
        if (!some.includes(f) || a < 8 || b < 8 || a > wide - 8 || b > high - 8) return
        if (pins.every(([, c, d]) => Math.hypot(a - c, b - d) > 26)) pins.push([k, a, b])
      })
    for (const [, a, b] of pins)
      alone(g, () => {
        g.translate(a, b)
        disc(g, 6, '#f4d49e')
      })
    const [mx, my] = on(walker.x, walker.y)
    g.textAlign = 'left'
    g.font = FONT
    for (const [k, a, b] of pins) {
      const name = stops[k][0],
        long = g.measureText(name).width + 12,
        // Clear of the sign of the visitor.
        off = Math.hypot(a - mx, b - my) < 24 ? 20 : 9,
        // Right of its pin, or left of it where that is taken.
        left = [a + off, a - off - long + 4].find(
          (l) =>
            l > 4 &&
            l + long < wide - 4 &&
            !names.some((n) => n[0] < l + long && l < n[1] && Math.abs(n[2] - b) < 18) &&
            !pins.some(([q, c, d]) => q !== k && c > l - 6 && c < l + long && Math.abs(d - b) < 14),
        )
      if (left === undefined) continue
      names.push([left, left + long, b])
      word(g, name, left + 2, b + 1)
    }
    const { car, cars, inside } = ride,
      place = (at: { x: number; y: number }, sign: () => void) =>
        alone(g, () => {
          g.translate(...on(at.x, at.y))
          sign()
        })
    if (scale * 1200 < 24) place(HOUSE, () => house(g))
    for (const c of cars)
      if (c.stands && !(inside && c === car)) place(c, () => auto(g, c.yaw, c.kind.tint))
    place(walker, () => {
      disc(g, 19, '#5fb0ff66')
      self(g, inside ? car.yaw : walker.yaw)
    })
  }
  // What lies below the finger stays there.
  function stretch(to: number, [a, b]: readonly [number, number]) {
    const [px, py] = [x + (a - wide / 2) / scale, y + (b - high / 2) / scale]
    scale = within(to)
    x = px - (a - wide / 2) / scale
    y = py - (b - high / 2) / scale
    draw()
  }
  // Comes nearer or goes farther, step by step in `move`.
  function zoom(k: number, a = wide / 2, b = high / 2) {
    goal = within(goal * k)
    hold = [a, b]
    if (still.matches) stretch(goal, hold)
  }
  // One moment while it fills the screen.
  function move(dt: number) {
    if (held.size) {
      for (const code of held) {
        x += (MOVES[code][0] * 1000 * dt) / scale
        y += (MOVES[code][1] * 1000 * dt) / scale
      }
      draw()
    }
    if (scale === goal) return
    const left = Math.log(goal / scale)
    stretch(Math.abs(left) < 0.004 ? goal : scale * Math.exp(left * exp(15, dt)), hold)
  }
  // Keys held down move it, + and − change its scale. Returns whether the key was one of them.
  function press({ code, key }: KeyboardEvent) {
    if (code in MOVES) held.add(code)
    else if (key === '+' || key === '=' || code === 'PageUp') zoom(1.6)
    else if (key === '-' || code === 'PageDown') zoom(1 / 1.6)
    else return false
    return true
  }
  const release = () => held.clear()
  window.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('blur', release)
  // Shows the surroundings of the visitor: the whole garden, or the near part of the village.
  function show() {
    measure()
    release()
    x = walker.x
    y = walker.y
    const home = fromWalls(x, y) < 1500
    if (home) [x, y] = [190, 0]
    goal = scale = within(home ? Math.min(high / 4700, wide / 3700) : high / 26000)
    draw()
  }
  const at = (e: MouseEvent): [number, number] => {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const hit = (e: MouseEvent) => {
    const [a, b] = at(e)
    return pins
      .map(([k, c, d]) => [Math.hypot(a - c, b - d), k])
      .filter(([d]) => d < 20)
      .sort((p, q) => p[0] - q[0])[0]?.[1]
  }
  canvas.onpointerdown = (e) => {
    if (!fingers.size) dragged = 0
    fingers.set(e.pointerId, at(e))
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    const was = fingers.get(e.pointerId)
    if (!was) {
      canvas.style.cursor = hit(e) === undefined ? '' : 'pointer'
      return
    }
    const now = at(e),
      other = [...fingers].find(([id]) => id !== e.pointerId)?.[1],
      // Two fingers move their middle and stretch what lies between them.
      share = other ? 2 : 1
    dragged += Math.hypot(now[0] - was[0], now[1] - was[1])
    x -= (now[0] - was[0]) / scale / share
    y -= (now[1] - was[1]) / scale / share
    fingers.set(e.pointerId, now)
    if (!other) return draw()
    const long = (p: [number, number]) => Math.max(20, Math.hypot(p[0] - other[0], p[1] - other[1]))
    dragged = Infinity
    stretch((scale * long(now)) / long(was), [(now[0] + other[0]) / 2, (now[1] + other[1]) / 2])
    goal = scale
  }
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => void fingers.delete(e.pointerId)
  canvas.onclick = (e) => {
    const stop = dragged < 8 ? hit(e) : undefined
    if (stop !== undefined) go(e, stop)
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom(Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? 0.012 : 0.004)), ...at(e))
    },
    { passive: false },
  )
  const measure = fit(canvas, (...now) => {
    ;[wide, high, dots] = now
    draw()
    goal = scale
  })
  return { show, zoom, draw, move, press }
}
