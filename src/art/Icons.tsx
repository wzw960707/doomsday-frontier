import { useId } from 'react'
import {
  Shield,
  Flame,
  Orbit,
  CloudLightning,
  Bot,
  Box,
  RadioTower,
  ShieldHalf,
  Microscope,
  Factory,
  Warehouse,
  Landmark,
  Cross,
  Dumbbell,
  Hotel,
  BatteryCharging,
  Skull,
  Atom,
  Snowflake,
  Dna,
  Swords,
  FlaskConical,
  Bug,
  CircleDot,
  Sun,
  Wind,
  Shell,
  Grip,
  Disc,
  Timer,
  Focus,
  TriangleAlert,
  Waypoints,
  Siren,
  Layers,
  Magnet,
  Hexagon,
  Dog,
  Plane,
  Drill,
  Fan,
  Star,
  HeartPulse,
  Zap,
  Bomb,
  Volleyball,
  Combine,
  CloudRain,
  Volume2,
  ShieldAlert,
  Waves,
  Tornado,
  Biohazard,
  CodeXml,
  Satellite,
  Container,
  KeyRound,
  Target,
  Scan,
  Component,
  Power,
  ServerCog,
  Cpu,
  Origami,
  UnfoldVertical,
} from 'lucide-react'
import { colors, grades, gradeColors, skills } from '../content/skills'
import { gearName } from '../content/gear'
import type { Currency } from '../meta/profile'
const pictures = [
  CircleDot,
  Flame,
  CloudRain,
  Orbit,
  Bomb,
  Origami,
  Zap,
  Magnet,
  Target,
  Grip,
  Waypoints,
  Tornado,
  Drill,
  Wind,
  Hexagon,
  ShieldHalf,
  Snowflake,
  Star,
  RadioTower,
  Plane,
  Fan,
  Dog,
  Scan,
  Bot,
  Volleyball,
  UnfoldVertical,
  Disc,
  Timer,
  Swords,
  Atom,
  CloudLightning,
  FlaskConical,
  Bug,
  Dna,
  Waves,
  Biohazard,
]
export function SkillArt({ id }: { id: number }) {
  const s = skills[id],
    Icon = pictures[id]
  return (
    <span
      className="skillArt"
      title={s.name}
      style={{ color: colors[s.school], borderColor: gradeColors[s.grade] }}
    >
      <Icon size="68%" strokeWidth={2.2} />
    </span>
  )
}
export const symbols = [
  Shield,
  Box,
  Atom,
  BatteryCharging,
  CloudLightning,
  HeartPulse,
  Layers,
  Siren,
  ShieldAlert,
  Combine,
  Component,
  Volume2,
  Sun,
  Satellite,
  CodeXml,
  KeyRound,
  Skull,
  Power,
  Dumbbell,
  Flame,
  TriangleAlert,
  Shell,
  Focus,
  Star,
  Container,
  Factory,
  ServerCog,
  Cpu,
]
export const baseIcons = [
  Landmark,
  Factory,
  Microscope,
  BatteryCharging,
  Dumbbell,
  Cross,
  Warehouse,
  RadioTower,
  Hotel,
  Shield,
]
type Art = Currency | 'tasks' | 'events' | 'shop' | 'codex' | 'wing' | 'crate' | 'gear'
const shapes = {
  gold: (
    <>
      <ellipse cx="50" cy="50" rx="41" ry="42" fill="#a9640f" />
      <ellipse cx="48" cy="45" rx="40" ry="40" fill="#ffd145" stroke="#ffed94" strokeWidth="4" />
      <circle cx="48" cy="45" r="30" fill="#e28a10" stroke="#f4ab1d" strokeWidth="4" />
      <path fill="#fff094" d="M25 32H73L49 67L38 50H49L54 42H32Z" />
    </>
  ),
  crystal: (
    <>
      <path fill="#006dba" d="M4 61L39 12L68 6L96 26L87 65L36 96L9 85Z" />
      <path fill="#40eeff" d="M4 57L40 10L68 5L95 25L64 50L12 82Z" />
      <path fill="#00c1ff" d="M12 82L63 48L74 54L34 90Z" />
      <path fill="#e4ffff" d="M4 60L40 10L69 6L52 19L32 40L66 22L43 48L11 74Z" />
      <path fill="#9ffaff" d="M66 25L95 26L76 49L63 48Z" />
    </>
  ),
  metal: (
    <>
      <path fill="#6886ab" d="M2 62L22 32L70 8L94 23V67L35 93L4 80Z" />
      <path fill="#b2cde4" d="M7 53L60 28L91 44L36 71Z" />
      <path fill="#374966" d="M37 71L91 45V68L37 94Z" />
      <path fill="#e0f2ff" d="M9 25L63 3L94 17L39 42Z" />
      <path fill="#8cacf2" d="M9 25L39 42V57L9 42Z" />
      <path fill="#ffb534" d="M60 33L76 26V43L60 49Z" />
    </>
  ),
  data: (
    <>
      <path fill="#b484ff" d="M6 20L82 7L95 78L20 92Z" />
      <path fill="#47347a" d="M18 29L74 18L83 68L28 78Z" />
      <path fill="#f1c6ff" d="M30 37L64 30L69 59L36 65Z" />
    </>
  ),
  token: (
    <>
      <path fill="#fb6091" d="M51 4L95 29V72L50 97L6 73V29Z" />
      <path fill="#8b2156" d="M50 17L84 37V67L50 84L18 65V35Z" />
      <path fill="#ffe6f6" d="M50 26L58 46L77 46L62 57L67 76L50 64L32 76L40 57L22 46H42Z" />
    </>
  ),
  points: (
    <>
      <path fill="#427ce8" d="M20 0H43L50 42L64 0H85L70 53H30Z" />
      <path fill="#ffd657" d="M23 42L50 29L79 43V77L50 95L23 76Z" />
      <path fill="#ca611f" d="M50 39L57 57H73L59 66L64 82L50 71L36 82L41 66L27 57H43Z" />
    </>
  ),
  tasks: (
    <g transform="rotate(10 50 50)">
      <path fill="#274267" stroke="#d7efff" strokeWidth="3" d="M13 14H78V94H13Z" />
      <path fill="#f6fafb" d="M19 18H73V87H19Z" />
      <path fill="#a7c6dc" d="M25 34H67V41H25ZM25 49H59V56H25ZM25 63H52V70H25Z" />
      <path fill="#c57310" d="M25 12H34V4H55V12H65V27H25Z" />
      <path fill="#ffda54" d="M25 9H34V3H55V9H65V22H25Z" />
      <path fill="#1f4872" d="M37 9H52V15H37Z" />
      <path fill="#ffb51e" stroke="#71441f" strokeWidth="2" d="M44 63L57 68L85 31L96 41L64 87L39 74Z" />
      <path fill="none" stroke="#fffca4" strokeWidth="4" d="M43 65L58 72L88 34" />
    </g>
  ),
  events: (
    <g transform="rotate(-9 50 50)">
      <path
        fill="#ffb324"
        stroke="#81311e"
        strokeWidth="3"
        d="M47 32C-6 28 21 -26 49 24C72 -25 104 25 52 32L61 18Q76 10 74 20L51 29L28 16L28 22Z"
      />
      <path fill="#ba2930" d="M10 32L50 17L90 33V79L53 96L10 82Z" />
      <path fill="#ff7452" d="M10 35L54 45V92L10 79Z" />
      <path fill="#ffbd27" d="M25 32L43 37V91L26 86ZM67 38L80 34V84L65 91Z" />
      <path fill="#ef443f" stroke="#8e3224" strokeWidth="2" d="M4 28L52 38L96 26V45L52 58L4 48Z" />
      <path fill="#ffc430" d="M5 28L45 17L96 26L52 39Z" />
      <path fill="#ffeb61" d="M21 31L39 35V55L21 51ZM66 34L82 30V49L66 55Z" />
      <path fill="#fff6ba" d="M6 28L48 19L22 29L50 37Z" />
    </g>
  ),
  shop: (
    <>
      <path fill="#213855" stroke="#9fc6e2" strokeWidth="3" d="M12 32H88V90H12Z" />
      <path fill="#7fa5c7" d="M20 47H80V81H20Z" />
      <path fill="#192d4b" d="M29 54H49V81H29ZM55 54H72V73H55Z" />
      <path
        fill="#ee6339"
        stroke="#882935"
        strokeWidth="2"
        d="M17 12H83L97 39Q95 55 79 49Q66 57 53 48Q36 58 24 49Q6 56 3 39Z"
      />
      <path fill="#fff0ce" d="M31 12H44L41 44Q33 55 22 46ZM58 12H71L79 45Q69 54 60 46Z" />
      <path fill="#ffae64" d="M18 12H82L85 20H14Z" />
      <path fill="#ffc530" d="M8 81H93V90H8Z" />
    </>
  ),
  codex: (
    <g transform="rotate(12 50 50)">
      <path fill="#172c50" stroke="#aaccea" strokeWidth="3" d="M13 15L28 6H87V82L75 94H13Z" />
      <path fill="#c8ddf6" d="M16 80H79L72 90H16Z" />
      <path fill="#317bd3" d="M13 15H77V81H13Z" />
      <path fill="#f4ae3f" d="M20 14H28V81H20Z" />
      <path fill="#eefbff" d="M34 36H72L53 61L45 47H54L57 43H37Z" />
    </g>
  ),
  wing: (
    <>
      <path fill="#ed8a1e" d="M2 10L36 23L49 8L64 23L98 10L90 46L51 94L10 49Z" />
      <path
        fill="#ffe674"
        d="M0 8L34 19L47 55L7 28ZM100 8L65 19L54 55L93 28ZM9 36L46 60L52 81L17 54ZM92 36L53 61L48 82L82 55Z"
      />
      <path fill="#133268" stroke="#ffce59" strokeWidth="4" d="M51 7L30 30L50 76L70 30Z" />
      <path fill="#6ff6ff" d="M51 15L40 32L50 55L59 32Z" />
    </>
  ),
  crate: (
    <>
      <path fill="#5c7d98" d="M2 30L42 10L98 22V73L54 94L2 84Z" />
      <path fill="#263653" d="M55 43L98 22V73L55 94Z" />
      <path fill="#cce0f5" d="M2 30L42 10L98 22L54 43Z" />
      <path fill="#ffb324" d="M10 32L54 13L71 16L26 35V88L11 85ZM39 40L81 19L91 22L49 43V93L39 91Z" />
    </>
  ),
  gear: null,
}
export function Art({ kind }: { kind: Art }) {
  const id = 'shine' + useId().replaceAll(':', '')
  return (
    <svg className="art" viewBox="0 0 100 100" aria-hidden>
      <defs>
        <linearGradient id={id} x2="0.4" y2="1">
          <stop stopColor="#ffffea" stopOpacity=".65" />
          <stop offset=".54" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {shapes[kind]}
      <path fill={'url(#' + id + ')'} d="M22 26L57 13L80 27L18 56Z" />
    </svg>
  )
}
export function GearArt({ id, quality = 0 }: { id: number; quality?: number }) {
  const i = id % 6,
    col = [
      '#ff6f25',
      '#61a3ff',
      '#76f7fd',
      '#ffba2e',
      '#9865fc',
      '#64ea77',
      '#ff5265',
      '#cbdded',
      '#5de0d0',
      '#ffc05a',
    ][Math.floor(id / 6)]
  const Sign = symbols[3 + Math.floor(id / 6)]
  return (
    <span
      className="gearArt"
      title={grades[quality] + ' ' + gearName(id)}
      style={{ color: gradeColors[quality] }}
    >
      <svg viewBox="0 0 100 100">
        <g stroke="#17283f" strokeWidth="2" strokeLinejoin="round">
          {i === 0 ? (
            <g transform="rotate(-31 50 50)">
              <path fill="#909fb9" d="M2 31H68V36H98V49H67V57H50L59 77H44L34 56H25L21 70H13V50H2Z" />
              <path fill="#273749" d="M21 37H92V47H21ZM29 21H54V30H29Z" />
              <path fill={col} d="M8 32H30V48H9ZM39 36H61V44H39ZM44 61H55V70H44Z" />
            </g>
          ) : i === 1 ? (
            <>
              <path fill="#e8efff" d="M13 50Q14 9 57 12Q94 15 88 72L69 88L22 79Z" />
              <path fill="#162e4a" d="M12 39L80 49L63 72L18 59Z" />
              <path fill={col} d="M16 43L72 52L62 63L20 56Z" />
            </>
          ) : i === 2 ? (
            <>
              <path
                fill="#abbbd8"
                d="M9 39L19 13L37 8L51 23L65 9L84 17L93 44L78 54L73 86L50 95L24 83L20 54Z"
              />
              <path fill="#283854" d="M18 26L51 40L84 27L71 78L49 88L28 75Z" />
              <path fill={col} d="M17 29L50 46L84 29L77 49L51 64L22 49Z" />
            </>
          ) : (
            <>
              <path
                fill="#97a7bf"
                d={
                  i === 3
                    ? 'M51 4L91 27V72L51 96L9 73V27Z'
                    : i === 4
                      ? 'M11 10H89V90H11Z'
                      : 'M5 53L24 28L51 17L80 28L96 52L76 82L26 82Z'
                }
              />
              <path fill="#253549" d="M22 28H78V72H22Z" />
              <circle fill={col} cx="50" cy="50" r="21" />
              <Sign x={35} y={35} width={30} height={30} stroke="#142944" />
            </>
          )}
        </g>
      </svg>
    </span>
  )
}
