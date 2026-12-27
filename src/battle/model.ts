import type { Mission } from '../content/world'
import { balance as B } from '../content/balance'
import { units } from '../content/units'
import { skills } from '../content/skills'
export type Build = {
  hero: number
  attack: number
  hp: number
  crit: number
  critDmg: number
  speed: number
  armor: number
  skill: number
  area: number
  haste: number
  duration: number
  talent: number
  sets: number[]
  weapon: number
  tech: number[]
  device: number
  ally: number
}
export const basic: Build = {
  hero: 0,
  attack: 19,
  hp: 300,
  crit: 0.19,
  critDmg: 1.7,
  speed: 1,
  armor: 0,
  skill: 1,
  area: 1,
  haste: 1,
  duration: 1,
  talent: 0,
  sets: [],
  weapon: 0,
  tech: [],
  device: -1,
  ally: -1,
}
export type Point = { x: number; y: number }
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const clamp = (v: number, a = 24, b = 576) => Math.min(b, Math.max(a, v))
/** Boss silhouettes are deliberately held below the tactical header safe zone. */
export const bossY = 176
export const floorY = (e: Pick<Enemy, 'id'>, y: number) =>
  Math.max(e.id >= 20 ? bossY : B.engageY, Math.min(B.wall, y))
/** The first 48 px are the arrival lane above the readable combat space. */
export const engageable = (e: Pick<Enemy, 'hp' | 'y'>) => e.hp > 0 && e.y >= B.engageY
export type Enemy = Point & {
  uid: number
  id: number
  hp: number
  max: number
  speed: number
  age: number
  brain: number
  phase: number
  guardUntil: number
  mini: boolean
  revive: boolean
  flash: number
  ward: number
  slow: number
  ice: number
  burn: number
  poison: number
  stacks: number
  corrode: number
  mark: number
  bomb: number
  spore: number
  leech: number
  tag: boolean
}
export type Zone = Point & {
  id: number
  lv: number
  evo: boolean
  r: number
  ttl: number
  max: number
  cd: number
  angle: number
}
export type Fx = Point & {
  kind: string
  color: string
  to: Point
  ttl: number
  max: number
  r: number
  text: string
}
export type Outcome = 'win' | 'loss' | 'retreat'
export type Report = {
  result: Outcome
  mission: Mission
  kills: number
  wave: number
  t: number
  damage: number
  casts: number[]
  learn: number[]
  evo: number[]
  slain: number[]
  seed: number
  hp: number
  maxHp?: number
  relics?: number
  core?: number
}
export type Choice = 'draft' | 'event' | 'branch' | ''
export class Arena {
  seed: number
  initial: number
  t = 0
  wave = 0
  nextWave = 0
  spawnAt = 0
  seq = 0
  xp = 0
  level = 1
  /** Preserves compatibility for a checkpoint that already contains a seeded XP burst. */
  legacyXpBurst = false
  kills = 0
  damage = 0
  count = 0
  eliteLeft = 0
  bossLeft = 0
  lastWave = false
  hp: number
  max: number
  shield = 0
  core = 100
  tox = 0
  chrono = 0
  boost = 0
  fear = 0
  jam = 0
  gun = 0
  shots = 0
  active = 0
  med = 2
  device = 0
  cool = 0
  eventAt = 3
  hazard = 28
  danger: (Point & { damage?: number }) | null = null
  relics = 0
  player = { x: 300, y: 740 }
  aim = 300
  target = 0
  skills: number[] = Array(36).fill(0)
  cd: number[] = Array(36).fill(0)
  evo: number[] = []
  branch: number[] = []
  casts: number[] = Array(36).fill(0)
  slain: number[] = Array(28).fill(0)
  options: number[] = []
  lock = -1
  roll = 3
  choice: Choice = ''
  wild = 0
  boosted = -1
  special = 0
  ended: Outcome | null = null
  mobs: Enemy[] = []
  zones: Zone[] = []
  gems: Point[] = []
  fx: Fx[] = []
  pool: Enemy[] = []
  effects: Fx[] = []
  notice = ''
  noticeTime = 0
  quiet = false
  sounds: number[] = []
  constructor(
    public m: Mission,
    public b: Build = { ...basic },
    seed = 123,
  ) {
    this.seed = this.initial = seed >>> 0
    this.hp = this.max = b.hp
    if (m.mode === 'endless') this.m = { ...m, boost: 1 + Math.floor(this.rand() * 3) }
    if (m.boost === 1 || this.m.boost === 1) this.shield = 90
    for (let i = 0; i < 10; i++)
      if (b.sets[i] >= 6) this.skills[[0, 6, 12, 18, 24, 30, 28, 15, 1, 5][i]] = 1
    this.banner('自动射击中 · 拖动调整站位，点击集火')
  }
  rand() {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  pick<T>(a: T[]) {
    return a[Math.floor(this.rand() * a.length)]
  }
  sound(n: number) {
    if (!this.quiet && this.sounds.length < 8) this.sounds.push(n)
  }
  banner(s: string) {
    this.notice = s
    this.noticeTime = 3.5
  }
  spawn(id: number, x: number, y = 72, mini = false) {
    if (this.mobs.length >= B.cap) {
      // Always reserve space for scripted arrivals without awarding a kill.
      if (id < 10 || mini) return
      const slot = this.mobs.findIndex((e) => e.id < 10)
      if (slot < 0) return
      this.pool.push(...this.mobs.splice(slot, 1))
    }
    const u = units[id],
      max = Math.round(
        u.hp *
          B.hp(this.m.rank, this.wave) *
          (mini ? 0.38 : 1) *
          (id >= 20 ? (this.m.mode === 'boss' ? 1.85 : 1) * (1 + Math.min(1.4, this.m.rank / 105)) : 1),
      )
    const data: Enemy = {
      id,
      uid: ++this.seq,
      x: clamp(x),
      y: id >= 20 ? Math.max(bossY, y) : y,
      hp: max,
      max,
      speed: u.speed * (mini ? 1.5 : 1) * (1 + Math.min(0.8, this.m.rank * 0.003)),
      age: 0,
      brain: id >= 20 ? 1 : 2 + this.rand() * 2,
      guardUntil: id >= 20 ? 1.6 : 0,
      phase: 1,
      mini,
      revive: false,
      flash: 0,
      ward: 0,
      slow: 0,
      ice: 0,
      burn: 0,
      poison: 0,
      corrode: 0,
      stacks: 0,
      mark: 0,
      bomb: 0,
      spore: 0,
      leech: 0,
      tag: this.m.rule === 2 && this.seq % 5 === 0,
    }
    const e = Object.assign(this.pool.pop() ?? {}, data)
    this.mobs.push(e)
    if (id >= 20) this.bossLeft++
    else if (id >= 10) this.eliteLeft++
    return e
  }
  nearby(p: Point, r: number, ground = false) {
    return this.mobs.filter(
      (e) => engageable(e) && (!ground || e.id !== 5) && dist(e, p) < r + (e.id >= 20 ? 37 : 9),
    )
  }
  front(strong = false) {
    let best: Enemy | undefined
    for (const e of this.mobs)
      if (engageable(e) && (!best || (strong ? e.hp > best.hp : e.y > best.y))) best = e
    return best
  }
  cluster() {
    let best = this.front(),
      n = 0
    for (let i = 0; i < this.mobs.length; i += Math.ceil(this.mobs.length / 12)) {
      const e = this.mobs[i]
      if (!engageable(e)) continue
      const k = this.nearby(e, 112).length
      if (k > n) {
        n = k
        best = e
      }
    }
    return best
  }
  zone(id: number, p: Point, ttl: number, r: number, lv = 1, evo = false, angle = 0) {
    if (this.zones.length < 90)
      this.zones.push({ id, x: p.x, y: p.y, ttl, max: ttl, r, lv, evo, cd: 0, angle })
  }
  show(kind: string, p: Point, color: string, r = 30, to: Point = p, ttl = 0.32, text = '') {
    if (this.quiet || this.fx.length >= 180) return
    this.fx.push(
      Object.assign(this.effects.pop() ?? {}, {
        kind,
        x: p.x,
        y: p.y,
        to: { x: to.x, y: to.y },
        color,
        r,
        ttl,
        max: ttl,
        text,
      }),
    )
  }
  hurt(n: number) {
    if (n <= 0) return
    n *= 100 / (100 + this.b.armor)
    this.shield -= n
    if (this.shield < 0) {
      this.hp += this.shield
      this.shield = 0
    }
    this.show('hurt', this.player, '#ff573d', 50, this.player, 0.38, '−' + Math.ceil(n))
    this.sound(15)
  }
  heal(n: number) {
    this.hp = Math.min(this.max, this.hp + n)
  }
  report(): Report {
    return {
      result: this.ended!,
      mission: this.m,
      kills: this.kills,
      wave: this.wave,
      t: this.t,
      damage: this.damage,
      casts: this.casts,
      learn: this.skills,
      evo: this.evo,
      slain: this.slain,
      seed: this.initial,
      hp: this.hp,
      maxHp: this.max,
      relics: this.relics,
      core: this.core,
    }
  }
  snapshot() {
    return { ...this, pool: [], effects: [], sounds: [], fx: [], quiet: false }
  }
  static restore(s: Arena) {
    const a = Object.assign(new Arena(s.m, s.b, s.initial), s)
    if (a.m.mode === 'endless') a.m.waves = Infinity
    return a
  }
}
// Preview a single pick without changing levels, save data or the RNG.
export function evolved(a: Arena, id: number, pick = -1) {
  const s = skills[id],
    level = a.skills[id] + Number(id === pick)
  return (
    level >= 2 &&
    !!(
      a.skills[s.partner] ||
      s.partner === pick ||
      a.wild ||
      a.b.sets[s.school] >= 4 ||
      (a.b.talent >= 2 && [0, 6, 18, 30, 12, 15, 8, 24, 32, 20][a.b.hero] === id) ||
      level >= 3
    )
  )
}
