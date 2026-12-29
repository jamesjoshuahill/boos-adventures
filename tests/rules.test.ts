import { describe, expect, test } from 'vitest'
import { levels, park, type Level } from '../src/game/level'
import {
  ANNIE_WIDTH,
  BALL_RADIUS,
  CRAB_CLIMB_TIME,
  DIZZY_TIME,
  GROUND_Y,
  RUN_SPEED,
  STEP,
  ballY,
  ballsLeft,
  bushX,
  crabPose,
  groundY,
  isComplete,
  newGame,
  solids,
  step,
  type Game,
  type GameEvent,
  type Input,
} from '../src/game/rules'

const HALF = ANNIE_WIDTH / 2
/** Out of reach, so that the level isn't complete. */
const farBall = { x: 1000, floor: 1000, bounce: 50 }

function field(parts: Partial<Level> = {}): Level {
  return {
    name: 'Field',
    scene: 'park',
    width: 2000,
    startX: 500,
    ground: [{ from: 0, height: 0 }],
    trees: [],
    rocks: [],
    bushes: [],
    crabs: [],
    balls: [farBall],
    ...parts,
  }
}

function keys(held: Partial<Input> = {}): Input {
  return { left: false, right: false, jump: false, jumpPressed: false, ...held }
}

function play(game: Game, seconds: number, input: Input = keys(), each?: () => void): void {
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    step(game, i === 0 ? input : { ...input, jumpPressed: false })
    each?.()
  }
}

/** Highest Annie's feet get above the ground when jump is held for the given time. */
function jumpHeight(held: number): number {
  const game = newGame(field())
  let highest = GROUND_Y
  const watch = () => (highest = Math.min(highest, game.annie.y))
  play(game, held, keys({ jump: true, jumpPressed: true }), watch)
  play(game, 1, keys(), watch)
  return GROUND_Y - highest
}

describe('running', () => {
  test('goes both ways, and stops when the keys are let go', () => {
    const game = newGame(field())
    play(game, 1, keys({ right: true }))
    expect(game.annie.vx).toBe(RUN_SPEED)
    expect(game.annie.x).toBeGreaterThan(780)
    play(game, 0.5)
    expect(game.annie.vx).toBe(0)
    const { x } = game.annie
    play(game, 0.5, keys({ left: true }))
    expect(game.annie.x).toBeLessThan(x)
    expect(game.annie.facing).toBe(-1)
  })

  test('stops at a tree from either side', () => {
    const tree = { x: 700, width: 100, height: 80 }
    const fromLeft = newGame(field({ trees: [tree] }))
    play(fromLeft, 3, keys({ right: true }))
    expect(fromLeft.annie.x).toBe(700 - HALF)

    const fromRight = newGame(field({ trees: [tree], startX: 1100 }))
    play(fromRight, 3, keys({ left: true }))
    expect(fromRight.annie.x).toBe(800 + HALF)
  })

  test('stops at the edges of the park', () => {
    const game = newGame(field())
    play(game, 5, keys({ left: true }))
    expect(game.annie.x).toBe(HALF)
    play(game, 10, keys({ right: true }))
    expect(game.annie.x).toBe(2000 - HALF)
  })
})

describe('jumping', () => {
  test('rises about 218, well above the tallest tree', () => {
    expect(jumpHeight(1)).toBeCloseTo(218, 0)
    expect(jumpHeight(1)).toBeGreaterThan(Math.max(...park.trees.map((tree) => tree.height)) + 50)
  })

  test('is lower when jump is let go early', () => {
    expect(jumpHeight(0.05)).toBeLessThan(jumpHeight(1) / 2)
    expect(jumpHeight(0.05)).toBeGreaterThan(30)
  })

  test('happens once for each press', () => {
    const game = newGame(field())
    play(game, 1.2, keys({ jump: true, jumpPressed: true }))
    expect(game.annie.onGround).toBe(true)
    expect(game.annie.y).toBe(GROUND_Y)
  })

  test('cannot start in the air, but a press just before landing counts', () => {
    const game = newGame(field())
    play(game, 0.6, keys({ jump: true, jumpPressed: true }))
    play(game, 0.1, keys({ jump: true, jumpPressed: true }))
    expect(game.annie.vy).toBeGreaterThan(0)
    play(game, 0.18)
    play(game, 0.12, keys({ jump: true, jumpPressed: true }))
    expect(game.annie.vy).toBeLessThan(0)
  })

  test('clears the tallest tree, and can land on it', () => {
    const height = Math.max(...park.trees.map((tree) => tree.height))
    const tree = { x: 600, width: 100, height }

    const over = newGame(field({ trees: [tree] }))
    play(over, 1, keys({ right: true, jump: true, jumpPressed: true }))
    play(over, 1, keys({ right: true }))
    expect(over.annie.x).toBeGreaterThan(700 + HALF)

    const onto = newGame(field({ trees: [tree] }))
    play(onto, 0.45, keys({ right: true, jump: true, jumpPressed: true }))
    play(onto, 1, keys({ jump: true }))
    expect(onto.annie.onGround).toBe(true)
    expect(onto.annie.y).toBe(GROUND_Y - height)
  })
})

