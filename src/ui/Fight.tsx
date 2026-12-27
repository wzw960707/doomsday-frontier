import { useEffect, useRef, useState } from 'react'
import {
  Pause,
  Lock,
  LockOpen,
  RefreshCw,
  Play,
  Crosshair,
  ChevronsRight,
  Timer,
  Shield,
  SkipForward,
  ArrowLeft,
} from 'lucide-react'
import { balance as B } from '../content/balance'
import { heroes, bosses } from '../content/units'
import { skills, grades, colors, gradeColors, schools } from '../content/skills'
import { rules, label } from '../content/world'
import type { Arena } from '../battle/model'
import { step } from '../battle/engine'
import { focus } from '../battle/ai'
import { action } from '../battle/abilities'
import { draft, upgrade, branch, event, evolutionPreview } from '../battle/draft'
import { Bar, useGame, clock } from './context'
import { SkillArt, GearArt, Art } from '../art/Icons'
import { renderer } from '../art/field'
import { track } from '../meta/profile'
import { audio } from '../platform/audio'
import { voice } from '../platform/services'
import { portrait } from '../art/operator'
export function Fight({
  a,
  resumed,
  finish,
  save,
}: {
  a: Arena
  resumed: boolean
  finish: () => void
  save: () => void
}) {
  const { p, change, toast } = useGame(),
    canvas = useRef<HTMLCanvasElement>(null),
    [pause, paused] = useState(resumed),
    [confirm, setConfirm] = useState(false),
    halt = useRef(resumed),
    [speed, setSpeed] = useState(p.settings.fast),
    rate = useRef(speed)
  const [, force] = useState(0),
    draw = () => force((n) => n + 1),
    hero = heroes[a.b.hero],
    low = p.settings.low
  const stop = (v: boolean) => {
    if (a.ended) return
    halt.current = v
    paused(v)
    setConfirm(false)
    if (v) save()
    audio.pause(v)
  }
  const skip = (n: number) => {
    if (halt.current || a.ended) return
    if (a.choice === 'draft') {
      upgrade(a, n)
      change((q) => {
        track(q, 'skill_pick', String(n))
      })
    } else if (a.choice === 'event') event(a, n)
    else if (a.choice === 'branch') branch(a, n)
    save()
    draw()
  }
  const fire = (key: 'active' | 'device' | 'med') => {
    if (halt.current || a.choice) return
    if (key === 'active' && a.active <= 0 && a.jam <= 0 && a.mobs.length) voice(hero.voice, 'ultimate')
    if (key === 'med' && a.hp >= a.max) {
      toast('防线耐久已满')
      return
    }
    if (key !== 'med' && !a.mobs.length) {
      toast('等待敌人进入战场')
      return
    }
    action(a, key)
    draw()
  }
  useEffect(() => {
    const field = canvas.current!,
      render = renderer(field, a, low),
      keys = new Set<string>()
    let anim = 0,
      last = performance.now(),
      lastUi = 0,
      lastSave = 0,
      acc = 0,
      lastRender = 0
    const keydown = (e: KeyboardEvent) => {
      if (e.repeat) return
      keys.add(e.code)
      if (e.code === 'Escape') stop(!halt.current)
      if (e.code === 'Space') {
        e.preventDefault()
        fire('active')
      }
      if (e.code === 'KeyQ') fire('device')
      if (e.code === 'KeyE') fire('med')
    }
    const keyup = (e: KeyboardEvent) => keys.delete(e.code)
    const hide = () => {
      if (document.hidden) {
        keys.clear()
        stop(true)
      }
    }
    const exit = () => save()
    const loop = (t: number) => {
      // A new draft may open one tick after another draft was dismissed between frames.
      // Detect the transition within this frame, even when both dialogs have the same kind.
      const waiting = !!a.choice
      const elapsed = Math.max(0, Math.min(0.16, (t - last) / 1000))
      last = t
      if (!halt.current && !a.choice) {
        acc += elapsed * rate.current
        while (acc >= B.step && !a.choice && !a.ended) {
          if (keys.has('ArrowLeft') || keys.has('KeyA')) a.aim -= 11
          if (keys.has('ArrowRight') || keys.has('KeyD')) a.aim += 11
          a.aim = Math.max(0, Math.min(600, a.aim))
          step(a)
          acc -= B.step
        }
      }
      if (a.ended) {
        if (!halt.current) {
          halt.current = true
          draw()
          finish()
        }
        return
      }
      if ((!halt.current && !waiting) || !lastRender) {
        if (!low || !lastRender || a.choice || t - lastRender >= 32) {
          render(Math.min(acc, B.step))
          lastRender = t
        }
        if (t - lastUi > 95 || a.choice) {
          draw()
          lastUi = t
        }
        audio.change(a.bossLeft ? 'boss' : 'battle')
        for (const id of a.sounds) audio.play(id)
        a.sounds.length = 0
      }
      if (!halt.current && !waiting && (t - lastSave >= 4000 || a.choice)) {
        save()
        lastSave = t
      }
      anim = requestAnimationFrame(loop)
    }
    voice(hero.voice, 'deploy')
    audio.pause(resumed)
    anim = requestAnimationFrame(loop)
    window.addEventListener('keydown', keydown)
    window.addEventListener('keyup', keyup)
    window.addEventListener('pagehide', exit)
    document.addEventListener('visibilitychange', hide)
    return () => {
      cancelAnimationFrame(anim)
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('keyup', keyup)
      window.removeEventListener('pagehide', exit)
      document.removeEventListener('visibilitychange', hide)
      audio.pause(false)
      audio.change('home')
    }
  }, [a])
  const boss = a.mobs.find((x) => x.id >= 20),
    rule = a.m.rule
  const spread = (id: number) =>
    id === 15
      ? '冰甲 · 护盾量 +32%'
      : id === 29
        ? '放逐 · 斩杀线提高到 50%'
        : [5, 17, 18, 19, 27].includes(id)
          ? '延时 · 持续 +18%'
          : '扩散 · 范围 +32%' + (skills[id].duration ? ' · 持续 +18%' : '')
  const press = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    if (!halt.current)
      focus(a, ((e.clientX - box.left) * 600) / box.width, ((e.clientY - box.top) * 800) / box.height)
  }
  return (
    <div className="fight">
      <div className="battleLeft panel">
        <small>FRONTIER　/　2097</small>
        <h2>{label(a.m)}</h2>
        <p>{rules[rule]}</p>
        <div className="row">
          <img className="mini" src={portrait(a.b.hero, true)} />
          <b>
            {hero.name}
            <p>{hero.role}</p>
          </b>
        </div>
        <p>点击异兽集火，拖动调整站位</p>
        <small>
          A / D 移动　·　空格释放专属技能
          <br />Q 装置　·　E 急救　·　Esc 暂停
        </small>
      </div>
      <div className="arenaWrap">
        <div className="battleStat">
          <button className="square telemetryPause" aria-label="暂停" onClick={() => stop(true)}>
            <Pause />
          </button>
          <div className="battleTelemetry">
            <span className="waveReadout">
              <em>WAVE</em>
              <b>
                第 {a.wave} / {Number.isFinite(a.m.waves) ? a.m.waves : '∞'} 波
              </b>
            </span>
            <span className="timeReadout">
              <Timer />
              <b>{clock(Math.floor(a.t))}</b>
            </span>
            <span className="killReadout">
              <em>击杀</em>
              <b>{a.kills}</b>
            </span>
          </div>
          <button
            className="speed"
            onClick={() => {
              rate.current = rate.current === 1 ? 2 : 1
              setSpeed(rate.current)
              change((q) => {
                q.settings.fast = rate.current
              })
            }}
          >
            <em>{speed}×</em>
            <small>速率</small>
          </button>
        </div>
        <div className="xp telemetryXp">
          <strong>
            <em>LV</em> {a.level}
          </strong>
          <span className="xpTrack">
            <Bar value={a.xp} max={B.draftXp(a.level)} />
            <i className="xpGlow" />
          </span>
          <small>
            {Math.floor(a.xp)}/{B.draftXp(a.level)} XP
          </small>
        </div>
        <div className="arena">
          <canvas
            ref={canvas}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              press(e)
            }}
            onPointerMove={(e) => {
              if (e.buttons) press(e)
            }}
          />
          {boss && (
            <div className="bossBar" role="status" aria-label="首领战术血条">
              <div className="bossBarTop">
                <span className="bossBadge" aria-hidden="true">
                  ☠
                </span>
                <span className="bossIdentity">
                  <strong>{bosses[boss.id - 20].name}</strong>
                  <small>{bosses[boss.id - 20].stages[boss.phase - 1]}</small>
                </span>
                <span className="bossReadout">
                  <b>{Math.max(0, Math.ceil((boss.hp / boss.max) * 100))}%</b>
                  <em>PHASE {boss.phase}/3</em>
                </span>
              </div>
              <div className="bossMeter">
                <i style={{ width: Math.max(0, Math.min(100, (boss.hp / boss.max) * 100)) + '%' }} />
                <span className="bossSegments" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
          )}
          {a.noticeTime > 0 && (
            <div className={'broadcast ' + (a.notice.startsWith('警告') ? 'warning' : '')} role="alert">
              <span className="broadcastMarker">◆</span>
              {a.notice}
            </div>
          )}
          <div className="objective">
            {rule === 11
              ? '能源 ' + a.relics + '/6'
              : rule === 1 || rule === 2
                ? '保护目标 ' + a.core + '%'
                : a.jam > 0
                  ? '信号干扰'
                  : a.shield > 0
                    ? '护盾 ' + Math.ceil(a.shield)
                    : ''}
          </div>
        </div>
        <div className="life">
          <span className="lifeLabel">
            <Shield />
            <em>防线</em>
          </span>
          <span className="armorMeter">
            <i
              className="healthFill"
              style={{ width: Math.max(0, Math.min(100, (a.hp / a.max) * 100)) + '%' }}
            />
            <i
              className="shieldFill"
              style={{
                left: Math.max(0, Math.min(100, (a.hp / a.max) * 100)) + '%',
                width: Math.max(0, Math.min(100 - (a.hp / a.max) * 100, (a.shield / a.max) * 100)) + '%',
              }}
            />
            <span className="armorTicks" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          </span>
          <strong className="armorReadout">
            {Math.ceil(a.hp)} <small>+</small> {Math.ceil(a.shield)}
          </strong>
        </div>
        <div className="battleButtons">
          <button
            className="actionButton deviceAction"
            disabled={a.device > 0 || a.b.device < 0}
            onClick={() => fire('device')}
            style={
              {
                '--cooldown': Math.max(0, Math.min(100, (a.device / 26) * 100)) + '%',
              } as React.CSSProperties
            }
          >
            <span className="actionCorner">Q</span>
            {a.b.device >= 0 && (
              <GearArt
                id={a.b.device * 6 + 5}
                quality={p.gear.find((g) => g.uid === p.wear[5])?.quality}
              />
            )}
            {a.device > 0 ? Math.ceil(a.device) + 's' : '装置'}
          </button>
          <button
            className="actionButton ultimate"
            disabled={a.active > 0 || a.jam > 0}
            onClick={() => fire('active')}
          >
            <span className="ultimateFrame">
              <img className="actionPortrait" src={portrait(a.b.hero, true)} alt="" />
              <span className="chargeSweep" />
            </span>
            <span className="ultimateLabel">
              <em>专属技能</em>
              <strong>
                {a.jam > 0 ? '干扰中' : a.active > 0 ? Math.ceil(a.active) + 's' : hero.active}
              </strong>
            </span>
            <span className="actionCorner">SPACE</span>
          </button>
          <button className="actionButton medAction" disabled={!a.med} onClick={() => fire('med')}>
            <span className="actionCorner">E</span>
            <Art kind="med" />
            急救 ×{a.med}
          </button>
        </div>
      </div>
      <div className="battleRight panel">
        <h3>异能构筑</h3>
        <div className="learned">
          {a.skills.map((v, i) =>
            v ? (
              <div key={i}>
                <SkillArt id={i} />
                <small>
                  {a.evo.includes(i) ? '进化' : v + '级'} {a.cd[i] > 0 ? Math.ceil(a.cd[i]) + 's' : ''}
                </small>
              </div>
            ) : null,
          )}
        </div>
        <small>
          {a.level === 1 ? '击杀异兽积累经验，升级时选择异能。' : '优先组合已获异能，触发进化。'}
        </small>
      </div>
      {(pause || a.ended || a.choice) && (
        <div className="veil">
          {!pause && !a.ended && (
            <button className="square overlayPause" aria-label="暂停选卡" onClick={() => stop(true)}>
              <Pause />
            </button>
          )}
          <section
            role="dialog"
            aria-modal="true"
            className={'battleModal ' + (a.choice === 'draft' && !pause ? 'wide' : '')}
          >
            {a.ended ? (
              <>
                <h2>结算尚未保存</h2>
                <button className="primary" onClick={finish}>
                  重新保存
                </button>
              </>
            ) : pause ? (
              <>
                <h2>{confirm ? '确认撤离？' : resumed && a.count ? '继续防守' : '战斗暂停'}</h2>
                <p>
                  {confirm
                    ? a.m.mode === 'endless'
                      ? '已完成的波次正常结算。'
                      : '本次战果将不计入奖励，裂隙探索会消耗一次机会。'
                    : label(a.m) + '　·　' + rules[rule]}
                </p>
                <div className="loadoutTitle">
                  <b>已选异能</b>
                  <em>{a.skills.filter(Boolean).length} / 36</em>
                </div>
                <div className="learned pausedSkills">
                  {!a.skills.some(Boolean) && <small>升级后可选择异能</small>}
                  {a.skills.map(
                    (n, i) =>
                      !!n && (
                        <span
                          key={i}
                          style={{ '--tone': colors[skills[i].school] } as React.CSSProperties}
                        >
                          <SkillArt id={i} />
                          <b>{skills[i].name}</b>
                          <small>
                            {a.evo.includes(i) ? '已进化 · ' : ''}Lv.{n}
                          </small>
                        </span>
                      ),
                  )}
                </div>
                <button className="primary" onClick={() => (confirm ? setConfirm(false) : stop(false))}>
                  <Play />
                  {confirm ? '取消' : '继续战斗'}
                </button>
                <button
                  className="secondary"
                  onClick={() => {
                    if (confirm) {
                      a.ended = 'retreat'
                      finish()
                    } else setConfirm(true)
                  }}
                >
                  <ArrowLeft />
                  {confirm ? '确认撤离' : '撤离战场'}
                </button>
              </>
            ) : a.choice === 'draft' ? (
              <>
                <header className="tacticalHead">
                  <div className="rankChip">
                    <em>LV</em>
                    <strong>{a.level}</strong>
                  </div>
                  <div>
                    <em>LEVEL UP</em>
                    <h2>选择异能</h2>
                  </div>
                  <div className="pickCount">
                    <em>01 / 0{a.options.length}</em>
                    <span>选择一项</span>
                  </div>
                </header>
                <div className="draft" style={{ '--columns': a.options.length } as React.CSSProperties}>
                  {a.options.map((id) => {
                    const s = skills[id],
                      lv = a.skills[id],
                      changes = evolutionPreview(a, id),
                      ready = changes.length > 0,
                      partner = skills[s.partner],
                      linked = a.skills[partner.id] > 0,
                      evolved = a.evo.includes(id),
                      linkedWith = skills.filter(
                        (other) =>
                          other.partner === id && a.skills[other.id] && !a.evo.includes(other.id),
                      )
                    return (
                      <div
                        key={id}
                        style={
                          {
                            '--tone': colors[s.school],
                            '--grade': gradeColors[s.grade],
                          } as React.CSSProperties
                        }
                        className={
                          'pick ' + (ready ? 'evolving ' : '') + (a.lock === id ? 'locked' : '')
                        }
                      >
                        <button
                          className="lock"
                          aria-label="锁定选项"
                          aria-pressed={a.lock === id}
                          onClick={() => {
                            a.lock = a.lock === id ? -1 : id
                            save()
                            draw()
                          }}
                        >
                          {a.lock === id ? <Lock /> : <LockOpen />}
                        </button>
                        <button className="pickBody" onClick={() => skip(id)}>
                          <span className={'pickFlag ' + (ready ? 'ready' : lv ? 'upgrade' : '')}>
                            {ready ? '可进化' : lv ? '升级' : '新'}
                          </span>
                          <span className="pedestal">
                            <SkillArt id={id} />
                          </span>
                          <b className="pickName">
                            {s.name} <em>{lv ? 'Lv.' + lv + ' → ' + (lv + 1) : 'Lv.1'}</em>
                          </b>
                          <span className="affinity">
                            <strong>{schools[s.school]}</strong>
                            <b>{grades[s.grade]}</b> · {s.type}
                          </span>
                          <span className="pickDesc">
                            {s.desc}
                            {lv ? '，增强至 ' + Math.round(s.curve[lv] * 100) + '%' : ''}
                          </span>
                          <span
                            className={
                              'evoStrip ' +
                              (ready || linked || linkedWith.length || evolved ? 'linked' : '')
                            }
                          >
                            {ready ? (
                              changes.map((next) => (
                                <span key={next.id}>
                                  <strong>
                                    {next.id === id
                                      ? linked
                                        ? partner.name + ' 联动'
                                        : '本次进化'
                                      : next.name + ' 联动'}
                                  </strong>
                                  <b>{next.evolution.split(' · ')[0]}</b>
                                </span>
                              ))
                            ) : (
                              <span>
                                <strong>
                                  {evolved
                                    ? '已进化'
                                    : linkedWith.length
                                      ? linkedWith[0].name + ' 联动'
                                      : linked
                                        ? partner.name + ' 已就绪'
                                        : partner.name + ' / 自身 Lv.3'}
                                </strong>
                                <b>
                                  {
                                    (!evolved && linkedWith.length ? linkedWith[0] : s).evolution.split(
                                      ' · ',
                                    )[0]
                                  }
                                </b>
                              </span>
                            )}
                          </span>
                        </button>
                      </div>
                    )
                  })}
                </div>
                <div className="row center draftActions">
                  <button
                    className="secondary"
                    disabled={!a.roll}
                    onClick={() => {
                      draft(a, true)
                      save()
                      draw()
                    }}
                  >
                    <RefreshCw />
                    刷新 ×{a.roll}
                  </button>
                  <button className="link" onClick={() => skip(-1)}>
                    <SkipForward /> 放弃并修复 10%
                  </button>
                </div>
              </>
            ) : a.choice === 'branch' ? (
              <>
                <SkillArt id={a.options[0]} />
                <h2>{skills[a.options[0]].name} · 选择分支</h2>
                <p>本次构筑永久生效</p>
                <button className="primary" onClick={() => skip(1)}>
                  <Crosshair /> {spread(a.options[0])}
                </button>
                <button className="secondary" onClick={() => skip(2)}>
                  <ChevronsRight /> 速攻　冷却缩短 24%
                </button>
              </>
            ) : (
              <>
                <h2>战场事件 · 源能空投</h2>
                <button className="primary" onClick={() => skip(0)}>
                  催化剂 · 所有 2 级异能立即进化
                </button>
                <button className="secondary" onClick={() => skip(1)}>
                  {schools[a.special]}共鸣 · 增加出现率和施放速度，刷新 +3
                </button>
                <button className="secondary" onClick={() => skip(2)}>
                  <Art kind="med" /> 防护包 · 获得护盾和急救
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
