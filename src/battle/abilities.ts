import { Arena, clamp, dist, engageable, type Point, type Zone, type Enemy } from './model'
import { hit, blast, bolt, chain } from './damage'
import { skills, colors } from '../content/skills'
import { balance as B } from '../content/balance'
import { heroes } from '../content/units'

export function line(a: Arena, p: Point, angle: number, w: number, n: number, s: number, both = false) {
  const dx = Math.cos(angle),
    dy = Math.sin(angle)
  const start = both ? { x: p.x - 900 * dx, y: p.y - 900 * dy } : p
  a.show('beam', start, colors[s], w, { x: p.x + 900 * dx, y: p.y + 900 * dy }, 0.21)
  for (const e of a.mobs)
    if (
      engageable(e) &&
      Math.abs((e.x - p.x) * dy - (e.y - p.y) * dx) < w + 14 &&
      (both || (e.x - p.x) * dx + (e.y - p.y) * dy > 0)
    )
      hit(a, e, n, s)
}
function poison(e: Enemy, n = 1) {
  e.poison = 5
  e.stacks = Math.min(6, e.stacks + n)
}
function pull(a: Arena, p: Point, e: Point & { id: number }, strength: number) {
  const L = dist(e, p) || 1
  const d = Math.min(L, strength * (a.b.hero === 7 ? 1.6 : 1) * ('hp' in e && e.id >= 20 ? 0.15 : 1))
  e.x = clamp(e.x + ((p.x - e.x) * d) / L)
  e.y = clamp(e.y + ((p.y - e.y) * d) / L, B.engageY, B.wall)
}
export function cast(a: Arena, id: number) {
  const s = skills[id],
    lv = a.skills[id] || 1,
    evo = a.evo.includes(id),
    p = s.power * s.curve[lv - 1],
    r = s.radius * a.b.area * (1 + 0.08 * (lv - 1)) * (a.branch[id] === 1 ? 1.32 : 1),
    duration =
      s.duration *
      a.b.duration *
      (s.school === 3 && a.b.hero === 2 ? 1.5 : 1) *
      (a.branch[id] === 1 ? 1.18 : 1),
    color = colors[s.school],
    f = a.front(),
    origin = a.player
  if (!f) return
  const t = [8, 28, 33].includes(id)
    ? a.front(true)!
    : [1, 2, 3, 4, 7, 9, 11, 13, 16, 23, 26, 30, 34].includes(id)
      ? a.cluster()!
      : f
  const angle = Math.atan2(t.y - origin.y, t.x - origin.x)
  const area = () => a.nearby(t, r)
  const zone = (loc: Point = t) => a.zone(id, loc, duration, r, lv, evo, angle)
  const shoot = () => a.show('bullet', origin, color, 6, t, 0.22)
  a.casts[id]++
  a.sound(s.sound)
  switch (id) {
    case 0:
      shoot()
      blast(a, t, r, p, 0)
      if (evo) a.zone(3, t, 3, r, lv, a.skills[0] === 4)
      break
    case 1:
      zone(origin)
      break
    case 2:
    case 3:
    case 9:
    case 10:
    case 11:
    case 13:
    case 16:
    case 26:
    case 30:
    case 34:
      zone()
      break
    case 4:
      for (const e of area()) {
        e.bomb = duration
        hit(a, e, p * 0.5, 0)
      }
      a.show('ring', t, color, r)
      break
    case 5:
      a.show('phoenix', t, color, 200, origin, 0.9)
      for (const e of a.mobs.filter(engageable)) {
        e.burn = duration
        hit(a, e, p, 0)
      }
      if (evo) a.heal(10 * Math.floor(a.mobs.length / 5))
      break
    case 6:
      chain(a, origin, t, 2 + lv + (a.b.hero === 6 ? 2 : 0), r, p, evo)
      break
    case 7:
      for (const e of area()) {
        e.y = Math.max(B.engageY, e.y - 85)
        if (evo) e.ice = 2
        hit(a, e, p, 1)
      }
      a.show('ring', t, color, r)
      break
    case 8:
      t.mark = duration
      bolt(a, t, p)
      if (lv > 2) for (const e of area()) e.mark = duration
      break
    case 12:
      for (const d of evo ? [-0.28, 0, 0.28] : [0]) line(a, origin, angle + d, r, p, 2)
      break
    case 14:
      zone({ x: t.x, y: Math.min(t.y + 55, 683) })
      break
    case 15:
      a.shield = Math.min(a.max, a.shield + (20 + 12 * lv) * (a.branch[id] === 1 ? 1.32 : 1))
      a.show('ring', origin, color, r)
      break
    case 17:
      a.show('ring', { x: 300, y: 400 }, color, 550)
      for (const e of a.mobs.filter(engageable)) {
        if (a.skills[0] && e.burn > 0) blast(a, e, 90, 1.2, 0)
        hit(a, e, p * (e.ice > 0 ? 1.6 : 1), 2)
        e.ice = duration
        if (evo) e.burn = 5
      }
      break
    case 18:
      zone({ x: clamp(origin.x - 100), y: 670 })
      break
    case 19:
    case 21:
    case 22:
    case 23:
    case 24:
      zone(origin)
      break
    case 20:
      for (const e of a.mobs.filter(engageable).slice(-2 - lv)) {
        a.show('missile', origin, color, 6, e)
        blast(a, e, r, p, 3)
        if (evo) a.zone(3, e, 2, r)
      }
      break
    case 25:
      for (const e of area()) {
        a.show('ring', e, color, 50)
        e.y = Math.max(B.engageY, e.y - (e.id >= 20 ? 50 : 245))
        e.corrode = 5
        hit(a, e, p, 4)
      }
      if (evo) blast(a, t, r * 1.3, 2, 0)
      break
    case 27:
      a.chrono = duration
      a.show('ring', origin, color, 700)
      break
    case 28:
      for (let i = 0; i < (evo ? 4 : 2); i++)
        line(a, t, 0.35 + (i * Math.PI) / (evo ? 4 : 2), r, p, 4, true)
      break
    case 29:
      for (const e of a.mobs.filter(engageable)) {
        a.show('boom', e, color, 40)
        hit(a, e, e.hp / e.max < (a.branch[id] === 1 ? 0.5 : 0.4) && e.id < 20 ? 1000 : p, 4)
        if (evo) e.y = Math.max(B.engageY, e.y - 120)
      }
      break
    case 31:
      for (const e of a.mobs.filter(engageable))
        if (
          Math.abs(angle - Math.atan2(e.y - origin.y, e.x - origin.x)) <
          0.52 * (a.branch[id] === 1 ? 1.32 : 1)
        ) {
          e.corrode = duration
          if (evo) e.burn = 4
          hit(a, e, p, 5)
          a.show('bullet', origin, color, 5, e)
        }
      break
    case 32:
      for (const e of area().slice(0, lv + 1)) {
        e.spore = duration
        poison(e)
        hit(a, e, p, 5)
        a.show('ring', e, color, 40)
      }
      break
    case 33:
      for (const e of [
        t,
        ...area()
          .filter((e) => e !== t)
          .slice(0, evo ? 2 : 0),
      ]) {
        e.leech = duration
        hit(a, e, p, 5)
        a.show('spark', e, color, 3, origin)
      }
      break
    case 35:
      poison(t)
      for (const e of a.mobs.filter(engageable))
        if (e.poison > 0) {
          blast(a, e, r, p * (1 + e.stacks * 0.18), 5)
          e.poison = 0
          if (evo) for (const x of a.nearby(e, r)) x.burn = 4
        }
      break
  }
}
function pulse(a: Arena, z: Zone) {
  const { id, r, lv, evo } = z,
    s = skills[id],
    p = s.power * s.curve[lv - 1]
  const f = a.front(),
    group = () => a.nearby(z, r, [3, 14, 34].includes(id))
  z.cd = 0.5
  switch (id) {
    case 1:
      line(a, z, z.angle, r, p, 0)
      if (evo) for (const e of a.mobs.filter(engageable)) if (e.flash > 0) e.slow = 2
      break
    case 2: {
      const e = a.pick(group()) || f
      if (e) {
        a.show('missile', { x: e.x + 90, y: e.y - 240 }, colors[0], 7, e)
        blast(a, e, 68, p, 0)
        if (evo) for (const x of group()) pull(a, e, x, 38)
      }
      break
    }
    case 3:
      for (const e of group()) {
        hit(a, e, p, 0)
        e.burn = 2
        if (evo) e.bomb = 2
      }
      break
    case 9:
      for (const e of group()) {
        e.ice = 0.65
        if (evo) e.slow = 3
        hit(a, e, p, 1)
      }
      break
    case 10: {
      const e = a.pick(a.mobs.filter(engageable))
      if (e) chain(a, z, e, evo ? 2 : 1, r, p)
      z.cd = 0.28
      break
    }
    case 11:
      for (const e of group().slice(0, 4)) {
        bolt(a, e, p)
        if (evo) e.ice = 0.7
      }
      break
    case 13:
      for (const e of group()) {
        e.slow = 2
        if (evo) e.corrode = 4
        hit(a, e, p, 2)
      }
      break
    case 14:
      if (group().some((e) => dist(e, z) < 58)) {
        for (const e of group()) e.ice = 2.5
        blast(a, z, r, p, 2)
        if (evo) blast(a, z, r * 1.5, p * 0.65, 0)
        z.ttl = 0
      }
      z.cd = 0.1
      break
    case 16:
      for (const e of group()) {
        e.corrode = 4
        e.ice = 0.8
        hit(a, e, p, 2)
      }
      if (evo && f) {
        a.show('bullet', z, colors[2], 5, f)
        hit(a, f, 1, 2)
        f.slow = 1
      }
      break
    case 18:
    case 19: {
      const target =
        id === 18 ? f : (a.mobs.find((e) => engageable(e) && e.id === 5) ?? a.mobs.find(engageable))
      if (target) {
        a.show('bullet', z, colors[3], 3, target)
        hit(a, target, p, 3)
        if (evo && id === 18) chain(a, z, target, 2, 200, 1)
        if (evo && id === 19 && f) blast(a, f, 60, 1, 3)
      }
      z.cd = id === 18 ? 0.32 : 0.47
      break
    }
    case 21:
      if (f && dist(z, f) < r) {
        f.ice = 0.48
        hit(a, f, p, 3)
        a.show('boom', f, colors[3], 28)
        if (evo) a.heal(3)
      }
      z.cd = 0.34
      break
    case 22: {
      const angle = -1.57 + Math.sin(z.ttl * 4) * 0.72
      line(a, z, angle, r, p, 3)
      if (evo) line(a, z, -Math.PI - angle, r, p, 4)
      z.cd = 0.18
      break
    }
    case 24:
      for (const e of group()) {
        hit(a, e, p, 4)
        if (evo) e.slow = 2
      }
      break
    case 30:
      for (const e of group()) {
        poison(e)
        hit(a, e, p, 5)
        if (evo) e.spore = 4
      }
      break
    case 34:
      for (const e of group()) {
        e.corrode = 3
        hit(a, e, p, 5)
        if (evo) e.ice = 0.7
      }
      break
  }
}
export function abilities(a: Arena) {
  const dt = B.step
  for (let i = 0; i < a.skills.length; i++)
    if (a.skills[i] && (a.cd[i] -= dt) <= 0 && a.front()) {
      cast(a, i)
      a.cd[i] =
        ((skills[i].cd * (1 - a.skills[i] * 0.045) * (a.branch[i] === 2 ? 0.76 : 1)) / a.b.haste) *
        (a.boosted === skills[i].school ? 0.82 : 1)
    }
  for (let i = a.zones.length - 1; i >= 0; i--) {
    const z = a.zones[i],
      f = a.front()
    if (z.id === 19) {
      z.x = 300 + 194 * Math.sin(z.ttl * 2)
      z.y = 410 + 52 * Math.cos(z.ttl)
    }
    if (z.id === 24) {
      z.x += Math.cos(z.angle) * 175 * dt
      z.y += Math.sin(z.angle) * 175 * dt
    }
    if (f && (z.id === 21 || z.id === 23)) pull(a, z.id === 21 ? f : a.cluster()!, z, dt * 515)
    if (z.id === 24 || z.id === 26 || (z.id === 23 && z.evo))
      for (const e of a.nearby(z, z.r)) pull(a, z, e, dt * (z.id === 24 ? 65 : 145))
    z.ttl -= dt
    if ((z.cd -= dt) <= 0) pulse(a, z)
    if (z.ttl <= 0) {
      if (z.id === 23 || z.id === 26) {
        const s = skills[z.id]
        blast(a, z, z.r, s.power * s.curve[z.lv - 1], s.school)
        if (z.id === 26 && z.evo) a.zone(30, z, 4, z.r)
      }
      a.zones.splice(i, 1)
    }
  }
}
export function action(a: Arena, key: 'active' | 'med' | 'device') {
  if (a.ended || a.choice) return
  if (key === 'med') {
    if (!a.med || a.hp >= a.max) return
    a.med--
    a.heal(a.max * 0.38)
    a.banner('战地急救 · 恢复 38%')
    a.sound(12)
    return
  }
  if (key === 'device') {
    if (a.device > 0 || a.b.device < 0 || !a.front()) return
    a.device = 26
    cast(a, [3, 7, 17, 19, 26, 30, 28, 15, 11, 5][a.b.device])
    a.banner('辅助装置已启动')
    return
  }
  const f = a.front(true)
  if (a.active > 0 || a.jam > 0 || !f) return
  a.active = 19 - a.b.talent
  a.sound(9)
  a.banner(heroes[a.b.hero].active)
  switch (a.b.hero) {
    case 0:
      a.boost = 6
      for (const e of a.mobs.filter(engageable).slice(-8)) {
        a.show('bullet', a.player, '#ffdf67', 6, e)
        hit(a, e, 4)
      }
      break
    case 1:
      for (const id of [0, 7, 17, 26, 35]) cast(a, id)
      break
    case 2:
      cast(a, 18)
      cast(a, 19)
      cast(a, 21)
      break
    case 3:
      a.heal(a.max * 0.35)
      a.shield += 65
      cast(a, 33)
      break
    case 4:
      line(a, a.player, Math.atan2(f.y - a.player.y, f.x - a.player.x), 60, 24, 2)
      break
    case 5:
      a.shield += 120
      for (const e of a.mobs.filter(engageable)) {
        e.y = Math.max(B.engageY, e.y - 220)
        hit(a, e, 3)
      }
      break
    case 6:
      for (const e of a.mobs.filter(engageable)) {
        bolt(a, e, 4)
        e.ice = 3
      }
      break
    case 7:
      for (const e of a.mobs.filter(engageable)) {
        e.y = B.engageY
        hit(a, e, 3, 4)
      }
      break
    case 8:
      for (const e of a.mobs.filter(engageable)) {
        poison(e, 4)
        e.leech = 4
      }
      cast(a, 35)
      break
    case 9:
      a.boost = 10
      a.cd.fill(0)
      a.heal(50)
  }
}
