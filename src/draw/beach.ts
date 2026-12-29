import type { Level, Rock } from '../game/level'
import { GROUND_Y, groundY, topOf, type BuriedCrab, type Crab } from '../game/rules'
import { drawSunAndClouds, repeat } from './park'
import { VIEW_HEIGHT, VIEW_WIDTH, circle, ellipse, type Ctx } from './shapes'

const HORIZON_Y = 300
const CRAB_RED = '#e8392f'
const CRAB_DARK = '#b3211f'
/** How much of the right-hand end of the beach is under shallow water. */
const SHALLOWS = 460

/** Sky, and the sea along the horizon. */
export function drawBeachBackground(ctx: Ctx, cameraX: number, time: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y)
  sky.addColorStop(0, '#7fcbf5')
  sky.addColorStop(1, '#e6f7fb')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, VIEW_WIDTH, HORIZON_Y)
  drawSunAndClouds(ctx, cameraX, time)

  const sea = ctx.createLinearGradient(0, HORIZON_Y, 0, GROUND_Y)
  sea.addColorStop(0, '#3f9fd0')
  sea.addColorStop(1, '#8fdde0')
  ctx.fillStyle = sea
  ctx.fillRect(0, HORIZON_Y, VIEW_WIDTH, VIEW_HEIGHT - HORIZON_Y)

  repeat(cameraX * 0.08 - time * 6, 700, (x) => drawBoat(ctx, x + 260, HORIZON_Y + 6))

  // Glints, closer together towards the horizon
  for (let row = 0; row < 5; row++) {
    const y = HORIZON_Y + 16 + row * row * 5 + row * 8
    const drift = Math.sin(time * 0.8 + row) * 10
    repeat(cameraX * (0.1 + row * 0.04) + row * 83 + drift, 150 + row * 25, (x) =>
      ellipse(ctx, x, y, 16 + row * 5, 1.3 + row * 0.4, '#ffffff80'),
    )
  }
}

function drawBoat(ctx: Ctx, x: number, y: number): void {
  ctx.fillStyle = '#fffdf6'
  ctx.beginPath()
  ctx.moveTo(x, y - 44)
  ctx.lineTo(x + 22, y - 9)
  ctx.lineTo(x, y - 9)
  ctx.fill()
  ctx.fillStyle = '#f0567a'
  ctx.beginPath()
  ctx.moveTo(x - 4, y - 38)
  ctx.lineTo(x - 4, y - 9)
  ctx.lineTo(x - 20, y - 9)
  ctx.fill()
  ctx.fillStyle = '#8b6242'
  ctx.beginPath()
  ctx.moveTo(x - 26, y - 6)
  ctx.lineTo(x + 28, y - 6)
  ctx.quadraticCurveTo(x + 20, y + 6, x + 12, y + 6)
  ctx.lineTo(x - 14, y + 6)
  ctx.fill()
}

export function drawSand(ctx: Ctx, level: Level): void {
  // Dunes against the sea, then the flat sand Boo runs on
  ctx.fillStyle = '#efd9a0'
  ctx.beginPath()
  for (let x = 100; x < level.width - SHALLOWS - 200; x += 360) {
    ctx.moveTo(x + 260, GROUND_Y + 6)
    ctx.ellipse(x, GROUND_Y + 6, 260, 26, 0, 0, Math.PI * 2)
  }
  ctx.fill()

  const sand = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_HEIGHT)
  sand.addColorStop(0, '#f6e3b0')
  sand.addColorStop(1, '#e3c485')
  ctx.fillStyle = sand
  ctx.fillRect(0, GROUND_Y, level.width, VIEW_HEIGHT - GROUND_Y)
  // Damp from the sea
  ctx.fillStyle = '#d9bd8566'
  ctx.fillRect(0, GROUND_Y, level.width, 7)

  for (let i = 0; i * 47 < level.width; i++) {
    // A fixed scatter that looks random.
    const x = i * 47 + 10 + ((i * 37) % 31)
    const y = GROUND_Y + 22 + ((i * 23) % 46)
    if (i % 5 === 1) drawShell(ctx, x, y, i % 2 === 0 ? '#f7b6c8' : '#fff3e2')
    else if (i % 11 === 4) drawStarfish(ctx, x, y, i)
    else ellipse(ctx, x, y, 5 + (i % 3) * 2, 1.5, '#cfae7099')
  }
}

