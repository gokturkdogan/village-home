// Browser regression checks on the production build. One line per group, details only on failure.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { cevrimdisi } from './cevrimdisi.mjs'
import { openBrowser, wait } from './surucu.mjs'

const args = process.argv.slice(2),
  photo = args.includes('--foto'),
  remote = args.find((a) => a.startsWith('--adres='))?.slice(8),
  chosen = args.filter((a) => !a.startsWith('--')),
  port = Number(process.env.PORT) || 4197,
  url = remote ? new URL('/', remote).href : `http://127.0.0.1:${port}/`
const phone = { size: [390, 844], phone: true, safe: [47, 0, 34, 0] },
  wide = { size: [844, 390], phone: true, safe: [0, 47, 21, 47] }
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const visible = (id) => document.getElementById(id).checkVisibility({ checkOpacity: true })
const pick = (name) =>
  [...document.querySelectorAll('#groups button')].find((b) => b.textContent === name).click()
let browser
// The twelve doors of the house come first in the list, then the garden gates and the shutter. The
// doors of the laundry come after the two of the sauna.
const HOUSE = 12,
  SHUTTER = HOUSE + 2,
  CUPBOARDS = HOUSE + 5
const gateState = (i) => {
  const { swing, goal } = window.ev.gates.all[i],
    act = document.getElementById('act')
  const text = act.checkVisibility() ? act.innerText.replace(/\s+/g, ' ').trim() : ''
  return { swing, goal, text }
}
// In from the terrace, on into the hot room and back out, with E and W only.
async function saunaWalk({ ok }) {
  const p = await browser.page()
  const at = () => p.eval(() => [window.ev.walker.x, window.ev.walker.y])
  const doorway = async (i, from, yaw, name, held, passed, shot) => {
    await p.eval((x, y, yaw) => window.ev.walker.spawn(x, y, -33, yaw, -4), ...from, yaw)
    await wait(150)
    const g = await p.eval(gateState, i)
    ok(g.text === 'E ' + name + ' aç' && !g.swing, name + ' ' + JSON.stringify(g))
    if (photo) await p.photo(shot)
    await p.key('down', 'KeyW')
    // A busy machine walks slower. Once at the door, keep pushing for a moment.
    const near = Date.now() + 4000
    while (!held(...(await at())) && Date.now() < near) await wait(20)
    await wait(400)
    ok(!passed(...(await at())) && held(...(await at())), name + ' kapalıyken: ' + (await at()))
    await p.press('KeyE')
    const limit = Date.now() + 4000
    while (!passed(...(await at())) && Date.now() < limit) await wait(20)
    ok(passed(...(await at())), name + ' açıkken geçilmedi: ' + (await at()))
    await p.key('up', 'KeyW')
    ok(
      await p.until((n) => window.ev.gates.all[n].swing === window.ev.gates.all[n].goal, [i], 4000),
      name + ' açılmadı',
    )
  }
  await p.click('#start')
  await doorway(
    HOUSE + 3,
    [-954, -1154],
    -90,
    'Sauna kapısını',
    (x) => x < -1024,
    (x) => x < -1124,
    'kapi-sauna',
  )
  ok((await p.state()).place === 'Bahçe · Sauna dinlenme odası', 'ad: ' + (await p.state()).place)
  await doorway(
    HOUSE + 4,
    [-1119, -1260],
    0,
    'Sıcak oda kapısını',
    (x, y) => y < -1320,
    (x, y) => y < -1420,
    'kapi-sicak-oda',
  )
  ok((await p.state()).place === 'Bahçe · Sauna', 'ad: ' + (await p.state()).place)
  if (photo) await p.photo('sauna-sicak-oda')
  // Back out through both open doors.
  for (const [x, y, yaw, axis, edge] of [
    [-1119, -1460, 180, 1, -1230],
    [-1224, -1154, 90, 0, -964],
  ]) {
    await p.eval((x, y, yaw) => window.ev.walker.spawn(x, y, -33, yaw, -4), x, y, yaw)
    await p.key('down', 'KeyW')
    const limit = Date.now() + 5000
    while ((await at())[axis] < edge && Date.now() < limit) await wait(20)
    await p.key('up', 'KeyW')
    ok((await at())[axis] >= edge, 'dışarı çıkılmadı: ' + (await at()))
  }
  return p
}
// Desktop: a closed gate holds, E opens it, W walks through and E closes it behind.
async function gateWalk({ ok }, i, x, name) {
  const p = await browser.page()
  const settled = () =>
    p.until(
      (n) => {
        const g = window.ev.gates.all[n]
        return g.swing === g.goal
      },
      [i],
      4000,
    )
  await p.click('#start')
  await p.eval((x) => window.ev.walker.spawn(x, 1640, 0, 180, -4), x)
  await wait(120)
  let g = await p.eval(gateState, i)
  ok(g.text === 'E ' + name + ' aç' && !g.swing, 'yakında: ' + JSON.stringify(g))
  if (photo) await p.photo('kapi-' + i + '-kapali')
  await p.key('down', 'KeyW')
  await wait(700)
  ok((await p.state()).y < 1705, 'kapalıyken geçildi')
  await p.press('KeyE')
  ok(await p.until(() => window.ev.walker.y > 1780, [], 4000), 'açıkken geçilmedi')
  await p.key('up', 'KeyW')
  ok(await settled(), 'açılmadı')
  g = await p.eval(gateState, i)
  ok(g.swing > 1.4, 'açık: ' + JSON.stringify(g))
  // Outside, clear of the swing, looking back at the house.
  await p.eval((x) => {
    window.ev.walker.spawn(x, 1895, 0, 0, 0)
    window.dispatchEvent(new Event('resize')) // draws the new view for the photo
  }, x)
  await wait(120)
  g = await p.eval(gateState, i)
  ok(g.text === 'E ' + name + ' kapat', 'dışarıda: ' + JSON.stringify(g))
  if (photo) await p.photo('kapi-' + i + '-acik')
  await p.press('KeyE')
  ok(await settled(), 'kapanmadı')
  ok((await p.eval(gateState, i)).swing === 0, 'kapanışta aralık kaldı')
  if (photo) await p.photo('kapi-' + i + '-disaridan')
  await p.eval(() => window.ev.walker.spawn(271, 1360, 0, 180, 0))
  await wait(300)
  const count = () => p.eval(() => window.ev.renderer.info.render.frame),
    before = await count()
  await wait(250)
  ok((await count()) === before, 'kapandıktan sonra çizim sürüyor')
  ok((await p.eval(gateState, i)).text === '', 'uzakta düğme açık')
  return p
}
// Each door of the house from both sides: it holds while closed, E opens it away from the
// visitor, W walks through and E closes it behind them.
async function houseWalk({ ok }, ...which) {
  const p = await browser.page()
  await p.click('#start')
  for (const [i, name, axis, line, from] of [
    [0, 'Giriş kapısını', 'y', 945, (way) => [271, 945 - way * 85, 0, way > 0 ? 180 : 0]],
    [1, 'Teras kapısını', 'y', -96, (way) => [513, -96 - way * 85, 0, way > 0 ? 180 : 0]],
    [2, 'WC kapısını', 'x', 891.5, (way) => [891.5 - way * 60, 768, 0, way * 90]],
    [3, 'Garaj kapısını', 'x', -97.5, (way) => [-97.5 - way * 85, 756, 0, way * 90]],
    [4, 'Vestiyer kapısını', 'y', 621, (way) => [271, 621 - way * 85, 0, way > 0 ? 180 : 0]],
    [5, 'Çocuk odası kapısını', 'y', 389.5, (way) => [184, 389 - way * 85, 306, way > 0 ? 180 : 0]],
    [6, 'Ebeveyn odası kapısını', 'y', 389.5, (way) => [332, 389 - way * 85, 306, way > 0 ? 180 : 0]],
    [7, 'Giyinme odası kapısını', 'y', 306.5, (way) => [795, 306 - way * 85, 306, way > 0 ? 180 : 0]],
    [8, 'Ebeveyn banyosu kapısını', 'y', 638.5, (way) => [795, 638 - way * 85, 306, way > 0 ? 180 : 0]],
    [9, 'Ortak banyo kapısını', 'y', 615.5, (way) => [154, 615 - way * 85, 306, way > 0 ? 180 : 0]],
    [10, 'Çalışma odası kapısını', 'x', 338, (way) => [338 - way * 75, 480, 612, way * 90]],
    [11, 'Sinema odası kapısını', 'x', 606, (way) => [606 - way * 75, 480, 612, way * 90]],
  ].filter(([i]) => which.includes(i)))
    for (const way of [1, -1]) {
      const label = name + ' ' + way + ' ',
        past = async () => ((await p.eval((a) => window.ev.walker[a], axis)) - line) * way,
        still = () =>
          p.until((n) => window.ev.gates.all[n].swing === window.ev.gates.all[n].goal, [i], 4000)
      await p.eval((...v) => window.ev.walker.spawn(...v, -4), ...from(way))
      await wait(150)
      let g = await p.eval(gateState, i)
      ok(g.text === 'E ' + name + ' aç' && !g.swing, label + JSON.stringify(g))
      await p.key('down', 'KeyW')
      await wait(500)
      ok((await past()) < -16, label + 'kapalıyken geçildi ' + (await past()))
      if (photo && way > 0) await p.photo('ev-kapi-' + i + '-kapali')
      await p.press('KeyE')
      const limit = Date.now() + 4000
      while ((await past()) < 45 && Date.now() < limit) await wait(20)
      ok((await past()) >= 45, label + 'açıkken geçilmedi ' + (await past()))
      await p.key('up', 'KeyW')
      ok(await still(), label + 'açılmadı')
      g = await p.eval(gateState, i)
      ok(g.swing * way > 1.4, label + 'yanlış yöne açıldı ' + g.swing)
      // Back where the walk began, clear of the swing.
      await p.eval((...v) => window.ev.walker.spawn(...v, -4), ...from(way))
      await wait(150)
      if (photo) await p.photo('ev-kapi-' + i + (way > 0 ? '-acik' : '-acik-geri'))
      ok((await p.eval(gateState, i)).text === 'E ' + name + ' kapat', label + 'kapat düğmesi yok')
      await p.press('KeyE')
      ok(await still(), label + 'kapanmadı')
      ok((await p.eval(gateState, i)).swing === 0, label + 'aralık kaldı')
    }
  // Upstairs right above a door nothing answers.
  await p.eval(() => window.ev.walker.spawn(271, 560, 306, 180, 0))
  await wait(150)
  ok(!(await p.eval(gateState, 4)).text.includes('Vestiyer'), 'üst katta kapı düğmesi')
  return p
}
// The garage shutter from inside: it holds while closed, E raises it, W walks out below it.
async function shutterWalk({ ok, note }) {
  const p = await browser.page()
  const look = () =>
    p.eval((n) => {
      const { lift, goal } = window.ev.gates.all[n],
        node = window.ev.scene.getObjectByName('garaj-kepenk'),
        act = document.getElementById('act')
      return {
        lift,
        goal,
        height: Math.round(node.position.y * 100),
        text: act.checkVisibility() ? act.innerText.replace(/\s+/g, ' ').trim() : '',
      }
    }, SHUTTER)
  const settled = () =>
    p.until(
      (n) => {
        const g = window.ev.gates.all[n]
        return g.lift === g.goal
      },
      [SHUTTER],
      6000,
    )
  const stand = (...at) =>
    p.eval(
      (...v) => {
        window.ev.walker.spawn(...v)
        window.dispatchEvent(new Event('resize'))
      },
      ...at,
    )
  await p.click('#start')
  await stand(-340, 870, -44, 180, -2)
  await wait(150)
  let g = await look()
  ok(g.text === 'E Garaj kepengini aç' && !g.lift, 'içeride: ' + JSON.stringify(g))
  if (photo) await p.photo('kepenk-kapali')
  await p.key('down', 'KeyW')
  await wait(500)
  ok((await p.state()).y < 916, 'kapalıyken geçildi')
  const start = Date.now()
  await p.press('KeyE')
  ok(await p.until(() => window.ev.walker.y > 1000, [], 8000), 'açıkken geçilmedi')
  note('açılıp geçme ' + ((Date.now() - start) / 1000).toFixed(1) + ' sn')
  await p.key('up', 'KeyW')
  ok(await settled(), 'açılmadı')
  await stand(-496, 1180, -46, 0, 0)
  await wait(150)
  g = await look()
  ok(g.text === 'E Garaj kepengini kapat' && g.height === 238, 'dışarıda: ' + JSON.stringify(g))
  if (photo) await p.photo('kepenk-acik')
  // Someone below it keeps it up. Stepping away lets it come down.
  await stand(-496, 931, -44, 0, 0)
  await p.press('KeyE')
  await wait(1200)
  g = await look()
  ok(g.lift === 188 && g.height === 188, 'altında biri varken: ' + JSON.stringify(g))
  await stand(-496, 1180, -46, 0, 0)
  await p.eval((n) => window.ev.gates.all[n].toggle(), SHUTTER)
  await wait(50)
  await p.press('KeyE')
  ok(await settled(), 'kapanmadı')
  g = await look()
  ok(g.lift === 0 && g.height === 0, 'kapanış: ' + JSON.stringify(g))
  if (photo) await p.photo('kepenk-disaridan')
  await wait(300)
  const count = () => p.eval(() => window.ev.renderer.info.render.frame),
    before = await count()
  await wait(250)
  ok((await count()) === before, 'kapandıktan sonra çizim sürüyor')
  return p
}

