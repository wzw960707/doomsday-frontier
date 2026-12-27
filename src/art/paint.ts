// Common tools for the hand-drawn battlefield layers. Coordinates are in arena units.
export type Brush = CanvasRenderingContext2D
export type Pigment = string | CanvasGradient
export function surface(width: number, height: number, scale = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  const c = canvas.getContext('2d')!
  c.scale(scale, scale)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  return c
}
export function path(c: Brush, d: string, fill: Pigment | null, edge?: Pigment, w = 1) {
  const curve = new Path2D(d)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = w
    c.stroke(curve)
  }
  if (fill) {
    c.fillStyle = fill
    c.fill(curve)
  }
}
export function tint(c: Brush, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const paint = c.createLinearGradient(x, y, u, v)
  colors.forEach((value, i) => paint.addColorStop(i / (colors.length - 1), value))
  return paint
}
export function halves(c: Brush, paint: (sign: number) => void) {
  for (const direction of [-1, 1]) {
    c.save()
    c.scale(direction, 1)
    paint(direction)
    c.restore()
  }
}
