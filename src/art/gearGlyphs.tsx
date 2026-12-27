import { type Paint, flare, mirror, radial, repeat, spectra } from './finish'

export const finishes = [
  ...spectra,
  ['#ffd2ac', '#ff4657', '#85143b'],
  ['#f5ffff', '#adbfce', '#495578'],
  ['#b4ffeb', '#2cebcf', '#4559df'],
  ['#fff8dc', '#ffcc59', '#c8531d'],
]
const ink = '#090f1d'
// The same inlay is stamped on all six parts manufactured by each faction.
const stamps = [
  'M51 31Q68 48 65 57Q59 73 43 66Q30 60 37 44L44 51ZM50 51L45 61H56Z',
  'M48 33H63L54 46H65L37 69 46 53H36Z',
  'M50 30L62 49 50 70 38 49ZM50 42L45 49 50 58 55 49Z',
  'M50 32L66 41V59L50 68 34 59V41ZM50 40L42 46V54L50 60 58 54V46Z',
  'M31 53Q46 24 69 47Q53 77 31 53M42 51L51 57 59 48 49 42Z',
  'M34 60Q34 37 66 33Q68 66 44 65L57 44Z',
  'M30 35L50 43 70 35 60 53 50 67 40 53Z',
  'M34 35H66V53L50 69 34 53ZM46 40V47H39V54H46V61H54V54H61V47H54V40Z',
  'M31 55L42 32 51 55 59 38 70 60H56L51 67 45 53Z',
  'M30 48L45 44 50 29 55 44 70 48 55 54 50 71 45 54Z',
]
function insignia(p: Paint, set: number, x: number, y: number, s: number) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-50 -50)`}>
      <circle cx="50" cy="50" r="27" fill={p.dark} stroke={p.metal} strokeWidth="3" />
      <path fill={p.glass} d={stamps[set]} fillRule="evenodd" />
      {flare(p, 39, 38, 6)}
    </g>
  )
}
function weapon(p: Paint, set: number) {
  const barrels = [
    'M66 32H90L105 38V51H80L66 57Z',
    'M65 34L105 28V34L83 42 107 45V50H65Z',
    'M61 33L110 31 97 43 110 44 76 54H61Z',
    'M64 28H88L94 33H106V50H86L77 56H64Z',
    'M66 31H85L101 41 85 55H66L86 42Z',
    'M64 31L95 26 101 38 93 53H64Z',
    'M65 34H94V31H111V43H89L85 47H65Z',
    'M60 28H100V52H60Z',
    'M68 31L102 24 90 40 106 44 76 53H68Z',
    'M60 29H84L92 36H105V48H82L77 54H60Z',
  ]
  return (
    <g transform="rotate(-37 50 50)" stroke={ink} strokeWidth="2">
      <path fill={p.dark} d="M-6 31H36L48 58H28L20 75 9 69 15 52 -6 57Z" />
      <path fill={p.metal} d="M-6 28H26L16 44 -2 50Z" />
      <path fill={p.dark} d="M32 47L62 50 76 72 58 81 44 59H26Z" />
      <path fill={p.metal} d={barrels[set]} />
      <path fill={p.dark} d="M24 35L31 17H57L62 31Z" />
      <path fill={p.metal} d={set === 6 ? 'M9 9H66V22H9Z' : 'M19 18L29 13H49L58 22H19Z'} />
      <path fill={p.metal} d="M12 31L26 24H59L67 29H80L77 48 68 56 23 57 20 47H10Z" />
      <path fill={p.dark} d="M23 37H61L67 32H78L71 46 56 51H33Z" />
      <path
        stroke="none"
        fill={p.energy}
        d="M-4 31H16L9 38H-4ZM24 28H50L44 35H19ZM54 39H74L66 46H47ZM54 64L69 59 72 65 59 71Z"
      />
      <path stroke={p.light} strokeWidth="2" d="M79 39H97M32 30H42M48 44H63" />
      {repeat(5, (i) => (
        <path d={`M${30 + i * 6} 26l-4 7`} stroke={ink} strokeWidth="1.5" />
      ))}
      <g stroke="none">
        {insignia(p, set, 36, 45, 0.34)}
        {flare(p, 97, 39, 9)}
      </g>
    </g>
  )
}
function helm(p: Paint, set: number) {
  const fins = [
    'M36 29L14 5 17 48Z',
    'M29 40L9 23 18 60Z',
    'M27 45L8 3 13 61Z',
    'M21 41L17 1 12 41Z',
    'M42 18L8 9 24 26 9 42 26 37Z',
    'M25 55Q-3 23 29 11Q10 27 35 41Z',
    'M23 42L4 27 13 55Z',
    'M12 52L15 23 34 13 27 56Z',
    'M29 32L4 10 11 37 22 58Z',
    'M26 54L14 7 9 52Z',
  ]
  return (
    <>
      {mirror(<path d={fins[set]} fill={p.energy} stroke={ink} strokeWidth="2" />)}
      <path
        d="M13 53Q9 12 46 8Q90 4 89 53L80 72 63 91 44 95 19 78Z"
        fill={p.metal}
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d="M12 42L54 49 83 36 85 61 71 72 64 88 44 94 34 72 15 65Z"
        fill={p.dark}
        stroke={ink}
        strokeWidth="2.5"
      />
      <path
        fill={p.energy}
        stroke={ink}
        strokeWidth="2"
        d={
          set === 5 || set === 6
            ? 'M19 47L45 54 74 43 69 59 54 64 46 58 37 63 22 58Z'
            : 'M13 45L52 50 79 39 65 60 46 68 20 59Z'
        }
      />
      <path d="M19 50L47 54 68 48 46 58Z" fill={p.light} />
      <path
        d="M17 35L27 21 50 11 36 32ZM43 40L60 11 70 16 54 41ZM55 69L74 60 56 83 45 90Z"
        fill={p.dark}
      />
      <path fill={p.metal} d="M28 67L45 71 43 90 34 86ZM70 62L84 52 81 71 59 86Z" />
      <path d="M31 71L41 74M34 77L42 80M36 82L42 85" stroke={ink} strokeWidth="2" />
      {insignia(p, set, 80, 52, 0.42)}
      {flare(p, 34, 53, 8)}
    </>
  )
}
function vest(p: Paint, set: number) {
  const shoulder = [
    'M6 43L11 13 34 16 23 45 2 51Z',
    'M4 24L21 6 35 29 10 57Z',
    'M4 14L22 30 27 4 38 37 9 59Z',
    'M3 44L4 22 22 13 36 25 15 53Z',
    'M4 9L32 17 24 31 32 47 5 37Z',
    'M5 52Q-2 10 29 10L34 27Z',
    'M12 56L4 38 16 22 32 18Z',
    'M0 47L7 15 28 9 36 30 23 50Z',
    'M4 55L8 7 19 26 30 11 32 31Z',
    'M8 43L4 22 23 8 31 21 19 52Z',
  ]
  return (
    <>
      <path
        d="M14 28L31 8 50 16 69 8 86 28 73 84 50 97 27 84Z"
        fill={p.dark}
        stroke={ink}
        strokeWidth="3"
      />
      {mirror(
        <>
          <path d={shoulder[set]} fill={p.metal} stroke={ink} strokeWidth="2.6" />
          <path d="M33 9L37 24 50 31V65L24 56 18 33Z" fill={p.metal} stroke={ink} strokeWidth="2" />
          <path
            d="M15 31L44 40 51 55 26 42ZM25 58L50 67V76L31 71ZM30 75L51 80V89L31 83Z"
            fill={p.energy}
            stroke={ink}
            strokeWidth="1.6"
          />
          <path
            d="M32 17L37 26 48 32M21 34L40 41M33 62L46 68"
            fill="none"
            stroke="#fff"
            strokeWidth="1.7"
          />
        </>,
      )}
      {insignia(p, set, 50, 51, 0.53)}
      {flare(p, 43, 43, 8)}
    </>
  )
}
function reactor(p: Paint, set: number) {
  return (
    <g transform={`rotate(${set * 10} 50 50)`}>
      {radial(
        [5, 3, 6, 6, 3, 7, 4, 4, 8, 5][set],
        <>
          <path d="M23 27L41 4 64 5 72 20 57 34 40 36Z" fill={p.metal} stroke={ink} strokeWidth="2.3" />
          <path fill={p.dark} d="M28 26L43 9 63 10 55 20 65 20 48 32Z" />
          <path fill={p.glass} d="M34 23L46 12 57 13 48 22Z" />
        </>,
      )}
      <circle cx="50" cy="50" r="28" fill={p.core} stroke={ink} strokeWidth="3" />
      <path d="M23 50Q31 22 61 26Q40 28 23 50" fill="white" />
      {insignia(p, set, 50, 50, 0.67)}
      {flare(p, 37, 35, 9)}
    </g>
  )
}
function chip(p: Paint, set: number) {
  return (
    <g transform="rotate(-26 50 50) translate(0 6) scale(1 .87)">
      <path d="M12 18H86V88L76 98H14Z" fill={p.dark} stroke={ink} strokeWidth="3" />
      <path d="M12 20L23 9H84L90 15V80L80 90H12Z" fill={p.metal} stroke={ink} strokeWidth="2" />
      {radial(
        4,
        repeat(6, (i) => (
          <g transform={`translate(${22 + i * 10} 3)`}>
            <path fill={p.glass} stroke={ink} strokeWidth="1.4" d="M0 0H6V20H0Z" />
            <path stroke={p.light} fill="none" d="M3 7V19L7 24" />
          </g>
        )),
      )}
      <path d="M24 27H76V68L68 76H24Z" fill={p.dark} stroke={ink} strokeWidth="3" />
      {radial(4, <path fill="none" stroke={p.tone} strokeWidth="2" d="M29 46V31H40L46 37" />)}
      {insignia(p, set, 50, 50, 0.74)}
      {flare(p, 28, 30, 9)}
    </g>
  )
}
function device(p: Paint, set: number) {
  if (set === 1 || set === 4 || set === 8)
    return (
      <g transform="rotate(28 50 50)">
        {mirror(
          <>
            <path stroke={ink} strokeWidth="3" fill={p.metal} d="M42 4Q-27 47 37 88L42 68Q6 46 42 18Z" />
            <path fill={p.energy} d="M37 11Q3 47 38 78L32 79Q0 47 37 11Z" />
          </>,
        )}
        <path fill={p.dark} stroke={ink} strokeWidth="3" d="M37 94L27 75 46 56H54L73 75 63 94Z" />
        {radial(set === 1 ? 3 : set === 4 ? 5 : 8, <path d="M47 13L52 2 56 23 47 31Z" fill={p.glass} />)}
        {insignia(p, set, 50, 49, 0.68)}
        {flare(p, 43, 39, 11)}
      </g>
    )
  const pack = set === 3 || set === 7
  return (
    <g transform={pack ? 'translate(-13 16) scale(1.26 .74)' : 'rotate(23 50 50)'}>
      <path
        fill={p.dark}
        stroke={ink}
        strokeWidth="3"
        d="M24 23L35 15V6H65V15L76 23 84 77 70 94H30L16 77Z"
      />
      {mirror(
        <>
          <path fill={p.metal} stroke={ink} strokeWidth="2" d="M17 29L28 16 36 19V84L21 78 12 64Z" />
          <path d="M17 38L28 30V73L16 66Z" fill={p.energy} />
          <path fill={p.light} d="M18 41L21 39V64H17Z" />
        </>,
      )}
      <path fill={p.core} d="M33 21H67V82H33Z" />
      <path fill={p.metal} stroke={ink} strokeWidth="2" d="M26 15H74L69 28H31ZM25 74H75L69 88H31Z" />
      <path fill="white" d="M34 29L39 29V68L34 63Z" />
      {insignia(p, set, 50, 50, 0.71)}
      {flare(p, 41, 32, 8)}
    </g>
  )
}
export const gearGlyphs = [weapon, helm, vest, reactor, chip, device]
