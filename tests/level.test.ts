import { expect, test } from 'vitest'
import { park } from '../src/game/level'
import { ANNIE_WIDTH, BALL_RADIUS, groundY } from '../src/game/rules'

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

test('the ground has several heights, and every step is an easy jump', () => {
  expect(park.ground[0]!.from).toBe(0)
  expect(new Set(park.ground.map(({ height }) => height)).size).toBeGreaterThan(3)
  park.ground.slice(1).forEach((ground, index) => {
    const before = park.ground[index]!
    expect(ground.from).toBeGreaterThan(before.from)
    expect(ground.height).not.toBe(before.height)
    expect(Math.abs(ground.height - before.height)).toBeLessThanOrEqual(100)
  })
})

test('trees, bushes and balls each stay on one stretch of ground', () => {
  const stretches = [
    ...park.trees.map((tree) => [tree.x, tree.x + tree.width]),
    ...park.bushes.map((bush) => [bush.from - ANNIE_WIDTH, bush.to + bush.width + ANNIE_WIDTH]),
    ...park.balls.map((ball) => [ball.x - BALL_RADIUS, ball.x + BALL_RADIUS]),
  ]
  for (const [left, right] of stretches) {
    expect(park.ground.filter(({ from }) => from > left! && from < right!)).toEqual([])
    expect(groundY(park, left!)).toBe(groundY(park, right!))
  }
})

test('trees are well spaced out', () => {
  const trees = park.trees.toSorted((a, b) => a.x - b.x)
  trees.slice(1).forEach((tree, index) => {
    const before = trees[index]!
    expect(tree.x - (before.x + before.width)).toBeGreaterThan(500)
  })
})
