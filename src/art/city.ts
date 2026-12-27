type C = CanvasRenderingContext2D
export function seeded(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export function poly(c: C, fill: string, ...pts: number[]) {
  c.beginPath()
  c.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
}
export function rect(c: C, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
export function stroke(c: C, color: string, w: number, ...pts: number[]) {
  c.beginPath()
  c.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
export function glow(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
export function sky(c: C, seed = 2097) {
  const rand = seeded(seed)
  const g = c.createLinearGradient(0, 0, 0, 850)
  ;['#0c3890', '#1678d0', '#39acf2', '#a7e6ff', '#f8efdb', '#ffb080'].forEach((k, i) =>
    g.addColorStop(i / 5, k),
  )
  c.fillStyle = g
  c.fillRect(0, 0, 1920, 1080)
  // Vapor banks, shaped by layered translucent lobes.
  function bank(x: number, y: number, s: number) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    for (let i = 0; i < 46; i++) {
      const x = rand() * 620 - 310,
        h = 1 - Math.abs(x) / 320,
        r = (35 + rand() * 95) * h + 12,
        y = -h * 75 * rand()
      const grad = c.createLinearGradient(x, y - r, x, y + r)
      grad.addColorStop(0, '#fffef6')
      grad.addColorStop(0.35, '#e2f5ff')
      grad.addColorStop(0.86, '#93cdf3')
      grad.addColorStop(1, '#b4e4ff')
      c.fillStyle = grad
      c.beginPath()
      c.ellipse(x, y, r * 1.46, r, 0, 0, 7)
      c.fill()
    }
    for (let i = 0; i < 95; i++) {
      const x = rand() * 660 - 330,
        y = rand() * 94 - 43
      poly(
        c,
        rand() > 0.4 ? '#ffffff43' : '#7ebcec28',
        x,
        y,
        x + rand() * 150,
        y - 6,
        x + rand() * 74,
        y + rand() * 20,
      )
    }
    c.restore()
  }
  for (let i = 0; i < 42; i++) {
    const x = rand() * 1920,
      y = rand() * 515
    stroke(c, '#ffffff28', rand() * 6, x, y, x + 150 + rand() * 400, y - 40 - rand() * 76)
  }
  // Oblique segmented rift
  c.save()
  c.translate(1304, 387)
  c.rotate(-0.33)
  c.scale(1, 0.88)
  for (let i = 0; i < 12; i++) {
    c.lineWidth = [3, 6, 23, 1, 3, 2, 8, 2, 1, 2, 7, 2][i]
    c.strokeStyle = ['#edffff99', '#68fffd8e', '#5af0ff44', '#ffffff9a'][i % 4]
    c.setLineDash(i % 3 ? [80 + rand() * 210, 6 + rand() * 90, 7, 9] : [])
    c.beginPath()
    c.arc(0, 0, 245 + i * 6, 0, Math.PI * 2)
    c.stroke()
  }
  for (let i = 0; i < 82; i++) {
    c.rotate(0.079)
    if (rand() < 0.18) continue
    poly(c, i % 5 ? '#2d7cb5ad' : '#beffffdd', -9, 270, 6, 266, 13, 271, 4, 278, -5, 277)
  }
  c.restore()
  glow(c, 1380, 298, 365, '#8fffff77')
  bank(-40, 404, 1.73)
  bank(376, 481, 0.82)
  bank(950, 537, 0.7)
  bank(1750, 408, 1.5)
  bank(1450, 508, 0.72)
  for (let i = 0; i < 30; i++) {
    const x = rand() * 1920,
      y = 115 + rand() * 480
    poly(c, '#ffffff64', x, y, x + 160 + rand() * 240, y - 50, x + 40, y - 3)
  }
  glow(c, 1180, 536, 330, '#fff4cfe9')
  // Broken towers
  for (let layer = 0; layer < 5; layer++) {
    const light = ['#b6d6e5', '#94b9d2', '#6a9fc4', '#477ba8', '#264567'][layer],
      dark = ['#95c2dd', '#7ea9ce', '#5285ae', '#2f5e8a', '#132f50'][layer]
    for (let x = -70; x < 1920;) {
      const w = 20 + rand() * (layer + 1) * 23
      const edge = Math.pow(Math.abs(1050 - x) / 1030, 2)
      const y = 570 + layer * 75 - rand() * (120 + 65 * layer) - edge * 230
      c.save()
      c.translate(x, y)
      if (rand() < 0.24) c.rotate((rand() - 0.52) * 0.31)
      rect(c, dark, 0, 12, w, 1080 - y)
      rect(c, light, x > 1120 ? 0 : w * 0.6, 12, w * 0.4, 1080 - y)
      const broken = rand() < 0.52
      for (let k = 0; k < 14; k++) {
        const top = broken ? -(rand() * 19 + k * rand() * 3) : 0
        rect(c, k < 5 ? light : dark, (w * k) / 14, top, w / 14 + 1, 15 - top)
        if (broken && rand() < 0.58) rect(c, dark, (k * w) / 14, top - 30 * rand(), 1.5, 30)
      }
      for (let i = 0; i < 4; i++)
        if (rand() < 0.5) rect(c, dark, w * rand(), -rand() * 62, rand() * 4, 80)
      for (let row = 22; row < 990 - y; row += 12 + layer * 2) {
        rect(c, dark, 0, row, w, 2.4)
        for (let k = 3; k < w - 6; k += 9)
          if (rand() < 0.54)
            rect(
              c,
              rand() < 0.04 && layer > 1 ? '#ffd389' : rand() < 0.6 ? '#cbf5ff33' : '#0b2f5029',
              k,
              row + 4,
              5,
              6,
            )
      }
      if (broken && layer > 1)
        for (let i = 0; i < 7; i++) {
          const f = rand() * w,
            h = rand() * 185
          poly(c, '#13283d59', f, 0, f + rand() * 19, 1, f + 13, h * 0.85, f - 8, h, f - 2, h * 0.54)
        }
      c.restore()
      x += w + rand() * 31
    }
    if (layer < 4) {
      const haze = c.createLinearGradient(0, 505 + layer * 44, 0, 682 + layer * 79)
      haze.addColorStop(0, '#bfecff00')
      haze.addColorStop(1, '#d0f2ffbb')
      c.fillStyle = haze
      c.fillRect(0, 510, 1920, 545)
    }
  }
  // Ruined elevated railway
  for (const side of [-1, 1]) {
    c.save()
    if (side < 0) {
      c.translate(1920, 0)
      c.scale(-1, 1)
    }
    for (let i = 0; i < 6; i++) {
      const x = 1250 + i * 114,
        y = 812 - i * 48
      rect(c, '#1e3855', x, y, 22 + i * 6, 430)
      stroke(c, '#253f5b', 11, x - 38, y + 6, x + 14, y + 104, x + 70, y - 8)
      for (let n = 0; n < 5; n++) rect(c, '#162e46', x + n * 23, y - n * 10 - 29, 3, 31)
    }
    stroke(c, '#162d4a', 24, 1190, 842, 1970, 507)
    stroke(c, '#9bbad0', 5, 1190, 829, 1970, 494)
    stroke(c, '#294e72', 3, 1190, 807, 1970, 472)
    c.restore()
  }
  glow(c, 1286, 560, 370, '#ffcc8966')
  // Dropship and fighter escorts
  function ship(x: number, y: number, s: number) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.rotate(-0.23)
    for (const k of [-42, 12]) {
      poly(c, '#e7fbff88', 100, k, 620, k + 38, 103, k + 8)
      glow(c, 100, k, 36, '#b6ffffcf')
    }
    poly(
      c,
      '#1e3c61',
      -135,
      5,
      -88,
      -27,
      -19,
      -32,
      57,
      -24,
      109,
      -50,
      89,
      -4,
      112,
      7,
      31,
      18,
      -36,
      35,
      -125,
      21,
    )
    poly(c, '#47779e', -135, 5, -87, -30, -3, -33, 55, -21, -41, 0)
    poly(c, '#214366', -54, -18, -42, -75, -25, -73, 23, -17)
    poly(c, '#122944', -59, 6, 38, -8, 122, 47, 105, 54, 20, 23)
    poly(c, '#264161', 40, -50, 113, -56, 126, -43, 114, -32, 32, -29)
    poly(c, '#152b45', 34, 6, 111, 2, 122, 11, 119, 24, 26, 30)
    stroke(c, '#5bfbff', 6, 121, 9, 119, 22)
    poly(c, '#8beaff', -122, 1, -92, -24, -56, -26, -72, -9)
    stroke(c, '#ff8040', 5, -96, 9, -57, 6)
    c.restore()
  }
  ship(1238, 310, 0.69)
  ship(1541, 204, 0.21)
  ship(1614, 228, 0.14)
  for (let i = 0; i < 16; i++) {
    const x = rand() * 1920,
      y = 190 + rand() * 362
    stroke(c, '#214669', 1.6, x - 11, y - 4, x, y, x + 7, y - 5)
  }
  // Foreground lamp masts, wires and defense rampart
  for (const x of [45, 1870]) {
    rect(c, '#13243d', x, 153, 24, 889)
    rect(c, '#35506b', x + 2, 120, 4, 411)
    rect(c, '#11243e', x - 55, 218, 124, 11)
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = '#172944'
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(x, 218 + i * 16)
      c.quadraticCurveTo(
        x + (x < 200 ? 170 : -185),
        510 + i * 12,
        x + (x < 200 ? 435 : -418),
        232 + i * 55,
      )
      c.stroke()
    }
  }
  poly(c, '#233b52', 0, 717, 488, 885, 1405, 918, 1920, 730, 1920, 1080, 0, 1080)
  for (let i = 0; i < 380; i++) {
    const x = rand() * 1920,
      y = 899 + rand() * 114 - Math.abs(x - 969) * 0.15
    poly(
      c,
      i % 2 ? '#0e2034' : '#1a314a',
      x,
      y,
      x + rand() * 50,
      y - rand() * 79,
      x + rand() * 96,
      y + 46,
      x - 44,
      y + 49,
    )
  }
  for (let i = 0; i < 4900; i++) {
    const x = rand() * 1920,
      y = rand() * 1080
    rect(c, '#ffffff36', x, y, rand() * 1.8, 1)
  }
}
