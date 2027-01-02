// The menu behind M, over the whole screen: the map, the places to go to, the keys and the settings
// as pages below a row of tabs. The map can take all of the screen. The first screen opens single pages
// of the settings.
import type { createAtlas } from './harita.ts'
import { stops } from './world.ts'

const $ = (id: string) => document.getElementById(id)!

// A row of tabs: the chosen one shows its page and hides those of the others.
function tabs(row: string, turned?: (tab: HTMLElement) => void) {
  const all = [...$(row).querySelectorAll<HTMLElement>('[role=tab]')]
  const set = {
    all,
    now: all[0],
    turn(tab: HTMLElement) {
      set.now = tab
      for (const t of all) {
        t.setAttribute('aria-selected', String(t === tab))
        $(t.getAttribute('aria-controls')!).hidden = t !== tab
      }
      turned?.(tab)
    },
  }
  for (const t of all) t.onclick = () => set.turn(t)
  set.turn(all[0])
  return set
}

// `walk` goes on with the walk, `go` does so at one of the stops.
export function createMenu(
  atlas: ReturnType<typeof createAtlas>,
  walk: (event: Event) => void,
  go: (event: Event, stop: number) => void,
) {
  const box = $('menu'),
    map = $('mapTab'),
    time = new Intl.DateTimeFormat('tr', { weekday: 'long', hour: '2-digit', minute: '2-digit' }),
    top = tabs('tabs', (tab) => {
      if (tab === map) atlas.show()
    })
  const sorts = tabs('sorts'),
    leave = $('back')
  let full = false,
    // Whether one page of the settings lies over the first screen.
    alone = false,
    // The button that opened the whole map or that page.
    opener: HTMLElement | undefined
  function tell() {
    const text = time.format(new Date())
    if (!box.hidden && $('clock').textContent !== text) $('clock').textContent = text
  }
  setInterval(tell, 1000)
  function show(tab: HTMLElement, whole = false) {
    full = whole
    box.hidden = false
    box.toggleAttribute('data-full', whole)
    const within = whole || alone
    $('backText').textContent = within ? 'Geri' : 'Devam et'
    $('backKey').textContent = within ? 'Esc' : 'M'
    tell()
    top.turn(tab)
  }
  function open() {
    show(map)
    map.focus({ preventScroll: true })
  }
  // The map alone.
  function unfold(by: HTMLElement) {
    opener = by
    show(map, true)
    $('atlas').focus({ preventScroll: true })
  }
  function close() {
    full = false
    box.hidden = true
  }
  // The pages of these tabs alone, in the middle of the first screen. They are those of the menu, so
  // what is set here holds there as well.
  function lay(by: HTMLElement, ...chosen: string[]) {
    opener = by
    alone = true
    box.dataset.alone = ''
    $('first').hidden = true
    $('menuTitle').textContent = by.textContent
    show($('tuneTab'))
    for (const t of sorts.all) $(t.getAttribute('aria-controls')!).hidden = !chosen.includes(t.id)
    $('tunePage').scrollTop = 0
    leave.focus({ preventScroll: true })
  }
  function lift() {
    alone = false
    delete box.dataset.alone
    box.hidden = true
    $('first').hidden = false
    $('menuTitle').textContent = 'Dağ Evi'
    sorts.turn(sorts.now)
    opener?.focus({ preventScroll: true })
  }
  $('tuneOpen').onclick = () => lay($('tuneOpen'), 'viewTab', 'soundTab')
  $('aboutOpen').onclick = () => lay($('aboutOpen'), 'aboutTab')
  $('creditOpen').onclick = () => lay($('creditOpen'), 'creditTab')
  // One step back: from the whole map to the menu, from there to the walk.
  function back(event: Event) {
    if (alone) return lift()
    if (!full) return walk(event)
    show(map)
    ;(opener ?? map).focus({ preventScroll: true })
  }
  // The tab chosen already opens what it stands for, like the picture below it.
  map.onclick = () => {
    if (top.now === map) unfold(map)
    else top.turn(map)
  }
  $('unfold').onclick = () => unfold($('unfold'))
  $('open').onclick = () => unfold($('open'))
  for (const trip of $('tripPage').querySelectorAll<HTMLElement>('[data-stop]')) {
    const stop = stops.findIndex(([name]) => name === trip.dataset.stop)
    trip.onclick = (e) => go(e, stop)
  }
  leave.onclick = back
  $('closer').onclick = () => atlas.zoom(1.6)
  $('wider').onclick = () => atlas.zoom(1 / 1.6)
  $('centre').onclick = atlas.show
  // Up and down through the tab and all that its page offers. A page alone has the way back instead.
  function step(way: number) {
    const page = $(top.now.getAttribute('aria-controls')!),
      offers = page.querySelectorAll<HTMLElement>('button, input, a'),
      all = (alone ? [...offers, leave] : [top.now, ...offers]).filter((e) => e.getClientRects().length)
    all[all.indexOf(document.activeElement as HTMLElement) + way]?.focus()
  }
  window.addEventListener('keydown', (e) => {
    // A key that the walk has answered already does not count twice.
    if (box.hidden || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
    if (full && atlas.press(e)) return e.preventDefault()
    if (!full && /^Arrow(Up|Down)$/.test(e.code)) {
      e.preventDefault()
      return step(e.code === 'ArrowUp' ? -1 : 1)
    }
    if (e.repeat) return
    // Esc only steps back to what lies below. It neither opens nor closes the menu.
    if (e.code === 'Escape') return full || alone ? back(e) : undefined
    if (alone) return
    // The key that opened the menu closes it again from anywhere, and the walk goes on.
    if (e.code === 'KeyM') return walk(e)
    // A slider needs the arrows itself.
    const way =
      e.code === 'KeyQ' || (e.code === 'ArrowLeft' && !(e.target instanceof HTMLInputElement))
        ? -1
        : e.code === 'KeyE' || (e.code === 'ArrowRight' && !(e.target instanceof HTMLInputElement))
          ? 1
          : 0
    const next = way && !full ? top.all[top.all.indexOf(top.now) + way] : undefined
    if (!next) return
    top.turn(next)
    next.focus({ preventScroll: true })
  })
  return {
    open,
    close,
    get full() {
      return full
    },
  }
}
