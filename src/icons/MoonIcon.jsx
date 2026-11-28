import { IconBase } from './IconBase.jsx'

export function MoonIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="M12 3A9 9 0 1 0 21 12 6.8 6.8 0 0 1 12 3Z" />
        </IconBase>
    )
}
