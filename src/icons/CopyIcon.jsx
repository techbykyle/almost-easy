import { IconBase } from './IconBase.jsx'

export function CopyIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2" />
            <rect x={8} y={8} width={13} height={13} rx={2} />
        </IconBase>
    )
}
