import './style.css'
import { createWorld } from './scene.ts'
import { controls, tap } from './input.ts'
import { install, renew } from './cevrimdisi.ts'
import { floors, stops, home, storey, Place } from './world.ts'

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>('world'),
  dialog = $<HTMLDialogElement>('locations')
const spot = $<HTMLButtonElement>('spot')
const expand = $('expand')
let failed = false,
  release = () => {}
function loading(value: number) {
  if (failed) return
  $('bar').style.width = value + '%'
  $('status').textContent = value < 86 ? 'Ev yükleniyor · %' + value : 'Sahne hazırlanıyor…'
}
function fail(e: unknown) {
  console.error(e)
  if (failed) return
  failed = true
  release()
  spot.disabled = true
  document.body.dataset.state = 'loading'
  for (const open of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) open.close()
  $('play').hidden = true
  $('welcome').hidden = false
  $('actions').hidden = true
  $('loader').hidden = false
  $('status').textContent = e instanceof Error ? e.message : 'Model açılamadı.'
  $('retry').hidden = false
  $('retry').onclick = () => location.reload()
  $('retry').focus()
}
async function init() {
  // An app on the iPhone or iPad home screen already fills the screen.
  if (!document.fullscreenEnabled || ('standalone' in navigator && navigator.standalone))
    expand.hidden = true
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      expand.hidden = true
    }
  }
  document.addEventListener('fullscreenchange', () =>
    expand.setAttribute('aria-pressed', String(!!document.fullscreenElement)),
  )
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    fail(new Error('Grafik bağlantısı kesildi. Sayfayı yeniden yükle.'))
  })
  const world = await createWorld(canvas, loading),
    walker = world.walker,
    gates = world.gates
  if (failed) return
  let dirty = true,
    last = performance.now(),
    playing = false
  const redraw = () => {
    dirty = true
  }
  const here = new Place(walker)
  let shown: typeof here.at | null = null
  function label() {
    if (shown === here.at) return
    shown = here.at
    const level = storey(shown)
    $('floor').textContent = level
    $('room').textContent = shown[1]
    spot.setAttribute('aria-label', 'Konum seç. Buradasın: ' + level + shown[1])
  }
  function menu() {
    input.stop()
    const paused = playing
    playing = false
    here.settle()
    label()
    document.body.dataset.state = 'menu'
    $('play').hidden = true
    $('pause').hidden = true
    $('welcome').hidden = false
    $('controls').hidden = false
    if (paused) $('start').focus({ preventScroll: true })
  }
  function positions() {
    menu()
    const [level, name] = here.at
    const list = [...dialog.querySelectorAll<HTMLButtonElement>('#groups button')]
    const current = list.find((b) => b.textContent === name && b.dataset.level === String(level))
    for (const b of list) b.removeAttribute('aria-current')
    current?.setAttribute('aria-current', 'location')
    $('here').textContent = 'Buradasın: ' + storey(here.at) + name
    if (!dialog.open) dialog.showModal()
    ;(current ?? list[0]).focus()
  }
  // The gate within reach. Its button is also the touch control, E does the same.
  const action = $<HTMLButtonElement>('act')
  let offer = ''
  function reach() {
    const gate = gates.near(walker),
      text = gate ? gate.object + (gate.goal ? ' kapat' : ' aç') : ''
    if (text === offer) return
    offer = text
    action.hidden = !text
    // Keep the last words while hidden, so screen readers never meet an empty button.
    if (text) $('actText').textContent = text
  }
  function act() {
    gates.near(walker)?.toggle(walker)
    reach()
  }
  const input = controls(canvas, walker, menu, positions, redraw, act)
  release = input.stop
  // Play has no pinch, so a zoomed menu would leave the pause button off screen.
  function unzoom() {
    if ((window.visualViewport?.scale ?? 1) <= 1.01) return
    const meta = document.querySelector<HTMLMetaElement>('meta[name=viewport]')!,
      content = meta.content
    meta.content = content + ',maximum-scale=1'
    setTimeout(() => (meta.content = content), 300)
  }
  function start(event: MouseEvent) {
    unzoom()
    playing = true
    document.body.dataset.state = 'playing'
    $('play').hidden = false
    $('pause').hidden = false
    $('welcome').hidden = true
    $('controls').hidden = true
    $('startText').textContent = 'Devam et'
    // The device that pressed the button decides. Some clicks do not name one.
    const kind = (event as PointerEvent).pointerType
    input.start(kind ? kind === 'mouse' : !matchMedia('(pointer:coarse)').matches)
    redraw()
  }
  function jump(event: MouseEvent, place: () => void) {
    dialog.close()
    place()
    here.settle()
    label()
    start(event)
  }
  floors.forEach((level, k) => {
    const group = document.createElement('section'),
      title = document.createElement('h3')
    title.textContent = level
    group.append(title)
    stops.forEach(([label, f], i) => {
      if (k !== f) return
      const button = document.createElement('button')
      button.textContent = label
      button.dataset.level = String(k)
      button.onclick = (e) => jump(e, () => walker.goto(i))
      group.append(button)
    })
    $('groups').append(group)
  })
  $('loader').hidden = true
  $('actions').hidden = false
  spot.disabled = false
  $('start').onclick = start
  tap($<HTMLButtonElement>('pause'), menu)
  tap(spot, positions)
  tap(action, act)
  $('choose').onclick = positions
  $('close').onclick = () => dialog.close()
  $('home').onclick = (e) => jump(e, () => walker.spawn(...home))
  const settings = $<HTMLDialogElement>('settings'),
    sense = $<HTMLInputElement>('sense'),
    sway = $<HTMLInputElement>('sway')
  $('tune').onclick = () => settings.showModal()
  $('settingsClose').onclick = () => settings.close()
  sense.oninput = () => {
    input.options.sense = sense.valueAsNumber
    const text = sense.valueAsNumber.toFixed(1).replace('.', ',') + '×'
    $('senseValue').textContent = text
    sense.setAttribute('aria-valuetext', text)
  }
  sway.onchange = () => (input.options.sway = sway.checked)
  // Some browsers restore form values on reload, but settings start fresh.
  sense.value = '1'
  sense.dispatchEvent(new Event('input'))
  sway.checked = input.options.sway
  menu()
  window.addEventListener('resize', () => {
    world.resize()
    redraw()
  })
  const stats = $('stats')
  stats.hidden = !new URLSearchParams(location.search).has('stats')
  let since = last,
    count = 0
  function frame(now: number) {
    if (failed) return
    const dt = Math.min(0.08, (now - last) / 1000)
    last = now
    let moved = playing && input.update(dt)
    if (playing) {
      moved = gates.update(dt, walker) || moved
      here.update(dt)
      reach()
    }
    label()
    if (moved || dirty || (!stats.hidden && playing)) {
      world.draw()
      dirty = false
      if (!stats.hidden) {
        count++
        if (now - since >= 700) {
          stats.textContent =
            Math.round((count * 1000) / (now - since)) +
            ' FPS · ' +
            world.renderer.info.render.calls +
            ' çizim'
          count = 0
          since = now
        }
      }
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  install().catch(console.warn)
}
renew().then(init).catch(fail)