function drawShell(ctx: Ctx, x: number, y: number, fill: string): void {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(x, y + 5)
  ctx.arc(x, y, 7, Math.PI, 0)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#c98f7d'
  ctx.lineWidth = 0.9
  ctx.beginPath()
  for (const side of [-4, 0, 4]) {
    ctx.moveTo(x, y + 4)
    ctx.lineTo(x + side, y - 5)
  }
  ctx.stroke()
}

function drawStarfish(ctx: Ctx, x: number, y: number, turn: number): void {
  ctx.strokeStyle = '#ee7d5a'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let arm = 0; arm < 5; arm++) {
    const angle = turn + (arm / 5) * Math.PI * 2
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(angle) * 8, y + Math.sin(angle) * 6)
  }
  ctx.stroke()
}

/** Fills its box, so what blocks Boo is what you see. */
export function drawRock(ctx: Ctx, level: Level, rock: Rock): void {
  const { x, width, height } = rock
  const top = topOf(level, rock)
  const base = groundY(level, x)

  ellipse(ctx, x + width / 2, base + 4, width * 0.56, 7, '#a98d5866')
  ctx.fillStyle = '#8791a0'
  ctx.beginPath()
  ctx.roundRect(x, top, width, height + 5, [24, 18, 8, 8])
  ctx.fill()
  // The side in the sun, then cracks and a dry top
  ctx.fillStyle = '#a3adb9'
  ctx.beginPath()
  ctx.roundRect(x + 5, top + 3, width * 0.62, height * 0.6, [20, 14, 26, 12])
  ctx.fill()
  ellipse(ctx, x + width * 0.42, top + 9, width * 0.3, 4, '#c3cbd3')
  ctx.strokeStyle = '#6c7685'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x + width * 0.72, top + 16)
  ctx.lineTo(x + width * 0.64, top + height * 0.45)
  ctx.lineTo(x + width * 0.74, top + height * 0.65)
  ctx.stroke()
  // Seaweed and barnacles
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, x + 10 + (i * (width - 20)) / 4, base - 1, 9, 6 + ((i * 3) % 5), '#4f9a6b')
  }
  for (const [across, up] of [[0.18, 0.35], [0.28, 0.28], [0.85, 0.42]] as const) {
    circle(ctx, x + width * across, base - height * up, 3, '#e9e4d8')
  }
}

interface Size {
  width: number
  height: number
}

/** A red crab, walking sideways to the left. What isn't above the sand yet is hidden. */
export function drawCrab(ctx: Ctx, level: Level, crab: Crab, size: Size, time: number): void {
  if (crab.height < 1) return
  const base = groundY(level, crab.x) + 3
  const middle = crab.x + size.width / 2

  ctx.save()
  ctx.beginPath()
  ctx.rect(crab.x - 30, base - size.height * 2, size.width + 60, size.height * 2)
  ctx.clip()
  // Drawn 64 wide and 44 high, with its feet at (0, 0).
  ctx.translate(middle, base + size.height - crab.height)
  ctx.scale(size.width / 64, size.height / 44)
  drawCrabBody(ctx, time + crab.number * 0.37)
  ctx.restore()

  // Sand pushed up while it is part of the way out
  if (crab.height < size.height - 1) {
    for (let i = 0; i < 7; i++) {
      const across = (i / 6 - 0.5) * size.width * 1.1
      ellipse(ctx, middle + across, base, 7, 3 + ((i * 5) % 4), '#e3c485')
    }
  }
}

