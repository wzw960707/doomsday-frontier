import { type Arena, type Fx, type Zone } from '../battle/model'
import { worlds } from '../content/world'
import { skills } from '../content/skills'
import { bosses } from '../content/units'
import { defender, gunshot } from './defender'
import { monster } from './Beast'
import { glow, stroke } from './city'
import { path, surface, tint } from './paint'
import { summon, summonScale } from './summons'
import { terrain } from './terrain'

type C = CanvasRenderingContext2D
type Palette = { core: string; mid: string; edge: string; haze: string }

const palettes: Palette[] = [
  { core: '#fff4c9', mid: '#ff8a35', edge: '#ff3d28', haze: '#ff5b2a' },
  { core: '#efffff', mid: '#65f6ff', edge: '#3c8dff', haze: '#4fdfff' },
  { core: '#f5ffff', mid: '#9cefff', edge: '#4b9fff', haze: '#6defff' },
  { core: '#fff5b0', mid: '#ffc74d', edge: '#ff6f31', haze: '#ffc04a' },
  { core: '#ffffff', mid: '#db9aff', edge: '#6d3dcb', haze: '#b45dff' },
  { core: '#eaffc8', mid: '#98ef72', edge: '#38a86c', haze: '#76d85a' },
]

const volumeCache = new Map<string, HTMLCanvasElement>()
function volumeTexture(key: string, p: Palette) {
  const old = volumeCache.get(key + p.mid)
  if (old) return old
  const c = surface(180, 180, 2)
  c.globalCompositeOperation = 'lighter'
  const seed = key.length * 17 + key.charCodeAt(0) * 7
  for (let i = 0; i < 16; i++) {
    const a = i * 2.399 + seed,
      x = 90 + Math.cos(a) * (15 + ((i * 37) % 54)),
      y = 90 + Math.sin(a * 1.17) * (12 + ((i * 23) % 55)),
      r = 24 + ((i * 19) % 28)
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, i % 3 ? p.mid + '58' : p.core + '78')
    g.addColorStop(0.44, p.haze + '28')
    g.addColorStop(1, p.edge + '00')
    c.fillStyle = g
    c.beginPath()
    c.ellipse(x, y, r * (1.15 + (i % 4) * 0.12), r * (0.66 + (i % 3) * 0.12), a, 0, Math.PI * 2)
    c.fill()
  }
  c.globalCompositeOperation = 'source-over'
  volumeCache.set(key + p.mid, c.canvas)
  if (volumeCache.size > 16) volumeCache.delete(volumeCache.keys().next().value!)
  return c.canvas
}

function cloud(c: C, x: number, y: number, r: number, p: Palette, t: number, key: string, strength = 1) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = strength
  c.translate(x, y)
  c.rotate(t * 0.22)
  const img = volumeTexture(key, p)
  c.drawImage(img, -r, -r * 0.72, r * 2, r * 1.44)
  c.rotate(-t * 0.41 + 0.8)
  c.globalAlpha *= 0.42
  c.drawImage(img, -r * 0.74, -r * 0.5, r * 1.48, r)
  c.restore()
}

function haze(c: C, x: number, y: number, r: number, color: string, alpha = '58') {
  c.save()
  c.globalCompositeOperation = 'lighter'
  glow(c, x, y, r, color + alpha)
  c.restore()
}

function curveBand(c: C, r: number, p: Palette, t: number, index: number, width = 3) {
  const wobble = Math.sin(t * 2 + index * 1.7) * r * 0.12
  c.beginPath()
  c.moveTo(-r * 0.86, wobble - index * 3)
  c.bezierCurveTo(
    -r * 0.25,
    -r * 0.8 + wobble,
    r * 0.48,
    r * 0.78 + wobble,
    r * 0.86,
    Math.sin(t * 0.45 + index) * r * 0.2,
  )
  c.strokeStyle = index % 3 ? p.mid + '70' : p.core + 'a8'
  c.lineWidth = width * (index % 2 ? 1.1 : 0.7)
  c.stroke()
}

