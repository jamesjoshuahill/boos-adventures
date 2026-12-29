// The keyboard, mouse and touch controls, combined into what the rules need.

import type { Input } from '../game/rules'
import { steer } from './steer'

/** What the instructions and buttons on screen are for. */
export type Device = 'mouse' | 'touch'

export const LEFT = ['ArrowLeft', 'KeyA']
export const RIGHT = ['ArrowRight', 'KeyD']
export const JUMP = ['Space', 'ArrowUp', 'KeyW']

/** A resting mouse steers again once it has moved this far, in CSS pixels. */
const WAKE_DISTANCE = 10

interface Point {
  x: number
  y: number
}

const pad = document.querySelector<HTMLElement>('#pad')!
const jumpPad = document.querySelector<HTMLElement>('#jump')!

const keys = new Set<string>()

/** Where the mouse is in the window, or null when it is outside or over a button. */
let mouse: Point | null = null
/** Where the mouse was left, while it isn't steering. */
let restingAt: Point | null = null
let mouseDown = false
let mouseJump = false

/** The fingers on the touch controls. */
let padPointer: number | null = null
let padDirection: -1 | 0 | 1 = 0
let jumpPointer: number | null = null

let jumpPressed = false

export function pressKey(code: string): void {
  keys.add(code)
  if (JUMP.includes(code)) jumpPressed = true
  if (LEFT.includes(code) || RIGHT.includes(code)) restMouse()
}

export function releaseKey(code: string): void {
  keys.delete(code)
}

export function releaseKeys(): void {
  keys.clear()
}

/** Lets go of everything, and leaves the mouse resting where it is. */
export function releaseAll(): void {
  keys.clear()
  mouseJump = false
  releasePad()
  releaseJump()
  jumpPressed = false
  restMouse()
}

/**
 * What is being asked of Annie now. A press of jump is only reported once. `toView` turns a
 * distance across the window into one across the view, and `annieX` is where she is in the view.
 */
export function readInput(toView: (clientX: number) => number, annieX: number): Input {
  const isHeld = (codes: string[]) => codes.some((code) => keys.has(code))
  let left = isHeld(LEFT) || padDirection === -1
  let right = isHeld(RIGHT) || padDirection === 1
  if (!left && !right && mouse && !restingAt) ({ left, right } = steer(toView(mouse.x), annieX))

  const input = {
    left,
    right,
    jump: isHeld(JUMP) || mouseJump || jumpPointer !== null,
    jumpPressed,
  }
  jumpPressed = false
  return input
}

/** Otherwise a still pointer would fight the keyboard, or set her off as soon as a level starts. */
function restMouse(): void {
  // Even if it is over a button now, it was somewhere: the next place it is seen counts.
  restingAt = mouse ?? { x: NaN, y: NaN }
}

function followMouse(event: PointerEvent): void {
  if (event.pointerType !== 'mouse') return
  const { clientX: x, clientY: y, target } = event
  const overButton = target instanceof Element && target.closest('button') !== null
  const inside = x >= 0 && y >= 0 && x < window.innerWidth && y < window.innerHeight
  mouse = inside && !overButton ? { x, y } : null

  if (mouse && restingAt) {
    if (Number.isNaN(restingAt.x)) restingAt = mouse
    else if (Math.hypot(x - restingAt.x, y - restingAt.y) > WAKE_DISTANCE) restingAt = null
  }

  // A second mouse button going down or up arrives as a move, so look at which are down.
  const down = (event.buttons & 1) === 1
  if (down && !mouseDown && mouse) {
    mouseJump = true
    jumpPressed = true
  }
  if (!down) mouseJump = false
  mouseDown = down
}

for (const type of ['pointerdown', 'pointermove', 'pointerup'] as const) {
  window.addEventListener(type, followMouse)
}
document.documentElement.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse') mouse = null
})
window.addEventListener('blur', releaseAll)

function slidePad(event: PointerEvent): void {
  if (event.pointerId !== padPointer) return
  const { left, width } = pad.getBoundingClientRect()
  padDirection = event.clientX < left + width / 2 ? -1 : 1
  pad.dataset.direction = padDirection === -1 ? 'left' : 'right'
}

function releasePad(): void {
  padPointer = null
  padDirection = 0
  delete pad.dataset.direction
}

function releaseJump(): void {
  jumpPointer = null
  delete jumpPad.dataset.held
}

pad.addEventListener('pointerdown', (event) => {
  // The newest finger wins.
  padPointer = event.pointerId
  pad.setPointerCapture(event.pointerId)
  slidePad(event)
})
pad.addEventListener('pointermove', slidePad)

jumpPad.addEventListener('pointerdown', (event) => {
  jumpPointer = event.pointerId
  jumpPad.setPointerCapture(event.pointerId)
  jumpPad.dataset.held = ''
  jumpPressed = true
})

for (const type of ['pointerup', 'pointercancel'] as const) {
  window.addEventListener(type, (event) => {
    if (event.pointerId === padPointer) releasePad()
    if (event.pointerId === jumpPointer) releaseJump()
  })
}

for (const control of [pad, jumpPad]) {
  // Keeps iOS from starting a text selection or its magnifier under a held thumb.
  control.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false })
  control.addEventListener('contextmenu', (event) => event.preventDefault())
}
