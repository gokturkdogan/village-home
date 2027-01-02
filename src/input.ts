import { Walk, clamp } from './world.ts'
import type { Pedals } from './araba.ts'
import type { Hands } from './bilgisayar-el.ts'
import type { Orders } from './komut.ts'
import type { Ride } from './surus.ts'

// Browsers send no click for a second finger. Touch acts when the finger lifts, so a button
// still works while the other thumb walks. Mouse, keyboard and screen readers use the click.
export function tap(button: HTMLButtonElement, action: () => void) {
  button.onclick = action
  button.ontouchend = (e) => {
    if (e.cancelable) e.preventDefault()
    const { clientX, clientY } = e.changedTouches[0]
    if (!button.disabled && button.contains(document.elementFromPoint(clientX, clientY))) action()
  }
}

// Seconds E is held until the dog listens.
const HOLD = 0.2

export function controls(
  canvas: HTMLCanvasElement,
  walker: Walk,
  menu: () => void,
  redraw: () => void,
  act: () => void,
  ride: Ride,
  call: () => void,
  desk?: Hands,
  dog?: Orders,
) {
  const stick = document.getElementById('stick')!,
    thumb = document.getElementById('thumb')!
  const sprint = document.getElementById('sprint') as HTMLButtonElement,
    hint = document.getElementById('hint')!
  const pedals = ['gas', 'brake'].map((id) => document.getElementById(id) as HTMLButtonElement)
  const keys = new Set<string>()
  // Kept for this page only. The system motion preference sets the first value.
  const options = { sense: 1, sway: !matchMedia('(prefers-reduced-motion:reduce)').matches }
  let active = false,
    yielding = false,
    boost = false,
    // Whether a mouse looks around, and whether the computer upstairs had it at last.
    mouse = false,
    busy = false,
    sx = 0,
    sy = 0,
    moveId = -1,
    viewId = -1,
    pressed = [-1, -1],
    lastX = 0,
    lastY = 0,
    dragged = 0,
    // Seconds E is held before the dog, or -1.
    held = -1,
    timeout = 0
  function toast(msg: string) {
    clearTimeout(timeout)
    hint.textContent = msg
    timeout = window.setTimeout(() => (hint.textContent = ''), 3400)
  }
  function releaseMove() {
    sx = sy = 0
    moveId = -1
    thumb.style.transform = ''
  }
  function foot(k: number, id: number) {
    pressed[k] = id
    pedals[k].classList.toggle('down', id !== -1)
  }
  function release() {
    keys.clear()
    held = -1
    dog?.close()
    releaseMove()
    foot(0, -1)
    foot(1, -1)
    viewId = -1
    desk?.release()
    boost = false
    sprint.setAttribute('aria-pressed', 'false')
    walker.vx = walker.vy = 0
  }
  function stop() {
    active = false
    release()
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  function unlocked() {
    if (active && !desk?.busy) toast('Sürükleyerek bak. Fareyi kilitlemek için sahneye tıkla.')
  }
  function capture() {
    if (!canvas.requestPointerLock || desk?.busy) return
    try {
      canvas.requestPointerLock()?.catch(unlocked)
    } catch {
      unlocked()
    }
  }
  function start(lock: boolean) {
    active = true
    mouse = lock
    canvas.focus({ preventScroll: true })
    if (desk?.busy) return
    if (lock) capture()
    // Who sits at the desk does not walk.
    if (desk?.sitting) return
    toast(
      lock ? 'W A S D ile yürü  ·  G araba, H köpek çağır  ·  M menü' : 'Sağ tarafta sürükleyerek bak.',
    )
  }
  function look(x: number, y: number, k: number) {
    // While the wheel of the dog is open the view stands still.
    if (dog?.open) return
    ;(ride.inside ? ride : desk?.sitting ? desk.study : walker).look(
      x * k * options.sense,
      y * k * options.sense,
    )
    redraw()
  }
  // Esc is the browser's own key for freeing the mouse. The walk goes on without the lock.
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && !yielding) unlocked()
    if (!document.pointerLockElement) yielding = false
    if (document.pointerLockElement === canvas && !active) document.exitPointerLock()
  })
  document.addEventListener('pointerlockerror', unlocked)
  document.addEventListener('mousemove', (e) => {
    if (!active || document.pointerLockElement !== canvas) return
    if (dog?.open) dog.turn(e.movementX, e.movementY)
    else look(e.movementX, e.movementY, 0.00225)
  })
  const locked = () => yielding || !!document.pointerLockElement
  // Capture is refused while the mouse is locked. Touch keeps its own target even then.
  function hold(el: HTMLElement, id: number) {
    if (!locked()) el.setPointerCapture(id)
  }
  // The first touch takes over from a locked mouse, without opening the menu. Browsers
  // freeze touch positions until the lock ends, so moves count only after that.
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!active || e.pointerType === 'mouse' || !locked()) return
      yielding = true
      document.exitPointerLock()
      toast('Sağ tarafta sürükleyerek bak.')
    },
    true,
  )
  canvas.onpointerdown = (e) => {
    if (active) mouse = e.pointerType === 'mouse'
    if (active && desk?.busy) return desk.down(e)
    if (!active || viewId !== -1 || (locked() && e.pointerType === 'mouse')) return
    viewId = e.pointerId
    dragged = 0
    lastX = locked() ? NaN : e.clientX
    lastY = e.clientY
    hold(canvas, viewId)
  }
  canvas.onpointermove = (e) => {
    if (active && desk?.busy) return desk.move(e)
    if (!active || e.pointerId !== viewId || locked()) return
    if (!Number.isNaN(lastX)) {
      dragged += Math.hypot(e.clientX - lastX, e.clientY - lastY)
      look(e.clientX - lastX, e.clientY - lastY, e.pointerType === 'touch' ? 0.0043 : 0.0034)
    }
    lastX = e.clientX
    lastY = e.clientY
  }
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      (e) => {
        desk?.up(e)
        if (e.pointerId === viewId) viewId = -1
      }
  // The first request can be refused, for example right after Esc. A plain click retries it. At the
  // desk a click does what E does, and so does a finger that only taps.
  canvas.onclick = () => {
    if (!active || desk?.busy) return
    const still = dragged < 5
    if (desk?.sitting && (document.pointerLockElement || (!mouse && still))) act()
    else if (mouse && !document.pointerLockElement && still) capture()
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (active && desk?.busy) desk.wheel(e)
    },
    { passive: false },
  )
  // A native menu would swallow the release of any held key or button.
  canvas.oncontextmenu = (e) => e.preventDefault()
  function pad(e: PointerEvent) {
    if (e.pointerId !== moveId || locked()) return
    const r = stick.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2
    const len = Math.max(40, Math.hypot(dx, dy))
    sx = dx / len
    sy = -dy / len
    thumb.style.transform = 'translate(' + 40 * sx + 'px,' + -40 * sy + 'px)'
  }
  stick.onpointerdown = (e) => {
    if (!active || moveId !== -1) return
    moveId = e.pointerId
    hold(stick, moveId)
    pad(e)
  }
  stick.onpointermove = pad
  stick.onpointercancel =
    stick.onlostpointercapture =
    stick.onpointerup =
      (e) => {
        if (e.pointerId === moveId) releaseMove()
      }
  // The pedals of the car work like its stick: held, not tapped.
  pedals.forEach((el, k) => {
    el.onpointerdown = (e) => {
      if (!active || pressed[k] !== -1) return
      foot(k, e.pointerId)
      hold(el, e.pointerId)
    }
    el.onpointercancel =
      el.onlostpointercapture =
      el.onpointerup =
        (e) => {
          if (e.pointerId === pressed[k]) foot(k, -1)
        }
  })
  tap(sprint, () => {
    boost = !boost
    sprint.setAttribute('aria-pressed', String(boost))
  })
  // After a turn the thumbs no longer match the stick. Walking waits for a new touch.
  matchMedia('(orientation:portrait)').addEventListener('change', release)
  window.addEventListener('blur', () => {
    if (active) menu()
    release()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && active) menu()
  })
  window.addEventListener('keydown', (e) => {
    if (active && desk?.busy) {
      desk.key(e)
      redraw()
      return
    }
    // macOS sends no keyup for keys released while Command is down.
    if (e.metaKey) {
      keys.clear()
      held = -1
      dog?.close()
    }
    if (!active || e.metaKey || e.ctrlKey || e.altKey) return
    // The menu hears the keys too. What opened it must not close it at once.
    if (e.code === 'KeyM' && !e.repeat) {
      e.preventDefault()
      menu()
      return
    }
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code] as
      | 1
      | -1
      | undefined
    if (dog?.open && (way || e.code === 'Escape')) {
      e.preventDefault()
      if (way) dog.step(way)
      else dog.close()
      return
    }
    if (e.code === 'KeyE' && !e.repeat) {
      // Before the dog a short press is still for the door, a long one opens the wheel.
      if (dog?.open) dog.pick()
      else if (dog?.ready) held = 0
      else act()
      return
    }
    if (e.code === 'KeyH' && !e.repeat) {
      dog?.call()
      return
    }
    if (e.code === 'KeyG' && !e.repeat) {
      call()
      return
    }
    if (e.code === 'KeyF' && desk?.sitting) {
      if (!e.repeat) desk.study.back()
      return
    }
    if (!e.repeat && ride.press(e.code)) {
      redraw()
      return
    }
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ShiftLeft',
        'ShiftRight',
        'KeyC',
        'Space',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
      ].includes(e.code)
    ) {
      e.preventDefault()
      keys.add(e.code)
    }
  })
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code)
    if (e.code !== 'KeyE' || held < 0) return
    if (held < HOLD) act()
    else dog?.pick()
    held = -1
  })
  const has = (k: string) => +keys.has(k)
  // What hands and feet do in the car.
  const feet = (): Pedals => ({
    steer: clamp(
      sx * Math.abs(sx) + has('KeyD') + has('ArrowRight') - has('KeyA') - has('ArrowLeft'),
      -1,
      1,
    ),
    gas: Math.max(+(pressed[0] !== -1), has('KeyW'), has('ArrowUp')),
    brake: Math.max(+(pressed[1] !== -1), has('KeyS'), has('ArrowDown')),
    hand: keys.has('Space'),
  })
  // The mouse is free while it works on the screen of the computer, and locked again after it.
  function lend() {
    if (!desk) return
    const { cursor } = desk
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor
    if (desk.busy === busy) return
    busy = desk.busy
    release()
    if (!busy) {
      if (mouse) capture()
      return
    }
    canvas.focus({ preventScroll: true })
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  function update(dt: number) {
    if (!active || ride.inside) return false
    lend()
    if (busy) return false
    if (held >= 0 && held < HOLD && (held += dt) >= HOLD) dog?.show(true)
    const dx = has('ArrowRight') - has('ArrowLeft'),
      dy = has('ArrowDown') - has('ArrowUp')
    if (dx || dy) look(dx, dy, dt * 1.75)
    if (desk?.sitting) return false
    return walker.update(
      dt,
      clamp(sx + has('KeyD') - has('KeyA'), -1, 1),
      clamp(sy + has('KeyW') - has('KeyS'), -1, 1),
      boost || keys.has('ShiftLeft') || keys.has('ShiftRight'),
      keys.has('KeyC'),
      options.sway,
    )
  }
  return { start, stop, update, options, feet, toast, releaseMove }
}
