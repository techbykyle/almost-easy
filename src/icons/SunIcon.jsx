import { IconBase } from './IconBase.jsx'

export function SunIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <circle cx={12} cy={12} r={4.5} />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
        </IconBase>
    )
}
