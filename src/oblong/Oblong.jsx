import { withBaseClass } from '../className.js'

export function Oblong({ className, size = 'medium', ...props }) {
    const oblongProps = { ...props, className: withBaseClass('ae-oblong ae-squircle', className), 'data-ae-size': size }

    if (props.onClick) {
        return <button {...oblongProps} type={props.type ?? 'button'} />
    }

    return <span {...oblongProps} />
}
