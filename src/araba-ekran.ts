// The two screens of the car, drawn over the picture that came with the model: both needles, the big
// numbers and, on the map, the roads and houses of Aktaş köyü around the car.
import { houses, piecesNear, turned } from './koy.ts'
import type { Car } from './araba.ts'

const SCALE = 0.75, // of the picture, 2048 × 1024
  // Middle of the left dial. The right one is its mirror image.
  DIAL = [417, 246] as const,
  // Where the marks of 0, 30 … 240 km/h stand: degrees and distance from the middle.
  MARKS = [
    [97.4, 188],
    [126, 213],
    [145.8, 268],
    [163, 300],
    [177.8, 312],
    [191.9, 306],
    [207.3, 275],
    [226.6, 231],
    [251.5, 186],
  ] as const,
  MAP = { top: 572, x: 1024, y: 800, scale: 0.07 } // dots for a plan centimetre
const mark = (v: number) => {
  const q = Math.max(0, Math.min(MARKS.length - 1.001, v)),
    k = Math.floor(q),
    [[a, r], [b, s]] = [MARKS[k], MARKS[k + 1]]
  return [((a + (b - a) * (q - k)) * Math.PI) / 180, r + (s - r) * (q - k)]
}
const font = (size: number, weight = 700) => `${weight} ${size}px Arial, 'Helvetica Neue', sans-serif`

export function screens(picture: CanvasImageSource) {
  const canvas = document.createElement('canvas'),
    base = document.createElement('canvas')
  canvas.width = base.width = 2048 * SCALE
  canvas.height = base.height = 1024 * SCALE
  const g = canvas.getContext('2d')!,
    b = base.getContext('2d', { willReadFrequently: true })!
  // The picture without its needles: each red dot takes the colour left and right of the needle.
  b.drawImage(picture, 0, 0, base.width, base.height)
  for (const left of [250, 1702]) {
    const [x, y, w, h] = [left, 340, 100, 106].map((v) => Math.round(v * SCALE)),
      part = b.getImageData(x, y, w, h),
      d = part.data,
      red = (i: number) => d[i] > 110 && d[i + 1] < 0.45 * d[i]
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = (i + j * w) * 4
        if (!red(k)) continue
        let [p, q] = [i - 1, i + 1]
        while (p > 0 && red((p + j * w) * 4)) p--
        while (q < w - 1 && red((q + j * w) * 4)) q++
        // The soft rim of the needle goes with it.
        const from = (Math.max(0, p - 3) + j * w) * 4,
          to = (Math.min(w - 1, q + 3) + j * w) * 4
        for (let e = Math.max(0, p - 2); e <= Math.min(w - 1, q + 2); e++)
          for (let c = 0; c < 3; c++)
            part.data[(e + j * w) * 4 + c] = Math.min(60, (d[from + c] + d[to + c]) / 2)
        i = q + 2
      }
    b.putImageData(part, x, y)
  }
  b.scale(SCALE, SCALE)
  b.fillStyle = '#f4f1e6'
  b.textAlign = 'center'
  b.textBaseline = 'middle'
  b.font = font(29)
  b.fillText('30', 295, 390)
  b.fillText('1', 1753, 390)
  // The dark middle of both dials, free for the numbers.
  b.fillStyle = '#05080d'
  b.fillRect(330, 180, 176, 116)
  b.fillRect(1560, 186, 140, 90)
  g.scale(SCALE, SCALE)
  g.textAlign = 'center'
  g.textBaseline = 'middle'

  const needle = (v: number, right: boolean) => {
    const [a, r] = mark(v),
      way = right ? -1 : 1,
      x = right ? 2047 - DIAL[0] : DIAL[0]
    g.beginPath()
    g.moveTo(x + way * Math.cos(a) * (r - 104), DIAL[1] + Math.sin(a) * (r - 104))
    g.lineTo(x + way * Math.cos(a) * (r + 8), DIAL[1] + Math.sin(a) * (r + 8))
    g.lineWidth = 11
    g.strokeStyle = '#ff3c1e'
    g.stroke()
  }
  function map(car: Car) {
    const { top, x, y, scale } = MAP,
      reach = 17000
    g.save()
    g.beginPath()
    g.rect(0, top, 2048, 1024 - top)
    g.clip()
    g.fillStyle = '#1d2a2b'
    g.fillRect(0, top, 2048, 1024 - top)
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
    // The car itself, as on the picture before.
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
    g.roundRect(30, 922, 375, 78, 12)
    g.fill()
    g.fillStyle = '#e9eef2'
    g.font = font(33, 400)
    g.fillText('Aktaş köyü', 217, 962)
  }
  function draw(car: Car) {
    g.drawImage(base, 0, 0, 2048, 1024)
    const kmh = Math.round(car.speed * 3.6)
    needle((car.speed * 3.6) / 30, false)
    needle(car.parked ? 0 : car.rpm / 1000, true)
    g.fillStyle = '#eef6ff'
    g.font = font(118)
    g.fillText(String(kmh), DIAL[0], 244)
    g.font = font(92)
    g.fillText(car.parked ? 'P' : car.reverse ? 'R' : 'D' + car.gear, 1630, 236)
    map(car)
  }
  return { canvas, draw }
}
