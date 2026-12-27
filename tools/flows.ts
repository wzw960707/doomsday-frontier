import type { Page } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'
mkdirSync('test-results', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4317, strictPort: false } })
const url = server.resolvedUrls!.local[0]
const engine = process.env.BROWSER || 'chromium'
const { chromium, firefox, webkit }: typeof import('playwright') = await import(
  process.env.PLAYWRIGHT_MODULE || 'playwright'
)
const browser =
  engine === 'firefox'
    ? await firefox.launch()
    : engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch({
          channel: existsSync('/usr/bin/google-chrome') ? 'chrome' : undefined,
          args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
        })
console.log('Engine', engine, browser.version())
const output = engine === 'chromium' ? 'test-results/' : 'test-results/' + engine + '/'
mkdirSync(output, { recursive: true })
const errors: string[] = []
function setup(page: Page) {
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => {
    console.error('pageerror', e.stack || e.message)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push('http ' + r.status() + ' ' + r.url().slice(0, 100))
  })
}
async function check(page: Page, name: string, shot = false) {
  await page.waitForTimeout(100)
  const problems = await page.evaluate(() => {
    const issues: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>(
      '.bodyScroll,.pageBody,.modalBody,.battleModal,.panel,.mapNode,.pickBody,.tabs,.gearRow,.three,.wallet',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 4)
        issues.push(el.className + ' over by ' + (el.scrollWidth - el.clientWidth))
    }
    for (const b of document.querySelectorAll<HTMLElement>('button')) {
      const r = b.getBoundingClientRect()
      if (r.width > 0 && (r.left < -3 || r.right > window.innerWidth + 3))
        issues.push(b.innerText + ' outside ' + r.left)
      if (r.width && b.closest('.home') && (r.top < 0 || r.bottom > window.innerHeight + 1))
        issues.push(b.innerText + ' offscreen')
    }
    for (const img of document.images)
      if (img.complete && !img.naturalWidth) issues.push('image ' + img.alt)
    return issues
  })
  if (problems.length) errors.push(name + ': ' + problems.slice(0, 6).join(','))
  if (shot) {
    await page.screenshot({ path: output + name + '.png', animations: 'disabled' })
    // Also capture the tall tablet layout while preserving the original 768×1024 flow.
    if (name.startsWith('768-') && /-(fight|draft|skills|bag|heroes|codex|tech)$/.test(name)) {
      await page.setViewportSize({ width: 768, height: 1280 })
      await page.screenshot({
        path: output + name.replace('768-', '768x1280-') + '.png',
        animations: 'disabled',
      })
      await page.setViewportSize({ width: 768, height: 1024 })
    }
  }
}
async function layouts(width: number, height: number) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 900 })
  setup(page)
  await page.goto(url)
  const hit = async (s: string) => {
    const el = page.locator(s).first()
    if (width < 900) await el.tap()
    else await el.click()
  }
  await page.waitForSelector('.home')
  await check(page, width + '-home', true)
  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll('.heroArt,.quick,.heroTag,.mission,.hud,.season,.dock')].map((x) => {
      const r = x.getBoundingClientRect()
      return [x.className, ...[r.x, r.y, r.width, r.height].map(Math.round)]
    }),
  )
  console.log(width, JSON.stringify(boxes))
  await hit('.deploy')
  await check(page, width + '-prep', true)
  await hit('.prepInfo .deploy')
  await page.waitForSelector('.arena canvas')
  await page.waitForFunction(
    () => !!document.querySelector('.battleStat span')?.textContent?.includes('第 1 '),
  )
  await check(page, width + '-fight', true)
  if (await page.locator('.veil').count()) await hit('.overlayPause')
  else await hit('.battleStat button')
  await check(page, width + '-pause', true)
  await page.reload()
  await page.getByRole('button', { name: '继续战斗' }).waitFor()
  await hit('.battleModal .primary')
  await page.keyboard.press('Space')
  await page.waitForSelector('.draft', { timeout: 15000 })
  assert.equal(await page.locator('.draft .pickBody .skillArt svg').count(), 3)
  assert.equal(await page.locator('.draft .evoStrip').count(), 3)
  assert.equal(await page.locator('.draft .skillArt svg.lucide').count(), 0)
  await check(page, width + '-draft', true)
  await hit('.lock')
  await hit('.battleModal .secondary')
  assert.equal(await page.locator('.pick.locked').count(), 1)
  await hit('.pickBody')
  // A burst of kills can lead directly to the next choice.
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '撤离战场' }).waitFor()
  await page.locator('.pausedSkills .skillArt').first().waitFor()
  await check(page, width + '-skills', true)
  await hit('.battleModal .secondary')
  await hit('.battleModal .secondary')
  await page.waitForSelector('.report')
  await check(page, width + '-retreat')
  await hit('.report .secondary')
  await page.waitForSelector('.home')
  const base = async () => hit('.pageHead>button:last-child')
  for (const [i, id] of ['base', 'heroes', 'map', 'bag', 'tech', 'trials'].entries()) {
    await hit('.dock button:nth-child(' + (i + 1) + ')')
    await check(page, width + '-' + id, [375, 1366, 768, 1280].includes(width))
    if (i === 0) {
      await hit('.baseMap button')
      await check(page, width + '-build')
      await hit('dialog .primary')
      await hit('dialog header button')
    }
    if (i === 1) await hit('.split .primary')
    if (i === 2) {
      await hit('.worldBanner .square:last-child')
      await check(page, width + '-world2')
    }
    if (i === 3) {
      await hit('.inventory button')
      await check(page, width + '-forge', true)
      await hit('dialog .primary')
      await hit('dialog header button')
    }
    if (i === 4) await hit('.cards .primary')
    if (i === 5)
      for (const n of [1, 2, 3, 4, 5, 6]) {
        await hit('.trials>button:nth-child(' + n + ')')
        await check(page, width + '-trial' + n)
        await hit('.pageHead>button:first-child')
      }
    await base()
  }
  for (const i of [1, 2, 3, 4]) {
    await hit('.quick button:nth-child(' + i + ')')
    await check(page, width + '-quick' + i)
    if (i === 4) {
      assert.equal(await page.locator('.skillEntry').count(), 36)
      await check(page, width + '-codex', true)
    }
    for (let j = 0; j < (await page.locator('.tabs button').count()); j++) {
      await page.locator('.tabs button').nth(j).click()
      await check(page, width + '-quick' + i + '-' + j, i === 4 && j >= 1 && j <= 3)
      if (i === 4 && j === 3) assert.equal(await page.locator('.codex .gearArt svg').count(), 60)
    }
    await base()
  }
  await hit('.tools button')
  await hit('.pageBody .primary')
  await base()
  await hit('.tools button:nth-child(2)')
  await check(page, width + '-settings')
  await hit('.line')
  await base()
  await hit('.commander')
  await check(page, width + '-profile')
  await page.reload()
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('frontier.v2')!))
  assert.equal(s.levels[0], 2)
  assert.equal(s.tech[0], 1)
  assert.equal(s.history[0].result, 'retreat')
  assert.equal(s.settings.music, false)
  assert.equal(s.totals.forge, 1)
  await page.close()
  console.log('layout passed', width, height)
}
async function operationsFlow() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  setup(page)
  const press = async (name: string) => page.getByRole('button', { name, exact: true }).tap()
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('frontier.v2')!))
  const home = () => press('返回主城')
  const date = new Date('2026-11-15T04:00:00Z')
  await page.clock.setFixedTime(date)
  await page.goto(url)
  await press('任务')
  await page.locator('.tabs').getByText('新手').tap()
  await page.locator('.task').filter({ hasText: '培养一名干员' }).getByText('前往').tap()
  await page.locator('.operatorRow.big button').nth(1).tap()
  await press('设为出战')
  await page.locator('.operatorRow.big button').nth(3).tap()
  await press('设为支援')
  await page.locator('.split .primary').first().tap()
  await press('返回')
  assert.equal(await page.locator('.tabs .on').innerText(), '新手')
  await page.locator('.task').filter({ hasText: '培养一名干员' }).getByText('领取').tap()
  const initial = await state()
  assert.equal(initial.hero, 1)
  assert.equal(initial.ally, 3)
  assert.equal(initial.levels[3], 2)
  assert.equal(initial.totals.claimed, 1)
  await home()
  await press('商店')
  await page.locator('.product').first().locator('button').tap()
  await press('取消')
  assert.equal((await state()).wallet.gold, initial.wallet.gold)
  await page.locator('.product').first().locator('button').tap()
  await press('确认')
  assert.equal((await state()).wallet.gold, initial.wallet.gold - 180)
  await page.locator('.tabs').getByText('每日').tap()
  await press('免费领取')
  assert.equal(await page.getByText('已售罄').isDisabled(), true)
  await home()
  await press('基地')
  await press('派遣远征')
  await page.locator('.operatorRow button').first().tap()
  await page.locator('.operatorRow button').nth(3).tap()
  await press('出发')
  assert.deepEqual((await state()).explore.team, [0, 3])
  await page.clock.setFixedTime(new Date(date.valueOf() + 301000))
  await page.reload()
  await press('基地')
  await press('派遣远征')
  await press('领取远征奖励')
  const after = await state()
  assert.equal(after.explore, null)
  assert.equal(after.totals.explore, 1)
  assert.equal(after.bought[2], 1)
  await home()
  await page.locator('.home .deploy').tap()
  await page.locator('.prepInfo .deploy').tap()
  await page.locator('.battleStat button').first().tap()
  await press('撤离战场')
  // Deny the larger profile write while retaining space for a final checkpoint.
  await page.evaluate(() => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (k === 'frontier.v2') throw new DOMException('quota', 'QuotaExceededError')
      return write.call(this, k, v)
    }
  })
  await press('确认撤离')
  await page.getByText('结算尚未保存').waitFor()
  assert.equal((await state()).history.length, 0)
  await page.reload()
  await press('重新保存')
  await page.locator('.report').waitFor()
  await page.reload()
  const latest = await state()
  assert.equal(latest.history.length, 1)
  assert.equal(latest.history[0].result, 'retreat')
  assert.equal(latest.active, 0)
  await page.close()
  console.log('Task links, roster, shop, expedition and pending settlement passed')
}

