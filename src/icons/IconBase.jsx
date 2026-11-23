import { withBaseClass } from '../className.js'

function isNonBlank(value) {
    return String(value ?? '').trim() !== ''
}

export function IconBase({ 'aria-hidden': ariaHidden, className, role, ...props }) {
    const hasAccessibleName = isNonBlank(props['aria-label']) || isNonBlank(props['aria-labelledby'])

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            focusable="false"
            {...props}
            className={withBaseClass('ae-icon', className)}
            aria-hidden={ariaHidden ?? (hasAccessibleName ? undefined : true)}
            role={role ?? (hasAccessibleName ? 'img' : undefined)}
        />
    )
}
