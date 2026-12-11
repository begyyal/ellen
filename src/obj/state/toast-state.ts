import { ToastType } from "@/client/component/common/common-toast";
import { OverlayState } from "./overlay-state";

export interface ToastState extends OverlayState {
    message: string;
    type: ToastType;
}