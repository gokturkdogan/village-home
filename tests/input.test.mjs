import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Walk } from '../src/world.ts'

// A minimal stand-in for the few browser APIs used by the controls.
class Element extends EventTarget {
  style = {}
  attributes = {}
  textContent = ''
  setAttribute(k, v) {
    this.attributes[k] = v
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 130, height: 130 }
  }
  focus() {}
  setPointerCapture() {}
}
const buf = readFileSync('assets/walk.bin')
const grid = new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)
const flush = () => new Promise((r) => setImmediate(r))
async function setup(t, { reduced = false, deny = false } = {}) {
  const keep = ['window', 'document', 'matchMedia'].map((k) => [k, globalThis[k]])
  t.after(() => keep.forEach(([k, v]) => (globalThis[k] = v)))
  const ids = {},
    canvas = new Element(),
    win = new EventTarget(),
    doc = new EventTarget()
  const env = { canvas, win, doc, deny, requests: 0, menus: 0, ids }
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
  globalThis.matchMedia = (q) => ({ matches: q.includes('reduced-motion') && reduced })
  const { controls } = await import('../src/input.ts')
  const walker = new Walk(grid)
  const menu = () => {
    env.menus++
    env.input.stop()
  }
  env.input = controls(canvas, walker, menu, menu, () => {})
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
const mouse = (clientX, clientY) => ({ pointerId: 1, pointerType: 'mouse', clientX, clientY })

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
