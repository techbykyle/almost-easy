import { IconBase } from './IconBase.jsx'

export function ArrowIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="M4 12h16m-7-7 7 7-7 7" />
        </IconBase>
    )
}
