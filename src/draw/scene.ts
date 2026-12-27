import { STEP, type Game } from '../game/rules'
import { drawAnnie } from './annie'
import { drawCounter } from './counter'
import { drawBackground, drawBall, drawBush, drawGround, drawLeafPile, drawSign, drawTree } from './park'
import { VIEW_WIDTH, type Ctx } from './shapes'

/**
 * Draws one frame, VIEW_WIDTH by VIEW_HEIGHT. `ahead` is how far, from 0 to 1, the frame falls
 * between the last two steps, so movement is smooth when frames and steps don't line up.
 */
export function drawScene(ctx: Ctx, game: Game, ahead: number): void {
  const { annie, level } = game
  const x = annie.previousX + (annie.x - annie.previousX) * ahead
  const y = annie.previousY + (annie.y - annie.previousY) * ahead
  const time = Math.max(0, game.time - STEP * (1 - ahead))
  const cameraX = Math.max(0, Math.min(level.width - VIEW_WIDTH, x - VIEW_WIDTH / 2))

  drawBackground(ctx, cameraX, time)

  ctx.save()
  ctx.translate(-cameraX, 0)
  drawGround(ctx, level)
  drawSign(ctx, level, level.startX + 190)
  for (const tree of level.trees) drawTree(ctx, level, tree)
  level.bushes.forEach((bush, index) => {
    const crushedAt = game.crushedAt[index] ?? null
    if (crushedAt === null) drawBush(ctx, level, bush, time)
    else drawLeafPile(ctx, level, bush, crushedAt, time)
  })
  level.balls.forEach((ball, index) => {
    if (!game.collected[index]) drawBall(ctx, level, ball, time)
  })
  drawAnnie(ctx, game, x, y, time)
  ctx.restore()

  drawCounter(ctx, game)
}
