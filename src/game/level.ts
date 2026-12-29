// The levels. Positions are in pixels from the left edge. Trees, rocks, bushes and balls stand on
// whatever ground is under them, and their heights are above that ground.

/** A stretch of level ground, reaching to where the next one starts. */
export interface Ground {
  from: number
  /** Above the lowest ground. */
  height: number
}

export interface Tree {
  /** Left edge. */
  x: number
  width: number
  height: number
}

export interface Rock {
  /** Left edge. */
  x: number
  width: number
  height: number
}

export interface Bush {
  /** The left edge slides from `from` to `to` and back. */
  from: number
  to: number
  width: number
  height: number
  /** Seconds to go there and back. */
  period: number
}

/**
 * A crab hides in the sand at `to` until Annie comes near, then walks to `from` and back, as a bush
 * does.
 */
export type Crab = Bush

export interface Ball {
  /** Centre. */
  x: number
  /** Height of what it bounces on: 0 for the ground, or the height of a tree or rock. */
  floor: number
  /** How high it bounces above that. */
  bounce: number
}

export interface Level {
  name: string
  scene: 'park' | 'beach'
  width: number
  startX: number
  /** From left to right, the first starting at 0. */
  ground: Ground[]
  trees: Tree[]
  rocks: Rock[]
  bushes: Bush[]
  crabs: Crab[]
  balls: Ball[]
}

const onTopOf = (block: Tree | Rock, bounce: number): Ball => ({
  x: block.x + block.width / 2,
  floor: block.height,
  bounce,
})

const onGround = (x: number, bounce: number): Ball => ({ x, floor: 0, bounce })

const firstTree: Tree = { x: 560, width: 90, height: 80 }
const secondTree: Tree = { x: 1640, width: 100, height: 110 }
const hilltopTree: Tree = { x: 2340, width: 95, height: 80 }
const tallestTree: Tree = { x: 3290, width: 100, height: 130 }
const fifthTree: Tree = { x: 4430, width: 95, height: 100 }
const lastTree: Tree = { x: 5100, width: 90, height: 90 }

export const park: Level = {
  name: 'The Park',
  scene: 'park',
  width: 5600,
  startX: 120,
  ground: [
    { from: 0, height: 0 },
    { from: 1000, height: 60 },
    { from: 1950, height: 100 },
    { from: 2650, height: 40 },
    { from: 3500, height: 100 },
    { from: 4250, height: 0 },
    { from: 4900, height: 70 },
  ],
  trees: [firstTree, secondTree, hilltopTree, tallestTree, fifthTree, lastTree],
  rocks: [],
  bushes: [
    { from: 1110, to: 1380, width: 84, height: 52, period: 7.5 },
    { from: 2760, to: 3040, width: 88, height: 56, period: 8 },
    { from: 3760, to: 4010, width: 80, height: 54, period: 7 },
  ],
  crabs: [],
  balls: [
    onGround(800, 70),
    onGround(1290, 110),
    onTopOf(secondTree, 50),
    onGround(2130, 90),
    onGround(2920, 120),
    onTopOf(tallestTree, 60),
    onGround(3890, 100),
    onGround(4700, 60),
    onTopOf(lastTree, 70),
    onGround(5420, 110),
  ],
}

const firstRock: Rock = { x: 1560, width: 110, height: 70 }
const tallestRock: Rock = { x: 2720, width: 120, height: 100 }
const lastRock: Rock = { x: 3860, width: 110, height: 85 }

export const beach: Level = {
  name: 'The Beach',
  scene: 'beach',
  width: 4800,
  startX: 120,
  ground: [
    { from: 0, height: 0 },
    { from: 700, height: 40 },
    { from: 1400, height: 90 },
    { from: 2200, height: 30 },
    { from: 2910, height: 80 },
    { from: 3352, height: 20 },
    { from: 4045, height: 70 },
    { from: 4560, height: 30 },
  ],
  trees: [],
  rocks: [firstRock, tallestRock, lastRock],
  bushes: [],
  crabs: [
    { from: 940, to: 1200, width: 64, height: 44, period: 6.5 },
    { from: 1800, to: 2060, width: 64, height: 44, period: 7 },
    { from: 2280, to: 2560, width: 64, height: 44, period: 6 },
    { from: 2980, to: 3220, width: 64, height: 44, period: 6.5 },
    { from: 3420, to: 3690, width: 64, height: 44, period: 6 },
    { from: 4120, to: 4380, width: 64, height: 44, period: 7 },
  ],
  balls: [
    onGround(850, 70),
    onGround(1220, 110),
    onTopOf(firstRock, 60),
    onGround(2010, 90),
    onGround(2400, 120),
    onTopOf(tallestRock, 50),
    onGround(3180, 100),
    onGround(3520, 70),
    onTopOf(lastRock, 70),
    onGround(4450, 110),
  ],
}

export const levels = [park, beach]
