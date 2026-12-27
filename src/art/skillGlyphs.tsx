import type { ReactNode } from 'react'
import { type Paint, mirror, radial, repeat, flare } from './finish'

const ink = '#090e21'
function arc(p: Paint, d: string, w = 3) {
  return (
    <g fill="none" strokeLinecap="round">
      <path stroke={p.tone} strokeWidth={w * 3} opacity=".38" d={d} />
      <path stroke={p.light} strokeWidth={w} d={d} />
      <path stroke="white" strokeWidth={w * 0.46} d={d} />
    </g>
  )
}
function shard(p: Paint, x: number, y: number, angle: number, s: number) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
      <path
        d="M0-53L16 14 8 31 0 47 -14 25 -17 12Z"
        fill={p.energy}
        stroke={p.light}
        strokeWidth="1.3"
      />
      <path d="M0-53L5 6 -14 25 -10 2Z" fill={p.glass} />
      <path d="M0-53L16 14 5 6Z" fill={p.light} />
      <path d="M5 6L16 14 0 47Z" fill={p.shade} />
      <path fill="#fff" d="M0-53L-6 8 -13 18 -8 3ZM-14 25L5 6 14 13 6 10 0 44 1 14Z" />
    </g>
  )
}
function fire(p: Paint) {
  return (
    <>
      <path
        d="M51 1Q79 21 72 45Q83 43 82 29C98 57 88 89 56 94C21 99 2 67 22 35Q23 48 33 52C21 21 52 28 51 1Z"
        fill={p.energy}
        stroke="#ffc24e"
        strokeWidth="1.6"
      />
      <path
        d="M35 82Q17 72 24 53Q27 61 35 63Q33 42 53 24L50 45Q59 39 65 33Q74 55 61 64L81 51Q79 85 52 88Z"
        fill={p.glass}
      />
      <path d="M48 92Q28 85 33 67L42 72Q42 60 56 49L56 68L66 61Q73 83 48 92" fill="#fff9c8" />
    </>
  )
}
function bolt(p: Paint) {
  return (
    <>
      <path d="M52 5L20 58H43L27 99L85 39H60L83 5Z" fill={p.glass} stroke={ink} strokeWidth="3" />
      <path d="M54 6L28 52 51 49 32 92 72 44H52L79 6Z" fill="white" />
      <path fill={p.tone} d="M52 49L43 59H23L29 51ZM73 44L56 62 60 51Z" />
    </>
  )
}
function turbine(p: Paint) {
  return (
    <>
      {radial(
        6,
        <>
          <path d="M27 21L35 10 60 6 71 15 60 32 45 36Z" stroke={ink} strokeWidth="3" fill={p.metal} />
          <path d="M32 22L57 13 61 16 49 29Z" fill={p.dark} />
          <path fill={p.light} d="M35 20L54 14 44 21Z" />
        </>,
      )}
      <circle cx="50" cy="50" r="27" stroke={ink} strokeWidth="4" fill={p.core} />
      <path d="M27 51Q31 25 58 27Q42 35 27 51Z" fill="white" />
      {flare(p, 51, 50, 16)}
    </>
  )
}
function iceWind(p: Paint) {
  return (
    <>
      {shard(p, 61, 32, 34, 0.56)}
      {shard(p, 33, 40, -27, 0.43)}
      {shard(p, 49, 67, 28, 0.55)}
      <path
        d="M92 32C128 61 -18 99 22 53Q15 75 69 53Q99 40 92 32ZM18 26C-26 63 72 41 84 20Q13 50 18 26ZM37 84Q77 67 85 54Q75 79 37 84Z"
        fill={p.glass}
        stroke={p.light}
      />
      {arc(p, 'M7 61Q11 47 54 40M80 47Q98 48 90 61Q76 77 27 83', 1.6)}
    </>
  )
}
function circuitNode(p: Paint, x: number, y: number) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-15-7L-3-17 12-12 17 4 4 17 -11 12Z" fill={p.metal} stroke={ink} strokeWidth="2.5" />
      <circle r="11" fill={ink} />
      <circle r="8" fill={p.core} />
      {flare(p, 0, 0, 7)}
    </g>
  )
}
function droplet(p: Paint, x: number, y: number, s: number) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M0-27C-5-10 -23-2 -14 15C-4 29 15 21 16 8Q16-4 0-27Z"
        fill={p.core}
        stroke={p.light}
        strokeWidth="1.4"
      />
      <path d="M-10 11Q-16 4 -2-10Q-8 6 -10 11" fill="white" />
    </g>
  )
}
function cell(p: Paint) {
  return (
    <>
      {radial(
        9,
        <path
          d="M46 26L47 12Q38 1 51 3Q60 4 52 11L57 25"
          stroke={p.tone}
          fill={p.energy}
          strokeWidth="2"
        />,
      )}
      <path
        d="M18 37Q25 14 48 20Q72 10 79 39Q91 68 64 77Q38 92 23 68Q9 54 18 37Z"
        fill={p.core}
        stroke={p.light}
        strokeWidth="2"
      />
      {radial(5, <path d="M34 30Q46 18 59 26Q56 33 43 38Z" fill="#19364b" opacity=".64" />)}
      <path
        fill={p.energy}
        stroke={ink}
        strokeWidth="2.4"
        d="M31 51L43 38Q56 31 63 43L67 59 46 69 36 62Z"
      />
      {flare(p, 42, 44, 11)}
    </>
  )
}
type Glyph = (p: Paint) => ReactNode
// Burnt gold and hot white at the leading edge, cooler red in the wake.
const flame: Glyph[] = [
  (p) => (
    <g transform="rotate(43 50 50)">
      <path d="M35 27Q7 55 23 83L33 68 49 108 59 79Q84 75 78 36Z" fill={p.energy} />
      <path d="M45 53L53 102 62 61M24 46L15 91 34 62M75 50L83 80 64 61" fill="#ffdb54" />
      {mirror(<path d="M34 34L19 61 20 77 37 64 46 54Z" fill={p.metal} stroke={ink} strokeWidth="2" />)}
      <path d="M29 50Q19 18 50-4Q79 15 71 50L64 65H36Z" fill={p.core} stroke="#631d33" strokeWidth="2" />
      <path
        d="M35 39Q28 22 49 1Q41 15 46 22L56 14Q66 29 58 35L57 27Q47 34 49 44L39 30Z"
        fill="#fffde0"
      />
      <path d="M28 42Q50 49 72 42L68 59 59 69H41L32 59Z" fill={p.dark} stroke={ink} strokeWidth="2" />
      <path d="M30 44Q50 49 70 44L67 51H32ZM35 58H65L61 63H39Z" fill={p.metal} />
      {flare(p, 36, 23, 9)}
    </g>
  ),
  (p) => (
    <>
      <path fill={p.dark} stroke={ink} strokeWidth="3" d="M-1 66L36 51 52 69 29 96 9 89Z" />
      <path fill={p.metal} d="M3 67L29 57 43 70 27 91 20 91 32 70Z" />
      <path
        d="M30 59Q48 30 81 31L69 24 99 9Q97 28 82 37L100 35 77 56Q63 49 44 75Z"
        fill={p.energy}
        stroke="#ffac37"
        strokeWidth="2"
      />
      <path d="M30 68Q51 29 86 40Q58 40 40 73Z" fill="#fff9a6" />
      <path d="M19 55L32 47 55 71 44 82Z" fill={p.metal} stroke={ink} strokeWidth="3" />
      <path d="M8 74L19 69 28 77 17 86Z" fill={p.energy} />
      {flare(p, 48, 58, 14)}
    </>
  ),
  (p) => (
    <>
      {repeat(3, (i) => (
        <g
          transform={
            [
              'translate(65 68) scale(.58)',
              'translate(14 39) scale(.45)',
              'translate(34 61) scale(.91)',
            ][i]
          }
        >
          <path d="M-25-9L39-67 16-35 49-58 18 3Q5 32-18 21Z" fill={p.energy} />
          <path d="M-19-5L32-54 9 0Z" fill={p.light} />
          <path
            d="M-23-7L-12-18 10-14 20 0 9 19 -11 22 -25 10Z"
            fill={p.core}
            stroke="#fff3a3"
            strokeWidth="2"
          />
          <path d="M-22 1L-9-12 6-8 -5-2 10 12 -15 15Z" fill="#9d2326" />
        </g>
      ))}
    </>
  ),
  (p) => (
    <>
      <path d="M1 75Q40 36 98 67L73 86 48 80 38 94Z" fill={p.dark} />
      <path d="M2 74L55 65 32 87 54 74 83 80 63 68 99 65" fill="none" stroke={p.light} strokeWidth="3" />
      <g transform="translate(12 -3) scale(.77)">{fire(p)}</g>
      {arc(p, 'M31 47Q-29 68 38 75Q80 78 95 58Q97 50 79 49', 3)}
    </>
  ),
  turbine,
  (p) => (
    <>
      {mirror(
        <>
          <path
            d="M49 47Q27 49 1 9L7 37 21 48 5 43 19 60 35 62 17 67 38 72 26 85 50 74Z"
            fill={p.energy}
            stroke="#ffb347"
            strokeWidth="1.6"
          />
          <path d="M48 55L7 22 26 47 11 39 37 57 18 54 46 68Z" fill={p.light} />
          <path d="M34 42Q19 23 25 6L42 31 40 18 49 39Z" fill={p.glass} />
        </>,
      )}
      <path
        d="M45 100L37 71 47 45 42 28 60 19 72 31 55 30Q50 39 63 54Q56 79 45 100Z"
        fill={p.glass}
        stroke="#b02d19"
        strokeWidth="2"
      />
      <path d="M58 27L48 31 52 26ZM46 82L47 49 54 58Z" fill="white" />
      {flare(p, 49, 58, 13)}
    </>
  ),
]
const storm: Glyph[] = [
  (p) => (
    <>
      {arc(p, 'M4 31L26 50 28 31 53 48 72 69 78 52 95 74M15 91L36 68 14 73 28 52')}
      {bolt(p)}
      {flare(p, 50, 47, 10)}
    </>
  ),
  (p) => (
    <>
      <g transform="rotate(-24 50 50)">
        {radial(
          4,
          <>
            <path fill={p.metal} stroke={ink} strokeWidth="2" d="M17 26L29 7 57 4 70 14 53 15 34 33Z" />
            <path fill={p.tone} d="M24 26L33 11 54 9 38 16Z" />
            {arc(p, 'M29 25L44 36 36 39 50 51', 2.3)}
          </>,
        )}
        <circle cx="50" cy="50" r="18" fill={p.core} />
      </g>
      {arc(p, 'M4 68Q-7 58 58 39Q102 25 96 38Q87 52 25 67', 2.1)}
      {flare(p, 53, 46, 16)}
    </>
  ),
  (p) => (
    <>
      {radial(
        3,
        <g>
          <path
            d="M12 29L27 9 72 7 89 28 64 17 50 31 39 17Z"
            fill={p.metal}
            stroke={ink}
            strokeWidth="2"
          />
          <path fill={p.light} d="M32 12L50 23 66 11Z" />
        </g>,
      )}
      <g transform="translate(20 16) scale(.63)">{bolt(p)}</g>
      {flare(p, 52, 45, 7)}
    </>
  ),
  (p) => (
    <>
      {repeat(6, (i) => {
        const x = [50, 16, 84, 13, 87, 50][i],
          y = [8, 22, 22, 43, 43, 58][i]
        return (
          <g transform={`translate(${x} ${y})`}>
            <path
              d="M-9 29L-5 7 0-6 6 7 9 29 13 34 0 39 -13 34Z"
              fill={p.metal}
              stroke={ink}
              strokeWidth="2"
            />
            <path fill={p.dark} d="M0 8L6 29 0 36 -5 29Z" />
            <path stroke={p.light} strokeWidth="3" d="M0 7V30" />
            {flare(p, 0, 2, 8)}
          </g>
        )
      })}
      {arc(
        p,
        'M14 23L36 22 31 17 50 10 84 23 87 46 64 52 70 57 50 61 11 45 16 22 45 32 38 36 87 45M84 24L59 32 65 36 13 44M14 54L49 76 86 54',
        2.2,
      )}
    </>
  ),
  (p) => (
    <>
      {arc(p, 'M21 25L45 19 40 35 79 43 54 60 64 66 34 78 27 52 18 60 20 22', 4)}
      {circuitNode(p, 21, 23)}
      {circuitNode(p, 79, 40)}
      {circuitNode(p, 35, 79)}
      {flare(p, 42, 35, 8)}
    </>
  ),
  (p) => (
    <>
      <path
        d="M0 35Q4 21 27 24Q41-6 68 13Q87 12 94 28Q107 46 75 44Q44 62 12 48Z"
        fill={p.energy}
        stroke={p.light}
        strokeWidth="2"
      />
      <path d="M11 36Q36 12 77 25Q44 18 28 41Q62 44 90 29Q72 50 24 47Z" fill={p.glass} />
      {arc(p, 'M28 44L13 69 25 66 17 85M76 45L63 66 80 60 69 78')}
      <g transform="translate(10 26) scale(.75)">{bolt(p)}</g>
      {flare(p, 51, 40, 13)}
    </>
  ),
]
const frost: Glyph[] = [
  (p) => (
    <>
      {shard(p, 26, 48, 51, 0.33)}
      {shard(p, 68, 72, 47, 0.35)}
      <path fill={p.glass} opacity=".65" d="M0 86L47 37 6 98 64 49 23 100Z" />
      {shard(p, 49, 51, 45, 1.19)}
      {flare(p, 55, 50, 11)}
    </>
  ),
  iceWind,
  (p) => (
    <>
      <path
        fill={p.dark}
        stroke={ink}
        strokeWidth="3"
        d="M2 63L19 42 76 43 98 62 95 75 61 93 27 90 3 75Z"
      />
      <path fill={p.metal} d="M3 62L37 74H64L97 62 81 77 61 81H33L13 74Z" />
      {repeat(5, (i) =>
        shard(p, 16 + 17 * i, 44 + Math.abs(2 - i) * 5, (i - 2) * 16, i === 2 ? 0.76 : 0.45),
      )}
      {arc(p, 'M17 46L8 59 42 69H63L94 57 78 43', 2.4)}
      {flare(p, 49, 58, 12)}
    </>
  ),
  (p) => (
    <>
      <path d="M6 20L50 3 94 20Q93 76 50 98Q6 75 6 20Z" fill={p.metal} stroke={ink} strokeWidth="3" />
      <path
        d="M13 24L50 10 87 24Q84 70 50 89Q15 69 13 24Z"
        fill={p.energy}
        stroke={ink}
        strokeWidth="3"
      />
      <path d="M15 25L50 42V86L30 63ZM50 42L84 26 67 60 50 86Z" fill={p.glass} />
      <path d="M14 26L50 13V42ZM50 43L85 25 52 49 50 80Z" fill="white" opacity=".78" />
      {shard(p, 50, 48, 0, 0.54)}
      {flare(p, 48, 46, 11)}
    </>
  ),
  (p) => (
    <>
      {radial(
        8,
        <>
          <path fill={p.energy} stroke={p.light} d="M50 3L65 25 51 18 35 25Z" />
          {shard(p, 50, 27, 0, 0.32)}
        </>,
      )}
      <path d="M22 51L50 23 79 52 50 77Z" fill={p.core} stroke="#e0ffff" strokeWidth="2" />
      {arc(p, 'M23 64L76 36M24 36L76 65M50 23V79', 2)}
      {flare(p, 50, 50, 13)}
    </>
  ),
  (p) => (
    <>
      {radial(
        6,
        <>
          <path
            d="M50 48L26 20 44 26 39 7 50 0 61 7 56 26 74 20Z"
            fill={p.glass}
            stroke={p.shade}
            strokeWidth="1.4"
          />
          <path d="M50 44L46 30 36 26 47 27 50 6 52 27 65 25 53 31Z" fill="white" />
        </>,
      )}
      <path d="M50 30L68 40V60L50 71 32 60V40Z" fill={p.core} stroke="white" strokeWidth="2" />
      {flare(p, 50, 50, 21)}
    </>
  ),
]
function hound(p: Paint) {
  return (
    <>
      <path
        d="M8 91L17 65 6 67 20 47 11 42 30 31 24 3 52 24 66 10 65 30 80 41 76 49 98 56 90 73 69 77 66 86 48 74 33 95Z"
        fill={p.dark}
        stroke={ink}
        strokeWidth="3"
      />
      <path
        fill={p.metal}
        d="M10 91L27 58 12 63 28 38 45 35 54 49 38 60 36 76ZM26 7L54 28 64 25 77 42 57 40 47 44 34 33ZM49 62L75 52 93 58 85 70 65 69 55 76Z"
      />
      <path
        fill={ink}
        d="M31 15L47 30 37 30ZM46 40L72 42 75 51 57 60ZM83 55L96 57 90 66 83 63ZM37 59L49 52 42 71"
      />
      <path fill="#ff6417" d="M48 42L72 46 63 54 56 52ZM20 72L30 61 18 84Z" />
      <path fill="#fff496" d="M52 44L68 47 61 49Z" />
      <path fill="white" d="M26 41L41 36 21 51M44 63L66 56 54 62ZM62 72L68 71 64 81ZM75 71H81L75 79Z" />
      {circuitNodeSmall(p, 33, 49)}
      {flare(p, 62, 47, 7)}
    </>
  )
}
function circuitNodeSmall(p: Paint, x: number, y: number) {
  return <g transform={`translate(${x} ${y}) scale(.46)`}>{circuitNode(p, 0, 0)}</g>
}
const machine: Glyph[] = [
  (p) => (
    <>
      <path
        d="M7 92L17 66 36 61H69L94 81 91 94 66 91 53 79 27 95Z"
        stroke={ink}
        strokeWidth="3"
        fill={p.metal}
      />
      <path
        d="M24 37L54 32 85 7 96 18 73 47 70 63 55 73 24 66 7 50Z"
        fill={p.dark}
        stroke={ink}
        strokeWidth="3"
      />
      <path d="M39 37L79 6 89 16 58 50Z" fill={p.metal} stroke={ink} strokeWidth="2" />
      <path d="M59 46L89 19 98 28 70 56Z" fill={p.metal} stroke={ink} strokeWidth="2" />
      <path d="M7 43L24 28H42L64 49 57 66 26 63 7 52Z" fill={p.energy} stroke={ink} strokeWidth="2" />
      <path d="M12 44H38L48 55 23 53Z" fill={ink} />
      <path fill={p.light} d="M16 46H36L40 50H19ZM23 78H44L34 84H21Z" />
      {flare(p, 87, 12, 15)}
      {flare(p, 94, 25, 9)}
    </>
  ),
  (p) => (
    <g transform="rotate(-14 50 50)">
      {mirror(
        <>
          <path d="M50 51L9 25V59L28 77 29 58 50 65Z" fill={p.metal} stroke={ink} strokeWidth="3" />
          <path fill={p.energy} stroke={ink} strokeWidth="2" d="M5 35L15 32 25 36 22 67 14 72 5 63Z" />
          <ellipse cx="16" cy="30" rx="19" ry="8" fill={p.dark} stroke={p.light} strokeWidth="2" />
          <path fill={p.light} d="M-4 30L14 27 36 31 15 32ZM10 61L17 65 13 87Z" />
        </>,
      )}
      <path d="M25 46L38 31H62L75 46 63 68 50 77 37 68Z" fill={p.metal} stroke={ink} strokeWidth="3" />
      {circuitNode(p, 50, 60)}
    </g>
  ),
  (p) => (
    <>
      {repeat(3, (i) => (
        <g
          transform={
            ['translate(56 38) scale(.55)', 'translate(-8 -5) scale(.59)', 'translate(-2 6) scale(.98)'][
              i
            ]
          }
        >
          <path d="M4 99L15 67 31 82Z" fill={p.glass} />
          <path
            fill={p.dark}
            stroke={ink}
            strokeWidth="3"
            d="M29 48L7 56 6 69 22 68 27 78 22 94 38 91 49 65Z"
          />
          <path
            d="M12 62L62 11Q74 3 94 4Q89 26 83 31L34 81Z"
            stroke={ink}
            strokeWidth="2.4"
            fill={p.metal}
          />
          <path fill={p.energy} d="M61 13Q79 4 93 5L84 29ZM21 54L43 71 37 77 15 60Z" />
          <path fill="#fff" d="M26 52L60 16 68 20Z" />
          {flare(p, 18, 77, 11)}
        </g>
      ))}
    </>
  ),
  hound,
  (p) => (
    <>
      <path fill={p.dark} stroke={ink} strokeWidth="3" d="M3 60L41 35 60 42 61 57 22 97 6 87Z" />
      <path fill={p.metal} d="M4 60L35 40 46 49 19 78ZM28 85L50 60 43 78Z" />
      <g transform="rotate(43 55 46)">
        <path d="M31 50L37 25H73L80 50 69 58H41Z" stroke={ink} strokeWidth="3" fill={p.energy} />
        <path d="M33 40H77V48H33Z" fill={p.dark} />
        <ellipse cx="55" cy="26" rx="19" ry="8" stroke={ink} strokeWidth="2" fill={p.metal} />
      </g>
      {arc(p, 'M67 32L103-4', 6)}
      {arc(p, 'M48 48L84 12', 2)}
      {flare(p, 68, 32, 18)}
    </>
  ),
  (p) => (
    <>
      {mirror(
        <>
          <path
            d="M35 56L16 60 2 77 6 92 17 75 33 74 24 89 30 97 46 71 45 42 18 29 11 4 5 34 23 50Z"
            stroke={ink}
            strokeWidth="3"
            fill={p.metal}
          />
          <path d="M5 66L22 57 30 67 13 73Z" fill={p.energy} />
        </>,
      )}
      <path
        fill={p.energy}
        stroke={ink}
        strokeWidth="3"
        d="M15 44L25 21 42 12 68 16 85 41 77 66 50 86 22 66Z"
      />
      <path fill={p.dark} d="M22 31L49 38 78 30 70 56 30 56Z" />
      <path fill="#ff3925" d="M29 38L47 44 43 50 29 45ZM71 38L53 44 57 50 71 45Z" />
      {circuitNode(p, 50, 66)}
      {flare(p, 38, 44, 9)}
    </>
  ),
]
function singularity(p: Paint) {
  return (
    <g transform="rotate(-26 50 50)">
      <circle cx="50" cy="50" r="48" fill={p.halo} />
      <path d="M-2 57C-7 24 98 20 102 46C95 25 3 37 -2 57" fill={p.glass} />
      <circle cx="50" cy="50" r="29" fill="#070315" stroke={p.glass} strokeWidth="5" />
      <path fill={p.energy} d="M19 39C2 50 26 54 66 47Q98 42 87 36C124 49 7 88 5 57Q4 43 19 39Z" />
      {arc(p, 'M8 50C12 66 111 42 88 35M17 78C33 84 77 76 89 57', 1.8)}
      <path d="M24 44Q37 11 70 32Q43 19 24 44Z" fill="#fff" />
      {flare(p, 23, 55, 12)}
    </g>
  )
}
const voidGlyphs: Glyph[] = [
  (p) => (
    <>
      {radial(
        3,
        <path
          fill={p.metal}
          stroke={ink}
          strokeWidth="2"
          d="M9 41L29 8 30 19 64 7 53 26 34 32 24 50Z"
        />,
      )}
      <circle cx="50" cy="50" r="25" stroke={p.shade} strokeWidth="3" fill={p.core} />
      {arc(p, 'M31 14C-15 53 79 115 73 70M70 25C127 18 25 98 10 72', 2)}
      {flare(p, 43, 44, 11)}
    </>
  ),
  (p) => (
    <>
      <path d="M7 96L35 46 24 49 77 3 66 26 94 15 60 57 75 54Z" fill={p.glass} />
      <path fill={ink} d="M15 89L49 43 36 49 69 16 60 34 84 23 51 56 63 56Z" />
      {arc(p, 'M2 69L27 49 21 46 69 6M29 93L79 61 69 56 95 25', 2.2)}
      {shard(p, 17, 31, -48, 0.18)}
      {shard(p, 79, 79, -40, 0.25)}
      {flare(p, 65, 26, 10)}
    </>
  ),
  singularity,
  (p) => (
    <g transform="rotate(19 50 50)">
      <path
        fill={p.dark}
        stroke={ink}
        strokeWidth="3"
        d="M17 12H83L75 37 55 51 75 68 82 90H16L25 68 44 51 25 36Z"
      />
      <path fill={p.glass} d="M23 15H77L67 36 49 49 31 34ZM24 85L35 64 51 53 67 65 76 85Z" />
      <path fill={p.shade} d="M30 23H70L49 49ZM28 81L49 63 70 81Z" />
      <path stroke="#fff" strokeWidth="2" d="M50 42V76" />
      {mirror(
        <path
          fill={p.metal}
          stroke={ink}
          strokeWidth="2"
          d="M10 5H50V18H26L38 38 14 24ZM12 95H50V82H27L37 64 16 74Z"
        />,
      )}
      {arc(p, 'M23 35Q-25 61 46 57Q112 48 83 33', 2)}
      {flare(p, 53, 50, 13)}
    </g>
  ),
  (p) => (
    <>
      {mirror(
        <>
          <path fill={p.energy} d="M3 4L39 24 45 20 97 95 56 68 65 69Z" />
          <path fill="white" d="M7 9L58 51 93 91 44 49Z" />
          <path d="M31 13L58 38 73 36 93 70 70 46 59 45Z" fill={p.glass} />
        </>,
      )}
      {flare(p, 50, 49, 20)}
    </>
  ),
  (p) => (
    <>
      {radial(
        4,
        <>
          <path d="M15 0L75 9 89 27 56 19 39 35Z" fill={p.energy} stroke={p.light} strokeWidth="1.1" />
          <path d="M20 3L60 13 40 29Z" fill={p.glass} />
          <path d="M49 11L52 35 43 29Z" fill="white" />
        </>,
      )}
      <path d="M27 43L48 27 73 43 70 64 50 77 28 64Z" fill={ink} stroke={p.glass} strokeWidth="3" />
      {arc(p, 'M26 43L51 55 73 43M50 77V55', 2)}
      {flare(p, 50, 52, 18)}
    </>
  ),
]
const bio: Glyph[] = [
  (p) => (
    <>
      <path
        d="M32 84Q3 86 12 66Q-10 40 19 36Q11 11 39 21Q55-4 70 19Q95 14 89 41Q105 49 91 69Q86 80 75 76L58 96Z"
        stroke={p.light}
        strokeWidth="2"
        fill={p.core}
      />
      <path
        d="M31 63C-13 54 17 25 36 33Q37 15 62 25Q82 29 75 46Q93 40 90 61Q81 75 67 66L61 88 47 80 41 66Z"
        fill={p.energy}
      />
      <path fill="#092631" d="M31 40L49 50Q36 63 31 40M71 40L54 50Q65 62 71 40M51 54L55 63H47Z" />
      <path d="M5 69Q34 82 91 60Q77 77 30 82L43 90Z" fill={p.glass} />
      {flare(p, 32, 31, 9)}
    </>
  ),
  (p) => (
    <>
      <path
        d="M25 47Q44 4 82 16Q50 20 46 44Q77 10 98 37Q74 30 47 57Z"
        fill={p.glass}
        stroke={p.light}
        strokeWidth="2"
      />
      {droplet(p, 76, 57, 0.8)}
      {droplet(p, 56, 76, 0.56)}
      {droplet(p, 92, 47, 0.3)}
      {droplet(p, 33, 19, 0.36)}
      <g transform="rotate(44 25 67)">
        <path d="M6 52H44L48 97H2Z" fill={p.dark} stroke={ink} strokeWidth="3" />
        <path fill={p.metal} d="M8 40H42L47 62H4ZM3 75H47V85H3Z" />
        <path fill={p.energy} d="M11 47H39L42 55H9ZM4 68H45V73H4Z" />
        <ellipse cx="25" cy="40" rx="17" ry="6" fill={ink} stroke={p.light} strokeWidth="2" />
      </g>
      {flare(p, 44, 44, 10)}
    </>
  ),
  (p) => (
    <>
      <g transform="translate(-1 19) scale(.8)">{cell(p)}</g>
      <g transform="translate(59 -1) scale(.43)">{cell(p)}</g>
      <g transform="translate(73 60) scale(.25)">{cell(p)}</g>
      {flare(p, 38, 47, 9)}
    </>
  ),
  (p) => (
    <>
      {radial(
        5,
        <>
          <path
            fill={p.energy}
            stroke={ink}
            strokeWidth="1.5"
            d="M47 48C-9 18 37-6 53 8Q24 12 43 24Q57 7 78 19Q54 22 57 48Z"
          />
          <path d="M42 38Q13 17 43 8Q24 20 42 28L56 21Z" fill={p.light} />
        </>,
      )}
      <path d="M17 50Q48 11 83 50Q50 87 17 50Z" fill="#172334" stroke={p.tone} strokeWidth="2" />
      <circle cx="50" cy="50" r="17" fill={p.core} />
      <path d="M49 33Q37 50 49 67Q61 50 49 33" fill={ink} />
      {flare(p, 55, 42, 8)}
    </>
  ),
  (p) => (
    <>
      <path d="M2 60L42 43 79 44 99 64 76 83 26 96 4 78Z" fill={p.dark} stroke={ink} strokeWidth="2" />
      <path d="M2 60L42 43 80 44 98 63 70 72 23 84Z" fill={p.energy} />
      <path
        fill={p.light}
        d="M17 78L41 64 29 61 53 57 49 50 57 59 73 60 60 64 78 77 52 65ZM29 81L38 78 31 94Z"
      />
      {droplet(p, 48, 32, 1.13)}
      {droplet(p, 75, 34, 0.64)}
      {droplet(p, 22, 43, 0.45)}
      {arc(p, 'M14 58Q22 73 76 61', 1.7)}
      {flare(p, 42, 48, 10)}
    </>
  ),
  (p) => (
    <>
      {radial(
        3,
        <>
          <path
            d="M11 15C48 59 61 2 41 2C81-8 92 50 52 57C20 58 1 42 11 15Z"
            fill={p.energy}
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M17 25Q34 43 54 23Q60 15 51 6Q71 11 64 28Q46 57 17 25Z" fill={p.light} />
        </>,
      )}
      <circle cx="50" cy="50" r="17" fill={p.core} stroke={ink} strokeWidth="4" />
      {flare(p, 50, 50, 20)}
    </>
  ),
]
export const glyphs = [...flame, ...storm, ...frost, ...machine, ...voidGlyphs, ...bio]
