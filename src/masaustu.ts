// What runs on the computer in the study: how it starts, its desktop with windows, the bar below and
// the menu of programs. The programs are in src/masaustu-uygulama.ts and src/masaustu-oyun.ts. It
// draws on a sheet of `wide` times `high`, src/bilgisayar-model.ts lays that on the screen and passes on
// mouse, fingers and keys.
import { BOOT, type Machine } from './bilgisayar.ts'
import { Pen, TINT, type Box, type Sign, type Spot } from './masaustu-cizim.ts'
import type { Disk, File } from './masaustu-dosya.ts'
import { games } from './masaustu-oyun.ts'
import { tools } from './masaustu-uygulama.ts'

export type Key = { key: string; ctrl?: boolean }
// A door of the house that can be worked from here.
export type Door = { name: string; open: () => boolean; toggle: () => void }
export type Picture = CanvasImageSource & { width: number; height: number }
export type Host = {
  machine: Machine
  disk: Disk
  doors: Door[]
  now: () => Date
  // They may still be on their way.
  ground?: () => Picture | undefined
  logo?: () => Picture | undefined
}
export type App = {
  readonly title: string
  // Whether it takes text, so a screen without keys must show some.
  readonly typing?: boolean
  draw: (pen: Pen, box: Box) => void
  key?: (k: Key) => void
  wheel?: (way: number) => void
  // Returns whether the picture changed.
  tick?: (dt: number) => boolean
  // The window closes: what nobody saved is saved now.
  done?: () => void
}
export type Program = {
  id: string
  name: string
  sign: Sign
  tints: readonly [string, string]
  size: readonly [number, number]
  make: (desk: Desktop, file?: File) => App
}
type Win = { id: number; app: App; program: Program; box: Box; big: boolean; small: boolean }
export const programs: Program[] = [...tools, ...games]

const MENU = -1,
  BAR = -2,
  BOARD = -3,
  TWICE = 0.45, // seconds between two clicks that count as one
  // Small letters, and what the key for signs brings instead.
  KEYS = [
    ['qwertyuıopğü', '1234567890-+'],
    ['asdfghjklşi,', '@#₺&*()/=:;,'],
    ['zxcvbnmöç.', `'"!?%_<>×.`],
  ] as const
export class Desktop {
  host: Host
  wide: number
  high: number
  touch: boolean
  windows: Win[] = []
  dirty = true
  cursor = 'default'
  // The load and warmth of the last minute, for the gauges.
  past: { load: number; heat: number }[] = []
  clock = 0
  private pen?: Pen
  private menu = false
  private board = true // the keys on a screen for fingers, while a program takes text
  private shift = false
  private signs = false
  private chosen = '' // the program one clicked on
  private count = 0
  private x = -1
  private y = -1
  private held?: Spot
  private from = { x: 0, y: 0, time: 0 }
  private last = { id: '', time: -1 }
  private was: Machine['power'] = 'kapalı'
  private minute = ''
  private wait = 0
  constructor(host: Host, [wide, high]: readonly [number, number], touch: boolean) {
    this.host = host
    this.wide = wide
    this.high = high
    this.touch = touch
  }
  get bar() {
    return this.touch ? 46 : 42
  }
  // The window that hears the keys.
  get top(): Win | undefined {
    const last = this.windows[this.windows.length - 1]
    return last?.small ? undefined : last
  }
  private get keys() {
    return this.touch && this.board && this.top?.app.typing ? 176 : 0
  }
  // What the windows may cover.
  private get room(): Box {
    return [0, 0, this.wide, this.high - this.bar - this.keys]
  }
  open(id: string, file?: File) {
    const program = programs.find((p) => p.id === id)
    if (!program) return
    this.menu = false
    this.host.machine.work(0.25)
    const there = this.windows.find((w) => w.program === program)
    if (there && !file) return this.focus(there.id)
    const [, , wide, high] = this.room,
      w = Math.min(program.size[0], wide - 20),
      h = Math.min(program.size[1], high - 20),
      // Each a little further than the last one.
      step = 26 * (this.count % 7)
    this.windows.push({
      id: ++this.count,
      app: program.make(this, file),
      program,
      box: [
        Math.min(wide - w - 10, Math.round((wide - w) / 2 - 60 + step)),
        Math.min(high - h - 10, Math.round((high - h) / 2 - 50 + step)),
        w,
        h,
      ],
      big: this.touch,
      small: false,
    })
    this.dirty = true
  }
  focus(id: number) {
    const win = this.windows.find((w) => w.id === id)
    if (!win) return
    win.small = false
    this.windows = [...this.windows.filter((w) => w !== win), win]
    this.dirty = true
  }
  close(id: number) {
    this.windows.find((w) => w.id === id)?.app.done?.()
    this.windows = this.windows.filter((w) => w.id !== id)
    this.dirty = true
  }
  private hide(win: Win) {
    win.small = true
    this.windows = [win, ...this.windows.filter((w) => w !== win)]
    this.dirty = true
  }

