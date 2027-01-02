// What the computer in the study shows besides its desktop: the gauges on the left screen, clock,
// calendar and chores on the right one, and both small screens in the case.
import type { Machine } from './bilgisayar.ts'
import { TINT, type Box, type Pen } from './masaustu-cizim.ts'
import { cover, time, type Desktop } from './masaustu.ts'
import { colour, curve, warmth } from './masaustu-uygulama.ts'

// The size both outer screens are drawn in.
export const SIDE = [960, 540] as const
const CARD = '#16201cd9',
  percent = (v: number) => '%' + Math.round(v * 100),
  degrees = (v: number) => Math.round(v) + ' °C'
// Each core has its own share of the load.
const core = ({ load, clock }: Machine, k: number) =>
  Math.max(
    0.02,
    Math.min(
      1,
      load * (0.75 + 0.5 * Math.sin(clock * (0.7 + 0.13 * k) + k * 2.4) ** 2) + 0.01 * (k % 3),
    ),
  )
// A part of a ring, `k` of the way round from the lower left.
function dial(pen: Pen, [x, y]: readonly [number, number], r: number, k: number, tint: string) {
  const { g } = pen,
    from = 0.75 * Math.PI
  g.lineCap = 'round'
  g.lineWidth = r * 0.16
  for (const [to, ink] of [
    [1, '#ffffff1f'],
    [Math.max(0.01, Math.min(1, k)), tint],
  ] as const) {
    g.strokeStyle = ink
    g.beginPath()
    g.arc(x, y, r, from, from + 1.5 * Math.PI * to)
    g.stroke()
  }
}

export function gauges(pen: Pen, { host, past }: Desktop) {
  const [wide, high] = SIDE,
    { machine, disk, doors } = host,
    open = doors.filter((d) => d.open()).length
  pen.fill([0, 0, wide, high], '#0d1411')
  pen.text('Sistem', 24, 34, { size: 24, bold: true })
  pen.text('Zirve 9  ·  Yayla 48  ·  64 GB', wide - 24, 34, {
    size: 15,
    tint: TINT.dim,
    align: 'right',
  })
  const half = (wide - 60) / 2
  ;(
    [
      ['İşlemci', percent(machine.load), past.map((p) => p.load), TINT.blue],
      ['Sıcaklık', degrees(machine.heat), past.map((p) => warmth(p.heat)), TINT.gold],
    ] as const
  ).forEach(([name, now, all, tint], k) => {
    const x = 24 + k * (half + 12)
    pen.fill([x, 64, half, 204], CARD, 12)
    pen.text(name, x + 16, 88, { size: 16, tint: TINT.dim })
    pen.text(now, x + half - 16, 88, { size: 24, bold: true, tint, align: 'right' })
    curve(pen, [x + 12, 110, half - 24, 146], all, tint)
  })
  // The cores.
  pen.fill([24, 280, half, 236], CARD, 12)
  pen.text('Çekirdekler', 40, 304, { size: 16, tint: TINT.dim })
  const each = (half - 32) / 16
  for (let k = 0; k < 16; k++) {
    const v = core(machine, k),
      x = 40 + k * each
    pen.fill([x, 326, each - 6, 174], '#ffffff12', 4)
    pen.fill([x, 326 + 174 * (1 - v), each - 6, 174 * v], v > 0.8 ? TINT.red : TINT.green, 4)
  }
  const x = 36 + half
  pen.fill([x, 280, half, 236], CARD, 12)
  dial(pen, [x + 100, 384], 66, machine.rpm / 2000, colour(machine.light))
  pen.text(String(Math.round(machine.rpm)), x + 100, 378, { size: 30, bold: true, align: 'center' })
  pen.text('d/d', x + 100, 404, { size: 14, tint: TINT.dim, align: 'center' })
  pen.text('Fanlar, ' + machine.mode, x + 100, 480, { size: 16, tint: TINT.dim, align: 'center' })
  ;(
    [
      ['Dosya', String(disk.files.length)],
      ['Açık kapı', String(open)],
      ['Kasa ışığı', machine.light.mode],
      ['Açık kalma', Math.floor(machine.up / 60) + ' dk'],
    ] as const
  ).forEach(([name, now], k) => {
    const y = 314 + k * 52
    pen.text(name, x + 210, y, { size: 16, tint: TINT.dim })
    pen.text(now, x + half - 18, y, { size: 18, bold: true, align: 'right' })
    if (k) pen.fill([x + 210, y - 26, half - 228, 1], TINT.line)
  })
}

