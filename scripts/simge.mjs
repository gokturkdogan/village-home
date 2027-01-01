// Photographs the house in its own model and draws from that the picture of the loading page, the
// launch pictures of iOS and the app icons. Run after the look of the house changes, then build.
// npm run simge -- ikon draws only the icons, from scripts/simge.svg. npm run simge -- araba takes only
// the pictures of the cars for the menu that calls them (src/cagir-*.jpg), or only those of the cars
// named after it: npm run simge -- araba raptor.
import { spawn } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { KINDS } from '../src/araclar.ts'
import { launches } from './acilis.mjs'
import { openBrowser, wait } from './tarayici/surucu.mjs'

const folder = 'public/simge/',
  url = 'http://127.0.0.1:4196/'
mkdirSync(folder, { recursive: true })
// The development server, because the pictures it draws are part of the page it shows.
const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--port', '4196', '--strictPort'],
  {
    stdio: 'ignore',
  },
)
const save = (file, data) => writeFileSync(file, Buffer.from(data, 'base64'))

// Runs in the page. The camera stands level, so the walls stay upright, and the picture is cut out
// beside its axis. lens: focal length in picture widths. middle, horizon: place of the axis, 0 to 1.
function photograph({ size: [w, h], lens, from: [x, y, z], yaw, middle, horizon }) {
  const { renderer, scene, camera, walker, draw } = window.ev,
    dome = scene.children.find((o) => o.renderOrder === -1000),
    fine = 1.5
  walker.spawn(271, 1360, 0, 0, 0)
  draw()
  renderer.setPixelRatio(1)
  renderer.setSize(w * fine, h * fine, false)
  // The game draws the land and the house one after the other. One turn is enough for a picture.
  camera.near = 0.1
  camera.far = 90000
  camera.fov = (2 * Math.atan((2 * h) / (lens * w)) * 180) / Math.PI
  camera.aspect = w / h
  camera.setViewOffset(4 * w, 4 * h, (2 - middle) * w, (2 - horizon) * h, w, h)
  camera.position.set((x - 470) / 100, z / 100, (y - 425) / 100)
  camera.rotation.set(0, (-yaw * Math.PI) / 180, 0, 'YXZ')
  dome.position.copy(camera.position)
  dome.visible = true
  renderer.clear()
  renderer.render(scene, camera)
  const small = document.createElement('canvas')
  small.width = w
  small.height = h
  const pen = small.getContext('2d')
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(renderer.domElement, 0, 0, w, h)
  return small.toDataURL('image/jpeg', 0.8).split(',')[1]
}
// From the road: over the garden gate with the porch lit, and past the garage to the mountains.
const photos = {
  dikey: {
    size: [1320, 2442],
    lens: 1.3,
    from: [-640, 2850, 340],
    yaw: 28,
    middle: 0.53,
    horizon: 0.45,
  },
  yatay: {
    size: [2048, 1280],
    lens: 0.78,
    from: [-820, 2350, 320],
    yaw: 33,
    middle: 0.66,
    horizon: 0.5,
  },
}

