import { chromium } from 'playwright'
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
page.setViewportSize({ width: 390, height: 844 })

const jsErrors = []
page.on('pageerror', e => jsErrors.push(e.message))
page.on('console', m => {
  if (m.type() === 'error' && !m.text().includes('anthropic')) jsErrors.push(m.text())
})

await page.goto('http://localhost:5176/')
await page.waitForLoadState('networkidle')

// 1. Botão abre modal
await page.locator('.cta-adicionar').last().click()
await page.waitForTimeout(500)
const opened = await page.locator('#cal-overlay').count()
console.log('1. Modal abre:', opened === 1 ? '✓' : '✗')

// 2. Modal vai direto para app picker (sem step de idioma)
const hasLangGrid = await page.locator('.cal-lang-grid').count()
const hasAppGrid  = await page.locator('.cal-app-grid').count()
console.log('2. Sem seletor de idioma:', hasLangGrid === 0 ? '✓' : '✗')
console.log('3. App picker visível:',   hasAppGrid === 1  ? '✓' : '✗')

const subtitle = await page.locator('.cal-subtitle').textContent()
console.log('4. Subtítulo:', subtitle.trim())

// 3. 4 cards
const cards = await page.locator('.cal-app-btn').count()
console.log('5. 4 cards de app:', cards === 4 ? '✓' : `✗ (${cards})`)

await page.screenshot({ path: '/Users/di.hercowitz/Desktop/final.png' })

// 4. Clicar num card fecha o modal
await page.locator('.cal-app-btn').nth(2).click()
await page.waitForTimeout(800)
const closed = await page.locator('#cal-overlay').count()
console.log('6. Modal fecha após clicar app:', closed === 0 ? '✓' : '✗')

// 5. Sem erros JS (exceto CORS da Anthropic que já foi removido)
console.log('7. Sem erros JS:', jsErrors.length === 0 ? '✓' : `✗ ${jsErrors.join(', ')}`)

await browser.close()
