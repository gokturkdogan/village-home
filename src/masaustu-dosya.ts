// What the programs of the computer in the study think with: its disk, a calculator and a minefield.
// Nothing here draws or knows the browser.

// A line of a drawing: its colour, how wide it is, and its points one after the other, 0 to 1000 across
// and down the sheet.
export type Stroke = { ink: number; wide: number; path: number[] }
export type File = { name: string; time: number; text?: string; strokes?: Stroke[] }
// Where the files stay when the page is closed.
export type Shelf = { load: () => string | null; save: (all: string) => void }

const WELCOME = `Hoş geldin.

Bu bilgisayar gerçekten çalışır. Pencereleri sürükle,
not al, resim çiz, mayın tarlası oyna.

"Sistem" ile kasanın fanlarını ve ışığını ayarla.
"Ev" ile kapıları ve garaj kepengini buradan aç.
Uçbirim'de "yardım" yaz, neler bildiğini söylesin.

Kaydettiğin dosyalar yalnız bu cihazda durur.`,
  CHORES = `[ ] Odun kır, sobaya yetecek kadar
[ ] Köpeğin suyunu tazele
[x] Serenderin kapısını yağla
[ ] Çay için hava açınca aşağı bahçe
[ ] Sis kalkarsa manzaranın resmi`
export class Disk {
  files: File[] = []
  shelf: Shelf
  // Grows with every change, so a window knows that it must look again.
  version = 0
  constructor(shelf: Shelf, now = Date.now()) {
    this.shelf = shelf
    try {
      const all: unknown = JSON.parse(shelf.load() ?? 'null')
      if (Array.isArray(all)) this.files = all.filter(sound).slice(0, MOST)
      else this.files = first(now)
    } catch {
      this.files = first(now)
    }
  }
  find(name: string) {
    return this.files.find((f) => fold(f.name) === fold(name))
  }
  // A name that no file has yet.
  free(name: string, end: string) {
    for (let k = 1; ; k++) {
      const one = name + (k > 1 ? ' ' + k : '') + end
      if (!this.find(one)) return one
    }
  }
  // Returns whether there was room.
  write(name: string, what: Pick<File, 'text' | 'strokes'>, time = Date.now()) {
    const old = this.find(name)
    if (!old && this.files.length >= MOST) return false
    const before = this.files
    this.files = [{ name: old?.name ?? name, time, ...what }, ...before.filter((f) => f !== old)]
    if (this.keep()) return true
    this.files = before
    return false
  }
  remove(name: string) {
    const old = this.find(name)
    if (!old) return false
    this.files = this.files.filter((f) => f !== old)
    this.keep()
    return true
  }
  private keep() {
    this.version++
    const all = JSON.stringify(this.files)
    if (all.length > ROOM) return false
    try {
      this.shelf.save(all)
    } catch {
      // Without a shelf the files last as long as the page.
    }
    return true
  }
}
const MOST = 60,
  ROOM = 1_500_000
const first = (time: number): File[] => [
  { name: 'Beni oku.txt', time, text: WELCOME },
  { name: 'Yapılacaklar.txt', time, text: CHORES },
]
// What lies on the shelf may be old or damaged.
function sound(f: unknown): f is File {
  if (typeof f !== 'object' || !f) return false
  const { name, time, text, strokes } = f as Record<string, unknown>
  return (
    typeof name === 'string' &&
    typeof time === 'number' &&
    (typeof text === 'string' ||
      (Array.isArray(strokes) &&
        strokes.every(
          (s) =>
            typeof s?.ink === 'number' &&
            typeof s.wide === 'number' &&
            Array.isArray(s.path) &&
            s.path.every(Number.isFinite),
        )))
  )
}
// Small letters without the marks of Turkish, so "isik" finds "Işık".
export const fold = (text: string) =>
  text
    .toLocaleLowerCase('tr')
    .replace(/[ıişğçöüâî]/g, (c) => 'iisgcouai'['ıişğçöüâî'.indexOf(c)])
    .trim()

