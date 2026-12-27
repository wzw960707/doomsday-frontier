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
  advancedBackdrop(c, w, r, light)
}
function advancedBackdrop(c: C, w: number, r: () => number, light: string) {
  const horizon = 132
  // Layered atmosphere and the perspective asphalt route.
  const atmosphere = c.createLinearGradient(0, 0, 0, 720)
  atmosphere.addColorStop(0, ['#07182d', '#06232d', '#35211d', '#122941', '#251d27', '#092b24', '#1d1534', '#371622'][w])
  atmosphere.addColorStop(0.55, ['#1a3449', '#15515b', '#7b503a', '#1a4e66', '#4c4246', '#2a604b', '#49316a', '#662f41'][w])
  atmosphere.addColorStop(1, '#050a13')
  c.fillStyle = atmosphere
  c.fillRect(0, 0, 600, 800)
  const roadPath = () => {
    c.beginPath()
    c.moveTo(112, horizon)
    c.lineTo(488, horizon)
    c.lineTo(600, 714)
    c.lineTo(0, 714)
    c.closePath()
  }
  c.save()
  roadPath()
  c.clip()
  const asphalt = c.createLinearGradient(0, horizon, 0, 714)
  asphalt.addColorStop(0, '#304852')
  asphalt.addColorStop(0.38, '#1d303b')
  asphalt.addColorStop(1, '#101b26')
  c.fillStyle = asphalt
  c.fillRect(0, horizon, 600, 590)
  for (let i = 0; i < 18; i++) {
    const y = horizon + Math.pow((i + 1) / 19, 1.75) * 580
    stroke(c, i % 3 ? '#c4e8ed1a' : '#bde8e83a', i % 3 ? 1 : 2, 0, y, 600, y + (r() - 0.5) * 3)
  }
  for (const x of [192, 300, 408]) {
    stroke(c, '#bfe6ed2b', 1, 300, horizon, x, 714)
    stroke(c, '#06121e88', 3, 300, horizon, x + (x - 300) * 1.02, 714)
  }
  // Perspective lane markings and an old crosswalk.
  for (const y of [218, 390, 575])
    for (let i = 0; i < 8; i++) {
      const x = 61 + i * 69 + (r() - 0.5) * 10
      poly(c, '#e4e5d53b', x, y, x + 39, y + 4, x + 33, y + 15, x - 4, y + 10)
    }
  for (let i = 0; i < 14; i++) {
    const x = r() * 600,
      y = horizon + 22 + r() * 555,
      rx = 8 + r() * 31,
      ry = 2 + r() * 8
    c.fillStyle = i % 3 ? '#050c1477' : '#7ce8f229'
    c.beginPath()
    c.ellipse(x, y, rx, ry, r() * 3.14, 0, Math.PI * 2)
    c.fill()
    if (i % 3 === 0) stroke(c, '#a9efff55', 1, x - rx, y, x + rx, y)
  }
  // Cracks, blast scars and metal expansion joints give the road a readable material grain.
  for (let i = 0; i < 19; i++) {
    const x = r() * 600,
      y = horizon + 35 + r() * 540
    stroke(c, '#050d17b8', 2, x, y, x + r() * 20 - 10, y + 12 + r() * 30, x + r() * 40 - 20, y + 22 + r() * 55)
  }
  for (const y of [274, 465, 642]) {
    stroke(c, '#9cc6ca35', 3, 0, y, 600, y + (r() - 0.5) * 4)
    stroke(c, '#07131f66', 1, 0, y + 5, 600, y + 4)
  }
  c.restore()
  stroke(c, '#d8f5f333', 3, 112, horizon, 0, 714)
  stroke(c, '#d8f5f333', 3, 488, horizon, 600, 714)
  // Broken buildings are asymmetrical so the player can read the route and the horizon.
  for (const side of [-1, 1] as const) {
    const xs = side < 0 ? [2, 39, 78, 115] : [485, 522, 560, 597]
    xs.forEach((x, i) => {
      const y = 248 + i * 14 + r() * 35,
        ww = 32 + r() * 38,
        hh = 205 + r() * 220
      c.save()
      c.translate(x, y)
      if (r() > 0.68) c.rotate((r() - 0.5) * 0.12 * side)
      poly(c, '#091725', 0, 0, ww, -r() * 21, ww * 0.9, hh, -ww * 0.08, hh)
      rect(c, '#1c3447', 4, 7, ww * 0.8, hh - 10)
      rect(c, '#294558', ww * 0.7, 10, ww * 0.22, hh - 13)
      for (let row = 20; row < hh - 10; row += 16 + r() * 8) {
        rect(c, '#0b1b2c', 5, row, ww * 0.77, 2)
        for (let k = 8; k < ww * 0.74; k += 12 + r() * 9)
          if (r() > 0.3) rect(c, r() > 0.92 ? '#ffd36cbb' : light + '3d', k, row + 4, 6, 7)
      }
      if (r() > 0.35) {
        poly(c, '#14283b', 0, 0, ww * 0.3, -22 - r() * 24, ww * 0.51, -4, ww * 0.66, -17, ww, -r() * 20)
        stroke(c, light + '77', 2, ww * 0.08, 8, ww * 0.84, 1)
      }
      for (let k = 0; k < 3; k++) {
        const px = r() * ww,
          py = r() * Math.min(hh, 120)
        stroke(c, '#050b14aa', 2, px, py, px + r() * 18 - 9, py + 18 + r() * 34)
      }
      c.restore()
    })
  }
  // World one and two get dedicated silhouettes while the remaining chapters have their own color language.
  c.save()
  if (w === 0) {
    rect(c, '#081321e8', 0, 163, 600, 25)
    rect(c, '#30495a', 0, 188, 600, 8)
    for (const x of [43, 557]) {
      rect(c, '#12263a', x - 6, 180, 12, 524)
      poly(c, '#29465a', x - 32, 175, x + 32, 175, x + 17, 190, x - 17, 190)
      glow(c, x, 194, 18, '#68ddff66')
      rect(c, '#ffc857', x - 3, 197, 6, 9)
    }
    rect(c, '#c89d4c', 16, 239, 60, 19)
    rect(c, '#101c2a', 20, 242, 52, 12)
    stroke(c, '#ffd56a', 2, 25, 248, 67, 248)
  } else if (w === 1) {
    rect(c, '#0a2b39', 0, 155, 600, 18)
    for (let x = 18; x < 600; x += 49) {
      rect(c, '#1b5863', x, 174, 29, 120)
      rect(c, light + '29', x + 4, 180, 21, 85)
      stroke(c, '#60fff078', 2, x + 2, 289, x + 26, 289)
    }
    for (const x of [52, 548]) {
      stroke(c, '#4de4d888', 7, x, 170, x + (x < 300 ? 74 : -74), 710)
      stroke(c, '#b1fff077', 2, x + (x < 300 ? 4 : -4), 177, x + (x < 300 ? 78 : -78), 710)
    }
    for (const x of [112, 488]) {
      ring(c, x, 225, 34, '#57ffe766', 2)
      glow(c, x, 225, 15, '#47f6d833')
      rect(c, '#b9fff0', x - 3, 218, 6, 14)
    }
  } else if (w === 2) {
    for (const x of [74, 526]) {
      c.fillStyle = '#57402d'
      c.beginPath()
      c.ellipse(x, 410, 42, 86, 0, 0, Math.PI * 2)
      c.fill()
      stroke(c, '#d5904d77', 3, x - 35, 410, x + 35, 410)
      rect(c, '#bc7c42', x - 11, 324, 22, 7)
    }
    for (const x of [34, 566]) {
      stroke(c, '#dca54c88', 4, x, 205, x, 650)
      for (let y = 240; y < 650; y += 44) rect(c, '#ffcd62', x - 8, y, 16, 4)
    }
  } else if (w === 3) {
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const x = side < 0 ? 32 + i * 18 : 568 - i * 18,
          y = 240 + i * 55
        poly(c, '#b9ecff55', x, y - 50, x + side * 18, y, x, y + 37, x - side * 11, y - 9)
        stroke(c, '#d8f8ff9a', 2, x, y - 48, x, y + 33)
      }
  } else if (w === 4) {
    stroke(c, '#b95c4788', 12, 44, 225, 556, 225)
    stroke(c, '#ff9a5d55', 3, 44, 218, 556, 218)
    for (const x of [88, 512]) {
      rect(c, '#293846', x - 8, 217, 16, 462)
      for (let y = 250; y < 680; y += 72) rect(c, '#ef8b4b', x - 17, y, 34, 5)
    }
  } else if (w === 5) {
    for (const x of [36, 564]) {
      stroke(c, '#315d44', 17, x, 150, x + (x < 300 ? 28 : -28), 710)
      for (let y = 210; y < 680; y += 58) poly(c, '#7fb864', x, y, x + (x < 300 ? 42 : -42), y - 19, x + (x < 300 ? 12 : -12), y + 20)
    }
    for (let i = 0; i < 9; i++) glow(c, r() * 600, 230 + r() * 430, 8 + r() * 15, '#9df58c44')
  } else if (w === 6) {
    c.setLineDash([22, 10, 4, 9])
    ring(c, 300, 284, 115, '#bd88ff77', 3)
    ring(c, 300, 284, 76, '#5bd8ff5c', 2)
    c.setLineDash([])
    for (let i = 0; i < 8; i++) {
      const x = i % 2 ? 75 : 525,
        y = 180 + i * 61
      poly(c, '#342260', x, y, x + (x < 300 ? 28 : -28), y - 19, x + (x < 300 ? 9 : -9), y + 31)
      glow(c, x, y, 19, '#b889ff66')
    }
  } else {
    rect(c, '#381d2e', 0, 182, 600, 9)
    for (const x of [52, 548]) {
      stroke(c, '#ff496f88', 8, x, 180, x + (x < 300 ? 55 : -55), 710)
      stroke(c, '#ffbd7a66', 2, x + (x < 300 ? 5 : -5), 180, x + (x < 300 ? 60 : -60), 710)
    }
    for (let i = 0; i < 8; i++) {
      const x = r() * 600,
        y = 160 + r() * 270
      ring(c, x, y, 12 + r() * 28, '#ff6e7860', 2)
    }
  }
  c.restore()
  // Foreground defense apron, cables and warning paint sit beneath the dynamic modules.
  rect(c, '#07121f', 0, 702, 600, 98)
  poly(c, '#1b3043', 0, 708, 120, 680, 290, 696, 450, 676, 600, 705, 600, 800, 0, 800)
  for (let i = 0; i < 18; i++) {
    const x = r() * 600,
      y = 720 + r() * 72
    stroke(c, i % 2 ? '#294459' : '#0a1726', 2 + r() * 3, x, y, x + 19 + r() * 33, y - 8 - r() * 14)
  }
  // A dim pulse marks the rift entrance and keeps the top lane readable.
  glow(c, 300, 38, 150, light + '1f')
  stroke(c, light + '75', 3, 235, 28, 270, 49, 300, 24, 334, 49, 371, 26)
  stroke(c, '#e8ffff99', 1, 235, 34, 270, 55, 300, 30, 334, 55, 371, 32)
  for (let i = 0; i < 220; i++) {
    const x = r() * 600,
      y = r() * 710
    rect(c, i % 5 ? '#d2f7ff18' : light + '35', x, y, 1 + r() * 2, 1 + r() * 3)
  }
}

