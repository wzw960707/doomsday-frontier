import { useState } from 'react'
import {
  Award,
  ChevronRight,
  Check,
  Lock,
  Gift,
  RefreshCw,
  BookOpen,
  Target,
  CalendarCheck,
  ClipboardCheck,
} from 'lucide-react'
import { PageBox, Price, Bar, Tabs, useGame, type Page, clock, Jump } from './context'
import { tasks, claim, groups } from '../meta/operations'
import { power, verify } from '../meta/profile'
import { portrait } from '../art/operator'
import { Art, SkillArt, GearArt } from '../art/Icons'
import { Beast } from '../art/Beast'
import { skills, paths, schools, grades, colors, gradeColors } from '../content/skills'
import { sets } from '../content/gear'
import { units, heroes, bosses } from '../content/units'
import { worlds, label } from '../content/world'
import { balance as B } from '../content/balance'
import { Fullscreen, Guide } from './Home'
export function Tasks() {
  const { p, route, change, go, remember } = useGame(),
    mail = route.page === 'mail',
    tab = mail ? 8 : (route.index ?? 2)
  const list = tasks(p).filter((t) => t.group === tab),
    state = (key: string, n: number, goal: number) => (p.claims.includes(key) ? 2 : n >= goal ? 0 : 1)
  list.sort((a, b) => state(a.key, a.current, a.goal) - state(b.key, b.current, b.goal))
  const ready = list.filter((t) => !state(t.key, t.current, t.goal)).length
  return (
    <PageBox title={mail ? '指挥官邮件' : '任务中心'} sub={mail ? 'INBOX' : 'MISSIONS'}>
      {!mail && (
        <Tabs
          items={groups.filter((_, i) => i !== 8)}
          index={tab === 9 ? 8 : tab}
          select={(i) => remember(i === 8 ? 9 : i)}
        />
      )}
      <div className="row between">
        <h2>
          {groups[tab]}　
          <small>
            {list.filter((t) => p.claims.includes(t.key)).length} / {list.length}
          </small>
        </h2>
        <button className="primary" disabled={!ready} onClick={() => change((q) => claim(q, tab), 12)}>
          <Gift /> 一键领取 {ready || ''}
        </button>
      </div>
      {list.map((t) => {
        const st = state(t.key, t.current, t.goal),
          Icon = mail ? Gift : tab === 7 ? Award : tab === 2 ? CalendarCheck : ClipboardCheck
        return (
          <section className={'panel task ' + (st === 2 ? 'done' : '')} key={t.key}>
            <Icon />
            <div className="grow">
              <h3>{t.title}</h3>
              {!mail && (
                <div className="row">
                  <Bar value={t.current} max={t.goal} />
                  <small>
                    {Math.min(t.current, t.goal)}/{t.goal}
                  </small>
                </div>
              )}
              <Price r={t.gain} />
            </div>
            {tab === 2 && t.key.endsWith('bounty') && !p.bounty && st === 1 && (
              <button
                className="square"
                title="每日免费刷新一次"
                onClick={() =>
                  change((q) => {
                    verify(!q.bounty, '今日已刷新')
                    q.bounty++
                    return '悬赏已刷新'
                  })
                }
              >
                <RefreshCw />
              </button>
            )}
            <button
              className={st === 0 ? 'primary' : 'secondary'}
              disabled={st === 2}
              onClick={() => (st === 0 ? change((q) => claim(q, tab, t.key), 12) : go(t.link as Page))}
            >
              {st === 2 ? (
                <>
                  <Check />
                  已领
                </>
              ) : st === 1 ? (
                '前往'
              ) : (
                '领取'
              )}
            </button>
          </section>
        )
      })}
      <p className="muted">每日及活动任务在每日零点刷新，周常任务每周一零点刷新（UTC+8）。</p>
    </PageBox>
  )
}
export function Codex() {
  const { p, route, go } = useGame(),
    [tab, set] = useState(route.index ?? 0)
  const count = (id: number) => p.totals['unit' + id] || 0
  return (
    <PageBox cls="tactical archive" title="边境图鉴" sub="ARCHIVE">
      <Tabs
        items={['异能', '异兽', '首领', '装备', '干员', '区域', '收藏品', '流派']}
        index={tab}
        select={set}
      />
      <div className="row between">
        <strong>
          收录进度　
          {
            [
              skills.filter((s) => p.totals['skill' + s.id]).length + '/36',
              units.slice(0, 20).filter((u) => count(u.id)).length + '/20',
              bosses.filter((b) => count(b.id + 20)).length + '/8',
              p.book.length + '/60',
              p.levels.filter(Boolean).length + '/10',
              worlds.filter((w) => p.totals['world' + w.id]).length + '/8',
              bosses.filter((b) => count(b.id + 20)).length + '/8',
              '10 种战术',
            ][tab]
          }
        </strong>
        <button className="link" onClick={() => go('tasks', 7)}>
          成就奖励 <ChevronRight />
        </button>
      </div>
      <div className="cards codex">
        {tab === 0 &&
          skills.map((s) => (
            <article
              key={s.id}
              className="panel skillEntry"
              style={
                { '--tone': colors[s.school], '--grade': gradeColors[s.grade] } as React.CSSProperties
              }
            >
              <div className="row">
                <SkillArt id={s.id} />
                <div>
                  <h3>
                    {s.name} <small className="schoolTag">{schools[s.school]}</small>
                  </h3>
                  <div className="entryStats">
                    <b>{grades[s.grade]}</b>　{s.type}　<em>{s.cd}s</em>
                  </div>
                </div>
              </div>
              <p>{s.desc}</p>
              <small>
                使用 {p.totals['skill' + s.id] || 0} 次　
                {typeof s.requires === 'number' ? '前置 ' + skills[s.requires].name : ''}
              </small>
              <div className="entryEvo">
                <SkillArt id={s.partner} />
                <div>
                  <small>Lv.2 + {skills[s.partner].name} 或自身 Lv.3</small>
                  <p>
                    <b>{s.evolution.split(' · ')[0]}</b> · {s.evolution.split(' · ')[1]}
                  </p>
                </div>
              </div>
            </article>
          ))}
        {(tab === 1 || tab === 2) &&
          units
            .filter((u) => (tab === 1 ? u.id < 20 : u.id >= 20))
            .map((u) => (
              <div
                key={u.id}
                className="panel bestiary"
                style={
                  {
                    '--tone': u.id >= 20 ? bosses[u.id - 20].color : u.id >= 10 ? '#ffb654' : '#62dcf7',
                  } as React.CSSProperties
                }
              >
                <div className="row">
                  <Beast id={u.id} />
                  <div>
                    <h3>
                      {u.name}　<small>{u.id >= 20 ? '首领' : u.id >= 10 ? '精英' : '普通'}</small>
                    </h3>
                    <small>
                      歼灭 {count(u.id)}　·　弱点 {schools[u.weak]}
                    </small>
                  </div>
                </div>
                <p>{u.desc}</p>
                {u.id >= 20 && <small>掉落 {bosses[u.id - 20].drop}　·　第三阶段狂暴</small>}
              </div>
            ))}
        {tab === 3 &&
          sets.map((s) => (
            <div
              className="panel"
              key={s.id}
              style={{ '--tone': colors[s.school] } as React.CSSProperties}
            >
              <h3>
                {s.name}　{p.book.filter((id) => Math.floor(id / 6) === s.id).length}/6
              </h3>
              <p>{s.bonus}</p>
              <div className="gearRow">
                {s.pieces.map((_, i) => (
                  <span key={i} className={p.book.includes(s.id * 6 + i) ? '' : 'unknown'}>
                    <GearArt id={s.id * 6 + i} quality={2} />
                  </span>
                ))}
              </div>
            </div>
          ))}
        {tab === 4 &&
          heroes.map((h) => (
            <button className="panel row" key={h.id} onClick={() => go('heroes', h.id)}>
              <img className="mini" src={portrait(h.id, true)} />
              <div>
                <h3>{h.name}</h3>
                <p>{h.role}</p>
              </div>
              {p.levels[h.id] ? <ChevronRight /> : <Lock />}
            </button>
          ))}
        {tab === 5 &&
          worlds.map((w) => (
            <button className="panel" key={w.id} onClick={() => go('map', w.id)}>
              <h2 style={{ color: w.color }}>{w.name}</h2>
              <p>{w.story}</p>
              <small>{w.hazard}</small>
            </button>
          ))}
        {tab === 6 &&
          bosses.map((b) => (
            <div className="panel" key={b.id}>
              <div className="row">
                <Art kind="crystal" />
                <div>
                  <h3>{b.drop}</h3>
                  <p>
                    {b.name} · {count(20 + b.id) ? '已收录' : '未收录'}
                  </p>
                </div>
              </div>
              <small>击败首领时同步提取科研数据 ×5</small>
            </div>
          ))}
        {tab === 7 &&
          paths.map((path) => (
            <div
              className="panel"
              key={path.core}
              style={{ '--tone': colors[skills[path.core].school] } as React.CSSProperties}
            >
              <div className="row">
                <SkillArt id={path.core} />
                <SkillArt id={path.aux} />
                <h3>{path.name}</h3>
              </div>
              <p>
                {skills[path.core].name} × {skills[path.aux].name}
              </p>
              <small>{skills[path.core].evolution}</small>
              <p>
                推荐 {sets[path.set].name} · {path.stat} / {path.world}
              </p>
              <small>
                优势 · {path.good}　短板 · {path.bad}
              </small>
            </div>
          ))}
      </div>
    </PageBox>
  )
}
export function History() {
  const { p } = useGame()
  return (
    <PageBox title="战斗记录" sub="BATTLE LOG">
      {p.history.length ? (
        p.history.map((r, j) => (
          <section className="panel" key={j}>
            <div className="row between">
              <h3>{label(r.mission)}</h3>
              <b className={r.result === 'win' ? 'cyan' : 'gold'}>
                {{ win: '胜利', loss: '失败', retreat: '撤离' }[r.result]}
              </b>
            </div>
            <p>
              {clock(r.t)}　{r.wave} 波　击杀 {r.kills}　伤害 {Math.round(r.damage)}　进化 {r.evo.length}{' '}
              次
            </p>
            <div className="learned">{r.learn.map((n, i) => !!n && <SkillArt id={i} key={i} />)}</div>
          </section>
        ))
      ) : (
        <div className="empty">完成一次战斗后将在这里生成战报</div>
      )}
    </PageBox>
  )
}
export function Profile() {
  const { p, change } = useGame(),
    [name, set] = useState(p.name)
  return (
    <PageBox title="指挥官资料" sub="PROFILE">
      <div className="panel profile">
        <img className="mini" src={portrait(p.hero, true)} />
        <div className="grow">
          <h2>
            {p.name}　Lv.{p.level}
          </h2>
          <p>
            UID {p.uid}　战力 {power(p)}
          </p>
          <Bar value={p.xp} max={B.levelXp(p.level)} />
          <small>
            指挥经验 {p.xp} / {B.levelXp(p.level)}
          </small>
        </div>
      </div>
      <div className="row">
        <input aria-label="代号" maxLength={10} value={name} onChange={(e) => set(e.target.value)} />
        <button
          className="secondary"
          onClick={() =>
            change((q) => {
              verify(!!name.trim(), '代号不能为空')
              q.name = name.trim()
              return '已修改代号'
            })
          }
        >
          修改代号
        </button>
      </div>
      <div className="three">
        {[p.totals.kill, p.totals.win, p.claims.filter((s) => s.startsWith('7-')).length].map((n, i) => (
          <div key={i} className="panel">
            <h2>{n || 0}</h2>
            <p>{['总击杀', '胜利场次', '成就勋章'][i]}</p>
          </div>
        ))}
      </div>
      <Guide />
      <Jump title="战斗记录" to="history" />
      <Jump title="本地排行榜" to="rank" />
      <Jump title="游客账户" to="account" />
      <Jump title="设置" to="settings" />
    </PageBox>
  )
}
export function Account() {
  const { p, go } = useGame()
  return (
    <PageBox title="游客登录" sub="FRONTIER ID">
      <div className="panel account stack">
        <img src="/mark.svg" />
        <h1>末日边境 · 异能防线</h1>
        <p>2097 年，源能实验撕开天空。作为第九避难所的指挥官，你将率领小队收复城市，追查裂隙起源。</p>
        <h3>
          {p.name}　UID {p.uid}
        </h3>
        <small>游客存档仅保存在此浏览器，清除网站数据将移除进度。云端账号尚未接入。</small>
        <button className="primary" onClick={() => go('home')}>
          以游客身份进入
        </button>
      </div>
    </PageBox>
  )
}
export function Settings() {
  const { p, change } = useGame()
  return (
    <PageBox title="系统设置" sub="SETTINGS">
      <div className="panel stack">
        {(['music', 'sfx', 'low', 'analytics'] as const).map((k, i) => (
          <button
            key={k}
            className="line"
            onClick={() =>
              change((q) => {
                q.settings[k] = !q.settings[k]
                return '设置已保存'
              })
            }
          >
            {['背景音乐', '游戏音效', '低性能模式', '本地行为统计'][i]}
            <b className={p.settings[k] ? 'switch on' : 'switch'}>{p.settings[k] ? '开启' : '关闭'}</b>
          </button>
        ))}
        <label className="line">
          总音量{' '}
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(p.settings.volume * 100)}
            onChange={(e) =>
              change((q) => {
                q.settings.volume = +e.target.value / 100
              })
            }
          />{' '}
          {Math.round(p.settings.volume * 100)}%
        </label>
        <div className="line">
          全屏模式
          <Fullscreen />
        </div>
        <Jump title="账户与存档" to="account" detail="本地游客" />
        <p>
          <BookOpen /> 战斗时拖动或按 A / D 移动，点击敌人集火。空格释放专属技能，Q 启动装置，E 急救，Esc
          暂停。
        </p>
        <p>
          <Target /> 升级时优先选择同系技能。2 级技能搭配指定伙伴可提前进化，单技能达到 3 级也会进化。
        </p>
        <p className="muted">
          末日边境 · 异能防线　1.0.0　|　本地版　·　不上传行为统计，无在线支付或广告。
        </p>
      </div>
    </PageBox>
  )
}
