import { test } from 'node:test'
import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'
import { Arena } from '../src/battle/model'
import { ai } from '../src/battle/ai'
import { step } from '../src/battle/engine'
import { action, abilities, cast } from '../src/battle/abilities'
import { deaths } from '../src/battle/damage'
import { event, upgrade, branch } from '../src/battle/draft'
import { fresh, build, addGear } from '../src/meta/profile'
import { campaign, special, type Mission } from '../src/content/world'
import { balance as B } from '../src/content/balance'
import { skills } from '../src/content/skills'
import { heroes, bosses } from '../src/content/units'

test('all bosses transition through three phases and fire their AI', () => {
  for (const b of bosses) {
    const a = new Arena(campaign[b.id])
    a.quiet = true
    const enemy = a.spawn(20 + b.id, 300, 400)!
    for (const phase of [1, 2, 3]) {
      enemy.hp = enemy.max * [1, 0.58, 0.22][phase - 1]
      enemy.brain = 0
      ai(a)
      assert.equal(enemy.phase, phase)
      assert.ok(enemy.brain > 0)
    }
    enemy.hp = 0
    deaths(a)
    assert.equal(a.bossLeft, 0)
    assert.equal(a.slain[20 + b.id], 1)
  }
})
test('all heroes activate, expire and reuse ability', () => {
  for (const h of heroes) {
    const p = fresh()
    p.hero = h.id
    p.levels[h.id] = 1
    const a = new Arena(campaign[1], build(p))
    a.quiet = true
    a.spawn(0, 100)
    action(a, 'active')
    assert.ok(a.active > 0 && a.notice === h.active)
    a.active = 0
    a.spawn(0, 150)
    action(a, 'active')
    assert.ok(a.active > 0)
  }
})
test('every skill has reachable partner evolution and finite effects', () => {
  for (const s of skills) {
    const a = new Arena(campaign[0])
    a.quiet = true
    a.skills[s.id] = 1
    a.skills[s.partner] = 1
    a.options = [s.id]
    a.choice = 'draft'
    upgrade(a, s.id)
    branch(a, 1)
    assert.ok(a.evo.includes(s.id))
    for (let i = 0; i < 9; i++) a.spawn(i, 60 + 60 * i, 400)
    cast(a, s.id)
    a.cd.fill(99)
    for (let i = 0; i < 430; i++) {
      abilities(a)
      deaths(a)
    }
    assert.ok(Number.isFinite(a.damage))
    assert.equal(a.zones.length, 0)
  }
})
test('150k enemy updates, bounded arena and object reuse', () => {
  const a = new Arena(campaign[0])
  a.quiet = true
  for (let i = 0; i < B.cap + 16; i++) a.spawn(0, 25 + i * 3)
  assert.equal(a.mobs.length, B.cap)
  const obj = a.mobs[0]
  obj.hp = 0
  deaths(a)
  assert.equal(a.spawn(2, 40), obj)
  for (const e of a.mobs) {
    e.hp = e.max = 1e6
    e.speed = 0
  }
  a.skills.fill(3)
  a.evo = skills.map((s) => s.id)
  a.nextWave = 100
  a.spawnAt = 100
  const start = performance.now()
  for (let t = 0; t < 1100; t++) {
    step(a)
    assert.ok(a.zones.length <= 90)
  }
  const cost = performance.now() - start
  console.log('stress ms/frame', cost / 1100, 'alive', a.mobs.length)
  assert.ok(a.t >= 36)
  assert.ok(cost < 1100 * B.step * 1000)
})
function simulate(m: Mission) {
  const p = fresh()
  p.level = 1 + Math.floor(m.rank / 4)
  p.levels[0] = Math.min(60, 1 + Math.floor(m.rank / 3))
  p.talents[0] = Math.min(5, Math.floor(m.rank / 15))
  for (let i = 0; i < 6; i++) {
    const g = addGear(p, 6 + i, Math.min(4, 1 + Math.floor(m.rank / 20)))
    g.roll = 4
    g.level = Math.floor(m.rank / 10)
    g.affix = i
    p.wear[i] = g.uid
  }
  const a = new Arena(m, build(p), 200 + m.rank)
  a.quiet = true
  while (!a.ended && a.t < 420) {
    if (a.choice === 'draft')
      upgrade(a, a.options.find((i) => [6, 8, 0, 3, 13].includes(i)) ?? a.options[0])
    branch(a, 2)
    event(a, 0)
    if (a.mobs.length > 5 || a.bossLeft) {
      action(a, 'active')
      action(a, 'device')
    }
    if (a.hp < a.max * 0.62) action(a, 'med')
    if (a.gems.length) a.aim = a.gems[0].x
    if (a.danger) a.aim = a.danger.x > 300 ? 100 : 500
    step(a)
  }
  return a
}
test('all 160 campaign stages and 32 special missions complete with a developed loadout', () => {
  const failed: string[] = []
  for (const m of [...campaign, ...special]) {
    const a = simulate(m)
    assert.equal(a.bossLeft, 0, m.id)
    assert.equal(a.eliteLeft, 0, m.id)
    assert.equal(
      a.slain.slice(20).reduce((n, k) => n + k, 0),
      m.rule === 7 ? 0 : m.rule === 6 ? 2 : 1,
      m.id,
    )
    if (a.ended !== 'win')
      failed.push(
        m.id +
          ' ' +
          m.name +
          ' hp=' +
          a.hp.toFixed(1) +
          ' core=' +
          a.core +
          ' wave=' +
          a.wave +
          ' gems=' +
          a.relics,
      )
  }
  console.log('failed routes', failed)
  assert.deepEqual(failed, [])
})
