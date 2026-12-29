import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
const defaults = JSON.parse(readFileSync(new URL('claude-defaults.json', import.meta.url), 'utf8'))
for (const name of [
  '.claude/skills/faz/SKILL.md',
  '.claude/skills/durum/SKILL.md',
  '.claude/rules/harita.md',
  '.claude/rules/yayin.md',
]) {
  if (existsSync(name)) {
    console.log('Korundu', name)
    continue
  }
  mkdirSync(dirname(name), { recursive: true })
  writeFileSync(name, defaults[name], { flag: 'wx' })
  console.log('Kuruldu', name)
}
