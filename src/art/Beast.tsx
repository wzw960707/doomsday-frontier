import { memo, useEffect, useRef } from 'react'
import { bosses, units } from '../content/units'
import { glow } from './city'
import { type Brush, type Pigment, halves, path, surface, tint } from './paint'

const hues = [
  '#8ad3ae',
  '#ff614c',
  '#aac8e3',
  '#ffae37',
  '#8ce34c',
  '#e988fa',
  '#4fe9d5',
  '#97f99f',
  '#bd72ee',
  '#6cb6ff',
  '#ff7157',
  '#d4b68b',
  '#b2ec40',
  '#ef9653',
  '#bc8bff',
  '#70d5ec',
  '#80ffd2',
  '#73dfff',
  '#ffbf6c',
  '#ff7643',
]
// The rig controls locomotion. Head, dorsal plates, organs and weapons are layered independently.
const rigs = [
  'walker',
  'hound',
  'brute',
  'scarab',
  'toad',
  'wyvern',
  'twin',
  'oracle',
  'brood',
  'manta',
  'walker',
  'brute',
  'toad',
  'hound',
  'oracle',
  'scarab',
  'twin',
  'manta',
  'brute',
  'gunner',
  'wyvern',
  'brood',
  'scarab',
  'oracle',
  'gunner',
  'tree',
  'manta',
  'gate',
]
const ink = '#080b18',
  bone = '#ffebc1'
