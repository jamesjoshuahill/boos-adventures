import { ballsLeft, type Game } from '../game/rules'
import { drawBallAt } from './park'
import { FONT, type Ctx } from './shapes'

const INK = '#4a2f1b'

export function drawCounter(ctx: Ctx, game: Game): void {
  panel(ctx, 18, 18, 172, 48)
  drawBallAt(ctx, 44, 42, 14, 0.5)
  ctx.fillStyle = INK
  ctx.font = `bold 22px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${ballsLeft(game)} to find`, 70, 43)
}

function panel(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  ctx.fillStyle = '#fffaf0e6'
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 20)
  ctx.fill()
}
