// No source rewriting or automatic re-baselining. A wrong file must stop the build.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync, gunzipSync } from 'node:zlib'
const mode = process.argv[2]
assert(['--check', '--pack', '--dist'].includes(mode))
const lock = JSON.parse(readFileSync('world.lock.json', 'utf8'))
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const folder = mode === '--dist' ? 'dist/world' : 'public/world'
const names = Object.values(lock)
  .map((a) => a.packed)
  .sort()
const original = Object.entries(lock).map(([key, file]) => {
  const bytes = readFileSync('assets/' + file.source)
  assert.equal(bytes.length, file.bytes, file.source + ' boyutu farklı. Özgün dosyayı geri yükle.')
  assert.equal(
    sha(bytes),
    file.sha256,
    file.source + ' değişti. world.lock.json otomatik güncellenmez.',
  )
  assert(file.packed.includes(file.sha256.slice(0, 16)))
  return { key, bytes, file }
})
if (mode === '--pack') {
  mkdirSync(folder, { recursive: true })
  for (const name of readdirSync(folder)) {
    if (!names.includes(name) && /^(ev|zemin|ufuk)-[0-9a-f]{16}\.(bin|jpg)$/.test(name))
      unlinkSync(folder + '/' + name)
  }
  mkdirSync(folder + '/licenses', { recursive: true })
  for (const dep of [
    'three',
    'fflate',
    '@fontsource-variable/fraunces',
    '@fontsource-variable/manrope',
  ]) {
    const p = 'node_modules/' + dep + '/LICENSE'
    writeFileSync(folder + '/licenses/' + dep.split('/').pop() + '.txt', readFileSync(p))
  }
}
for (const { key, file, bytes } of original) {
  if (mode === '--check') {
    console.log(file.source, 'OK', file.bytes)
    continue
  }
  const path = folder + '/' + file.packed
  if (mode === '--pack') writeFileSync(path, key === 'sky' ? bytes : gzipSync(bytes, { level: 6 }))
  const raw = readFileSync(path)
  const result = key === 'sky' ? raw : gunzipSync(raw)
  assert(result.equals(bytes), 'Kayıplı veya yanlış çıktı ' + file.packed)
  console.log(path, raw.length, 'bayt ✓', sha(result).slice(0, 16))
}
if (mode === '--dist') {
  assert(existsSync('dist/index.html'))
  assert.deepEqual(readdirSync(folder).sort(), [...names, 'licenses'].sort())
  const all = readdirSync('dist', { recursive: true })
  assert(
    !all.some(
      (f) => /\.(pdf|glb|ts|mjs|md|map|zip)$/i.test(f) || /\.claude|referanslar|phases/.test(f),
    ),
    'Sürüm dışı dosya dist klasörüne sızdı.',
  )
}
