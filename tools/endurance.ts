// A real-time, single-speed browser run. No simulated clock or modified engine state.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 4327 } })
const browser = await chromium.launch({
  channel: existsSync('/usr/bin/google-chrome') ? 'chrome' : undefined,
})
mkdirSync('test-results', { recursive: true })
const low = process.argv.includes('low')
const prefix = 'test-results/endurance-' + (low ? 'low' : 'normal')
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const samples: number[] = []
    let last = 0
    const stats = { samples, oscillators: 0, noise: 0, cssAnimations: 0 }
    Object.assign(window, { stats })
    const proto = CanvasRenderingContext2D.prototype
    const draw = proto.drawImage
    proto.drawImage = function (this: CanvasRenderingContext2D, ...args: Parameters<typeof draw>) {
      // Count only the single native-size backdrop blit, never individual sprites.
      if (
        args[0] instanceof HTMLCanvasElement &&
        args[0].width === this.canvas.width &&
        args[0].height === this.canvas.height &&
        this.canvas.closest('.arena')
      ) {
        const now = performance.now()
        if (last && !document.querySelector('.veil')) samples.push(now - last)
        last = now
      }
      return draw.apply(this, args)
    } as typeof draw
    new MutationObserver((records) => {
      if (
        records.some((r) =>
          [...r.addedNodes, ...r.removedNodes].some(
            (n) => n instanceof HTMLElement && n.matches('.veil'),
          ),
        )
      )
        last = 0
    }).observe(document, { subtree: true, childList: true })
    const audio = AudioContext.prototype
    const osc = audio.createOscillator,
      noise = audio.createBufferSource
    audio.createOscillator = function () {
      stats.oscillators++
      return osc.call(this)
    }
    audio.createBufferSource = function () {
      stats.noise++
      return noise.call(this)
    }
  })
  await page.goto(server.resolvedUrls!.local[0])
  await page.locator('.home').waitFor()
  const motion = await page.evaluate(() => document.getAnimations().length)
  assert.ok(motion > 0)
  if (low) {
    await page.getByRole('button', { name: '设置' }).tap()
    await page.getByText('低性能模式', { exact: false }).tap()
    await page.getByRole('button', { name: '返回主城' }).tap()
  }
  await page.locator('.home .deploy').tap()
  await page.locator('.prepInfo .deploy').tap()
  await page.locator('.arena canvas').waitFor()
  const start = Date.now()
  const captured = new Set<string>()
  while (!(await page.locator('.report').count())) {
    if (Date.now() - start > 360000 || errors.length) throw Error(errors.join() || '360 second watchdog')
    const status = await page.evaluate(() => {
      const modal = document.querySelector('.battleModal')
      const el = modal?.querySelector<HTMLButtonElement>('.pickBody,.primary')
      if (el) el.click()
      else if (!modal) document.querySelector<HTMLButtonElement>('.ultimate:not(:disabled)')?.click()
      return (
        !modal &&
        (document.querySelector('.bossBar')
          ? 'boss'
          : document.querySelector('.battleStat span')?.textContent)
      )
    })
    if (status && (status === 'boss' || status.includes('第 5 ')) && !captured.has(status)) {
      captured.add(status)
      await page.screenshot({ path: prefix + '-' + (status === 'boss' ? 'boss' : 'wave5') + '.png' })
    }
    await page.waitForTimeout(100)
  }
  const metrics = await page.evaluate(() => {
    const { samples, oscillators, noise } = (
      window as unknown as { stats: { samples: number[]; oscillators: number; noise: number } }
    ).stats
    samples.sort((a, b) => a - b)
    const report = JSON.parse(localStorage.getItem('frontier.v2')!).history[0]
    return {
      frames: samples.length,
      meanFps: (1000 * samples.length) / samples.reduce((a, b) => a + b, 0),
      p95ms: samples[Math.floor(samples.length * 0.95)],
      p99ms: samples[Math.floor(samples.length * 0.99)],
      longFrames: samples.filter((n) => n > 100).length,
      oscillators,
      noise,
      result: report.result,
      seconds: report.t,
      kills: report.kills,
    }
  })
  const result = {
    browser: browser.version(),
    low,
    motion,
    wallSeconds: (Date.now() - start) / 1000,
    ...metrics,
    errors,
  }
  writeFileSync(prefix + '.json', JSON.stringify(result, null, 2))
  console.log(result)
  assert.deepEqual(errors, [])
  assert.equal(metrics.result, 'win')
  assert.ok(metrics.frames > 1000 && metrics.oscillators > 0 && metrics.noise > 0)
} finally {
  await browser.close()
  await server.close()
}
