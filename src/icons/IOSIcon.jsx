import { PhoneIconBase } from './PhoneIconBase.jsx'

export function IOSIcon({ children, ...props }) {
    return (
        <PhoneIconBase {...props}>
            {children}
            <rect className="ae-icon-cutout" x={8.5} y={5.5} width={7} height={2.5} rx={1.25} />
        </PhoneIconBase>
    )
}
