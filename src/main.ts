import { drawScene } from './draw/scene'
import { VIEW_HEIGHT, VIEW_WIDTH } from './draw/shapes'
import { cardAt, drawTitle } from './draw/title'
import { levels } from './game/level'
import { STEP, newGame, step, type Game } from './game/rules'
import { playSound, toggleSound, wakeSound } from './sound/sound'

/** After a longer pause, such as another tab being in front, the game carries on from where it was. */
const LONGEST_FRAME = 0.1

const LEFT = ['ArrowLeft', 'KeyA']
const RIGHT = ['ArrowRight', 'KeyD']
const JUMP = ['Space', 'ArrowUp', 'KeyW']
const RESTART = 'KeyR'
const CHOOSE = ['Enter', 'NumpadEnter', 'Space']
const NUMBERS = levels.map((_, index) => `Digit${index + 1}`)
const TITLE = 'Escape'
const SOUND = 'KeyM'
const GAME_KEYS = [...LEFT, ...RIGHT, ...JUMP, ...CHOOSE, ...NUMBERS, RESTART, TITLE, SOUND]

const canvas = document.querySelector('canvas')!
const ctx = canvas.getContext('2d')!

/** Null on the title screen. */
let game: Game | null = null
/** The card picked out on the title screen. */
let chosen = 0
const held = new Set<string>()
let jumpPressed = false

function play(index: number): void {
  chosen = index
  game = newGame(levels[index]!)
  jumpPressed = false
  canvas.style.cursor = ''
}

function titleKey(code: string): void {
  if (LEFT.includes(code)) chosen = Math.max(0, chosen - 1)
  if (RIGHT.includes(code)) chosen = Math.min(levels.length - 1, chosen + 1)
  if (CHOOSE.includes(code)) play(chosen)
  if (NUMBERS.includes(code)) play(NUMBERS.indexOf(code))
}

window.addEventListener('keydown', (event) => {
  // Leave the browser's own shortcuts alone, such as Cmd+R.
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (!GAME_KEYS.includes(event.code)) return
  event.preventDefault()
  if (event.repeat) return
  wakeSound()
  held.add(event.code)
  if (event.code === SOUND) toggleSound()
  if (!game) {
    titleKey(event.code)
    return
  }
  if (JUMP.includes(event.code)) jumpPressed = true
  if (event.code === RESTART) play(chosen)
  if (event.code === TITLE) game = null
})

window.addEventListener('keyup', (event) => {
  held.delete(event.code)
  // macOS doesn't report keys let go while Cmd is down.
  if (event.key === 'Meta') held.clear()
})

window.addEventListener('blur', () => held.clear())

/** The card under the mouse, or null. */
function cardUnder(event: MouseEvent): number | null {
  if (game) return null
  const scale = VIEW_WIDTH / canvas.clientWidth
  return cardAt(event.offsetX * scale, event.offsetY * scale)
}

canvas.addEventListener('mousemove', (event) => {
  const card = cardUnder(event)
  if (card !== null) chosen = card
  canvas.style.cursor = card === null ? '' : 'pointer'
})

canvas.addEventListener('click', (event) => {
  wakeSound()
  const card = cardUnder(event)
  if (card !== null) play(card)
})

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
  ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0)
  requestAnimationFrame(frame)
  if (!game) {
    previous = now
    drawTitle(ctx, chosen, now / 1000)
    return
  }

  waiting += Math.min(LONGEST_FRAME, Math.max(0, now - previous) / 1000)
  previous = now

  while (waiting >= STEP) {
    step(game, { left: isHeld(LEFT), right: isHeld(RIGHT), jump: isHeld(JUMP), jumpPressed })
    game.events.forEach(playSound)
    jumpPressed = false
    waiting -= STEP
  }

  drawScene(ctx, game, waiting / STEP)
}

requestAnimationFrame(frame)
