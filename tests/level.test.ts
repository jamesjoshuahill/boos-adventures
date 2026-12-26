import { expect, test } from 'vitest'
import { park } from '../src/game/level'
import { ANNIE_WIDTH, BALL_RADIUS } from '../src/game/rules'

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

test('Annie fits between any two trees', () => {
  const trees = park.trees.toSorted((a, b) => a.x - b.x)
  trees.slice(1).forEach((tree, index) => {
    const before = trees[index]!
    expect(tree.x - (before.x + before.width)).toBeGreaterThan(ANNIE_WIDTH)
  })
})