  // Mouse and fingers, in sizes of the sheet.
  down(x: number, y: number, other = false) {
    this.host.machine.noises.push('fare')
    this.host.machine.work(0.02)
    this.x = x
    this.y = y
    this.dirty = true
    if (this.host.machine.power !== 'açık') return
    const spot = this.pen?.at(x, y)
    if (spot?.owner !== MENU && spot?.id !== BAR + ':menü') this.menu = false
    if (!spot?.owner) this.chosen = ''
    if (spot && spot.owner > 0) this.focus(spot.owner)
    if (other) return spot?.other?.()
    this.held = spot
    this.from = { x, y, time: this.clock }
    spot?.down?.(x, y)
  }
  move(x: number, y: number) {
    this.x = x
    this.y = y
    if (this.held?.hold) {
      this.held.hold(x, y)
      this.dirty = true
    } else this.look()
  }
  up(x: number, y: number) {
    const { held, pen } = this
    this.held = undefined
    if (!held || pen?.at(x, y)?.id !== held.id) return
    this.dirty = true
    const again = this.last.id === held.id && this.clock - this.last.time < TWICE
    this.last = { id: held.id, time: again ? -1 : this.clock }
    // One tap of a finger is enough.
    if (held.twice && (again || this.touch)) return held.twice()
    held.click?.(x, y)
  }
  // The mouse left the screen.
  out() {
    this.held = undefined
    this.x = this.y = -1
    this.look()
  }
  wheel(x: number, y: number, way: number) {
    const spot = this.pen?.at(x, y),
      win = this.windows.find((w) => w.id === spot?.owner)
    win?.app.wheel?.(way)
    this.dirty = true
  }
  key(k: Key) {
    if (this.host.machine.power !== 'açık') return
    this.host.machine.noises.push('tuş')
    this.host.machine.work(0.008)
    this.top?.app.key?.(k)
    this.dirty = true
  }
  // What the mouse is over shows it.
  private look() {
    const { pen } = this
    if (!pen) return
    const spot = pen.at(this.x, this.y)
    this.cursor = spot?.cursor ?? 'default'
    if ((spot?.id ?? '') === pen.hover) return
    pen.hover = spot?.id ?? ''
    if (!this.touch) this.dirty = true
  }

  // One moment. `dirty` says afterwards whether the sheet must be drawn again.
  tick(dt: number) {
    const { machine, now } = this.host
    this.clock += dt
    if (machine.power !== this.was) {
      // Everything that was open is closed once it goes off.
      if (machine.power !== 'açık') {
        for (const win of this.windows) win.app.done?.()
        this.windows = []
        this.past = []
        this.menu = false
      }
      this.was = machine.power
      this.held = undefined
      this.dirty = true
    }
    if (!machine.on) return
    this.wait -= dt
    if (this.wait <= 0) {
      this.wait = machine.power === 'açık' ? 0.5 : 0.05
      if (machine.power === 'açık') {
        this.past.push({ load: machine.load, heat: machine.heat })
        if (this.past.length > 120) this.past.shift()
      } else this.dirty = true
      const minute = time(now())
      if (minute !== this.minute) this.dirty = true
      this.minute = minute
    }
    if (machine.power !== 'açık') return
    // A finger that stays is the right button.
    const { held, from } = this
    if (this.touch && held?.other && this.clock - from.time > 0.42) {
      this.held = undefined
      if (Math.hypot(this.x - from.x, this.y - from.y) < 14) held.other()
      this.dirty = true
    }
    for (const win of this.windows) if (win.app.tick?.(dt) && !win.small) this.dirty = true
  }

