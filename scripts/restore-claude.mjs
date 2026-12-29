import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
const store = new URL('claude-defaults.json', import.meta.url)
const defaults = JSON.parse(readFileSync(store, 'utf8'))
// Saves the current .claude files as the new defaults instead of restoring them.
const save = process.argv.includes('--yedekle')
for (const name of Object.keys(defaults)) {
  if (save) {
    defaults[name] = readFileSync(name, 'utf8')
    continue
  }
  if (existsSync(name)) {
    console.log('Korundu', name)
    continue
  }
  mkdirSync(dirname(name), { recursive: true })
  writeFileSync(name, defaults[name], { flag: 'wx' })
  console.log('Kuruldu', name)
}
if (save) {
  writeFileSync(store, JSON.stringify(defaults, null, 2) + '\n')
  console.log('Yedek güncellendi', Object.keys(defaults).length)
}
