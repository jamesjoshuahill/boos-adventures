import { levels, type Level } from '../game/level'
import { GROUND_Y, newGame } from '../game/rules'
import type { Device } from '../input/input'
import { drawAnnie } from './annie'
import { drawCrab, drawRock } from './beach'
import { drawBallAt, drawTree } from './park'
import { drawScenery } from './scene'
import { FONT, VIEW_HEIGHT, VIEW_WIDTH, type Ctx } from './shapes'

const INK = '#4a2f1b'
const CARD_WIDTH = 270
const CARD_HEIGHT = 186
const CARD_GAP = 40
const CARD_Y = 192
const PICTURE_HEIGHT = 136

/** Boo sits this one out: only her looks are used. */
const posing = newGame(levels[0]!)

function cardX(index: number): number {
  const row = levels.length * CARD_WIDTH + (levels.length - 1) * CARD_GAP
  return (VIEW_WIDTH - row) / 2 + index * (CARD_WIDTH + CARD_GAP)
}

/** The number of the level whose card is at a point of the view, or null. */
export function cardAt(x: number, y: number): number | null {
  if (y < CARD_Y || y > CARD_Y + CARD_HEIGHT) return null
  const index = levels.findIndex((_, i) => x >= cardX(i) && x <= cardX(i) + CARD_WIDTH)
  return index === -1 ? null : index
}

export function drawTitle(ctx: Ctx, chosen: number, time: number, device: Device): void {
  drawScenery(ctx, levels[0]!, 0, time)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.font = `bold 64px ${FONT}`
  ctx.strokeStyle = '#fffaf0'
  ctx.lineWidth = 14
  ctx.strokeText("The Boo's Adventures", VIEW_WIDTH / 2, 88)
  ctx.fillStyle = '#e8710f'
  ctx.fillText("The Boo's Adventures", VIEW_WIDTH / 2, 88)
  ctx.font = `bold 22px ${FONT}`
  ctx.lineWidth = 6
  ctx.strokeText('Choose a level', VIEW_WIDTH / 2, 154)
  ctx.fillStyle = INK
  ctx.fillText('Choose a level', VIEW_WIDTH / 2, 154)

  levels.forEach((level, index) => drawCard(ctx, level, index, index === chosen, time))

  drawAnnie(ctx, posing, 110, GROUND_Y, time)
  const hop = Math.abs(Math.sin(time * 3.2))
  drawBallAt(ctx, 178, GROUND_Y - 16 - hop * 60, 16, time * 2)

  ctx.font = `bold 17px ${FONT}`
  ctx.strokeStyle = '#fffaf0'
  ctx.lineWidth = 5
  const help = device === 'touch' ? 'Tap a level to play' : 'Click a level to play'
  ctx.strokeText(help, VIEW_WIDTH / 2, 418)
  ctx.fillStyle = INK
  ctx.fillText(help, VIEW_WIDTH / 2, 418)
}

function drawCard(ctx: Ctx, level: Level, index: number, chosen: boolean, time: number): void {
  ctx.save()
  ctx.translate(cardX(index) + CARD_WIDTH / 2, CARD_Y + CARD_HEIGHT / 2)
  if (chosen) ctx.scale(1.05, 1.05)
  ctx.translate(-CARD_WIDTH / 2, -CARD_HEIGHT / 2)

  ctx.fillStyle = chosen ? '#ff8c1f' : '#d9c3a0'
  ctx.beginPath()
  ctx.roundRect(-6, -6, CARD_WIDTH + 12, CARD_HEIGHT + 12, 24)
  ctx.fill()
  ctx.fillStyle = '#fffaf0'
  ctx.beginPath()
  ctx.roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 18)
  ctx.fill()

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, CARD_WIDTH, PICTURE_HEIGHT, [18, 18, 0, 0])
  ctx.clip()
  drawPicture(ctx, level, time)
  ctx.restore()

  ctx.fillStyle = INK
  ctx.font = `bold 23px ${FONT}`
  ctx.fillText(`${index + 1}.  ${level.name}`, CARD_WIDTH / 2, PICTURE_HEIGHT + 26)
  ctx.restore()
}

/** A corner of the level, smaller. */
function drawPicture(ctx: Ctx, level: Level, time: number): void {
  const scale = 0.5
  ctx.scale(scale, scale)
  ctx.translate(0, PICTURE_HEIGHT / scale - VIEW_HEIGHT + 30)
  drawScenery(ctx, level, 0, time)
  if (level.scene === 'beach') {
    drawRock(ctx, level, { x: 60, width: 120, height: 90 })
    const crab = { from: 370, to: 370, width: 84, height: 58, period: 1 }
    drawCrab(ctx, level, crab, { x: 370, out: 1, heading: -1 })
    drawBallAt(ctx, 290, GROUND_Y - 80, 16, time * 2)
  } else {
    drawTree(ctx, level, { x: 60, width: 110, height: 125 })
    drawTree(ctx, level, { x: 370, width: 95, height: 90 })
    drawBallAt(ctx, 275, GROUND_Y - 60, 16, time * 2)
  }
}
