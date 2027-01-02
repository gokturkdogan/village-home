// The pen of the computer in the study. Whatever it draws may answer to the mouse at once: a button is
// drawn and its place noted in one go, so picture and answer can never differ.
export type Box = readonly [x: number, y: number, wide: number, high: number]
// A place that answers. `hold` gets every move until the button is let go.
export type Spot = {
  id: string
  box: Box
  owner: number // the window it belongs to, 0 for the desktop
  click?: (x: number, y: number) => void
  twice?: () => void
  other?: () => void // the right button, on a phone a long press
  down?: (x: number, y: number) => void
  hold?: (x: number, y: number) => void
  cursor?: string
}
export const TINT = {
  ink: '#f6f1e6',
  dim: '#a8b5ad',
  faint: '#6d7c74',
  pane: '#17211d',
  sheet: '#0f1714',
  bar: '#22302a',
  line: '#ffffff1c',
  lift: '#ffffff14',
  gold: '#f4d49e',
  blue: '#5db6e5',
  red: '#e8675c',
  green: '#7ed08a',
}
const PLAIN = `'Manrope Variable', 'Segoe UI', sans-serif`,
  MONO = `ui-monospace, 'SF Mono', Menlo, Consolas, 'Roboto Mono', monospace`
// In a square of 24.
const signs = {
  dosya: 'M3 18.5V6h6l2 2.5h10v10Z',
  not: 'M6 3h8l4 4v14H6ZM9.5 11h5M9.5 14h5M9.5 17h3',
  ucbirim: 'm5 7 5 5-5 5M12 17h7',
  hesap: 'M6 3h12v18H6ZM9 7h6M9.2 12h.1M12 12h.1M14.8 12h.1M9.2 16h.1M12 16h.1M14.8 16h.1',
  cizim: 'm4 20 1-4L16 5l3 3L8 19ZM14 7l3 3',
  mayin:
    'M12 6.5a5.5 5.5 0 1 0 .01 0ZM12 3v3.5M12 17.5V21M3 12h3.500M17.500 12H21M5.700 5.700l2.400 2.400M15.900 15.900l2.400 2.400M18.300 5.700l-2.400 2.400M8.100 15.900l-2.400 2.400',
  sistem:
    'M12 4a8 8 0 1 0 .01 0ZM12 10.500a1.500 1.500 0 1 0 .01 0ZM12 10.500c-1-3 1-4.500 3-4M13.300 12.800c3-.6 4.300 1.500 3.400 3.300M10.700 12.800c-2 2.300-4.500 1.800-5.200 0',
  ev: 'M4 11.500 12 5l8 6.500M6.500 10v9.500h11V10M10.500 19.500V14h3v5.500',
  kapat: 'M12 3.500v8M7.500 6.500a7.500 7.500 0 1 0 9 0',
  yeniden: 'M19.500 12a7.500 7.500 0 1 1-2.300-5.400M17.500 2.500v4.500H13',
  klavye: 'M3 6.500h18v11H3ZM6.500 10h.1M9.500 10h.1M12.500 10h.1M15.500 10h.1M17.800 10h.1M7 14h10',
  bayrak: 'M8 20V4l9 4-9 4',
  sil: 'M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13',
}
export type Sign = keyof typeof signs
const paths = new Map<Sign, Path2D>()

