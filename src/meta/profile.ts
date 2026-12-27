import type { Gear } from '../content/gear'
import {
  rollQuality,
  primary,
  suit,
  mainValue,
  value,
  score,
  cost,
  limits,
  gearName,
  upgradeNames,
} from '../content/gear'
import { heroes } from '../content/units'
import { balance as B } from '../content/balance'
import { campaign, mission } from '../content/world'
import type { Build, Report } from '../battle/model'
export const currencies = {
  gold: '金币',
  crystal: '能源晶体',
  metal: '装备材料',
  data: '科研数据',
  token: '活动代币',
  points: '赛季积分',
}
export type Currency = keyof typeof currencies
export type Wallet = Record<Currency, number>
export type Reward = Partial<Wallet>
export type Counters = Record<string, number>
export type Rig = { lv: number; end: number; work?: number }
export type Profile = {
  version: number
  rev: number
  uid: string
  name: string
  created: number
  time: number
  day: number
  week: number
  season: number
  level: number
  xp: number
  wallet: Wallet
  hero: number
  ally: number
  levels: number[]
  talents: number[]
  tech: number[]
  gear: Gear[]
  wear: number[]
  next: number
  cleared: string[]
  stars: Counters
  book: number[]
  buildings: Rig[]
  collected: number
  remainder?: Reward
  bountyStage?: string
  explore: { end: number; team: number[]; task: number; chance: number } | null
  floor: number
  rift: { rooms: number[][]; step: number; buff: number; lives: number }
  totals: Counters
  daily: Counters
  weekly: Counters
  seasonal: Counters
  claims: string[]
  bought: Counters
  bounty: number
  history: Report[]
  active: number
  settings: {
    sfx: boolean
    music: boolean
    volume: number
    low: boolean
    fast: number
    analytics: boolean
  }
  events: { at: number; event: string; detail: string }[]
}
export const dayId = (t: number) => Math.floor((t + 8 * 3600000) / 86400000)
export function rift() {
  const rooms = [
    [0, 2],
    [3, 4],
    [0, 1],
    [2, 5],
    [3, 1],
    [4, 5],
  ].map((r) => [r[Math.floor(Math.random() * 2)], Math.floor(Math.random() * 6)])
  for (const r of rooms) if (r[0] === r[1]) r[1] = (r[0] + 1) % 6
  rooms[0] = [0, 1]
  rooms.push([6])
  return { rooms, step: 0, buff: 0, lives: 2 }
}
export function fresh(time = Date.now()): Profile {
  const day = dayId(time)
  const p: Profile = {
    version: 2,
    rev: 0,
    uid: Math.floor(10000000 + Math.random() * 90000000).toString(),
    name: '边境指挥官',
    created: time,
    time,
    day,
    week: Math.floor((day + 3) / 7),
    season: Math.floor(day / 30),
    level: 1,
    xp: 0,
    wallet: { gold: 1680, crystal: 120, metal: 65, data: 18, token: 0, points: 0 },
    hero: 0,
    ally: -1,
    levels: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0],
    talents: Array(10).fill(0),
    tech: Array(6).fill(0),
    gear: [],
    wear: [],
    next: 1,
    cleared: [],
    stars: {},
    book: [],
    buildings: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1].map((lv) => ({ lv, end: 0 })),
    collected: time,
    explore: null,
    floor: 1,
    rift: rift(),
    totals: { days: 1 },
    daily: {},
    weekly: {},
    seasonal: {},
    claims: [],
    bought: {},
    bounty: 0,
    bountyStage: campaign[0].id,
    history: [],
    active: 0,
    settings: { sfx: true, music: true, volume: 0.48, low: false, fast: 1, analytics: true },
    events: [],
  }
  for (const id of [0, 7, 14, 21, 28, 35, 1, 2, 18, 37]) {
    const g = addGear(p, id, id === 18 ? 2 : 1)
    if (id < 36 && p.wear[id % 6] === undefined) p.wear[id % 6] = g.uid
  }
  track(p, 'first_open')
  return p
}
export function verify(ok: unknown, msg: string): asserts ok {
  if (!ok) throw new Error(msg)
}
export function track(p: Profile, event: string, detail = '') {
  if (p.settings.analytics) {
    p.events.push({ at: p.time, event, detail })
    if (p.events.length > 800) p.events.splice(0, p.events.length - 800)
  }
}
export function inc(p: Profile, key: string, n = 1) {
  for (const c of [p.totals, p.daily, p.weekly, p.seasonal]) c[key] = (c[key] || 0) + n
}
export const format = (r: Reward) =>
  Object.entries(r)
    .filter(([, v]) => v)
    .map(([k, v]) => currencies[k as Currency] + ' ×' + v)
    .join('  ')
