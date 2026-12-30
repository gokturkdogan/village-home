import { Walk, clamp } from './world.ts'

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

export function controls(
  canvas: HTMLCanvasElement,
  walker: Walk,
  menu: () => void,
  positions: () => void,
  redraw: () => void,
  act: () => void,
) {
  const stick = document.getElementById('stick')!,
    thumb = document.getElementById('thumb')!
  const sprint = document.getElementById('sprint') as HTMLButtonElement,
    hint = document.getElementById('hint')!
  const keys = new Set<string>()
  // Kept for this page only. The system motion preference sets the first value.
  const options = { sense: 1, sway: !matchMedia('(prefers-reduced-motion:reduce)').matches }
  let active = false,
    yielding = false,
    boost = false,
    sx = 0,
    sy = 0,
    moveId = -1,
    viewId = -1,
    lastX = 0,
    lastY = 0,
    dragged = 0,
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
  function release() {
    keys.clear()
    releaseMove()
    viewId = -1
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
    if (active) toast('Sürükleyerek bak. Fareyi kilitlemek için sahneye tıkla.')
  }
  function capture() {
    if (!canvas.requestPointerLock) return
    try {
      canvas.requestPointerLock()?.catch(unlocked)
    } catch {
      unlocked()
    }
  }
  function start(lock: boolean) {
    active = true
    canvas.focus({ preventScroll: true })
    if (lock) capture()
    toast(lock ? 'W A S D ile yürü  ·  M konumlar  ·  Esc menü' : 'Sağ tarafta sürükleyerek bak.')
  }
  function look(x: number, y: number, k: number) {
    walker.look(x * k * options.sense, y * k * options.sense)
    redraw()
  }
  document.addEventListener('pointerlockchange', () => {
    if (active && !document.pointerLockElement && !yielding) menu()
    if (!document.pointerLockElement) yielding = false
    if (document.pointerLockElement === canvas && !active) document.exitPointerLock()
  })
  document.addEventListener('pointerlockerror', unlocked)
  document.addEventListener('mousemove', (e) => {
    if (active && document.pointerLockElement === canvas) look(e.movementX, e.movementY, 0.00225)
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
    if (!active || viewId !== -1 || (locked() && e.pointerType === 'mouse')) return
    viewId = e.pointerId
    dragged = e.pointerType === 'mouse' ? 0 : Infinity
    lastX = locked() ? NaN : e.clientX
    lastY = e.clientY
    hold(canvas, viewId)
  }
  canvas.onpointermove = (e) => {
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
        if (e.pointerId === viewId) viewId = -1
      }
  // The first request can be refused, for example right after Esc. A plain click retries it.
  canvas.onclick = () => {
    if (active && !document.pointerLockElement && dragged < 5) capture()
  }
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
    // macOS sends no keyup for keys released while Command is down.
    if (e.metaKey) keys.clear()
    if (!active || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape') {
      menu()
      return
    }
    if (e.code === 'KeyM' && !e.repeat) {
      positions()
      return
    }
    if (e.code === 'KeyE' && !e.repeat) {
      act()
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
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  function update(dt: number) {
    if (!active) return false
    const has = (k: string) => +keys.has(k)
    const dx = has('ArrowRight') - has('ArrowLeft'),
      dy = has('ArrowDown') - has('ArrowUp')
    if (dx || dy) look(dx, dy, dt * 1.75)
    return walker.update(
      dt,
      clamp(sx + has('KeyD') - has('KeyA'), -1, 1),
      clamp(sy + has('KeyW') - has('KeyS'), -1, 1),
      boost || keys.has('ShiftLeft') || keys.has('ShiftRight'),
      keys.has('KeyC'),
      options.sway,
    )
  }
  return { start, stop, update, options }
}
