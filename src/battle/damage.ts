import { type Enemy, Arena, dist, clamp, engageable, type Point } from './model'
import { units } from '../content/units'
import { colors } from '../content/skills'
export function multiplier(def: number, crit: number, weak: boolean, corrode: boolean) {
  return ((weak ? 1.38 : 1) * (corrode ? 1.22 : 1) * crit * 100) / (100 + def * (corrode ? 0.2 : 1))
}
export function hit(a: Arena, e: Enemy, factor: number, school = -1) {
  // Arrival-lane enemies are deliberately protected until they enter the readable arena.
  if (!engageable(e)) return
  const b = a.b,
    u = units[e.id],
    c = a.rand() < Math.min(0.8, b.crit)
  const boost =
    school < 0 ? 1 : b.skill * (1 + (b.tech[school] || 0) * 0.04) * (b.sets[school] >= 2 ? 1.18 : 1)
  const n = Math.max(
    1,
    Math.round(
      b.attack *
        boost *
        factor *
        multiplier(u.def, c ? b.critDmg : 1, school === u.weak, e.corrode > 0) *
        (e.ward > 0 ? 0.32 : 1) *
        (a.m.boost === 2 ? 1.25 : 1),
    ),
  )
  // Let every boss execute its phase even if several skills land on the same tick.
  const threshold = e.id < 20 ? 0 : e.max * [0, 0.66, 0.32, 0][e.phase]
  const floor = e.age < e.guardUntil ? Math.min(e.hp, threshold + Math.max(1, e.max * 0.02)) : threshold
  const dealt = Math.max(0, Math.min(n, e.hp - floor))
  if (!dealt) return
  a.damage += dealt
  e.hp = Math.max(floor, e.hp - dealt)
  e.flash = 0.11
  a.show(
    'number',
    e,
    c ? '#ffdd57' : colors[school] || '#fff',
    c ? 23 : 16,
    e,
    0.59,
    String(Math.ceil(dealt)),
  )
  if (e.mark > 0 && school !== 1 && e.hp > 0) {
    e.mark = -1
    bolt(a, e, 2.2)
  }
}
export function bolt(a: Arena, e: Enemy, p: number) {
  a.show('spark', { x: e.x - 20, y: e.y - 180 }, colors[1], 4, e)
  hit(a, e, p, 1)
}
export function blast(a: Arena, p: Point, r: number, n: number, s: number) {
  a.show('boom', p, colors[s], r)
  a.sound(8)
  for (const e of a.nearby(p, r)) hit(a, e, n, s)
}
export function chain(
  a: Arena,
  from: Point,
  first: Enemy,
  n: number,
  r: number,
  p: number,
  mark = false,
) {
  const seen = new Set<Enemy>()
  let e: Enemy | undefined = first
  for (let i = 0; i < n && e; i++) {
    a.show('spark', from, colors[1], 4, e)
    hit(a, e, p, 1)
    if (mark) e.mark = 4
    seen.add(e)
    from = e
    let d = r
    e = undefined
    for (const x of a.mobs)
      if (x.hp > 0 && !seen.has(x) && dist(x, from) < d) {
        d = dist(x, from)
        e = x
      }
  }
}
export function deaths(a: Arena) {
  for (let j = a.mobs.length - 1; j >= 0; j--) {
    const e = a.mobs[j]
    if (e.hp > 0) continue
    if (e.id === 16 && !e.revive) {
      e.hp = e.max * 0.6
      e.revive = true
      e.ward = 1
      continue
    }
    a.mobs.splice(j, 1)
    a.kills++
    a.slain[e.id]++
    if (e.id >= 20) a.bossLeft--
    else if (e.id >= 10) a.eliteLeft--
    a.xp += e.id >= 10 ? 4 : 1
    if (a.b.sets[9] >= 4) a.heal(1.4)
    a.show('shatter', e, e.id >= 10 ? '#ff984e' : '#77edff', e.id >= 20 ? 125 : 36)
    if (e.id === 3 || e.bomb > 0 || (e.burn > 0 && a.skills[0] === 4)) {
      blast(a, e, 98, 2 * (1 + 0.25 * a.skills[4]), 0)
      if (e.bomb > 0 && a.evo.includes(4)) {
        const next = a.nearby(e, 130)[0]
        if (next) next.bomb = 5
      }
    }
    if (e.id === 6) for (const x of [-27, 27]) a.spawn(0, e.x + x, e.y, true)
    if (e.spore > 0) {
      for (const x of a.nearby(e, 127).slice(0, 3)) {
        x.spore = 5
        x.poison = 5
        x.stacks = Math.min(5, x.stacks + 2)
        if (a.evo.includes(32)) x.corrode = 4
        hit(a, x, 1.1, 5)
      }
    }
    if (e.mark !== 0 && (a.skills[6] === 4 || a.evo.includes(8))) {
      const x = a.nearby(e, 200)[0]
      if (x) chain(a, e, x, 4, 185, 1.4)
    }
    if (a.m.rule === 11 && a.kills % 6 === 0 && a.gems.length < 10)
      a.gems.push({ x: clamp(e.x), y: e.y })
    a.pool.push(e)
  }
}
