// What changes before the driver of the Hilux: the touch screen with the map, the little screen between
// the dials, the blue numbers of the climate and the clock. All lie in one picture. Its needles are parts
// of the model and its keys have their signs from it, so only this is drawn. scripts/hilux-ic.mjs puts the
// fields of `PANEL` where the screens are, the browser draws into them.
import { village } from './araba-ekran.ts'
import type { Car } from './araba.ts'

// Left, top, width and height in points of the picture.
export const PANEL = {
  size: [1344, 720],
  screen: [0, 0, 1024, 612],
  info: [1036, 0, 300, 494],
  climate: [0, 624, 860, 84],
  clock: [1036, 624, 300, 78],
} as const

type Pen = CanvasRenderingContext2D
const font = (size: number, weight = 700) =>
    `${weight} ${size}px Arial, 'Helvetica Neue', sans-serif`,
  PALE = '#eef2f6',
  SOFT = '#9fb0c0',
  BLUE = '#8fd0ff',
  two = (n: number) => String(n).padStart(2, '0'),
  time = () => {
    const now = new Date()
    return two(now.getHours()) + ':' + two(now.getMinutes())
  }

// The three rings of the maker, around 0, 0 and 100 wide.
function emblem(g: Pen, x: number, y: number, scale: number, tint: string) {
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  g.strokeStyle = tint
  for (const [cy, rx, ry, thick] of [
    [0, 46, 30, 7],
    [-10, 28, 14, 6],
    [0, 12, 28, 6],
  ]) {
    g.beginPath()
    g.ellipse(0, cy, rx, ry, 0, 0, 7)
    g.lineWidth = thick
    g.stroke()
  }
  g.restore()
}

// What never changes.
export function clean(g: Pen) {
  const { size, climate, info } = PANEL
  g.fillStyle = '#040506'
  g.fillRect(0, 0, size[0], size[1])
  const [x, y, w, h] = climate
  // Warm air to the feet and the screen, as the sign beside the numbers says, and the steps of the fan.
  g.fillStyle = BLUE
  g.font = font(58)
  g.fillText('22.0', x + 92, y + h / 2 + 3)
  g.fillText('22.0', x + w - 92, y + h / 2 + 3)
  g.font = font(34)
  g.fillText('OTO', x + 264, y + h / 2 + 3)
  for (let k = 0; k < 9; k++) {
    g.globalAlpha = k < 4 ? 1 : 0.22
    g.fillRect(x + 366 + k * 34, y + 62 - k * 5, 24, 10 + k * 5)
  }
  g.globalAlpha = 1
  const [ix, iy, iw] = info
  g.fillStyle = '#16304a'
  g.fillRect(ix + 24, iy + 292, iw - 48, 3)
  g.fillRect(ix + 24, iy + 412, iw - 48, 3)
}

const [LEFT, TOP, WIDE, HIGH] = PANEL.screen,
  BAR = 74
function screen(g: Pen, car: Car) {
  g.fillStyle = '#0b1118'
  g.fillRect(LEFT, TOP, WIDE, HIGH)
  if (car.parked) {
    // As it greets whoever gets in.
    emblem(g, LEFT + WIDE / 2, TOP + 236, 3.1, PALE)
    g.fillStyle = '#d8232a'
    g.font = font(92, 900)
    g.fillText('TOYOTA', LEFT + WIDE / 2, TOP + 436)
  } else village(g, car, [WIDE, HIGH - BAR], TOP + BAR, [1024, 620])
  g.fillStyle = '#0d141c'
  g.fillRect(LEFT, TOP, WIDE, BAR)
  g.fillStyle = PALE
  g.font = font(40)
  g.textAlign = 'left'
  g.fillText(time(), LEFT + 32, TOP + 39)
  g.fillStyle = SOFT
  g.font = font(34, 400)
  g.textAlign = 'right'
  g.fillText(car.parked ? 'Hoş geldiniz' : 'Navigasyon', LEFT + WIDE - 32, TOP + 39)
  g.textAlign = 'center'
}
function info(g: Pen, car: Car) {
  const [x, y, w, h] = PANEL.info,
    mid = x + w / 2
  g.fillStyle = '#05080c'
  g.fillRect(x, y, w, 290)
  g.fillRect(x, y + 297, w, 112)
  g.fillRect(x, y + 417, w, h - 417)
  // The gear one drives in, then the speed.
  g.fillStyle = car.parked ? '#ff5a4a' : PALE
  g.font = font(66)
  g.fillText(car.parked ? 'P' : car.reverse ? 'R' : '' + car.gear, mid, y + 62)
  g.fillStyle = PALE
  g.font = font(128)
  g.fillText('' + Math.round(car.speed * 3.6), mid, y + 180)
  g.fillStyle = SOFT
  g.font = font(32)
  g.fillText('km/h', mid, y + 262)
  // The engine, as a bar that fills with the thrust it gives.
  g.font = font(27)
  g.fillText(car.parked ? 'EL FRENİ ÇEKİLİ' : 'DEVİR', mid, y + 326)
  const k = Math.max(0, Math.min(1, car.rpm / 4500))
  for (let n = 0; n < 12; n++) {
    g.fillStyle = n / 12 < k ? (n > 9 ? '#ff5a4a' : BLUE) : '#1b2731'
    g.fillRect(x + 31 + n * 20, y + 356, 15, 32)
  }
  g.fillStyle = SOFT
  g.fillText('4×4 · 2.4 D-4D', mid, y + 454)
}
function clock(g: Pen) {
  const [x, y, w, h] = PANEL.clock
  g.fillStyle = '#040506'
  g.fillRect(x, y, w, h)
  g.fillStyle = BLUE
  g.font = font(84)
  g.fillText(time(), x + w / 2, y + h / 2 + 5)
}
export function paint(g: Pen, car: Car) {
  screen(g, car)
  info(g, car)
  clock(g)
}
