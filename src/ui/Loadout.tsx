import { research } from '../meta/base'
import { useState } from 'react'
import {
  Lock,
  LockOpen,
  Star,
  ArrowUp,
  Trash2,
  Check,
  ShieldCheck,
  Wrench,
  ChevronRight,
} from 'lucide-react'
import { useGame, Price, PageBox, Tabs, Modal } from './context'
import { portrait } from '../art/operator'
import { GearArt, SkillArt } from '../art/Icons'
import { heroes } from '../content/units'
import { grades, gradeColors, skills, schools, colors } from '../content/skills'
import {
  type Gear,
  affixes,
  suit,
  sets,
  slots,
  mainValue,
  value,
  primary,
  cost,
  limits,
  upgradeNames,
  score,
  gearName,
} from '../content/gear'
import { equipped, autoEquip, forge, fodder, spare, dismantle, build, train } from '../meta/profile'
import { balance as B } from '../content/balance'
const talents = [
  '弹匣扩容',
  '能量专精',
  '机械共感',
  '复苏',
  '致命瞄准',
  '战地意志',
  '电离',
  '空间回响',
  '毒素耐受',
  '全线增援',
]
export function Heroes() {
  const { p, route, change, go } = useGame(),
    [i, set] = useState(route.index ?? p.hero),
    h = heroes[i],
    lv = p.levels[i],
    tal = p.talents[i],
    s = build({ ...p, hero: i, ally: i === p.ally ? -1 : p.ally })
  const field = (ally: boolean) =>
    change((q) => {
      if (ally) q.ally = q.ally === i ? -1 : i
      else {
        q.hero = i
        if (q.ally === i) q.ally = -1
      }
      return ally ? (q.ally < 0 ? '已撤下支援' : '已编入支援位') : '已设为出战干员'
    })
  return (
    <PageBox cls="tactical operators" title="干员档案" sub="OPERATORS">
      <div className="operatorRow big">
        {heroes.map((x) => (
          <button key={x.id} className={i === x.id ? 'picked' : ''} onClick={() => set(x.id)}>
            <img src={portrait(x.id, true)} alt={x.name} />
            {!p.levels[x.id] && <Lock />}
            <span>{x.name}</span>
          </button>
        ))}
      </div>
      <div
        className="split"
        style={{ '--tone': colors[h.school], '--grade': gradeColors[h.grade] } as React.CSSProperties}
      >
        <div className="panel roster">
          <em className="serial">OP / {String(i + 1).padStart(2, '0')}</em>
          <div className="standCrop">
            <img key={i} className="stand" src={portrait(i)} alt={h.name} />
          </div>
          <div className="standTitle">
            <small style={{ color: gradeColors[h.grade] }}>
              {grades[h.grade]}　{h.role}
            </small>
            <h1>
              {h.name} <em>Lv.{lv}</em>
            </h1>
            <p>{h.bio}</p>
          </div>
        </div>
        <div className="stack">
          <div className="panel">
            <div className="row between">
              <h2>{h.active}</h2>
              <small className="schoolTag">{schools[h.school]}专精</small>
            </div>
            <p>{h.passive}</p>
            <div className="three statPlates">
              <b>
                攻击 <em>{s.attack.toFixed(1)}</em>
              </b>
              <b>
                耐久 <em>{s.hp}</em>
              </b>
              <b>
                暴击 <em>{Math.round(s.crit * 100)}%</em>
              </b>
            </div>
          </div>
          {lv ? (
            <>
              <div className="panel stack">
                <div className="row between">
                  <div className="grow">
                    <h3>战斗等级　{lv} / 60</h3>
                    <div className="trainingTrack">
                      <i style={{ width: (lv / 60) * 100 + '%' }} />
                    </div>
                  </div>
                  <button
                    className="primary"
                    disabled={lv >= 60}
                    onClick={() => change((q) => train(q, i), 11)}
                  >
                    升级 <Price r={B.heroCost(lv)} />
                  </button>
                </div>
                <div className="row between">
                  <div className="grow">
                    <h3>
                      {talents[i]}　{tal} / 5
                    </h3>
                    <div className="talentTrack">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <i key={n} className={n <= tal ? 'active' : ''} />
                      ))}
                    </div>
                  </div>
                  <button
                    className="secondary"
                    disabled={tal >= 5}
                    onClick={() => change((q) => train(q, i, true), 11)}
                  >
                    天赋 <Price r={{ data: (tal + 1) * 10 }} />
                  </button>
                </div>
                <small>
                  天赋每级攻击提高 4%，主动技能冷却减少 1 秒。二阶起，
                  {skills[[0, 6, 18, 30, 12, 15, 8, 24, 32, 20][i]].name}达到 2 级直接进化。
                </small>
                <div className="row gold">
                  <Star size={16} /> 支援特性 · {affixes[[1, 4, 3, 7, 2, 8, 6, 5, 9, 0][i]]} +
                  {((1 + 0.15 * lv) * (p.hero === 9 ? 8 : 4)).toFixed(1)}%
                </div>
              </div>
              <div className="row stretch">
                <button className="secondary" disabled={p.hero === i} onClick={() => field(true)}>
                  {p.ally === i ? '撤下支援' : '设为支援'}
                </button>
                <button className="primary" disabled={p.hero === i} onClick={() => field(false)}>
                  {p.hero === i ? '出战中' : '设为出战'}
                </button>
              </div>
            </>
          ) : (
            <button className="primary" onClick={() => change((q) => train(q, i), 12)}>
              招募 <Price r={{ crystal: 60 + i * 10 }} />
            </button>
          )}
          <button className="line" onClick={() => go('bag')}>
            全队共享装备 <ChevronRight />
          </button>
        </div>
      </div>
    </PageBox>
  )
}
function Item({ g, onClick, slot = false }: { g: Gear; onClick: () => void; slot?: boolean }) {
  const { p } = useGame()
  return (
    <button
      onClick={onClick}
      className="item"
      style={{ '--grade': gradeColors[g.quality] } as React.CSSProperties}
      aria-label={grades[g.quality] + ' ' + gearName(g.id) + ' +' + g.level}
    >
      {slot && <em>{slots[g.id % 6]}</em>}
      <GearArt id={g.id} quality={g.quality} />
      <span className="levelTag">+{g.level}</span>
      {p.wear.includes(g.uid) ? <Check /> : g.lock ? <Lock /> : null}
      <small>{sets[suit(g)].pieces[g.id % 6]}</small>
    </button>
  )
}
function GearDetail({ uid, close }: { uid: number; close: () => void }) {
  const { p, change, ask } = useGame(),
    [op, set] = useState(0),
    g = p.gear.find((x) => x.uid === uid)!
  if (!g) return null
  const i = g.id % 6,
    s = sets[suit(g)],
    eq = equipped(p),
    count = eq.filter((x) => suit(x) === s.id).length,
    wear = p.wear.includes(uid),
    maxed = op !== 4 && [g.level, g.refine, g.star, g.quality, 0, g.quality][op] >= (limits[op] ?? 5)
  const modify = () =>
    change(
      (q) =>
        forge(
          q,
          q.gear.find((x) => x.uid === uid)!,
          op,
        ),
      11,
    )
  const upgrade = () =>
    op !== 5
      ? modify()
      : ask(
          '合成确认',
          '以下两件闲置装备将作为材料消耗。' +
            fodder(p, g)
              .map((x) => gearName(x.id))
              .join('、'),
          modify,
        )
  return (
    <Modal cls="gearDetail" title={gearName(g.id)} close={close}>
      <div className="row">
        <GearArt id={g.id} quality={g.quality} />
        <div className="grow">
          <b style={{ color: gradeColors[g.quality] }}>
            {grades[g.quality]}　{slots[i]} +{g.level}
          </b>
          <p>
            评分 {score(g)}　{wear ? '已穿戴' : '对比 ' + (score(g) - score(eq[i]))}
          </p>
          <small>
            精炼 {g.refine}　星级 {g.star}
          </small>
        </div>
        <button
          className="square"
          title={g.lock ? '解锁' : '锁定'}
          onClick={() =>
            change((q) => {
              q.gear.find((x) => x.uid === uid)!.lock = !g.lock
              return g.lock ? '已解锁' : '已锁定'
            })
          }
        >
          {g.lock ? <Lock /> : <LockOpen />}
        </button>
      </div>
      <div className="row between">
        <b>
          {affixes[primary[i]]} +{mainValue(g)}%
        </b>
        <b className="cyan">
          {affixes[g.affix]} +{(g.roll * value(g) * 0.68).toFixed(1)}%
        </b>
      </div>
      <div className="inset">
        <strong>
          {s.name}套装　{count} / 6
        </strong>
        {[
          s.id < 6
            ? schools[s.school] + '伤害 +18%'
            : ['暴击', '耐久', '技能伤害', '攻击'][s.id - 6] + ' +12%',
          s.bonus + (s.id < 6 ? '，同系提前进化' : ''),
          '初始携带 ' + skills[s.seed].name,
        ].map((x, j) => (
          <p key={j} className={count > j * 2 + 1 ? 'cyan' : 'muted'}>
            {2 + j * 2} 件　{x}
          </p>
        ))}
        {i === 5 && <small>手动装置 · {skills[[3, 7, 17, 19, 26, 30, 28, 15, 11, 5][s.id]].name}</small>}
      </div>
      <Tabs items={upgradeNames} index={op} select={set} />
      <small>
        {
          [
            '提升基础属性，最高 30 级',
            '精密加工，提高属性倍率',
            '突破星级，提高主属性与词条',
            '提高一阶品质，保留成长',
            '更换随机词条，词条强度提升至多 10',
            '消耗两件同品质未培养闲置装备，品质升阶',
          ][op]
        }
      </small>
      <button
        className="primary"
        disabled={g.lock || maxed || (op === 5 && fodder(p, g).length < 2)}
        onClick={upgrade}
      >
        <Wrench />
        {maxed ? '已达上限' : upgradeNames[op]} {!maxed && <Price r={cost(g, op)} />}
      </button>
      <div className="row stretch">
        <button
          className="secondary"
          disabled={wear || g.lock}
          onClick={() =>
            ask('分解装备', '分解后将回收部分材料，此操作无法撤销。', () => {
              if (
                change((q) =>
                  dismantle(
                    q,
                    q.gear.filter((x) => x.uid === uid),
                  ),
                )
              )
                close()
            })
          }
        >
          <Trash2 /> 分解
        </button>
        <button
          className="primary"
          disabled={wear}
          onClick={() =>
            change((q) => {
              q.wear[i] = uid
              return '已穿戴 ' + gearName(g.id)
            })
          }
        >
          {wear ? '已穿戴' : '穿戴'}
        </button>
      </div>
    </Modal>
  )
}
export function Bag() {
  const { p, change, ask, go } = useGame(),
    [uid, open] = useState(0),
    [tab, set] = useState(0),
    list = p.gear.filter((x) => !tab || x.id % 6 === tab - 1).sort((a, b) => score(b) - score(a))
  const junk = (g: Gear) => spare(p, g) && g.quality <= 1 && !g.refine && !g.star && !g.level
  return (
    <PageBox cls="tactical arsenal" title="装备仓库" sub="ARSENAL">
      <div className="panel gearPanel">
        <div className="row between">
          <h2>
            当前穿戴 <em className="serial">EQUIPPED</em>
          </h2>
          <button className="link" onClick={() => go('codex', 3)}>
            套装收藏　{p.book.length}/60 <ChevronRight />
          </button>
        </div>
        <div className="wear">
          {equipped(p).map((g) => (
            <Item slot key={g.uid} g={g} onClick={() => open(g.uid)} />
          ))}
        </div>
      </div>
      <div className="row between bagTools">
        <h2>
          背包 <em>{p.gear.length}</em>
        </h2>
        <button
          className="secondary"
          onClick={() =>
            ask(
              '批量分解',
              '将分解 ' + p.gear.filter(junk).length + ' 件普通或优秀的未锁定、未培养闲置装备。',
              () => change((q) => dismantle(q, q.gear.filter(junk))),
            )
          }
        >
          <Trash2 />
          一键分解
        </button>
        <button className="primary" onClick={() => change(autoEquip, 11)}>
          <ArrowUp />
          一键穿戴
        </button>
      </div>
      <Tabs items={['全部', ...slots]} index={tab} select={set} />
      <div className="inventory">
        {list.map((g) => (
          <Item key={g.uid} g={g} onClick={() => open(g.uid)} />
        ))}
      </div>
      {uid > 0 && <GearDetail uid={uid} close={() => open(0)} />}
    </PageBox>
  )
}
export function Tech() {
  const { p, change, go } = useGame()
  return (
    <PageBox
      cls="tactical research"
      title="异能科研"
      sub="RESEARCH"
      resources={['data', 'metal', 'gold']}
    >
      <div className="row between">
        <h2>实验室 Lv.{p.buildings[2].lv}</h2>
        <button onClick={() => go('base', 2)} className="secondary">
          升级设施 <ChevronRight />
        </button>
      </div>
      <div className="cards">
        {schools.map((name, i) => (
          <section
            className="panel stack"
            key={name}
            style={{ '--tone': colors[i] } as React.CSSProperties}
          >
            <div className="row">
              <SkillArt id={i * 6 + 5} />
              <em className="serial">LAB / 0{i + 1}</em>
              <div>
                <h2>{name}科技</h2>
                <p>
                  Lv.{p.tech[i]}　伤害 +{4 * p.tech[i]}%
                </p>
              </div>
            </div>
            <div className="researchSkills">
              {skills.slice(i * 6, i * 6 + 6).map((s) => (
                <div key={s.id}>
                  <SkillArt id={s.id} />
                  <small>{s.name}</small>
                </div>
              ))}
            </div>
            <button className="primary" onClick={() => change((q) => research(q, i), 11)}>
              研究 <Price r={{ data: B.techCost(p.tech[i]) }} />
            </button>
          </section>
        ))}
      </div>
      <button className="line" onClick={() => go('codex', 0)}>
        异能图鉴 <ChevronRight />
      </button>
      <button className="line" onClick={() => go('codex', 7)}>
        <ShieldCheck /> 战术流派手册 <ChevronRight />
      </button>
    </PageBox>
  )
}
