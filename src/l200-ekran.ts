// Everything that is lit before the driver of the L200: the two dials with the little screen between
// them, the touch screen with the map, and the red numbers of the climate. They look like those of the
// car of 2019. All lie in one picture, as src/l200-yazi.ts lays them out.
import { village } from './araba-ekran.ts'
import type { Car } from './araba.ts'
import { DIAL, DIALS, PANEL } from './l200-yazi.ts'

type Pen = CanvasRenderingContext2D
const RAD = Math.PI / 180,
  // Of both dials: their radius, where 0 stands and how far the needle can turn.
  R = DIAL.r,
  FROM = 140,
  TURN = 260,
  REVS = { x: DIALS[0], y: DIAL.y, most: 6, step: 1, small: 10, red: 4, unit: 'x1000 d/dk' },
  SPEED = { x: DIALS[1], y: DIAL.y, most: 200, step: 20, small: 4, red: Infinity, unit: 'km/h' },
  font = (size: number, weight = 700) => `${weight} ${size}px Arial, 'Helvetica Neue', sans-serif`,
  SILVER = '#aeb4ba',
  PALE = '#eef2f6'

function dial(g: Pen, { x, y, most, step, small, red, unit }: typeof REVS) {
  const at = (v: number) => (FROM + (TURN * v) / most) * RAD,
    arc = (r: number, a: number, b: number, thick: number, tint: string | CanvasGradient) => {
      g.beginPath()
      g.arc(x, y, r, a, b)
      g.lineWidth = thick
      g.strokeStyle = tint
      g.stroke()
    },
    mark = (v: number, from: number, to: number, thick: number, tint: string) => {
      const [c, s] = [Math.cos(at(v)), Math.sin(at(v))]
      g.beginPath()
      g.moveTo(x + c * from, y + s * from)
      g.lineTo(x + c * to, y + s * to)
      g.lineWidth = thick
      g.strokeStyle = tint
      g.stroke()
    }
  g.fillStyle = '#08090b'
  g.beginPath()
  g.arc(x, y, R, 0, 7)
  g.fill()
  // The woven middle, brighter on the right, and the fine rings around it.
  g.save()
  g.beginPath()
  g.arc(x, y, 158, 155 * RAD, 385 * RAD)
  g.clip()
  for (let j = -20; j < 20; j++)
    for (let i = -20; i < 20; i++) {
      const light = 22 + 30 * Math.max(0, (i + 8) / 28) + (((i + j) >> 1) & 1 ? 20 : 0)
      g.fillStyle = `rgb(${light},${light},${light + 2})`
      g.fillRect(x + i * 9, y + j * 9, 8, 8)
    }
  g.restore()
  for (const r of [164, 171, 178]) arc(r, 150 * RAD, 390 * RAD, 1.6, '#33373c')
  // The band with the marks.
  arc(246, at(0), at(Math.min(red, most)), 30, '#6f757b')
  if (red < most) arc(246, at(red), at(most), 30, '#b3161a')
  arc(267, at(0), at(most), 3.5, '#b3161a')
  for (let v = 0; v <= most + 1e-6; v += step / small) {
    const whole = Math.abs(v / step - Math.round(v / step)) < 1e-6
    mark(v, whole ? 222 : 246, 262, whole ? 8 : 2.6, whole ? (v >= red ? '#d9252a' : PALE) : '#111316')
  }
  g.fillStyle = PALE
  g.font = font(most > 9 ? 40 : 56)
  for (let v = 0; v <= most; v += step)
    g.fillText('' + v, x + Math.cos(at(v)) * 192, y + Math.sin(at(v)) * 192)
  g.fillStyle = SILVER
  g.font = font(27)
  g.fillText(unit, x, y - 104)
}
function needle(g: Pen, { x, y, most }: typeof REVS, value: number) {
  const a = (FROM + TURN * Math.max(0, Math.min(1, value / most))) * RAD
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.beginPath()
  g.moveTo(-10, -7)
  g.lineTo(246, -2.5)
  g.lineTo(246, 2.5)
  g.lineTo(-10, 7)
  g.fillStyle = '#f7f9ff'
  g.fill()
  g.restore()
  g.beginPath()
  g.arc(x, y, 38, 0, 7)
  g.fillStyle = '#0d0e10'
  g.fill()
  g.lineWidth = 8
  g.strokeStyle = SILVER
  g.stroke()
}
// A bar with its frame, full up to `k`.
function gauge(g: Pen, x: number, y: number, k: number, top: string, low: string) {
  g.strokeStyle = '#8aa0b8'
  g.lineWidth = 3
  g.strokeRect(x, y, 26, 120)
  g.fillStyle = '#2f62c8'
  g.fillRect(x + 4, y + 4 + 112 * (1 - k), 18, 112 * k)
  g.fillStyle = '#9fb2c6'
  g.font = font(24)
  g.fillText(top, x + 46, y + 12)
  g.fillText(low, x + 46, y + 108)
}

// The touch screen: its keys at both sides, the map between them.
const [LEFT, TOP, WIDE, HIGH] = PANEL.screen,
  ZOOM = 0.7,
  MAP = { x: LEFT + 150, y: TOP + 88, wide: 776, high: 440 }
