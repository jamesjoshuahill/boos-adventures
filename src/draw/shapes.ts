// Shapes shared by the drawings.

export type Ctx = CanvasRenderingContext2D

export const VIEW_WIDTH = 960
export const VIEW_HEIGHT = 540
export const FONT = "ui-rounded, 'Trebuchet MS', 'Nunito', sans-serif"

export function circle(ctx: Ctx, x: number, y: number, radius: number, fill: string): void {
  ellipse(ctx, x, y, radius, radius, fill)
}

export function ellipse(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  rotation = 0,
): void {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2)
  ctx.fill()
}

/** An oval with a scalloped edge: fur. `puff` is the size of each scallop. */
export function fluff(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  puff: number,
  fill: string,
): void {
  const count = Math.max(6, Math.round((Math.PI * (rx + ry)) / (puff * 1.25)))
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.ellipse(x, y, rx - puff * 0.5, ry - puff * 0.5, 0, 0, Math.PI * 2)
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const px = x + Math.cos(angle) * (rx - puff)
    const py = y + Math.sin(angle) * (ry - puff)
    ctx.moveTo(px + puff, py)
    ctx.arc(px, py, puff, 0, Math.PI * 2)
  }
  ctx.fill()
}

/** A leafy block that fills its box, so what blocks Annie is what you see. */
export function leaves(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  puff: number,
  fill: string,
): void {
  const columns = Math.max(2, Math.round(width / (puff * 1.3)))
  const rows = Math.max(2, Math.round(height / (puff * 1.3)))
  const spanX = width - puff * 2
  const spanY = height - puff * 2
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.rect(x + puff * 0.6, y + puff * 0.6, width - puff * 1.2, height - puff * 1.2)
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const onEdge = row === 0 || column === 0 || row === rows - 1 || column === columns - 1
      if (!onEdge) continue
      const px = x + puff + (spanX * column) / (columns - 1)
      const py = y + puff + (spanY * row) / (rows - 1)
      ctx.moveTo(px + puff, py)
      ctx.arc(px, py, puff, 0, Math.PI * 2)
    }
  }
  ctx.fill()
}
