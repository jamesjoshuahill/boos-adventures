// The rules of the game. No browser code, so they can be tested on their own.
// x grows to the right and y grows downwards, as on the canvas.

import type { Ball, Bush, Crab, Level, Rock, Tree } from './level'

export const STEP = 1 / 120
/** The lowest ground. */
export const GROUND_Y = 460

export const ANNIE_WIDTH = 64
export const ANNIE_HEIGHT = 52
export const BALL_RADIUS = 16

export const RUN_SPEED = 320
const RUN_ACCELERATION = 2600
const GRAVITY = 2000
/** Rises 934² / (2 × 2000) = 218. */
const JUMP_SPEED = 934
/** Rising speed left once jump is let go. */
const HOP_SPEED = 380
/** A jump pressed this long before landing still counts. */
const JUMP_MEMORY = 0.1

export const DIZZY_TIME = 0.4
const BOUNCE_AWAY_SPEED = 300
const BOUNCE_UP_SPEED = 420
/** The little hop off a bush she has crushed. */
const CRUSH_HOP_SPEED = 360
/** Her feet may be this far below the top of a bush and still land on it. */
const CRUSH_MARGIN = 10
const BALL_GRAVITY = 900
/** Running into something more slowly than this doesn't count as a bump, nor does pushing on it. */
const BUMP_SPEED = 100
/** A hidden crab comes out when Annie is this close to it. */
const CRAB_WAKE_DISTANCE = 420
/** Seconds to climb out of the sand. She can't be hurt until it is out. */
export const CRAB_CLIMB_TIME = 0.7
/** Seconds to dig itself back in. */
const CRAB_DIG_TIME = 0.4
/** The legs that stick out at each side don't touch her. */
const CRAB_EDGE = 6

export interface Input {
  left: boolean
  right: boolean
  /** Jump is being held down. */
  jump: boolean
  /** Jump went down since the last step. */
  jumpPressed: boolean
}

export interface Annie {
  /** Her middle. */
  x: number
  /** Her feet. */
  y: number
  vx: number
  vy: number
  /** Where she was one step ago, for smooth drawing. */
  previousX: number
  previousY: number
  facing: 1 | -1
  onGround: boolean
  /** Rising from a jump that letting go can still cut short. */
  jumping: boolean
  /** Seconds a recent press of jump still counts for. */
  jumpMemory: number
  /** Seconds of dizziness left. */
  dizzy: number
}

/** Something that makes a sound. */
export type GameEvent = 'ball' | 'crush' | 'bump'

export interface CrabState {
  /** When it started to come out of the sand, or null while it hides. */
  outAt: number | null
  /** When Annie landed on it and it dug itself back in for good, or null. */
  buriedAt: number | null
}

/** Where a crab is, for collisions and drawing. */
export interface CrabPose {
  /** Left edge. */
  x: number
  /** How much of it is above the sand, from 0 to 1. */
  out: number
  /** The way it is walking. */
  heading: 1 | -1
}

export interface Game {
  level: Level
  time: number
  annie: Annie
  /** One for each ball of the level. */
  collected: boolean[]
  /** One for each bush of the level: when Annie crushed it, or null while it is whole. */
  crushedAt: (number | null)[]
  /** One for each crab of the level. */
  crabs: CrabState[]
  /** What happened in the last step. */
  events: GameEvent[]
}

export interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

export function newGame(level: Level): Game {
  return {
    level,
    time: 0,
    annie: {
      x: level.startX,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      previousX: level.startX,
      previousY: GROUND_Y,
      facing: 1,
      onGround: true,
      jumping: false,
      jumpMemory: 0,
      dizzy: 0,
    },
    collected: level.balls.map(() => false),
    crushedAt: level.bushes.map(() => null),
    crabs: level.crabs.map(() => ({ outAt: null, buriedAt: null })),
    events: [],
  }
}

export function ballsLeft(game: Game): number {
  return game.collected.filter((collected) => !collected).length
}

export function isComplete(game: Game): boolean {
  return ballsLeft(game) === 0
}

/** The ground at a point along the level. */
export function groundY(level: Level, x: number): number {
  const ground = level.ground.findLast(({ from }) => from <= x)
  return GROUND_Y - (ground?.height ?? 0)
}

