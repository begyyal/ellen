import { Dispatch, SetStateAction } from "react";
import { FileEntry } from "../file-entry";
import { ToastState } from "./toast-state";

export interface FileEditingDialogState {
    isOpen: boolean,
    setIsOpen: (v: boolean) => void,
    target: FileEntry[],
    setEntry: (e: FileEntry) => void,
    setEntries: Dispatch<SetStateAction<FileEntry[]>>;
    setToastState: Dispatch<SetStateAction<ToastState>>;
    onClose?: () => void
}