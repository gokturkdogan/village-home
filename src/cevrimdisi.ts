// The page's half of working offline. src/sw.js is the other half.
const WORLD = 'dag-evi-dunya'
const able = import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in globalThis
const saving: Promise<boolean>[] = []

// The house is 40 MB. The copy for the device is taken from the download already running.
export async function lacks(url: string) {
  if (!able) return false
  try {
    return !(await caches.match(url, { cacheName: WORLD, ignoreVary: true }))
  } catch {
    return false
  }
}
export function keep(url: string, copy: Response) {
  const save = async () => (await caches.open(WORLD)).put(url, copy)
  saving.push(
    save().then(
      () => true,
      () => false, // The device is full or refuses. The page works without the copy.
    ),
  )
}
// A damaged copy must not come back on the next try.
export async function forget(url: string) {
  if (!able) return
  await Promise.all(saving)
  await caches
    .open(WORLD)
    .then((house) => house.delete(url))
    .catch(() => false)
}
// Called once the house stands, so nothing competes with its download.
export async function install() {
  if (!able || !(await Promise.all(saving)).every(Boolean)) return
  await navigator.serviceWorker.register('/sw.js')
  // Asked only by the installed app, because Firefox shows a question.
  if (matchMedia('(display-mode:standalone)').matches) await navigator.storage?.persist?.()
}
// A new version downloaded during the last visit takes over before this one starts.
export async function renew() {
  if (!able) return
  const next = (await navigator.serviceWorker.getRegistration().catch(() => undefined))?.waiting
  if (!next) return
  await new Promise<void>((resolve) => {
    next.onstatechange = () => {
      if (next.state === 'activated') location.reload()
    }
    setTimeout(() => {
      next.onstatechange = null
      resolve()
    }, 3500)
    // Right after the page has loaded, Chrome asks the old worker for its icon. A wish that arrives in
    // that moment is forgotten, and the new version would wait for another visit.
    setTimeout(() => next.postMessage('renew'), 500)
  })
}
