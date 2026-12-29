import type { Level } from '../game/level'
import { STEP, crabPose, type Game } from '../game/rules'
import type { Device } from '../input/input'
import { drawAnnie } from './annie'
import {
  drawBeachBackground,
  drawCrab,
  drawRock,
  drawSand,
  drawSandSpray,
} from './beach'
import { drawCounter } from './counter'
import { drawBackground, drawBall, drawBush, drawGround, drawLeafPile, drawSign, drawTree } from './park'
import { VIEW_WIDTH, type Ctx } from './shapes'
import { drawTreats } from './treats'

/** The left edge of the view, with Annie in the middle except near the ends of the level. */
export function cameraAt(level: Level, annieX: number): number {
  return Math.max(0, Math.min(level.width - VIEW_WIDTH, annieX - VIEW_WIDTH / 2))
}

/**
 * Draws one frame, VIEW_WIDTH by VIEW_HEIGHT. `ahead` is how far, from 0 to 1, the frame falls
 * between the last two steps, so movement is smooth when frames and steps don't line up.
 */
export function drawScene(ctx: Ctx, game: Game, ahead: number, device: Device): void {
  const { annie, level } = game
  const x = annie.previousX + (annie.x - annie.previousX) * ahead
  const y = annie.previousY + (annie.y - annie.previousY) * ahead
  const time = Math.max(0, game.time - STEP * (1 - ahead))
  const cameraX = cameraAt(level, x)

  drawScenery(ctx, level, cameraX, time)

  ctx.save()
  ctx.translate(-cameraX, 0)
  drawSign(ctx, level, level.startX + 190, device)
  drawTreats(ctx, level, level.width - 80)
  for (const tree of level.trees) drawTree(ctx, level, tree)
  for (const rock of level.rocks) drawRock(ctx, level, rock)
  level.bushes.forEach((bush, index) => {
    const crushedAt = game.crushedAt[index] ?? null
    if (crushedAt === null) drawBush(ctx, level, bush, time)
    else drawLeafPile(ctx, level, bush, crushedAt, time)
  })
  level.balls.forEach((ball, index) => {
    if (!game.collected[index]) drawBall(ctx, level, ball, time)
  })
  level.crabs.forEach((crab, index) => {
    const state = game.crabs[index]!
    drawCrab(ctx, level, crab, crabPose(crab, state, time))
    if (state.outAt !== null) drawSandSpray(ctx, level, crab, crab.to, time - state.outAt)
    if (state.buriedAt !== null) {
      drawSandSpray(ctx, level, crab, crabPose(crab, state, time).x, time - state.buriedAt)
    }
  })
  drawAnnie(ctx, game, x, y, time)
  ctx.restore()

  drawCounter(ctx, game)
}

/** Everything behind the level's trees, rocks and balls: the sky and the ground. */
export function drawScenery(ctx: Ctx, level: Level, cameraX: number, time: number): void {
  const isBeach = level.scene === 'beach'
  if (isBeach) drawBeachBackground(ctx, cameraX, time)
  else drawBackground(ctx, cameraX, time)

  ctx.save()
  ctx.translate(-cameraX, 0)
  if (isBeach) drawSand(ctx, level)
  else drawGround(ctx, level)
  ctx.restore()
}
