import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Context, Modal, type Game, type Route } from './ui/context'
import { Home } from './ui/Home'
import { MapPage, Prepare, Result } from './ui/Campaign'
import { Heroes, Tech, Bag } from './ui/Loadout'
import { Account, Settings, Profile, History, Codex, Tasks } from './ui/Records'
import { Base, Expedition } from './ui/Base'
import { Rank, Events, Shop, Rift, Trials } from './ui/Trials'
import { Fight } from './ui/Fight'
import { Arena } from './battle/model'
import { audio } from './platform/audio'
import { voice } from './platform/services'
import { local, battle } from './platform/save'
import { type Receipt, settle } from './meta/results'
import { nextStage, build, tick, track } from './meta/profile'
import type { Mission } from './content/world'
import '@fontsource/rajdhani/700.css'
import './ui/style.css'
const disk = local()
const first = disk.read()
const resume = disk.resume(first)
const home: Route = { page: 'home' }
type Question = { title: string; msg: string; action: () => void }
function App() {
  const [p, set] = useState(first),
    latest = useRef(p),
    [stack, nav] = useState<Route[]>([home]),
    route = stack[stack.length - 1]
  const [stage, setStage] = useState<Mission>(() => nextStage(p)),
    [a, start] = useState<Arena | null>(resume),
    [result, receipt] = useState<Receipt | null>(null)
  const [msg, show] = useState(''),
    timer = useRef(0),
    [question, dialog] = useState<Question | null>(null),
    busy = useRef(!!a)
  const toast = (s: string) => {
    window.clearTimeout(timer.current)
    show(s)
    timer.current = window.setTimeout(() => show(''), 2450)
  }
  const change = (fn: Parameters<Game['change']>[0], sound = 13, deployment?: Arena) => {
    try {
      const q = structuredClone(latest.current)
      tick(q)
      const message = fn(q)
      disk.write(q, deployment)
      latest.current = q
      set(q)
      audio.configure(q.settings)
      if (message) {
        toast(message)
        audio.play(sound)
      }
      return true
    } catch (e) {
      toast(
        e instanceof DOMException
          ? '保存失败，请检查浏览器存储权限和剩余空间'
          : e instanceof Error
            ? e.message
            : '保存失败，请检查存储空间',
      )
      return false
    }
  }
  function back() {
    nav((list) => (list.length > 1 ? list.slice(0, -1) : [home]))
  }
  const go: Game['go'] = (page, index) => {
    if (page === 'prep') setStage(nextStage(latest.current))
    nav((list) => (page === 'home' ? [home] : [...list.slice(0, 28), { page, index }]))
  }
  const prep = (m: Mission) => {
    setStage(m)
    nav((list) => [...list.filter((r) => r.page !== 'prep' && r.page !== 'result'), { page: 'prep' }])
  }
  const deploy = (m: Mission) => {
    if (busy.current) return
    const seed = Math.floor(Math.random() * 4294967294) + 1
    const arena = new Arena(m, build(latest.current), seed)
    if (
      change(
        (q) => {
          if (m.mode === 'event' && m.day !== q.day) throw new Error('今日行动已刷新，请返回活动中心')
          if (m.mode === 'abyss' && m.week !== q.week) throw new Error('深渊已重置，请返回特别行动')
          q.active = seed
          track(q, 'battle_start', m.id)
          if (m.mode === 'event') track(q, 'activity_enter', m.name)
        },
        13,
        arena,
      )
    ) {
      busy.current = true
      start(arena)
    }
  }
  const finish = () => {
    if (!a || !busy.current) return
    let report: Receipt | null = null
    if (
      !change((q) => {
        report = settle(q, a.report())
      })
    ) {
      // Keep a terminal checkpoint when only the larger profile write failed.
      try {
        disk.checkpoint(a, latest.current)
      } catch {
        /* Leave the previous snapshot untouched. */
      }
      set({ ...latest.current })
      return
    }
    busy.current = false
    try {
      disk.disk.removeItem(battle)
    } catch {
      /* The cleared run ID already invalidates this snapshot. */
    }
    audio.pause(false)
    audio.play(a.ended === 'win' ? 12 : 14)
    if (a.ended === 'win') voice('operator/' + a.b.hero, 'victory')
    receipt(report)
    start(null)
    nav([home, { page: 'result' }])
  }
  const save = () => {
    if (a && busy.current && !a.ended)
      try {
        disk.checkpoint(a, latest.current)
      } catch {
        toast('战斗快照保存失败，请释放存储空间')
      }
  }
  useEffect(() => {
    if (disk.error) toast(disk.error)
    change((q) => {
      if (!resume) q.active = 0
      track(q, 'session_start')
    })
    let stamp = Date.now()
    const log = () => {
      if (stamp) {
        const seconds = Math.floor((Date.now() - stamp) / 1000)
        change((q) => track(q, 'session_time', String(seconds)))
        stamp = 0
      }
    }
    const visible = () => {
      if (document.hidden) {
        audio.pause(true)
        log()
      } else {
        stamp = Date.now()
        if (!busy.current) audio.pause(false)
        change(() => {})
      }
    }
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy.current && !document.querySelector('dialog[open]')) back()
    }
    const wake = () => audio.wake()
    window.addEventListener('keydown', keyboard)
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    window.addEventListener('pagehide', log)
    document.addEventListener('visibilitychange', visible)
    const clock = setInterval(() => {
      if (!document.hidden && !busy.current) change(() => {})
    }, 60000)
    return () => {
      window.removeEventListener('keydown', keyboard)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
      window.removeEventListener('pagehide', log)
      document.removeEventListener('visibilitychange', visible)
      clearInterval(clock)
    }
  }, [])
  const pages = {
    home: <Home />,
    profile: <Profile />,
    map: <MapPage />,
    prep: <Prepare />,
    heroes: <Heroes />,
    bag: <Bag />,
    base: <Base />,
    expedition: <Expedition />,
    tech: <Tech />,
    codex: <Codex />,
    tasks: <Tasks />,
    mail: <Tasks />,
    shop: <Shop />,
    events: <Events />,
    trials: <Trials />,
    rank: <Rank />,
    rift: <Rift />,
    settings: <Settings />,
    account: <Account />,
    history: <History />,
    result: result ? <Result data={result} /> : <Home />,
  }
  return (
    <Context.Provider
      value={{
        p,
        go,
        prep,
        deploy,
        back,
        remember: (index) => nav((list) => [...list.slice(0, -1), { ...list[list.length - 1], index }]),
        m: stage,
        toast,
        change,
        route,
        ask: (title, msg, action) => dialog({ title, msg, action }),
      }}
    >
      <main
        className={p.settings.low ? 'low' : ''}
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest('button')) audio.play(13)
        }}
      >
        {a ? (
          <Fight a={a} save={save} finish={finish} resumed={a === resume} />
        ) : (
          <div className="surface" key={route.page + '-' + route.index}>
            {pages[route.page]}
          </div>
        )}
        {question && (
          <Modal title={question.title} close={() => dialog(null)}>
            <p>{question.msg}</p>
            <div className="row stretch">
              <button className="secondary" onClick={() => dialog(null)}>
                取消
              </button>
              <button
                className="primary"
                onClick={() => {
                  dialog(null)
                  question.action()
                }}
              >
                确认
              </button>
            </div>
          </Modal>
        )}
        {msg &&
          createPortal(
            <div role="status" className="toast">
              {msg}
            </div>,
            document.querySelector('dialog[open]') ?? document.body,
          )}
      </main>
    </Context.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