function radiantCracks(c: C, r: number, p: Palette, t: number) {
  c.save()
  c.globalAlpha = 0.7
  for (let i = 0; i < 13; i++) {
    const a = i * 2.399 + t * 0.08,
      x = Math.cos(a) * r * (0.12 + (i % 4) * 0.06),
      y = Math.sin(a) * r * (0.12 + (i % 3) * 0.08),
      tx = Math.cos(a) * r * (0.54 + (i % 5) * 0.075),
      ty = Math.sin(a) * r * (0.54 + (i % 5) * 0.075)
    path(
      c,
      `M${x} ${y}Q${(x + tx) * 0.52 + Math.sin(i) * 12} ${(y + ty) * 0.42} ${tx} ${ty}`,
      null,
      p.core + '95',
      1.2,
    )
    if (i % 2 === 0)
      path(c, `M${tx * 0.62} ${ty * 0.62}l${-ty * 0.12} ${tx * 0.11}`, null, p.mid + '8c', 1)
  }
  c.restore()
}

function frostZone(c: C, r: number, p: Palette, t: number) {
  cloud(c, 0, 2, r * 0.9, p, t, 'frost', 0.92)
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 7; i++) curveBand(c, r * (0.58 + i * 0.055), p, t, i, 2.2)
  radiantCracks(c, r, p, t)
  for (let i = 0; i < 8; i++) {
    const a = i * 2.41 + t * 0.3,
      x = Math.cos(a) * r * 0.62,
      y = Math.sin(a) * r * 0.42
    path(
      c,
      `M${x - 5} ${y + 5}L${x} ${y - 12}L${x + 6} ${y + 4}L${x} ${y + 11}Z`,
      p.core + 'b0',
      p.mid + 'b0',
      0.8,
    )
    haze(c, x, y, 15, p.core, '48')
  }
  c.restore()
}

function flameZone(c: C, r: number, p: Palette, t: number) {
  cloud(c, 0, 5, r * 0.92, p, t, 'flame', 0.9)
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 9; i++) {
    const a = i * 0.83 + t * 0.8,
      x = Math.cos(a) * r * (0.15 + (i % 3) * 0.2),
      y = r * 0.36 + Math.sin(a * 1.4) * r * 0.12
    c.beginPath()
    c.moveTo(x - r * 0.09, y + r * 0.24)
    c.bezierCurveTo(x - r * 0.16, y - r * 0.16, x + r * 0.1, y - r * 0.34, x + r * 0.02, y - r * 0.7)
    c.bezierCurveTo(x + r * 0.24, y - r * 0.33, x + r * 0.2, y + r * 0.03, x + r * 0.09, y + r * 0.24)
    c.fillStyle = i % 3 ? p.mid + '7c' : p.core + 'b2'
    c.fill()
  }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + t * (1.2 + (i % 3) * 0.2),
      d = r * (0.36 + (i % 4) * 0.1),
      x = Math.cos(a) * d,
      y = Math.sin(a) * d * 0.52 - ((t * 24 + i * 11) % (r * 0.5))
    stroke(c, i % 3 ? p.mid + 'bd' : p.core, 1.2 + (i % 2), x, y, x + Math.cos(a) * 7, y - 12)
  }
  c.restore()
}

function lightning(c: C, x: number, y: number, tx: number, ty: number, p: Palette, seed: number) {
  const points = [x, y]
  for (let i = 1; i < 6; i++)
    points.push(
      x + ((tx - x) * i) / 6 + Math.sin(seed * 7 + i * 5) * 12,
      y + ((ty - y) * i) / 6 + Math.cos(seed * 4 + i * 8) * 12,
    )
  points.push(tx, ty)
  stroke(c, p.edge + '80', 8, ...points)
  stroke(c, p.mid + 'd9', 3.2, ...points)
  stroke(c, p.core, 1.1, ...points)
}

