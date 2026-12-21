// Screenshots van elke route van mone.yymar (lokale seed), telefoon en desktop, licht en donker.
const { chromium } = require(require('path').join(__dirname, '../../node_modules/playwright-core'))
const fs = require('fs')

const BASE = 'http://127.0.0.1:3005'
const OUT = require('path').join(__dirname, 'schermen')
const routes = [
  '/', '/uitgeleend', '/studieschuld', '/beleggen', '/beleggen/skins', '/huis', '/huis/volgend',
  '/salaris', '/salaris/vooruit', '/salaris/loonstroken', '/salaris/verlof',
  '/salaris/loonstroken/partner', '/salaris/loonstroken/samen', '/salaris/loonstroken/belasting',
  '/auto', '/auto/km', '/auto/laden', '/auto/stoppen', '/pensioen', '/profiel',
]
const vormen = [
  { naam: 'telefoon', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  { naam: 'desktop', viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 },
]

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
  const login = await browser.newContext()
  const p = await login.newPage()
  await p.goto(`${BASE}/auth/dev?naar=/`, { waitUntil: 'networkidle' })
  if (p.url().includes('/auth/login')) throw new Error('inloggen mislukt: ' + p.url())
  const state = await login.storageState()
  await login.close()

  for (const vorm of vormen) for (const thema of ['light', 'dark']) {
    const { naam, ...opts } = vorm
    const ctx = await browser.newContext({ ...opts, colorScheme: thema, reducedMotion: 'reduce', storageState: state, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam' })
    const page = await ctx.newPage()
    for (const r of routes) {
      await page.goto(BASE + r, { waitUntil: 'networkidle', timeout: 60000 })
      await page.waitForTimeout(800)
      await page.evaluate(() => document.querySelector('nextjs-portal')?.remove())
      // Venster zo hoog als de pagina, zodat achtergrond en vaste navigatie kloppen.
      const h = await page.evaluate(() => document.documentElement.scrollHeight)
      await page.setViewportSize({ width: opts.viewport.width, height: Math.max(h, opts.viewport.height) })
      await page.waitForTimeout(400)
      const slug = r === '/' ? 'overzicht' : r.slice(1).replaceAll('/', '-')
      const file = `${OUT}/${slug}-${naam}-${thema === 'light' ? 'licht' : 'donker'}.png`
      await page.screenshot({ path: file })
      await page.setViewportSize(opts.viewport)
      console.log(file)
    }
    await ctx.close()
  }
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