function keys(g: Pen) {
  g.fillStyle = '#050607'
  g.fillRect(LEFT, TOP, WIDE, HIGH)
  g.strokeStyle = g.fillStyle = PALE
  g.lineWidth = 4
  const x = LEFT + 72,
    right = LEFT + WIDE - 74
  for (const [dx, dy] of [
    [-20, -20],
    [3, -20],
    [-20, 3],
    [3, 3],
  ])
    g.strokeRect(x + dx, TOP + 96 + dy, 16, 16)
  g.stroke(new Path2D(`M${x - 22} ${TOP + 278}l22 -20l22 20M${x - 15} ${TOP + 274}v20h30v-20`))
  g.stroke(
    new Path2D(
      `M${x - 20} ${TOP + 462}v-18h30M${x + 2} ${TOP + 434}l10 10l-10 10M${x + 20} ${TOP + 462}v-26`,
    ),
  )
  g.stroke(
    new Path2D(
      [150, 300]
        .map(
          (y) => `M${right - 24} ${TOP + y - 8}h10l14 -12v40l-14 -12h-10zM${right + 12} ${TOP + y}h18`,
        )
        .join('') +
        `M${right + 21} ${TOP + 141}v18M${right - 14} ${TOP + 438}a20 20 0 1 0 28 0M${right} ${TOP + 426}v22`,
    ),
  )
  g.font = font(24, 400)
  g.fillText('Uygulama', x, TOP + 142)
  g.fillText('Ana', x, TOP + 320)
  g.fillText('Menü', x, TOP + 492)
  g.fillText('PWR', right, TOP + 496)
}
function screen(g: Pen, car: Car) {
  const { x, y, wide, high } = MAP,
    clock = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  g.fillStyle = '#10161f'
  g.fillRect(x, TOP + 26, wide, y - TOP - 26)
  g.fillStyle = PALE
  g.font = font(34, 400)
  g.textAlign = 'left'
  g.fillText('Navigasyon', x + 22, TOP + 58)
  g.textAlign = 'right'
  g.fillText(clock, x + wide - 22, TOP + 58)
  g.textAlign = 'center'
  g.save()
  g.beginPath()
  g.rect(x, y, wide, high)
  g.clip()
  // Drawn larger than its frame, so that the roads are wide enough to be seen from the seat.
  g.translate(x - ZOOM * 0.5 * wide, 0)
  village(g, car, [wide * (1 + ZOOM), high], y, [1024, (high * 0.6 * 2048) / (wide * (1 + ZOOM))])
  g.restore()
}
// Red numbers between the two knobs.
const [CLIMATE, LINE, ACROSS, TALL] = PANEL.climate
function climate(g: Pen) {
  g.fillStyle = '#0a0404'
  g.fillRect(CLIMATE, LINE, ACROSS, TALL)
  const y = LINE + TALL / 2,
    mid = CLIMATE + ACROSS / 2
  g.fillStyle = g.strokeStyle = '#ff3524'
  g.font = font(112)
  g.fillText('21.0', CLIMATE + 150, y)
  g.fillText('21.0', CLIMATE + ACROSS - 150, y)
  g.lineWidth = 7
  for (let k = 0; k < 3; k++) {
    const [c, s] = [Math.cos(k * 1.047 + 0.52) * 34, Math.sin(k * 1.047 + 0.52) * 34]
    g.beginPath()
    g.moveTo(mid - 138 - c, y - s)
    g.lineTo(mid - 138 + c, y + s)
    g.stroke()
  }
  for (let k = 0; k < 6; k++) {
    g.globalAlpha = k < 3 ? 1 : 0.25
    g.fillRect(mid - 70 + k * 24, y + 36 - k * 12, 16, 12 + k * 12)
  }
  g.globalAlpha = 1
  g.font = font(44)
  g.fillText('AUTO', mid + 136, y + 18)
}

// What stays as it is, and what changes while one drives.
export const size = [PANEL.wide, PANEL.high] as const
export function clean(b: Pen) {
  b.fillStyle = '#050608'
  b.fillRect(0, 0, ...size)
  dial(b, REVS)
  dial(b, SPEED)
  b.fillStyle = '#070d16'
  b.beginPath()
  b.roundRect(878, 128, 292, 500, 14)
  b.fill()
  b.fillStyle = '#c3d3e4'
  b.beginPath()
  b.roundRect(896, 146, 96, 34, 4)
  b.fill()
  b.fillStyle = '#0a121d'
  b.font = font(28)
  b.fillText('4H', 944, 164)
  b.fillStyle = '#9fb2c6'
  b.font = font(26, 400)
  b.fillText('km/h', 1024, 342)
  gauge(b, 900, 410, 0.5, 'H', 'C')
  gauge(b, 1076, 410, 0.72, 'F', 'E')
  keys(b)
  climate(b)
}
export function paint(g: Pen, car: Car) {
  g.fillStyle = PALE
  g.font = font(112)
  g.fillText('' + Math.round(car.speed * 3.6), 1024, 268)
  g.font = font(92)
  g.fillText(car.parked ? 'P' : car.reverse ? 'R' : 'D' + car.gear, 1024, 470)
  g.font = font(28, 400)
  const gone = 48210 + (Math.max(0, car.spin[2]) * car.kind.radius) / 1000
  g.fillText(String(Math.floor(gone)).padStart(6, '0') + ' km', 980, 594)
  g.fillText('21°C', 1126, 594)
  if (car.parked) {
    g.fillStyle = '#ff4a35'
    g.font = font(36)
    g.fillText('EL FRENİ', 1024, 672)
  }
  if (car.lamps) {
    g.fillStyle = '#39c46a'
    g.font = font(34)
    g.fillText('≡D', 1136, 164)
  }
  needle(g, REVS, car.parked ? 0 : car.rpm / 1000)
  needle(g, SPEED, car.speed * 3.6)
  screen(g, car)
}
