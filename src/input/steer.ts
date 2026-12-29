// Running towards the mouse. No browser code, so it can be tested on its own.

/** Annie stops when the pointer is this close to her middle. She needs about 20 to come to a stop. */
const CLOSE = 40

/** Which way Annie runs to reach the pointer. Both are across the view. */
export function steer(pointerX: number, annieX: number): { left: boolean; right: boolean } {
  return { left: pointerX < annieX - CLOSE, right: pointerX > annieX + CLOSE }
}
