import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Machine, Study } from '../src/bilgisayar.ts'
import { Hands } from '../src/bilgisayar-el.ts'
// The desktop first: it and its programs know each other.
import { Desktop, programs } from '../src/masaustu.ts'
import { Pen } from '../src/masaustu-cizim.ts'
import { Disk, Mines, figure, fold, reckon } from '../src/masaustu-dosya.ts'
import { rows } from '../src/masaustu-uygulama.ts'
import { ROUND, STRIP, gauges, round, strip, wall } from '../src/masaustu-yan.ts'

globalThis.Path2D ??= class {}
// A sheet that writes down the words on it and where each stands.
function sheet() {
  const words = [],
    plain = { font: '10px x', canvas: {} }
  const g = new Proxy(plain, {
    get(o, k) {
      if (k === 'measureText')
        return (t) => ({ width: t.length * parseFloat(/([\d.]+)px/.exec(o.font)[1]) * 0.56 })
      if (k === 'createLinearGradient') return () => ({ addColorStop() {} })
      if (k === 'fillText')
        return (text, x, y) => {
          assert(Number.isFinite(x) && Number.isFinite(y), text)
          words.push({ text, x, y })
        }
      if (k in o) return o[k]
      return (...all) => {
        for (const v of all) if (typeof v === 'number') assert(Number.isFinite(v), String(k))
      }
    },
  })
  return { g, words }
}
function start({ touch = false, kept = null } = {}) {
  const machine = new Machine(),
    shelf = { kept, load: () => shelf.kept, save: (all) => (shelf.kept = all) },
    doors = ['Giriş kapısı', 'Garaj kepengi', 'Sauna kapısı'].map((name) => {
      const door = { name, on: false, open: () => door.on, toggle: () => (door.on = !door.on) }
      return door
    }),
    host = { machine, disk: new Disk(shelf), doors, now: () => new Date(2027, 0, 2, 21, 5) },
    desk = new Desktop(host, touch ? [800, 450] : [1280, 720], touch),
    paper = sheet(),
    run = (seconds) => {
      for (let t = 0; t < seconds; t += 1 / 60) {
        machine.update(1 / 60)
        desk.tick(1 / 60)
      }
    },
    look = () => {
      paper.words.length = 0
      desk.draw(paper.g)
      return paper.words.map((w) => w.text)
    },
    // Presses the place where words stand.
    press = (text, nth = 0) => {
      look()
      const at = paper.words.filter((w) => w.text === text)[nth]
      assert(at, 'ekranda yok: ' + text + ' · ' + paper.words.map((w) => w.text).join(' | '))
      desk.down(at.x, at.y)
      desk.up(at.x, at.y)
      look()
    },
    type = (text) => {
      for (const key of text) desk.key({ key })
    }
  machine.press()
  run(0.5)
  return { machine, shelf, doors, host, desk, run, look, press, type, paper }
}

