import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as icons from '../src/icons/index.js'
import { Button, Checkbox, DropdownMenu, Oblong } from '../src/index.js'

const tokens = [
    '--ae-color-surface',
    '--ae-guide-surface-secondary',
    '--ae-color-text',
    '--ae-color-action',
    '--ae-color-on-action',
    '--ae-color-accent',
    '--ae-color-accent-secondary',
    '--ae-color-error',
    '--ae-color-warning',
    '--ae-color-success',
    '--ae-color-disabled-surface',
    '--ae-color-disabled-text',
    '--ae-color-focus'
]
const buttonExample = '<Button onClick={handleClick}>Click me</Button>'
const sizes = ['small', 'medium', 'large']
const { ArrowIcon, CaretDownIcon, CheckIcon, ChevronIcon, CopyIcon, FolderIcon } = icons

function Buttons() {
    const [clicks, setClicks] = useState(0)
    const [copyFeedback, setCopyFeedback] = useState(null)
    const latestCopy = useRef(0)

    useEffect(() => {
        if (copyFeedback?.copied) {
            const timer = setTimeout(() => setCopyFeedback(null), 5000)
            return () => clearTimeout(timer)
        }
    }, [copyFeedback])

    async function copyExample() {
        const attempt = ++latestCopy.current
        let feedback
        try {
            await navigator.clipboard.writeText(buttonExample)
            feedback = { copied: true, message: 'Copied' }
        } catch {
            feedback = { copied: false, message: 'Select the example below to copy it.' }
        }
        if (attempt === latestCopy.current) setCopyFeedback(feedback)
    }

    return (
        <section>
            <h2>Button</h2>
            <div className="ae-guide-samples">
                <Button onClick={() => setClicks((count) => count + 1)}>{clicks ? `Clicks · ${clicks}` : 'Click me'}</Button>
                <Button onClick={copyExample}>
                    {copyFeedback?.copied ? <CheckIcon /> : <CopyIcon />}
                    Copy JSX
                </Button>
                <Button disabled>Disabled</Button>
                <output>{copyFeedback?.message}</output>
            </div>
            <pre>
                <code>{buttonExample}</code>
            </pre>
            <h3>Sizes</h3>
            <div className="ae-guide-samples">
                {sizes.map((size) => (
                    <Button key={size} size={size}>
                        {size} button
                    </Button>
                ))}
            </div>
        </section>
    )
}

function FavoriteOblong() {
    const [favorite, setFavorite] = useState(false)

    return (
        <Oblong aria-pressed={favorite} onClick={() => setFavorite((value) => !value)}>
            {favorite && <CheckIcon />} Favorite
        </Oblong>
    )
}

function Guide() {
    return (
        <main className="ae-guide">
            <header>
                <div>
                    <p>Almost Easy</p>
                    <h1>Style guide</h1>
                </div>
                <label>
                    Color mode
                    <DropdownMenu
                        defaultValue="system"
                        onChange={(event) => {
                            document.documentElement.dataset.aeMode = event.target.value
                        }}
                    >
                        <option value="system">System</option>
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                    </DropdownMenu>
                </label>
            </header>
            <Buttons />
            <section>
                <h2>Checkbox</h2>
                <div className="ae-guide-samples">
                    <label>
                        <Checkbox name="updates" /> Email updates
                    </label>
                    <label>
                        <Checkbox defaultChecked /> Product news
                    </label>
                    <label>
                        <Checkbox disabled /> Disabled
                    </label>
                </div>
                <pre>
                    <code>{'<label><Checkbox name="updates" /> Email updates</label>'}</code>
                </pre>
            </section>
            <section>
                <h2>DropdownMenu</h2>
                <div className="ae-guide-samples">
                    <label>
                        Sort by
                        <DropdownMenu name="sort" defaultValue="updated">
                            <option value="updated">Last updated</option>
                            <option value="created">Date created</option>
                            <option value="name">Name</option>
                        </DropdownMenu>
                    </label>
                    <label>
                        View
                        <DropdownMenu name="view">
                            <option value="list">List</option>
                            <option value="grid">Grid</option>
                        </DropdownMenu>
                    </label>
                    <label>
                        Visibility
                        <DropdownMenu disabled>
                            <option>Private</option>
                        </DropdownMenu>
                    </label>
                </div>
            </section>
            <section>
                <h2>Oblong</h2>
                <div className="ae-guide-samples">
                    <Oblong>Draft</Oblong>
                    <Oblong>
                        <FolderIcon /> Design files
                    </Oblong>
                    <Oblong>
                        Staging <ArrowIcon aria-label="to" /> Production
                    </Oblong>
                    <Oblong>
                        Verified <CheckIcon />
                    </Oblong>
                </div>
                <h3>Sizes</h3>
                <div className="ae-guide-samples">
                    {sizes.map((size) => (
                        <Oblong key={size} size={size}>
                            <CheckIcon /> {size}
                        </Oblong>
                    ))}
                </div>
                <pre>
                    <code>{'<Oblong size="large">Verified <CheckIcon /></Oblong>'}</code>
                </pre>
                <h3>Clickable</h3>
                <FavoriteOblong />
            </section>
            <section>
                <h2>Icons</h2>
                <ul className="ae-guide-icons">
                    {Object.entries(icons).map(([name, Icon]) => (
                        <li key={name}>
                            <Oblong size="large">
                                <Icon />
                                <code>{name}</code>
                            </Oblong>
                        </li>
                    ))}
                </ul>
                <h3>CSS rotation</h3>
                <ul className="ae-guide-icons">
                    {['Right', 'Down', 'Left', 'Up'].map((direction) => (
                        <li key={direction} data-direction={direction.toLowerCase()}>
                            <Oblong size="large">
                                <ChevronIcon />
                                <ArrowIcon />
                                <CaretDownIcon className="ae-guide-rotate-from-down" />
                                {direction}
                            </Oblong>
                        </li>
                    ))}
                </ul>
            </section>
            <section>
                <h2>Colors</h2>
                <ul className="ae-guide-palette">
                    {tokens.map((token) => (
                        <li key={token} style={{ '--ae-guide-swatch': `var(${token})` }}>
                            <code>{token}</code>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    )
}

createRoot(document.getElementById('root')).render(<Guide />)
