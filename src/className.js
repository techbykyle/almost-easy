export function withBaseClass(baseClassName, className) {
    return className ? `${baseClassName} ${className}` : baseClassName
}
