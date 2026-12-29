# The Boo's Adventures

A 2D platform game for a desktop browser. You are Annie, nickname The Boo, a very fluffy brown dog
who loves orange, bouncy balls. Collect every ball in each level:

- **The Park:** jump the trees, and crush the moving bushes by landing on them.
- **The Beach:** watch for red crabs coming out of the sand, jump them or land on them, and climb the rocks.

[Play it online](https://jamesjoshuahill.github.io/boos-adventures/). It needs a keyboard.

## Controls

| Keys | |
| --- | --- |
| Left and right arrows, or A and D | Run |
| Space, up arrow or W | Jump; let go early for a lower hop |
| R | Restart the level |
| Esc | Choose a level |
| M | Sound on or off |

On the title screen, choose with the arrows and Enter, the level's number, or the mouse.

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
