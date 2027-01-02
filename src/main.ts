import './style.css'
import { createWorld } from './scene.ts'
import { controls, tap } from './input.ts'
import { Hands } from './bilgisayar-el.ts'
import { install, renew } from './cevrimdisi.ts'
import { createSound } from './ses.ts'
import { createAtlas, createMap } from './harita.ts'
import { createMenu } from './menu.ts'
import { createOrders } from './komut.ts'
import { news, where } from './cagir.ts'
import { flight } from './ucus.ts'
import f44 from './cagir-f44.jpg'
import isuzu from './cagir-isuzu.jpg'
import l200 from './cagir-l200.jpg'
import raptor from './cagir-raptor.jpg'
import transit from './cagir-transit.jpg'
import egea from './cagir-egea.jpg'
import hilux from './cagir-hilux.jpg'

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>('world'),
  fleet = $<HTMLDialogElement>('cars'),
  // The cars in the menu that calls them. Drawn by npm run simge.
  pictures = { f44, isuzu, l200, raptor, transit, egea, hilux }
const expand = $('expand')
let failed = false,
  release = () => {}
// The loading page drives a car up the road of the village, from the mosque to the tea above İnce
// mevkii. Each part of the way has its picture, in the order of the page.
const road = [...document.querySelector<SVGPolylineElement>('#road')!.points],
  slides = [...document.querySelectorAll<HTMLImageElement>('#splash img')],
  parts: [from: number, text: string][] = [
    [0, 'Cami avlusundan yola çıkılıyor'],
    [12, 'Soğuksu mevkiinden geçiliyor'],
    [42, 'İnce mevkiine çıkılıyor'],
    [86, 'Çay bahçelerine varılıyor'],
  ]
let slide = 0,
  turned = performance.now()
