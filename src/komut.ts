// What one tells the dog: a wheel of orders around the middle of the screen, and a whistle that calls
// it. Whoever looks at the dog and holds E has the wheel, turns to an order with the mouse and lets go.
// A finger opens it with a button and taps. What the dog makes of it src/kopek-akil.ts knows.
import { tap } from './input.ts'
import type { Mind, Order } from './kopek-akil.ts'

const line = (d: string, wide: number) => `<path d="${d}" stroke-width="${wide}"/>`,
  ball = (x: number, y: number, r: number, high = r) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${high}" class="full"/>`,
  solid = (d: string) => `<path d="${d}" class="full"/>`,
  // The chihuahua as it sits, without the leg in front.
  seated =
    line('M12 23.5 17.5 14', 7) +
    line('M10.5 27.7h5.5', 2.6) +
    line('M7.5 25.5c-3.5-.5-4-3-3-5.5', 2) +
    line('M17.5 16l1.5 11.7', 3) +
    ball(20, 9.5, 4) +
    line('M21 10.8l5 .4', 3) +
    solid('M16.3 9 15.8 1.8 21.5 6Z')
// Clockwise from the top. The pictures are 32 units wide.
const ORDERS: { order: Order; text: string; picture: string }[] = [
  {
    order: 'takip',
    text: 'Beni takip et',
    picture:
      solid('M16 15c-4 0-7.5 4.5-7.5 8 0 5 4.5 3 7.5 3s7.5 2 7.5-3c0-3.5-3.5-8-7.5-8Z') +
      ball(12, 8.5, 2.6, 3.8) +
      ball(20, 8.5, 2.6, 3.8) +
      ball(6, 14, 2.3, 3.3) +
      ball(26, 14, 2.3, 3.3),
  },
  { order: 'otur', text: 'Otur', picture: seated },
  {
    order: 'yat',
    text: 'Yat',
    picture:
      line('M9 23h10', 7) +
      line('M18 22l3.5-6', 5) +
      line('M8 25.8h6m5 0h8', 2.6) +
      line('M5.5 23c-2.5-.5-3-2-2.5-4', 2) +
      ball(22.5, 14.5, 4) +
      line('M23.5 15.8l5 .4', 3) +
      solid('M18.8 14 18.3 6.8 24 11Z'),
  },
  {
    order: 'yuva',
    text: 'Yerine git',
    picture: `<path d="M16 3.5 2.5 15l1.8 2L6 15.7V28h20V15.7l1.7 1.3 1.8-2ZM11.5 28v-6a4.5 4.5 0 0 1 9 0v6Z" fill-rule="evenodd" class="full"/>`,
  },
  {
    order: 'göbek',
    text: 'Göbeğini aç',
    picture:
      line('M9 23.5h10', 7) +
      line('M8.5 21 7.5 14l3-2.5M17.5 21l.5-7 3-2.5', 2.8) +
      line('M5.5 24.5c-2 .5-3 1.5-3.5 3', 2) +
      ball(24, 23, 3.9) +
      line('M25 21.8l3.5-3.3', 3) +
      solid('M21.5 25.5 23 31.5 27 26Z'),
  },
  {
    order: 'pati',
    text: 'Pati ver',
    picture: seated + line('M18 17.5l5 2.5 4.5-3.5', 2.8),
  },
]
const PART = (2 * Math.PI) / ORDERS.length,
  // Of half the wheel: the free middle, and how far out the words stand.
  INNER = 0.38,
  WORDS = 0.69
export type Orders = ReturnType<typeof createOrders>

