// Drives the installed Chrome over its DevTools protocol. No package needed.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { floors, room } from '../../src/world.ts'

const paths = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
]
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const keyCodes = {
  Escape: 27,
  Enter: 13,
  Tab: 9,
  Shift: 16,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
}

export async function openBrowser(url, flags = []) {
  const file = paths.find((p) => p && existsSync(p))
  if (!file) throw new Error('Chrome bulunamadı. CHROME ortam değişkenine yolunu yaz.')
  const profile = mkdtempSync(join(tmpdir(), 'dag-evi-'))
  const proc = spawn(file, [
    '--headless=new',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profile,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--hide-scrollbars',
    '--mute-audio',
    // A clock of its own, so sound is measured even where the speaker sleeps or is missing.
    '--disable-audio-output',
    ...flags,
    'about:blank',
  ])
  const address = await new Promise((resolve, reject) => {
    let log = ''
    proc.stderr.on('data', (d) => {
      const m = (log += d).match(/listening on (ws:\S+)/)
      if (m) resolve(m[1])
    })
    proc.on('exit', () => reject(new Error('Chrome açılmadı. ' + log.slice(-300))))
  })
  const ws = new WebSocket(address)
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = () => reject(new Error('Chrome bağlantısı kurulamadı.'))
  })
  let id = 0
  const calls = new Map(),
    pages = new Map()
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (!m.id) return pages.get(m.sessionId)?.(m.method, m.params)
    const { resolve, reject } = calls.get(m.id)
    calls.delete(m.id)
    if (m.error) reject(new Error(m.error.message))
    else resolve(m.result)
  }
  // Chrome can quit in the middle of a check. Without this the check waits for ever.
  let gone = ''
  const lost = (code, signal) => {
    gone = 'Chrome beklenmedik biçimde kapandı (' + (signal ?? code) + ').'
    for (const { reject } of calls.values()) reject(new Error(gone))
    calls.clear()
  }
  proc.removeAllListeners('exit').once('exit', lost)
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      if (gone) return reject(new Error(gone))
      calls.set(++id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params, sessionId }))
    })

  // size: [width, height]. phone: touch and mobile viewport. safe: [top, right, bottom, left].
  // routes: [[part of the address, 'fail' | status | Buffer]] simulates broken downloads.
  // go: false leaves the page unopened. disk: true uses the profile's disk cache. The usual
  // separate session caches in memory only, where Chrome does not keep a file as big as the model.
  // worker: true lets the service worker answer. The scene is not exposed on such a page.
  async function page({
    size = [1366, 768],
    phone = false,
    safe,
    routes = [],
    init,
    slow,
    go = true,
    disk = false,
    worker = false,
  } = {}) {
    const { browserContextId } = disk ? {} : await send('Target.createBrowserContext')
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId })
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    const cdp = (method, params) => send(method, params, sessionId)
    const errors = [],
      requests = [],
      fingers = new Map()
    const p = { cdp, errors, requests, routes, wait }
    pages.set(sessionId, async (method, e) => {
      if (method === 'Runtime.exceptionThrown')
        errors.push(
          e.exceptionDetails.exception?.description?.split('\n')[0] ?? e.exceptionDetails.text,
        )
      if (method === 'Network.requestWillBeSent') requests.push(e.request.url)
      if (method !== 'Fetch.requestPaused') return
      const { requestId, request } = e
      const reply = (body, status = 200, type = 'application/octet-stream') =>
        cdp('Fetch.fulfillRequest', {
          requestId,
          responseCode: status,
          responseHeaders: [{ name: 'content-type', value: type }],
          body: Buffer.from(body).toString('base64'),
        })
      const rule = p.routes.find(([part]) => request.url.includes(part))?.[1]
      try {
        if (rule === 'fail') await cdp('Fetch.failRequest', { requestId, errorReason: 'Failed' })
        else if (typeof rule === 'number') await reply('', rule)
        else if (rule) await reply(rule)
        else if (/assets\/index-.*\.js|src\/main\.ts/.test(request.url)) {
          // Exposes the scene to the checks as window.ev. The shipped files stay untouched.
          const code = await (await fetch(request.url)).text(),
            open = code.replace(/=\s*(?!this\b)([\w$]+)\.walker\b/, '=(window.ev=$1).walker')
          if (open === code)
            errors.push('Sahne açılamadı. surucu.mjs içindeki walker kalıbını güncelle.')
          await reply(open, 200, 'text/javascript')
        } else await cdp('Fetch.continueRequest', { requestId })
      } catch {
        // The page may already be gone.
      }
    })
    const [width, height] = size
    p.resize = (w, h) =>
      cdp('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: h,
        deviceScaleFactor: phone ? 3 : 1,
        mobile: phone,
        screenOrientation: {
          type: w > h ? 'landscapePrimary' : 'portraitPrimary',
          angle: w > h ? 90 : 0,
        },
      })
    await Promise.all([
      cdp('Page.enable'),
      cdp('Runtime.enable'),
      cdp('Network.enable'),
      cdp('Network.setBypassServiceWorker', { bypass: !worker }),
      cdp('Emulation.setFocusEmulationEnabled', { enabled: true }),
      cdp('Fetch.enable', {
        patterns: ['*/assets/index-*', '*/src/main.ts*', '*/world/*'].map((urlPattern) => ({
          urlPattern,
        })),
      }),
      p.resize(width, height),
    ])
    if (phone) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    if (safe) {
      const [top, right, bottom, left] = safe
      await cdp('Emulation.setSafeAreaInsetsOverride', { insets: { top, right, bottom, left } })
    }
    if (init) await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(${init})()` })

    p.eval = async (fn, ...args) => {
      const r = await cdp('Runtime.evaluate', {
        expression: `(${fn})(...${JSON.stringify(args)})`,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true,
      })
      if (r.exceptionDetails)
        throw new Error(r.exceptionDetails.exception?.description ?? 'Sayfa hatası')
      return r.result.value
    }
    p.until = async (fn, args = [], ms = 9000) => {
      for (const end = Date.now() + ms; Date.now() < end; await wait(15))
        if (await p.eval(fn, ...args)) return true
      return false
    }
    // A deployed copy downloads the model over the real network.
    const patience = url.startsWith('http://127.0.0.1') ? 9000 : 60000
    p.menu = () => p.until(() => document.body?.dataset.state === 'menu', [], patience)
    p.open = () => cdp('Page.navigate', { url })
    p.center = (sel) =>
      p.eval((s) => {
        const r = document.querySelector(s).getBoundingClientRect()
        return [r.x + r.width / 2, r.y + r.height / 2]
      }, sel)
    p.mouse = (type, x, y, buttons = 0) =>
      cdp('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        buttons,
        button: type === 'mouseMoved' ? 'none' : 'left',
        clickCount: 1,
      })
    p.click = async (at) => {
      const [x, y] = typeof at === 'string' ? await p.center(at) : at
      await p.mouse('mouseMoved', x, y)
      await p.mouse('mousePressed', x, y, 1)
      await p.mouse('mouseReleased', x, y)
    }
    p.key = (type, code) => {
      const key = code.replace(/^Key/, '').replace(/^Shift(Left|Right)$/, 'Shift')
      return cdp('Input.dispatchKeyEvent', {
        type: type === 'down' ? 'keyDown' : 'keyUp',
        code,
        key: key.length === 1 ? key.toLowerCase() : key,
        windowsVirtualKeyCode: keyCodes[key] ?? key.charCodeAt(0),
        ...(code === 'Enter' && type === 'down' ? { text: '\r' } : {}),
      })
    }
    p.press = async (code) => {
      await p.key('down', code)
      await p.key('up', code)
      await wait(60)
    }
    // Fingers keep their own number. The lifted finger is the one named in touchEnd.
    const points = () => [...fingers].map(([n, [x, y]]) => ({ id: n, x, y }))
    p.touch = (n, x, y) => {
      const type = fingers.has(n) ? 'touchMove' : 'touchStart'
      fingers.set(n, [x, y])
      return cdp('Input.dispatchTouchEvent', { type, touchPoints: points() })
    }
    p.lift = async (n) => {
      if (!fingers.has(n)) return
      const [x, y] = fingers.get(n)
      fingers.delete(n)
      await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id: n, x, y }] })
    }
    p.cancel = () => {
      fingers.clear()
      return cdp('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    }
    p.tap = async (sel, n = 9) => {
      await p.touch(n, ...(await p.center(sel)))
      await wait(50)
      await p.lift(n)
      await wait(100)
    }
    // Starts the walk from the first screen, or goes on with it from the menu.
    p.walk = async (press = phone ? p.tap : p.click) =>
      press(
        await p.eval(() => (document.getElementById('start').checkVisibility() ? '#start' : '#back')),
      )
    p.state = async () => {
      const s = await p.eval(() => {
        const w = window.ev?.walker
        return {
          ...(w && { x: w.x, y: w.y, z: w.z, yaw: w.yaw, speed: Math.hypot(w.vx, w.vy) }),
          state: document.body.dataset.state,
          lock: !!document.pointerLockElement,
          dialog: document.querySelector('dialog[open]')?.id ?? '',
          // The page of the menu, or the map alone.
          page: document.getElementById('menu').checkVisibility()
            ? document.getElementById('menu').hasAttribute('data-full')
              ? 'map'
              : document.querySelector('#menu > [role=tabpanel]:not([hidden])').id
            : '',
          focus: document.activeElement.id || document.activeElement.textContent.trim().slice(0, 30),
          run: document.getElementById('sprint').ariaPressed === 'true',
          stick: document.getElementById('thumb').style.transform,
          zoom: window.visualViewport.scale,
        }
      })
      if (s.z === undefined) return s
      const [floor, name] = room(s.x, s.y, s.z)
      return { ...s, place: floors[floor] + ' · ' + name }
    }
    // Small pictures: reading one costs a few hundred tokens instead of thousands.
    p.photo = async (name) => {
      const [w, h] = await p.eval(() => [innerWidth, innerHeight]),
        out = 'artifacts/foto/' + name + '.jpg'
      const { data } = await cdp('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 72,
        clip: {
          x: 0,
          y: 0,
          width: w,
          height: h,
          scale: Math.min(1, 760 / Math.max(w, h)) / (phone ? 3 : 1),
        },
      })
      mkdirSync(dirname(out), { recursive: true })
      writeFileSync(out, Buffer.from(data, 'base64'))
      return out
    }
    p.close = async () => {
      pages.delete(sessionId)
      await (
        disk
          ? send('Target.closeTarget', { targetId })
          : send('Target.disposeBrowserContext', { browserContextId })
      ).catch(() => {})
    }
    if (go) {
      await p.open()
      if (!(await p.menu())) throw new Error('Menü açılmadı. ' + errors.join(' | '))
      if (slow) await cdp('Emulation.setCPUThrottlingRate', { rate: slow })
    }
    return p
  }
  async function close() {
    ws.close()
    proc.removeAllListeners('exit')
    if (!gone) {
      const ended = new Promise((r) => proc.once('exit', r))
      proc.kill()
      await ended
    }
    // Chrome's updater can outlive it and hold these pipes, which kept this process open.
    for (const pipe of proc.stdio) pipe?.destroy()
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
  return { page, close }
}
