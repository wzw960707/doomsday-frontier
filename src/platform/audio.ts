import type { Profile } from '../meta/profile'
type Theme = 'home' | 'battle' | 'boss'
const scores = {
  home: {
    tempo: 86,
    bass: [38, 34, 41, 36],
    notes: [69, 72, 76, 74, 0, 69, 65, 69, 67, 0, 64, 65, 69, 72, 0, 67],
  },
  battle: {
    tempo: 134,
    bass: [40, 36, 43, 38],
    notes: [64, 0, 71, 67, 76, 0, 74, 71, 67, 74, 0, 71, 78, 76, 74, 71],
  },
  boss: {
    tempo: 159,
    bass: [35, 36, 35, 32],
    notes: [59, 71, 66, 59, 72, 67, 60, 0, 71, 62, 66, 59, 68, 63, 60, 56],
  },
}
const hz = (key: number) => 440 * 2 ** ((key - 69) / 12)
export class SoundSystem {
  ctx?: AudioContext
  master?: GainNode
  noise?: AudioBuffer
  theme: Theme = 'home'
  step = 0
  timer = 0
  last = 0
  settings?: Profile['settings']
  muted = false
  configure(s: Profile['settings']) {
    this.settings = s
    if (this.master) this.master.gain.value = this.muted ? 0 : s.volume
  }
  wake() {
    try {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
        return
      }
      const c = (this.ctx = new AudioContext())
      this.master = c.createGain()
      this.master.connect(c.destination)
      this.master.gain.value = this.settings?.volume ?? 0.45
      const buffer = (this.noise = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate)),
        data = buffer.getChannelData(0)
      for (let j = 0; j < data.length; j++) data[j] = (Math.random() - 0.5) * 2
      window.setInterval(() => this.music(), 55)
    } catch {
      this.ctx = undefined
    }
  }
  pause(v: boolean) {
    this.muted = v
    if (this.master) this.master.gain.value = v ? 0 : (this.settings?.volume ?? 0.45)
  }
  change(v: Theme) {
    if (v !== this.theme) {
      this.theme = v
      this.step = this.timer = 0
    }
  }
  tone(
    freq: number,
    len: number,
    volume: number,
    type: OscillatorType | 'noise',
    end = freq,
    delay = 0,
  ) {
    const c = this.ctx
    if (!c || !this.master || this.muted) return
    const t = c.currentTime + delay,
      g = c.createGain()
    g.connect(this.master)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(volume, t + 0.009)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    if (type === 'noise') {
      const n = c.createBufferSource()
      n.buffer = this.noise!
      const f = c.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = freq
      n.connect(f).connect(g)
      n.start(t)
      n.stop(t + len)
      n.onended = () => {
        g.disconnect()
        f.disconnect()
        n.disconnect()
      }
    } else {
      const o = c.createOscillator()
      o.type = type
      o.frequency.setValueAtTime(freq, t)
      o.frequency.exponentialRampToValueAtTime(end, t + len)
      o.connect(g)
      o.start(t)
      o.stop(t + len)
      o.onended = () => {
        g.disconnect()
        o.disconnect()
      }
    }
  }
  music() {
    const c = this.ctx
    if (!this.settings?.music || !c || c.state !== 'running' || this.muted || c.currentTime < this.timer)
      return
    const { tempo, bass, notes } = scores[this.theme],
      i = this.step++,
      n = notes[i % 16],
      root = bass[Math.floor(i / 4) % 4],
      fast = this.theme !== 'home'
    this.timer = Math.max(c.currentTime, this.timer) + 30 / tempo
    if (i % 4 === 0) {
      this.tone(hz(root), fast ? 0.75 : 2, 0.095, 'triangle')
      if (!fast) for (const v of [12, 19, 26]) this.tone(hz(root + v), 2.4, 0.042, 'sine')
    }
    if (n)
      this.tone(hz(n + (i % 32 > 22 ? 12 : 0)), fast ? 0.31 : 1.2, 0.045, fast ? 'triangle' : 'sine')
    if (fast) {
      this.tone(i % 4 === 2 ? 4100 : 7300, i % 4 === 2 ? 0.16 : 0.042, 0.035, 'noise')
      if (i % 2 === 0) this.tone(124, 0.21, 0.15, 'sine', 36)
    }
  }
  play(id: number) {
    const c = this.ctx
    if (!c || !this.settings?.sfx || this.muted) return
    if (id < 10 && c.currentTime - this.last < 0.057) return
    if (id < 10) this.last = c.currentTime
    if (id === 7) {
      this.tone(2200, 0.076, 0.15, 'noise')
      this.tone(167, 0.12, 0.15, 'triangle', 41)
    } else if (id === 8 || id === 15) {
      this.tone(770, 0.46, 0.35, 'noise')
      this.tone(112, 0.39, 0.31, 'sine', 25)
    } else if (id < 6) {
      this.tone(
        [160, 1170, 1450, 560, 100, 320][id],
        0.3,
        0.087,
        'triangle',
        [54, 175, 2200, 177, 480, 77][id],
      )
      this.tone(1100 + id * 660, 0.16, 0.077, 'noise')
    } else if (id === 13) this.tone(950, 0.1, 0.12, 'sine', 550)
    else if (id === 14) {
      this.tone(147, 0.7, 0.1, 'triangle', 74)
      this.tone(110, 1.2, 0.15, 'sine', 55, 0.22)
    } else
      ([9, 12].includes(id) ? [55, 62, 70, 74] : id === 11 ? [81, 86] : [65, 72, 77]).forEach((n, i) =>
        this.tone(hz(n), 0.38, 0.115, 'sine', hz(n), i * 0.09),
      )
  }
}
export const audio = new SoundSystem()
