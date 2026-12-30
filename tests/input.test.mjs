import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Walk } from '../src/world.ts'
import { patch } from '../src/nav-patches.ts'

// A minimal stand-in for the few browser APIs used by the controls.
class Element extends EventTarget {
  style = {}
  attributes = {}
  textContent = ''
  setAttribute(k, v) {
    this.attributes[k] = v
  }
  contains(el) {
    return el === this
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 130, height: 130 }
  }
  focus() {}
  setPointerCapture() {
    // Browsers refuse a capture while the mouse is locked.
    if (document.pointerLockElement) throw new Error('InvalidStateError')
  }
}
const buf = readFileSync('assets/walk.bin')
const grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2))
const flush = () => new Promise((r) => setImmediate(r))
async function setup(t, { reduced = false, deny = false } = {}) {
  const keep = ['window', 'document', 'matchMedia'].map((k) => [k, globalThis[k]])
  t.after(() => keep.forEach(([k, v]) => (globalThis[k] = v)))
  const ids = {},
    canvas = new Element(),
    win = new EventTarget(),
    doc = new EventTarget()
  const portrait = Object.assign(new EventTarget(), { matches: true })
  const env = { canvas, win, doc, deny, requests: 0, menus: 0, ids, portrait }
  win.setTimeout = () => 0
  doc.pointerLockElement = null
  doc.getElementById = (id) => (ids[id] ??= new Element())
  const lock = (value) => {
    doc.pointerLockElement = value
    doc.dispatchEvent(new Event('pointerlockchange'))
  }
  doc.exitPointerLock = () => lock(null)
  canvas.requestPointerLock = async () => {
    env.requests++
    if (env.deny) throw new Error('denied')
    lock(canvas)
  }
  globalThis.window = win
  globalThis.document = doc
  globalThis.matchMedia = (q) =>
    q.includes('orientation') ? portrait : { matches: q.includes('reduced-motion') && reduced }
  const { controls } = await import('../src/input.ts')
  const walker = new Walk(grid)
  const menu = () => {
    env.menus++
    env.input.stop()
  }
  env.acts = 0
  env.input = controls(
    canvas,
    walker,
    menu,
    menu,
    () => {},
    () => env.acts++,
  )
  env.walker = walker
  env.key = (type, code, more) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, ...more }))
  env.run = (frames = 30) => {
    const { x, y } = walker
    for (let i = 0; i < frames; i++) env.input.update(1 / 60)
    return Math.hypot(walker.x - x, walker.y - y)
  }
  return env
}
const finger = (pointerId, clientX, clientY) => ({
  pointerId,
  pointerType: 'touch',
  clientX,
  clientY,
})
const mouse = (clientX, clientY) => ({ pointerId: 1, pointerType: 'mouse', clientX, clientY })

