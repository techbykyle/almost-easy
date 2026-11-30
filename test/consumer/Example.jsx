import { Button, Checkbox, Oblong } from '@techbykyle/almost-easy'
import { ArrowIcon, CheckIcon, CopyIcon } from '@techbykyle/almost-easy/icons'
import { useRef, useState } from 'react'

export function Example() {
    const [copied, setCopied] = useState(false)
    const [subscribed, setSubscribed] = useState(true)
    const copyButton = useRef(null)
    const subscription = useRef(null)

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
                <Oblong className="deployment-route">
                    Staging <ArrowIcon aria-label="to" /> Production
                </Oblong>
            </section>
            <div data-ae-mode="light">
                <Button>Light preview</Button>
            </div>
            <Button disabled type="submit">
                Submit
            </Button>
            <CopyIcon aria-label="Copy symbol" />
            <form aria-label="Preferences">
                <label>
                    <Checkbox className="terms-option" name="terms" value="accepted" defaultChecked />
                    Accept terms
                </label>
                <Checkbox
                    id="subscription"
                    name="subscription"
                    value="weekly"
                    checked={subscribed}
                    required
                    ref={subscription}
                    onChange={(event) => {
                        if (event.currentTarget === subscription.current) setSubscribed(event.currentTarget.checked)
                    }}
                />
                <label htmlFor="subscription">Subscribe to updates</label>
                <output>{subscribed ? 'Subscribed' : 'Unsubscribed'}</output>
                <label>
                    <Checkbox name="unavailable" defaultChecked disabled />
                    Unavailable option
                </label>
                <Oblong disabled={subscribed} onClick={() => setSubscribed(true)}>
                    Subscribe
                </Oblong>
                <button type="reset">Reset preferences</button>
            </form>
        </main>
    )
}
