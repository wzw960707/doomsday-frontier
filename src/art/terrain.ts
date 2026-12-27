import { worlds } from '../content/world'
import { glow, poly, rect, seeded, stroke } from './city'
import { type Brush, type Pigment, path, surface, tint } from './paint'

const atmospheres = [
  ['#112336', '#617e93', '#f4b675', '#35485b', '#142334'],
  ['#051524', '#13505d', '#7bffe2', '#234651', '#091925'],
  ['#462936', '#d07f53', '#ffeba1', '#855544', '#32222a'],
  ['#0c2033', '#4175a2', '#c7f6ff', '#507693', '#162b41'],
  ['#220f21', '#985440', '#ffc670', '#523337', '#1f1724'],
  ['#081f25', '#285e54', '#c1ef91', '#234040', '#0c1924'],
  ['#0b102d', '#522f85', '#ff97fa', '#412f63', '#161432'],
  ['#260d24', '#9c2137', '#ffd39c', '#533040', '#210f1f'],
]
type Random = () => number
function wash(c: Brush, color: Pigment, x: number, y: number, w: number, h: number) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function softSpeck(c: Brush, color: string, x: number, y: number, radius: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, Math.max(1, radius * 3))
  g.addColorStop(0, color)
  g.addColorStop(0.38, color.slice(0, 7) + '66')
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, Math.max(0.35, radius), 0, Math.PI * 2)
  c.fill()
}
// Deterministic multiscale aggregate. Build a tile in CPU memory once instead
// of reading back a whole GPU canvas, and vary the stretch for brushed steel.
function grain(c: Brush, r: Random, lab: boolean) {
  const tile = surface(384, 384),
    image = tile.createImageData(384, 384)
  for (let i = 0; i < image.data.length; i += 4) {
    const light = r() < 0.46
    image.data[i] = light ? 207 : 0
    image.data[i + 1] = light ? 226 : 4
    image.data[i + 2] = light ? 235 : 14
    image.data[i + 3] = Math.floor((9 + r() * r() * 44) * (lab ? 0.68 : 1))
  }
  tile.putImageData(image, 0, 0)
  const texture = c.createPattern(tile.canvas, 'repeat')!
  texture.setTransform(new DOMMatrix().scale(lab ? 1.7 : 0.52, 0.5))
  c.fillStyle = texture
  c.fillRect(0, 0, 600, 800)
}
function skyline(c: Brush, r: Random, w: number) {
  const [sky, fog, sun] = atmospheres[w],
    light = worlds[w].color
  wash(c, tint(c, 0, -12, 0, 187, sky, fog, sun, sky), 0, 0, 600, 800)
  glow(c, 353, 93, 148, sun + 'a6')
  for (let i = 0; i < 90; i++) {
    const x = r() * 600,
      y = r() * 155
    c.save()
    c.translate(x, y)
    c.scale(3, 0.6)
    glow(c, 0, 0, 15 + 28 * r(), (i % 3 ? sky : fog) + '59')
    c.restore()
  }
  // Each layer has its own perspective, rubble line, missing floors and exposed rebar.
  for (let layer = 0; layer < 3; layer++) {
    const fill = [fog, sky, '#091525'][layer]
    for (let x = -22; x < 610;) {
      const width = 12 + r() * 28 + layer * 7
      const y = 118 - (0.14 + Math.abs(x - 322) / 300) * (48 + 118 * r()) + layer * 6
      c.save()
      c.translate(x, y)
      c.rotate((r() - 0.5) * (layer === 2 ? 0.28 : 0.07))
      c.globalAlpha = 0.48 + layer * 0.21
      if (w === 2 || w === 3 || w === 6) {
        poly(c, fill, 0, 180, width * 0.3, -14, width * 0.46, 9, width * 0.66, 1, width * 2, 120)
        poly(c, sun + '48', width * 0.3, -14, width * 0.6, 61, width * 0.45, 16)
      } else {
        const h = 208 - y
        poly(
          c,
          fill,
          0,
          h,
          0,
          6,
          width * 0.31,
          -4,
          width * 0.47,
          9,
          width * 0.61,
          2,
          width,
          -5,
          width,
          h,
        )
        poly(c, '#03091866', width * 0.64, 2, width, -5, width, h, width * 0.63, h)
        for (let j = 0; j < 6; j++) {
          const px = r() * width
          stroke(c, fill, 0.5 + r() * 1.3, px, 9, px, -r() * 25)
        }
        for (let k = 9; k < h; k += 6 + r() * 4) {
          if (r() > 0.27) rect(c, '#0108168a', 2, k, width * 0.86, 2 + r() * 2)
          if (r() > 0.42)
            rect(
              c,
              r() > 0.73 ? '#ffa250ae' : light + '45',
              r() * width * 0.48,
              k,
              1 + r() * width * 0.32,
              1 + r(),
            )
        }
        stroke(c, sun + '5c', 1, width * 0.65, 2, width * 0.65, h)
        if (width > 32 && r() > 0.54) {
          stroke(c, fill, 1.2, 8, 4, 9, -34)
          glow(c, 9, -34, 5, '#ff4533dd')
        }
      }
      c.restore()
      x += width * (0.78 + r() * 0.7)
    }
    wash(c, tint(c, 0, 33, 0, 171, sky + '00', fog + '69', sun + '9a'), 0, 29, 600, 159)
  }
}
function gantry(c: Brush, x: number, y: number, span: number, angle: number, light: string) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const reverse = span < 0
  if (reverse) c.scale(-1, 1)
  const len = Math.abs(span)
  const metal = tint(c, 0, -16, 0, 14, '#94a1a9', '#142637', '#394555', '#060e1d')
  for (let i = 3; i < len - 25; i += 28) {
    stroke(c, '#0a1825', 4, i, 1, i + 14, -14, i + 28, 1)
    stroke(c, '#94b9cb91', 0.85, i + 1, 0, i + 14, -13)
    if (i % 3) stroke(c, '#203542', 1, i, -21, i, 0)
  }
  stroke(c, '#0b1523', 2, 0, -14, len - 12, -14)
  stroke(c, '#577082', 1, 0, -21, len - 22, -21)
  path(c, `M0 0H${len}l-14 6 3 4 -14 3 2 4H0Z`, metal, '#040d18', 2)
  stroke(c, '#93a6ae', 1.6, 0, 1, len - 3, 1)
  for (let j = 8; j < len - 20; j += 11)
    poly(c, j % 2 ? '#101827' : '#db9441', j, 3, j + 9, 3, j + 4, 8, j - 5, 8)
  for (let j = 0; j < 4; j++)
    path(
      c,
      `M${len - 17 - j * 9} 11q${j * 4} ${48 - j * 6} ${22 + j * 2} ${21 + j * 6}`,
      null,
      '#091727',
      1.3,
    )
  glow(c, len - 19, 10, 19, light + '8a')
  rect(c, '#fff8d7', len - 24, 9, 9, 2)
  c.restore()
}
function flood(c: Brush, x: number, y: number, dir: number, col: string) {
  c.save()
  c.translate(x, y)
  c.rotate(dir)
  for (let k = 0; k < 5; k++) {
    const width = 22 + 9 * k
    path(c, `M-4 0H4L${width} 240H-${width}Z`, tint(c, 0, 0, 0, 240, col + '36', col + '0f', col + '00'))
  }
  glow(c, 0, 0, 27, col + 'bb')
  rect(c, '#fffee3', -7, -2, 14, 4)
  c.restore()
}
function gouge(c: Brush, x: number, y: number, r: Random, col: string, side: number, depth = 0) {
  const pts = [x, y]
  for (let k = 0; k < (depth ? 5 : 11); k++) {
    x += side * (r() * 15 - 2)
    y += r() * 16 - 4
    pts.push(x, y)
    if (!depth && r() < 0.21) gouge(c, x, y, r, col, -side, 1)
  }
  stroke(c, '#020a12ba', depth ? 1.5 : 4, ...pts)
  if (!depth) {
    stroke(c, col + '42', 6, ...pts)
    stroke(c, col + 'df', 1.3, ...pts)
  }
}
function highway(c: Brush, r: Random, w: number) {
  const [, , sun, mid, low] = atmospheres[w],
    light = worlds[w].color
  const lab = w === 1 || w === 4
  wash(c, tint(c, 0, 147, 0, 725, mid, low, mid, low, '#08121e'), 0, 145, 600, 606)
  for (let i = 0; i < 1200; i++) {
    const x = r() * 600,
      y = 149 + r() * 556,
      s = 1 + (y - 140) / 250
    poly(
      c,
      i % 2 ? '#11122322' : '#b9d4e30a',
      x,
      y,
      x + 26 * s,
      y - 6 * s,
      x + 8 * s,
      y + r() * 16 * s,
      x - r() * 30,
      y + 4,
    )
  }
  // A torn median, embedded drains and lines converging at the hazy entrance.
  for (const d of [-1, 1]) {
    for (const lane of [52, 153, 219]) {
      const p = (y: number) => 300 + d * lane * (0.6 + (y - 145) * 0.00145)
      for (let y = 150; y < 694;) {
        const len = 6 + (y - 140) * 0.052
        if (r() > 0.08)
          stroke(
            c,
            lane === 219 ? '#ffc0628a' : lane === 153 ? '#0c112194' : '#e4eddb45',
            len * 0.15,
            p(y),
            y,
            p(y + len),
            y + len,
          )
        y += len * (lane === 52 ? 1.75 : 1.12)
      }
    }
    for (let j = 0; j < 3; j++)
      stroke(
        c,
        j === 1 ? light + '44' : '#0308176e',
        j === 1 ? 1.4 : 4,
        300 + d * (130 + j * 4),
        148,
        300 + d * (296 + j * 7),
        713,
      )
  }
  for (let i = 0; i < 11; i++) {
    const y = 170 + Math.pow(i / 10, 1.72) * 508
    if (lab || i % 3 === 0) {
      stroke(c, '#040c16a8', 1 + i * 0.13, 0, y, 600, y)
      stroke(c, '#cbe9fa45', 0.9, 0, y + 2, 600, y + 2)
    }
    if (lab)
      for (const side of [-1, 1]) {
        const x = 300 + side * (119 + i * 11)
        for (let k = 0; k < 9; k++)
          stroke(c, '#040a12b3', 2, x + k * 4, y + 6, x + k * 4 + side * 4, y + 13 + i)
        rect(c, light + '71', x - 11, y + 4, 19, 2)
      }
  }
  if (!lab)
    for (let i = 0; i < 10; i++) {
      const x = 70 + i * 47
      poly(c, '#ffebbd28', x, 484, x + 28, 484, x + 24, 501, x - 7, 501)
    }
  // Blotchy wet patches with broken, vertically stretched light reflections.
  for (let i = 0; i < 24; i++) {
    const x = 27 + r() * 546,
      y = 172 + r() * 516,
      rx = 12 + r() * 62,
      ry = 4 + r() * 19
    c.save()
    c.translate(x, y)
    c.scale(rx, ry)
    c.beginPath()
    for (let k = 0; k < 34; k++) {
      const a = (k * 2 * Math.PI) / 34,
        sz = 0.56 + r() * 0.55
      c.lineTo(Math.cos(a) * sz, Math.sin(a) * sz)
    }
    c.closePath()
    c.clip()
    wash(c, tint(c, 0, -1, 0, 1, '#060d1ab7', mid + 'b8', '#030b1aaa'), -1.1, -1.1, 2.2, 2.2)
    const col = i % 3 ? light : sun
    wash(c, tint(c, -0.7, 0, 0.5, 0, col + '00', col + '44', col + '00'), -1, -1, 2, 2)
    for (let k = 0; k < 18; k++)
      softSpeck(c, k % 3 ? '#0a1b28a1' : col + '73', r() * 1.7 - 1, r() * 2 - 1, 0.18 + r() * 0.22)
    c.restore()
  }
  for (let i = 0; i < 27; i++) {
    const side = i % 2 ? 1 : -1
    gouge(c, 300 - side * (80 + r() * 211), 165 + r() * 480, r, i % 4 ? '#152437' : light, side)
  }
  for (let i = 0; i < 9600; i++) {
    const x = r() * 600,
      y = 155 + r() * 554,
      size = (y / 720 + 0.45) * r()
    softSpeck(c, i % 3 ? '#01091455' : '#c0d6df47', x, y, Math.max(0.3, size * (lab ? 2.4 : 1.3)))
  }
  wash(c, tint(c, 0, 141, 0, 335, sun + '50', mid + '18', low + '00'), 0, 141, 600, 194)
}
function cityBridge(c: Brush, r: Random, light: string) {
  gantry(c, -18, 88, 248, 0.16, light)
  gantry(c, 624, 99, -211, -0.1, '#ff8334')
  for (const [x, y] of [
    [93, 119],
    [521, 121],
  ]) {
    path(
      c,
      `M${x - 26} ${y}h54l-16 20v104h-24V${y + 21}Z`,
      tint(c, x - 12, 0, x + 12, 0, '#071021', '#546272', '#122031'),
    )
    for (let j = 0; j < 7; j++)
      path(
        c,
        `M${x} ${y}q${(x === 93 ? 1 : -1) * (67 + r() * 50)} ${37 + r() * 51} ${x === 93 ? 140 : -118} ${-2 + r() * 24}`,
        null,
        '#101520',
        0.75 + r(),
      )
  }
  path(c, 'M17 203L128 195 129 235 17 242Z', '#1a3641', '#93b4b6', 2)
  c.save()
  c.translate(27, 232)
  c.rotate(-0.068)
  c.font = '900 35px sans-serif'
  c.fillStyle = '#e8ddc7'
  c.fillText('09', 0, 0)
  poly(c, '#e9883f', 52, -17, 68, -17, 68, -24, 84, -12, 68, -1, 68, -9, 52, -9)
  c.restore()
  // Exposed, hanging power cables taper into the fog.
  for (let i = 0; i < 4; i++)
    path(
      c,
      `M-6 ${125 + i * 14}Q110 ${314 + i * 6} 196 126M601 ${137 + i * 13}Q541 ${286 + i * 23} 467 137`,
      null,
      '#081124',
      1 + i * 0.44,
    )
}
function labVault(c: Brush, light: string) {
  wash(c, tint(c, 0, 0, 0, 203, '#020b15', '#133645', '#051920'), 0, 0, 600, 146)
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 41,
      y = i * 17 - 22
    const frame = `M${x} 182V${y + 55}l52 -52H${548 - x}l52 52V182`
    path(c, frame, null, '#041522', 26)
    path(c, frame, null, '#295266', 18)
    path(c, frame, null, '#102c37', 11)
    path(c, frame, null, light + '85', 1)
    rect(c, '#b3fff7', 263, y, 74, 4)
    glow(c, 300, y, 62, light + '55')
  }
  path(
    c,
    'M219 147V93L246 65H354L381 93V147Z',
    tint(c, 222, 0, 378, 0, '#0d1723', '#185967', '#030b11', '#195566', '#0a1721'),
    '#071322',
    7,
  )
  stroke(c, light, 3, 222, 143, 222, 94, 247, 69, 353, 69, 378, 93, 378, 143)
  stroke(c, '#b2ffed', 2, 300, 72, 300, 142)
  c.font = '900 25px sans-serif'
  c.fillStyle = '#bffdee'
  c.fillText('02', 251, 118)
  glow(c, 301, 139, 77, light + '96')
}
function labSide(c: Brush, r: Random, light: string) {
  for (let i = 0; i < 3; i++) {
    const x = 75 - i * 39,
      y = 174 + i * 123
    c.save()
    c.translate(x, y)
    c.scale(1 + i * 0.21, 1 + i * 0.21)
    for (let j = 0; j < 3; j++) {
      path(c, `M${j * 9} 11Q${r() * 80} -89 -123 -97`, null, j % 2 ? '#21404d' : '#06101a', 7)
    }
    const tube = 'M0 8L8 0H47L54 8V106L45 117H7L0 103Z'
    path(
      c,
      tube,
      tint(c, 0, 0, 54, 0, '#05131c', '#188581', '#0b3945', '#117b77', '#021627'),
      '#04111b',
      9,
    )
    glow(c, 27, 68, 54, light + '76')
    path(
      c,
      'M13 104C35 78 4 54 21 35Q23 14 37 30C42 48 25 39 39 65Q16 56 27 84L31 97 23 82Z',
      '#041520ba',
    )
    for (let k = 0; k < 22; k++) softSpeck(c, '#cbffed9c', 4 + r() * 43, 12 + r() * 87, 0.7)
    path(c, 'M7 14V93M11 14V56M45 24V78', null, '#cafff593', 1.5)
    for (const k of [2, 97]) {
      wash(c, tint(c, 0, k, 0, k + 15, '#647983', '#081621', '#274248', '#05111e'), -5, k, 64, 15)
      rect(c, '#8cfff3', 9, k + 6, 35, 1.8)
    }
    c.restore()
  }
}
function landmark(c: Brush, r: Random, w: number, light: string) {
  for (let i = 0; i < 6; i++) {
    c.save()
    c.translate(48 - i * 6, 220 + i * 79)
    c.rotate((r() - 0.5) * 0.3)
    if (w === 5) {
      for (let k = 0; k < 6; k++) {
        const vine = `M0 140Q${r() * 100} 43 ${r() * 112} ${-10 - r() * 86}`
        path(c, vine, null, '#081521', 16)
        path(c, vine, null, k % 2 ? '#1b483e' : '#224839', 10)
        path(c, vine, null, light + '84', 1.3)
        glow(c, 22 + r() * 24, -28, 21, light + '82')
      }
    } else if (w === 3 || w === 6) {
      for (let k = 0; k < 4; k++) {
        const x = 20 + r() * 58,
          h = 36 + r() * 94
        poly(c, light + '98', 0, 20, x, -h, x + 6, 12, 42, 27)
        poly(c, '#111837ae', x, -h, x + 6, 12, 42, 27)
        stroke(c, '#defaffae', 1, 0, 20, x, -h)
      }
    } else if (w === 2 || w === 4) {
      const g = tint(c, -38, 0, 47, 0, '#090d17', '#92705a', '#524341', '#0d141e')
      wash(c, g, -42, -96, 88, 112)
      for (let j = 0; j < 3; j++) {
        rect(c, '#101324', -46, -86 + j * 32, 96, 11)
        rect(c, light, -42, -85 + j * 32, 85, 2)
      }
      if (w === 4) glow(c, 48, 0, 40, '#ff691c99')
    } else if (w === 7) {
      path(c, 'M-30 97L0-101 49-48 64 4 19-25 39 49Z', '#0c1020', '#ff4347', 3)
      glow(c, 38, -39, 58, light + '90')
    }
    c.restore()
  }
}
function shoulder(c: Brush, r: Random, w: number, light: string) {
  const [, fog] = atmospheres[w]
  poly(c, '#060d1b99', 0, 146, 162, 147, 15, 710, 0, 710)
  for (let j = 0; j < 320; j++) {
    const y = 165 + r() * 551,
      x = r() * (122 - 0.13 * (y - 165)),
      s = 2 + r() * 13
    poly(
      c,
      '#030817',
      x - s,
      y,
      x - s * 0.7,
      y - s * 0.53,
      x + s * 0.2,
      y - s,
      x + s,
      y - 1,
      x + s * 0.6,
      y + 5,
    )
    poly(
      c,
      j % 4 ? '#3e4856' : fog,
      x - s * 0.6,
      y - s * 0.58,
      x + s * 0.2,
      y - s,
      x + s * 0.7,
      y - s * 0.45,
      x,
      y - s * 0.43,
    )
  }
  if (w === 1) labSide(c, r, light)
  else if (w !== 0) landmark(c, r, w, light)
  for (let j = 0; j < 3; j++) {
    const x = 91 - j * 34,
      y = 273 + j * 164
    stroke(c, '#060c14', 10, x - 17, y + 49, x + 7, y - 54, x + 38, y - 60)
    stroke(c, '#6d8092', 1.5, x - 13, y + 49, x + 11, y - 51, x + 38, y - 58)
    flood(c, x + 35, y - 57, -0.47, j === 1 ? '#ffaf64' : light)
  }
}
function barricade(c: Brush) {
  wash(
    c,
    tint(c, 0, 685, 0, 802, '#0d1723', '#5d6873', '#0b1623', '#222d3a', '#050914'),
    0,
    697,
    600,
    103,
  )
  for (let x = -10; x < 610; x += 22) poly(c, '#d99b41', x, 711, x + 10, 697, x + 21, 697, x + 11, 711)
  for (let i = 0; i < 6; i++) {
    c.save()
    c.translate(i * 100, 0)
    path(
      c,
      'M2 731L16 708H84L98 731 92 804H6Z',
      tint(c, 0, 705, 0, 800, '#a1abb7', '#24374b', '#182232', '#414d59', '#111624'),
      '#040a14',
      4,
    )
    path(c, 'M11 733L24 716H76L90 733 78 782 66 792H30L18 780Z', '#0b1723', '#637687', 2)
    for (let k = 0; k < 7; k++) stroke(c, '#344554', 4, 22 + k, 739 + k * 7, 78 - k, 739 + k * 7)
    glow(c, 50, 725, 45, '#16daff77')
    path(c, 'M21 724H79L71 730H29Z', '#92faff')
    for (const offset of [11, 89]) stroke(c, '#d1d8d9', 2.5, offset, 737, offset, 741)
    c.restore()
  }
}