export function pay(p: Profile, price: Reward) {
  for (const [k, n] of Object.entries(price))
    verify(n >= 0 && p.wallet[k as Currency] >= n, currencies[k as Currency] + '不足')
  for (const [k, n] of Object.entries(price)) p.wallet[k as Currency] -= n
}
export function grant(p: Profile, r: Reward) {
  for (const [k, n] of Object.entries(r)) {
    verify(n >= 0, '无效奖励')
    p.wallet[k as Currency] += n
  }
}
export const storageHours = (p: Profile) => Math.min(24, 7 + p.buildings[6].lv)
export function tick(p: Profile, time = Date.now()) {
  const previous = p.time
  const t = (p.time = Math.max(p.time, time)),
    d = dayId(t),
    w = Math.floor((d + 3) / 7),
    s = Math.floor(d / 30)
  if (p.season < s) {
    p.season = s
    p.seasonal = {}
    p.wallet.points = 0
  }
  if (p.week < w) {
    p.week = w
    p.floor = 1
    p.weekly = {}
  }
  if (p.day < d) {
    p.day = d
    p.daily = {}
    p.bounty = 0
    p.bountyStage = nextStage(p).id
    p.bought = {}
    inc(p, 'days')
    p.claims = p.claims.filter(
      (key) =>
        !key.startsWith('d:') &&
        (!key.startsWith('w:') || key.startsWith('w:' + w + ':')) &&
        (!key.startsWith('s:') || key.startsWith('s:' + s + ':')),
    )
    track(p, 'return', String(d - dayId(p.created)))
  }
  p.bountyStage ??= nextStage(p).id
  // Accumulate level × milliseconds. An upgrade only changes production from completion onward.
  const warehouse = p.buildings[6]
  const fullAt = p.collected + storageHours(p) * 3600000
  const expands = warehouse.end && warehouse.end <= t && storageHours(p) < 24
  const until = Math.min(t, fullAt + (expands ? 3600000 : 0))
  p.buildings.forEach((b, i) => {
    const from = b.work === undefined ? p.collected : previous
    const span = (end: number) => Math.max(0, end - from)
    b.work = (b.work || 0) + span(until) * b.lv
    if (b.end && b.end <= t) {
      b.work += Math.max(0, until - Math.max(b.end, from))
      b.lv++
      b.end = 0
      inc(p, 'base')
      track(p, 'building', String(i))
    }
  })
}
export function addGear(
  p: Profile,
  id = Math.floor(Math.random() * 60),
  quality = rollQuality(Math.random()),
) {
  const g: Gear = {
    uid: p.next++,
    id,
    quality,
    level: 0,
    refine: 0,
    star: 0,
    lock: false,
    affix: Math.floor(Math.random() * 10),
    roll: 2 + Math.floor(Math.random() * 6),
  }
  p.gear.push(g)
  if (!p.book.includes(id)) p.book.push(id)
  inc(p, 'obtain')
  return g
}
export const equipped = (p: Profile) => p.wear.map((uid) => p.gear.find((g) => g.uid === uid)!)
export const power = (p: Profile) =>
  100 +
  p.level * 24 +
  p.levels[p.hero] * 65 +
  p.talents[p.hero] * 130 +
  equipped(p).reduce((a, g) => a + score(g), 0) +
  p.tech.reduce((s, n) => s + n * 21, 0) +
  p.buildings.reduce((s, b) => s + b.lv * 9, 0)
