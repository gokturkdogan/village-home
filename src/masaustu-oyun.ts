// The programs of the computer in the study that are for fun: a sheet to draw on and the minefield.
import { TINT, type Box, type Pen } from './masaustu-cizim.ts'
import { Mines, type File, type Stroke } from './masaustu-dosya.ts'
import type { App, Desktop, Key, Program } from './masaustu.ts'

const INKS = [
    ...['#1b2320', '#7a8580', '#ffffff', '#d64b40', '#ef8a3c', '#f2c744', '#6ab04c', '#2f7d50'],
    ...['#4fb3d9', '#2c62b8', '#7a52c7', '#d767a8', '#8b5a33', '#e7c9a1'],
  ],
  WIDES = [5, 14, 34]
class Sheet implements App {
  desk: Desktop
  strokes: Stroke[] = []
  name = ''
  private ink = 0
  private wide = WIDES[0]
  private saved = 0
  private word = { text: '', left: 0 }
  constructor(desk: Desktop, file?: File) {
    this.desk = desk
    if (!file) return
    this.strokes = structuredClone(file.strokes ?? [])
    this.name = file.name
    this.saved = this.strokes.length
  }
  get title() {
    return (this.strokes.length === this.saved ? '' : '• ') + (this.name || 'Yeni resim')
  }
  private save() {
    const { disk } = this.desk.host
    this.name ||= disk.free('Resim', '.resim')
    const kept = disk.write(this.name, { strokes: structuredClone(this.strokes) })
    if (kept) this.saved = this.strokes.length
    this.word = { text: kept ? 'Kaydedildi' : 'Diskte yer kalmadı', left: 2.4 }
  }
  done() {
    if (this.strokes.length !== this.saved) this.save()
  }
  key({ key, ctrl }: Key) {
    if (!ctrl) return
    if (key.toLowerCase() === 's') this.save()
    if (key.toLowerCase() === 'z') this.strokes.pop()
  }
  tick(dt: number) {
    const told = this.word.left > 0
    this.word.left -= dt
    return told && this.word.left <= 0
  }
  draw(pen: Pen, [x, y, w, h]: Box) {
    const bar = 42,
      side = 76,
      { g } = pen
    pen.fill([x, y, w, h], TINT.pane)
    pen.button([x + 8, y + 7, 64, 28], 'Yeni', () => {
      this.done()
      this.strokes = []
      this.name = ''
      this.saved = 0
    })
    pen.button([x + 78, y + 7, 78, 28], 'Kaydet', () => this.save())
    pen.button([x + 162, y + 7, 78, 28], 'Geri al', () => this.strokes.pop())
    if (this.word.left > 0)
      pen.text(this.word.text, x + 252, y + 21, { size: 12.5, tint: TINT.gold, wide: w - 260 })
    // Colours in two columns, and how wide the brush is below them.
    const rows = INKS.length / 2,
      unit = Math.min(32, (h - bar - 62) / rows)
    INKS.forEach((tint, k) => {
      const box: Box = [x + 8 + (k % 2) * 32, y + bar + 4 + Math.floor(k / 2) * unit, 28, unit - 4]
      pen.spot(box, { click: () => (this.ink = k), cursor: 'pointer' })
      pen.fill(box, tint, 6)
      if (this.ink === k) pen.edge(box, k === 2 ? TINT.gold : '#fff', 6, 3)
    })
    WIDES.forEach((wide, k) => {
      const box: Box = [x + 7 + k * 21, y + bar + 10 + rows * unit, 20, 34]
      pen.spot(box, { click: () => (this.wide = wide), cursor: 'pointer' })
      pen.fill(box, this.wide === wide ? '#ffffff38' : TINT.lift, 6)
      const r = 2 + k * 2.6
      pen.fill([box[0] + 10 - r, box[1] + 17 - r, 2 * r, 2 * r], TINT.ink, r)
    })
    const sheet: Box = [x + side, y + bar, w - side - 8, h - bar - 8],
      [a, b, c, d] = sheet,
      point = (px: number, py: number) => [
        Math.round((1000 * (px - a)) / c),
        Math.round((1000 * (py - b)) / d),
      ]
    pen.fill(sheet, '#f7f3ea')
    pen.spot(
      sheet,
      {
        down: (px, py) => {
          this.desk.host.machine.work(0.05)
          this.strokes.push({ ink: this.ink, wide: this.wide, path: point(px, py) })
        },
        hold: (px, py) => {
          const path = this.strokes[this.strokes.length - 1]?.path,
            [u, v] = point(px, py)
          if (!path || Math.hypot(u - path[path.length - 2], v - path[path.length - 1]) < 4) return
          path.push(u, v)
        },
        cursor: 'crosshair',
      },
      'kağıt',
    )
    pen.within(sheet, () => {
      g.lineCap = g.lineJoin = 'round'
      for (const { ink, wide, path } of this.strokes) {
        g.strokeStyle = INKS[ink] ?? INKS[0]
        g.lineWidth = (wide * c) / 1000
        g.beginPath()
        for (let k = 0; k < path.length; k += 2)
          g.lineTo(a + (path[k] * c) / 1000, b + (path[k + 1] * d) / 1000)
        // A dot is a line as well.
        if (path.length === 2) g.lineTo(a + (path[0] * c) / 1000 + 0.1, b + (path[1] * d) / 1000)
        g.stroke()
      }
    })
  }
}

