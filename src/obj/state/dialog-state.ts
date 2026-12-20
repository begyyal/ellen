import { MaybeArray } from "xjs-common";
import { OverlayState } from "./overlay-state";
import { ReactNode } from "react";

export const d_DialogState: DialogState = { isOpen: false, title: "", messages: "", confirmEnabled: false };
export interface DialogState extends OverlayState {
    title: string;
    messages?: MaybeArray<string>;
    confirmEnabled?: boolean;
    cbConfirmOk?: () => void;
    children?: ReactNode;
}