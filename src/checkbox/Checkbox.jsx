import { withBaseClass } from '../className.js'

export function Checkbox({ className, ...props }) {
    return <input {...props} className={withBaseClass('ae-checkbox', className)} type="checkbox" />
}
