// The park. Positions are in pixels from its left edge; heights are above the ground.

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
  /** Height of what it bounces on: 0 for the ground. */
  floor: number
  /** How high it bounces above that. */
  bounce: number
}

export interface Level {
  width: number
  startX: number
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

const firstTree: Tree = { x: 520, width: 90, height: 80 }
const secondTree: Tree = { x: 1180, width: 100, height: 110 }
const leftOfPair: Tree = { x: 1760, width: 95, height: 100 }
const rightOfPair: Tree = { x: 1995, width: 95, height: 120 }
const tallestTree: Tree = { x: 2640, width: 100, height: 130 }
const lastTree: Tree = { x: 3260, width: 90, height: 90 }

export const park: Level = {
  width: 3840,
  startX: 120,
  trees: [firstTree, secondTree, leftOfPair, rightOfPair, tallestTree, lastTree],
  bushes: [
    { from: 740, to: 1010, width: 84, height: 52, period: 7.5 },
    { from: 2180, to: 2460, width: 88, height: 56, period: 8 },
    { from: 2850, to: 3100, width: 80, height: 54, period: 7 },
  ],
  balls: [
    onGround(675, 70),
    onGround(910, 110),
    onTopOf(secondTree, 50),
    onGround(1500, 90),
    onGround((leftOfPair.x + leftOfPair.width + rightOfPair.x) / 2, 60),
    onGround(2360, 120),
    onTopOf(tallestTree, 60),
    onGround(3010, 100),
    onTopOf(lastTree, 70),
    onGround(3600, 110),
  ],
}
