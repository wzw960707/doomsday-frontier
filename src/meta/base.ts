import {
  type Profile,
  type Currency,
  type Reward,
  inc,
  verify,
  grant,
  format,
  pay,
  storageHours,
} from './profile'
import { balance as B } from '../content/balance'
export const buildings = [
  ['指挥中心', '提高建筑等级上限', 'gold', 36],
  ['武器工坊', '每级提升武器攻击 2.5%', 'metal', 4],
  ['科研实验室', '每级提升异能伤害 2% 并开放研究', 'data', 3],
  ['能源中心', '生产能源晶体', 'crystal', 1],
  ['训练营', '每级提升武器攻速 2%', 'gold', 30],
  ['医疗中心', '每级提升耐久 5%', 'data', 2],
  ['资源仓库', '每级延长离线储量 1 小时', 'metal', 5],
  ['情报中心', '提升远征成功率，解锁远征区域', 'token', 2],
  ['角色宿舍', '提升远征协作收益', 'gold', 40],
  ['防御设施', '每级增加防御 4 点', 'metal', 3],
].map(([name, effect, currency, rate], id) => ({
  name: String(name),
  effect: String(effect),
  currency: currency as Currency,
  rate: +rate,
  id,
}))
export { storageHours }
const hour = 3600000
function production(p: Profile) {
  const units: Reward = { ...p.remainder }
  for (const b of buildings) {
    const rig = p.buildings[b.id]
    const work = rig.work ?? Math.min(storageHours(p) * hour, p.time - p.collected) * rig.lv
    units[b.currency] = (units[b.currency] || 0) + b.rate * work
  }
  const gain: Reward = {},
    remainder: Reward = {}
  for (const k of Object.keys(units) as Currency[]) {
    gain[k] = Math.floor(units[k]! / hour)
    remainder[k] = units[k]! % hour
  }
  return { gain, remainder }
}
export function output(p: Profile) {
  return production(p).gain
}
export function collect(p: Profile) {
  const { gain, remainder } = production(p)
  verify(
    Object.values(gain).some((n) => n > 0),
    '正在生产中',
  )
  p.collected = p.time
  p.remainder = remainder
  for (const b of p.buildings) b.work = 0
  grant(p, gain)
  inc(p, 'collect')
  return '仓库入账 ' + format(gain)
}
export const buildTime = (l: number) => Math.round(30 * l ** 1.85)
export function construct(p: Profile, id: number) {
  const b = p.buildings[id]
  verify(!b.end, '施工中')
  verify(b.lv < 20, '建筑已满级')
  verify(!id || b.lv <= p.buildings[0].lv, '请先升级指挥中心')
  pay(p, B.buildingCost(b.lv))
  b.end = p.time + buildTime(b.lv) * 1000
  return '工程已启动'
}
export function research(p: Profile, id: number) {
  const lv = p.tech[id]
  verify(lv < p.buildings[2].lv * 2, '需提升科研实验室等级')
  pay(p, { data: B.techCost(lv) })
  p.tech[id]++
  inc(p, 'tech')
  return '研究完成 · 该系伤害 +4%'
}
export const dispatches = [
  { name: '旧街补给线', time: 300, ideal: [0, 3], gain: { gold: 140, metal: 6 } },
  { name: '深井取样', time: 2400, ideal: [1, 8], gain: { data: 16, token: 6 } },
  { name: '雷暴区救援', time: 14400, ideal: [2, 6], gain: { gold: 740, crystal: 10, metal: 30 } },
]
export const chance = (p: Profile, team: number[], task: number) =>
  Math.min(
    0.99,
    0.44 +
      0.05 * p.buildings[7].lv +
      team.reduce(
        (s, id) => s + 0.08 + 0.005 * p.levels[id] + (dispatches[task].ideal.includes(id) ? 0.14 : 0),
        0,
      ),
  )
export function send(p: Profile, team: number[], task: number) {
  verify(
    !p.explore &&
      team.length > 0 &&
      team.length <= 3 &&
      new Set(team).size === team.length &&
      team.every((i) => p.levels[i]),
    '请选择 1 到 3 名干员',
  )
  verify(dispatches[task] && task < p.buildings[7].lv, '请提升情报中心等级')
  p.explore = { task, team, end: p.time + dispatches[task].time * 1000, chance: chance(p, team, task) }
  return '远征已出发'
}
export function recall(p: Profile) {
  const e = p.explore
  verify(e && e.end <= p.time, '远征尚未完成')
  const success = Math.random() < e.chance,
    bonus = success && Math.random() < 0.24
  const r: Reward = { ...dispatches[e.task].gain }
  for (const k of Object.keys(r) as Currency[])
    r[k] = Math.ceil(r[k]! * (success ? 1 : 0.4) * (1 + 0.06 * p.buildings[8].lv))
  if (bonus) r.crystal = (r.crystal || 0) + 5
  grant(p, r)
  p.explore = null
  inc(p, 'explore')
  return (bonus ? '发现源能矿脉' : success ? '远征成功' : '紧急撤离，带回部分物资') + ' · ' + format(r)
}
