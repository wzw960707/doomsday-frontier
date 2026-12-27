import { type Enemy, Arena, clamp, dist } from './model'
import { balance as B } from '../content/balance'
import { units, bosses } from '../content/units'
import { hit, blast } from './damage'
function bossInstruction(id: number, phase: number) {
  if (id === 0 && phase === 3) return '警告：避开右侧红色坍缩区'
  if (phase === 2) return '战术：首领护甲变化 · 集中火力'
  return '战术：首领召唤增援 · 保持机动'
}
function boss(a: Arena, e: Enemy) {
  const id = e.id - 20,
    def = bosses[id]
  const p = Math.max(e.phase, e.hp / e.max > 0.67 ? 1 : e.hp / e.max > 0.33 ? 2 : 3)
  if (p > e.phase) {
    e.phase = p
    e.guardUntil = e.age + 1.45
    e.brain = 0
    e.ward = 1.2
    a.banner(bossInstruction(id, p))
  }
  const rage = e.age > 38 || p === 3
  if (e.brain > 0) return
  e.brain = rage ? 3.6 : 6.5
  a.show('ring', e, def.color, 170)
  const strike = (power: number) => {
    if (p === 3 && !a.danger) {
      a.danger = { x: a.player.x, y: a.t + 1.65, damage: power * 1.8 * B.hit(a.m.rank, a.wave) }
      a.banner(id === 0 ? '警告：避开右侧红色坍缩区' : '警告：避开红色冲击区')
      return
    }
    a.show('beam', e, def.color, 20, a.player)
    a.hurt(power * B.hit(a.m.rank, a.wave))
  }
  const summon = (n: number, i: number) => {
    for (let j = 0; j < n; j++) a.spawn(i, e.x - 100 + 200 * a.rand(), e.y + 50, true)
  }
  switch (id) {
    case 0:
      if (p === 1) summon(4, 1)
      else if (p === 2) summon(2, 14)
      else {
        a.fear = 3
        strike(10)
      }
      break
    case 1:
      if (p === 1) summon(3, 6)
      else if (p === 2) a.tox = 6
      else summon(2, 16)
      break
    case 2:
      if (p === 1) {
        e.x = 70 + a.rand() * 455
        e.ward = 2
      } else if (p === 2) a.mobs.forEach((x) => (x.y += 55))
      else strike(19)
      break
    case 3:
      if (p === 1) e.ward = 3
      else if (p === 2) a.cd = a.cd.map((v) => v + 1)
      else {
        strike(12)
        summon(3, 5)
      }
      break
    case 4:
      if (p === 1) summon(2, 2)
      else if (p === 2) strike(16)
      else {
        e.hp += e.max * 0.026
        e.ward = 0.8
        summon(1, 8)
      }
      break
    case 5:
      if (p === 1) {
        strike(8)
        e.hp += 32
      } else if (p === 2) {
        summon(4, 4)
        a.tox = 4
      } else {
        e.hp += e.max * 0.03
        summon(2, 7)
      }
      break
    case 6:
      if (p === 1) {
        e.x = 600 - e.x
        e.y += 35
      } else if (p === 2) summon(2, 13)
      else {
        a.jam = 2
        a.active += 1
        strike(9)
      }
      break
    case 7:
      if (p === 1) {
        e.y += 68
        summon(3, 10)
      } else if (p === 2) {
        e.hp += a.shield * 0.4
        a.shield = 0
        strike(9)
      } else {
        strike(22)
        summon(2, 9)
      }
  }
  e.hp = Math.min(e.hp, e.max)
}
function special(a: Arena, e: Enemy) {
  const allies = () => a.nearby(e, 170).filter((x) => x !== e && x.id < 20)
  const pulse = (color: string) => a.show('ring', e, color, 100)
  e.brain = 4.5
  switch (e.id) {
    case 4:
      if (e.y > 310) {
        a.tox = 3
        a.show('bullet', e, '#a8ff45', 6, a.player)
      }
      break
    case 7:
      for (const x of allies()) x.hp = Math.min(x.max, x.hp + x.max * 0.19)
      pulse('#83ff9c')
      break
    case 8:
      a.spawn(1, e.x, e.y + 20, true)
      pulse('#d86dff')
      break
    case 9:
      a.jam = 1.8
      a.active += 0.5
      pulse('#ff4f99')
      break
    case 11:
      e.ward = 2
      break
    case 12:
      a.tox = 5
      pulse('#88e874')
      break
    case 13:
      e.x = clamp(e.x + Math.sign(300 - e.x) * 120)
      e.y += 50
      e.brain = 3
      break
    case 14:
      for (const x of allies().slice(0, 2)) x.y += 95
      pulse('#be69ff')
      break
    case 15: {
      const x = allies().find((o) => o.id < 10)
      if (x) {
        e.hp = Math.min(e.max, e.hp + x.hp)
        x.hp = 0
        pulse('#79ffee')
      }
      break
    }
    case 17:
      e.hp = Math.min(e.max, e.hp + Math.min(30, a.shield))
      a.shield = Math.max(0, a.shield - 30)
      pulse('#4da8fc')
      break
    case 18:
      for (const x of allies()
        .sort((u, v) => dist(u, e) - dist(v, e))
        .slice(0, 2))
        x.ward = 3
      pulse('#ffd669')
      break
    case 19:
      if (e.y > 200) {
        a.show('beam', e, '#ff6844', 11, a.player)
        a.hurt(9 * B.hit(a.m.rank, a.wave))
      }
      break
  }
}
const timers = [
  'flash',
  'slow',
  'ice',
  'ward',
  'poison',
  'corrode',
  'spore',
  'leech',
  'burn',
  'bomb',
] as const
export function ai(a: Arena) {
  const dt = B.step
  if (a.tox > 0 && a.count % 30 === 0) a.hurt(3)
  for (const e of a.mobs) {
    if (e.hp <= 0) continue
    e.age += dt
    for (const k of timers) if (e[k] > 0) e[k] -= dt
    if (e.mark > 0) e.mark = Math.max(0, e.mark - dt)
    if (e.poison <= 0) e.stacks = 0
    if (a.count % 15 === 0) {
      if (e.burn > 0) hit(a, e, 0.42, 0)
      if (e.poison > 0) hit(a, e, 0.24 * e.stacks * (a.b.hero === 8 ? 2 : 1), 5)
      if (e.leech > 0) {
        hit(a, e, 0.65 * a.skills[33] + 0.4, 5)
        a.heal(1.2)
      }
    }
    if (e.hp <= 0) continue
    const scale =
      (a.chrono > 0 ? 0.35 : 1) * (e.slow > 0 ? 0.52 : 1) * (e.ice > 0 ? (e.id >= 20 ? 0.56 : 0) : 1)
    e.brain -= dt * scale
    if (e.id >= 20) boss(a, e)
    else if (e.brain <= 0) special(a, e)
    let speed = e.speed * dt * scale
    if (e.id === 1 && e.age % 3 < 0.8) speed *= 1.8
    if (e.id === 5) {
      e.x = clamp(e.x + Math.sin(e.age * 2) * speed * 2)
      if (e.y > 440) speed *= 2.25
    }
    if (e.id === 10) speed *= 1 + (1 - e.hp / e.max) * 3
    if (e.id >= 20) e.x = clamp(e.x + Math.cos(e.age * (0.68 + 0.06 * (e.id - 20))) * dt * 68, 60, 540)
    e.y += speed
    if (e.y >= B.wall - 15) {
      const n = units[e.id].hit * B.hit(a.m.rank, a.wave) * (e.mini ? 0.6 : 1)
      if ((a.m.rule === 1 && Math.abs(e.x - 300) < 160) || e.tag) a.core -= e.tag ? 18 : 10
      a.hurt(n)
      if (a.b.hero === 5 || a.b.sets[7] >= 4) hit(a, e, 4)
      if (a.evo.includes(15) && a.cool <= 0) {
        blast(a, e, 200, 4, 1)
        a.cool = 1
      }
      if (e.id === 3) {
        e.hp = 0
        continue
      }
      e.y -= e.id >= 20 ? 32 : 52
    }
  }
}
export function focus(a: Arena, x: number, y: number) {
  if (a.choice || a.ended) return
  a.aim = x
  const g = a.gems.findIndex((p) => dist(p, { x, y }) < 49)
  if (g !== -1) {
    a.gems.splice(g, 1)
    a.relics++
    a.sound(11)
    return
  }
  const target = a.nearby({ x, y }, 44)[0]
  if (target) a.target = target.uid
}
