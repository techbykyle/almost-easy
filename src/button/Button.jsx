import { withBaseClass } from '../className.js'

export function Button({ className, size = 'medium', type = 'button', ...props }) {
    return <button {...props} className={withBaseClass('ae-button', className)} data-ae-size={size} type={type} />
}