/** Everything that blocks Annie: the ground, and the trees and rocks on it. All of it reaches down for ever. */
export function solids(level: Level): Box[] {
  const ground = level.ground.map(({ from, height }, index) => ({
    left: from,
    right: level.ground[index + 1]?.from ?? level.width,
    top: GROUND_Y - height,
    bottom: Infinity,
  }))
  const standing = [...level.trees, ...level.rocks].map((block) => ({
    left: block.x,
    right: block.x + block.width,
    top: topOf(level, block),
    bottom: Infinity,
  }))
  return [...ground, ...standing]
}

export function topOf(level: Level, block: Tree | Rock): number {
  return groundY(level, block.x) - block.height
}

/** Left edge of a whole bush. It slows down as it turns round. */
export function bushX(bush: Bush, time: number): number {
  const along = (1 - Math.cos((2 * Math.PI * time) / bush.period)) / 2
  return bush.from + (bush.to - bush.from) * along
}

export function crabPose(crab: Crab, state: CrabState, time: number): CrabPose {
  const { outAt, buriedAt } = state
  if (outAt === null) return { x: crab.to, out: 0, heading: -1 }
  // Once it digs itself in, it stays where it was.
  const now = buriedAt === null ? time : Math.min(time, buriedAt)
  // Half a period on, bushX is at `to` and turning back.
  const walked = Math.max(0, now - outAt - CRAB_CLIMB_TIME) + crab.period / 2
  const climbed = Math.max(0, Math.min(1, (now - outAt) / CRAB_CLIMB_TIME))
  const dug = buriedAt === null ? 0 : Math.max(0, Math.min(1, (time - buriedAt) / CRAB_DIG_TIME))
  return {
    x: bushX(crab, walked),
    out: climbed * (1 - dug),
    heading: Math.sin((2 * Math.PI * walked) / crab.period) >= 0 ? 1 : -1,
  }
}

/** Middle of a ball. */
export function ballY(level: Level, ball: Ball, time: number): number {
  const period = 2 * Math.sqrt((2 * ball.bounce) / BALL_GRAVITY)
  // Starting each ball at a different point keeps them from bouncing in step.
  const phase = (time / period + ball.x * 0.0137) % 1
  return groundY(level, ball.x) - ball.floor - BALL_RADIUS - ball.bounce * 4 * phase * (1 - phase)
}

/** Advances the game by one STEP. */
export function step(game: Game, input: Input): void {
  const { annie, level } = game
  const finished = isComplete(game)

  game.time += STEP
  game.events = []
  annie.previousX = annie.x
  annie.previousY = annie.y
  annie.dizzy = Math.max(0, annie.dizzy - STEP)
  annie.jumpMemory = input.jumpPressed ? JUMP_MEMORY : Math.max(0, annie.jumpMemory - STEP)

  if (annie.dizzy === 0) {
    const direction = finished ? 0 : Number(input.right) - Number(input.left)
    run(annie, direction)
    if (!finished) jump(annie, input.jump)
  }
  const blocks = solids(level)
  const dizzy = annie.dizzy > 0
  const speed = moveAcross(annie, blocks, level.width)
  // Being knocked into something has already made its sound.
  if (speed > BUMP_SPEED && !dizzy) game.events.push('bump')
  moveUpOrDown(annie, blocks)

  if (finished) return
  meetBushes(game)
  meetCrabs(game)
  collectBalls(game)
}

function run(annie: Annie, direction: number): void {
  const wanted = direction * RUN_SPEED
  const change = RUN_ACCELERATION * STEP
  annie.vx += Math.max(-change, Math.min(change, wanted - annie.vx))
  if (direction !== 0) annie.facing = direction > 0 ? 1 : -1
}

function jump(annie: Annie, held: boolean): void {
  if (annie.onGround && annie.jumpMemory > 0) {
    annie.vy = -JUMP_SPEED
    annie.jumping = true
    annie.jumpMemory = 0
  }
  if (annie.jumping && !held) {
    annie.vy = Math.max(annie.vy, -HOP_SPEED)
    annie.jumping = false
  }
}

