import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { createServer } from 'vite'

test('Copy JSX shows the check for five seconds after the latest successful copy', async (t) => {
    const server = await createServer({
        root: resolve(import.meta.dirname, '../guide'),
        configFile: false,
        server: { host: '127.0.0.1', port: 0 },
        logLevel: 'error'
    })
    t.after(() => server.close())
    await server.listen()
    const browser = await chromium.launch()
    t.after(() => browser.close())
    const page = await browser.newPage()
    await page.clock.install({ time: new Date(0) })
    await page.clock.pauseAt(new Date(1000))
    await page.goto(server.resolvedUrls.local[0])

    const button = page.getByRole('button', { name: 'Copy JSX' })
    const drawing = () => button.locator('svg').innerHTML()
    const copy = await drawing()
    const check = await page
        .getByRole('listitem')
        .filter({ has: page.getByText('CheckIcon', { exact: true }) })
        .locator('svg')
        .innerHTML()
    assert.notEqual(copy, check)

    await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } })
    })
    await button.dispatchEvent('click')
    await page.getByText('Copied', { exact: true }).waitFor()
    assert.equal(await drawing(), check)
    await page.clock.fastForward(3000)
    await button.dispatchEvent('click')
    await page.clock.fastForward(4999)
    assert.equal(await drawing(), check)
    await page.clock.fastForward(1)
    await page.getByText('Copied', { exact: true }).waitFor({ state: 'hidden' })
    assert.equal(await drawing(), copy)

    await page.evaluate(() => {
        navigator.clipboard.writeText = async () => {
            throw new Error('Clipboard denied')
        }
    })
    await button.dispatchEvent('click')
    await page.getByText('Select the example below to copy it.').waitFor()
    assert.equal(await drawing(), copy)
})
