import { Arena } from '../src/battle/model'
import { action } from '../src/battle/abilities'
import { branch, upgrade, event } from '../src/battle/draft'
import { step } from '../src/battle/engine'
import { fresh, build, addGear } from '../src/meta/profile'
import { campaign, mission } from '../src/content/world'
import { paths, skills } from '../src/content/skills'
import { sets } from '../src/content/gear'
const [runs = 3, stage = 1, level = 1, quality = 1, boss = -1] = process.argv.slice(2).map(Number)
for (const [i, path] of paths.entries()) {
  let wins = 0,
    damage = 0,
    time = 0,
    loot = 0,
    max = 0,
    hp = 0,
    casts = 0,
    uses = 0
  const p = fresh()
  p.level = level
  p.levels[0] = level
  for (let n = 0; n < 6; n++) p.wear[n] = addGear(p, n + path.set * 6, quality).uid
  for (const g of p.gear) {
    g.affix = (g.id * 3) % 10
    g.roll = 4
  }
  const m = boss >= 0 ? mission(boss, 0, 'boss') : campaign[stage - 1]
  for (let j = 0; j < runs; j++) {
    const a = new Arena(m, build(p), 1000 + j)
    a.quiet = true
    while (!a.ended && a.t < 420) {
      if (a.choice === 'draft') {
        const id = [
          path.core,
          path.aux,
          skills[path.core].partner,
          sets[path.set].seed,
          ...a.options,
        ].find((n) => a.options.includes(n))!
        upgrade(a, id)
      }
      branch(a, (i % 2) + 1)
      event(a, 0)
      if (a.mobs.length >= 6 || a.bossLeft) {
        action(a, 'active')
        action(a, 'device')
      }
      if (a.hp < a.max * 0.5) action(a, 'med')
      if (a.gems.length) a.aim = a.gems[0].x
      step(a)
      max = Math.max(max, a.mobs.length)
    }
    if (a.ended === 'win') wins++
    damage += a.damage
    time += a.t
    hp += a.hp
    loot += a.kills * 1.8 + (a.ended === 'win' ? 160 + 5 * m.rank : 0)
    casts += a.casts.reduce((x, y) => x + y, 0)
    uses += a.skills[path.core] > 0 ? 1 : 0
  }
  console.log(
    path.name,
    '胜率',
    wins / runs,
    '时长',
    Math.round(time / runs),
    '剩余耐久',
    Math.round(hp / runs),
    '平均伤害',
    Math.round(damage / runs),
    'DPS',
    Math.round(damage / time),
    '每分钟施法',
    Math.round((casts / time) * 60),
    '核心使用率',
    uses / runs,
    '金币/分',
    Math.round((loot / time) * 60),
    '峰值敌人',
    max,
  )
}
