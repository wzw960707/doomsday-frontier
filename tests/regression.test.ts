import test from 'node:test'
import assert from 'node:assert/strict'
import { Arena } from '../src/battle/model'
import { step } from '../src/battle/engine'
import { hit } from '../src/battle/damage'
import { ai } from '../src/battle/ai'
import { cast, action } from '../src/battle/abilities'
import { draft, branch, event, upgrade } from '../src/battle/draft'
import { campaign, mission, special, unlocked } from '../src/content/world'
import { fresh, build, tick, inc, nextStage, addGear, dismantle } from '../src/meta/profile'
import { enterRoom, tasks, claim, roomMission, eventMission, buy } from '../src/meta/operations'
import { collect, output, construct } from '../src/meta/base'
import { settle } from '../src/meta/results'
import { Saves, slot, battle, backup } from '../src/platform/save'
const day = 86400000
test('an XP burst may open another draft on the very next tick, including reload', () => {
  const a = new Arena(campaign[0])
  a.xp = 15
  step(a)
  assert.equal(a.choice, 'draft')
  const id = a.options[0]
  upgrade(a, id)
  const b = Arena.restore(JSON.parse(JSON.stringify(a.snapshot())))
  step(b)
  assert.equal(b.choice, 'draft')
  assert.equal(b.level, 3)
  upgrade(b, id)
  assert.equal(b.choice, 'branch')
  branch(b, 1)
  assert.equal(b.branch[id], 1)
})
test('skill branches affect cooldown, zone area and duration, and target exhaustion is safe', () => {
  const variants = [1, 2].map((n) => {
    const a = new Arena(campaign[0])
    a.nextWave = a.spawnAt = 60
    a.spawn(2, 180, 300)
    a.skills[3] = 1
    a.choice = 'draft'
    a.options = [3]
    upgrade(a, 3)
    branch(a, n)
    step(a)
    return a
  })
  assert.ok(variants[0].zones[0].r > variants[1].zones[0].r)
  assert.ok(variants[0].zones[0].ttl > variants[1].zones[0].ttl)
  assert.ok(variants[1].cd[3] < variants[0].cd[3])
  const p = fresh()
  p.hero = 4
  p.levels[4] = 1
  const a = new Arena(campaign[0], build(p))
  a.spawn(1, 100)!.hp = 1
  cast(a, 0)
  action(a, 'active')
  assert.equal(a.active, 0)
})
test('boss burst damage cannot bypass phases and final strike can be dodged', () => {
  const a = new Arena(mission(0, 0, 'boss'))
  a.nextWave = a.spawnAt = 60
  const e = a.spawn(20, 300, 60)!
  e.age = 3
  hit(a, e, 1e6)
  hit(a, e, 1e6)
  ai(a)
  assert.equal(e.phase, 2)
  e.age += 2
  hit(a, e, 1e6)
  ai(a)
  assert.equal(e.phase, 3)
  assert.ok(a.danger)
  const b = Arena.restore(JSON.parse(JSON.stringify(a.snapshot())))
  b.aim = 100
  for (let i = 0; i < 52; i++) {
    step(a)
    step(b)
  }
  assert.ok(a.hp < b.hp)
  assert.equal(b.danger, null)
  hit(b, b.mobs[0], 1e6)
  assert.equal(b.mobs[0].hp, 0)
})
test('all chapter gates require the previous decision battle and each elite has its own unlock', () => {
  const p = fresh()
  for (let w = 0; w < 8; w++) {
    const m = campaign.slice(w * 20, w * 20 + 20)
    const list = special.slice(w * 4, w * 4 + 4)
    for (const v of m) {
      assert.ok(unlocked(v, p.cleared))
      assert.equal(nextStage(p).id, v.id)
      for (let j = 0; j < 3; j++) assert.equal(unlocked(list[j], p.cleared), v.index >= 5 + j * 6)
      p.cleared.push(v.id)
    }
    if (w < 7) assert.equal(unlocked(campaign[(w + 1) * 20], p.cleared), false)
    assert.equal(nextStage(p).id, list[3].id)
    p.cleared.push(list[3].id)
  }
})
test('split collections conserve fractional output and construction is not retroactive', () => {
  const p = fresh(0),
    q = structuredClone(p)
  for (let j = 1; j <= 60; j++) {
    tick(p, j * 60000)
    collect(p)
  }
  tick(q, 3600000)
  collect(q)
  assert.deepEqual(p.wallet, q.wallet)
  const b = fresh(0)
  tick(b, 3600000)
  construct(b, 1)
  tick(b, 2 * 3600000)
  assert.equal(output(b).metal, 27)
  tick(b, 100 * day)
  assert.equal(output(b).metal, 123)
})
test('season milestones can only be paid once per season, and daily bounties survive stage changes', () => {
  const p = fresh(6 * day)
  inc(p, 'win', 5)
  claim(p, 9)
  assert.throws(() => claim(p, 9))
  const target = () => tasks(p).find((t) => t.key.endsWith('bounty'))!.title
  const first = target()
  p.cleared = campaign.slice(0, 22).map((m) => m.id)
  assert.equal(target(), first)
  tick(p, 7 * day)
  assert.throws(() => claim(p, 9))
  tick(p, 30 * day)
  assert.equal(p.wallet.points, 0)
  assert.equal(p.claims.filter((k) => k.startsWith('s:')).length, 0)
  inc(p, 'win', 1)
  claim(p, 9)
  assert.equal(p.totals.claimed, 3)
})
test('stale events and abyss runs cannot advance new rotation goals', () => {
  const p = fresh(7 * day)
  const m = eventMission(p)
  tick(p, 15 * day)
  const report = new Arena(m).report()
  report.result = 'win'
  p.active = report.seed
  assert.equal(settle(p, report).first, false)
  assert.equal(p.daily.event, 0)
  assert.throws(() => claim(p, 5))
  const abyss = new Arena({ ...mission(0, 0, 'abyss', 1), week: p.week }).report()
  tick(p, 24 * day)
  abyss.result = 'win'
  p.active = abyss.seed
  settle(p, abyss)
  assert.equal(p.floor, 1)
  assert.equal(p.weekly.abyss, 0)
})
test('only the last rift room advances completion, and repeats are not first clears', () => {
  const p = fresh()
  for (let i = 0; i < 7; i++) {
    const n = p.rift.rooms[i][0]
    if (n >= 2 && n < 6) enterRoom(p, n)
    else {
      const r = new Arena(roomMission(p, n)).report()
      r.result = 'win'
      p.active = r.seed
      assert.equal(settle(p, r).first, false)
    }
    assert.equal(p.totals.rift || 0, Number(i === 6))
  }
  assert.equal(p.totals.room, 7)
})
test('duplicate inventory references cannot generate extra salvage, shop payment is atomic', () => {
  const p = fresh()
  const g = addGear(p, 22, 1)
  const before = p.wallet.metal
  dismantle(p, [g, g])
  assert.equal(p.wallet.metal, before + 6)
  assert.throws(() => buy(p, 6))
  assert.equal(p.bought[6], undefined)
})
test('stale tab deployment cannot overwrite active checkpoint, terminal retry is recoverable', () => {
  const d = new Map<string, string>()
  let fail = false
  const s = new Saves({
    getItem: (k) => d.get(k) ?? null,
    removeItem: (k) => d.delete(k),
    setItem: (k, v) => {
      if (fail && k === slot) throw Error('quota')
      d.set(k, v)
    },
  })
  const p = fresh()
  s.write(p)
  const stale = s.read()
  const a = new Arena(campaign[0], build(p), 123)
  p.active = a.initial
  s.write(p, a)
  const bytes = d.get(battle)
  const other = new Arena(campaign[0], build(stale), 124)
  stale.active = other.initial
  assert.throws(() => s.write(stale, other))
  assert.equal(d.get(battle), bytes)
  a.ended = 'retreat'
  const q = structuredClone(p)
  settle(q, a.report())
  fail = true
  assert.throws(() => s.write(q))
  assert.equal(s.read().history.length, 0)
  s.checkpoint(a, p)
  const restored = s.resume(s.read())!
  assert.equal(restored.ended, 'retreat')
  fail = false
  settle(p, restored.report())
  s.write(p)
  assert.equal(s.read().history.length, 1)
  assert.equal(s.resume(p), null)
  assert.throws(() => s.checkpoint(a, stale))
  d.set(slot, JSON.stringify({ ...p, buildings: [null, ...p.buildings.slice(1)] }))
  assert.equal(s.read().uid, JSON.parse(d.get(backup)!).uid)
  assert.match(s.error, /备份/)
})
test('empty skill pool in endless mode does not block the battle', () => {
  const a = new Arena(mission(0, 0, 'endless'))
  a.skills.fill(4)
  a.hp -= 50
  draft(a)
  assert.equal(a.choice, '')
  assert.equal(a.hp, a.max - 25)
  a.choice = 'event'
  event(a, 1)
  assert.equal(Arena.restore(JSON.parse(JSON.stringify(a.snapshot()))).m.waves, Infinity)
})
