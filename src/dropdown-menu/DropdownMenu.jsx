import { withBaseClass } from '../className.js'
import { CaretDownIcon } from '../icons/CaretDownIcon.jsx'

export function DropdownMenu({ className, color, ...props }) {
    const themeColor = color === 'action' ? undefined : color || undefined
    const fieldStyle = themeColor ? { '--ae-dropdown-color': `var(--ae-color-${themeColor})` } : undefined

    return (
        <span className="ae-dropdown-field" data-ae-color={themeColor} style={fieldStyle}>
            <select {...props} className={withBaseClass('ae-dropdown-menu ae-squircle', className)} multiple={false} size={1} />
            <CaretDownIcon className="ae-dropdown-caret" display="none" />
        </span>
    )
}
