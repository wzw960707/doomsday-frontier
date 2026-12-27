import type { Arena, Fx } from '../battle/model'
import { glow, poly, stroke } from './city'
import { schemes } from './portrait'
import { type Brush, type Pigment, path, surface, tint, halves } from './paint'

const ink = '#050c19'
// Build the upper body once, with its origin at the neck. The rifle swings
// independently around the right shoulder so the supporting hand follows it.
function armor(hero: number) {
  const c = surface(154, 132, 2.5)
  c.translate(80, 62)
  const [tip, hair, lock, shade, accent, lamp] = schemes[hero]
  const shell = tint(c, -16, -8, 4, 45, '#fff', '#a5c5d6', '#47617c', '#1c2940', '#425877')
  const mesh = tint(c, -30, 0, 26, 38, '#69809b', '#192639', '#0b1424', '#354967', '#0a1323')
  const jacket = tint(c, -20, -6, 3, 52, '#9faec2', '#445a75', '#20293e', '#0d1625')
  const fabric = tint(c, 0, -16, -4, 19, '#ffe792', accent, '#932d34', '#481626')
  const hairLight = tint(c, -8, -48, 6, 0, tip, hair, lock, shade)
  const plate = (d: string, paint: Pigment, width = 2.6) => path(c, d, paint, ink, width)
  const glint = (d: string, paint: Pigment = '#e3f7ff', width = 1.3) => path(c, d, null, paint, width)
  // Tapered flanks, separate sleeves and a recessed, ribbed lumbar joint.
  plate(
    'M-11-11Q-23-5 -31-4L-46 5Q-51 16 -48 26L-54 46 -46 59 -36 55 -28 39 -24 55 -29 67H28L24 52 27 39 35 51 47 44Q57 21 47 7L34-5 12-12Z',
    jacket,
    4,
  )
  plate('M-32 2L-13-8 16-9 32 5 24 36 20 57 25 66H-26L-20 48 -24 31Z', mesh)
  halves(c, (sign) => {
    c.translate(0, sign === 1 ? -4 : 1)
    // Hinged ceramic pauldrons, inlaid serial bars and chamfered steel lips.
    plate('M19 0Q32-10 42-3L50 4 53 19 47 26 29 19 24 9Z', shell, 3.2)
    path(c, 'M26 0L34-5 43-1 48 5 38 2 28 5Z', '#fff')
    path(c, 'M31 9L51 13 51 20 45 23 33 17Z', ink)
    path(c, 'M35 11L49 14 48 18 37 15Z', accent)
    glint('M28 7L37 6 49 9')
    plate('M31 21L46 27 47 35 34 33 30 29Z', jacket)
    glint('M33 22L44 27M37 37L44 39', '#8aaac2')
    plate('M16-5L27 0 30 12 23 41 14 46 12 22Z', mesh)
    glint('M24 2L26 11 21 32', '#91acc3', 2)
    plate('M16 13L27 16 25 24 14 21Z', shell, 1.8)
    glint('M17 17L24 19', ink, 2.5)
    for (let j = 0; j < 3; j++) glint(`M5 ${41 + j * 6}l14 -4`, '#54627a', 2)
  })
  // Layered back plate, central battery, webbing, cable and the unit insignia.
  plate('M-19 9L-11 4 11 4 20 11 15 37 2 45 -13 38Z', shell)
  plate('M-14 12H13L10 32 0 39 -11 32Z', mesh, 1.7)
  path(c, 'M-13 12L0 17 13 12 10 20 0 24 -11 19Z', accent)
  path(c, 'M-7 24H7L0 34 -4 29H0L2 27H-5Z', '#f2ffff')
  glint('M-16 12L-12 34 -4 39M17 13L14 32', '#efffff')
  plate('M-25 47L-6 50 -3 65H-24ZM5 49L22 43 26 59 4 64Z', jacket)
  glint('M-22 50L-8 52M8 52L20 48', '#92acc7', 2)
  glint('M-28 9Q-43 45-18 47', ink, 4.5)
  glint('M-28 9Q-43 45-18 47', '#7291a6', 1)
  // Windblown scarf, high collar and hair emerging below the helmet.
  plate('M-10-8C-38-12-42 8-75 1L-57 14 -66 20Q-50 24-31 12L-8 10Z', fabric, 2)
  glint('M-65 7Q-51 17-29 3', '#ffdb9b')
  plate('M-22-13Q0-5 22-16L25-3 9 11 -10 9 -25 0Z', fabric)
  glint('M-20-7Q-3 3 20-9M-10 5Q1 8 11 2', '#ffd69b')
  plate('M-20-28L18-28Q16-10 23-5L13-8 11 2 4-4 -4 2 -7-3 -16 2 -14-7 -25-1Z', hairLight, 2)
  glint('M-12-20Q-10-9-19-6M-4-15L-5-6M8-14L10-5', tip, 1.5)
  if ([0, 3, 4, 7].includes(hero)) {
    plate('M-16-23Q-38-22-38-9Q-40-2-55-4Q-47 4-37 2L-42 9Q-23 4-26-7Q-25-15-15-12Z', hairLight, 1.9)
    glint('M-19-20Q-33-20-34-8Q-36-3-45-2', tip)
  }
  plate(
    'M-21-25Q-23-49-3-51Q18-53 21-33L20-18 10-12 -9-12 -20-17Z',
    tint(c, -10, -51, 2, -11, tip, hair, lock, shade),
    3.4,
  )
  path(c, 'M-19-35Q-13-51 6-48L-6-43 -12-32Z', '#f1ffffa0')
  plate('M-20-29L-6-24 10-26 20-33 19-21 9-16 -11-16 -20-20Z', mesh, 2)
  glint('M-12-22L-6-20H7L14-23', lamp, 2.1)
  halves(c, () => {
    plate('M16-32L22-31 24-19 19-14 15-17Z', shell, 2.2)
    glint('M20-28V-22', ink, 2.2)
    glint('M8-45L14-39 15-33', shade, 1.6)
  })
  glint('M-20-31Q-19-47-5-50', tip)
  glow(c, 1, -20, 9, lamp + '80')
  return c.canvas
}
function rifle(hero: number) {
  const c = surface(48, 108, 2.5)
  c.translate(24, 91)
  const metal = tint(
    c,
    -12,
    -30,
    14,
    -32,
    '#93b0ca',
    '#192831',
    '#4a606d',
    '#dbe8eb',
    '#3f5674',
    '#0a1324',
  )
  const plate = (d: string, paint: Pigment) => path(c, d, paint, ink, 2.6)
  plate('M-5-84H6L5-60 10-52 9-25 14-12 11 13 -7 16 -15-9 -10-27 -10-52 -5-60Z', metal)
  plate('M-7-88H7V-72H-7Z', metal)
  plate('M-12-54L-6-61H6L12-52 10-33 -9-31Z', metal)
  path(c, 'M-5-53L3-56V-39L-5-34ZM-2-25H5V8H-2Z', ink)
  for (let j = 0; j < 4; j++) stroke(c, '#121e30', 1.8, -6, -85 + j * 3, 4, -85 + j * 3)
  stroke(c, schemes[hero][4], 3, -8, -31, 9, -35)
  // Forearm, gauntlet cuff and fingers curled over the handguard.
  plate('M5 8L10-18 7-31 14-38 19-31 21-19 18 5 11 12Z', metal)
  plate('M8-26L-2-32 -4-43 6-47 15-44 18-36 13-26Z', '#27374a')
  for (let j = 0; j < 3; j++) stroke(c, '#a5bfcd', 1.8, 1, -41 + j * 4, 9, -43 + j * 4)
  plate('M9-22L20-25 21-17 10-14Z', metal)
  return c.canvas
}
export const gunshot = (f: Fx) => f.kind === 'bullet' && f.y === 740 && f.max === 0.13
export function defender(a: Arena) {
  const body = armor(a.b.hero),
    gun = rifle(a.b.hero)
  return (c: Brush, t: number) => {
    const shot = a.fx.find(gunshot)
    const target = shot?.to ?? a.mobs.find((e) => e.uid === a.target) ?? a.front()
    const x = a.player.x,
      kick = shot ? shot.ttl / shot.max : 0
    const y = a.player.y + Math.sin(t * 3.6) * 1.05 + kick * 3.5
    const angle = target ? Math.atan2(target.x - x - 26, Math.max(12, y - target.y)) : 0.15
    c.save()
    c.translate(x + 26, y - 5)
    c.rotate(angle)
    c.drawImage(gun, -24, -91, 48, 108)
    if (kick > 0.2) {
      c.translate(0, -88)
      glow(c, 0, -2, 42 * kick, '#ff8020e8')
      poly(c, '#ff9e2a', -8, 0, -24, -19, -6, -12, 1, -40 * kick, 6, -12, 20, -17, 7, 0)
      poly(c, '#fffbd3', -6, 0, 0, -28 * kick, 6, 0)
    }
    c.restore()
    c.drawImage(body, x - 80, y - 62, 154, 132)
    return { x: x + 26 + 88 * Math.sin(angle), y: y - 5 - 88 * Math.cos(angle) }
  }
}
