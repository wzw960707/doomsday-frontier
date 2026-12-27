import { useGame, Wallet, pad, type Page } from './context'
import { useEffect, useState } from 'react'
import {
  Shield,
  Mail,
  Settings,
  Maximize,
  Minimize,
  ChevronRight,
  ChevronsRight,
  Map,
  FlaskConical,
  UsersRound,
  Crosshair,
  Swords,
  BriefcaseBusiness,
  Landmark,
  ShieldHalf,
  RadioTower,
  Star,
  Repeat2,
  BookOpenCheck,
} from 'lucide-react'
import { portrait } from '../art/operator'
import { Scenery } from '../art/Scenery'
import { Art } from '../art/Icons'
import { heroes } from '../content/units'
import { nextStage, power } from '../meta/profile'
import { tasks } from '../meta/operations'
import { worlds } from '../content/world'
const nav = [
  ['base', '基地', Landmark],
  ['heroes', '干员', UsersRound],
  ['map', '战役', Crosshair],
  ['bag', '装备', BriefcaseBusiness],
  ['tech', '科技', FlaskConical],
  ['trials', '挑战', ShieldHalf],
] as const
const shortcuts = [
  ['tasks', '任务', 'tasks'],
  ['events', '活动', 'events'],
  ['shop', '商店', 'shop'],
  ['codex', '图鉴', 'codex'],
] as const
export function Fullscreen() {
  const [full, set] = useState(!!document.fullscreenElement),
    { toast } = useGame()
  useEffect(() => {
    const fn = () => set(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', fn)
    return () => document.removeEventListener('fullscreenchange', fn)
  }, [])
  return (
    <button
      title={full ? '退出全屏' : '全屏'}
      aria-label={full ? '退出全屏' : '全屏'}
      onClick={async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen()
          else await document.documentElement.requestFullscreen()
        } catch {
          toast('此浏览器不支持全屏')
        }
      }}
    >
      {full ? <Minimize /> : <Maximize />}
    </button>
  )
}
export function Home() {
  const { p, go, prep } = useGame(),
    m = nextStage(p),
    h = heroes[p.hero],
    ready = tasks(p).filter((t) => t.goal <= t.current && !p.claims.includes(t.key)),
    jump = (name: Page) =>
      go(name, name === 'tasks' ? ready.find((q) => q.group !== 8)?.group : undefined)
  return (
    <div className="home">
      <Scenery />
      <div className="heroStage">
        <img src={portrait(p.hero)} alt={h.name} className="heroArt" />
      </div>
      <div className="shade" />
      <header className="hud">
        <button className="commander" onClick={() => go('profile')}>
          <span className="head">
            <img src={portrait(p.hero, true)} alt="指挥官头像" />
            <span>LV.{p.level}</span>
          </span>
          <span className="identity">
            <strong>{p.name}</strong>
            <b>
              <Swords size={18} fill="currentColor" /> 战力 <em>{power(p).toLocaleString('en-US')}</em>
            </b>
          </span>
        </button>
        <Wallet plus />
        <div className="tools">
          <button
            title="邮件"
            aria-label="邮件"
            onClick={() => go('mail')}
            className={ready.some((t) => t.group === 8) ? 'red' : ''}
          >
            <Mail />
          </button>
          <button title="设置" aria-label="设置" onClick={() => go('settings')}>
            <Settings />
          </button>
          <Fullscreen />
        </div>
      </header>
      <aside className="quick">
        {shortcuts.map(([to, name, kind]) => (
          <button
            onClick={() => jump(to)}
            key={to}
            className={
              (to === 'tasks' && ready.some((t) => t.group !== 8)) ||
              (to === 'shop' && !p.bought[2]) ||
              (to === 'events' && ready.some((t) => t.group === 5 || t.group === 9))
                ? 'red'
                : ''
            }
          >
            <Art kind={kind} />
            <span>{name}</span>
          </button>
        ))}
      </aside>
      <button className="season" onClick={() => go('events')}>
        <Art kind="wing" />
        <span>
          <em>S{pad((p.season % 99) + 1)} · FRONTIER</em>
          <strong>边境赛季</strong>
        </span>
        <ChevronRight />
      </button>
      <button className="heroTag" onClick={() => go('heroes')}>
        <span>
          <Shield size={16} />
          {h.role}
        </span>
        <strong>
          {h.name}
          <Repeat2 />
        </strong>
        <i>
          {Array.from({ length: h.grade + 1 }, (_, i) => (
            <Star key={i} fill="currentColor" />
          ))}
        </i>
      </button>
      <section className="mission">
        <button className="missionInfo" onClick={() => go('map', m.world)}>
          <div>
            <small>
              <RadioTower size={15} /> 第 {pad(m.world + 1)} 章
            </small>
            <em>CHAPTER {pad(m.world + 1)}</em>
          </div>
          <h1>
            {worlds[m.world].name}
            <ChevronRight />
          </h1>
          <p>
            <Map size={17} />
            {m.mode === 'boss' ? '决战' : m.world + 1 + '-' + pad(m.index + 1)}　{m.name}
          </p>
        </button>
        <button className="deploy" onClick={() => prep(m)}>
          <Crosshair />
          <strong>开始战斗</strong>
          <ChevronsRight />
        </button>
      </section>
      <nav className="dock">
        {nav.map(([to, name, Icon]) => (
          <button key={to} className={to === 'map' ? 'selected' : ''} onClick={() => go(to)}>
            <Icon />
            <strong>{name}</strong>
          </button>
        ))}
      </nav>
    </div>
  )
}
export function Guide() {
  const { go } = useGame()
  return (
    <button className="line" onClick={() => go('tasks', 0)}>
      <BookOpenCheck /> 新手行动 <ChevronRight />
    </button>
  )
}
