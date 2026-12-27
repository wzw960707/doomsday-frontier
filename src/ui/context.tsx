import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import { X, ChevronLeft, ChevronRight, Home } from 'lucide-react'
import type { Profile, Currency, Reward } from '../meta/profile'
import { currencies } from '../meta/profile'
import { Art } from '../art/Icons'
import type { Mission } from '../content/world'
export type Page =
  | 'home'
  | 'map'
  | 'prep'
  | 'bag'
  | 'heroes'
  | 'base'
  | 'tech'
  | 'codex'
  | 'tasks'
  | 'shop'
  | 'events'
  | 'mail'
  | 'settings'
  | 'profile'
  | 'history'
  | 'trials'
  | 'rank'
  | 'rift'
  | 'expedition'
  | 'result'
  | 'account'
export type Route = { page: Page; index?: number }
export type Game = {
  p: Profile
  route: Route
  m: Mission
  go: (name: Page, index?: number) => void
  back: () => void
  remember: (index: number) => void
  prep: (m: Mission) => void
  deploy: (m: Mission) => void
  toast: (s: string) => void
  change: (fn: (p: Profile) => string | void, sound?: number) => boolean
  ask: (title: string, msg: string, action: () => void) => void
}
export const Context = createContext<Game>(null!)
export const useGame = () => useContext(Context)
export const pad = (n: number) => String(n).padStart(2, '0')
export const clock = (t: number) => {
  const n = Math.max(0, Math.ceil(t))
  return (n >= 3600 ? Math.floor(n / 3600) + ':' : '') + pad(Math.floor(n / 60) % 60) + ':' + pad(n % 60)
}
export function Wallet({
  keys = ['gold', 'crystal', 'metal'],
  plus = false,
}: {
  keys?: Currency[]
  plus?: boolean
}) {
  const { p, go } = useGame()
  return (
    <div className="wallet">
      {keys.map((k, i) => (
        <button
          key={k}
          aria-label={currencies[k]}
          title={currencies[k] + ' · 前往补给商店'}
          onClick={() => go('shop', [0, 5, 0, 0, 3, 4][Object.keys(currencies).indexOf(k)])}
        >
          <Art kind={k} />
          <b>{p.wallet[k].toLocaleString('en-US')}</b>
          {plus && <i>+</i>}
          <span hidden>{i}</span>
        </button>
      ))}
    </div>
  )
}
export function Price({ r }: { r: Reward }) {
  return (
    <span className="price">
      {(Object.keys(r) as Currency[])
        .filter((k) => r[k])
        .map((k) => (
          <b key={k} title={currencies[k]}>
            <Art kind={k} />
            {r[k]}
          </b>
        ))}
    </span>
  )
}
export function PageBox({
  title,
  sub,
  children,
  resources,
  cls = '',
}: {
  title: string
  sub: string
  children: ReactNode
  resources?: Currency[]
  cls?: string
}) {
  const { back, go } = useGame()
  return (
    <div className={'screen ' + cls}>
      <header className="pageHead">
        <button aria-label="返回" onClick={back}>
          <ChevronLeft />
        </button>
        <h1>
          {title}
          <small>{sub}</small>
        </h1>
        <Wallet keys={resources} />
        <button aria-label="返回主城" onClick={() => go('home')}>
          <Home />
        </button>
      </header>
      <div className="bodyScroll">
        <div className="pageBody">{children}</div>
      </div>
    </div>
  )
}
export function Modal({
  title,
  close,
  children,
  cls = '',
}: {
  title: string
  close: () => void
  children: ReactNode
  cls?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      className={cls}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X />
          </button>
        </header>
        <div className="modalBody">{children}</div>
      </div>
    </dialog>
  )
}
export function Tabs({
  items,
  index,
  select,
}: {
  items: string[]
  index: number
  select: (i: number) => void
}) {
  return (
    <nav className="tabs">
      {items.map((name, i) => (
        <button className={index === i ? 'on' : ''} key={name} onClick={() => select(i)}>
          {name}
        </button>
      ))}
    </nav>
  )
}
export function Bar({ value, max }: { value: number; max: number }) {
  return (
    <span className="bar">
      <i style={{ width: Math.max(0, Math.min(100, (value / max) * 100)) + '%' }} />
    </span>
  )
}
export function Jump({ title, to, detail }: { title: string; to: Page; detail?: string }) {
  const { go } = useGame()
  return (
    <button className="line" onClick={() => go(to)}>
      {title}
      <small>{detail}</small>
      <ChevronRight />
    </button>
  )
}
