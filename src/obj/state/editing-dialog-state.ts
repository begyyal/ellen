
export interface EditingDialogState<T, R = void> {
    isOpen: boolean,
    setIsOpen: (v: boolean) => void,
    target?: T,
    setTarget?: (e: T) => void,
    onClose?: (r: R) => void
}