function loading(value: number) {
  if (failed) return
  const k = (value / 100) * (road.length - 1),
    a = road[Math.floor(k)],
    b = road[Math.ceil(k)],
    { style } = $('way'),
    part = parts.filter(([from]) => value >= from).length - 1
  style.setProperty('--at', String(value))
  style.setProperty('--high', String(a.y + (b.y - a.y) * (k % 1)))
  $('status').firstElementChild!.textContent = parts[part][1]
  $('status').lastElementChild!.textContent = '%' + value
  // Long enough to be looked at, and only once it has come.
  if (part > slide && slides[part].complete && performance.now() - turned > 2200) {
    slides[slide].classList.remove('on')
    slides[(slide = part)].classList.add('on')
    turned = performance.now()
  }
}
function fail(e: unknown) {
  console.error(e)
  if (failed) return
  failed = true
  release()
  document.body.dataset.state = 'loading'
  for (const open of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) open.close()
  $('play').hidden = $('pause').hidden = $('menu').hidden = true
  $('welcome').hidden = false
  $('first').hidden = true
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
    study = world.study,
    sound = createSound(world),
    map = createMap($<HTMLCanvasElement>('map'), walker, ride)
  if (failed) return
  let dirty = true,
    last = performance.now(),
    playing = false,
    // The first screen looks at the village from the air.
    aloft = true,
    flown = 0
  const calm = matchMedia('(prefers-reduced-motion:reduce)')
  const redraw = () => {
    dirty = true
  }
  // Ends the walk. What covers the scene from then on is up to the caller.
  function rest() {
    input.stop()
    sound.rest()
    playing = false
    document.body.dataset.state = 'menu'
    $('play').hidden = $('pause').hidden = true
  }
  function pause() {
    rest()
    menu.open()
  }
  // The gate, the car or the computer within reach. Its button is also the touch control, E does the same.
  const action = $<HTMLButtonElement>('act'),
    mount = $<HTMLButtonElement>('ride'),
    summon = $<HTMLButtonElement>('call'),
    away = $<HTMLButtonElement>('away')
  let offer = '',
    invite = '',
    driving = false,
    seated = false,
    close = false
  const coarse = matchMedia('(pointer:coarse)')
  function reach() {
    const gate = ride.inside || study.sitting ? undefined : gates.near(walker),
      // A door of the car comes before the shutter behind it.
      own = ride.door() === undefined && !ride.gate() ? study.offer() : ride.offer(),
      text = own?.text ?? (gate ? gate.object + (gate.goal ? ' kapat' : ' aç') : '')
    if (text !== offer) {
      offer = text
      action.hidden = !text
      // Keep the last words while hidden, so screen readers never meet an empty button.
      if (text) $('actText').textContent = text
    }
    const seat = ride.free(),
      words = study.sitting
        ? study.state === 'sit' && !study.close
          ? 'Kalk'
          : ''
        : seat !== undefined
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
    summon.hidden = !ride.here || ride.inside || study.sitting
    if (study.sitting !== seated) {
      seated = study.sitting
      document.body.toggleAttribute('data-desk', seated)
      if (seated)
        input.toast(
          coarse.matches
            ? 'Sürükleyerek bak, ekrana dokununca yaklaşırsın.'
            : 'Fareyle etrafına bak  ·  E bilgisayar  ·  F kalk',
        )
    }
    if (study.close !== close) {
      close = study.close
      document.body.toggleAttribute('data-screen', close)
      away.hidden = !close
      // Held upright the phone leaves only a small screen.
      if (close && coarse.matches && innerHeight > innerWidth)
        input.toast('Telefonu yan çevirirsen ekran büyür.')
    }
    document.body.toggleAttribute('data-seated', ride.inside)
    const drives = ride.drives
    if (drives !== driving) {
      driving = drives
      document.body.toggleAttribute('data-driving', drives)
      $('dash').hidden = !drives
      input.releaseMove()
      if (drives)
        input.toast(
          coarse.matches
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
    const own = ride.offer() ?? study.offer()
    if (own) own.act()
    else if (!ride.inside && !study.sitting) {
      const gate = gates.near(walker)
      if (gate) gate.toggle(walker)
      else if (orders.ready) input.toast('Köpeğe komut vermek için E tuşunu basılı tut.')
    }
    redraw()
    reach()
  }
  // From the screen of the computer back into the chair, and from there to one's feet.
  function retreat() {
    study.back()
    redraw()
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
    if (!ride.here || ride.inside || study.sitting) return
    rest()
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
  const desk = new Hands(canvas, study, world.computer.desktop, world.touch),
    orders = createOrders(world.pet, {
      redraw,
      whistle: sound.whistle,
      toast: (text) => input.toast(text),
    }),
    input = controls(canvas, walker, pause, redraw, act, ride, choose, desk, orders)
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
    $('play').hidden = $('pause').hidden = false
    menu.close()
    if (aloft) {
      aloft = false
      $('welcome').hidden = true
      canvas.classList.add('landed')
    }
    // The device that pressed the button decides. Some clicks do not name one.
    const kind = (event as PointerEvent).pointerType
    input.start(kind ? kind === 'mouse' : !coarse.matches)
    redraw()
  }
  function go(e: Event, stop: number) {
    ride.leave('once')
    study.leave()
    walker.goto(stop)
    start(e)
  }
  const atlas = createAtlas($<HTMLCanvasElement>('atlas'), walker, ride, go),
    menu = createMenu(atlas, start, go)
  $('start').onclick = start
  tap($<HTMLButtonElement>('pause'), pause)
  tap(action, act)
  tap(mount, () => (study.sitting ? retreat() : press('KeyF')))
  tap(away, retreat)
  tap(summon, choose)
  tap($<HTMLButtonElement>('camera'), () => press('KeyV'))
  tap($<HTMLButtonElement>('lamps'), () => press('KeyL'))
  const sense = $<HTMLInputElement>('sense'),
    sway = $<HTMLInputElement>('sway'),
    volume = $<HTMLInputElement>('volume'),
    // How much of a slider is filled.
    fill = (o: HTMLInputElement) =>
      o.style.setProperty('--at', (100 * (o.valueAsNumber - +o.min)) / (+o.max - +o.min) + '%')
  $('fetch').onclick = () => {
    ride.fetch()
    world.pose(0)
    redraw()
    $('fetchValue').textContent = 'Yerlerindeler'
  }
  $('garageTab').addEventListener('click', () => ($('fetchValue').textContent = ''))
  sense.oninput = () => {
    input.options.sense = sense.valueAsNumber
    const text = sense.valueAsNumber.toFixed(1).replace('.', ',') + '×'
    $('senseValue').textContent = text
    sense.setAttribute('aria-valuetext', text)
    fill(sense)
  }
  volume.oninput = () => {
    sound.volume = volume.valueAsNumber / 100
    const text = volume.valueAsNumber ? '%' + volume.value : 'Kapalı'
    $('volumeValue').textContent = text
    volume.setAttribute('aria-valuetext', text)
    fill(volume)
  }
  sway.onchange = () => {
    input.options.sway = sway.checked
    $('swayValue').textContent = sway.checked ? 'Açık' : 'Kapalı'
  }
  // Some browsers restore form values on reload, but settings start fresh.
  sense.value = '1'
  sense.dispatchEvent(new Event('input'))
  volume.value = '80'
  volume.dispatchEvent(new Event('input'))
  sway.checked = input.options.sway
  sway.dispatchEvent(new Event('change'))
  world.hover(flight(0))
  loading(100)
  $('first').hidden = false
  rest()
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
      moved = world.roam(dt) || moved
      moved = world.computer.update(dt) || moved
      moved = gates.update(dt, walker, ride.rims(), world.pet()?.mind) || moved
      orders.update(dt, !study.sitting)
      reach()
    }
    if (menu.full) atlas.move(dt)
    if (aloft && !calm.matches) {
      flown += dt
      moved = true
    }
    if (moved || dirty || (!stats.hidden && playing)) {
      if (aloft) world.hover(flight(flown))
      else world.draw()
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
  const arrived = () => {
    $('garageTab').hidden = !ride.here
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
