import { type Arena, type Fx, type Zone } from '../battle/model'
import { worlds } from '../content/world'
import { colors, skills } from '../content/skills'
import { bosses } from '../content/units'
import { portrait } from './operator'
import { monster } from './Beast'
import { glow, poly, rect, seeded, stroke } from './city'
type C = CanvasRenderingContext2D
function ring(c: C, x: number, y: number, r: number, col: string, w: number) {
  c.beginPath()
  c.arc(x, y, Math.max(0, r), 0, Math.PI * 2)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function background(c: C, w: number) {
  const r = seeded(w + 98),
    light = worlds[w].color
  rect(
    c,
    ['#394558', '#243950', '#664a38', '#365773', '#424456', '#234744', '#32284d', '#452a3b'][w],
    0,
    0,
    600,
    800,
  )
  const g = c.createLinearGradient(0, 0, 0, 800)
  g.addColorStop(0, '#040b21bb')
  g.addColorStop(0.62, '#263c5111')
  g.addColorStop(1, '#000819aa')
  c.fillStyle = g
  c.fillRect(0, 0, 600, 800)
  for (let x = 0; x <= 600; x += 100)
    for (let y = 0; y < 800; y += 100) {
      if (w % 3 !== 0) {
        rect(c, '#b4dbff0a', x + 1, y + 1, 97, 98)
        stroke(c, '#0c172544', 2, x + 100, y, x, y, x, y + 98)
        for (const j of [6, 92]) rect(c, '#020d1b47', x + j, y + 6, 3, 3)
      } else {
        for (let j = 0; j < 4; j++)
          stroke(c, '#0611234d', 1, x, y, x + r() * 40 - 30, y + 18, x + r() * 45 - 12, y + 72)
      }
    }
  if (w === 0 || w === 2) {
    for (const x of [174, 426]) for (let j = 0; j < 10; j++) rect(c, '#d5dcdd33', x, 100 * j, 4, 63)
    for (let j = 0; j < 7; j++) rect(c, '#cde7ff13', 80 + j * 68, 570, 37, 81)
    for (const x of [264, 320])
      poly(
        c,
        '#fff4bd1b',
        x,
        370,
        x + 24,
        332,
        x + 48,
        370,
        x + 34,
        363,
        x + 34,
        406,
        x + 16,
        406,
        x + 16,
        363,
      )
  } else {
    ring(c, 300, 361, 152, light + '30', 4)
    ring(c, 300, 361, 141, light + '42', 1)
    poly(c, light + '12', 205, 305, 395, 305, 300, 460, 272, 416, 305, 416, 351, 331, 221, 331)
  }
  for (let i = 0; i < 2400; i++) {
    const x = r() * 600,
      y = r() * 721
    rect(c, r() > 0.5 ? '#ffffff16' : '#07142132', x, y, r() * 4, r() * 3)
  }
  for (const side of [-1, 1]) {
    c.save()
    if (side < 0) {
      c.translate(600, 0)
      c.scale(-1, 1)
    }
    for (let y = 0; y < 730; y += 84) {
      rect(c, '#122135', 0, y, 47, 85)
      rect(c, '#081326', 1, y, 35, 77)
      rect(c, '#597189', 2, y + 2, 31, 68)
      rect(c, '#30475f', 6, y + 4, 28, 59)
      rect(c, light, 32, y + 12, 3, 25)
      for (let j = 0; j < 4; j++) rect(c, '#1c304b', 0, y + 10 + 8 * j, 22, 5)
      if (w === 1 || w === 4) {
        rect(c, '#09182c', 49, y + 7, 18, 63)
        rect(c, light, 50, y + 10, 4, 53)
        glow(c, 50, y + 40, 36, light + '77')
      } else
        for (let j = 0; j < 7; j++) {
          const x = r() * 73,
            k = y + r() * 63
          poly(c, w === 5 ? '#275d41' : '#132339', x, k, x + 8, k - 19, x + 19, k - 5, x + 12, k + 10)
          poly(
            c,
            w === 3 ? '#b4f5ff' : w === 5 ? '#4a9263' : '#536579',
            x,
            k,
            x + 8,
            k - 19,
            x + 7,
            k - 2,
          )
        }
    }
    rect(c, '#7990a360', 73, 0, 3, 740)
    c.restore()
  }
  rect(c, '#0b1325', 0, 709, 600, 91)
  for (let i = 0; i < 8; i++) {
    const x = i * 75
    poly(c, '#304058', x + 2, 716, x + 13, 698, x + 67, 698, x + 73, 710, x + 73, 790, x + 3, 790)
    rect(c, '#8d9eae', x + 14, 699, 51, 4)
    rect(c, '#ffb636', x + 25, 708, 32, 4)
    for (let j = 0; j < 5; j++) rect(c, '#192737', x + 15, 730 + j * 9, 44, 4)
  }
}
function zone(c: C, z: Zone, t: number) {
  const { id, r, x, y } = z,
    col = colors[skills[id].school]
  if ([1, 10, 22].includes(id)) return
  c.save()
  c.translate(x, y)
  if ([18, 19, 21, 23].includes(id)) {
    c.scale(0.9, 0.9)
    if (id === 19) {
      for (const i of [-1, 1]) {
        rect(c, '#f0c667', i * 17 - 9, -7, 18, 13)
        ring(c, i * 19, 0, 13, '#ffc247', 3)
      }
    }
    if (id === 21) {
      poly(c, '#efe4ab', -18, -10, 13, -14, 21, -22, 20, 6, -14, 12, -21, 1)
      rect(c, '#323f5f', -13, 4, 6, 12)
    }
    rect(c, '#17283d', -12, -13, 24, 28)
    rect(c, col, -9, -9, 18, 16)
    rect(c, '#b8feff', -6, -5, 12, 4)
    if (id === 18) rect(c, '#93abd2', -4, -31, 8, 23)
    if (id === 23) ring(c, 0, 0, 9 + 13 * z.ttl, '#fe4c26', 3)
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
      c.font = '900 ' + q + 'px Rajdhani,sans-serif'
      c.textAlign = 'center'
      c.strokeStyle = '#141928'
      c.lineWidth = 3
      c.fillStyle = col
      c.strokeText(f.text, x, y - 24 - 40 * p)
      c.fillText(f.text, x, y - 24 - 40 * p)
      break
    }
    case 'bullet':
    case 'missile': {
      const s = Math.min(1, p * 1.6),
        tx = x + (x2 - x) * s,
        ty = y + (y2 - y) * s
      stroke(c, col + '77', q * 1.8, x, y, tx, ty)
      stroke(c, col, q, (tx * 3 + x) / 4, (ty * 3 + y) / 4, tx, ty)
      glow(c, tx, ty, 15, '#fffbe2ff')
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
      if (f.kind === 'boom') glow(c, x, y, q * 0.85, '#fffbe4fa')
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
  const scale = low ? 1 : Math.min(1.8, Math.max(1, window.devicePixelRatio))
  canvas.width = 600 * scale
  canvas.height = 800 * scale
  const c = canvas.getContext('2d', { alpha: false })!
  c.scale(scale, scale)
  const layer = document.createElement('canvas')
  layer.width = 600
  layer.height = 800
  background(layer.getContext('2d')!, a.m.world)
  const img = new Image()
  img.src = portrait(a.b.hero, true)
  return () => {
    c.drawImage(layer, 0, 0)
    const b = a.mobs.find((e) => e.id >= 20),
      t = a.t
    if (b) {
      const col = bosses[b.id - 20].color
      glow(c, 300, 120, 524, col + '8f')
      ring(c, 300, 164, 155 + Math.sin(t) * 21, col + '97', 5)
    }
    if (!low)
      for (let i = 0; i < 48; i++)
        rect(
          c,
          worlds[a.m.world].color + '8b',
          (i * 731 + t * 13) % 600,
          (i * 175 + t * (13 + (i % 4) * 15)) % 710,
          2,
          i % 3 ? 4 : 10,
        )
    if (a.danger) rect(c, '#fc433d81', a.danger.x - 87, 0, 174, 800)
    a.zones.forEach((z) => zone(c, z, t))
    for (const g of a.gems) {
      glow(c, g.x, g.y, 36, '#ffcb37df')
      poly(c, '#ffe370', g.x, g.y - 19, g.x + 13, g.y, g.x, g.y + 19, g.x - 13, g.y)
    }
    for (const e of a.mobs) {
      const scale = e.id >= 20 ? 2.55 : e.id >= 10 ? 1.63 : e.mini ? 0.7 : 1,
        x = e.x,
        y = e.y,
        r = 17 * scale
      c.save()
      c.translate(x, y)
      monster(c, e.id, t + e.uid, scale)
      c.restore()
      if (e.hp < e.max || e.id >= 10) {
        rect(c, '#071124', x - r, y - r - 14, r * 2, 5)
        rect(
          c,
          e.id >= 10 ? '#ffb431' : '#fc5469',
          x - r,
          y - r - 14,
          r * 2 * Math.max(0, e.hp / e.max),
          4,
        )
      }
      if (e.flash > 0) glow(c, x, y, 32 * scale, '#fffffff1')
      if (e.burn > 0 || e.poison > 0) glow(c, x, y + 10, 29, e.burn > 0 ? '#ff651edb' : '#94f341dc')
      if (e.ice > 0 || e.ward > 0 || e.uid === a.target || e.tag || e.mark > 0)
        ring(
          c,
          x,
          y,
          r + 6,
          e.ice > 0 ? '#a5eeff' : e.ward > 0 ? '#fcc45c' : e.tag ? '#83ff69' : '#ff524e',
          3,
        )
    }
    const x = a.player.x
    glow(c, x, 739, 79, '#5fc9ffeb')
    if (a.shield > 0) ring(c, x, 740, 54, '#64d8ff', 5)
    if (img.naturalWidth) c.drawImage(img, x - 42, 683, 84, 84)
    poly(c, '#263549', x - 42, 756, x - 16, 745, x + 30, 745, x + 48, 771, x + 44, 797, x - 41, 797)
    rect(c, '#deeaff', x - 24, 751, 11, 36)
    rect(c, '#ff9639', x + 10, 756, 15, 16)
    for (const f of a.fx) if (!low || f.kind !== 'number' || f.r > 18) effect(c, f, low)
  }
}
