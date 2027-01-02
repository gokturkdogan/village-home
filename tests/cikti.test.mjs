import test from 'node:test'
import assert from 'node:assert/strict'
import { stray } from '../scripts/sizinti.mjs'

test('Yayın klasörüne yalnız beklenen dosyalar girer', () => {
  const site = [
    'index.html',
    'zirve.svg',
    'sw.js',
    'manifest.webmanifest',
    'simge',
    'simge/simge-192.png',
    'simge/acilis-402x874-3.jpg',
    'assets/acilis-dikey-B1x_7-Zq.jpg',
    'assets/logo-yazi-Ck2_f-9x.svg',
    'assets',
    'assets/index-BbAvltel.js',
    'assets/index-CZU2-h1W.css',
    'assets/karatavuk-Dk3_x-9Q.mp3',
    'assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2',
    'world',
    'world/ev-f14ac8295e8ac65c.bin',
    'world/araba-1201db2b21d65664.bin',
    'world/kopek-9efef7d9a950caa0.bin',
    'world/ufuk-8f842ab7bdb59bcf.jpg',
    'world/licenses',
    'world/licenses/three.txt',
  ]
  assert.deepEqual(stray(site), [])
  assert.deepEqual(stray(['world\\licenses\\three.txt']), [])
  const leaks = [
    '.env',
    '.env.local',
    '.DS_Store',
    '.claude/settings.local.json',
    'kayit.log',
    'notlar.json',
    'plan.pdf',
    'Dag-Evi.glb',
    'assets/index-BbAvltel.js.map',
    'assets/.env',
    'world/ev.bin',
    'simge/taslak.png',
    'src/main.ts',
  ]
  assert.deepEqual(stray([...site, ...leaks]), leaks)
})
