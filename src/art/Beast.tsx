import { useEffect, useRef } from 'react'
import { bosses } from '../content/units'
import { poly, rect, stroke, glow } from './city'
const hues = [
  '#73cba4',
  '#fa6945',
  '#94add2',
  '#ffa633',
  '#61d035',
  '#d987ff',
  '#34cfce',
  '#94e983',
  '#ae77db',
  '#5597ff',
]
function ring(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, width: number) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
export function monster(c: CanvasRenderingContext2D, id: number, t: number, size = 1) {
  const boss = id >= 20,
    i = id % 10,
    elite = id >= 10 && !boss,
    col = boss ? bosses[id - 20].color : hues[i],
    shade = '#132038'
  c.save()
  c.scale(size, size)
  c.fillStyle = '#0713267d'
  c.beginPath()
  c.ellipse(0, 15, 21, 8, 0, 0, 7)
  c.fill()
  c.translate(0, i === 5 ? -9 + Math.cos(t * 4) * 4 : Math.sin(t * (boss ? 2 + i * 0.25 : 7)) * 2)
  // A cool rim light separates every silhouette from the damaged street behind it.
  c.beginPath()
  c.ellipse(0, -2, boss ? 22 : elite ? 18 : 16, boss ? 30 : 24, 0, 0, Math.PI * 2)
  c.strokeStyle = boss ? col + 'dd' : elite ? '#ffd36fbb' : '#c9f5ff8c'
  c.lineWidth = boss ? 2.8 : 2
  c.stroke()
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    const k = Math.sin(t * 10) * 3 * sign
    if (boss) {
      c.rotate(Math.sin(t * 3 + i) * 0.1)
      for (let j = 0; j < 2 + (i % 4); j++) {
        c.rotate(0.4)
        poly(c, shade, 5, -5, 11, -37 - i, 19, -28, 24, -9, 19, 0, 10, 4)
        poly(c, col, 8, -10, 11, -35, 15, -16, 23, -10, 16, -8)
      }
    }
    if (i === 5 || i === 9 || (boss && i % 2 === 0)) {
      const y = -26 + Math.sin(t * 8) * 7
      poly(c, shade, 6, -7, 35, y, 28, 2, 13, 11)
      poly(c, col, 12, -7, 33, y + 3, 26, -4, 21, -4, 27, y + 13, 19, -1)
    } else {
      poly(c, shade, 4, 6, 11, 3, 14, 18 + k, 5, 18 + k)
      poly(c, col, 6, 8, 10, 9, 12, 14 + k, 8, 14 + k)
      if ([3, 4, 6, 8].includes(i))
        for (let j = 0; j < 3; j++)
          stroke(c, shade, 3, 6, j * 4 - 7, 20 + j * 2, -10 + j * 7, 26, 2 + j * 6 + k)
      else {
        poly(c, shade, 9, -9, 20, -4 + k, 18, 13 + k, 13, 9, 7, 2)
        poly(c, col, 11, -7, 18, -3 + k, 15, 5 + k)
      }
    }
    if (elite || i === 1 || i === 8) {
      poly(c, shade, 2, -10, 19, -27, 17, -3, 12, 0)
      poly(c, elite ? '#ffc14b' : col, 8, -11, 17, -22, 14, -6)
    }
    c.restore()
  }
  poly(c, shade, -14, -10, -7, -17, 8, -17, 15, -7, 12, 10, 0, 16, -12, 9)
  poly(c, col, -11, -10, -6, -15, 5, -15, 12, -8, 9, 9, -1, 12, -10, 7)
  poly(c, '#07142a85', 6, -15, 12, -8, 9, 9, -1, 12, 1, 3)
  if (elite || boss) {
    stroke(c, '#f4e6bc99', 1.5, -10, -2, -4, -12, 5, -12, 11, -2)
    stroke(c, col + 'b8', 2, -8, 6, 0, 9, 8, 5)
  }
  if (i === 2 || i === 9 || i === 7 || elite || boss) {
    poly(c, '#253047', -16, -4, -9, -17, 0, -21, 11, -16, 17, -4, 7, 0, -8, 1)
    poly(c, col, -13, -6, -8, -15, 0, -19, 10, -14, 5, -8, -3, -10)
    rect(c, '#ffffde', -5, -14, 8, 2)
  }
  poly(c, '#120e23', -11, -4, 0, -1, 11, -4, 6, 6, 0, 9, -7, 6)
  for (const x of [-1, 1]) poly(c, boss ? col : '#ff493e', x * 10, -2, x * 2, 1, x * 3, 4, x * 7, 3)
  if (i === 7) {
    rect(c, '#fafefe', -5, -11, 10, 3)
    rect(c, '#fff', -1, -14, 3, 10)
  }
  if (i === 3 || i === 4 || boss) {
    glow(c, 0, 7, 11, col + 'ee')
    poly(c, '#ffffbb', 0, 2, 4, 7, 0, 11, -4, 7)
  }
  if (boss)
    for (let j = 0; j <= i; j++) {
      const a = t * 1.5 + (j / (i + 1)) * 6.28
      glow(c, Math.sin(a) * 32, Math.cos(a) * 26, 6, col + 'ff')
    }
  if (boss) {
    c.globalAlpha = 0.68
    ring(c, 0, -17, 26 + Math.sin(t * 2) * 2, col, 1.5)
    c.globalAlpha = 1
  }
  c.restore()
}
export function Beast({ id }: { id: number }) {
  const el = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = el.current!.getContext('2d')!
    c.resetTransform()
    c.clearRect(0, 0, 120, 100)
    c.translate(60, 58)
    monster(c, id, 1, id >= 20 ? 1.12 : 1.39)
  }, [id])
  return <canvas className="beast" ref={el} width="120" height="100" />
}
