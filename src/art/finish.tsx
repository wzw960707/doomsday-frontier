import { useId, type ReactNode } from 'react'
import { gradeColors } from '../content/skills'

// A lamp, an enamel midtone and its reflected shadow. All SVG paint servers are
// local to an instance (a skill can appear in both the HUD and the draft).
export const spectra = [
  ['#fff699', '#ff6022', '#ae1035'],
  ['#adffff', '#329bff', '#3124c8'],
  ['#ebffff', '#4aeaff', '#1761d3'],
  ['#fff597', '#ffac21', '#bd4228'],
  ['#ffd2ff', '#b362ff', '#4b1ab6'],
  ['#edff76', '#6bfc5f', '#057469'],
]
export function usePaint([light, tone, shade]: string[]) {
  const id = 'df' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const url = (k: string) => 'url(#' + id + k + ')'
  return {
    id,
    light,
    tone,
    shade,
    metal: url('steel'),
    dark: url('alloy'),
    energy: url('flux'),
    glass: url('glass'),
    core: url('core'),
    halo: url('halo'),
    rim: url('rim'),
    field: url('field'),
  }
}
export type Paint = ReturnType<typeof usePaint>
export function Finish({ p, grade = 0 }: { p: Paint; grade?: number }) {
  const { id, tone, shade, light } = p,
    q = gradeColors[grade]
  function ramp(name: string, colors: string[], x2 = 0.3, y2 = 1) {
    return (
      <linearGradient key={name} id={id + name} x2={x2} y2={y2}>
        {colors.map((color, i) => (
          <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
        ))}
      </linearGradient>
    )
  }
  return (
    <defs>
      {ramp(
        'steel',
        ['#fff', '#bfd6ea', '#7186a9', '#e8f7ff', '#8396ae', '#364463', '#1a2337'],
        0.18,
        0.92,
      )}
      {ramp('alloy', ['#8196b6', '#2d435c', '#101827', '#405271', '#0a1124'], 0.25, 1)}
      {ramp('flux', ['#fff', light, tone, shade, '#25102d'], 0.24, 1)}
      {ramp('glass', [shade, tone, light, '#fff', tone, shade], 0.85, 0.25)}
      {ramp('rim', ['#ffffff', q, '#304055', q, '#edffff', q, '#465979'], 0.73, 0.85)}
      <radialGradient id={id + 'core'} cx=".38" cy=".3" r=".74">
        <stop stopColor="white" />
        <stop offset=".24" stopColor={light} />
        <stop offset=".54" stopColor={tone} />
        <stop offset=".88" stopColor={shade} />
        <stop offset="1" stopColor="#160e2c" />
      </radialGradient>
      <radialGradient id={id + 'halo'}>
        <stop stopColor={light} />
        <stop offset=".36" stopColor={tone} stopOpacity=".62" />
        <stop offset="1" stopColor={tone} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + 'field'} cx=".45" cy=".45" r=".74">
        <stop stopColor={tone} />
        <stop offset=".55" stopColor={shade} stopOpacity=".6" />
        <stop offset=".88" stopColor="#0b1023" />
        <stop offset="1" stopColor="#030914" />
      </radialGradient>
    </defs>
  )
}
export function mirror(children: ReactNode) {
  return (
    <>
      {children}
      <g transform="translate(100 0) scale(-1 1)">{children}</g>
    </>
  )
}
export function repeat(n: number, art: (i: number) => ReactNode) {
  return Array.from({ length: n }, (_, i) => <g key={i}>{art(i)}</g>)
}
export function radial(n: number, art: ReactNode) {
  return repeat(n, (i) => <g transform={`rotate(${(360 * i) / n} 50 50)`}>{art}</g>)
}
export function flare(p: Paint, x: number, y: number, r: number) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
      <circle r="17" fill={p.halo} />
      <path d="M0-11L1-2 14 0 2 1 0 10 -1 1 -13 0 -2-1Z" fill="#fff" />
    </g>
  )
}
const trim = 'M15 1H112L119 8V105L105 119H8L1 112V15Z'
const textures = [
  'M-5 77Q21 59 11 33Q25 46 24 51L18 6Q42 34 42 67L81 0L75 44L105 16L81 90L28 100Z',
  'M0 27L20 39 16 25 73 66 69 53 103 66M71 0L43 31 51 10 3 79M36 105L66 73 57 94 103 36',
  'M1 17L26 43 25 17 64 82 100 49 90 98ZM39 0L90 30 76 6 59 37 50 85Z',
  'M1 64H12L24 52H82L97 37M5 35H26L49 12H98M5 91H64L78 77H101M31 0L64 33V71L39 98',
  'M7 87C-21 59 45 2 85 8C15 17 11 74 35 82Q68 92 98 38Q84 104 7 87',
  'M-3 27L18 15 39 27V51L18 63 -3 51M39 51L60 63V87L39 99 18 87V63M60 63L81 51 102 63M81 51V27L60 15 39 27M60 15V-2',
]
export function Badge({
  p,
  grade,
  school,
  children,
}: {
  p: Paint
  grade: number
  school: number
  children: ReactNode
}) {
  const q = gradeColors[grade]
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" strokeLinejoin="round">
      <Finish p={p} grade={grade} />
      <path d={trim} fill="#040817" stroke={p.rim} strokeWidth="2" />
      <path d="M17 5H109L115 11V103L103 115H10L5 110V17Z" fill={p.field} />
      <g transform="translate(10 10)">
        <path
          d={textures[school]}
          fill={school % 2 ? 'none' : p.tone}
          stroke={p.light}
          strokeWidth="1.5"
          opacity=".21"
        />
        <path fill={p.light} opacity=".19" d="M-3 84L70 17L16 78L97 1L46 70L101 33L26 102L48 66Z" />
        {repeat(21, (i) => (
          <path
            d="M0-1.6L1 0L0 3L-1 0Z"
            transform={`translate(${(i * 43 + 7) % 99} ${(i * i * 3 + i * 13 + 7) % 99}) rotate(${school * 19 + 32}) scale(${0.5 + (i % 4) * 0.34})`}
            fill={i % 2 ? p.light : p.tone}
          />
        ))}
        {children}
        {flare(p, 12, 22, 4)}
        {flare(p, 84, 78, 6)}
      </g>
      <path
        fill={p.rim}
        d="M1 16L16 1H59L53 5H18L5 18V47L1 54ZM119 68V105L105 119H66L72 115H103L115 103V74ZM2 95L7 102V108L11 113H36L41 118H9L2 111ZM92 2H111L118 9V31L114 25V12L108 6H98Z"
      />
      <path fill="#0b1325" d="M79 117L91 105H105L117 92V106L106 117Z" />
      {repeat(grade + 1, (i) => (
        <path transform={'translate(' + -i * 6 + ' 0)'} d="M96 115L101 108H105L100 115Z" fill={q} />
      ))}
      <path fill={q} d="M108 103L116 95V102L108 110Z" />
      <path stroke="#fff" strokeWidth="1.2" d="M17 3H43M81 117H93M3 20V36" />
    </svg>
  )
}
