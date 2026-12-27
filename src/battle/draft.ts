import { Arena, evolved } from './model'
import { skills, schools } from '../content/skills'
export function available(a: Arena, id: number) {
  const { requires, school } = skills[id]
  return (
    a.skills[id] < 4 &&
    (requires === null || !!a.skills[requires]) &&
    (a.m.rule !== 4 || [a.m.elite % 6, (a.m.elite + 2) % 6].includes(school) || !!a.skills[id])
  )
}
export function draft(a: Arena, refresh = false) {
  if (refresh) {
    if (a.roll <= 0 || a.choice !== 'draft') return
    a.roll--
  } else a.lock = -1
  const old = a.options
  const pool = skills
    .filter((s) => available(a, s.id) && s.id !== a.lock)
    .map((s) => {
      const lv = a.skills[s.id],
        support = a.skills.some((n, i) => n > 0 && skills[i].partner === s.id)
      const w =
        [10, 8, 6, 4, 2][s.grade] *
        (lv ? 6 : support ? 5 : 1) *
        (s.school === a.boosted ? 3 : 1) *
        (old.includes(s.id) ? 0.23 : 1)
      return { id: s.id, w: -Math.log(Math.max(1e-9, a.rand())) / w }
    })
    .sort((x, y) => x.w - y.w)
  const next = a.lock < 0 ? [] : [a.lock]
  const focus = a.skills.findIndex((v, i) => v > 0 && v < 4 && available(a, i) && !a.evo.includes(i))
  if (!refresh && focus !== -1 && a.level <= 6) next.push(focus)
  for (const p of pool) if (next.length < 3 && !next.includes(p.id)) next.push(p.id)
  if (next.length === 3 && next.every((i) => old.includes(i))) {
    const other = pool.find((x) => !next.includes(x.id))
    if (other) next[2] = other.id
  }
  a.options = next
  if (next.length) {
    a.choice = 'draft'
    a.sound(10)
  } else a.heal(25)
}
export function evolutionPreview(a: Arena, pick: number) {
  return skills.filter((s) => !a.evo.includes(s.id) && evolved(a, s.id, pick))
}
export function upgrade(a: Arena, id: number) {
  if (a.choice !== 'draft' || (id !== -1 && !a.options.includes(id))) return
  a.choice = ''
  if (id < 0) {
    a.heal(a.max * 0.1)
    return
  }
  a.skills[id]++
  for (const s of skills)
    if (evolved(a, s.id) && !a.evo.includes(s.id)) {
      a.evo.push(s.id)
      a.banner('进化成功 · ' + s.evolution)
      a.sound(12)
    }
  if (a.skills[id] === 2) {
    a.choice = 'branch'
    a.options = [id]
  }
}
export function branch(a: Arena, n: number) {
  if (a.choice !== 'branch') return
  a.branch[a.options[0]] = n
  a.choice = ''
}
export function event(a: Arena, n: number) {
  if (a.choice !== 'event') return
  if (n === 0) {
    a.wild = 1
    for (const s of skills) if (evolved(a, s.id) && !a.evo.includes(s.id)) a.evo.push(s.id)
  }
  if (n === 1) {
    a.roll += 3
    a.boosted = a.special
    a.banner(schools[a.special] + '共鸣 · 刷新 +3')
  }
  if (n === 2) {
    a.med++
    a.shield += a.max * 0.4
  }
  a.choice = ''
}