// Works out a line such as "3 × (4 + 1,5)". Undefined when it makes no sense.
export function reckon(line: string): number | undefined {
  const parts = line
    .replace(/,/g, '.')
    .replace(/[×x]/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .match(/\d+\.?\d*|\.\d+|[-+*/()%]|\S/g)
  if (!parts) return
  let k = 0,
    deep = 0
  const sum = (): number => {
      let v = product()
      while (parts[k] === '+' || parts[k] === '-')
        v = parts[k++] === '+' ? v + product() : v - product()
      return v
    },
    product = (): number => {
      let v = one()
      while (parts[k] === '*' || parts[k] === '/') v = parts[k++] === '*' ? v * one() : v / one()
      return v
    },
    one = (): number => {
      if (++deep > 200) throw new Error('deep')
      const p = parts[k++]
      let v: number
      if (p === '-') v = -one()
      else if (p === '+') v = one()
      else if (p === '(') {
        v = sum()
        // Brackets left open at the end close themselves.
        if (parts[k] === ')') k++
        else if (k < parts.length) throw new Error('bracket')
      } else if (p !== undefined && /^[\d.]/.test(p)) v = Number(p)
      else throw new Error('number')
      while (parts[k] === '%') {
        v /= 100
        k++
      }
      deep--
      return v
    }
  try {
    const v = sum()
    return k === parts.length && Number.isFinite(v) ? v : undefined
  } catch {
    return
  }
}
// As one writes it here: a comma, and no more digits than make sense.
export const figure = (v: number) =>
  Math.abs(v) >= 1e15 || (v && Math.abs(v) < 1e-9)
    ? v.toExponential(6).replace('.', ',')
    : v.toLocaleString('tr', { maximumFractionDigits: 10, useGrouping: false })

// The minefield. The first field opened is never a mine, nor is one beside it.
export class Mines {
  wide: number
  high: number
  count: number
  chance: () => number
  mines = new Set<number>()
  open = new Set<number>()
  flags = new Set<number>()
  state: 'yeni' | 'oyun' | 'kazandı' | 'kaybetti' = 'yeni'
  hit = -1
  constructor(wide: number, high: number, count: number, chance = Math.random) {
    this.wide = wide
    this.high = high
    this.count = count
    this.chance = chance
  }
  around(k: number) {
    const x = k % this.wide,
      y = Math.floor(k / this.wide),
      out: number[] = []
    for (let b = Math.max(0, y - 1); b <= Math.min(this.high - 1, y + 1); b++)
      for (let a = Math.max(0, x - 1); a <= Math.min(this.wide - 1, x + 1); a++)
        if (a !== x || b !== y) out.push(a + b * this.wide)
    return out
  }
  near = (k: number) => this.around(k).filter((n) => this.mines.has(n)).length
  flag(k: number) {
    if (this.open.has(k) || this.state === 'kazandı' || this.state === 'kaybetti') return
    if (!this.flags.delete(k)) this.flags.add(k)
  }
  dig(k: number) {
    if (this.flags.has(k) || this.state === 'kazandı' || this.state === 'kaybetti') return
    if (this.state === 'yeni') {
      const safe = new Set([k, ...this.around(k)]),
        free = Array.from({ length: this.wide * this.high }, (_, n) => n).filter((n) => !safe.has(n))
      while (this.mines.size < this.count && free.length)
        this.mines.add(free.splice(Math.floor(this.chance() * free.length), 1)[0])
      this.state = 'oyun'
    }
    // An open number with all its flags set opens the rest around it.
    const todo = this.open.has(k)
      ? this.around(k).filter((n) => this.flags.has(n)).length === this.near(k)
        ? this.around(k).filter((n) => !this.flags.has(n))
        : []
      : [k]
    while (todo.length) {
      const n = todo.pop()!
      if (this.open.has(n) || this.flags.has(n)) continue
      if (this.mines.has(n)) {
        this.state = 'kaybetti'
        this.hit = n
        return
      }
      this.open.add(n)
      if (!this.near(n)) todo.push(...this.around(n))
    }
    if (this.open.size === this.wide * this.high - this.mines.size) this.state = 'kazandı'
  }
}
