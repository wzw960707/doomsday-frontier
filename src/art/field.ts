import { type Arena, type Fx, type Zone } from '../battle/model'
import { worlds } from '../content/world'
import { colors, skills } from '../content/skills'
import { bosses } from '../content/units'
import { defender, gunshot } from './defender'
import { monster } from './Beast'
import { glow, poly, rect, stroke } from './city'
import { surface, path, tint } from './paint'
import { terrain } from './terrain'
type C = CanvasRenderingContext2D
function ring(c: C, x: number, y: number, r: number, col: string, w: number) {
  c.beginPath()
  c.arc(x, y, Math.max(0, r), 0, Math.PI * 2)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function drawDefense(c: C, a: Arena, t: number) {
  const integrity = (a.hp / Math.max(1, a.max)) * 0.62 + (a.core / 100) * 0.38
  if (integrity > 0.78) return
  for (let x = 50; x < 600; x += 100) {
    stroke(c, '#0a0b11', 3, x - 31, 712, x + 2, 736, x - 7, 750, x + 23, 779)
    stroke(c, '#e3cfb8ae', 1, x - 30, 712, x + 3, 736, x - 6, 750, x + 24, 779)
    if (integrity < 0.46) {
      glow(c, x, 727, 32, '#ff5a25cb')
      sparks(c, x, 731, 32, (t * 2 + x * 0.003) % 1, 5)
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
function sparks(c: C, x: number, y: number, r: number, p: number, count: number) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + x * 0.07,
      u = Math.cos(a),
      v = Math.sin(a)
    const d = (0.17 + p) * r * (0.54 + 0.15 * (i % 4)),
      len = (1 - p) * r * 0.38
    const tx = x + u * d,
      ty = y + v * d + p * p * 9
    poly(
      c,
      i % 3 ? '#ffd87b' : '#fffad9',
      tx,
      ty,
      tx - u * len - v * 1.2,
      ty - v * len + u * 1.2,
      tx - u * len + v * 1.2,
      ty - v * len - u * 1.2,
    )
  }
}
function motes(c: C, w: number, t: number) {
  const tone = worlds[w].color
  for (let i = 0; i < 43; i++) {
    const x = (i * 173 + 12 * Math.sin(i + t * 0.9) + t * 5) % 620,
      y = 706 - ((i * 177 + t * (12 + (i % 6) * 7)) % 700),
      col = i % 3 ? tone : '#ffae52'
    c.globalAlpha = 0.55 + 0.33 * Math.sin(i + t * 2)
    if (i % 4 === 0) glow(c, x, y, 7, col + 'ac')
    stroke(c, col, 1.15 + (i % 2), x, y, x + 1.3, y - 2 - (i % 4))
  }
  c.globalAlpha = 1
}
function zone(c: C, z: Zone, t: number) {
  const { id, r, x, y } = z,
    col = colors[skills[id].school]
  if ([1, 10, 22].includes(id)) return
  c.save()
  c.translate(x, y)
  if ([18, 19, 21, 23].includes(id)) {
    const alloy = tint(c, 0, -18, 3, 18, '#fffce3', col, '#6e5041', '#253752')
    if (id === 21) {
      path(
        c,
        'M-25-10L-13-4 6-8 13-18 23-10 28-2 19 2 14 15 7 16 8 5 -9 6 -15 16 -22 16 -17 2Z',
        alloy,
        '#061021',
        3,
      )
      path(c, 'M-14-2L3-5 -2 2 -11 3ZM12-9L20-7 16-4Z', '#081529')
      glow(c, 18, -7, 6, '#ff5c28')
    } else {
      if (id === 19) {
        c.translate(0, Math.sin(5 * t) * 4)
        for (const sign of [-1, 1]) {
          path(c, `M0-3L${25 * sign} -14l${5 * sign} 12L0 9Z`, alloy, '#090f1b', 2)
          stroke(c, '#fce693', 2, sign * 20 - 12, -12, sign * 20 + 12, -12)
          glow(c, sign * 23, 1, 8, '#64fffd')
        }
      }
      if (id === 18)
        path(c, 'M-17 8L-22 21 -11 17 0 11 13 18 22 21 18 8 6 3 5-28 -5-28 -6 4Z', alloy, '#091220', 3)
      path(c, 'M-14-5L-7-13H8L15-3 12 9 0 16 -11 9Z', alloy, '#081220', 3)
      path(c, 'M-9-4L0-7 9-4 6 5 0 9 -7 4Z', '#142335')
      glow(c, 0, 0, 14, id === 23 ? '#ff3618' : '#54e9ff')
      stroke(c, '#fff', 2.4, -5, 0, 5, 0)
      if (id === 23) ring(c, 0, 0, 9 + 13 * z.ttl, '#ff5127', 2)
    }
  } else {
    c.rotate(t * 1.4)
    glow(c, 0, 0, r, col + '4a')
    ring(c, 0, 0, r, col + '76', 2)
    c.setLineDash([15, 8, 4, 9])
    ring(c, 0, 0, r * 0.88, col + 'c0', 2)
    if (id === 26 || id === 24) {
      glow(c, 0, 0, r * 0.64, '#060011ff')
      ring(c, 0, 0, r * 0.32, col, 6)
    }
    for (let j = 0; j < 11; j++) {
      c.rotate(0.571)
      const d = r * (0.45 + 0.42 * Math.sin(j * 7.4 + t * 2))
      poly(c, col + 'bc', d, 0, d + 4, 4, d + 2, 15, d - 3, 6)
    }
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
      stroke(c, col + '37', q * 2.6, x, y, tx, ty)
      stroke(c, col + 'bc', q * 1.6, tailX, tailY, tx, ty)
      stroke(c, '#fffbe1', Math.max(1.6, q * 0.54), tailX, tailY, tx, ty)
      glow(c, tx, ty, q * 3.4, '#fff4a1ed')
      if (!low)
        for (let j = 1; j < 8; j++) {
          const d = Math.max(0, s - j * 0.047)
          const px = x + (x2 - x) * d + Math.sin(j + tx) * j,
            py = y + (y2 - y) * d + Math.cos(j + ty) * j
          stroke(c, j % 2 ? col : '#fff0b9', 1.6, px, py, px + (x2 - x) * 0.008, py + (y2 - y) * 0.008)
        }
      if (f.kind === 'missile') glow(c, tx, ty, 27, '#ff7b2eef')
      if (s === 1) sparks(c, x2, y2, 33, (p - 0.625) / 0.375, low ? 4 : 9)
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
      stroke(c, col, 8, ...pts)
      stroke(c, '#e5ffff', 2, ...pts)
      break
    }
    case 'beam':
      stroke(c, col + '66', q * 1.7, x, y, x2, y2)
      stroke(c, col, 7, x, y, x2, y2)
      stroke(c, '#fff', 2, x, y, x2, y2)
      break
    case 'phoenix': {
      const y0 = 750 - p * 790
      for (const d of [-1, 1])
        poly(
          c,
          '#ff7226',
          300,
          y0,
          300 + d * 288,
          y0 - 130,
          300 + d * 148,
          y0 + 10,
          300 + d * 190,
          y0 + 18,
          300,
          y0 + 124,
        )
      glow(c, 300, y0, 230, '#fff3b1ff')
      break
    }
    default: {
      if (f.kind !== 'shatter') {
        if (!low) glow(c, x, y, q * (0.6 + p), col + 'dd')
        ring(c, x, y, q * p, col, 7 * a)
        ring(c, x, y, q * p * 0.74, '#ffecc7', 3 * a)
      }
      if (f.kind === 'boom') {
        glow(c, x, y, q * (0.25 + p * 0.57), '#fff7cbdd')
        const front = q * Math.sqrt(p)
        ring(c, x, y, front, col + '67', 18 * a)
        ring(c, x, y, front, '#fff5cfbf', 2.3 * a)
        if (!low) sparks(c, x, y, q, p, 13)
      }
      for (let i = 0; i < (low ? 4 : 13); i++) {
        const u = Math.cos(i * 2.46),
          v = Math.sin(i * 2.46),
          s = q * p * (0.54 + (i % 3) * 0.33)
        stroke(
          c,
          i % 2 ? col : '#fff6ce',
          3 * a,
          x + u * s * 0.65,
          y + v * s * 0.65,
          x + u * s,
          y + v * s,
        )
      }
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
    if (b) glow(c, b.x, b.y, 184, bosses[b.id - 20].color + '69')
    if (!low) motes(c, a.m.world, t)
    if (a.danger) {
      const left = a.danger.x - 87,
        right = a.danger.x + 87,
        pulse = 0.46 + Math.sin(t * 10) * 0.14
      c.save()
      c.globalAlpha = pulse
      const dangerGradient = c.createLinearGradient(left, 0, right, 0)
      dangerGradient.addColorStop(0, '#ff463b12')
      dangerGradient.addColorStop(0.5, '#ff463b88')
      dangerGradient.addColorStop(1, '#ff463b12')
      c.fillStyle = dangerGradient
      c.fillRect(left, 0, 174, 800)
      for (let y = -24; y < 800; y += 24)
        stroke(c, '#ffb05b99', 2, left, y + ((t * 48) % 24), right, y + 10 + ((t * 48) % 24))
      c.globalAlpha = 0.8
      ring(c, a.danger.x, 670, 48 + Math.sin(t * 7) * 5, '#ff7154', 3)
      c.font = '900 14px Rajdhani,sans-serif'
      c.textAlign = 'center'
      c.fillStyle = '#ffe9ca'
      c.fillText('IMPACT ZONE', a.danger.x, 640)
      c.restore()
    }
    a.zones.forEach((z) => zone(c, z, t))
    for (const g of a.gems) {
      glow(c, g.x, g.y, 36, '#ffcb37df')
      poly(c, '#ffe370', g.x, g.y - 19, g.x + 13, g.y, g.x, g.y + 19, g.x - 13, g.y)
    }
    for (const e of a.mobs) {
      const scale = e.id >= 20 ? 2.82 : e.id >= 10 ? 1.86 : e.mini ? 0.82 : 1.18,
        x = e.x,
        y = e.y,
        r = 17 * scale
      monster(c, e.id, t + e.uid, scale, x, y)
      if (e.hp < e.max * 0.72 || e.id >= 10) {
        rect(c, '#050d1bdf', x - r - 2, y - r - 17, r * 2 + 4, e.id >= 10 ? 8 : 6)
        stroke(
          c,
          e.id >= 20 ? '#ffd36a' : e.id >= 10 ? '#ffb431' : '#8eb8c9',
          1,
          x - r - 2,
          y - r - 17,
          x + r + 2,
          y - r - 17,
        )
        rect(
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
        glow(c, x, y, r * 1.15, '#fff4d2cc')
        sparks(c, x, y, r * 1.35, 1 - e.flash / 0.11, low ? 3 : 7)
      }
      if (e.burn > 0 || e.poison > 0) glow(c, x, y + 10, 29, e.burn > 0 ? '#ff651edb' : '#94f341dc')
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
        if (target) poly(c, '#ffbd3d', x - 7, y - d - 4, x + 7, y - d - 4, x, y - d + 5)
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
