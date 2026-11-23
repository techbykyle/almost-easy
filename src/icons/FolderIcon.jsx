import { IconBase } from './IconBase.jsx'

export function FolderIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" />
        </IconBase>
    )
}
