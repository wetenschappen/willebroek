#!/usr/bin/env node
// Eerst npm run build. Controleert de visuele proef in echte Chrome op projector- en mobielformaat.
import assert from 'node:assert/strict'
import { runBrowser } from './lib/browser-harness.mjs'

await runBrowser('immuunrespons', async ({ origin, command, evaluate, action, screenshot, waitFor, exceptions }) => {
  // 1) Projectorresolutie 1366×768
  await command('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await command('Page.navigate', { url: origin + 'immuunrespons/' })
  await waitFor(() => evaluate(`!!document.querySelector('.immuun-shell h1')`), 'immuunrespons/')
  assert.equal(await evaluate('document.title'), 'Specifieke afweer (3e linie) — 6SPOWE')

  async function checkClean(label) {
    await evaluate('document.fonts.ready')
    const problems = await evaluate(`(() => {
      const errs = []
      if (document.documentElement.scrollWidth > innerWidth + 1) errs.push('horizontale overloop')
      return errs
    })()`)
    assert.deepEqual(problems, [], label)
  }

  // Scherm 1: Oriëntatie
  await checkClean('stap-1-orientatie')
  await screenshot('01-orientatie')

  // Scherm 3: Middenkolom compleet (APC + T-helper + cytokine-pijlen)
  await action(`document.querySelectorAll('.step-dot')[2].click()`)
  await checkClean('stap-3-thelper')
  await screenshot('02-midden-thelper')

  // Scherm 5: Beide hoofdtakken zichtbaar (humoraal + cellulair focus)
  await action(`document.querySelectorAll('.step-dot')[4].click()`)
  await checkClean('stap-5-cellulair')
  await screenshot('03-cellulair-focus')

  // Scherm 7: Volledig Focus-schema
  await action(`document.querySelectorAll('.step-dot')[6].click()`)
  await checkClean('stap-7-volledig')
  await screenshot('04-volledig-schema')

  // Zelfcheck-modus + klik op plasmacel om te onthullen & inspecteren
  await action(`[...document.querySelectorAll('.tool-toggle')].find(b => b.textContent.includes('Zelfcheck')).click()`)
  await action(`document.querySelector('[aria-label="Plasmacellen"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))`)
  await checkClean('stap-7-zelfcheck-inspectie')
  await screenshot('05-zelfcheck-plasmacel')

  // Mobiel 390×844 controle
  await command('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  })
  await action(`[...document.querySelectorAll('.tool-toggle')].find(b => b.textContent.includes('Toon termen')).click()`)
  await action(`document.querySelector('.close-inspect')?.click()`)
  await checkClean('mobiel-390')
  await screenshot('06-mobiel')

  assert.deepEqual(exceptions, [], 'geen runtime-excepties')
})
