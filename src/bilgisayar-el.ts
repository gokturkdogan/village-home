// Hands at the computer of the study. While one leans to its screen, mouse, fingers and keys are for
// what runs on it. src/input.ts asks here first.
import type { Study } from './bilgisayar.ts'
import type { Desktop, Key } from './masaustu.ts'

// The keys that do something there, next to those that write.
const DOES = [
    ...['Enter', 'Backspace', 'Delete', 'Tab', 'Home', 'End'],
    ...['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
  ],
  // With Ctrl or Command: save, undo, clear, break off. All others stay with the browser.
  SHORT = ['s', 'z', 'l', 'c']
export class Hands {
  canvas: HTMLCanvasElement
  study: Study
  desktop: Desktop
  // The place on the sheet below a point of the page.
  touch: (x: number, y: number) => [number, number] | undefined
  private finger = -1
  constructor(canvas: HTMLCanvasElement, study: Study, desktop: Desktop, touch: Hands['touch']) {
    this.canvas = canvas
    this.study = study
    this.desktop = desktop
    this.touch = touch
  }
  get sitting() {
    return this.study.sitting
  }
  // From the moment one leans over.
  get busy() {
    return this.study.close
  }
  private at(e: PointerEvent | WheelEvent) {
    return this.touch(e.clientX, e.clientY)
  }
  down(e: PointerEvent) {
    const { desktop, study } = this,
      at = this.at(e)
    if (!study.using || !at || this.finger !== -1) return
    const [x, y] = at
    // Beside the screen there is nothing to press.
    if (x < 0 || y < 0 || x >= desktop.wide || y >= desktop.high) return
    const other = e.pointerType === 'mouse' && (e.button === 2 || e.ctrlKey)
    if (e.pointerType === 'mouse' && e.button > 0 && !other) return
    this.finger = e.pointerId
    this.canvas.setPointerCapture(e.pointerId)
    desktop.down(x, y, other)
  }
  move(e: PointerEvent) {
    const at = this.at(e)
    if (!this.study.using || !at) return
    // A mouse shows where it is, a finger counts only while it presses.
    if (this.finger === e.pointerId || (this.finger === -1 && e.pointerType === 'mouse'))
      this.desktop.move(...at)
  }
  up(e: PointerEvent) {
    if (e.pointerId !== this.finger) return
    this.finger = -1
    const at = this.at(e)
    if (at && e.type === 'pointerup') this.desktop.up(...at)
    else this.desktop.out()
  }
  wheel(e: WheelEvent) {
    const at = this.at(e)
    e.preventDefault()
    if (this.study.using && at && e.deltaY) this.desktop.wheel(...at, Math.sign(e.deltaY))
  }
  key(e: KeyboardEvent) {
    const { key } = e
    if (key === 'Escape') {
      e.preventDefault()
      if (!e.repeat) this.study.back()
      return
    }
    if (!this.study.using) return
    // The right Alt key of a Turkish keyboard reports both and writes signs such as @.
    const ctrl = (e.ctrlKey || e.metaKey) && !(e.ctrlKey && e.altKey),
      press: Key = { key, ctrl }
    if (ctrl ? !SHORT.includes(key.toLowerCase()) : [...key].length > 1 && !DOES.includes(key)) return
    e.preventDefault()
    this.desktop.key(press)
  }
  // Whatever is held is let go: the menu opens, or one leans back.
  release() {
    this.finger = -1
    this.desktop.out()
  }
  get cursor() {
    return this.study.using ? this.desktop.cursor : ''
  }
}
