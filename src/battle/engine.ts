import { Arena, clamp, engageable } from './model'
import { balance as B } from '../content/balance'
import { worlds } from '../content/world'
import { bosses } from '../content/units'
import { hit, chain, deaths } from './damage'
import { abilities, line } from './abilities'
import { ai } from './ai'
import { draft } from './draft'
const dt = B.step
function wave(a: Arena) {
  const m = a.m
  a.wave++
  a.nextWave = a.wave * B.wave
  a.lastWave = a.wave >= m.waves
  const boss =
    (a.lastWave && m.rule !== 7) ||
    (m.rule === 6 && a.wave === m.waves - 2) ||
    (m.mode === 'endless' && a.wave % 5 === 0)
  if (boss) {
    const id = m.mode === 'endless' ? (a.wave / 5 - 1) % 8 : a.lastWave ? m.boss : (m.boss + 2) % 8
    a.spawn(id + 20, 300, 80)
    a.banner('首领来袭 · ' + bosses[id].name)
    a.sound(9)
  } else if (a.wave % (m.rule === 7 ? 2 : 3) === 0 || (m.rule === 3 && a.wave % 2 === 1) || a.lastWave) {
    a.spawn(m.elite, 165 + 270 * a.rand())
    if (m.rule === 7 || m.mode === 'abyss') a.spawn(10 + ((m.elite + a.wave + 1) % 10), 100)
    a.banner('精英突袭 · 优先集火')
  }
  if (a.wave === a.eventAt && !a.lastWave) {
    a.eventAt += 4
    a.special = Math.floor(a.rand() * 6)
    a.choice = 'event'
  }
}
function reinforcements(a: Arena) {
  const m = a.m,
    phase = (a.t % B.wave) / B.wave
  const rate =
    B.density(m.rank, a.wave) * (a.lastWave ? 0.53 : phase < 0.64 ? 1 : 1.35) * (m.route === 1 ? 1.2 : 1)
  const batch = Math.min(28, Math.floor(9 + rate * (2.8 + 4 * a.rand())))
  a.spawnAt = a.t + batch / (rate * 2.18)
  const lane = a.rand()
  for (let i = 0; i < batch; i++) {
    const pattern = (m.pattern + Math.floor(a.wave / 3)) % 6
    let x = [
      40 + 520 * a.rand(),
      70 + lane * 410 + ((i % 5) - 2) * 37,
      300 + (i % 2 ? 1 : -1) * (50 + 190 * lane),
      60 + 480 * ((a.t / 10) % 1),
      300 + ((i % 9) - 4) * 64,
      60 + (480 * (a.seq % 5)) / 4,
    ][pattern]
    if (m.rule === 10) x = 190 + a.rand() * 220
    if (m.rule === 8) x = (m.route ? 335 : 30) + a.rand() * 225
    const id =
      m.mode === 'endless' && a.wave > 2
        ? Math.floor(a.rand() * Math.min(10, a.wave))
        : a.wave < 2 && m.rank === 0
          ? 0
          : m.rule === 5 && a.rand() < 0.6
            ? m.pack[0]
            : a.pick(m.pack.slice(0, Math.min(4, a.wave + 1)))
    // The opening formation is staged in two layers. The front eight are already
    // in the readable street while the following group visibly pushes through the rift.
    const y =
      a.wave === 1 && a.t < 2.5
        ? i < Math.min(batch, 8)
          ? 90 + ((i * 11) % 70) + a.rand() * 16
          : 24 + a.rand() * 22
        : 12 + a.rand() * 125
    a.spawn(id, x, y)
  }
}
function climate(a: Arena) {
  const w = a.m.mode === 'endless' ? Math.floor(a.rand() * 8) : a.m.world
  a.banner(worlds[w].hazard)
  a.hazard += 30
  if (w === 0) {
    a.show('beam', { x: 0, y: 380 }, '#6ee8ff', 14, { x: 600, y: 380 })
    for (const e of a.mobs)
      if (e.y > 300) {
        hit(a, e, 1.5, 1)
        e.ice = 1
      }
  }
  if (w === 1) a.jam = 3
  if (w === 2) a.mobs.forEach((e) => (e.x = clamp(e.x + 125)))
  if (w === 3)
    a.mobs.forEach((e) => {
      if (e.id !== 5) e.ice = 2
    })
  if (w === 4)
    a.mobs.forEach((e) => {
      if ([2, 11, 15].includes(e.id)) e.hp = Math.min(e.max, e.hp * 1.3)
    })
  if (w === 5) a.tox = 4
  if (w === 6) a.mobs.forEach((e) => (e.y = clamp(640 - e.y, B.engageY, 640)))
  if (w === 7) {
    a.hurt(10)
    a.mobs.filter(engageable).forEach((e) => hit(a, e, 2, 4))
  }
  if (a.m.rule === 9 && !a.danger) a.danger = { x: a.player.x, y: a.t + 3 }
}
function shoot(a: Arena) {
  const b = a.b,
    p = a.player
  const f = a.mobs.find((e) => e.uid === a.target && e.hp > 0) ?? a.front()
  if (!f) return
  a.shots++
  const weapon = b.weapon
  const speed = weapon === 6 ? 0.6 : weapon === 3 ? 1.45 : 1
  a.gun =
    0.33 / (speed * b.speed * (a.boost > 0 ? 2 : 1) * (a.chrono > 0 ? 1.5 : 1) * (a.jam > 0 ? 0.57 : 1))
  const angle = Math.atan2(f.y - p.y, f.x - p.x)
  a.show('bullet', p, '#ffe691', 3, f, 0.13)
  a.sound(7)
  const power = weapon === 6 ? 1.8 : weapon === 3 ? 0.76 : 1
  hit(a, f, power * (a.boost > 0 ? 1.4 : 1))
  if (weapon === 7) for (const e of a.nearby(f, 78).slice(0, 3)) if (e !== f) hit(a, e, 0.39)
  if (b.hero === 4 || b.sets[6] >= 4 || weapon === 6 || a.boost > 0) line(a, p, angle, 12, 0.65, 2)
  if (a.chrono > 0 && a.evo.includes(27)) chain(a, p, f, 3, 155, 0.8)
  for (let i = 0; i < 10; i++)
    if (b.sets[i] >= 4 || (weapon === i && a.shots % 6 === 0)) {
      if (i === 0) f.burn = 2
      if (i === 1 && a.shots % 3 === 0) chain(a, p, f, 3, 150, 0.7)
      if (i === 2 && a.shots % 3 === 0) f.ice = 0.9
      if (i === 3 && a.shots % 24 === 0) a.zone(18, p, 4, 350)
      if (i === 4) for (const e of a.nearby(f, 120)) e.x += (f.x - e.x) * 0.3
      if (i === 5) {
        f.poison = 3
        f.stacks = Math.min(6, f.stacks + 1)
      }
    }
}
const timers = [
  'active',
  'gun',
  'device',
  'cool',
  'boost',
  'fear',
  'jam',
  'chrono',
  'tox',
  'noticeTime',
] as const
export function step(a: Arena) {
  if (a.ended || a.choice) return
  if (a.count <= 1 && a.level === 1 && a.xp > 0) a.legacyXpBurst = true
  for (const key of timers) if (a[key] > 0) a[key] -= dt
  a.t = ++a.count * dt
  for (let i = a.fx.length - 1; i >= 0; i--)
    if ((a.fx[i].ttl -= dt) <= 0) a.effects.push(...a.fx.splice(i, 1))
  if (a.t >= a.nextWave && !a.lastWave) wave(a)
  if (a.t >= a.hazard) climate(a)
  if (a.danger && a.t >= a.danger.y) {
    a.show('beam', { x: a.danger.x, y: 0 }, '#ff583b', 86, { x: a.danger.x, y: 790 })
    if (Math.abs(a.danger.x - a.player.x) < 87) a.hurt(a.danger.damage ?? 40)
    a.danger = null
  }
  if (a.t >= a.spawnAt && a.t < a.nextWave - (a.lastWave ? 7 : 1)) reinforcements(a)
  const limit = a.m.rule === 10 || a.fear > 0 ? 190 : 37
  a.player.x += clamp(clamp(a.aim, limit, 600 - limit) - a.player.x, -12, 12)
  for (let j = a.gems.length - 1; j >= 0; j--) {
    const g = a.gems[j]
    g.y = Math.min(700, g.y + dt * 96)
    if (g.y > 680 && Math.abs(g.x - a.player.x) < 54) {
      a.relics++
      a.gems.splice(j, 1)
      a.sound(11)
    }
  }
  if (a.b.hero === 3) a.heal(dt * 1.7)
  if (a.m.boost === 3) a.heal(dt * 1.3)
  if (a.gun <= 0) shoot(a)
  abilities(a)
  ai(a)
  deaths(a)
  if (a.hp <= 0 || a.core <= 0) a.ended = 'loss'
  if (!a.ended && a.lastWave && a.t >= a.nextWave) {
    if (a.m.rule === 11 && a.relics < 6) a.ended = 'loss'
    else if (a.bossLeft === 0 && a.eliteLeft === 0) a.ended = 'win'
    else if (a.t > a.nextWave + 65) a.ended = 'loss'
  }
  // A restored or test-seeded XP burst keeps the legacy immediate-draft behavior.
  // Live XP always comes from kills, so this cannot bypass the readable opening.
  const syntheticBurst = a.legacyXpBurst
  const requiredXp = syntheticBurst ? Math.floor(3 + a.level * 1.35) : B.draftXp(a.level)
  const readableEnemy = !!a.front()
  const openingReady = a.level > 1 || a.t >= B.firstDraftAt || syntheticBurst
  if (
    !a.ended &&
    !a.choice &&
    a.xp >= requiredXp &&
    openingReady &&
    (readableEnemy || (a.kills === 0 && a.mobs.length === 0))
  ) {
    a.xp -= requiredXp
    a.level++
    draft(a)
  }
}