// Weeks begin on Monday here.
function calendar(pen: Pen, [x, y, w, h]: Box, now: Date) {
  pen.fill([x, y, w, h], CARD, 14)
  const first = new Date(now.getFullYear(), now.getMonth(), 1),
    days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
    skip = (first.getDay() + 6) % 7,
    each = (w - 28) / 7,
    row = (h - 92) / Math.ceil((skip + days) / 7),
    middle = (k: number) => x + 14 + ((k % 7) + 0.5) * each
  pen.text(now.toLocaleDateString('tr', { month: 'long', year: 'numeric' }), x + 20, y + 28, {
    size: 20,
    bold: true,
  })
  ;['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].forEach((day, k) =>
    pen.text(day, middle(k), y + 62, { size: 14, tint: TINT.dim, align: 'center' }),
  )
  for (let day = 1; day <= days; day++) {
    const k = skip + day - 1,
      at = y + 80 + (Math.floor(k / 7) + 0.5) * row,
      today = day === now.getDate()
    if (today) pen.fill([middle(k) - 17, at - 17, 34, 34], TINT.gold, 17)
    pen.text(String(day), middle(k), at, {
      size: 17,
      bold: today,
      align: 'center',
      tint: today ? '#1b2320' : k % 7 > 4 ? TINT.dim : TINT.ink,
    })
  }
}
export const CHORES = 'Yapılacaklar.txt'
export function wall(pen: Pen, { host }: Desktop) {
  const [wide, high] = SIDE,
    now = host.now(),
    picture = host.ground?.()
  pen.fill([0, 0, wide, high], '#22302a')
  if (picture?.width) cover(pen.g, picture, [0, 0, wide, high])
  const shade = pen.g.createLinearGradient(0, 0, 0, high)
  shade.addColorStop(0, '#0d171399')
  shade.addColorStop(1, '#0d17134d')
  pen.fill([0, 0, wide, high], shade)
  pen.text(time(now), 40, 96, { size: 104, bold: true })
  pen.text(now.toLocaleDateString('tr', { weekday: 'long', day: 'numeric', month: 'long' }), 46, 174, {
    size: 26,
  })
  calendar(pen, [wide - 384, 24, 360, 330], now)
  // The note of that name, as it is on the disk right now.
  const text = host.disk.find(CHORES)?.text
  if (!text) return
  const lines = text.split('\n').filter((line) => line.trim())
  pen.fill([24, 226, 528, 290], CARD, 14)
  pen.text('Yapılacaklar', 44, 254, { size: 20, bold: true })
  lines.slice(0, 7).forEach((line, k) => {
    const y = 290 + k * 32,
      [, mark, words] = /^\s*\[(.?)\]\s*(.*)$/.exec(line) ?? [],
      done = !!mark?.trim()
    if (mark !== undefined) {
      pen.edge([46, y - 9, 18, 18], done ? TINT.green : TINT.dim, 5, 2)
      if (done)
        pen.line(
          [
            [50, y],
            [54, y + 4],
            [60, y - 5],
          ],
          TINT.green,
          2.4,
        )
    }
    pen.text(words ?? line, mark === undefined ? 46 : 76, y, {
      size: 17,
      tint: done ? TINT.dim : TINT.ink,
      wide: mark === undefined ? 488 : 458,
    })
  })
}

// On the cover of the power supply, 28 by 7.4 cm.
export const STRIP = [560, 148] as const
export function strip(pen: Pen, machine: Machine) {
  const [wide, high] = STRIP
  pen.fill([0, 0, wide, high], '#05070b')
  ;(
    [
      ['CPU', percent(machine.load), machine.load, TINT.blue],
      ['ISI', Math.round(machine.heat) + '°', warmth(machine.heat), TINT.gold],
      ['FAN', String(Math.round(machine.rpm)), machine.rpm / 2000, TINT.green],
    ] as const
  ).forEach(([name, now, k, tint], n) => {
    const x = 20 + (n * (wide - 20)) / 3,
      w = (wide - 20) / 3 - 20
    pen.text(name, x, 30, { size: 24, bold: true, tint: TINT.dim })
    pen.text(now, x, 74, { size: 50, bold: true })
    pen.fill([x, 116, w, 12], '#ffffff26', 6)
    pen.fill([x, 116, Math.max(12, w * Math.min(1, k)), 12], tint, 6)
  })
}
// On the processor.
export const ROUND = [160, 160] as const
export function round(pen: Pen, machine: Machine) {
  const hot = machine.heat > 75
  pen.fill([0, 0, ...ROUND], '#05070b')
  dial(pen, [80, 80], 62, warmth(machine.heat), hot ? TINT.red : colour(machine.light))
  pen.text(Math.round(machine.heat) + '°', 82, 78, { size: 46, bold: true, align: 'center' })
  pen.text('CPU', 80, 118, { size: 17, bold: true, tint: TINT.dim, align: 'center' })
}
