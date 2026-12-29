import { readFileSync } from 'node:fs'
const read = (n) => readFileSync(new URL('../phases/' + n, import.meta.url), 'utf8')
const list = JSON.parse(read('state.json')).phases
const code = process.argv[2]
const next =
  list.find((p) => p.status === 'working') ??
  list.find((p) => ['ready', 'pending'].includes(p.status) && !p.optional) ??
  list.find((p) => ['partial', 'blocked'].includes(p.status))
if (!code) {
  console.log(list.map((p) => [p.id, p.status.padEnd(9), p.name].join('   ')).join('\n'))
  const open = list.filter((p) => ['partial', 'blocked'].includes(p.status))
  if (open.length) console.log('Açık doğrulamalar', open.map((p) => p.id).join(', '))
  console.log(next ? 'Sıradaki çalışma /faz ' + next.id : 'Zorunlu fazlar tamamlandı.')
} else {
  const item = code === 'devam' ? next : list.find((p) => p.id === code)
  if (!item || !/^\d\d-[a-z-]+\.md$/.test(item.file)) {
    console.error('Faz bulunamadı. npm run phase ile listele.')
    process.exitCode = 1
  } else console.log(read(item.file))
}
