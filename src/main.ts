import './style.css'
import { createWorld } from './scene.ts'
import { controls } from './input.ts'
import { floors, stops, room } from './world.ts'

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
}
async function init() {
  if (!document.fullscreenEnabled) expand.hidden = true
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      expand.hidden = true
    }
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    fail(new Error('Grafik bağlantısı kesildi. Sayfayı yeniden yükle.'))
  })
  const world = await createWorld(canvas, loading),
    walker = world.walker
  if (failed) return
  let dirty = true,
    last = performance.now(),
    playing = false
  const redraw = () => {
    dirty = true
  }
  function menu() {
    input.stop()
    playing = false
    document.body.dataset.state = 'menu'
    $('play').hidden = true
    $('pause').hidden = true
    $('welcome').hidden = false
    $('controls').hidden = false
  }
  function positions() {
    menu()
    const [level, label] = room(walker.x, walker.y, walker.z)
    for (const b of dialog.querySelectorAll<HTMLButtonElement>('#groups button')) {
      if (b.textContent === label && b.dataset.level === String(level))
        b.setAttribute('aria-current', 'location')
      else b.removeAttribute('aria-current')
    }
    if (!dialog.open) dialog.showModal()
  }
  const input = controls(canvas, walker, menu, positions, redraw)
  release = input.stop
  function start(event: MouseEvent) {
    playing = true
    document.body.dataset.state = 'playing'
    $('play').hidden = false
    $('pause').hidden = false
    $('welcome').hidden = true
    $('controls').hidden = true
    $('startText').textContent = 'Devam et'
    const touch =
      (event as PointerEvent).pointerType === 'touch' || matchMedia('(pointer:coarse)').matches
    input.start(!touch)
    redraw()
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
      button.onclick = (e) => {
        dialog.close()
        walker.goto(i)
        start(e)
      }
      group.append(button)
    })
    $('groups').append(group)
  })
  $('loader').hidden = true
  $('actions').hidden = false
  spot.disabled = false
  $('start').onclick = start
  $('pause').onclick = menu
  $('choose').onclick = spot.onclick = positions
  $('close').onclick = () => dialog.close()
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
    const moved = playing && input.update(dt)
    if (moved || dirty || (!stats.hidden && playing)) {
      world.draw()
      dirty = false
      const [f, place] = room(walker.x, walker.y, walker.z)
      const where = floors[f] + ' · ' + place
      if ($('where').textContent !== where) $('where').textContent = where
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
}
init().catch(fail)
