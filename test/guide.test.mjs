import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { createServer } from 'vite'

async function openGuide(t) {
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
    await page.goto(server.resolvedUrls.local[0])
    return page
}

test('Oblong raises regular labels while keeping icons and code labels centered', async (t) => {
    const page = await openGuide(t)
    await page.getByRole('button', { name: 'Favorite' }).click()
    for (const text of ['small', 'medium', 'large', 'Right', 'Down', 'Left', 'Up', 'Favorite', 'Draft', 'CheckIcon']) {
        const offsets = await page.getByText(text, { exact: true }).evaluate((element) => {
            const oblong = element.closest('.ae-oblong')
            const center = (rect) => rect.top + rect.height / 2
            const middle = center(oblong.getBoundingClientRect())
            const label = document.createRange()
            label.selectNodeContents(
                Array.from(element.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
            )
            return {
                label: center(label.getBoundingClientRect()) - middle,
                icons: Array.from(oblong.querySelectorAll('svg'), (icon) => center(icon.getBoundingClientRect()) - middle)
            }
        })
        const expectedLabelOffset = text === 'CheckIcon' ? 0 : -1
        assert.ok(Math.abs(offsets.label - expectedLabelOffset) <= 0.5, `${text} label offset: ${offsets.label}px`)
        for (const offset of offsets.icons) assert.ok(Math.abs(offset) < 0.05, `${text} icon offset: ${offset}px`)
    }
})

test('Copy JSX shows the check for five seconds after the latest successful copy', async (t) => {
    const page = await openGuide(t)
    await page.clock.install({ time: new Date(0) })
    await page.clock.pauseAt(new Date(1000))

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