  draw(g: CanvasRenderingContext2D) {
    this.dirty = false
    const pen = (this.pen ??= new Pen(g)),
      { power, since } = this.host.machine
    pen.g = g
    pen.lights = !this.touch
    pen.begin()
    if (power !== 'açık') {
      this.cursor = 'none'
      if (power === 'açılıyor') this.starting(pen, since)
      else this.ending(pen)
      return
    }
    this.scene(pen)
    // What lies below the mouse may be something else now.
    const before = pen.hover
    this.look()
    if (pen.hover !== before && !this.touch) {
      pen.begin()
      this.scene(pen)
      this.dirty = false
    }
  }
  private scene(pen: Pen) {
    pen.own(0)
    this.ground(pen)
    this.icons(pen)
    for (const win of this.windows) if (!win.small) this.window(pen, win)
    this.lower(pen)
    if (this.keys) this.keyboard(pen)
    if (this.menu) this.list(pen)
  }
  // The picture fills the sheet, its middle stays in the middle.
  private ground(pen: Pen) {
    const { wide, high } = this,
      picture = this.host.ground?.()
    const shade = pen.g.createLinearGradient(0, 0, 0, high)
    if (picture?.width) cover(pen.g, picture, [0, 0, wide, high])
    shade.addColorStop(0, picture?.width ? '#0d171366' : '#2b3b33')
    shade.addColorStop(1, picture?.width ? '#0d171300' : '#121b17')
    pen.fill([0, 0, wide, high], shade)
    pen.spot([0, 0, wide, high], {})
  }
  private icons(pen: Pen) {
    const size = this.touch ? 52 : 46,
      cell = this.touch ? 98 : 82,
      wide = this.touch ? 112 : 98,
      rows = Math.floor((this.high - this.bar - 16) / cell)
    programs.forEach((program, k) => {
      const x = 12 + Math.floor(k / rows) * (wide + 6),
        y = 14 + (k % rows) * cell,
        box: Box = [x, y, wide, cell - 6],
        over = pen.spot(box, {
          click: () => (this.chosen = program.id),
          twice: () => this.open(program.id),
          cursor: 'pointer',
        })
      if (this.chosen === program.id || over)
        pen.fill(box, this.chosen === program.id ? '#ffffff38' : '#ffffff1f', 8)
      tile(pen, program, [x + (wide - size) / 2, y + 7, size])
      // White words on any picture.
      pen.g.save()
      pen.g.shadowColor = '#000c'
      pen.g.shadowBlur = 5
      pen.text(program.name, x + wide / 2, y + size + 19, {
        size: 12.5,
        bold: true,
        align: 'center',
        wide: wide - 4,
      })
      pen.g.restore()
    })
  }
  private window(pen: Pen, win: Win) {
    const [, , wide, high] = this.room,
      head = this.touch ? 38 : 34,
      box: Box = win.big ? [0, 0, wide, high] : win.box,
      [x, y, w, h] = box,
      first = win === this.top,
      r = win.big ? 0 : 10,
      { g } = pen
    pen.own(win.id)
    if (!win.big) {
      g.save()
      g.shadowColor = '#000a'
      g.shadowBlur = first ? 30 : 14
      g.shadowOffsetY = 8
      pen.fill(box, TINT.pane, r)
      g.restore()
    } else pen.fill(box, TINT.pane)
    // All of it catches the mouse. A finger on it moves what lies within.
    let at = 0
    pen.spot(box, {
      down: (_, y) => (at = y),
      hold: (_, y) => {
        if (this.touch) win.app.wheel?.((at - y) / 30)
        at = y
      },
    })
    pen.fill([x, y, w, head], first ? TINT.bar : '#1b2622', win.big ? 0 : [r, r, 0, 0])
    let grip = [0, 0]
    pen.spot([x, y, w, head], {
      twice: () => (win.big = this.touch || !win.big),
      down: (px, py) => (grip = [px - win.box[0], py - win.box[1]]),
      hold: (px, py) => {
        if (win.big) return
        win.box = [
          Math.max(90 - w, Math.min(wide - 90, px - grip[0])),
          Math.max(0, Math.min(high - head, py - grip[1])),
          w,
          h,
        ]
      },
    })
    tile(pen, win.program, [x + 9, y + (head - 20) / 2, 20])
    pen.text(win.app.title, x + 38, y + head / 2, {
      size: 13.5,
      bold: true,
      tint: first ? TINT.ink : TINT.dim,
      wide: w - 38 - 3 * head - 12,
    })
    // Small, large and close.
    const at3 = (k: number): Box => [x + w - (3 - k) * (head + 6), y, head + 6, head],
      signs: [string, () => void, (x: number, y: number) => [number, number][][]][] = [
        [
          'küçült',
          () => this.hide(win),
          (a, b) => [
            [
              [a - 5, b],
              [a + 5, b],
            ],
          ],
        ],
        [
          'büyüt',
          () => (win.big = this.touch || !win.big),
          (a, b) => [
            [
              [a - 5, b - 5],
              [a + 5, b - 5],
              [a + 5, b + 5],
              [a - 5, b + 5],
              [a - 5, b - 5],
            ],
          ],
        ],
        [
          'kapat',
          () => this.close(win.id),
          (a, b) => [
            [
              [a - 5, b - 5],
              [a + 5, b + 5],
            ],
            [
              [a - 5, b + 5],
              [a + 5, b - 5],
            ],
          ],
        ],
      ]
    signs.forEach(([name, click, lines], k) => {
      const place = at3(k)
      if (pen.spot(place, { click, cursor: 'pointer' }, name))
        pen.fill(place, k === 2 ? '#c8463c' : TINT.lift, k === 2 && !win.big ? [0, r, 0, 0] : 0)
      for (const line of lines(place[0] + place[2] / 2, y + head / 2)) pen.line(line, TINT.ink, 1.4)
    })
    const inner: Box = [x, y + head, w, h - head]
    pen.within(inner, () => win.app.draw(pen, inner))
    if (win.big) return
    pen.edge(box, first ? '#ffffff33' : TINT.line, r)
    // The lower right corner makes it larger.
    pen.spot(
      [x + w - 15, y + h - 15, 15, 15],
      {
        hold: (px, py) =>
          (win.box = [
            win.box[0],
            win.box[1],
            Math.max(260, Math.min(wide - win.box[0], px - win.box[0] + 5)),
            Math.max(200, Math.min(high - win.box[1], py - win.box[1] + 5)),
          ]),
        cursor: 'nwse-resize',
      },
      'köşe',
    )
  }
  private lower(pen: Pen) {
    const { wide, high, bar } = this,
      y = high - bar
    pen.own(BAR)
    pen.fill([0, y, wide, bar], '#111a16ea')
    pen.fill([0, y, wide, 1], TINT.line)
    pen.spot([0, y, wide, bar], {})
    const start: Box = [6, y + 5, 92, bar - 10],
      over = pen.spot(start, { click: () => (this.menu = !this.menu), cursor: 'pointer' }, 'menü')
    pen.fill(start, this.menu ? TINT.gold : over ? '#ffffff26' : TINT.lift, 8)
    const ink = this.menu ? '#1b2320' : TINT.ink
    // The peaks of the village.
    pen.line(
      [
        [14, y + bar / 2 + 6],
        [20, y + bar / 2 - 5],
        [24, y + bar / 2 + 1],
        [27, y + bar / 2 - 3],
        [33, y + bar / 2 + 6],
      ],
      ink,
      2,
    )
    pen.text('Başlat', 41, y + bar / 2, { size: 13.5, bold: true, tint: ink })
    const end = wide - (this.touch ? 138 : 96),
      // In the order they were opened, whichever lies on top.
      all = [...this.windows].sort((a, b) => a.id - b.id),
      each = Math.min(168, (end - 112) / Math.max(1, all.length))
    all.forEach((win, k) => {
      const box: Box = [106 + k * each, y + 5, each - 6, bar - 10],
        on = win === this.top
      const over = pen.spot(box, {
        click: () => (on ? this.hide(win) : this.focus(win.id)),
        cursor: 'pointer',
      })
      pen.fill(box, on ? '#ffffff2e' : over ? '#ffffff1f' : '#ffffff0d', 8)
      if (!win.small)
        pen.fill([box[0] + 12, y + bar - 4, box[2] - 24, 2], on ? TINT.gold : TINT.faint, 1)
      tile(pen, win.program, [box[0] + 7, y + (bar - 20) / 2, 20])
      if (each > 70) pen.text(win.app.title, box[0] + 34, y + bar / 2, { size: 13, wide: box[2] - 42 })
    })
    if (this.touch)
      pen.button([wide - 132, y + 5, 42, bar - 10], '', () => (this.board = !this.board), {
        sign: 'klavye',
        on: this.keys > 0,
      })
    const now = this.host.now()
    pen.text(time(now), wide - 12, y + bar / 2 - 8, { size: 13.5, bold: true, align: 'right' })
    pen.text(
      now.toLocaleDateString('tr', { day: 'numeric', month: 'short' }),
      wide - 12,
      y + bar / 2 + 9,
      { size: 11.5, tint: TINT.dim, align: 'right' },
    )
  }
  private list(pen: Pen) {
    const row = this.touch ? 42 : 40,
      two = this.touch,
      rows = Math.ceil(programs.length / (two ? 2 : 1)),
      w = two ? 440 : 250,
      h = rows * row + 70,
      [x, y] = [6, this.high - this.bar - h - 6],
      { machine } = this.host
    pen.own(MENU)
    pen.fill([x, y, w, h], '#16201cf7', 12)
    pen.edge([x, y, w, h], '#ffffff33', 12)
    pen.spot([x, y, w, h], {})
    programs.forEach((program, k) => {
      const each = two ? (w - 16) / 2 : w - 16,
        box: Box = [x + 8 + Math.floor(k / rows) * each, y + 8 + (k % rows) * row, each, row - 2]
      if (pen.spot(box, { click: () => this.open(program.id), cursor: 'pointer' }))
        pen.fill(box, TINT.lift, 8)
      tile(pen, program, [box[0] + 8, box[1] + (row - 30) / 2, 28])
      pen.text(program.name, box[0] + 48, box[1] + row / 2 - 1, { size: 14 })
    })
    const half = (w - 24) / 2
    pen.button([x + 8, y + h - 48, half, 38], 'Yeniden', () => machine.stop(true), { sign: 'yeniden' })
    pen.button([x + 16 + half, y + h - 48, half, 38], 'Kapat', () => machine.stop(), { sign: 'kapat' })
  }
  private keyboard(pen: Pen) {
    const { wide, high, keys } = this,
      top = high - this.bar - keys,
      unit = (wide - 8) / 12,
      tall = (keys - 8) / 4
    pen.own(BOARD)
    pen.fill([0, top, wide, keys], '#0c1411')
    pen.spot([0, top, wide, keys], {})
    const key = (x: number, row: number, many: number, words: string, press: () => void, on = false) =>
        pen.button(
          [4 + x * unit + 2, top + 4 + row * tall + 2, many * unit - 4, tall - 4],
          words,
          press,
          { on, ground: '#2a3832', size: 17, r: 7 },
        ),
      type = (k: string) => () => this.key({ key: k })
    KEYS.forEach((sets, row) => {
      ;[...sets[+this.signs]].forEach((c, k) => {
        const sign = this.shift ? c.toLocaleUpperCase('tr') : c
        key(k + (row === 2 ? 1 : 0), row, 1, sign, () => {
          this.key({ key: sign })
          this.shift = false
        })
      })
    })
    key(0, 2, 1, '⇧', () => (this.shift = !this.shift), this.shift)
    key(11, 2, 1, '⌫', type('Backspace'))
    key(0, 3, 1.5, this.signs ? 'abc' : '123', () => (this.signs = !this.signs))
    key(1.5, 3, 1, '←', type('ArrowLeft'))
    key(2.5, 3, 1, '→', type('ArrowRight'))
    key(3.5, 3, 5.5, 'boşluk', type(' '))
    key(9, 3, 1, '↑', type('ArrowUp'))
    key(10, 3, 2, 'Enter', type('Enter'))
  }

