import { useState } from 'react'
import {
  Lock,
  Star,
  Skull,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Swords,
  Heart,
  Check,
  Shield,
  MapPinned,
  ChevronDown,
  Plus,
} from 'lucide-react'
import { PageBox, useGame, Price, pad, clock } from './context'
import { balance as B } from '../content/balance'
import { bosses, units, heroes } from '../content/units'
import { mission, worlds, rules, label, unlocked, type Mission } from '../content/world'
import { schools } from '../content/skills'
import { type Receipt } from '../meta/results'
import { nextStage, power, build, equipped } from '../meta/profile'
import { portrait } from '../art/operator'
import { GearArt, SkillArt } from '../art/Icons'
import { Beast } from '../art/Beast'
export function MapPage() {
  const { p, route, prep } = useGame(),
    next = nextStage(p),
    [w, setW] = useState(route.index ?? next.world),
    world = worlds[w],
    boss = mission(w, 0, 'boss')
  const node = (m: Mission, i: number) => {
    const open = unlocked(m, p.cleared),
      done = p.cleared.includes(m.id),
      stars = p.stars[m.id] || 0,
      elite = m.mode === 'elite'
    return (
      <button
        key={m.id}
        disabled={!open}
        className={
          (done ? 'passed ' : next.id === m.id ? 'current ' : '') + (elite ? 'elite ' : '') + 'mapNode'
        }
        onClick={() => prep(m)}
      >
        <span>
          {!open ? <Lock /> : elite ? <Skull /> : done ? <Check /> : <MapPinned />}
          <em>{elite ? '精英' : w + 1 + '-' + pad(i + 1)}</em>
        </span>
        {m.name}
        <small>
          {done
            ? Array.from({ length: stars }, (_, n) => <Star key={n} size={12} fill="currentColor" />)
            : rules[m.rule].split(' · ')[0]}
        </small>
      </button>
    )
  }
  return (
    <PageBox title="战役地图" sub="CAMPAIGN">
      <div className="worldBanner panel" style={{ '--local': world.color } as React.CSSProperties}>
        <div>
          <div className="row">
            <button className="square" aria-label="上一区" disabled={!w} onClick={() => setW(w - 1)}>
              <ChevronLeft />
            </button>
            <h2>
              第 {pad(w + 1)} 章 · {world.name}
            </h2>
            <button
              className="square"
              aria-label="下一区"
              disabled={w === 7}
              onClick={() => setW(w + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <p>{world.story}</p>
          <small>
            {world.hazard}　/　{world.resource}产量提升
          </small>
        </div>
        <button className="bossNode" disabled={!unlocked(boss, p.cleared)} onClick={() => prep(boss)}>
          <Beast id={20 + w} />
          <b>{bosses[w].name}</b>
          <small>{unlocked(boss, p.cleared) ? '章节决战' : '通关 20 关解锁'}</small>
        </button>
      </div>
      <div className="mapGrid">{world.places.map((_, i) => node(mission(w, i), i))}</div>
      <div className="three">{[0, 1, 2].map((i) => node(mission(w, i, 'elite'), i))}</div>
      <p className="muted">骁勇试炼在第 5、11、17 关后开放。完成章节决战后可进入下一区。</p>
    </PageBox>
  )
}
export function Prepare() {
  const { p, m, go, deploy } = useGame(),
    [route, set] = useState(m.route),
    stats = build(p),
    w = worlds[m.world],
    h = heroes[p.hero]
  const foes = Array.from(new Set([...m.pack, m.elite, ...(m.rule === 7 ? [] : [20 + m.boss])]))
  return (
    <PageBox title="战斗准备" sub="DEPLOYMENT" cls="preparation">
      <div className="split">
        <section className="panel roster">
          <div className="standCrop">
            <img className="stand" src={portrait(p.hero)} alt={h.name} />
          </div>
          <div className="standTitle">
            <small>
              LV.{p.levels[p.hero]}　{h.role}
            </small>
            <h1>{h.name}</h1>
            <p>{h.passive}</p>
          </div>
          <div className="operatorRow">
            {heroes.map((x) => (
              <button
                key={x.id}
                className={x.id === p.hero ? 'picked' : ''}
                onClick={() => go('heroes', x.id)}
              >
                <img src={portrait(x.id, true)} alt={x.name} />
                {!p.levels[x.id] && <Lock />}
              </button>
            ))}
          </div>
        </section>
        <section className="stack prepInfo">
          <div className="panel">
            <div className="row between">
              <small>
                {w.name}　/　
                {m.mode === 'endless'
                  ? '无限波次'
                  : m.waves + ' 波 · 约 ' + Math.ceil((m.waves * B.wave) / 60) + ' 分钟'}
              </small>
              <small>推荐战力 {B.power(m.rank)}</small>
            </div>
            <h2>{label(m)}</h2>
            <p className="gold">
              {rules[m.rule]}
              {m.rule === 4 ? ' · ' + schools[m.elite % 6] + ' / ' + schools[(m.elite + 2) % 6] : ''}
            </p>
            {m.rule === 8 && (
              <div className="row">
                {['左路 · 常规', '右路 · 增援 / 金币 +120'].map((s, i) => (
                  <button
                    className={route === i ? 'primary' : 'secondary'}
                    key={i}
                    onClick={() => set(i)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <p>{w.hazard}</p>
            <div className="enemyRow">
              {foes.map((id) => (
                <button key={id} onClick={() => go('codex', id >= 20 ? 2 : 1)}>
                  <Beast id={id} />
                  <small>{units[id].name}</small>
                </button>
              ))}
            </div>
            {m.rule !== 7 && (
              <small>
                首领弱点　{schools[bosses[m.boss].weak]}　·　{bosses[m.boss].stages.join(' / ')}
              </small>
            )}
          </div>
          <div className="panel">
            <div className="row between">
              <b>
                <Swords /> {power(p)}　 <Heart /> {stats.hp}
              </b>
              <button className="link" onClick={() => go('heroes')}>
                更换干员 <ChevronRight />
              </button>
            </div>
            <button className="gearRow" onClick={() => go('bag')} aria-label="调整装备">
              {equipped(p).map((g) => (
                <GearArt id={g.id} key={g.uid} quality={g.quality} />
              ))}
            </button>
            <button className="link" onClick={() => go('heroes')}>
              {p.ally < 0 ? (
                <>
                  <Plus /> 添加支援干员
                </>
              ) : (
                '支援 · ' + heroes[p.ally].name
              )}
            </button>
          </div>
          <div className="hint">
            <Shield /> 自动开火，点敌人集火，拖动换位。升级选择同一异能，达到 3 级自动进化。
          </div>
          <button className="deploy" onClick={() => deploy({ ...m, route })}>
            <Crosshair />
            <strong>确认出战</strong>
            <ChevronRight />
          </button>
        </section>
      </div>
    </PageBox>
  )
}
export function Result({ data }: { data: Receipt }) {
  const { p, go, prep } = useGame(),
    { r, first, reward, loot, levels } = data,
    win = r.result === 'win',
    m = r.mission
  const next = nextStage(p)
  const follow = () => {
    if (m.mode === 'rift') go('rift')
    else if (m.mode === 'abyss' || m.mode === 'endless') go('trials')
    else if (m.mode === 'event') go('events')
    else prep(win ? next : m)
  }
  return (
    <PageBox title="战斗结算" sub="REPORT" cls="result">
      <div className="report panel">
        <strong className="eyebrow">
          {win ? 'MISSION COMPLETE' : 'AFTER ACTION'}　/　{label(m)}
        </strong>
        <h1>{win ? '防守成功' : r.result === 'retreat' ? '战术撤离' : '防线失守'}</h1>
        {(first || levels > 0) && (
          <p className="gold">
            {first ? '首次胜利　' : ''}
            {levels ? '指挥官等级 +' + levels : ''}
          </p>
        )}
        <div className="three">
          {[clock(r.t), r.kills, Math.round(r.damage)].map((v, i) => (
            <div key={i}>
              <strong>{v}</strong>
              <small>{['坚守时间', '歼敌数量', '累计伤害'][i]}</small>
            </div>
          ))}
        </div>
        <Price r={reward} />
        <p>{loot.join('　 /　 ')}</p>
        <div className="learned">
          {r.learn.map(
            (n, id) =>
              !!n && (
                <span key={id}>
                  <SkillArt id={id} />
                  <small>{r.evo.includes(id) ? '进化' : 'Lv.' + n}</small>
                </span>
              ),
          )}
        </div>
        {!win && (
          <p>{m.rule === 11 ? '注意收集能源。' : ''}培养干员、提升装备与利用首领弱点可以提高生存率。</p>
        )}
        <div className="row center">
          <button className="secondary" onClick={() => go('home')}>
            返回主城
          </button>
          <button className="secondary" onClick={() => go('bag')}>
            整理装备
          </button>
          <button className="primary" onClick={follow}>
            {['rift', 'abyss', 'endless', 'event'].includes(m.mode)
              ? '继续挑战'
              : win
                ? '下一关'
                : '重新挑战'}
            <ChevronRight />
          </button>
        </div>
        {win && (
          <button
            className="link"
            onClick={() =>
              go('tasks', m.mode === 'event' ? 5 : m.mode === 'campaign' || m.mode === 'boss' ? 1 : 9)
            }
          >
            <ChevronDown />
            查看任务奖励
          </button>
        )}
      </div>
    </PageBox>
  )
}
