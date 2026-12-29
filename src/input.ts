import { Walk, clamp } from './world.ts'

export function controls(
  canvas: HTMLCanvasElement,
  walker: Walk,
  menu: () => void,
  positions: () => void,
  redraw: () => void,
) {
  const stick = document.getElementById('stick')!,
    thumb = document.getElementById('thumb')!
  const sprint = document.getElementById('sprint')!,
    hint = document.getElementById('hint')!
  const keys = new Set<string>()
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  let active = false,
    boost = false,
    sx = 0,
    sy = 0,
    moveId = -1,
    viewId = -1,
    lastX = 0,
    lastY = 0,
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
  function start(lock: boolean) {
    active = true
    canvas.focus({ preventScroll: true })
    if (lock && canvas.requestPointerLock) {
      try {
        const attempt = canvas.requestPointerLock()
        attempt?.catch(() => {
          if (active) toast('Etrafa bakmak için fareyle sürükle.')
        })
      } catch {
        toast('Etrafa bakmak için fareyle sürükle.')
      }
    }
    const coarse = matchMedia('(pointer:coarse)').matches
    toast(coarse ? 'Sağ tarafta sürükleyerek bak.' : 'W A S D ile yürü  ·  M konumlar  ·  Esc menü')
  }
  function look(x: number, y: number, k: number) {
    walker.look(x * k, y * k)
    redraw()
  }
  document.addEventListener('pointerlockchange', () => {
    if (active && !document.pointerLockElement) menu()
    if (document.pointerLockElement === canvas && !active) document.exitPointerLock()
  })
  document.addEventListener('pointerlockerror', () => {
    if (active) toast('Etrafa bakmak için fareyle sürükle.')
  })
  document.addEventListener('mousemove', (e) => {
    if (active && document.pointerLockElement === canvas) look(e.movementX, e.movementY, 0.00225)
  })
  canvas.onpointerdown = (e) => {
    if (!active || document.pointerLockElement || viewId !== -1) return
    viewId = e.pointerId
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(viewId)
  }
  canvas.onpointermove = (e) => {
    if (active && e.pointerId === viewId && !document.pointerLockElement) {
      look(e.clientX - lastX, e.clientY - lastY, e.pointerType === 'touch' ? 0.0043 : 0.0034)
      lastX = e.clientX
      lastY = e.clientY
    }
  }
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      (e) => {
        if (e.pointerId === viewId) viewId = -1
      }
  function pad(e: PointerEvent) {
    if (e.pointerId !== moveId) return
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
    stick.setPointerCapture(moveId)
    pad(e)
  }
  stick.onpointermove = pad
  stick.onpointercancel =
    stick.onlostpointercapture =
    stick.onpointerup =
      (e) => {
        if (e.pointerId === moveId) releaseMove()
      }
  sprint.onclick = () => {
    boost = !boost
    sprint.setAttribute('aria-pressed', String(boost))
  }
  window.addEventListener('blur', () => {
    if (active) menu()
    release()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && active) menu()
  })
  window.addEventListener('keydown', (e) => {
    if (!active || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape') {
      menu()
      return
    }
    if (e.code === 'KeyM' && !e.repeat) {
      positions()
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
      !reduced,
    )
  }
  return { start, stop, update }
}