  // The first seconds: what the board says about itself, then the emblem.
  private starting(pen: Pen, since: number) {
    const { wide, high } = this
    pen.fill([0, 0, wide, high], '#000')
    if (since < 0.7) return
    if (since < 2.4) {
      const lines = [
        'KAÇKAR BIOS 2.7   Dağ Evi Yazılım Odası',
        '',
        'İşlemci     Zirve 9, 16 çekirdek',
        'Bellek      65536 MB  tamam',
        'Ekran       Yayla 48, üç çıkış',
        'Disk        Serender NVMe, 2 TB',
        `Fanlar      7 adet, ${Math.round(this.host.machine.rpm)} d/d`,
        '',
        'Xunar OS başlatılıyor',
      ]
      lines
        .slice(0, Math.floor((since - 0.7) * 7.5))
        .forEach((line, k) =>
          pen.text(line, 36, 44 + k * 25, { size: 16, mono: true, tint: k ? '#c9d2cc' : TINT.gold }),
        )
      return
    }
    const logo = this.host.logo?.(),
      size = high * 0.3,
      { g } = pen
    g.save()
    g.globalAlpha = Math.min(1, (since - 2.4) * 2)
    if (logo?.width) g.drawImage(logo, (wide - size) / 2, high * 0.2, size, (size * 164) / 160)
    pen.text('Xunar OS', wide / 2, high * 0.6, { size: 30, bold: true, align: 'center' })
    // Dots that run around.
    for (let k = 0; k < 8; k++) {
      const a = since * 4 - k * 0.42
      g.globalAlpha = Math.min(1, (since - 2.4) * 2) * (1 - k / 8)
      pen.fill(
        [wide / 2 + 17 * Math.cos(a) - 2.5, high * 0.76 + 17 * Math.sin(a) - 2.5, 5, 5],
        TINT.gold,
        3,
      )
    }
    // The desktop is there at once after it.
    g.globalAlpha = Math.max(0, (since - BOOT + 0.25) * 4)
    pen.fill([0, 0, wide, high], '#000')
    g.restore()
  }
  private ending(pen: Pen) {
    const { wide, high } = this
    pen.fill([0, 0, wide, high], '#0c1411')
    pen.text(this.host.machine.again ? 'Yeniden başlatılıyor…' : 'Kapatılıyor…', wide / 2, high / 2, {
      size: 24,
      align: 'center',
    })
  }
}
export const time = (now: Date) => now.toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })
// Fills a box with a picture without stretching it.
export function cover(g: CanvasRenderingContext2D, picture: Picture, [x, y, w, h]: Box) {
  const k = Math.max(w / picture.width, h / picture.height),
    [a, b] = [w / k, h / k]
  g.drawImage(picture, (picture.width - a) / 2, (picture.height - b) / 2, a, b, x, y, w, h)
}
// The sign of a program on its coloured ground.
export function tile(
  pen: Pen,
  { sign, tints }: Pick<Program, 'sign' | 'tints'>,
  [x, y, size]: readonly [number, number, number],
) {
  const shade = pen.g.createLinearGradient(x, y, x, y + size)
  shade.addColorStop(0, tints[0])
  shade.addColorStop(1, tints[1])
  pen.fill([x, y, size, size], shade, size * 0.24)
  pen.sign(sign, [x + size * 0.16, y + size * 0.16, size * 0.68], '#fff', 1.9)
}
