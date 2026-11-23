import { IconBase } from './IconBase.jsx'

export function SearchIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <circle cx={10.5} cy={10.5} r={7.5} />
            <path d="m16 16 5 5" />
        </IconBase>
    )
}
