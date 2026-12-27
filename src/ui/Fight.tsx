import { useEffect, useRef, useState } from 'react'
import {
  Pause,
  Lock,
  LockOpen,
  RefreshCw,
  Play,
  Plus,
  Crosshair,
  RadioTower,
  ChevronsRight,
  Timer,
  Shield,
  SkipForward,
  ArrowLeft,
  HeartPulse,
} from 'lucide-react'
import { balance as B } from '../content/balance'
import { heroes, bosses } from '../content/units'
import { skills, grades, colors, gradeColors, schools } from '../content/skills'
import { rules, label } from '../content/world'
import type { Arena } from '../battle/model'
import { step } from '../battle/engine'
import { focus } from '../battle/ai'
import { action } from '../battle/abilities'
import { draft, upgrade, branch, event } from '../battle/draft'
import { Bar, useGame, clock } from './context'
import { SkillArt } from '../art/Icons'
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
          render()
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
          <button className="square" aria-label="暂停" onClick={() => stop(true)}>
            <Pause />
          </button>
          <span>
            第 {a.wave} / {Number.isFinite(a.m.waves) ? a.m.waves : '∞'} 波
          </span>
          <span>
            <Timer />
            {clock(Math.floor(a.t))}
          </span>
          <b>击杀 {a.kills}</b>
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
            {speed}×
          </button>
        </div>
        <div className="xp">
          <strong>Lv.{a.level}</strong>
          <Bar value={a.xp} max={B.draftXp(a.level)} />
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
            <div className="bossBar">
              <strong>
                {bosses[boss.id - 20].name} · {bosses[boss.id - 20].stages[boss.phase - 1]}
              </strong>
              <Bar value={boss.hp} max={boss.max} />
            </div>
          )}
          {a.noticeTime > 0 && <div className="broadcast">{a.notice}</div>}
          <div className="objective">
            {a.danger
              ? '移出红区 · ' + Math.max(0, a.danger.y - a.t).toFixed(1) + 's'
              : rule === 11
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
          <Shield />
          <Bar value={a.hp} max={a.max} />
          <strong>
            {Math.ceil(a.hp)} / {a.max}
          </strong>
        </div>
        <div className="battleButtons">
          <button disabled={a.device > 0 || a.b.device < 0} onClick={() => fire('device')}>
            <RadioTower />
            {a.device > 0 ? Math.ceil(a.device) + 's' : '装置'}
          </button>
          <button
            className="ultimate"
            disabled={a.active > 0 || a.jam > 0}
            onClick={() => fire('active')}
          >
            <Crosshair />
            {a.jam > 0 ? '干扰中' : a.active > 0 ? Math.ceil(a.active) + 's' : hero.active}
          </button>
          <button disabled={!a.med} onClick={() => fire('med')}>
            <Plus />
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
          <section className={'battleModal ' + (a.choice === 'draft' && !pause ? 'wide' : '')}>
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
                <div className="learned">
                  {a.skills.map(
                    (n, i) =>
                      !!n && (
                        <span key={i}>
                          <SkillArt id={i} />
                          <small>
                            {skills[i].name} {n}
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
                <small className="eyebrow">LEVEL UP　/　LV.{a.level}</small>
                <h2>选择异能</h2>
                <div className="draft">
                  {a.options.map((id) => {
                    const s = skills[id],
                      lv = a.skills[id]
                    return (
                      <div
                        key={id}
                        style={{ '--tone': colors[s.school] } as React.CSSProperties}
                        className={'pick ' + (a.lock === id ? 'locked' : '')}
                      >
                        <button
                          className="lock"
                          aria-label="锁定选项"
                          onClick={() => {
                            a.lock = a.lock === id ? -1 : id
                            save()
                            draw()
                          }}
                        >
                          {a.lock === id ? <Lock /> : <LockOpen />}
                        </button>
                        <button className="pickBody" onClick={() => skip(id)}>
                          <SkillArt id={id} />
                          <b>
                            {s.name}　<em>{lv ? 'Lv.' + lv + ' → ' + (lv + 1) : '新'}</em>
                          </b>
                          <small style={{ color: gradeColors[s.grade] }}>
                            {grades[s.grade]} · {schools[s.school]} / {s.type}
                          </small>
                          <p>
                            {s.desc}
                            {lv ? '，增强至 ' + Math.round(s.curve[lv] * 100) + '%' : ''}
                          </p>
                          <small>
                            {lv >= 2 || (lv === 1 && a.skills[s.partner])
                              ? '进化 · '
                              : skills[s.partner].name + ' / Lv.3　'}
                            {s.evolution}
                          </small>
                        </button>
                      </div>
                    )
                  })}
                </div>
                <div className="row center">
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
                  <HeartPulse /> 防护包 · 获得护盾和急救
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
