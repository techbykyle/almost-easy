import { withBaseClass } from '../className.js'

export function Button({ className, type = 'button', ...props }) {
    return <button {...props} className={withBaseClass('ae-button', className)} type={type} />
}