export class Pen {
  g: CanvasRenderingContext2D
  spots: Spot[] = []
  hover = ''
  owner = 0
  // Whether the mouse may light up what it is over. A finger hides it.
  lights = true
  private clips: Box[] = []
  private count = 0
  constructor(g: CanvasRenderingContext2D) {
    this.g = g
  }
  begin() {
    this.spots = []
    this.clips = []
    this.owner = this.count = 0
  }
  // From here on everything belongs to this window.
  own(owner: number) {
    this.owner = owner
    this.count = 0
  }
  fill([x, y, w, h]: Box, tint: string | CanvasGradient, r: number | number[] = 0) {
    const { g } = this
    g.fillStyle = tint
    if (!r) return g.fillRect(x, y, w, h)
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fill()
  }
  edge([x, y, w, h]: Box, tint: string, r = 0, wide = 1) {
    const { g } = this
    g.strokeStyle = tint
    g.lineWidth = wide
    g.beginPath()
    g.roundRect(x + wide / 2, y + wide / 2, w - wide, h - wide, r)
    g.stroke()
  }
  line(points: readonly (readonly [number, number])[], tint: string, wide = 1.5) {
    const { g } = this
    g.strokeStyle = tint
    g.lineWidth = wide
    g.lineJoin = g.lineCap = 'round'
    g.beginPath()
    for (const [x, y] of points) g.lineTo(x, y)
    g.stroke()
  }
  font(size: number, { bold = false, mono = false } = {}) {
    this.g.font = `${bold ? 700 : 500} ${size}px ${mono ? MONO : PLAIN}`
  }
  // `y` is the middle of the line. Words longer than `wide` end in dots.
  text(
    words: string,
    x: number,
    y: number,
    {
      size = 14,
      tint = TINT.ink,
      align = 'left',
      wide = Infinity,
      ...face
    }: {
      size?: number
      tint?: string
      align?: CanvasTextAlign
      wide?: number
      bold?: boolean
      mono?: boolean
    } = {},
  ) {
    const { g } = this
    this.font(size, face)
    g.fillStyle = tint
    g.textAlign = align
    g.textBaseline = 'middle'
    let all = words
    if (g.measureText(all).width > wide) {
      while (all && g.measureText(all + '…').width > wide) all = all.slice(0, -1)
      all += '…'
    }
    g.fillText(all, x, y + size * 0.04)
  }
  sign(name: Sign, [x, y, size]: readonly [number, number, number], tint = TINT.ink, wide = 1.7) {
    if (!paths.has(name)) paths.set(name, new Path2D(signs[name]))
    const { g } = this
    g.save()
    g.translate(x, y)
    g.scale(size / 24, size / 24)
    g.strokeStyle = tint
    g.lineWidth = wide
    g.lineCap = g.lineJoin = 'round'
    g.stroke(paths.get(name)!)
    g.restore()
  }
  // Draws only inside of a box, and only there something answers.
  within(box: Box, draw: () => void) {
    const { g } = this,
      [x, y, w, h] = box
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    this.clips.push(box)
    draw()
    this.clips.pop()
    g.restore()
  }
  // Notes a place that answers. Returns whether the mouse is over it.
  spot(box: Box, does: Omit<Spot, 'id' | 'box' | 'owner'>, name?: string) {
    const id = this.owner + ':' + (name ?? this.count++)
    let [x0, y0, x1, y1] = [box[0], box[1], box[0] + box[2], box[1] + box[3]]
    for (const [x, y, w, h] of this.clips) {
      x0 = Math.max(x0, x)
      y0 = Math.max(y0, y)
      x1 = Math.min(x1, x + w)
      y1 = Math.min(y1, y + h)
    }
    if (x1 > x0 && y1 > y0)
      this.spots.push({ id, box: [x0, y0, x1 - x0, y1 - y0], owner: this.owner, ...does })
    return this.lights && this.hover === id
  }
  button(
    box: Box,
    words: string,
    click: () => void,
    {
      on = false,
      sign,
      tint = TINT.ink,
      ground = TINT.lift,
      size = 14,
      r = 8,
      name,
    }: {
      on?: boolean
      sign?: Sign
      tint?: string
      ground?: string
      size?: number
      r?: number
      name?: string
    } = {},
  ) {
    const [x, y, w, h] = box,
      over = this.spot(box, { click, cursor: 'pointer' }, name)
    this.fill(box, on ? TINT.gold : ground, r)
    if (over && !on) this.fill(box, TINT.lift, r)
    const ink = on ? '#1b2320' : tint,
      icon = Math.min(20, h - 10)
    if (sign) this.sign(sign, [words ? x + 9 : x + (w - icon) / 2, y + (h - icon) / 2, icon], ink)
    if (!words) return
    const from = sign ? x + icon + 14 : x + 6
    this.text(words, (from + x + w - 6) / 2, y + h / 2, {
      size,
      tint: ink,
      align: 'center',
      bold: true,
      wide: x + w - 4 - from,
    })
  }
  // The uppermost place under a point.
  at(x: number, y: number) {
    for (let k = this.spots.length - 1; k >= 0; k--) {
      const [a, b, w, h] = this.spots[k].box
      if (x >= a && y >= b && x < a + w && y < b + h) return this.spots[k]
    }
  }
}