function electricZone(c: C, r: number, p: Palette, t: number) {
  cloud(c, 0, -2, r * 0.88, p, t, 'electric', 0.55)
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 8; i++) {
    const a = i * 0.785 + t * 0.14,
      x = Math.cos(a) * r * 0.45,
      y = Math.sin(a) * r * 0.34
    haze(c, x, y, 20, p.mid, '7c')
    lightning(
      c,
      x,
      y,
      Math.cos(a + 0.5) * r * 0.8,
      Math.sin(a + 0.5) * r * 0.54,
      p,
      i + Math.floor(t * 4),
    )
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.25 - t * 0.5
    c.beginPath()
    c.ellipse(0, 0, r * (0.38 + i * 0.09), r * (0.2 + i * 0.04), a, 0.15, 1.1)
    c.strokeStyle = p.mid + '4d'
    c.lineWidth = 1.3
    c.stroke()
  }
  c.restore()
}

function voidZone(c: C, r: number, p: Palette, t: number) {
  c.save()
  const core = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.45)
  core.addColorStop(0, '#00000fff')
  core.addColorStop(0.62, '#070014f2')
  core.addColorStop(0.8, p.edge + 'bc')
  core.addColorStop(1, p.mid + '00')
  c.fillStyle = core
  c.beginPath()
  c.ellipse(0, 0, r * 0.52, r * 0.43, 0, 0, Math.PI * 2)
  c.fill()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 6; i++) {
    c.save()
    c.rotate(t * (0.22 + i * 0.03) + i * 0.7)
    c.beginPath()
    c.ellipse(0, 0, r * (0.42 + i * 0.07), r * (0.13 + i * 0.013), -0.2, 0.18, Math.PI * 1.72)
    c.strokeStyle = i % 2 ? p.mid + '9c' : p.core + 'c2'
    c.lineWidth = 2.5 - i * 0.18
    c.stroke()
    c.restore()
  }
  for (let i = 0; i < 19; i++) {
    const a = i * 2.41 + t * (0.6 + i * 0.01),
      d = r * (0.64 + (i % 4) * 0.07)
    stroke(
      c,
      i % 3 ? p.mid + '87' : p.core + 'c4',
      1.1 + (i % 2),
      Math.cos(a) * d,
      Math.sin(a) * d * 0.42,
      Math.cos(a) * (d - 17),
      Math.sin(a) * (d - 17) * 0.42,
    )
  }
  haze(c, 0, 0, r * 0.75, p.edge, '3f')
  c.restore()
}

function bioZone(c: C, r: number, p: Palette, t: number) {
  cloud(c, 0, -4, r * 0.92, p, t, 'bio', 0.96)
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 17; i++) {
    const a = i * 2.11 + t * (0.16 + i * 0.01),
      x = Math.cos(a) * r * (0.18 + (i % 4) * 0.13),
      y = Math.sin(a) * r * (0.14 + (i % 3) * 0.13)
    const g = c.createRadialGradient(x - 2, y - 3, 0, x, y, 12 + (i % 4) * 4)
    g.addColorStop(0, p.core + 'b0')
    g.addColorStop(0.45, p.mid + '66')
    g.addColorStop(1, p.edge + '00')
    c.fillStyle = g
    c.beginPath()
    c.ellipse(x, y, 8 + (i % 4) * 2, 6 + (i % 3) * 2, a, 0, Math.PI * 2)
    c.fill()
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 2.55 + t * 0.31,
      x = Math.cos(a) * r * 0.66,
      y = Math.sin(a) * r * 0.35
    haze(c, x, y, 8 + (i % 3) * 4, p.core, '62')
    c.beginPath()
    c.arc(x, y, 2 + (i % 3), 0, Math.PI * 2)
    c.strokeStyle = p.core + 'b8'
    c.lineWidth = 1.2
    c.stroke()
  }
  c.restore()
}