const NUMBERS = [
  '',
  '#5db6e5',
  '#7ed08a',
  '#ef7f72',
  '#a48cf0',
  '#f2b45c',
  '#5fd0c5',
  '#f6f1e6',
  '#a8b5ad',
]
class Field implements App {
  title = 'Mayın Tarlası'
  desk: Desktop
  mines = new Mines(14, 9, 18)
  private flags = false // whether a finger sets flags
  private spent = 0
  constructor(desk: Desktop) {
    this.desk = desk
  }
  private again() {
    this.mines = new Mines(14, 9, 18)
    this.spent = 0
  }
  key({ key }: Key) {
    if (key === 'Enter') this.again()
  }
  tick(dt: number) {
    if (this.mines.state !== 'oyun') return false
    const before = Math.floor(this.spent)
    this.spent += dt
    return Math.floor(this.spent) !== before
  }
  draw(pen: Pen, box: Box) {
    const [x, y, w, h] = box,
      { mines } = this,
      { wide, high, state } = mines,
      bar = 46,
      unit = Math.floor(Math.min((w - 16) / wide, (h - bar - 12) / high)),
      left = x + (w - unit * wide) / 2,
      top = y + bar,
      over = state === 'kazandı' || state === 'kaybetti'
    pen.fill(box, TINT.pane)
    pen.sign('bayrak', [x + 12, y + 12, 22], TINT.gold)
    pen.text(String(mines.count - mines.flags.size), x + 38, y + 23, { size: 17, bold: true })
    pen.text(Math.floor(this.spent) + ' sn', x + 84, y + 23, { size: 14, tint: TINT.dim })
    if (over)
      pen.text(state === 'kazandı' ? 'Kazandın!' : 'Mayına bastın', x + w / 2, y + 23, {
        size: 16,
        bold: true,
        align: 'center',
        tint: state === 'kazandı' ? TINT.green : TINT.red,
      })
    if (this.desk.touch)
      pen.button([x + w - 166, y + 8, 64, 30], '', () => (this.flags = !this.flags), {
        sign: 'bayrak',
        on: this.flags,
      })
    pen.button([x + w - 94, y + 8, 84, 30], 'Yeni', () => this.again())
    for (let k = 0; k < wide * high; k++) {
      const place: Box = [
          left + (k % wide) * unit,
          top + Math.floor(k / wide) * unit,
          unit - 2,
          unit - 2,
        ],
        [a, b, c] = place,
        open = mines.open.has(k),
        bomb = over && mines.mines.has(k),
        lit = pen.spot(
          place,
          {
            click: () => (this.flags && !open ? mines.flag(k) : mines.dig(k)),
            other: () => mines.flag(k),
            cursor: over ? 'default' : 'pointer',
          },
          'tarla' + k,
        )
      pen.fill(
        place,
        k === mines.hit ? '#b8453b' : open ? TINT.sheet : lit && !over ? '#4b6156' : '#35463e',
        5,
      )
      if (bomb) pen.sign('mayin', [a + c * 0.14, b + c * 0.14, c * 0.72], TINT.ink, 2)
      else if (mines.flags.has(k))
        pen.sign('bayrak', [a + c * 0.14, b + c * 0.14, c * 0.72], TINT.gold, 2)
      else if (open && mines.near(k))
        pen.text(String(mines.near(k)), a + c / 2, b + c / 2, {
          size: c * 0.56,
          bold: true,
          align: 'center',
          tint: NUMBERS[mines.near(k)],
        })
    }
  }
}

export const games: Program[] = [
  {
    id: 'cizim',
    name: 'Çizim',
    sign: 'cizim',
    tints: ['#ee83b5', '#a93f78'],
    size: [760, 500],
    make: (desk, file) => new Sheet(desk, file),
  },
  {
    id: 'mayin',
    name: 'Mayın Tarlası',
    sign: 'mayin',
    tints: ['#7f8f88', '#45534d'],
    size: [600, 460],
    make: (desk) => new Field(desk),
  },
]
