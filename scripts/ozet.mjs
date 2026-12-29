// Runs the full npm run check. Prints a short summary, or only the failing part.
import { spawnSync } from 'node:child_process'
const run = spawnSync('npm run check', { shell: true, encoding: 'utf8', maxBuffer: 1 << 26 })
const lines = (run.stdout + '\n' + run.stderr).split('\n')
if (run.status === 0) {
  const pass = lines.find((l) => /^\S+ pass \d+/.test(l))?.match(/\d+/)[0]
  const sizes = lines
    .filter((l) => /^dist\/assets\/\S+\.(js|css) /.test(l))
    .map((l) =>
      l
        .trim()
        .replace(/^dist\/assets\//, '')
        .replace(/\s+/g, ' '),
    )
  const warnings = lines.filter((l) => /warn|\(!\)|deprecated/i.test(l))
  console.log(`check geçti · ${pass} test · tip, derleme ve model eşitliği tamam`)
  console.log([...sizes, ...warnings].join('\n'))
} else {
  const from = lines.findIndex((l) => l.includes('failing tests'))
  const part = (from < 0 ? lines.slice(-45) : lines.slice(from, from + 70)).filter(
    (l) => l.trim() && !l.includes('(node:'),
  )
  console.log('check BAŞARISIZ, çıkış ' + run.status + '\n' + part.join('\n'))
}
process.exitCode = run.status ?? 1
