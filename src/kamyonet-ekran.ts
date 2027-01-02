// The dials of the four pickups, the Transit and the Egea. Those of the Isuzu and the Raptor are drawn
// over the pictures that came with their models: the needles, the letter of the gear and the lamp of the
// parking brake. Places are points of those pictures. The others came without one, so theirs are drawn
// whole: that of the L200 in src/l200-ekran.ts, the screens of the Hilux in src/hilux-ekran.ts.
import { village } from './araba-ekran.ts'
import type { Car } from './araba.ts'
import * as hilux from './hilux-ekran.ts'
import * as l200 from './l200-ekran.ts'

type Dial = { x: number; y: number; from: number; turn: number; reach: number; back: number }
const RAD = Math.PI / 180,
  font = (size: number) => `700 ${size}px Arial, 'Helvetica Neue', sans-serif`
function panel(
  picture: CanvasImageSource | undefined,
  [wide, high]: readonly [number, number],
  scale: number,
  clean: (b: CanvasRenderingContext2D) => void,
  paint: (g: CanvasRenderingContext2D, car: Car) => void,
) {
  const [canvas, base] = [document.createElement('canvas'), document.createElement('canvas')]
  for (const c of [canvas, base]) {
    c.width = wide * scale
    c.height = high * scale
  }
  const [g, b] = [canvas, base].map((c) => {
    const pen = c.getContext('2d')!
    pen.scale(scale, scale)
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    return pen
  })
  if (picture) b.drawImage(picture, 0, 0, wide, high)
  clean(b)
  return {
    canvas,
    draw(car: Car) {
      g.drawImage(base, 0, 0, wide, high)
      paint(g, car)
    },
  }
}
// Takes the painted needle away: the face beside it covers it.
function wipe(
  b: CanvasRenderingContext2D,
  picture: CanvasImageSource,
  [wide, high]: readonly [number, number],
  [x, y]: readonly [number, number],
  [u, v]: readonly [number, number],
  thick: number,
) {
  const long = Math.hypot(u - x, v - y),
    [ax, ay] = [-(v - y) / long, (u - x) / long]
  b.save()
  b.beginPath()
  for (const [px, py, side] of [
    [x, y, 1],
    [u, v, 1],
    [u, v, -1],
    [x, y, -1],
  ])
    b.lineTo(px + ax * thick * side, py + ay * thick * side)
  b.clip()
  b.drawImage(picture, ax * thick * 2.2, ay * thick * 2.2, wide, high)
  b.restore()
}
function needle(
  g: CanvasRenderingContext2D,
  { x, y, from, turn, reach, back }: Dial,
  value: number,
  thick: number,
  tint: string,
) {
  const a = (from + turn * value) * RAD
  g.beginPath()
  g.moveTo(x - Math.cos(a) * back, y - Math.sin(a) * back)
  g.lineTo(x + Math.cos(a) * reach, y + Math.sin(a) * reach)
  g.lineWidth = thick
  g.strokeStyle = tint
  g.stroke()
}
function hub(g: CanvasRenderingContext2D, { x, y }: Dial, r: number, face: string, rim: string) {
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fillStyle = face
  g.fill()
  g.lineWidth = r / 5
  g.strokeStyle = rim
  g.stroke()
}
// A dial with its rim, its marks and the numbers beside them. From `red` on the marks are red.
function face(
  g: CanvasRenderingContext2D,
  { x, y, from, turn }: Dial,
  marks: string[],
  red = Infinity,
) {
  const R = 292,
    spot = (k: number, r: number) => {
      const a = (from + (turn * k) / (marks.length - 1)) * RAD
      return [x + Math.cos(a) * r, y + Math.sin(a) * r] as const
    }
  const rim = g.createRadialGradient(x, y, R * 0.55, x, y, R)
  rim.addColorStop(0, '#0a0d12')
  rim.addColorStop(1, '#161b23')
  g.beginPath()
  g.arc(x, y, R, 0, 7)
  g.fillStyle = rim
  g.fill()
  g.lineWidth = 9
  g.strokeStyle = '#8b939c'
  g.stroke()
  for (let k = 0; k <= marks.length - 1; k += 0.25) {
    const whole = Number.isInteger(k)
    g.beginPath()
    g.moveTo(...spot(k, R - 14))
    g.lineTo(...spot(k, R - (whole ? 52 : 34)))
    g.lineWidth = whole ? 9 : 4
    g.strokeStyle = k >= red ? '#ff4a35' : '#eef3f8'
    g.stroke()
  }
  g.fillStyle = '#eef3f8'
  g.font = font(marks.length > 8 ? 45 : 60)
  marks.forEach((mark, k) => g.fillText(mark, ...spot(k, R - (marks.length > 8 ? 92 : 98))))
}

