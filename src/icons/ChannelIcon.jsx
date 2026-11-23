import { IconBase } from './IconBase.jsx'

export function ChannelIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="M10 3 7 21M17 3l-3 18M4 9h17M3 15h17" />
        </IconBase>
    )
}
