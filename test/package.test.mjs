import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { build, preview } from 'vite'

const root = resolve(import.meta.dirname, '..')

function npm(args, cwd) {
    const cli = process.env.npm_execpath
    return cli ? execFileSync(process.execPath, [cli, ...args], { cwd }) : execFileSync('npm', args, { cwd })
}

test('published package in a production React site', async (t) => {
    const site = await mkdtemp(join(tmpdir(), 'almost-easy-'))
    t.after(() => rm(site, { recursive: true, force: true }))

    await cp(join(import.meta.dirname, 'consumer'), site, { recursive: true })
    await writeFile(join(site, 'package.json'), JSON.stringify({ private: true, type: 'module' }))
    npm(['pack', '--pack-destination', site, '--silent'], root)
    const tarball = (await readdir(site)).find((file) => file.endsWith('.tgz'))
    assert.ok(tarball)
    const { devDependencies } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
    const peers = ['react', 'react-dom'].map((name) => `${name}@${devDependencies[name]}`)
    npm(['install', '--prefer-offline', '--no-audit', '--no-fund', '--ignore-scripts', join(site, tarball), ...peers], site)

    const config = { root: site, configFile: false, logLevel: 'warn' }
    await t.test('a text-only Button import excludes other components and icons', async () => {
        const entry = join(site, 'text-only.js')
        await writeFile(entry, "export { Button } from '@techbykyle/almost-easy'")
        const result = await build({
            ...config,
            build: {
                write: false,
                lib: { entry, formats: ['es'] },
                rolldownOptions: { external: ['react/jsx-runtime'] }
            }
        })
        const code = result[0].output
            .filter((file) => file.type === 'chunk')
            .map((chunk) => chunk.code)
            .join('\n')
        assert.ok(code.includes('ae-button'))
        assert.ok(!code.includes('ae-checkbox'))
        assert.ok(!code.includes('ae-dropdown-menu'))
        assert.ok(!code.includes('ae-oblong'))
        assert.ok(!code.includes('ae-icon'))
    })

    await build({
        ...config,
        build: { ssr: join(site, 'Example.jsx'), outDir: 'server', rolldownOptions: { output: { entryFileNames: 'example.mjs' } } }
    })
    const { Example } = await import(pathToFileURL(join(site, 'server/example.mjs')).href)
    const fromSite = createRequire(join(site, 'package.json'))
    const markup = fromSite('react-dom/server').renderToString(fromSite('react').createElement(Example))
    const pages = {
        index: ['styles'],
        granular: ['global', 'button', 'checkbox', 'dropdown-menu', 'oblong', 'icon']
    }
    for (const [page, stylesheets] of Object.entries(pages)) {
        const imports = stylesheets.map((name) => `@import "@techbykyle/almost-easy/${name}.css";`).join('\n')
        await writeFile(
            join(site, `${page}.css`),
            `${imports}
@supports (color: light-dark(white, black)) {
    [data-ae-theme="forest"] {
        --ae-color-action: light-dark(#14664a, #9ce4bf);
        --ae-color-delivery: light-dark(#6a2b75, #edbaff);
        --ae-squircle-radius: 12px;
    }
}
.copy-action { border-radius: 3px; }`
        )
        await writeFile(
            join(site, `${page}.html`),
            `<!doctype html><html lang="en"><head><title>Example</title><link rel="stylesheet" href="./${page}.css"></head><body><div id="app">${markup}</div><script type="module" src="./client.jsx"></script></body></html>`
        )
    }
    await build({ ...config, build: { rolldownOptions: { input: Object.keys(pages).map((name) => join(site, `${name}.html`)) } } })
    const server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } })
    t.after(() => server.close())
    const origin = server.resolvedUrls.local[0]
    const browser = await chromium.launch()
    t.after(() => browser.close())
    const style = (element, property, pseudo = null) =>
        element.evaluate((node, { property, pseudo }) => getComputedStyle(node, pseudo)[property], { property, pseudo })
    const background = (element, pseudo) => style(element, 'backgroundColor', pseudo)
    const hasFocusRing = (element) =>
        element.evaluate((node) => node.matches(':focus-visible') && getComputedStyle(node).outlineStyle === 'solid')

    for (const name of Object.keys(pages)) {
        await t.test(`${name} CSS supports static rendering, nested themes and system modes`, async () => {
            const page = await browser.newPage({ javaScriptEnabled: false, colorScheme: 'light' })
            try {
                await page.goto(new URL(`${name}.html`, origin).href)
                const button = page.getByRole('button', { name: 'Copy code' })
                const icon = button.locator('svg')
                const light = await background(button)
                assert.equal(await button.getAttribute('class'), 'ae-button copy-action')
                const small = page.getByRole('button', { name: 'Copy snippet' })
                const large = page.getByRole('button', { name: 'Submit' })
                for (const [control, size, minimum] of [
                    [small, 'small', '36px'],
                    [button, 'medium', '44px'],
                    [large, 'large', '56px']
                ]) {
                    assert.equal(await control.getAttribute('data-ae-size'), size)
                    assert.equal(await control.getAttribute('size'), null)
                    assert.equal(await style(control, 'minInlineSize'), minimum)
                    assert.equal(await style(control, 'minBlockSize'), minimum)
                }
                assert.ok(parseFloat(await style(small, 'fontSize')) < parseFloat(await style(button, 'fontSize')))
                assert.equal(await style(large, 'fontSize'), await style(button, 'fontSize'))
                assert.ok(parseFloat(await style(large, 'paddingInlineStart')) > parseFloat(await style(button, 'paddingInlineStart')))
                assert.equal(await button.evaluate((node) => getComputedStyle(node).display), 'inline-flex')
                assert.equal(await button.evaluate((node) => getComputedStyle(node).borderRadius), '3px')
                assert.equal(await icon.getAttribute('aria-hidden'), 'true')
                assert.equal(await icon.evaluate((node) => getComputedStyle(node).width === getComputedStyle(node).fontSize), true)
                assert.equal(await icon.evaluate((node) => getComputedStyle(node).stroke === getComputedStyle(node).color), true)
                assert.equal(await page.getByRole('img', { name: 'Copy symbol' }).count(), 1)
                assert.equal(await large.isDisabled(), true)
                const previewButton = page.getByRole('button', { name: 'Dark preview' })
                const route = page.locator('span.deployment-route')
                assert.equal(await route.evaluate((node) => getComputedStyle(node).display), 'inline-flex')
                assert.equal(await route.evaluate((node) => getComputedStyle(node).borderTopLeftRadius), '12px')
                const arrow = route.getByRole('img', { name: 'to' })
                assert.deepEqual(
                    await arrow.evaluate((node) => [node.previousSibling.textContent.trim(), node.nextSibling.textContent.trim()]),
                    ['Staging', 'Production']
                )
                assert.equal(await previewButton.evaluate((node) => getComputedStyle(node).borderTopLeftRadius), '12px')
                assert.equal(await background(previewButton), 'rgb(156, 228, 191)')
                assert.equal(await background(small), 'rgb(20, 102, 74)')
                await page.emulateMedia({ colorScheme: 'dark' })
                assert.notEqual(await background(button), light)
                assert.equal(await background(page.getByRole('button', { name: 'Light preview' })), light)
                assert.equal(await background(small), 'rgb(156, 228, 191)')
            } finally {
                await page.close()
            }
        })

        await t.test(`${name} CSS styles the static DropdownMenu and its native picker`, async (t) => {
            const page = await browser.newPage({ javaScriptEnabled: false, colorScheme: 'light' })
            t.after(() => page.close())
            await page.goto(new URL(`${name}.html`, origin).href)
            const form = page.getByRole('form', { name: 'Delivery' })
            const menu = form.getByRole('combobox', { name: 'Frequency' })
            const disabled = form.getByRole('combobox', { name: 'Unavailable interval' })
            const button = page.getByRole('button', { name: 'Copy code' })
            const disabledButton = page.getByRole('button', { name: 'Submit' })
            const picker = '::picker(select)'
            const caret = menu.locator('+ svg')
            const rotation = () => style(caret, 'rotate')
            const value = () => form.evaluate((node) => new FormData(node).get('frequency'))
            const restingColor = await background(button)
            assert.equal(await value(), 'weekly')
            assert.equal(await caret.getAttribute('aria-hidden'), 'true')
            assert.equal(await rotation(), 'none')
            assert.equal(await background(menu), restingColor)
            assert.equal(await style(menu, 'color'), await style(button, 'color'))
            assert.equal(await style(caret, 'color'), await style(menu, 'color'))
            assert.equal(await style(menu, 'borderTopWidth'), '0px')
            assert.equal(await background(disabled), await background(disabledButton))
            assert.equal(await style(disabled, 'color'), await style(disabledButton, 'color'))

            await button.hover()
            const hoverColor = await background(button)
            await page.mouse.down()
            const activeColor = await background(button)
            await page.mouse.up()
            await menu.hover()
            assert.equal(await background(menu), hoverColor)

            await menu.click()
            assert.equal(await rotation(), '180deg')
            assert.equal(await background(menu), activeColor)
            assert.equal(await background(menu, picker), restingColor)
            assert.equal(await style(menu, 'borderTopWidth', picker), '0px')
            assert.equal(await style(menu, 'borderRadius', picker), await style(menu, 'borderRadius'))
            const { width, height, rows } = await menu.evaluate((node, pseudo) => {
                const pickerStyle = getComputedStyle(node, pseudo)
                return {
                    width: Number.parseFloat(pickerStyle.width),
                    height: Number.parseFloat(pickerStyle.height),
                    rows: Array.from(node.options, (option) => option.getBoundingClientRect().toJSON())
                }
            }, picker)
            assert.ok(
                rows.every((row) => Math.abs(row.width - width) < 1),
                'Options fill the picker width'
            )
            assert.ok(Math.abs(rows.at(-1).bottom - rows[0].top - height) < 1, 'Options fill the picker height')
            assert.equal(await page.getByRole('option', { name: 'Weekly', selected: true }).count(), 1)
            assert.deepEqual(await menu.locator('option:disabled').allTextContents(), ['Monthly'])
            await page.getByRole('option', { name: 'Daily' }).click()
            assert.equal(await rotation(), 'none')
            assert.equal(await value(), 'daily')
            await form.evaluate((node) => node.reset())
            assert.equal(await value(), 'weekly')

            const themed = page.getByRole('combobox', { name: 'Delivery window' })
            for (const [colorScheme, color] of [
                ['light', 'rgb(106, 43, 117)'],
                ['dark', 'rgb(237, 186, 255)']
            ]) {
                await page.emulateMedia({ colorScheme })
                assert.equal(await background(themed), color)
                await themed.press('Alt+ArrowDown')
                assert.equal(await background(themed, picker), color)
                assert.equal(await style(themed, 'color', picker), await style(themed, 'color'))
                await page.keyboard.press('Escape')
            }
        })

        await t.test(`${name} CSS includes Checkbox styles and the static Checkbox supports native forms`, async (t) => {
            const page = await browser.newPage({ javaScriptEnabled: false, reducedMotion: 'reduce' })
            t.after(() => page.close())
            await page.goto(new URL(`${name}.html`, origin).href)
            const form = page.getByRole('form', { name: 'Preferences' })
            const terms = form.getByRole('checkbox', { name: 'Accept terms' })
            const formValues = () => form.evaluate((node) => Array.from(new FormData(node)))
            const fillOpacity = () => terms.evaluate((node) => getComputedStyle(node, '::before').opacity)
            assert.equal(await terms.getAttribute('type'), 'checkbox')
            assert.equal(await terms.getAttribute('class'), 'ae-checkbox terms-option')
            assert.equal(await terms.isChecked(), true)
            assert.equal(await fillOpacity(), '1')
            assert.notEqual(await terms.evaluate((node) => getComputedStyle(node, '::before').boxShadow), 'none')
            assert.equal(await form.getByRole('checkbox', { name: 'Subscribe to updates' }).isChecked(), true)
            assert.equal(await form.getByRole('checkbox', { name: 'Unavailable option' }).isDisabled(), true)
            assert.deepEqual(await formValues(), [
                ['terms', 'accepted'],
                ['subscription', 'weekly']
            ])

            for (const label of await form.locator('label').all()) {
                await label.hover()
                assert.equal(await label.evaluate((node) => getComputedStyle(node).cursor === getComputedStyle(node.control).cursor), true)
            }

            await form.getByText('Accept terms', { exact: true }).click()
            assert.equal(await terms.isChecked(), false)
            assert.equal(await fillOpacity(), '0')
            assert.deepEqual(await formValues(), [['subscription', 'weekly']])
            await form.getByRole('button', { name: 'Reset preferences' }).click()
            assert.equal(await terms.isChecked(), true)
        })
    }

    await t.test('the native DropdownMenu picker stays anchored within the viewport', async (t) => {
        const viewport = { width: 640, height: 420 }
        const page = await browser.newPage({ javaScriptEnabled: false, viewport })
        t.after(() => page.close())
        await page.goto(origin)
        const menu = page.getByRole('combobox', { name: 'Frequency' })
        await menu.evaluate((node) => {
            Object.assign(node.parentElement.style, { position: 'fixed', inlineSize: '160px' })
        })

        for (const { inset, blockEnd, inlineEnd, wide } of [
            { inset: '48px auto auto 48px', blockEnd: true, inlineEnd: false },
            { inset: '220px 8px auto auto', blockEnd: true, inlineEnd: true },
            { inset: 'auto 8px 55px auto', blockEnd: false, inlineEnd: true },
            { inset: '48px 8px auto auto', blockEnd: true, wide: true }
        ]) {
            await menu.evaluate(
                (node, { inset, wide }) => {
                    node.parentElement.style.inset = inset
                    node.options[0].textContent = wide ? 'Recipient'.repeat(100) : 'Daily at a time chosen by the recipient'
                },
                { inset, wide }
            )
            await menu.press('Alt+ArrowDown')
            const { trigger, top, bottom, left, right } = await menu.evaluate((node) => {
                const { x, y } = node.options[0].getBoundingClientRect()
                const picker = getComputedStyle(node, '::picker(select)')
                const top = y - Number.parseFloat(picker.paddingTop)
                const left = x - Number.parseFloat(picker.paddingLeft)
                return {
                    trigger: node.getBoundingClientRect().toJSON(),
                    top,
                    bottom: top + Number.parseFloat(picker.height),
                    left,
                    right: left + Number.parseFloat(picker.width)
                }
            })
            const gap = blockEnd ? top - trigger.bottom : trigger.top - bottom
            assert.ok(gap > 0 && gap <= 16, `Picker gap at ${inset} was ${gap}px`)
            if (inlineEnd !== undefined) {
                const alignment = inlineEnd ? Math.abs(right - trigger.right) : Math.abs(left - trigger.left)
                assert.ok(alignment <= 1, `Picker offset at ${inset} was ${alignment}px`)
            }
            assert.ok(top >= -0.5 && bottom <= viewport.height + 0.5 && left >= -0.5 && right <= viewport.width + 0.5)
            await page.keyboard.press('Escape')
        }
    })

    await t.test('a controlled DropdownMenu updates on keyboard selection and preserves its value on Escape', async (t) => {
        const page = await browser.newPage()
        t.after(() => page.close())
        await page.goto(origin)
        const form = page.getByRole('form', { name: 'Delivery' })
        const menu = form.getByRole('combobox', { name: 'Frequency' })
        await menu.press('Alt+ArrowDown')
        await page.keyboard.press('ArrowUp')
        await page.keyboard.press('Enter')
        assert.equal(await form.getByRole('status').textContent(), 'daily')
        await menu.press('Alt+ArrowDown')
        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('Escape')
        assert.equal(await menu.inputValue(), 'daily')
        assert.equal(await menu.evaluate((node) => node.matches(':open')), false)
    })

    await t.test('clickable Oblongs support hover and native button activation inside a form', async (t) => {
        const page = await browser.newPage()
        t.after(() => page.close())
        await page.goto(origin)
        const label = page.locator('span.deployment-route')
        const button = page.getByRole('button', { name: 'Subscribe', exact: true })
        const subscription = page.getByRole('checkbox', { name: 'Subscribe to updates' })

        const labelColor = await background(label)
        await label.hover()
        assert.equal(await background(label), labelColor)
        assert.equal(await button.getAttribute('type'), 'button')
        assert.equal(await button.isDisabled(), true)
        const disabledColor = await background(button)
        await button.hover()
        assert.equal(await background(button), disabledColor)

        await subscription.uncheck()
        const restingColor = await background(button)
        await button.hover()
        assert.notEqual(await background(button), restingColor)
        await button.click()
        assert.equal(await subscription.isChecked(), true)

        await subscription.uncheck()
        await page.keyboard.press('Tab')
        assert.equal(await hasFocusRing(button), true)
        await page.keyboard.press('Space')
        assert.equal(await subscription.isChecked(), true)
    })

    await t.test('the static Button and Checkbox hydrate and handle native activation', async () => {
        const page = await browser.newPage()
        try {
            const errors = []
            page.on('pageerror', (error) => errors.push(error.message))
            page.on('console', (message) => {
                if (message.type() === 'error') errors.push(message.text())
            })
            await page.goto(origin)
            const button = page.getByRole('button', { name: 'Copy code' })
            assert.equal(await button.getAttribute('type'), 'button')
            assert.equal(await page.getByRole('button', { name: 'Submit' }).getAttribute('type'), 'submit')
            await page.keyboard.press('Tab')
            assert.equal(await hasFocusRing(button), true)
            await page.keyboard.press('Enter')
            await page.getByRole('button', { name: 'Copied' }).waitFor()

            const form = page.getByRole('form', { name: 'Preferences' })
            const subscription = form.getByRole('checkbox', { name: 'Subscribe to updates' })
            await subscription.press('Space')
            await form.getByText('Unsubscribed', { exact: true }).waitFor()
            assert.equal(await subscription.isChecked(), false)
            assert.equal(await form.evaluate((node) => node.checkValidity()), false)
            await form.getByText('Subscribe to updates', { exact: true }).click()
            await form.getByText('Subscribed', { exact: true }).waitFor()
            assert.equal(await subscription.isChecked(), true)
            assert.equal(await form.evaluate((node) => node.checkValidity()), true)
            assert.deepEqual(errors, [])
        } finally {
            await page.close()
        }
    })
})
