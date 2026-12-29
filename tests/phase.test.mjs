import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
test('Claude faz dizini ve komutları tek tek okunabiliyor', () => {
  const entries = JSON.parse(readFileSync('phases/state.json', 'utf8')).phases
  assert.equal(entries.length, 11)
  for (const [i, e] of entries.entries()) {
    assert.equal(e.id, String(i).padStart(2, '0'))
    assert(
      ['ready', 'working', 'pending', 'partial', 'done', 'blocked', 'optional', 'skipped'].includes(
        e.status,
      ),
    )
    assert(e.file.startsWith(e.id + '-'))
    const output = execFileSync(process.execPath, ['scripts/phase.mjs', e.id], { encoding: 'utf8' })
    assert(output.startsWith('# Faz ' + e.id))
    assert(output.length > 900 && output.length < 50000)
    assert(output.includes('Kabul') && output.includes('Teslim'))
    if (['done', 'partial', 'blocked'].includes(e.status)) assert(existsSync('reports/' + e.id + '.md'))
  }
  for (const fn of [
    'CLAUDE.md',
    'BASLA.md',
    '.claude/skills/faz/SKILL.md',
    '.claude/skills/durum/SKILL.md',
  ])
    assert(existsSync(fn), fn + ' eksik. npm run claude:kur çalıştır.')
})
test('Yedek Claude dosyaları güncel', () => {
  // After editing .claude, run: npm run claude:kur -- --yedekle
  const defaults = JSON.parse(readFileSync('scripts/claude-defaults.json', 'utf8'))
  for (const [name, text] of Object.entries(defaults))
    assert.equal(readFileSync(name, 'utf8'), text, name)
})
