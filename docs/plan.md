# Plan: first playable version

Status: built, and changed after the first play. The beach, the level picker and sound came later: see [the end](#second-version-the-beach-and-sound). The numbers below are still to be tuned.

The Boo's Adventures is a 2D platform game for a desktop browser. You play Annie, nickname The Boo, a very fluffy brown dog who loves orange, bouncy balls. The first level is in a park: jump the trees and the moving bushes, and collect every ball.

## Choices

| Question | Choice | Why |
| --- | --- | --- |
| Game library | None: plain canvas | One level with simple box collisions doesn't need one. |
| Tools | TypeScript, Vite, Vitest, Node 24 | Vitest is the only addition to what was agreed; it runs the tests. |
| Art | Drawn in code, soft cartoon style | No outside assets. |
| Controls | Left/right arrows or A/D to run; Space, up arrow or W to jump; R to restart | Letting go of jump early gives a lower hop. |
| Touching a tree | Solid: it blocks Annie, but she can stand on top | Forgiving, and balls can bounce on treetops. |
| Touching a bush | From the side, Annie is bounced away and is dizzy for 0.4 seconds | No lives and no game over. |
| Landing on a bush | It is crushed into a pile of leaves, harmless until a restart | Asked for after the first play. |
| Finishing | Collecting the last ball completes the level | A counter shows how many are left. |
| Sound | None in this version | Keeps it small. |

## The level

The park is about six screens wide and scrolls with Annie. Sizes are in pixels, in a 960 by 540 view.

- **Ground:** seven stretches at different heights, up to 100 above the lowest. Steps between them block Annie until she jumps, and she can run off a step down.
- **Trees:** six, from 80 to 130 high, more than 500 apart.
- **Bushes:** three, about 52 to 56 high, each sliding over its own stretch of 250 to 300 and back in 7 to 8 seconds.
- **Balls:** ten. Seven bounce on the ground and three on treetops. All are past the first tree, so Annie has to jump to get any of them.
- **Jump:** Annie's feet rise about 218, well above the tallest tree at 130. She runs at 320 a second.
- **Room to land:** the stretch a bush covers always stops more than Annie's width short of a tree or a change in the ground, so she can't be trapped.

These numbers are starting points, to be tuned once the game has been played.

## Code layout

| Path | Contents |
| --- | --- |
| `src/game/level.ts` | The park: positions and sizes of trees, bushes and balls |
| `src/game/rules.ts` | Movement, jumping, collisions, bushes and collecting; no browser code |
| `src/draw/` | Drawing Annie, the park and the ball counter |
| `src/main.ts` | Keyboard, game loop and canvas size |
| `tests/` | Unit tests for the rules and the level |

The rules advance in fixed steps of 1/120 second, so the game plays the same at any screen refresh rate and the tests are repeatable.

## Project setup

- Vite's dev server on port 5174 with `strictPort`, listening on all interfaces so it can be reached from outside the container.
- npm scripts: `dev`, `build`, `typecheck` and `test`.
- A `.gitignore` for `node_modules` and `dist`, and a short README with the controls and how to run the game.

## Checks

Unit tests will cover:

- running, stopping at trees and at the edges of the park
- a jump clearing the tallest tree
- steps in the ground
- bushes staying within their stretch, bouncing Annie away, and being crushed
- balls bouncing, and being collected once
- the last ball completing the level
- every ball being reachable: a scripted player finishes the whole level using only the normal controls

Then the typecheck and the build.

The sandbox has no browser. Still pictures of the drawing code can be rendered outside a browser to catch obvious mistakes, but how the game looks and feels in motion needs the user to play it.

## Order of work

1. Project setup, rules, level and tests.
2. Drawing, keyboard and game loop.
3. Run the tests, typecheck and build, then start the dev server.
4. Propose the commit. The user plays at http://localhost:5174.
5. Merge into `main` only when the user has played it and asks for that.

## Second version: the beach and sound

- **Title screen:** any level can be chosen at any time. Esc comes back to it.
- **The beach:** about five screens wide, with three rocks, ten balls and the sea along the horizon. The sand has eight stretches at different heights, up to 90 above the lowest.
- **Dog treats:** a bowl of biscuits marks the end of both levels. It is only scenery: Annie runs past it.
- **Crabs:** six, 64 wide and 44 high. Each hides in the sand until Annie is within 420, climbs out in 0.7 seconds, then patrols its own stretch of 240 to 280 and back, like the bushes. No stretch reaches a rock. Touching one from the side knocks her back, dizzy; landing on top sends it back into the sand for good. They replaced waves, then crabs that moved like waves, after play.
- **Sound:** made in code with Web Audio, apart from the woof, which is a recording of Annie. A looping tune, a woof for each ball, a rustle for a crushed bush, and a boing for each bump into something solid. M turns it all off and on. Browsers keep it silent until the first key press or click.
- **Events:** the rules list what happened in each step (`ball`, `crush`, `bump`), and `src/main.ts` plays the sounds, so the rules still have no browser code.

| Path | Contents |
| --- | --- |
| `src/draw/beach.ts` | The sea, sand, rocks and crabs |
| `src/draw/treats.ts` | The bowl of dog treats |
| `src/draw/title.ts` | The title screen |
| `src/sound/music.ts` | The tune, and playing it |
| `src/sound/effects.ts` | The woof, rustle and boing |
| `src/sound/woof.wav` | Annie's bark, trimmed from a recording the user made |
| `src/sound/sound.ts` | Starting, muting and pausing the sound |

## Third version: mouse and touch

See [the plan for mouse and touch controls](mouse-and-touch-plan.md).
