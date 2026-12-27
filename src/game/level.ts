// The park. Positions are in pixels from its left edge. Trees, bushes and balls stand on whatever
// ground is under them, and their heights are above that ground.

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

export interface Bush {
  /** The left edge slides from `from` to `to` and back. */
  from: number
  to: number
  width: number
  height: number
  /** Seconds to go there and back. */
  period: number
}

export interface Ball {
  /** Centre. */
  x: number
  /** Height of what it bounces on: 0 for the ground, or the height of a tree. */
  floor: number
  /** How high it bounces above that. */
  bounce: number
}

export interface Level {
  width: number
  startX: number
  /** From left to right, the first starting at 0. */
  ground: Ground[]
  trees: Tree[]
  bushes: Bush[]
  balls: Ball[]
}

const onTopOf = (tree: Tree, bounce: number): Ball => ({
  x: tree.x + tree.width / 2,
  floor: tree.height,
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
  bushes: [
    { from: 1110, to: 1380, width: 84, height: 52, period: 7.5 },
    { from: 2760, to: 3040, width: 88, height: 56, period: 8 },
    { from: 3760, to: 4010, width: 80, height: 54, period: 7 },
  ],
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
