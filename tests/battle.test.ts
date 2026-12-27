import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Arena, basic } from '../src/battle/model'
import { step } from '../src/battle/engine'
import { cast, abilities } from '../src/battle/abilities'
import { multiplier } from '../src/battle/damage'
import { draft, branch, upgrade, event, evolutionPreview } from '../src/battle/draft'
import { campaign, worlds, special } from '../src/content/world'
import { skills } from '../src/content/skills'
test('campaign recipes and world gates', () => {
  assert.equal(campaign.length, 160)
  assert.equal(new Set(campaign.map((m) => m.name)).size, 160)
  assert.equal(special.length, 32)
  assert.equal(worlds.length, 8)
  assert.equal(new Set(campaign.map((m) => m.pack.join() + m.rule + m.pattern)).size, 160)
})
test('resistance and weakness', () => {
  assert.equal(multiplier(100, 1, false, false), 0.5)
  assert.ok(multiplier(100, 2, true, true) > 2)
})
for (const s of skills)
  test('cast ' + s.name, () => {
    const a = new Arena(campaign[0])
    a.wave = 1
    a.skills[s.id] = 3
    a.evo = [s.id]
    a.quiet = true
    for (let i = 0; i < 10; i++) {
      const e = a.spawn(i, 300 + i * 10, 360 + i * 7)!
      e.hp = 1e4
    }
    cast(a, s.id)
    a.cd[s.id] = 15
    for (let i = 0; i < 108; i++) abilities(a)
    assert.ok(a.damage > 0 || a.shield > 0 || a.chrono > 0 || a.mobs.some((e) => e.bomb > 0), s.name)
    assert.equal(a.casts[s.id], 1)
  })
test('draft lock, branch, evolution and full level exclusion', () => {
  const a = new Arena(campaign[0])
  draft(a)
  const n = (a.lock = a.options[0])
  draft(a, true)
  assert.ok(a.options.includes(n))
  upgrade(a, n)
  for (let i = 0; i < 3; i++) {
    draft(a)
    upgrade(a, n)
    branch(a, 2)
  }
  draft(a)
  assert.ok(a.evo.includes(n))
  assert.ok(!a.options.includes(n))
})
test('first deployment, replay after reload', () => {
  let a = new Arena(campaign[0])
  for (let i = 0; i < 8200 && !a.ended; i++) {
    if (i === 250) a = Arena.restore(JSON.parse(JSON.stringify(a.snapshot())))
    if (a.choice === 'draft') upgrade(a, a.options[0])
    branch(a, 2)
    event(a, 0)
    step(a)
  }
  console.log(a.ended, a.hp, a.kills, a.t, a.evo, a.damage)
  assert.equal(a.ended, 'win')
  assert.ok(a.evo.length > 0)
})

test('preview matches an actual pick including reverse links, catalysts, sets and talent without changing the arena', () => {
  for (const s of skills) {
    for (const mode of ['other', 'partner', 'solo', 'wild', 'set', 'talent', 'already', 'none']) {
      const a = new Arena(campaign[0], { ...basic, sets: Array(10).fill(0) })
      const id = mode === 'other' ? s.partner : s.id
      a.skills[s.id] = mode === 'other' || mode === 'solo' || mode === 'already' ? 2 : 1
      if (mode === 'partner') a.skills[s.partner] = 1
      if (mode === 'wild') a.wild = 1
      if (mode === 'set') a.b.sets[s.school] = 4
      if (mode === 'talent') a.b.talent = 2
      if (mode === 'already') a.evo = [s.id]
      a.choice = 'draft'
      a.options = [id]
      const before = JSON.stringify(a),
        known = [...a.evo]
      const preview = evolutionPreview(a, id).map((x) => x.id)
      assert.equal(JSON.stringify(a), before)
      upgrade(a, id)
      assert.deepEqual(
        preview,
        a.evo.filter((x) => !known.includes(x)),
      )
      assert.equal(
        preview.includes(s.id),
        !['already', 'none'].includes(mode) && (mode !== 'talent' || s.id === 0),
      )
    }
  }
})