test('E kapıyı yalnız oyunda ve basış başına bir kez çevirir', async (t) => {
  const e = await setup(t)
  e.key('keydown', 'KeyE')
  assert.equal(e.acts, 0, 'menüde')
  e.input.start(false)
  e.key('keydown', 'KeyE')
  e.key('keydown', 'KeyE', { repeat: true })
  assert.equal(e.acts, 1)
  e.key('keydown', 'KeyE', { metaKey: true })
  assert.equal(e.acts, 1, 'Command ile')
  assert.equal(e.menus, 0)
})
test('Menü ile oyun arasında 10 geçişte kilit, hız ve tuş sızmaz', async (t) => {
  const e = await setup(t)
  const exits = [
    () => e.key('keydown', 'Escape'),
    () => e.key('keydown', 'KeyM'),
    () => e.doc.exitPointerLock(),
    () => e.win.dispatchEvent(new Event('blur')),
    () => {
      e.doc.hidden = true
      e.doc.dispatchEvent(new Event('visibilitychange'))
      e.doc.hidden = false
    },
  ]
  assert.equal(e.requests, 0)
  for (let i = 0; i < 10; i++) {
    e.walker.spawn(512, 436, 0, 0, 0)
    e.input.start(true)
    await flush()
    assert.equal(e.doc.pointerLockElement, e.canvas)
    assert.equal(e.run(), 0, 'başlangıçta kıpırdamaz')
    e.key('keydown', 'KeyW')
    e.key('keydown', 'ShiftLeft')
    e.ids.stick.onpointerdown({ pointerId: 4, clientX: 65, clientY: 0 })
    e.ids.sprint.onclick()
    assert(e.run(10) > 10)
    exits[i % 5]()
    assert.equal(e.menus, i + 1)
    assert.equal(e.doc.pointerLockElement, null)
    const { yaw, pitch } = e.walker
    e.doc.dispatchEvent(Object.assign(new Event('mousemove'), { movementX: 90, movementY: 40 }))
    assert.equal(e.run(), 0, 'menüde sabit')
    // The keys are still physically down and never send a keyup here.
    e.input.start(true)
    await flush()
    assert.equal(e.run(), 0, 'dönüşte sabit')
    assert.deepEqual([e.walker.yaw, e.walker.pitch], [yaw, pitch])
    assert.equal(e.ids.sprint.attributes['aria-pressed'], 'false')
    e.input.stop()
  }
  assert.equal(e.requests, 20)
})
test('Command basılıyken bırakılan tuş yürümeyi sürdürmez', async (t) => {
  const e = await setup(t)
  e.input.start(true)
  await flush()
  e.key('keydown', 'KeyW')
  assert(e.run(10) > 5)
  e.key('keydown', 'MetaLeft', { metaKey: true })
  e.key('keyup', 'MetaLeft')
  e.run(60)
  assert.equal(e.run(), 0)
})
test('Kilit reddedilince sürükleme ve oklar çalışır, sahneye tıklama yeniden ister', async (t) => {
  const e = await setup(t, { deny: true })
  e.walker.spawn(512, 436, 0, 0, 0)
  e.input.start(true)
  await flush()
  assert.match(e.ids.hint.textContent, /Sürükleyerek bak/)
  e.canvas.onpointermove(mouse(400, 0))
  assert.equal(e.walker.yaw, 0, 'basmadan dönmez')
  e.canvas.onpointerdown(mouse(100, 100))
  e.canvas.onpointermove(mouse(200, 50))
  e.canvas.onpointerup(mouse(200, 50))
  e.canvas.onclick()
  assert(e.walker.yaw > 0.3 && e.walker.pitch > 0.1)
  assert.equal(e.requests, 1, 'sürükleme kilit istemez')
  const { yaw } = e.walker
  e.key('keydown', 'ArrowLeft')
  e.run(10)
  e.key('keyup', 'ArrowLeft')
  assert(e.walker.yaw < yaw - 0.2)
  e.deny = false
  e.canvas.onpointerdown(mouse(100, 100))
  e.canvas.onpointerup(mouse(100, 100))
  e.canvas.onclick()
  await flush()
  assert.equal(e.doc.pointerLockElement, e.canvas)
  e.input.stop()
  e.canvas.onclick()
  assert.equal(e.requests, 2, 'menüde kilit istenmez')
})
test('Hassasiyet bakışı ölçekler, sallantı sistem tercihiyle başlar', async (t) => {
  const e = await setup(t)
  e.input.start(true)
  await flush()
  const turn = (sense) => {
    e.input.options.sense = sense
    const { yaw } = e.walker
    e.doc.dispatchEvent(Object.assign(new Event('mousemove'), { movementX: 100, movementY: 0 }))
    return e.walker.yaw - yaw
  }
  const normal = turn(1)
  assert(Math.abs(turn(2) - 2 * normal) < 1e-9 && Math.abs(turn(0.5) - normal / 2) < 1e-9)
  const bob = () => {
    e.walker.spawn(512, 436, 0, 0, 0)
    e.key('keydown', 'KeyW')
    e.run(30)
    e.key('keyup', 'KeyW')
    return e.walker.bob
  }
  assert.equal(e.input.options.sway, true)
  assert(bob() > 0.5)
  e.input.options.sway = false
  assert.equal(bob(), 0)
  assert.equal((await setup(t, { reduced: true })).input.options.sway, false)
})
test('Üç parmak ayrı çalışır, bırakılan parmak yalnız kendi işini durdurur', async (t) => {
  const e = await setup(t)
  const { stick, sprint, thumb } = e.ids
  e.walker.spawn(512, 436, 0, 0, 0)
  e.input.start(false)
  await flush()
  assert.equal(e.requests, 0, 'dokunmatikte fare kilidi istenmez')
  stick.onpointerdown(finger(11, 65, 25))
  e.canvas.onpointerdown(finger(12, 300, 400))
  // A second finger on the same area changes nothing.
  stick.onpointerdown(finger(13, 65, 130))
  e.canvas.onpointerdown(finger(14, 100, 100))
  e.canvas.onpointermove(finger(14, 0, 0))
  assert.equal(e.walker.yaw, 0)
  e.canvas.onpointermove(finger(12, 310, 400))
  assert(e.walker.yaw > 0.04)
  assert(e.run(30) > 30)
  // The sprint button gets no click from a second finger, only a touchend.
  let prevented = 0
  const lift = (target) => {
    e.doc.elementFromPoint = () => target
    sprint.ontouchend({
      cancelable: true,
      preventDefault: () => prevented++,
      changedTouches: [{ clientX: 5, clientY: 5 }],
    })
  }
  lift(sprint)
  assert.equal(sprint.attributes['aria-pressed'], 'true')
  e.run(30)
  assert(Math.hypot(e.walker.vx, e.walker.vy) > 250)
  lift(e.canvas)
  assert.equal(sprint.attributes['aria-pressed'], 'true', 'dışarıda bırakınca değişmez')
  sprint.onclick()
  assert.equal(sprint.attributes['aria-pressed'], 'false', 'klavye ve fare tıklamayla çalışır')
  assert.equal(prevented, 2, 'dokunuş ayrıca tıklama üretmez')
  e.canvas.onpointerup(finger(14, 0, 0))
  stick.onpointerup(finger(13, 0, 0))
  assert(e.run(30) > 30, 'yabancı parmak yürüyüşü durdurmaz')
  stick.onpointercancel(finger(11, 65, 25))
  const { yaw } = e.walker
  e.run(60)
  assert.equal(thumb.style.transform, '')
  assert.equal(e.run(), 0)
  e.canvas.onpointermove(finger(12, 330, 400))
  assert(e.walker.yaw > yaw, 'bakış sürer')
})
test('Ekran dönünce yürüyüş durur, menü açılmaz', async (t) => {
  const e = await setup(t)
  e.walker.spawn(512, 436, 0, 0, 0)
  e.input.start(false)
  e.ids.stick.onpointerdown(finger(1, 65, 25))
  e.canvas.onpointerdown(finger(2, 300, 400))
  assert(e.run(20) > 10)
  e.portrait.dispatchEvent(new Event('change'))
  const { yaw } = e.walker
  e.ids.stick.onpointermove(finger(1, 65, 0))
  e.canvas.onpointermove(finger(2, 100, 400))
  assert.equal(e.run(), 0)
  assert.equal(e.walker.yaw, yaw)
  assert.equal(e.ids.thumb.style.transform, '')
  assert.equal(e.menus, 0)
  e.ids.stick.onpointerdown(finger(3, 65, 25))
  assert(e.run(20) > 10, 'yeni dokunuş yürütür')
})
test('Dokunma kilitli fareyi menü açmadan devralır, donmuş konumla sıçramaz', async (t) => {
  const e = await setup(t)
  e.walker.spawn(512, 436, 0, 0, 0)
  e.input.start(true)
  await flush()
  assert.equal(e.doc.pointerLockElement, e.canvas)
  // The browser clears the element at once but sends its event later.
  e.doc.exitPointerLock = () => (e.doc.pointerLockElement = null)
  const down = finger(7, 160, 619)
  e.doc.dispatchEvent(Object.assign(new Event('pointerdown'), down))
  e.canvas.onpointerdown(down)
  e.doc.dispatchEvent(new Event('pointerlockchange'))
  assert.equal(e.menus, 0)
  e.canvas.onpointermove(finger(7, 900, 400))
  assert.equal(e.walker.yaw, 0)
  e.canvas.onpointermove(finger(7, 910, 400))
  assert(Math.abs(e.walker.yaw - 0.043) < 1e-9)
  // The mouse gets its lock back with a plain click, and losing that lock still opens the menu.
  e.canvas.onpointerup(finger(7, 910, 400))
  e.canvas.onpointerdown(mouse(100, 100))
  e.canvas.onpointerup(mouse(100, 100))
  e.canvas.onclick()
  await flush()
  assert.equal(e.doc.pointerLockElement, e.canvas)
  e.doc.pointerLockElement = null
  e.doc.dispatchEvent(new Event('pointerlockchange'))
  assert.equal(e.menus, 1)
})
