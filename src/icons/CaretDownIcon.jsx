import { IconBase } from './IconBase.jsx'

export function CaretDownIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path className="ae-icon-solid" d="M5 9H19Q20 9 19.36 9.72L12.64 17.28Q12 18 11.36 17.28L4.64 9.72Q4 9 5 9Z" />
        </IconBase>
    )
}
