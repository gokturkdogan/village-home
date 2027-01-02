// The signs on the buttons of the L200, and where its live screens lie in their picture. scripts/l200.mjs
// reads the places from here, the browser draws the sheet once when the car arrives.
type Pen = CanvasRenderingContext2D
type Spot = readonly [left: number, top: number, wide: number, high: number]

// One picture for everything that changes while one drives: dials, screen and climate. Drawn by
// src/l200-ekran.ts.
export const PANEL = {
  wide: 2048,
  high: 1374,
  dials: [0, 0, 2048, 802],
  screen: [0, 810, 1076, 560],
  climate: [1090, 810, 940, 176],
} as const

// Both dials in it: how far right their middles lie, how far down, and their radius.
export const DIALS = [566, 1482],
  DIAL = { y: 402, r: 292 }

const WHITE = '#e9eef4',
  RED = '#ff3b2c',
  SIZE = 72 // of a small picture, drawn on a grid of 24 × 24
type Sign = { wide: number; high: number; paint: (g: Pen) => void }
// Words in one or more lines.
const words = (text: string, size = 34, tint = WHITE): Sign => {
  const lines = text.split('\n'),
    wide = Math.ceil(Math.max(...lines.map((l) => l.length)) * size * 0.72) + 12,
    high = Math.ceil(lines.length * size * 1.08) + 10
  return {
    wide,
    high,
    paint(g) {
      g.font = `700 ${size}px Arial, 'Helvetica Neue', sans-serif`
      g.fillStyle = tint
      lines.forEach((line, k) => g.fillText(line, wide / 2, 5 + size * (0.56 + 1.08 * k), wide - 4))
    },
  }
}
const icon = (line: string, filled = '', tint = WHITE, thick = 1.7): Sign => ({
  wide: SIZE,
  high: SIZE,
  paint(g) {
    g.scale(SIZE / 24, SIZE / 24)
    g.lineWidth = thick
    g.lineCap = g.lineJoin = 'round'
    g.strokeStyle = g.fillStyle = tint
    g.stroke(new Path2D(line))
    if (filled) g.fill(new Path2D(filled))
  },
})
const SIGNS = {
  temp: words('TEMP'),
  auto: words('AUTO'),
  mode: words('MODE'),
  off: words('OFF'),
  ac: words('A/C'),
  source: words('SOURCE'),
  cancel: words('CANCEL'),
  res: words('RES +'),
  set: words('SET −'),
  srs: words('SRS\nAIRBAG'),
  passenger: words('PASSENGER AIR BAG', 28),
  start: words('ENGINE\nSTART\nSTOP', 30),
  hdmi: words('HDMI', 28),
  volt: words('12V', 28),
  p: words('P', 48),
  r: words('R', 48),
  n: words('N', 48),
  d: words('D', 48),
  plus: words('+', 48),
  minus: words('−', 48),
  up: words('+\nOFF', 40, '#22262b'),
  down: words('−\nOFF', 40, '#22262b'),
  name: words('L200', 60),
  light: words('AUTO ○ ≡D', 26),
  wipe: words('OFF INT LO HI', 24),
  raise: icon('', 'M12 7L18 16H6Z'),
  lower: icon('', 'M12 17L18 8H6Z'),
  snow: icon(
    'M12 3V21M4.2 7.5L19.8 16.5M19.8 7.5L4.2 16.5M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5',
  ),
  fan: icon(
    'M12 12C8 10 8 4 12 4S14 9 12 12C14 8 20 8 20 12S15 14 12 12C16 14 16 20 12 20S10 15 12 12C10 16 4 16 4 12S9 10 12 12',
  ),
  front: icon('M4 8Q12 3 20 8L18 17Q12 14 6 17ZM9 21C7 19 11 18 9 15M15 21C13 19 17 18 15 15'),
  rear: icon('M4 6H20V16H4ZM8 21C6 18 10 16 8 11M12 21C10 18 14 16 12 11M16 21C14 18 18 16 16 11'),
  loop: icon('M3 17V12L7 7H15L20 12V17ZM8 14H14M8 14L10.5 12M8 14L10.5 16'),
  hazard: icon('M12 4L21 20H3ZM12 9.5L16.4 17.4H7.6Z', '', RED, 2),
  car: icon('M9 3H15L17 7V19L15 21H9L7 19V7ZM8 8H16M8 16H16M7 11H4M17 11H20'),
  sonar: icon('M5 19V6H9Q12 6 12 9.5T9 13H5M15 17Q17 14 15 11M18 19Q21 14 18 9'),
  wheel: icon(
    'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9M9 12H3M15 12H21M12 15V21',
  ),
  stop: icon('M12 4A8 8 0 1 0 20 12M20 12L22 9M20 12L16.5 10M9 16L12 8L15 16M10.2 13H13.8'),
  lane: icon('M6 20L9 4M18 20L15 4M12 5V8M12 11V14M12 17V20'),
  seat: icon('M7 4L9 14H17V18H8L5 5M12 11C10.5 9 13.5 7 12 4M16 11C14.5 9 17.5 7 16 4'),
  usb: icon(
    'M12 20V4M9.5 7L12 4L14.5 7M12 16L7 12.5V10M12 14L17 11V8.5',
    'M10 20A2 2 0 1 0 14 20A2 2 0 1 0 10 20M5.6 8H8.4V10.6H5.6Z',
  ),
  phone: icon(
    'M6 4L9 4L10.5 8.5L8.5 10Q10 14 14 15.5L15.5 13.5L20 15V18Q19 20 16.5 20Q6 18 4 7.5Q4 5 6 4Z',
  ),
  voice: icon('M8 20V17Q4 15 5 10Q6 4 12 4Q16 4.5 16 9L18 12H16V16H12V20M19 8Q21 11 19 14'),
  louder: icon('M4 9H8L13 5V19L8 15H4ZM16 12H22M19 9V15'),
  next: icon('M9 5L16 12L9 19'),
  back: icon('M15 5L8 12L15 19'),
  cruise: icon('M4 17A9 9 0 1 1 20 17M12 14L16 8M3 20H21'),
  lock: icon('M6 11H18V20H6ZM8.5 11V8A3.5 3.5 0 0 1 15.5 8V11'),
  window: icon('M4 20V11L10 4H20V20ZM4 12H20M12 15V19M10 17L12 19L14 17'),
  mirror: icon('M4 7H17Q20 7 20 12T16 17H7Q4 16 4 12ZM9 20H14'),
  beam: icon('M12 5Q5 5 5 12T12 19ZM15 7L21 6M15 12H21M15 17L21 18'),
  descent: icon(
    'M3 8L21 20M7 7L8.5 4L14 5L16 9.5L19 11.5L18 15M11 12A1.8 1.8 0 1 0 11.1 12M17 16A1.8 1.8 0 1 0 17.1 16',
  ),
  rough: icon(
    'M2 19L6 16L9 19L13 15L17 19L22 16M4 13L5 9H9L11 6H16L18 9.5L20 10V13M8 14A1.6 1.6 0 1 0 8.1 14M17 14A1.6 1.6 0 1 0 17.1 14',
  ),
  // Around the edge of the switch for the driven wheels.
  driven: {
    wide: 200,
    high: 200,
    paint(g) {
      g.translate(100, 100)
      g.fillStyle = WHITE
      g.font = "700 25px Arial, 'Helvetica Neue', sans-serif"
      for (const [k, text] of ['2H', '4H', '4HLc', '4LLc'].entries()) {
        g.save()
        g.rotate(-0.95 + k * 0.62)
        g.fillText(text, 0, -76)
        g.restore()
      }
      g.font = "700 17px Arial, 'Helvetica Neue', sans-serif"
      g.rotate(0.62)
      g.fillText('PUSH', 0, -48)
    },
  },
} satisfies Record<string, Sign>
export type Name = keyof typeof SIGNS

// Row by row onto one sheet. A little room between them keeps a small one from showing its neighbour.
const ROOM = 8,
  WIDE = 1024,
  places = {} as Record<Name, Spot>
let [left, top, tall] = [ROOM, ROOM, 0]
for (const [name, { wide, high }] of Object.entries(SIGNS).sort(([, a], [, b]) => b.high - a.high)) {
  if (left + wide + ROOM > WIDE) [left, top, tall] = [ROOM, top + tall + ROOM, 0]
  places[name as Name] = [left, top, wide, high]
  left += wide + ROOM
  tall = Math.max(tall, high)
}
export const PLACES: Readonly<Record<Name, Spot>> = places,
  SHEET = [WIDE, top + tall + ROOM] as const

export function signs() {
  const canvas = document.createElement('canvas')
  ;[canvas.width, canvas.height] = SHEET
  const g = canvas.getContext('2d')!
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [name, { paint }] of Object.entries(SIGNS)) {
    const [x, y, wide, high] = PLACES[name as Name]
    g.save()
    g.beginPath()
    g.rect(x, y, wide, high)
    g.clip()
    g.translate(x, y)
    paint(g)
    g.restore()
  }
  return canvas
}