// Cache at most two recent chapters. Every source layer is built at 1200×1600,
// including on a low DPI display. The render target is downsampled just once.
const backgrounds = new Map<number, HTMLCanvasElement>()
export function terrain(w: number) {
  const hit = backgrounds.get(w)
  if (hit) {
    backgrounds.delete(w)
    backgrounds.set(w, hit)
    return hit
  }
  const c = surface(600, 800, 2),
    r = seeded(8943 + w * 179),
    light = worlds[w].color
  skyline(c, r, w)
  highway(c, r, w)
  if (w === 1) labVault(c, light)
  else if (w === 0) cityBridge(c, r, light)
  else gantry(c, -8, 125, 187 + r() * 130, -0.1, light)
  for (let k = 0; k < 2; k++) {
    c.save()
    if (k) {
      c.translate(600, 0)
      c.scale(-1, 1)
    }
    shoulder(c, r, w, light)
    c.restore()
  }
  for (let j = 0; j < 28; j++) {
    c.save()
    c.translate(600 * r(), 134 + r() * 85)
    c.scale(3, 0.6)
    glow(c, 0, 0, 28 + r() * 55, atmospheres[w][2] + '25')
    c.restore()
  }
  barricade(c)
  grain(c, r, w === 1 || w === 4)
  wash(
    c,
    tint(c, 0, 0, 600, 0, '#03081b63', '#01091700', '#02091800', '#01081800', '#0308175c'),
    0,
    0,
    600,
    800,
  )
  if (backgrounds.size >= 2) backgrounds.delete(backgrounds.keys().next().value!)
  backgrounds.set(w, c.canvas)
  return c.canvas
}