function zone(c: C, z: Zone, t: number) {
  const { id, r, x, y } = z
  if ([1, 10].includes(id)) return
  c.save()
  c.translate(x, y)
  if ([18, 19, 21, 22, 23].includes(id)) {
    c.globalAlpha = 0.74 + Math.sin(t * 4 + id) * 0.16
    summon(c, id, t + z.angle, 0, -2, summonScale(id))
    c.globalAlpha = 1
    c.globalCompositeOperation = 'lighter'
    c.beginPath()
    c.ellipse(0, 35, id === 21 ? 43 : 34, 8, 0, 0, Math.PI * 2)
    c.strokeStyle = (id === 23 ? '#ff5e35' : '#61efff') + '70'
    c.lineWidth = 2
    c.stroke()
    c.restore()
    return
  }
  const school = skills[id].school
  const p = palettes[school] ?? palettes[0]
  c.rotate(z.angle + t * (school === 4 ? -0.11 : 0.08))
  if (school === 0) flameZone(c, r, p, t)
  else if (school === 1) electricZone(c, r, p, t)
  else if (school === 2) frostZone(c, r, p, t)
  else if (school === 4) voidZone(c, r, p, t)
  else if (school === 5) bioZone(c, r, p, t)
  else flameZone(c, r, p, t)
  c.restore()
}

function softParticle(c: C, x: number, y: number, r: number, color: string, alpha = 'a0') {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color + alpha)
  g.addColorStop(0.32, color + '54')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

function statusBar(c: C, color: string, x: number, y: number, w: number, h: number) {
  const radius = Math.min(h * 0.45, 3)
  c.beginPath()
  c.moveTo(x + radius, y)
  c.lineTo(x + w - radius, y)
  c.quadraticCurveTo(x + w, y, x + w, y + radius)
  c.lineTo(x + w, y + h - radius)
  c.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  c.lineTo(x + radius, y + h)
  c.quadraticCurveTo(x, y + h, x, y + h - radius)
  c.lineTo(x, y + radius)
  c.quadraticCurveTo(x, y, x + radius, y)
  c.fillStyle = color
  c.fill()
}

function sparks(c: C, x: number, y: number, r: number, p: number, count: number, col = '#ffb957') {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + x * 0.07,
      u = Math.cos(a),
      v = Math.sin(a),
      d = (0.17 + p) * r * (0.54 + 0.15 * (i % 4)),
      len = (1 - p) * r * (0.22 + (i % 3) * 0.08),
      tx = x + u * d,
      ty = y + v * d + p * p * 9
    softParticle(c, tx, ty, 5 + (i % 2) * 3, col, '66')
    stroke(
      c,
      i % 3 ? col + 'd0' : '#fffbe1',
      1.2 + (i % 2),
      tx - u * len,
      ty - v * len,
      tx + u * 2,
      ty + v * 2,
    )
  }
}

function motes(c: C, w: number, t: number) {
  const tone = worlds[w].color
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 43; i++) {
    const x = (i * 173 + 12 * Math.sin(i + t * 0.9) + t * 5) % 620,
      y = 706 - ((i * 177 + t * (12 + (i % 6) * 7)) % 700),
      col = i % 3 ? tone : '#ffae52',
      radius = 1.8 + (i % 3) * 1.3
    c.globalAlpha = 0.35 + 0.3 * Math.sin(i + t * 2)
    softParticle(c, x, y, radius * 2.3, col, 'a0')
    stroke(c, col + 'bc', 0.8 + (i % 2) * 0.5, x, y, x + 1.3, y - 2 - (i % 4))
  }
  c.restore()
}

function lineGradient(
  c: C,
  x: number,
  y: number,
  tx: number,
  ty: number,
  color: string,
  width: number,
  alpha = 'ff',
) {
  const g = c.createLinearGradient(x, y, tx, ty)
  g.addColorStop(0, color + '00')
  g.addColorStop(0.55, color + alpha)
  g.addColorStop(1, '#fffbe8')
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(tx, ty)
  c.strokeStyle = g
  c.lineWidth = width
  c.stroke()
}

function shockwave(c: C, x: number, y: number, r: number, col: string, a: number) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = a
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.ellipse(x, y, r * (0.52 + i * 0.23), r * (0.28 + i * 0.1), -0.24, Math.PI * 0.08, Math.PI * 1.87)
    c.strokeStyle = i ? col + '70' : '#fff7d0c8'
    c.lineWidth = i ? 5 - i : 2.4
    c.stroke()
  }
  c.restore()
}

