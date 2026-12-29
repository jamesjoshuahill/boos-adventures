import { ballsLeft, isComplete, type Game } from '../game/rules'
import { drawBallAt } from './park'
import { FONT, VIEW_WIDTH, type Ctx } from './shapes'

const INK = '#4a2f1b'

export function drawCounter(ctx: Ctx, game: Game): void {
  panel(ctx, 18, 18, 172, 48)
  drawBallAt(ctx, 44, 42, 14, 0.5)
  ctx.fillStyle = INK
  ctx.font = `bold 22px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${ballsLeft(game)} to find`, 70, 43)

  if (isComplete(game)) drawComplete(ctx)
}

function drawComplete(ctx: Ctx): void {
  const middle = VIEW_WIDTH / 2
  panel(ctx, middle - 230, 130, 460, 130)
  ctx.fillStyle = INK
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `bold 34px ${FONT}`
  ctx.fillText('Good girl, Boo!', middle, 175)
  ctx.font = `20px ${FONT}`
  ctx.fillText('You found every ball!', middle, 208)
  ctx.font = `17px ${FONT}`
  ctx.fillText('R to play again  ·  Esc to choose a level', middle, 238)
}

function panel(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  ctx.fillStyle = '#fffaf0e6'
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 20)
  ctx.fill()
}
