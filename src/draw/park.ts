import type { Ball, Bush, Level, Tree } from '../game/level'
import { BALL_RADIUS, GROUND_Y, ballY, bushX } from '../game/rules'
import { FONT, VIEW_HEIGHT, VIEW_WIDTH, circle, ellipse, fluff, leaves, type Ctx } from './shapes'

/** Sky, clouds and hills: further away, so they scroll more slowly than the park. */
export function drawBackground(ctx: Ctx, cameraX: number, time: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y)
  sky.addColorStop(0, '#8fd0f2')
  sky.addColorStop(1, '#eaf7ee')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)

  circle(ctx, 800, 90, 58, '#fff3bf66')
  circle(ctx, 800, 90, 42, '#ffe27a')

  repeat(cameraX * 0.12 - time * 5, 420, (x, index) => {
    const y = 80 + (Math.abs(index) % 3) * 38
    ellipse(ctx, x, y, 48, 17, '#ffffffd9')
    ellipse(ctx, x - 18, y - 12, 24, 19, '#ffffffd9')
    ellipse(ctx, x + 14, y - 16, 28, 23, '#ffffffd9')
  })

  repeat(cameraX * 0.2, 520, (x) => ellipse(ctx, x, GROUND_Y + 40, 360, 190, '#c4e5c5'))
  repeat(cameraX * 0.35, 390, (x) => ellipse(ctx, x, GROUND_Y + 50, 270, 130, '#aad9a6'))
}

export function drawGround(ctx: Ctx, level: Level): void {
  ctx.fillStyle = '#7cc466'
  ctx.fillRect(0, GROUND_Y, level.width, VIEW_HEIGHT - GROUND_Y)
  ctx.fillStyle = '#93d477'
  ctx.fillRect(0, GROUND_Y, level.width, 9)
  ctx.fillStyle = '#ecd9ae'
  ctx.fillRect(0, GROUND_Y + 34, level.width, 26)

  const petals = ['#ffffff', '#f7b6d2', '#c9b6f7']
  for (let i = 0; i * 61 < level.width; i++) {
    // A fixed scatter that looks random.
    const x = i * 61 + ((i * 37) % 29)
    const y = GROUND_Y + (i % 2 === 0 ? 21 : 69) + ((i * 13) % 5)
    for (let petal = 0; petal < 5; petal++) {
      const angle = (petal / 5) * Math.PI * 2
      circle(ctx, x + Math.cos(angle) * 3, y + Math.sin(angle) * 3, 2.2, petals[i % 3]!)
    }
    circle(ctx, x, y, 1.9, '#ffcf4a')
  }
}

