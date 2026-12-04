import { Button, Checkbox, DropdownMenu, Oblong } from '@techbykyle/almost-easy'
import { ArrowIcon, CheckIcon, CopyIcon } from '@techbykyle/almost-easy/icons'
import { useRef, useState } from 'react'

export function Example() {
    const [copied, setCopied] = useState(false)
    const [subscribed, setSubscribed] = useState(true)
    const [frequency, setFrequency] = useState('weekly')
    const copyButton = useRef(null)
    const subscription = useRef(null)

    return (
        <main>
            <Button className="copy-action" ref={copyButton} onClick={(event) => setCopied(event.currentTarget === copyButton.current)}>
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? 'Copied' : 'Copy code'}
            </Button>
            <section data-ae-theme="forest">
                <Button aria-label="Copy snippet" size="small">
                    <CopyIcon />
                </Button>
                <div data-ae-mode="dark">
                    <Button>Dark preview</Button>
                </div>
                <Oblong className="deployment-route">
                    Staging <ArrowIcon aria-label="to" /> Production
                </Oblong>
                <label>
                    Delivery window
                    <DropdownMenu color="delivery">
                        <option>Morning</option>
                        <option>Afternoon</option>
                    </DropdownMenu>
                </label>
            </section>
            <div data-ae-mode="light">
                <Button>Light preview</Button>
            </div>
            <Button disabled size="large" type="submit">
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
            <form aria-label="Delivery">
                <label>
                    Frequency
                    <DropdownMenu name="frequency" value={frequency} onChange={(event) => setFrequency(event.currentTarget.value)}>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly" disabled>
                            Monthly
                        </option>
                    </DropdownMenu>
                </label>
                <output>{frequency}</output>
                <label>
                    Unavailable interval
                    <DropdownMenu disabled>
                        <option>Not scheduled</option>
                    </DropdownMenu>
                </label>
            </form>
        </main>
    )
}
