import { IconBase } from './IconBase.jsx'

export function WebIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <rect x={2} y={3} width={20} height={18} rx={2.5} />
            <path d="M2 10.5h20" />
            <g className="ae-icon-cutout">
                <circle cx={6} cy={6.75} r={1} />
                <circle cx={9.5} cy={6.75} r={1} />
                <circle cx={13} cy={6.75} r={1} />
            </g>
        </IconBase>
    )
}