function effect(c: C, f: Fx, low: boolean) {
  const a = f.ttl / f.max,
    p = 1 - a,
    q = f.r,
    col = f.color,
    x = f.x,
    y = f.y,
    x2 = f.to.x,
    y2 = f.to.y
  c.globalAlpha = Math.min(1, a * 2.5)
  switch (f.kind) {
    case 'hurt':
    case 'number': {
      const crit = f.kind === 'number' && q > 18
      c.save()
      c.translate(x + Math.sin(x) * p * 13, Math.max(21, y - 24 - 40 * p))
      if (crit) {
        const pop = 1.15 + 0.45 * Math.sin(Math.min(1, p * 2.3) * Math.PI)
        c.scale(pop, pop)
        c.transform(1, 0, -0.16, 1, 0, 0)
        c.fillStyle = tint(c, 0, -20, 0, 2, '#ffffdf', '#ffdb40', '#ff6935')
      } else c.fillStyle = col
      c.font = '700 ' + q + 'px Rajdhani,sans-serif'
      c.textAlign = 'center'
      c.strokeStyle = crit ? '#981e0d' : '#141928'
      c.lineWidth = crit ? 4 : 3
      c.strokeText(f.text, 0, 0)
      c.fillText(f.text, 0, 0)
      c.restore()
      if (f.kind === 'hurt') haze(c, x, y, q * 0.65, col, '52')
      break
    }
    case 'bullet':
    case 'missile': {
      const s = Math.min(1, p * 1.6),
        start = Math.max(0, s - 0.24),
        tx = x + (x2 - x) * s,
        ty = y + (y2 - y) * s,
        tailX = x + (x2 - x) * start,
        tailY = y + (y2 - y) * start
      c.save()
      c.globalCompositeOperation = 'lighter'
      lineGradient(c, x, y, tx, ty, col, q * 3.5, '48')
      lineGradient(c, tailX, tailY, tx, ty, col, q * 1.7, 'cf')
      lineGradient(c, tailX, tailY, tx, ty, '#fffbe1', Math.max(1.5, q * 0.5))
      haze(
        c,
        tx,
        ty,
        q * (f.kind === 'missile' ? 9 : 4),
        f.kind === 'missile' ? '#ff7b2e' : '#fff4a1',
        '9e',
      )
      if (!low)
        for (let j = 1; j < 8; j++) {
          const d = Math.max(0, s - j * 0.047),
            px = x + (x2 - x) * d + Math.sin(j + tx) * j,
            py = y + (y2 - y) * d + Math.cos(j + ty) * j
          stroke(
            c,
            j % 2 ? col + 'ac' : '#fff0b9',
            1.2,
            px,
            py,
            px + (x2 - x) * 0.008,
            py + (y2 - y) * 0.008,
          )
        }
      if (s === 1)
        sparks(c, x2, y2, 33, (p - 0.625) / 0.375, low ? 4 : 9, f.kind === 'missile' ? '#ff8245' : col)
      c.restore()
      break
    }
    case 'spark': {
      const pts = [x, y]
      for (let k = 1; k < 7; k++)
        pts.push(
          x + ((x2 - x) * k) / 7 + Math.sin(k * 14 + p * 24) * 16,
          y + ((y2 - y) * k) / 7 + Math.cos(k * 56) * 12,
        )
      pts.push(x2, y2)
      c.save()
      c.globalCompositeOperation = 'lighter'
      stroke(c, col + '68', 10, ...pts)
      stroke(c, col, 4, ...pts)
      stroke(c, '#e5ffff', 1.2, ...pts)
      c.restore()
      break
    }
    case 'beam': {
      c.save()
      c.globalCompositeOperation = 'lighter'
      lineGradient(c, x, y, x2, y2, col, q * 2.6, '44')
      lineGradient(c, x, y, x2, y2, col, 6, 'd0')
      lineGradient(c, x, y, x2, y2, '#ffffff', 1.7)
      c.restore()
      break
    }
    case 'phoenix': {
      const y0 = 750 - p * 790
      c.save()
      c.globalCompositeOperation = 'lighter'
      for (const sign of [-1, 1]) {
        c.beginPath()
        c.moveTo(300, y0 + 124)
        c.bezierCurveTo(300 + sign * 72, y0 + 34, 300 + sign * 180, y0 + 18, 300 + sign * 286, y0 - 130)
        c.bezierCurveTo(300 + sign * 199, y0 - 87, 300 + sign * 147, y0 - 10, 300 + sign * 110, y0 + 16)
        c.bezierCurveTo(300 + sign * 64, y0 - 12, 300 + sign * 34, y0 + 46, 300, y0 + 124)
        c.fillStyle = '#ff722689'
        c.fill()
        c.strokeStyle = '#ffd78b'
        c.lineWidth = 2
        c.stroke()
      }
      haze(c, 300, y0, 230, '#fff3b1', 'b0')
      sparks(c, 300, y0, 175, p, low ? 5 : 13, '#ff9c43')
      c.restore()
      break
    }
    default: {
      if (f.kind === 'shatter') {
        sparks(c, x, y, q, p, low ? 5 : 14, col)
        break
      }
      c.save()
      c.globalCompositeOperation = 'lighter'
      haze(c, x, y, q * (0.8 + p), col, '84')
      shockwave(c, x, y, q * p, col, a)
      cloud(
        c,
        x,
        y,
        q * (0.38 + p * 0.58),
        { core: '#fff7cb', mid: col, edge: col, haze: col },
        p,
        'impact',
        0.75,
      )
      if (f.kind === 'boom') {
        shockwave(c, x, y, q * Math.sqrt(p), col, a * 0.9)
        sparks(c, x, y, q, p, low ? 5 : 16, col)
      } else if (!low) sparks(c, x, y, q * 0.72, p, 7, col)
      c.restore()
    }
  }
  c.globalAlpha = 1
}

