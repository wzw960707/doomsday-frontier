import { fresh, tick, verify, type Profile } from '../meta/profile'
import { Arena } from '../battle/model'
import { units } from '../content/units'
import { worlds } from '../content/world'
export const slot = 'frontier.v2',
  backup = slot + '.previous',
  battle = slot + '.battle'
export type Disk = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const values = (list: unknown, length: number, max = Number.MAX_SAFE_INTEGER) =>
  Array.isArray(list) &&
  list.length === length &&
  list.every((n) => Number.isInteger(n) && n >= 0 && n <= max)
function parse(raw: string | null) {
  if (!raw) return null
  try {
    const x = JSON.parse(raw)
    if (!x?.uid || !Number.isSafeInteger(x.rev) || x.rev < 1 || ![1, 2].includes(x.version)) return null
    if (x.version === 2 && (!x.wallet || !x.settings || !x.gear || !x.wear || !x.levels)) return null
    const base = fresh(x.created)
    const p: Profile = {
      ...base,
      ...x,
      version: 2,
      wallet: { ...base.wallet, ...x.wallet },
      settings: { ...base.settings, ...x.settings },
    }
    if (
      !Number.isSafeInteger(p.time) ||
      !Number.isSafeInteger(p.collected) ||
      p.collected > p.time ||
      !p.gear?.length ||
      !p.gear.every(
        (g) =>
          Number.isSafeInteger(g.uid) &&
          Number.isInteger(g.id) &&
          g.id >= 0 &&
          g.id < 60 &&
          Number.isInteger(g.quality) &&
          g.quality >= 0 &&
          g.quality <= 5,
      ) ||
      !values(p.levels, 10, 60) ||
      !values(p.talents, 10, 5) ||
      (p.ally !== -1 && !p.levels[p.ally]) ||
      !values(p.tech, 6, 40) ||
      ![1, 2].includes(p.settings.fast) ||
      !Number.isFinite(p.settings.volume) ||
      !p.buildings.every(
        (b) =>
          Number.isInteger(b.lv) &&
          b.lv > 0 &&
          b.lv <= 20 &&
          Number.isFinite(b.end) &&
          Number.isFinite(b.work ?? 0),
      ) ||
      !Array.isArray(p.cleared) ||
      !Array.isArray(p.events) ||
      !Array.isArray(p.book) ||
      !p.totals ||
      !p.daily ||
      !p.weekly ||
      !p.seasonal ||
      !p.bought ||
      p.wear.length !== 6 ||
      !p.wear.every((id, i) => p.gear.some((g) => g.uid === id && g.id % 6 === i)) ||
      !p.levels[p.hero] ||
      p.tech.length !== 6 ||
      p.buildings.length !== 10 ||
      Object.values(p.wallet).some((v) => !Number.isFinite(v) || v < 0)
    )
      return null
    if (
      !p.history.every(
        (r) => r.mission && values(r.learn, 36, 4) && values(r.slain, 28) && Array.isArray(r.evo),
      ) ||
      !Array.isArray(p.claims) ||
      !p.rift.rooms[p.rift.step]
    )
      return null
    if (!x.bountyStage) delete p.bountyStage
    return p
  } catch {
    return null
  }
}
export class Saves {
  error = ''
  constructor(public disk: Disk) {}
  read() {
    try {
      const raw = this.disk.getItem(slot)
      const p = parse(raw)
      if (p) {
        tick(p)
        return p
      }
      const b = parse(this.disk.getItem(backup))
      if (b) {
        this.error = '已从备份恢复进度'
        tick(b)
        return b
      }
      if (raw) {
        this.disk.setItem(slot + '.damaged', raw)
        this.error = '存档无法读取，已保留原文件'
      }
    } catch {
      this.error = '本地存储不可用，请先允许浏览器保存数据'
    }
    return fresh()
  }
  write(p: Profile, deployment?: Arena) {
    const old = this.disk.getItem(slot),
      last = parse(old)
    verify(!last || (last.rev === p.rev && p.uid === last.uid), '另一窗口已更新存档，请刷新')
    const data = JSON.stringify({ ...p, rev: p.rev + 1 })
    if (old && last) this.disk.setItem(backup, old)
    if (deployment) {
      verify(!last?.active && p.active === deployment.initial, '已有战斗正在进行，请刷新')
      this.checkpoint(deployment)
    }
    this.disk.setItem(slot, data)
    p.rev++
  }
  checkpoint(a: Arena, owner?: Profile) {
    if (owner) {
      const current = JSON.parse(this.disk.getItem(slot) || 'null')
      verify(
        current?.uid === owner.uid && current.rev === owner.rev && current.active === a.initial,
        '另一窗口已更新存档，请刷新',
      )
    }
    this.disk.setItem(battle, JSON.stringify(a.snapshot()))
  }
  resume(p: Profile) {
    try {
      const s = JSON.parse(this.disk.getItem(battle) || 'null')
      if (!p.active) return null
      if (
        s &&
        s.initial === p.active &&
        [null, 'win', 'loss', 'retreat'].includes(s.ended) &&
        values(s.skills, 36, 4) &&
        values(s.casts, 36) &&
        values(s.slain, 28) &&
        s.b &&
        s.player &&
        s.cd?.length === 36 &&
        s.m &&
        worlds[s.m.world] &&
        s.m.pack?.length &&
        Number.isSafeInteger(s.count) &&
        Number.isFinite(s.hp) &&
        ['', 'draft', 'event', 'branch'].includes(s.choice) &&
        Array.isArray(s.options) &&
        (!s.choice || s.choice === 'event' || s.options.length) &&
        values(s.options, s.options.length, 35) &&
        Array.isArray(s.evo) &&
        Array.isArray(s.mobs) &&
        s.mobs.every((e: { id: number }) => units[e.id]) &&
        Array.isArray(s.zones) &&
        s.zones.every((z: { id: number }) => Number.isInteger(z.id) && z.id >= 0 && z.id < 36)
      )
        return Arena.restore(s)
      this.error = '战斗快照已损坏'
    } catch {
      this.error = '战斗快照已损坏'
    }
    return null
  }
}
export function local() {
  try {
    const storage = window.localStorage
    storage.getItem(slot)
    return new Saves(storage)
  } catch {
    const data = new Map<string, string>()
    const s = new Saves({
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
      removeItem: (k) => data.delete(k),
    })
    s.error = '存储受限，本次游戏仅在当前页面保存'
    return s
  }
}
