import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, build, train, tick, addGear, forge, dismantle, autoEquip } from '../src/meta/profile'
import { tasks, claim, buy, enterRoom } from '../src/meta/operations'
import { construct, collect, send, recall, research } from '../src/meta/base'
import { settle } from '../src/meta/results'
import { Saves, slot } from '../src/platform/save'
import { Arena } from '../src/battle/model'
import { campaign } from '../src/content/world'
test('reward ledger, reset, store caps', () => {
  const p = fresh()
  assert.ok(tasks(p).filter((x) => x.group === 7).length >= 100)
  claim(p, 8)
  assert.throws(() => claim(p, 8))
  buy(p, 2)
  assert.throws(() => buy(p, 2))
  const t = p.time
  tick(p, t + 86400000 * 8)
  buy(p, 2)
  tick(p, t)
  assert.equal(p.time, t + 86400000 * 8)
})
test('settlement once, first reward and cross-system progress', () => {
  const p = fresh(),
    a = new Arena(campaign[0], build(p))
  a.ended = 'win'
  p.active = a.initial
  const r = a.report()
  r.kills = 350
  r.slain[20] = 1
  const receipt = settle(p, r)
  assert.equal(receipt.loot.length, 5)
  assert.ok(p.level > 1)
  assert.throws(() => settle(p, r))
  claim(p, 1)
  assert.throws(() => claim(p, 1))
})
test('equipment, forge paths, wear and safety', () => {
  const p = fresh()
  const before = build(p)
  train(p, 0)
  train(p, 0, true)
  assert.ok(build(p).attack > before.attack)
  assert.throws(() => dismantle(p, [p.gear[0]]))
  p.wallet.gold = 1e5
  p.wallet.metal = 2e3
  const g = addGear(p, 45, 1)
  for (const i of [0, 1, 2, 4, 5, 3]) forge(p, g, i)
  g.lock = true
  assert.throws(() => forge(p, g, 0))
  autoEquip(p)
  assert.equal(p.wear[3], g.uid)
})
test('offline cap and expedition', () => {
  const p = fresh()
  construct(p, 1)
  research(p, 0)
  send(p, [0, 3], 0)
  assert.throws(() => recall(p))
  tick(p, p.time + 10 * 86400000)
  recall(p)
  assert.equal(p.buildings[1].lv, 2)
  collect(p)
  assert.ok(p.wallet.crystal < 135)
  assert.throws(() => collect(p))
  p.rift.rooms[0] = [2]
  enterRoom(p, 2)
  assert.equal(p.rift.step, 1)
})
test('version migration, previous copy, stale tab, battle checkpoint', () => {
  const d = new Map<string, string>(),
    store = new Saves({
      getItem: (k) => d.get(k) ?? null,
      setItem: (k, v) => d.set(k, v),
      removeItem: (k) => d.delete(k),
    })
  const p = store.read()
  store.write(p)
  const stale = store.read()
  store.write(p)
  assert.throws(() => store.write(stale))
  d.set(slot, 'bad json')
  const saved = store.read()
  assert.equal(saved.uid, p.uid)
  d.set(slot, JSON.stringify({ ...saved, version: 1, rift: undefined }))
  assert.equal(store.read().version, 2)
  const a = new Arena(campaign[1])
  p.active = a.seed
  store.checkpoint(a)
  assert.equal(store.resume(p)?.m.id, a.m.id)
  p.active = 0
  assert.equal(store.resume(p), null)
})
