import { memo } from 'react'
import { colors, grades, gradeColors, skills } from '../content/skills'
import { gearName, sets } from '../content/gear'
import type { Currency } from '../meta/profile'
import { Badge, Finish, usePaint, spectra, flare, repeat, radial, type Paint } from './finish'
import { finishes, gearGlyphs } from './gearGlyphs'
import { glyphs } from './skillGlyphs'

export const SkillArt = memo(function SkillArt({ id }: { id: number }) {
  const s = skills[id],
    p = usePaint(spectra[s.school])
  return (
    <span className="skillArt" title={s.name} style={{ color: colors[s.school] }}>
      <Badge p={p} grade={s.grade} school={s.school}>
        {glyphs[id](p)}
      </Badge>
    </span>
  )
})
export const GearArt = memo(function GearArt({ id, quality = 0 }: { id: number; quality?: number }) {
  const set = Math.floor(id / 6),
    p = usePaint(finishes[set])
  return (
    <span
      className="gearArt"
      title={grades[quality] + ' ' + gearName(id)}
      style={{ color: gradeColors[quality] }}
    >
      <Badge p={p} grade={quality} school={sets[set].school}>
        {gearGlyphs[id % 6](p, set)}
      </Badge>
    </span>
  )
})

const inks = {
  gold: ['#fffbaa', '#ffb511', '#ad4306'],
  crystal: spectra[2],
  metal: finishes[7],
  data: spectra[4],
  token: ['#ffc6be', '#ff4883', '#99115b'],
  points: spectra[3],
  tasks: spectra[3],
  events: spectra[0],
  shop: spectra[2],
  codex: spectra[1],
  wing: spectra[3],
  crate: spectra[3],
  gear: finishes[9],
  med: ['#fff8e5', '#ff645e', '#b52244'],
  base: spectra[2],
  heroes: spectra[1],
  battle: spectra[0],
  trials: spectra[4],
} satisfies Record<Currency | string, string[]>
type Kind = keyof typeof inks
const gold = '#ffcb40',
  black = '#101a31'