export function build(p: Profile): Build {
  const h = heroes[p.hero],
    lv = p.levels[h.id],
    talent = p.talents[h.id],
    eq = equipped(p),
    sets = Array(10).fill(0),
    attrs = Array(10).fill(0),
    building = (id: number) => p.buildings[id].lv - 1
  for (const g of eq) {
    sets[suit(g)]++
    attrs[primary[g.id % 6]] += mainValue(g)
    attrs[g.affix] += g.roll * value(g) * 0.68
  }
  const ally = p.ally >= 0 ? (1 + 0.15 * p.levels[p.ally]) * (h.id === 9 ? 2 : 1) : 0
  for (const [i, n] of sets.entries()) if (n >= 2 && i >= 6) attrs[[1, 7, 4, 0][i - 6]] += 12
  if (ally) attrs[[1, 4, 3, 7, 2, 8, 6, 5, 9, 0][p.ally]] += ally * 4
  return {
    hero: h.id,
    ally: p.ally,
    attack:
      18 * h.atk * B.player(p.level, lv) * (1 + attrs[0] / 100 + building(1) * 0.025 + talent * 0.04),
    hp: Math.round(290 * h.hp * (1 + attrs[7] / 100 + 0.024 * lv + 0.05 * building(5))),
    crit: (h.id === 0 ? 0.2 : 0.05) + attrs[1] / 100,
    critDmg: 1.7 + attrs[2] / 100,
    speed: 1 + attrs[3] / 100 + 0.02 * building(4),
    armor: attrs[8] + 4 * building(9),
    skill: 1 + attrs[4] / 100 + (h.id === 1 ? 0.3 : 0) + 0.02 * building(2),
    area: Math.min(1.8, 1 + attrs[5] / 100),
    haste: Math.min(1.95, 1 + attrs[6] / 100),
    duration: Math.min(2, 1 + attrs[9] / 100 + (sets[8] >= 4 ? 0.35 : 0)),
    talent,
    sets,
    weapon: suit(eq[0]),
    device: suit(eq[5]),
    tech: [...p.tech],
  }
}
export function autoEquip(p: Profile) {
  for (const g of p.gear) {
    const i = g.id % 6
    if (score(g) > score(p.gear.find((x) => x.uid === p.wear[i])!)) p.wear[i] = g.uid
  }
  return '已按装备评分穿戴'
}
export const spare = (p: Profile, g: Gear) => !g.lock && !p.wear.includes(g.uid)
export function dismantle(p: Profile, list: Gear[]) {
  const valid = [...new Set(list)].filter((x) => spare(p, x) && p.gear.includes(x))
  verify(valid.length, '没有可分解的装备')
  const gain = {
    metal: valid.reduce((v, g) => v + 3 + g.quality * 3 + g.level + g.refine * 3 + g.star * 6, 0),
  }
  p.gear = p.gear.filter((g) => !valid.includes(g))
  grant(p, gain)
  return '分解 ' + valid.length + ' 件，获得 ' + format(gain)
}
export const fodder = (p: Profile, g: Gear) =>
  p.gear
    .filter((x) => x !== g && spare(p, x) && x.quality === g.quality && !x.star && !x.refine && !x.level)
    .slice(0, 2)
export function forge(p: Profile, g: Gear, i: number) {
  verify(g && p.gear.includes(g) && !g.lock, '请先解除锁定')
  verify(Number.isInteger(i) && i >= 0 && i < upgradeNames.length, '未知改造方式')
  if (i !== 4)
    verify([g.level, g.refine, g.star, g.quality, 0, g.quality][i] < (limits[i] ?? 5), '已达上限')
  if (i === 5) {
    const feed = fodder(p, g)
    verify(feed.length === 2, '还需两件同品质且未强化的闲置装备')
    pay(p, cost(g, i))
    p.gear = p.gear.filter((x) => !feed.includes(x))
    g.quality++
  } else {
    pay(p, cost(g, i))
    if (i === 0) g.level++
    if (i === 1) g.refine++
    if (i === 2) g.star++
    if (i === 3) g.quality++
    if (i === 4) {
      g.affix = (g.affix + 1 + Math.floor(Math.random() * 9)) % 10
      g.roll = Math.min(10, g.roll + 1)
    }
  }
  inc(p, 'forge')
  inc(p, 'forge' + i)
  return gearName(g.id) + ' ' + upgradeNames[i] + '完成'
}
export function train(p: Profile, id: number, talent = false) {
  verify(Number.isInteger(id) && heroes[id], '未知干员')
  const lv = p.levels[id]
  if (!lv) {
    pay(p, { crystal: 60 + id * 10 })
    p.levels[id] = 1
    inc(p, 'recruit')
    return '新干员已报到'
  }
  if (talent) {
    verify(p.talents[id] < 5, '天赋已满')
    verify(lv > p.talents[id] * 3, '请先提升干员等级')
    pay(p, { data: (p.talents[id] + 1) * 10 })
    p.talents[id]++
  } else {
    verify(lv < 60, '等级已满')
    pay(p, B.heroCost(lv))
    p.levels[id]++
  }
  inc(p, 'train')
  return '培养成功'
}
export function nextStage(p: Profile) {
  const next = campaign.find((m) => !p.cleared.includes(m.id))
  if (next?.index === 0 && next.world > 0 && !p.cleared.includes(mission(next.world - 1, 0, 'boss').id))
    return mission(next.world - 1, 0, 'boss')
  if (!next) return mission(7, 0, 'boss')
  return next
}
