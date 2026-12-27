import { glow, stroke } from './city'
import { type Brush, type Pigment, path, surface, tint } from './paint'

// Summons are rasterized from a large working canvas and then reduced into the
// arena.  The extra resolution keeps the thin machined edges and light cores
// clean when the battlefield is rendered on a high-density display.
const frames = 10
const cache = new Map<number, HTMLCanvasElement>()
const ink = '#050b16'

function ellipse(
  c: Brush,
  fill: Pigment,
  x: number,
  y: number,
  rx: number,
  ry: number,
  edge?: Pigment,
  width = 1.5,
) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
  c.fillStyle = fill
  c.fill()
}

function machinePaint(c: Brush, id: number, phase: number) {
  const accent = id === 23 ? '#ff5c38' : id === 22 ? '#ffcf68' : '#5defff'
  const alloy = tint(c, -38, -42, 38, 48, '#f6ffff', '#8ca6b7', '#354d61', '#101c2c', '#5f7890')
  const dark = tint(c, -45, -12, 42, 26, '#263c52', '#081321', '#17283b', '#050c18')
  const hot = tint(c, 0, -16, 0, 17, '#fffbd9', accent, '#b52e3e')
  const plate = (d: string, fill: Pigment = alloy, width = 2.2) => path(c, d, fill, ink, width)
  const line = (d: string, color: Pigment = '#bceaf5', width = 1.15) => path(c, d, null, color, width)
  const bolt = (x: number, y: number, r = 1.7, color = '#dffaff') => {
    ellipse(c, color, x, y, r, r, '#06101d', 0.8)
    ellipse(c, '#ffffffb8', x - r * 0.25, y - r * 0.35, r * 0.35, r * 0.28)
  }
  const vent = (x: number, y: number, length: number, angle = 0) => {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    for (let i = 0; i < 3; i++) line(`M${i * 5} 0L${i * 5 + length} 0`, '#07101c', 2.2)
    c.restore()
  }

  ellipse(c, '#020712b8', 0, 41, 50, 9)
  glow(c, 0, 23, id === 21 ? 35 : 28, accent + '48')

  if (id === 21) {
    // Four independently articulated legs make the dog read as a moving
    // machine instead of a flat silhouette.
    const stride = Math.sin(phase) * 7
    c.save()
    c.translate(-2, -3)
    plate('M-38-18Q-25-35 7-31L34-21 39-4 24 13 -9 16 -37 5Z', alloy, 3.2)
    plate('M-28-20Q-5-31 22-20L26-7 1 2 -28-3Z', dark, 1.8)
    line('M-17-22Q1-13 21-17M-26-9L2-3 25-9', '#d5f4ff', 1.4)
    line('M-4-26L2-7M10-24L15-9', '#56768d', 2.2)
    // rear and front hip assemblies
    for (const [sx, sy, bend] of [
      [-26, 1, -1],
      [21, 2, 1],
    ] as const) {
      const lift = bend * stride
      c.save()
      c.translate(sx, sy)
      c.rotate(lift * 0.016)
      ellipse(c, '#172a3c', 0, 0, 7, 6, '#9ec5d1', 1.3)
      plate(
        `M${-5 * bend} 3L${-9 * bend} 18 ${-15 * bend} ${26 + lift}L${-5 * bend} ${29 + lift} 4 14Z`,
        dark,
        2,
      )
      ellipse(c, hot, -10 * bend, 19 + lift, 3.4, 3.4, '#06101c', 1)
      plate(
        `M${-15 * bend} ${25 + lift}L${-21 * bend} ${35 + lift} ${-9 * bend} ${37 + lift} ${-3 * bend} ${29 + lift}Z`,
        alloy,
        2,
      )
      line(`M${-7 * bend} 7L${-11 * bend} ${24 + lift}`, '#d9f5ff', 1.1)
      c.restore()
    }
    // Hydraulic forelegs, offset from the rear legs to sell a running pose.
    for (const [sx, sy, bend] of [
      [-12, 6, -1],
      [30, 0, 1],
    ] as const) {
      c.save()
      c.translate(sx, sy)
      c.rotate(-bend * 0.16 + Math.sin(phase + bend) * 0.05)
      plate(`M0 0L${8 * bend} 10 ${3 * bend} 25 ${-5 * bend} 22 ${-4 * bend} 7Z`, alloy, 2)
      ellipse(c, '#172d42', 4 * bend, 9, 4, 4, '#b8e9f4', 1)
      line(`M${2 * bend} 5L${2 * bend} 20`, '#e9ffff', 1.1)
      plate(`M${-1 * bend} 22L${-8 * bend} 31 ${-1 * bend} 35 ${8 * bend} 29Z`, dark, 2)
      c.restore()
    }
    // Wolf-like head with visor, jaw blade and sensor ears.
    plate('M24-21L37-31 48-27 57-16 51-3 36 3 24-4Z', alloy, 2.6)
    plate('M37-23L51-17 45-9 31-12Z', dark, 1.5)
    path(c, 'M35-18L49-15 42-11 35-13Z', hot)
    glow(c, 42, -14, 10, accent + 'c8')
    plate('M49-4L64-1 54 7 39 4Z', dark, 2)
    path(c, 'M53 0L65 2 56 5Z', '#fff8cc')
    plate('M30-24L27-39 38-31 39-22Z', alloy, 2)
    plate('M47-24L54-37 55-22Z', alloy, 2)
    line('M27-30L36-27M49-30L53-27', '#e6ffff', 1)
    // Spine heat sink and twin micro-thrusters.
    for (let i = 0; i < 4; i++) line(`M${-15 + i * 8} -23L${-12 + i * 8} -8`, '#07111d', 2.2)
    for (const sx of [-16, 4]) {
      ellipse(c, '#0b1726', sx, -28, 6, 8, '#6d879a', 1.2)
      glow(c, sx, -36, 12, '#ff8a35b2')
      path(c, `M${sx - 3} -31L${sx} -49L${sx + 3} -31Z`, '#ff8b35d8', '#fff0a0', 0.8)
    }
    bolt(-23, -14)
    bolt(19, -17)
  } else if (id === 18) {
    // Auto turret with a real armored plinth, traversing barrel and vents.
    ellipse(c, '#07111d', 0, 28, 45, 11, '#8ba8b7', 2)
    plate('M-39 24L-31 6 31 6 40 24 26 34 -27 34Z', alloy, 3)
    path(c, 'M-25 20Q0 10 25 20L18 29 -18 29Z', dark, '#060c16', 1.6)
    for (const x of [-22, -11, 11, 22]) bolt(x, 23, 1.6)
    plate('M-27 4L-19-24 7-34 31-20 28 8 5 16Z', alloy, 3)
    plate('M-13-1L-8-23 10-27 22-15 17 4 3 10Z', dark, 1.8)
    ellipse(c, hot, 4, -9, 8, 8, '#ffeaa2', 1.2)
    glow(c, 4, -9, 22, accent + 'bb')
    plate('M11-19L23-38 29-37 26-13Z', alloy, 2.4)
    plate('M19-36L62-48 64-39 25-27Z', dark, 2.5)
    line('M25-39L61-45', '#f1ffff', 1.4)
    ellipse(c, '#fffbd5', 64, -43, 3.5, 2.2)
    vent(-28, -1, 10, -0.35)
    vent(-30, 7, 9, -0.25)
    line('M-20-22L-11-27M-18-17L-9-21', '#b8dce7', 1.1)
  } else if (id === 19) {
    // Hover drone.  The rotor arcs are deliberately translucent to create
    // motion blur around the solid machined hub.
    c.save()
    c.translate(0, Math.sin(phase * 1.7) * 3 - 8)
    plate('M-40-2L-21-19 11-23 39-5 31 14 4 22 -29 14Z', alloy, 2.7)
    plate('M-22-4L-3-16 20-10 25 4 7 14 -16 9Z', dark, 1.8)
    path(c, 'M-8-8L8-13 15 2 2 10 -11 5Z', hot, '#07101d', 1.4)
    glow(c, 2, -1, 23, accent + 'bf')
    for (const sx of [-30, 29]) {
      ellipse(c, '#0a1827', sx, 0, 8, 6, '#a6d2dc', 1.3)
      c.save()
      c.translate(sx, 0)
      c.globalAlpha = 0.24
      for (const spin of [-0.18, 0.18]) {
        c.save()
        c.rotate(spin + phase * 0.8)
        c.beginPath()
        c.ellipse(0, 0, 27, 5, 0, 0, Math.PI * 2)
        c.strokeStyle = '#bffaff'
        c.lineWidth = 2.5
        c.stroke()
        c.restore()
      }
      c.globalAlpha = 1
      ellipse(c, '#e7ffff', 0, 0, 2.5, 2.5)
      c.restore()
    }
    plate('M-32 10L-55 20-44 27-25 17ZM31 10L54 20 43 27 24 17Z', dark, 2)
    line('M-33 12L-49 20M32 12L48 20', '#d1f6ff', 1)
    c.restore()
  } else if (id === 23) {
    // Breach robot.  A layered cage, warning core and wheel pods replace the
    // old pair of flat polygons and remain readable in the heat of a fight.
    plate('M-34-25L-20-37 22-35 37-21 34 20 18 35 -22 34 -38 18Z', alloy, 3)
    plate('M-28-18L-14-27 18-25 28-14 24 15 12 25 -18 24 -28 13Z', dark, 2)
    path(c, 'M-17-13Q0-25 17-13L14 13Q0 23-14 13Z', hot, '#070d16', 2)
    glow(c, 0, 0, 26, '#ff492cc2')
    ellipse(c, '#fff9c6', 0, 0, 7, 9, '#ff8f54', 1.4)
    for (const angle of [-0.55, 0, 0.55]) {
      c.save()
      c.rotate(angle)
      line('M-15-19L-11 18M15-19L11 18', '#7d94a4', 2)
      c.restore()
    }
    vent(-22, -8, 11, 0.3)
    vent(11, -9, 11, -0.3)
    for (const sx of [-25, 25]) {
      ellipse(c, '#0b1624', sx, 27, 10, 9, '#90aaba', 1.5)
      ellipse(c, '#d1f3f1', sx, 27, 4, 4, '#06101a', 1)
      line(`M${sx - 8} 27H${sx + 8}`, '#ffb074', 1)
    }
    bolt(-30, -18, 1.8, '#ffedb2')
    bolt(29, -18, 1.8, '#ffedb2')
  } else {
    // Laser cutter.  The floating emitter has a gimballed aperture and an
    // animated cutting filament.  The long ray is drawn in the field layer.
    c.save()
    c.translate(0, Math.sin(phase * 1.4) * 4 - 7)
    ellipse(c, '#020a15', 0, 28, 39, 8, '#91aebe', 1.8)
    plate('M-31 17L-22-17 0-31 24-18 31 15 13 28 -15 27Z', alloy, 2.7)
    plate('M-19 8L-12-15 1-23 16-13 20 9 7 19Z', dark, 1.7)
    ellipse(c, hot, 2, -3, 8, 8, '#fff7c2', 1.1)
    glow(c, 2, -3, 28, accent + 'cf')
    for (const sx of [-17, 17]) {
      ellipse(c, '#102134', sx, 12, 7, 11, '#8ca8b5', 1.2)
      vent(sx - 3, 8, 6, sx < 0 ? -0.3 : 0.3)
    }
    c.save()
    c.rotate(phase * 0.7)
    c.beginPath()
    c.arc(0, -3, 26, -0.75, 0.8)
    c.strokeStyle = '#ffedaa99'
    c.lineWidth = 2
    c.stroke()
    c.restore()
    line('M-22-11L-11-18M14-14L22-8', '#e8ffff', 1.3)
    c.restore()
  }
  if (id !== 23) {
    c.globalAlpha = 0.56
    stroke(c, '#efffff', 1.1, -30, -37, -12, -43, 10, -39, 30, -31)
    c.globalAlpha = 1
  }
}

