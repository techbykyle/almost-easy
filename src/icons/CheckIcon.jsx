import { IconBase } from './IconBase.jsx'

export function CheckIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="m4 12.5 5 5L20 6.5" />
        </IconBase>
    )
}