function paintCreature(c: Brush, id: number, phase: number) {
  const boss = id >= 20,
    elite = id >= 10,
    rig = rigs[id],
    col = boss ? bosses[id - 20].color : hues[id]
  const moving = Math.sin(phase),
    pulse = Math.cos(phase),
    venom = [4, 7, 12, 16, 21, 25].includes(id)
  const signal = venom
    ? '#baff41'
    : id === 5 || id === 14 || id === 17 || id === 23
      ? '#58ffff'
      : '#ff482d'
  const shell = tint(c, -7, -19, 8, 16, '#eefaff', col, '#475577', '#132039', '#060f1d')
  const meat = tint(c, 0, -13, 6, 19, col, '#263451', '#291635', '#0b1424')
  const teeth = tint(c, 0, 4, 0, 21, '#897277', bone, '#e39966')
  const crest = elite
    ? tint(c, 0, -26, 8, 4, '#fff4b8', boss ? col : '#ffbe53', '#873542', '#22182f')
    : shell
  const draw = (d: string, f: Pigment = shell, w = 2.5) => path(c, d, f, ink, w)
  const mark = (d: string, f: Pigment) => path(c, d, f)
  const line = (d: string, f: Pigment, w = 1) => path(c, d, null, f, w)
  const airborne = ['manta', 'oracle', 'wyvern', 'gate'].includes(rig)
  // Shadows are contact stains, kept separate from the animated silhouette.
  mark('M-29 20Q-19 14 1 15Q16 13 29 20Q12 24 -2 23L-17 24Z', '#0206177d')
  c.translate(0, airborne ? -3 + moving * 3 : 1.1 * Math.cos(2 * phase))
  function tendril(x: number, y: number, index: number, sign: number) {
    const k = 4 * Math.sin(phase + index * 1.7 + sign)
    c.save()
    c.translate(x, y)
    c.rotate(index * 0.38 - 0.57)
    const d = `M0-4C22 -10 ${13 + k} 9 21 ${15 + k}Q${13 + k} 16 12 6Q9 0 0 5Z`
    draw(d, meat, 2)
    line(`M3-2Q${15 + k} -5 15 7L20 ${14 + k}`, col, 1.4)
    mark('M5-4L8-6L10-2Z M12 2L15-1L16 4Z', bone)
    c.restore()
  }
  function wing(sign: number) {
    c.save()
    c.translate(6, -5)
    c.rotate(moving * 0.16)
    const bat = rig === 'wyvern'
    draw(
      bat
        ? 'M1 0L12-13 19-11 33-23Q29-14 32 2Q24-3 23 12Q12 5 7 19Z'
        : 'M0 1Q14-20 32-16L24-7 33-3 23 3 30 7Q19 6 10 17Z',
      meat,
    )
    mark(
      bat
        ? 'M7 1L29-17Q21-6 22 7Q16 1 11 11ZM24-5L30-16 29-2Z'
        : 'M3 2Q16-17 28-14L16-5 26-4 12 2 20 4 8 9Z',
      col + 'cb',
    )
    line('M2 1L13-10 20-9 30-17M20-9L22 7M13-10L11 10', ink, 1.7)
    line('M2 0L13-12 19-10 30-18', col, 1.6)
    if (boss) draw('M4 2L13-15 14-9 27-15 13 1 8 11Z', crest, 2)
    if (sign === 1) mark('M14-6L20-8 16-1Z', '#ffffff9a')
    c.restore()
  }
  function talon(sign: number) {
    const step = sign * moving
    c.save()
    c.translate(7, 3 + step * 3.5)
    c.rotate(sign * pulse * 0.14)
    draw('M-6-4Q6-8 9 1L5 9 10 17 1 17 -4 14 -1 7Z', meat)
    mark('M-2-1L6-2 3 6 -1 5ZM1 9L4 8 6 13 1 12Z', col)
    draw('M1 13L7 14 11 19 5 17 4 20 -2 17Z', teeth, 1.6)
    c.restore()
  }
  function arm(sign: number) {
    const heavy = rig === 'brute' || rig === 'gunner'
    c.save()
    c.translate(9, -8)
    c.rotate(-sign * moving * (heavy ? 0.12 : 0.3))
    if (heavy) c.scale(1.24, 1.09)
    draw('M-4-3L8-7Q15-6 16 5L12 9 16 18 10 25 4 20 6 10 0 7Z', meat)
    draw('M-5 0L0-8 11-10 17-4 17 4 8 8 2 3Z', shell, 2.1)
    mark('M-2-1L2-6 10-8 15-4 4-3Z', '#ffffff8e')
    mark('M7-2L16-3 14 2 10 5Z', ink)
    line('M10-1L14-2', col, 1.5)
    if (rig === 'gunner' || id === 11 || id === 18) {
      draw('M3 8L14 4 19 9 16 25 4 27 0 17Z', shell)
      draw('M3 20L13 16 16 23 6 26Z', ink, 1)
      mark('M5 21L12 19 12 22 6 24Z', signal)
      line('M6 13L15 10M7 16L14 14', ink, 1.8)
    } else {
      draw('M8 10L15 5 20 15 16 28 14 20 11 30 9 22 4 26 5 17Z', teeth, 2.1)
      draw('M6 9L14 5 18 13 10 18 5 16Z', shell, 1.6)
    }
    if (id === 10 || id === 19) draw('M7-7L16-18 15-7 21-9 16 0Z', crest, 1.6)
    c.restore()
  }
  function scuttle(sign: number) {
    for (let j = 0; j < 3; j++) {
      c.save()
      c.translate(6, j * 6 - 9)
      c.rotate(j * 0.32 + Math.sin(phase + j * 2) * 0.18 * sign)
      draw('M0 0L13-9 21-6 24 9 21 15 16-2 5 6Z', meat, 2.4)
      draw('M4-1L14-10 20-5 14-4 12-1 6 2Z', shell, 1.4)
      mark('M19-4L22-5 23 6Z', bone)
      c.restore()
    }
  }
  function face(x: number, y: number, scale: number) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    draw('M-11-1Q-11-10-3-12L3-12Q11-10 11-1L9 5 4 12 -4 12 -10 6Z', meat)
    draw('M-12-2L-8-10 0-15 9-10 12-2 5 0 1 5 -5 1Z', shell, 1.6)
    mark('M-8-7L0-13 7-8 0-10 -4-5Z', '#e3fbffbe')
    mark('M-10-3L0 0 11-4 7 5 0 9 -7 5Z', ink)
    halves(c, () => {
      glow(c, 5, 1, 7, signal + 'dc')
      mark('M1 1L10-2 7 3 3 4Z', signal)
      mark('M2 1L8 0 4 2Z', '#fff6cb')
      mark('M6-5L10-7 9-4 6-3Z', signal)
      draw('M7 4L10 2 9 9 3 14 5 9Z', teeth, 1.45)
      mark('M1 7L4 6 3 11Z', bone)
    })
    c.restore()
  }
  function organ(x: number, y: number, s: number) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    draw('M0-9Q7-7 7 1L4 7 0 10 -6 5 -7-1Z', ink, 1.6)
    glow(c, 0, 0, 12, signal + 'db')
    mark('M0-8Q10 0 0 9Q-9 0 0-8', signal)
    mark('M0-6L2 1 0 6 -2 1Z', '#fffdd8')
    c.restore()
  }
  function crown() {
    halves(c, () => {
      draw('M3-11L5-21 8-16 17-29 15-14 23-18 15-6 6-4Z', crest)
      line('M7-10L15-23 12-12 16-13', bone, 1.2)
    })
  }
  halves(c, (sign) => {
    switch (rig) {
      case 'wyvern':
      case 'manta':
        wing(sign)
        break
      case 'toad':
      case 'brood':
      case 'scarab':
        scuttle(sign)
        break
      case 'oracle':
      case 'twin':
      case 'tree':
      case 'gate':
        for (let j = 0; j < 4; j++) tendril(5, 3, j, sign)
        break
      default:
        talon(sign)
    }
    if (rig === 'brute' || rig === 'walker' || rig === 'gunner') arm(sign)
    if (rig === 'hound') {
      c.rotate(0.21 * sign * moving)
      draw('M6-11L16-18 23-15 17-5 21 5 16 21 9 24 13 10 8 4Z', shell)
      mark('M12-6L20-15 15-6 18 5 14 1Z', col)
      draw('M11 17L17 14 22 24 17 21 16 28 12 23 8 26Z', teeth, 1.7)
    }
  })
  if (elite && rig !== 'gunner' && rig !== 'gate') crown()
  switch (rig) {
    case 'walker':
      c.rotate(0.09 * moving - 0.12)
      draw('M-13-11Q-8-19 6-16L13-7 11 4 6 13 -7 14 -12 2Z', meat)
      halves(c, () => {
        line('M1 9L8 4M2 5L10 0M3 0L10-3', col, 1.6)
      })
      draw('M-12-6L-17-23 -10-17 -9-26 1-13Z', crest)
      face(1, -5, 1)
      if (elite) organ(-3, 9, 0.65)
      break
    case 'hound':
      draw('M-12-9L-7-24 0-17 7-24 13-6 8 15 0 24 -8 15Z', shell)
      halves(c, () => {
        draw('M7-5L19-21 15-3 19 0 7 12Z', crest)
        mark('M9 1L16-12 13 0Z', bone)
      })
      face(0, 6, 1.12)
      draw('M-6 10L0 7 6 10 3 19 0 22 -4 18Z', meat, 1.4)
      mark('M-4 15H4L0 19Z', ink)
      break
    case 'brute':
    case 'gunner':
      draw('M-15-9L-9-18H10L15-9 12 9 0 18 -13 10Z', meat)
      for (let j = 0; j < 3; j++) {
        c.save()
        c.translate(0, 7 - j * 6)
        draw('M-13-2L0 2 13-2 10 5 0 9 -11 5Z', j === 2 ? crest : shell, 2)
        line('M-9 0L0 4 9 0', col, 1.5)
        c.restore()
      }
      if (rig === 'gunner') {
        draw('M-13-21L0-26 13-21 15-4 7 4H-7L-15-5Z', shell)
        draw('M-12-12L12-16 9-4 -8-3Z', ink, 2)
        line('M-8-8L9-11', signal, 2.8)
        organ(0, -10, 0.7)
      } else face(0, -6, 0.87)
      if (elite) organ(0, 11, 0.54)
      break
    case 'scarab':
    case 'brood':
    case 'toad':
      draw('M-15 5Q-22-13-8-21L0-24 8-21Q22-12 15 7L4 17 -7 16Z', meat)
      halves(c, () => {
        draw('M1-22Q19-18 17 0L12 9 3 3Z', shell)
        line('M5-17Q14-13 14-6M5-11L12-6M7-4L12 1', ink, 1.4)
        if (rig !== 'scarab') for (let j = 0; j < 3; j++) organ(6 + j * 3, -15 + j * 6, 0.42)
        if (boss || rig === 'toad') draw('M10 7Q27 2 19 19L12 26 16 16 12 19Z', crest)
      })
      if (rig === 'scarab') organ(0, -9, 1.15)
      face(0, 8, rig === 'toad' ? 1.29 : 1.05)
      if (rig === 'brood') organ(0, -11, 0.85)
      if (id === 22) draw('M-5 6L0-11 4 10 0 28Z', crest)
      if (id === 15) line('M-13-2L-4 2 3 3 14-3', bone, 2.4)
      break
    default:
      draw('M-10-11L0-23 11-11 15 5 6 15 0 26 -7 17 -14 2Z', meat)
      halves(c, () => {
        draw('M2-11L10-17 16-8 11 3 14 10 5 18 6 8Z', shell)
        mark('M11-8L14-8 8 2Z', col)
        if (rig === 'gate' || rig === 'tree') {
          draw(
            rig === 'gate'
              ? 'M13 21L16-6 12-20 28-31 24-10 30 0 22 19Z'
              : 'M7 1L14-18 12-33 20-22 29-27 23-16 32-12 20-9 16 5Z',
            crest,
          )
          line('M15 0L18-10 22-21', col, 2)
        }
        if (rig === 'oracle') draw('M4-6L23-17 20-8 25-7 12 0 11 10Z', crest)
      })
      if (rig === 'twin') {
        face(-7, -4, 0.86)
        face(7, -2, 0.86)
      } else if (id !== 26 && id !== 27) face(0, -5, 1.03)
      if (id === 26 || id === 27) organ(0, -3, 1.45)
      else organ(0, 11, 0.69)
      if (id === 7) mark('M-2-20H2V-16H6V-12H2V-8H-2V-12H-6V-16H-2Z', bone)
      if (id === 23) draw('M-7-14L-4-23 0-31 4-23 7-14 0-9Z', crest)
      if (id === 20) halves(c, () => draw('M6 5Q22 16 1 27L7 16Z', teeth))
  }
}