// ok(condition, what was measured) and note(short fact for the summary line)
const groups = {
  async konum({ ok, note }) {
    const p = await browser.page()
    const bad = await p.eval(async () => {
      const el = (i) => document.getElementById(i),
        out = [],
        list = [...document.querySelectorAll('#groups button')]
      if (list.length !== 28 || document.querySelectorAll('#groups section').length !== 5)
        out.push('düğme/grup ' + list.length)
      for (const b of list) {
        el('choose').click()
        b.click()
        const want = b.closest('section').querySelector('h3').textContent + ' · ' + b.textContent,
          got = el('floor').textContent + el('room').textContent
        if (got !== want) out.push(want + ' yerine ' + got)
        if (
          document.body.dataset.state !== 'playing' ||
          document.activeElement.id !== 'world' ||
          el('locations').open
        )
          out.push(want + ': durum/odak/pencere yanlış')
        el('spot').click()
        const now = [...document.querySelectorAll('[aria-current]')]
        if (now.length !== 1 || now[0] !== b || document.activeElement !== b)
          out.push(want + ': vurgu yanlış')
        el('close').click()
        await new Promise((r) => requestAnimationFrame(r))
      }
      return out
    })
    ok(!bad.length, bad.join('; '))
    await p.eval(() => window.ev.walker.spawn(500, -400, -30))
    await p.eval(() => document.getElementById('spot').click())
    const here = await p.eval(() => [
      document.getElementById('here').textContent,
      document.querySelectorAll('[aria-current]').length,
    ])
    ok(here[0] === 'Buradasın: Bahçe · Arka bahçe' && !here[1], 'listede olmayan bölge: ' + here)
    await p.click('#home')
    const s = await p.state()
    ok(s.x === 560 && s.y === 560 && s.state === 'playing', 'başlangıca dönüş ' + [s.x, s.y, s.state])
    note('28 konum')
    return p
  },
  async klavye({ ok }) {
    const p = await browser.page(),
      order = []
    for (let i = 0; i < 5; i++) {
      await p.press('Tab')
      order.push((await p.state()).focus)
    }
    ok(order.join() === 'spot,expand,start,choose,tune', 'Tab sırası ' + order)
    await p.eval(() => document.getElementById('choose').focus())
    await p.press('Enter')
    let s = await p.state()
    ok(s.dialog === 'locations' && s.focus === 'Salon', 'Enter ile konum ' + [s.dialog, s.focus])
    await p.press('Escape')
    s = await p.state()
    ok(!s.dialog && s.focus === 'choose', 'Esc sonrası odak ' + s.focus)
    await p.eval(() => document.getElementById('start').focus())
    await p.press('Enter')
    ok((await p.state()).state === 'playing', 'Enter başlatmadı')
    await p.press('Escape')
    s = await p.state()
    ok(s.state === 'menu' && s.focus === 'start', 'oyunda Esc ' + [s.state, s.focus])
    return p
  },
  async masaustu({ ok }) {
    const p = await browser.page({
      init: () => {
        window.asked = 0
        const real = HTMLCanvasElement.prototype.requestPointerLock
        HTMLCanvasElement.prototype.requestPointerLock = function () {
          window.asked++
          return window.deny ? Promise.reject(new Error('ret')) : real.call(this)
        }
      },
    })
    ok((await p.eval(() => window.asked)) === 0, 'açılışta kilit istendi')
    const exits = {
      Esc: () => p.press('Escape'),
      M: () => p.press('KeyM'),
      kilit: () => p.eval(() => document.exitPointerLock()),
      odak: () => p.eval(() => void window.dispatchEvent(new Event('blur'))),
      sekme: () =>
        p.eval(() => {
          Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
          document.dispatchEvent(new Event('visibilitychange'))
          delete document.hidden
        }),
      Duraklat: () => p.eval(() => document.getElementById('pause').click()),
    }
    for (const [name, leave] of Object.entries(exits)) {
      await p.click('#start')
      await wait(150)
      ok((await p.state()).lock, name + ' öncesi kilit yok')
      await p.key('down', 'KeyW')
      await wait(200)
      const a = await p.state()
      await leave()
      await wait(120)
      const b = await p.state()
      await wait(150)
      const c = await p.state()
      ok(
        a.speed > 50 && b.state === 'menu' && !b.lock && near(b, c) === 0,
        name + ' ' + JSON.stringify([a.speed, b.state, b.lock, near(b, c)]),
      )
      await p.key('up', 'KeyW')
      await p.eval(() => document.querySelector('dialog[open]')?.close())
    }
    await p.eval(() => (window.deny = true))
    await p.click('#start')
    await wait(120)
    const a = await p.state()
    await p.mouse('mouseMoved', 700, 300)
    await p.mouse('mousePressed', 700, 300, 1)
    await p.mouse('mouseMoved', 800, 300, 1)
    await p.mouse('mouseReleased', 800, 300)
    await wait(60)
    const b = await p.state()
    ok(!b.lock && b.yaw - a.yaw > 0.3, 'kilit reddinde sürükleme ' + (b.yaw - a.yaw))
    await p.eval(() => (window.deny = false))
    await p.click([700, 300])
    await wait(150)
    ok((await p.state()).lock, 'sahneye tıklama kilidi geri almadı')
    return p
  },
  async dokunma({ ok }) {
    const p = await browser.page(phone),
      [x, y] = await p.center('#start').then(async () => {
        await p.tap('#start')
        return p.center('#stick')
      })
    const walk = async () => {
      if ((await p.state()).state !== 'playing') await p.tap('#start')
      await p.eval(() => window.ev.walker.spawn(271, 1500, 0, 0, 0))
      await p.touch(1, ...(await p.center('#stick')).map((v, i) => v - i * 20))
      await p.touch(1, ...(await p.center('#stick')).map((v, i) => v - i * 45))
      await p.touch(2, 300, 400)
      await p.touch(2, 280, 400)
      await wait(250)
      return p.state()
    }
    const rest = async (name, menu) => {
      await wait(250)
      const a = await p.state()
      await wait(200)
      const b = await p.state()
      ok(
        b.speed < 1 && near(a, b) < 1 && !b.stick && (b.state === 'menu') === menu,
        name + ' ' + JSON.stringify([b.speed, b.stick, b.state]),
      )
    }
    let s = await walk()
    ok(s.speed > 170 && s.yaw < -0.05, 'yürü + bak ' + [s.speed, s.yaw])
    await p.tap('#sprint', 3)
    await wait(250)
    s = await p.state()
    ok(s.run && s.speed > 300, 'joystick basılıyken Koş ' + [s.run, s.speed])
    await p.lift(1)
    await p.lift(2)
    await rest('parmaklar kalkınca', false)
    await walk()
    await p.cancel()
    await rest('pointercancel', false)
    for (const id of ['#pause', '#spot']) {
      await walk()
      await p.tap(id, 3)
      await rest('joystick basılıyken ' + id, true)
      await p.cancel()
      await p.eval(() => document.querySelector('dialog[open]')?.close())
    }
    await walk()
    await p.eval(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
      document.dispatchEvent(new Event('visibilitychange'))
      delete document.hidden
    })
    await rest('uygulama değişimi', true)
    await p.cancel()
    s = await walk()
    await p.resize(844, 390)
    await rest('ekran dönmesi', false)
    ok(Math.abs((await p.state()).yaw - s.yaw) < 0.01, 'dönünce bakış zıpladı')
    await p.cancel()
    await p.tap('#pause')
    ok((await p.state()).state === 'menu', 'döndükten sonra Duraklat çalışmadı')
    await p.resize(390, 844)
    await p.tap('#start')
    const [sx, sy] = await p.center('#spot')
    await p.touch(1, sx, sy)
    await p.touch(2, 300, sy)
    for (let i = 1; i < 9; i++) await p.touch(1, sx - i * 6, sy + i * 20)
    await p.cancel()
    ok((await p.state()).zoom === 1, 'oyunda sayfa yakınlaştı')
    ok(x && y, 'joystick görünmüyor')
    return p
  },
  'kapi-bahce': (t) => gateWalk(t, HOUSE, 271, 'Bahçe kapısını'),
  'kapi-arac': (t) => gateWalk(t, HOUSE + 1, -496, 'Araç kapısını'),
  'kapi-ev-dis': (t) => houseWalk(t, 0, 1),
  'kapi-ev-ic': (t) => houseWalk(t, 2, 3, 4),
  'kapi-garaj': shutterWalk,
  'kapi-sauna': saunaWalk,
  'kapi-ust-hol': (t) => houseWalk(t, 5, 6, 9),
  'kapi-ust-ebeveyn': (t) => houseWalk(t, 7, 8),
  'kapi-cati': (t) => houseWalk(t, 10, 11),
  // The four doors of the laundry upstairs. Each opens alone, toward the visitor, who steps back
  // from it and may walk on to the machines.
  async 'kapi-dolap'({ ok }) {
    const p = await browser.page(),
      doors = () => p.eval((n) => window.ev.gates.all.slice(n).map((g) => g.swing), CUPBOARDS),
      still = (i) =>
        p.until((n) => window.ev.gates.all[n].swing === window.ev.gates.all[n].goal, [i], 4000),
      walker = () => p.eval(() => [window.ev.walker.x, window.ev.walker.y])
    await p.click('#start')
    // From the middle of the hall, then as close as one can get.
    for (const [k, [name, y]] of [
      ['Sol dolap kapağını', 587],
      ['Çamaşır makinesi kapağını', 534],
      ['Kurutma makinesi kapağını', 470],
      ['Sağ dolap kapağını', 417],
    ].entries())
      for (const [x, from] of [
        [120, 502],
        [26, Math.max(424, Math.min(584, y))],
      ]) {
        const label = [name, x].join(' ') + ' ',
          i = CUPBOARDS + k,
          yaw = (Math.atan2(-6 - x, from - y) * 180) / Math.PI
        await p.eval((...v) => window.ev.walker.spawn(...v), x, from, 306, yaw, -12)
        await wait(150)
        let g = await p.eval(gateState, i)
        ok(g.text === 'E ' + name + ' aç' && !g.swing, label + JSON.stringify(g))
        if (photo) await p.photo('kapi-dolap-' + k + '-' + x + '-kapali')
        await p.press('KeyE')
        ok(await still(i), label + 'takıldı ' + (await walker()))
        ok(
          (await doors()).every((v, n) => v === (n === k ? 1.5 : 0)),
          label + 'yalnız açılmadı ' + (await doors()),
        )
        ok((await walker())[0] >= x - 0.01, label + 'geri çekilmedi ' + (await walker()))
        if (photo) await p.photo('kapi-dolap-' + k + '-' + x + '-acik')
        await p.eval((...v) => window.ev.walker.spawn(...v), 120, 502, 306, yaw, -12)
        await p.eval((n) => window.ev.gates.all[n].toggle(window.ev.walker), i)
        ok(await still(i), label + 'kapanmadı')
        ok(
          (await doors()).every((v) => v === 0),
          label + 'aralık kaldı ' + (await doors()),
        )
      }
    // With the back to them none answers.
    await p.eval(() => window.ev.walker.spawn(130, 502, 306, 90, -8))
    await wait(150)
    ok(!(await p.eval(gateState, CUPBOARDS)).text.includes('kapağını'), 'sırtı dönükken düğme')
    return p
  },
  // A second finger opens the gate while the left thumb keeps walking.
  async 'kapi-telefon'({ ok }) {
    const p = await browser.page(phone)
    await p.tap('#start')
    await p.eval(() => window.ev.walker.spawn(271, 1570, 0, 180, -4))
    await wait(150)
    const g = await p.eval(gateState, HOUSE)
    ok(g.text === 'Bahçe kapısını aç', 'düğme: ' + g.text)
    if (photo) await p.photo('kapi-telefon')
    const [x, y] = await p.center('#stick')
    await p.touch(1, x, y - 20)
    await p.touch(1, x, y - 50)
    await p.tap('#act', 2)
    ok(await p.until(() => window.ev.walker.y > 1760, [], 5000), 'kapıdan geçilmedi')
    ok((await p.state()).state === 'playing', 'oyun durdu')
    await p.lift(1)
    return p
  },
  async hibrit({ ok }) {
    const own = await openBrowser(url, [
      '--blink-settings=primaryPointerType=4,availablePointerTypes=6',
    ])
    try {
      const p = await own.page()
      await p.click('#start')
      await wait(200)
      const a = await p.state()
      for (let i = 0; i < 7; i++) {
        await p.touch(1, 900 + i * 10, 400)
        await wait(25)
      }
      const b = await p.state(),
        turn = b.yaw - a.yaw
      await p.lift(1)
      ok(
        a.lock && !b.lock && b.state === 'playing' && turn > 0.1 && turn < 0.3,
        'dokunma fareyi devralmadı ' + JSON.stringify([a.lock, b.lock, b.state, turn]),
      )
      await p.click([700, 300])
      await wait(150)
      ok((await p.state()).lock, 'fare kilidi geri almadı')
      ok(!p.errors.length, p.errors.join(' | '))
    } finally {
      await own.close()
    }
  },
  async yerlesim({ ok, note }) {
    const sizes = {
      '1366x768': 0,
      '390x844': [47, 0, 34, 0],
      '844x390': [0, 47, 21, 47],
      '932x430': [0, 59, 21, 59],
      // Dynamic Island: the inset is the island and the clock, or the island on its side.
      '402x874': [62, 0, 34, 0],
      '874x402': [0, 62, 20, 62],
      '320x568': [0, 0, 0, 0],
      '568x320': [0, 0, 0, 0],
      '768x1024': [24, 0, 20, 0],
      '1180x820': [24, 0, 20, 0],
    }
    const audit = ([top, right, bottom, left]) => {
      const box = document.querySelector('dialog[open]') ?? document,
        out = [],
        seen = []
      for (const e of box.querySelectorAll(
        'button, input, h1, h2, h3, p, kbd, .touch-note, #where, #stick, .setting span',
      )) {
        if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue
        const r = e.getBoundingClientRect(),
          name = e.id || e.textContent.trim().slice(0, 18),
          font = parseFloat(getComputedStyle(e).fontSize)
        if (!r.width) continue
        // List buttons have a clear 10 px margin around their text.
        const slack = box === document ? 1 : 11
        const scrolls = box !== document && box.scrollHeight > box.clientHeight
        if (
          r.left < left - slack ||
          r.right > innerWidth - right + slack ||
          (!scrolls && (r.top < top - 1 || r.bottom > innerHeight - bottom + 1))
        )
          out.push(name + ' güvenli alanın dışında')
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === 'hidden')
          out.push(name + ' kesik')
        if (font < 13.5 && e.textContent.trim()) out.push(name + ' yazısı ' + font)
        if (!e.matches('button, input, #stick')) continue
        const area = e.type === 'checkbox' ? e.closest('label').getBoundingClientRect() : r
        if (Math.min(area.width, area.height) < 44) out.push(name + ' küçük')
        if (box === document)
          for (const [other, o] of seen)
            if (r.left < o.right && o.left < r.right && r.top < o.bottom && o.top < r.bottom)
              out.push(name + ' × ' + other)
        seen.push([name, r])
      }
      if (document.documentElement.scrollWidth > innerWidth) out.push('sayfa taşıyor')
      if (box !== document) {
        const r = box.getBoundingClientRect()
        if (
          r.left < left ||
          r.top < top ||
          r.right > innerWidth - right ||
          r.bottom > innerHeight - bottom
        )
          out.push('pencere güvenli alanın dışında')
      }
      return out
    }
    const queue = Object.entries(sizes)
    const work = async () => {
      for (let next; (next = queue.shift()); ) {
        const [name, safe] = next,
          p = await browser.page({
            size: name.split('x').map(Number),
            phone: !!safe,
            safe: safe || undefined,
          }),
          see = async (step) => {
            await wait(120)
            const bad = await p.eval(audit, safe || [0, 0, 0, 0])
            ok(!bad.length, `${name} ${step}: ${bad.join(', ')}`)
            if (photo) await p.photo(`yerlesim-${name}-${step}`)
          }
        await see('menü')
        await p.eval(() => document.getElementById('tune').click())
        await see('ayarlar')
        await p.eval(() => document.getElementById('settingsClose').click())
        await p.eval(() => document.getElementById('choose').click())
        await see('konum')
        await p.eval(pick, 'Garaj ve atölye')
        await see('oyun')
        await p.eval(() => window.ev.walker.spawn(-496, 1150, 0, 0, 0))
        // The open shutter has the longest label.
        await p.until(() => document.getElementById('act').checkVisibility())
        await p.eval(() => document.getElementById('act').click())
        await see('kapı')
        ok(!p.errors.length, name + ' ' + p.errors.join(' | '))
        await p.close()
      }
    }
    await Promise.all([work(), work(), work()])
    note(Object.keys(sizes).length + ' ekran × 5 durum')
  },
  async yukleme({ ok, note }) {
    const model = 'dist/world/' + readdirSync('dist/world').find((f) => f.startsWith('ev-')),
      half = readFileSync(model).subarray(0, statSync(model).size / 2)
    const cases = {
      'model 404': [['/world/ev-', 404], /^Ev modeli yüklenemedi \(HTTP 404\)/],
      'ağ yok': [['/world/ev-', 'fail'], /^Ev modeli indirilemedi/],
      'bozuk paket': [
        [
          '/world/ev-',
          Buffer.concat([Buffer.from([31, 139, 8, 0, 0, 0, 0, 0, 0, 3]), Buffer.alloc(5000, 7)]),
        ],
        /^Ev modeli (bozuk|eksik) indi/,
      ],
      'yarım paket': [['/world/ev-', half], /^Ev modeli (bozuk|eksik) indi/],
      'zemin yok': [['/world/zemin-', 404], /^Yürüyüş verisi yüklenemedi/],
      'ufuk yok': [['/world/ufuk-', 404], /^Dağ manzarası yüklenemedi/],
    }
    const failed = async (p, name, text) => {
      ok(
        await p.until(() => document.getElementById('retry')?.hidden === false),
        name + ': yeniden deneme çıkmadı',
      )
      const [msg, focus, actions] = await p.eval(() => [
        document.getElementById('status').textContent,
        document.activeElement.id,
        document.getElementById('actions').checkVisibility(),
      ])
      ok(text.test(msg) && focus === 'retry' && !actions, name + ': ' + [msg, focus, actions])
    }
    await Promise.all(
      Object.entries(cases).map(async ([name, [route, text]]) => {
        const p = await browser.page({ routes: [route], go: false })
        await p.open()
        await failed(p, name, text)
        if (name === 'model 404') {
          p.routes.length = 0
          await p.eval(() => document.getElementById('retry').click())
          await wait(200)
          ok(await p.menu(), 'yeniden deneme açmadı')
        }
        await p.close()
      }),
    )
    const flat = await openBrowser(url, ['--disable-3d-apis'])
    try {
      const p = await flat.page({ go: false })
      await p.open()
      await failed(p, 'WebGL 2 yok', /^WebGL 2 açılamadı/)
      ok(!p.requests.some((r) => r.includes('/world/')), 'WebGL 2 yokken model indirildi')
    } finally {
      await flat.close()
    }
    // Safari before 16.4 has no native unpacking.
    const old = await browser.page({ init: () => void delete globalThis.DecompressionStream })
    ok(!old.errors.length, 'yedek açma: ' + old.errors.join(' | '))
    await old.close()
    const p = await browser.page()
    ok(p.requests.filter((r) => r.includes('/world/ev-')).length === 1, 'model birden çok indirildi')
    ok(!p.requests.some((r) => !r.startsWith(url) && !/^(data|blob):/.test(r)), 'dış istek var')
    await p.eval(() => document.getElementById('start').click())
    await p.eval(() =>
      document
        .getElementById('world')
        .getContext('webgl2')
        .getExtension('WEBGL_lose_context')
        .loseContext(),
    )
    await failed(p, 'bağlam kaybı', /^Grafik bağlantısı kesildi/)
    ok(!(await p.eval(visible, 'spot')), 'hata ekranında konum düğmesi açık')
    note('8 arıza')
  },
  cevrimdisi: (check) => cevrimdisi(check, browser),
}
// Waypoints in design centimetres, computed from the walk grid. See docs/HARITA.md.
const routes = {
  'tur-telefon': [
    phone,
    [271, 1360, 0],
    [
      [271, 1214],
      [271, 800],
      // Around the open leaf of the glass door.
      [271, 480],
      [116, 480],
      [116, 562],
      [116, 480],
      [420, 480],
      [503, 555],
      [503, 620],
      [503, 886],
      [611, 886],
      [611, 555],
      [288, 555],
      [288, 886],
      [396, 886],
      [396, 555],
      [440, 478],
      [600, 478],
      [700, 478],
    ],
    'Çatı katı · Sinema odası',
  ],
  'tur-yatay': [
    wide,
    [160, 420, 612],
    [
      // Out of the study.
      [270, 480],
      [430, 480],
      [396, 555],
      [396, 886],
      [288, 886],
      [288, 555],
      [611, 555],
      [611, 886],
      [503, 886],
      [503, 570],
      [611, 570],
      [611, 730],
    ],
    'Giriş katı · Merdiven',
  ],
  'tur-bahce': [
    {},
    [271, 1360, -46],
    [
      [271, 1214],
      [271, 800],
      [271, 560],
      [540, 560],
      [512, 60],
      [512, -160],
      [576, -380],
      [1216, -496],
      [512, -420],
      [512, -200],
      [512, -420],
      [1216, -496],
      [1296, -190],
      [1296, 1238],
      [271, 1238],
      [271, 800],
      [271, 560],
      [540, 560],
    ],
    'Giriş katı · Salon',
  ],
  // Out of the back door, along the whole back fence and around to the terrace of the sauna.
  'tur-arka': [
    {},
    [512, 540, 0],
    [
      [512, -400],
      [512, -1660],
      [860, -1680],
      [1888, -1680],
      [1888, -1790],
      [1888, -636],
      [1520, -636],
      [852, -1174],
      [1488, -1174],
      [852, -1174],
      [512, -860],
    ],
    'Bahçe · Arka bahçe',
  ],
  // The left half, behind the hot tub, up its steps, through the passage behind the sauna and
  // around to its terrace.
  'tur-sauna': [
    {},
    [512, -400, -49],
    [
      [20, -1680],
      [-860, -1680],
      [-860, -1290],
      [-670, -1290],
      [-670, -1378],
      [-670, -1230],
      [-340, -1100],
      [-340, -580],
      [-1508, -580],
      [-1508, -1790],
      [-1240, -1790],
      [-1508, -1740],
      [-1508, -580],
      [-844, -580],
      [-844, -1100],
      [-964, -1154],
    ],
    'Bahçe · Sauna',
  ],
  // Out of the garden gate, along our drive and down the lane toward the village.
  'tur-yol': [
    {},
    [271, 1860, -47],
    [
      [271, 2250],
      [-1500, 2270],
      [-3000, 2330],
      [-3900, 2430],
      [-4700, 2580],
      [-5100, 3150],
      [-5420, 3800],
    ],
    'Aktaş köyü · İnce mevkii',
  ],
  // Up the lane to the mosque, past the parked car and between the tables to the fountain.
  'tur-koy': [
    {},
    [-106862, -61604, -12665],
    [
      [-106666, -60510],
      [-106950, -60000],
      [-107300, -59800],
      [-107950, -59750],
      [-107950, -58900],
      [-107700, -58350],
    ],
    'Aktaş köyü · Cami avlusu',
  ],
  'tur-garaj': [
    {},
    [-250, 755, -44],
    [
      [60, 752],
      [271, 740],
      [271, 560],
      [780, 570],
      [780, 768],
      [932, 768],
      [930, 752],
      [780, 768],
      [780, 570],
      [271, 560],
      [271, 740],
      [20, 752],
      [-250, 756],
    ],
    'Giriş katı · Garaj ve atölye',
  ],
  'tur-ustkat': [
    {},
    [332, 470, 306],
    [
      [332, 440],
      [184, 440],
      [184, 300],
      [120, 220],
      [48, 222],
      [160, 60],
      [160, 300],
      [184, 440],
      [180, 500],
      [152, 590],
      [144, 650],
      [90, 740],
      [56, 806],
      [-28, 806],
      [56, 806],
      [90, 740],
      [150, 650],
      [156, 580],
      [192, 490],
      [332, 440],
      [332, 60],
      [560, 70],
      [560, -20],
      [706, -18],
      [760, 100],
      [796, 230],
      [796, 380],
      [796, 700],
      [930, 780],
      [796, 760],
      [796, 380],
      [980, 390],
      [796, 380],
      [796, 230],
      [740, 70],
      [332, 60],
      [332, 440],
      [160, 497],
      [490, 560],
      [332, 470],
    ],
    'Üst kat · Üst kat holü',
  ],
}
for (const [name, [device, from, path, end]] of Object.entries(routes))
  groups[name] = async ({ ok, note }) => {
    const p = await browser.page(device),
      [w, h] = await p.eval(() => [innerWidth, innerHeight]),
      drag = [w * 0.55, w * 0.93]
    if (device.phone) await p.tap('#start')
    else await p.click('#start')
    await wait(150)
    await p.eval((s) => window.ev.walker.spawn(...s, 0, -6), from)
    const [sx, sy] = device.phone ? await p.center('#stick') : [],
      start = Date.now()
    let x = 0,
      held = false
    // Steers like a player: stick and drag on a phone, W, Shift and mouse on a desktop.
    const go = async (on) => {
      if (on === held) return
      held = on
      if (!device.phone) return p.key(on ? 'down' : 'up', 'KeyW')
      if (!on) return p.lift(1)
      await p.touch(1, sx, sy - 20)
      await p.touch(1, sx, sy - 48)
    }
    const turn = async (d) => {
      if (!device.phone)
        return p.eval(
          (m) => void document.dispatchEvent(new MouseEvent('mousemove', { movementX: m })),
          Math.max(-160, Math.min(160, (d / 0.00225) * 0.4)),
        )
      const dx = Math.max(-45, Math.min(45, (d / 0.0043) * 0.45))
      if (Math.abs(dx) < 1.5) return
      if (!x || x + dx < drag[0] || x + dx > drag[1]) {
        await p.lift(2)
        x = dx > 0 ? drag[0] + 4 : drag[1] - 4
        await p.touch(2, x, h * 0.45)
      }
      await p.touch(2, (x += dx), h * 0.45)
    }
    if (!device.phone) await p.key('down', 'ShiftLeft')
    for (const [tx, ty] of path)
      for (const limit = Date.now() + 14000; ; ) {
        const s = await p.eval(
          (house) => ({
            x: window.ev.walker.x,
            y: window.ev.walker.y,
            yaw: window.ev.walker.yaw,
            // A closed door of the house in sight.
            shut:
              document.getElementById('act').checkVisibility() &&
              [window.ev.gates.near(window.ev.walker)].some(
                (g) => g && !g.goal && window.ev.gates.all.indexOf(g) < house,
              ),
          }),
          HOUSE,
        )
        if (Math.hypot(tx - s.x, ty - s.y) < 16) break
        if (s.shut) await (device.phone ? p.tap('#act', 3) : p.press('KeyE'))
        if (Date.now() > limit)
          return ok(
            false,
            `(${tx}, ${ty}) hedefine giderken takıldı: ${Math.round(s.x)}, ${Math.round(s.y)}`,
          )
        const d = Math.atan2(tx - s.x, s.y - ty) - s.yaw,
          turnBy = Math.atan2(Math.sin(d), Math.cos(d))
        await go(Math.abs(turnBy) < 0.4)
        await turn(turnBy)
        await wait(8)
      }
    await go(false)
    if (device.phone) await p.lift(2)
    else await p.key('up', 'ShiftLeft')
    await wait(900)
    const count = () => p.eval(() => window.ev.renderer.info.render.frame),
      s = await p.state(),
      before = await count()
    await wait(400)
    ok(s.speed === 0 && (await count()) === before, 'dururken çizim sürüyor')
    ok(s.place === end, 'bitiş ' + s.place)
    note(((Date.now() - start) / 1000).toFixed(0) + ' sn')
    if (photo) await p.photo(name)
    return p
  }

