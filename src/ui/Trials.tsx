import { useState } from 'react'
import {
  Infinity as InfinityIcon,
  Orbit,
  Layers,
  Navigation,
  ChevronRight,
  Ticket,
  Trophy,
  RadioTower,
  ShieldCheck,
  CalendarDays,
} from 'lucide-react'
import { useGame, PageBox, Price, clock, pad, Tabs } from './context'
import { mission, label } from '../content/world'
import { Art } from '../art/Icons'
import {
  activity,
  enterRoom,
  roomMission,
  rooms,
  eventMission,
  products,
  buy,
  stores,
} from '../meta/operations'
import { grades } from '../content/skills'
import { Beast } from '../art/Beast'
export function Trials() {
  const { p, go, prep } = useGame()
  const trial = [
    [
      InfinityIcon,
      '无尽模式',
      '每五波首领入侵。刷新赛季纪录，每波 +5 积分。',
      '纪录 ' + (p.totals.best || 0) + ' 波',
      () => prep({ ...mission(0, 0, 'endless'), name: '无尽防线' }),
    ],
    [
      Layers,
      '深渊挑战',
      '每层规则不同，首通 +35 积分，每周一重置。',
      '第 ' + p.floor + ' 层',
      () =>
        prep({
          ...mission((p.floor - 1) % 8, (p.floor - 1) % 20, 'abyss', p.floor),
          week: p.week,
          name: '深渊 ' + p.floor + ' 层',
        }),
    ],
    [
      Orbit,
      '裂隙探索',
      '深入随机房间，选择战斗路线，封闭裂隙。',
      '第 ' + (p.rift.step + 1) + ' 室',
      () => go('rift'),
    ],
    [
      Navigation,
      '远征派遣',
      '指派合适的干员，离线收集补给。',
      p.explore ? '进行中' : '待命',
      () => go('expedition'),
    ],
    [Ticket, '限时行动', activity(p).desc, activity(p).name, () => go('events')],
    [Trophy, '本地排行', '查看个人挑战记录和本赛季最佳成绩。', '本机', () => go('rank')],
  ] as const
  return (
    <PageBox title="特别行动" sub="OPERATIONS">
      <div className="cards trials">
        {trial.map(([Icon, title, desc, remark, fn], i) => (
          <button className={'panel trial tint' + i} key={i} onClick={fn}>
            <Icon />
            <small>{remark}</small>
            <h2>
              {title}
              <ChevronRight />
            </h2>
            <p>{desc}</p>
          </button>
        ))}
      </div>
    </PageBox>
  )
}
export function Rift() {
  const { p, prep, change } = useGame(),
    r = p.rift
  return (
    <PageBox title="裂隙探索" sub="THE RIFT">
      <div className="panel stack">
        <h2>
          第 {r.step + 1} 室　/　剩余 {r.lives} 次机会
        </h2>
        <p>每室选择一条路线。击破第七室的首领，获得晶体 ×18、科研数据 ×25。机会耗尽后重建路线。</p>
        <div className="riftPath">
          {r.rooms.map((row, i) => (
            <div key={i} className={i === r.step ? 'current' : i < r.step ? 'passed' : ''}>
              {row.map((n, j) => {
                const kind = (
                  ['battle', 'trials', 'crystal', 'crate', 'wing', 'med', 'heroes'] as const
                )[n]
                return <Art key={j} kind={kind} />
              })}
              <small>{i + 1}</small>
            </div>
          ))}
        </div>
        <p className="gold">{['未获得祝福', '额外护盾', '火力增强', '持续修复'][r.buff]}</p>
        <div className="row stretch">
          {r.rooms[r.step].map((n) => (
            <button
              className="panel choiceRoom"
              key={n}
              onClick={() =>
                n < 2 || n === 6 ? prep(roomMission(p, n)) : change((q) => enterRoom(q, n), 11)
              }
            >
              <Orbit />
              <h2>{rooms[n]}</h2>
              <p>
                {
                  [
                    '清剿异兽',
                    '对抗精英',
                    '晶体与材料',
                    '消耗 100 金币购买精良装备',
                    '下一战随机祝福',
                    '增加一次机会',
                    '击败裂隙守卫',
                  ][n]
                }
              </p>
            </button>
          ))}
        </div>
      </div>
    </PageBox>
  )
}
export function Events() {
  const { p, go, prep } = useGame(),
    e = activity(p)
  return (
    <PageBox title="活动中心" sub="LIVE OPS" resources={['token', 'points', 'crystal']}>
      <section className="panel worldBanner">
        <div>
          <small>
            <CalendarDays /> 今日行动 / {e.type}　·　次日 00:00 刷新
          </small>
          <h1>{e.name}</h1>
          <p>{e.desc}</p>
          <button className="primary" onClick={() => prep(eventMission(p))}>
            参加行动 <ChevronRight />
          </button>
        </div>
        <Beast id={e.world + 20} />
      </section>
      <section className="panel seasonPage">
        <Art kind="wing" />
        <div>
          <small>
            SEASON {pad((p.season % 99) + 1)}　·　还剩 {30 - (p.day % 30)} 天
          </small>
          <h2>边境赛季　{p.wallet.points} 积分</h2>
          <p>防守胜利 +15，深渊首通额外 +35。积分随赛季重置。</p>
        </div>
        <button className="primary" onClick={() => go('shop', 4)}>
          兑换奖励
        </button>
      </section>
      <button className="line" onClick={() => go('tasks', 9)}>
        <Trophy />
        赛季里程碑　·　已胜利 {p.seasonal.win || 0} 场
        <ChevronRight />
      </button>
      <button className="line" onClick={() => go('tasks', 5)}>
        <RadioTower />
        活动任务
        <ChevronRight />
      </button>
      <button className="line" onClick={() => go('shop', 3)}>
        <Ticket />
        活动兑换
        <ChevronRight />
      </button>
      <button className="line" onClick={() => go('rank')}>
        <Trophy />
        赛季纪录
        <ChevronRight />
      </button>
    </PageBox>
  )
}
export function Shop() {
  const { p, route, change, ask } = useGame(),
    [tab, set] = useState(route.index ?? 0)
  return (
    <PageBox
      title="补给商店"
      sub="SUPPLIES"
      resources={
        tab === 3 || tab === 4
          ? ['token', 'points', 'crystal']
          : tab === 5
            ? ['metal', 'data', 'crystal']
            : ['gold', 'crystal', 'metal']
      }
    >
      <Tabs items={stores} index={tab} select={set} />
      <div className="cards">
        {products.map((x, i) => {
          if (x.tab !== tab) return null
          const left = x.limit - (p.bought[i] || 0)
          return (
            <section key={i} className="panel product">
              <Art
                kind={
                  x.quality
                    ? 'crate'
                    : x.gain.crystal
                      ? 'crystal'
                      : x.gain.gold
                        ? 'gold'
                        : x.gain.metal
                          ? 'metal'
                          : 'data'
                }
              />
              <h2>{x.name}</h2>
              {x.quality ? <p>{grades[x.quality]}装备 ×1 · 60 款等概率</p> : <Price r={x.gain} />}
              <small>
                今日剩余 {left} / {x.limit}
              </small>
              <button
                className="primary"
                disabled={!left}
                onClick={() =>
                  Object.keys(x.price).length
                    ? ask(
                        '确认兑换',
                        x.name +
                          ' · 消耗 ' +
                          Object.entries(x.price)
                            .map(
                              ([k, n]) =>
                                ({
                                  gold: '金币',
                                  crystal: '晶体',
                                  metal: '材料',
                                  points: '积分',
                                  token: '代币',
                                  data: '数据',
                                })[k] +
                                ' ×' +
                                n,
                            )
                            .join(' '),
                        () => change((q) => buy(q, i), 12),
                      )
                    : change((q) => buy(q, i), 12)
                }
              >
                {!left ? '已售罄' : Object.keys(x.price).length ? <Price r={x.price} /> : '免费领取'}
              </button>
            </section>
          )
        })}
      </div>
      <p className="hint">
        <ShieldCheck /> 本地物资兑换 · 每日 00:00（UTC+8）刷新，不涉及真实支付。
      </p>
    </PageBox>
  )
}
export function Rank() {
  const { p, route } = useGame(),
    [i, set] = useState(route.index ?? 0)
  const list = p.history
    .filter((r) => r.mission.mode === ['endless', 'abyss', 'event'][i])
    .sort((a, b) =>
      i === 0 ? b.wave - a.wave : i === 1 ? b.mission.rank - a.mission.rank : b.kills - a.kills,
    )
  return (
    <PageBox title="本地排行榜" sub="PERSONAL BEST">
      <Tabs items={['无尽波次', '深渊层数', '活动歼敌']} index={i} select={set} />
      <div className="panel">
        <h2>
          本机个人纪录　
          {[(p.seasonal.best || 0) + ' 波', p.floor - 1 + ' 层', (p.seasonal.high || 0) + ' 击杀'][i]}
        </h2>
        <p>
          仅显示本机真实挑战。无尽和活动统计本赛季最高值，深渊统计本周通关层数。以下按最近 80
          场战报排序。
        </p>
      </div>
      {list.length ? (
        list.slice(0, 10).map((r, j) => (
          <div className="panel row between" key={j}>
            <b>#{j + 1}</b>
            {label(r.mission)}
            <span>{clock(r.t)}</span>
            <b className="gold">
              {[r.wave + ' 波', r.result === 'win' ? '通关' : '未通关', r.kills + ' 击杀'][i]}
            </b>
          </div>
        ))
      ) : (
        <div className="empty">尚无挑战记录</div>
      )}
    </PageBox>
  )
}
