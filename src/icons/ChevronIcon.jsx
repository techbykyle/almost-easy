import { IconBase } from './IconBase.jsx'

export function ChevronIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="m8.5 5 7 7-7 7" />
        </IconBase>
    )
}
