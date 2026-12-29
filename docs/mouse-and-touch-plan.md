# Plan: mouse and touch controls

Status: built. Not yet tried on a real iPhone or iPad.

## Context

The game can only be played with a keyboard, so it doesn't work on an iPhone or iPad. The mouse should be the default on a laptop, touch should work on phones and tablets, and the keyboard should still work. Restarting, changing level, going back to the title and turning sound on or off should be buttons to tap or click.

## How it will play

| | Run | Jump |
| --- | --- | --- |
| **Mouse** | Annie runs towards the pointer, and stops when it is close to her | Click; hold for a higher jump |
| **Touch** | Left and right arrows, bottom left | Jump button, bottom right; hold for a higher jump |
| **Keyboard** | As now | As now |

- **Corner buttons** (top right of the picture): loudspeaker (crossed out when off), restart, and back to the title. The title screen shows only the loudspeaker, and the keyboard button on a laptop.
- **Keyboard button** (laptop only, beside the loudspeaker): shows or hides a small panel listing all the keyboard controls. The panel starts hidden, and works on the title screen and in a level. The game carries on behind it, and it stays open until the button is clicked again, so the keys can be read while playing. Both disappear when touch is used.
- **Finishing a level:** the panel gets real buttons: Next level (if there is one), Play again, Choose a level.
- **Choosing a level:** the title cards already respond to clicks, and will to taps.
- **Keyboard shortcuts:** R, Esc, M and the title keys keep working. They are listed in the keyboard panel and the README, and nowhere else in the game.
- **Instructions follow the device:** the sign by the start and the title's help line show mouse or touch wording, whichever was used last. They start as touch when the main pointer is a finger, otherwise mouse.
- **Phone held upright:** playable, with a hint to turn it sideways for a bigger picture.

## Changes

**First step: save this plan** as `docs/mouse-and-touch-plan.md`, before any code, and link to it from the end of `docs/plan.md` (the plan for the first versions, which stays as it is). Update its status once the work is built.

**`src/input/steer.ts` (new, no browser code)**
- `steer(pointerX, annieX)` returns left, right or neither, in view coordinates. The dead zone is about 40 each side: she takes about 20 to stop, so she won't jitter.

**`src/input/input.ts` (new)**: moves the held-key code out of `src/main.ts` and combines all three devices into the existing `Input` from `src/game/rules.ts`. The rules don't change.
- *Mouse:* pointer events on the window, so the bars beside the picture steer too. Over a button or outside the window, she stops. Only the main mouse button jumps.
- *Resting pointer:* when a level starts, or a movement key is pressed, the mouse stops steering until it moves more than 10 pixels. Otherwise a still pointer would fight the keyboard, or she would run off as soon as a card is clicked.
- *Touch:* pointer capture on one left/right pad, so a thumb can slide between arrows, plus the jump button. Running and jumping work together.
- *Letting go:* everything is released on `pointerup`, `pointercancel`, window blur and a new level.

**`index.html` and `src/style.css` (new)**
- Real `<button>`s with labels and inline SVG icons, over the canvas in a wrapper the size of the picture. At least 44 pixels each.
- The keyboard panel is HTML too, below the corner buttons. It lets clicks through, so it never blocks a jump. Its button has `aria-expanded`.
- Touch controls sit at the window's edges, clear of the notch (`viewport-fit=cover`, safe-area insets).
- No scrolling, zooming, text selection or long-press menu during play.
- Buttons on the finish panel ignore clicks for about half a second, so a last jump click can't hit one.

**`src/main.ts`**
- Connect the buttons to the existing `play()`, `toggleSound()` and `game = null`, and show the right ones for each screen.
- Drop focus after a pointer click, so Space jumps instead of pressing that button again. Buttons reached with Tab still respond to Space and Enter.
- Also call `wakeSound()` on `pointerup`: iOS doesn't allow sound from a touch that is only starting.

**Drawing and sound**
- `src/draw/scene.ts`: export the camera position calculation so steering can reuse it; pass mouse or touch through to the sign.
- `src/draw/park.ts` (`drawSign`) and `src/draw/title.ts`: wording for each device.
- `src/draw/counter.ts`: remove `drawComplete`, replaced by the HTML panel, which stays readable on a small phone.
- `src/sound/sound.ts`: `toggleSound()` returns whether sound is on, for the icon.

**Docs:** new controls table in `README.md`, without "needs a keyboard".

## Verification

1. **Unit tests** in `tests/steer.test.ts`: runs both ways, stops in the dead zone, and, with the real `step`, settles by a still pointer without going back and forth. Existing tests must still pass.
2. `npm test`, `npm run typecheck`, `npm run build`.
3. **Headless Chromium**, if the copy cached in the sandbox runs, with its scripts kept outside the repo. At laptop, iPhone (both ways up) and iPad sizes:
   - run, jump, and do both at once
   - use every button, and check the loudspeaker icon changes
   - show and hide the keyboard panel on the title screen and in a level, and check it is absent on touch
   - play with the keyboard while the mouse rests
   - look at screenshots for overlaps
4. **You, on a real iPhone or iPad:** Safari's sound, notch and thumb reach can't be checked here. Use the published site, or open port 5174 to your network in Ports on your tab. The iPhone's silent switch may also mute the game.

Nothing is committed until you approve it on the card.