describe('ground at different heights', () => {
  const ground = [
    { from: 0, height: 0 },
    { from: 700, height: 60 },
    { from: 1100, height: 20 },
  ]

  test('blocks Annie at a step up, until she jumps it', () => {
    const game = newGame(field({ ground }))
    play(game, 2, keys({ right: true }))
    expect(game.annie.x).toBe(700 - HALF)
    play(game, 1, keys({ right: true, jump: true, jumpPressed: true }))
    expect(game.annie.x).toBeGreaterThan(700)
    expect(game.annie.y).toBe(GROUND_Y - 60)
  })

  test('lets her run off a step down', () => {
    const game = newGame(field({ ground, startX: 900 }))
    game.annie.y = GROUND_Y - 60
    play(game, 2, keys({ right: true }))
    expect(game.annie.x).toBeGreaterThan(1200)
    expect(game.annie.y).toBe(GROUND_Y - 20)
  })

  test('lifts what stands on it', () => {
    const tree = { x: 800, width: 100, height: 80 }
    const game = newGame(field({ ground, trees: [tree], startX: 850 }))
    game.annie.y = 100
    play(game, 1)
    expect(game.annie.y).toBe(GROUND_Y - 60 - 80)
  })
})

describe('bushes', () => {
  test('stay within their stretch and cover all of it', () => {
    for (const bush of park.bushes) {
      const xs = Array.from({ length: 2000 }, (_, i) => bushX(bush, i * 0.01))
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(bush.from)
      expect(Math.max(...xs)).toBeLessThanOrEqual(bush.to)
      expect(Math.min(...xs)).toBeCloseTo(bush.from, 0)
      expect(Math.max(...xs)).toBeCloseTo(bush.to, 0)
    }
  })

  const bush = { from: 700, to: 700, width: 80, height: 54, period: 7 }

  test.each([
    { side: 'left', startX: 600, input: keys({ right: true }), away: -1 },
    { side: 'right', startX: 880, input: keys({ left: true }), away: 1 },
  ])('bounce Annie away to the $side, dizzy for a moment', ({ startX, input, away }) => {
    const game = newGame(field({ bushes: [bush], startX }))
    for (let i = 0; i < 240 && game.annie.dizzy === 0; i++) step(game, input)
    expect(game.annie.dizzy).toBe(DIZZY_TIME)
    const { x } = game.annie

    // Still holding the key towards the bush, which does nothing while she is dizzy.
    play(game, DIZZY_TIME - STEP, input)
    expect(game.annie.dizzy).toBeGreaterThan(0)
    expect((game.annie.x - x) * away).toBeGreaterThan(80)

    play(game, 0.1, input)
    expect(game.annie.dizzy).toBe(0)
    // The keys work again: she is slowing down to turn back.
    expect(game.annie.vx * away).toBeLessThan(100)
  })

  test('are crushed when Annie lands on top, once, and are harmless after that', () => {
    const game = newGame(field({ bushes: [bush], startX: 740 }))
    game.annie.y = GROUND_Y - 200
    play(game, 0.5)
    const crushedAt = game.crushedAt[0]
    expect(crushedAt).toBeGreaterThan(0)
    expect(game.annie.dizzy).toBe(0)

    let dizzy = 0
    const watch = () => (dizzy = Math.max(dizzy, game.annie.dizzy))
    play(game, 1, keys(), watch)
    play(game, 1, keys({ right: true }), watch)
    play(game, 2, keys({ left: true }), watch)
    expect(dizzy).toBe(0)
    expect(game.crushedAt[0]).toBe(crushedAt)
  })

  test('are not crushed from the side', () => {
    const game = newGame(field({ bushes: [bush], startX: 600 }))
    play(game, 0.5, keys({ right: true }))
    expect(game.crushedAt).toEqual([null])
    expect(game.annie.dizzy).toBeGreaterThan(0)
  })

  test('do not push Annie through a tree', () => {
    const tree = { x: 560, width: 40, height: 100 }
    const game = newGame(field({ trees: [tree], bushes: [bush], startX: 640 }))
    play(game, 10, keys({ right: true }), () => {
      expect(game.annie.x).toBeGreaterThanOrEqual(600 + HALF)
    })
  })
})