/** Returns how fast she was going when something stopped her, or 0. */
function moveAcross(annie: Annie, blocks: Box[], levelWidth: number): number {
  const speed = Math.abs(annie.vx)
  let stopped = false
  annie.x += annie.vx * STEP
  for (const box of blocks) {
    if (!overlap(annieBox(annie), box)) continue
    const fromLeft = annie.previousX < (box.left + box.right) / 2
    annie.x = fromLeft ? box.left - ANNIE_WIDTH / 2 : box.right + ANNIE_WIDTH / 2
    annie.vx = 0
    stopped = true
  }
  const inside = Math.max(ANNIE_WIDTH / 2, Math.min(levelWidth - ANNIE_WIDTH / 2, annie.x))
  if (inside !== annie.x) {
    annie.x = inside
    annie.vx = 0
    stopped = true
  }
  return stopped ? speed : 0
}

function moveUpOrDown(annie: Annie, blocks: Box[]): void {
  annie.y += annie.vy * STEP + (GRAVITY * STEP * STEP) / 2
  annie.vy += GRAVITY * STEP
  annie.onGround = false
  if (annie.vy >= 0) annie.jumping = false

  // Nothing hangs in the air, so she can only ever meet a block from above here.
  for (const box of blocks) {
    if (overlap(annieBox(annie), box)) land(annie, box.top)
  }
}

function land(annie: Annie, y: number): void {
  annie.y = y
  annie.vy = 0
  annie.onGround = true
  annie.jumping = false
}

/** Landing on a bush crushes it. Touching it any other way bounces her away. */
function meetBushes(game: Game): void {
  for (const [index, bush] of game.level.bushes.entries()) {
    if (game.crushedAt[index] !== null) continue
    const landed = meetWalker(game, bush, bushX(bush, game.time), 0)
    if (!landed) continue
    game.crushedAt[index] = game.time
    game.events.push('crush')
  }
}

/** Crabs are like bushes, but come out of the sand first. Landing on one sends it back in. */
function meetCrabs(game: Game): void {
  for (const [index, crab] of game.level.crabs.entries()) {
    const state = game.crabs[index]!
    if (state.buriedAt !== null) continue
    if (state.outAt === null) {
      const distance = Math.abs(game.annie.x - (crab.to + crab.width / 2))
      if (distance < CRAB_WAKE_DISTANCE) state.outAt = game.time
      continue
    }
    const { x, out } = crabPose(crab, state, game.time)
    if (out < 1 || !meetWalker(game, crab, x, CRAB_EDGE)) continue
    state.buriedAt = game.time
    game.events.push('bump')
  }
}

/**
 * Hops Annie off a bush or crab if she lands on it, and bounces her away if she touches it any other
 * way. `edge` is how much of each side is harmless. Returns whether she landed on it.
 */
function meetWalker(game: Game, walker: Bush | Crab, x: number, edge: number): boolean {
  const { annie, level } = game
  const bottom = groundY(level, walker.from)
  const box = {
    left: x + edge,
    right: x + walker.width - edge,
    top: bottom - walker.height,
    bottom,
  }
  if (!overlap(annieBox(annie), box)) return false
  if (annie.vy > 0 && annie.previousY <= box.top + CRUSH_MARGIN) {
    annie.vy = -CRUSH_HOP_SPEED
    return true
  }
  if (annie.dizzy === 0) bounceAway(game, x + walker.width / 2)
  return false
}

/** Knocks her away from a point, dizzy. */
function bounceAway(game: Game, from: number): void {
  const { annie } = game
  annie.vx = annie.x < from ? -BOUNCE_AWAY_SPEED : BOUNCE_AWAY_SPEED
  annie.vy = -BOUNCE_UP_SPEED
  annie.onGround = false
  annie.jumping = false
  annie.jumpMemory = 0
  annie.dizzy = DIZZY_TIME
  game.events.push('bump')
}

function collectBalls(game: Game): void {
  const box = annieBox(game.annie)
  game.level.balls.forEach((ball, index) => {
    if (game.collected[index]) return
    const y = ballY(game.level, ball, game.time)
    const dx = ball.x - Math.max(box.left, Math.min(box.right, ball.x))
    const dy = y - Math.max(box.top, Math.min(box.bottom, y))
    if (Math.hypot(dx, dy) < BALL_RADIUS) {
      game.collected[index] = true
      game.events.push('ball')
    }
  })
}

function annieBox(annie: Annie): Box {
  return {
    left: annie.x - ANNIE_WIDTH / 2,
    right: annie.x + ANNIE_WIDTH / 2,
    top: annie.y - ANNIE_HEIGHT,
    bottom: annie.y,
  }
}

function overlap(a: Box, b: Box): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}