export function renderer(canvas: HTMLCanvasElement, a: Arena, low: boolean) {
  const scale = low ? 1 : Math.min(2, Math.max(1, (canvas.clientWidth * window.devicePixelRatio) / 600))
  canvas.width = Math.round(600 * scale)
  canvas.height = Math.round(800 * scale)
  const c = canvas.getContext('2d', { alpha: false })!
  const layer = surface(canvas.width, canvas.height)
  layer.imageSmoothingQuality = 'high'
  layer.drawImage(terrain(a.m.world), 0, 0, canvas.width, canvas.height)
  const drawOperator = defender(a),
    shield = shieldMesh()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  return (fraction = 0) => {
    c.resetTransform()
    c.drawImage(layer.canvas, 0, 0)
    c.scale(canvas.width / 600, canvas.height / 800)
    const b = a.mobs.find((e) => e.id >= 20),
      t = a.t + fraction
    drawDefense(c, a, t)
    if (b) haze(c, b.x, b.y, 184, bosses[b.id - 20].color, '69')
    if (!low) motes(c, a.m.world, t)
    if (a.danger) {
      const left = a.danger.x - 87,
        right = a.danger.x + 87,
        remaining = Math.max(0, a.danger.y - a.t),
        pulse = 0.35 + Math.sin(t * 10) * 0.12,
        centerY = 676,
        radiusX = 84 + Math.sin(t * 7) * 4,
        radiusY = 28 + Math.sin(t * 7) * 2
      c.save()
      c.globalAlpha = pulse
      const dangerGradient = c.createLinearGradient(left, 0, right, 0)
      dangerGradient.addColorStop(0, '#ff463b00')
      dangerGradient.addColorStop(0.5, '#ff463b44')
      dangerGradient.addColorStop(1, '#ff463b00')
      c.fillStyle = dangerGradient
      c.beginPath()
      c.moveTo(left, 0)
      c.bezierCurveTo(left + 18, 180, right - 18, 420, left + 4, 800)
      c.lineTo(right - 4, 800)
      c.bezierCurveTo(right + 18, 420, left + 18, 180, right, 0)
      c.closePath()
      c.fill()
      // Holographic lane scan and a projected impact reticle replace the old flat ring.
      c.globalAlpha = 0.55 + Math.sin(t * 8) * 0.16
      for (let y = -24; y < 800; y += 30)
        stroke(c, '#ffb05b7a', 1, left, y + ((t * 60) % 30), right, y + 11 + ((t * 60) % 30))
      c.globalAlpha = 0.92
      c.globalCompositeOperation = 'lighter'
      c.beginPath()
      c.ellipse(a.danger.x, centerY, radiusX, radiusY, 0, 0, Math.PI * 2)
      c.strokeStyle = '#ff785fbd'
      c.lineWidth = 2
      c.stroke()
      c.beginPath()
      c.ellipse(a.danger.x, centerY, radiusX * 0.76, radiusY * 0.62, 0, 0, Math.PI * 2)
      c.strokeStyle = '#ffbe80a1'
      c.lineWidth = 1
      c.stroke()
      c.beginPath()
      c.arc(
        a.danger.x,
        centerY,
        radiusX + 8,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.min(1, remaining / 1.65),
      )
      c.strokeStyle = '#ffe2a4'
      c.lineWidth = 4
      c.stroke()
      stroke(c, '#ffcf9cbb', 1.3, a.danger.x - radiusX - 17, centerY, a.danger.x + radiusX + 17, centerY)
      stroke(c, '#ffcf9cbb', 1.3, a.danger.x, centerY - radiusY - 17, a.danger.x, centerY + radiusY + 17)
      c.globalAlpha = 0.8
      shockwave(c, a.danger.x, centerY, 48 + Math.sin(t * 7) * 5, '#ff7154', 0.7)
      c.font = '900 13px Rajdhani,sans-serif'
      c.textAlign = 'center'
      c.fillStyle = '#ffe9ca'
      c.fillText('IMPACT ZONE  ·  ' + remaining.toFixed(1) + 's', a.danger.x, centerY + 4)
      c.restore()
    }
    a.zones.forEach((z) => zone(c, z, t))
    for (const g of a.gems) {
      haze(c, g.x, g.y, 36, '#ffcb37', 'df')
      c.beginPath()
      c.moveTo(g.x, g.y - 19)
      c.bezierCurveTo(g.x + 11, g.y - 9, g.x + 13, g.y + 1, g.x, g.y + 19)
      c.bezierCurveTo(g.x - 13, g.y + 1, g.x - 11, g.y - 9, g.x, g.y - 19)
      c.fillStyle = '#ffe370'
      c.fill()
    }
    for (const e of a.mobs) {
      const scale = e.id >= 20 ? 2.82 : e.id >= 10 ? 1.86 : e.mini ? 0.82 : 1.18,
        x = e.x,
        y = e.y,
        r = 17 * scale
      monster(c, e.id, t + e.uid, scale, x, y)
      if (e.hp < e.max * 0.72 || e.id >= 10) {
        statusBar(c, '#050d1bdf', x - r - 2, y - r - 17, r * 2 + 4, e.id >= 10 ? 8 : 6)
        stroke(
          c,
          e.id >= 20 ? '#ffd36a' : e.id >= 10 ? '#ffb431' : '#8eb8c9',
          1,
          x - r - 2,
          y - r - 17,
          x + r + 2,
          y - r - 17,
        )
        statusBar(
          c,
          e.id >= 20
            ? '#ff5c5c'
            : e.id >= 10
              ? '#ffb431'
              : e.burn > 0
                ? '#ff884e'
                : e.poison > 0
                  ? '#98e85b'
                  : '#fc5469',
          x - r,
          y - r - 15,
          r * 2 * Math.max(0, e.hp / e.max),
          e.id >= 10 ? 5 : 3,
        )
        if (e.id >= 10) {
          c.font = '900 9px Rajdhani,sans-serif'
          c.textAlign = 'center'
          c.fillStyle = e.id >= 20 ? '#ffe4a1' : '#ffd475'
          c.fillText(e.id >= 20 ? 'BOSS' : 'ELITE', x, y - r - 21)
        }
      }
      if (e.flash > 0) {
        haze(c, x, y, r * 1.15, '#fff4d2', 'cc')
        sparks(c, x, y, r * 1.35, 1 - e.flash / 0.11, low ? 3 : 7, '#fff0bd')
      }
      if (e.burn > 0 || e.poison > 0) haze(c, x, y + 10, 29, e.burn > 0 ? '#ff651e' : '#94f341', 'db')
      const target = e.uid === a.target
      if (target || e.ice > 0 || e.ward > 0 || e.tag || e.mark > 0) {
        const hue =
          e.ice > 0
            ? '#a5eeff'
            : e.ward > 0
              ? '#fcc45c'
              : e.tag
                ? '#83ff69'
                : e.mark > 0
                  ? '#ff524e'
                  : '#fff'
        const d = r + (target ? 12 : 6)
        for (const i of [-1, 1])
          for (const j of [-1, 1])
            stroke(
              c,
              hue,
              2,
              x + i * d,
              y + j * (d - 8),
              x + i * d,
              y + j * d,
              x + i * (d - 8),
              y + j * d,
            )
        if (target) {
          c.beginPath()
          c.moveTo(x - 7, y - d - 4)
          c.quadraticCurveTo(x, y - d - 9, x + 7, y - d - 4)
          c.lineTo(x, y - d + 5)
          c.fillStyle = '#ffbd3d'
          c.fill()
        }
      }
    }
    const muzzle = drawOperator(c, t)
    if (a.shield > 0) {
      c.globalAlpha = 0.68 + 0.17 * Math.sin(t * 4)
      c.drawImage(shield, a.player.x - 77, 668, 154, 128)
      c.globalAlpha = 1
    }
    for (const f of a.fx)
      if (!low || f.kind !== 'number' || f.r > 18) effect(c, gunshot(f) ? { ...f, ...muzzle } : f, low)
  }
}