describe('balls', () => {
  test('bounce between their floor and the top of their bounce', () => {
    for (const ball of park.balls) {
      const ys = Array.from({ length: 3000 }, (_, i) => ballY(park, ball, i * 0.002))
      const rest = groundY(park, ball.x) - ball.floor - BALL_RADIUS
      expect(Math.max(...ys)).toBeLessThanOrEqual(rest)
      expect(Math.max(...ys)).toBeCloseTo(rest, -1)
      expect(Math.min(...ys)).toBeCloseTo(rest - ball.bounce, 0)
    }
  })

  test('are collected once, and stay collected', () => {
    const game = newGame(field({ balls: [{ x: 700, floor: 0, bounce: 40 }, farBall] }))
    expect(ballsLeft(game)).toBe(2)
    play(game, 1.5, keys({ right: true }))
    expect(game.collected).toEqual([true, false])
    play(game, 1.5, keys({ left: true }))
    expect(ballsLeft(game)).toBe(1)
    expect(isComplete(game)).toBe(false)
  })

  test('complete the level when the last one is collected', () => {
    const game = newGame(field({ balls: [{ x: 700, floor: 0, bounce: 40 }] }))
    play(game, 1.5, keys({ right: true }))
    expect(isComplete(game)).toBe(true)
    expect(game.annie.vx).toBe(0)
  })
})

describe('crabs', () => {
  const crab = { from: 700, to: 950, width: 64, height: 44, period: 6 }
  const pose = (game: Game) => crabPose(game.level.crabs[0]!, game.crabs[0]!, game.time)

  test('hide until Annie comes near, then climb out and patrol back and forth', () => {
    const game = newGame(field({ crabs: [crab], startX: 200 }))
    play(game, 3)
    expect(pose(game).out).toBe(0)

    game.annie.x = 600
    play(game, CRAB_CLIMB_TIME / 2)
    expect(pose(game).x).toBe(crab.to)
    expect(pose(game).out).toBeCloseTo(0.5, 1)

    // Out of its way, to watch it go there and back.
    game.annie.x = 200
    const xs: number[] = []
    const headings = new Set<number>()
    play(game, 13, keys(), () => {
      xs.push(pose(game).x)
      headings.add(pose(game).heading)
    })
    expect(pose(game).out).toBe(1)
    expect(Math.min(...xs)).toBeCloseTo(crab.from, 0)
    expect(Math.max(...xs)).toBeCloseTo(crab.to, 0)
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(crab.from)
    expect(Math.max(...xs)).toBeLessThanOrEqual(crab.to)
    expect(headings).toEqual(new Set([1, -1]))
    // No jumps
    xs.slice(1).forEach((x, i) => expect(Math.abs(x - xs[i]!)).toBeLessThan(2))
  })

  test('cannot hurt Annie while they climb out', () => {
    const game = newGame(field({ crabs: [crab], startX: 980 }))
    play(game, CRAB_CLIMB_TIME - 0.05, keys(), () => expect(game.annie.dizzy).toBe(0))
  })

  test('bounce her away from the side, and keep walking', () => {
    const game = newGame(field({ crabs: [crab], startX: 600 }))
    for (let i = 0; i < 600 && game.annie.dizzy === 0; i++) step(game, keys({ right: true }))
    expect(game.annie.dizzy).toBe(DIZZY_TIME)
    expect(game.annie.vx).toBeLessThan(0)
    expect(game.events).toEqual(['bump'])
    expect(game.crabs[0]!.buriedAt).toBeNull()
  })

  test('dig themselves in for good when she lands on one', () => {
    const still = { ...crab, from: 950 }
    const game = newGame(field({ crabs: [still], startX: 800 }))
    play(game, 1)
    game.annie.x = 980
    game.annie.y = GROUND_Y - 200
    const events: GameEvent[] = []
    play(game, 3, keys(), () => {
      events.push(...game.events)
      expect(game.annie.dizzy).toBe(0)
    })
    expect(events).toEqual(['bump'])
    expect(pose(game).out).toBe(0)
    expect(game.annie.y).toBe(GROUND_Y)
  })
})

