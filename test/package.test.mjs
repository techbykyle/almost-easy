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
        granular: ['global', 'button', 'checkbox', 'oblong', 'icon']
    }
    for (const [page, stylesheets] of Object.entries(pages)) {
        const imports = stylesheets.map((name) => `@import "@techbykyle/almost-easy/${name}.css";`).join('\n')
        await writeFile(
            join(site, `${page}.css`),
            `${imports}
@supports (color: light-dark(white, black)) {
    [data-ae-theme="forest"] {
        --ae-color-action: light-dark(#14664a, #9ce4bf);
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
    const background = (element) => element.evaluate((node) => getComputedStyle(node).backgroundColor)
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
                assert.equal(await button.evaluate((node) => getComputedStyle(node).display), 'inline-flex')
                assert.equal(await button.evaluate((node) => getComputedStyle(node).borderRadius), '3px')
                assert.equal(await icon.getAttribute('aria-hidden'), 'true')
                assert.equal(await icon.evaluate((node) => getComputedStyle(node).width === getComputedStyle(node).fontSize), true)
                assert.equal(await icon.evaluate((node) => getComputedStyle(node).stroke === getComputedStyle(node).color), true)
                assert.equal(await page.getByRole('img', { name: 'Copy symbol' }).count(), 1)
                assert.equal(await page.getByRole('button', { name: 'Submit' }).isDisabled(), true)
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
                assert.equal(await background(page.getByRole('button', { name: 'Copy snippet' })), 'rgb(20, 102, 74)')
                await page.emulateMedia({ colorScheme: 'dark' })
                assert.notEqual(await background(button), light)
                assert.equal(await background(page.getByRole('button', { name: 'Light preview' })), light)
                assert.equal(await background(page.getByRole('button', { name: 'Copy snippet' })), 'rgb(156, 228, 191)')
            } finally {
                await page.close()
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
