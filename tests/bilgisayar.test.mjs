import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera, Vector3 } from 'three'
import { open } from '../scripts/ev-glb.mjs'
import {
  BOOT,
  FANS,
  FLOOR,
  HALF,
  Machine,
  PANELS,
  SCREENS,
  STAND,
  SWITCH,
  Study,
  TOWER,
} from '../src/bilgisayar.ts'
import { Gates } from '../src/gates.ts'
import { patch } from '../src/nav-patches.ts'
import { Walk } from '../src/world.ts'

const buf = readFileSync('assets/walk.bin'),
  grid = patch(new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2)),
  setup = (...at) => {
    const walker = new Walk(grid)
    if (at.length) walker.spawn(...at)
    return { walker, study: new Study(walker) }
  },
  run = (thing, seconds, dt = 1 / 60) => {
    for (let t = 0; t < seconds; t += dt) thing.update(dt)
  },
  // Sits down and waits until one sits.
  seat = () => {
    const all = setup(150, 330, FLOOR, 0, -8)
    all.study.offer().act()
    run(all.study, 1.2)
    return all
  }

test('Bilgisayar yalnız odasında ve ona bakınca çağırır', () => {
  const words = (...at) => setup(...at).study.offer()?.text
  assert.equal(words(150, 330, FLOOR, 0, -8), 'Bilgisayarın başına geç')
  // The case stands to the right behind the chair.
  assert.equal(words(173, 307, FLOOR, 56, -14), 'Bilgisayarı aç')
  assert.equal(words(300, 290, FLOOR, 12, -14), 'Bilgisayarı aç')
  assert.equal(words(150, 330, FLOOR, 180, 0), undefined, 'arkası dönükken')
  assert.equal(words(150, 440, FLOOR, 0, 0), undefined, 'uzaktan')
  // The parents' bath and the child's room lie below, the cinema behind the landing.
  assert.equal(words(200, 345, 306, 0, 0), undefined, 'alt kattan')
  assert.equal(words(470, 471, FLOOR, -60, 0), undefined, 'sahanlıktan')
  // Before the door of the room it keeps quiet.
  const gates = new Gates()
  for (const x of [220, 250, 290])
    for (const y of [440, 480, 520])
      for (const yaw of [60, 90, 120]) {
        const { walker, study } = setup(x, y, FLOOR, yaw, 0)
        assert(gates.near(walker), 'kapı yok ' + [x, y, yaw])
        assert.equal(study.offer(), undefined, 'kapıda iki teklif ' + [x, y, yaw])
      }
})
test('Başına geçilir, etrafa bakılır, kalkınca aynı yerde yürünür', () => {
  const { walker, study } = setup(150, 330, FLOOR, 20, -8),
    eye = () => study.view(61, 1.6).position
  study.offer().act()
  let last = eye()
  assert(last.distanceTo(new Vector3((150 - 470) / 100, walker.eye / 100, (330 - 425) / 100)) < 0.8)
  for (let k = 0; k < 90; k++) {
    study.update(1 / 60)
    assert(eye().distanceTo(last) < 0.05, 'göz sıçradı')
    last = eye()
  }
  assert.equal(study.state, 'sit')
  // The eye sits lower than it stood, before the middle screen.
  assert(Math.abs(last.y - (FLOOR + 122) / 100) < 0.01 && Math.abs(last.x - (160 - 470) / 100) < 0.01)
  study.look(1.2, 0.3)
  assert(Math.abs(study.yaw - 1.2) < 1e-9 && study.pitch < 0)
  study.look(9, 0)
  assert(study.yaw < 2.8, 'boyun döndü')
  last = eye()
  study.back()
  for (let k = 0; k < 90; k++) {
    study.update(1 / 60)
    if (study.sitting) assert(eye().distanceTo(last) < 0.05, 'kalkarken sıçradı')
    if (study.sitting) last = eye()
  }
  assert.equal(study.sitting, false)
  assert.deepEqual([walker.x, walker.y, walker.z], [STAND.x, STAND.y, FLOOR])
  assert(
    last.distanceTo(new Vector3((walker.x - 470) / 100, walker.eye / 100, (walker.y - 425) / 100)) <
      0.03,
  )
  // From there the way out is free.
  walker.yaw = Math.PI
  for (let k = 0; k < 60; k++) walker.update(1 / 60, 0, 1, false, false, false)
  assert(walker.y > STAND.y + 60, 'masada sıkıştı ' + walker.y)
})
test('Kasanın düğmesi açar: fanlar hızlanır, ışık yanar, ısınır, kapanınca her şey durur', () => {
  const m = new Machine()
  run(m, 1)
  assert.deepEqual([m.rpm, m.glow, m.moves], [0, 0, false])
  m.press()
  assert.deepEqual(m.noises.splice(0), ['düğme'])
  run(m, 1.2)
  assert(m.rpm > 1300, 'açılışta hızlanmadı ' + m.rpm)
  assert(m.glow > 0.9 && m.power === 'açılıyor')
  run(m, BOOT)
  assert.equal(m.power, 'açık')
  assert.deepEqual(m.noises.splice(0), ['açılış'])
  run(m, 30)
  const calm = m.rpm
  assert(calm > 600 && calm < 1000 && m.heat > 36 && m.heat < 50, [calm, m.heat].join())
  m.torture = 25
  run(m, 20)
  assert(m.load > 0.9 && m.heat > 65 && m.rpm > calm * 1.5, [m.load, m.heat, m.rpm].join())
  m.mode = 'sessiz'
  run(m, 4)
  const quiet = m.rpm
  m.mode = 'tam'
  run(m, 4)
  assert(m.rpm > 1950 && quiet < 1150, [quiet, m.rpm].join())
  m.press()
  assert.equal(m.power, 'kapanıyor')
  m.press()
  run(m, 2)
  assert.equal(m.power, 'kapalı')
  run(m, 12)
  assert.deepEqual([m.rpm, m.card, m.glow, m.moves], [0, 0, 0, false])
  // Started again by itself.
  m.press()
  run(m, 7)
  m.stop(true)
  run(m, 9)
  assert.equal(m.power, 'açık')
})
test('Ekrana eğilince bütün ekran her biçimde görünür, parmak ekrandaki yerini bulur', () => {
  for (const [w, h, touch] of [
    [1440, 900],
    [1920, 1080],
    [1024, 1366],
    [844, 390, true],
    [667, 375, true],
    [390, 844, true],
  ]) {
    const { study } = seat(),
      aspect = w / h,
      fov = Math.min(87, Math.max(56, (2 * Math.atan(1.06 / aspect) * 180) / Math.PI)),
      name = w + '×' + h
    study.machine.press()
    study.aside = touch && w > h ? 128 / w : 0
    study.use()
    run(study, 0.8)
    assert(study.using && study.lean === 1)
    const { position, turn } = study.view(fov, aspect),
      camera = new PerspectiveCamera(fov, aspect)
    camera.position.copy(position)
    camera.quaternion.copy(turn)
    camera.updateMatrixWorld()
    const { x, y, z } = SCREENS[1]
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
      [0.3, 0.8],
    ]) {
      const at = new Vector3(
        (x + (2 * u - 1) * HALF[0] - 470) / 100,
        (z + (1 - 2 * v) * HALF[1]) / 100,
        (y - 425) / 100,
      ).project(camera)
      assert(Math.abs(at.x) < 0.92 && Math.abs(at.y) < 0.92, name + ' ekran taşıyor ' + [at.x, at.y])
      const hit = study.hit(at.x, at.y, fov, aspect)
      assert(Math.hypot(hit[0] - u, hit[1] - v) < 1e-3, name + ' ' + hit)
      // A button as wide as a finger stands beside it.
      if (study.aside)
        assert(((1 - Math.abs(at.x)) * w) / 2 >= 63 || u === 0.3, name + ' düğmeye yer yok')
    }
    // Looking around waits, and a step back leads to the chair first.
    study.look(1, 1)
    assert.equal(study.yaw, 0)
    study.back()
    assert(study.sitting && !study.using)
    run(study, 0.8)
    study.back()
    run(study, 1.2)
    assert(!study.sitting)
  }
})
test('Kapanan bilgisayar ekrandan koltuğa döndürür, ışınlanan masada kalmaz', () => {
  const { study } = seat(),
    { machine } = study
  assert.equal(study.offer().text, 'Bilgisayarı aç')
  study.offer().act()
  run(study, 6)
  assert.equal(study.offer().text, 'Ekranı kullan')
  study.look(1.2, 0)
  assert.equal(study.offer().text, 'Bilgisayarı kapat', 'kasaya bakınca')
  study.look(-3.4, 0)
  assert.equal(study.offer(), undefined, 'odaya bakınca')
  study.look(2.2, 0)
  study.offer().act()
  run(study, 1)
  assert(study.using)
  assert.equal(study.offer(), undefined)
  machine.stop()
  run(study, 3)
  assert(study.sitting && !study.close && study.lean === 0)
  study.leave()
  assert(!study.sitting)
})
test('Ekranlar, fanlar ve kasadaki küçük ekranlar modeldeki yerlerindedir', () => {
  const { nodes } = open(readFileSync('assets/Dag-Evi-2.glb')),
    points = (name) => {
      const { p } = nodes.find((n) => n.name === name).parts.get('Renk')
      return Array.from({ length: p.length / 3 }, (_, k) => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]])
    },
    far = (a, b) => Math.hypot(...a.map((v, k) => v - b[k])),
    lights = points('bilgisayar-isik'),
    steel = points('bilgisayar-ic'),
    // All the room has near the desk.
    room = points('Çatı | Yazılım çalışma odası').filter(([, y, z]) => y < 260 && z > FLOOR + 60),
    near = (all, at, much = 0.12) => all.some((p) => far(p, at) < much)
  for (const { x, y, z, turn } of SCREENS)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const a = (turn * Math.PI) / 180,
          corner = [x + s * HALF[0] * Math.cos(a), y + s * HALF[0] * Math.sin(a), z + t * HALF[1]]
        assert(near(room, corner), 'ekran köşesi ' + corner)
      }
  // Nothing is painted on the dark glass.
  for (const { x, y, z, turn } of SCREENS) {
    const a = (turn * Math.PI) / 180,
      before = room.filter((p) => {
        const [dx, dy] = [p[0] - x, p[1] - y],
          deep = dy * Math.cos(a) - dx * Math.sin(a),
          aside = dx * Math.cos(a) + dy * Math.sin(a)
        return (
          deep > 0.04 && deep < 1 && Math.abs(aside) < HALF[0] - 1 && Math.abs(p[2] - z) < HALF[1] - 1
        )
      })
    assert.equal(before.length, 0, 'ekranda resim kaldı')
  }
  for (const { at, r, side } of FANS) {
    const middle = [TOWER.x + at[0], TOWER.y + at[1], TOWER.z + at[2]],
      ring = lights.filter((p) => {
        const deep = side ? middle[0] - p[0] : p[1] - middle[1]
        return (
          Math.abs(deep - 0.45) < 0.03 && Math.abs(far(p, middle) - Math.hypot(r + 0.1, 0.45)) < 0.05
        )
      })
    assert(ring.length >= 40, 'fan halkası ' + at + ' ' + ring.length)
  }
  const { cover } = PANELS
  for (const y of cover.y)
    for (const z of cover.z)
      assert(near(steel, [TOWER.x + cover.x, TOWER.y + y, TOWER.z + z]), 'kapak ekranı ' + [y, z])
  assert(near(room, [SWITCH.x + 1.3, SWITCH.y, SWITCH.z + 0.5], 0.2), 'düğme yok')
  // What shines there is a node of its own, so it can go dark.
  assert(lights.length > 1500 && steel.length > 2000, [lights.length, steel.length].join())
})
