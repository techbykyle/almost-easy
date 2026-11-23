import { IconBase } from './IconBase.jsx'

export function PhoneIconBase({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <rect x={5} y={2} width={14} height={20} rx={3} />
        </IconBase>
    )
}
