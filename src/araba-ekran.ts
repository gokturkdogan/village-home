// The instruments of the BMW, drawn over the picture that came with the model: both round dials with
// their needles, speed and gear between them, and on the screen in the middle of the dash the roads
// and houses of Aktaş köyü around the car.
import { houses, piecesNear, turned } from './koy.ts'
import type { Car } from './araba.ts'

// Of the picture, as scripts/araba.mjs lays it out: the dials fill the upper part.
const SIZE = [1200, 940] as const,
  SCREEN = 533,
  // Middle of a dial, its dark inside, and where its numbers stand. Degrees run clockwise from the right.
  SPEED = { x: 274, y: 279, zero: 139, step: 262 / 260 },
  REVS = { x: 923, y: 282, zero: 155, step: 32.9 },
  INSIDE = 134,
  NUMBERS = 176,
  MAP = { wide: 2048, x: 1024, y: 380, scale: 0.07 } // dots for a plan centimetre
const font = (size: number, weight = 700) => `${weight} ${size}px Arial, 'Helvetica Neue', sans-serif`

// The roads and houses around a car, on a screen that fills a picture of that width from `top` down. The
// car is at the place `x`, `y` of 2048 dots across.
export function village(
  g: CanvasRenderingContext2D,
  car: Car,
  [across, tall]: readonly [number, number],
  top: number,
  [x, y]: readonly [number, number],
) {
  const { wide, scale } = MAP,
    high = (tall * wide) / across,
    reach = 17000
  g.save()
  g.translate(0, top)
  g.scale(across / wide, across / wide)
  g.beginPath()
  g.rect(0, 0, wide, high)
  g.clip()
  g.fillStyle = '#1d2a2b'
  g.fillRect(0, 0, wide, high)
  g.save()
  const place = (px: number, py: number) =>
    [x + (px - car.x) * scale, y + (py - car.y) * scale] as const
  g.fillStyle = '#35444c'
  for (const { at, a, half } of houses) {
    if (Math.abs(at[0] - car.x) > reach || Math.abs(at[1] - car.y) > reach / 2) continue
    g.beginPath()
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      g.lineTo(...place(...turned(at, a, u * half[0], v * half[1])))
    g.fill()
  }
  const near = piecesNear(car.x, car.y, reach)
  g.lineCap = 'round'
  for (const [grow, tint] of [
    [12, '#101a20'],
    [0, '#8b979e'],
  ] as const)
    for (const { a, b, kind, half } of near) {
      g.beginPath()
      g.moveTo(...place(...a))
      g.lineTo(...place(...b))
      g.lineWidth = (kind === 'toprak' ? 13 : half > 200 ? 34 : 22) + grow
      g.strokeStyle = grow ? tint : kind === 'toprak' ? '#77694f' : tint
      g.stroke()
    }
  // The car itself.
  g.translate(x, y)
  g.beginPath()
  g.arc(0, 0, 42, 0, 7)
  g.fillStyle = '#1c78d2'
  g.fill()
  g.lineWidth = 5
  g.strokeStyle = '#e8f6ff'
  g.stroke()
  g.rotate(car.yaw)
  g.beginPath()
  for (const [u, v] of [
    [0, -31],
    [21, 23],
    [0, 11],
    [-21, 23],
  ])
    g.lineTo(u, v)
  g.fillStyle = '#fff'
  g.fill()
  g.restore()
  g.fillStyle = '#0b1820'
  g.beginPath()
  g.roundRect(30, high - 108, 375, 78, 12)
  g.fill()
  g.fillStyle = '#e9eef2'
  g.font = font(33, 400)
  g.fillText('Aktaş köyü', 217, high - 68)
  g.restore()
}
export function screens(picture: CanvasImageSource) {
  const canvas = document.createElement('canvas'),
    base = document.createElement('canvas')
  canvas.width = base.width = SIZE[0]
  canvas.height = base.height = SIZE[1]
  const g = canvas.getContext('2d')!,
    b = base.getContext('2d')!,
    way = ({ x, y }: { x: number; y: number }, degrees: number, r: number) => {
      const a = (degrees * Math.PI) / 180
      return [x + Math.cos(a) * r, y + Math.sin(a) * r] as const
    }
  // The dials of the picture are only 80 dots high. They get the same numbers in the same places again,
  // sharp, and lose their painted needles.
  b.imageSmoothingQuality = 'high'
  b.drawImage(picture, 0, 0, ...SIZE)
  b.textAlign = g.textAlign = 'center'
  b.textBaseline = g.textBaseline = 'middle'
  const dial = (
    at: typeof SPEED,
    marks: readonly number[],
    name: (v: number) => string,
    between: number,
  ) => {
    b.beginPath()
    b.arc(at.x, at.y, NUMBERS + 24, 0, 7)
    b.fillStyle = '#202122'
    b.fill()
    const dark = b.createRadialGradient(at.x, at.y, 20, at.x, at.y, INSIDE)
    dark.addColorStop(0, '#1b1c1d')
    dark.addColorStop(1, '#0c0c0d')
    b.beginPath()
    b.arc(at.x, at.y, INSIDE, 0, 7)
    b.fillStyle = dark
    b.fill()
    b.strokeStyle = b.fillStyle = '#f1f3f4'
    const [first, second] = marks,
      last = marks[marks.length - 1]
    for (let v = first; v <= last + 1e-6; v += (second - first) / between) {
      const long = marks.some((m) => Math.abs(m - v) < 1e-6)
      b.beginPath()
      b.moveTo(...way(at, at.zero + v * at.step, INSIDE + 3))
      b.lineTo(...way(at, at.zero + v * at.step, INSIDE + (long ? 17 : 10)))
      b.lineWidth = long ? 4 : 2.5
      b.stroke()
    }
    for (const v of marks) {
      b.font = font(between === 2 ? 25 : 34, 600)
      b.fillText(name(v), ...way(at, at.zero + v * at.step, NUMBERS + (between === 2 ? 5 : 0)))
    }
  }
  dial(
    SPEED,
    Array.from({ length: 14 }, (_, k) => k * 20),
    String,
    2,
  )
  dial(REVS, [0, 1, 2, 3, 4, 5, 6, 7], String, 4)
  b.beginPath()
  b.arc(
    REVS.x,
    REVS.y,
    INSIDE + 9,
    ...([6.5, 7].map((v) => ((REVS.zero + v * REVS.step) * Math.PI) / 180) as [number, number]),
  )
  b.strokeStyle = '#d3201f'
  b.lineWidth = 12
  b.stroke()
  b.fillStyle = '#aeb4b8'
  b.font = font(21, 400)
  b.fillText('km/h', SPEED.x, SPEED.y + 92)
  b.fillText('1/min × 1000', REVS.x, REVS.y + 92)

  const needle = (at: typeof SPEED, v: number) => {
    const a = at.zero + v * at.step
    g.beginPath()
    g.moveTo(...way(at, a, -18))
    g.lineTo(...way(at, a, INSIDE - 6))
    g.lineWidth = 8
    g.lineCap = 'round'
    g.strokeStyle = '#f6f7f8'
    g.stroke()
    g.beginPath()
    g.arc(at.x, at.y, 24, 0, 7)
    g.fillStyle = '#17181a'
    g.fill()
  }
  function draw(car: Car) {
    g.drawImage(base, 0, 0)
    const kmh = Math.round(car.speed * 3.6),
      middle = (SPEED.x + REVS.x) / 2
    needle(SPEED, Math.min(262, car.speed * 3.6))
    // At rest it lies a little below its first mark, as in the picture.
    needle(REVS, car.parked ? -0.45 : Math.min(7.2, car.rpm / 1000))
    g.fillStyle = '#f2f5f7'
    g.font = font(104)
    g.fillText(String(kmh), middle, 190)
    g.fillStyle = '#9fb6c6'
    g.font = font(66)
    g.fillText(car.parked ? 'P' : car.reverse ? 'R' : 'D' + car.gear, middle, 310)
    village(g, car, [SIZE[0], SIZE[1] - SCREEN], SCREEN, [MAP.x, MAP.y])
  }
  return { canvas, draw }
}