function sprite(id: number, frame: number) {
  const key = id * frames + frame
  const old = cache.get(key)
  if (old) return old
  const c = surface(176, 126, 2.5)
  c.translate(88, 61)
  machinePaint(c, id, (frame / frames) * Math.PI * 2)
  cache.set(key, c.canvas)
  if (cache.size > 64) cache.delete(cache.keys().next().value!)
  return c.canvas
}

export function summon(c: Brush, id: number, t: number, x: number, y: number, size = 1) {
  const frame = ((Math.floor(t * 7 * frames) % frames) + frames) % frames
  const img = sprite(id, frame)
  c.save()
  c.globalCompositeOperation = 'lighter'
  glow(c, x, y + 18 * size, 46 * size, (id === 23 ? '#ff6136' : '#5defff') + '34')
  c.globalCompositeOperation = 'source-over'
  c.globalAlpha = 0.55
  c.beginPath()
  c.ellipse(x, y + 38 * size, 39 * size, 8 * size, 0, 0, Math.PI * 2)
  c.fillStyle = '#020712'
  c.fill()
  c.globalAlpha = 1
  c.drawImage(img, x - 88 * size, y - 61 * size, 176 * size, 126 * size)
  c.restore()
}

export function summonScale(id: number) {
  return id === 21 ? 0.82 : id === 19 ? 0.76 : id === 23 ? 0.72 : 0.7
}
