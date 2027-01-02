// Writes dist/sw.js: the names of the built files and a version that changes with any of them.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

// The text is Turkish. The other alphabets of the two fonts load from the network if ever needed.
const wanted = [
  /^index\.html$/,
  /^zirve\.svg$/,
  /^manifest\.webmanifest$/,
  /^assets\/[\w-]+\.(js|css|jpg|svg|mp3)$/,
  /^assets\/\w+-latin(-ext)?-[\w-]+\.woff2$/,
]
const lock = JSON.parse(readFileSync('world.lock.json', 'utf8'))
const files = readdirSync('dist', { recursive: true })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => wanted.some((w) => w.test(f)))
  .sort()
assert(files.includes('index.html') && files.length > 6, 'Derleme eksik: ' + files)
const source = readFileSync('src/sw.js', 'utf8'),
  world = Object.values(lock).map((a) => '/world/' + a.packed),
  hash = createHash('sha256').update(source + world)
for (const f of files) hash.update(f).update(readFileSync('dist/' + f))
const version = hash.digest('hex').slice(0, 16)
writeFileSync(
  'dist/sw.js',
  source
    .replace('__SHELL__', () => JSON.stringify(files.map((f) => '/' + f.replace('index.html', ''))))
    .replace('__WORLD__', () => JSON.stringify(world))
    .replace('__VERSION__', version),
)
console.log('dist/sw.js', files.length + world.length, 'dosya ✓', version)
