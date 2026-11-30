import { IconBase } from './IconBase.jsx'

export function XIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="M6 6L18 18M18 6L6 18" />
        </IconBase>
    )
}