// iOS and Android cut their own corners. What matters lies inside the circle some Androids cut.
// Drawn on an empty page, where no style of the app reaches the drawing.
async function drawIcons() {
  const p = await browser.page({ go: false })
  await p.eval(
    (svg) => {
      document.body.innerHTML = svg
      document.querySelector('svg').style.cssText = 'position:fixed;inset:0;width:100%;height:100%'
    },
    readFileSync('scripts/simge.svg', 'utf8'),
  )
  for (const size of [180, 192, 512]) {
    await p.resize(size, size)
    await wait(100)
    save(`${folder}simge-${size}.png`, (await p.cdp('Page.captureScreenshot', { format: 'png' })).data)
  }
  await p.close()
}
// Runs in the page. Every car stands on the same spot of the drive, alone and seen from the same side.
function portrait(k, [w, h]) {
  const { renderer, scene, camera, walker, draw, pose, ride } = window.ev,
    dome = scene.children.find((o) => o.renderOrder === -1000),
    car = ride.cars[k],
    { ends, box } = car.kind,
    // A long one stands clear of the shutter, seen from further off.
    off = Math.max(1, box.half / 2.68)
  ride.cars.forEach((other, n) => other.place(-30000, 2330 + 900 * n, 0))
  car.place(-470, Math.max(1230, 950 - 100 * ends[1]), Math.PI)
  const [x, y] = car.at(-4.3 * off, 4.1 * off)
  walker.spawn(271, 1360, 0, 0, 0)
  Object.assign(walker, { x, y })
  pose(0)
  draw()
  renderer.setPixelRatio(1)
  renderer.setSize(w * 2, h * 2, false)
  camera.near = 0.1
  camera.far = 90000
  camera.fov = 37
  camera.aspect = w / h
  camera.position.set((x - 470) / 100, 1.1, (y - 425) / 100)
  const [tx, ty] = car.at(0.1, box.middle)
  camera.up.set(0, 1, 0)
  camera.lookAt((tx - 470) / 100, 0.26, (ty - 425) / 100)
  camera.updateProjectionMatrix()
  dome.position.copy(camera.position)
  dome.visible = true
  for (const o of scene.children) if (o.type !== 'Mesh' || o === dome) o.visible = true
  renderer.clear()
  renderer.render(scene, camera)
  const small = document.createElement('canvas')
  small.width = w
  small.height = h
  const pen = small.getContext('2d')
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(renderer.domElement, 0, 0, w, h)
  return small.toDataURL('image/jpeg', 0.84).split(',')[1]
}
async function drawCars() {
  const studio = await browser.page()
  if (!(await studio.until(() => window.ev?.ride.cars.every((car) => car.here), [], 20000)))
    throw new Error('Arabalar gelmedi.')
  const asked = process.argv.slice(3)
  for (const [k, { id }] of KINDS.entries())
    if (!asked.length || asked.includes(id))
      save(`src/cagir-${id}.jpg`, await studio.eval(portrait, k, [640, 400]))
  await studio.close()
}
async function drawHouse() {
  const studio = await browser.page()
  for (const [name, view] of Object.entries(photos))
    save(`src/acilis-${name}.jpg`, await studio.eval(photograph, view))
  await studio.close()

  const p = await browser.page({
    phone: true,
    go: false,
    // The download never ends, so the page stays in its first moment.
    init: () => void (window.fetch = () => new Promise(() => {})),
  })
  const shot = async (file, [width, height], deviceScaleFactor) => {
    await p.cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor,
      mobile: true,
    })
    await wait(100)
    await p.eval(() => document.querySelector('#splash img').decode())
    await wait(100)
    save(
      'public/' + file,
      (await p.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data,
    )
  }
  await p.open()
  if (!(await p.until(() => document.getElementById('status')?.offsetWidth > 0)))
    throw new Error('Yükleme ekranı açılmadı.')
  await p.eval(async () => {
    await document.fonts.ready
    // iOS keeps the launch picture of the day the app was added. A version number on it would go
    // stale, so the page writes it a moment later. The installed app has no full screen button.
    const style = document.createElement('style')
    style.textContent = '#version,.right{visibility:hidden}'
    document.head.append(style)
  })
  for (const name of readdirSync(folder)) if (name.startsWith('acilis-')) unlinkSync(folder + name)
  for (const { file, size, ratio, safe } of launches) {
    const [top, right, bottom, left] = safe
    await p.cdp('Emulation.setSafeAreaInsetsOverride', { insets: { top, right, bottom, left } })
    await shot(file, size, ratio)
  }
}

let browser
try {
  for (let i = 0; !(await fetch(url).catch(() => null)); i++) {
    if (i > 60 || server.exitCode !== null) throw new Error('Sunucu açılmadı.')
    await wait(100)
  }
  browser = await openBrowser(url)
  const only = process.argv[2]
  if (only !== 'araba') await drawIcons()
  if (only !== 'ikon') await drawCars()
  if (!only) await drawHouse()
} finally {
  await browser?.close()
  server.kill()
}
console.log(readdirSync(folder).length + ' resim')
