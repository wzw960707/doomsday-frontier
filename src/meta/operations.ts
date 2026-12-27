import {
  type Profile,
  type Reward,
  type Counters,
  inc,
  verify,
  grant,
  format,
  pay,
  track,
  addGear,
  rift,
  nextStage,
} from './profile'
import { mission, label, campaign, special } from '../content/world'
import { skills } from '../content/skills'
import { units, bosses } from '../content/units'
import { sets } from '../content/gear'
import { buildings } from './base'

export const activities = [
  ['空港警报', '限时首领', '在风暴合围之前击败冰海女王。', 3, 3],
  ['物资回收', '双倍资源', '战役与主题副本获得双倍金币和材料。', 0, 11],
  ['双极共振', '技能挑战', '仅可使用指定两系异能。', 1, 4],
  ['林间火种', '主题副本', '在毒雨中保护源能核心。', 5, 1],
  ['百人斩', '限时排行', '挑战个人赛季最高击杀记录。', 4, 7],
  ['破晓庆典', '节日行动', '收集能源，赢得庆典代币。', 2, 11],
  ['风暴之眼', '赛季挑战', '跨越风暴并连续讨伐两名首领。', 6, 6],
  ['余烬回收', '收集兑换', '采集行动获得三倍活动代币。', 0, 11],
].map(([name, type, desc, world, rule], id) => ({
  id,
  name: String(name),
  type: String(type),
  desc: String(desc),
  world: +world,
  rule: +rule,
}))
export const activity = (p: Profile) => activities[p.day % activities.length]
export const eventMission = (p: Profile) => {
  const e = activity(p)
  return {
    ...mission(e.world, e.id, 'event'),
    rank: Math.min(35, 3 + p.level * 2),
    name: e.name,
    day: p.day,
    rule: e.rule,
    boost: 1,
  }
}
export const rooms = ['遭遇战', '精英伏击', '密藏', '游商', '源能回声', '休整', '守门首领']
export function enterRoom(p: Profile, n: number) {
  const r = p.rift
  verify(r.rooms[r.step].includes(n) && n >= 2 && n < 6, '路线已经改变')
  if (n === 2) grant(p, { crystal: 6, metal: 12 })
  if (n === 3) {
    pay(p, { gold: 100 })
    addGear(p, undefined, 2)
  }
  if (n === 4) r.buff = 1 + Math.floor(Math.random() * 3)
  if (n === 5) r.lives++
  r.step++
  inc(p, 'room')
  return ['', '', '获得晶体 ×6、材料 ×12', '获得精良装备', '下一战获得随机祝福', '探索机会 +1'][n]
}
export function roomMission(p: Profile, n: number) {
  const r = p.rift
  return {
    ...mission(p.week % 8, r.step, 'rift'),
    rank: r.step * 2 + p.level,
    name: rooms[n],
    rule: n === 1 ? 7 : 0,
    boost: r.buff,
    waves: n === 6 ? 6 : 4,
    index: n,
  }
}
export function resolveRoom(p: Profile, win: boolean) {
  const r = p.rift
  if (win) {
    inc(p, 'room')
    r.buff = 0
    r.step++
  } else r.lives--
  if (r.step === r.rooms.length) {
    inc(p, 'rift')
    grant(p, { crystal: 18, data: 25 })
    p.rift = rift()
  } else if (!r.lives) p.rift = rift()
}
export const stores = ['补给', '每日', '装备', '活动', '赛季', '兑换']
type Product = {
  name: string
  tab: number
  price: Reward
  gain: Reward
  limit: number
  quality?: number
}
export const products: Product[] = [
  { name: '标准合金包', tab: 0, price: { gold: 180 }, gain: { metal: 12 }, limit: 10 },
  { name: '技术档案', tab: 0, price: { gold: 250 }, gain: { data: 7 }, limit: 4 },
  { name: '每日口粮', tab: 1, price: {}, gain: { metal: 6, gold: 120 }, limit: 1 },
  { name: '前哨物资', tab: 1, price: { crystal: 6 }, gain: { gold: 440 }, limit: 2 },
  { name: '精良军备箱', tab: 2, price: { gold: 720 }, gain: {}, limit: 3, quality: 2 },
  { name: '史诗军备箱', tab: 2, price: { metal: 58 }, gain: {}, limit: 1, quality: 3 },
  { name: '行动酬金', tab: 3, price: { token: 10 }, gain: { crystal: 8 }, limit: 3 },
  { name: '行动武器箱', tab: 3, price: { token: 40 }, gain: {}, limit: 2, quality: 3 },
  { name: '赛季珍藏', tab: 4, price: { points: 280 }, gain: {}, limit: 1, quality: 4 },
  { name: '赛季物资', tab: 4, price: { points: 60 }, gain: { data: 20, metal: 20 }, limit: 2 },
  { name: '拆换能源', tab: 5, price: { metal: 20 }, gain: { crystal: 4 }, limit: 3 },
  { name: '科研补贴', tab: 5, price: { data: 10 }, gain: { gold: 200 }, limit: 3 },
]
export function buy(p: Profile, i: number) {
  const x = products[i]
  verify(x && Number.isInteger(i), '未知商品')
  verify((p.bought[i] || 0) < x.limit, '已售罄')
  pay(p, x.price)
  grant(p, x.gain)
  if (x.quality) addGear(p, undefined, x.quality)
  p.bought[i] = (p.bought[i] || 0) + 1
  inc(p, 'shop')
  track(p, 'exchange', String(i))
  return '已领取 ' + x.name
}
export const groups = ['新手', '主线', '每日', '每周', '成长', '活动', '隐藏', '成就', '邮件', '赛季']
export type Task = {
  key: string
  title: string
  goal: number
  current: number
  gain: Reward
  link: string
  group: number
}
export function tasks(p: Profile) {
  const all: Task[] = []
  const push = (
    group: number,
    id: string,
    title: string,
    goal: number,
    current: number,
    gain: Reward,
    link: string,
  ) => {
    const key =
      (group === 9
        ? 's:' + p.season + ':'
        : [2, 5].includes(group)
          ? 'd:' + p.day + ':'
          : group === 3
            ? 'w:' + p.week + ':'
            : '') +
      group +
      '-' +
      id
    all.push({ key, title, goal, current: current || 0, gain, link, group })
  }
  const count = (
    g: number,
    c: Counters,
    id: string,
    title: string,
    n: number,
    link: string,
    gain: Reward,
  ) => push(g, id, title, n, c[id], gain, link)
  const daily = { gold: 100, token: 2 },
    weekly = { metal: 30, crystal: 10 },
    begin = { gold: 140, metal: 10 }
  count(0, p.totals, 'win', '完成第一次防守', 1, 'prep', begin)
  count(0, p.totals, 'evolution', '在战场进化异能', 1, 'prep', { data: 15 })
  count(0, p.totals, 'train', '培养一名干员', 1, 'heroes', begin)
  count(0, p.totals, 'base', '完成一次建筑升级', 1, 'base', begin)
  const m = nextStage(p)
  for (const id of p.cleared)
    if (id.startsWith('campaign') || id.startsWith('boss')) {
      const [, w, i] = id.split('-')
      push(
        1,
        id,
        '收复 ' + label(mission(+w, +i, id.startsWith('boss') ? 'boss' : 'campaign')),
        1,
        1,
        { gold: 180, crystal: 4 },
        'map',
      )
    }
  if (!p.cleared.includes(m.id))
    push(1, m.id, '收复 ' + label(m), 1, 0, { gold: 180, crystal: 4 }, 'prep')
  count(2, p.daily, 'kill', '清除异兽', 120, 'prep', daily)
  count(2, p.daily, 'forge', '改造装备', 1, 'bag', daily)
  count(2, p.daily, 'collect', '领取基地收益', 1, 'base', { gold: 80, data: 4 })
  const k = (p.day + p.bounty) % 6
  const target =
    campaign.find((x) => x.id === p.bountyStage) ?? special.find((x) => x.id === p.bountyStage) ?? m
  const mob = target.pack[p.day % target.pack.length],
    skill = (p.day % 6) * 6
  const bounty = ['unit' + mob, 'skill' + skill, 'world' + target.world, 'endless', 'forge0', 'collect'][
    k
  ]
  push(
    2,
    'bounty',
    '今日悬赏 · ' +
      [
        '击杀' + units[mob].name,
        '施放' + skills[skill].name,
        '完成第 ' + (target.world + 1) + ' 区关卡',
        '完成无尽挑战',
        '强化装备两次',
        '领取两次生产',
      ][k],
    [8, 3, 1, 1, 2, 2][k],
    p.daily[bounty],
    { crystal: 5, token: 5 },
    ['prep', 'prep', 'map', 'trials', 'bag', 'base'][k],
  )
  count(3, p.weekly, 'win', '防守胜利', 8, 'map', weekly)
  count(3, p.weekly, 'explore', '完成远征', 3, 'expedition', weekly)
  count(3, p.weekly, 'abyss', '清理深渊', 3, 'trials', weekly)
  count(3, p.weekly, 'endless', '挑战无尽模式', 2, 'trials', weekly)
  for (const n of [3, 5, 10, 20, 30, 50])
    push(4, 'level' + n, '指挥官达到 ' + n + ' 级', n, p.level, { crystal: n * 2, data: n }, 'map')
  count(5, p.daily, 'event', '完成「' + activity(p).name + '」', 1, 'events', { points: 40, token: 18 })
  count(6, p.totals, 'hidden', '触发隐藏组合 · 冰与火相遇', 1, 'codex', { crystal: 18 })
  for (const [n, gold, crystal, data] of [
    [1, 120, 3, 4],
    [5, 300, 5, 8],
    [12, 500, 8, 12],
    [25, 850, 12, 20],
    [50, 1400, 18, 35],
  ])
    push(
      9,
      'defense' + n,
      '赛季累计胜利 ' + n + ' 场',
      n,
      p.seasonal.win,
      { gold, crystal, data },
      'prep',
    )
  const medal = { gold: 100, crystal: 2 }
  const ach = (id: string, name: string, goal: number, n: number, link: string) =>
    push(7, id, name, goal, n, medal, link)
  skills.forEach((s) =>
    ach('s' + s.id, '精通 · ' + s.name + ' 施放', 12, p.totals['skill' + s.id], 'prep'),
  )
  units.forEach((u) =>
    ach(
      'u' + u.id,
      '讨伐 · ' + u.name,
      u.id < 10 ? 50 : u.id < 20 ? 5 : 1,
      p.totals['unit' + u.id],
      'codex',
    ),
  )
  sets.forEach((s) =>
    ach(
      'set' + s.id,
      '典藏 · ' + s.name + '套装',
      6,
      p.book.filter((id) => Math.floor(id / 6) === s.id).length,
      'bag',
    ),
  )
  buildings.forEach((b) => ach('b' + b.id, '建设 · ' + b.name, 4, p.buildings[b.id].lv, 'base'))
  for (const [id, name, n, link] of [
    ['kill', '扫荡者', 5000, 'prep'],
    ['win', '常胜', 30, 'map'],
    ['forge', '武器大师', 30, 'bag'],
    ['train', '教官', 25, 'heroes'],
    ['tech', '科学家', 25, 'tech'],
    ['room', '探险家', 25, 'rift'],
    ['rift', '封闭裂隙', 3, 'rift'],
    ['explore', '远征军', 12, 'expedition'],
    ['evolution', '源能觉醒', 15, 'prep'],
    ['perfect', '完美防御', 5, 'prep'],
    ['endless', '长夜', 5, 'trials'],
    ['abyss', '深处', 10, 'trials'],
    ['days', '七日同行', 7, 'profile'],
    ['days', '坚守三十日', 30, 'profile'],
    ['event', '行动专家', 10, 'events'],
    ['collect', '资源大亨', 30, 'base'],
    ['recruit', '全员集结', 6, 'heroes'],
    ['shop', '军需官', 30, 'shop'],
  ] as const)
    ach(id + n, name, n, p.totals[id], 'home' === String(link) ? 'home' : link)
  push(8, 'welcome', '边境总部 · 新任指挥官补给', 1, 1, { crystal: 30, gold: 500, metal: 24 }, 'profile')
  for (const b of bosses)
    if (p.totals['unit' + (b.id + 20)])
      push(8, 'boss' + b.id, '首杀嘉奖 · ' + b.name, 1, 1, { points: 50, crystal: 12 }, 'codex')
  return all
}
export function claim(p: Profile, group: number, key?: string) {
  const earned = tasks(p).filter(
    (q) =>
      q.group === group && (!key || q.key === key) && !p.claims.includes(q.key) && q.current >= q.goal,
  )
  verify(earned.length, '暂无可领取奖励')
  const total: Reward = {}
  for (const q of earned) {
    p.claims.push(q.key)
    grant(p, q.gain)
    for (const k of Object.keys(q.gain) as (keyof Reward)[]) total[k] = (total[k] || 0) + q.gain[k]!
  }
  inc(p, 'claimed', earned.length)
  return '获得 ' + format(total)
}
