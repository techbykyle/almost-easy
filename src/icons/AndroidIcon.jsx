import { PhoneIconBase } from './PhoneIconBase.jsx'

export function AndroidIcon({ children, ...props }) {
    return (
        <PhoneIconBase {...props}>
            {children}
            <circle className="ae-icon-cutout" cx={12} cy={6.75} r={1.25} />
        </PhoneIconBase>
    )
}