export function createOrders(
  // The dog, once it has come.
  pet: () => { mind: Mind } | undefined,
  {
    redraw,
    whistle,
    toast,
  }: { redraw: () => void; whistle: () => void; toast: (text: string) => void },
) {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T,
    wheel = $('wheel'),
    ring = $('ring'),
    middle = $<HTMLButtonElement>('unsay'),
    offer = $<HTMLButtonElement>('pet'),
    flute = $<HTMLButtonElement>('whistle'),
    finger = matchMedia('(pointer:coarse)')
  let mind: Mind | undefined,
    open = false,
    at = -1,
    // Where the mouse has turned to, in pixels from the middle.
    x = 0,
    y = 0,
    // Seconds the offer stays once one looks elsewhere: a dog is seldom still.
    seen = 0,
    blown = -Infinity
  const sectors = ORDERS.map((_, k) => {
      const sector = document.createElementNS('http://www.w3.org/2000/svg', 'path'),
        point = (r: number, a: number) => `${100 * r * Math.sin(a)} ${-100 * r * Math.cos(a)}`,
        arc = (r: number, a: number, b: number) =>
          `${point(r, a)}A${100 * r} ${100 * r} 0 0 ${+(b > a)} ${point(r, b)}`,
        [from, to] = [(k - 0.5) * PART + 0.015, (k + 0.5) * PART - 0.015]
      sector.setAttribute('d', `M${arc(0.99, from, to)}L${arc(INNER, to - 0.02, from + 0.02)}Z`)
      ring.querySelector('svg')!.append(sector)
      return sector
    }),
    words = ORDERS.map(({ text, picture }, k) => {
      const button = document.createElement('button')
      button.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${picture}</svg><span>${text}</span>`
      button.style.left = 50 + 50 * WORDS * Math.sin(k * PART) + '%'
      button.style.top = 50 - 50 * WORDS * Math.cos(k * PART) + '%'
      // The keyboard. Mouse and finger are heard by the whole wheel.
      button.onclick = (e) => {
        e.stopPropagation()
        pick(k)
      }
      button.onfocus = () => {
        if (button.matches(':focus-visible')) select(k)
      }
      ring.append(button)
      return button
    })
  function select(k: number) {
    at = k
    sectors.forEach((o, n) => o.classList.toggle('on', n === k))
    words.forEach((o, n) => o.classList.toggle('on', n === k))
    middle.textContent = ORDERS[k]?.text ?? 'Vazgeç'
  }
  const sector = (x: number, y: number) =>
    (Math.round(Math.atan2(x, -y) / PART) + ORDERS.length) % ORDERS.length
  // What lies below a point of the screen.
  function point(a: number, b: number) {
    const { left, top, width } = ring.getBoundingClientRect(),
      [dx, dy] = [a - left - width / 2, b - top - width / 2],
      far = (2 * Math.hypot(dx, dy)) / width
    select(far < INNER || far > 1 ? -1 : sector(dx, dy))
  }
  function choose(a: number, b: number) {
    if (!open) return
    point(a, b)
    pick()
  }
  // `held`: for as long as a key is down.
  function show(held: boolean) {
    mind = pet()?.mind
    if (open || !mind) return
    open = mind.heeds = true
    x = y = 0
    wheel.hidden = false
    offer.hidden = true
    select(-1)
    const now = mind.order
    words.forEach((o, k) => o.setAttribute('aria-pressed', String(ORDERS[k].order === now)))
    sectors.forEach((o, k) => o.classList.toggle('now', ORDERS[k].order === now))
    if (!held) words[0].focus({ preventScroll: true })
    redraw()
  }
  function close() {
    if (!open) return
    open = false
    if (mind) mind.heeds = false
    if (wheel.contains(document.activeElement)) $('world').focus({ preventScroll: true })
    wheel.hidden = true
  }
  // Without an order it only closes.
  function pick(k = at) {
    const told = ORDERS[k]
    if (open && told) mind?.obey(told.order)
    close()
    redraw()
  }
  function call() {
    const now = performance.now(),
      here = pet()?.mind
    if (here?.ride.inside || now - blown < 1100) return
    blown = now
    whistle()
    if (here && !here.call()) toast('Köpek seni buradan duymuyor.')
  }
  wheel.onpointermove = (e) => {
    if (open && e.pointerType === 'mouse') point(e.clientX, e.clientY)
  }
  wheel.onclick = (e) => choose(e.clientX, e.clientY)
  // No click comes for a second finger, see tap in src/input.ts.
  wheel.ontouchend = (e) => {
    if (e.cancelable) e.preventDefault()
    const { clientX, clientY } = e.changedTouches[0]
    choose(clientX, clientY)
  }
  middle.onclick = (e) => {
    e.stopPropagation()
    close()
  }
  tap(offer, () => show(false))
  tap(flute, call)
  const display = (o: HTMLElement, on: boolean) => {
    if (o.hidden === on) o.hidden = !on
  }
  return {
    // Whether the dog could be told something now.
    get ready() {
      return seen > 0
    },
    get open() {
      return open
    },
    show,
    close,
    pick,
    call,
    // The mouse while it is locked.
    turn(dx: number, dy: number) {
      x += dx
      y += dy
      const far = Math.hypot(x, y),
        most = 90
      if (far > most) {
        x *= most / far
        y *= most / far
      }
      select(far < 24 ? -1 : sector(x, y))
    },
    // To the next one, for the arrow keys.
    step(way: 1 | -1) {
      select(at < 0 ? (way > 0 ? 0 : ORDERS.length - 1) : (at + way + ORDERS.length) % ORDERS.length)
      const a = at * PART
      ;[x, y] = [60 * Math.sin(a), -60 * Math.cos(a)]
    },
    // `free`: whether one stands on one's feet and looks around.
    update(dt: number, free = true) {
      mind = pet()?.mind
      const looks = free && !!mind?.aimed(finger.matches ? 0.12 : 0)
      seen = looks ? 0.35 : Math.max(0, seen - dt)
      if (mind) mind.watched = looks
      display(offer, seen > 0 && !open)
      display(flute, !!mind?.home && !mind.ride.inside)
    },
  }
}
