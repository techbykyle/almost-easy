import { IconBase } from './IconBase.jsx'

export function ServerIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <rect x={3} y={3} width={18} height={7} rx={2} />
            <rect x={3} y={14} width={18} height={7} rx={2} />
            <path d="M7 6.5h1M7 17.5h1" />
        </IconBase>
    )
}
