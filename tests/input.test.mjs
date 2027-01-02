import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Walk } from '../src/world.ts'
import { patch } from '../src/nav-patches.ts'
import { Gates } from '../src/gates.ts'
import { Ride } from '../src/surus.ts'

// A minimal stand-in for the few browser APIs used by the controls.
class Element extends EventTarget {
  style = {}
  classList = { toggle() {} }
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
  env.acts = env.calls = 0
  // Nobody looks at the dog.
  env.dog = {
    ready: false,
    open: false,
    show: () => (env.dog.open = true),
    pick: () => (env.dog.open = false),
    close: () => (env.dog.open = false),
  }
  env.ride = new Ride(walker, new Gates())
  env.ride.car.here = true
  env.input = controls(
    canvas,
    walker,
    menu,
    () => {},
    () => env.acts++,
    env.ride,
    () => env.calls++,
    undefined,
    env.dog,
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
test('G arabayı yalnız oyunda ve basış başına bir kez çağırır', async (t) => {
  const env = await setup(t)
  env.key('keydown', 'KeyG')
  assert.equal(env.calls, 0, 'menüde çağrıldı')
  env.input.start(true)
  env.key('keydown', 'KeyG')
  env.key('keydown', 'KeyG', { repeat: true })
  env.key('keydown', 'KeyG', { metaKey: true })
  env.key('keyup', 'KeyG')
  assert.equal(env.calls, 1)
})
test('Köpeğe bakarken kısa E kapıyı, basılı E çarkı açar, bırakınca komut gider', async (t) => {
  const env = await setup(t),
    log = []
  env.dog.ready = true
  for (const name of ['show', 'pick', 'close', 'turn', 'step', 'call']) {
    const own = env.dog[name]
    env.dog[name] = (...a) => {
      if (name !== 'close' || env.dog.open) log.push([name, ...a].join(' '))
      own?.(...a)
    }
  }
  env.input.start(true)
  await flush()
  env.key('keydown', 'KeyE')
  env.run(6)
  assert.equal(env.acts, 0, 'bırakmadan kapı açıldı')
  env.key('keyup', 'KeyE')
  assert.equal(env.acts, 1)
  assert.deepEqual(log, [])
  // Held, the mouse turns to an order and the view stands still.
  const { yaw } = env.walker,
    move = (x, y) =>
      env.doc.dispatchEvent(Object.assign(new Event('mousemove'), { movementX: x, movementY: y }))
  env.key('keydown', 'KeyE')
  env.key('keydown', 'KeyE', { repeat: true })
  env.run(20)
  move(30, 5)
  env.key('keydown', 'ArrowRight')
  env.run(20)
  env.key('keyup', 'ArrowRight')
  assert.equal(env.walker.yaw, yaw, 'çark açıkken bakış döndü')
  env.key('keyup', 'KeyE')
  assert.deepEqual(log.splice(0), ['show true', 'turn 30 5', 'step 1', 'pick'])
  assert.equal(env.acts, 1)
  move(30, 0)
  assert.notEqual(env.walker.yaw, yaw)
  // Whatever takes the keys away closes it without an order.
  for (const leave of [
    () => env.key('keydown', 'KeyM'),
    () => env.win.dispatchEvent(new Event('blur')),
    () => env.key('keydown', 'MetaLeft', { metaKey: true }),
  ]) {
    env.input.start(true)
    env.key('keydown', 'KeyE')
    env.run(20)
    leave()
    env.key('keyup', 'KeyE')
    assert.deepEqual(log.splice(0), ['show true', 'close'])
  }
  assert.equal(env.acts, 1)
  env.input.start(true)
  env.key('keydown', 'KeyH')
  env.key('keydown', 'KeyH', { repeat: true })
  assert.deepEqual(log, ['call'])
})
test('Menü ile oyun arasında 10 geçişte kilit, hız ve tuş sızmaz', async (t) => {
  const e = await setup(t)
  const exits = [
    () => e.key('keydown', 'KeyM'),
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
    exits[i % exits.length]()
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
test('Esc yalnız fareyi bırakır, menüyü M basış başına bir kez açar', async (t) => {
  const e = await setup(t)
  e.key('keydown', 'KeyM')
  assert.equal(e.menus, 0, 'oyun başlamadan')
  e.walker.spawn(512, 436, 0, 0, 0)
  e.input.start(true)
  await flush()
  e.key('keydown', 'KeyW')
  // The browser takes the key for itself and only ends the lock. Without a lock the page hears it.
  e.doc.exitPointerLock()
  e.key('keydown', 'Escape')
  assert.equal(e.menus, 0)
  assert.match(e.ids.hint.textContent, /Fareyi kilitlemek için sahneye tıkla/)
  assert(e.run(10) > 5, 'gezinti sürer')
  e.canvas.onpointerdown(mouse(100, 100))
  e.canvas.onpointerup(mouse(100, 100))
  e.canvas.onclick()
  await flush()
  assert.equal(e.doc.pointerLockElement, e.canvas)
  e.key('keydown', 'KeyM', { repeat: true })
  e.key('keydown', 'KeyM', { metaKey: true })
  assert.equal(e.menus, 0)
  e.key('keydown', 'KeyM')
  assert.equal(e.menus, 1)
  assert.equal(e.doc.pointerLockElement, null)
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
  // The mouse gets its lock back with a plain click, and losing that lock opens no menu either.
  e.canvas.onpointerup(finger(7, 910, 400))
  e.canvas.onpointerdown(mouse(100, 100))
  e.canvas.onpointerup(mouse(100, 100))
  e.canvas.onclick()
  await flush()
  assert.equal(e.doc.pointerLockElement, e.canvas)
  e.doc.pointerLockElement = null
  e.doc.dispatchEvent(new Event('pointerlockchange'))
  assert.equal(e.menus, 0)
})
test('Arabada tuşlar gaz, fren, direksiyon ve el freni olur, F ile binilir ve inilir', async (t) => {
  const e = await setup(t)
  e.walker.spawn(-250, 620, -44, -75, -14)
  const press = (code) => (e.key('keydown', code), e.key('keyup', code))
  press('KeyF')
  assert(!e.ride.inside, 'menüde binilmez')
  e.input.start(false)
  press('KeyF')
  assert.equal(e.ride.seat, 0)
  for (let k = 0; k < 120; k++) e.ride.update(1 / 60, e.input.feet())
  assert(e.ride.drives)
  const { x, y } = e.walker
  e.key('keydown', 'KeyW')
  e.key('keydown', 'KeyA')
  assert.deepEqual(e.input.feet(), { steer: -1, gas: 1, brake: 0, hand: false })
  assert.equal(e.input.update(1 / 60), false, 'arabada yürünmez')
  assert.deepEqual([e.walker.x, e.walker.y], [x, y])
  e.key('keyup', 'KeyW')
  e.key('keyup', 'KeyA')
  for (const code of ['ArrowDown', 'ArrowRight', 'Space']) e.key('keydown', code)
  assert.deepEqual(e.input.feet(), { steer: 1, gas: 0, brake: 1, hand: true })
  // The menu lets go of everything.
  e.key('keydown', 'KeyM')
  assert.deepEqual(e.input.feet(), { steer: 0, gas: 0, brake: 0, hand: false })
  e.input.start(false)
  press('KeyV')
  assert(e.ride.behind)
  press('KeyL')
  assert(e.ride.car.lamps)
  press('KeyF')
  for (let k = 0; k < 120; k++) e.ride.update(1 / 60)
  assert(!e.ride.inside)
})
test('Telefonda bir başparmak çevirir, öbürü gaza ve frene basar', async (t) => {
  const e = await setup(t)
  e.input.start(false)
  e.ride.seat = 0
  const { stick, gas, brake } = e.ids
  stick.onpointerdown(finger(1, 105, 65))
  gas.onpointerdown(finger(2, 10, 10))
  let feet = e.input.feet()
  assert(feet.steer > 0.9 && feet.gas === 1 && feet.brake === 0, JSON.stringify(feet))
  // Another finger on the same pedal does not let go of it.
  gas.onpointerdown(finger(3, 10, 10))
  gas.onpointerup(finger(3, 10, 10))
  assert.equal(e.input.feet().gas, 1)
  gas.onpointerup(finger(2, 10, 10))
  brake.onpointerdown(finger(4, 10, 10))
  stick.onpointermove(finger(1, 85, 65))
  feet = e.input.feet()
  assert(
    feet.gas === 0 && feet.brake === 1 && feet.steer > 0.2 && feet.steer < 0.3,
    JSON.stringify(feet),
  )
  // Turning the phone lets go of all of them.
  e.portrait.dispatchEvent(new Event('change'))
  assert.deepEqual(e.input.feet(), { steer: 0, gas: 0, brake: 0, hand: false })
})
