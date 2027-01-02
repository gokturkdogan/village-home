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
// The point of the page over a place on the sheet of the computer upstairs.
const over = (u, v) => {
  let [x0, x1, y0, y1] = [0, innerWidth, 0, innerHeight]
  for (let k = 0; k < 30; k++) {
    const x = (x0 + x1) / 2,
      y = (y0 + y1) / 2,
      [a, b] = window.ev.touch(x, y)
    if (a < u) x0 = x
    else x1 = x
    if (b < v) y0 = y
    else y1 = y
  }
  return [x0, y0]
}
// What the computer does, which buttons show, and how often the picture was drawn.
const deskState = () => {
  const { study, computer, renderer } = window.ev,
    words = (id) => {
      const o = document.getElementById(id)
      return o.checkVisibility() ? o.innerText.replace(/\s+/g, ' ').trim() || o.ariaLabel : ''
    }
  return {
    state: study.state,
    using: study.using,
    power: study.machine.power,
    rpm: study.machine.rpm,
    act: words('act'),
    ride: words('ride'),
    away: words('away'),
    map: !!words('map') || document.getElementById('map').checkVisibility(),
    lock: !!document.pointerLockElement,
    top: computer.desktop.top?.program.id ?? '',
    frames: renderer.info.render.frame,
  }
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

// The cars come after the house, one by one. The state of the one in use as the visitor and the keys
// meet it.
const carHere = () => !!window.ev?.ride.cars.every((car) => car.here),
  // Whether a white Transit is drawn on the drive to the brick house in İnce, src/vadi.ts.
  whiteTransit = () => {
    let white = false
    window.ev.scene.traverse((o) => {
      if (o.name !== 'Full' || !o.parent.visible) return
      const { x, z } = o.position
      if (Math.hypot(x * 100 + 470 + 29890, z * 100 + 425 + 28490) > 50) return
      o.traverse(({ material: m }) => {
        if (m?.name === 'Paint' && Math.min(m.color.r, m.color.g, m.color.b) > 0.75) white = true
      })
    })
    return white
  },
  carState = () => {
    const { ride, walker } = window.ev,
      { car } = ride,
      text = (id) => {
        const e = document.getElementById(id)
        return e.checkVisibility() ? e.innerText.replace(/\s+/g, ' ').trim() : ''
      }
    return {
      seat: ride.seat,
      drives: ride.drives,
      behind: ride.behind,
      speed: car.ahead * 3.6,
      x: car.x,
      y: car.y,
      doors: car.doors.map((d) => +d.swing.toFixed(2)),
      lamps: car.lamps,
      away: Math.hypot(walker.x - car.x, walker.y - car.y),
      act: text('act'),
      ride: text('ride'),
      dash: text('dash'),
      shown: document.getElementById('speed').textContent,
    }
  }

// From the open menu: all cars back to their places.
async function sendHome(p) {
  for (const id of ['#tuneTab', '#garageTab', '#fetch']) {
    await p.click(id)
    await wait(80)
  }
}
// Remembers the picture of the big map under a name and tells how much of it has changed since.
// Chrome draws a few dots anew when a canvas is read, so it is never quite nothing.
const ink = (name) => {
  const c = document.getElementById('atlas'),
    { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height),
    was = (window.kept ??= {})[name]
  if (!was) return void (window.kept[name] = data)
  let n = 0
  for (let k = 0; k < data.length; k += 4)
    if (Math.abs(data[k] - was[k]) + Math.abs(data[k + 1] - was[k + 1]) > 24) n++
  return (n * 4) / data.length
}

// Every screen the layout has to fit, with its safe areas.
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
// Runs in the page: what overlaps, is cut off, too small or outside the safe area.
const audit = ([top, right, bottom, left]) => {
  const open = document.querySelector('dialog[open]'),
    box = open ?? document,
    out = [],
    seen = []
  for (const e of box.querySelectorAll(
    'button, input, h1, h2, h3, p, kbd, .touch-note, #stick, #map, #keysPage span, .setting span',
  )) {
    if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue
    const r = e.getBoundingClientRect(),
      // A page of the menu scrolls on its own. What it hides below its edge cannot be met.
      page = e.closest('#tripPage, #keysPage, #tunePage')?.getBoundingClientRect()
    if (page && (r.bottom > page.bottom || r.top < page.top)) {
      if (r.left < page.left - 1 || r.right > page.right + 1) out.push(e.id + ' sayfadan taşıyor')
      continue
    }
    const name = e.id || e.textContent.trim().slice(0, 18),
      font = parseFloat(getComputedStyle(e).fontSize)
    if (!r.width) continue
    // List buttons have a clear 10 px margin around their text.
    const slack = open ? 11 : 1
    const scrolls = open && box.scrollHeight > box.clientHeight
    if (
      r.left < left - slack ||
      r.right > innerWidth - right + slack ||
      (!scrolls && (r.top < top - 1 || r.bottom > innerHeight - bottom + 1))
    )
      out.push(name + ' güvenli alanın dışında')
    if (
      e.scrollWidth > e.clientWidth + 1 &&
      (e.matches('[role=tab]') || getComputedStyle(e).overflow === 'hidden')
    )
      out.push(name + ' kesik')
    if (font < 13.5 && e.textContent.trim()) out.push(name + ' yazısı ' + font)
    // A row of the settings is pressed as a whole, its slider lies in it.
    if (!e.matches('button, input, #stick, #map, #hint, #dash p')) continue
    const area = r
    if (!e.matches('p') && Math.min(area.width, area.height) < 44) out.push(name + ' küçük')
    if (box === document)
      for (const [other, o] of seen)
        if (r.left < o.right && o.left < r.right && r.top < o.bottom && o.top < r.bottom)
          out.push(name + ' × ' + other)
    seen.push([name, r])
  }
  if (document.documentElement.scrollWidth > innerWidth) out.push('sayfa taşıyor')
  if (box !== document) {
    const r = box.getBoundingClientRect()
    if (r.left < left || r.top < top || r.right > innerWidth - right || r.bottom > innerHeight - bottom)
      out.push('pencere güvenli alanın dışında')
  }
  return out
}
// The loading page of a visit whose model never comes, once its styles and letters are there.
async function openHeld(p) {
  await p.open()
  const there = () =>
    document.readyState === 'complete' && document.getElementById('status').offsetWidth > 0
  if (!(await p.until(there))) throw new Error('Yükleme ekranı açılmadı')
  await p.eval(() => document.fonts.ready.then(() => 0))
  await wait(300)
}
// Takes every screen through the same steps, three at a time.
async function everyScreen(ok, steps) {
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
      await steps(p, see, name)
      ok(!p.errors.length, name + ' ' + p.errors.join(' | '))
      await p.close()
    }
  }
  await Promise.all([work(), work(), work()])
}

