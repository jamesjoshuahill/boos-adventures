import { expect, test } from 'vitest'
import { barkSamples } from '../src/sound/bark'

test.each([44100, 48000])('a bark at %i samples a second is loud, short and clean', (rate) => {
  const bark = barkSamples(rate, 1)
  expect(bark.length / rate).toBeCloseTo(0.31, 2)
  expect(bark.every(Number.isFinite)).toBe(true)
  const loudest = Math.max(...bark.map(Math.abs))
  expect(loudest).toBeGreaterThan(0.9)
  expect(loudest).toBeLessThan(1)
  // No click at either end
  expect(Math.abs(bark[0]!)).toBeLessThan(0.2)
  expect(bark.at(-1)).toBeCloseTo(0, 5)
})