// 0 to 160 km/h over the top.
const ROUND: Dial = { x: 535, y: 385, from: 160.2, turn: 219.6, reach: 314, back: 74 },
  // 0 to 8000 revs and 0 to 160 miles per hour, each over three quarters of a turn.
  TACHO: Dial = { x: 394, y: 563, from: 135, turn: 270, reach: 148, back: 24 },
  MILES: Dial = { ...TACHO, x: 1628 },
  // Of the Transit, with its screen below them as scripts/transit-ic.mjs lays them out. The dials are
  // drawn smaller than the numbers here.
  VAN = { wide: 1280, dials: 490, screen: 720, small: 0.7 },
  TURNS: Dial = { x: 446, y: 372, from: 135, turn: 270, reach: 236, back: 44 },
  PACE: Dial = { ...TURNS, x: 1417 },
  // Of the Egea, with the faces of its radio and its heating below them as scripts/egea-ic.mjs lays them
  // out. Speed on the left, revs on the right.
  SALOON = { wide: 1280, high: 760, small: 0.68 },
  KMH: Dial = { ...TURNS, x: 385, y: 304 },
  RPM: Dial = { ...KMH, x: 1553 }
export const dials = {
  isuzu: (picture: CanvasImageSource) =>
    panel(
      picture,
      [2048, 768],
      0.75,
      (b) => {
        wipe(b, picture, [2048, 768], [610, 357], [234, 494], 11)
        b.fillStyle = '#eeebdd'
        b.font = font(40)
        b.fillText('0', 280, 479)
        b.beginPath()
        b.moveTo(219, 499)
        b.lineTo(246, 489.5)
        b.lineWidth = 7
        b.strokeStyle = '#eeebdd'
        b.stroke()
      },
      (g, car) => {
        if (!car.parked) {
          g.fillStyle = '#56232a'
          g.beginPath()
          g.roundRect(1511, 523, 176, 93, 8)
          g.fill()
          g.fillStyle = '#b48f88'
          g.font = font(36)
          g.fillText('BRAKE', 1598, 574)
        }
        needle(g, ROUND, Math.min(1, (car.speed * 3.6) / 160), 11, '#ffab2b')
        hub(g, ROUND, 22, '#121315', '#44403d')
      },
    ),
  l200: () => panel(undefined, l200.size, 0.6, l200.clean, l200.paint),
  hilux: () => panel(undefined, hilux.PANEL.size, 0.75, hilux.clean, hilux.paint),
  raptor: (picture: CanvasImageSource) =>
    panel(
      picture,
      [2048, 1024],
      0.6,
      (b) => {
        // The painted needles go, and the two numbers below them come back.
        b.lineCap = 'round'
        b.lineWidth = 15
        b.strokeStyle = '#090c14'
        for (const [x, y, u, v] of [
          [256, 607, 416, 556],
          [1527, 665, 1645, 546],
        ]) {
          b.beginPath()
          b.moveTo(x, y)
          b.lineTo(u, v)
          b.stroke()
        }
        b.fillStyle = '#dce6ee'
        b.font = font(31)
        b.fillText('1', 273, 588)
        b.fillText('0', 1541, 651)
        // Both turn signals were always on, and the gear was every one at once.
        b.fillStyle = '#04070b'
        b.fillRect(750, 236, 500, 48)
        b.fillStyle = '#0a1f29'
        b.fillRect(752, 627, 188, 48)
      },
      (g, car) => {
        g.fillStyle = '#8bd6dd'
        g.font = font(38)
        g.fillText(car.parked ? 'P' : car.reverse ? 'R' : 'D' + car.gear, 846, 652)
        needle(g, TACHO, car.parked ? 0 : Math.min(1, car.rpm / 8000), 7, '#ff5f4c')
        needle(g, MILES, Math.min(1, (car.speed * 2.23694) / 160), 7, '#ff5f4c')
        for (const dial of [TACHO, MILES]) hub(g, dial, 14, '#23303c', '#97a3ac')
      },
    ),
  transit: () => {
    const middle = (TURNS.x + PACE.x) / 2
    return panel(
      undefined,
      [VAN.wide, VAN.dials + VAN.screen],
      0.75,
      (b) => {
        b.fillStyle = '#06080b'
        b.fillRect(0, 0, VAN.wide, VAN.dials)
        b.scale(VAN.small, VAN.small)
        face(b, TURNS, ['0', '1', '2', '3', '4', '5', '6'], 4.5)
        face(
          b,
          PACE,
          Array.from({ length: 10 }, (_, k) => '' + k * 20),
        )
        b.fillStyle = '#9aa6b2'
        b.font = font(30)
        b.fillText('x1000 d/dk', TURNS.x, TURNS.y + 128)
        b.fillText('km/h', PACE.x, PACE.y + 128)
        b.fillStyle = '#0d1f38'
        b.beginPath()
        b.roundRect(middle - 158, 120, 316, 470, 22)
        b.fill()
        b.fillStyle = '#8fb8e6'
        b.font = font(34)
        b.fillText('km/h', middle, 520)
      },
      (g, car) => {
        g.save()
        g.scale(VAN.small, VAN.small)
        g.fillStyle = '#f2f6ff'
        g.font = font(120)
        g.fillText(car.parked ? 'P' : car.reverse ? 'R' : '' + car.gear, middle, 230)
        g.font = font(132)
        g.fillText('' + Math.round(car.speed * 3.6), middle, 410)
        if (car.parked) {
          g.fillStyle = '#ff4a35'
          g.font = font(38)
          g.fillText('EL FRENİ', middle, 640)
        }
        needle(g, TURNS, car.parked ? 0 : Math.min(1, car.rpm / 6000), 12, '#ff4b3a')
        needle(g, PACE, Math.min(1, (car.speed * 3.6) / 180), 12, '#ff4b3a')
        for (const dial of [TURNS, PACE]) hub(g, dial, 36, '#12161b', '#59636e')
        g.restore()
        village(g, car, [VAN.wide, VAN.screen], VAN.dials, [1024, 620])
      },
    )
  },
  egea: () => {
    const middle = (KMH.x + RPM.x) / 2,
      // How full and how warm: a short row of blocks beside the numbers.
      row = (g: CanvasRenderingContext2D, x: number, name: string, full: number) => {
        g.fillStyle = '#c8d2dc'
        g.font = font(27)
        g.fillText(name, x, 544)
        for (let k = 0; k < 8; k++) {
          g.fillStyle = k < full ? '#eef3f8' : '#2b333c'
          g.fillRect(x - 72 + k * 18.5, 566, 13, 15)
        }
      }
    return panel(
      undefined,
      [SALOON.wide, SALOON.high],
      0.8,
      (b) => {
        b.fillStyle = '#06080b'
        b.fillRect(0, 0, SALOON.wide, SALOON.high)
        b.save()
        b.scale(SALOON.small, SALOON.small)
        face(
          b,
          KMH,
          Array.from({ length: 13 }, (_, k) => (k % 2 ? '' : '' + k * 20)),
        )
        face(b, RPM, ['0', '1', '2', '3', '4', '5', '6'], 4.5)
        b.fillStyle = '#9aa6b2'
        b.font = font(30)
        b.fillText('km/h', KMH.x, KMH.y + 128)
        b.fillText('x1000 d/dk', RPM.x, RPM.y + 128)
        b.fillStyle = '#10161d'
        b.beginPath()
        b.roundRect(middle - 210, 62, 420, 540, 22)
        b.fill()
        b.fillStyle = '#9fb0c0'
        b.font = font(32)
        b.fillText('km/h', middle, 418)
        b.restore()
        // The little window of the heating.
        b.fillStyle = '#9fb0c0'
        b.font = font(44)
        b.fillText('KLİMA', 890, 520)
        b.fillStyle = '#eef3f8'
        b.font = font(120)
        b.fillText('22°', 890, 640)
      },
      (g, car) => {
        g.save()
        g.scale(SALOON.small, SALOON.small)
        g.fillStyle = '#f2f6ff'
        g.font = font(104)
        g.fillText(car.parked ? 'P' : car.reverse ? 'R' : '' + car.gear, middle, 140)
        g.font = font(150)
        g.fillText('' + Math.round(car.speed * 3.6), middle, 320)
        if (car.parked) {
          g.fillStyle = '#ff4a35'
          g.font = font(38)
          g.fillText('EL FRENİ', middle, 482)
        }
        row(g, middle - 105, 'YAKIT', 6)
        row(g, middle + 105, 'ISI', 4)
        needle(g, KMH, Math.min(1, (car.speed * 3.6) / 240), 12, '#ff4b3a')
        needle(g, RPM, car.parked ? 0 : Math.min(1, car.rpm / 6000), 12, '#ff4b3a')
        for (const dial of [KMH, RPM]) hub(g, dial, 36, '#12161b', '#59636e')
        g.restore()
        const now = new Date(),
          two = (n: number) => String(n).padStart(2, '0')
        g.fillStyle = '#ffb36b'
        g.font = font(118)
        g.fillText(two(now.getHours()) + ':' + two(now.getMinutes()), 300, 540)
      },
    )
  },
}
