import { expect, test } from 'vitest'
import type { Level } from '../src/game/level'
import { STEP, newGame, step } from '../src/game/rules'
import { steer } from '../src/input/steer'

test('Annie runs towards the pointer, and stops when it is close', () => {
  expect(steer(700, 480)).toEqual({ left: false, right: true })
  expect(steer(200, 480)).toEqual({ left: true, right: false })
  for (const pointer of [450, 480, 510]) {
    expect(steer(pointer, 480)).toEqual({ left: false, right: false })
  }
})

test.each([200, 800])('she settles by a still pointer at %i without going back and forth', (pointer) => {
  const field: Level = {
    name: 'Field',
    scene: 'park',
    width: 960,
    startX: 500,
    ground: [{ from: 0, height: 0 }],
    trees: [],
    rocks: [],
    bushes: [],
    crabs: [],
    balls: [{ x: 900, floor: 1000, bounce: 50 }],
  }
  const game = newGame(field)
  const towards = Math.sign(pointer - field.startX)
  for (let time = 0; time < 3; time += STEP) {
    step(game, { ...steer(pointer, game.annie.x), jump: false, jumpPressed: false })
    expect(game.annie.vx * towards).toBeGreaterThanOrEqual(0)
  }
  expect(game.annie.vx).toBe(0)
  expect(Math.abs(game.annie.x - pointer)).toBeLessThan(40)
})
