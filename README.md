# The Boo's Adventures

A 2D platform game for a desktop browser. You are Annie, nickname The Boo, a very fluffy brown dog
who loves orange, bouncy balls. Jump the trees, crush the moving bushes by landing on
them, and collect every ball in the park.

[Play it online](https://jamesjoshuahill.github.io/boos-adventures/). It needs a keyboard.

## Controls

| Keys | |
| --- | --- |
| Left and right arrows, or A and D | Run |
| Space, up arrow or W | Jump; let go early for a lower hop |
| R | Restart |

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
