import { ANNIE_HEIGHT, RUN_SPEED, isComplete, type Game } from '../game/rules'
import { circle, ellipse, fluff, type Ctx } from './shapes'

const FUR = '#8a5a35'
const FUR_LIGHT = '#a87348'
const FUR_DARK = '#643e23'
const CREAM = '#dcb68a'
const INK = '#2f1d12'

/** Draws Annie with her feet at (x, y). */
export function drawAnnie(ctx: Ctx, game: Game, x: number, y: number, time: number): void {
  const { annie } = game
  const happy = isComplete(game)
  const speed = Math.min(1, Math.abs(annie.vx) / RUN_SPEED)
  const running = annie.onGround && speed > 0.05
  // One stride for every 95 pixels, so her paws keep up with the ground.
  const stride = (x / 95) * Math.PI * 2
  const bob = running ? Math.abs(Math.sin(stride)) * 3 : Math.sin(time * 3) * 0.8

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(annie.facing, 1)
  if (!annie.onGround) ctx.rotate(Math.max(-0.22, Math.min(0.22, annie.vy / 3500)))

  drawLegs(ctx, running ? stride : null, annie.onGround)
  ctx.translate(0, -bob)
  drawTail(ctx, Math.sin(time * (happy ? 26 : 12)) * (happy ? 0.45 : 0.2))

  // Body
  fluff(ctx, -5, -23, 25, 16, 6.5, FUR)
  fluff(ctx, -9, -28, 16, 9, 5, FUR_LIGHT)
  fluff(ctx, 14, -20, 10, 11, 4.5, CREAM)

  drawHead(ctx, annie.dizzy > 0, happy, speed)
  ctx.restore()

  if (annie.dizzy > 0) drawStars(ctx, x + annie.facing * 16, y - ANNIE_HEIGHT - 12, time)
}

function drawLegs(ctx: Ctx, stride: number | null, onGround: boolean): void {
  const legs = [
    { x: -17, phase: Math.PI, fill: FUR_DARK },
    { x: 13, phase: 0, fill: FUR_DARK },
    { x: -22, phase: 0, fill: FUR },
    { x: 8, phase: Math.PI, fill: FUR },
  ]
  for (const leg of legs) {
    let swing = 0
    let lift = 0
    if (stride !== null) {
      swing = Math.sin(stride + leg.phase) * 8
      lift = Math.max(0, Math.cos(stride + leg.phase)) * 5
    } else if (!onGround) {
      swing = leg.x > 0 ? 8 : -8
      lift = 4
    }
    ctx.strokeStyle = leg.fill
    ctx.lineWidth = 9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(leg.x, -15)
    ctx.lineTo(leg.x + swing, -5 - lift)
    ctx.stroke()
    ellipse(ctx, leg.x + swing + 2, -4 - lift, 6.5, 4, CREAM)
  }
}

function drawTail(ctx: Ctx, wag: number): void {
  ctx.save()
  ctx.translate(-25, -28)
  ctx.rotate(wag)
  fluff(ctx, -4, -7, 8, 9, 4, FUR)
  fluff(ctx, -5, -14, 7, 8, 3.5, FUR_LIGHT)
  ctx.restore()
}

function drawHead(ctx: Ctx, dizzy: boolean, happy: boolean, speed: number): void {
  ctx.save()
  ctx.translate(17, -38)

  fluff(ctx, 0, 0, 17, 15, 5.5, FUR)
  fluff(ctx, -1, -11, 9, 6, 3.5, FUR_LIGHT)

  // Muzzle, nose and mouth
  ellipse(ctx, 11, 5, 9, 6.5, CREAM)
  ellipse(ctx, 18, 1.5, 3.4, 2.7, INK)
  if (happy || speed > 0.5) ellipse(ctx, 12, 11, 3, 4.5, '#ef7f86', -0.2)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(17, 4)
  ctx.quadraticCurveTo(14, 10, 8, 8)
  ctx.stroke()

  // Eye
  if (dizzy) {
    ctx.beginPath()
    ctx.moveTo(3, -6)
    ctx.lineTo(9, 0)
    ctx.moveTo(9, -6)
    ctx.lineTo(3, 0)
    ctx.stroke()
  } else if (happy) {
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(6, -1, 3.2, Math.PI, 0)
    ctx.stroke()
  } else {
    circle(ctx, 6, -3, 3.2, INK)
    circle(ctx, 7.1, -4.2, 1.1, '#fff')
  }

  // The near ear flaps back as she runs.
  ctx.translate(-7, -7)
  ctx.rotate(0.15 + speed * 0.5)
  fluff(ctx, -2, 9, 7, 12, 4, FUR_DARK)
  ctx.restore()
}

function drawStars(ctx: Ctx, x: number, y: number, time: number): void {
  for (let i = 0; i < 3; i++) {
    const angle = time * 9 + (i * Math.PI * 2) / 3
    star(ctx, x + Math.cos(angle) * 20, y + Math.sin(angle) * 6, 6)
  }
}

function star(ctx: Ctx, x: number, y: number, radius: number): void {
  ctx.fillStyle = '#ffd84a'
  ctx.strokeStyle = '#c98a12'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.45
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2
    ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r)
  }
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}
