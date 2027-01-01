import './style.css'
import { createWorld } from './scene.ts'
import { controls, tap } from './input.ts'
import { install, renew } from './cevrimdisi.ts'
import { createSound } from './ses.ts'
import { createAtlas, createMap } from './harita.ts'
import { news, where } from './cagir.ts'
import f44 from './cagir-f44.jpg'
import isuzu from './cagir-isuzu.jpg'
import l200 from './cagir-l200.jpg'
import raptor from './cagir-raptor.jpg'
import { floors, stops, home, storey, Place } from './world.ts'

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>('world'),
  dialog = $<HTMLDialogElement>('locations'),
  fleet = $<HTMLDialogElement>('cars'),
  // The cars in the menu that calls them. Drawn by npm run simge.
  pictures = { f44, isuzu, l200, raptor }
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
    gates = world.gates,
    ride = world.ride,
    sound = createSound(world),
    map = createMap($<HTMLCanvasElement>('map'), walker, ride)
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
    spot.setAttribute('aria-label', 'Harita ve konumlar. Buradasın: ' + level + shown[1])
  }
  function menu() {
    input.stop()
    sound.rest()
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
  let resume = false
  function positions() {
    resume = playing
    menu()
    const [level, name] = here.at
    const list = [...dialog.querySelectorAll<HTMLButtonElement>('#groups button')]
    const current = list.find((b) => b.textContent === name && b.dataset.level === String(level))
    for (const b of list) b.removeAttribute('aria-current')
    current?.setAttribute('aria-current', 'location')
    $('here').textContent = 'Buradasın: ' + storey(here.at) + name
    meet()
    if (!dialog.open)
      dialog.showModal()
      // The map above the list stays in view.
    ;(current ?? list[0]).focus({ preventScroll: true })
    dialog.scrollTop = 0
    atlas.show()
  }
  // The gate within reach. Its button is also the touch control, E does the same.
  const action = $<HTMLButtonElement>('act'),
    mount = $<HTMLButtonElement>('ride'),
    summon = $<HTMLButtonElement>('call')
  let offer = '',
    invite = '',
    driving = false
  function reach() {
    const gate = ride.inside ? undefined : gates.near(walker),
      // A door of the car comes before the shutter behind it.
      own = ride.door() === undefined && !ride.gate() ? undefined : ride.offer(),
      text = own?.text ?? (gate ? gate.object + (gate.goal ? ' kapat' : ' aç') : '')
    if (text !== offer) {
      offer = text
      action.hidden = !text
      // Keep the last words while hidden, so screen readers never meet an empty button.
      if (text) $('actText').textContent = text
    }
    const seat = ride.free(),
      words =
        seat !== undefined
          ? seat
            ? 'Arabaya otur'
            : 'Arabaya bin'
          : ride.inside && !ride.moving && ride.car.speed < 1.2
            ? 'Arabadan in'
            : ''
    if (words !== invite) {
      invite = words
      mount.hidden = !words
      if (words) $('rideText').textContent = words
    }
    summon.hidden = !ride.here || ride.inside
    document.body.toggleAttribute('data-seated', ride.inside)
    const drives = ride.drives
    if (drives !== driving) {
      driving = drives
      document.body.toggleAttribute('data-driving', drives)
      $('dash').hidden = !drives
      input.releaseMove()
      if (drives)
        input.toast(
          matchMedia('(pointer:coarse)').matches
            ? 'Solda direksiyon, sağda gaz ve fren.'
            : 'W S gaz ve fren  ·  A D direksiyon  ·  Boşluk el freni  ·  V kamera  ·  L far',
        )
    }
    if (drives) {
      const { car } = ride,
        speed = String(Math.round(car.speed * 3.6)),
        gear = car.reverse ? 'R' : 'D' + car.gear
      if ($('speed').textContent !== speed) $('speed').textContent = speed
      if ($('gear').textContent !== gear) $('gear').textContent = gear
    }
  }
  function act() {
    const own = ride.offer()
    if (own) own.act()
    else if (!ride.inside) gates.near(walker)?.toggle(walker)
    reach()
  }
  function press(code: string) {
    ride.press(code)
    redraw()
    reach()
  }
  // The menu of cars. Whoever closes it walks on.
  const cards = ride.cars.map((car, k) => {
    const { id, name, about } = car.kind,
      card = document.createElement('button'),
      part = (tag: string, text = '') => {
        const o = document.createElement(tag)
        o.textContent = text
        return o
      },
      picture = new Image(480, 300),
      state = part('small')
    picture.src = pictures[id]
    picture.alt = ''
    card.append(picture, part('kbd', String(k + 1)), part('b', name), part('span', about), state)
    card.onclick = (e) => call(car, e)
    $('fleet').append(card)
    return { card, state, car }
  })
  let missing = 'Yükleniyor…'
  function park() {
    for (const { card, state, car } of cards) {
      card.disabled = !car.here
      state.textContent = car.here ? where(car, walker) : missing
    }
  }
  function choose() {
    if (!ride.here || ride.inside) return
    menu()
    park()
    fleet.showModal()
    const { card } = cards.find(({ car }) => car === ride.car && car.here) ?? cards[0]
    card.focus({ preventScroll: true })
  }
  function back(e: Event) {
    fleet.close()
    start(e)
  }
  function call(car: (typeof ride.cars)[number], e: Event) {
    if (!car.here) return
    back(e)
    const to = ride.call(car)
    input.toast(to ? news(car.kind.it, to, walker) : car.kind.it + ' buraya gelemiyor.')
    world.pose(0)
    redraw()
    reach()
  }
  $('carsClose').onclick = back
  // Esc, and a press beside the menu.
  fleet.oncancel = (e) => {
    e.preventDefault()
    back(e)
  }
  fleet.onclick = (e) => {
    if (e.target === fleet) back(e)
  }
  fleet.onkeydown = (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    const car = ride.cars[Number(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] ?? 0) - 1]
    if (!car && e.code !== 'KeyG') return
    // Else the walk, going on already, would open it once more.
    e.stopPropagation()
    if (car) call(car, e)
    else back(e)
  }
  const input = controls(canvas, walker, menu, positions, redraw, act, ride, choose)
  release = () => {
    input.stop()
    sound.rest()
  }
  // Play has no pinch, so a zoomed menu would leave the pause button off screen.
  function unzoom() {
    if ((window.visualViewport?.scale ?? 1) <= 1.01) return
    const meta = document.querySelector<HTMLMetaElement>('meta[name=viewport]')!,
      content = meta.content
    meta.content = content + ',maximum-scale=1'
    setTimeout(() => (meta.content = content), 300)
  }
  function start(event: Event) {
    unzoom()
    sound.start()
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
    ride.leave('once')
    place()
    here.settle()
    label()
    start(event)
  }
  const atlas = createAtlas(
    $<HTMLCanvasElement>('atlas'),
    walker,
    ride,
    () => here.at[0],
    (e, i) => jump(e, () => walker.goto(i)),
  )
  $('closer').onclick = () => atlas.zoom(1.6)
  $('wider').onclick = () => atlas.zoom(1 / 1.6)
  $('centre').onclick = atlas.show
  // The key that opened the map closes it again and the walk goes on.
  dialog.onkeydown = (e) => {
    if (e.code !== 'KeyM' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    // Else the walk, going on already, would open it once more.
    e.stopPropagation()
    dialog.close()
    if (resume) start(e)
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
  tap(mount, () => press('KeyF'))
  tap(summon, choose)
  tap($<HTMLButtonElement>('camera'), () => press('KeyV'))
  tap($<HTMLButtonElement>('lamps'), () => press('KeyL'))
  $('choose').onclick = positions
  $('close').onclick = () => dialog.close()
  $('home').onclick = (e) => jump(e, () => walker.spawn(...home))
  const settings = $<HTMLDialogElement>('settings'),
    sense = $<HTMLInputElement>('sense'),
    sway = $<HTMLInputElement>('sway'),
    volume = $<HTMLInputElement>('volume')
  $('tune').onclick = () => settings.showModal()
  $('settingsClose').onclick = () => settings.close()
  $('fetch').onclick = () => {
    ride.fetch()
    world.pose(0)
    redraw()
    settings.close()
  }
  sense.oninput = () => {
    input.options.sense = sense.valueAsNumber
    const text = sense.valueAsNumber.toFixed(1).replace('.', ',') + '×'
    $('senseValue').textContent = text
    sense.setAttribute('aria-valuetext', text)
  }
  volume.oninput = () => {
    sound.volume = volume.valueAsNumber / 100
    const text = volume.valueAsNumber ? '%' + volume.value : 'Kapalı'
    $('volumeValue').textContent = text
    volume.setAttribute('aria-valuetext', text)
  }
  sway.onchange = () => (input.options.sway = sway.checked)
  // Some browsers restore form values on reload, but settings start fresh.
  sense.value = '1'
  sense.dispatchEvent(new Event('input'))
  volume.value = '80'
  volume.dispatchEvent(new Event('input'))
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
      if (ride.update(dt, input.feet())) {
        world.pose(dt)
        moved = true
      }
      moved = gates.update(dt, walker, ride.rims()) || moved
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
    if (playing) map(dt)
    // After the picture, so the ears are where the eyes are.
    if (playing) sound.update(dt, input.feet())
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  const visits = ride.cars.map((car) => {
    const button = document.createElement('button')
    button.className = 'glass'
    button.textContent = car.kind.name
    button.onclick = (e) => jump(e, () => ride.visit(car))
    $('visits').append(button)
    return button
  })
  // One that nobody has called yet has no place to go to.
  const meet = () => visits.forEach((button, k) => (button.hidden = !ride.cars[k].stands))
  const arrived = () => {
    $('visits').hidden = $('garage').hidden = !ride.here
    meet()
    park()
    redraw()
    atlas.draw()
  }
  world.arrive(arrived).catch((e) => {
    // The house works without them.
    console.warn(e)
    missing = 'Yüklenemedi'
    park()
    const which = ride.here ? 'Bazı arabalar' : 'Arabalar'
    input.toast(which + ' yüklenemedi. Bağlantını kontrol edip sayfayı yenile.')
  })
  sound.load().catch(console.warn)
  install().catch(console.warn)
}
renew().then(init).catch(fail)
