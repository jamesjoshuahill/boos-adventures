# The Boo's Adventures

A 2D platform game for a browser, on a laptop, phone or tablet. You are Annie, nickname The Boo, a very fluffy brown dog
who loves orange, bouncy balls. Collect every ball in each level:

- **The Park:** jump the trees, and crush the moving bushes by landing on them.
- **The Beach:** watch for red crabs coming out of the sand, jump them or land on them, and climb the rocks.

[Play it online](https://jamesjoshuahill.github.io/boos-adventures/).

## Controls

| | Mouse | Touch | Keyboard |
| --- | --- | --- | --- |
| Run | Point where Annie should go | Arrows, bottom left | Left and right arrows, or A and D |
| Jump | Click | Jump button, bottom right | Space, up arrow or W |
| Restart the level | Button, top right | Button, top right | R |
| Back to the title | Button, top right | Button, top right | Esc |
| Sound on or off | Loudspeaker, top right | Loudspeaker, top right | M |
| Choose a level | Click it | Tap it | Arrows and Enter, or its number |

Hold jump to go higher, or let go early for a lower hop. On a laptop, the keyboard button at the top
right shows or hides the keys.

## Running it

Needs Node 24.

```sh
npm install
npm run dev
```

Then open http://localhost:5174.

`npm test` runs the tests, `npm run typecheck` checks the types and `npm run build` makes a build in
`dist`.

Pushes to `main` publish the site to GitHub Pages if the typecheck, tests and build pass.
