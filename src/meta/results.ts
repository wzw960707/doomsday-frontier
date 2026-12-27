import { inc, verify, grant, track, addGear, type Profile, type Reward } from './profile'
import { activity, resolveRoom } from './operations'
import type { Report } from '../battle/model'
import { balance as B } from '../content/balance'
import { gearName } from '../content/gear'
import { bosses } from '../content/units'
import { paths } from '../content/skills'
export type Receipt = { r: Report; reward: Reward; first: boolean; loot: string[]; levels: number }
export function settle(p: Profile, r: Report): Receipt {
  verify(p.active !== 0 && p.active === r.seed, '战斗已结算或不属于当前存档')
  p.active = 0
  const m = r.mission,
    win = r.result === 'win',
    retreat = r.result === 'retreat',
    ranked = m.mode === 'endless' && r.wave > 1,
    first = win && ['campaign', 'boss', 'elite'].includes(m.mode) && !p.cleared.includes(m.id)
  const loot: string[] = [],
    level = p.level
  const reward: Reward = retreat && !ranked ? {} : B.drop(m.rank, win, r.kills)
  const record = r.result + ':' + m.id
  track(p, 'battle_result', record)
  if (!p.history.length) track(p, 'first_result', record)
  p.history.unshift(r)
  p.history.length = Math.min(80, p.history.length)
  if (m.mode === 'rift') resolveRoom(p, win)
  if (!retreat || ranked) {
    inc(p, 'kill', r.kills)
    inc(p, 'evolution', r.evo.length)
    r.casts.forEach((v, i) => {
      if (v) inc(p, 'skill' + i, v)
    })
    r.slain.forEach((v, i) => {
      if (v) inc(p, 'unit' + i, v)
      if (i >= 20 && v) {
        loot.push(bosses[i - 20].drop)
        reward.data = (reward.data || 0) + 5 * v
      }
    })
    if (r.learn[0] && r.learn[17]) inc(p, 'hidden')
    for (const b of paths) if (r.learn[b.core] && r.learn[b.aux]) track(p, 'build', String(b.name))
    if (win) {
      inc(p, 'world' + m.world)
      inc(p, 'win')
      // A rift completion is registered by resolveRoom, not for each individual room.
      if (m.mode !== 'rift') {
        inc(p, m.mode)
        if (m.mode === 'event' && m.day !== undefined && m.day !== p.day) p.daily.event--
        if (m.mode === 'abyss' && m.week !== undefined && m.week !== p.week) p.weekly.abyss--
      }
      if (r.hp >= (r.maxHp ?? 300)) inc(p, 'perfect')
      if (first) {
        p.cleared.push(m.id)
        reward.crystal = m.mode === 'boss' ? 40 : 6
      }
      p.stars[m.id] = Math.max(
        p.stars[m.id] || 0,
        r.hp > (r.maxHp ?? 300) * 0.8 ? 3 : r.hp > (r.maxHp ?? 300) * 0.32 ? 2 : 1,
      )
      if (m.mode === 'abyss') {
        if (m.week === undefined || m.week === p.week) p.floor++
        reward.points = 35
      }
      if (m.mode === 'event') {
        reward.token = m.index === 7 ? 36 : 12
        p.seasonal.high = Math.max(p.seasonal.high || 0, r.kills)
      }
      if ((m.mode === 'event' && m.index === 1) || (m.mode === 'campaign' && activity(p).id === 1)) {
        reward.gold! *= 2
        reward.metal! *= 2
      }
      const key = (['metal', 'data', 'gold', 'crystal'] as const)[[0, 1, 2, 3, 0, 1, 3, 2][m.world]]
      reward[key] = (reward[key] || 0) + [8, 5, 120, 2, 10, 6, 3, 220][m.world]
      if (m.route) reward.gold! += 120
      const g = addGear(p, undefined, m.mode === 'boss' ? 3 : first ? 2 : undefined)
      loot.push(gearName(g.id))
      if (first && m.mode === 'campaign' && !m.world && !m.index) {
        track(p, 'tutorial_complete')
        for (const i of [3, 4, 5]) loot.push(gearName(addGear(p, i, 1).id))
      }
    }
    if (ranked) {
      const high = p.seasonal.best || 0
      inc(p, 'endless')
      reward.points = Math.max(0, r.wave - high) * 5
      p.seasonal.best = Math.max(high, r.wave)
      p.totals.best = Math.max(p.totals.best || 0, r.wave)
    }
    reward.points = (reward.points || 0) + (win ? 15 : 0)
    p.xp += Math.floor(r.kills * 0.45) + (win ? 70 : 0)
    while (p.xp >= B.levelXp(p.level)) {
      p.xp -= B.levelXp(p.level)
      p.level++
    }
    grant(p, reward)
  }
  return { r, reward, first, loot, levels: p.level - level }
}