// ok(condition, what was measured) and note(short fact for the summary line)
const groups = {
  // The loading page and the first screen: the village from the air, the start and three pages.
  async acilis({ ok, note }) {
    const slow = await browser.page({
      size: [1366, 768],
      go: false,
      // The model never comes, so the page stays in its first moment.
      init: () => void (window.fetch = () => new Promise(() => {})),
    })
    await openHeld(slow)
    const page = await slow.eval(() => {
      const shown = (id) => document.getElementById(id).checkVisibility({ checkOpacity: true }),
        { left } = document.getElementById('rider').getBoundingClientRect()
      return {
        title: document.querySelector('h1').textContent,
        status: document.getElementById('status').textContent,
        pictures: [...document.querySelectorAll('#splash img')].map((i) => i.classList.contains('on')),
        start: shown('start') || shown('expand'),
        left,
      }
    })
    ok(
      page.title === 'Aktaş Köyü' &&
        /^Cami avlusundan.*%0$/.test(page.status) &&
        page.pictures.join() === 'true,false,false,false' &&
        !page.start &&
        page.left < 150,
      'yükleme ekranı ' + JSON.stringify(page),
    )
    if (photo) await slow.photo('acilis-yukleme')
    await slow.close()
    const p = await browser.page({ size: [1366, 768] }),
      look = () =>
        p.eval(() => {
          const { camera } = window.ev,
            { x, y, z } = camera.position
          return { at: [x, y, z], yaw: camera.rotation.y, fov: camera.fov }
        })
    await wait(1400)
    const seen = await p.eval(() => ({
      buttons: [...document.querySelectorAll('button, a, input')]
        .filter((b) => b.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
        .map((b) => b.id),
      words: [...document.querySelectorAll('h1:not(#brand), h2, p, kbd, output')]
        .filter((e) => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
        .map((e) => e.textContent)
        .join(' | '),
      // The emblem and the name, drawn and above the button.
      brand: [...document.querySelectorAll('#brand img')].map((i) => {
        const { width, bottom } = i.getBoundingClientRect(),
          start = document.getElementById('start').getBoundingClientRect()
        return [i.alt, i.naturalWidth > 0 && width > 80 && bottom < start.top].join()
      }),
      dark: +getComputedStyle(document.querySelector('.shade'), '::after').opacity,
      text: document.getElementById('start').textContent,
      size: document.getElementById('start').getBoundingClientRect().height,
    }))
    ok(
      seen.buttons.join() === 'start,tuneOpen,aboutOpen,creditOpen' &&
        /^Pazar · Rize \| Sürüm \d+\.\d+\.\d+$/.test(seen.words) &&
        seen.brand.join(' ') === ',true Xunar Köyü,true' &&
        seen.dark > 0.5 &&
        seen.text === 'Oyuna başla' &&
        seen.size >= 44,
      'ilk ekranda başka bir şey var ' + JSON.stringify(seen),
    )
    if (photo) await p.photo('acilis-ilk')
    // The pages over the flight, which goes on behind them. Two ways back, M and the tabs do nothing.
    const open = () =>
      p.eval(() => ({
        pages: [...document.querySelectorAll('#tunePage > [role=tabpanel]')]
          .filter((e) => e.checkVisibility())
          .map((e) => e.id)
          .join(),
        title: document.getElementById('menuTitle').textContent,
        first: document.getElementById('first').checkVisibility(),
        tabs: ['tabs', 'sorts', 'open'].some((id) => document.getElementById(id).checkVisibility()),
        words: document.getElementById('tunePage').innerText,
        frame: window.ev.renderer.info.render.frame,
        state: document.body.dataset.state,
        focus: document.activeElement.id,
      }))
    for (const [id, title, pages, words] of [
      ['tuneOpen', 'Ayarlar', 'viewSet,soundSet', /Ses düzeyi/],
      ['aboutOpen', 'Hakkında', 'about', /Geliştirici\s+Göktürk Doğan[^]*Sürüm\s+\d+\.\d+\.\d+/],
      ['creditOpen', 'Kaynaklar', 'credits', /OpenStreetMap[^]*Wikimedia[^]*L200[^]*thanatosforest/],
    ]) {
      await p.click('#' + id)
      for (const key of ['KeyM', 'KeyE', 'KeyQ']) await p.press(key)
      await wait(150)
      const page = await open()
      ok(
        page.pages === pages &&
          page.title === title &&
          words.test(page.words) &&
          !page.first &&
          !page.tabs,
        title + ' sayfası ' + JSON.stringify(page),
      )
      await wait(150)
      ok((await open()).frame > page.frame, title + ' arkasında uçuş durdu')
      if (id === 'aboutOpen') await p.click('#back')
      else await p.press('Escape')
      const back = await open()
      ok(
        back.first && !back.pages && back.focus === id && back.state === 'menu',
        title + ' kapanmadı ' + JSON.stringify(back),
      )
    }
    // What is set here holds in the game.
    await p.click('#tuneOpen')
    await p.eval(() => document.getElementById('volume').focus())
    await p.press('ArrowLeft')
    await p.press('Escape')
    // The flight: high on the slope across from İnce mevkii, slow, and never at rest.
    const a = await look()
    await p.eval(() => {
      const times = (window.times = [])
      let last = performance.now()
      const tick = (now) => {
        times.push(now - last)
        last = now
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await wait(2000)
    const b = await look(),
      moved = Math.hypot(...a.at.map((v, k) => v - b.at[k]))
    ok(moved > 0.05 && moved < 12, 'uçuş ' + moved)
    ok(
      Math.hypot(b.at[0] - 45, b.at[2] + 600) < 150 && b.at[1] > -20,
      'haritada işaretlenen yamaçta değil ' + b.at,
    )
    // What the picture has to hold: İnce mevkii on the left, the mosque on the right.
    const [ince, cami] = await p.eval(() => {
      const { camera } = window.ev
      return [
        [-290, -76, -349],
        [-1077, -110, -570],
      ].map((at) =>
        camera.position
          .clone()
          .set(...at)
          .project(camera)
          .toArray(),
      )
    })
    ok(
      [ince, cami].every((v) => Math.abs(v[0]) < 1 && Math.abs(v[1]) < 1) &&
        ince[0] < -0.4 &&
        cami[0] > 0.3,
      'kadraj ' + JSON.stringify([ince, cami]),
    )
    const times = await p.eval(() => window.times.slice(5).sort((a, b) => a - b))
    note(
      `kare ortası ${times[times.length >> 1].toFixed(1)} ms, yüzde 95 ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms`,
    )
    await p.click('#start')
    await wait(200)
    const s = await p.state(),
      c = await look()
    ok(
      s.state === 'playing' && s.lock && s.place === 'Giriş katı · Salon',
      'başlamadı ' + JSON.stringify(s),
    )
    ok(Math.hypot(c.at[0], c.at[2]) < 15 && c.fov > 56, 'salona inmedi ' + JSON.stringify(c))
    ok(!(await p.eval(visible, 'welcome')), 'ilk ekran kapanmadı')
    await p.press('KeyM')
    await p.click('#tuneTab')
    await p.click('#soundTab')
    const kept = await open()
    ok(
      kept.pages === 'soundSet' && /%75/.test(kept.words) && kept.title === 'Dağ Evi' && kept.tabs,
      'oyunda ayarlar ' + JSON.stringify(kept),
    )
    await p.close()
    // Whoever wants less motion gets a picture that stands still.
    const q = await browser.page({ size: [960, 540], go: false })
    await q.cdp('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    })
    await q.open()
    ok(await q.menu(), 'az hareketle açılmadı')
    // A car that arrives is drawn once.
    ok(await q.until(carHere, [], 15000), 'az hareketle arabalar gelmedi')
    await wait(500)
    const count = () => q.eval(() => window.ev.renderer.info.render.frame),
      before = await count()
    await wait(300)
    ok((await count()) === before, 'az hareket istenirken uçuş sürüyor')
    return q
  },
  // The pages of the menu, and what the old one no longer shows.
  async menu({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      look = () => p.state()
    ok(await p.until(carHere, [], 15000), 'araba gelmedi')
    let s
    await p.walk()
    await wait(150)
    await p.press('KeyM')
    await wait(60)
    s = await look()
    ok(s.page === 'mapPage' && s.state === 'menu' && !s.lock, 'M ' + JSON.stringify(s))
    const keys = () =>
      p.eval(() =>
        [...document.querySelectorAll('#open, #back')]
          .filter((o) => o.checkVisibility())
          .map((o) => o.innerText.replace(/\s+/g, ' ').trim())
          .join(),
      )
    ok((await keys()) === 'Harita,Devam et M', 'alttaki tuşlar ' + (await keys()))
    const seen = await p.eval(() => {
      const box = (id) => document.getElementById(id).getBoundingClientRect(),
        [menu, map] = [box('menu'), box('atlas')]
      return {
        menu: [menu.left, menu.top, menu.width, menu.height].join(),
        share: (map.width * map.height) / (innerWidth * innerHeight),
        middle: map.left + map.width / 2,
        words: document.getElementById('menu').innerText,
      }
    })
    ok(seen.menu === '0,0,1366,768', 'menü ekranı kaplamıyor ' + seen.menu)
    ok(seen.share > 0.6 && Math.abs(seen.middle - 683) < 1, 'harita ' + JSON.stringify(seen))
    ok(!/Buradasın|Başlangıca|yanı/.test(seen.words), 'eski parça duruyor ' + seen.words)
    if (photo) await p.photo('menu-harita')
    // Along the tabs by key and by mouse.
    await p.press('KeyE')
    ok((await look()).page === 'tripPage', 'E sekmeyi değiştirmedi')
    if (photo) await p.photo('menu-isinlan')
    await p.press('KeyE')
    ok((await look()).page === 'keysPage', 'E ikinci kez sekmeyi değiştirmedi')
    if (photo) await p.photo('menu-kontroller')
    await p.press('ArrowRight')
    ok((await look()).page === 'tunePage', 'ok sekmeyi değiştirmedi')
    await p.press('KeyE')
    ok((await look()).page === 'tunePage', 'son sekmeden çıktı')
    await p.click('#soundTab')
    ok(await p.eval(visible, 'volume'), 'ses ayarı görünmüyor')
    await p.click('#viewTab')
    const sense = () => p.eval(() => document.getElementById('sense').value)
    await p.eval(() => document.getElementById('sense').focus())
    await p.press('ArrowRight')
    ok((await sense()) === '1.1' && (await look()).page === 'tunePage', 'kaydırıcı ' + (await sense()))
    const sway = await p.eval(() => document.getElementById('swayValue').textContent)
    await p.click('#sway')
    ok(
      (await p.eval(() => document.getElementById('swayValue').textContent)) !== sway,
      'sallantı değişmedi',
    )
    if (photo) await p.photo('menu-ayarlar')
    // M goes on with the walk from any page, and the next one begins with the map again. Esc does not.
    await p.press('Escape')
    await wait(150)
    s = await look()
    ok(s.state === 'menu' && s.page === 'tunePage', 'Esc menüyü kapattı ' + JSON.stringify(s))
    await p.press('KeyM')
    await wait(150)
    s = await look()
    ok(s.state === 'playing' && !s.page && s.lock, 'M sürdürmedi ' + JSON.stringify(s))
    await p.press('KeyM')
    ok((await look()).page === 'mapPage', 'ikinci açılış')
    // Three ways to the whole map, each leads back to its page.
    for (const [name, go] of [
      ['harita', () => p.click('#unfold')],
      ['düğme', () => p.click('#open')],
      ['sekme', () => p.click('#mapTab')],
      ['Enter', () => p.press('Enter')],
    ]) {
      await go()
      await wait(80)
      const full = await p.eval(() => {
        const r = document.getElementById('atlas').getBoundingClientRect()
        return [r.left, r.top, r.width, r.height].join()
      })
      ok((await look()).page === 'map' && full === '0,0,1366,768', name + ' ile tam ekran ' + full)
      ok((await keys()) === 'Geri Esc', name + ' sonrası alttaki tuşlar ' + (await keys()))
      await p.press('Escape')
      await wait(60)
      ok((await look()).page === 'mapPage', name + ' sonrası sayfaya dönmedi')
    }
    await p.walk()
    ok((await look()).state === 'playing', 'Devam et sürdürmedi')
    ok(!(await p.eval(() => document.getElementById('spot'))), 'yer rozeti duruyor')
    // The places to go to: by mouse out of a car, then home by keys alone.
    await p.eval(() => (window.ev.ride.seat = 0))
    await p.press('KeyM')
    await p.click('#tripTab')
    await p.click('#tripPage [data-stop="Koru"]')
    await wait(200)
    s = await look()
    ok(
      s.place === 'Aktaş köyü · Koru' && s.state === 'playing' && !s.page && s.lock,
      'Koruya ışınlanmadı ' + JSON.stringify(s),
    )
    ok(!(await p.eval(() => window.ev.ride.inside)), 'ışınlanınca arabada kaldı')
    if (photo) await p.photo('isinlan-koru')
    for (const key of ['KeyM', 'KeyE', 'ArrowDown', 'Enter']) await p.press(key)
    await wait(200)
    s = await look()
    ok(
      s.place === 'Giriş katı · Salon' && s.state === 'playing' && s.lock,
      'eve ışınlanmadı ' + JSON.stringify(s),
    )
    note('dört sayfa, tam ekran harita, dört yol, iki ışınlanma')
    return p
  },
  async klavye({ ok }) {
    const p = await browser.page()
    await p.press('Tab')
    let s = await p.state()
    ok(s.focus === 'start', 'ilk Tab ' + s.focus)
    await p.press('Enter')
    ok((await p.state()).state === 'playing', 'Enter başlatmadı')
    await p.press('KeyM')
    s = await p.state()
    ok(s.state === 'menu' && s.focus === 'mapTab', 'oyunda M ' + [s.state, s.focus])
    // Down through the page, up again to the tab.
    await p.press('KeyQ')
    for (let i = 0; i < 3; i++) await p.press('KeyE')
    const down = []
    for (let i = 0; i < 4; i++) {
      await p.press('ArrowDown')
      down.push((await p.state()).focus)
    }
    ok(down.slice(0, 2).join() === 'viewTab,soundTab', 'aşağı ok ' + down)
    for (let i = 0; i < 4; i++) await p.press('ArrowUp')
    ok((await p.state()).focus === 'tuneTab', 'yukarı ok ' + (await p.state()).focus)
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
      M: () => p.press('KeyM'),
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
      await p.walk()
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
    }
    // Esc opens nothing. Chrome itself ends the lock with it, which no key sent from here does, so the
    // page does that part. The walk goes on, and a click takes the mouse back.
    await p.walk()
    await wait(150)
    await p.key('down', 'KeyW')
    await p.press('Escape')
    await p.eval(() => document.exitPointerLock())
    await wait(200)
    const free = await p.state(),
      told = await p.eval(() => document.getElementById('hint').textContent)
    await p.key('up', 'KeyW')
    ok(
      free.state === 'playing' && !free.lock && !free.page && free.speed > 50,
      'Esc ' + JSON.stringify(free),
    )
    ok(/sahneye tıkla/.test(told), 'Esc sonrası ileti ' + told)
    await p.click([700, 300])
    await wait(150)
    ok((await p.state()).lock, 'Esc sonrası tıklama kilidi geri almadı')
    await p.press('KeyM')
    await p.eval(() => (window.deny = true))
    await p.walk()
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
      if ((await p.state()).state !== 'playing') await p.walk()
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
    await walk()
    await p.tap('#pause', 3)
    await rest('joystick basılıyken Duraklat', true)
    await p.cancel()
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
    await p.walk()
    const [sx, sy] = [90, 70]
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
  // To the desk upstairs, the computer on and off, its screen with mouse and keys.
  async 'bilgisayar-klavye'({ ok, note }) {
    const p = await browser.page({ size: [1440, 900] }),
      look = () => p.eval(deskState),
      place = (u, v) => p.eval(over, u, v),
      click = async (u, v) => p.click(await place(u, v)),
      type = async (text) => {
        for (const key of text)
          await p.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, text: key })
        await wait(60)
      },
      // Pictures in half a second.
      drawn = async () => {
        const { frames } = await look()
        await wait(500)
        return (await look()).frames - frames
      }
    // Each car that arrives draws once.
    ok(await p.until(carHere, [], 20000), 'araba gelmedi')
    await p.walk()
    await p.eval(() => window.ev.walker.spawn(150, 330, 612, 0, -8))
    await wait(200)
    let s = await look()
    ok(s.act === 'E Bilgisayarın başına geç' && !s.ride, 'ayakta: ' + JSON.stringify(s))
    await p.press('KeyE')
    await wait(1200)
    s = await look()
    ok(
      s.state === 'sit' && s.act === 'E Bilgisayarı aç' && s.ride === 'F Kalk' && s.lock && s.map,
      'otururken: ' + JSON.stringify(s),
    )
    ok((await drawn()) === 0, 'kapalıyken çizim sürüyor')
    await p.key('down', 'KeyW')
    await wait(300)
    await p.key('up', 'KeyW')
    ok((await look()).state === 'sit', 'yürüme tuşu kaldırdı')
    if (photo) await p.photo('bilgisayar-kapali')
    // A click does what E does.
    await p.click([720, 450])
    await wait(1500)
    s = await look()
    ok(s.power === 'açılıyor' && s.rpm > 1000, 'açılmadı: ' + JSON.stringify(s))
    ok(await p.until(() => window.ev.study.machine.power === 'açık', [], 7000), 'masaüstü gelmedi')
    await wait(900)
    s = await look()
    ok(s.act === 'E Ekranı kullan', 'açıkken: ' + s.act)
    if (photo) await p.photo('bilgisayar-acik')
    await p.press('KeyE')
    await wait(900)
    s = await look()
    ok(
      s.using && !s.lock && !s.map && !s.ride && s.away === 'Esc Ekrandan çık',
      'ekranda: ' + JSON.stringify(s),
    )
    // The sheet shows the village behind its signs, as a picture of many colours.
    const tints = await p.eval(() => {
      const { image } = window.ev.scene
          .getObjectByName('bilgisayar-ekran')
          .children.map((o) => o.material.map)
          .find((m) => m?.image.width === 1920),
        { data } = image.getContext('2d').getImageData(700, 300, 600, 400)
      return new Set(Array.from({ length: 3000 }, (_, k) => data.slice(k * 320, k * 320 + 3).join()))
        .size
    })
    ok(tints > 300, 'duvar kâğıdı yok, ' + tints + ' renk')
    const idle = await drawn()
    ok(idle <= 4, 'boş ekranda yarım saniyede çizim ' + idle)
    // Twice on a sign. What one types stays with the computer.
    for (let k = 0; k < 2; k++) await click(60, 126)
    await wait(200)
    ok((await look()).top === 'not', 'not defteri açılmadı')
    await type('Merhaba, M E G F ğüş')
    await p.press('KeyM')
    await p.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 's', modifiers: 2 })
    await wait(150)
    const kept = await p.eval(() => localStorage.getItem('dag-evi-bilgisayar'))
    ok(kept?.includes('Merhaba, M E G F ğüşm'), 'not kaydedilmedi: ' + kept?.slice(0, 90))
    ok((await p.state()).state === 'playing', 'yazarken menü açıldı')
    if (photo) await p.photo('bilgisayar-not')
    // The wallpaper behind a window answers too: a window is dragged by its head.
    const drag = await p.eval(() => [...window.ev.computer.desktop.top.box])
    await p.mouse('mouseMoved', ...(await place(drag[0] + 200, drag[1] + 12)))
    await p.mouse('mousePressed', ...(await place(drag[0] + 200, drag[1] + 12)), 1)
    await p.mouse('mouseMoved', ...(await place(drag[0] + 300, drag[1] + 62)), 1)
    await p.mouse('mouseReleased', ...(await place(drag[0] + 300, drag[1] + 62)))
    const moved = await p.eval(() => [...window.ev.computer.desktop.top.box])
    ok(
      Math.hypot(moved[0] - drag[0] - 100, moved[1] - drag[1] - 50) < 4,
      'pencere taşınmadı ' + [drag, moved],
    )
    // The menu and back: one still sits at the screen.
    await p.click('#pause')
    await wait(200)
    ok((await p.state()).state === 'menu', 'duraklatmadı')
    await p.walk()
    await wait(200)
    s = await look()
    ok(s.using && !s.lock && s.away, 'menüden dönünce: ' + JSON.stringify(s))
    await p.press('Escape')
    await wait(800)
    s = await look()
    ok(s.state === 'sit' && !s.using && !s.away && s.act, 'Esc: ' + JSON.stringify(s))
    // The case to the right: off again, until nothing moves.
    await p.eval(() => window.ev.study.look(1.2, 0.1))
    await wait(150)
    ok((await look()).act === 'E Bilgisayarı kapat', 'kasaya bakınca: ' + (await look()).act)
    const frames = await p.eval(
      () =>
        new Promise((done) => {
          const all = []
          let last = performance.now()
          const step = (now) => {
            all.push(now - last)
            last = now
            if (all.length < 90) requestAnimationFrame(step)
            else done(all.slice(5).sort((a, b) => a - b)[80])
          }
          requestAnimationFrame(step)
        }),
    )
    note('dönen fanlarla kare p95 ' + frames.toFixed(0) + ' ms')
    if (photo) await p.photo('bilgisayar-kasa')
    await p.press('KeyE')
    ok(await p.until(() => window.ev.study.machine.power === 'kapalı', [], 4000), 'kapanmadı')
    ok(await p.until(() => !window.ev.study.machine.moves, [], 9000), 'fanlar durmadı')
    await wait(200)
    ok((await drawn()) === 0, 'kapanınca çizim sürüyor')
    await p.press('KeyF')
    await wait(1200)
    const up = await p.state()
    await p.eval(() => (window.ev.walker.yaw = Math.PI))
    await p.key('down', 'KeyW')
    await wait(700)
    await p.key('up', 'KeyW')
    ok(!(await look()).state && near(up, await p.state()) > 60, 'kalkınca yürünmedi')
    // Who goes elsewhere no longer sits.
    await p.eval(() => {
      window.ev.walker.spawn(150, 330, 612, 0, -8)
      window.ev.study.sit()
    })
    await wait(1100)
    await p.press('KeyM')
    await p.click('#tripTab')
    await p.click('[data-stop=Salon]')
    await wait(300)
    ok(!(await look()).state && (await p.state()).z < 50, 'ışınlanan masada kaldı')
    return p
  },
  // The same with fingers, the phone held sideways and upright.
  async 'bilgisayar-telefon'({ ok }) {
    const p = await browser.page(wide),
      look = () => p.eval(deskState),
      poke = async (u, v, long = 50) => {
        await p.touch(3, ...(await p.eval(over, u, v)))
        await wait(long)
        await p.lift(3)
        await wait(120)
      },
      // Presses a word or key of the sheet where it stands now.
      on = async (id, long) => {
        const at = await p.eval((id) => {
          const spot = window.ev.computer.desktop.pen.spots.find(
            (s) => s.id === id || s.id.endsWith(id),
          )
          return spot && [spot.box[0] + spot.box[2] / 2, spot.box[1] + spot.box[3] / 2]
        }, id)
        if (!at) return ok(false, 'ekranda yok ' + id)
        await poke(...at, long)
      }
    await p.walk()
    await p.eval(() => window.ev.walker.spawn(150, 330, 612, 0, -8))
    await wait(200)
    await p.tap('#act')
    await wait(1100)
    let s = await look()
    ok(s.state === 'sit' && /aç$/.test(s.act) && /Kalk/.test(s.ride), 'oturmadı: ' + JSON.stringify(s))
    // A finger that looks around presses nothing.
    for (let k = 0; k < 6; k++) {
      await p.touch(1, 500 + k * 12, 180)
      await wait(20)
    }
    await p.lift(1)
    await wait(100)
    ok(
      (await look()).power === 'kapalı' && (await p.eval(() => window.ev.study.yaw)) > 0.1,
      'bakış düğmeye bastı',
    )
    await p.tap('#act')
    ok(await p.until(() => window.ev.study.machine.power === 'açık', [], 9000), 'açılmadı')
    await wait(200)
    // A tap leans to the screen.
    await p.touch(1, 422, 180)
    await wait(40)
    await p.lift(1)
    await wait(900)
    s = await look()
    ok(s.using && s.away && !s.map, 'ekrana dokununca: ' + JSON.stringify(s))
    const beside = () =>
      p.eval((over) => {
        const at = new Function('return ' + over)(),
          [x] = at(0, 200),
          [, y] = at(200, 450),
          b = document.getElementById('away').getBoundingClientRect()
        return {
          clear: b.right <= x || b.top >= y || b.bottom <= at(0, 0)[1],
          size: Math.min(b.width, b.height),
        }
      }, over + '')
    let b = await beside()
    ok(b.clear && b.size >= 44, 'çıkış düğmesi ekranı örtüyor ' + JSON.stringify(b))
    if (photo) await p.photo('bilgisayar-telefon')
    await poke(68, 30 + 98)
    ok((await look()).top === 'not', 'tek dokunuşla açılmadı')
    const letter = (k) =>
      p.eval((k) => {
        // Rows of the keys on the screen, src/masaustu.ts.
        const { desktop } = window.ev.computer,
          spots = desktop.pen.spots.filter((s) => s.id.startsWith('-3:'))
        return spots[1 + k]?.id
      }, k)
    for (const k of [4, 11 + 11]) await on(await letter(k))
    const text = await p.eval(() => window.ev.computer.desktop.top.app.text)
    ok([...text].length === 2, 'ekrandaki tuşlar yazmadı: ' + text)
    if (photo) await p.photo('bilgisayar-telefon-not')
    // Upright the button stands apart from the screen as well.
    await p.resize(390, 844)
    await wait(300)
    b = await beside()
    ok(b.clear && b.size >= 44, 'dik tutunca çıkış düğmesi ' + JSON.stringify(b))
    if (photo) await p.photo('bilgisayar-telefon-dik')
    await p.tap('#away')
    await wait(800)
    s = await look()
    ok(s.state === 'sit' && !s.using && s.ride, 'çıkılmadı: ' + JSON.stringify(s))
    await p.tap('#ride')
    await wait(1200)
    ok(!(await look()).state, 'kalkılmadı')
    ok(await p.eval(() => document.getElementById('stick').checkVisibility()), 'yürüyüş kolu dönmedi')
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
  async 'yerlesim-yukleme'({ ok, note }) {
    // The loading page, held in its first moment, then with the longest thing that can go wrong.
    const held = await browser.page({
      phone: true,
      go: false,
      init: () => void (window.fetch = () => new Promise(() => {})),
    })
    await openHeld(held)
    for (const wrong of [false, true]) {
      if (wrong)
        await held.eval(() => {
          document.getElementById('status').textContent =
            'Dağ manzarası yüklenemedi. Bağlantını kontrol edip yeniden dene.'
          document.getElementById('retry').hidden = false
        })
      for (const [name, safe] of Object.entries(sizes)) {
        const [top, right, bottom, left] = safe || [0, 0, 0, 0]
        await held.cdp('Emulation.setSafeAreaInsetsOverride', { insets: { top, right, bottom, left } })
        await held.resize(...name.split('x').map(Number))
        await wait(120)
        const bad = await held.eval(audit, [top, right, bottom, left])
        ok(!bad.length, `${name} yükleme${wrong ? ' hatası' : ''}: ${bad.join(', ')}`)
        if (photo) await held.photo(`yerlesim-${name}-yukleme${wrong ? '-hatasi' : ''}`)
      }
    }
    await held.close()
    note(Object.keys(sizes).length + ' ekran × 2 durum')
  },
  async 'yerlesim-menu'({ ok, note }) {
    await everyScreen(ok, async (p, see) => {
      await wait(1300)
      await see('açılış')
      for (const id of ['tuneOpen', 'aboutOpen', 'creditOpen']) {
        await p.eval((id) => document.getElementById(id).click(), id)
        await see(id)
        await p.eval(() => document.getElementById('back').click())
      }
      await p.eval(() => document.getElementById('start').click())
      await p.eval(() => window.ev.walker.spawn(-329, 866, 0, -16, -6))
      await see('oyun')
      await p.eval(() => document.getElementById('pause').click())
      await see('harita')
      await p.eval(() => document.getElementById('unfold').click())
      await see('tam harita')
      await p.eval(() => document.getElementById('back').click())
      await p.eval(() => document.getElementById('tripTab').click())
      await see('ışınlan')
      await p.eval(() => document.getElementById('keysTab').click())
      await see('kontroller')
      await p.eval(() => document.getElementById('tuneTab').click())
      await see('ayarlar')
      await p.eval(() => document.getElementById('creditTab').click())
      await see('kaynaklar')
      await p.eval(() => document.getElementById('aboutTab').click())
      await see('hakkında')
    })
    note(Object.keys(sizes).length + ' ekran × 11 durum')
  },
  async 'yerlesim-oyun'({ ok, note }) {
    await everyScreen(ok, async (p, see, name) => {
      await p.eval(() => document.getElementById('start').click())
      await p.eval(() => window.ev.walker.spawn(-496, 1150, 0, 0, 0))
      // The open shutter has the longest label.
      await p.until(() => document.getElementById('act').checkVisibility())
      await p.eval(() => document.getElementById('act').click())
      await see('kapı')
      // The longest words on the button for E.
      await p.eval(() => window.ev.walker.spawn(120, 502, 306, -75, -12))
      await p.until(() => /makinesi/.test(document.getElementById('act').innerText))
      await see('kapak')
      // At the desk upstairs, and with the nose at its screen.
      await p.eval(() => {
        const { walker, study } = window.ev
        walker.spawn(150, 330, 612, 0, -8)
        study.sit()
        study.machine.press()
      })
      await p.until(() => /Kalk/.test(document.getElementById('ride').innerText))
      await see('masa')
      await p.eval(() => window.ev.study.use())
      await wait(700)
      await see('bilgisayar')
      await p.eval(() => {
        window.ev.study.leave()
        window.ev.study.machine.stop()
      })
      // Beside the car both buttons show, behind its wheel the whole dashboard.
      ok(await p.until(carHere, [], 15000), name + ' araba gelmedi')
      await p.eval(() => window.ev.walker.spawn(-250, 620, -44, -75, -14))
      await p.until(() => document.getElementById('ride').checkVisibility())
      await see('araba')
      await p.eval(() => {
        const { ride } = window.ev
        ride.car.place(-496, 1400, Math.PI)
        ride.seat = 0
      })
      await p.until(() => document.getElementById('dash').checkVisibility())
      await see('direksiyon')
      await p.eval(() => {
        const { ride } = window.ev
        ride.leave('once')
        ride.fetch()
        window.ev.walker.spawn(271, 1400, 0, 0, 0)
      })
      await p.until(() => document.getElementById('call').checkVisibility())
      await p.eval(() => document.getElementById('call').click())
      await p.until(() => document.getElementById('cars').open)
      await see('arabalar')
    })
    note(Object.keys(sizes).length + ' ekran × 7 durum')
  },
  // The map in the lower left corner, and the car that comes when it is called.
  async 'harita-kose'({ ok }) {
    const look = () => {
        const map = document.getElementById('map'),
          { left, right, top, bottom } = map.getBoundingClientRect(),
          { data } = map.getContext('2d').getImageData(0, 0, map.width, map.height)
        let sum = 0
        for (let k = 0; k < data.length; k += 4)
          sum = (Math.imul(sum, 31) + data[k] * 65536 + data[k + 1] * 256 + data[k + 2]) | 0
        return { sum, left, right, top, bottom, dots: map.width, call: call.innerText.trim() }
      },
      away = () => {
        const { walker, ride } = window.ev
        return Math.hypot(ride.car.x - walker.x, ride.car.y - walker.y) / 100
      },
      visit = (p, name) =>
        p.eval((name) => {
          const { walker } = window.ev
          walker.spawn(...name)
        }, name)
    const p = await browser.page({ size: [1366, 768] })
    ok(!(await p.eval(visible, 'map')), 'menüde harita açık')
    ok(await p.until(carHere, [], 15000), 'araba gelmedi')
    await p.click('#start')
    await wait(300)
    const a = await p.eval(look)
    ok(
      a.left < 683 - a.right && a.right < 400 && a.bottom > 700 && a.bottom < 768,
      'sol alt köşede değil ' + JSON.stringify(a),
    )
    ok(/^G\s*Araba çağır$/.test(a.call), 'düğme ' + a.call)
    await wait(300)
    ok((await p.eval(look)).sum === a.sum, 'dururken harita değişti')
    await p.key('down', 'ArrowRight')
    await wait(250)
    await p.key('up', 'ArrowRight')
    await wait(60)
    const b = await p.eval(look)
    ok(b.sum !== a.sum, 'dönünce harita dönmedi')
    if (photo) await p.photo('harita-salon')
    // From the living room it waits before the garage, in the village beside the visitor.
    await p.press('KeyG')
    await p.press('Digit1')
    await wait(150)
    const yard = await p.eval(() => [window.ev.ride.car.x, window.ev.ride.car.y])
    ok(yard[0] === -482 && yard[1] > 1180 && yard[1] < 1490, 'garajın önüne gelmedi ' + yard)
    ok(/^BMW garajın önünde · \d+ m$/.test(await p.eval(() => hint.textContent)), 'haber yok')
    // The news is written at once, the map follows with the next frame.
    let moved = false
    for (let k = 0; k < 20 && !moved; k++) {
      moved = (await p.eval(look)).sum !== b.sum
      if (!moved) await wait(50)
    }
    ok(moved, 'araba haritada yerini değiştirmedi')
    await visit(p, [-23050, -30312, -6128, 320, 0])
    await wait(200)
    await p.press('KeyG')
    await p.press('Digit1')
    await wait(250)
    ok((await p.eval(away)) < 8, 'köyde yanına gelmedi ' + (await p.eval(away)))
    ok((await p.eval(() => hint.textContent)) === 'BMW yanında.', 'köyde haber yok')
    if (photo) await p.photo('harita-koy')
    // The model stands where the car is. One that nobody called stands nowhere.
    const gap = await p.eval(() => {
      const { ride, scene } = window.ev,
        found = []
      scene.traverse((o) => {
        if (o.name !== 'Door_FL') return
        const at = o.getWorldPosition(o.position.clone())
        found.push([at.x * 100 + 470, at.z * 100 + 425])
      })
      return ride.cars
        .filter((car) => car.stands)
        .map((car) => Math.min(...found.map(([x, y]) => Math.hypot(x - car.x, y - car.y))))
    })
    ok(gap.length === 3 && gap.every((d) => d < 200), 'araba başka yerde çizildi ' + gap)
    await p.eval(() => window.ev.ride.visit())
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.drives, [], 4000), 'çağrılan arabaya binilemedi')
    ok(!(await p.eval(visible, 'call')), 'arabanın içinde çağırma düğmesi')
    await p.key('down', 'KeyW')
    await wait(900)
    await p.key('up', 'KeyW')
    if (photo) await p.photo('harita-surus')
    await p.press('KeyM')
    await wait(100)
    ok(!(await p.eval(visible, 'map')), 'duraklatınca harita açık')
    await p.close()
  },
  // The same on a phone, by touch alone.
  async 'harita-telefon'({ ok }) {
    const away = () => {
        const { walker, ride } = window.ev
        return Math.hypot(ride.car.x - walker.x, ride.car.y - walker.y) / 100
      },
      q = await browser.page(phone)
    ok(await q.until(carHere, [], 15000), 'telefon: araba gelmedi')
    await q.tap('#start')
    await q.eval(() => window.ev.walker.spawn(271, 1400, 0, 0, 5))
    await wait(200)
    await q.tap('#call')
    await wait(200)
    await q.tap('#fleet button')
    await wait(200)
    ok((await q.eval(away)) < 9, 'telefon: araba gelmedi ' + (await q.eval(away)))
    // A thumb that starts on the map looks around.
    const yaw = (await q.state()).yaw,
      [x, y] = await q.eval(() => {
        const r = document.getElementById('map').getBoundingClientRect()
        return [r.x + r.width / 2, r.y + r.height / 2]
      })
    await q.touch(1, x, y)
    await q.touch(1, x + 30, y)
    await q.touch(1, x + 60, y)
    await q.lift(1)
    ok((await q.state()).yaw > yaw + 0.05, 'telefon: harita bakışı engelledi')
    if (photo) await q.photo('harita-telefon')
    // Its big map: from the pause button over the preview to the whole screen. One finger moves it,
    // two stretch it, a tap on a pin goes there.
    await q.tap('#pause')
    ok((await q.state()).page === 'mapPage', 'telefon: menü açılmadı')
    await q.tap('#unfold')
    await wait(250)
    ok((await q.state()).page === 'map', 'telefon: harita büyümedi')
    if (photo) await q.photo('harita-telefon-tam')
    const spot = (x, y) =>
      q.eval(
        (x, y) => {
          // The garden fills the map: 37 m wide around (190, 0).
          const r = document.getElementById('atlas').getBoundingClientRect(),
            k = Math.min(r.height / 4700, r.width / 3700)
          return [r.x + r.width / 2 + (x - 190) * k, r.y + r.height / 2 + y * k]
        },
        x,
        y,
      )
    const pin = await spot(1112, -380)
    await q.eval(ink, 'önce')
    await q.touch(1, ...pin)
    await q.touch(1, pin[0] - 20, pin[1] + 10)
    await q.touch(1, pin[0] - 40, pin[1] + 20)
    await q.lift(1)
    await wait(80)
    ok((await q.eval(ink, 'önce')) > 0.02, 'telefon: büyük harita kaymadı')
    ok((await q.state()).page === 'map', 'telefon: kaydırma ışınladı')
    await q.tap('#centre')
    await wait(80)
    ok((await q.eval(ink, 'önce')) < 0.001, 'telefon: harita geri dönmedi')
    await q.touch(1, 150, 400)
    await q.touch(2, 240, 400)
    await q.touch(1, 110, 400)
    await q.touch(2, 280, 400)
    await q.lift(1)
    await q.lift(2)
    await wait(80)
    ok((await q.eval(ink, 'önce')) > 0.05, 'telefon: iki parmak yakınlaştırmadı')
    await q.tap('#back')
    ok((await q.state()).page === 'mapPage', 'telefon: Geri menüye dönmedi')
    await q.tap('#open')
    await q.touch(1, ...pin)
    await q.lift(1)
    await wait(200)
    let s = await q.state()
    ok(
      s.place === 'Bahçe · Kamelya' && s.state === 'playing',
      'telefon: noktaya gidilmedi ' + JSON.stringify(s),
    )
    // The page of places, by touch.
    await q.tap('#pause')
    await q.tap('#tripTab')
    await q.tap('#tripPage [data-stop="Koru"]')
    await wait(150)
    s = await q.state()
    ok(
      s.place === 'Aktaş köyü · Koru' && s.state === 'playing' && !s.lock,
      'telefon: ışınlanmadı ' + JSON.stringify(s),
    )
    return q
  },
  // M and Enter open the map over the whole screen, M closes it again. Dragged, wheeled and by keys.
  async 'harita-buyuk'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      at = () => p.eval(() => [window.ev.walker.x, window.ev.walker.y].map(Math.round))
    ok(await p.until(carHere, [], 15000), 'araba gelmedi')
    await p.click('#start')
    await p.eval(() => window.ev.walker.spawn(271, 1400, 0, 0, 5))
    await wait(150)
    const before = await at(),
      unfold = async () => {
        await p.press('KeyM')
        await p.press('Enter')
      }
    await unfold()
    await wait(200)
    let s = await p.state()
    ok(s.page === 'map' && s.state === 'menu', 'açılmadı ' + JSON.stringify([s.page, s.state]))
    const seen = await p.eval(() => {
      const { left, top, width, height } = document.getElementById('atlas').getBoundingClientRect()
      return [left, top, width, height].join()
    })
    ok(seen === '0,0,1366,768', 'harita ekranı kaplamıyor ' + seen)
    if (photo) await p.photo('harita-buyuk')
    // The blue sign of the visitor stands where the visitor is.
    const blue = await p.eval(() => {
      const c = document.getElementById('atlas'),
        k = c.height / 4700,
        [x, y] = [c.width / 2 + (271 - 190) * k, c.height / 2 + 1400 * k],
        [r, g, b] = c.getContext('2d').getImageData(Math.round(x + 14), Math.round(y - 8), 1, 1).data
      return [r, g, b]
    })
    ok(blue[2] > blue[0] + 25, 'işaret yerinde değil ' + blue)
    await p.eval(ink, 'önce')
    const changed = async (name, least = 0.05) => {
        // It glides to its new scale.
        await wait(450)
        const share = await p.eval(ink, 'önce')
        ok(share > least, name + ' ' + share)
        await p.click('#centre')
        await wait(60)
        const back = await p.eval(ink, 'önce')
        ok(back < 0.001, name + ' sonrası bana dönmedi ' + back)
      },
      wheel = (deltaY) =>
        p.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 900, y: 300, deltaX: 0, deltaY })
    await p.click('#closer')
    await changed('yakınlaşmadı')
    await p.click('#wider')
    await p.click('#wider')
    await changed('uzaklaşmadı')
    await wheel(-240)
    await changed('tekerlek yakınlaştırmadı')
    await p.mouse('mouseMoved', 700, 300)
    await p.mouse('mousePressed', 700, 300, 1)
    await p.mouse('mouseMoved', 600, 340, 1)
    await p.mouse('mouseMoved', 500, 380, 1)
    await p.mouse('mouseReleased', 500, 380)
    ok((await p.state()).page === 'map', 'sürükleyince kapandı')
    await changed('sürüklenmedi')
    await p.key('down', 'KeyD')
    await wait(250)
    await p.key('up', 'KeyD')
    await changed('tuşla kaymadı')
    await p.press('KeyM')
    await wait(200)
    s = await p.state()
    ok(!s.page && s.state === 'playing' && s.lock, 'M kapatmadı ' + JSON.stringify(s))
    ok((await at()).join() === before.join(), 'M yer değiştirdi')
    // The whole village, then a pin of it.
    await p.eval(() => window.ev.walker.spawn(-23050, -30312, -6128, 320, 0))
    await unfold()
    await wait(150)
    for (let k = 0; k < 9; k++) await p.click('#wider')
    await wait(700)
    if (photo) await p.photo('harita-buyuk-koy')
    // The land fills it, no bare paper at its corners.
    const bare = await p.eval(() => {
      const c = document.getElementById('atlas'),
        g = c.getContext('2d')
      return [
        [3, 3],
        [c.width - 4, 3],
        [3, c.height - 4],
        [c.width - 4, c.height - 4],
      ].filter((at) => [...g.getImageData(...at, 1, 1).data].join() === '20,32,29,255').length
    })
    ok(!bare, 'köyün dışı göründü')
    // Esc goes one step back, to the menu.
    await p.press('Escape')
    ok((await p.state()).page === 'mapPage', 'Esc menüye dönmedi')
    await p.walk()
    await p.eval(() => window.ev.walker.spawn(271, 1400, 0, 0, 5))
    await unfold()
    await wait(100)
    await p.click([683 + (1112 - 190) * (768 / 4700), 384 - 380 * (768 / 4700)])
    await wait(150)
    s = await p.state()
    ok(s.place === 'Bahçe · Kamelya' && s.state === 'playing', 'noktaya gidilmedi ' + s.place)
    note('aç, yakınlaş, sürükle, dön, kapat, ışınlan')
    return p
  },
  // From the garage to the village road and out of the car, with real keys.
  async 'surus-klavye'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      look = async () => p.eval(carState),
      hold = async (code, ms) => {
        await p.key('down', code)
        await wait(ms)
        await p.key('up', code)
      }
    ok(await p.until(carHere, [], 15000), 'araba gelmedi')
    await p.click('#start')
    await p.eval(() => window.ev.walker.spawn(-250, 620, -44, -75, -14))
    await wait(150)
    let g = await look()
    ok(g.act === 'E Sürücü kapısını aç' && g.ride === 'F Arabaya bin', 'yanında ' + JSON.stringify(g))
    if (photo) await p.photo('araba-yaninda')
    await p.press('KeyE')
    ok(await p.until(() => window.ev.ride.car.doors[0].swing > 1), 'kapı açılmadı')
    ok((await look()).act === 'E Sürücü kapısını kapat', 'açık kapıda ' + (await look()).act)
    if (photo) await p.photo('araba-kapi-acik')
    // Walking into the car ends at its side.
    await hold('KeyW', 700)
    ok((await look()).away > 110, 'arabanın içine yüründü')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.drives, [], 4000), 'binilemedi')
    ok(await p.until(() => window.ev.ride.car.doors[0].swing === 0, [], 3000), 'kapı kapanmadı')
    g = await look()
    ok(g.act === 'E Garaj kepengini aç' && g.ride === 'F Arabadan in', 'içeride ' + JSON.stringify(g))
    if (photo) await p.photo('araba-direksiyon')
    await wait(900)
    const count = () => p.eval(() => window.ev.renderer.info.render.frame),
      still = await count()
    await wait(250)
    ok((await count()) === still, 'duran arabada çizim sürüyor')
    await p.press('KeyE')
    ok(await p.until(() => window.ev.ride.shutter.lift > 230, [], 5000), 'kepenk açılmadı')
    await hold('KeyW', 1150)
    await hold('KeyS', 450)
    g = await look()
    ok(g.y > 1150 && g.y < 1560, 'garajdan çıkmadı ' + g.y)
    ok(g.act === 'E Araç kapısını aç', 'kapının önünde ' + g.act)
    await p.press('KeyE')
    ok(await p.until(() => window.ev.gates.all.find((d) => d.name === 'Araç kapısı').swing > 1.4))
    await p.press('KeyV')
    await p.press('KeyL')
    await p.eval(() => {
      const times = (window.times = [])
      let last = performance.now()
      const tick = (now) => {
        times.push(now - last)
        last = now
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.key('down', 'KeyW')
    ok(await p.until(() => window.ev.ride.car.y > 2000, [], 5000), 'kapıdan çıkmadı')
    await hold('KeyD', 900)
    g = await look()
    ok(g.behind && g.lamps, 'dış kamera veya far açılmadı')
    ok(g.speed > 15 && Math.abs(+g.shown - g.speed) < 6, 'göstergede ' + g.shown + ', hız ' + g.speed)
    ok(!g.ride, 'giderken inme düğmesi')
    if (photo) await p.photo('araba-yolda')
    await p.key('up', 'KeyW')
    const times = await p.eval(() => window.times.slice(5).sort((a, b) => a - b))
    note(
      `kare ortası ${times[times.length >> 1].toFixed(1)} ms, yüzde 95 ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms`,
    )
    await p.key('down', 'Space')
    ok(await p.until(() => window.ev.ride.car.speed < 0.2, [], 6000), 'el freni durdurmadı')
    await p.key('up', 'Space')
    await wait(200)
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'inilemedi')
    g = await look()
    ok(g.away > 100 && g.away < 330, 'indiği yer ' + g.away)
    if (photo) await p.photo('araba-inince')
    // From the settings the car gets home.
    await p.press('KeyM')
    await wait(150)
    await sendHome(p)
    g = await look()
    ok(Math.round(g.x) === -482 && Math.round(g.y) === 589, 'garaja gelmedi ' + [g.x, g.y])
    return p
  },
  // What really leaves for the speaker. Chrome is muted, its audio thread still runs.
  async ses({ ok, note }) {
    const init = () => {
      const heard = (window.heard = { made: 0, once: 0, engines: [] }),
        { AudioContext, AudioWorkletNode, AudioNode, AudioBufferSourceNode } = window,
        connect = AudioNode.prototype.connect,
        begin = AudioBufferSourceNode.prototype.start
      window.AudioContext = class extends AudioContext {
        constructor(...a) {
          super(...a)
          heard.made++
          heard.ctx = this
        }
      }
      window.AudioWorkletNode = class extends AudioWorkletNode {
        constructor(...a) {
          super(...a)
          heard.engines.push(this)
        }
      }
      AudioNode.prototype.connect = function (to, ...rest) {
        if (to === heard.ctx?.destination)
          connect.call(
            this,
            (heard.meter = new AnalyserNode(heard.ctx, { fftSize: 32768, smoothingTimeConstant: 0 })),
          )
        return connect.call(this, to, ...rest)
      }
      AudioBufferSourceNode.prototype.start = function (...a) {
        if (!this.loop) heard.once++
        return begin.apply(this, a)
      }
    }
    const level = () => {
        const x = new Float32Array(32768)
        window.heard.meter.getFloatTimeDomainData(x)
        return 10 * Math.log10(x.reduce((s, v) => s + v * v, 0) / x.length + 1e-12)
      },
      // Birds and crickets alone. The wind below comes and goes, walls swallow these.
      bright = () => {
        const { meter, ctx } = window.heard,
          x = new Float32Array(meter.frequencyBinCount),
          bin = (hertz) => Math.round((hertz * meter.fftSize) / ctx.sampleRate)
        meter.getFloatFrequencyData(x)
        return (
          10 * Math.log10(x.slice(bin(2500), bin(9000)).reduce((s, v) => s + 10 ** (v / 10), 1e-15))
        )
      },
      p = await browser.page({ size: [960, 540], init })
    ok(await p.until(carHere, [], 15000), 'araba gelmedi')
    ok((await p.eval(() => window.heard.made)) === 0, 'başlamadan ses açıldı')
    await p.click('#start')
    ok(
      await p.until(() => window.heard.engines.length === window.ev.ride.cars.length, [], 8000),
      'ses kurulamadı',
    )
    await p.eval(() => window.ev.walker.spawn(511, -700, -45, 0, 0))
    await wait(2500)
    const garden = await p.eval(level),
      birds = await p.eval(bright)
    ok(garden > -50 && garden < -18, 'bahçe ' + garden)
    const count = () => p.eval(() => window.heard.once),
      before = await count()
    await p.key('down', 'KeyW')
    await wait(1600)
    await p.key('up', 'KeyW')
    ok((await count()) - before >= 3, 'adım duyulmadı')
    await p.eval(() => window.ev.walker.spawn(960, 180, 306, 0, 0))
    await wait(1400)
    const room = await p.eval(level),
      dull = await p.eval(bright)
    ok(dull < birds - 10, `tizler odada ${dull}, bahçede ${birds}`)
    // The fans of the computer upstairs follow its switch.
    await p.eval(() => window.ev.walker.spawn(150, 330, 612, 0, -8))
    await wait(1400)
    const still = await p.eval(level)
    await p.eval(() => window.ev.study.machine.press())
    await wait(1700)
    const fans = await p.eval(level)
    ok(fans > still + 3, `fanlar duyulmadı, kapalı ${still}, açık ${fans}`)
    await p.eval(() => window.ev.study.machine.stop())
    note(`fan +${(fans - still).toFixed(0)} dB`)
    // The engine follows the car, and the gearbox.
    await p.eval(() => {
      const { ride } = window.ev
      ride.car.place(-496, 1400, Math.PI)
      ride.seat = 0
    })
    await wait(2200)
    const engine = () =>
        p.eval(() => {
          const { car, cars } = window.ev.ride,
            own = window.heard.engines[cars.indexOf(car)],
            get = (k) => own.parameters.get(k).value
          return {
            others: window.heard.engines.filter((e) => e !== own && e.parameters.get('on').value)
              .length,
            on: get('on'),
            rpm: get('rpm'),
            gear: get('gear'),
            want: car.rpm,
            in: car.gear,
          }
        }),
      idle = await engine(),
      running = await p.eval(level)
    ok(idle.on === 1 && Math.abs(idle.rpm - idle.want) < 60, 'motor ' + JSON.stringify(idle))
    ok(running > room + 4, `motor ${running}, oda ${room}`)
    // Each pickup has an engine of its own, and only the one in use runs.
    const voices = []
    for (const k of [1, 2]) {
      await p.eval((k) => {
        const { ride } = window.ev
        ride.fetch()
        ride.car = ride.cars[k]
        ride.seat = 0
      }, k)
      await wait(2600)
      const e = await engine(),
        loud = await p.eval(level)
      ok(e.on === 1 && !e.others && Math.abs(e.rpm - e.want) < 60, 'kamyonet ' + JSON.stringify(e))
      ok(loud > room + 4 && loud < -9, `kamyonet ${loud}, oda ${room}`)
      voices.push(loud)
    }
    await p.eval(() => {
      const { ride } = window.ev
      ride.fetch()
      ride.car = ride.cars[0]
      ride.seat = 0
    })
    await wait(400)
    await p.eval(() => {
      const { car } = window.ev.ride
      Object.assign(car.earth, { free: () => true, height: () => 0, kind: () => 'beton' })
      car.place(-20000, 30000, Math.PI)
    })
    await p.key('down', 'KeyW')
    await wait(2600)
    const fast = await engine(),
      full = await p.eval(level)
    await p.key('up', 'KeyW')
    ok(
      fast.gear === fast.in && fast.gear > 1 && Math.abs(fast.rpm - fast.want) < 500,
      JSON.stringify(fast),
    )
    ok(full > running + 4 && full < -9, `tam gaz ${full}, rölanti ${running}`)
    // Silence in the menu and with the knob at 0.
    await p.press('KeyM')
    ok(await p.until(() => window.heard.ctx.state === 'suspended', [], 3000), 'menüde ses sürüyor')
    await p.eval(() => {
      const knob = document.getElementById('volume')
      knob.value = '0'
      knob.dispatchEvent(new Event('input'))
    })
    await p.walk()
    await wait(1700)
    const off = await p.eval(level)
    ok(off < -75, 'kapalıyken ' + off)
    ok((await p.eval(() => document.getElementById('volumeValue').textContent)) === 'Kapalı')
    note(
      `bahçe ${garden.toFixed(0)}, oda ${room.toFixed(0)} (tizler ${(dull - birds).toFixed(0)}), rölanti ${running.toFixed(0)}, Isuzu ${voices[0].toFixed(0)}, L200 ${voices[1].toFixed(0)}, tam gaz ${full.toFixed(0)} dB`,
    )
    // Without its recordings the walk goes on.
    const poor = await browser.page({ size: [960, 540], routes: [['.mp3', 404]] })
    await poor.click('#start')
    await wait(1200)
    ok((await poor.state()).state !== 'loading', 'kayıtsız açılmadı')
    await poor.close()
    return p
  },
  // The menu that calls a car: by key, by mouse and by finger, and every way out of it.
  async cagir({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      cards = () =>
        [...document.querySelectorAll('#fleet button')].map((b) => ({
          text: b.innerText.replace(/\s+/g, ' ').trim(),
          off: b.disabled,
          picture: b.querySelector('img').naturalWidth,
        })),
      places = () =>
        window.ev.ride.cars.map((c) => (c.stands ? [Math.round(c.x), Math.round(c.y)].join() : 'yok')),
      hintText = () => document.getElementById('hint').textContent
    await p.press('KeyG')
    ok(!(await p.state()).dialog, 'menüde açıldı')
    ok(await p.until(carHere, [], 15000), 'arabalar gelmedi')
    await p.click('#start')
    await wait(250)
    const before = await p.eval(places)
    ok(before.join(' ') === '-482,589 -70,2190 600,2220 yok yok yok yok', 'ilk yerleri ' + before)
    await p.press('KeyG')
    let s = await p.state()
    ok(s.dialog === 'cars' && s.state === 'menu' && !s.lock, 'G açmadı ' + JSON.stringify(s))
    ok(!s.page && !(await p.eval(visible, 'welcome')), 'arkada ana menü duruyor')
    const list = await p.eval(cards)
    ok(
      list.length === 7 &&
        /^1 BMW 218i .*Garajda · \d+ m$/.test(list[0].text) &&
        /^2 Isuzu kamyonet .*Evin önünde · \d+ m$/.test(list[1].text) &&
        /^3 Mitsubishi L200 .*Evin önünde · \d+ m$/.test(list[2].text) &&
        /^4 Ford F-150 Raptor .*Çağırınca gelir$/.test(list[3].text) &&
        /^5 Ford Transit .*Çağırınca gelir$/.test(list[4].text) &&
        /^6 Fiat Egea .*Çağırınca gelir$/.test(list[5].text) &&
        /^7 Toyota Hilux .*Çağırınca gelir$/.test(list[6].text) &&
        list.every((c) => !c.off && c.picture === 640),
      'kartlar ' + JSON.stringify(list),
    )
    if (photo) await p.photo('cagir')
    const out = {
      G: () => p.press('KeyG'),
      Esc: () => p.press('Escape'),
      çarpı: () => p.click('#carsClose'),
      boşluk: () => p.click([20, 400]),
    }
    for (const [name, leave] of Object.entries(out)) {
      if (!(await p.state()).dialog) await p.press('KeyG')
      await leave()
      await wait(200)
      s = await p.state()
      ok(!s.dialog && s.state === 'playing' && s.lock, name + ' ile çıkış ' + JSON.stringify(s))
    }
    ok((await p.eval(places)).join() === before.join(), 'seçmeden araba oynadı')
    // On the lane of the village each comes near, and they do not stand in each other.
    await p.eval(() => window.ev.walker.spawn(-23050, -30312, -6128, 320, 0))
    await wait(150)
    for (const [k, choose, text] of [
      [1, () => p.press('Digit2'), /^Isuzu (yanında\.|en yakın yolda|geldi)/],
      [2, () => p.click('#fleet button:nth-child(3)'), /^L200 (yanında\.|en yakın yolda|geldi)/],
      [0, () => p.press('Enter'), /^BMW (yanında\.|en yakın yolda|geldi)/],
      [3, () => p.press('Digit4'), /^Raptor (yanında\.|en yakın yolda|geldi)/],
      [4, () => p.press('Digit5'), /^Transit (yanında\.|en yakın yolda|geldi)/],
      [5, () => p.press('Digit6'), /^Egea (yanında\.|en yakın yolda|geldi)/],
      [6, () => p.press('Digit7'), /^Hilux (yanında\.|en yakın yolda|geldi)/],
    ]) {
      await p.press('KeyG')
      if (!k) await p.eval(() => document.querySelector('#fleet button').focus())
      await choose()
      await wait(200)
      const r = await p.eval((k) => {
        const { ride, walker } = window.ev,
          car = ride.cars[k]
        return [ride.car === car, Math.hypot(car.x - walker.x, car.y - walker.y) / 100]
      }, k)
      ok(r[0] && r[1] < 40, k + '. araba gelmedi ' + r)
      ok(text.test(await p.eval(hintText)), 'haber ' + (await p.eval(hintText)))
    }
    const apart = await p.eval(() => {
      const { cars } = window.ev.ride
      return Math.min(
        ...cars.flatMap((a) =>
          cars
            .filter((b) => b !== a)
            .map((b) => Math.min(...a.rim().map(([x, y]) => Math.hypot(...b.into(x, y))))),
        ),
      )
    })
    ok(apart > 0.9, 'arabalar iç içe ' + apart)
    if (photo) await p.photo('cagir-koy')
    // All of them go back from the settings, the last four to nowhere.
    await p.press('KeyM')
    await sendHome(p)
    ok((await p.eval(places)).join() === before.join(), 'yerlerine dönmediler')
    await p.close()
    const packed = JSON.parse(readFileSync('world.lock.json', 'utf8')),
      q = await browser.page({ ...phone, routes: [[packed.l200.packed, 404]] })
    ok(
      await q.until(() => /^Bazı arabalar yüklenemedi/.test(hint.textContent), [], 15000),
      'eksik araba söylenmedi',
    )
    await q.tap('#start')
    await q.eval(() => window.ev.walker.spawn(271, 1400, 0, 0, 5))
    await wait(150)
    await q.tap('#call')
    await wait(150)
    const some = await q.eval(cards)
    ok(
      !some[0].off && !some[1].off && some[2].off && /Yüklenemedi$/.test(some[2].text),
      'gelmeyen araba ' + JSON.stringify(some),
    )
    await q.tap('#fleet button:nth-child(2)')
    await wait(200)
    ok(
      /^Isuzu garajın önünde · \d+ m$/.test(await q.eval(hintText)),
      'telefonda ' + (await q.eval(hintText)),
    )
    ok(!q.errors.length, q.errors.join(' | '))
    await q.close()
    note('tuş, fare, parmak · dört çıkış · yedi araba')
  },
  async 'cagir-ekran'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] })
    ok(await p.until(carHere, [], 15000), 'arabalar gelmedi')
    await p.click('#start')
    await wait(200)
    // On every screen a card shows all its words, and the list needs no second direction to scroll.
    for (const size of [
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [844, 390],
      [390, 844],
    ]) {
      await p.resize(...size)
      await p.press('KeyG')
      await wait(200)
      const cut = await p.eval(() =>
        [...document.querySelectorAll('#fleet, #fleet :is(button, b, span, small)')]
          .filter((o) => o.scrollWidth > o.clientWidth + 1 && o.clientWidth)
          .map((o) => o.textContent),
      )
      ok(!cut.length, size.join('×') + ' sığmıyor: ' + cut.join(' | '))
      if (photo) await p.photo('cagir-' + size.join('x'))
      await p.press('Escape')
      await wait(100)
    }
    note('yedi araba beş ekranda')
    return p
  },
  // Each pickup: walked to, opened, driven through the gate to the lane, left there.
  async 'surus-kamyonet'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] })
    ok(await p.until(carHere, [], 15000), 'arabalar gelmedi')
    await p.click('#start')
    const times = []
    // Each from its place on the lane to the village. The L200 first pulls out round the Isuzu.
    for (const [k, name, left, right] of [
      [1, 'isuzu', 0, 0],
      [2, 'l200', 1200, 700],
    ]) {
      const car = (f) => p.eval((k, f) => window.ev.ride.cars[k][f], k, f),
        // Only the L200 has a lever and a handbrake that move.
        levers = (ahead, up) =>
          p.until(
            (ahead, up) =>
              ['Shifter', 'Handbrake'].every((name, n) => {
                const { rotation } = window.ev.scene.getObjectByName(name)
                return Math.abs(rotation.x - [ahead, up][n]) < 0.02
              }),
            [ahead, up],
            3000,
          )
      await p.eval((k) => {
        const { ride, walker } = window.ev,
          c = ride.cars[k],
          [x, y] = c.at(1.55, c.kind.doors[0].hinge[1] - 0.75)
        walker.spawn(x, y, -49, 0, -14)
      }, k)
      await wait(150)
      let g = await p.eval(carState)
      ok(g.act === 'E Sürücü kapısını aç' && g.ride === 'F Arabaya bin', name + ' ' + JSON.stringify(g))
      await p.press('KeyE')
      ok(
        await p.until((k) => window.ev.ride.cars[k].doors[0].swing > 1, [k]),
        name + ' kapısı açılmadı',
      )
      if (photo) await p.photo('kamyonet-kapi-' + name)
      if (k === 2) ok(await levers(0.199, -0.3), 'l200 vites kolu P yerinde, el freni çekili değil')
      await p.press('KeyF')
      ok(await p.until(() => window.ev.ride.drives, [], 4000), name + ' binilemedi')
      ok(await p.eval((k) => window.ev.ride.car === window.ev.ride.cars[k], k), 'başka arabaya bindi')
      await wait(700)
      if (photo) await p.photo('kamyonet-ic-' + name)
      await p.eval(() => {
        window.times = []
        let last = performance.now()
        const tick = (now) => {
          window.times.push(now - last)
          last = now
          if (window.times.length < 400) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      const start = Date.now()
      let turned = '',
        gas = false
      while ((await car('x')) > -900 && Date.now() - start < 9000) {
        const t = Date.now() - start,
          turn = t < left ? 'KeyA' : t < left + right ? 'KeyD' : '',
          slow = (await car('speed')) < (t < left + right ? 2.2 : 5)
        if (turn !== turned) {
          if (turned) await p.key('up', turned)
          if (turn) await p.key('down', turn)
          turned = turn
        }
        if (slow !== gas) await p.key(slow ? 'down' : 'up', 'KeyW')
        gas = slow
        await wait(25)
      }
      ok((await car('x')) < -850, name + ' yola çıkamadı ' + [await car('x'), await car('y')])
      ok(!(await car('knock')), name + ' çarptı')
      if (k === 2) ok(await levers(-0.17, 0), 'l200 vites kolu D yerinde, el freni inik değil')
      await p.key('up', 'KeyW')
      await p.key('down', 'Space')
      ok(await p.until((k) => window.ev.ride.cars[k].speed < 0.2, [k], 6000), name + ' durmadı')
      await p.key('up', 'Space')
      times.push(...(await p.eval(() => window.times.slice(5))))
      await p.press('KeyV')
      await wait(500)
      if (photo) await p.photo('kamyonet-dis-' + name)
      await p.press('KeyV')
      await p.press('KeyF')
      ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), name + ' inilemedi')
      await p.eval((k) => window.ev.ride.cars[k].home(), k)
    }
    times.sort((a, b) => a - b)
    note(
      `kare ortası ${times[times.length >> 1].toFixed(1)} ms, yüzde 95 ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms`,
    )
    return p
  },
  // The Raptor is nowhere until it is called. It comes before the garage and leaves by the gate.
  async 'surus-raptor'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      car = (f) => p.eval((f) => window.ev.ride.cars[3][f], f),
      drawn = () =>
        p.eval(() => {
          let n = 0
          window.ev.scene.traverseVisible((o) => (n += o.name === 'Door_RR'))
          return n
        })
    ok(await p.until(carHere, [], 15000), 'arabalar gelmedi')
    await p.click('#start')
    await p.eval(() => window.ev.walker.spawn(-250, 1500, -44, -75, -14))
    await wait(150)
    ok(!(await car('stands')), 'çağrılmadan duruyor')
    const before = await drawn()
    await p.press('KeyG')
    await p.press('Digit4')
    await wait(300)
    ok((await car('stands')) && (await drawn()) === before + 1, 'çağrılınca gelmedi')
    ok((await car('y')) > 1150 && (await car('y')) < 1400, 'garajın önünde değil ' + (await car('y')))
    await p.eval(() => {
      const { ride, walker } = window.ev,
        c = ride.cars[3],
        [x, y] = c.at(1.6, c.kind.doors[0].hinge[1] - 0.75)
      walker.spawn(x, y, -44, -90, -14)
    })
    await wait(150)
    let g = await p.eval(carState)
    ok(g.act === 'E Sürücü kapısını aç' && g.ride === 'F Arabaya bin', 'yanında ' + JSON.stringify(g))
    if (photo) await p.photo('raptor-yaninda')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.drives, [], 4000), 'binilemedi')
    ok(await p.until(() => window.ev.ride.car.doors[0].swing === 0, [], 3000), 'kapı kapanmadı')
    g = await p.eval(carState)
    ok(g.act === 'E Araç kapısını aç', 'kapının önünde ' + g.act)
    if (photo) await p.photo('raptor-ic')
    await p.press('KeyE')
    ok(
      await p.until(() => window.ev.gates.all.find((d) => d.name === 'Araç kapısı').swing > 1.4),
      'araç kapısı arabaya takıldı',
    )
    await p.eval(() => {
      const times = (window.times = [])
      let last = performance.now()
      const tick = (now) => {
        times.push(now - last)
        last = now
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.key('down', 'KeyW')
    ok(
      await p.until(() => window.ev.ride.car.y > 1880, [], 6000),
      'kapıdan çıkmadı ' + (await car('y')),
    )
    await p.key('down', 'KeyD')
    await wait(500)
    await p.key('up', 'KeyW')
    await p.key('up', 'KeyD')
    await p.key('down', 'Space')
    ok(await p.until(() => window.ev.ride.car.speed < 0.2, [], 6000), 'durmadı')
    await p.key('up', 'Space')
    const times = await p.eval(() => window.times.slice(5).sort((a, b) => a - b))
    note(
      `kare ortası ${times[times.length >> 1].toFixed(1)} ms, yüzde 95 ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms`,
    )
    ok(!(await car('knock')), 'çarptı')
    await p.press('KeyV')
    await wait(500)
    if (photo) await p.photo('raptor-dis')
    await p.press('KeyV')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'inilemedi')
    await p.press('KeyM')
    await sendHome(p)
    ok(!(await car('stands')) && (await drawn()) === before, 'geri götürülünce ortada kaldı')
    return p
  },
  // The Transit comes the same way. All five of its doors open: one slides, two are in its tail. One may
  // sit behind the driver too, and behind the wheel its dials and its map are alive.
  async 'surus-transit'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      car = (f) => p.eval((f) => window.ev.ride.cars[4][f], f),
      stand = async (side, ahead, turn, pitch = -6) => {
        await p.eval(
          (side, ahead, turn, pitch) => {
            const { ride, walker } = window.ev,
              c = ride.cars[4],
              [x, y] = c.at(side, ahead)
            walker.spawn(x, y, c.z, (c.yaw * 180) / Math.PI + turn, pitch)
          },
          side,
          ahead,
          turn,
          pitch,
        )
        await wait(150)
      },
      swung = (k, far) =>
        p.until((k, far) => window.ev.ride.cars[4].doors[k].swing > far, [k, far], 4000)
    ok(await p.until(carHere, [], 15000), 'arabalar gelmedi')
    await p.click('#start')
    ok(!(await car('stands')), 'çağrılmadan duruyor')
    // The white one in the village stands there all the time, whatever becomes of the other.
    ok(await p.until(whiteTransit, [], 5000), 'köyde beyaz Transit yok')
    await p.eval(() => window.ev.walker.spawn(-1300, 2560, -49, -20, -8))
    await wait(150)
    await p.press('KeyG')
    await p.press('Digit5')
    await wait(300)
    ok(await car('stands'), 'çağrılınca gelmedi')
    ok(await p.eval(whiteTransit), 'çağırınca köydeki Transit gitti')
    // On the level lane before the house, with free ground on all sides.
    await p.eval(() => window.ev.ride.cars[4].place(-1500, 2270, -Math.PI / 2))
    await stand(-2.1, -0.1, -90)
    let g = await p.eval(carState)
    ok(
      g.act === 'E Sürgülü kapıyı aç' && g.ride === 'F Arabaya otur',
      'sürgülü kapıda ' + JSON.stringify(g),
    )
    await p.press('KeyE')
    ok(await swung(2, 1), 'sürgülü kapı açılmadı')
    const slides = await p.eval(() => {
      const model = window.ev.scene.getObjectByName('Door_TL').parent,
        { position, rotation } = model.getObjectByName('Door_RR')
      return [position.x, position.z, rotation.y]
    })
    ok(slides[0] < -1.1 && slides[1] < -0.7 && !slides[2], 'kapı kaymadı ' + slides)
    if (photo) await p.photo('transit-surgulu')
    for (const [k, side, name] of [
      [3, 0.45, 'Bagajın sol kapısını'],
      [4, -0.45, 'Bagajın sağ kapısını'],
    ]) {
      await stand(side, -3.75, 0)
      g = await p.eval(carState)
      ok(g.act === 'E ' + name + ' aç' && !g.ride, 'bagajda ' + JSON.stringify(g))
      await p.press('KeyE')
      ok(await swung(k, 1.7), name + ' açılmadı')
    }
    await stand(0, -5.4, 0, -2)
    if (photo) await p.photo('transit-bagaj')
    // From the seat behind the driver one only looks.
    await stand(-2.1, -0.1, -90)
    await p.press('KeyF')
    ok(
      await p.until(() => window.ev.ride.seat === 2 && !window.ev.ride.moving, [], 4000),
      'orta sıraya oturulamadı',
    )
    ok(!(await p.eval(() => window.ev.ride.drives)), 'orta sıradan sürülüyor')
    if (photo) await p.photo('transit-orta')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'orta sıradan inilemedi')
    await stand(1.75, 0.8, 90)
    g = await p.eval(carState)
    ok(g.act === 'E Sürücü kapısını aç' && g.ride === 'F Arabaya bin', 'yanında ' + JSON.stringify(g))
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.drives, [], 4000), 'binilemedi')
    await p.press('KeyL')
    await wait(300)
    if (photo) await p.photo('transit-ic')
    await p.eval(() => {
      const times = (window.times = [])
      let last = performance.now()
      const tick = (now) => {
        times.push(now - last)
        last = now
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.key('down', 'KeyW')
    ok(
      await p.until(() => window.ev.ride.car.speed > 6, [], 6000),
      'hızlanmadı ' + (await car('speed')),
    )
    await p.key('up', 'KeyW')
    await p.key('down', 'Space')
    ok(await p.until(() => window.ev.ride.car.speed < 0.2, [], 6000), 'durmadı')
    await p.key('up', 'Space')
    ok(
      await p.until(() => window.ev.ride.car.doors.every((d) => !d.swing), [], 3000),
      'açık kapıyla sürüyor',
    )
    const times = await p.eval(() => window.times.slice(5).sort((a, b) => a - b))
    note(
      `kare ortası ${times[times.length >> 1].toFixed(1)} ms, yüzde 95 ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms`,
    )
    ok(!(await car('knock')), 'çarptı')
    await p.press('KeyV')
    await wait(500)
    if (photo) await p.photo('transit-dis')
    await p.press('KeyV')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'inilemedi')
    await p.press('KeyM')
    await sendHome(p)
    ok(!(await car('stands')), 'geri götürülünce ortada kaldı')
    ok(await p.eval(whiteTransit), 'geri götürünce köydeki Transit gitti')
    return p
  },
  // The Egea comes the same way. Its four doors open, the needles follow the engine, every lamp of its
  // tail is its own, and one may sit in the back.
  async 'surus-egea'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      car = (f) => p.eval((f) => window.ev.ride.cars[5][f], f),
      stand = async (side, ahead, turn, pitch = -8) => {
        await p.eval(
          (side, ahead, turn, pitch) => {
            const { ride, walker } = window.ev,
              c = ride.cars[5],
              [x, y] = c.at(side, ahead)
            walker.spawn(x, y, c.z, (c.yaw * 180) / Math.PI + turn, pitch)
          },
          side,
          ahead,
          turn,
          pitch,
        )
        await wait(150)
      },
      // How bright its lamps are. No other car has these spokes.
      glow = () =>
        p.eval(() => {
          const { scene } = window.ev,
            found = {}
          let all
          scene.traverse((o) => (all ??= o.material?.name === 'Spoke' ? o : undefined))
          while (all.parent !== scene) all = all.parent
          all.traverse(({ material: m }) => {
            if (/ lamp$/.test(m?.name)) found[m.name] = m.emissiveIntensity
          })
          return found
        })
    ok(await p.until(carHere, [], 15000), 'arabalar gelmedi')
    await p.click('#start')
    ok(!(await car('stands')), 'çağrılmadan duruyor')
    await p.eval(() => window.ev.walker.spawn(-1300, 2560, -49, -20, -8))
    await wait(150)
    await p.press('KeyG')
    await p.press('Digit6')
    await wait(300)
    ok(await car('stands'), 'çağrılınca gelmedi')
    // On the level lane before the house, with free ground on all sides.
    await p.eval(() => window.ev.ride.cars[5].place(-1500, 2270, -Math.PI / 2))
    for (const [k, side, ahead, name] of [
      [0, 1.6, 0.1, 'Sürücü kapısını'],
      [1, -1.6, 0.1, 'Ön yolcu kapısını'],
      [2, 1.6, -0.95, 'Sol arka kapıyı'],
      [3, -1.6, -0.95, 'Sağ arka kapıyı'],
    ]) {
      await stand(side, ahead, 90 * Math.sign(side))
      const g = await p.eval(carState)
      ok(g.act === 'E ' + name + ' aç', 'kapıda ' + JSON.stringify(g))
      await p.press('KeyE')
      ok(
        await p.until((k) => window.ev.ride.cars[5].doors[k].swing > 0.7, [k], 4000),
        name + ' açılmadı',
      )
    }
    await stand(3.4, 2.4, 128, -10)
    if (photo) await p.photo('egea-kapilar')
    // From the back seat one only looks.
    await stand(1.9, -1.3, 75)
    await p.press('KeyF')
    ok(
      await p.until(() => window.ev.ride.seat === 2 && !window.ev.ride.moving, [], 4000),
      'arkaya oturulamadı',
    )
    ok(!(await p.eval(() => window.ev.ride.drives)), 'arkadan sürülüyor')
    if (photo) await p.photo('egea-arka')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'arkadan inilemedi')
    await stand(1.7, 0.1, 90)
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.drives, [], 4000), 'binilemedi')
    const dark = await glow()
    await p.press('KeyL')
    await wait(300)
    const lit = await glow()
    ok(
      ['Head lamp', 'Day lamp', 'Fog lamp'].every((n) => lit[n] > dark[n]),
      'farlar ' + JSON.stringify([dark, lit]),
    )
    if (photo) await p.photo('egea-ic')
    await p.eval(() => {
      const times = (window.times = [])
      let last = performance.now()
      const tick = (now) => {
        times.push(now - last)
        last = now
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.key('down', 'KeyW')
    ok(
      await p.until(() => window.ev.ride.car.speed > 6, [], 6000),
      'hızlanmadı ' + (await car('speed')),
    )
    const going = await glow()
    await p.key('up', 'KeyW')
    // The brake lamps, and then, still on the pedal, those of the reverse gear.
    await p.key('down', 'KeyS')
    await wait(150)
    const slow = await glow()
    ok(
      slow['Stop lamp'] > going['Stop lamp'] && slow['Tail lamp'] > going['Tail lamp'],
      'stoplar ' + JSON.stringify([going, slow]),
    )
    ok(await p.until(() => window.ev.ride.car.reverse, [], 6000), 'geri vitese geçmedi')
    await wait(300)
    const back = await glow()
    ok(
      back['Reverse lamp'] > going['Reverse lamp'] && back['Stop lamp'] === going['Stop lamp'],
      'geri lambası ' + JSON.stringify(back),
    )
    await p.key('up', 'KeyS')
    await p.key('down', 'Space')
    ok(await p.until(() => window.ev.ride.car.speed < 0.2, [], 6000), 'durmadı')
    await p.key('up', 'Space')
    ok(
      await p.until(() => window.ev.ride.car.doors.every((d) => !d.swing), [], 3000),
      'açık kapıyla sürüyor',
    )
    const times = await p.eval(() => window.times.slice(5).sort((a, b) => a - b))
    note(
      `kare ortası ${times[times.length >> 1].toFixed(1)} ms, yüzde 95 ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms`,
    )
    ok(!(await car('knock')), 'çarptı')
    await p.press('KeyV')
    await wait(500)
    if (photo) await p.photo('egea-dis')
    await p.press('KeyV')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'inilemedi')
    await p.press('KeyM')
    await sendHome(p)
    ok(!(await car('stands')), 'geri götürülünce ortada kaldı')
    return p
  },
  async 'surus-hilux'({ ok, note }) {
    const p = await browser.page({ size: [1366, 768] }),
      car = (f) => p.eval((f) => window.ev.ride.cars[6][f], f),
      stand = async (side, ahead, turn, pitch = -8) => {
        await p.eval(
          (side, ahead, turn, pitch) => {
            const { ride, walker } = window.ev,
              c = ride.cars[6],
              [x, y] = c.at(side, ahead)
            walker.spawn(x, y, c.z, (c.yaw * 180) / Math.PI + turn, pitch)
          },
          side,
          ahead,
          turn,
          pitch,
        )
        await wait(150)
      },
      // How bright its lamps are, and where its needles and levers stand. No other car has this woven disc.
      glow = () =>
        p.eval(() => {
          const { scene } = window.ev,
            found = {}
          let all
          scene.traverse((o) => (all ??= o.material?.name === 'Weave' ? o : undefined))
          while (all.parent !== scene) all = all.parent
          all.traverse(({ material: m }) => {
            if (/ lamp$/.test(m?.name)) found[m.name] = m.emissiveIntensity
          })
          const part = (name) => all.getObjectByName(name),
            { Needle_Rpm: rpm, Needle_Speed: speed } = Object.fromEntries(
              ['Needle_Rpm', 'Needle_Speed'].map((n) => [
                n,
                // The turn about the needle's own axis, without the lean of its dial.
                (2 * Math.atan2(part(n).quaternion.z, part(n).quaternion.w)) / 3.6826,
              ]),
            )
          Object.assign(found, {
            rpm,
            speed,
            lever: part('Shifter').rotation.toArray().slice(0, 3),
            brake: part('Handbrake').rotation.x,
            held: part('Sign_Park').visible,
            lights: part('Sign_Lights').visible,
          })
          return found
        })
    ok(await p.until(carHere, [], 15000), 'arabalar gelmedi')
    await p.click('#start')
    ok(!(await car('stands')), 'çağrılmadan duruyor')
    await p.eval(() => window.ev.walker.spawn(-1300, 2560, -49, -20, -8))
    await wait(150)
    await p.press('KeyG')
    await p.press('Digit7')
    await wait(300)
    ok(await car('stands'), 'çağrılınca gelmedi')
    // On the level lane before the house, with free ground on all sides.
    await p.eval(() => window.ev.ride.cars[6].place(-1500, 2270, -Math.PI / 2))
    for (const [k, side, ahead, name] of [
      [0, 1.6, 0.1, 'Sürücü kapısını'],
      [1, -1.6, 0.1, 'Ön yolcu kapısını'],
      [2, 1.6, -0.95, 'Sol arka kapıyı'],
      [3, -1.6, -0.95, 'Sağ arka kapıyı'],
    ]) {
      await stand(side, ahead, 90 * Math.sign(side))
      const g = await p.eval(carState)
      ok(g.act === 'E ' + name + ' aç', 'kapıda ' + JSON.stringify(g))
      await p.press('KeyE')
      ok(
        await p.until((k) => window.ev.ride.cars[6].doors[k].swing > 0.7, [k], 4000),
        name + ' açılmadı',
      )
    }
    await stand(3.4, 2.4, 128, -10)
    if (photo) await p.photo('hilux-kapilar')
    // From the back seat one only looks.
    await stand(1.9, -1.3, 75)
    await p.press('KeyF')
    ok(
      await p.until(() => window.ev.ride.seat === 2 && !window.ev.ride.moving, [], 4000),
      'arkaya oturulamadı',
    )
    ok(!(await p.eval(() => window.ev.ride.drives)), 'arkadan sürülüyor')
    if (photo) await p.photo('hilux-arka')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'arkadan inilemedi')
    await stand(1.7, 0.1, 90)
    await p.press('KeyF')
    const empty = await glow()
    ok(empty.held && !empty.brake, 'boşken el freni çekili değil ' + JSON.stringify(empty))
    ok(await p.until(() => window.ev.ride.drives, [], 4000), 'binilemedi')
    await wait(900)
    const dark = await glow()
    ok(
      !dark.held && dark.brake > 0.24 && dark.lever[0] > 0.1 && dark.rpm > empty.rpm,
      'el freni inmedi, birinci vites takılmadı ' + JSON.stringify(dark),
    )
    await p.press('KeyL')
    await wait(300)
    const lit = await glow()
    ok(
      ['Head lamp', 'Day lamp', 'Fog lamp'].every((n) => lit[n] > dark[n]) &&
        lit.lights &&
        !dark.lights,
      'farlar ' + JSON.stringify([dark, lit]),
    )
    if (photo) await p.photo('hilux-ic')
    await p.eval(() => {
      const times = (window.times = [])
      let last = performance.now()
      const tick = (now) => {
        times.push(now - last)
        last = now
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.key('down', 'KeyW')
    ok(
      await p.until(() => window.ev.ride.car.speed > 6, [], 6000),
      'hızlanmadı ' + (await car('speed')),
    )
    const going = await glow()
    ok(
      going.speed > dark.speed + 0.05 && going.rpm > dark.rpm,
      'ibreler ' + JSON.stringify([dark, going]),
    )
    await p.key('up', 'KeyW')
    // The brake lamps, and then, still on the pedal, those of the reverse gear.
    await p.key('down', 'KeyS')
    await wait(150)
    const slow = await glow()
    ok(
      slow['Stop lamp'] > going['Stop lamp'] && slow['Tail lamp'] > going['Tail lamp'],
      'stoplar ' + JSON.stringify([going, slow]),
    )
    ok(await p.until(() => window.ev.ride.car.reverse, [], 6000), 'geri vitese geçmedi')
    await wait(300)
    const back = await glow()
    ok(
      back['Reverse lamp'] > going['Reverse lamp'] &&
        back['Stop lamp'] === going['Stop lamp'] &&
        back.lever[2] < -0.1,
      'geri lambası ve vitesi ' + JSON.stringify(back),
    )
    await p.key('up', 'KeyS')
    await p.key('down', 'Space')
    ok(await p.until(() => window.ev.ride.car.speed < 0.2, [], 6000), 'durmadı')
    await p.key('up', 'Space')
    ok(
      await p.until(() => window.ev.ride.car.doors.every((d) => !d.swing), [], 3000),
      'açık kapıyla sürüyor',
    )
    const times = await p.eval(() => window.times.slice(5).sort((a, b) => a - b))
    note(
      `kare ortası ${times[times.length >> 1].toFixed(1)} ms, yüzde 95 ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms`,
    )
    ok(!(await car('knock')), 'çarptı')
    await p.press('KeyV')
    await wait(500)
    if (photo) await p.photo('hilux-dis')
    await p.press('KeyV')
    await p.press('KeyF')
    ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), 'inilemedi')
    await p.press('KeyM')
    await sendHome(p)
    ok(!(await car('stands')), 'geri götürülünce ortada kaldı')
    return p
  },
  // The same on a phone: two thumbs, no keys.
  async 'surus-telefon'({ ok }) {
    for (const size of [
      [844, 390],
      [390, 844],
    ]) {
      const p = await browser.page({ size, phone: true }),
        name = size.join('x') + ' '
      ok(await p.until(carHere, [], 15000), name + 'araba gelmedi')
      await p.tap('#start')
      await p.eval(() => window.ev.walker.spawn(-250, 620, -44, -75, -14))
      await p.until(() => document.getElementById('ride').checkVisibility())
      await p.tap('#act')
      ok(await p.until(() => window.ev.ride.car.doors[0].swing > 1), name + 'kapı açılmadı')
      await p.tap('#ride')
      ok(await p.until(() => window.ev.ride.drives, [], 4000), name + 'binilemedi')
      await p.tap('#act')
      ok(await p.until(() => window.ev.ride.shutter.lift > 230, [], 5000), name + 'kepenk açılmadı')
      const middle = (id) =>
          p.eval((id) => {
            const r = document.getElementById(id).getBoundingClientRect()
            return [r.x + r.width / 2, r.y + r.height / 2]
          }, id),
        [gas, brake, stick] = [await middle('gas'), await middle('brake'), await middle('stick')]
      await p.touch(1, ...gas)
      ok(await p.until(() => window.ev.ride.car.y > 1000, [], 5000), name + 'gaz çalışmadı')
      // The other thumb steers meanwhile.
      const { yaw } = await p.eval(() => ({ yaw: window.ev.ride.car.yaw }))
      await p.touch(2, ...stick)
      await p.touch(2, stick[0] + 40, stick[1])
      await wait(350)
      ok((await p.eval(() => window.ev.ride.car.yaw)) > yaw + 0.02, name + 'direksiyon dönmedi')
      await p.lift(2)
      await p.lift(1)
      await p.touch(3, ...brake)
      ok(await p.until(() => window.ev.ride.car.speed < 0.3, [], 4000), name + 'fren çalışmadı')
      await p.lift(3)
      await p.tap('#camera')
      await p.tap('#lamps')
      await wait(200)
      let g = await p.eval(carState)
      ok(g.behind && g.lamps, name + 'kamera veya far düğmesi')
      if (photo) await p.photo('araba-telefon-' + size[0])
      await p.until(() => document.getElementById('ride').checkVisibility())
      await p.tap('#ride')
      ok(await p.until(() => window.ev.ride.seat === -1, [], 4000), name + 'inilemedi')
      g = await p.eval(carState)
      ok(!g.dash, name + 'inince gösterge kaldı')
      ok(!p.errors.length, name + p.errors.join(' | '))
      await p.close()
    }
  },
  // The chihuahua from its house to the living room and back again.
  async kopek({ ok, note }) {
    const init = () => {
        // A row of ten barks is 4.5 seconds long. Nothing else is.
        const begin = AudioBufferSourceNode.prototype.start
        window.barks = 0
        AudioBufferSourceNode.prototype.start = function (...a) {
          if (Math.abs(this.buffer?.duration - 4.5) < 0.2) window.barks++
          return begin.apply(this, a)
        }
      },
      state = () => {
        const { walker: w, pet, scene } = window.ev,
          { mind: m } = pet()
        return {
          mode: m.mode,
          pose: m.wish.pose,
          asleep: m.asleep,
          at: [m.x, m.y, m.z].map(Math.round),
          far: Math.hypot(m.x - w.x, m.y - w.y),
          level: Math.abs(m.z - w.z) < 60,
          kennel: Math.hypot(m.x - 1796, m.y - 1562),
          open: m.gates.all.filter((g) => g.goal).map((g) => g.name),
          parts: ['Köpek', 'Köpek_uzaktan'].map((n) => scene.getObjectByName(n).visible),
        }
      },
      here = async (p, name, ms) => {
        const came = await p.until(
          () => {
            const { walker: w, pet } = window.ev,
              { mind: m } = pet()
            return (
              m.mode !== 'koş' && Math.abs(m.z - w.z) < 60 && Math.hypot(m.x - w.x, m.y - w.y) < 330
            )
          },
          [],
          ms,
        )
        ok(came, name + ' gelmedi ' + JSON.stringify(await p.eval(state)))
        return came
      },
      frames = async (p, ms) => {
        const count = () => p.eval(() => window.ev.renderer.info.render.frame),
          before = await count()
        await wait(ms)
        return ((await count()) - before) / (ms / 1000)
      },
      // Comes in from the road with every door shut.
      home = async (p, ...at) => {
        ok(await p.until(() => !!window.ev.pet(), [], 15000), 'köpek inmedi')
        const s = await p.eval(state)
        ok(s.mode === 'yuva' && s.kennel < 3, 'yerinde değil ' + JSON.stringify(s))
        await p.click('#start')
        await wait(150)
        await p.eval((at) => {
          for (const g of window.ev.gates.all) g.goal = 0
          window.ev.walker.spawn(...at)
        }, at)
      },
      desk = { dog: true, init, size: [960, 540] },
      [p, r, q] = await Promise.all([
        browser.page(desk),
        browser.page(desk),
        browser.page({ dog: true, ...phone }),
      ])
    const greet = async () => {
      const since = Date.now()
      await home(p, 560, 540, 0, 62, -14)
      if (await here(p, 'salona', 15000)) note(`salona ${((Date.now() - since) / 1000).toFixed(1)} sn`)
      await wait(2500)
      let s = await p.eval(state)
      ok(s.mode === 'selam' && s.parts.join() === 'true,false', 'karşılamadı ' + JSON.stringify(s))
      const barks = await p.eval(() => window.barks)
      ok(barks >= 2, 'havlamadı ' + barks)
      if (photo) await p.photo('kopek-salon')
      ok((await frames(p, 500)) > 5, 'köpek görünürken çizim duruyor')
      // They leave: it goes home, and nothing moves any more.
      await p.eval(() => window.ev.walker.spawn(-107200, -59700, -13646, 230, 4))
      ok(
        await p.until(() => window.ev.pet().mind.mode === 'yuva', [], 20000),
        'dönmedi ' + JSON.stringify(await p.eval(state)),
      )
      await wait(1500)
      s = await p.eval(state)
      ok(s.kennel < 20 && !s.open.length, 'yerinde değil ' + JSON.stringify(s))
      ok((await frames(p, 600)) === 0, 'köpek uzaktayken çizim sürüyor')
    }
    // Up to the roof by doors it opens itself. Asleep it costs only a few pictures a second.
    const sleep = async () => {
      await home(r, 786, 692, 612, 0, -16)
      if (await here(r, 'sinemaya', 25000)) await wait(1200)
      await r.eval(() => window.ev.pet().mind.obey('takip'))
      // The eyes on the dog, wherever between the seats it stands.
      await r.eval(() => {
        const { walker: w, pet } = window.ev,
          { mind: m } = pet()
        w.yaw = Math.atan2(m.x - w.x, w.y - m.y)
        w.pitch = -Math.atan2(140, Math.hypot(m.x - w.x, m.y - w.y))
        dispatchEvent(new Event('resize'))
      })
      await wait(800)
      if (photo) await r.photo('kopek-sinema')
      const slept = await r.until(
        () => {
          const { mind } = window.ev.pet()
          mind.stood = 70
          if (mind.act?.name !== 'otur') mind.act = undefined
          mind.acts = []
          return mind.mode === 'yanında' && mind.asleep
        },
        [],
        9000,
      )
      ok(slept, 'uyumadı ' + JSON.stringify(await r.eval(state)))
      // Each picture is drawn in two parts.
      const nap = (await frames(r, 1200)) / 2
      ok(nap > 2 && nap < 12, 'uyurken saniyede ' + nap.toFixed(0) + ' çizim')
      if (photo) await r.photo('kopek-uyku')
      ok(!r.errors.length, 'sinema: ' + r.errors.join(' | '))
      await r.close()
    }
    const touch = async () => {
      await q.tap('#start')
      await q.eval(() => window.ev.walker.spawn(271, 1500, -47, 60, -10))
      ok(await q.until(() => !!window.ev.pet(), [], 15000), 'telefon: köpek inmedi')
      await here(q, 'telefon: bahçeye', 12000)
      if (photo) await q.photo('kopek-telefon')
      ok(!q.errors.length, 'telefon: ' + q.errors.join(' | '))
      await q.close()
    }
    await Promise.all([greet(), sleep(), touch()])
    return p
  },
  // What it is told: with E and the mouse, with a finger, and the whistle.
  async 'kopek-komut'({ ok, note }) {
    const mind = () => {
        const { walker: w, pet } = window.ev,
          { mind: m } = pet()
        return {
          mode: m.mode,
          order: m.order,
          act: m.act?.name ?? m.acts[0],
          pose: m.wish.pose,
          far: Math.hypot(m.x - w.x, m.y - w.y),
          kennel: Math.hypot(m.x - 1796, m.y - 1562),
        }
      },
      // The eyes on the dog, or beside it.
      look = async (p, aside = 0) => {
        await p.eval((aside) => {
          const { walker: w, pet } = window.ev,
            { mind: m } = pet()
          w.yaw = Math.atan2(m.x - w.x, w.y - m.y) + aside
          w.pitch = Math.atan2(m.z + 16 - w.eye, Math.hypot(m.x - w.x, m.y - w.y))
          dispatchEvent(new Event('resize'))
        }, aside)
        await wait(120)
      },
      is = async (p, name, ms, order, mode) =>
        ok(
          await p.until(
            (order, mode) => {
              const { mind: m } = window.ev.pet()
              return (m.order ?? null) === order && (!mode || m.mode === mode)
            },
            [order, mode],
            ms,
          ),
          name + ' ' + JSON.stringify(await p.eval(mind)),
        ),
      begin = async (p, press) => {
        ok(await p.until(() => !!window.ev.pet(), [], 15000), 'köpek inmedi')
        await press('#start')
        ok(
          await p.until(() => window.ev.pet().mind.mode === 'selam', [], 15000),
          'karşılamadı ' + JSON.stringify(await p.eval(mind)),
        )
      },
      // The names on the wheel, and where each of them stands.
      names = ['Beni takip et', 'Otur', 'Yat', 'Yerine git', 'Göbeğini aç', 'Pati ver'],
      // No button on another, none over the edge, every one wide enough for a finger.
      tidy = (names) => {
        const box = (o) => o.getBoundingClientRect(),
          shown = [...document.querySelectorAll('#ring button')],
          out = []
        if (
          shown
            .slice(1)
            .map((o) => o.textContent.trim())
            .join() !== names.join()
        )
          out.push('adlar')
        for (const o of shown) {
          const r = box(o)
          if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight)
            out.push(o.textContent + ' taşıyor')
          if (r.width < 44 || r.height < 44) out.push(o.textContent + ' dar')
          const text = o.querySelector('span')
          if (
            text &&
            (text.scrollWidth > r.width + 1 || parseFloat(getComputedStyle(text).fontSize) < 14)
          )
            out.push(o.textContent + ' yazısı')
        }
        return out
      },
      // Of what stands on the screen of the walk.
      clash = () => {
        const all = ['act', 'ride', 'pet', 'call', 'whistle', 'map', 'stick', 'sprint', 'hint', 'pause']
            .map((id) => document.getElementById(id))
            .filter((o) => o.checkVisibility())
            .map((o) => [o.id, o.getBoundingClientRect()]),
          out = []
        for (const [a, r] of all) {
          if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight)
            out.push(a + ' taşıyor')
          for (const [b, s] of all)
            if (a < b && r.left < s.right && s.left < r.right && r.top < s.bottom && s.top < r.bottom)
              out.push(a + ' ile ' + b)
        }
        return out
      }
    const keys = async () => {
      const p = await browser.page({ dog: true, size: [960, 600] })
      await begin(p, p.click)
      const hold = async (x, y, shot) => {
        // The mouse is locked, so only how far it goes counts.
        const [a, b] = [480, 300]
        await p.mouse('mouseMoved', a, b)
        await look(p)
        const { yaw } = await p.state()
        await p.key('down', 'KeyE')
        ok(
          await p.until(() => document.getElementById('wheel').checkVisibility(), [], 1500),
          'çark açılmadı',
        )
        await p.mouse('mouseMoved', a + x, b + y)
        await wait(60)
        ok((await p.state()).yaw === yaw, 'çark açıkken bakış döndü')
        if (shot && photo) await p.photo(shot)
        await p.key('up', 'KeyE')
        await wait(60)
        ok(!(await p.eval(visible, 'wheel')), 'çark kapanmadı')
      }
      await p.eval(() => window.ev.pet().mind.obey('otur'))
      await wait(600)
      await look(p, 0.9)
      await wait(400)
      ok(!(await p.eval(visible, 'pet')), 'başka yere bakarken düğme açık')
      await look(p)
      ok(await p.eval(visible, 'pet'), 'köpeğe bakınca düğme yok')
      ok(!(await p.eval(clash)).length, 'üst üste: ' + (await p.eval(clash)))
      if (photo) await p.photo('kopek-dugme')
      // A short press only tells how it works.
      await p.press('KeyE')
      ok(!(await p.eval(visible, 'wheel')), 'kısa basış çarkı açtı')
      ok(
        /basılı tut/.test(await p.eval(() => document.getElementById('hint').textContent)),
        'ipucu yok',
      )
      await hold(0, -70, 'kopek-cark')
      await is(p, 'takip', 500, 'takip', 'yanında')
      await p.eval(() => window.ev.walker.spawn(760, 560, 0, 90, -20))
      ok(
        await p.until(
          () => {
            const { walker: w, pet } = window.ev,
              { mind: m } = pet()
            return !m.act && m.speed < 20 && Math.hypot(m.x - w.x, m.y - w.y) < 320
          },
          [],
          6000,
        ),
        'takip etmiyor ' + JSON.stringify(await p.eval(mind)),
      )
      await hold(70, 40)
      await is(p, 'yat', 500, 'yat', 'bekle')
      await wait(500)
      ok((await p.eval(mind)).pose === 'yat', 'yatmadı')
      // Let go in the middle it goes on with what it did.
      await hold(0, 0)
      await is(p, 'vazgeçince', 300, 'yat', 'bekle')
      await hold(-70, 40)
      ok((await p.eval(mind)).act === 'göbek', 'göbeğini açmadı ' + JSON.stringify(await p.eval(mind)))
      if (photo) {
        await wait(1800)
        await p.photo('kopek-gobek')
      }
      await hold(0, 70)
      await is(p, 'yerine git', 500, 'yuva')
      await is(p, 'yerine varış', 20000, 'yuva', 'yuva')
      // The menu takes the wheel away. The whistle calls it back from its place.
      const since = Date.now()
      await p.press('KeyH')
      ok(
        await p.until(() => window.ev.pet().mind.mode === 'yanında', [], 20000),
        'ıslığa gelmedi ' + JSON.stringify(await p.eval(mind)),
      )
      note(`ıslığa ${((Date.now() - since) / 1000).toFixed(1)} sn`)
      await wait(900)
      await look(p)
      await p.key('down', 'KeyE')
      await wait(400)
      await p.press('KeyM')
      ok(!(await p.eval(visible, 'wheel')) && (await p.state()).state === 'menu', 'menüde çark açık')
      ok(!(await p.eval(() => window.ev.pet().mind.heeds)), 'menüden sonra bekliyor')
      await p.key('up', 'KeyE')
      await p.walk()
      // Out in the village it hears nothing.
      await p.eval(() => window.ev.walker.spawn(-107200, -59700, -13646, 230, 4))
      await wait(1200)
      ok(!(await p.eval(visible, 'whistle')), 'köyde çağırma düğmesi açık')
      await p.press('KeyH')
      ok(/duymuyor/.test(await p.eval(() => document.getElementById('hint').textContent)), 'uyarı yok')
      ok(!p.errors.length, p.errors.join(' | '))
      await p.close()
    }
    const touch = async (name, view) => {
      const p = await browser.page({ dog: true, ...view })
      await begin(p, p.tap)
      const tell = async (k, shot) => {
        await look(p)
        ok(await p.eval(visible, 'pet'), name + ': düğme yok')
        const over = await p.eval(clash)
        ok(!over.length, name + ' üst üste: ' + over)
        await p.tap('#pet')
        ok(await p.eval(visible, 'wheel'), name + ': çark açılmadı')
        const wrong = await p.eval(tidy, names)
        ok(!wrong.length, name + ': ' + wrong)
        if (shot && photo) await p.photo(shot)
        await p.tap(k < 0 ? '#unsay' : `#ring button:nth-of-type(${k + 2})`)
        ok(!(await p.eval(visible, 'wheel')), name + ': çark kapanmadı')
      }
      await p.eval(() => window.ev.pet().mind.obey('otur'))
      await wait(600)
      await tell(2, 'kopek-cark-' + name)
      await is(p, name + ' yat', 500, 'yat', 'bekle')
      await tell(-1)
      await is(p, name + ' vazgeç', 300, 'yat', 'bekle')
      await p.tap('#whistle')
      await is(p, name + ' ıslık', 6000, null, 'yanında')
      await wait(700)
      await tell(0)
      await is(p, name + ' takip', 500, 'takip', 'yanında')
      ok(!p.errors.length, name + ': ' + p.errors.join(' | '))
      await p.close()
    }
    // Each loads the whole house, so not all at once.
    const fingers = async () => {
      await touch('dik', phone)
      await touch('yatay', wide)
      await touch('dar', { size: [320, 568], phone: true })
    }
    await Promise.all([keys(), fingers()])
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
        document.getElementById('first').checkVisibility(),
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
    // Without the car the house still opens, and nothing offers to drive.
    const bare = await browser.page({ routes: [['/world/araba-', 404]] })
    ok(
      await bare.until(() => /^Arabalar yüklenemedi/.test(document.getElementById('hint').textContent)),
      'araba yok: uyarı çıkmadı',
    )
    await bare.click('#start')
    await bare.eval(() => window.ev.walker.spawn(-250, 620, -44, -75, -14))
    await wait(200)
    ok(!(await bare.eval(visible, 'ride')), 'araba yok: binme düğmesi açık')
    await bare.press('KeyF')
    await bare.key('down', 'KeyW')
    await wait(900)
    await bare.key('up', 'KeyW')
    ok((await bare.state()).x < -400, 'araba yok: yürünmüyor ' + (await bare.state()).x)
    ok(!bare.errors.length, 'araba yok: ' + bare.errors.join(' | '))
    await bare.close()
    // Without the dog the cars come all the same, and nobody is told.
    const alone = await browser.page({ routes: [['/world/kopek-', 404]] })
    ok(await alone.until(() => window.ev.ride.here), 'köpek yok: arabalar gelmedi')
    ok(
      !(await alone.eval(() => window.ev.scene.getObjectByName('Köpek'))) && !alone.errors.length,
      'köpek yok: ' + alone.errors.join(' | '),
    )
    await alone.close()
    // Safari before 16.4 has no native unpacking.
    const old = await browser.page({ init: () => void delete globalThis.DecompressionStream })
    ok(!old.errors.length, 'yedek açma: ' + old.errors.join(' | '))
    await old.close()
    const p = await browser.page({ dog: true })
    ok(p.requests.filter((r) => r.includes('/world/ev-')).length === 1, 'model birden çok indirildi')
    ok(!p.requests.some((r) => !r.startsWith(url) && !/^(data|blob):/.test(r)), 'dış istek var')
    await p.eval(() => document.getElementById('start').click())
    ok(await p.until(() => !!window.ev.scene.getObjectByName('Köpek')), 'köpek gelmedi')
    await p.eval(() =>
      document
        .getElementById('world')
        .getContext('webgl2')
        .getExtension('WEBGL_lose_context')
        .loseContext(),
    )
    await failed(p, 'bağlam kaybı', /^Grafik bağlantısı kesildi/)
    ok(!(await p.eval(visible, 'pause')), 'hata ekranında duraklatma düğmesi açık')
    note('9 arıza')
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
  // Out of the garden gate and down our drive to the village road at the foot of the hill.
  'tur-yol': [
    {},
    [271, 1860, -47],
    [
      [271, 2340],
      // Past the parked Isuzu.
      [-400, 2390],
      [-760, 2620],
      [-840, 2960],
      [-740, 3310],
      [-450, 3640],
      [-60, 3930],
      [230, 4300],
      [280, 4780],
      [60, 5240],
      [-420, 5560],
      [-900, 5560],
    ],
    'Aktaş köyü · İnce mevkii',
  ],
  // Up the lane to the mosque, past the parked car and between the tables to the fountain.
  'tur-koy': [
    {},
    [-106862, -61604, -14015],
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
    ok(first.length === 4 && first.every(Boolean), 'ilk yükleme ' + first)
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
    await p.until(carHere)
    const second = await loads()
    ok(second.length === 4 && !second.some(Boolean), 'ikinci yükleme ağdan indi ' + second)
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
  // The dog follows whoever is at home, opens doors and keeps the picture moving. Only the checks
  // that ask for it with `dog` have it, the others measure the house alone.
  const { page } = browser
  browser.page = ({ dog = false, routes = [], ...rest } = {}) =>
    page({
      ...rest,
      routes: dog || rest.worker || rest.disk ? routes : [...routes, ['/world/kopek-', 404]],
    })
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
