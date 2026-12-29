import type { Level } from '../game/level'
import { groundY } from '../game/rules'
import { FONT, ellipse, type Ctx } from './shapes'

const BISCUIT = '#dba05a'
const BISCUIT_DARK = '#b07436'

/** A bowl heaped with bone-shaped biscuits, and a few beside it: Boo's reward at the end. */
export function drawTreats(ctx: Ctx, level: Level, x: number): void {
  const base = groundY(level, x)
  ellipse(ctx, x, base + 3, 68, 6, '#3d3a2a40')

  // The heap, from the back to the front
  bone(ctx, x - 13, base - 46, -0.9, 1)
  bone(ctx, x + 15, base - 46, 0.8, 1)
  bone(ctx, x, base - 51, 0.15, 1)
  bone(ctx, x - 20, base - 37, 0.35, 1)
  bone(ctx, x + 20, base - 37, -0.3, 1)
  bone(ctx, x, base - 38, -0.1, 1)

  ctx.fillStyle = '#2f86c9'
  ctx.beginPath()
  ctx.moveTo(x - 38, base - 32)
  ctx.lineTo(x + 38, base - 32)
  ctx.lineTo(x + 46, base + 2)
  ctx.lineTo(x - 46, base + 2)
  ctx.fill()
  ctx.fillStyle = '#5aaae4'
  ctx.beginPath()
  ctx.roundRect(x - 41, base - 35, 82, 7, 3.5)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = `bold 19px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('BOO', x, base - 12)

  bone(ctx, x - 58, base - 5, 0.1, 0.85)
  bone(ctx, x + 58, base - 5, -0.15, 0.85)
}

/** A bone-shaped biscuit, about 36 long. */
function bone(ctx: Ctx, x: number, y: number, turn: number, scale: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.scale(scale, scale)
  // Drawn twice, slightly smaller on top, for a darker edge
  for (const [edge, fill] of [[1.8, BISCUIT_DARK], [0, BISCUIT]] as const) {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.rect(-12, -4 - edge, 24, 8 + edge * 2)
    for (const [endX, endY] of [[-12, -4], [-12, 4], [12, -4], [12, 4]] as const) {
      ctx.moveTo(endX + 5 + edge, endY)
      ctx.arc(endX, endY, 5 + edge, 0, Math.PI * 2)
    }
    ctx.fill()
  }
  ctx.restore()
}
