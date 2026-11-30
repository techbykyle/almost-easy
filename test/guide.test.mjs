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

test('DropdownMenu examples keep each caption on one line and each control inside its label', async (t) => {
    const page = await openGuide(t)
    const examples = page.locator('section').filter({ has: page.getByRole('heading', { name: 'DropdownMenu' }) })
    const labels = examples.locator('label')
    await labels.first().waitFor()

    for (const width of [375, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 })
        for (const label of await labels.all()) {
            const { caption, lines, contained } = await label.evaluate((element) => {
                const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT).nextNode()
                const range = document.createRange()
                range.selectNodeContents(text)
                const bounds = element.getBoundingClientRect()
                const control = element.control.getBoundingClientRect()
                return {
                    caption: text.textContent.trim(),
                    lines: range.getClientRects().length,
                    contained: control.left >= bounds.left - 1 && control.right <= Math.min(bounds.right, innerWidth) + 1
                }
            })
            assert.equal(lines, 1, `${caption} wraps at ${width}px`)
            assert.ok(contained, `${caption} control overflows at ${width}px`)
        }
    }
})

test('DropdownMenu centers its selected text and caret as the trigger grows', async (t) => {
    const page = await openGuide(t)
    const selector = 'select[name="sort"]'
    const menu = page.locator(selector)
    const label = await menu.locator('option:checked').textContent()
    const session = await page.context().newCDPSession(page)
    const { root } = await session.send('DOM.getDocument')
    const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    const { node } = await session.send('DOM.describeNode', { nodeId, depth: -1, pierce: true })
    const findLabel = (node) => (node.nodeValue === label ? node : node.children?.map(findLabel).find(Boolean))
    const renderedLabel = node.shadowRoots?.map(findLabel).find(Boolean)
    assert.ok(renderedLabel, `Expected the native trigger to render "${label}"`)

    for (const minBlockSize of ['', '60px']) {
        const { trigger, caret } = await menu.evaluate((element, minBlockSize) => {
            element.style.minBlockSize = minBlockSize
            return {
                trigger: element.getBoundingClientRect().toJSON(),
                caret: element.nextElementSibling.getBoundingClientRect().toJSON()
            }
        }, minBlockSize)
        const { model } = await session.send('DOM.getBoxModel', { backendNodeId: renderedLabel.backendNodeId })
        const center = trigger.top + trigger.height / 2
        const labelOffset = (model.content[1] + model.content[5]) / 2 - center
        const caretOffset = caret.top + caret.height / 2 - center
        assert.ok(Math.abs(labelOffset) <= 1, `Selected text offset at ${trigger.height}px: ${labelOffset}px`)
        assert.ok(Math.abs(caretOffset) <= 1, `Caret offset at ${trigger.height}px: ${caretOffset}px`)
    }
})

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