// A deployed address against the local build of the same source: --adres=https://...
if (remote)
  groups.yayin = async ({ ok, note }) => {
    const types = {
      html: 'text/html',
      js: 'javascript',
      css: 'text/css',
      woff2: 'font/woff2',
      svg: 'image/svg+xml',
      png: 'image/png',
      webmanifest: 'application/manifest+json',
      jpg: 'image/jpeg',
      bin: 'application/octet-stream',
      txt: 'text/plain',
    }
    const get = async (path) => {
      const r = await fetch(url + path, { redirect: 'manual' })
      return { r, body: Buffer.from(await r.arrayBuffer()), type: r.headers.get('content-type') ?? '' }
    }
    ok(/^https:|^http:\/\/127\.0\.0\.1/.test(url), 'HTTPS değil')
    const home = await get('')
    if (home.r.status !== 200)
      return ok(false, `ana sayfa HTTP ${home.r.status}. 401 veya 30x ise önizleme oturum istiyor`)
    for (const [name, want] of [
      ['x-content-type-options', 'nosniff'],
      ['referrer-policy', 'same-origin'],
      ['x-robots-tag', 'noindex, nofollow'],
    ])
      ok(home.r.headers.get(name) === want, `${name}: ${home.r.headers.get(name)}`)
    const lock = Object.values(JSON.parse(readFileSync('world.lock.json', 'utf8')))
    const files = readdirSync('dist', { recursive: true })
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => statSync('dist/' + f).isFile() && f !== 'index.html')
    await Promise.all(
      files.map(async (f) => {
        const { r, body, type } = await get(f),
          asset = lock.find((a) => f === 'world/' + a.packed)
        ok(
          r.status === 200 && type.includes(types[f.split('.').pop()]),
          `${f}: HTTP ${r.status} ${type}`,
        )
        if (!asset) return ok(body.equals(readFileSync('dist/' + f)), f + ' yerel derlemeden farklı')
        // Another processor may pack the same bytes differently, so compare them unpacked.
        const raw = body[0] === 31 ? gunzipSync(body) : body
        ok(
          raw.length === asset.bytes && createHash('sha256').update(raw).digest('hex') === asset.sha256,
          asset.source + ' kaynakla aynı değil',
        )
        ok(/immutable/.test(r.headers.get('cache-control')), f + ' uzun süre saklanmıyor')
      }),
    )
    for (const path of ['world/ev-yok.bin', 'assets/Dag-Evi.glb', 'package.json', '.env'])
      ok((await get(path)).r.status === 404, path + ' 404 vermiyor')
    const p = await browser.page({
        disk: true,
        init: () => {
          window.steps = new Set()
          new MutationObserver(() =>
            window.steps.add(document.getElementById('status')?.textContent),
          ).observe(document, { childList: true, subtree: true })
        },
      }),
      loads = () =>
        p.eval(() =>
          performance
            .getEntriesByType('resource')
            .filter((e) => e.name.includes('/world/'))
            .map((e) => e.transferSize),
        ),
      first = await loads()
    ok(first.length === 3 && first.every(Boolean), 'ilk yükleme ' + first)
    const steps = await p.eval(() => [...window.steps].filter((t) => /%\d/.test(t)).length)
    ok(steps > 5, 'yükleme yüzdesi ilerlemiyor, görülen adım ' + steps)
    // Vercel adds its own toolbar to previews.
    const outside = p.requests.filter((r) => !r.startsWith(url) && !/^(data|blob):/.test(r)),
      other = outside.filter((r) => !r.startsWith('https://vercel.live/'))
    ok(!other.length, 'dış istek ' + other)
    if (outside.length > other.length) note('Vercel araç çubuğu var')
    await p.cdp('Page.navigate', { url: 'about:blank' })
    await p.open()
    ok(await p.menu(), 'ikinci yükleme açılmadı')
    const second = await loads()
    ok(second.length === 3 && !second.some(Boolean), 'ikinci yükleme ağdan indi ' + second)
    note(files.length + 1 + ' dosya')
    return p
  }