test('Açılışta önce kendi yazısı, sonra masaüstü gelir, kapalıyken tuş bir şey yapmaz', () => {
  const { desk, run, look, machine, type } = start()
  assert.deepEqual(look(), [], 'ilk anda siyah')
  run(1.5)
  assert(look().some((t) => t.startsWith('KAÇKAR BIOS')))
  type('abc')
  run(1)
  assert(look().includes('Xunar OS'))
  run(3)
  const words = look()
  assert(words.includes('Başlat') && words.includes('21:05'))
  for (const { name } of programs) assert(words.includes(name), name)
  // At rest nothing is drawn but for the clock.
  run(1)
  assert.equal(desk.dirty, false)
  machine.stop()
  run(0.1)
  assert(look().includes('Kapatılıyor…'))
})
test('Programlar çift tıklamayla veya menüden açılır, pencere taşınır, küçülür ve kapanır', () => {
  const { desk, run, look, press } = start()
  run(6)
  press('Not Defteri')
  assert.equal(desk.windows.length, 0, 'tek tıklama açtı')
  press('Not Defteri')
  assert.equal(desk.windows.length, 1)
  press('Başlat')
  press('Mayın Tarlası', 1)
  assert.equal(desk.top.program.id, 'mayin')
  assert(!look().includes('Yeniden'), 'menü açık kaldı')
  // Opened again it comes to the front and no second time.
  desk.open('not')
  assert.equal(desk.windows.length, 2)
  const [x, y, w] = desk.top.box
  desk.down(x + 200, y + 10)
  desk.move(x + 260, y + 50)
  desk.up(x + 260, y + 50)
  assert.deepEqual(desk.top.box.slice(0, 2), [x + 60, y + 40])
  look()
  desk.down(x + 60 + w - 5, y + 40 + desk.top.box[3] - 5)
  desk.move(x + 60 + w + 45, y + 40 + desk.top.box[3] + 20)
  desk.up(0, 0)
  assert(desk.top.box[2] > w + 30, 'büyümedi')
  // Far over the edge it can still be taken.
  look()
  desk.down(x + 300, y + 50)
  desk.move(5000, 5000)
  desk.up(5000, 5000)
  assert(desk.top.box[0] < 1200 && desk.top.box[1] < 690)
  const close = () => {
    look()
    const [x, y, w] = desk.top.box
    desk.down(x + w - 15, y + 15)
    desk.up(x + w - 15, y + 15)
  }
  close()
  assert.deepEqual(
    desk.windows.map((w) => w.program.id),
    ['mayin'],
  )
  look()
  const [a, b, c] = desk.top.box
  desk.down(a + c - 95, b + 15)
  desk.up(a + c - 95, b + 15)
  assert.equal(desk.top, undefined, 'küçülmedi')
  press('Mayın Tarlası', 1)
  assert.equal(desk.top.program.id, 'mayin')
})
test('Not yazılır, kaydedilir, yeniden açılınca durur, kaydedilmeyen kapanırken kaydedilir', () => {
  const { desk, run, host, shelf, type, machine, look } = start()
  run(6)
  desk.open('not')
  look()
  type('Çay topla')
  desk.key({ key: 'Enter' })
  type('ve işe')
  desk.key({ key: 'Backspace' })
  desk.key({ key: 's', ctrl: true })
  assert.equal(host.disk.find('çay topla.txt').text, 'Çay topla\nve iş')
  type('!')
  desk.close(desk.top.id)
  assert.equal(host.disk.find('Çay topla.txt').text, 'Çay topla\nve iş!')
  desk.open('not')
  look()
  type('Gece')
  machine.press()
  run(3)
  assert.equal(host.disk.find('Gece.txt')?.text, 'Gece', 'kapanınca kayboldu')
  const later = start({ kept: shelf.kept })
  assert.equal(later.host.disk.find('Gece.txt').text, 'Gece')
  assert.equal(later.host.disk.files.length, 4)
})
test('Uçbirim kapıları açar, fanı ve ışığı ayarlar, dosya yazar, hesaplar', () => {
  const { desk, run, doors, host, type, machine } = start()
  run(6)
  desk.open('ucbirim')
  const say = (line) => {
    type(line)
    desk.key({ key: 'Enter' })
    return desk.top.app.lines?.map((l) => l.text)
  }
  assert(say('yardım').some((l) => l.startsWith('kapı')))
  say('kapı garaj')
  assert(doors[1].on && !doors[0].on)
  assert(say('kapı').some((l) => l.includes('açık') && l.includes('Garaj')))
  say('fan tam')
  assert.equal(machine.mode, 'tam')
  say('IŞIK MAVİ')
  assert.deepEqual(machine.light, { mode: 'düz', hue: 0.6 })
  say('yaz liste ekmek, peynir')
  assert.equal(host.disk.find('liste.txt').text, 'ekmek, peynir')
  assert(say('oku liste').includes('ekmek, peynir'))
  assert(say('sil liste').includes('liste.txt silindi.'))
  assert.equal(say('hesap 3 × (4 + 1,5)').at(-1), '16,5')
  assert.equal(say('12/8').at(-1), '1,5')
  assert(say('uçak').at(-1).includes('komut yok'))
  assert(say('constructor').at(-1).includes('komut yok'))
  say('aç çizim')
  assert.equal(desk.top.program.id, 'cizim')
  desk.open('ucbirim')
  say('zorla')
  run(10)
  assert(machine.load > 0.9)
  say('kapat')
  assert.equal(machine.power, 'kapanıyor')
})
test('Her program iki ekranda da çizilir, düğmeleri ekranda kalır ve rastgele basışa dayanır', () => {
  let seed = 7
  const chance = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (const touch of [false, true]) {
    const all = start({ touch }),
      { desk, run, look, machine } = all
    run(6)
    for (const { id } of programs) {
      desk.open(id)
      look()
      for (const { box } of desk.pen.spots)
        assert(
          box[0] >= 0 && box[1] >= 0 && box[0] + box[2] <= desk.wide && box[1] + box[3] <= desk.high,
          id + ' düğmesi dışarıda ' + box,
        )
    }
    for (let k = 0; k < 2500; k++) {
      const at = [chance() * desk.wide, chance() * desk.high]
      desk.down(...at, chance() < 0.1)
      if (chance() < 0.3) desk.move(chance() * desk.wide, chance() * desk.high)
      desk.up(...(chance() < 0.7 ? at : [chance() * desk.wide, chance() * desk.high]))
      if (chance() < 0.3) desk.key({ key: ['a', 'Enter', 'Backspace', 'ArrowUp', '7'][k % 5] })
      if (chance() < 0.1) desk.wheel(...at, k % 2 ? 1 : -1)
      if (desk.windows.length > 12) desk.close(desk.windows[0].id)
      run(0.05)
      look()
      if (!machine.on) machine.press()
    }
    for (const [draw, of] of [
      [gauges, desk],
      [wall, desk],
      [strip, machine],
      [round, machine],
    ])
      draw(new Pen(sheet().g), of)
    assert(STRIP[0] && ROUND[0])
  }
})
test('Parmakla tek dokunuş açar, basılı tutmak bayrak koyar, ekrandaki tuşlar yazar', () => {
  const { desk, run, look, press, host } = start({ touch: true })
  run(6)
  press('Mayın Tarlası')
  assert.equal(desk.top.program.id, 'mayin', 'tek dokunuşla açılmadı')
  look()
  const { box } = desk.pen.spots.find((s) => s.id.endsWith('tarla20')),
    at = [box[0] + 5, box[1] + 5]
  desk.down(...at)
  run(0.6)
  desk.up(...at)
  assert.deepEqual([...desk.top.app.mines.flags], [20])
  assert.equal(desk.top.app.mines.state, 'yeni')
  desk.open('not')
  for (const k of ['⇧', 'Ç', 'a', 'y', 'boşluk', '⌫']) press(k)
  press('Kaydet')
  assert.equal(host.disk.find('Çay.txt')?.text, 'Çay')
})
test('Disk bozuk veya dolu rafla da açılır, adları harf farkı gözetmeden bulur', () => {
  const shelf = (kept) => ({ kept, load: () => kept, save: () => {} })
  for (const kept of [null, '{', '5', 'null']) assert.equal(new Disk(shelf(kept)).files.length, 2, kept)
  const mixed = new Disk(
    shelf(
      JSON.stringify([
        { name: 'a.txt', time: 1, text: 'x' },
        { name: 3 },
        null,
        { name: 'b', time: 1 },
      ]),
    ),
  )
  assert.deepEqual(
    mixed.files.map((f) => f.name),
    ['a.txt'],
  )
  const closed = new Disk({
    load: () => {
      throw new Error('SecurityError')
    },
    save: () => {
      throw new Error('QuotaExceededError')
    },
  })
  assert(closed.write('Not.txt', { text: 'dursun' }) && closed.find('not.TXT'))
  for (let k = 0; k < 80; k++) closed.write('n' + k, { text: '' })
  assert.equal(closed.files.length, 60)
  assert.equal(closed.write('yeni', { text: '' }), false)
  assert.equal(closed.write('Not.txt', { text: 'yine' }), true, 'var olan dosya yazılamadı')
  assert.equal(closed.write('Not.txt', { text: 'x'.repeat(2e6) }), false)
  assert.equal(closed.find('Not.txt').text, 'yine')
  assert.equal(fold('IŞIK Çöğü'), 'isik cogu')
})
test('Hesap makinesi sırayı bilir, anlamsızda susar', () => {
  for (const [line, want] of [
    ['2+3*4', '14'],
    ['(2+3)×4', '20'],
    ['10 ÷ 4', '2,5'],
    ['0,1+0,2', '0,3'],
    ['-3 − -5', '2'],
    ['200 × 15%', '30'],
    ['(1+2', '3'],
  ])
    assert.equal(figure(reckon(line)), want, line)
  for (const line of ['', '1/0', '2+', 'a', '2 3', ')', '('.repeat(5000), 'alert(1)'])
    assert.equal(reckon(line), undefined, line.slice(0, 9))
})
test('Mayın tarlasında ilk kare boştur, hepsi açılınca kazanılır, mayın bitirir', () => {
  let seed = 3
  const chance = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (let n = 0; n < 40; n++) {
    const m = new Mines(14, 9, 18, chance),
      first = Math.floor(chance() * 126)
    m.dig(first)
    assert(m.mines.size === 18 && !m.mines.has(first) && m.near(first) === 0)
    if (n % 2) {
      for (let k = 0; k < 126; k++) if (!m.mines.has(k)) m.dig(k)
      assert.equal(m.state, 'kazandı')
    } else {
      m.dig([...m.mines][0])
      assert.equal(m.state, 'kaybetti')
      const open = m.open.size
      m.dig([...Array(126).keys()].find((k) => !m.open.has(k) && !m.mines.has(k)) ?? 0)
      assert.equal(m.open.size, open, 'bittikten sonra açıldı')
    }
  }
})
test('Satırlar sözcükten kırılır, hiçbir harf kaybolmaz', () => {
  const text = 'Dağ evinde bir akşam\n\nuzunmuuzunbirsözcük sonra kısa'
  for (const many of [5, 9, 14, 80]) {
    const all = rows(text, many)
    assert(
      all.every(({ from, to }) => text.slice(from, to).trimEnd().length <= many),
      'en ' + many,
    )
    assert.equal(all.map(({ from, to }) => text.slice(from, to)).join(''), text.replace(/\n/g, ''))
  }
  assert.deepEqual(rows('', 10), [{ from: 0, to: 0 }])
})
test('Ekrandayken tuşlar bilgisayarındır, tarayıcının kendi kısayolları tarayıcıda kalır', () => {
  const { desk, run, machine, look } = start(),
    study = new Study({}),
    canvas = { setPointerCapture() {} },
    hands = new Hands(canvas, study, desk, (x, y) => [x, y])
  run(6)
  study.machine = machine
  Object.assign(study, { state: 'sit', close: true, lean: 1 })
  desk.open('not')
  look()
  const key = (key, more = {}) => {
    let stopped = false
    hands.key({ key, preventDefault: () => (stopped = true), ...more })
    return stopped
  }
  for (const k of ['m', 'E', ' ', 'ğ', 'Tab', 'Backspace']) assert(key(k), k)
  // The right Alt key of a Turkish keyboard.
  assert(key('@', { ctrlKey: true, altKey: true }))
  assert.equal(desk.top.app.text, 'mE ğ @')
  assert(key('s', { metaKey: true }) && key('z', { ctrlKey: true }))
  for (const k of ['r', 'w', 't', '+']) assert.equal(key(k, { ctrlKey: true }), false, 'Ctrl ' + k)
  for (const k of ['F5', 'F12', 'Shift', 'Dead']) assert.equal(key(k), false, k)
  assert.equal(desk.top.app.text, 'mE ğ @')
  // Beside the screen a press does nothing.
  const press = (clientX, clientY, more) => {
    const e = {
      clientX,
      clientY,
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      type: 'pointerup',
      ...more,
    }
    hands.down(e)
    hands.up(e)
  }
  const before = desk.windows.length
  press(-20, 100)
  press(desk.wide + 5, 100)
  assert.equal(desk.windows.length, before)
  const [x, y, w] = desk.top.box
  press(x + w - 15, y + 15)
  assert.equal(desk.windows.length, 0, 'fareyle kapanmadı')
  assert(key('Escape'))
  assert.equal(study.close, false)
})