// Each atlas entry is rasterized at twice its native battlefield size. Keep the
// working set bounded even when the archive and multiple worlds share a session.
const frames = 12
const cache = new Map<number, HTMLCanvasElement>()
const pixelBudget = 10 * 1024 * 1024
let pixels = 0
function sprite(id: number, frame: number) {
  const key = id * frames + frame
  const cached = cache.get(key)
  if (cached) {
    cache.delete(key)
    cache.set(key, cached)
    return cached
  }
  const size = id >= 20 ? 2.82 : id >= 10 ? 1.86 : 1.4
  const ctx = surface(96, 84, 2 * size)
  ctx.translate(48, 44)
  paintCreature(ctx, id, (frame * Math.PI * 2) / frames)
  const img = ctx.canvas
  pixels += img.width * img.height
  while (pixels > pixelBudget && cache.size) {
    const oldest = cache.keys().next().value!
    const stale = cache.get(oldest)!
    pixels -= stale.width * stale.height
    cache.delete(oldest)
  }
  cache.set(key, img)
  return img
}
export function monster(c: Brush, id: number, t: number, size = 1, x = 0, y = 0) {
  const rate = id >= 20 ? 0.69 : id === 1 || id === 13 ? 2.3 : 1.47
  const frame = Math.floor(t * rate * frames) % frames
  c.drawImage(sprite(id, frame), x - 48 * size, y - 44 * size, 96 * size, 84 * size)
}
export const Beast = memo(function Beast({ id }: { id: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!.getContext('2d')!
    c.setTransform(2, 0, 0, 2, 0, 0)
    c.clearRect(0, 0, 120, 100)
    monster(c, id, 0.17, 1.3, 60, 54)
  }, [id])
  return (
    <canvas
      className="beast"
      ref={ref}
      width={240}
      height={200}
      role="img"
      aria-label={units[id].name}
    />
  )
})
