import type { Level, Rock } from '../game/level'
import { GROUND_Y, groundY, topOf, type BrokenWave, type Wave } from '../game/rules'
import { drawSunAndClouds, repeat } from './park'
import { VIEW_HEIGHT, VIEW_WIDTH, circle, ellipse, type Ctx } from './shapes'

const HORIZON_Y = 300
const FOAM = '#ffffff'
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
  // Wet from the waves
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

/** A curling wave, leaning the way it rolls: to the left. */
export function drawWave(ctx: Ctx, level: Level, wave: Wave, width: number, time: number): void {
  const { x, height } = wave
  if (height < 1) return
  const base = groundY(level, x) + 3
  const top = base - height - 3

  const water = ctx.createLinearGradient(0, top, 0, base)
  water.addColorStop(0, '#6fd3e2')
  water.addColorStop(1, '#2f8fc4')
  ctx.fillStyle = water
  ctx.beginPath()
  ctx.moveTo(x - 6, base)
  ctx.quadraticCurveTo(x + width * 0.3, base - height * 0.25, x + width * 0.12, base - height * 0.62)
  ctx.quadraticCurveTo(x + width * 0.2, top, x + width * 0.5, top)
  ctx.bezierCurveTo(x + width * 0.85, top, x + width * 0.9, base, x + width + 26, base)
  ctx.fill()

  ctx.strokeStyle = '#c9f2f5'
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x + width * 0.45, top + height * 0.3)
  ctx.quadraticCurveTo(x + width * 0.75, top + height * 0.4, x + width * 0.85, base - 7)
  ctx.stroke()

  // Foam along the crest and where it meets the sand
  const size = height / 44
  for (let i = 0; i < 5; i++) {
    const wobble = Math.sin(time * 7 + i * 1.7) * 1.2
    const across = 0.1 + i * 0.12
    const y = top + (i === 0 ? 0.32 : i === 1 ? 0.16 : 0.09) * height + wobble
    circle(ctx, x + width * across, y, (7.5 - i * 0.7) * size, FOAM)
  }
  for (let i = 0; i < 6; i++) {
    const wobble = Math.sin(time * 9 + i * 2.1) * 1.5
    circle(ctx, x - 6 + (i * (width + 20)) / 5, base - 1 + wobble * 0.4, (5 + wobble) * size, FOAM)
  }
}

/** A wave that broke over Boo: drops fly up, and foam spreads out and sinks into the sand. */
export function drawBrokenWave(
  ctx: Ctx,
  level: Level,
  wave: BrokenWave,
  width: number,
  time: number,
): void {
  const since = Math.max(0, time - wave.brokenAt)
  const fade = 1 - since / 1.4
  if (fade <= 0) return
  const middle = wave.x + width / 2
  const base = groundY(level, wave.x)
  const spread = Math.min(1, since / 0.5)

  ctx.save()
  ctx.globalAlpha = Math.min(1, fade * 1.6)
  ellipse(ctx, middle, base + 3, width * (0.6 + spread * 0.7), 6, '#8fdde0')
  for (let i = 0; i < 9; i++) {
    const across = (i / 8) * 2 - 1
    const x = middle + across * width * (0.5 + spread * 0.7)
    circle(ctx, x, base - 1, (5 + ((i * 5) % 4)) * (0.5 + fade * 0.5), FOAM)
  }
  for (let i = 0; i < 14; i++) {
    const across = (i / 13) * 2 - 1
    const done = Math.min(1, since / (0.55 + ((i * 7) % 5) * 0.08))
    if (done === 1) continue
    const x = middle + across * (20 + 75 * done)
    const y = base - wave.height * (1 - done) - (45 + ((i * 23) % 50)) * 4 * done * (1 - done)
    circle(ctx, x, y, 3 + (i % 3), i % 2 === 0 ? FOAM : '#6fd3e2')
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
