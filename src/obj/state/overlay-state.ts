
export interface OverlayState {
    isOpen: boolean;
    setIsOpen?: (v: boolean) => void;
    onClose?: () => void;
}