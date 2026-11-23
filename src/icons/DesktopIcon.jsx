import { IconBase } from './IconBase.jsx'

export function DesktopIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <rect x={2} y={3} width={20} height={14} rx={2} />
            <path d="M12 17v4M8 21h8" />
        </IconBase>
    )
}
