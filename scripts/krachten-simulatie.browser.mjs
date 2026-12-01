#!/usr/bin/env node
// Eerst npm run build. Controleert het freestyle krachtenlab op projectorformaat (1366x768).
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { runBrowser } from './lib/browser-harness.mjs'

await runBrowser('krachten-simulatie', async ({ origin, command, evaluate, action, screenshot, waitFor, exceptions }) => {
  await command('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await command('Page.navigate', { url: origin + 'krachten/' })
  await waitFor(() => evaluate(`!!document.querySelector('.lab-shell h1')`), 'krachten/')
  assert.equal(await evaluate('document.title'), 'Krachten verkennen — T2H2')

  async function checkClean(label) {
    await evaluate('document.fonts.ready')
    const problems = await evaluate(`(() => {
      const errs = []
      if (document.documentElement.scrollWidth > innerWidth + 1) errs.push('horizontale overloop')
      if (document.documentElement.scrollHeight > innerHeight + 1) errs.push('verticale overloop')
      if (document.querySelector('.katex-error, .guided-math-error')) errs.push('KaTeX-fout')
      return errs
    })()`)
    assert.deepEqual(problems, [], label)
  }

  // 1. Beginstand (Midden, 120 N, Horizontaal)
  await checkClean('beginstand')
  await screenshot('01-freestyle-start')

  // 2. Kies Hoek, zet schuin (25°), 160 N en zet meetlat aan
  await action(`[...document.querySelectorAll('.chip-btn')].find(b => b.textContent.trim() === 'Hoek').click()`)
  await action(`(() => {
    const dir = document.querySelector('#dir-slider')
    dir.value = '25'
    dir.dispatchEvent(new Event('input', { bubbles: true }))
    const f = document.querySelector('#force-slider')
    f.value = '160'
    f.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await action(`document.querySelector('.ruler-toggle').click()`)
  await checkClean('hoek-met-meetlat')
  await screenshot('02-freestyle-hoek-meetlat')

  // 3. Zet meetlat uit en duw het blok (wacht tot uitgerold)
  await action(`document.querySelector('.ruler-toggle').click()`)
  await action(`document.querySelector('.push-btn').click()`)
  await delay(1850)
  await checkClean('na-duw-gedraaid')
  await screenshot('03-freestyle-na-duw')

  assert.deepEqual(exceptions, [], 'geen runtime-excepties')
})
