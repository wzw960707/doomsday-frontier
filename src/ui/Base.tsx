import { useState, useEffect } from 'react'
import { Timer, ChevronRight, RadioTower, PackageOpen, Users, Check } from 'lucide-react'
import { useGame, PageBox, Modal, Price, clock, type Page } from './context'
import {
  buildings,
  construct,
  collect,
  send,
  recall,
  output,
  storageHours,
  buildTime,
  chance,
  dispatches,
} from '../meta/base'
import { currencies } from '../meta/profile'
import { balance as B } from '../content/balance'
import { heroes } from '../content/units'
import { portrait } from '../art/operator'
import { baseIcons } from '../art/Icons'
export function Facility({ i }: { i: number }) {
  const Icon = baseIcons[i],
    color = [
      '#3fa4ff',
      '#ff853d',
      '#20ede1',
      '#ffcd43',
      '#7293ec',
      '#74dd97',
      '#ed9143',
      '#b47dff',
      '#6ca9e7',
      '#ee6861',
    ][i]
  return (
    <svg viewBox="0 0 160 118" className="facility">
      <path fill="#05182a" d="M7 78L78 50L153 78V91L87 118L7 94Z" />
      <path fill="#617c91" d="M7 78L71 49L153 78L87 108Z" />
      <path fill="#15283e" d="M15 78L71 55L145 78L87 103Z" />
      <path fill={color} d="M15 86L87 109V113L15 91ZM95 107L147 85V89L95 111Z" />
      {[0, 1, 2].map((j) => {
        const x = [89, 29, 61][j],
          y = [49, 52, 71][j],
          h = 22 + ((i * 5 + j * 11) % 7) * 3 + (j === 2 ? 15 : 0)
        return (
          <g transform={'translate(' + x + ' ' + y + ')'} key={j}>
            <path fill="#94a9bc" d={'M0 0l29 9v' + h + 'l-29 -10Z'} />
            <path fill="#425775" d={'M29 9l22 -9v' + h + 'l-22 9Z'} />
            <path fill="#ecf4fb" d="M0 0L20 -10L51 0L29 10Z" />
            <path fill={color} d="M0 3L29 13L51 4V8L29 18L0 8Z" />
            <path fill="#152d49" d="M4 11L24 18V25L4 19Z" />
            <path fill="#5defff" d="M5 12L23 18V20L5 15Z" />
          </g>
        )
      })}
      <path fill="#203951" d="M54 29L70 23L107 33L107 73L83 83L54 73Z" />
      <path fill="#758fa7" d="M54 30L84 40V81L54 72Z" />
      <path fill={color} d="M54 30L69 21L107 33L84 43Z" />
      {i === 7 || i === 0 ? <path stroke="#e4f2ff" strokeWidth="3" d="M59 33V3M67 34V12" /> : null}
      <Icon
        x="60"
        y="4"
        width="40"
        height="40"
        color={color}
        strokeWidth="2.6"
        style={{ filter: 'drop-shadow(0 2px 2px #00152b)' }}
      />
    </svg>
  )
}
export function useTick() {
  const { change } = useGame()
  useEffect(() => {
    const id = setInterval(() => change(() => {}), 1000)
    return () => clearInterval(id)
  }, [])
}
export function Base() {
  useTick()
  const { p, change, route, go } = useGame(),
    [id, set] = useState(route.index ?? -1),
    b = buildings[id],
    state = p.buildings[id],
    gain = output(p)
  const links: Page[] = [
    'profile',
    'bag',
    'tech',
    'shop',
    'heroes',
    'heroes',
    'bag',
    'expedition',
    'heroes',
    'prep',
  ]
  return (
    <PageBox title="前哨基地" sub="OUTPOST 09">
      <div className="row between">
        <h2>第九避难所</h2>
        <button className="secondary" onClick={() => go('expedition')}>
          <RadioTower />
          派遣远征
        </button>
      </div>
      <div className="baseMap">
        {buildings.map((v, i) => (
          <button
            key={i}
            onClick={() => set(i)}
            className={'b' + i + (p.buildings[i].end ? ' constructing' : '')}
          >
            <Facility i={i} />
            <b>
              {v.name}{' '}
              <em>
                {p.buildings[i].end
                  ? clock((p.buildings[i].end - p.time) / 1000)
                  : 'Lv.' + p.buildings[i].lv}
              </em>
            </b>
          </button>
        ))}
      </div>
      <div className="panel row between production">
        <div>
          <h3>资源仓库 · 可储存 {storageHours(p)} 小时</h3>
          {Object.values(gain).some((n) => n) ? <Price r={gain} /> : <p>生产中 · 首份物资约需 34 秒</p>}
        </div>
        <button className="primary" onClick={() => change(collect, 11)}>
          <PackageOpen />
          一键收取
        </button>
      </div>
      {b && (
        <Modal title={b.name + '　Lv.' + state.lv} close={() => set(-1)}>
          <Facility i={id} />
          <h3>{b.effect}</h3>
          <p>
            {currencies[b.currency]}每小时 +{b.rate * state.lv} → +{b.rate * (state.lv + 1)}
          </p>
          <p>
            指挥中心 Lv.{p.buildings[0].lv} · 其余建筑上限 Lv.{Math.min(20, p.buildings[0].lv + 1)}
          </p>
          <button
            className="primary"
            disabled={!!state.end || state.lv >= 20}
            onClick={() => change((q) => construct(q, id), 11)}
          >
            <Timer />
            {state.end
              ? '施工中 ' + clock((state.end - p.time) / 1000)
              : '升级 ' + clock(buildTime(state.lv))}
            {!state.end && <Price r={B.buildingCost(state.lv)} />}
          </button>
          <button className="secondary" onClick={() => go(links[id])}>
            前往
            {
              [
                '指挥官资料',
                '装备仓库',
                '异能科研',
                '补给商店',
                '干员培养',
                '干员档案',
                '装备仓库',
                '远征中心',
                '干员档案',
                '战斗准备',
              ][id]
            }
            <ChevronRight />
          </button>
        </Modal>
      )}
    </PageBox>
  )
}
export function Expedition() {
  useTick()
  const { p, change } = useGame(),
    e = p.explore,
    [selected, set] = useState(e?.task ?? 0),
    [team, select] = useState<number[]>(e?.team ?? []),
    task = dispatches[selected]
  return (
    <PageBox title="远征派遣" sub="EXPEDITION">
      <div className="three">
        {dispatches.map((s, i) => (
          <button
            className={'panel ' + (i === selected ? 'picked' : '')}
            key={i}
            disabled={!!e || p.buildings[7].lv <= i}
            onClick={() => set(i)}
          >
            <RadioTower />
            <h3>{s.name}</h3>
            <small>{p.buildings[7].lv <= i ? '情报中心 Lv.' + (i + 1) : clock(s.time)}</small>
          </button>
        ))}
      </div>
      <div className="panel stack">
        <h2>
          {task.name}　
          <small>预计成功率 {Math.round(100 * (e?.chance ?? chance(p, team, selected)))}%</small>
        </h2>
        <p>
          推荐干员　{task.ideal.map((i) => heroes[i].name).join(' / ')}　·　最多派遣 3
          人，远征期间仍可出战。
        </p>
        <div className="operatorRow big">
          {heroes.map((x) => (
            <button
              disabled={!p.levels[x.id] || !!e || (team.length >= 3 && !team.includes(x.id))}
              key={x.id}
              className={team.includes(x.id) ? 'picked' : ''}
              onClick={() =>
                select(team.includes(x.id) ? team.filter((i) => i !== x.id) : [...team, x.id])
              }
            >
              <img src={portrait(x.id, true)} alt={x.name} />
              <span>{x.name}</span>
              {team.includes(x.id) && <Check />}
            </button>
          ))}
        </div>
        <h3>
          基础收益　
          <Price r={task.gain} />
        </h3>
        <small>失败带回 40% 物资，成功有机会发现源能矿脉。宿舍等级提升收益。</small>
        {e ? (
          <button disabled={p.time < e.end} className="primary" onClick={() => change(recall, 12)}>
            {p.time >= e.end ? '领取远征奖励' : '探索中 ' + clock((e.end - p.time) / 1000)}
          </button>
        ) : (
          <button
            className="primary"
            disabled={!team.length}
            onClick={() => change((q) => send(q, team, selected), 11)}
          >
            <Users /> 出发
          </button>
        )}
      </div>
    </PageBox>
  )
}
