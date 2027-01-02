// The programs of the computer in the study that do some work: files, notes, the terminal, a
// calculator, the gauges of the machine and the doors of the house.
import type { Glow, Mode } from './bilgisayar.ts'
import { TINT, type Box, type Pen } from './masaustu-cizim.ts'
import { figure, fold, reckon, type File } from './masaustu-dosya.ts'
import { programs, time, tile, type App, type Desktop, type Key, type Program } from './masaustu.ts'

const PADDING = 12
// Breaks a text into rows that are `many` letters wide, between words where there are some.
export function rows(text: string, many: number) {
  const out: { from: number; to: number }[] = []
  let from = 0
  for (const line of text.split('\n')) {
    let at = from
    const end = from + line.length
    while (end - at > many) {
      const space = text.lastIndexOf(' ', at + many),
        cut = space > at ? space + 1 : at + many
      out.push({ from: at, to: cut })
      at = cut
    }
    out.push({ from: at, to: end })
    from = end + 1
  }
  return out
}

class Notes implements App {
  typing = true
  text = ''
  name = ''
  at = 0 // where the next letter goes
  desk: Desktop
  private saved = ''
  private first = 0 // the row on top
  private many = 60
  private tall = 20
  private word = { text: '', left: 0 }
  private blink = 0
  private want = -1 // the column one left when going up or down
  constructor(desk: Desktop, file?: File) {
    this.desk = desk
    if (!file) return
    this.text = this.saved = file.text ?? ''
    this.name = file.name
  }
  get title() {
    return (this.text === this.saved ? '' : '• ') + (this.name || 'Yeni not')
  }
  private tell(text: string) {
    this.word = { text, left: 2.4 }
  }
  save() {
    const { disk } = this.desk.host,
      // A new note is called like its first words.
      line = this.text
        .trim()
        .split('\n')[0]
        .replace(/[\\/:*?"<>|]/g, '')
        .slice(0, 28)
        .trim()
    this.name ||= disk.free(line || 'Not', '.txt')
    if (!disk.write(this.name, { text: this.text })) return this.tell('Diskte yer kalmadı')
    this.saved = this.text
    this.tell('Kaydedildi')
  }
  done() {
    if (this.text !== this.saved && (this.name || this.text.trim())) this.save()
  }
  private blank() {
    this.done()
    this.text = this.saved = this.name = ''
    this.at = this.first = 0
  }
  // The row and column of the place where one writes.
  private place(all = rows(this.text, this.many)) {
    let row = all.length - 1
    while (row > 0 && all[row].from > this.at) row--
    return { row, column: this.at - all[row].from, all }
  }
  private follow() {
    const { row } = this.place()
    this.first = Math.max(row - this.tall + 1, Math.min(row, this.first))
    this.blink = 0
  }
  key({ key, ctrl }: Key) {
    const { text, at } = this,
      put = (words: string, back = 0, on = 0) => {
        this.text = text.slice(0, Math.max(0, at - back)) + words + text.slice(at + on)
        this.at = Math.max(0, at - back) + words.length
      }
    if (ctrl) {
      if (key.toLowerCase() === 's') this.save()
      return
    }
    const upright = key === 'ArrowUp' || key === 'ArrowDown'
    if (!upright) this.want = -1
    if (key === 'Enter') put('\n')
    else if (key === 'Backspace') {
      if (at) put('', 1)
    } else if (key === 'Delete') put('', 0, 1)
    else if (key === 'Tab') put('  ')
    else if (key === 'ArrowLeft') this.at = Math.max(0, at - 1)
    else if (key === 'ArrowRight') this.at = Math.min(text.length, at + 1)
    else if (key === 'Home') this.at = this.place().all[this.place().row].from
    else if (key === 'End') this.at = this.place().all[this.place().row].to
    else if (upright) {
      const { row, column, all } = this.place(),
        next = all[row + (key === 'ArrowUp' ? -1 : 1)]
      if (this.want < 0) this.want = column
      if (next) this.at = Math.min(next.to, next.from + this.want)
    } else if ([...key].length === 1 && text.length < 100_000) put(key)
    else return
    this.follow()
  }
  wheel(way: number) {
    const all = rows(this.text, this.many).length
    this.first = Math.max(0, Math.min(Math.max(0, all - this.tall + 1), this.first + way * 3))
  }
  tick(dt: number) {
    const before = this.blink % 1 < 0.5,
      told = this.word.left > 0
    this.blink += dt
    this.word.left -= dt
    return this.blink % 1 < 0.5 !== before || (told && this.word.left <= 0)
  }
  draw(pen: Pen, [x, y, w, h]: Box) {
    const bar = 40,
      size = 15,
      row = 22
    pen.fill([x, y, w, bar], TINT.pane)
    pen.button([x + 8, y + 6, 72, 28], 'Yeni', () => this.blank())
    pen.button([x + 86, y + 6, 82, 28], 'Kaydet', () => this.save())
    pen.text(this.word.left > 0 ? this.word.text : `${this.text.length} harf`, x + w - 12, y + 20, {
      size: 12.5,
      tint: this.word.left > 0 ? TINT.gold : TINT.dim,
      align: 'right',
      wide: w - 190,
    })
    const sheet: Box = [x, y + bar, w, h - bar]
    pen.fill(sheet, TINT.sheet)
    pen.font(size, { mono: true })
    const letter = pen.g.measureText('0').width || 9,
      left = x + PADDING,
      top = y + bar + PADDING
    this.many = Math.max(8, Math.floor((w - 2 * PADDING) / letter))
    this.tall = Math.max(1, Math.floor((h - bar - PADDING) / row))
    const { row: here, column, all } = this.place(),
      start = Math.round(this.first)
    pen.spot(
      sheet,
      {
        down: (px, py) => {
          const line = all[Math.min(all.length - 1, start + Math.max(0, Math.floor((py - top) / row)))]
          this.at = Math.min(line.to, line.from + Math.max(0, Math.round((px - left) / letter)))
          // The end of a broken row is the beginning of the next one.
          this.want = -1
          this.blink = 0
        },
        cursor: 'text',
      },
      'kağıt',
    )
    pen.within(sheet, () => {
      all
        .slice(start, start + this.tall + 1)
        .forEach(({ from, to }, k) =>
          pen.text(this.text.slice(from, to), left, top + (k + 0.5) * row, { size, mono: true }),
        )
      if (this.blink % 1 < 0.5)
        pen.fill([left + column * letter, top + (here - start) * row + 2, 2, row - 4], TINT.gold)
    })
  }
}

class Files implements App {
  title = 'Dosyalar'
  desk: Desktop
  private chosen = ''
  private sure = '' // the file one is about to throw away
  private first = 0
  private seen = -1
  constructor(desk: Desktop) {
    this.desk = desk
  }
  // Another window may have saved something.
  tick() {
    const { version } = this.desk.host.disk,
      changed = version !== this.seen
    this.seen = version
    return changed
  }
  wheel(way: number) {
    this.first = Math.max(0, Math.min(this.desk.host.disk.files.length - 1, this.first + way))
  }
  key({ key }: Key) {
    const { files } = this.desk.host.disk,
      k = files.findIndex((f) => f.name === this.chosen)
    if (key === 'Enter' && files[k]) this.show(files[k])
    const way = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0
    if (way && files.length)
      this.chosen = files[Math.max(0, Math.min(files.length - 1, k < 0 ? 0 : k + way))].name
  }
  private show(file: File) {
    this.desk.open(file.strokes ? 'cizim' : 'not', file)
  }
  draw(pen: Pen, [x, y, w, h]: Box) {
    const { disk } = this.desk.host,
      row = 44,
      head = 42
    pen.fill([x, y, w, h], TINT.sheet)
    pen.fill([x, y, w, head], TINT.pane)
    pen.text(`${disk.files.length} dosya`, x + 14, y + head / 2, { size: 13, tint: TINT.dim })
    pen.button([x + w - 212, y + 7, 96, 28], 'Yeni not', () => this.desk.open('not'))
    pen.button([x + w - 110, y + 7, 102, 28], 'Yeni resim', () => this.desk.open('cizim'))
    if (!disk.files.length)
      pen.text('Burada henüz bir şey yok.', x + w / 2, y + h / 2, { tint: TINT.dim, align: 'center' })
    pen.within([x, y + head, w, h - head], () =>
      disk.files.slice(Math.round(this.first)).forEach((file, k) => {
        const top = y + head + 4 + k * row
        if (top > y + h) return
        const box: Box = [x + 6, top, w - 12, row - 4],
          over = pen.spot(box, {
            click: () => {
              this.chosen = file.name
              this.sure = ''
            },
            twice: () => this.show(file),
            cursor: 'pointer',
          })
        if (over || this.chosen === file.name)
          pen.fill(box, this.chosen === file.name ? '#ffffff26' : TINT.lift, 8)
        const program = programs.find((p) => p.id === (file.strokes ? 'cizim' : 'not'))!,
          day = new Date(file.time),
          sure = this.sure === file.name
        tile(pen, program, [x + 14, top + 6, 28])
        pen.text(file.name, x + 54, top + (row - 4) / 2, { wide: w - 54 - 200 })
        pen.text(
          day.toLocaleDateString('tr', { day: 'numeric', month: 'short' }) + ' ' + time(day),
          x + w - 92,
          top + (row - 4) / 2,
          { size: 12.5, tint: TINT.dim, align: 'right' },
        )
        pen.button(
          [x + w - 80, top + 5, 66, 30],
          sure ? 'Sil' : '',
          () => {
            if (sure) disk.remove(file.name)
            this.sure = sure ? '' : file.name
          },
          sure ? { tint: '#fff', ground: '#b8453b' } : { sign: 'sil', ground: '#0000', tint: TINT.dim },
        )
      }),
    )
  }
}

// The colours the light of the case knows by name, as places on the circle of colours.
const HUES: Record<string, number> = {
  kirmizi: 0,
  turuncu: 0.07,
  sari: 0.14,
  yesil: 0.34,
  turkuaz: 0.48,
  mavi: 0.6,
  mor: 0.75,
  pembe: 0.9,
}
const MODES: [Mode, string][] = [
  ['sessiz', 'Sessiz'],
  ['dengeli', 'Dengeli'],
  ['tam', 'Tam güç'],
]
class Terminal implements App {
  title = 'Uçbirim'
  typing = true
  desk: Desktop
  lines: { text: string; tint: string }[] = []
  line = ''
  private old: string[] = []
  private back = 0
  private first = 0 // rows scrolled up from the end
  private blink = 0
  constructor(desk: Desktop) {
    this.desk = desk
    this.say('Xunar OS 1.0   Ne yapabileceğini görmek için: yardım', TINT.dim)
  }
  private say(text: string, tint = TINT.ink) {
    for (const line of text.split('\n')) this.lines.push({ text: line, tint })
    this.lines = this.lines.slice(-400)
    this.first = 0
  }
  run(line: string) {
    this.say('ev@zirve ~ $ ' + line, TINT.gold)
    const [name = '', ...rest] = line.trim().split(/\s+/),
      words = rest.join(' '),
      { host } = this.desk,
      { machine, disk } = host,
      wrong = (text: string) => this.say(text, TINT.red),
      file = () => disk.find(words) ?? disk.find(words + '.txt')
    const commands: Record<string, () => void> = {
      yardim: () =>
        this.say(
          [
            'dosyalar           diskte ne var',
            'oku <dosya>        bir notu gösterir',
            'yaz <ad> <metin>   bir not kaydeder',
            'sil <dosya>        bir dosyayı siler',
            'aç <program>       ' + programs.map((p) => fold(p.name)).join(', '),
            'kapı [ad]          evin kapıları, adını yazınca açar ya da kapatır',
            'fan <kip>          sessiz, dengeli, tam',
            'ışık <renk>        kırmızı, turuncu, sarı, yeşil, turkuaz, mavi, mor, pembe, gökkuşağı, kapalı',
            'hesap <işlem>      hesap 3 × (4 + 1,5)',
            'bilgi, tarih, zorla, temizle, yeniden, kapat',
          ].join('\n'),
        ),
      dosyalar: () => this.say(disk.files.map((f) => f.name).join('\n') || 'Disk boş.', TINT.ink),
      oku: () => {
        const f = file()
        if (!f) wrong('Böyle bir dosya yok: ' + words)
        else this.say(f.text ?? 'Bu bir resim. Dosyalar içinden aç.')
      },
      yaz: () => {
        const [title, ...text] = rest
        if (!text.length) return wrong('Örnek: yaz liste Ekmek, peynir, çay')
        const to = /\.txt$/i.test(title) ? title : title + '.txt'
        if (disk.write(to, { text: text.join(' ') })) this.say(to + ' kaydedildi.', TINT.green)
        else wrong('Diskte yer kalmadı.')
      },
      sil: () => {
        const f = file()
        if (f && disk.remove(f.name)) this.say(f.name + ' silindi.', TINT.green)
        else wrong('Böyle bir dosya yok: ' + words)
      },
      ac: () => {
        const p = programs.find((p) => words && fold(p.name).startsWith(fold(words)))
        if (p) this.desk.open(p.id)
        else wrong('Böyle bir program yok: ' + words)
      },
      kapi: () => {
        if (!words)
          return this.say(
            host.doors.map((d) => `${d.open() ? 'açık  ' : 'kapalı'}  ${d.name}`).join('\n'),
          )
        const door = host.doors.find((d) => fold(d.name).startsWith(fold(words)))
        if (!door) return wrong('Böyle bir kapı yok: ' + words)
        door.toggle()
        this.say(door.name + (door.open() ? ' açılıyor.' : ' kapanıyor.'), TINT.green)
      },
      fan: () => {
        const mode = MODES.find(([m]) => words && m.startsWith(fold(words)))
        if (mode) machine.mode = mode[0]
        else if (words) return wrong('Bildiklerim: sessiz, dengeli, tam')
        this.say(`Fanlar ${machine.mode}, ${Math.round(machine.rpm)} d/d`, TINT.green)
      },
      isik: () => {
        const want = fold(words),
          hue = HUES[want]
        if (hue !== undefined) machine.light = { mode: 'düz', hue }
        else if (want === 'gokkusagi') machine.light = { ...machine.light, mode: 'gökkuşağı' }
        else if (want === 'kapali') machine.light = { ...machine.light, mode: 'kapalı' }
        else return wrong('Örnek: ışık mavi')
        this.say('Kasa ışığı: ' + words, TINT.green)
      },
      hesap: () => {
        const v = reckon(words)
        if (v === undefined) wrong('Bunu hesaplayamadım.')
        else this.say(figure(v), TINT.green)
      },
      tarih: () => this.say(host.now().toLocaleString('tr', { dateStyle: 'full', timeStyle: 'short' })),
      bilgi: () =>
        this.say(
          [
            '    /\\          Xunar OS 1.0',
            '   /  \\  /\\     İşlemci   Zirve 9, 16 çekirdek, %' + Math.round(machine.load * 100),
            '  /    \\/  \\    Sıcaklık  ' + Math.round(machine.heat) + ' °C',
            ' /      \\   \\   Fanlar    ' + Math.round(machine.rpm) + ' d/d, ' + machine.mode,
            '/________\\___\\  Dosya     ' + disk.files.length,
          ].join('\n'),
          TINT.blue,
        ),
      zorla: () => {
        machine.torture = 25
        this.say('İşlemci 25 saniye tam yükte. Fanları dinle.', TINT.green)
      },
      temizle: () => (this.lines = []),
      yeniden: () => machine.stop(true),
      kapat: () => machine.stop(),
    }
    const same: Record<string, string> = {
        ls: 'dosyalar',
        dir: 'dosyalar',
        cat: 'oku',
        rm: 'sil',
        clear: 'temizle',
        cls: 'temizle',
        help: 'yardim',
        date: 'tarih',
        saat: 'tarih',
        reboot: 'yeniden',
        kapali: 'kapat',
      },
      key = fold(name),
      found = Object.hasOwn(commands, key) ? key : Object.hasOwn(same, key) ? same[key] : ''
    if (found) commands[found]()
    else if (name) {
      // A sum needs no name.
      const v = reckon(line)
      if (v === undefined) wrong(`"${name}" diye bir komut yok. Hepsi için: yardım`)
      else this.say(figure(v), TINT.green)
    }
  }
  key({ key, ctrl }: Key) {
    this.blink = 0
    if (ctrl) {
      if (key.toLowerCase() === 'l') this.lines = []
      if (key.toLowerCase() === 'c') this.line = ''
      return
    }
    if (key === 'Enter') {
      const { line } = this
      this.line = ''
      if (line.trim()) this.old.push(line)
      this.back = 0
      this.run(line)
    } else if (key === 'Backspace') this.line = this.line.slice(0, -1)
    else if (key === 'ArrowUp' || key === 'ArrowDown') {
      this.back = Math.max(0, Math.min(this.old.length, this.back + (key === 'ArrowUp' ? 1 : -1)))
      this.line = this.back ? this.old[this.old.length - this.back] : ''
    } else if ([...key].length === 1 && this.line.length < 400) this.line += key
  }
  wheel(way: number) {
    this.first = Math.max(0, Math.min(this.lines.length, this.first - way * 3))
  }
  tick(dt: number) {
    const before = this.blink % 1 < 0.5
    this.blink += dt
    return this.blink % 1 < 0.5 !== before
  }
  draw(pen: Pen, box: Box) {
    const [x, y, w, h] = box,
      size = 14.5,
      row = 20
    pen.fill(box, '#0a100e')
    pen.font(size, { mono: true })
    const letter = pen.g.measureText('0').width || 9,
      many = Math.max(8, Math.floor((w - 2 * PADDING) / letter)),
      cursor = this.blink % 1 < 0.5 ? '▌' : ' ',
      all = [...this.lines, { text: 'ev@zirve ~ $ ' + this.line + cursor, tint: TINT.ink }].flatMap(
        ({ text, tint }) =>
          rows(text, many).map(({ from, to }) => ({ text: text.slice(from, to), tint })),
      ),
      tall = Math.floor((h - 2 * PADDING) / row),
      end = all.length - Math.round(Math.min(this.first, Math.max(0, all.length - tall)))
    all
      .slice(Math.max(0, end - tall), end)
      .forEach(({ text, tint }, k) =>
        pen.text(text, x + PADDING, y + PADDING + (k + 0.5) * row, { size, tint, mono: true }),
      )
  }
}

class Calculator implements App {
  title = 'Hesap makinesi'
  line = ''
  before = '' // what was worked out last
  key({ key, ctrl }: Key) {
    if (ctrl) return
    if (key === 'Enter' || key === '=') {
      const v = reckon(this.line)
      if (v === undefined) return
      this.before = this.line + ' ='
      this.line = figure(v).replace('-', '−')
    } else if (key === 'Backspace') this.line = this.line.slice(0, -1)
    else if (key === 'Delete' || key === 'C') this.line = this.before = ''
    else if (/^[\d,.()+\-*/%×÷−]$/.test(key) && this.line.length < 60)
      this.line += ({ '*': '×', '/': '÷', '-': '−', '.': ',' } as Record<string, string>)[key] ?? key
  }
  draw(pen: Pen, box: Box) {
    const [x, y, w, h] = box,
      head = Math.min(110, h * 0.3)
    pen.fill(box, TINT.pane)
    pen.fill([x, y, w, head], TINT.sheet)
    pen.text(this.before, x + w - 16, y + head * 0.28, {
      size: 15,
      tint: TINT.dim,
      align: 'right',
      wide: w - 32,
    })
    // The end of a long line matters most.
    const size = Math.max(18, Math.min(34, (w - 32) / (Math.max(1, this.line.length) * 0.6)))
    pen.text(this.line.slice(-34) || '0', x + w - 16, y + head * 0.68, {
      size,
      bold: true,
      align: 'right',
    })
    const keys = [
        'C',
        '(',
        ')',
        '÷',
        '7',
        '8',
        '9',
        '×',
        '4',
        '5',
        '6',
        '−',
        '1',
        '2',
        '3',
        '+',
        '0',
        ',',
        '%',
        '=',
      ],
      [a, b] = [(w - 12) / 4, (h - head - 12) / 5]
    keys.forEach((k, n) =>
      pen.button(
        [x + 6 + (n % 4) * a + 3, y + head + 6 + Math.floor(n / 4) * b + 3, a - 6, b - 6],
        k,
        () => this.key({ key: k }),
        { size: 19, on: k === '=', ground: n % 4 === 3 || n < 4 ? '#ffffff24' : '#ffffff12' },
      ),
    )
  }
}

// A curve of the last minute, 0 to 1 from the lower edge up.
export function curve(pen: Pen, [x, y, w, h]: Box, all: number[], tint: string, most = 120) {
  pen.fill([x, y, w, h], TINT.sheet, 8)
  for (const k of [0.25, 0.5, 0.75]) pen.fill([x, y + h * k, w, 1], '#ffffff12')
  if (all.length < 2) return
  const points = all.map(
      (v, k) =>
        [
          x + w - ((all.length - 1 - k) * w) / (most - 1),
          y + h - 3 - Math.max(0, Math.min(1, v)) * (h - 8),
        ] as const,
    ),
    { g } = pen
  g.beginPath()
  g.moveTo(points[0][0], y + h)
  for (const p of points) g.lineTo(...p)
  g.lineTo(x + w, y + h)
  g.fillStyle = tint + '33'
  g.fill()
  pen.line(points, tint, 2)
}
export const warmth = (degrees: number) => (degrees - 20) / 75
export const colour = ({ mode, hue }: Glow) =>
  mode === 'düz' ? `hsl(${Math.round(hue * 360)} 90% 62%)` : '#8a9a92'
class Gauges implements App {
  title = 'Sistem'
  desk: Desktop
  private wait = 0
  constructor(desk: Desktop) {
    this.desk = desk
  }
  tick(dt: number) {
    this.wait -= dt
    if (this.wait > 0) return false
    this.wait = 0.5
    return true
  }
  draw(pen: Pen, box: Box) {
    const [x, y, w, h] = box,
      { machine } = this.desk.host,
      { past } = this.desk,
      half = (w - 36) / 2,
      high = Math.max(64, h - 262)
    pen.fill(box, TINT.pane)
    ;(
      [
        ['İşlemci', '%' + Math.round(machine.load * 100), past.map((p) => p.load), TINT.blue],
        ['Sıcaklık', Math.round(machine.heat) + ' °C', past.map((p) => warmth(p.heat)), TINT.gold],
      ] as const
    ).forEach(([name, now, all, tint], k) => {
      const left = x + 12 + k * (half + 12)
      pen.text(name, left, y + 20, { size: 13, tint: TINT.dim })
      pen.text(now, left + half, y + 20, { size: 17, bold: true, align: 'right', tint })
      curve(pen, [left, y + 36, half, high - 24], all, tint)
    })
    const row = (k: number) => y + high + 24 + k * 44,
      label = (k: number, name: string, now: string) => {
        pen.text(name, x + 14, row(k) + 8, { size: 13.5, bold: true })
        pen.text(now, x + 14, row(k) + 25, { size: 12, tint: TINT.dim })
      },
      left = x + 132,
      wide = w - 144
    label(0, 'Fanlar', `${Math.round(machine.rpm)} d/d`)
    MODES.forEach(([mode, name], k) =>
      pen.button([left + (k * wide) / 3, row(0), wide / 3 - 6, 34], name, () => (machine.mode = mode), {
        on: machine.mode === mode,
      }),
    )
    label(1, 'Kasa ışığı', machine.light.mode)
    ;(
      [
        ['gökkuşağı', 'Gökkuşağı'],
        ['düz', 'Tek renk'],
        ['kapalı', 'Kapalı'],
      ] as const
    ).forEach(([mode, name], k) =>
      pen.button(
        [left + (k * wide) / 3, row(1), wide / 3 - 6, 34],
        name,
        () => (machine.light = { ...machine.light, mode }),
        { on: machine.light.mode === mode },
      ),
    )
    label(2, 'Renk', '')
    const hues = Object.values(HUES)
    hues.forEach((hue, k) => {
      const each = wide / hues.length,
        place: Box = [left + k * each, row(2), each - 6, 34],
        on = machine.light.mode === 'düz' && machine.light.hue === hue
      pen.spot(place, {
        click: () => (machine.light = { mode: 'düz', hue }),
        cursor: 'pointer',
      })
      pen.fill(place, `hsl(${hue * 360} 85% 58%)`, 8)
      if (on) pen.edge(place, '#fff', 8, 3)
    })
    label(3, 'Zorlama', machine.torture ? Math.ceil(machine.torture) + ' sn kaldı' : 'tam yük')
    pen.button(
      [left, row(3), wide / 2 - 6, 34],
      machine.torture ? 'Bırak' : 'İşlemciyi zorla',
      () => (machine.torture = machine.torture ? 0 : 25),
      { on: machine.torture > 0 },
    )
    pen.button([left + wide / 2, row(3), wide / 2 - 6, 34], 'Kapat', () => machine.stop(), {
      sign: 'kapat',
    })
  }
}

// The doors of the house, from the chair.
class House implements App {
  title = 'Ev'
  desk: Desktop
  private was = ''
  constructor(desk: Desktop) {
    this.desk = desk
  }
  // Somebody else, or the dog, may have opened one.
  tick() {
    const now = this.desk.host.doors.map((d) => +d.open()).join(''),
      changed = now !== this.was
    this.was = now
    return changed
  }
  draw(pen: Pen, box: Box) {
    const [x, y, w, h] = box,
      { doors } = this.desk.host,
      many = w > 620 ? 3 : 2,
      high = Math.min(58, (h - 46) / Math.ceil(doors.length / many)),
      each = (w - 20) / many,
      open = doors.filter((d) => d.open()).length
    pen.fill(box, TINT.pane)
    pen.text(open ? `${open} kapı açık` : 'Bütün kapılar kapalı', x + 14, y + 20, {
      size: 13.5,
      tint: open ? TINT.gold : TINT.dim,
    })
    doors.forEach((door, k) => {
      const place: Box = [
          x + 10 + (k % many) * each + 3,
          y + 36 + Math.floor(k / many) * high + 3,
          each - 6,
          high - 6,
        ],
        on = door.open(),
        [a, b, c, d] = place,
        over = pen.spot(place, { click: door.toggle, cursor: 'pointer' })
      pen.fill(place, on ? '#f4d49e33' : TINT.lift, 9)
      if (over) pen.fill(place, TINT.lift, 9)
      pen.fill([a + 12, b + d / 2 - 5, 10, 10], on ? TINT.gold : TINT.faint, 5)
      pen.text(door.name, a + 32, b + d / 2, { size: 13.5, wide: c - 88 })
      pen.text(on ? 'açık' : 'kapalı', a + c - 10, b + d / 2, {
        size: 12,
        tint: on ? TINT.gold : TINT.dim,
        align: 'right',
      })
    })
  }
}

export const tools: Program[] = [
  {
    id: 'dosya',
    name: 'Dosyalar',
    sign: 'dosya',
    tints: ['#e7b55c', '#b97a28'],
    size: [620, 430],
    make: (desk) => new Files(desk),
  },
  {
    id: 'not',
    name: 'Not Defteri',
    sign: 'not',
    tints: ['#63b2df', '#2b6f9f'],
    size: [640, 470],
    make: (desk, file) => new Notes(desk, file),
  },
  {
    id: 'ucbirim',
    name: 'Uçbirim',
    sign: 'ucbirim',
    tints: ['#4a5a53', '#1d2723'],
    size: [760, 460],
    make: (desk) => new Terminal(desk),
  },
  {
    id: 'sistem',
    name: 'Sistem',
    sign: 'sistem',
    tints: ['#8f7be8', '#5340ad'],
    size: [620, 480],
    make: (desk) => new Gauges(desk),
  },
  {
    id: 'ev',
    name: 'Ev',
    sign: 'ev',
    tints: ['#6cc08a', '#2f7d50'],
    size: [700, 440],
    make: (desk) => new House(desk),
  },
  {
    id: 'hesap',
    name: 'Hesap',
    sign: 'hesap',
    tints: ['#ef8d6a', '#b04d34'],
    size: [310, 460],
    make: () => new Calculator(),
  },
]
