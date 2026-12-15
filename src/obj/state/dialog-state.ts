import { MaybeArray } from "xjs-common";
import { OverlayState } from "./overlay-state";
import { ReactNode } from "react";

export interface DialogState extends OverlayState {
    title: string;
    messages?: MaybeArray<string>;
    confirmEnabled?: boolean;
    cbConfirmOk?: () => void;
    children?: ReactNode;
}