async function complete() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  setup(page)
  const monitor = setInterval(async () => {
    if (!page.isClosed())
      console.log(
        'UI run',
        await page
          .evaluate(() => {
            const a = JSON.parse(localStorage.getItem('frontier.v2.battle') || 'null')
            return [
              document.querySelector('.battleStat')?.textContent,
              document.querySelector('.battleModal h2')?.textContent,
              'snapshot',
              a?.count,
              a?.level,
              a?.choice,
            ]
          })
          .catch(() => ''),
        errors.slice(0, 2),
      )
  }, 10000)
  monitor.unref()
  // Accelerate frame delivery only. Engine ticks, choices and reward writes all go through the game UI.
  await page.addInitScript(() => {
    let t = performance.now()
    window.requestAnimationFrame = (cb) => window.setTimeout(() => cb((t += 160)), 6)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  })
  await page.goto(url)
  await page.locator('.deploy').click()
  await page.locator('.deploy').click()
  await page.waitForSelector('.fight')

  try {
    await page.waitForFunction(
      () => {
        if (document.querySelector('.report')) return true
        const el =
          document.querySelector<HTMLButtonElement>('.pickBody,.battleModal .primary') ??
          (document.querySelector('.speed')?.textContent === '1×'
            ? document.querySelector<HTMLButtonElement>('.speed')
            : document.querySelector<HTMLButtonElement>('.ultimate:not(:disabled)'))
        if (el) el.click()
        return false
      },
      undefined,
      { polling: 50, timeout: 90000 },
    )
  } catch (error) {
    await page.screenshot({ path: output + 'run-failure.png' }).catch(() => {})
    console.error(
      await page
        .locator('body')
        .innerText()
        .catch(() => ''),
    )
    throw error
  } finally {
    clearInterval(monitor)
  }
  await check(page, 'victory', true)
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('frontier.v2')!))
  const r = s.history[0]
  console.log('Browser run', r.result, r.t, r.kills, r.evo, s.level)
  assert.equal(s.settings.fast, 2)
  assert.equal(r.result, 'win')
  assert.equal(r.wave, 9)
  assert.ok(r.t >= 180 && r.kills > 0 && r.slain[20] === 1)
  assert.ok(r.evo.length)
  assert.deepEqual(s.cleared, ['campaign-0-0'])
  assert.equal(s.totals.win, 1)
  assert.equal(s.gear.length, 14)
  assert.equal(await page.evaluate(() => localStorage.getItem('frontier.v2.battle')), null)
  assert.equal(s.active, 0)
  await page.getByText('查看任务奖励', { exact: false }).click()
  await page.getByText('一键领取', { exact: false }).click()
  await page.reload()
  const next = await page.evaluate(() => JSON.parse(localStorage.getItem('frontier.v2')!))
  assert.equal(next.history.length, 1)
  assert.equal(next.totals.claimed, 1)
  assert.ok(next.claims.includes('1-campaign-0-0'))
  assert.equal(next.wallet.gold, s.wallet.gold + 180)
  assert.equal(next.wallet.crystal, s.wallet.crystal + 4)
  assert.deepEqual(next.history[0], r)
  await page.getByText('1-02', { exact: false }).waitFor()
  await page.close()
}
try {
  const sizes = [
    [1920, 1080],
    [1366, 768],
    [1280, 720],
    [390, 844],
    [375, 667],
    [768, 1024],
    [844, 390],
  ]
  const selected = process.argv.slice(2)
  for (const arg of selected)
    assert.ok(
      arg === 'win' || arg === 'ops' || sizes.some(([w]) => String(w) === arg),
      'Unknown flow: ' + arg,
    )
  for (const [w, h] of sizes) if (!selected.length || selected.includes(String(w))) await layouts(w, h)
  if (!selected.length || selected.includes('ops')) await operationsFlow()
  if (!selected.length || selected.includes('win')) await complete()
  assert.deepEqual(errors, [])
  console.log('Browser acceptance passed')
} finally {
  if (errors.length) console.log('UI issues', errors.slice(0, 60))
  await browser.close()
  await server.close()
}