function drawCrabBody(ctx: Ctx, time: number): void {
  const step = time * 16
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Three legs a side, stepping in turn
  ctx.strokeStyle = CRAB_DARK
  ctx.lineWidth = 3.5
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg++) {
      const phase = step + leg * 2.1 + (side > 0 ? 1 : 0)
      const foot = side * (18 + leg * 6) + Math.sin(phase) * 3
      const lift = Math.max(0, Math.cos(phase)) * 4
      ctx.beginPath()
      ctx.moveTo(side * (10 + leg * 3), -11)
      ctx.lineTo(side * (17 + leg * 5), -14 + leg * 2 - lift)
      ctx.lineTo(foot, -1 - lift)
      ctx.stroke()
    }
  }

  // Claws held up, snipping
  for (const side of [-1, 1]) {
    const sway = Math.sin(time * 6 + side) * 1.5
    ctx.strokeStyle = CRAB_DARK
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(side * 17, -17)
    ctx.quadraticCurveTo(side * 28, -18, side * 25, -28 + sway)
    ctx.stroke()
    const open = 0.3 + 0.25 * Math.sin(time * 9 + side)
    ctx.fillStyle = CRAB_RED
    ctx.beginPath()
    ctx.moveTo(side * 24, -34 + sway)
    ctx.arc(side * 24, -34 + sway, 8.5, -Math.PI / 2 + open, Math.PI * 1.5 - open)
    ctx.fill()
  }

  // Eyes on stalks, looking where it is going
  ctx.strokeStyle = CRAB_DARK
  ctx.lineWidth = 3
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(side * 6, -24)
    ctx.lineTo(side * 7, -34)
    ctx.stroke()
    circle(ctx, side * 7, -37, 5, '#fff')
    circle(ctx, side * 7 - 1.6, -36.6, 2.4, '#2a1512')
  }

  // Shell, with a shine, spots and a smile
  ellipse(ctx, 0, -17, 22, 13, CRAB_DARK)
  ellipse(ctx, 0, -18.5, 21, 11.5, CRAB_RED)
  ellipse(ctx, -7, -24, 8, 3, '#ff9a85', -0.2)
  for (const [x, y] of [[9, -24], [14, -20], [5, -27]] as const) circle(ctx, x, y, 1.5, CRAB_DARK)
  ctx.strokeStyle = '#6e1212'
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.arc(-1, -17, 5, 0.25, Math.PI - 0.25)
  ctx.stroke()
}

/** A crab that bumped into Boo: it digs itself in, throwing up sand. */
export function drawBuriedCrab(
  ctx: Ctx,
  level: Level,
  crab: BuriedCrab,
  size: Size,
  time: number,
): void {
  const since = Math.max(0, time - crab.buriedAt)
  const fade = 1 - since / 1.4
  if (fade <= 0) return
  const middle = crab.x + size.width / 2
  const base = groundY(level, crab.x)
  drawCrab(ctx, level, { ...crab, height: crab.height * Math.max(0, 1 - since / 0.45) }, size, time)

  ctx.save()
  ctx.globalAlpha = Math.min(1, fade * 2)
  ellipse(ctx, middle, base + 3, size.width * 0.5, 6, '#d6b26f')
  for (let i = 0; i < 16; i++) {
    const across = (i / 15) * 2 - 1
    const done = Math.min(1, since / (0.5 + ((i * 7) % 5) * 0.08))
    if (done === 1) continue
    const x = middle + across * (18 + 45 * done)
    const y = base - (25 + ((i * 23) % 35)) * 4 * done * (1 - done)
    circle(ctx, x, y, 2.5 + (i % 3), i % 2 === 0 ? '#e3c485' : '#cfa861')
  }
  ctx.restore()
}

/** Water over the sand at the sea's end of the beach. In front of Boo, so she paddles in it. */
export function drawShallows(ctx: Ctx, level: Level, time: number): void {
  const edge = level.width - SHALLOWS + Math.sin(time * 1.1) * 22
  ctx.fillStyle = '#4fb8d8a6'
  ctx.beginPath()
  ctx.moveTo(edge, GROUND_Y + 5)
  ctx.quadraticCurveTo(edge + 40, GROUND_Y - 5, edge + 110, GROUND_Y - 6)
  for (let x = edge + 110; x < level.width + 40; x += 40) {
    ctx.quadraticCurveTo(x + 20, GROUND_Y - 6 + Math.sin(time * 2 + x) * 4, x + 40, GROUND_Y - 6)
  }
  ctx.lineTo(level.width + 60, VIEW_HEIGHT)
  ctx.lineTo(edge + 70, VIEW_HEIGHT)
  ctx.quadraticCurveTo(edge + 10, GROUND_Y + 40, edge, GROUND_Y + 5)
  ctx.fill()
  ctx.strokeStyle = '#ffffffcc'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(edge + 110, GROUND_Y - 6)
  ctx.quadraticCurveTo(edge + 40, GROUND_Y - 5, edge, GROUND_Y + 5)
  ctx.quadraticCurveTo(edge + 10, GROUND_Y + 40, edge + 70, VIEW_HEIGHT)
  ctx.stroke()
}
