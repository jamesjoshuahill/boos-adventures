import { expect, test } from 'vitest'
import { beach, levels, park } from '../src/game/level'
import { ANNIE_HEIGHT, ANNIE_WIDTH, BALL_RADIUS, groundY } from '../src/game/rules'

test('the park has six trees, three bushes and ten balls', () => {
  expect(park.trees).toHaveLength(6)
  expect(park.bushes).toHaveLength(3)
  expect(park.balls.filter((ball) => ball.floor === 0)).toHaveLength(7)
  expect(park.balls.filter((ball) => ball.floor > 0)).toHaveLength(3)
})

test('every ball is past the first tree and inside the park', () => {
  const first = Math.min(...park.trees.map((tree) => tree.x + tree.width))
  for (const ball of park.balls) {
    expect(ball.x - BALL_RADIUS).toBeGreaterThan(first)
    expect(ball.x + BALL_RADIUS).toBeLessThan(park.width)
  }
})

test('Annie fits between any bush and any tree', () => {
  for (const bush of park.bushes) {
    for (const tree of park.trees) {
      const gap = Math.max(bush.from - (tree.x + tree.width), tree.x - (bush.to + bush.width))
      expect(gap).toBeGreaterThan(ANNIE_WIDTH)
    }
  }
})

test.each(levels)('the ground of $name has several heights, and every step is an easy jump', ({ ground: stretches }) => {
  expect(stretches[0]!.from).toBe(0)
  expect(new Set(stretches.map(({ height }) => height)).size).toBeGreaterThan(3)
  stretches.slice(1).forEach((ground, index) => {
    const before = stretches[index]!
    expect(ground.from).toBeGreaterThan(before.from)
    expect(ground.height).not.toBe(before.height)
    expect(Math.abs(ground.height - before.height)).toBeLessThanOrEqual(100)
  })
})

test.each(levels)('everything in $name stays on one stretch of ground', (level) => {
  const stretches = [
    ...[...level.trees, ...level.rocks].map((block) => [block.x, block.x + block.width]),
    ...[...level.bushes, ...level.crabs].map((walker) => [
      walker.from - ANNIE_WIDTH,
      walker.to + walker.width + ANNIE_WIDTH,
    ]),
    ...level.balls.map((ball) => [ball.x - BALL_RADIUS, ball.x + BALL_RADIUS]),
  ]
  for (const [left, right] of stretches) {
    expect(level.ground.filter(({ from }) => from > left! && from < right!)).toEqual([])
    expect(groundY(level, left!)).toBe(groundY(level, right!))
  }
})

test('Annie fits between any rock and any step in the sand', () => {
  for (const { x, width } of beach.rocks) {
    for (const { from } of beach.ground.slice(1)) {
      expect(Math.max(from - (x + width), x - from)).toBeGreaterThan(ANNIE_WIDTH)
    }
  }
})

test('trees are well spaced out', () => {
  const trees = park.trees.toSorted((a, b) => a.x - b.x)
  trees.slice(1).forEach((tree, index) => {
    const before = trees[index]!
    expect(tree.x - (before.x + before.width)).toBeGreaterThan(500)
  })
})

test('there is a park and a beach to choose from', () => {
  expect(levels.map(({ name }) => name)).toEqual(['The Park', 'The Beach'])
})

test('the beach has three rocks and ten balls, all past the start', () => {
  expect(beach.rocks).toHaveLength(3)
  expect(beach.balls.filter((ball) => ball.floor === 0)).toHaveLength(7)
  expect(beach.balls.filter((ball) => ball.floor > 0)).toHaveLength(3)
  for (const ball of beach.balls) {
    expect(ball.x - BALL_RADIUS).toBeGreaterThan(beach.startX + ANNIE_WIDTH)
    expect(ball.x + BALL_RADIUS).toBeLessThan(beach.width)
  }
})

test('rocks stand clear of the balls on the sand and each other', () => {
  for (const rock of beach.rocks) {
    expect(rock.height).toBeGreaterThan(60)
    for (const ball of beach.balls.filter(({ floor }) => floor === 0)) {
      const gap = Math.max(rock.x - ball.x, ball.x - (rock.x + rock.width)) - BALL_RADIUS
      expect(gap).toBeGreaterThan(ANNIE_WIDTH)
    }
  }
})

test('every crab keeps clear of the rocks, the other crabs and the start, with room for Annie', () => {
  expect(beach.crabs).toHaveLength(6)
  const others = (crab: (typeof beach.crabs)[number]) => [
    { left: 0, right: beach.startX + ANNIE_WIDTH },
    ...beach.rocks.map((rock) => ({ left: rock.x, right: rock.x + rock.width })),
    ...beach.crabs
      .filter((other) => other !== crab)
      .map((other) => ({ left: other.from, right: other.to + other.width })),
  ]
  for (const crab of beach.crabs) {
    expect(crab.from).toBeLessThan(crab.to)
    expect(crab.height).toBeLessThan(ANNIE_HEIGHT)
    for (const { left, right } of others(crab)) {
      expect(Math.max(crab.from - right, left - (crab.to + crab.width))).toBeGreaterThan(ANNIE_WIDTH)
    }
  }
})