function drawDefense(c: C, a: Arena, t: number) {
  const integrity = Math.max(0, Math.min(1, a.hp / Math.max(1, a.max) * 0.62 + a.core / 100 * 0.38))
  for (let i = 0; i < 6; i++) {
    const x = 8 + i * 100,
      y = 718
    c.save()
    c.translate(x, y)
    // Armored modular plate with a visible amber hazard band.
    poly(c, '#0b1726', 0, 15, 8, 3, 76, 3, 84, 15, 78, 79, 6, 79)
    poly(c, integrity > 0.6 ? '#29455a' : '#3b2d38', 5, 15, 12, 7, 72, 7, 79, 17, 73, 73, 11, 73)
    rect(c, '#0a1320', 10, 22, 64, 45)
    rect(c, integrity > 0.45 ? '#304b60' : '#55333a', 13, 25, 58, 3)
    for (let k = 0; k < 4; k++) rect(c, k % 2 ? '#102234' : '#1e3448', 14, 34 + k * 8, 56, 4)
    for (let k = 0; k < 7; k++) rect(c, k % 2 ? '#f5bd43' : '#1d2732', 8 + k * 11, 11, 9, 5)
    // Energy emitter and compact sentry turret.
    c.fillStyle = '#091622'
    c.beginPath()
    c.arc(42, 26, 10, 0, Math.PI * 2)
    c.fill()
    glow(c, 42, 26, 18, '#5edfff55')
    ring(c, 42, 26, 8, '#79eaffb8', 2)
    rect(c, '#a9f8ff', 39, 21, 6, 10)
    poly(c, '#172d42', 30, 5, 53, 5, 57, 15, 27, 15)
    rect(c, '#60869e', 35, 4, 14, 4)
    stroke(c, '#c5f7ff', 2, 42, 5, 42, -3)
    if (integrity < 0.78) {
      stroke(c, '#d3e9df9a', 2, 18, 29, 30, 42, 24, 60, 38, 68)
      stroke(c, '#8baeb377', 1, 57, 25, 47, 39, 54, 55)
    }
    if (integrity < 0.46) {
      glow(c, 65, 57, 13, '#ff693b55')
      stroke(c, '#ffbd6b', 2, 65, 63, 62, 53, 69, 46)
      if (Math.floor(t * 8 + i) % 3 === 0) {
        rect(c, '#fff4bc', 66 + Math.sin(t * 21 + i) * 6, 39 - (t * 31 + i * 7) % 25, 2, 5)
        rect(c, '#ff7048', 61 + Math.cos(t * 17 + i) * 7, 48 - (t * 21 + i * 5) % 17, 2, 4)
      }
    }
    c.restore()
  }
  stroke(c, '#6b91a76d', 2, 0, 707, 600, 707)
  rect(c, '#f2b83f8c', 0, 704, 600, 3)
}
function drawShieldShell(c: C, x: number, y: number, t: number, value: number) {
  const strength = Math.min(1, value / 100)
  if (strength <= 0) return
  const radius = 51 + Math.sin(t * 2.4) * 2
  c.save()
  c.translate(x, y)
  c.globalAlpha = 0.22 + strength * 0.18
  c.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3
    const px = Math.cos(a) * radius,
      py = Math.sin(a) * radius * 0.72
    if (!i) c.moveTo(px, py)
    else c.lineTo(px, py)
  }
  c.closePath()
  c.fillStyle = '#4edbff16'
  c.fill()
  c.strokeStyle = '#86eaffb8'
  c.lineWidth = 2.4
  c.stroke()
  c.globalAlpha = 0.7
  c.setLineDash([10, 7])
  ring(c, 0, 0, radius + 5, '#54d9ffb0', 2)
  c.setLineDash([])
  c.globalAlpha = 0.38
  for (let i = 0; i < 6; i++) {
    const a = t * 0.7 + (i * Math.PI) / 3
    stroke(c, '#d8fbff', 1.5, Math.cos(a) * 34, Math.sin(a) * 25, Math.cos(a + 0.24) * 48, Math.sin(a + 0.24) * 34)
  }
  c.restore()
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
      const tailX = tx - (x2 - x) * 0.16,
        tailY = ty - (y2 - y) * 0.16
      stroke(c, col + '33', q * 3.2, x, y, tailX, tailY)
      stroke(c, col + '99', q * 1.8, tailX, tailY, tx, ty)
      stroke(c, '#fff8ce', Math.max(1.5, q * 0.58), tailX, tailY, tx, ty)
      glow(c, tx, ty, q > 5 ? 22 : 14, '#fffbe2ff')
      if (f.kind === 'missile') {
        c.save()
        c.globalAlpha = a * 0.8
        ring(c, tx, ty, 6 + 12 * p, col, 2)
        c.restore()
      }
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
    drawDefense(c, a, t)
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
      for (let y = -24; y < 800; y += 24) stroke(c, '#ffb05b99', 2, left, y + (t * 48) % 24, right, y + 10 + (t * 48) % 24)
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
      c.save()
      c.translate(x, y)
      monster(c, e.id, t + e.uid, scale)
      c.restore()
      if (e.hp < e.max * 0.72 || e.id >= 10) {
        rect(c, '#050d1bdf', x - r - 2, y - r - 17, r * 2 + 4, e.id >= 10 ? 8 : 6)
        stroke(c, e.id >= 20 ? '#ffd36a' : e.id >= 10 ? '#ffb431' : '#8eb8c9', 1, x - r - 2, y - r - 17, x + r + 2, y - r - 17)
        rect(
          c,
          e.id >= 20 ? '#ff5c5c' : e.id >= 10 ? '#ffb431' : e.burn > 0 ? '#ff884e' : e.poison > 0 ? '#98e85b' : '#fc5469',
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
        glow(c, x, y, 32 * scale, '#fffffff1')
        c.save()
        c.globalAlpha = Math.min(0.8, e.flash * 7)
        ring(c, x, y, r + 4, '#ffffff', 3)
        c.restore()
      }
      if (e.burn > 0 || e.poison > 0) glow(c, x, y + 10, 29, e.burn > 0 ? '#ff651edb' : '#94f341dc')
      if (e.uid === a.target) {
        c.save()
        c.setLineDash([5, 4])
        ring(c, x, y, r + 13, '#f4fbff', 2)
        c.setLineDash([])
        stroke(c, '#f4fbff', 2, x - r - 18, y, x - r - 7, y, x - r - 7, y - 11)
        c.restore()
      }
      if (e.ice > 0 || e.ward > 0 || e.tag || e.mark > 0)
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
    glow(c, x, 739, 55, '#5fc9ff55')
    if (img.naturalWidth) c.drawImage(img, x - 42, 683, 84, 84)
    poly(c, '#263549', x - 42, 756, x - 16, 745, x + 30, 745, x + 48, 771, x + 44, 797, x - 41, 797)
    rect(c, '#deeaff', x - 24, 751, 11, 36)
    rect(c, '#ff9639', x + 10, 756, 15, 16)
    if (a.shield > 0) drawShieldShell(c, x, 740, t, a.shield)
    for (const f of a.fx) if (!low || f.kind !== 'number' || f.r > 18) effect(c, f, low)
  }
}
