import { cameraAt, drawScene } from './draw/scene'
import { VIEW_HEIGHT, VIEW_WIDTH } from './draw/shapes'
import { cardAt, drawTitle } from './draw/title'
import { levels } from './game/level'
import { STEP, isComplete, newGame, step, type Game } from './game/rules'
import {
  JUMP,
  LEFT,
  RIGHT,
  pressKey,
  readInput,
  releaseAll,
  releaseKey,
  releaseKeys,
  type Device,
} from './input/input'
import { playSound, toggleSound, wakeSound } from './sound/sound'

/** After a longer pause, such as another tab being in front, the game carries on from where it was. */
const LONGEST_FRAME = 0.1

/** The buttons on the finish panel ignore clicks this soon, in milliseconds, so a last jump can't hit one. */
const FINISH_PAUSE = 500

const RESTART = 'KeyR'
const CHOOSE = ['Enter', 'NumpadEnter', 'Space']
const NUMBERS = levels.map((_, index) => `Digit${index + 1}`)
const TITLE = 'Escape'
const SOUND = 'KeyM'
const GAME_KEYS = [...LEFT, ...RIGHT, ...JUMP, ...CHOOSE, ...NUMBERS, RESTART, TITLE, SOUND]

const element = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const stage = element('#stage')
const canvas = element<HTMLCanvasElement>('canvas')
const ctx = canvas.getContext('2d')!
const keyboardButton = element('#keyboard')
const soundButton = element('#sound')
const finishPanel = element('#finished')

/** Null on the title screen. */
let game: Game | null = null
/** The card picked out on the title screen, or the level being played. */
let chosen = 0
let device: Device = window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'
let showKeys = false
/** When the last ball was collected, or null. */
let finishedAt: number | null = null

/** Shows the buttons and panels that go with the screen and the device. */
function refresh(): void {
  document.body.dataset.device = device
  element('#restart').hidden = !game
  element('#home').hidden = !game
  keyboardButton.hidden = device === 'touch'
  keyboardButton.ariaExpanded = String(showKeys)
  element('#keys').hidden = device === 'touch' || !showKeys
  finishPanel.hidden = finishedAt === null
  element('#next').hidden = chosen === levels.length - 1
  element('#touch').hidden = device !== 'touch' || !game || finishedAt !== null
}

function play(index: number): void {
  chosen = index
  game = newGame(levels[index]!)
  finishedAt = null
  releaseAll()
  canvas.style.cursor = ''
  refresh()
}

function showTitle(): void {
  game = null
  finishedAt = null
  releaseAll()
  refresh()
}

function switchSound(): void {
  soundButton.ariaPressed = String(toggleSound())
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
  // A button reached with Tab is pressed with these.
  if (event.target instanceof HTMLButtonElement && CHOOSE.includes(event.code)) return
  event.preventDefault()
  if (event.repeat) return
  wakeSound()
  if (event.code === SOUND) switchSound()
  if (!game) {
    titleKey(event.code)
    return
  }
  pressKey(event.code)
  if (event.code === RESTART) play(chosen)
  if (event.code === TITLE) showTitle()
})

window.addEventListener('keyup', (event) => {
  releaseKey(event.code)
  // macOS doesn't report keys let go while Cmd is down.
  if (event.key === 'Meta') releaseKeys()
})

/** The instructions and buttons follow whichever of the mouse and touch was used last. */
function noticeDevice(event: PointerEvent): void {
  const used = event.pointerType === 'mouse' ? 'mouse' : 'touch'
  if (used === device) return
  device = used
  refresh()
}

window.addEventListener('pointerdown', noticeDevice)
window.addEventListener('pointermove', noticeDevice)
// iOS doesn't allow sound from a touch that is only starting.
window.addEventListener('pointerup', wakeSound)

/** The card under the pointer, or null. */
function cardUnder(event: MouseEvent): number | null {
  if (game) return null
  const scale = VIEW_WIDTH / canvas.clientWidth
  return cardAt(event.offsetX * scale, event.offsetY * scale)
}

canvas.addEventListener('pointermove', (event) => {
  const card = cardUnder(event)
  if (card !== null) chosen = card
  canvas.style.cursor = card === null ? '' : 'pointer'
})

canvas.addEventListener('click', (event) => {
  const card = cardUnder(event)
  if (card !== null) play(card)
})

function onClick(selector: string, action: () => void): void {
  const button = element(selector)
  button.addEventListener('click', () => {
    wakeSound()
    action()
  })
  // A clicked button doesn't take the focus, so Space jumps instead of pressing it again.
  button.addEventListener('mousedown', (event) => {
    event.preventDefault()
    button.blur()
  })
}

onClick('#sound', switchSound)
onClick('#restart', () => play(chosen))
onClick('#home', showTitle)
onClick('#keyboard', () => {
  showKeys = !showKeys
  refresh()
})

/** For the finish panel: does nothing until it has been up for a moment. */
function onFinishClick(selector: string, action: () => void): void {
  onClick(selector, () => {
    if (finishedAt !== null && performance.now() - finishedAt > FINISH_PAUSE) action()
  })
}

onFinishClick('#next', () => play(chosen + 1))
onFinishClick('#again', () => play(chosen))
onFinishClick('#choose', showTitle)

/** Fills the window with the view, keeping its shape, at the screen's full sharpness. */
function resize(): void {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT)
  stage.style.width = `${VIEW_WIDTH * scale}px`
  stage.style.height = `${VIEW_HEIGHT * scale}px`
  stage.style.setProperty('--scale', String(scale))
  canvas.width = Math.round(VIEW_WIDTH * scale * window.devicePixelRatio)
  canvas.height = Math.round(VIEW_HEIGHT * scale * window.devicePixelRatio)
}

window.addEventListener('resize', resize)
resize()
refresh()

/** From across the window to across the view. */
function toView(clientX: number): number {
  const { left, width } = canvas.getBoundingClientRect()
  return ((clientX - left) * VIEW_WIDTH) / width
}

let previous = performance.now()
let waiting = 0

function frame(now: number): void {
  ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0)
  requestAnimationFrame(frame)
  if (!game) {
    previous = now
    drawTitle(ctx, chosen, now / 1000, device)
    return
  }

  waiting += Math.min(LONGEST_FRAME, Math.max(0, now - previous) / 1000)
  previous = now

  while (waiting >= STEP) {
    const annieX = game.annie.x - cameraAt(game.level, game.annie.x)
    step(game, readInput(toView, annieX))
    game.events.forEach(playSound)
    waiting -= STEP
  }

  if (finishedAt === null && isComplete(game)) {
    finishedAt = performance.now()
    refresh()
  }
  drawScene(ctx, game, waiting / STEP, device)
}

requestAnimationFrame(frame)