function drawDefense(c: C, a: Arena, t: number) {
  const integrity = (a.hp / Math.max(1, a.max)) * 0.62 + (a.core / 100) * 0.38
  if (integrity > 0.78) return
  for (let x = 50; x < 600; x += 100) {
    path(c, `M${x - 31} 712L${x + 2} 736 ${x - 7} 750 ${x + 23} 779`, null, '#0a0b11', 3)
    path(c, `M${x - 30} 712L${x + 3} 736 ${x - 6} 750 ${x + 24} 779`, null, '#e3cfb8ae', 1)
    if (integrity < 0.46) {
      haze(c, x, 727, 32, '#ff5a25', 'cb')
      sparks(c, x, 731, 32, (t * 2 + x * 0.003) % 1, 5, '#ff9a52')
    }
  }
}

function shieldMesh() {
  const c = surface(154, 128, 2)
  c.translate(77, 64)
  const screen = new Path2D('M0 -61Q45 -59 72 -19L65 18Q44 50 0 60Q-44 50-65 18L-72-19Q-45-59 0-61Z')
  c.strokeStyle = '#77ecff'
  c.lineWidth = 2
  c.stroke(screen)
  c.clip(screen)
  const g = c.createRadialGradient(0, 3, 17, 0, 3, 70)
  g.addColorStop(0, '#20d6ff00')
  g.addColorStop(0.6, '#35d9ff27')
  g.addColorStop(1, '#3eefffad')
  c.fillStyle = g
  c.fill(screen)
  for (let j = -5; j <= 5; j++)
    for (let k = -4; k <= 4; k++) {
      const x = k * 17.32 + (j % 2) * 8.66,
        y = j * 15
      const d = `M${x} ${y - 10}l8.66 5v10l-8.66 5 -8.66-5v-10Z`
      path(c, d, (j + k) % 4 === 0 ? '#51ffff29' : null, '#81f6ff69', 0.85)
    }
  return c.canvas
}