if (remote && !chosen.length) chosen.push('yayin', 'tur')
const names = Object.keys(groups).filter((g) => !chosen.length || chosen.some((c) => g.startsWith(c)))
if (!names.length) throw new Error('Grup yok. Seçenekler: ' + Object.keys(groups).join(' '))
const newest = (dir) => Math.max(...readdirSync(dir).map((f) => statSync(dir + '/' + f).mtimeMs))
if (
  !existsSync('dist/index.html') ||
  statSync('dist/index.html').mtimeMs < Math.max(newest('src'), statSync('index.html').mtimeMs)
)
  throw new Error('dist eksik veya kaynaktan eski. Önce npm run ozet çalıştır.')

const server =
  !remote &&
  spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'],
    { stdio: 'ignore' },
  )
let failures = 0
try {
  for (let i = 0; server && !(await fetch(url).catch(() => null)); i++) {
    if (i > 60 || server.exitCode !== null) throw new Error('Önizleme sunucusu açılmadı, port ' + port)
    await wait(100)
  }
  browser = await openBrowser(url)
  const run = async (name) => {
    const bad = [],
      notes = [],
      start = Date.now()
    try {
      const p = await groups[name]({
        ok: (c, text) => void (c || bad.push(text)),
        note: (n) => notes.push(n),
      })
      if (p?.errors.length) bad.push('sayfa hatası ' + p.errors.join(' | '))
      await p?.close()
    } catch (e) {
      bad.push('denetim durdu: ' + e.message.split('\n')[0])
    }
    failures += bad.length
    console.log(
      `${bad.length ? '✗' : '✓'} ${name} ${((Date.now() - start) / 1000).toFixed(1)} sn ${notes.join(', ')}` +
        bad.map((b) => '\n    ' + b).join(''),
    )
  }
  // Walks are timing sensitive, so they start after the short groups.
  await Promise.all(names.filter((n) => !n.startsWith('tur')).map(run))
  await Promise.all(names.filter((n) => n.startsWith('tur')).map(run))
} finally {
  await browser?.close()
  if (server) server.kill()
}
console.log(
  failures ? failures + ' sorun' : 'hepsi geçti' + (photo ? ' · görüntüler artifacts/foto' : ''),
)
process.exitCode = failures ? 1 : 0
