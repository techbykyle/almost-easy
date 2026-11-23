import { IconBase } from './IconBase.jsx'

export function CommentBubbleIcon({ children, ...props }) {
    return (
        <IconBase {...props}>
            {children}
            <path d="M7 4h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-6l-7 4v-5a4 4 0 0 1-1-3V8a4 4 0 0 1 4-4Z" />
        </IconBase>
    )
}
