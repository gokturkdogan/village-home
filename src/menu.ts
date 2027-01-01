// The menu behind Esc, over the whole screen: the map, the keys and the settings as pages below a row
// of tabs. The map can take all of the screen.
import type { createAtlas } from './harita.ts'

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

// `walk` goes on with the walk.
export function createMenu(atlas: ReturnType<typeof createAtlas>, walk: (event: Event) => void) {
  const box = $('menu'),
    map = $('mapTab'),
    time = new Intl.DateTimeFormat('tr', { weekday: 'long', hour: '2-digit', minute: '2-digit' }),
    top = tabs('tabs', (tab) => {
      if (tab === map) atlas.show()
    })
  tabs('sorts')
  let full = false,
    // Whether the whole map was opened on the way, or by which button of the menu.
    onWay = false,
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
    $('backText').textContent = whole ? 'Geri' : 'Devam et'
    tell()
    top.turn(tab)
  }
  function open() {
    show(map)
    map.focus({ preventScroll: true })
  }
  // The map alone.
  function unfold(by?: HTMLElement) {
    onWay = box.hidden
    opener = by
    show(map, true)
    $('atlas').focus({ preventScroll: true })
  }
  function close() {
    full = false
    box.hidden = true
  }
  // One step back: from the whole map to the menu, from there to the walk.
  function back(event: Event) {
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
  $('back').onclick = back
  $('closer').onclick = () => atlas.zoom(1.6)
  $('wider').onclick = () => atlas.zoom(1 / 1.6)
  $('centre').onclick = atlas.show
  // Up and down through the tab and all that its page offers.
  function step(way: number) {
    const page = $(top.now.getAttribute('aria-controls')!),
      all = [top.now, ...page.querySelectorAll<HTMLElement>('button, input, a')].filter(
        (e) => e.getClientRects().length,
      )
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
    if (e.code === 'Escape') return back(e)
    // The key that opened the map closes it again and the walk goes on.
    if (e.code === 'KeyM') {
      if (!full) unfold()
      else if (onWay) walk(e)
      else back(e)
      return
    }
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
    unfold,
    close,
    get full() {
      return full
    },
  }
}
