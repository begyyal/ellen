import { MaybeArray } from "xjs-common";
import { OverlayState } from "./overlay-state";

export interface DialogState extends OverlayState {
    title: string;
    messages: MaybeArray<string>;
    confirmEnabled?: boolean;
    cbConfirmOk?: () => void;
}