/** A sign by the start with the controls on it. */
export function drawSign(ctx: Ctx, x: number): void {
  ctx.fillStyle = '#a87b4f'
  ctx.fillRect(x - 78, GROUND_Y - 100, 9, 102)
  ctx.fillRect(x + 69, GROUND_Y - 100, 9, 102)
  ctx.fillStyle = '#d9ae78'
  ctx.beginPath()
  ctx.roundRect(x - 100, GROUND_Y - 160, 200, 80, 10)
  ctx.fill()
  ctx.fillStyle = '#4a2f1b'
  ctx.font = `bold 17px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('← →  or  A D  to run', x, GROUND_Y - 134)
  ctx.fillText('Space to jump', x, GROUND_Y - 106)
}

export function drawTree(ctx: Ctx, tree: Tree): void {
  const { x, width, height } = tree
  const middle = x + width / 2
  const top = GROUND_Y - height
  const canopy = height * 0.72

  ellipse(ctx, middle, GROUND_Y + 4, width * 0.45, 6, '#4f9a4766')
  ctx.fillStyle = '#8b6242'
  ctx.beginPath()
  ctx.moveTo(middle - 11, GROUND_Y - height * 0.5)
  ctx.lineTo(middle + 11, GROUND_Y - height * 0.5)
  ctx.quadraticCurveTo(middle + 10, GROUND_Y - 6, middle + 19, GROUND_Y + 4)
  ctx.lineTo(middle - 19, GROUND_Y + 4)
  ctx.quadraticCurveTo(middle - 10, GROUND_Y - 6, middle - 11, GROUND_Y - height * 0.5)
  ctx.fill()

  leaves(ctx, x, top, width, canopy, 14, '#3f8f4f')
  leaves(ctx, x + 6, top + 3, width - 18, canopy - 16, 12, '#54a75c')
  fluff(ctx, middle - width * 0.14, top + canopy * 0.33, width * 0.24, canopy * 0.18, 6, '#6fbd6b')
}

/** Bushes have eyes, to tell them apart from the trees: these ones move. */
export function drawBush(ctx: Ctx, bush: Bush, time: number): void {
  const x = bushX(bush, time)
  const { width, height } = bush
  const middle = x + width / 2
  const heading = Math.sin((2 * Math.PI * time) / bush.period) >= 0 ? 1 : -1
  const top = GROUND_Y - height

  ellipse(ctx, middle, GROUND_Y + 3, width * 0.5, 6, '#4f9a4766')
  for (const side of [-1, 1]) {
    const lift = Math.max(0, Math.sin(x * 0.18 + (side > 0 ? Math.PI : 0))) * 4
    ellipse(ctx, middle + side * 17 + heading * 3, GROUND_Y - 2 - lift, 10, 5, '#7a5233')
  }
  leaves(ctx, x, top, width, height - 4, 13, '#1f7a68')
  leaves(ctx, x + 6, top + 3, width - 18, height - 20, 10, '#2f9880')

  for (const side of [-1, 1]) {
    const eyeX = middle + side * 11 + heading * 5
    circle(ctx, eyeX, top + 23, 7.5, '#fff')
    circle(ctx, eyeX + heading * 2.5, top + 24, 3.6, '#22342f')
  }
  circle(ctx, x + 15, top + 36, 3.2, '#f0567a')
  circle(ctx, x + width - 14, top + 34, 3.2, '#f0567a')
}

export function drawBall(ctx: Ctx, ball: Ball, time: number): void {
  const y = ballY(ball, time)
  const floor = GROUND_Y - ball.floor
  const height = floor - BALL_RADIUS - y
  const shadow = 1 - Math.min(0.6, height / 200)
  ellipse(ctx, ball.x, floor + 3, 14 * shadow, 4 * shadow, '#2d5f2c55')

  // Squashes a little as it touches the floor.
  const squash = Math.max(0, 1 - height / 8) * 0.16
  ctx.save()
  ctx.translate(ball.x, y + BALL_RADIUS * squash)
  ctx.scale(1 + squash, 1 - squash)
  drawBallAt(ctx, 0, 0, BALL_RADIUS, time * 2)
  ctx.restore()
}

export function drawBallAt(ctx: Ctx, x: number, y: number, radius: number, turn: number): void {
  circle(ctx, x, y, radius, '#d9650b')
  circle(ctx, x, y, radius * 0.9, '#ff8c1f')
  ctx.strokeStyle = '#d9650b'
  ctx.lineWidth = radius * 0.12
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.beginPath()
  ctx.ellipse(0, 0, radius * 0.4, radius * 0.9, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
  ellipse(ctx, x - radius * 0.35, y - radius * 0.42, radius * 0.27, radius * 0.18, '#ffd9a8', -0.6)
}

/** Calls `draw` for each copy, `gap` apart, of something that fills the width of the view. */
function repeat(offset: number, gap: number, draw: (x: number, index: number) => void): void {
  const first = Math.floor(offset / gap) - 1
  const last = Math.ceil((offset + VIEW_WIDTH) / gap) + 1
  for (let index = first; index <= last; index++) draw(index * gap - offset, index)
}
