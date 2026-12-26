import { drawScene } from './draw/scene'
import { VIEW_HEIGHT, VIEW_WIDTH } from './draw/shapes'
import { park } from './game/level'
import { STEP, newGame, step } from './game/rules'

/** After a longer pause, such as another tab being in front, the game carries on from where it was. */
const LONGEST_FRAME = 0.1

const LEFT = ['ArrowLeft', 'KeyA']
const RIGHT = ['ArrowRight', 'KeyD']
const JUMP = ['Space', 'ArrowUp', 'KeyW']
const RESTART = 'KeyR'
const GAME_KEYS = [...LEFT, ...RIGHT, ...JUMP, RESTART]

const canvas = document.querySelector('canvas')!
const ctx = canvas.getContext('2d')!

let game = newGame(park)
const held = new Set<string>()
let jumpPressed = false

window.addEventListener('keydown', (event) => {
  // Leave the browser's own shortcuts alone, such as Cmd+R.
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (!GAME_KEYS.includes(event.code)) return
  event.preventDefault()
  if (event.repeat) return
  held.add(event.code)
  if (JUMP.includes(event.code)) jumpPressed = true
  if (event.code === RESTART) {
    game = newGame(park)
    jumpPressed = false
  }
})

window.addEventListener('keyup', (event) => {
  held.delete(event.code)
  // macOS doesn't report keys let go while Cmd is down.
  if (event.key === 'Meta') held.clear()
})

window.addEventListener('blur', () => held.clear())

const isHeld = (codes: string[]) => codes.some((code) => held.has(code))

/** Fills the window with the view, keeping its shape, at the screen's full sharpness. */
function resize(): void {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT)
  canvas.style.width = `${VIEW_WIDTH * scale}px`
  canvas.style.height = `${VIEW_HEIGHT * scale}px`
  canvas.width = Math.round(VIEW_WIDTH * scale * window.devicePixelRatio)
  canvas.height = Math.round(VIEW_HEIGHT * scale * window.devicePixelRatio)
}

window.addEventListener('resize', resize)
resize()

let previous = performance.now()
let waiting = 0

function frame(now: number): void {
  waiting += Math.min(LONGEST_FRAME, Math.max(0, now - previous) / 1000)
  previous = now

  while (waiting >= STEP) {
    step(game, { left: isHeld(LEFT), right: isHeld(RIGHT), jump: isHeld(JUMP), jumpPressed })
    jumpPressed = false
    waiting -= STEP
  }

  ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0)
  drawScene(ctx, game, waiting / STEP)
  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)