function item(kind: Kind, p: Paint) {
  switch (kind) {
    case 'gold':
      return (
        <g transform="rotate(26 50 50)">
          <circle cx="51" cy="54" r="43" fill={p.glass} stroke="#9d4218" strokeWidth="3" />
          <circle cx="46" cy="46" r="42" fill={p.glass} stroke="#fff4b5" strokeWidth="2" />
          <circle cx="46" cy="46" r="34" fill={p.core} stroke="#c4690d" strokeWidth="3" />
          <circle
            cx="46"
            cy="46"
            r="30"
            strokeDasharray="3 5"
            fill="none"
            stroke="#ffeb77"
            strokeWidth="3"
          />
          <path d="M23 35H70L45 70 33 50H44L49 43H29Z" fill={p.light} stroke="#ac4509" strokeWidth="3" />
          <path d="M23 33H70L45 66 36 49H44L50 42H29Z" fill="#fffbd0" />
          {flare(p, 14, 26, 12)}
        </g>
      )
    case 'crystal':
      return (
        <>
          <path
            fill={p.energy}
            stroke="#1452c4"
            strokeWidth="2"
            d="M4 61L35 13 69 5 98 29 85 67 40 95 9 85Z"
          />
          <path fill={p.glass} d="M4 61L36 13 69 5 55 29 19 73ZM19 73L55 29 94 29 74 55 39 92Z" />
          <path fill={p.shade} d="M40 93L74 55 95 30 85 67ZM10 84L18 74 40 93Z" />
          <path
            fill="#faffff"
            d="M8 62L37 15 67 6 44 20 33 36 55 29 15 76 29 43ZM55 29L93 29 77 36ZM21 77L72 54 40 89 49 70Z"
          />
          {flare(p, 57, 29, 14)}
        </>
      )
    case 'metal':
      return (
        <>
          {repeat(3, (i) => (
            <g transform={`translate(${[1, 18, 8][i]} ${[43, 29, 3][i]})`}>
              <path
                d="M0 25L49 1 79 10 80 31 30 54 0 45Z"
                fill={p.metal}
                stroke={black}
                strokeWidth="2"
              />
              <path fill={p.dark} d="M30 35L79 11V31L30 54Z" />
              <path fill="#e5f6ff" d="M1 25L50 2 78 11 30 35Z" />
              <path fill="#9aabc5" d="M10 25L52 5 67 11 29 30Z" />
              <path fill={gold} d="M16 18L24 14 54 23V42L45 46V28Z" />
              <path fill="#fff" d="M2 25L28 34 21 38H2Z" />
            </g>
          ))}
          {flare(p, 38, 12, 8)}
        </>
      )
    case 'data':
      return (
        <g transform="rotate(-14 50 50)">
          <path fill={p.dark} stroke={p.light} strokeWidth="2" d="M11 9H72L90 30V90H11Z" />
          <path fill={p.energy} d="M16 13H68L85 32V84H16Z" />
          <path d="M24 26H64L76 37V70H24Z" fill={black} stroke={p.metal} strokeWidth="3" />
          {repeat(6, (i) => (
            <path d={`M${23 + i * 10} 76v12`} stroke={gold} strokeWidth="5" />
          ))}
          <path d="M31 40L50 30 70 40 50 51ZM31 47L50 57 70 47V54L50 65 31 54Z" fill={p.glass} />
          {flare(p, 32, 36, 9)}
        </g>
      )
    case 'points':
    case 'token':
      return (
        <g>
          {kind === 'points' && (
            <path fill={p.metal} stroke="#2570cb" strokeWidth="6" d="M10 4H37L49 41 63 4H90L70 55H32Z" />
          )}
          <g transform={kind === 'points' ? 'translate(11 19) scale(.78)' : 'rotate(-9 50 50)'}>
            <path fill={p.glass} stroke={p.shade} strokeWidth="3" d="M50 3L92 26V74L50 97 8 74V26Z" />
            <path fill={p.dark} stroke={p.light} strokeWidth="2" d="M50 13L83 32V68L50 87 17 68V32Z" />
            <path fill={p.energy} d="M50 21L58 40 80 43 64 57 68 78 50 65 31 78 36 57 20 43 42 40Z" />
            <path fill={p.light} d="M50 21V51L21 43 42 40ZM50 51L68 78 64 56 80 43Z" />
            {flare(p, 33, 21, 10)}
          </g>
        </g>
      )
    case 'gear':
      return gearGlyphs[2](p, 9)
    case 'heroes':
      return gearGlyphs[1](p, 1)
    case 'trials':
      return gearGlyphs[3](p, 4)
    case 'battle':
      return (
        <>
          {radial(
            2,
            <g transform="rotate(45 50 50)">
              <path d="M42 91L41 33 50 1 59 33 58 91Z" fill={p.metal} stroke={black} strokeWidth="3" />
              <path fill={p.energy} d="M27 69L42 57H58L73 69 50 75Z" />
            </g>,
          )}
          {flare(p, 48, 48, 13)}
        </>
      )
    case 'base':
      return (
        <>
          <path
            d="M3 74L19 50 32 44V24L50 8 70 24V45L82 49 97 75 52 95Z"
            fill={p.metal}
            stroke={black}
            strokeWidth="3"
          />
          <path
            fill={p.dark}
            d="M50 34L69 25V45L50 58ZM53 70L83 54 94 73 53 91ZM11 70L23 55 46 69V90Z"
          />
          <path fill={p.glass} d="M25 42L49 51 77 41V53L49 64 25 54ZM21 64L41 72V79L18 70Z" />
          {flare(p, 47, 19, 10)}
        </>
      )
    case 'med':
    case 'events':
    case 'crate':
      return (
        <g transform="rotate(-9 50 50)">
          <path d="M6 30L44 11 94 26V78L55 96 6 81Z" fill={p.energy} stroke={black} strokeWidth="3" />
          <path d="M6 31L55 44V94L6 80Z" fill={kind === 'crate' ? p.dark : p.energy} />
          <path d="M55 44L94 26V78L55 96Z" fill={kind === 'crate' ? p.metal : p.shade} />
          <path d="M6 30L44 11 94 26 55 44Z" fill={p.glass} />
          <path d="M4 44L55 58 96 40" stroke={black} strokeWidth="4" fill="none" />
          {kind === 'med' ? (
            <path fill="#fff" d="M23 45L35 48V60L48 63V74L35 71V83L23 80V68L11 65V54L23 57Z" />
          ) : (
            <path fill={gold} d="M14 32L52 14 64 17 26 35V87L14 83ZM39 39L77 21 88 24 51 42V93L39 90Z" />
          )}
          {kind === 'events' && (
            <path
              fill="none"
              stroke="#fff184"
              strokeWidth="6"
              d="M44 27C40-11-9 9 44 27C76-17 92 25 44 27"
            />
          )}
          {flare(p, 55, 43, 10)}
        </g>
      )
    case 'shop':
      return (
        <>
          <path d="M13 31H87V90H13Z" fill={p.metal} stroke={black} strokeWidth="3" />
          <path d="M26 50H46V88H26ZM53 50H79V79H53Z" fill={p.dark} />
          <path
            d="M17 12H83L97 40Q96 55 79 49Q64 56 52 48Q36 56 24 49Q8 56 3 40Z"
            fill={p.energy}
            stroke={black}
            strokeWidth="3"
          />
          <path fill="white" d="M31 13H45L41 44Q32 54 22 45ZM58 12H70L78 46Q70 53 62 45Z" />
          <path fill={gold} d="M10 82H92V91H10Z" />
          {flare(p, 20, 18, 10)}
        </>
      )
    case 'tasks':
    case 'codex':
      return (
        <g transform="rotate(10 50 50)">
          <path fill={p.dark} stroke={black} strokeWidth="3" d="M12 15L28 5H86V81L74 95H12Z" />
          <path fill={p.metal} d="M14 79H82L70 90H14Z" />
          <path fill={kind === 'tasks' ? p.metal : p.energy} d="M12 15H76V81H12Z" />
          <path fill={gold} d="M19 14H28V81H19Z" />
          {kind === 'tasks' ? (
            <>
              <path fill={p.dark} d="M34 32H68V37H34ZM34 44H59V49H34Z" />
              <path
                fill={p.glass}
                stroke={black}
                strokeWidth="2"
                d="M32 64L43 58 55 67 83 29 97 40 56 87Z"
              />
            </>
          ) : (
            <path fill="white" d="M33 36H71L53 63 44 48H53L57 43H37Z" />
          )}
          {flare(p, 27, 17, 8)}
        </g>
      )
    case 'wing':
      return (
        <>
          <path
            fill={p.energy}
            stroke={black}
            strokeWidth="2"
            d="M2 10L36 23 49 8 64 23 98 10 90 46 51 94 10 49Z"
          />
          <path
            fill={p.light}
            d="M0 8L34 19 47 55 7 28ZM100 8L65 19 54 55 93 28ZM9 36L46 60 52 81 17 54ZM92 36L53 61 48 82 82 55Z"
          />
          <path fill={p.dark} stroke={gold} strokeWidth="4" d="M51 7L30 30 50 76 70 30Z" />
          <path fill="#6ff6ff" d="M51 15L40 32 50 55 59 32Z" />
          {flare(p, 49, 26, 10)}
        </>
      )
  }
}
export const Art = memo(function Art({ kind }: { kind: Kind }) {
  const p = usePaint(inks[kind])
  return (
    <svg className="art" viewBox="0 0 100 100" aria-hidden="true" strokeLinejoin="round">
      <Finish p={p} />
      {item(kind, p)}
    </svg>
  )
})
