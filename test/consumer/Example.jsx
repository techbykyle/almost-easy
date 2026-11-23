import { Button } from '@techbykyle/almost-easy'
import { CheckIcon, CopyIcon } from '@techbykyle/almost-easy/icons'
import { useRef, useState } from 'react'

export function Example() {
    const [copied, setCopied] = useState(false)
    const copyButton = useRef(null)

    return (
        <main>
            <Button className="copy-action" ref={copyButton} onClick={(event) => setCopied(event.currentTarget === copyButton.current)}>
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? 'Copied' : 'Copy code'}
            </Button>
            <section data-ae-theme="forest">
                <Button aria-label="Copy snippet">
                    <CopyIcon />
                </Button>
                <div data-ae-mode="dark">
                    <Button>Dark preview</Button>
                </div>
            </section>
            <div data-ae-mode="light">
                <Button>Light preview</Button>
            </div>
            <Button disabled type="submit">
                Submit
            </Button>
            <CopyIcon aria-label="Copy symbol" />
        </main>
    )
}