describe('events', () => {
  function eventsOf(game: Game, seconds: number, input: Input): GameEvent[] {
    const events: GameEvent[] = []
    play(game, seconds, input, () => events.push(...game.events))
    return events
  }

  test('one bump for running into a tree, however long the key is held', () => {
    const game = newGame(field({ trees: [{ x: 700, width: 100, height: 80 }] }))
    expect(eventsOf(game, 3, keys({ right: true }))).toEqual(['bump'])
  })

  test('one bump for a step up, and for the edge of the level', () => {
    const ground = [{ from: 0, height: 0 }, { from: 700, height: 60 }]
    expect(eventsOf(newGame(field({ ground })), 3, keys({ right: true }))).toEqual(['bump'])
    expect(eventsOf(newGame(field()), 3, keys({ left: true }))).toEqual(['bump'])
  })

  test('none for running, jumping and landing', () => {
    const input = keys({ right: true, jump: true, jumpPressed: true })
    expect(eventsOf(newGame(field()), 2, input)).toEqual([])
  })

  test('one for each ball', () => {
    const game = newGame(field({ balls: [{ x: 700, floor: 0, bounce: 40 }] }))
    expect(eventsOf(game, 3, keys({ right: true }))).toEqual(['ball'])
  })

  test('a crush, not a bump, for landing on a bush', () => {
    const bush = { from: 700, to: 700, width: 80, height: 54, period: 7 }
    const game = newGame(field({ bushes: [bush], startX: 740 }))
    game.annie.y = GROUND_Y - 200
    expect(eventsOf(game, 2, keys())).toEqual(['crush'])
  })
})

/** Heads for the first ball left, jumping whatever is in the way. */
function scriptedPlayer(game: Game, wasJumping: boolean): Input {
  const { annie, level, time } = game
  const ball = level.balls.find((_, index) => !game.collected[index])
  if (!ball) return keys()
  const distance = ball.x - annie.x
  const direction = Math.sign(distance)
  const front = annie.x + direction * HALF

  const isClose = (left: number, right: number, reach: number) => {
    const gap = direction > 0 ? left - front : front - right
    return gap > -HALF && gap < reach
  }
  const blockAhead = solids(level).some(
    (block) => annie.y > block.top && isClose(block.left, block.right, 60),
  )
  const bushAhead = level.bushes.some((bush, index) => {
    if (game.crushedAt[index] !== null) return false
    const left = bushX(bush, time)
    return isClose(left, left + bush.width, 90)
  })
  const crabAhead = level.crabs.some((crab, index) => {
    const { x, out } = crabPose(crab, game.crabs[index]!, time)
    return out > 0 && isClose(x, x + crab.width, 90)
  })
  const wantsJump = annie.onGround ? blockAhead || bushAhead || crabAhead : wasJumping
  return {
    left: distance < -4,
    right: distance > 4,
    jump: wantsJump,
    jumpPressed: wantsJump && !wasJumping,
  }
}

test.each(levels)('a scripted player finishes $name using only the controls', (level) => {
  const game = newGame(level)
  let input = keys()
  while (!isComplete(game) && game.time < 120) {
    // Letting go on landing means the next jump is a new press.
    input = scriptedPlayer(game, input.jump && !game.annie.onGround)
    step(game, input)
  }
  expect(ballsLeft(game)).toBe(0)
  expect(game.time).toBeLessThan(60)
})
